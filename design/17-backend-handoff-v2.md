# 后端交接文档（Backend Handoff）

日期：2026-09-28 · 交接人：后端 agent（moshu 会话） · 接手人：下一任 agent
项目：`/root/projects/homework-tracker-for-kids` · 生产 https://homework-kid.online
技术栈：Next.js 15 + OpenNext on Cloudflare Workers · D1 `homework-tracker-kids-db`（database_id `8519755b-e1fe-4728-a828-40f9416993a3`）· Google OAuth · PayPal 订阅

## 0. 先读这三份
- `DEPLOY.md` — 部署铁律：默认 `npm run deploy:preview`（预览 https://staging-homework-tracker-for-kids.dennis-donght.workers.dev），生产 `npm run deploy` 仅 Owner 明示
- `design/08-backend-handoff.md` — 后端契约总纲（本档延续它，冲突以最新代码为准）
- `design/13-owner-principles.md` — Owner 商业原则（超限引导升级、$0 today 禁令等）

## 1. 已完成（全部经真实 E2E 验证）
- Phase 1-6 全量：账号/工作区/任务/积分/兑换/提醒/PIN/Google OAuth
- PayPal 订阅全链路：新购、升级、降级、**周期切换**（monthly↔annual，switch_pending 状态机）、取消、到期、**退款**（公式：实付−手续费（PayPal transactions API 实读 `amount_with_breakdown.fee_amount`）−daysUsed×日单价；daysUsed=floor(经过天数)+1，当天退算 1 天防白嫖；7 天窗口按经过天数；一生一次仅首笔）、**Resubscribe 方案 A**（取消后到期前重订，当天不扣款，复用 `pending_annual_subscription_id` 作 pending 指针）
- 一次性购买（补差价 topup）、只读九端点（Free 降级闸门）、周日双 cron 对账（22:00/23:00 UTC）
- 双端 30s 同步：30s 轮询 + 聚焦即拉；孩子收花弹窗（余额增加∧非本地完成∧3s 抑制窗）
- 时区统一：全站"今天"= PT（`src/lib/tz.ts` ptToday()），与后端 listTasks/points 同日界
- 站点邮箱：billing@/support@/privacy@homework-kid.online 三地址 + catch-all → CF Email Routing → 独立 Worker `billing-email-worker`（`/root/projects/billing-email-worker`）纯转发到 Owner outlook（Owner 已实测三地址）。**邮箱功能已完结，勿动**
- PayPal webhook 失败告警：`src/lib/server/alerts.ts` sendAlert → Owner Telegram（secrets TELEGRAM_BOT_TOKEN/ALERT_CHAT_ID，`ac76caa`，**仅预览未上生产**）
- 58 vitest 全绿；migrations 0001-0009 全部 remote 应用

## 2. 生产/预览环境
- 生产 Worker `homework-tracker-for-kids`，域名 homework-kid.online；git HEAD `ad3e8c0`
- **生产落后预览 3 个 commit**：`f731292`（OAuth workers.dev origin 修复，staging Google 登录依赖）、`ac76caa`（webhook 告警）、`ad3e8c0`（DEPLOY.md，无代码）。下次上生产一起带
- secrets 全在 Worker 级（APP_ORIGIN/PAYPAL_*/GOOGLE_*/SESSION_SECRET/CRON_SECRET/TELEGRAM_BOT_TOKEN/ALERT_CHAT_ID），预览生产共享
- 预览与生产**共用 D1**——预览勿跑破坏性/支付流程（DEPLOY.md 第 4 条）

## 3. 上线前剩余清单（按序）
1. **Google OAuth Publish app**（Owner 在 Google Console 操作；现 Testing 模式外部用户登录被拒——上线硬前提）
2. 上生产（npm run deploy，带上述 3 commit）+ 预览冒烟
3. sitemap.xml（小活：首页+legal+login）
4. 可选加固：wrangler observability 日志留存
5. **最后**：PayPal 切 live → 小额真实冒烟（含年付退款——沙箱测不了）→ 撤销轮换所有聊天明文出现过的凭据（含沙箱买家/商家）→ 清 2 个 e2e 号（D1 留存 `e2e2-f20c1a0d@example.com`、`e2e3-521c46c8@example.com`，Owner 拍板保留测试数据可见，live 前最后清）

## 4. 关键实现索引（改代码前必看）
- 订阅状态机：`src/lib/server/subscription.ts`（ACTIVATED 分支识别 resubscribe；RENEWED plan 由 planKeyOfId 推导）
- 退款引擎：`src/lib/server/refund.ts`；执行序列 quote→pending 账本→refundSale(v1 amount.total)→显式 cancel→status='expired'→completed；REFUNDED webhook 兜底；退款后防复活（跳过 reconcile + CANCELLED 守卫）
- 周期切换：`src/lib/server/cycle-switch` 相关 + 0005 migration；switch history `6cd29d8`
- PayPal API 封装：`src/lib/server/paypal.ts`（沙箱/直播由 PAYPAL_ENV secret 控制）
- origin 分流：`src/lib/server/origin.ts`（workers.dev → 请求 origin，否则 APP_ORIGIN）
- 前端待接线（渲染层 langxing08 的活）：Resubscribe 按钮仍 href=`/#pricing`，应改调 `POST /api/subscription/resubscribe` 后跳 approveUrl

## 5. 钱相关硬约束（实测踩坑，勿重蹈）
- 1 Product + 4 v2 Plan；revise 改不了周期；APPROVAL_PENDING 不可取消（404）
- v1 refund 金额字段 `amount.total`；subscription transactions API 必带 start_time/end_time
- 沙箱年付不可退（REFUND_NOT_ALLOWED）、取消的订阅不可复活、webhook 事件延迟数秒
- 批准页 $0.00（resubscribe 场景）自渲染不可控
- 涉钱代码完成后：报告必须附验证场景+实际数字（Owner 规矩）

## 6. 联系与操作约定
- Owner：Dennis Dong（Telegram）； approves deviations as Owner；改动前问清、拍板后全自主执行
- 凭据：`/root/.hermes/profiles/moshu/.env`（部署前 `set -a && . ... && set +a`）
- 站点绝不暴露 Owner 个人 outlook；support/billing 只用域名邮箱
