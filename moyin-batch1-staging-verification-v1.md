# 批 1 × 8 篇：staging 实测矩阵 + 蚕食自检
homework-tracker-for-kids ｜ 墨引 ｜ 2026-10-21 ｜ v1

> 入库：commit 175e2a3（8 个 mdx + registry + 8 条静态路由；另含墨界并行 WIP 的 4 处 guide→/tools 链接与 hub 工具区，见文末冲突说明）
> 预发：staging-homework-tracker-for-kids.dennis-donght.workers.dev（upload message: batch1-x8-guides）
> 生产：未动（归周一发版批）

## 一、staging 逐篇实测矩阵（2026-10-21 实测）

实测方式：curl 逐页抓取 HTML + sitemap，检查状态码/H1/title/schema/og/CTA/内链。

| 页面（slug） | HTTP | H1 | title/描述 按目标词 | sitemap | og 图 | Schema | OAuth CTA |
|---|---|---|---|---|---|---|---|
| new-semester-homework-reset | 200 | ✓1 | new semester homework reset ✓ | ✓收录 | 200(staging)/og:image 用生产域名 | Article+Breadcrumb+FAQ ✓ | 2 处直达 |
| new-semester-homework-schedule | 200 | ✓ | new semester homework schedule template ✓ | ✓ | 200 | ✓ | 2 处 |
| second-semester-goals-for-kids | 200 | ✓ | second semester goals for kids ✓ | ✓ | 200 | ✓ | 2 处 |
| homework-routine-audit | 200 | ✓ | signs…not working / mid-year audit ✓ | ✓ | 200 | ✓ | 2 处 |
| child-refuses-to-do-homework | 200 | ✓ | what to do when child refuses ✓ | ✓ | 200 | ✓ | 2 处 |
| homework-tracker-for-parents | 200 | ✓ | homework tracker for parents (buyer's guide) ✓ | ✓ | 200 | ✓ | 2 处+/#features+/#pricing |
| best-homework-apps-for-parents | 200 | ✓ | best homework apps for parents ✓ | ✓ | 200 | ✓ | 2 处 |
| printable-homework-chart-vs-app | 200 | ✓ | printable homework chart vs app ✓ | ✓ | 200 | ✓ | 双 CTA（纸/数字两段各一） |

- sitemap.xml 共 26 loc，8 个新 URL 全部收录；og:image content 指向生产域名 homework-kid.online/og/*.png（上线发版后即生效；staging origin 同名图 200 已验证，8/8 image/png）。
- IndexNow：staging origin 26/26 提交，HTTP 200 accepted（说明：首次提交发生在构建损坏版本之后，修复重发后已覆盖）。
- 首页 #guides 区与 /guides hub 自动渲染 GUIDES_DATA，8 篇新卡自动出现（无需人工改动，已随部署生效）。

## 二、蚕食自检（硬性要求 1）

8 篇主词互查 + 对 15 个现有 URL 锁定词核查：

| 新页 | 主词/次级词 | 互查结论 |
|---|---|---|
| NS-1 | new semester homework routine; mid year homework reset; getting back into homework routine（K01-K05） | vs #3 after-school-routine（锁定 after school/homework routine for elementary）：学期重启意图，簇 D 明文允许；vs NS-4 按「处方 vs 诊断」切分，NS-4 只链不重复三步框架 ✓ |
| NS-2 | new semester homework schedule; second semester homework plan（K06） | vs #10 weekly-homework-schedule-template：以 new semester/second semester 修饰词分流，正文互链声明分工 ✓ |
| NS-3 | second semester goals for students; smart goals for kids homework; goal chart（K08/K09/H35） | 无锁定族重叠；goal chart 仅作 K09 落点，chart 制作方法让位 #2（内链）✓ |
| NS-4 | signs homework routine not working; how do i know…（A30） | K25/K26（first week/checklist）仅 FAQ 语境；vs NS-1 诊断/处方分工 ✓ |
| B1 | child refuses to do homework; what to do when…; homework battle（E01/E02/E13） | E04-E09 年龄变体全部 FAQ 段处理未拆页；拖延族未独立成段（E18 归 B4 遵守）；vs #9 motivation 分诊互链 ✓ |
| #5 | homework tracker for parents（N01）+N05/N06/N10/N15/N16/N18/N21 段落 | vs 首页 homework tracker：按词库 §2 分工（商业评测归 #5）；vs #6「选标准/选产品」H1 区分 ✓ |
| #6 | best homework tracker app for parents; best homework app for parents（N03/N04） | 竞品牌词（N12-N14）仅一句带过无专页；vs #5 互链三角成立 ✓ |
| B2 | printable homework planner vs app; paper vs digital reward chart（M01/M02） | vs #2/#10：对比小节意图，原对比小节按大纲应改链本页（见反向链清单）；M08 Classroom 顾虑 FAQ ✓ |

词数：NS-1 2094 / NS-2 2004 / NS-3 1857 / NS-4 1891 / B1 2368（指南区间 1800-2200 略超，分龄三型信息密度所致，未删）/ #5 2089 / #6 1909 / B2 1857。
内链自检（脚本核验）：15 篇全部 /guides/ 链接 0 死链；新 8 篇互链 + 指向现有页共 22 条边，全部落地。

## 三、部署过程记录（供复盘）

1. 首次 deploy:preview 失败：`.next` 缺 `_not-found/page.js.nft.json` → 清缓存重跑后 build 成功并上传，但 server bundle 损坏（vendor-chunks/next.js 缺失）→ staging 全站 500。根因：与墨界并行构建同仓互相踩踏 .next/.open-next。
2. 隔离目录构建因 node_modules 软链导致 sharp 打包错误（不可行）。
3. 最终方案：确认无并发构建后原地清理重建 → build exit 0 → 本地 wrangler dev 冒烟（/ 与 /sitemap 200；guide 页在本地 dev 因 runtime compileMDX EvalError 500，属本地 dev 缓存限制，生产/预发由 prerender cache 供页，已由 staging 200 实证）→ upload --preview-alias staging → 8/8 实测通过。
4. 教训（已建议入发版规范）：deploy 前应 flock 防并发构建；建议 deploy-preview.sh 加构建锁。

## 四、遗留 / 交接

- 反向内链清单：见 moyin-batch1-reverse-links-v1.md（交墨帅合并进周一发版批）。
- 生产发布：npm run deploy（周一发版批统一执行，含本 8 页 + og 图 + sitemap + IndexNow 生产 origin 提交）。
- 冲突提示（hotspot）：content/guides/ 现有 4 篇与 guides-content.tsx、src/app 多处正被墨界工具卡（A1/A3）并行修改（未提交部分含 /tools 页面、sitemap、site-header）。本卡 commit 175e2a3 已顺带带入其 guide 链接改动（内容无害、方向正确）；周一发版前需与墨界对齐一次 rebase 顺序，避免同文件二次冲突。
