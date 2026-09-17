# Homework Tracker for Kids — MVP PRD

- **文档状态：** `[NEEDS_REVIEW]`
- **当前阶段：** `02-product`
- **目标市场：** 全球用户；MVP 默认 US / English 体验
- **产品形态：** Web 网站，不做原生 App
- **主要用户：** 全球中小学生家长；家长是注册、付费、配置和主要使用者
- **次要受限用户：** 工作空间中的孩子；仅使用查看任务、完成任务和有限反馈功能
- **家长设备：** 手机浏览器、电脑浏览器
- **孩子设备：** iPad 浏览器
- **工作空间默认时区：** `America/Los_Angeles`
- **文档用途：** 交给设计、开发及下一个「定价与商业模型校准」Skill

> 本文只基于项目简报和已确认规则编写。未确认内容标记为 `[待确认]`，不应由设计或开发自行决定。

---

## 1. 产品概述

### 1.1 一句话定位

面向美国中小学生家长的在线作业管理工具：家长在手机或电脑浏览器中安排每周学校作业和学习课程，孩子在家长工作空间下的受限孩子入口中通过 iPad 浏览器查看并逐项完成，家长查看进度，孩子通过任务、小红花和每周完成目标获得积分。

> 产品的主要用户、注册者、付费者和决策者是家长；孩子是工作空间内的次要受限使用者，不提供独立注册。

### 1.2 核心价值

> 让家长用手机在 1 分钟内完成一周任务安排，并随时看到孩子的完成进度。

### 1.3 产品原则

- 只管理学校作业和父母安排的学习任务。
- 不管理家务、刷牙、整理房间、早起等生活习惯。
- 家长端优先快速创建和查看进度。
- 孩子端比家长端更简单，优先触控和易理解反馈。
- 家长不审核任务完成，默认信任孩子。
- 积分由系统规则产生；家长只能执行已定义的积分兑换扣减，不能手动修改或撤回积分。
- 小红花和连续天数是获得积分的途径，不反向影响任务状态。
- 不加入学校、教师、AI 作业或原生 App 功能。

---

## 2. 产品目标与非目标

### 2.1 MVP 目标

1. 家长通过 Google 授权登录；系统自动创建一个后台 `parent_workspace`，用户无需创建或管理“家庭”。
2. 每个 `parent_workspace` 只有 1 位家长；免费试用和 Basic 最多 2 个孩子，Plus 最多 5 个孩子；至少保留 1 个孩子。
3. 家长在周视图创建、编辑和删除学习任务。
4. 任务只包括 `Homework 📝` 和 `Class 🎓`。
5. 孩子通过工作空间共享入口链接和共享 6 位 PIN 进入孩子端。
6. 孩子可以查看今日/本周任务并手动勾选完成。
7. 家长可以查看每个孩子的状态和进度。
8. 系统正确发放任务积分、连续奖励和小红花积分。
9. 家长可以手动扣除孩子积分并记录兑换说明。
10. 支持当前周、历史周和未来 4 周。
11. 支持工作空间级自动复制和手动复制整周任务到下周。
12. 首次登录并自动创建 `parent_workspace` 后开始连续 7×24 小时免费期；每个 Google 账户仅可获得一次试用；试用期和到期后家长端与孩子端均按订阅权限执行，试用到期后未订阅则只读。
13. 支持 PayPal 月付和年付订阅，支付成功经 webhook 确认后恢复功能。

### 2.2 非目标 / OUT OF MVP

- 家务、生活习惯、家庭责任任务。
- 教师班级管理、学校 LMS、Google Classroom。
- AI 作业答案、AI 代写、拍照解题。
- 原生 iOS / Android App。
- 多家长、多工作空间切换。
- 孩子邮箱账户或独立强身份认证。
- 孩子端积分兑换入口、奖励列表、兑换审批、拒绝、`Fulfilled` 状态。
- 孩子取消任务完成、家长逐项审核。
- 文件/图片上传、作业附件。
- 推送通知、任务提醒邮件 `[账户必要邮件另行确认]`。
- 用户评论、社交、排行榜、复杂徽章系统。
- 复杂数据导出（PDF 导出进入 Waitlist）、复杂管理后台、多语言。
- 任务模板仅 Plus 可用，最多 20 个；Basic 可查看近 4 周历史数据，Plus 可查看当前订阅期间历史数据。
- 提醒功能和打印不做；PDF 导出进入 Waitlist，不属于当前套餐权益。
- PayPal 折扣码、礼品卡、企业套餐和复杂退款自动化。

---

## 3. 用户角色与权限

### 3.1 家长 Parent

一个 Google 账户对应一个后台 `parent_workspace`；用户无需创建或管理“家庭”。系统自动创建该工作空间，用于归属孩子、任务、积分、小红花、访问凭证、自动复制和订阅。每个工作空间只有一位家长。家长可管理孩子和任务、查看进度、送小红花、手动扣分、管理订阅、删除孩子或账户。

前台不展示 `Create family`、`Family name`、`Family switcher`、`Family management` 或任何创建家庭步骤；“家庭”仅作为孩子端共享入口的表述和内部数据归属概念。

### 3.2 孩子 Child

孩子不需要邮箱或独立账户。孩子通过工作空间共享入口链接和共享 PIN 进入，选择自己的昵称/emoji 后使用孩子端。孩子只能操作任务完成，不得编辑、删除、取消完成、改积分或删除数据。

由于采用工作空间共享 PIN，孩子档案隔离是**界面级软隔离**，不是孩子级强身份认证。孩子可切换工作空间内的其他孩子，这是已确认的 MVP 行为。

### 3.3 系统 Worker

负责：每周日 3:00 PM（`America/Los_Angeles`）复制任务、处理任务逾期、发放幂等积分、处理 PayPal webhook 和订阅权限。

### 3.4 权限矩阵

| 能力 | 家长 | 孩子 |
|---|---:|---:|
| Google 登录 | ✓ | — |
| 管理后台工作空间 | 自动创建，不直接管理 | — |
| 工作空间数据容器 | 系统自动创建 | — |
| 添加/删除孩子 | ✓ | — |
| 选择/切换孩子 | ✓ | ✓ |
| 查看当前工作空间任务 | ✓ | 当前选择孩子 |
| 创建任务 | ✓ | — |
| 编辑/删除待完成且未过期任务 | ✓ | — |
| 查看已完成/逾期任务 | ✓ | ✓ |
| 完成任务 | — | ✓ |
| 取消完成 | — | — |
| 查看进度 | 所有孩子 | 当前孩子 |
| 开启/关闭自动复制 | ✓ | — |
| 手动复制整周到下周 | ✓ | — |
| 送小红花 | ✓ | — |
| 查看本周小红花 | ✓ | 当前孩子 |
| 查看累计积分 | ✓ | 当前孩子 |
| 手动扣除积分 | ✓ | — |
| 修改/撤回积分 | — | — |
| 删除账户（含工作空间） | ✓ | — |
| 管理 PayPal 订阅 | ✓ | — |

只读模式下：家长端全部只读；孩子端仍可进入和查看，但不能勾选新任务。重新订阅并经 webhook 确认后恢复写权限。

---

## 4. 核心用户流程

### 4.1 家长首次使用

1. 访问首页，点击 `Continue with Google`。
2. Google OAuth 成功后，系统自动创建后台 `parent_workspace`；用户无需创建或命名“家庭”。
3. 系统自动创建一个默认孩子档案，昵称默认为 `My Child`，头像为系统默认 emoji；家长可立即修改，也可稍后在设置中修改。
4. 系统自动生成共享 PIN 和不可猜测的孩子入口链接。
5. 从首次登录并自动创建工作空间时开始 7×24 小时免费期。
6. 家长直接进入家长 Dashboard / 当前周任务视图，开始安排任务；不要求填写家庭名称，也不进入“创建家庭”页面。

> `parent_workspace` 是后台数据容器，不是用户需要理解、创建或管理的产品对象。
> 默认孩子是真实的 `Child` 记录，不是临时 UI placeholder；工作空间内至少保留 1 个孩子。
> 登录初始化必须幂等：重复登录、并发回调和刷新不得重复创建 `parent_workspace` 或默认孩子，一个 Google 账户始终只对应一个 `parent_workspace`。

### 4.2 家长安排任务

1. 选择当前周或未来 4 周内的某周。
2. 在周视图点击日期或 `Add task`。
3. 选择孩子、任务类型、学科，填写任务字段。
4. 保存后任务出现在对应日期。
5. 家长可手动复制当前整周到下周；服务器显示复制数和跳过的重复数。

### 4.3 孩子完成任务

1. 打开专属链接。
2. 输入工作空间共享 6 位 PIN。
3. 选择自己的昵称/emoji。
4. 查看今日或本周任务。
5. 完成后手动勾选 checkbox。
6. 服务端将任务变为 `Completed`，幂等发放 `+1` 积分。
7. 孩子看到完成反馈、累计积分、本周小红花和连续天数。
8. 孩子端没有兑换入口。

### 4.4 家长查看进度和送花

1. 家长 Dashboard 选择孩子和周次。
2. 查看每日任务、已完成/待完成/逾期数量和完成率。
3. 当某天至少有 1 项任务且所有作业/课程都由孩子完成时，显示 `Give a star`。
4. 家长当天点击后送 1 朵小红花，孩子获得 `+2` 积分。
5. 每个孩子每天最多 1 朵；不能补送；送出后不可撤回。

### 4.5 家长手动积分兑换
1. 家长进入积分页面，选择孩子。
2. 输入正整数 `Points to redeem`。
3. 可输入最多 100 个英文字符的 Note。
4. 页面显示 `Before balance` 和 `After balance`。
5. 家长确认后立即扣分并写入流水；扣分不可撤回。

### 4.6 订阅

1. 首次登录并自动创建 `parent_workspace` 后开始 7×24 小时免费期；每个 Google 账户仅一次。
2. 试用期最多 2 个孩子，完整体验 Basic；不开放 Plus 任务模板。
3. 免费期结束后两端进入只读，并显示订阅页。
4. Basic：`$9.90/month` 或 `$99/year`，最多 2 个孩子；年付节省 `$19.80/year`。
5. Plus：`$19.90/month` 或 `$199/year`，最多 5 个孩子；年付节省 `$39.80/year`。Plus 默认面向 3–5 个孩子的账户，但 1–2 个孩子的账户也允许购买，不主动推荐。
6. Plus 额外包含任务模板，最多 20 个；可查看当前订阅期间的历史数据。Basic 可查看近 4 周历史数据。
7. 提醒功能和打印不做；PDF 导出为 Waitlist，不属于当前套餐权益。
8. Basic 用户添加第 3 个孩子时，必须升级 Plus；升级经 PayPal webhook 确认后才能保存。Plus 最多 5 个孩子，不提供额外孩子加购。
9. Basic → Plus 支持立即升级；MVP 不做复杂按比例补差价。Plus → Basic 不支持直接降级；月付与年付不支持周期中切换。
10. 取消订阅后可用至当前计费周期结束；支付失败后立即进入只读。取消订阅不等于退款。
11. 标价不含税，PayPal 结账时按适用地区计算并展示税费。
12. 退款不承诺自动处理，按 PayPal 规则和商户退款政策处理；退款确认后撤销对应订阅权益，具体以 PayPal 状态为准。
13. PayPal 成本按 `3.49% + $0.49/笔` 估算；基准退款率按 5% 估算，2%/10% 为低/高场景。实际商户费率和退款率标记为 `[待确认]`。

---

## 5. MVP 功能优先级

### P0 必须包含

- Google OAuth 家长登录。
- 一个账户一个后台 `parent_workspace`；每次 Google 登录后自动存在一个工作空间，不提供创建/管理家庭流程；试用期和 Basic 最多 2 个孩子，Plus 最多 5 个孩子；至少保留 1 个孩子。
- 任务模板仅 Plus 可用，最多 20 个；Basic 可查看近 4 周历史数据，Plus 可查看当前订阅期间历史数据。
- 孩子昵称、emoji 管理；后台 `parent_workspace` 自动管理，不提供家庭名称或家庭管理界面。
- 家长 Dashboard、周视图、当前/历史/未来 4 周。
- 作业和课程任务 CRUD；已完成/已逾期任务只读。
- 任务日期、类型、学科、标题、说明、时长、时间、优先级、来源类型。
- 工作空间级自动复制：每周日 3:00 PM；日期加 7 天；不覆盖；服务端去重。
- 家长手动复制整周到下周；空周禁用；显示 copied/skipped 数量；幂等。
- 工作空间共享入口链接、共享 6 位 PIN、错误 5 次锁定 10 分钟、重新生成凭证、旧凭证立即失效、退出按钮。
- 孩子选择档案、今日/本周查看、按日期查看、手动完成任务。
- 完成任务 `+1`；家长送花 `+2`；连续 3 天 `+3`；7 天全勤 `+7`。
- 实时计算连续天数；本周小红花数量；累计积分；积分流水。
- 家长手动积分扣减和兑换说明。
- 7×24 小时免费期、只读模式、PayPal 月/年订阅和 webhook。
- 账户/孩子永久删除及关联数据删除。
- SEO 首页及核心落地页、Privacy、Terms、Disclaimer。

### P1

- 从上周复制到本周。
- 快速连续添加、记住上次字段。
- 邮件/推送提醒。
- 匿名产品事件分析工具。
- 打印周计划。
- PDF 导出进入 Waitlist；更长进度历史已纳入 Plus。
- 更严格的孩子级 PIN 和设备管理。
- `homework-checklist`、`homework-reward-chart` 内容页。

### P2

- 原生 App、多家长、多工作空间。
- 学校/LMS/Google Classroom。
- 教师班级、社交、排行榜、复杂徽章。
- AI 作业辅助、拍照识题、文件上传。
- 多语言和机构版。

---

## 6. 任务规格与状态

### 6.1 任务字段

| 字段 | 类型 | 规则 |
|---|---|---|
| `child_id` | UUID | 必填，属于当前工作空间 |
| `type` | enum | `homework` / `class` |
| `source_type` | enum | `school_homework` / `parent_learning` |
| `subject` | enum/string | 预设学科或 `Other`；Other 最多 20 个英文字符 |
| `title` | string | 必填，最多 20 个英文字符 |
| `description` | string | 可选，最多 50 个英文字符 |
| `duration_minutes` | integer/null | 可选；1–480 分钟 |
| `task_date` | date | 必填；不允许过去日期；最多未来 4 周 |
| `task_time` | time/null | 作业截止时间可选；课程开始时间必填 |
| `priority` | integer | 1/2/3 星；默认 2 星 |

作业时间用于提醒和排序，但无论是否填写时间，任务都在任务日期 `11:59:59 PM` 后过期。课程开始时间在家长端和孩子端显示，但不在开始时间自动完成或过期；课程也在日期结束时过期。

### 6.2 状态流转

```text
Pending --孩子手动完成--> Completed
Pending --任务日期 11:59:59 PM--> Overdue
Overdue --孩子手动完成--> Completed
```

- `Completed` 和 `Overdue` 任务只读，不能编辑或删除。
- 孩子不能取消完成。
- 逾期后完成保留 `was_overdue=true`，不计入原日期的“当天全完成”。
- 按实际完成日期记录完成事件。
- 只读模式下不能完成新任务。

### 6.3 每周复制

- 自动复制是工作空间级开关，每周日 `15:00`（`America/Los_Angeles`）执行。
- 复制当前周整周任务到下周；日期加 7 天，时间不变；新状态为 `Pending`。
- 不复制完成/逾期状态，不覆盖下周已有任务。
- 去重键：`child_id + subject + title + new_task_date`。
- 家长手动复制当前整周到下周；当前周无任务时禁用。
- 手动复制显示 `Copied X tasks` 和 `Skipped Y duplicate tasks`。
- 重复点击、自动/手动并发必须由服务端幂等处理。
- 关闭自动复制只停止未来复制，不删除已生成任务。
- 只读工作空间不执行新的自动复制 `[建议规则，需产品负责人确认]`。

---

## 7. 积分、小红花与连续天数

### 7.1 积分

| 事件 | 积分 | 限制 |
|---|---:|---|
| 完成任务 | +1 | 每项任务一次 |
| 家长送小红花 | +2 | 每个孩子每天最多一次 |
| 本周连续 3 天全做完 | +3 | 每个孩子每周一次 |
| 本周 7 天全勤 | +7 | 每个孩子每周一次 |
| 家长手动兑换 | 负数 | 不超过当前余额 |

积分累计；除家长手动兑换扣减外不自动减少。系统奖励通过 `child_id + week_start + reason` 查重。

### 7.2 当天全完成与小红花

- 当天至少有 1 项任务，且当天所有作业和课程均由孩子手动完成，才允许家长送花。
- 当天没有任务不能送花。
- 逾期任务后来完成可变为 `Completed`，但不算原日期当天全完成。
- 跨午夜完成按实际完成日期记录。
- 不允许补送过去日期小红花。
- 小红花只显示本周数量；周一清零；其 `+2` 积分永久累计。
- 小红花不可撤回，不改变任务状态和连续天数。

### 7.3 连续天数

连续天数不存库，每次实时计算；只算本周，周一清零。从今天向本周一倒查：

- 有任务且全部完成：+1 天。
- 无任务：跳过，不增加、不打断。
- 有任务但未全部完成：立即断开。
- 逾期后完成不补回原日期的全完成资格。
- 连续 3 天达到时自动发 `+3`，每周一次。
- 本周周一至周日每天至少有 1 项任务且全部完成，发 `+7`，每周一次。

### 7.4 手动兑换

MVP 不设置奖励列表、孩子申请、审批、拒绝或 `Fulfilled` 状态。家长直接操作：

```text
Child: [select child]
Points to redeem: [positive integer]
Note: [optional, max 100 English characters]
Before balance: 520
After balance: 20
[Confirm redemption]
```

扣分数量不得超过余额；确认后立即写入负向积分流水且不可撤回。

---

## 8. 数据模型

### ParentAccount

```json
{
  "id": "uuid",
  "google_subject": "unique string",
  "email": "string|null",
  "display_name": "string|null",
  "created_at": "datetime",
  "deleted_at": "datetime|null"
}
```

### ParentWorkspace

用户不可见的后台数据容器。Google 登录成功后由系统自动创建；用户无需创建、命名、切换或管理“家庭”。

```json
{
  "id": "uuid",
  "parent_id": "uuid",
  "timezone": "America/Los_Angeles",
  "child_access_token_hash": "string",
  "child_pin_hash": "string",
  "pin_failed_attempts": 0,
  "pin_locked_until": "datetime|null",
  "auto_copy_enabled": false,
  "trial_started_at": "datetime",
  "trial_ends_at": "datetime",
  "created_at": "datetime",
  "deleted_at": "datetime|null"
}
```

规则：一个 Google 账户只能有一个 `parent_workspace`；工作空间只有一个家长；不保存或展示家庭名称（不使用 `family_name`，业务表全部使用 `parent_workspace_id`，不使用 `family_id`）。孩子、任务、积分、小红花、访问凭证、自动复制和订阅均归属于该工作空间，删除按工作空间级联。

登录初始化必须幂等：系统在 Google OAuth 成功后创建 `parent_workspace` 和一个默认 `Child` 记录（昵称 `My Child`、系统默认 emoji），重复或并发登录不得重复创建。默认孩子是真实 `Child` 记录，不是临时 UI placeholder；工作空间内至少保留 1 个孩子。

### Child

```json
{
  "id": "uuid",
  "parent_workspace_id": "uuid",
  "nickname": "string",
  "avatar_emoji": "string",
  "created_at": "datetime",
  "deleted_at": "datetime|null"
}
```

只保存昵称和系统 emoji；不保存真实姓名、生日、学校、照片、邮箱。

### Task

```json
{
  "id": "uuid",
  "parent_workspace_id": "uuid",
  "child_id": "uuid",
  "type": "homework|class",
  "source_type": "school_homework|parent_learning",
  "subject": "string",
  "title": "string",
  "description": "string|null",
  "duration_minutes": "integer|null",
  "task_date": "date",
  "task_time": "time|null",
  "priority": 2,
  "status": "pending|completed|overdue",
  "completed_at": "datetime|null",
  "completed_on_local_date": "date|null",
  "was_overdue": false,
  "copied_from_task_id": "uuid|null",
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

### PointLedger

```json
{
  "id": "uuid",
  "parent_workspace_id": "uuid",
  "child_id": "uuid",
  "amount": "integer",
  "reason": "task_completed|star_given|three_day_streak|weekly_full_attendance|parent_redemption",
  "source_task_id": "uuid|null",
  "source_week_start": "date|null",
  "note": "string|null",
  "created_at": "datetime"
}
```

### StarRecord

```json
{
  "id": "uuid",
  "parent_workspace_id": "uuid",
  "child_id": "uuid",
  "star_local_date": "date",
  "point_ledger_id": "uuid",
  "created_at": "datetime"
}
```

### Subscription

```json
{
  "id": "uuid",
  "parent_workspace_id": "uuid",
  "provider": "paypal",
  "plan": "monthly|annual",
  "status": "trialing|active|cancel_at_period_end|past_due|expired",
  "paypal_subscription_id": "string|null",
  "current_period_start": "datetime|null",
  "current_period_end": "datetime|null",
  "trial_started_at": "datetime",
  "trial_ends_at": "datetime",
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

### ChildSession

```json
{
  "id": "uuid",
  "parent_workspace_id": "uuid",
  "selected_child_id": "uuid",
  "session_token_hash": "string",
  "created_at": "datetime",
  "expires_at": "datetime|null",
  "revoked_at": "datetime|null"
}
```

---

## 9. 页面与路由

### 9.1 产品页面

| 路由 | 页面 | 索引 |
|---|---|---:|
| `/app` | 家长 Dashboard | 否 |
| `/app/onboarding` | 默认孩子设置 | 否 |
| `/app/tasks` | 周任务面板 | 否 |
| `/app/tasks/new` | 新建任务 | 否 |
| `/app/tasks/:id` | 任务详情/编辑 | 否 |
| `/app/progress` | 孩子进度 | 否 |
| `/app/points` | 积分流水 | 否 |
| `/app/redeem` | 手动积分兑换 | 否 |
| `/app/settings` | 孩子、入口安全与账户设置 | 否 |
| `/app/subscription` | 订阅和只读状态 | 否 |
| `/child/:access_token` | 孩子 PIN 入口 | 否 |
| `/child/:access_token/tasks` | 孩子任务 | 否 |
| `/auth/callback` | OAuth 回调 | 否 |

### 9.2 SEO 页面

| 路由 | 关键词方向 | 优先级 |
|---|---|---:|
| `/` | `homework tracker`、`online homework tracker` | P0 |
| `/online-homework-tracker` | online homework tracker | P0 |
| `/homework-tracker-for-parents` | homework tracker for parents | P0 |
| `/kids-homework-planner` | kids homework planner | P0 |
| `/homework-checklist` | homework checklist | P1 |
| `/homework-reward-chart` | homework reward chart | P1 |
| `/privacy` | — | P0 |
| `/terms` | — | P0 |
| `/disclaimer` | — | P0 |

SEO 页面公开访问、引导家长进入 Google 登录；功能页面不索引。不得把 `homework tracker for kids` 宣称为已验证主关键词；不得填写未经验证的 volume、KD、CPC、趋势或转化数据。`homework-checklist` 和 `homework-reward-chart` 必须有独立意图，不能只是替换关键词的重复页面，也不能借 SEO 扩展为家务或生活习惯产品。

---

## 10. 页面规格摘要

### `/` 首页

- **目标：** 解释价值并引导家长开始免费期。
- **入口：** 搜索、外部链接、SEO 页面。
- **内容：** H1 `Online Homework Tracker for Parents and Kids`；家长手机/电脑、孩子 iPad、任务安排、进度、积分、小红花、首周免费。
- **操作：** Google 登录、查看公开内容。
- **成功：** OAuth 启动。
- **空/错误：** 无空状态；OAuth、网络失败显示重试。

### `/app/onboarding`

- **目标：** 完善自动创建的默认孩子档案；不创建家庭，不要求家庭名称。
- **内容：** 默认昵称 `My Child`、emoji 选择、只读时区展示、免费期说明、孩子入口链接和共享 PIN。
- **操作：** 修改昵称和 emoji、查看/复制孩子入口链接和共享 PIN、继续。
- **可跳过：** 本步骤必须可跳过，且不得阻塞家长进入 Dashboard；跳过等同于保留默认昵称和 emoji，之后可在 `/app/settings` 修改。
- **成功：** 显示孩子入口链接和共享 PIN，进入 Dashboard。
- **错误：** 昵称长度、emoji 白名单、网络错误。

### `/app`

- **目标：** 快速安排一周并查看每个孩子进度。
- **内容：** 周导航、孩子卡片、今日任务、已完成/总数、完成率、积分、小红花、连续天数、自动复制开关。
- **操作：** 切换周/孩子、点击日期添加、查看任务、复制整周、送花。
- **空：** 无任务显示 `Add your first task`；当前周无任务时复制按钮禁用并显示 `No tasks to copy`。
- **错误：** 加载/复制/保存失败；只读时显示订阅入口。

### `/app/tasks/new`

- **目标：** 快速创建一项作业或课程。
- **入口：** 日期卡、Add task。
- **内容/操作：** 类型、孩子、日期、学科、标题、说明、时长、时间、优先级、来源类型；保存/取消。
- **成功：** 返回周视图并显示新任务。
- **错误：** 标题/说明/Other 超长、课程缺时间、时长越界、过去日期、超过未来 4 周、只读。

### `/app/tasks/:id`

- **目标：** 查看和编辑可变任务。
- **操作：** 待完成且未逾期可编辑/删除；完成或逾期只读。
- **错误：** 不属于当前工作空间、状态已锁定、只读模式。

### `/app/progress`

- **目标：** 查看每日完成进度和送花资格。
- **内容：** 周完成率、每日状态、逾期、连续天数、本周花、累计积分。
- **操作：** 切换孩子/周、查看任务、送花。
- **空：** 无任务日不显示送花；有未完成任务显示原因。
- **错误：** 重复送花、补送过去日期、资格失效、只读。

### `/app/points` 与 `/app/redeem`

- **目标：** 查看余额/流水并直接扣除兑换积分。
- **内容：** 当前余额、来源、Child、Points to redeem、Note、前后余额。
- **成功：** 扣分成功并写入流水。
- **错误：** 非正整数、超过余额、Note 超长、余额并发变化、只读。

### `/app/settings`

- **目标：** 管理孩子、入口安全和账户删除。
- **操作：** 添加/删除孩子、重新生成 PIN/链接、退出、删除账户。
- **约束：** 不存在家庭名称或家庭管理；不能删除最后一个孩子；删除前输入确认文字；删除不可恢复。

### `/child/:access_token`

- **目标：** PIN 进入孩子端。
- **内容：** 6 位 PIN、进入、错误提示、孩子选择。
- **安全：** 错误 5 次锁定 10 分钟；家长重新生成凭证后旧链接和 PIN 失效。
- **成功：** 进入孩子任务页。
- **错误：** token 无效、已撤销、PIN 错误、锁定、工作空间已删除、会话过期。

### `/child/:access_token/tasks`

- **目标：** 在 iPad 上完成任务。
- **内容：** 当前孩子头像/昵称、今日/本周切换、日期、任务卡、checkbox、预计时长、优先级、本周花、连续天数、累计积分。
- **操作：** 查看详情、手动勾选、切换孩子、退出。
- **成功：** 任务变 Completed，显示 `+1 point`；不可取消勾选。
- **空：** `No homework for today` / `Your week is clear`。
- **错误：** 请求失败恢复未完成；重复点击幂等；会话失效回 PIN；只读时 checkbox 禁用。

### `/app/subscription`

- **目标：** 管理免费期和 PayPal 订阅。
- **内容：** 剩余时间、只读状态、Basic 月付 `$9.90`/年付 `$99`、Plus 月付 `$19.90`/年付 `$199`、年付推荐、节省金额、周期结束日。
- **操作：** 选择套餐、PayPal 支付/管理。
- **成功：** webhook 确认后显示 Active 并恢复功能。
- **错误：** 支付取消/失败、webhook 未确认、状态同步失败。

---

## 11. 安全、隐私与账户删除

### 11.1 家长登录

- Google OAuth；服务端验证身份。
- 使用 Google subject 作为唯一标识。
- 不保存 Google access token。
- 家长 session 使用 `HttpOnly`、`Secure`、适当 `SameSite` cookie。
- 所有 API 校验家长与 `parent_workspace` 归属。

### 11.2 孩子入口

- URL 只包含不可猜测随机 token，不包含工作空间 ID、孩子 ID、昵称或积分。
- PIN 只保存 hash，不保存明文。
- 共享 6 位 PIN 连续错误 5 次锁定 10 分钟。
- 家长可重新生成 PIN 和专属链接；旧 PIN、旧链接和建议同时撤销旧会话。
- 孩子端提供退出按钮。
- 共享 PIN 只提供软隔离，不得宣称孩子级强认证。

### 11.3 数据最小化

不收集孩子真实姓名、生日、学校、邮箱、照片、位置、身份证件、作业文件或答案。任务内容不应引导用户输入敏感儿童信息。分析工具（若启用）不得记录孩子昵称、任务标题、说明或具体内容。

### 11.4 删除

删除孩子：永久删除该孩子的任务、积分流水、小红花、连续奖励查重记录、兑换记录和孩子 session；不能删除最后一个孩子；删除后的昵称可再次使用。

注销账户：永久删除家长账户、`parent_workspace`、全部孩子、任务、积分、小红花、订阅关联数据、入口 token/PIN/session；删除前输入确认文字；不可恢复；不提供数据导出。PayPal 依法保留的支付记录按 PayPal 规则处理 `[待确认]`。

正式上线前必须完成 COPPA 适用性评估、家长同意机制、Privacy Policy、Terms、数据保留和删除流程审核 `[待确认]`。

### 11.6 全球开放与时间/法域边界

- 产品面向全球用户开放，MVP 默认使用 US / English 文案和美国定价/支付体验。
- 工作空间默认时区为 `America/Los_Angeles`，任务复制、日期边界和试用时间按工作空间时区执行；后续再扩展全球本地化时区方案。
- 全球开放不等于只适用美国规则。上线前 Privacy/Terms/Cookie/Refund 页面不得声称仅受美国法律约束；需披露实际服务地区、跨境处理和用户删除/隐私请求渠道。
- MVP 先采用最小数据收集和家长控制；不主动投放儿童广告、不向儿童端加载 GA4/Clarity、不向分析工具发送儿童数据。
- 面向 EEA/UK/瑞士等地区时，非必要分析工具需通过同意管理控制；Clarity 仅在有效同意后加载。
- 后续全球化前再评估地区年龄规则、儿童隐私、消费者退款、税费、Cookie/追踪、跨境传输、语言和本地支付。

### 11.7 分析工具与家长端 Clarity 方案

- 产品主要面向家长；家长是注册、付费、配置和主要使用者。孩子仅使用受限功能。
- **Google Analytics 4：** 规划为公开页面和家长端的产品统计工具；默认不在孩子端加载。
- **Microsoft Clarity：** 规划为家长端的行为分析、热图和会话录制工具；默认不在公开首页、孩子入口或孩子端加载。
- Clarity 仅可在已认证家长会话、用户完成分析同意、且页面通过白名单审核时加载。
- Clarity 页面白名单不得展示或发送孩子昵称、任务标题/说明、积分明细、兑换 Note、工作空间/孩子 ID、邮箱、PIN、访问 Token 或其他儿童自由文本。
- `/child/*`、PIN 验证、孩子访问凭证、任务编辑、积分兑换、账户设置和删除页面不加载 Clarity；如无法可靠屏蔽儿童数据，则整个家长端关闭 Clarity。
- 需启用 Clarity 默认 masking/suppression，不设置可识别家长或孩子的 custom ID/tag，不启用与 GA4 的会话关联。
- 分析同意拒绝或撤回时，不初始化或立即停止 Clarity，并按适用地区传递 consent signal。
- Privacy/Cookie 页面披露 Clarity 的行为数据、热图、会话录制、Cookie、数据用途、退出方式和保留期限。
- 这是工程和产品控制方案，不等同于 Microsoft 对产品场景的书面批准；上线前保留 Clarity 可关闭配置和页面验收证据。

---

## 12. 技术实现与 API 方向

### 12.1 推荐架构

- 动态前端：具体框架 `[待确认]`
- Cloudflare Pages：前端和静态资源
- Cloudflare Workers：API、权限和业务逻辑
- Cloudflare D1：关系数据
- Workers Cron Triggers：周日 3:00 PM 复制任务
- Google OAuth：家长认证
- PayPal Subscriptions：月/年订阅
- Cloudflare Secrets：OAuth、PayPal 和 webhook 密钥
- 不使用文件存储，不需要 MVP 数据库以外的存储

### 12.2 API 方向

```text
GET/POST/PATCH /api/workspace
GET/POST/PATCH/DELETE /api/workspace/children
GET/POST/PATCH/DELETE /api/tasks
POST /api/tasks/copy-to-next-week
PATCH /api/workspace/auto-copy
GET /api/progress
POST /api/children/:id/give-star
GET /api/children/:id/points
POST /api/children/:id/redeem
POST /api/child-access/regenerate
POST /api/account/delete
GET /api/subscription
POST /api/subscription/checkout
POST /api/subscription/cancel
POST /api/paypal/webhook
POST /api/child-access/verify-pin
POST /api/child-session/select-child
GET /api/child/tasks
POST /api/child/tasks/:id/complete
POST /api/child/logout
```

所有积分、送花、完成任务、复制、奖励发放和 webhook 必须服务端幂等。客户端不能绕过只读状态，不能修改已完成/已逾期任务或手动修改积分。

---

## 13. SEO 结构与边界

### 首页

- 关键词：`homework tracker`、`online homework tracker`。
- H1：`Online Homework Tracker for Parents and Kids`。
- 说明家长手机/电脑安排、孩子 iPad 完成、进度查看和积分机制。
- 明确这是学习任务工具，不是 chore tracker 或 daily routine tracker。
- CTA：`Start Your Free Week`。

### 核心落地页

- `/online-homework-tracker`：浏览器使用、无需原生 App。
- `/homework-tracker-for-parents`：一分钟安排一周、查看进度、减少提醒。
- `/kids-homework-planner`：iPad、今日/本周、简单勾选和反馈。

### P1 内容入口

- `/homework-checklist`：在线清单和可打印版本 `[P1]`，引导完整 tracker；不扩展为家务清单。
- `/homework-reward-chart`：解释积分、小红花和家长手动扣分；不创建奖励列表系统。

关键词证据目前只有 US English 自动补全和 SERP 意图检查。搜索量、KD、CPC、趋势和转化率全部为 `[待验证]`，不得编造。

---

## 14. MVP 验收标准

### 账户和工作空间

- [ ] Google 登录成功后自动创建 `parent_workspace` 和默认孩子（昵称 `My Child`、系统默认 emoji），无需创建家庭，也不要求家庭名称。
- [ ] 默认孩子是真实 `Child` 记录，不是临时 UI placeholder；每个工作空间至少保留 1 个孩子。
- [ ] 登录初始化幂等：重复/并发登录不重复创建 `parent_workspace` 或默认孩子。
- [ ] 一个 Google 账户只能管理一个 `parent_workspace`；工作空间只有一个家长。
- [ ] `/app/onboarding` 可跳过且不阻塞进入 Dashboard；前台不出现 `Create family`、`Family name`、`Family switcher`、`Family management` 等入口。
- [ ] 试用期和 Basic 最多 2 个孩子，Plus 最多 5 个孩子；不能删除最后一个孩子。
- [ ] 工作空间和昵称、emoji 校验正确。
- [ ] 删除孩子和账户会永久删除规定关联数据。

### 任务

- [ ] 作业/课程字段和英文字符限制正确。
- [ ] 课程开始时间必填，作业时间可选。
- [ ] 不能创建过去日期或超过未来 4 周的任务。
- [ ] 任务日期午夜后未完成任务为 Overdue。
- [ ] 已完成/逾期任务不能编辑或删除。
- [ ] 逾期后完成保留逾期记录，不补算原日期全完成。

### 复制

- [ ] 自动复制每周日硅谷时间 3:00 PM 执行。
- [ ] 日期加 7 天，时间不变，状态重置 Pending。
- [ ] 不覆盖；去重键正确；重复请求不产生重复任务。
- [ ] 手动复制整周、空周禁用、结果显示 copied/skipped。
- [ ] 关闭开关不删除既有任务。

### 孩子端

- [ ] 随机入口链接 + 共享 6 位 PIN。
- [ ] 错误 5 次锁定 10 分钟。
- [ ] 重新生成后旧凭证失效。
- [ ] 孩子可选择/切换档案，但只显示当前选择孩子数据。
- [ ] iPad 横竖屏、触控按钮和 checkbox 可用。
- [ ] 孩子只能手动完成，不可取消、编辑、删除或兑换积分。

### 积分

- [ ] 完成任务 `+1` 且幂等。
- [ ] 合格当天家长每天最多送一花，送花 `+2`，不能补送/撤回。
- [ ] 小红花只显示本周，积分永久累计。
- [ ] 连续 3 天 `+3`、7 天全勤 `+7` 每周各一次且查重。
- [ ] 连续天数实时计算，不存库，周一清零。
- [ ] 家长手动扣分不超过余额，写流水且不可撤回。

### 订阅

- [ ] 自动创建工作空间开始 7×24 小时免费期。
- [ ] 到期后两端只读。
- [ ] Basic：月付 `$9.90`、年付 `$99`，最多 2 个孩子；Plus：月付 `$19.90`、年付 `$199`，最多 5 个孩子；年付默认推荐。
- [ ] 每个 Google 账户仅一次 7×24 小时试用，试用期最多 2 个孩子。
- [ ] Plus 任务模板最多 20 个；Basic 可查看近 4 周历史数据，Plus 可查看订阅期间历史数据。
- [ ] Basic 添加第 3 个孩子时必须升级 Plus；Basic → Plus 经 webhook 确认后生效。
- [ ] 取消后保留至当前周期结束；支付失败后立即只读；退款按 PayPal 规则处理。
- [ ] 仅经验证 webhook 恢复权限。
- [ ] 取消保持至当前周期结束；失败/过期进入只读。
- [ ] 系统不保存银行卡信息。

---

## 15. 技术和产品风险

### P0

- 儿童隐私/COPPA 和家长同意机制尚未最终确认。
- 共享 PIN 不能提供孩子级强身份认证。
- PayPal webhook、取消、失败、退款和重复事件需要完整测试。
- 连续天数、无任务日、逾期完成、跨午夜和周边界容易出错。
- 积分不可撤回，错误操作可能造成支持成本。

### P1

- 夏令时对周日定时复制的影响。
- 自动复制与手动复制并发。
- D1 并发写入造成积分重复。
- iPad Safari 会话持久化。
- Google OAuth redirect URI 配置。
- 英文字符计数与 Unicode/emoji 处理。
- 只读状态和缓存同步。

---

## 16. 产品负责人确认项

以下项目仍为 `[待确认]`，可由 Owner Review 处理：

1. 具体前端框架和代码仓库。
2. Google OAuth consent scope 和是否保存家长邮箱。
3. PayPal 产品/计划 ID、webhook 验证、退款/税务处理。
4. 只读工作空间是否跳过新的自动复制；本文建议跳过。
5. 是否发送账户必要邮件；任务提醒邮件不属于 MVP。
6. COPPA、家长同意、Privacy Policy 和数据保留规则。
8. 具体 emoji 白名单。
9. 课程在开始时间之前完成是否可计入当天全完成；本文按手动完成即可计入，但需要 Owner Review 明确。
10. 产品分析工具；本文不依赖分析工具即可交付。
11. 支付失败宽限期是否存在；本文默认无宽限期，直接进入只读。
12. 实际 PayPal 商户费率、退款率和基础设施预算；定价模型当前使用假设值。

---

## 17. 给下一个「定价与商业模型校准」Skill 的交接摘要

### 当前结论

- 状态：`[DONE]`
- 定价与商业模型校准阶段的 MVP 方案已确认，可进入后续设计与实现。
- 每个 Google 账户仅一次 7×24 小时免费试用，试用期最多 2 个孩子。
- Basic：`$9.90/month` 或 `$99/year`，最多 2 个孩子；年付节省 `$19.80/year`。
- Plus：`$19.90/month` 或 `$199/year`，最多 5 个孩子；年付节省 `$39.80/year`。
- Plus 额外包含最多 20 个任务模板和订阅期间历史数据；Basic 可查看近 4 周历史数据。
- PDF 导出进入 Waitlist；提醒功能和打印不做。
- Basic/Plus 均按账户（工作空间）收费；1–2 个孩子的账户允许购买 Plus，但不主动推荐；Basic 添加第 3 个孩子时必须升级 Plus。
- 定价假设：累计注册账户首月 100、6 个月 500、12 个月 2,000；试用激活率 30%；激活后付费转化率 10%；综合注册到付费转化率 3%。
- PayPal 费用按 `3.49% + $0.49/笔` 估算，基准退款率 5%，低/高场景为 2%/10%；实际商户费率、退款率和基础设施预算为 `[待确认]`。

### 必须读取

- 本文第 2 节目标与非目标。
- 第 3 节权限矩阵。
- 第 5 节 MVP/P1/P2。
- 第 7 节积分规则。
- 第 11 节隐私与删除。
- 本节套餐、试用和成本假设。

### 定价已确认的执行规则

1. 试用到期未订阅则只读；保留数据。
2. 取消订阅后保留至当前计费周期结束；取消订阅不等于退款。
3. 支付失败后立即只读；退款按 PayPal 规则和商户政策处理。
4. 标价不含税，PayPal 结账时按适用地区计算并展示税费。
5. Basic → Plus 支持立即升级，以 webhook 确认后开放权限；不做复杂按比例补差价。
6. Plus → Basic 不支持直接降级；月付与年付不支持周期中切换。
7. 允许建立低、中、高三种假设场景；已知事实、假设和 `[待确认]` 必须分开列示。

### 不得改变的边界

- 不因商业化加入家务、生活习惯、学校集成、AI 作业或原生 App。
- 不把孩子兑换入口、奖励列表和审批流程加入商业套餐。
- 不把儿童数据出售或用于个性化广告。
- 不以赞助或付费影响积分公式和任务完成判断。

---

## 18. 给设计师和开发者的执行摘要

### 设计优先实现

1. 家长 Google 登录 → 系统自动创建工作空间和默认孩子。
2. 家长 Dashboard 周视图 → 点击日期快速建任务。
3. 孩子 iPad 入口 → PIN → 选择孩子 → 勾选任务。
4. 家长进度 → 当天全完成 → 送小红花。
5. 家长积分页 → 输入扣分 → 查看前后余额。
6. 订阅页 → 年付推荐 → PayPal → 只读/恢复状态。

必须清楚区分：家长/孩子、Pending/Completed/Overdue、累计积分/本周小红花/实时连续天数、试用可写/到期只读。

### 开发优先实现

1. 数据模型、OAuth、工作空间和默认孩子。
2. 任务 CRUD、周视图、权限和日期规则。
3. 孩子 token/PIN/session 和软隔离。
4. 完成任务、积分流水、送花资格和每周奖励幂等。
5. 自动/手动复制及去重。
6. PayPal 订阅、webhook 和只读权限。
7. 删除、隐私、SEO 页面和验收测试。

所有外部写操作必须服务端鉴权并幂等；所有状态、金额、积分和订阅权限不得只由前端决定。
