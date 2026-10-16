# 部署规则（所有 agent 必读）

Owner: Dennis Dong。仓库：`/root/projects/homework-tracker-for-kids`，生产站点 https://homework-kid.online（Cloudflare Workers + OpenNext + D1）。

## 规则

1. **默认只部署预览环境，禁止直接部署生产：**

   ```bash
   cd /root/projects/homework-tracker-for-kids && npm run deploy:preview
   ```

2. **预览地址（固定不变）：**

   https://staging-homework-tracker-for-kids.dennis-donght.workers.dev

   与生产同一 Worker，但流量完全隔离——预览部署不影响 homework-kid.online 的任何用户。

3. **只有 Owner 明确说「部署到生产 / 上线」时，才执行：**

   ```bash
   npm run deploy
   ```

4. **预览与生产共用同一个 D1 数据库和 secrets。** 预览环境里做的数据操作写的是真实库：
   - 可以：UI/交互/页面调试、读接口验证
   - 禁止：在预览环境跑删除数据、订阅/退款等支付类破坏性流程（如需测试环境隔离，先向 Owner 提议）

5. Google 登录在预览环境可用（OAuth 回调按请求域名自动推导，staging 回调地址已注册）。

## PayPal 环境路由（2026-10-16 起，commit 6db79ee）

生产 `homework-kid.online` 用 **live** 凭据与 `api-m.paypal.com`；预览 `*.workers.dev` 用 **sandbox** 凭据与沙箱 endpoints。路由按请求主机名判定（`src/lib/server/paypal.ts` 的 `currentPaypalEnv`），**无手工开关、无 PAYPAL_ENV 变量**。Secrets 双套并存：`PAYPAL_LIVE_*` 与 `PAYPAL_SANDBOX_*`（CLIENT_ID / CLIENT_SECRET / WEBHOOK_ID / PLAN_*）。

- live webhook：`5GE11690DE4437214` → `https://homework-kid.online/api/paypal/webhook`（9 事件类型）
- sandbox webhook：`38300734NG320730V` → staging `/api/paypal/webhook`
- 已知限制：PayPal 沙箱的 simulate-event 不投递到 staging 别名子域（2026-10-16 探针验证），沙箱 webhook 回调腿在 staging 无法 E2E；沙箱 UI/checkout 流程不受影响。
- 换 secrets 用 `wrangler versions secret put`（本 Worker 走 versions 模式）。

