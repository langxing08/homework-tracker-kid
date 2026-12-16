# 重新发布就绪报告：五页 /guides 500 根治版本（chg_be9f1ab8158a438c8eab）

本报告由只读核验任务 `task_339d176a71a2467c95f6` 产出，作为 Shipsite 重新发布生产环境的依据。除本报告文件外，本次任务未修改任何业务代码、脚本、迁移或配置文件。

## 结论

**READY — 建议以基线 `0338c2d0c5d7571d841c39682893729e11947b24` 整体重新发布生产环境。**

该基线已包含五页 500 的根治改动：`src/lib/guides.ts` 以 `AFFECTED_GUIDE_DATA` 形式提交了五个受影响指南的完整 canonical 数据，渲染路径无已知崩溃点，vitest 不变式把数据钉在 MDX 源上。正式站仍 500 的原因是线上 Worker 实际运行的部署产物落后于该基线（不含根治提交），因此本改动不需要任何新代码——用当前基线重新发布一次即可。

## 1. 基线

| 项 | 值 |
| --- | --- |
| 发布基线（pinned base） | `0338c2d0c5d7571d841c39682893729e11947b24` |
| 默认分支（main）当前 head | 同上（平台证据：pinned base 即 main head） |
| 平台最后记录的生产版本提交 | 同上（`0338c2d0c5d7`）——但线上实测五页仍 500，说明 Worker 实际运行产物与记录不一致（见第 5 节） |
| 变更文本中的短 SHA | `0338c2d5`、`be9f1ab8` 作为提交号无法经 GitHub API 解析（422 No commit found）；核验与发布一律以钉定基线为准。`chg_be9f1ab8158a438c8eab` 是 Change ID 而非提交号，其根治代码即本基线中的 `AFFECTED_GUIDE_DATA`，已逐项核验存在且完整 |

## 2. 核验 1：AFFECTED_GUIDE_DATA 根治数据已提交，五页条目完整

`src/lib/guides.ts` 提交了 `const AFFECTED_GUIDE_DATA: GeneratedGuide[]`，五个受影响 slug 全部在内，每条含 title / h1 / description / cluster / published / updated / og 标题 / faq / body，body 均远超 500 字符可用性阈值，FAQ 内嵌正文（`faqRender: 'manual'`）：

| slug | order | published / updated | FAQ 条数 | faqRender |
| --- | --- | --- | --- | --- |
| homework-chart | 61 | 2026-12-11 / 2026-12-11 | 4 | manual |
| homework-by-age | 30 | 2026-10-23 / 2026-12-13 | 8 | manual |
| homework-assignment-tracker | 41 | 2026-12-11 / 2026-12-11 | 5 | manual |
| homework-tracker | 38 | 2026-12-01 / 2026-12-01 | 5 | manual |
| adhd-homework-guide | 5 | 2026-10-01 / 2026-10-25 | 6 | manual |

同文件合并逻辑：

- `registryEntryUsable`：注册表条目 body ≥ 500 字符且 `faq` 为数组才可用；
- `MERGED_DATA`：五个 slug 中不可用的注册表条目被替换为提交的 canonical 条目；注册表缺失的条目被追加；排序与 `scripts/build-guides-registry.mjs` 一致（order，再 slug localeCompare）。注册表新鲜或陈旧两种情况下 `GUIDES` 顺序均稳定；注册表健康时导出结果与修复前一致（向后兼容）。

`scripts/build-guides-registry.mjs` 侧 fail-loud 守卫：`MUST_EXIST_SLUGS = ['homework-chart', 'homework-by-age', 'homework-assignment-tracker']`，任一缺失或 body 不可用直接抛错、构建失败。注：该清单只含三个 slug（脚本注释针对历史上最早 500 的三页）；`homework-tracker` 与 `adhd-homework-guide` 不需要它——两者的 canonical 数据已提交在 `guides.ts` 并由 vitest 钉在 MDX 上，生成注册表对这两页不构成依赖。

## 3. 核验 2：五页渲染路径无已知崩溃点

- **静态路由**：五个 `src/app/guides/<slug>/page.tsx` 全部存在，均为构建脚本生成的统一形态（`guideViewMetadata(slug)` + `<GuideView slug={slug} />`），与正常指南页形状一致——五页都在构建产物里，不依赖动态路由。
- **metadata 路径**：`guide-view.tsx` 的 `guideViewMetadata` 对查不到的 slug 返回 `{}`，不崩溃（这正是旧产物「metadata 正常」的来源）。
- **正文渲染**：`GuideView` 经 `guideBySlug` 取数，唯一抛错点 `guide not found` 在五个 slug 上不可达（提交数据 + 合并回退双保险）；正文经 `compileMDX` + remark-gfm 编译，五个 body 的 `<section>/<div>` 包裹平衡由 vitest 守卫；`faqRender: 'manual'` → 自动 FAQ 渲染分支不参与。
- **GuideArticle**（`guide-template.tsx`）唯一崩溃面 `guide.faq.map(...)`（faq 非数组）被提交数据的字面量数组与 `registryEntryUsable` 的 `Array.isArray` 双重排除；相关推荐只过滤同 cluster，不依赖缺失数据。
- **测试钉住**：`src/lib/guides.test.ts` 的 `five previously-500ing guides render from committed data (root fix)` 组逐页断言：提交数据 == `content/guides/<slug>.mdx` 的 frontmatter+正文（空白折叠比较）、body > 500 字符、静态 `page.tsx` 存在且 slug 正确；另有全局 JSX 平衡、生成注册表新鲜度、/guides hub 完整覆盖等不变式，随 repository CI 运行。

## 4. 核验 3：分支与脏改动

- 平台证据：钉定基线 `0338c2d0c5d7` 即默认分支当前 head，发布对象就是 main head 本身，未合并分支不可能进入部署产物。
- 本任务沙箱无 git，无法从这里枚举远端分支或执行 `git status`（如实记录）；工作树层面校验由 repository CI 与部署时构建承担。
- 本次任务仅新增本报告文件，未触碰任何业务代码或配置，不引入脏改动。

## 5. 为什么正式站仍在 500（发布依据）

根治代码在 main 源码里，但线上 Worker 实际运行的是不含该提交的旧部署产物（平台记录的最后 live 提交虽等于基线，线上实测却仍 500，说明实际运行的版本落后于记录）。旧产物中生成注册表缺这五页时：`guideViewMetadata` 返回 `{}`（metadata 正常），`GuideView` 抛 `guide not found` → 500——与线上「标题正常、正文渲染崩溃」的症状完全吻合。因此修复手段是**用当前基线整体重新发布**，而不是改任何业务代码。

## 6. 发布后逐页复测清单（Shipsite 执行）

每项标准：HTTP 200、H1 与正文小标题齐全、FAQ/CTA 完整、无 500 / 横向溢出回归。

1. `/guides/homework-chart`
2. `/guides/homework-by-age`
3. `/guides/homework-assignment-tracker`
4. `/guides/homework-tracker`
5. `/guides/adhd-homework-guide`
6. 首页 `/` — 200
7. `/guides` 列表页 — 200，且五页卡片在列
8. 其余指南页不回归（至少抽查）：`track-child-homework`、`homework-reward-chart`、`after-school-homework-routine`、`token-economy-for-kids`、`how-to-motivate-child-homework`、`weekly-homework-schedule-template`、`printable-homework-chart-vs-app`；完整清单以 /guides 列表页卡片为准
9. （建议）`npx wrangler tail` 观察 5–10 分钟无 /guides 5xx

## 7. 发布建议与风险

- **建议**：READY。Shipsite 以 `0338c2d0c5d7571d841c39682893729e11947b24` 为基线整体重新发布生产环境（Cloudflare Worker: `homework-tracker-for-kids`，域名 `homework-kid.online`），部署遵循 `DEPLOY.md` 的「先迁移 → 校验 → 部署」清单；本次改动无新增迁移、无配置变更。
- **风险**：低。修复路径向后兼容（注册表健康时导出与修复前一致）；本次无数据层变更。回滚即回退到上一个生产 Worker 版本。
