# Welcome to the Singularity
**ChronoAI | YouTube Premiere | 17 December 2026 | 16:00 SGT (working schedule) | 60:00 | English VO**

编导稿 · 12 月 4 日。片名用新主题。The Lab Is Open 留作结尾开门的动作。叙事视角是第一次打开研究档案的观众。研究画面署名 The Omega Institute / trureturing，产品演示署名 ChronoAI。全片无真人主持，无媒体问答。下列英文为录音词，中文为画面和实操。时间包含真实操作、案例讲解和让观众自己读证据的时间。开拍前按实录长度剪，保留真实回包和真实状态。

## 00:00–04:00 | Pick a point

**00:00–00:53.5** 原版双曲线，无旁白。白线为 Erdős Problems 仓库里登记的 Lean 形式化解答条目，蓝线为 TrueTuring 在 11 月 29 日冻结口径下的外部具名开放问题命题。两条线各自带图例，终点分别 435 和 1,231。蓝线分为 721 proved、510 refuted。横轴写记录日期。不要在这张图上标马斯克或全球解题总数。

**00:53.5–02:00** 冻结最后一帧。片名映在虚拟场地的大屏上，镜头朝蓝线末端推进，图例留下，一颗点展开成一道有 18 个点的轮图。配音在第一秒静音结束后进入。

> Welcome to the Singularity. Pick a point on that blue line. What do you imagine happened there? Someone had a question. A machine found an answer. The number went up. Here’s the part you can’t see from this far away. Sometimes the number goes up because an answer turned out to be wrong.

**02:00–04:00** 从图例点进一条反例档案，再切第 24 步的画面。角落注明这里是从曲线到案例的剪辑，不虚构数据点与条目的链接。

> This wheel has eighteen dots. At step twenty-four, fifty-one starting arrangements still have activity. You get to advance the clock once. What do you think will be left? Keep your answer. First, let’s find out what those dots are allowed to do.

## 04:00–12:00 | One more step

**04:00–06:00** 论文原文 Conjecture 1。只圈 W₁₈ 和 R=4。再画轮图，外圈 17 点，中心 1 点。沿一条边展示一次同步更新。颜色配形状并保留图例。

> The authors describe a mathematical model on a graph. A dot can be healthy, infected or dead. Time moves in ticks. A healthy dot with an infected neighbour becomes infected. An infected dot dies. A dead dot gets replaced. With our setting of four, its replacement is infected if at least four neighbours were infected on the previous tick. Otherwise it returns healthy. Every dot reads the same old board before the new board appears.

**06:00–08:00** 显示初始状态只允许健康／感染。两个点用 00、01、10、11 演示枚举，再扩到十八点。用真实计算结果驱动图像。交代预测集合为什么不含 4。

> At the start each dot has two possible states. Add a dot and you double the number of boards. Eighteen dots give us 262,144 possible starts. The paper predicts which settings always clear an even wheel. For this wheel its list includes three and every integer from seventeen upwards. Four is missing. If every start clears at four, we have found an exception to the published formula.

**08:00–10:00** 重回第 24 步。标清 51 是仍有活动的起始配置数。先给观众看计数，再播放下一步；音轨停两秒。拉出 github dossier 的 Evidence 段，逐行对照数字。

> Now take the last step. Fifty-one … zero. Every allowed start has reached the same all-healthy board by tick twenty-five. Once there, it stays there. Four belongs on the list for this wheel. One missing number changes the answer to the paper’s conjecture.

**10:00–12:00** 打开真实 Lean 文件，先找 claim，再找 result；回到原论文，看 even n 的量词。对拍中的字幕标为 graph model。此处无临床外推。

> Look at the two ends of the evidence. On the left is what the authors asked. On the right is the statement the checker accepted. The human job includes making sure the wheel in one window is the wheel in the other. Count the centre. Check the threshold. Check which starts are allowed. Those choices determine what we just learned.

## 12:00–18:00 | Try to break the result

**12:00–14:30** 真实研究记录里打开对照组 W₁₆、R=4。与 W₁₈ 并列，各自冻结参数，再播放到已有证据支持的时刻。若采用可视化，角标注明 replay from computation。显示时间与证据层级。

> Change eighteen to sixteen. Leave the threshold at four. The independent simulation in the dossier still sees activity after two hundred ticks for some starts. If all our wheels had cleared at twenty-five, we’d have good reason to go looking for a mistake in our replay. This comparison gives us a starting place to check it. It also gives us a limit. Watching two hundred ticks tells us what happened up to tick two hundred. Forever is a different claim.

**14:30–16:30** 从独立 Python 检查切至冻结模块。图解位掩码时把三组起始状态排成三列，演示同一顶点在三列的状态，再回到实际代码和原记录。避免现场拖长编译等待。

> The checker can handle many boards side by side. Imagine lining up the boards and reading the centre dot on each one. That row tells you where the centre is infected across all those starts. Do that for each vertex, apply the same update, and you can advance the whole set. The formal work also has to show that each column still follows the original rules. Otherwise we could have checked the wrong game very efficiently.

**16:30–18:00** 在白板写 source / rule / result，逐一点击真实文件。最后切空白问题卡。

> You can now disagree with us quite precisely. Point to the paper, the translation, or the computation. Someone else can open the same file and look. It gets harder when the question has no last board. Let’s try one of those.

## 18:00–26:00 | A puzzle with no last square

**18:00–21:00** 一排整数格子，先用步长 3 标 0、3、6，再用步长 5 标 1、6、11。平移到负数。注明这是教学例子。随后换用实线、虚线区别两组，避免只靠颜色。

> Take a strip of squared paper and number the squares in both directions. Mark every third square, starting at zero. On a second strip, mark every fifth square, starting at one. Lay them together. Six is marked twice. Two is still blank. You can choose more strips, and you can choose where each pattern begins. Can you cover every integer using a finite collection of different odd spacings, each greater than one?

**21:00–23:30** 演示一个子问题。把模 3、模 5 的例子跑满 15 个连续整数，再向右平移 15 格。把“检验一组给定条带”和“对所有可选条带作结论”落到两个具体动作。

> Our two patterns repeat after fifteen squares. For these particular choices we could check a full period. Now imagine someone hands you another collection with a much longer period. You can check that one too. The question Paul Erdős left asks whether any eligible collection can cover everything. To answer yes, one working collection would do. To answer no, your reasoning must reach every collection someone might hand you.

**23:30–26:00** 原题页面和 trureturing 的 Erdős #7 dossier 并列。放大 distinct、odd 和 every integer，回到动画逐条演示去掉每个条件会如何改题。

> Those three words are expensive. Distinct means you can’t use the same spacing twice. Odd rules out the easy trick of alternating evens and odds. Every integer means a single blank square sinks your proposed cover. Keep those words on screen while we open the research history. They are how we’ll tell whether the answer has reached the question.

## 26:00–34:00 | Two endings that didn’t hold

**26:00–28:30** 用制作仓库记录的 13 天历史截面，时间轴标为 archived investigation。打开第一次候选证明及其对应 review；镜头从结论回溯到 reviewer 标出的行。只在取到原始 review 后使用其原句。缺原件时换拍下一段已链接的 dossier 实例，下方标 illustrative scope check，不重演历史对话。

> A candidate proof has a last line. A reviewer starts there and walks backwards. What earlier step lets us say “every”? Is that step available under the assumptions on the screen? On the first pass, the lab could not close the argument. Save the attempt. Save where the review stopped.

**28:30–31:00** 第二份候选和第二次复核。画面上两条路线分别留档。单独打开 dossier 中“至多两个素因子支持”的既有结果或相应限域来源，示范收窄范围的真实价值。不要把此实例写成两次被驳回的具体原因。

> A second route arrives with its own last line. It goes through review again. It, too, leaves a gap. Here’s a separate example from the public dossier of why scope matters. A result that handles two prime factors can be quite valuable. The original question allows an arbitrary number. You can keep the smaller result and still owe the reader the larger argument.

**31:00–34:00** 提交时间轴停在历史截面的 915，翻回原题，状态 OPEN。不要把 915 作为今天仓库的提交总数。配乐在揭示前停，保留原题约五秒。无原始计数截面时，公开剪辑删去时间和次数，用“the unrestricted problem remains open in the dossier”。

> Thirteen days. Nine hundred and fifteen commits. Two proposed proofs went through review. At the end of that investigation the question was still open. If you came here to work on it tomorrow morning, what would you want on your desk? I’d want the two drafts. I’d want the line where each one stopped. And I’d want the original question still sitting beside them.

## 34:00–40:00 | Follow the next researcher

**34:00–37:00** 镜头从虚拟办公室大屏拉远，经会议桌推到另一台屏幕。打开真实档案中 least modulus 9 requires 15 的条目，再打开 linked report。用 9 和 15 的条带动画展示 necessary condition，仅演示读法。

> Here’s something tomorrow’s researcher can actually use. The dossier records that a distinct odd cover whose smallest modulus is nine would have to include fifteen. That sentence gives someone a way to discard some candidate families before spending a week on them. Read the first half again. “Whose smallest modulus is nine.” If you lose that phrase when you pass the result along, you change the mathematics.

**37:00–40:00** 真实研究页面上做一次证据交接。打开论文、限定命题、源码；从零复制文件定位到另一个窗口；把“原题 / 已知条件 / 仍欠哪一步”三项带到产品演示桌。此交接为制作演示。

> Suppose I’m the next researcher. Give me three things. Where did the question come from? Which conditions stayed attached to the result? What remains for me to do? I’d like an agent to fetch that packet. I’d also like to decide which records it can open. Now we have a reason to leave the maths on screen and open the tools beside it.

## 40:00–47:00 | Give an agent one job

**40:00–42:00** 同屏实录 NyxID 和其中的 NyxBot。使用演示账号和受控、需鉴权的私有演示副本，内含可公开的研究摘要，以公开原档作对照。在真实产品输入下面的指令，保留实际回复。录制前验证代理走指定连接。

> “Open the research handoff in the demo workspace. Return the source, the exact claim, and the remaining question.” That is the whole job. Look at the connection it is about to use. This workspace contains a copy of material you can read publicly. We put the copy behind a permission so you can see exactly what changes when we remove access.

**42:00–44:30** 摄录真实授权范围、首次成功请求、记录标识。展示必要字段，遮挡密钥和身份。把返回文本中 smallest modulus is nine 与原档同屏高亮。

> There’s the source. There’s the condition about nine. And there’s the open question. NyxBot gives the person a way to ask for the work. NyxID handles the connection and its credentials. You can see what the agent was allowed to read from this workspace. Now watch the same route a second time.

**44:30–47:00** 撤销测试授权；使用新请求重新取受控文件，加上刚更新的无敏感版本标记以排除缓存。保留真实响应和产品实际字样。无成功／拒绝成对实录时，改放单项实录并删去相应结果旁白。

> I’ve removed that grant. Ask it to fetch the current copy once more. Same agent. Same record. That request stopped here. The old answer can still exist in the conversation. What we just tested was the ability to retrieve the file again.

## 47:00–53:00 | Will the correction survive a new chat?

**47:00–49:00** 实录 Ornn。构造本场专用示例 skill，来源为公开的 odd-covering dossier，不暗示历史研究使用了该产品。展示输入、期望结果和缺限定条件的失败样例。

> Open a fresh conversation and try to hand the work over. The sentence we care about can shrink very easily. “Every such cover needs fifteen.” Which covers? The missing words are exactly where the work was done. Let’s write one example that has to keep them. Give the agent the source paragraph. Ask for one sentence that preserves the condition and identifies the question left open.

**49:00–51:00** 在真实运行环境执行人工编写的验收测试。显示失败样例、修订后样例。通过 Ornn 发布并显示生成的版本号，再切新会话。测试由运行环境执行，版本包通过 Ornn 提供。

> Here’s our sample output. The smallest modulus is nine. Fifteen must occur. The unrestricted question stays open. We can bundle the instruction, the sample and a check for those conditions. When we publish the package, it gets a version another agent can request. The next person can inspect the instruction before trusting what it produces.

**51:00–53:00** 新会话不带之前的对话，拉取真实固定版本，以另一段标记了范围的文字运行，逐句对照。屏幕展示实得输出。若条件丢失，保留失败并说 “That run dropped the condition. Here is the test that caught it.”

> This agent starts with a clean conversation. Watch which package it pulls. Now compare its sentence with the source. Did the restriction travel with the conclusion? That’s the handoff worth measuring. A version number lets us come back to the exact instructions that produced this attempt.

## 53:00–57:00 | Give the reviewer a separate seat

**53:00–55:00** heca 标 PREVIEW，全程使用允许公开的真实界面和真实交接。演示任务为审查一段公开摘要。提议者起草，审阅者对照原题。若没有可公开录像，采用以下替代场：在真实研究仓库走读 Dossier → linked report → outstanding obligation，字幕 REPOSITORY WALKTHROUGH；删去“heca is running”之类描述。

> One seat drafts the claim. Another has to challenge it. Give the reviewer the original question as well as the draft. Ask a specific question. “Where does this argument start depending on the smallest modulus being nine?” A disagreement is useful when the next person can open the source and settle what the sentence actually says.

**55:00–57:00** 回到参与者视角。从会话摘要逐项打开原文、限定结论、未解项。若演不同产品使用多个实录，转场标出对应名称。片中不宣称已经上线端到端自动流水线。

> On the desk now are a question, a candidate answer, a reviewer’s objection and the source you need to follow up. In the preview, look for the handoff between the people or agents doing those jobs. In the research record, look for what survived that handoff. The person watching this film can take the reviewer’s seat too.

## 57:00–60:00 | Bring a question

**57:00–58:30** 回到 W₁₈，重放 24→25。然后回到奇数覆盖题。两个屏幕并排，一个 REFUTED，一个 OPEN。最后回到观众一开始看过的曲线。不要把未决问题加到已经裁定的总数里。

> Remember the fifty-one starts we left on the screen? One tick later, every one had cleared. That was enough to change a published conjecture. On the other screen, thirteen days of work left a question open. If all you saw was a rising curve, you would have missed both stories.

**58:30–60:00** 真实 research 页进入 Contribute。打开一个公开问题并定位其 source。回到虚拟实验室入口，门打开。结尾单一 CTA；视频说明另设 NyxID 次级链接。保留 8 秒静止片尾。

> Choose a question you can explain to someone else. Open its source. Read the exact claim. If you can narrow a gap, show us where. If you find that we’ve carried a result further than the evidence allows, show us that, too. Welcome to the Singularity. The lab is open. Bring a question.

**End card** · Bring a question. · www.trureturing.org/contribute

## 传播剪辑与可交付广告词

- **X 首条 / 24 秒。** 0–5 秒只放 51，标注 “starting configurations still active at step 24”；5–9 秒问 “One more step?”；9–14 秒 51 → 0；14–20 秒打开论文原句和 Lean result；最后四秒上片名。贴文：“At step 24, 51 starting configurations were still active. One step later, every one had cleared. That single tick breaks a published conjecture about a mathematical wheel. Here’s the evidence.” 第一条回复给原始 dossier。封面只放 “ONE MORE STEP?”
- **TLDR Secondary / 预热。** “Two proposed proofs. Both rejected. The problem stayed open. On December 17, ChronoAI follows an AI-assisted math investigation from its first claim to the line where review stopped. Watch Welcome to the Singularity on YouTube.” 素材涉及两次复核时先取得两份原始记录。
- **TLDR Quick Links / 已开播或回放通用。** “What changes between step 24 and step 25? Follow the evidence that refutes a published wheel-graph conjecture. Watch ChronoAI’s Welcome to the Singularity on YouTube.”
- **开发者短片 / 20 秒。** 受控读成功 → 撤权 → 同一路径再读；保留真实回包。“Same agent. Same request. One revoked permission.” CTA 跳产品章节。
- **媒体邮件主题。** “The AI proof that stopped at the reviewer’s desk.” 正文首段先给可查的研究来源、拟引用的复核记录和原作者署名，再给看片链接。
- **12 月 22 日回放素材。** 直接深链 08:00。主指标为观看与研究贡献。预约在首映后关闭。

## 导演与事实核对索引

1. [冻结开场口径](https://github.com/RonaLiang/chrono-conference/blob/film/space-cut-v11/creative/the-lab-is-open/CURRENT_OPENING.md)；[研究方法与投稿](https://github.com/the-omega-institute/trureturing)。动态 research 页的广义总量另行展示。
2. [W18 档案](https://github.com/the-omega-institute/trureturing/blob/928a06e40ca45dc07193a82d25b4c24a0c752ee0/Problems/espinosa-garcia-2026-hiv-wheel-extinction-refutation.md) · [Lean](https://github.com/the-omega-institute/trureturing/blob/928a06e40ca45dc07193a82d25b4c24a0c752ee0/D5/S3/Combinatorics/WheelHivExtinctionRefutation.lean) · [原论文 v1](https://arxiv.org/abs/2608.00340v1)。51 来自独立模拟记录；形式化结论是到第 25 步全部清零。
3. [Erdős #7 原题](https://www.erdosproblems.com/7) · [研究档案和限域结果](https://github.com/the-omega-institute/trureturing/blob/928a06e40ca45dc07193a82d25b4c24a0c752ee0/Problems/erdos-7-odd-covering-systems.md) · [13 天历史截面来自发布会故事稿](https://github.com/RonaLiang/chrono-conference/blob/film/space-cut-v11/production/the-lab-is-open/STORYLINE_V4.md)。两次复核逐行证据尚待制作组挂接。
4. [NyxID](https://github.com/ChronoAIProject/NyxID/blob/dev/README.md) · [Ornn](https://github.com/ChronoAIProject/Ornn/blob/develop/README.md)。heca 仅为预览。此次查到的仓库材料支持设计演示，真实成功／拒绝响应与运行时间仍待彩排。
5. [数学讨论起点](https://x.com/atareh/status/2126299772961374418) · [Musk 对该讨论回复 Yes](https://x.com/elonmusk/status/2126490784296034466) · [12 月 3 日另一条同文帖的报道快照](https://apnanews.ca/going-viral-december-3-2026/) · [用户提供的待核原帖](https://x.com/elonmusk/status/2128622506563055705)。社交数据仅用于选题，片内不展示未经核实的原帖浏览数。
