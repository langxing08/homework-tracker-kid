# 批 6 工具扩展备文案（指给墨界 · mojie）

> 任务来源：t_c1ef14f7 批 6（§6 长尾收口×12），工具×2 项。
> 正文侧指引已落地（见 §4 落链清单），preset 未实现前深链安全（生成器对未知 preset 回退默认模板，`?? initial`）。
> 关键词出处：moyin-keyword-universe-v1.md C14/C45（A1）、H37/H38/D40（A2）。

## 1. A1 reward-chart-generator · grades 成绩 preset（C14：reward chart for grades / grade based rewards chart）

- **id**: `grades`；**tab 名**: Grades Chart；**tag**: Process, not pay
- **定位**：成绩相关的奖励图表只奖「输入」（过程行为），不奖分数本身——与 report-card-talk-rewards 研究立场严格一致（Fryer 输入实验 + Deci/Ryan 挤出效应）。预设默认行为必须体现这一点。
- **默认行为（6 条，1–5 分制，沿用 9–12 档刻度）**：
  1. Wrote down every assignment (2 pts)
  2. Zero missing at the Sunday check (3 pts)
  3. Started homework by the agreed time (2 pts)
  4. Reading log complete (2 pts)
  5. Studied for the test on the plan, not the night before (3 pts)
  6. Brought the planner to the weekly review (1 pt)
- **行为库补充（一键添加）**：Turned in every worksheet | Asked the teacher one question | Packed the backpack without a reminder | Caught up the missed work on schedule | Extra: read past the log minimum
- **明示禁用**：不提供 "A = $X" "per-A bounty" 类默认行为或奖励项；FAQ 预置一条 "Can I pay per A?"，答案指向 process-not-pay 立场 + 链接 /guides/report-card-talk-rewards。
- **奖励券默认（沿用全局券库即可，不新增现金券）**。
- **页面 SEO 微调**：A1 页 meta description 补一句 grades chart（保持 11 模板清单口径更新，如 "11" → "12"）；FAQ 增加 "reward chart for grades" 一条（问句锚：Is a reward chart for grades a good idea?）。

## 2. A1 reward-chart-generator · certificate 证书 preset（C45：homework completion certificate printable / L21 homework award certificate）

- **id**: `certificate`；**tab 名**: Certificate；**tag**: Milestone marker
- **形态**：非打分模板——无行为行、无天数列。单页横向证书，字段可编辑后直接打印：Child's name / For completing（一句话，默认 "caught up every missing homework assignment"）/ The week of（日期）/ Signed（家长签名线 + 日期线）。
- **文案（页眉固定）**：
  - 标题：HOMEWORK COMPLETION CERTIFICATE
  - 副句：given for finishing what got started — all of it
  - 角注（小字）：One per mountain, not per worksheet.
- **三个预设场景下拉（改 "For completing" 一句话）**：
  1. caught up every missing homework assignment（缺课清偿 · 主场景，makeup-homework 落链）
  2. finished the reading log — every night, every book（阅读打卡完结）
  3. ran the homework routine for a whole month（习惯坚持里程碑）
- **设计口径**：黑白打印友好（线框 + 一颗星），不用照片/彩色底；emoji 可换但默认 ⭐。
- **FAQ 预置**：What do I put on a homework certificate?（答案 3 句：写完成的事实的、不写形容词；一次一座山；孩子留还是扔由他们）。

## 3. A2 routine-checklist-generator · age-5 preset（H37：routine chart for 5 year old / homework routine age 5）

- **id**: `age-5`；**tab 名**: Age 5 (K)；**tag**: Picture-first
- **默认步骤（5 步，序号+emoji，每步可编辑；不显示时刻，只显顺序——K 阶段是次序不是钟点）**：
  1. 🍎 Snack
  2. 🚻 Reset (bathroom + water)
  3. ✏️ One page (10–15 min, grown-up nearby)
  4. 📖 Book (their pick)
  5. 🎒 Backpack by the door
- **步数上限提示文案**（preset-note）：Five steps is the ceiling at five — add more and the chart becomes the homework.
- **与 picture-routine preset 的关系**：age-5 面向 K 家庭的「晚间作业序列」，picture-routine 面向非阅读者的「可视化日程」，两者并存；age-5 默认无时刻列。

## 4. A2 routine-checklist-generator · age-10 preset（H38：routine chart age 9-10 / routine chart 10 year old）

- **id**: `age-10`；**tab 名**: Ages 9–10；**tag**: Planner years
- **默认步骤（6 步，含时刻列，可编辑）**：
  1. 3:30 — Unpack backpack (independent)
  2. 3:35 — Snack + real break (movement, not screens)
  3. 4:00 — Check the list, choose the order (kid's call)
  4. 4:10 — Homework block: 50 min, check off as you go
  5. 4:55 — Done ritual: pack, file, stage tomorrow
  6. Sunday — Weekly review, 10 min
- **步数提示文案**：At ten the chart's job is handing off — the child fills the times, you only attend the Sunday row.
- **第 6 步周日行默认折叠为「Sunday」徽标样式**，视觉上区分日常行与周例行。

## 5. D40（free printable homework routine chart）落位与 A2 页 SEO

- D40 主词 "homework routine chart printable free"：不建新页，由 A2 工具页承接。A2 页 title/description 确认含 "free printable homework routine chart" 原词（现 description 已近义，需核对原词级）；正文首段补一句免费无门槛表述（no email, print straight from the browser）。
- 正文落链（after-school-homework-routine「Sample Schedules」段）锚文本原词：free printable homework routine chart ✅ 已落地。

## 6. 正文指给墨界 · 落链清单（本批已写入，验收对照）

| # | 正文页 | 锚文本 | 深链 | 词 |
|---|---|---|---|---|
| 1 | report-card-talk-rewards（Should You Pay for Grades 节末） | grades reward chart | /tools/reward-chart-generator?preset=grades | C14 |
| 2 | makeup-homework（Catch-Up Plan 节末） | printable homework completion certificate | /tools/reward-chart-generator?preset=certificate | C45/L21 |
| 3 | kindergarten-homework-routine（Starting the Habit Now 节） | routine chart for a 5-year-old | /tools/routine-checklist-generator?preset=age-5 | H37 |
| 4 | homework-by-age（### 10 (5th grade) 节） | routine chart for a 10-year-old | /tools/routine-checklist-generator?preset=age-10 | H38 |
| 5 | after-school-homework-routine（Sample Schedules 引言） | free printable homework routine chart | /tools/routine-checklist-generator | D40 |

## 7. 验收口径（墨界卡）

1. 四个新 preset 深链各自预载对应模板（grades / certificate / age-5 / age-10）。
2. 未知 preset 回退默认不回归（现有 `?? initial` 行为保持）。
3. tools.test.ts 更新并通过；证书模板黑白打印友好。
4. A1/A2 页 meta 与 FAQ 同步更新（§1/§5）。
