# 12 — Phase 5 Contract: PayPal Subscriptions (upgrade strategy, webhooks, entitlements)

- **日期：** 2026-09-23
- **状态：** Owner approved（聊天定案：月付升级不补差不双收；年付升级一次性补差；revise 需用户点头一次）

## D0. PayPal 商品结构（revise 前提）

一个 Product + 四个 Plan（同一 Product 下，否则 revise 不通）：

- Product: `homework-tracker`
- Plans: `basic-monthly` $9.90、`basic-annual` $99、`plus-monthly` $19.90、`plus-annual` $199

## D1. 升级策略（本次定案核心）

### 月付 Basic → Plus（立即生效，不补差，不双收）
1. 用户点 Upgrade → 服务端调 `POST /v1/billing/subscriptions/{id}/revise`（plan_id=plus-monthly）
2. 拿到 approve HATEOAS 链接，跳转用户去 PayPal 登录并同意新价（**唯一一次用户点头**，绑定价格变更事件，非扣费事件）
3. 用户同意 → webhook `BILLING.SUBSCRIPTION.UPDATED` 到达 → 置 tier=plus，Plus 权益立即开放
4. 本周期不收任何新费用（已付 $9.90 继续有效）；下个扣费日自动按 $19.90 静默扣款（无用户参与）
5. 用户中途放弃确认：订阅继续按 Basic 扣费；我们端 tier 回退（乐观放行超时回退，见 D4）
6. 定价页文案：`Upgrades take effect immediately. Your next billing date stays the same.`

### 年付 Basic → Plus（立即生效 + 一次性补差价）
1. 按**剩余整月数 × $10/月**计算一次性差价，**向下取整**（不足一月的零头不算钱）
   - 例：年付 Basic 还剩 7 个月 20 天 → 7 个月 → $70（那 20 天白送）
   - 例：还剩 11 天 → $0（免费升级到年末，来年续 $199）
2. 收款走 PayPal one-time Order（独立于订阅），续费日不变
3. 同时 revise 订阅到 plus-annual（同样一次用户点头，approve 链接确认下一周期 $199）
4. webhook 确认后 tier=plus 立即生效
5. 向下取整是有意的 Owner 决策（2026-09-23）：让用户明确感到占便宜，降低升级决策摩擦
6. 补差为 $0 时跳过 Order，仅 revise；升级页文案明示 `You save the last N days` 类让利感知

### Plus → Basic / 月付↔年付切换
维持 PRD 原案：
- Plus → Basic 不支持直接降级；取消订阅，到期掉回 free
- 月付/年付不支持周期中切换；到期后重新订阅目标周期

## D2. Webhook 事件与状态机

验签：PayPal webhook verification API（`/v1/notifications/verify-webhook-signature`），不通过一律 400 丢弃。

| 事件 | 动作 |
|---|---|
| BILLING.SUBSCRIPTION.ACTIVATED | 新订阅激活：写 subscription 行，tier 生效 |
| BILLING.SUBSCRIPTION.UPDATED | revise 确认后：更新 plan/tier（升级路径 D1） |
| BILLING.SUBSCRIPTION.RENEWED | 续费成功：滚动 current_period_start/end |
| PAYMENT.SALE.COMPLETED | 记账（年付补差 Order 亦走此事件，按 amount 区分） |
| BILLING.SUBSCRIPTION.CANCELLED | 用户在 PayPal 侧取消：status=cancel_at_period_end，权限保留到期末 |
| BILLING.SUBSCRIPTION.EXPIRED | 到期：status=expired，tier 回 free |
| PAYMENT.FAILED / BILLING.SUBSCRIPTION.PAYMENT.FAILED | 计数；连续失败 PayPal 置 SUSPENDED → 我们 tier 回 free |
| CUSTOMER.SUBSCRIPTION.DISPUTED | status 标记，人工介入（MVP：邮件通知 owner） |

subscription.tier 生效规则：**workspace 实际权益 = max(所有 active/cancel_at_period_end 订阅的 tier)**——短暂并存期（旧 Basic 未到期 + 新 Plus 已生效）取高者，避免降权。

## D3. API（对齐 PRD 12.2）

- `GET /api/subscription` — 当前 tier、status、周期末、paypal 管理链接（PayPal 返回的 subscriber portal URL）
- `POST /api/subscription/checkout` — body `{plan, billing}`；free/过期用户发起新订阅
- `POST /api/subscription/upgrade` — body `{}`；basic 用户发起 revise（月付）或 revise+补差 Order（年付），返回 PayPal approve URL
- `POST /api/subscription/cancel` — 调 PayPal cancel（到期制，非立即）
- `POST /api/paypal/webhook` — D2 事件入口，验签 + 幂等（event_id 去重表）

幂等：webhook 事件按 PayPal event id 去重（D1 表 webhook_event，主键 event id，TTL 30 天）。

## D4. 乐观放行与回退

- upgrade 请求发出后立即在 workspace 上标 `pending_upgrade`（乐观开 plus 权益，上限 24h）
- 24h 内收到 UPDATED webhook → 固化 tier=plus，清标记
- 24h 未收到 → 回退 basic。用户已付费但 webhook 丢失的场景：`GET /api/subscription` 每次实时查 PayPal 订阅详情兜底校验

## D5. Secrets（需 Owner 在 PayPal Dashboard 操作后提供）

- PAYPAL_ENV（sandbox/live）、PAYPAL_CLIENT_ID/SECRET
- PAYPAL_WEBHOOK_ID
- 四个 Plan ID（basic-monthly/basic-annual/plus-monthly/plus-annual）
- 均入 Cloudflare Secrets；.env 同步（600）

## D6. 孩子数强制升级（PRD §7-8）

Basic 添加第 3 个孩子 → 403 `upgrade_required`；前端捕获后弹升级引导（链 `/#pricing` 或直接调 upgrade）。webhook 确认 plus 后保存放行。

## 验收（E2E）

- sandbox 新订 basic-monthly → ACTIVATED → tier=basic
- revise 升 plus → 点头 → UPDATED → tier=plus，本周期无新扣款；下周期 $19.90（sandbox 模拟）
- 年付升级补差 Order 金额 = 剩余整月（向下取整）×$10；剩余不足整月时为 $0（仅 revise）
- cancel → cancel_at_period_end；EXPIRED → tier=free
- 伪造 webhook（无签名/错签名）→ 400
- 重复 event id → 幂等不重复记账
