# Homework Tracker for Kids — MVP 法律与合规交付说明

> 本文是产品和工程交付草案，不构成法律意见。正式发布前，所有占位符必须替换为真实信息；全球用户开放时，应根据实际用户地区继续复核当地要求。

## 1. 运营主体与联系方式

MVP 按个人经营者（sole proprietor / individual operator）运营，实际经营地在中国，不虚构 LLC、Inc. 或其他公司实体。

正式页面统一使用以下信息：

```text
运营主体法定名称：DONG HAITAO
实际经营国家/地区：中国
实际经营省/直辖市/自治区：the service provider’s jurisdiction
实际经营城市/辖区：the service provider’s jurisdiction
网站域名：homework-kid.online
支持邮箱：support@homework-kid.online
隐私请求邮箱：privacy@homework-kid.online
账单/退款邮箱：billing@homework-kid.online
三个地址均转发至：dennis.donght@outlook.com

计划生效日期：2026-09-14（正式发布法律页面当天）
计划最后更新日期：2026-09-14（若发布前内容有修改，则改为实际最终修改日）
```

如果当地法律或支付服务要求公开个人地址，不在产品文档中自行猜测；先确认具体披露要求，再决定公开地址、注册代理地址或其他合法联系地址。

- PayPal 商户主体名称：`DONG HAITAO`
- Cloudflare 账户主体名称：`DONG HAITAO`
- 法律页面运营主体：`DONG HAITAO`
- 上线前应核对三者与付款收据、税务/会计记录一致。

## 2. 必须发布的页面

正式启用 Google OAuth、PayPal、GA4 或 Clarity 前，至少准备并发布：

```text
/privacy  — Privacy Policy
/terms    — Terms of Service
/refunds  — Refund Policy
/cookies  — Cookie Policy
```

如产品页面需要教育免责声明，再发布：

```text
/disclaimer — Disclaimer
```

所有页面的页脚必须互相链接，并提供 `support@homework-kid.online`。隐私请求和账单/退款请求分别提供 `privacy@homework-kid.online` 与 `billing@homework-kid.online`。

## 3. 产品口径

- 产品面向全球中小学生家长；家长是注册、付费、配置和主要使用者。
- 孩子不是独立注册用户，只能使用家长账户下的受限孩子入口中的受限功能。
- 共享 PIN 只提供软隔离，不宣传为孩子级强身份认证。
- 不承诺提醒、打印或 PDF 导出；PDF 导出仍是 Waitlist。
- 不宣传“COPPA compliant”“全球完全合规”或“无风险”等未经法律审查的结论。

## 4. 数据与第三方披露基线

### 家长账户

- Google subject：用于账户唯一标识。
- Google email：用于账户联系、登录相关通知和账单支持（最终用途需与实现一致）。
- 不保存 Google access token、display name 或头像。

### 工作空间与孩子数据

- 后台自动创建的 `parent_workspace`、孩子昵称、任务、积分、奖励、兑换记录和相关状态；不保存或展示家庭名称。
- 不主动收集孩子真实姓名、生日、学校、邮箱、照片、位置、身份证件、作业附件或答案。
- 任务标题、说明和兑换 Note 可能包含家长输入的自由文本，因此不得声称“完全不处理儿童相关数据”。

### 第三方

上线前按实际启用情况披露：

- Cloudflare Pages/Workers：托管、边缘处理和应用 API。
- Cloudflare D1：应用数据库。
- Cloudflare R2：加密备份和归档。
- Cloudflare Workers Logs/Observability：运行日志、诊断和基础错误监控。
- Cloudflare Email Service：发送系统和事务邮件。
- Cloudflare Email Routing：接收并转发 `support@homework-kid.online`、`privacy@homework-kid.online`、`billing@homework-kid.online` 至 `dennis.donght@outlook.com`；该目标收件箱由 Outlook 提供，须在最终服务清单和隐私披露中保留。
- Cloudflare CDN/缓存：静态资源交付。
- 本地字体和 SVG 图标：减少额外第三方资源请求。
- Google OAuth：登录和身份验证。
- PayPal：订阅支付、自动续费、订阅状态和退款处理。
- Google Analytics 4：公开页面和家长端产品统计；孩子端不加载。
- Microsoft Clarity：仅在认证家长端、有效分析同意且通过页面白名单时用于行为分析、热图和会话录制；孩子端不加载。

## 5. 儿童与家长控制

- 创建第一个孩子前，要求家长/法定监护人勾选确认。
- 记录确认时间、政策版本、家长账户标识和同意类型。
- 提供删除单个孩子和删除整个账户（含后台 `parent_workspace`）的入口。
- 主库删除后立即删除；普通备份最多保留 30 天；支付/税务记录按适用法律、PayPal 和会计要求单独处理。
- 13 岁以下儿童可以使用，但不能自行注册；家庭归属容器由系统自动创建。
- 正式上线前仍需完成 COPPA 适用性和家长同意机制复核；勾选记录不能自动宣称满足所有地区的可验证家长同意要求。

## 6. 分析工具控制

- 默认不加载非必要分析工具。
- 用户拒绝分析不影响核心功能。
- 用户撤回分析同意后停止后续采集并清理相关 Cookie/存储（以工具能力为准）。
- Clarity 仅限认证家长页面白名单；登录、PIN、孩子入口、任务编辑、兑换、凭证管理、账户删除和支付敏感页面禁用。
- 不发送 email、Google subject、家庭 ID、孩子 ID、孩子昵称、任务内容、积分明细、兑换 Note、PIN、访问 Token 或自由文本。
- 保留 `CLARITY_ENABLED` 生产关闭开关。
- 工程控制不等同于 Microsoft 书面批准；不在对外文案中声称获得批准。

## 7. 订阅与退款口径

- Basic：$9.90/月或 $99/年，最多 2 个孩子。
- Plus：$19.90/月或 $199/年，最多 5 个孩子，最多 20 个任务模板。
- 标价未含税；结账时按适用地区显示税费。
- PayPal 订阅自动续费；结账前显示金额、周期、下一次扣款和取消方式。
- 退款不承诺自动处理；按 PayPal 规则和商户退款政策处理，具体退款金额、可能扣除的支付处理费及适用例外须在 Refund Policy 和结账前说明中明确。
- 续费原则上不退款，但保留法定例外、未经授权扣款和错误扣款例外。
- 取消订阅不等于退款；取消后权限保留至当前计费周期结束，除非支付状态另有变化。
- 支付失败后进入只读；退款确认后按订阅状态撤销对应权益。

## 8. 全球 MVP 边界

- 全球用户可访问；默认 US / English 文案和美国定价/支付体验。
- 家庭默认时区为 `America/Los_Angeles`。
- 不把美国方案表述为自动适用于所有国家。
- Privacy/Terms/Cookie/Refund 页面应包含跨境处理、隐私请求和适用地区说明。
- EEA/UK/瑞士等地区的非必要分析工具须在有效同意后加载。
- 后续全球化前重新评估地区年龄规则、儿童隐私、消费者退款、税费、Cookie/追踪、跨境传输、语言和本地支付。

## 9. 上线前阻塞项

发布状态口径：合规评估与页面草稿阶段已完成（`[DONE]`）；下列为正式上线前必须替换或实现的项，未闭合前不得发布法律页或开放真实收费。

- [x] 域名邮箱已确定并计划转发至 `dennis.donght@outlook.com`：`support@homework-kid.online`、`privacy@homework-kid.online`、`billing@homework-kid.online`。
- [ ] 逐个发送测试邮件，确认收件、回复和垃圾邮件处理正常。
- [x] 法律页面计划日期：Effective date `2026-09-14`；Last updated `2026-09-14`。若正式发布前内容发生变化，Last updated 改为实际最终修改日期；若 9 月 14 日未正式发布，Effective date 顺延到实际首次公开日期。
- [ ] 完成并发布 Privacy、Terms、Refund、Cookie 页面。Privacy 和 Cookie 已形成草稿：`privacy-policy-draft.md`、`cookie-policy-draft.md`；仍需替换占位符、补齐最终服务清单并发布。
- [ ] 确认最终托管、数据库、日志、备份、错误监控、邮件、CDN 和第三方资源清单。
- [ ] 实现第一个孩子创建前的家长确认及版本化记录。
- [ ] 实现家长删除孩子/家庭，并验证主库、缓存、session、token 和备份处理。
- [ ] 验证孩子端不包含 GA4、Clarity、广告或非必要第三方脚本。
- [ ] 验证 Clarity 仅在家长端白名单页面、有效同意和生产开关开启时加载。
- [ ] 核对结账页、PayPal 配置、退款页和实际订阅状态一致。
- [ ] 对全球开放范围进行法律复核；在复核前不得宣称全球完全合规。

## 10. 已确认的 MVP 决策

- 允许 13 岁以下儿童使用，但只能由家长创建和控制；孩子不能独立注册。
- MVP 先完成法律页面、运营主体和支付披露，再开启付费。
- 全球用户可访问；支付按 PayPal 实际支持的地区开放。
- 运营形式：个人经营者；法定名称：DONG HAITAO；实际经营地：the service provider’s jurisdiction。
- 美国 California / Los Angeles 不再作为运营所在地；美国仅作为面向用户和支付/法律评估的重点市场之一。

## 11. 自动续费的工程要求

由于产品面向全球用户，并使用 PayPal 自动续费，自动续费流程不能只依赖 Terms 页面；还应满足用户所在地区和支付服务适用规则。California 的要求仍作为美国用户的重要基线处理；其他地区上线前按适用法律复核：

- 在付款确认前，以清晰、醒目的方式显示套餐、首次收费、续费金额、续费频率、自动续费条件、取消方式和适用税费说明。
- 使用未预选的明确确认控件记录用户对自动续费条款的主动同意，并保存同意证据。
- 付款后发送可保存的确认信息，包含自动续费条款、取消政策和取消方法。
- 提供在线、直接、无需联系客服的取消流程；不能只要求发送邮件。
- 年付方案及持续订阅应设计续费提醒、价格变更通知和取消入口；具体触发时间上线前按适用法律复核。
- 保存每次自动续费同意记录至少 3 年，或合同终止后 1 年，以较长者为准；支付和订阅状态记录按 PayPal/法律要求另行保留。
- 7×24 小时试用如果会转为付费，必须在试用开始、转付费前和确认邮件中清楚说明转付费条件及取消方式；当前产品若试用到期仅只读、不自动转付费，应明确保持该设计。

## 12. 仍需确认的上线信息

以下信息会影响最终法律页面或生产配置：

- `homework-kid.online`：正式域名。
- `support@homework-kid.online`、`privacy@homework-kid.online`、`billing@homework-kid.online`：均转发至 `dennis.donght@outlook.com`；上线前须逐个发送测试邮件并确认可收取。
- 法律页面计划生效日期：`2026-09-14`，仅在页面正式发布当天使用；计划最后更新日期同为 `2026-09-14`，发布前如有改动则按实际最终修改日更新。
- 最终托管、数据库、日志、备份、错误监控、邮件、CDN、字体和其他第三方服务。
- [x] 已确认实际经营地：中国，北京市，the service provider’s jurisdiction；美国 California / Los Angeles 不作为运营所在地。
- 上线前需分别核对中国经营地要求，以及目标用户所在地区的消费者、隐私、儿童数据和税费规则；PayPal 基础收款流程已验证，自动续费、退款、取消、提现和 webhook 属于后续开发/运营验证。
- [x] Cloudflare 账户和 PayPal 商户账户的主体名称均使用 `DONG HAITAO`；PayPal 沙箱和正式环境收款流程均已验证通过；仍需确认订阅、结算和账户限制等具体能力。

## 13. 中国经营与跨境处理：现在决定、上线前核验

这两类事项不建议等到有流量后再首次处理。建议现在完成架构和产品边界决定；在收集真实用户数据、接入真实 PayPal 收款和正式上线前完成实际核验。

### 现在就决定

- MVP 继续按the service provider’s jurisdiction个人经营者规划。
- PayPal 基础收款流程已在沙箱和正式环境验证；自动续费、退款、取消、提现和 webhook 由开发阶段验证，本合规阶段不判定其技术可行性。
- 默认最小化收集家长和儿童相关数据；不在儿童端加载 GA4、Clarity、广告或其他非必要第三方脚本。
- 将 Google OAuth、PayPal、Cloudflare、GA4、Clarity 作为可能的境外接收方/处理方纳入数据流图和 Privacy Policy。
- 设计删除、访问、更正、撤回同意和隐私请求流程；不把中国用户数据写入日志、Clarity 或错误监控。

### 上线前必须核验

- 中国实际经营地的个体经营、税务、互联网业务和收款要求；必要时咨询中国律师或会计师。
- PayPal 中国账户类型、跨境收款、订阅/自动续费、退款、结算和目标国家可用性；以 PayPal 实际开户结果和书面产品条款为准。
- 对向境外 Cloudflare、Google、PayPal、Clarity 等提供个人信息的活动开展个人信息保护影响评估，确认是否适用标准合同、备案或其他出境路径；不因用户规模小就自动认为无需处理。
- Cloudflare 资源实际存储、日志、邮件和备份地点；D1 的 `apac` location hint 不等于中国境内存储，也不代表满足中国数据本地化要求。
- 最终用户地区涉及的儿童隐私、消费者退款、税费、Cookie/追踪和跨境传输要求。

### 推荐的风险最低路径

先完成 Cloudflare/Google/PayPal 的测试环境和非真实数据验证，再决定是否对中国用户开放注册；在跨境评估和 PayPal 资格未闭合前，不上线真实收款，不把“全球开放”宣传为“全球合规”。

## 14. 执行清单

具体的逐步执行顺序见：`mvp-launch-gate-checklist.md`。

核心原则：开发可以继续，但 Gate 1–4 完成前只使用虚拟数据，不开放真实儿童数据和真实收费。

## 当前状态

`[NEEDS_REVIEW]`

原因：技术和数据流方案已明确，但 PayPal 中国账户资格、最终服务地域、跨境个人信息处理路径以及中国经营/税务要求尚未完成实际核验。
