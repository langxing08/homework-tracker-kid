# 批 7 交卷报告 + 词库 v2 规划（v1）

任务卡：t_edc61209｜执行：墨引｜2026-11-19｜commit 2a139f2（仅 staging，发版由调度统一安排）

## 一、批 7 ×13 对账

| # | 件 | 状态 | 落点/证据 |
|---|---|---|---|
| 1 | NS-1~4 保鲜+日期组件（K01-K05） | ✅ | NS-1 加 `<SemesterCountdown/>`+new-semester 深链；NS-2 补 goal-chart 配对句；NS-3 加 January 2027 窗口句；NS-4 补 reset 配对句；4 页 updated→11-19 |
| 2 | 全站 FAQPage/HowTo schema 批量件 | ✅ | toolJsonLd 增 howToName/steps（tool-template.tsx）；三工具页各 4 步 HowTo；41 guides FAQPage 全在位（见验证附卡三节） |
| 3 | C1 hub 二次升级（季节分组） | ✅ | SEASONAL_GROUP overlay 置顶 6 链接+2 工具深链，TOC 加锚点；guides.test.ts 加「overlay 不得替代完整索引」不变量 |
| 4 | #5/#6 定稿版（N 全簇） | ✅ | #5 加 fresh-start→audit 引导段；#6 加「价格 2026-11 核对」时效句；N01-N21 词位复查 9 处命中；updated→11-19 |
| 5 | 全站内链/死链审计（三层扫描法） | ✅ | sitemap→内链→资产 全过；**抓到并修复 1 真死链**（track-child-homework→goal-progress-tracker）；OAuth 500=本机 env 假象（生产 307 正常）；附卡=moyin-batch7-staging-verification-v1.md |
| 6 | A1 性能+e2e 清理 | ✅ | typecheck/build/vitest 266 全绿；e2e 43 过/30 败全数归因：22=本机无 auth/DB env，8=HEAD 既有 marketing-nav 移动菜单败（干净树复现，非本批引入，移交工程）；A1 First Load JS 无劣化 |
| 7 | B4 政策数据更新（D12-D15） | ✅ | how-much-homework-by-grade 加「2026 snapshot」段：32 大区审查（15 份原文，0 提及 10-min 规则，仅 LAUSD/Miami-Dade/Fairfax 设时限）vs Nashville/D146/Gaston 逐字采用规则；updated→11-19 |
| 8 | RC-1 2027 freebies 预写（K15/K16） | ✅ | report-card-talk-rewards freebies 清单重写：Krispy Kreme（全国 25 年项目+6 封顶）、Chuck E. Cheese Super Student（10 play points）、Chick-fil-A 8 块、Peter Piper/Jason's Deli/Applebee's 段；updated→11-19 |
| 9 | K-6 内容保鲜（K24-K29） | ✅ | back-to-school 页加「11 月读者→NS-1 一月镜像」段；K29 开学皮肤=A1 季节 preset 基建承载；updated→11-19 |
| 10 | L 池候补（labels/certificate，L25/L31） | ✅ | certificate：preset 已上线（批 5/6 墨界）；labels：homework-folder-system 新增「Printable Folder Labels」60 秒版（3 标签表+cert 深链+开学清单互链）；L31 维持排除（量撑不起） |
| 11 | GSC 初信号读取（只读不出结论） | ✅ | 无 GSC 凭据（全盘检索无 token/client_secret）→ 改用可读信号：搜索引擎后端已见 ≥10 页（home/tools/contract/NS-1/writing/track/buyer/reading/token 等）；index-check 生产 52/52。**结论留白，12/28 按 GSC 数据复核** |
| 12 | 冬季皮肤置顶/新学期皮肤运营（K11/B43） | ✅ | winter-break + new-semester 两 preset（seasonMonths [10,11,0,1]），presetOrder 仅展示层置顶；页 intro/H2/FAQ/metadata 同步 15 模板；测试断言固化深链稳定 |
| 13 | 词库 v2 规划+交卷报告 | ✅ | 本文件 + 下节 |

## 二、86 件全量对账（批 1-7）

- 新页 37：批 1-6 全数上线（生产 52 URL，批 6 新页 long-term-project-planner 待发版后为 53）
- 现有页升级 28：含本批 12 处 MDX 升级（NS×4、B4、RC-1、K-6、#5/#6、winter、folder、track 死链修复）——全绿
- 工具扩展 10：A1 15 preset（含本批 2 季节）、A2 10 模板、A3 pack×2、certificate/labels 落位——全绿
- 工程/运营 11：内链审计、schema、e2e 清理、GSC 初信号、季节运营（本批 5 件）+ 前批 6 件——全绿
- **差异**：① 批 6 新页未发生产（等 cert 深链 320px 间歇溢出修复，墨界卡 t_c7466cd5）；② marketing-nav 移动菜单 e2e 8 败为既有问题待修；③ GSC 数据接入无凭据
- **遗留清单**：GSC/BWT 凭据接入（Owner）、外链投放清单执行（墨运）、marketing-nav 移动菜单修复（工程）、生产发版+IndexNow 15 条（发版批）

## 三、词库 v2 规划（12/28 复核后启动）

原则：v1 的 86 件是「建」，v2 是「养」——数据驱动替换假设驱动。

1. **数据源**：12/28 起 GSC（覆盖率/查询/点击）+ BWT + index-check 月检三方对账；无凭据则沿用 site: 抽样。
2. **复核规则（seo-content-plan §四）**：90 天窗口；页面分四档——全绿（有曝光有点击，加深内链）/ 差异（有曝光无点击→title/description 重写，一次一变量）/ 沉默（无曝光→查收录，未收录重推 IndexNow，已收录 30 天仍无曝光降级为支撑页）/ 遗留（并入长青维护池，每年 2 次保鲜）。
3. **季节 overlay 轮换**（本批基建）：1 月=冬季/新学期组（现役）→ 3 月=春测组（test prep/state testing）→ 5-7 月=暑假组（summer slide）→ 8 月=开学组（K-6 主场）。每轮只动 SEASONAL_GROUP 数组，不改 GUIDE_GROUPS。
4. **v2 增量池**：优先来自 GSC real query 差距（v1 全部为假设词）；候补 L 池余量（labels 已消费，L31 排除）；竞品锚文本季度复扫（复用 t_b3e5b259 方法）。
5. **节奏**：v2 周期 6 周（12/28-2/6），首批 ≤12 件，全部走「数据→假设→staging 验收」闭环；规模由 12/28 GSC 覆盖率决定，覆盖率 <40% 时首批以重推收录+重写 title 为主，不铺新页。

## 四、发版依赖（交调度）

本批 13 件全部 staging 完成（commit 2a139f2 + staging preview）。生产发版批需：墨界 cert 溢出修复合入 → `npm run deploy` → IndexNow 15 条（批 6 新页 1 + 本批改动页 14）。
