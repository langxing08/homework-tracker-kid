# Gate 3 跨境数据流台账 + Privacy Policy 供应商披露

> 状态：`NEEDS_REVIEW`
> 本文是合规工作底稿，不是法律意见。标注 `[待确认]` 的字段需要登录对应服务商控制台核对后才能写进正式隐私政策。
> 事实来源：项目仓库代码与配置（2026-10-14 核对）+ 服务商公开文档（链接见各条）。
> 2026-10-14 更新（卡 t_66099f90，Owner 拍板）：R2 备份表述删除（改 D1 Time Travel 30 天）、事务邮件表述删除（MVP 无出站系统邮件）、GA4 保留期定稿 14 个月；本台账与 privacy-policy-draft.md、src/app/legal.tsx（privacy 页）已同步。

## 1. 六服务数据流台账

数据主角：家长（Google subject、email）、家长录入的家庭/孩子任务数据、支付状态。孩子不独立注册、孩子端不加载任何分析脚本（`src/components/optional-analytics.tsx`：`/child` 直接 return null，Clarity 仅 `/app`）。

### 1.1 Cloudflare（托管 / API / 数据库 / 日志 / 入站邮件）

| 字段 | 内容 | 证据 |
|---|---|---|
| 组件 | Workers（含静态资产）、D1（`homework-tracker-kids-db`，含内建 Time Travel 30 天时点恢复）、Workers Logs/Observability（采样率 1）、Email Routing（入站转发）；不使用 R2 备份（2026-10-14 Owner 定稿：数据库恢复以 D1 Time Travel 为准，零开发、真实存在） | `wrangler.jsonc`：无 R2 binding（与政策一致）；Time Travel 为 D1 内建能力，无需配置 |
| 数据 | 全部业务数据（账户、家庭、孩子、任务、积分、奖励、订阅状态）；日志仅 request_id/路由/状态码/耗时/非敏感错误类型（Gate 0 纪律） | `wrangler.jsonc` observability 注释 |
| 目的 | 托管、API、主数据库、运维日志、收件转发 |  |
| 处理地区 | Cloudflare 全球边缘网络（数据可在其全球节点处理）；D1 主库位置取决于创建时的 location hint `[待确认：dashboard 查看]` | Cloudflare 文档 |
| 子处理方 | Cloudflare 集团内实体 + 数据中心运营商等（DPA 一般授权条款） | DPA §4.3 |
| 保留期限 | D1 主数据：随账户存续/删除请求；D1 Time Travel 恢复窗口：30 天滚动；Workers Logs：Free 3 天 / Paid 7 天（2026-12-01 起统一日志模型默认 7 天） | developers.cloudflare.com/observability/pricing；Time Travel 见 developers.cloudflare.com/d1/time-travel/ |
| 删除方式 | 账户删除流程删 D1 主库数据；日志到期自动滚动清除；Email Routing 不落邮箱存储（转发型） |  |
| 条款链接 | DPA：https://www.cloudflare.com/cloudflare-customer-dpa/（Self-Serve 协议自动并入，含 SCC）；服务条款：https://www.cloudflare.com/terms/ |  |

### 1.2 Google OAuth（登录）

| 字段 | 内容 | 证据 |
|---|---|---|
| 数据 | Google subject ID、email（不存密码/token/显示名/头像） | `src/lib/server/auth.ts`；privacy-policy-draft §1 |
| 目的 | 家长账户创建与登录 |  |
| 处理地区 | 是（境外）。Google 可在其维护技术运营的任何国家处理 | Google 隐私政策 |
| 子处理方 | Google 集团 |  |
| 保留期限 | 我方存储：账户存续期；Google 侧：随 Google 账户 |  |
| 删除方式 | 用户删除本站账户即删 subject/email；用户可在 Google 账号权限页断开应用（myaccount.google.com/permissions） |  |
| 条款链接 | Google 隐私政策：https://policies.google.com/privacy ；API 用户数据政策：https://developers.google.com/terms/api-services-user-data-policy |  |

### 1.3 PayPal（收款/订阅/退款）

| 字段 | 内容 | 证据 |
|---|---|---|
| 数据 | 支付与订阅状态（客户/订阅 ID、计划、金额、状态、退款状态）；不留存卡号/银行凭证 | `src/lib/server/paypal.ts`（仅 PLAN/CLIENT/WEBHOOK 环境变量）；privacy-policy-draft §1 |
| 目的 | 订阅收款、自动续费、退款、争议 |  |
| 处理地区 | 是（境外）。合约主体按账户注册地适用对应 PayPal 实体 `[待确认：中国区个人卖家账户对应的签约实体，登录 PayPal 法律页面核对]` |  |
| 子处理方 | PayPal 集团及其合作收单/风控机构 `[待确认：账户对应版本隐私通知中的清单]` |  |
| 保留期限 | 依 PayPal 法律/支付合规要求（交易记录保存多年） |  |
| 删除方式 | 按 PayPal 规则；商户侧无法删除其合规留存 |  |
| 条款链接 | 隐私通知（登录账户查看对应版本）：https://www.paypal.com/webuser/mpp/ua/privacy-full ；法律中心：https://www.paypal.com/legalhub |  |

### 1.4 Google Analytics 4（产品分析，可选同意后）

| 字段 | 内容 | 证据 |
|---|---|---|
| 数据 | 仅非敏感事件；开启 `anonymize_ip`；不发 subject/email/工作区/孩子 ID/任务文本/PIN/token；**孩子端（/child）不加载** | `src/components/optional-analytics.tsx` |
| 目的 | 公开页+家长页产品分析 |  |
| 处理地区 | 是（境外，Google 全球处理；可选 EU 数据限制未开启 `[待确认]`） |  |
| 子处理方 | Google 集团 |  |
| 保留期限 | **定稿 14 个月**（Owner 2026-10-14 批准，用户级事件数据；后台由 Owner 本人在 Admin→Data Settings→Data Retention 设置，上线前确认生效并回记实际值） | support.google.com/analytics/answer/7667196 |
| 删除方式 | 用户拒绝/撤回同意后不再采集；GA4 属性可整体删除；Google 侧到期自动删除 |  |
| 条款链接 | GA 条款：https://marketingplatform.google.com/about/analytics/terms/en-US/ ；隐私：https://policies.google.com/privacy |  |
| 备注 | 测量 ID `G-VCP3SSZTPK`（2026-10-21 起新资源，Owner 删坏流重建；`G-50SDR7T7GD` 为坏流已弃，旧 `G-XQ00TDYZMH` 已回收停用。代码内默认值，env `NEXT_PUBLIC_GA4_ID` 可覆盖）；仅在 consent=granted 时加载 |  |

### 1.5 Microsoft Clarity（家长端热图/会话分析，可选同意后）

| 字段 | 内容 | 证据 |
|---|---|---|
| 数据 | 仅同意后的家长端（/app/*）行为数据；公开页、PIN 页、孩子端一律不加载 | `src/components/optional-analytics.tsx`（仅 isParentArea 加载） |
| 目的 | 热图与会话回放分析 |  |
| 处理地区 | 是（境外）。Clarity 数据存储于 Microsoft Azure **美国数据中心** | clarity.microsoft.com/privacy |
| 子处理方 | Microsoft Corporation（我方为中国运营者，合约方为 Microsoft Corporation 或其关联实体） | Clarity FAQ |
| 保留期限 | 点击/聚合数据 9 个月；会话回放 30 天；标注/收藏会话 9 个月（到期连同备份删除） | learn.microsoft.com/clarity/setup-and-installation/data-retention（2026-06-30 版） |
| 删除方式 | 用户拒绝/撤回同意后不再采集；项目内数据到期自动删除；可在 Clarity 项目中删除 |  |
| 条款链接 | 条款：https://clarity.microsoft.com/terms ；隐私：https://clarity.microsoft.com/privacy ；Microsoft 隐私声明：https://privacy.microsoft.com/privacystatement |  |
| 备注 | 项目 ID `ypvizpzor6`（env `NEXT_PUBLIC_CLARITY_ID` 可覆盖）；不得对外宣称 Microsoft 认可本产品场景 |  |

### 1.6 Plausible Analytics（自托管聚合访问统计，可选同意后）

| 字段 | 内容 | 证据 |
|---|---|---|
| 组件 | 开源自托管实例 `plausible.shipsolo.io`（Owner 自有实例，多站共用：homework-kid.online、sellfeecalculator.com）；无 cookie、无个人数据、无跨站/跨设备跟踪，仅聚合计数（页面 URL、referrer、国家、设备大类） | plausible.io/docs（CE 特性）；sellfeecalculator site.config.json 同实例 |
| 数据 | 仅同意后的公开页+家长页聚合计数；不发 subject/email/工作区/孩子 ID/任务文本/PIN/token；**孩子端（/child）不加载** | `src/components/optional-analytics.tsx`（consent=granted 且非 /child 才渲染） |
| 目的 | 无 cookie 的产品访问统计（与 GA4 互补） |  |
| 处理地区 | 自托管实例所在服务器 `[待确认：Owner 告知实例部署位置]` |  |
| 子处理方 | 无第三方子处理方（自托管，数据不经 Plausible 官方 SaaS） |  |
| 保留期限 | 自托管默认 **12 个月**（聚合统计到期自动删除）`[待确认：Owner 在实例 Settings → data retention 核对实际值并回记；API 需 key，本机无凭据无法实读]` | Plausible CE 文档默认值 |
| 删除方式 | 用户拒绝/撤回同意后不再采集；实例内数据到期自动删除；可整体删除站点数据 |  |
| 条款链接 | 实例隐私口径按自托管运营者负责；开源项目文档 https://plausible.io/docs |  |
| 备注 | 引入 `5755d12`（langxing08，9-29）原挂根 layout 无门加载、/child 命中、政策零披露 → 2026-10-21 P0 热修（卡 t_0039734d，墨帅裁决）：并入 consent gate + /child 排除 + 政策/台账披露；script URL/env `NEXT_PUBLIC_PLAUSIBLE_SCRIPT_URL`、域 `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` 可覆盖 | git log；mojie-plausible-coppa-audit-v1.md |

### 1.7 邮件服务（事务邮件 + 收件/客服）

| 字段 | 内容 | 证据 |
|---|---|---|
| 现状 | 三个域名邮箱 `support@ / privacy@ / billing@homework-kid.online` 经 **Cloudflare Email Routing** 转发至个人收件箱 `dennis.donght@outlook.com`（Microsoft Outlook，美国处理 `[待确认：Outlook 处理地区按微软口径]`）；**MVP 阶段不出站系统邮件（Owner 2026-10-14 定稿），隐私政策已删事务邮件服务商表述；未来接入出站邮件前先定服务商并同步政策** | checklist Gate 4；仓库 grep 无 resend/sendgrid/smtp |
| 数据 | 客服、隐私请求、账单往来中的用户主动提供信息 |  |
| 目的 | 通知、客服、隐私请求处理 |  |
| 处理地区 | 境外（Cloudflare 转发 + Microsoft 收件）；MVP 无出站系统邮件，无出站服务商 |  |
| 保留期限 | 个人收件箱内邮件：按人工清理 `[待确认：定一个清理周期，建议请求办结后保留 ≤12 个月]`；转发过程不落存储 |  |
| 删除方式 | 手动删除收件箱邮件；未来若接入出站邮件，按届时服务商规则处理 |  |
| 条款链接 | Email Routing：https://developers.cloudflare.com/email-routing/ ；Microsoft 隐私声明：https://privacy.microsoft.com/privacystatement |  |

## 2. 发现的差异与风险（上线前须处理）

- **P1｜R2 备份声明与实际不符**：privacy-policy-draft §5 原含「Cloudflare R2 加密备份（≤30 天）」英文表述，但 `wrangler.jsonc` 无 R2 binding、仓库无备份脚本。**→ 已处理（2026-10-14，Owner 拍板，卡 t_66099f90）**：从隐私政策与 live 页删除 R2 表述，数据库恢复口径改为 Cloudflare D1 内建 Time Travel（30 天时点恢复，零开发、真实存在）；privacy-policy-draft / 本台账 / src/app/legal.tsx 三处已同步。
- **P1｜事务邮件服务商未定**：隐私政策草稿原含「Cloudflare Email Service 出站事务邮件」英文表述，但代码无出站邮件实现，且 Cloudflare 无通用对外事务邮件产品。**→ 已处理（2026-10-14，Owner 拍板）**：MVP 阶段不出站系统邮件，隐私政策与 live 页已删该表述；未来接入出站邮件前先定服务商并同步政策（另开卡）。
- **P1｜GA4 保留期设置待核对**：默认用户级数据 2 个月。**→ 已定稿 14 个月（2026-10-14，Owner 批准）**：GA4 后台由 Owner 本人在 Admin→Data Settings→Data Retention 设置；上线前复核已生效并回记实际值。
- **P0｜Plausible 无同意门加载且命中 /child、政策零披露**（2026-10-21 mojie 审计坐实，见 mojie-plausible-coppa-audit-v1.md）：脚本 `5755d12` 起挂根 layout 全站无条件加载，/child 孩子页同样命中（COPPA 红线），且 privacy-policy-draft/legal.tsx 零披露（违反"法律页与事实一致"红线）。**→ 已处理（2026-10-21，卡 t_0039734d，墨帅红线裁决：同意门+/child 排除+政策披露）**：layout 移除无门 Script，并入 `optional-analytics` consent gate（Accept 前 0 加载）；/child 与 GA4 同口径排除；privacy-policy-draft/legal.tsx/cookies 页补 Plausible 披露段；台账加 §1.6。
- **P2｜PayPal 合约实体与隐私通知版本**：登录账户核对适用的 PayPal 实体及对应隐私通知，替换 `[待确认]`。
- **P2｜D1 location hint**：dashboard 确认主库位置，写入台账。
- **P2｜Outlook 个人收件箱作客服通道**：含用户个人信息的客服邮件长期存于个人邮箱，建议定清理周期；长期可考虑迁到专用工作台。

## 3. 剩余 Gate 3 勾选项落点

- 确认每个服务处理地区/子处理方/保留/删除：见上表，`[待确认]` 项按第 2 节处理。
- 个人信息保护影响评估（PIIA）：以上表为输入另做一卡（真实数据流定稿后）。
- 是否需要标准合同/备案/其他出境路径：**并入 Gate 1 问 7**，由会计师/律师给结论（见 `modun-gate1-consultation-pack-v0.md`）。
- 任务标题、说明、兑换 Note 按可能含儿童信息处理：privacy-policy-draft §3 已有此口径，维持。
- 儿童数据不发给 GA4/Clarity/日志/错误监控/邮件：代码已隔离（analytics 组件 + Gate 0 日志纪律），QA 上线前复核构建产物。

## 4. Privacy Policy 供应商披露段（英文，供后续法律页更新卡使用）

> 下面的文字是**建议稿**，替换 privacy-policy-draft §5/§4 中的"final provider names will be added"占位。`[To be confirmed]` 项未定稿前不得发布。

```text
We use the following service providers to operate the Service. These providers
may process personal information in countries other than your own, including
the United States; where required, transfers rely on the safeguards described
in their terms (such as Cloudflare's Data Processing Addendum incorporating
the EU Standard Contractual Clauses).

- Cloudflare, Inc. — hosting, application delivery, API processing, the
  application database (D1, including its built-in Time Travel point-in-time
  recovery with a 30-day restore window), operational logs (retained up to 7
  days), and inbound email routing. The Service does not currently send
  automated outbound system emails.
  https://www.cloudflare.com/cloudflare-customer-dpa/
- Google LLC — account sign-in via Google OAuth (account identifier and
  email) and, only with your consent, Google Analytics 4 on public and
  parent-facing pages (never in the child area). Google retains user-level
  analytics data for 14 months per the property's retention setting.
  https://policies.google.com/privacy
- Plausible Analytics (self-hosted at plausible.shipsolo.io) — cookieless,
  aggregated page-view statistics on public and parent-facing pages only,
  after your consent (never in the child area); no cookies, no personal
  data, no cross-site tracking; statistics auto-expire after 12 months
  (self-hosted instance default).
- PayPal — subscription payments, renewals, refunds, and disputes; PayPal
  processes payment data under its own privacy notice. [To be confirmed:
  entity per account]
- Microsoft Corporation — Microsoft Clarity heatmaps and session recordings
  on approved parent pages only, after your consent (data stored in US data
  centers; recordings retained 30 days, aggregated data up to 9 months);
  and Microsoft Outlook for our support/privacy/billing inboxes.
  https://clarity.microsoft.com/terms
```

## 5. 回写

`mvp-launch-gate-checklist.md` Gate 3 表格中"待补/待确认"各格的可填值以本文为准；`[待确认]` 项关闭后再更新清单状态。
