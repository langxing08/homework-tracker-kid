# 批 3 staging 实测矩阵 + 交付摘要（v1）

环境：https://staging-homework-tracker-for-kids.dennis-donght.workers.dev（deploy:preview，2026-10-23）
范围：词库 §批3 件 1–12（件 13 A1 v2 皮肤归墨界另卡）。commit：`batch 3: 9 new guides ... + 3 upgrades ...`（见 git log）。
生产未动（归周一发版批）；IndexNow 未推（等生产发布后按发版批流程推）。

## A. 新页 ×9 —— 实测全通过

| 页（/guides/…） | 主词簇 | HTTP | sitemap | og 图 | og meta | Article | Breadcrumb | FAQPage | FAQ 正文 | OAuth CTA | canonical→prod | noindex |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| reading-homework-routine | I08-I12/H22/L11 | 200 | ✓ | 200 | ✓ | ✓ | ✓ | ✓(6) | ✓ | ✓ | ✓ | 无 |
| writing-homework-struggle | I16/I17 | 200 | ✓ | 200 | ✓ | ✓ | ✓ | ✓(5) | ✓ | ✓ | ✓ | 无 |
| homework-with-multiple-kids | J08-J11/J13/A40 | 200 | ✓ | 200 | ✓ | ✓ | ✓ | ✓(6) | ✓ | ✓ | ✓ | 无 |
| homework-station-ideas | D18/D19/J12/J13/L22/L23 | 200 | ✓ | 200 | ✓ | ✓ | ✓ | ✓(5) | ✓ | ✓ | ✓ | 无 |
| kindergarten-homework-routine | D20/H08/H09/H21/H27/H40/P11/P30 | 200 | ✓ | 200 | ✓ | ✓ | ✓ | ✓(6) | ✓ | ✓ | ✓ | 无 |
| homework-by-age | H01-H07/H17/H29 | 200 | ✓ | 200 | ✓ | ✓ | ✓ | ✓(6) | ✓ | ✓ | ✓ | 无 |
| homework-folder-system | A14/A15/A16/I30/L25 | 200 | ✓ | 200 | ✓ | ✓ | ✓ | ✓(5) | ✓ | ✓ | ✓ | 无 |
| homework-independence | A18/A19/A26/E41/P03/P04/P30 | 200 | ✓ | 200 | ✓ | ✓ | ✓ | ✓(6) | ✓ | ✓ | ✓ | 无 |
| homework-accommodations | G11/G12 | 200 | ✓ | 200 | ✓ | ✓ | ✓ | ✓(6) | ✓ | ✓ | ✓ | 无 |

注：正文 1500–2200 词全达标；描述均收敛至 140–170 字符；禁词清零（writing 页 "unlock"×2 已改写）。
G-8 accommodations 措辞合规：全程「与校方团队协作」框架，无诊断/处方表述，504/IEP 仅解释流程。

## B. 升级件 ×3 —— 实测全通过

| 件 | 验证点 | 结果 |
|---|---|---|
| #3 routine troubleshooting 扩充（D27/D28/D30/D43/D45/P15/P18/P28/P33） | 新增 H3「morning vs evening」（D30/P33）+「wind-down signal」（D43）；FAQ 4→7（+music P15 / sports P18 / dinner P28）；4pm meltdown 段互链 homework-meltdown（D45）；activity nights 样本表原有（D27）；late-start H3 原有（D28）；updated→2026-10-23 | 全部在线可见 |
| #9 motivation 分龄段扩充（E23/E24/E25/E44/P20/P31/P38） | 新增「Motivation by Age」章（6–7 / 8–9 / 10–11 三段 + rusher/under-challenged 两特例 + praise/fun 段）；FAQ 5→7（+E23 六岁 / E25 hates homework）；互链 homework-by-age、child-refuses；updated→2026-10-23 | 全部在线可见 |
| C1 /guides hub 场景分组 chips | 6 场景组（By age & stage / By subject / Routines & systems / When homework goes wrong / Tracking & rewards / Charts, apps & comparisons）+ 顶部锚点导航 + tools 区补第 3 个工具卡；33 guides 全部落组（vitest 守护：无孤儿/无重复）；样式用独立 hub.module.css，未碰 globals.css | 全部在线可见 |

## C. 内链（双向）

- 新页出链 5–10 条/页，全部在允许清单内；学科页互链（reading↔writing↔math）+ 指向 A1/A2/A3 生成器（writing 页补 routine-checklist 链接）。
- 旧页→新页反向链 8 处新增：adhd→accommodations、refuses→accommodations、missing→folder-system、grade→by-age、math→reading+writing、track→independence、working-parents→multiple-kids、routine→kindergarten。
- 新页入链数（含新页互链）：station 8 / by-age 8 / folder 6 / kindergarten 5 / independence 5 / reading 4 / writing 3 / accommodations 3 / multiple-kids 2。

## D. 工程验证

- registry：33 guides（24→33），静态路由 33，sitemap 收录 33 guides + 3 tools。
- vitest 214/214 通过（含新增 hub 分组覆盖测试、og-exists、registry 新鲜度）。
- 部署：deploy:preview 成功（等墨界同仓 build 结束后串行执行，避免 .next 并发损坏）。
- og 图 9 张新生成（public/og/ 共 36）。

## E. 归发版批事项（生产发布时执行）

1. `npm run deploy`（生产）。
2. IndexNow 提交 12 个变更 URL（9 新 + routine/motivation/hub）。
3. 批 3 反向内链已随本 commit 入库，无需另清单。
