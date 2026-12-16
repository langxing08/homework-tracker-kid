# Guides 静态注册表修复（弃用构建时生成）

## 根因

- `src/lib/guides.ts` 之前从 `src/lib/guides-data.generated.ts` 读取注册表。该文件由 `scripts/build-guides-registry.mjs` 生成，是**构建产物**。
- 发布路径（`opennextjs-cloudflare build` / `preview`）直接调用 `next build`，不执行 npm 生命周期钩子（`prebuild`），也不运行 `guides:registry` 脚本，因此构建消费的是仓库里缺失或过期的旧副本。
- 产物中没有的指南（`homework-chart`、`homework-by-age`、`homework-assignment-tracker`）在运行时内容查找阶段抛错（GuideView "guide not found"），页面返回 500。上一轮“五篇内置兜底数据 + 与生成注册表合并”的修法仍依赖同一个生成步骤，故预览实测仍 500。

## 修复

- `src/lib/guides.ts`：不再导入 `guides-data.generated.ts`。改为对 `content/guides/*.mdx` 全部 51 个文件做 `?raw` **静态导入**（webpack `asset/source` 规则把文件内嵌为字符串；vitest/Vite 原生支持 `?raw`），模块加载时用 `gray-matter` 按原生成脚本一致的校验、默认值（ogTitle/ogSubtitle/order/faqRender）与排序（order 升序、slug 字典序）解析注册表。数据随 bundle 发布，任何构建路径下无需生成步骤。
- `package.json`：删除 `prebuild`、`guides:registry`；`build` 即 `next build`；`deploy`、`upload` 中移除生成脚本调用。`scripts/build-guides-registry.mjs` 文件保留但不再参与任何构建流程。
- `src/lib/guides-mdx-raw.d.ts`：新增全局环境声明 `declare module '*.mdx?raw'`。环境模块声明必须放在不含 import/export 的 `.d.ts` 中；写在 `guides.ts` 模块内部会变成模块扩充（augmentation），使 `next build` 类型检查报 “Invalid module name in augmentation”（首次预览构建失败的根因），已将该声明移出修复。
- 二次预览构建失败根因：`guides.ts`（38 行）与 `guides-mdx-raw.d.ts` 头部注释中的 glob 字面量 `**/*.ts` 含 `*/`，会提前终止 `/** … */` 块注释，剩余文字被当作代码，webpack/SWC 在 guides.ts:38 报 “Expression expected”，`next build` 退出码 1。两处注释已改写为不含 `*/` 序列的表述（“include of every TypeScript file”），代码逻辑不变。
- `next.config.ts`：新增 `.mdx` 的 `asset/source` webpack 规则，使静态导入在 `next build` 下解析为字符串。
- `src/lib/guides.test.ts`：删除针对 `guides-data.generated.ts` 的新鲜度测试，替换为“静态注册表与 `content/guides/*.mdx` 逐字段同步”的测试（新增 MDX 未登记时该测试会失败提示）；其余用例（五篇 500 页钉住测试、无效 slug 契约、hub 分组完整性）不变。
- 无效 slug 行为保持不变：`guideBySlug` 返回 `undefined`，`guideBody` 抛 `guide not found: <slug>`；`sitemap.ts`、`guide-template.tsx`、`guide-view.tsx`、`guides-content.tsx` 未改动。

## 新增指南的人工流程

1. 新建 `content/guides/<slug>.mdx`；
2. 在 `src/lib/guides.ts` 增加一行 `?raw` 静态导入并登记到 `SOURCES`（漏掉会触发注册表同步测试失败）；
3. 新建静态路由 `src/app/guides/<slug>/page.tsx`（沿用现有同构模板）；
4. 用 `npm run og`（scripts/generate-og.mjs）生成 og 图。

## 验证清单

- `npm run typecheck`、`npm run test`（vitest）、`npm run lint`；
- 预览环境实测 `/guides/homework-by-age`、`/guides/homework-assignment-tracker`、`/guides/homework-chart`、`/guides`、`/`、`/tools/adhd-homework-checklist` 全部 200 后再发布。
