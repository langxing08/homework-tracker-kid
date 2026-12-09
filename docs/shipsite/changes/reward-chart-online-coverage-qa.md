# QA 记录：/tools/reward-chart-generator「online reward chart」覆盖验证（v2）

- **变更**：reward-chart-online-coverage —— 工具页内容级 SEO 扩写（title/H1/首段/FAQ/lastModified），不建新页、不改交互。
- **验证任务**：task_627adba17a2d41afab61（quality 只读验证；本任务唯一写入即本文件）。
- **验证轮次**：Plan v2（页面文案与 sitemap 条目归入同一变更域后重新验收；本记录取代快照中的 v1 记录）。
- **基准提交**：8fde70549a8fcc4932457991b5e7449912fe3c6b（快照含工具页、`src/app/sitemap.ts`、单测与 hub/首页源码全文）。
- **被验证实现**：集成分支 shipsite/change-chg-04fb5a4a2c40463fae26-v2，包含两部分改动：
  1. 页面文案：`src/app/tools/reward-chart-generator/page.tsx`（v1 轮 Commit 60e9a378c59a，6 处语义编辑，已并入本轮基准）；
  2. sitemap 条目：`src/app/sitemap.ts` 新增 `CONTENT_DATES` 固定内容日期（本轮内容任务 Commit 5b46b8112fc5，分支 shipsite/task-463fae26-4a508b63-a1，已并入 v2 分支，1 个文件、1 处编辑）。
- **验证方式**：静态核对基于本轮仓库快照源码。必需检查 `npm run lint`、`npm run typecheck`、`npm run test`（vitest run）、`npm run build`（guides:registry + next build）由 DevLoop 运行时/CI 实际执行并记录；本工件不代填命令输出、不自行声称测试或构建已通过。快照无浏览器环境，「无新增控制台错误」以构建/流水线日志为权威，本文件仅给出静态依据。

## 0. 被验证的内容改动

**page.tsx（6 处，v1 已落盘）**

1. `TITLE` → `Online Reward Chart Maker — Free, Print-Ready Homework Generator`（进 metadata/og title）。
2. metadata description → `Free online reward chart maker with 15 printable templates — age presets 3–12, token board, coupons, punch card, grades chart. No signup, print in minutes.`。
3. 新增固定常量 `LAST_MODIFIED = '2026-11-30'`（注释：a fixed constant, never derived from build time），页尾渲染 `Last updated: 2026-11-30.`。
4. `FAQS` 首条新增 `Can I make a reward chart online for free?`，答案指向页内生成器（`FAQS` 现为 12 条）。
5. H1 → `Online Reward Chart Generator for Homework`（同步进 `toolJsonLd` name）。
6. intro 改写为 46 词直接回答段。

**sitemap.ts（1 处，本轮新增）**

7. 新增 `CONTENT_DATES` 固定映射（`'/tools/reward-chart-generator': '2026-11-30'`）；`lastModified` 优先取固定内容日期，未收录的页面保持原有构建时间戳 `now`。详见第三节。

## 一、变更级验收矩阵

| # | 验收点 | 证据（快照源码核对） | 结果 |
| --- | --- | --- | --- |
| 1 | title 与 H1 自然包含 online reward chart 语义，不堆砌关键词 | title 与 H1 各含核心词一次（Online Reward Chart Maker / Online Reward Chart Generator for Homework）；"online" 在 title、meta description、H1、intro、FAQ 问句中各出现一次、分布于不同字段；正文长文案围绕免费、可打印、作业场景展开，无重复堆砌 | 静态核验通过 |
| 2 | 开头 40–60 词直接回答搜索意图并写明实体信息 | intro 共 46 词，覆盖：在线制作（in your browser）、免费（free）、可打印（printable / print）、约两分钟（about two minutes）、实体（是什么：printable homework chart maker；给谁用：parents of kids ages 3–12；无需注册：no account, no email, nothing to sign up for） | 静态核验通过 |
| 3 | 新增真实 FAQ “Can I make a reward chart online for free?” | `FAQS[0]` 即该问句；答案首句即指向页内生成器（“the reward chart generator on this page is an online tool that runs entirely in your browser”），并经 `ToolFaq` 与 `toolJsonLd(faqs)` 同时渲染、进入 FAQPage 结构化数据 | 静态核验通过 |
| 4 | lastModified 为内容实际变更日 2026-11-30，而非构建时间 | 页面级：`LAST_MODIFIED = '2026-11-30'` 固定常量，页尾渲染 “Last updated: 2026-11-30.”。sitemap 级：`CONTENT_DATES['/tools/reward-chart-generator'] = '2026-11-30'` → `new Date('2026-11-30T09:00:00Z')`，为源码固定值；其余路由仍用 `now`（原行为不变）。详见第三节专项核对 | 静态核验通过（页面级 + sitemap 级） |
| 5 | 现有 15 个模板、生成器交互与打印功能不受影响 | 两轮补丁仅改 `page.tsx` 文案层与 `sitemap.ts` 数据层；`generator.tsx`（模板切换、行为/天数/奖励/主题编辑、打印、`?preset=` 深链）、`generator-lazy.tsx`、`src/lib/tools.ts` 均未触碰。页面模板区仍 `CHART_PRESETS.map` 渲染 15 张卡片；`src/lib/tools.test.ts` 断言 15 个模板唯一 id、变体族谱与全部不变量，随必需检查 `vitest run` 由运行时执行 | 静态核验通过；单测结果由流水线确认 |
| 6 | 构建与 QA 通过，无新增控制台错误 | 无新增依赖、无新增 import、无构建配置改动（`package.json`、`next.config.ts` 与基准一致）；sitemap 改动为纯数据（固定日期字符串 + 合法 ISO 解析，类型兼容 `MetadataRoute.Sitemap`）；未新增任何 `console.*` 调用或客户端代码路径 | 静态核验通过；执行结果以流水线记录为准 |
| 7 | 与首页 hub 及导航的现有内链保持完好 | hub `/tools` 工具卡（href `/tools/reward-chart-generator`）与首页 guides 区文字链接均未改动；页内保留 `/guides/homework-reward-chart`、`/guides/new-semester-homework-schedule`、`/guides/second-semester-goals-for-kids` 与 `/signup` 内链；站点导航由共享组件渲染，未被两轮补丁触及 | 静态核验通过 |

## 二、任务级验收记录

| # | 验收点 | 记录 |
| --- | --- | --- |
| 1 | lint/typecheck/test/build 全部通过 | 必需检查：`npm run lint`（eslint .）、`npm run typecheck`（tsc --noEmit）、`npm run test`（vitest run）、`npm run build`（guides:registry + next build），全部由 DevLoop 运行时/CI 实际执行并记录，结果以流水线为权威。静态层面：改动面小且为纯文案/数据，无新增依赖与 import，未发现会导致任一检查失败的改动面 |
| 2 | 渲染输出含目标 title、H1 与 FAQ，无关键词堆砌 | 快照 `page.tsx` 逐条核对：metadata title（第一节 #1）、H1（#5）、`FAQS[0]`（#3）均在渲染树中（`ToolPage` h1/intro、`ToolFaq`、`toolJsonLd`）；堆砌评估见第一节 #1 —— 核心词分布自然 |
| 3 | sitemap lastModified 为 2026-11-30 | `src/app/sitemap.ts` 的 `CONTENT_DATES` 固定映射 + `lastModified` 分支逻辑（第三节）；`src/lib/tools.test.ts` 的 sitemap 用例仅断言 URL 收录，不受 lastModified 改动影响 |
| 4 | 无新增控制台错误，15 个模板与内链完好 | 静态依据见第一节 #4–#7：无新增客户端代码/日志调用，15 模板断言与渲染保留，hub/首页/页内内链完整。运行时层面以构建与流水线日志为准 |
| 5 | QA 结论已写入 docs/shipsite/changes/reward-chart-online-coverage-qa.md | 即本文件 |

## 三、sitemap lastModified 专项核对（v2 新增）

快照 `src/app/sitemap.ts` 关键代码：

```ts
// Content change dates for pages whose copy was actually edited — a fixed
// source constant, never derived from build time. Pages without an entry
// keep the build-time timestamp.
const CONTENT_DATES: Record<string, string> = {
  '/tools/reward-chart-generator': '2026-11-30',
};
const staticPages = pages.map(([path, changeFrequency]) => ({
  url: `${PROD_ORIGIN}${path}`,
  lastModified: CONTENT_DATES[path] ? new Date(`${CONTENT_DATES[path]}T09:00:00Z`) : now,
  changeFrequency,
  priority: path === '/' ? 1 : path === '/guides' ? 0.8 : 0.3,
}));
```

核对结论：

- **固定值，非构建时间**：日期来自源码常量字符串 `'2026-11-30'`，与 `new Date()`/部署时间无关；代码注释明确说明该约定。
- **只影响目标路由**：仅 `/tools/reward-chart-generator` 命中 `CONTENT_DATES`，其余页面（含 hub `/tools` 与首页）继续使用构建时 `now`，与基准行为一致。
- **产物值正确**：`new Date('2026-11-30T09:00:00Z')` 解析为 UTC 2026-11-30，落在验收要求的日期上。
- **与现有测试兼容**：`src/lib/tools.test.ts` 的 sitemap 用例断言的是 URL 收录（`expect(urls).toContain(...)`），lastModified 改动不触及任何断言。
- **类型安全**：`Record<string, string>` 索引返回 `string`，`Date` 是 `MetadataRoute.Sitemap['lastModified']` 的合法类型；无新增 import。

## 四、回退风险检查

- 改动面：`page.tsx` 的常量与文案（TITLE、description、LAST_MODIFIED、FAQS 首条、H1、intro、页尾日期渲染）+ `sitemap.ts` 的 `CONTENT_DATES` 数据。
- 未触碰：`generator.tsx`（模板切换、行为/天数/奖励/主题编辑、打印、`?preset=` 深链）、`generator-lazy.tsx`（客户端代码分割与 loading 态）、`src/lib/tools.ts`（15 个模板数据）、`src/app/tools/page.tsx`（hub）、`src/app/page.tsx`（首页）、共享导航与 `tool-template`。
- 新 FAQ 置于 `FAQS` 数组首位，仅为页面 FAQ 区与 FAQPage JSON-LD 增加一条问答，无组件结构变化。
- 结论：静态核对未发现任何与 reward-chart-generator 相关的回退信号。

## 五、e2e 覆盖说明（如实记录）

- 本轮快照文件清单不含 `tests/e2e/**`（不在本任务读取声明内）；两轮补丁均未触及 `tests/**`，以下事实自 v1 记录沿用：`tests/e2e/site.spec.ts` 的 13 条路由（`/`、`/app` 系列、`/child/*`、`/privacy`、`/terms`、`/refunds`、`/cookies`）不含 `/tools/reward-chart-generator`，本变更不触及其中任何路由，该 spec 通过与否与本变更无耦合。
- 当前仓库不存在针对工具页路由的专用 e2e spec；该路由的回归信号来自单元层（`src/lib/tools.test.ts`：sitemap 收录该 URL、15 个模板与全部不变量）及本文件的内容静态核验。
- 若需要真正的路由级 e2e（断言 H1/FAQ/Last updated 与生成器挂载），属新增覆盖范围，超出本验证任务的写入声明（仅本 QA 文件），故未改动 `tests/e2e/**`。

## 六、复现命令

```bash
npm run lint
npm run typecheck
npm run test      # vitest run（必需检查）
npm run build     # guides:registry + next build（必需检查）
```

## 七、结论

- 变更级验收 6 项（矩阵拆为 7 行）：title/H1、46 词首段、真实 FAQ、固定 lastModified=2026-11-30（页面级 + sitemap 级）、模板/交互零改动、内链完好 —— 全部通过静态核验；Plan v2 补齐 sitemap 固定日期后，v1 记录中 “sitemap 级未单独核验” 的保留项已消除。
- 任务级验收 5 项：必需检查（lint、typecheck、vitest run、next build）由运行时/CI 执行并记录，本工件不代填结果；渲染输出、sitemap 日期、控制台/模板/内链三项以静态证据记录；QA 结论即本文件。
- 静态层面未发现阻塞项或与 reward-chart-generator 相关的回退信号。
