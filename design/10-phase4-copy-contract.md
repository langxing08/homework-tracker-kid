# 10 — Phase 4 Contract: Weekly Copy (manual + Sunday cron)

- **日期：** 2026-09-22
- **状态：** Draft（待 Owner 批准后实施）
- **范围：** handoff §4 阶段 4 —— `POST /api/tasks/copy-to-next-week` 手动复制、周日 15:00 PT 自动复制（Cron Trigger）、`auto_copy_enabled` 开关服务端化
- **不在范围：** PayPal（阶段 5）、提醒（阶段 6）

---

## 0. 设计决策（默认值已选，Owner 可否决）

### D1. DST 安全的 cron 触发

Cloudflare Cron Trigger 只支持 UTC。周日 15:00 PT = 22:00 UTC（PDT 夏令时）或 23:00 UTC（PST 冬令时）。
**方案：注册两个触发器（周日 22:00 与 23:00 UTC），处理器内部判断「当前 PT 时间是否为周日 15 点」，只有命中才执行。** 夏令时 22:00 UTC 命中、23:00 不命中；冬令时反之。天然幂等（第二个触发器看到 PT 已 16 点直接跳过）。

### D2. OpenNext 的 scheduled 事件入口

OpenNext 生成的 worker 只导出 fetch。**方案：自建 worker 入口包装器**——`worker.ts` re-export `.open-next/worker.js` 的 default，另加 `scheduled()` 处理器，内部通过已有的 `WORKER_SELF_REFERENCE` service binding 发起 `fetch('/api/internal/copy-week-cron')`（带 `CRON_SECRET` 头验证）。cron 逻辑本身仍是普通 Next API route，可复用、可测试。

### D3. 复制语义（照 PRD 6.3）

- 源：某周的整周任务（Mon–Sun，含已完成/逾期——与前端 applyCopyWeek 一致）
- 新任务：日期 +7 天、时间/科目/标题/描述/优先级不变、status='pending'、was_overdue=0、copied_from_task_id=源任务 id
- 去重键：`child_id + subject + title + new_task_date`（PRD 原文；比前端旧逻辑 `date|title` 更严）。同键已存在 → skip
- 幂等：重复调用/自动手动并发 → 第二次全 skip，不报错。实现：INSERT ... SELECT WHERE NOT EXISTS 单语句批量，D1 数据库层保证

### D4. 自动复制执行范围

所有 `auto_copy_enabled=1 AND deleted_at IS NULL` 的 workspace，每周日各复制**当周→下周**一次。
**默认（PRD 建议规则落地）：试用已过期且无订阅（free 只读）的 workspace 跳过自动复制**，不报错不通知。
手动复制不受此限（free 也能手动复制，限额约束见 D5）。

### D5. 复制与每日限额（Owner 拍板：限额是硬约束，复制同样受限）

自动/手动复制**逐任务校验每日限额**（free/basic 10、plus 30，偏差 #3）：
- 目标日期该孩子已有任务数 + 本次插入数 ≥ 限额 → 该任务 skip（计入 `skippedLimit`），其余照常复制
- 返回 `{ copied, skippedDuplicates, skippedLimit }`，前端文案区分两种跳过
- 自动 cron 同规则：超限不复制、不报错、不阻断该 workspace 其他日期的复制

### D6. auto-copy 开关服务端化

- `GET /api/workspace` → `{ autoCopyEnabled, plan, trialEndsAt }`（家长端）
- `PATCH /api/workspace/auto-copy` body `{ enabled: boolean }` → 更新 `parent_workspace.auto_copy_enabled`
- 前端 tasks 页开关从 localStorage 改为读写这两个 API；关闭只停止未来复制，不删除已生成任务（PRD）

---

## 1. wrangler.jsonc 变更

```jsonc
"triggers": { "crons": ["0 22 * * 0", "0 23 * * 0"] },   // D1
"main": "worker.ts",                                       // D2 包装器（构建后产物）
```

## 2. API 契约

### 2.1 POST `/api/tasks/copy-to-next-week`（家长端，OAuth）

body：`{ weekStart?: "YYYY-MM-DD" }`（缺省 = 当前周）。

```json
{ "ok": true, "copied": 6, "skipped": 2 }
```

- `copied` 新建数；`skipped` 因去重键跳过数（含下周已有同键任务）
- `400 invalid_input`（weekStart 格式错）；`401`
- 幂等：再调一次 → `copied: 0, skipped: 全部`

### 2.2 GET `/api/internal/copy-week-cron`（仅 cron 调用）

- 鉴权：`Authorization: Bearer <CRON_SECRET>`（Worker Secret，与 SESSION_SECRET 分开）；404 掩盖存在性（无头返回 404）
- PT 非周日 15 点 → `200 { skipped: true }`
- 执行：遍历 D4 范围 workspace，逐个执行复制；返回 `{ workspaces: n, copied: n, durationMs: n }`
- 单个 workspace 失败不阻断其他（try/catch 记录继续）

### 2.3 GET `/api/workspace` / PATCH `/api/workspace/auto-copy`

见 D6。GET 返回 `{ autoCopyEnabled: boolean, plan, trialEndsAt }`；PATCH 返回 `{ autoCopyEnabled: boolean }`。

## 3. 前端替换点

| 位置 | 现状 | 改为 |
|---|---|---|
| tasks 页 "Copy to next week" 按钮 | applyCopyWeek 本地写 | POST copy-to-next-week → 用返回的 copied/skipped 显示 → 重新拉任务 |
| tasks 页 auto-copy 开关 | localStorage autoCopy state | GET /api/workspace 初始化 + PATCH 切换 |
| `copy-week.ts` 纯函数 | 保留 | 保留（单测用），页面不再调用 applyCopyWeek |

## 4. 验收清单

1. 手动复制：当前周 3 任务（含 1 完成 1 逾期）→ 下周出现 3 个 pending；重复点击 → copied 0 skipped 3
2. 去重：下周已有同 child+subject+title+date → skip；不同 subject 同标题 → 复制
3. cron 路由无 secret → 404；错 secret → 404；对 secret 但 PT 非周日 15 点 → skipped
4. cron 执行：模拟 2 个 workspace（1 开 1关）→ 只复制开的
5. auto-copy 开关：PATCH 后 GET 反映；前端开关刷新后保持
6. tsc 0 错误、vitest 全过、生产 E2E
