# 批 2 staging 实测矩阵 + 升级件 diff 摘要（v1）

日期：2026-10-22（墨引，任务 t_3416a86a）
环境：https://staging-homework-tracker-for-kids.dennis-donght.workers.dev（deploy:preview，IndexNow 24/36 accepted HTTP 200）
本地：guides registry 24 guides，vitest 102/102 通过（含 og/freshness）

## 一、新页 ×9 实测矩阵

检查项：页面 200 / og 图 200 / sitemap 收录 / Article+BreadcrumbList schema / FAQPage schema / OAuth CTA 存在

| # | slug | 页面 | og | sitemap | Article | Breadcrumb | FAQPage | OAuth |
|---|---|---|---|---|---|---|---|---|
| 1 | /guides/report-card-talk-rewards（RC-1 成绩单） | 200 | 200 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 2 | /guides/child-lies-about-homework（F 撒谎/忘记） | 200 | 200 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 3 | /guides/homework-reward-system（#4 重写版·纯方法论） | 200 | 200 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 4 | /guides/screen-time-rewards（B3） | 200 | 200 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 5 | /guides/homework-meltdown（E-3，X3 合规措辞） | 200 | 200 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 6 | /guides/homework-routine-working-parents（J-1） | 200 | 200 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 7 | /guides/how-much-homework-by-grade（B4，K-5 打包） | 200 | 200 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 8 | /guides/child-struggles-with-math-homework（I-math） | 200 | 200 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 9 | /guides/child-missing-assignments（A-2） | 200 | 200 | ✓ | ✓ | ✓ | ✓ | ✓ |

9/9 全通过（含 og 图 9 张新生成）。

## 二、升级件 ×3 实测 + diff 摘要

| # | 页面 | 实测 | 改造内容（diff 摘要） |
|---|---|---|---|
| 11 | /guides/homework-reward-chart（#2） | 200/og/sitemap/schema 全过；新增「Get the printable chart in two minutes」段已渲染（正文出现 2 处 A1 直链） | ① 新增首屏后第二 section「两分钟拿到 printable」直链 /tools/reward-chart-generator（B02 入口前置，无 email 墙）；② 结尾新增与 #4（homework-reward-system）的分工互链；③ updated→2026-10-22 |
| 12 | /guides/weekly-homework-schedule-template（#10） | 200 全过；下载链接已渲染（2 处） | ① 新增「Download the printable version」段：真下载 PDF /downloads/weekly-homework-schedule-template.pdf（3 页 Letter：空白周表+日视图分块表+K-2/3-5/活动周三例，chrome headless 生成，实测 200）；② A2 工具入口 /tools/routine-checklist-generator（实测 200）；③ 正文两处内链新增：→how-much-homework-by-grade、→homework-routine-working-parents；④ updated→2026-10-22 |
| 13 | /guides/track-child-homework（track 文 FAQ 扩充） | 200 全过；研究引用段已渲染（Broken Compass/Patall 命中 5 处） | ① 新增正文段「What the research actually says about parental help」：Cooper 2006 元分析（Review of Educational Research）、Patall/Cooper/Robinson 2008（Educational Psychologist）、Robinson & Harris《The Broken Compass》2014，结论=家长管结构不管内容（P01 以引用并入，不站队）；② FAQ 扩充 +6 条：P01/P02/P05/P06/A02/A03（frontmatter+正文双写，FAQPage schema 同步）；③ 新增内链 →child-lies-about-homework、→child-missing-assignments；④ updated→2026-10-22 |

## 三、蚕食自查（§2 基准表 + 跨新页互斥规则）

- 9 新页主词均避开 §2 锁定 7 主词族：reward chart 文章位（#2 保留）、weekly template 文章位（#10 保留）、track how-to（track 保留）、routine 泛教程（after-school 保留）等，无一新建同族 URL。
- #4 与 #2 分工执行：#4 H1=系统方法论（behaviors/汇率/退出），图表操作与 printable 全部指向 #2/A1，无重叠章节。
- E-3 与 B1 分工执行：H1 分别为 Meltdowns（can't/情绪）vs Refuses（won't/对抗），互链已设。
- D13 年级变体 5 条全部并入 B4 单页 FAQ/表格，未拆分；撒谎族单页 F；拖延未独立成页（并入 B1 回避谱系，B1 原文已含）。
- X3 合规：E-3 全文行为化措辞（应对行为、非诊断），就医指引仅「与专业人士合作」句式；X4 合规：B3 未做 guidelines 主词，Q02/C36 只做 rules chart 表格。

## 四、IndexNow 与部署

- INDEXNOW=1 npm run deploy:preview：24/36 URLs 提交，HTTP 200 accepted（36=全站 tracked，24=本轮变更）。
- 生产未动（既定流程：生产归发版批；staging 验收 + 墨引核查完成后由 Owner 说「部署到生产」）。
- 配套交付：moyin-batch2-reverse-links-v1.md（反向内链清单 15 条，交发版批）。
