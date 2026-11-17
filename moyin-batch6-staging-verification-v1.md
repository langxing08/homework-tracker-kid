# 批 6 验收报告（长尾收口×12 · t_c1ef14f7 · 墨引）

日期：2026-11-17 · 环境：staging（staging-homework-tracker-for-kids.dennis-donght.workers.dev）· 生产未动

## 1. 交付清单（12 件）

| # | 件 | 词 | 状态 |
|---|---|---|---|
| 1 | 新页 long-term-project-planner（backward plan/due-date tracker/书报+科展模板/Sunday check） | A34/I18/I19/I20 | ✅ 上线 staging |
| 2 | A1 成绩 preset+证书（备文案+正文指给墨界） | C14/C45 | ✅ 文案 moyin-batch6-tool-copy-v1.md §1/§2；墨界卡 t_c7466cd5 |
| 3 | A2 分龄 preset 完整化（备文案+正文指给墨界） | H37/H38/D40 | ✅ 文案同上 §3–§5；墨界卡 t_0183f9f0 |
| 4 | J-3 ADHD 兄弟段+G 互链 | G34 | ✅ multiple-kids「Different reward clocks」段 + meltdown「Sibling in the Blast Radius」互链 |
| 5 | B1 收尾章（Off-Ramp）+3 FAQ | E30/E32/E34/E15/P24/P34 | ✅ |
| 6 | F 页 7 天行动计划 | F09/F10 | ✅ child-lies「The First Seven Days, Day by Day」 |
| 7 | track 周日复盘+monthly family meeting 章 | A17/Q10 | ✅ |
| 8 | #6 竞品 FAQ/表格保鲜（FamilyHub/myHomework-vs-MSL 前批已落位，本批补 goal 行+中段 CTA） | N12/N13 | ✅ |
| 9 | B2 保鲜 | M01/M02 | ✅ printable-chart-vs-app 工具行+日期 |
| 10 | H-K 共读段（reading log/sight words） | H21/H22 | ✅ kindergarten「Reading Log Nights」 |
| 11 | E-3 焦虑措施合规复查（红线 §7-X3） | E28/E29 | ✅ 见 §3 |
| 12 | sitemap/收录检查件 | — | ✅ 见 §4 |

## 2. 工具×2 · 正文落链（staging 实测全 200，preset 未实现前深链安全回退）

| 正文页 | 锚文本 | 深链 | 词 |
|---|---|---|---|
| report-card-talk-rewards | grades reward chart | /tools/reward-chart-generator?preset=grades | C14 |
| makeup-homework | printable homework completion certificate | /tools/reward-chart-generator?preset=certificate | C45/L21 |
| kindergarten-homework-routine | routine chart for a 5-year-old | /tools/routine-checklist-generator?preset=age-5 | H37 |
| homework-by-age | routine chart for a 10-year-old | /tools/routine-checklist-generator?preset=age-10 | H38 |
| after-school-homework-routine | free printable homework routine chart | /tools/routine-checklist-generator | D40 |

## 3. E-3 焦虑措施合规复查（§7-X3 医疗红线）

- 全文扫描 homework-meltdown.mdx：0 处诊断/治疗/用药词（disorder/diagnosis-as-label/treatment/medication 均无）；anxiety 表述全部落在家长侧行为观察（"Look at behaviors, not labels"）。
- 就医指引仅「conversation with your pediatrician or school counselor」合作句式，无转介暗示、无疾病命名。✅ 合规
- 本批新增内容（兄弟节+2 FAQ）医疗词 0 处。B1 off-ramp 情感段为家长自我照护表述，不涉儿童病理化措辞。✅ 合规

## 4. sitemap/收录检查（工程件）

- index-check（部署流水线自动跑）：**PASS — sitemap 53 URLs 全 200，IndexNow key 文件正确**。
- 新页 title/og/schema 实测：title 原词级、og 图 200、ld+json 2 块（Article+FAQPage）。
- 待发版批：IndexNow 推送（53 URL 中 17 条未在提交态；含批 4 结转 15 条+本批新页），归发版批执行。

## 5. 锚文本规范 v1 附卡（§6 口径，正文域=去除 frontmatter，guides 内链）

| 页 | 内链 | guide后缀≤3 | FAQ问句锚≥1 | 同目标同锚重复 |
|---|---|---|---|---|
| long-term-project-planner（新页） | 8 | 1 | 1 | 0 |
| homework-with-multiple-kids | 12 | 3 | 1 | 0 |
| child-refuses-to-do-homework | 8 | 3 | 1 | 0 |
| child-lies-about-homework | 8 | 3 | 1 | 0 |
| track-child-homework | 14 | 3 | 1 | 0 |
| best-homework-apps-for-parents | 9 | 3 | 1 | 0 |
| printable-homework-chart-vs-app | 9 | 3 | 1 | 0 |
| kindergarten-homework-routine | 9 | 3 | 1 | 0 |
| homework-meltdown | 8 | 3 | 1 | 0 |
| report-card-talk-rewards | 11 | 1 | 1 | 0 |
| makeup-homework | 14 | 2 | 1 | 0 |
| homework-by-age | 14 | 3 | 1 | 0 |
| after-school-homework-routine | 12 | 3 | 1 | 0 |

规则③（新页精确主词锚→商业页）：long-term-project-planner 含原词锚 "homework tracker for parents" → /guides/homework-tracker-for-parents ✅
规则②执行明细：本批修复 6 处同目标同锚重复（child-lies→track、track→child-lies、printable→reward-chart、meltdown→by-grade、report-card→routine-audit、makeup 去重 1 链）；guide 后缀锚超标页（5 页 4–7 条）压回 ≤3，转换锚转入裸词/精确词型。
数据：anchor_stats_batch6.json（任务 workspace）。

## 6. 质量门

- vitest：259/259 ✅（11 test files）
- registry：41 guides，hub 分组含新页（staging /guides 实测渲染 1 处入口）
- staging 抽实测：10/10 URL 200（含 4 条 preset 深链）；6 个升级段关键词均在渲染 HTML 命中；工具落链 5/5 渲染命中

## 7. 遗留与移交

- 墨界工具卡：t_c7466cd5（A1 grades+certificate）、t_0183f9f0（A2 age-5/age-10+D40 SEO）——preset 实现后深链即预载，建议随批 6 发版批一起上生产。
- IndexNow：归发版批（17 URL 待推）。
- 生产未动：本批仅 staging；按流程「部署到生产」由老板确认后发版批执行。
