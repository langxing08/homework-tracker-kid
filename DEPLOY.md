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

6. **每次部署（预览或生产）前，必须先完成下方「D1 迁移上线步骤」**（应用 remote 迁移 + 校验）。代码引用的表/列在生产库里尚不存在时，写入直接 5xx——2026-12-11 起 `/api/_site/events` 的 500 write_failed 即此模式（migration 0010 疑未应用到 remote）。

## D1 迁移上线步骤（每次部署前必做）

`npm run deploy` 与 `deploy:preview` **都不会自动应用** `migrations/` 目录下的迁移（wrangler.jsonc：`migrations_dir: "migrations"`，D1 binding 名为 **`DB`**）。代码先上线、迁移漏跑时，新代码的 INSERT 会打到不存在的表/列上，接口直接 5xx（2026-12-11 起 `/api/_site/events` 的 500 write_failed 即此模式）。部署清单固定为：**先迁移 → 再校验 → 再部署**。

1. **部署前应用 remote 迁移**（预览与生产共用同一个 D1 库，见规则 4，跑一次两边同时生效）：

   ```bash
   cd /root/projects/homework-tracker-for-kids && npx wrangler d1 migrations apply DB --remote
   ```

2. **校验迁移已记录、实际表结构与代码一致：**

   ```bash
   npx wrangler d1 execute DB --remote --command "SELECT name FROM d1_migrations ORDER BY id"
   ```

   输出应包含 `migrations/` 下每个迁移文件名（本节写入于 2026-12-11，最后一条是 `0010-shipsite-events.sql`；以后以 `migrations/` 目录实际内容为准）。再抽验最新迁移的表结构，例如：

   ```bash
   npx wrangler d1 execute DB --remote --command "PRAGMA table_info(shipssite_events)"
   ```

   （表名按最新迁移替换。）列清单必须与代码里的 INSERT 列完全一致；对不上就补迁移，不要改代码迁就旧表。

3. **两条命令都通过后再执行部署**（规则 1 的 `deploy:preview`，或 Owner 批准后的规则 3 `npm run deploy`）。

**失败排查：**
- 报找不到 `DB` 绑定 / 配置缺失：确认在仓库根目录执行，用的就是本仓库的 wrangler.jsonc（binding `DB` → 库 `homework-tracker-kids-db`）。
- `d1_migrations` 已有记录但表/列仍缺失（历史手工建库或跳号应用造成）：迁移文件均为幂等写法（`CREATE TABLE IF NOT EXISTS` / `ADD COLUMN`）时可重跑 apply 补齐；不确定就新增一条幂等迁移文件，**绝不修改已应用的旧迁移**。
- apply 中途失败：wrangler 按文件名顺序逐个应用，已成功的不会重跑；新增一条修复迁移后再执行 apply。
- 幂等迁移可安全重跑：`migrations/0013-waffo-subscription.sql`（Waffo，rev 2）是守卫式幂等迁移——执行时用 `pragma_table_info` / `sqlite_master` 逐条探测列与索引，已存在的跳过（applied (skip)）、缺失的补上（not_applied (add)），不删不改任何数据。生产库曾因该迁移部分生效（duplicate column）挡发布；由于它从未写入 `d1_migrations` 记录，直接重跑第 1 步 `npx wrangler d1 migrations apply DB --remote` 即会执行改写后的 0013（wrangler.jsonc：binding `DB` → `homework-tracker-kids-db`，`migrations_dir: "migrations"`），无需任何额外操作。
- 部署后线上仍 5xx：`npx wrangler tail` 看该接口报错，定位缺失的表/列，补迁移后重走第 1–3 步。
- 迁移是对真实库的 DDL：只提交幂等、增量的迁移文件；破坏性 SQL 必须先经 Owner 同意（同规则 4）。

## PayPal 环境路由（2026-10-16 起，commit 6db79ee）

生产 `homework-kid.online` 用 **live** 凭据与 `api-m.paypal.com`；预览 `*.workers.dev` 用 **sandbox** 凭据与沙箱 endpoints。路由按请求主机名判定（`src/lib/server/paypal.ts` 的 `currentPaypalEnv`），**无手工开关、无 PAYPAL_ENV 变量**。Secrets 双套并存：`PAYPAL_LIVE_*` 与 `PAYPAL_SANDBOX_*`（CLIENT_ID / CLIENT_SECRET / WEBHOOK_ID / PLAN_*）。

- live webhook：`5GE11690DE4437214` → `https://homework-kid.online/api/paypal/webhook`（9 事件类型）
- sandbox webhook：`38300734NG320730V` → staging `/api/paypal/webhook`
- 已知限制：PayPal 沙箱的 simulate-event 不投递到 staging 别名子域（2026-10-16 探针验证），沙箱 webhook 回调腿在 staging 无法 E2E；沙箱 UI/checkout 流程不受影响。
- 换 secrets 用 `wrangler versions secret put`（本 Worker 走 versions 模式）。

