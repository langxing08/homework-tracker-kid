# site-events — INSERT 与 D1 schema 逐列对齐 + remote 迁移 runbook

- Change: 修复正式站统计接口写库失败：补齐生产 D1 迁移并核对事件 INSERT
- Task: task_e2d484a424844c5c92fc（对齐 site-events INSERT 与 D1 schema 并应用 remote 迁移）
- Pinned base: b89d984f60e3a97e45cdd9884ce96eb059e02caf
- 本文件只做核对记录与操作手册，不代填任何命令输出：remote 迁移 apply、预览/生产探针、构建与质检由 DevLoop 运行时/发布流水线实际执行并记录，以流水线日志为权威。

## 1. 逐列核对：route INSERT vs migrations/0010（结论：一致，无需 0011）

- INSERT：src/app/api/site-events/route.ts — `INSERT INTO shipsite_events (id, name, path, props, occurred_at) VALUES (?, ?, ?, ?, ?)`
- 校验：同一文件对 id/name/path/props/occurred_at 五字段逐一校验后绑定
- schema：migrations/0010-shipsite-events.sql

| INSERT 列 | route 校验/绑定值 | 0010 定义 | 判定 |
| --- | --- | --- | --- |
| id | `/^evt_[0-9a-f]{16}$/` | `id TEXT PRIMARY KEY CHECK (id LIKE 'evt_%' AND LENGTH(id) = 20)` | 一致：evt_ 4 字符 + 16 hex = 20，CHECK 必过 |
| name | 非空 string，`/^[a-z][a-z0-9_]{1,39}$/`；purchase/refund/checkout_started/checkout_completed 直接 400 不落库 | `name TEXT NOT NULL` | 一致 |
| path | 非空 string，"/" 开头，≤512 字符 | `path TEXT NOT NULL` | 一致 |
| props | 对象 → `JSON.stringify(props)`；缺省 → NULL | `props TEXT`（nullable，JSON 字符串） | 一致 |
| occurred_at | 缺省 → Worker 当前 ISO 时间；否则须 Date.parse 可解析 | `occurred_at TEXT NOT NULL` | 一致 |

- 0010 同时建 `idx_shipsite_events_occurred(occurred_at)`，满足 plan 契约「Index occurred_at」。
- route 不读写 sid；客户端 helper（src/lib/site-events.ts）也不发送 sid（快照内无 consent/sid 逻辑，本站不按 session 测量，契约此时要求不带 sid）→ 无需 ADD COLUMN sid。
- 结论：INSERT 列与最终 schema 完全一致、无差异 → 按任务定义不新增 migrations/0011-events-schema-fix.sql，0001–0010 历史迁移零改动。也不在 route 内加运行时 DDL 兜底建表——那会把 schema 复制进代码、重新制造漂移，与「迁移是唯一 schema 来源」相悖。

## 2. 正式站 500 write_failed 根因判断

pinned base 上代码侧 INSERT 与 schema 一致，写入失败只能来自库侧（2026-12-11 06:09/07:21 两个埋点改版上线后开始报错，本站为手工 wrangler deploy、迁移步骤易漏）：

1. 生产 D1 从未应用 0010 → `no such table: shipsite_events` → route catch → 500 write_failed；
2. 生产存在早期手工建的、形状不同的 shipsite_events（缺列）——0010 的 CREATE TABLE IF NOT EXISTS 对已存在的表不补列；
3. 线上工件来自其他分支/ref 88954434 的 handler，其 INSERT 依赖本快照之外的列。

三种情形都用 §3 步骤 0 的 sqlite_master 检查区分；无论哪种，修复动作都是「把库补齐到迁移定义的形状」，不改 INSERT。

## 3. remote 迁移 runbook（由运行时/发布流程执行，输出记录到流水线）

wrangler.jsonc 只声明一个 D1（binding DB，database_id 8519755b-…，migrations_dir "migrations"）：按现有配置，预览与生产 Worker 绑定同一库，remote apply 一次即同时覆盖两边；若 scripts/deploy-preview.sh 另有 env 级覆盖，以其为准（该文件不在本任务读取范围）。

步骤 0 — 先看生产实际 schema，区分 §2 的三种情形：

```bash
npx wrangler d1 execute DB --remote --command "SELECT name, sql FROM sqlite_master WHERE name LIKE '%shipsite%';"
npx wrangler d1 execute DB --remote --command "SELECT name FROM d1_migrations ORDER BY id DESC LIMIT 5;"
```

判定分支：

- 无 shipsite_events → 直接步骤 1。
- 表存在且 sql 与 0010 完全一致 → 仍执行步骤 1：0010 全部语句带 IF NOT EXISTS，对形状正确的库重放无副作用，并把 0010 补记进 d1_migrations。
- 表存在但缺列/形状不同 → shipsite_events 仅统计用途、无外键引用：先去掉旧索引并把旧表改名（不猜列），再重放迁移按 0010 重建：

```bash
npx wrangler d1 execute DB --remote --command "DROP INDEX IF EXISTS idx_shipsite_events_occurred;"
npx wrangler d1 execute DB --remote --command "ALTER TABLE shipsite_events RENAME TO shipsite_events_legacy;"
npx wrangler d1 migrations apply DB --remote
```

不要用 0011 做 `ALTER TABLE shipsite_events ADD COLUMN` 去猜列：ADD COLUMN 没有 IF NOT EXISTS，在形状正确的库上会直接报错，属破坏性变更；「DROP 旧索引 + RENAME 旧表 + 重放 0010」才是幂等安全的。legacy 表留库备查，确认无用后的清理另起任务。

若步骤 0 显示 d1_migrations 缺 0001–0009 而应用表已存在（历史手工建库未记录）：重放 0002/0003/0005 的 ALTER/RENAME COLUMN 会报错，该情形超出本任务（events）范围，需按实际库况单独补记处理，不要在本任务里顺带修。

步骤 1 — 应用全部未应用迁移（含 0010）：

```bash
npx wrangler d1 migrations apply DB --remote
```

预期：逐条列出并应用待应用迁移（生产至少缺 0010），无 error，d1_migrations 记录 0010。

步骤 2 — 复核（应看到 §1 表格的五列定义与 idx_shipsite_events_occurred）：

```bash
npx wrangler d1 execute DB --remote --command "SELECT name, sql FROM sqlite_master WHERE name IN ('shipsite_events', 'idx_shipsite_events_occurred');"
```

## 4. 发布后复测探针（预览与生产；实际结果由运行时记录）

BASE_URL 取预览或生产 origin。按 plan 契约：自动化探针必须带 props probe: 1（Shipsite 不计 probe 行）；每次运行生成新 id——id 是 PRIMARY KEY，重复使用同一探针 id 会撞唯一约束返回 500 write_failed，症状酷似本次故障，实为探针自身踩键（`openssl rand -hex 8` 生成 16 hex）。

有效 page_view（期望 HTTP 202 {"ok":true}）：

```bash
EVT_ID="evt_$(openssl rand -hex 8)"
curl -s -i -X POST "$BASE_URL/api/_site/events" \
  -H 'content-type: application/json' \
  -d "{\"id\":\"$EVT_ID\",\"name\":\"page_view\",\"path\":\"/\",\"props\":{\"entrance\":true,\"probe\":1},\"occurred_at\":\"$(date -u +%Y-%m-%dT%H:%M:%S.000Z)\"}"
```

有效工具页漏斗事件（期望 202）：

```bash
EVT_ID="evt_$(openssl rand -hex 8)"
curl -s -i -X POST "$BASE_URL/api/_site/events" \
  -H 'content-type: application/json' \
  -d "{\"id\":\"$EVT_ID\",\"name\":\"task_complete\",\"path\":\"/tools/reward-chart-generator\",\"props\":{\"lane\":\"device\",\"probe\":1},\"occurred_at\":\"$(date -u +%Y-%m-%dT%H:%M:%S.000Z)\"}"
```

回查落库（期望查到上述探针行）：

```bash
npx wrangler d1 execute DB --remote --command "SELECT id, name, path, occurred_at FROM shipsite_events ORDER BY occurred_at DESC LIMIT 5;"
```

无效输入仍 400：

```bash
# 期望 400 invalid_id
curl -s -o /dev/null -w '%{http_code}\n' -X POST "$BASE_URL/api/_site/events" \
  -H 'content-type: application/json' \
  -d '{"id":"bad","name":"page_view","path":"/"}'
# 期望 400 worker_only_event_name（plan 契约，run_qa_checks 也测这条）
curl -s -o /dev/null -w '%{http_code}\n' -X POST "$BASE_URL/api/_site/events" \
  -H 'content-type: application/json' \
  -d '{"id":"evt_0123456789abcdef","name":"checkout_completed","path":"/"}'
```

首页回归：`GET $BASE_URL/` 期望 200；构建与质检通过后自动上线，上线后在生产复测一次写入。

## 5. 本次补丁内容

| 文件 | 动作 | 内容 |
| --- | --- | --- |
| docs/shipsite/changes/site-events-schema-align.md | 新增 | 本文件：逐列核对 + remote 迁移 runbook + 复测探针 |
| src/lib/site-events.ts | 1 处编辑 | keepalive fetch 的响应体按 plan 契约取消（`response.body?.cancel()`）：未读响应体的 keepalive fetch 会让页面永不等到 network-idle，Lighthouse/QA 全页超时；字段、fire-and-forget、Clarity 镜像逻辑不变 |
| src/app/api/site-events/route.ts | 未改 | INSERT 已与 0010 完全一致 |
| migrations/0001–0010 | 未改 | 无差异，0011 不需要 |

鉴权与其余 API 未触碰。

## 6. 验收映射

- 「INSERT 列与 migrations 最终 schema 完全一致；如需变更以 0011 呈现且历史迁移未改」→ §1：逐列一致，无 0011，0001–0010 未动。
- 「remote D1 已应用 0010 及新增迁移，apply 输出无错误并在报告记录」→ §3 已写明命令与预期输出；实际执行与输出由运行时/发布流水线执行并记录，本文件不代填结果。
- 「有效 page_view 与工具页漏斗事件预览写入 202 且可查；无效输入 400」→ §4 探针；route 在 pinned base 已满足该行为，实际结果以流水线记录为准。
