# Parent Onboarding — workspace/默认孩子 规则交接（转发给 PRD Agent）

> 来源：Dennis Dong 于 Telegram 指定的转发文本。原样保留，作为项目 PRD 同步更新的权威依据。
> 目标：`homework-tracker-for-kids-mvp-prd.md` 及其关联的路由/权限矩阵/数据模型/用户流程/验收标准/执行摘要。

## 核心决定

产品不需要用户手动创建"家庭"，但后台保留一个不可见的 `parent_workspace` 作为数据归属容器。

## 首次使用流程

Google OAuth 登录成功后：

1. 系统自动创建一个 `parent_workspace`
2. 系统自动创建一个默认孩子档案：
   - nickname：`My Child`
   - avatar：系统默认 emoji
3. 系统自动生成家庭共享 PIN 和孩子入口链接
4. 家长直接进入 Parent Dashboard / 当前周任务视图
5. 家长可以稍后修改孩子昵称和 emoji
6. 不要求家长填写家庭名称，也不进入"创建家庭"页面

## 产品界面调整

前台不展示以下内容：

- Create family
- Family name
- Family switcher
- Family management
- 创建家庭步骤

`/app/onboarding` 只用于：

- 完善默认孩子昵称
- 选择孩子 emoji
- 查看免费期说明
- 查看孩子入口链接和共享 PIN

该步骤可以跳过，不能阻塞家长进入 Dashboard。

## 后台数据模型

使用：

```
ParentAccount
  └── ParentWorkspace
      ├── Children
      ├── Tasks
      ├── Points
      ├── Stars
      ├── PointLedger
      ├── ChildAccessCredentials
      └── Subscription
```

要求：

- 一个 Google 账户只能对应一个 `parent_workspace`
- `parent_workspace` 只有一个家长
- 所有孩子、任务、积分、积分流水、PIN、入口链接、订阅和删除级联都归属于 `parent_workspace`
- 业务表使用 `parent_workspace_id`
- 不再使用 `family_id`
- 不需要保存或展示 `family_name`
- 每个 workspace 至少保留一个孩子
- 默认孩子是真实 Child 记录，不是临时 UI placeholder
- 登录初始化必须幂等，不能重复创建 workspace 或默认孩子

## 安全和孩子入口

继续保留：

- 家庭共享 6 位数字 PIN
- 家庭共享孩子入口链接
- 多个孩子通过选择昵称/emoji 切换
- 这是软隔离，不是孩子级强身份认证
- PIN 连续输错 5 次后锁定 10 分钟
- 家长可以重新生成 PIN 和入口链接
- 重新生成后旧链接立即失效
- 孩子端保留退出按钮

## 请同步检查

请检查并更新 PRD、页面路由、权限矩阵、数据库模型、用户流程、验收标准和开发执行摘要，确保不再出现以下旧规则：

- 家长创建家庭
- 家长填写家庭名称
- 创建家庭后再添加第一个孩子
- `family_id`
- Family 作为用户必须操作的产品对象

## 最终产品规则

> 用户不需要创建家庭；系统在后台自动创建一个 `parent_workspace`，并自动生成一个默认孩子，家长登录后直接进入任务 Dashboard。

---

## 本次同步执行记录

已按上方规则更新以下文件：

- `homework-tracker-for-kids-mvp-prd.md`：定位、目标、角色权限、权限矩阵、4.1 首次使用流程、4.6 订阅、P0 范围、任务字段、每周复制、数据模型、路由表、页面规格、安全与删除、API 方向、验收标准、开发执行摘要
- `homework-tracker-for-kids-prd-brief.md`：MVP 范围、成功指标、非功能要求
- `homework-tracker-for-kids-mvp-legal-handoff.md`：产品数据口径、公开产品口径
- `mvp-legal-compliance.md`：产品口径、工作空间与孩子数据、删除、儿童条款
- `privacy-policy-draft.md`：收集范围、儿童与家长控制、保留与删除、分析工具不外发标识符
- `05-copy-to-visual-design-handoff.md`、`landing-page-copy-v1.md`：定位表述、分析事件禁止字段

统一口径：`parent_workspace` 为后台容器；业务表使用 `parent_workspace_id`；不再使用 `family_id` / `family_name`；前台无任何创建/管理家庭入口。
