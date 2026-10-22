# 批 2 反向内链清单（v1）— 交发版批执行

批 2 已在自身页面内完成正向内链（新页之间 + 指向批 1 页面/工具页/OAuth）。
以下为「需要从既有页面指回批 2 新页」的反向链接清单，归周一发版批统一落库（批 1 同流程）。
升级件（#2/#10/track）的反向链接已随本次改造直接写入，不在本清单内。

## 状态图例
- [ ] 待发版批添加

## 清单

| # | 来源页（既有） | 加链位置建议 | 目标页（批 2 新） | 锚文本建议 |
|---|---|---|---|---|
| 1 | /guides/child-refuses-to-do-homework | 开篇「区分对抗与崩溃」或结尾 next-steps | /guides/homework-meltdown | homework meltdowns（姊妹页：B1=won't，E-3=can't） |
| 2 | /guides/child-refuses-to-do-homework | 「隐瞒/说谎是回避谱系」段 | /guides/child-lies-about-homework | lies about homework |
| 3 | /guides/how-to-motivate-child-homework | 奖励相关段落 | /guides/homework-reward-system | homework reward system（#4 纯方法论） |
| 4 | /guides/token-economy-for-kids | 「家庭轻量版」段 | /guides/homework-reward-system | homework reward system |
| 5 | /guides/after-school-homework-routine | 「崩溃时段」或 troubleshooting 段 | /guides/homework-meltdown | homework meltdown guide |
| 6 | /guides/after-school-homework-routine | 「家长不在家」段 | /guides/homework-routine-working-parents | working parents homework routine |
| 7 | /guides/adhd-homework-guide | 执行功能/漏交段落 | /guides/child-missing-assignments | missing assignments rescue plan |
| 8 | /guides/adhd-homework-guide | 情绪调节段 | /guides/homework-meltdown | homework meltdowns |
| 9 | /guides/printable-homework-chart-vs-app | 屏幕介质段落 | /guides/screen-time-rewards | screen time as a reward |
| 10 | /guides/best-homework-apps-for-parents | 「谁需要 app」段 | /guides/homework-routine-working-parents | working parents |
| 11 | /guides/homework-tracker-for-parents | 可见性/零分预警段 | /guides/child-missing-assignments | missing assignments |
| 12 | /guides/second-semester-goals-for-kids | 目标→成绩反馈段 | /guides/report-card-talk-rewards | report card conversation |
| 13 | /guides/new-semester-homework-reset | 「期中审计」呼应段 | /guides/report-card-talk-rewards | report card guide |
| 14 | /guides/homework-routine-audit | 信号 5（missing）/信号 6（yelling→meltdown） | /guides/child-missing-assignments、/guides/homework-meltdown | 对应锚文本 |
| 15 | /tools/reward-chart-generator（工具页文案） | 打印成功页/页脚 | /guides/homework-reward-system | how the reward system works |

## 备注
- 工具件 A2（routine-checklist-generator，墨界卡）落地后，#10 已含其入口链接，无需重复。
- 每条均为 1 条正文内链，不新增 FAQ；添加后跑 `node scripts/build-guides-registry.mjs` + vitest。
