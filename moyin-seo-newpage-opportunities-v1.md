# SEO 新页面机会系统分析（承接什么流量 + 为什么）
homework-kid.online ｜ 墨引 ｜ 2026-10-20 ｜ v1（修订版）
任务 t_76eed6dd；v1 修订于 t_806e67b7（2026-10-20：新增 §5 竞品关键词差距章；工具页论证全面改用本站自身 SERP 证据，去除跨站经验引用）。本卡只做分析，不写代码不上线；老板过目大纲后才进开发。

## 0. 三行结论
1. 站点现在 15 个 URL 全部在吃「信息型文章」意图；五类高匹配意图完全空置：**工具/生成器（maker）、可下载模板（printable）、合同（contract）、拒绝写作业（refusal 场景）、纸 vs 数字比较**——这五类的 SERP 全是小站/小工具站在排名，无大品牌，是新站 3 个月内可赢的洼地。
2. 最优先一件事：**做 homework reward chart generator（免费生成器 + 打印 PDF）**。SERP 证据独立成立：「reward chart maker」前 8 全是小工具站（tictacteach / basetoolbox / kitparlor / ezducate），零大品牌；且本站产品（积分奖励系统）就是这张表的数字化，生成器即产品 demo，没有一家不可打。
3. 商业词（#5/#6）维持 90 天 GSC 门槛不提前；但本次实查发现同型网页竞品 homeworktracker.app 已在 "best homework tracker app for parents" 排进前 3，**网页位是可得的**——门槛一到立刻做。

## 1. 方法与数据来源
- SERP 实查：2026-10-20，web 检索后端，20+ 词逐词取前 8，记录排名构成（谁在排 = 能不能打）。
- 站内事实：sitemap.xml（15 URL 实数确认）+ 三篇 guide 正文 grep（确认无线下载文件/生成器）。
- GSC：站龄 3 周无数据，不假装有；所有触发条件以 90 天（≈2026-12-28）为界。
- 量级/难度：SERP 组成 + 常识估算，标注置信度。竞价/搜索量无工具，不用绝对数。

---

## 2. 盘家底：15 URL 逐页意图盘点

| URL | 承接的搜索意图 | 状态 | 缺口 |
|---|---|---|---|
| / | homework tracker（商业主词）+ 品牌 | 短期打不动（学生 app + App Store 占位），按计划养 | — |
| /guides | 内容 hub | 有，但只是 7 篇平铺列表，无分组导航 | 升级为场景 hub（见 C1） |
| /login | 无自然搜索意图 | — | — |
| /signup | 无（转化页） | — | — |
| /privacy /terms /refunds /cookies | 无 | — | — |
| /guides/track-child-homework | how to keep track of my child's homework | 意图已承接 | "should parents help" 类问句可做 FAQ 段并入（见 E4） |
| /guides/homework-reward-chart | homework reward chart（文章位） | 文章意图已承接 | **模板/打印意图未承接**：页内 printable 只出现在对比小节的文字里，无 PDF 无生成器（已核实） |
| /guides/after-school-homework-routine | after school homework routine | 已承接 | routine chart printable 意图未承接（见 A2） |
| /guides/token-economy-for-kids | token economy for kids | 已承接 | — |
| /guides/adhd-homework-guide | ADHD homework 长尾 | 已承接 | 头词按原计划不碰 |
| /guides/how-to-motivate-child-homework | how to motivate child | 已承接 | refusal（拒绝/对抗）是独立高频意图，未承接（见 B1） |
| /guides/weekly-homework-schedule-template | weekly homework schedule template | 已承接 | **标题承诺 template 但只给了示例图**（已核实 template.png，无下载）：词的「拿走一份」意图只兑现了一半 |

**意图覆盖结论**：现有 15 URL = 纯文章矩阵。家长搜索漏斗里更靠上（找模板/找工具/找合同）和更靠下（选介质/对抗场景）的两端全部空置；两端 SERP 均无大品牌。

---

## 3. 机会面系统扫描

### A. 工具/生成器型 —— 为什么：本类 SERP 全被小工具站占据（见附录「reward chart maker online free」「homework reward chart printable」前 8 零大品牌），工具形态在该词族是已验证的赢家；且本站产品即工具本身

**A1. Homework Reward Chart Generator** ｜ 优先级 **P0·批次1**
- 主词：homework reward chart maker；次级：reward chart maker、homework reward chart printable、sticker chart maker、behavior chart generator
- 量/难度：量中-高（printable 变体是大词）、难度低-中（置信度高）。
  SERP 证据：「reward chart maker」前 8 = tictacteach / basetoolbox / freetoolsonline(lovable demo) / tallysprout / ezducate / kitparlor / cait518 —— **清一色小工具站，零大品牌**；「homework reward chart printable」#1 是 chartela（工具+模板混合站打败了 livecrafteat 等 10 年妈妈博客）——证明工具形态在这个 SERP 是升维打击。
- 页面类型：免费生成器（选行为行 × 星期列 × 积分/星星 × 奖励名 → 实时预览 → 打印/存 PDF），内嵌 2-3 个成品 printable。无登录可用（不设 email 墙：免费无门槛才换得来外链与回访）。
- 内链位置（从哪些现有页进）：#2 reward-chart 文的「Printable chart vs digital tracker」小节 + 文末 CTA；#10 模板文「paper breaks down」小节；/signup 的 reward-chart 信任链旁；首页 Guides 区块。
- 转化路径：生成 → 打印成功页/预览页 CTA「这张表贴两周后总会忘记贴星星 —— 把它变成自动积分的数字版」→ OAuth（/api/auth/google/login?redirectTo=%2Fapp%2Fprogress）。
- 为什么不是给 #2 加个 PDF 就行：maker/generator 是独立意图族，静态 PDF 排不进 maker 词；生成器同时收割 maker + printable 两族（chartela 模式）。

**A2. Homework Checklist / After-School Routine Chart 生成器**（建议做成 A1 的 preset）｜ P1·批次2
- 主词：homework checklist printable、after school routine chart；次级：homework checklist for parents、after school routine chart printable
- 量/难度：量中、难度低-中（置信度中高）。SERP 证据：checklist 词前 8 = checklist.com / printsimple（生成器站）/ kuraplan / TPT / twinkl / kiwibee，小站+工具站混排；routine chart 词已有 printsimple、familyprintable 两个生成器站在前 8——形态已被验证，且两家都是通用工具站，无一家懂 homework 场景。
- 页面类型：A1 生成器的第二/第三 preset（behavior 列换成 checklist 步骤 / routine 时序），一条代码路径。URL 策略：先 A1 单 URL 内 preset（tabs），若 GSC 显示 checklist 词族有量再拆独立 URL。
- 内链：#3 routine 文「routine 可视化」段；#1 track 文的 weekly review 段。
- 转化路径：同 A1（checklist 天然通向「孩子自己勾选」的孩子端）。

**A3. Homework Contract Generator（交互合同生成器）** ｜ P1·批次2
- 主词：homework contract；次级：homework contract for kids / template
- 量/难度：量中、难度中（置信度中）。SERP 证据：前 8 = understood.org（权威但内容是 2015 年的静态 PDF）+ 学区 PDF + freeprintablebehaviorcharts —— **意图是「拿一份能用的合同」，排名全是不能交互的 PDF**；交互生成器是差异化位。Understood 品牌强，但它是下载页不是工具页，工具意图位空着。
- 页面类型：分步向导（孩子条款 ☑ / 家长条款 ☑ / 奖惩条款 / 签名区 → 打印）。产品契合度极高：合同 = 任务 + 积分 + 兑换 = 产品骨架，「把合同变成每天自动执行的系统的」是全文最自然的 CTA。
- 佐证：官方内容（akronschools 学区建议页）把 write a contract 列为拒绝写作业的标准步骤之一——与 B1 互链。
- 内链：B1 文中「立合同」步骤处、#2 文。
- 转化路径：打印页 CTA「合同第三周没人执行？把它接进追踪系统」→ OAuth。

（quiz/calculator 类：家长意图里无对应高频形态，负结论，见第 4 节。）

### B. 信息内容剩余选题

**B1. What to Do When Your Child Refuses to Do Homework（拒绝/对抗场景簇第一篇）** ｜ P0·批次1
- 主词：child refuses to do homework；次级：what to do when child refuses homework、homework battle
- 量/难度：量中-高、难度低-中（置信度高）。SERP 证据：前 8 = akronschools（一个学区单页）+ **parentingmentor 4 篇近似文霸屏**（和 9 月调研 reward chart 时同一个小站，量产收割策略已被证明可行）+ quora + tryemmie（小站）——无一个大 parenting 媒体。
- 页面类型：问题解决长文，分年龄段（6-8 疲劳型 / 8-10 挫败型 / 10-12 自主权型），1800-2200 词。
- 内链：#3 routine（Troubleshooting 段）、#9 motivation（battle 相关段）、A3 合同生成器（「立合同」步骤）。
- 转化路径：文末「对抗的本质是口头承诺不可见——任务、积分、兑换全部可见后没有讨价还价空间」→ OAuth。
- 为什么单独成页：motivation 文承接的是「怎么激励」，refusal 是「激烈对抗怎么办」，搜索意图和痛点阶段不同，parentingmentor 用 4 篇近似文吃这个词族证明容量足够。

**B2. Printable Homework Chart vs App（比较型，归 D 类）** ｜ P1·批次2
- 主词：printable homework planner vs app；次级：paper vs digital reward chart、sticker chart vs app
- 量/难度：量低-中、难度低（置信度中）。SERP 证据：9 月实查 "printable homework planner vs app for kids" 返回 0 条；本次复查仅 mychoreboard、kidspointtracker 两个小 app 博客在做同类对比（且都是 chore 域不是 homework 域）——**供给接近空白**。
- 页面类型：诚实对比文（纸的场景优势：冰箱可见、零成本、孩子涂画的参与感；纸的三周崩溃曲线：忘记贴、表丢了、兑换不兑现）。
- 内链：#2 和 #10 现有的「Printable vs digital」对比小节改为链到本页（专页展开，小节留摘要）；A1 生成器页「为什么先打印再数字化」段。
- 转化路径：这是全站转化意图最强的信息词——读者正在选介质，文末双 CTA：A1 生成器（先试纸）+ OAuth（直接上数字）。
- 与 #5/#6 分工：#5/#6 是「选哪个产品」，B2 是「选哪种介质」，后者不依赖品牌信任，可先做。

**B3. Screen Time as a Homework Reward（+ rules printable）** ｜ P2·批次3
- 主词：screen time as a reward；次级：screen time chart printable、screen time rules for kids
- 量/难度：chart/printable 变体难度低-中（dailymom、thepragmaticparent、pinterest、卫生部门 PDF 在排，无大工具站）；**guidelines 大词不做**（AAP/CDC/CHLA/AACAP 权威垄断，明确排除）。
- 契合点：屏幕时间是最常见的兑换奖励，积分系统天然承载「赚屏幕时间」；A1 生成器可出 screen-time preset。
- 转化路径：「按分钟赚屏幕时间」兑换表 → 积分系统 → OAuth。

**B4. How Much Homework Is Normal?（K-5 年级枢轴单页）** ｜ P2·批次3·信号触发
- 主词：how much homework should a [K-5] grader have（问题族一页打包）
- SERP 证据：capta / sedl / understood / 学区政策页 / 儿童医院 —— 机构权威，内容高度同质（全是 10-minute rule 复述）。难度中-高。
- 差异化位：他们讲「应该是多少」，没人讲「**超标了怎么办**」（跟老师谈的脚本、初始并注明用时、何时该停）。一页覆盖全年级问题族，不做分年级多页（单年级长尾 SERP 同样是机构占位，量撑不起来）。
- 触发条件：GSC 出现年级类查询曝光再排期；否则并入 hub 的 FAQ。

**B5. #5（buyer's guide）/#6（app 对比）商业词** —— 维持 90 天门槛，不提前。
新增证据：homeworktracker.app（同型「无 app 下载的家长-学生网页追踪器」）已在 "best homework tracker app for parents" 前 3；FamilyHub、MyStudyLife parent 页是 App Store/成熟产品官网位，网页内容位仍在。**门槛一到（约 12 月底）优先做 #6**（列表文对 3 周新站比 buyer's guide 更可达）。

### C. 聚合/枢纽页
**C1. /guides 升级为场景 hub（chips 分组导航）** ｜ P1·批次3（批 2 上线后执行）
- 现状：7 篇平铺。做法：按场景分组 chips —— Tracking / Motivation & Rewards / Routine / ADHD / Tools & Printables。
- 证据：readthetale.com（小站）的 hub 型 guide 在 "homework help for parents" 排到前 8，hub 形态可排；但 hub 需要 ≥10 个子页才有收录价值，**现在做是空 hub**，等批 2 后（约 12-13 个内容/工具 URL）。
- **分年龄 hub 不做**：年级意图被机构占位（见 B4），量撑不起独立 hub。

### D. 比较型/替代型
- B2（vs 纸质）已列；「vs 其他家庭 app」并入 #6 不单做（单竞品对比页量小且依赖品牌词流量）；「chore chart vs homework chart」维持原计划边界短文不做（chore 范围外）。

### E. 长尾 FAQ 型
- homework contract → 已是 A3（工具比文章更匹配意图）。
- screen time rules → 已是 B3。
- **E3. my child lies about / forgets homework**：批 3 候补，本次未实查 SERP，标注「未验证」，排期前先复核。
- **E4. should parents help with homework**：主词 SERP = slate / theconversation / sciencedirect / PMC / sagepub（研究媒体+期刊），独立页不做；但研究结论（侵入式帮助反而降成绩）是 track 文和 B2 的强论据，以 FAQ 段+引用形式并入现有页。

---

## 4. 不该做清单（负结论，同样有证据）

| # | 不做 | 证据/原因 |
|---|---|---|
| 1 | 学生端词（class/study planner 主词） | myHomework 已转型 digital hall pass、MyStudyLife 号称 10M 学生；App Store 位垄断。与原计划一致 |
| 2 | homeschool 记录/追踪词 | SERP = homeschooltracker（2003 年起）/ homeschoolplanet / homeschooler.app / edutracker，20 年在位玩家；意图是成绩单/出勤/transcript 合规记录，我们无此功能，产品不匹配 |
| 3 | 学科辅导词（math homework help 等） | 意图是「解出这道题」，Khan/IXL 域；我们是管理工具不是辅导工具 |
| 4 | "should parents help with homework" 独立页 | 研究/媒体权威 SERP（slate、theconversation、sciencedirect、PMC），新站无 E-E-A-T 可拼；结论以引用方式并入 |
| 5 | "how much homework" 头词独立页/分年级多页 | 学区/PTA/儿童医院占位且内容同质；只保留 B4 单页且信号触发 |
| 6 | screen time guidelines 大词 | AAP/CDC/CHLA/AACAP + 2026 卫生总监咨询热度，权威垄断；只做 chart/printable 变体 |
| 7 | ADHD 头词 | 维持原计划：ADHD 文吃长尾，头词 CHADD/AAP/ADDitude 主导 |
| 8 | chore 主词/chores tracker | 产品范围外（homework 优先），只允许在对比/边界文里定义 |
| 9 | 竞品品牌词（myhomework review、mystudylife vs…） | 量小、时效维护成本高，且无差异化立场；并入 #6 列表文更稳 |
| 10 | 孩子直接交互的页面（quiz/答案工具/孩子端社区） | 产品是家长端；儿童直接交互触发 COPPA/隐私审查红线，不做 |

---

## 5. 竞品关键词差距挖掘（自下而上，2026-10-20 实查）

### 5.0 方法与置信度
无 Ahrefs，全部用免费证据链：robots.txt / sitemap.xml 直接抓取（curl）、blog 目录页正文抓取、site: 检索、SERP 实查（附录）。量级不给绝对数；每条判定标注置信度（高=直接抓到页面/清单，中=单一检索结果推断）。

### 5.1 对标站清单（四层）
| 层 | 站 | 说明 |
|---|---|---|
| 学生端竞品 | myHomework（myhomeworkapp.com）、My Study Life（mystudylife.com）、Class Timetable（classtimetable.app） | 学生 planner 三强，App Store 占位者 |
| 家长向竞品 | Greenlight Family Hub（greenlight.com/learning-center）、homeworktracker.app | 家长向家庭组织器 / 同型网页追踪器 |
| 内容占位者 | TPT、ADDitude（additudemag.com）、CHADD（chadd.org）、Monster Math（monstermath.app/blog）、Reddit 高排帖 | 吃 homework 相关查询的内容方 |
| 相邻品类 | chore chart（greenlight/mychoreboard 等）、screen time（dailymom 等）、parenting routine | 词簇相邻、产品边界外 |

### 5.2 逐站内容版图（谁在用内容承接流量）

| 站 | 内容形态与活跃度 | 承接词簇 | 置信度 |
|---|---|---|---|
| myHomework | 官网已转型 K-12 digital hall pass B2B 销售页（单页+对比表）；robots.txt 无 sitemap、/sitemap.xml 404。**2026 内容投入 = 0** | 无（纯销售页） | 高（curl+页面实查） |
| My Study Life | /blog 存在但最新文章 2016-10（产品更新文，非 SEO 内容），**停更约 10 年** | 无有效承接 | 高（blog 目录页实查） |
| Class Timetable | classtimetable.app 仅 landing + /support 两页，8M 下载无博客 | 无 | 高（页面实查） |
| Greenlight Family Hub | learning-center **2026 年活跃**：homework checklist for kids、should kids have homework、chore chart for kids、chores for 13-year-olds、best chore apps (2026) | 家长外围词：checklist、作业存废争论、chore/allowance、分年龄 | 高（site: 检索多条 2026 文） |
| homeworktracker.app | 全站 1 个 SPA landing；/sitemap.xml、/robots.txt 均 404，无 blog。**纯落地页排名**（best homework tracker app for parents 前 3） | 仅商业词落地页 | 高（curl+页面实查） |
| ADDitude | 巨型内容库（sitemap index 含 9 个 post-sitemap + download/webinar 等）；homework 相关：adhd-homework-strategies handout（2025-10 更新）、planner 使用文、504 accommodations、checklists/forms 工具包 | ADHD×homework、504/IEP、可打印 handout | 高（sitemap+site:） |
| CHADD | 组织站持续更新（for_parents 区 sitemap lastmod 2026-10） | ADHD 权威位 | 高（sitemap 实查） |
| Monster Math | blog 活跃：ADHD×math 策略合集、Prodigy vs、IXL vs 竞品对比文 | 数学学科辅导 + 竞品对比 | 高（site: 检索） |
| Reddit | refusal 词族多帖高排：r/Parenting（7yo/11yo 帖）、r/ADHDparenting、r/parentingteenagers（2026-01 帖） | 痛点叙述型 UGC：refuses homework（含 teen 段） | 高（SERP 实查） |
| TPT | printable 商品市场，附录多词前 8 占位 | printable 需求侧证据 | 高（附录） |

### 5.3 keyword-gap 矩阵（竞品有承接、我们 15 URL 无承接，逐条）

| # | 词簇 | 谁在承接 | 我们现状 | 判定 | 去向 |
|---|---|---|---|---|---|
| 1 | homework checklist（daily/completion） | Greenlight（文章位）、checklist.com/printsimple（工具位） | 无 | 工具位 > 文章位，Greenlight 文章可排证明词可得 | 批 2 A2（证据补强，维持排期） |
| 2 | should kids have homework（作业存废争论） | Greenlight（商业家长媒体可排，引 NEA 10-min rule） | 无 | B4 邻域：B4 已含 10-minute rule 差异化位 | 并入 B4 触发池 |
| 3 | teen refuses homework / teen homework motivation（13-18 段） | Reddit UGC（r/parentingteenagers 2026-01 高排帖），无专业站 | B1 仅覆盖 6-12 | 空位但量级未验证（置信度低-中） | 批 3 候补·信号触发 |
| 4 | ADHD homework checklist printable | ADDitude handout（2025-10 仍在更新=需求在） | ADHD guide 长尾、无 printable | A1 preset 可低成本承载 | 批 3 A1 ADHD preset |
| 5 | 504/IEP homework accommodations | ADDitude + understood 权威垄断 | 无 | 打不动（E-E-A-T） | 不做；并入 ADHD guide FAQ 段引用 |
| 6 | 数学辅导对比文（IXL vs …） | Monster Math | 无 | 学科辅导域，产品不匹配 | 不做（维持 §4-3） |
| 7 | chore chart / allowance / chores by age | Greenlight 重仓 | token economy 文部分覆盖 | 产品范围外 | 维持不做（§4-8）；token 文内链吸收「家务积分」长尾 |
| 8 | 学生端 planner/study 词 | App Store 位（竞品自己 2026 也零内容投入） | 无 | web 内容位空着但产品范围外 | 维持不做（§4-1） |
| 9 | best chore apps 型列表文 | Greenlight（2026） | #6 同型 | 证明家长向列表文模式有效 | #6 批 3 证据补强 |

### 5.4 复核「竞品内容投入 ≈ 0」是否仍成立（2026-10-20）
**分层修订**：
- **成立且加固**：homework 域直接竞品（学生端三强 + homeworktracker.app）2026 年 web 内容投入仍 ≈ 0——myHomework 整体转型 B2B hall pass、My Study Life 博客停更于 2016、Class Timetable 无内容、homeworktracker.app 无 sitemap 无博客纯落地页。原 v1 判断在这些站上全部维持，且证据从「SERP 观察」升级为「站内实抓」。
- **不成立的例外**：家长向相邻竞品 Greenlight 正以 learning-center 在 2026 年持续蚕食 homework 外围词（checklist、should kids have homework），并已重仓 chore/allowance 词簇——**窗口不是无限期**。对策：批 2 A2 先占 checklist 工具位；B4 触发池盯住争论词。
- 内容占位者（ADDitude/CHADD/TPT/Reddit）是常量，不构成新增投入信号。

### 5.5 gap 并入 90 天路线图（对 §6 的增量）
- 批 2：A2 排期不变，证据补强（Greenlight 已用文章位承接 homework checklist → 工具位是更优解）。
- 批 3 增补：A1 增加 ADHD preset（gap #4，ADDitude handout 需求证据）；B4 触发池新增 "should kids have homework" 词族（gap #2）；新增候补「teen refusal/motivation 13-18」（gap #3，仅当 GSC 出现 teen 类查询曝光才排期，量级未验证）。
- 负结论入档：gap #5/#6/#7/#8 维持 §4 排除，证据链已更新。

---

## 6. 90 天落地路线图（分批 + 数据依赖）

**批 1（第 1-3 周，≈11 月上旬）— 3 个动作，零数据依赖**
1. A1 homework reward chart generator 上线（含 printable 成品）+ #2/#10/signup/首页内链改造
2. B1 refusal 长文上线 + #3/#9 内链
3. 全量 IndexNow + sitemap 更新
- 验收：A1 maker/printable 词进收录；#2 文新增「生成你的表」入口点击。

**批 2（第 4-8 周）— 依赖：A1 已收录 + 开发带宽**
1. A2 checklist/routine preset（同代码路径，低成本；§5.3 gap#1：Greenlight 已用文章位承接 homework checklist——工具位是更优解，维持排期）
2. A3 homework contract generator
3. B2 printable vs app 对比文 + #2/#10 对比小节改链
- 触发检查：GSC 里 A1 页 impressions 是否出现（出现=工具形态被索引认可，继续投入 preset）。

**批 3（第 9-12 周，≈12 月底-1 月初）— 依赖：站龄 90 天 GSC 数据（≈12-28）**
1. #6 app 对比列表文（homeworktracker.app 排名证据：网页位可得）；#5 buyer's guide 视 #6 反馈
2. C1 /guides hub 升级（届时 12-13 个内容/工具 URL）
3. B3 screen time（+ A1 preset）；B4 与 E3 仅在 GSC 出现对应查询曝光时排期；B4 触发池新增 "should kids have homework" 词族（§5.3 gap#2）
4. §5.3 gap 增补项：A1 增加 ADHD preset（gap#4）；「teen refusal/motivation 13-18」（gap#3）仅为候补——GSC 出现 teen 类查询曝光才排期，量级未验证（置信度低-中）
- 触发条件明示：任一 guide 进 top 30 或其目标词 impressions 稳定 → 商业词开做；否则再顺延一个月。

**贯穿**：每批上线后 2 周复查收录与 impressions；A1 是本季唯一的「新形态」赌注，若 maker/printable 词 4 周无收录动作，回来复盘（可能是工具页内容太薄，补使用指南正文）。

**风险提示**：所有转化路径终点是 Google OAuth。（墨帅更正 2026-10-20：原文称 OAuth app 未发布——实际 2026-10-14 已发布正式版并经 t_6b695233 验证，该风险已不存在，此节保留仅作转化链路提示。）

---

## 附：SERP 实查记录（2026-10-20，前 8 构成摘要）

| 查询 | 前 8 构成 | 判定 |
|---|---|---|
| homework reward chart printable | chartela(工具)#1、livecrafteat、meaningfulmama、TPT、freeprintableinc、canva | 工具形态夺冠，可打 |
| homework chart maker | designcap(通用设计工具)、livecrafteat、pinterest、twinkl、thegoodocs | 无专用 homework 工具，空位 |
| reward chart maker online free | tictacteach、basetoolbox、freetoolsonline、tallysprout、ezducate、kitparlor、cait518 | 全小工具站，零大品牌 |
| homework contract for kids template | understood.org×3、学区 PDF×2、chconline PDF、freeprintablebehaviorcharts | 全静态 PDF，交互位空 |
| homework checklist for parents printable | checklist.com×2、kuraplan、TPT、lovetoknow、printsimple(生成器)、twinkl、kiwibee | 小站+工具站混排 |
| printable homework planner for kids | twinkl×3、TPT×3、sandbox | 模板商品主导，文章/工具位可得 |
| child refuses to do homework | akronschools(学区单页)、parentingmentor×4、quora×2、tryemmie | 小站霸屏可复制 |
| should parents help with homework | slate、theconversation、sciencedirect、PMC、phys.org、sagepub、asanet、springer | 权威垄断，不做 |
| how much homework should a 3rd grader have | capta、sedl、understood、pattan、texaschildrens、学区×3 | 机构占位，只做长尾单页 |
| screen time rules for kids chart | CHLA、AACAP、instagram、卫生部门 PDF、dailymom、pinterest、AAP、pragmaticparent | 大词权威垄断，printable 变体可打 |
| after school routine chart printable | chore-chart.app PDF、tes、rutinerad、mindymakes、thekreativelife、spectrumunlocked、printsimple(生成器)、familyprintable(生成器) | 生成器形态已被验证 |
| homeschool assignment tracker for parents | homeschooltracker×3、homeschoolplanet×3、homeschooler.app、edutracker | 成熟在位玩家，放弃 |
| paper vs digital reward chart | app store×2、facebook 群帖、kudokids、reddit×2、mychoreboard、kidspointtracker | 供给接近空白 |
| best homework tracker app for parents | FamilyHub(AS)、mystudylife/parent、homeworktracker.app、schoolites、commonsense、familyhomework.app 博客 | 网页位可得（homeworktracker.app 前 3） |
| homework help for parents guide | ed.gov、scholastic、daystage、eric、snitchnotes、gosforth、readthetale(hub)、learninglinks | 权威+大媒体，hub 形态可排但词太宽，不做主词 |
| star chart app vs sticker chart | earneeapp、myfirstnestegg、reddit×2、app store、starchartkids | 零散小供给，并入 B2 |

（未验证项已在正文标注：E3。）
