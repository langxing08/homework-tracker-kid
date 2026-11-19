# 批 7 staging 验证与三层审计附卡（v1）

任务卡：t_edc61209（批 7 交卷批 ×13）｜执行：墨引｜日期：2026-11-19
本地验证 commit：2a139f2（main，仅 staging，未发生产）

## 一、验证矩阵

| 层 | 项 | 结果 |
|---|---|---|
| 单测 | `npx vitest run` | **266/266 PASS**（含新增：15 模板断言、季节 preset、reading 深链、季节 overlay 不变量） |
| 类型 | `npm run typecheck` | PASS |
| 构建 | `npm run guides:registry && next build` | PASS（53 静态路由，含新 preset/HowTo/hub overlay） |
| 三层审计 L0 | sitemap 可达且非空 | 53 URL PASS（本地生产服务器 :3300） |
| 三层审计 L1 | sitemap 全 URL 200 + canonical + 非 noindex | **53/53 PASS，0 缺 canonical，0 noindex** |
| 三层审计 L2 | 全站内链（57 个独立目标）逐一解析 | **0 死链**（唯一非 200 = `/api/auth/google/login` 本机 500，为本机无 OAuth secrets 的环境假象；生产实测 307→accounts.google.com 正常） |
| 三层审计 L3 | 页面引用静态资产 | 0 破损 |
| index-check（staging 构建态） | `node scripts/index-check.mjs --origin :3300` | **PASS 53/53**，IndexNow key 文件 body 匹配 |
| index-check（生产，只读对照） | `node scripts/index-check.mjs` | PASS 52/52（生产尚无 long-term-project-planner，批 6 未发版，符合预期） |
| e2e | `npx playwright test`（4 视口全量） | 43 passed / 3 skipped / 30 failed——失败分两类，均与本批无关（见下） |

## 二、e2e 失败归因（件 6 清理结论）

1. **site.spec（app 路由，22 败）**：/app/*、/child/* 需要登录态 + D1 数据库，本机 `next start` 无 env 必然 500（如 `/child/c1/tasks status ≠ 200`）。staging/workers 环境带 secrets 后这些用例才有效。属环境依赖，非回归。
2. **marketing-nav 移动菜单（8 败，4 视口 × 2 用例）**：**HEAD(99fad73) 干净树上同样失败**（已用 `git stash` 基线复现：同 2 用例 desktop 败）。既有问题，本批未触碰 header/导航，移交工程侧单独排查（疑似前批 header 改动或浏览器版本差异引入）。
3. 本批新增/改动路径（tools 三页、guides hub、41 篇 guide 页）相关用例全绿。

## 三、schema 批量件（件 2）核验

- 41 篇 guides：FAQPage JSON-LD 全部在位（含新写 FAQ 的 long-term-project-planner）。
- 3 个工具页：BreadcrumbList + WebApplication + FAQPage + **HowTo（本批新增，4 步 HowToStep/name+text）** 全部在位（审计脚本逐页断言）。
- hub/法务页（/guides、/tools、/login、/signup、/privacy、/terms、/refunds、/cookies）无 FAQ 内容，按设计不发 FAQPage——不计缺口。

## 四、本批实测发现并修复的问题

- **真死链**：track-child-homework.mdx → `/tools/goal-progress-tracker`（工具不存在，批 6 内容引入）。已改指 long-term-project-planner + goal-chart preset 深链，updated 日期 2026-11-19。
- **生产/预览差异**：生产 sitemap 52 URL vs 本批构建 53（批 6 新页未发版），发版时随 IndexNow 补交。

## 五、季节置顶（件 12）实测说明

- `CHART_PRESETS` 基础顺序不变（13→15，新 preset 追加末尾），深链 `?preset=` 全年稳定——测试断言固化。
- 展示层 `presetOrder`：当月（11 月=10）命中 `seasonMonths [10,11,0,1]` 的 winter-break/new-semester 浮至 tab 前端；单测断言覆盖月份窗口与 ≥3 个月跨度。
