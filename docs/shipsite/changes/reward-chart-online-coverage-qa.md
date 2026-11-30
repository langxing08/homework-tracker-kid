# QA 记录：/tools/reward-chart-generator「online reward chart」覆盖验证

- **变更**：reward-chart-online-coverage —— 工具页内容级 SEO 扩写（title/H1/首段/FAQ/lastModified），不建新页、不改交互。
- **验证任务**：task_a7841229afee46c3a6ff（只读验证；本任务唯一写入即本文件）。
- **基准提交**：3ea86242f34126cfdb335b5ca4229b763ece8e3f
- **被验证实现**：Commit 60e9a378c59a（分支 shipsite/task-463fae26-4bc083cc-a1，已并入 shipsite/change-chg-04fb5a4a2c40463fae26-v1，基准 3ea86242f341），共 1 个文件：`src/app/tools/reward-chart-generator/page.tsx`，6 处编辑。
- **验证方式**：静态核对基于本轮仓库快照源码；`npm run typecheck`、`npm run lint`、`npm run test`（vitest run）、`npm run build`（next build）与 Playwright e2e 由 DevLoop 运行时/CI 实际执行，其中必需检查为 `vitest run` 与 `next build`。权威执行结果以本轮流水线记录为准，本工件不代填命令输出。

## 0. 被验证的内容改动（page.tsx，6 处编辑，按语义归组）

1. `TITLE` → `Online Reward Chart Maker — Free, Print-Ready Homework Generator`（进 metadata/og title）。
2. metadata description → 含 “Free online reward chart maker with 15 printable templates…”。
3. 新增固定常量 `LAST_MODIFIED = '2026-11-30'`，注释明确 “a fixed constant, never derived from build time”，页尾渲染 “Last updated: 2026-11-30.”。
4. `FAQS` 首条新增 “Can I make a reward chart online for free?”，答案指向页内生成器。
5. H1 → `Online Reward Chart Generator for Homework`。
6. intro 改写为 46 词直接回答段（在线/免费/可打印/两分钟/给谁用/无需注册）。

## 一、变更级验收矩阵（Change acceptance）

| # | 验收点 | 证据（快照源码核对） | 结果 |
| --- | --- | --- | --- |
| 1 | title 与 H1 自然包含 online reward chart 语义，不堆砌关键词 | 核心词在 title、H1、首段各出现一次，其余文案围绕免费、可打印、作业场景展开，无重复堆砌 | 静态核验通过 |
| 2 | 开头 40–60 词直接回答搜索意图并写明实体信息 | intro 共 46 词，覆盖：在线制作（runs in your browser）、免费（free）、可打印（printable / print）、约两分钟（about two minutes）、实体（面向 3–12 岁孩子家长的 printable homework chart maker）、无需注册（no account, no email, nothing to sign up for） | 静态核验通过 |
| 3 | 新增真实 FAQ “Can I make a reward chart online for free?” | `FAQS` 首条即该问题；答案明确指向页内生成器（“the reward chart generator on this page…”），并随 `ToolFaq` 与 `toolJsonLd` 的 faqs 同时渲染、进入 FAQPage 结构化数据（`FAQS` 现为 12 条） | 静态核验通过 |
| 4 | lastModified 为内容实际变更日 2026-11-30，而非构建时间 | `LAST_MODIFIED` 为源码固定常量，与构建/部署时间无关；页尾渲染 “Last updated: 2026-11-30.”。备注：`src/app/sitemap.ts` 不在本任务读取范围内，sitemap 级 lastmod 未单独核验 | 静态核验通过（页面级） |
| 5 | 现有 15 个模板、生成器交互与打印功能不受影响 | 补丁仅改 `page.tsx` 文案层；`generator.tsx`、`generator-lazy.tsx`、`src/lib/tools.ts` 均未触碰。`src/lib/tools.test.ts` 断言 15 个模板唯一 id、变体族谱、主题与全部不变量，随必需检查 `vitest run` 由运行时执行 | 静态核验通过；单测结果由流水线确认 |
| 6 | 构建与 QA 通过，无新增控制台/构建错误 | 无新增依赖、无新增 import、无构建配置改动（`package.json`、`next.config.ts` 与基准一致）；`next build` 为运行时必需检查，控制台错误以构建与 e2e 日志为准 | 由运行时/流水线执行记录 |
| 7 | 与首页 hub 及导航的现有内链保持完好 | 页内保留 `/guides/homework-reward-chart`、`/guides/new-semester-homework-schedule`、`/guides/second-semester-goals-for-kids` 与 `/signup` 内链；hub（/tools）与站点导航由共享 `tool-template` 渲染，本次未改动 | 静态核验通过 |

## 二、任务级验收记录（Task acceptance）

| # | 验收点 | 记录 |
| --- | --- | --- |
| 1 | 类型检查、代码检查、单元测试和生产构建全部通过 | 命令：`npm run typecheck`（tsc --noEmit）、`npm run lint`（eslint .）、`npm run test`（vitest run）、`npm run build`（guides:registry + next build）。必需检查 `vitest run`、`next build` 由运行时执行并记录；静态层面无新增依赖、无新增 import、无构建配置改动，未发现会导致失败的改动面 |
| 2 | 现有工具页 e2e 规范通过，无新增控制台错误 | `tests/e2e/site.spec.ts` 的 13 条路由不含工具页（见第四节），本次改动不触及该 spec 断言的任何路由；控制台/构建错误以 `next build` 与 e2e 运行日志为准 |
| 3 | QA 工件记录每一项验收标准的结果 | 即本文件：第一节覆盖变更级 6 项验收（第 5 项拆为第 5、6 两行），第二节覆盖任务级 4 项，均给出证据与状态 |
| 4 | 没有引入与 reward-chart-generator 相关的回退 | 见第三节回退风险检查；静态核对未发现回退信号 |

## 三、回退风险检查

- 改动面：仅 `src/app/tools/reward-chart-generator/page.tsx` 的常量与文案（TITLE、description、LAST_MODIFIED、FAQS 首条、H1、intro、页尾日期渲染）。
- 未触碰：`generator.tsx`（模板切换、行为/天数/奖励/主题编辑、打印、`?preset=` 深链）、`generator-lazy.tsx`（客户端代码分割与 loading 态）、`src/lib/tools.ts`（15 个模板数据）、sitemap、首页与导航。
- 新 FAQ 置于 `FAQS` 数组首位，仅为页面 FAQ 区与 FAQPage JSON-LD 增加一条问答，无组件结构变化。
- 结论：静态核对未发现任何与 reward-chart-generator 相关的回退信号。

## 四、e2e 覆盖说明（如实记录）

- `tests/e2e/site.spec.ts` 的 routes 清单为 13 条公共/app 路由（`/`、`/app` 系列、`/child/*`、`/privacy`、`/terms`、`/refunds`、`/cookies`），不包含 `/tools/reward-chart-generator`；本变更不触及其中任何路由，该 spec 通过与否与本变更无耦合。
- 当前快照中不存在针对工具页路由的专用 e2e spec；该路由的回归信号来自单元层（`src/lib/tools.test.ts` 断言 sitemap 收录 `https://homework-kid.online/tools/reward-chart-generator`、15 个模板与不变量）及本文件的内容静态核验。
- 若需要真正的路由级 e2e（断言 H1/FAQ/Last updated 与生成器挂载），属新增覆盖范围，超出本只读验证任务的写入声明（仅本 QA 文件），故未改动 `tests/e2e/**`。

## 五、复现命令

```bash
npm run typecheck
npm run lint
npm run test      # vitest run（运行时必需检查）
npm run build     # guides:registry + next build（运行时必需检查）
npx playwright test tests/e2e/site.spec.ts
```

## 六、结论

- 变更级 6 项验收中，内容项（title/H1、46 词首段、真实 FAQ、固定 lastModified=2026-11-30、模板/交互零改动、内链完好）全部通过静态核验。
- 可执行检查（typecheck、lint、vitest run、next build、e2e）由本轮 DevLoop 运行时/CI 执行，必需检查为 `vitest run` 与 `next build`，权威结果见流水线记录；本工件不代填执行结果。
- 静态层面未发现阻塞项或与 reward-chart-generator 相关的回退信号。
