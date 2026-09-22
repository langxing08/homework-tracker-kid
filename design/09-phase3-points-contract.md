# 09 — Phase 3 API Contract: Points / Stars / Redemption / Progress

- **日期：** 2026-09-22
- **状态：** Draft（待 Owner 批准后实施）
- **范围：** handoff §4 阶段 3 —— 积分流水、送花、兑换、进度汇总、逾期规则落库
- **不在范围：** 周复制 cron（阶段 4）、PayPal 订阅（阶段 5）、提醒投递（阶段 6）

---

## 0. 核心设计决策（需 Owner 拍板）

### D1. 账本混合模型：落库 + 派生

前端演示账本是全派生（earnLedger 从 tasks+stars 实时算，取消任务自动回滚）；PRD 8 节是全落库。
**终态（建议）：混合 —— 事件行落库，规则奖励派生：**

| 类型 | 存储 | 回滚语义 |
|---|---|---|
| `task_completed`（+1/2/3） | **落库**（Phase 2 已实现：完成 INSERT，取消/删除任务 DELETE，幂等） | 取消任务 → 积分同步消失 |
| `star_given`（+2） | **落库**（star_record + point_ledger 双写，事务） | 家长不可撤星（当天一次） |
| `parent_redemption`（负数） | **落库** | 不可撤销（负流水永久） |
| `three_day_streak`（+3） | **派生**（读取时按任务状态实时算，不入库） | 取消任务 → 若某天不再全完成，streak 奖励自动消失 |
| `weekly_full_attendance`（+7） | **派生**（同上） | 同上 |

理由：① streak 每 3 天一次、一周可中两次，PRD 幂等键 `child_id+week_start+reason`（uq_ledger_reward_dedupe 唯一索引）放不下，派生天然幂等；② 派生保留演示版"取消即回滚"的一致性语义，无双账不合；③ 余额 = 落库行求和 + 派生行求和，纯函数可复算。已建的 uq_ledger_reward_dupe 索引闲置无害。

### D2. 服务器"今天"时区 = America/Los_Angeles

所有"今天/每日一次/当日全完成"判断以 PT 日界为准（与阶段 4 复制 cron 一致）。taskDate 本身是家长输入的本地日期串（YYYY-MM-DD），直接比较不转时区。

### D3. 逾期后完成不计原日期全完成（PRD 规则落库）

`day_all_done(date)` 判定：该日每个任务 `status='completed'` **且** `completed_at <= 该日 23:59:59 PT`。逾期后补完成的任务 status 虽为 completed，但 completed_at 超界 → 不计入当日全完成 → 不触发 star/streak/weekly。任务表需补 `completed_at` 写入（Phase 2 已有列，确认补齐）。

### D4. 删除孩子 = 级联清理

删孩子时同事务删除该 child 的 point_ledger 落库行 + star_record（PRD 删除语义：孩子及其数据消失）。

### D5. 历史窗口服务端裁剪

- free：7 天；basic：4 周（含本周）；plus：订阅期内全部（plus 判定暂按 basic 执行，阶段 5 接订阅后放开）
- `/api/progress` 与 `/api/children/:id/points` 都按窗口裁剪，超出窗口的周不返回（前端无越权入口）

---

## 1. 数据库变更（migration 0003）

```sql
-- 任务补完成时间（若 Phase 2 未写）
-- task.completed_at 已存在（0001），Phase 3 起保证 completeChildTask 写入 ISO 时间戳

-- 逾期状态落库：任务读取时惰性流转（见 §4），不建新列

-- 兑换负流水：直接用现有 point_ledger（reason='parent_redemption', amount<0）
-- note 存家长填写的兑换说明

-- 送花锁定：沿用 star_record UNIQUE(child_id, star_local_date)
```

**无 schema 变更**（0001 已覆盖），0003 仅在需要时补充索引：
`CREATE INDEX IF NOT EXISTS idx_ledger_child_date ON point_ledger(child_id, created_at);`（已存在，确认即可）

---

## 2. API 契约

通用：家长端走 OAuth session（401 未登录）；孩子端走 child session cookie。响应统一 `{ ok: true, data } | { ok: false, error: { code, message, ...extra } }`。

### 2.1 GET `/api/progress?childId=<id>&week=<YYYY-MM-DD>`

家长端。week 缺省 = 本周（PT）。返回服务端算好的周汇总 + streak + stars + 历史周列表。

```json
{ "ok": true, "data": {
  "childId": "c_xxx",
  "week": { "weekStart": "2026-09-21", "days": [
      { "date": "2026-09-21", "total": 3, "completed": 3, "status": "done" },
      { "date": "2026-09-22", "total": 2, "completed": 1, "status": "partial" }
      // 7 天全返回；无任务 status="none"，未来 status="future"
  ]},
  "completed": 4, "total": 5,
  "streakDays": 6,                  // 与前端 streakDays 同算法（D3 判定），实时计算
  "stars": { "2026-09-20": "2026-09-20T18:22:00Z" },   // date -> 落库 star_record.created_at
  "historyWeeks": ["2026-09-21", "2026-09-14", "2026-09-07"],  // 按档位窗口（D5），仅含有任务的周
  "canGiveStarToday": false,        // 今天已送 OR 今天任务未全完成 OR 今天无任务
  "historyLimited": false           // true = 有更早数据被档位窗口截断（前端显示升级提示）
}}
```

错误：`401 unauthenticated` / `404 child_not_found`（childId 不属于当前 workspace）。

### 2.2 POST `/api/children/:id/give-star`

家长端。无 body（或 `{ note? }`）。当天（PT）任务全部完成才可送（D3 判定），每孩每天最多 1 次。

- 成功：`200 { ok: true, data: { starDate: "2026-09-22", ledgerEntry: { kind: "star", points: 2 } } }`
- `409 star_already_given`（今天已送，含 created_at）
- `409 not_all_done_today`（今天有未完成任务 / 无任务 → 都不可送）
- 服务端 `INSERT star_record + INSERT point_ledger(amount=2, reason='star_given')` 同事务；UNIQUE 冲突兜底返回 409。**不可补送历史日期。**

### 2.3 GET `/api/children/:id/points`

家长端。返回流水 + 余额（落库行 + 派生行合并，D1）。

```json
{ "ok": true, "data": {
  "childId": "c_xxx",
  "balance": 34,
  "rows": [
    { "id": "task-…", "date": "2026-09-22", "kind": "task",      "points": 3,  "note": "Math: homework p12" },
    { "id": "streak-2026-09-22", "date": "2026-09-22", "kind": "streak",  "points": 3,  "note": "6 days in a row" },
    { "id": "star-2026-09-20", "date": "2026-09-20", "kind": "star",    "points": 2,  "note": "Star from parent" },
    { "id": "redeem-…", "date": "2026-09-19", "kind": "redeem",   "points": -10, "note": "Ice cream" },
    { "id": "weekly-2026-09-13", "date": "2026-09-19", "kind": "weekly",  "points": 7,  "note": "All tasks done this week" }
  ]
}}
```

- `kind` 枚举与前端 `LedgerKind` 完全一致：`task|star|streak|weekly|redeem`
- 排序：日期倒序；同日内 redeem 在前（前端 flatLedger 现规则）
- rows 按历史窗口（D5）裁剪；balance **不裁剪**（余额是全量真值）

### 2.4 POST `/api/children/:id/redeem`

家长端。body：`{ points: number, note?: string }`。

- 校验：`points` 正整数、≤ 当前余额；`note` ≤ 50 字符（缺省 "Redeemed by parent"）
- 成功：`200 { ok: true, data: { balance: <newBalance>, entry: { id: "redeem-…", date, kind: "redeem", points: -points, note } } }`
- `400 invalid_input`（非正整数/note 超长）/ `409 insufficient_balance`（含 `balance`）
- 落库：`INSERT point_ledger(amount=-points, reason='parent_redemption')`。**并发安全**：D1 派生奖励不参与扣减判定的话余额可能被高估 → 扣减校验用与 2.3 完全相同的余额计算函数（含派生行）。

### 2.5（沿用）孩子端完成任务

Phase 2 已实现 `PATCH /api/child/tasks/[id]`（幂等 + 落库 task_completed）。Phase 3 补：**写入 `completed_at`**（D3 依赖）。

---

## 3. 前端替换点（页面零改动目标）

| 模块 | 现状 | 改为 |
|---|---|---|
| `progress.ts` 的 `loadStars/saveStars` | localStorage | GET /api/progress 的 `stars`（saveStars 删除） |
| `progress.ts` 的 `weekSummaries/streakDays/daySummary` | 页内本地计算 | 直接用 /api/progress 返回值（纯函数保留给单测） |
| Progress 页 Remind 按钮 + `loadReminder` | localStorage | 本阶段不动（Phase 6 接提醒 API） |
| `points-ledger.ts` 的 `earnLedger/flatLedger/loadRedemptions/saveRedemptions` | localStorage 派生 | GET /api/children/:id/points；redeem 对话框 POST /api/children/:id/redeem |
| Points 页 "New balance: X pts" 联动 | 本地算 | 用预估（本地减法）+ 提交后以服务端 balance 为准刷新 |
| Progress 页送花按钮 | localStorage 写 star | POST give-star；409 场景分文案（已送/未全完成） |
| `plan.ts` 的 `loadPlan` | localStorage | 仍本地（trial=Basic 硬编码与后端一致）；Phase 5 改订阅派生 |
| `mock-data.ts` | 孩子端 tasks 页 import | 本阶段一并移除（孩子端数据 Phase 2 已走 API，仅剩演示常量引用） |

---

## 4. 逾期规则落库（惰性流转）

不建 cron（阶段 4 一起考虑）。规则：任何任务**读取路径**（家长 GET /api/tasks、孩子 GET /api/child/tasks、progress 计算）遇到 `status='pending' AND task_date < today(PT)` 时：

- 内存投影为 `overdue`（不写库，展示层一致）
- **首次命中时异步落库**：`UPDATE task SET status='overdue' WHERE id=? AND status='pending'`（条件更新天然幂等，D1 并发安全）

派生计算（day_all_done）读取时同样先投影再判定，保证 overdue→completed 的补完成走 D3 规则。

---

## 5. 验收清单（实施后逐条核）

1. 完成任务 → 余额按优先级 +1/2/3；重复完成幂等
2. 取消/删除任务 → 对应积分行消失，余额回落；streak/weekly 派生同步回滚
3. 当天全完成 → 送花成功 +2；再送 409；未全完成送 → 409 分文案
4. 跨天后（PT 日界）可再送；不可补送昨天
5. streak：第 3/6/9 天各 +3；中间断一天清零；空日不断
6. weekly：整周全完成/全空 → +7，仅完整过去的周
7. redeem：正整数、超余额 409、成功后 balance 为服务端值
8. 历史窗口：Basic 只见 4 周；`historyLimited=true` 时前端显示升级提示
9. 逾期任务展示 overdue；补完成后原日期不计全完成（不触发 star/streak/weekly）
10. 删除孩子 → 积分/星星数据级联清理
11. 全部端点未登录 401；跨 workspace 访问孩子 → 404
12. tsc 0 错误、vitest 全过、生产 E2E 抽查
