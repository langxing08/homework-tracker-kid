# Homework Tracker — Plan Tasks 页面定稿交接（07）

> 本文档是 **家长端「安排任务（Plan Tasks）」页面** 的最终视觉与交互规范，来源为 Stitch 项目多轮迭代 + 产品负责人（Dennis）逐条确认。前端开发 agent 实现 `/app/tasks`（任务安排页）时以本文档为准；其余页面仍以 `06-visual-to-frontend-handoff.md` 为准。

## 1. 状态

- Stage: `06-design → 07-frontend`（Plan Tasks 页面部分）
- Status: `[READY_FOR_FRONTEND]`
- 定稿日期: 2026-09-20
- Stitch 项目（只读参考，不作为代码来源）: https://stitch.withgoogle.com/projects/10251397660231834764?pli=1
- 最终参考图（以此为准，不是画布上更早的版本）:
  - 桌面端: `design/stitch-exports/14-stitch-plan-final-desktop.png`（2560×1920）
  - 手机端: `design/stitch-exports/14-stitch-plan-final-mobile.png`（1170×3111）

## 2. 页面结构（最终版）

### 2.1 桌面端（≥1024px，两列布局）

```
┌────────────────────────────────────────────────────────────────┐
│ < Week of Oct 14–20, 2024 >      Plan tasks  Progress  [M Maya·Grade 5 ▾] │  顶栏（1行）
├──────────────┬─────────────────────────────────────────────────┤
│ ┌──────────┐ │ ┌─────────────────────────────────────────────┐ │
│ │Copy week │ │ │ + Add task — Wed, Oct 16                    │ │
│ │Oct 14–20 │ │ │ ┌─────┬─────┬─────┬─────┬─────┐             │ │
│ │  →Oct21–27│ │ │ │TYPE │SUBJ.│DATE │TIME │PRIO.│  ← 5字段等宽一行 │
│ │[Copy now] │ │ │ └─────┴─────┴─────┴─────┴─────┘             │ │
│ │Auto-copy  │ │ │ TITLE —————————— 独占整行                    │ │
│ │weekly ⬤On │ │ │ NOTE (OPTIONAL) ———— 独占整行               │ │
│ └──────────┘ │ │                        Cancel  [Save]       │ │
│ Mon 14  3    │ │ └─────────────────────────────────────────────┘ │
│ Tue 15  2    │ │  任务行: 标题 · 科目 · 时间 · High标签 · Edit Delete │
│ Wed 16  2 ◀──│ │  …（当天任务列表）                              │
│ …Sun 20  –   │ │                                                │
└──────────────┴─────────────────────────────────────────────────┘
```

### 2.2 手机端（<768px，单列流，顺序即优先级）

```
< Oct 14–20 >              [M Maya ▾]     ← 顶栏（1行）
Mon  Tue  Wed  Thu                          ← 日期条第 1 行
 14   15   16   17
 3    2    2    3                           ← 每格任务数
Fri  Sat  Sun                               ← 日期条第 2 行
 18   19   20
 2    1   Empty
┌─ Copy week: Oct 14–20 → Oct 21–27 ─┐     ← 高亮卡（产品亮点，首屏可见）
│ [Copy now]   Auto-copy weekly ⬤     │
└─────────────────────────────────────┘
+ Add task（就地展开，不跳页）
  Homework ▾  Science ▾
  e.g. Science: Ecosystem notes          ← Title
  Oct 16   22:00   Medium ▾
  Note (optional)                         ← 直接输入框
                       Cancel  Save
任务卡片（单行）：标题 · 科目 · 时间 · Edit/Delete
```

## 3. 已确认的交互与业务规则

1. **顶栏**：左周导航 `< Week of … >`，右 Plan tasks / Progress / 孩子选择器（孩子名最右）。无 logo（app 内页不放品牌）。日期导航在左。
2. **首屏原则（产品负责人原话）**：无效信息不显示，第一屏优先显示最有效信息；说明性文字一律不出现。
3. **当日标题行已删**（如 "Wednesday, Oct 16 — 2 tasks, 1 high priority"），信息与日期条/任务行重复。
4. **+ Add task 固定为日期条/表单区第一行**，点击就地展开，不跳页。
5. **表单字段模型（已定稿）**：
   - 必填：类型 Type（Homework/Class）、学科 Subject、标题 Title、日期 Date、优先级 Priority（默认 Medium，选项 Normal/Medium/High）
   - 可选：时间 Time、说明 Note（placeholder 标注 optional）
   - **时间规则**：Type=Class → Time 必填；Type=Homework → Time 选填，默认预填当天 22:00（预填值必须显式显示在输入框中，不能留空隐式默认）
   - Note 为直接可见的可选输入框（无折叠按钮、无 +Note 开关）
6. **表单布局**：
   - 桌面端：5 个选择字段（Type/Subject/Date/Time/Priority）**严格等宽**一行；Title、Note 各独占整行；Cancel/Save 右对齐在表单卡内底部；**任何元素不得溢出表单容器**
   - 手机端：Type+Subject 一行 → Title 整行 → Date/Time/Priority 一行 → Note 整行 → Cancel/Save
7. **手动复制（Copy week）**：复制**当前页面展示周**的全部任务到下一周（展示周可能是本周或未来周）。规则：日期+7天；不覆盖目标周已有任务；同日同标题跳过；返回 copied_count/skipped_count；空周禁用并显示 No tasks to copy。
8. **自动复制（Auto-copy weekly）**：只复制**真实本周**全部任务到下一周，每周日执行（含课程和作业），带开关；关闭开关不删除已生成的任务。
9. **复制功能是产品亮点**：桌面端放左列第一张卡、手机端放日期条正下方——必须在首屏可见，不得藏在页面底部或需要滚动才能看到的位置。
10. **手机端日期条**：完整 7 天，两行（Mon–Thu / Fri–Sun），每格显示日期+任务数。
11. **任务行**：单行 = 标题 · 科目 · 时间 · 优先级标签（仅 High 显示标签，Normal/Medium 不标）· Edit/Delete。未完成可编辑；已完成/已逾期只读。**家长不能标记任务完成**（只有孩子端可以）。
12. **任务页不显示积分**；积分独立计算，优先级对应不同积分。
13. **进度与任务安排完全解耦**：任务安排页不出现进度统计。
14. **多孩子**：任务页只有孩子选择器；孩子管理在 Settings > Children。
15. **多孩子切换**：选择器切换后整页任务/日期条/复制卡跟随切换。

## 4. 设计 token（Hearth 家长端）

背景 `#FAF7F2` · 表面 `#FFFFFF` · 主操作 `#B85C3E` · 深色/hover `#8F402A` · 正文 `#3A302E` · 次要 `#756D65` · 边框 `#E9DDD6` · 强调 `#D8A04B`（头像等）

同步维护：`design/stitch-design-system.json`

## 5. 前端实现要点

- 数据模型缺口（需补齐后这些 UI 才能真实工作）：`child_id`、`description`（Note）、`priority`、`source_type`（class/homework 即 Type）、完成时间、是否曾逾期、重复规则来源、创建时间。现有 `src/lib/tasks.ts` 只有 type/subject/title/date/time/status/points。
- PRD 与代码冲突待前端确认处理：PRD 要求 Overdue 只读，当前代码只把 Completed 设只读；`points` 字段在 PRD 任务定义中不存在但代码在用。
- 表单校验：Type 切换时 Time 的必填性实时切换；Homework 的 Time 预填 22:00 且可清空。
- 复制操作需服务端幂等；自动复制为服务端定时任务（周日），前端只展示开关状态和最近结果。
- 触控目标 ≥44×44；无横向溢出；状态不能只靠颜色（文字/图标并行）。

## 6. 变更记录

| 日期 | 版本 | 变更 | 依据 |
|---|---|---|---|
| 2026-09-16 | v0 | 初稿：任务页缺口报告 + 6 页面结构 | 缺口分析 |
| 2026-09-18 | v1 | 交互方案 A–D 出图，选定方案 C（7 天日期条+单日焦点+页内新增） | Dennis 选定 |
| 2026-09-19 | v2 | 按参考图大幅简化：删 Classes/Homework 分组、状态徽章、说明文字、Term/Week 元数据；删当日标题行；Add task 定为列表第一行（方案 A）；顶栏合并一行、删 logo、孩子名最右 | Dennis 反馈"太复杂要简洁"+参考图 |
| 2026-09-19 | v3 | 桌面三方案（限宽/双栏/右侧概览）被否；重设计为方案 4：日期周栏在**左**、Copy week 高亮卡在左列顶部（产品亮点必须首屏可见） | Dennis："日期肯定在左边""复制是产品亮点要放容易看到的地方" |
| 2026-09-20 | v4 | 表单字段模型定稿：必填 类型/学科/标题/日期/优先级(默认medium)；可选 时间/说明；时间 class 必填、homework 选填或默认 22:00 | Dennis 确认 |
| 2026-09-20 | v5 | Save 溢出修复（实测按钮在容器内）；+Note 按钮删除，Note 改为直接可选输入框 | Dennis 反馈 |
| 2026-09-20 | v6 | 桌面表单改 B5 布局：5 个选择字段**严格等宽**一行，Title/Note 独占整行，按钮右下 | Dennis："第一行5个元素宽度相同，不能溢出" |
| 2026-09-20 | v7 | 顶栏美化：白底+分隔线、圆形箭头按钮、tab 激活态、孩子选择器 pill。Dennis 对比 Stitch 实际效果后确认保留当前 Stitch 版顶栏 | Dennis 确认（附图） |
| 2026-09-20 | **v8 最终** | 定稿导出 `14-stitch-plan-final-desktop.png` / `14-stitch-plan-final-mobile.png`，本交接文档建立 | Dennis "先就这个样子吧" |

## 7. 中间产物索引（非最终参考，仅供追溯）

- `design/parent-plan-options/`：方案 A–D、Add/Copy 重设计提案 1–3、B2–B5 表单布局、顶栏 3 方案
- `design/render_parent_plan_options.py`、`design/render_proposal4.py`、`design/render_copy_add_options.py`：渲染脚本
- `design/stitch-exports/04–13`：历史迭代导出
