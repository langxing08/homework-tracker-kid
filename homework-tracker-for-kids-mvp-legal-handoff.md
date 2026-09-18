# 法律与合规阶段交接摘要

## 当前结论

- 状态：`[DONE]`
- 范围：完成 MVP 法律与合规评估、风险识别、数据与第三方披露基线、法律页面草稿和下游落地约束。
- 不包含：PayPal 自动续费、退款、取消、提现、webhook 的技术验证；这些属于开发阶段支付集成与 QA。
- 重要边界：`[DONE]` 表示本合规阶段交付完成，不表示已取得律师意见、已完成全球各地合规，也不表示正式法律页面已经发布。

## 已确认事实

- 运营主体：个人经营者 `DONG HAITAO`
- 实际经营地：the service provider’s jurisdiction
- 目标用户：全球中小学生家长
- 孩子：只能在家长账户下的受限孩子入口中使用受限功能，不独立注册
- MVP 默认：US / English、美国定价体验、`America/Los_Angeles` 时间基线
- 支付方案决策：目标采用 PayPal 自动续费订阅；当前尚未完成订阅、取消、退款、失败、争议和 webhook 的技术验证，因此暂不开放真实收费。
- 基础设施计划：Cloudflare Pages、Workers、D1、R2、Workers Logs/Observability、Email Service、Email Routing、CDN/Cache
- 登录：Google OAuth；保存 Google subject 和 email；不保存 access token、display name、头像
- 分析：GA4 用于公开页面/家长端；Clarity 仅用于认证家长端、取得分析同意且通过路由白名单的页面；孩子端不加载
- 产品数据：后台自动创建 `parent_workspace`（用户不可见、无家庭名称）、孩子昵称、任务、积分、奖励、兑换记录；任务文本可能包含儿童相关信息
- 删除：主库删除后立即删除；普通备份最多 30 天；支付、税务、会计记录按适用要求单独保留
- 商业口径：7×24 小时试用；Basic `$9.90/month` / `$99/year`；Plus `$19.90/month` / `$199/year`

## 本阶段交付物

- `mvp-legal-compliance.md`：合规评估、运营主体、风险、数据流、第三方映射、儿童数据、分析工具、订阅/退款口径、上线边界
- `privacy-policy-draft.md`：Privacy Policy 英文草稿
- `cookie-policy-draft.md`：Cookie Policy 英文草稿
- `mvp-launch-gate-checklist.md`：开发与上线前检查清单
- `homework-tracker-for-kids-mvp-prd.md`：产品需求及隐私/分析隔离约束
- `homework-tracker-for-kids-prd-brief.md`：家长主导的产品定位简报

## P0：不能在法律页面和产品实现未闭合前上线

- 不得把未实现的自动续费、退款、取消、提现或 webhook 写成已支持。
- 不得发布含 `[DOMAIN]`、邮箱或日期占位符的正式法律页面。
- 不得在孩子端加载 GA4、Clarity、广告、会话录制、热图或其他非必要第三方脚本。
- 不得向 Clarity、GA4、日志或错误监控发送儿童数据、任务自由文本、email、Google subject、家庭/孩子 ID、PIN 或访问 Token。
- 允许 13 岁以下儿童使用时，必须由家长创建和控制；创建第一个孩子前需要记录家长/法定监护人确认。
- 不得宣传“COPPA compliant”“全球完全合规”或其他未经法律审查的保证性表述。

## P1：上线前完成或明确披露

- 替换正式域名、support/privacy/billing 邮箱和生效日期。
- 生成并发布 Terms、Refund Policy；Privacy/Cookie 草稿须按最终服务配置回填后发布。
- 确认实际 Cloudflare 产品、邮件转发目标邮箱、日志字段、保留期、备份生命周期和数据处理地区。
- 根据开发阶段最终支付模式，同步结账页、Terms、Refund Policy、订单邮件和取消入口。
- 完成家长确认记录、删除家庭/孩子、分析同意/撤回和孩子端脚本隔离。
- 对中国经营、税务、互联网业务及个人信息跨境处理进行必要的专业复核；不得把“个人经营者”或“用户少”自动视为豁免。
- 在真实用户上线前做最终数据流和供应商清单复核。

## P2：可以后续全球化

- 多语言法律页面
- 各地区专门消费者和儿童隐私文本
- 本地化支付方式和税费自动化
- 高级数据导出和自动化隐私请求后台
- 高级隐私认证或外部审计

## 给下一个落地页文案与转化结构 Skill

### 可以使用的公开产品口径

- 面向家长的家庭作业与奖励管理工具
- 家长登录后系统自动创建 `parent_workspace` 和默认孩子；家长安排任务，孩子通过受限孩子入口完成部分互动
- 帮助家长组织任务、积分和奖励
- 可使用“家长控制”“家庭使用”“受限孩子入口”等准确表达
- 可以突出清晰的套餐、7×24 小时试用和取消方式，但必须与最终支付实现一致

### 不要使用的表达

- “专为孩子独立使用”
- “孩子可以自行注册”
- “COPPA compliant”
- “全球完全合规”
- “100% safe”“完全安全”“绝不收集任何儿童数据”
- “永久免费”
- “无限孩子”“无限任务”
- “自动续费”——除非开发阶段已经验证并实际启用
- “提醒、打印、PDF 导出已提供”——当前 PDF 导出是 Waitlist
- “PayPal 官方认证”“Microsoft 官方批准”

### 落地页必须保留

- 明确家长是主要用户、注册者、付费者和控制者
- 说明孩子只能使用家长创建的受限功能，不能独立注册
- 价格、试用、收费时间、取消和退款文案必须与结账流程一致
- Footer 链接：Privacy、Terms、Refund、Cookies
- 不把法律页面文字堆进首屏；使用简短、准确、可验证的信任说明

### 给文案/设计/前端的启动提示

> 读取 `/root/projects/homework-tracker-for-kids/homework-tracker-for-kids-mvp-legal-handoff.md` 和 `/root/projects/homework-tracker-for-kids/homework-tracker-for-kids-prd-brief.md`。为 Homework Tracker for Kids 设计面向全球家长的英文 MVP 落地页与转化结构。家长是注册者、付费者和家庭控制者；孩子仅使用家长创建的受限功能。不得暗示孩子独立注册，不得声称 COPPA/全球完全合规，不得宣传未实现的提醒、打印或 PDF 导出。支付文案必须把自动续费留为条件项，直到开发验证完成。输出页面结构、首屏、价值主张、功能区、套餐区、FAQ、CTA、法律页 footer 链接和转化事件建议，并将隐私/儿童数据边界转成简洁可信的用户表达。

## 证据与待补项

- 已知依据：用户提供的产品规则、运营主体、Cloudflare/Google/PayPal/GA4/Clarity 计划及 PayPal 沙箱/正式基础收款验证事实。
- 已确认正式域名：`homework-kid.online`。
- [x] 域名邮箱已确定：`support@homework-kid.online`、`privacy@homework-kid.online`、`billing@homework-kid.online` 均转发至 `dennis.donght@outlook.com`；[ ] 逐个完成收发测试并记录结果。
- [x] 法律页面计划日期：Effective date `2026-09-14`；Last updated `2026-09-14`。若正式发布前内容发生变化，Last updated 改为最终修改日期；若 9 月 14 日未正式发布，Effective date 顺延到实际首次公开日期。
- 法律页面草稿不是律师意见；全球开放前仍需按首批目标地区进行必要复核。
- 支付文案：按“支持自动续费”设计价格和结账流程；在代码完成并通过订阅、取消、退款、失败、争议和 webhook QA 前，落地页只能标为计划能力或使用条件性表达，不得暗示已经可用。
- 推荐试用口径：7×24 小时试用结束后不自动扣款；用户主动购买月付或年付后，该付费订阅按结账时明确展示的条款自动续费。
- 退款率 `2% / 5% / 10%` 是经营预测场景，不是对用户承诺的退款比例。

## 下一阶段验收

- [ ] 落地页文案与上述公开口径一致
- [ ] CTA 不把未实现能力写成已实现
- [ ] 价格/试用/退款/续费描述与最终支付模式一致
- [ ] Footer 包含 Privacy / Terms / Refund / Cookies 链接
- [ ] 交付前检查儿童、合规、支付和安全禁用表达

最后状态：`[DONE]`
