# guides 静态注册表修复（task_7eead46d5e134632ae72）

## 根因

`src/lib/guides.ts` import 的 `src/lib/guides-data.generated.ts` 不在仓库内提交，只能靠 `prebuild` / `guides:registry` 构建钩子临时生成。部署构建路径没有执行这些 npm 生命周期钩子，导致 `next build` 因缺少该模块而失败、无法产出包含最新 guide 路由的产物；平台记录的 live commit 落后 pinned base 11 个提交，与「三个较新的 guide 页 500、首页/hub/旧 guide 页 200」的现象吻合。上一轮把生成挂进构建流程的修法没有移除依赖本身，因此无效。

## 变更

- `src/lib/guides.ts`：删除对 `guides-data.generated.ts` 的依赖；注册表改为模块首次加载时直接读取仓库内静态提交的 `content/guides/*.mdx`（内置轻量 frontmatter 解析，服务端 bundle 不引入 gray-matter），在 `next build` 预渲染阶段固化进静态产物。读取失败不抛错（worker 运行时安全），此时 CI/vitest 会因注册表为空而失败兜底。
- `package.json`：移除 `prebuild`、`guides:registry`；`build` 改为纯 `next build`（任何构建入口——npm hooks 或直接 `next build`——都不再需要生成步骤）；`deploy` / `upload` 不再调用注册表生成脚本。`scripts/build-guides-registry.mjs` 文件保留但不再参与构建。
- `src/lib/guides.test.ts`：删除 generated 文件新鲜度测试，替换为「guideBody 与提交的 MDX 源一致」「guides.ts 无 generated 依赖」「package.json 无生成脚本调用」三个守卫测试；元数据完整性、7 篇稳定排序、唯一 slug、无效 slug 返回 undefined 等用例保持不变。

## 不变量

- `/guides/<slug>` 静态路由文件（`src/app/guides/*/page.tsx`）本就提交在仓库，无需任何生成步骤即可构建。
- 无效 slug：`guideBySlug` 返回 undefined、`guideViewMetadata` 返回 `{}`、路由层 404；`guideBody` 对未知 slug 仍抛 `guide not found`。
- `sitemap.ts`、`guide-template.tsx`、`guide-view.tsx`、`guides-content.tsx` 的渲染契约不变。
- 运行时回退渲染仍依赖 open-next 的 `staticAssetsIncrementalCache`（见 `open-next.config.ts` 注释），本轮不改变该行为。

## 新增指南流程

新增 `content/guides/<slug>.mdx` 后需手动添加 `src/app/guides/<slug>/page.tsx`（复制现有模板改 slug），并按需更新 `guides-content.tsx` 的 hub 分组 / `SEASONAL_GROUP`；og 图仍由 `scripts/generate-og.mjs` 负责。

## 验证

typecheck / lint / vitest 通过后，部署产物由纯 `next build` 产出；预览环境复测 `/guides/homework-by-age`、`/guides/homework-assignment-tracker`、`/guides/homework-chart`、`/guides`、`/`、`/tools/adhd-homework-checklist` 全部 200 后再发布正式站复测。
