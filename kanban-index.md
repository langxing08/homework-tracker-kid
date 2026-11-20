# 作业小管家（homework-tracker-for-kids）Kanban 索引

> 2026-10-14 建档。此前工作分散在各角色 DM 会话，未走板；自本日起统一在
> Kanban 板 `default`（显示名 homework-tracker-for-kids）+ TG 群「作业小管家」topic（thread 1245）维护。
> 规则：老板在群里说需求 → 墨帅建卡派角色 → 核验后在本 topic 汇报。

- 项目仓库：`/root/projects/homework-tracker-for-kids`（本目录）
- 生产：https://homework-kid.online · 预览：https://staging-homework-tracker-for-kids.dennis-donght.workers.dev
- 技术栈：Next.js 15 + OpenNext on Cloudflare Workers · D1 `homework-tracker-kids-db` · Google OAuth · PayPal 订阅
- 部署铁律：见 `DEPLOY.md`（默认 `npm run deploy:preview`，生产 `npm run deploy` 仅 Owner 明示）

## 一、在途/未完成任务（已上板）

| 卡 | 内容 | 角色 | 状态 |
|---|---|---|---|
| Google OAuth Publish | 已完成：2026-10-14 发布正式版 In production，品牌三项+徽标已配 | 墨帅 | done |
| PayPal 切 live 终局批 | ✅ 2026-10-16 done（t_a5f7648b 墨枢，墨帅核验通过）：live product/4 plans/webhook + 主机名路由（prod=live/staging=sandbox）+ live 验签 E2E + sendAlert 上生产；剩 Owner 真实扣款冒烟（$9.90 月付+年付退款） | 墨枢 | done |
| SEO 内容批 #4/#5/#6 | ✅ 已收口（2026-10-20）：Owner 10-19 定调内容产能每天 2 篇级，「等 GSC 信号」判据作废——#5/#6 并入新词库卡 t_1eb894d4 首批，#4 仍等 #2 攒满 90 天数据（11 月底） | 墨引 | 已并入 t_1eb894d4 |
| SEO 词库 500+ 与 8 周批次 | ✅ done（t_1eb894d4，墨帅核验通过：547 词逐行清点一致、16 簇、8 周 86 件、蚕食基准表固化）；首批 10 篇大纲已提取 moyin-batch1-outlines-v1.md 待老板过目，过目即开批 1（10/21-10/25） | 墨引 | done（等老板过目批 1 大纲） |
| 外链投放清单 | 清单 v1 已交付过目（t_7097d287 done）；10-15 提交五件套已给老板，老板自行提交中——平台名回报后建 backlinks.md 台账；PH 素材包待老板点单 | 墨引 | 执行中 |
| 合规 Gate1/3 | 材料包+台账已交付（t_fe95befa done）；隐私修正已上生产（t_66099f90，随 7faae62b）；剩 Gate1 老板预约咨询 | 墨盾 | 执行中 |
| GA4 换新衡量 ID | ✅ done（t_a4ec404b，commit 104635f+6261a83）：ID G-VCP3SSZTPK，代码/台账/两环境部署+实测矩阵全过（未同意零加载、Accept 后 gtag+dataLayer、/child 排除）；deploy 脚本补 Next 版本旗标 | 墨界 | done |
| P0 合规热修 Plausible | mojie 发现+墨帅生产实测坐实：plausible.shipsolo.io 无同意门且 /child 加载、政策零披露（5755d12，9-29 早于政策定稿）——踩「政策与事实一致」+COPPA 双红线；热修卡 t_0039734d（mojie，notify+wake 已订）：同意门+/child 排除+政策披露+台账，staging 全过直上生产 | 墨界 | ready |
| SEO 内链加固批 | 首页 7/7+11 缺失边+signup 信任链，staging 就绪（t_6435b031，commit 1cc995f，墨帅核验通过）；随 GA4 卡同批发版 | 墨引 | done |
| SEO 新页机会分析 | 含 §5 竞品 gap 章修订版（t_806e67b7 done，墨帅核验：10 站实查+gap 矩阵合格；tattoo 引用双文档清零，其中 3 处墨帅补修——角色自报失实已记录）；最大机会=reward chart generator；批 1 大纲待老板过目 | 墨引 | done |
| 内容管线工程化 | ✅ done（t_b534e9b0，墨界，墨帅核验通过）：guides 迁 MDX 数据驱动（9f2c85d），新文章=一个 mdx 文件全自动路由/og/sitemap/IndexNow；7 篇平移零损+修 JSON-LD 重复 | 墨界 | done |
| 批 1 文章生产 ×8 | ✅ done（t_a372151e，墨引，墨帅核验通过：8/8 路由 200/og/sitemap/FAQ schema/OAuth CTA，commit 175e2a3；Owner 已批大纲）；staging 等周一发版批 | 墨引 | done |
| 批 1 工具页 ×2 | ✅ done（t_6f6cced9，墨界，墨帅核验通过：/tools 三路由 200+og+sitemap+内链，commit 4d3e988；375px 真浏览器实测零溢出、生成器水合正常）；批 1 十件已随 GA4 部署全量上生产（b4598654） | 墨界 | done |
| 批 2 工具件 A2 | ✅ done（t_eed21c7c，墨界，墨帅核验通过：routine/checklist 生成器 staging 全套+375px 零溢出，commit 534db53；生产归下批发版） | 墨界 | done |
| 批 2 内容 ×12 | ✅ done（t_3416a86a，墨引，墨帅核验通过：9 新指南+3 升级件 staging 全 200、PDF 资产 200、vitest 174/174、commit 2a928a5）；**已上生产（t_c50d416c 发版批，墨帅核验：生产 36 URL 全 200+同意门保持+IndexNow 36/36，10-23）** | 墨引 | done |
| 批 3 内容 ×12 | ✅ done（t_eb768255，墨引，墨帅核验通过：9 新指南真实 slug 逐一 200、hub 7 场景分组+Tools 区、#3 FAQ 7 条/#9 分龄章在位，commit 558f859）；staging 等 A1 v2 齐后合并发版 | 墨引 | done |
| 批 3 工具件 A1 v2 | ✅ done（t_66517c99，墨界，墨帅核验通过：三档分龄+4 皮肤+320px 零溢出+打印白页存量 bug 修复实证（printToPDF 非空白）、FAQ 7、vitest 214/214，commit 4bd9583）；**批 3 全齐，staging 待老板批上生产** | 墨界 | done |
| P0 热修 GA4 dataLayer | ✅ done（t_a290400a，墨界，墨帅生产实测：命令形式改官方 arguments 对象+shim 先行，gtag.js 确认消费队列（gtm.uniqueEventId 递增），修复前零 collect 静默瘫痪；afefcac→生产 c148418d，10-23）；统计自 10-23 恢复累计 | 墨界 | done |
| 批 4 工具扩展+工程件 | ✅ done（t_59355ddb，墨界，墨帅核验通过：A2 preset×7+深链、A1 goal preset、NS-2 evergreen 倒计时、index-check 脚本实跑 PASS 并入部署流水线，commit f6c6491） | 墨界 | done |
| 批 4 内容 ×11 | ✅ done（t_09b4ccb9，墨引，墨帅核验通过：6 新指南 staging 全 200+3 升级件+vitest 243/243，commit 707bd19）；**批 4 全齐待发版**。附注：批 3 已在生产（45 URL 实测健康，墨帅 10-25 补 IndexNow 51/51） | 墨引 | done |
| 竞品内链锚文本情报 | ✅ done（t_b3e5b259，墨引，墨帅核验通过：10 站 40 页实抓+我站 6 页对照，原始数据交叉复算一致）：友商=「裸词骨架+语境从句血肉」双轨（约4:5）；我站三大缺口=精确主词锚灌 hub（≈0）/同目标多锚变体（缺）/guide 后缀锚 23% 偏高。§6 七条锚规范自批 5 起入每批验收标准 | 墨引 | done |
| 批 5 纵深与互链 | ✅ 内容件 done（t_e0c23d34，墨引，墨帅核验通过：makeup 新页+7 升级，锚规范①②③首批落地实测全中，vitest 247/247，commit 715f120 staging）；工具卡 t_3dc04cb5/t_8be3 在跑，齐后待发版 | 墨引 | done（等工具卡） |
| 批 5 工具×A2 picture preset | ✅ done（t_8be36e39，墨界，墨帅核验通过：picture-routine 第 8 套 preset 深链实测+6 步 emoji 图标预览+320px 零溢出）；剩 t_3dc04cb5（A1 B26） | 墨界 | done |
| 批 5 工具×A1 变体批 | ✅ done（t_3dc04cb5，墨界，墨帅核验通过：preset 4→11+三版式 first-then/coupons/punch-card 深链实测、320px 零溢出、vitest 255/255，commit 868e9af+4ef8077）；**批 5 全齐——批 4+5 合并待老板「上」** | 墨界 | done |
| 批 4+5 发版批 | ✅ done（t_5881e765，墨界，墨帅核验通过：生产 52 URL 全 200、A1 变体在位、同意门保持、IndexNow 52/52 本次由流水线自动跑齐（上批补交的流程缺口已闭环）、Version 7c86752c，11-16）；**批 1-5 全量上生产** | 墨界 | done |
| 批 6 长尾收口×12 | ✅ done（t_c1ef14f7，墨引）：新页 long-term-project-planner+8 升级+工具×2 备文案落链（grades/certificate/age-5/age-10/D40 五处）+E-3 §7-X3 合规复查 PASS+锚规范附卡 13/13 全中（修复 6 处同锚重复、5 页后缀超标压回）；vitest 259/259、staging 实测 10/10+index-check 53/53 PASS（IndexNow 17 条归发版批）；验收文档 moyin-batch6-staging-verification-v1.md | 墨引 | done |
| 批 6 工具×A1 grades+certificate | ✅ done（t_c7466cd5 功能 + 溢出修复随发版批落地）：cert 320px 溢出根因=场景 select min-content 沿三层 grid 无 0 最小值链路顶宽（非竞态，本地 5/5 稳定复现），commit 29d9b13 修复，生产 6/6 硬导航零溢出（t_9af94695） | 墨界 | done |
| 批 6 工具×A2 分龄完整化 | ✅ done（t_0183f9f0，墨界，墨帅核验通过：age-5/age-10 深链+D40 title 原词级免费句、320px 含重试 4 轮零溢出）；批 6 唯一堵点=A1 cert 溢出修复 | 墨界 | done |
| 批 7 交卷批×13 | ✅ done（t_edc61209，墨引，墨帅核验通过：HowTo schema/季节 preset/hub overlay/死链清零/vitest 266/266，commit 2a139f2+e6b1191；86 件对账差异诚实；词库 v2 规划采纳 12/28 启动）——**8 周计划批 1-7 建设侧收官** | 墨引 | done |
| wrangler observability | 可选加固：日志留存 | 墨枢 | 低优先级 |

## 二、已完成归档索引（不重建卡，查证按路径）

### 调研与定位（2026-09-10 ~ 09-12，墨潭 DM）
- 关键词/竞品调研：`research/seo/homework-keyword-autocomplete.json`、`homework-keyword-serp.json`

### 设计（2026-09-14 ~ 09-20，墨影 DM，Stitch 多轮迭代）
- PRD Brief：`homework-tracker-for-kids-prd-brief.md`；MVP PRD：`homework-tracker-for-kids-mvp-prd.md`
- 视觉→前端交接：`05-copy-to-visual-design-handoff.md`、`06-visual-to-frontend-handoff.md`
- Plan Tasks 页定稿：`design/07-plan-tasks-page-handoff.md`
- 孩子端设计（少滑动看全今天+本周逾期、密度/横屏多轮）：`design/CHILD-SPACE-*.md` + 86 个设计文件
- 落地页文案：`landing-page-copy-v1.md`

### 后端（2026-09-22 ~ 09-29，墨枢 DM）
- 后端契约总纲：`design/08-backend-handoff.md`；交接 v2：`design/17-backend-handoff-v2.md`
- 阶段契约：`design/09`(积分) `10`(周复制cron) `11`(提醒轮询) `12`(PayPal订阅)
- PayPal 状态机走查：`design/16-annual-first-charge-failure.md`；Owner 商业原则：`design/13-owner-principles.md`
- 已完成：Phase 1-6 全量（账号/任务/积分/兑换/提醒/PIN/Google OAuth）+ PayPal 全链路（新购/升降级/周期切换/取消/退款/Resubscribe）+ 一次性购买 + 只读九端点 + 周日双 cron 对账 + 双端 30s 同步 + PT 时区统一；58 vitest 全绿
- 家长端 onboarding：`parent-onboarding-workspace-handoff.md`

### 邮箱（已完结，勿动）
- support@/billing@/privacy@homework-kid.online + catch-all → CF Email Routing → `billing-email-worker` 纯转发 Owner outlook（Owner 已实测三地址）

### SEO 工程批（2026-09-29 ~ 10-13，墨引 DM）
- GA4 + Clarity + consent gate + Plausible；guides 信息文章 7 篇（token economy / weekly schedule / ADHD / motivation / track / routine / chart）+ og 图 + FAQ schema + 三轮内链（git 至 `7fd4fda` 10-12）
- sitemap：`src/app/sitemap.ts` + robots；已部署生产并提交 GSC（10-13）
- 外链投放清单 v1（2026-10-14，卡 t_7097d287 墨引，墨帅核验通过）：`moyin-backlink-outreach-list-v1.md` —— A 产品目录 9 个（PH/SaaSHub/AlternativeTo/Homeschool Directory/EdShelf 为 P0）+ B Reddit 家长社区方案 + C 延后池；待老板过目，点头后 48h 内出 PH kit / 目录文案 / Reddit playbook 三份素材包
- 运维：Workers observability 已开启（2026-10-14，卡 t_3aaf8e8e 墨枢，commit a052e47，墨帅核验通过）—— 日志纪律 Gate0 核查无 PII；已部署 preview（version 365defdd），生产未 promote，随下一发版批上线后 dashboard 确认留存生效；顺手项：wrangler 4.133→4.151 可升级

### 合规（部分完成）
- 已有：`mvp-legal-compliance.md`、`privacy-policy-draft.md`、`cookie-policy-draft.md`、`homework-tracker-for-kids-mvp-legal-handoff.md`
- 上线闸门总清单（含未完成项）：`mvp-launch-gate-checklist.md`（状态 NEEDS_REVIEW）
- Gate1 咨询材料包 + Gate3 六服务数据流台账（2026-10-14，卡 t_fe95befa 墨盾，墨帅核验通过）：`modun-gate1-consultation-pack-v0.md` / `modun-gate3-dataflow-ledger-v0.md` —— 七问材料包待老板预约会计师/律师咨询；台账含 3 个 P1（R2 备份声明不符 / 事务邮件服务商未定 / GA4 保留期待设）+ Privacy Policy 供应商披露英文建议稿（待确认项关闭后另卡更新法律页）
- 隐私政策诚实性修正（2026-10-14 Owner 批，卡 t_66099f90 墨盾，墨帅核验通过，commit 937af8b）：删 R2/事务邮件表述→D1 Time Travel 30 天 + 无出站系统邮件；GA4 保留期定稿 14 个月；**已随 PayPal live 批 7faae62b 上生产（2026-10-16 墨帅复验 /privacy 新文案已渲染）**

## 三、老板侧待办（无法代办，随卡跟踪）
1. ~~Google OAuth Publish~~ ✅ 2026-10-14 已发布正式版（t_6b695233 done）；随手抽查：无痕+非测试名单 Google 账号登录一次
2. GA4 Admin → Data Settings → Data Retention 设 14 个月（隐私政策已按 14 个月定稿 2026-10-14 批；设完回记台账）
3. GSC 手动「请求编入索引」（7 篇 guides，可选加速）
4. PayPal live 前的税务/律师咨询拍板（Gate 1，材料包已备好：modun-gate1-consultation-pack-v0.md）
