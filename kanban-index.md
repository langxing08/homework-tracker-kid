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
| PayPal 切 live 终局批 | 小额真实冒烟（含年付退款）+ webhook 告警上生产 + 凭据轮换 + 清 2 个 e2e 号 | 墨枢 | 等前置 |
| SEO 内容批 #4/#5/#6 | 商业词等 GSC 排名信号；#4 等 11 月底 90 天数据 | 墨引 | 等数据 |
| 外链投放清单 | 内链到上限，下一杠杆外链（目录/PH/Reddit），先列清单过目 | 墨引 | 待老板点头 |
| 合规 Gate1/3 | 税务咨询材料包 + 跨境数据台账补全 | 墨盾 | ready |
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

## 三、老板侧待办（无法代办，随卡跟踪）
1. ~~Google OAuth Publish~~ ✅ 2026-10-14 已发布正式版（t_6b695233 done）；随手抽查：无痕+非测试名单 Google 账号登录一次
2. GSC 手动「请求编入索引」（7 篇 guides，可选加速）
3. PayPal live 前的税务/律师咨询拍板（Gate 1，材料包已备好：modun-gate1-consultation-pack-v0.md）
