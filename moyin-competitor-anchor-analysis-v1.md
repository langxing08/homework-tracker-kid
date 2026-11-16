# 竞品内链锚文本情报 v1（友商怎么用关键词串内链）

任务 t_b3e5b259 · 墨引 · 2026-11-16 · 只分析不改动
数据：10 站 40 页实抓（HTML 解析 + markdown 还原），含我站 6 页对照；原始数据见同目录 `competitor_links_raw.json` / `blocked_sites_links.json` / `our_links_raw.json` / `anchor_stats_incontent.json`。

---

## 0. 一句话回答老板的问题

友商内链没有「一个关键词」——排得好的站用**主题簇关键词做骨架**（homework routine / reward chart / ADHD / dyscalculia 这类 1-3 词裸词），**语境从句做血肉**（把正文句子片段直接做成锚），两者比例约 4:5；真正拉开差距的不是关键词选词，而是**锚文本类型配比 + 页面串联方式**。

---

## 1. 样本与覆盖

| 站 | 抓取页数 | 正文内链/页 | 备注 |
|---|---|---|---|
| additudemag.com | 6 | 23.3 | 模板链 104 条已剔除 |
| childmind.org | 5 | 20.6 | |
| monstermath.app | 4 | 13.5 | 产品博客标杆 |
| lovetoknow.com | 3 | 7.7 | 模板链 98 条已剔除 |
| parentingmentor.com | 5 | 4.0 | 侧栏簇模块为主，正文链少 |
| scholastic.com | 4 | ~3.5 | 静态目录树 |
| todaysparent.com | 3 | ~5 | 纯编辑互链 |
| kuraplan.com | 1(hub) | — | 429 限流，仅 parents-planner |
| teacherspayteachers.com | 1(头部卖家店) | — | 403，markdown 还原 |
| homeworktracker.app | 2 | 0 | 纯产品站，无内容内链 |
| **我站 homework-kid.online** | **6** | **~11.8** | 抽查 6 篇 guide |

## 2. 逐站拆解：页面怎么串 + 锚文本风格

**ADDitude（媒体最强工程）**
- 串联：三级分类 taxonomy（ADHD Parenting → Schedules & Routines → Afternoons）+ Prev/Next + "Read:" 系列 + 免费下载铅 magnets（`[Free ADHD Resource: Solve Your Child's Homework Problems]` → /download/...）。
- 锚文本：语境从句 39% + 裸关键词 35% + 问句 10%。正文锚典型："after school routine"、"daily schedule"、"ADHD/ADD"。下载类锚=收益承诺句。
- 输权重：文章正文用裸词锚灌向分类 hub 和姊妹文；下载页（转化物）靠每篇文章的 lead-magnet 锚反复喂。

**Child Mind（编辑锚教科书）**
- 串联：/topics/ 主题 hub + 正文深互链 + FAQ 问句锚（"Why is my child so unmotivated in school?" 整句做锚）。
- 锚文本：语境从句 52%（全场最高）+ 裸词 23% + **问句 17%**。典型："distracted by the things they keep in their bedroom" → 手机文章；"children who are not motivated" → motivation 文。
- 特点：几乎不堆关键词，靠句片段自然度取胜；作者 bio、"en Español" 也是内链位。

**LoveToKnow（hub 灌权模式）**
- 串联：垂直目录 /parenting/kids/ 分发 → 核心 printable 页收口 + "Keep Reading" 回流。
- 锚文本：**用精确关键词锚把权重灌向 money page**——"printable homework charts"（全词）→ 自己的 hub 目标页；"printable charts"、"child behavior" 等裸词。语境从句 30%。
- 每个 PDF 下载位锚 = "XXX WorksheetView & Download"（资源名+动作）。

**Monster Math（产品博客与我们同量级，最可直接对标）**
- 串联：category（Math Anxiety/Pedagogy/Self-advocacy）+ tag（ADHD/AUTISM/DYSCALCULIA，全大写裸词）双轴 + 正文 contextual 互链 + 相关文章完整标题锚。
- 锚文本：裸词 57%（含 tag 词）+ 语境从句 22% + 关键词+资源词 12%。典型打法："our guide on math homework without meltdowns"、"guide on building number sense"（= 关键词+guide）；同目标页一文中多锚变体（"not about the math, it's about the planning" / "regular homework time" 同指一篇）。
- 输权重：老文持续被新文 contextual 引用（他们 2025-2026 更新时回填新链），转化锚统一 "Try For Free Now!"。

**Parenting Mentor（programmatic 簇网络）**
- 串联：每页侧栏露出同簇 4-5 篇，锚 = 精确簇关键词标题（"Homework After Sports PracticeHomework Routines" = 标题+簇名双词堆叠）。簇：Homework Routines / Daily Routines / Goal Setting / Shared Parenting / Building Independent Habits。
- 弱点：正文内互链几乎为零（4 条/页），全靠侧栏模块和 JS 交互；锚文本关键词堆叠痕迹重（标题+分类名连写）。

**Scholastic / Today's Parent（老媒体，反面对照）**
- Scholastic：静态目录树 + 文内互推**完整标题**（"10 Homework Help Tips"、"The Do's and Don'ts of Homework Help"）+ 作者页；无簇工程。
- Today's Parent：纯编辑语境锚（"math problems"、"develop organizational skills"、"prioritize reading"），无 hub、无关键词策略——排名靠域权重硬扛。

**Kuraplan（转化收敛极端）**
- parents-planner 单页 mega-hub：五模板一页收口，**90% 内链锚是行动动词**（"Generate a custom family planner"/"Make my own"/"Generate one now" ×4 年龄段），全部收敛到 /generate 一个转化口；hub 间用 "Browse worksheets"/"Open hub" 串联；尾部 Related Resources 卡片（标题+描述+动作）。

**TPT 头部卖家（Track Like a Boss，1 万 followers）**
- 内链 = 产品标题锚（精确商业词："The Ultimate Back to School TRACKERS Bundle: 8 Editable DIGITAL Trackers!"）+ facet 筛选链（grade/subject/format/seasonal 即自动内链网络）。无内容营销，靠 marketplace 内部权重分发。

**homeworktracker.app（同名竞品）**
- 首页+FAQ 共 5 条 sitewide 链，正文内链 0。纯产品站，SEO 内容位完全空缺——我们的内容护城河直接碾压同名域。

## 3. 友商锚文本词表（按类型，标注出处站）

| 类型 | 例（→目标） | 主要使用站 |
|---|---|---|
| 裸关键词（1-3 词） | "daily schedule"、"printable homework charts"、"Dyscalculia"、"working memory"、"ADHD/ADD" | lovetoknow、monstermath、ADDitude |
| 关键词+资源词 | "our guide on building number sense"、"Goal Tracking Charts"、"math homework without meltdowns" | monstermath、parentingmentor |
| 语境从句/句子片段 | "distracted by the things they keep in their bedroom"、"develop organizational skills"、"sensory-friendly math" | childmind、ADDitude、todaysparent、monstermath |
| 问句锚 | "Why is my child so unmotivated in school?"（整问句）、FAQ 链接 | childmind(17%)、ADDitude(10%) |
| 行动动词 | "Generate a family planner"、"Try For Free Now!"、"Go to the printable sheet" | kuraplan、monstermath |
| 品牌/产品词 | "Track Like a Boss"、"Kuraplan generator" | TPT、kuraplan（占比均 <10%） |
| 完整标题 | "10 Homework Help Tips"、Related 卡片标题 | scholastic、我们（已在用） |
| 收益承诺（lead magnet） | "Free ADHD Resource: Solve Your Child's Homework Problems" | ADDitude 独有 |

## 4. 可借鉴打法（抄这 5 条）

1. **childmind 语境从句锚**：把正文关键句直接做锚，一文中对同一目标页用 2-3 个不同句片段变体（monstermath 也这么干）。自然度最高，是内容站内链的天花板打法——保留我们已有的 contextual 风格并提高变体数。
2. **lovetoknow hub 灌权**：新文/深文用**精确关键词锚**（页面主词原样）指向 hub 或商业词目标页，hub 再列表分发。我们正文几乎没有指向 /guides hub 和核心 money page 的精确词锚——这是最大可抄点。
3. **childmind/ADDitude 问句锚**：FAQ 答案里的自然语言问句做锚指向专题文。childmind 占 17%，我们 9%，还能加。
4. **monstermath 双轴聚合**：category（场景/主题）+ tag（人群：ADHD/AUTISM）两套聚合页承接裸词锚。我们无 tag 页——中期可评估（不必现在做）。
5. **kuraplan 收敛式 CTA**：全站转化锚统一动词开头、收敛到单一入口——与我们 OAuth 直链约定完全同构，但他们的锚更整齐（"Generate…" 句式统一）；我们可把 CTA 锚句式标准化。

## 5. 与我站现状的差距清单

我站 6 页实测（in-content 71 条）：裸词 29% / 语境从句 25% / 关键词+资源词 23% / 问句 9% / 行动 5% / 品牌 5%。

| 维度 | 友商 | 我们 | 判定 |
|---|---|---|---|
| 语境从句占比 | childmind 52%、ADDitude 39% | 25% | **偏低**，可提至 35-40% |
| 同目标多锚变体 | childmind/monstermath 一文 2-3 变体 | 基本一页一锚 | **缺** |
| 精确词锚→hub/money page | lovetoknow 核心打法 | ≈0（hub 只靠 "All guides" 导航） | **最大缺口** |
| 问句锚 | 10-17% | 9% | 略低，FAQ 内补 1 条/页 |
| 关键词+资源词（"X guide"） | 友商 5-12% | 23% | **偏高**——"guide" 后缀堆叠痕迹重，是 parentingmentor 式弱点的轻度版；应部分换成裸词或语境锚 |
| 正文内链密度 | 内容站 8-23/页 | ~12/页 | 达标 |
| 品牌/产品锚 | <10% | 5%（正文）| 达标（首 nav 12% 是导航位，可接受） |
| CTA 锚 | kuraplan 句式统一 | 4-5 条/站，句式不一 | 可标准化 |
| tag/分类轴 | monstermath 有 | 无 | 中期项，不急 |

我们偏什么：偏「关键词+guide 后缀」的公式化锚（23%）；缺什么：缺**精确主词灌向 hub/money page**、缺**同目标多锚变体**、语境从句占比可再加。

## 6. 可执行结论：锚文本规范（建议写入后续每批验收标准）

1. **每页正文内链 8-14 条**（现 ~12，保持）；其中语境从句锚 ≥3 条、关键词型锚（裸词+资源词合计）≥4 条、品牌锚 ≤2 条。
2. **同目标页 ≥2 个锚变体**：同一目标页在一篇内如出现 2 次，第二次必须换锚（一裸词一语境，或两句片段变体）。
3. **每篇新页必须含 1 条「精确主词锚」指向 hub（/guides）或当批商业词目标页**（如 "homework reward chart" 全词原样做锚）——补 lovetoknow 式灌权。
4. **"guide" 后缀锚每页 ≤3 条**：超出的改裸词或语境锚（把 23% 压回 ~12%）。
5. **FAQ 区每页 ≥1 条问句锚**指向专题文（自然问句原样做锚）。
6. **CTA 锚统一动词开头**（"Start tracking free →" 类），指向 OAuth 直链，不用品牌词做转化锚；Related block 保留完整标题锚（现状正确）。
7. 验收工具沿用本卡脚本：`analyze2.py`（站点内链分布）+ 抽查我站新页跑同口径统计，对照第 5 节表判定。

## 附：数据与脚本

- `competitor_links_raw.json`（10 站 40 页原始内链）、`blocked_sites_links.json`（TPT/Today's Parent/kuraplan markdown 锚）、`our_links_raw.json`（我站 6 页）
- `crawl_competitors.py` / `crawl2.py` / `analyze.py` / `analyze2.py`
- 局限：kuraplan 仅 1 页（429 限流）、TPT 仅店页（403）、Scholastic 1 页 404；头部媒体 sitewide 模板链已按 80% 共现剔除，不影响正文锚结论。
