# 11 — Phase 6 Contract: Cross-device Reminders (polling) + demo leftovers

- **日期：** 2026-09-22
- **状态：** Owner approved by default (手机上确认"先做6"；轮询方案为低风险默认)

## D1. 轮询而非 Web Push
孩子端页面打开时每 30s GET /api/child/reminders。无需 VAPID/Service Worker；提醒有效期 1 小时（expires_at），过期自动不返回。

## API
### POST /api/children/:id/remind（家长）
- 插 reminder (message='Time to do your homework', expires_at=+1h)
- 冷却：该 child 最近一条 reminder.created_at < 10min → 429 remind_cooldown（含 retryAfterSec）
- 成功 200 { reminderId, createdAt }

### GET /api/child/reminders（孩子 session）
- 返回未 ack 且未过期的提醒（最新在前），不自动 ack

### POST /api/child/reminders/ack（孩子 session）
- body { id } → 标记 acked_at；幂等（已 ack 也 200）

## 前端
- Progress 页 Remind：乐观 UI + API 调用；429 时以服务端 retryAfterSec 重置冷却计时
- 孩子端 tasks 页：useEffect 30s 轮询 + 页面聚焦时立即拉一次；显示横幅，点 X 调 ack
- 删除 Progress 页 reminder-queue localStorage 写入（孩子端已不读它）

## 清理
- progress.ts 的 loadReminder/saveReminder 保留为前端冷却缓存的初始化（改为 API 返回值校准），或删除——采用：保留本地冷却显示，服务端为准。

## 验收
1. 家长 Remind → 孩子端 ≤30s 内看到横幅；关掉后不再出现
2. 10 分钟内再按 → 429 + 冷却提示
3. 提醒 1 小时后自动消失（过期）
4. 孩子未登录时提醒排队，登录后仍可见（未过期）
