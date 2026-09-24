# 08 — Backend Handoff: Frontend Final State & Contracts

- **日期：** 2026-09-22
- **状态：** Owner approved
- **读者：** 后端开发 agent
- **配套文档：** `homework-tracker-for-kids-mvp-prd.md`（总规格）。**本文与 PRD 冲突时，以本文为准**（全部偏差已由产品负责人 Dennis 拍板）。

---

## 0. 一句话背景

前端（营销首页 + 家长端 4 页 + 孩子端）已完成并部署在 Cloudflare Workers（OpenNext），地址 `https://homework-kid.online`。数据层目前是 localStorage 演示实现，等待替换为真实后端（D1 + Workers API + OAuth + PayPal）。**页面结构、路由、组件、样式全部保持不动，只换数据层。**

仓库：`/root/projects/homework-tracker-for-kids`，分支 `main`，部署命令 `npm run deploy`（含 OpenNext 构建；禁止裸 `wrangler deploy`）。

---

## 1. PRD 偏差定案（Owner 已拍板，按此实现）

| # | 主题 | PRD 原文 | 终态（以此为准） |
|---|---|---|---|
| 1 | 提醒功能 | 非目标，不做 | **保留**。家长端 Progress 页 `Remind` 按钮（10 分钟冷却，localStorage 记 lastSent），孩子端弹窗提醒。后端阶段需做跨设备提醒投递（方案待定：轮询/推送） |
| 2 | 任务积分 | 固定 +1 | **按优先级**：normal +1 / medium +2 / high +3 |
| 3 | 每日创建限额 | 无 | Free/Basic 每孩每天 10 个任务，Plus 30（`DAILY_TASK_LIMITS`） |
| 4 | 历史周档位 | Basic 4 周 / Plus 订阅期 | 增加 **Free 7 天**；Basic 4 周含本周；Plus 订阅期内全部 |
| 5 | 任务表单字段 | 含 duration_minutes、source_type | **砍掉这两个字段**，不实现、不存库（Task 模型可留列但前端不采集） |
| 6 | 兑换确认 | Before balance + After balance 两行 | 输入联动一行 `New balance: X pts`。服务端仍需校验余额充足 |
| 7 | 孩子入口 | 随机链接 + 共享 PIN + 孩子选择器 | **每家庭一条随机不可猜测链接 + 每孩不同 PIN**。输对哪个孩子的 PIN 即进入该孩子身份——PIN 即切换，孩子端**不设**切换器 |
| 8 | 删除孩子确认 | 输入确认文字 | 确认弹窗即可（前端已实现） |
| 9 | 订阅页 | 独立 `/app/subscription` | Settings 页一行 `Current plan: <档>`（不显示价格）+ Pricing 在营销首页 `/pricing` tab 切换器。不建独立订阅页 |
| 10 | 任务模板 | 仅 Plus，最多 20 个 | **不做**。Plus 卖点 = 5 孩 / 全历史 / 每孩每日 30 任务。若日后恢复，基于现有复制逻辑实现 |

**保持 PRD 原样的关键规则**（勿改动）：积分幂等（`child_id + week_start + reason` 查重）、送花每孩每天 1 次不可补送、连续天数实时计算周一清零、逾期后完成不计原日期全完成、周日 15:00 America/Los_Angeles 自动复制（去重键 `child_id + subject + title + new_task_date`）、已完成/逾期任务只读、7×24 试用一次、PayPal 月/年价格不可变（Basic $9.90/$99，Plus $19.90/$199）。

---

## 2. 前端现有契约（后端 API 必须满足的数据形状）

### 2.1 枚举与常量（`src/lib/tasks.ts`、`plan.ts`）

- 任务类型：`homework | class`；课程必须有时间，作业可选
- 优先级：`normal | medium | high`（对应 1/2/3 星）；积分映射见偏差 #2
- 状态流转：`pending → completed`（孩子勾选）/ `pending → overdue`（日期 23:59:59 后）/ `overdue → completed`
- 档位：`free | basic | plus`

### 2.2 前端数据层入口（替换点）

所有页面经 `src/lib/` 访问数据。后端接入 = 把这些模块的 localStorage 实现换成 API 调用，**函数签名尽量保持**，页面零改动：

- `children.ts` — 家庭/孩子 CRUD、活动孩子、每孩存储分仓 key（`*:v2:{childId}` 模式）
- `tasks-repository.ts` + `use-tasks.ts` — 任务 CRUD、周视图查询
- `progress.ts` — 周汇总、连续天数、送花（stars）、提醒（reminders）
- `points-ledger.ts` — 积分流水派生（task/star/streak/weekly/redeem 五类）与余额
- `copy-week.ts` — 手动整周复制（去重逻辑前端已实现，后端需幂等兜底）
- `plan.ts` — 档位读写（后端改为从订阅状态派生，前端不再本地存）

### 2.3 API 映射（基于 PRD 12.2，按偏差修订）

```
家长端（OAuth session）
GET/POST/PATCH/DELETE /api/children              # 上限：free 1 / basic 2 / plus 5
GET/POST/PATCH/DELETE /api/tasks                # 每日限额见偏差 #3；服务端校验
POST /api/tasks/copy-to-next-week               # 幂等，返回 copied/skipped
GET /api/progress                               # 周汇总+streak+stars
POST /api/children/:id/give-star                # 每孩每天 1 次，当天全完成才可送
GET /api/children/:id/points                    # 流水+余额
POST /api/children/:id/redeem                   # 正整数、≤余额、写负流水
POST /api/children/:id/remind                   # 10 分钟冷却（偏差 #1）

孩子端（随机链接 + per-child PIN）
GET  /api/child/:workspace_token/verify-pin     # body: pin；输对即绑定该孩子会话
GET  /api/child/tasks                           # 当前 PIN 孩子的任务
POST /api/child/tasks/:id/complete              # 幂等 +1（按优先级）
POST /api/child/reminders/ack                   # 清除未读提醒
POST /api/child/logout
```

### 2.4 D1 模型注意点

- PRD 第 8 节 schema 基本可用，但 Child 需要独立 `pin_hash`（偏差 #7：每孩一个 PIN，不再共享）
- `PointLedger.reason` 的 `task_completed` 需带优先级积分（+1/2/3）
- Task 去掉前端不采集的 `duration_minutes`、`source_type`（可留列不填）；**无任务模板表**（偏差 #10）

---

## 3. 演示体系处置

- `mock-data.ts`、种子版本号重播种逻辑（`children.ts` 的 `DEMO_SEED_*`）、演示 PIN（246810/135790）——**接入真实后端时整体移除**
- 真实产品首开 = Google OAuth → 自动建 workspace + 默认孩子 `My Child`（PRD 4.1）
- `/app` 现有占位登录入口换成 `Continue with Google`

---

## 4. 退款规则（Owner 已定案，2026-09-24）

**统一公式（所有 7 天内退款共用）**：

> 退款额 = 实付金额 − 支付手续费 − 已用天数 × 日单价（日单价 = 实付金额 ÷ 当期天数；手续费从 PayPal 交易详情读真实值，不硬编码）

**规则**：
1. **每个账号一生一次** 7 天退款；续费（第二次及以后扣款）不适用
2. 7 天外：不退款，只提供 Turn off auto-renew（已上线流程）
3. 7 天内退款时：**前端不显示取消连续订阅按钮**（只显示 Request a refund），但**后端退款路径必须显式调用 PayPal 取消订阅 API**（PayPal 退款不自动停扣款；无连续订阅则跳过）
4. 退款成功 → 账号立即降 Free 只读（不是用到期末）
5. 用户绕过产品直接在 PayPal 取消 → 监听 `BILLING.SUBSCRIPTION.CANCELLED` webhook 同步降级，防状态漂移；webhook 重试需幂等键
6. 前端弹窗实时显示退款金额预览（`Refund: $92.44`），确认才执行

**UI 入口（Settings 订阅卡片）**：订阅 7 天内且未用过退款 → 显示 `Request a refund`（替代 Turn off auto-renew）；其余状态沿用现有入口。

**参考数值**（按 4.4%+$0.30 估，以真实费率为准）：Basic 月付 $9.90 手续费 $0.74；Plus 年付 $199 手续费 $9.06、日使用费 $0.55。

## 5. 建议实施顺序（每阶段可独立验收）

1. **D1 schema + Google OAuth**：登录 → workspace → 默认孩子；前端换登录入口
2. **任务 CRUD + 孩子端 PIN**：随机链接生成、per-child PIN 校验、任务读写替换 localStorage
3. **积分/送花/兑换**：幂等流水、streak 计算、余额
4. **周日 cron 自动复制**（Cron Trigger）+ 手动复制幂等兜底
5. **PayPal 订阅 + webhook + 试用/只读**：档位限额服务端执行（孩子数、每日任务数、历史周窗口）
6. **提醒跨设备投递**（方案待定）+ 移除演示体系

---

## 6. 验收标准

PRD 第 14 节 + 本文偏差表逐条核对。补充：
- 前端页面在真实 API 下行为与现在演示版一致（四页 + 孩子端全流程 Playwright 通过）
- 积分、送花、完成、复制全部服务端幂等（重复请求不产生重复数据）
- 孩子入口链接不含 workspace ID/孩子 ID/昵称；PIN 只存 hash；错 5 次锁 10 分钟
