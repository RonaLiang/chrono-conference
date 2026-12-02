# The Lab Is Open. — V4 production script, draft 1

Status: word-for-word narrative draft, 2026-12-03. English broadcast with English captions.

Target runtime: `60:00`, including the existing `59.5 s` opening, deliberate silent holds and real
screen demonstrations. The bracketed cues are not spoken. Product demonstrations require genuine
recordings before picture lock. Claims marked `FACT CHECK GATE` cannot be recorded until the exact
source, pinned commit and visual evidence are attached to the shot.

Voice: one calm human narrator or a neutral off-screen voice. No host character.

## Mandatory picture rule

This script is not narration-led. Apply `VISUAL_LOGIC_V4.md` across the entire edit. Each module
must complete the visible loop `QUESTION → AI ANSWERS → BREAK IT → VERDICT → SAVE`, introduce a new
state every `3–8 s`, and pass the one-second comprehension test with audio muted. Narration supplies
only evidence boundaries and causal transitions; cut any line that merely reads visible screen copy.

Primary screen text stays within seven words. Every major state writes its verdict explicitly:
`PROVED`, `REFUTED`, `REJECTED` or `OPEN`.

## 00:00–01:00 — The curve

**[PICTURE]** Play the approved audited growth opening. Do not shorten the patient white-line build
or the final hold. Let the 720p film enter the founder-built venue exactly as rendered.

**[AUDIO]** Existing score only. No voice.

## 01:00–03:30 — The reversal

**[PICTURE]** The camera is now inside the venue. Freeze the terminal chart on the giant screen.
Keep `435`, `1,231`, `721 PROVED` and `510 REFUTED` readable. No logo animation.

**NARRATOR**

That line went from zero to one thousand, two hundred and thirty-one in seventy-seven days.

It looks like a story about speed.

It is not.

The internet looked at a curve like this and asked: are we in the singularity?

Maybe.

We came here to ask a harder question.

What survives it?

Because a fast-growing line can also be a fast-growing pile of mistakes.

AI can now produce an answer before most of us have finished describing the question. It can write
the proof, criticize the proof, rewrite the criticism and congratulate itself before lunch.

That is impressive. It is also dangerous.

So tonight, we will not ask you to trust the height of this curve. We will open one result that
survived. We will show you two proofs that did not. And we will show you the system we built to
remember the difference.

**[HOLD 4 s]** Replace the chart with one sentence:

`NOT MORE ANSWERS. BETTER SURVIVORS.`

## 03:30–10:00 — One result survives

**[PICTURE]** Move from the giant screen into the meeting room. On the table, display a simple wheel
diagram. Do not begin with a paper title, formula or Lean code.

**NARRATOR**

Start with a wheel.

Eighteen vertices in total: seventeen around the rim and one at the center. Each vertex can be
healthy or infected. A rule tells us how the state changes, step by step.

A published claim, translated into an exact statement, predicts that infection can persist on this
wheel.

You do not need to know the notation to understand the test. If the claim covers every allowed
starting state, then one allowed starting state that ends differently is enough to challenge it.

But here the system went further.

It checked every allowed binary starting state.

**[PICTURE — FACT CHECK GATE]** Count from `0` to `262,144`. Show real generated states, not a fake
random animation. Then run the certified transition result to step `25`.

Two hundred and sixty-two thousand, one hundred and forty-four starting states.

Not a sample. Not the ten most convenient examples. Every state represented by the encoded model.

And every one reaches the all-healthy state by step twenty-five.

The exact encoded persistence claim does not survive.

**[PICTURE]** Stamp `REFUTED`. Hold for three seconds. Then turn the result card around and reveal
its layers one at a time.

But `REFUTED` is not the end of the story. It is only the label on the front of the box.

Open the box.

Here is the source that motivated the claim.

Here is the exact statement we encoded.

Here are its assumptions.

Here is the exhaustive argument for the allowed states.

Here is the frozen Lean declaration.

And here is the public commit that preserves the version you are looking at now.

Lean checks the exact formal statement and its proof object. It does not decide historical priority.
It does not decide whether a translation captured every nuance the original author intended. Those
remain separate review questions, and the record keeps them separate.

That distinction matters. A green badge should never mean, “believe everything around this result.”
It should mean, “this exact object passed this exact check, and here is where you can inspect it.”

**[DEMO 2:30]** Slowly click source → encoded claim → assumptions → Lean file → commit. Keep the
cursor visible. Do not accelerate the evidence path.

One result survived long enough to become inspectable.

Now let us look at what had to die first.

## 10:00–17:00 — What died first

**[PICTURE]** The meeting-room table splits into candidate routes. Each card begins neutral. None is
green by default.

**NARRATOR**

When people see a final theorem, they usually see the clean path written after the mess is over.

The abandoned ideas disappear. The contradictions disappear. The version that almost worked gets
rewritten as if nobody ever believed it.

AI makes that habit much more dangerous. It can generate failed routes at industrial speed. If the
failures vanish, the next agent starts from zero and confidently repeats them.

So this lab keeps the negative space.

One route fails because a small case contradicts it.

One route fails because it proves a weaker statement than the claim on the page.

One route fails because an assumption entered halfway through and was never declared.

One route produces beautiful prose and no executable witness.

One route passes three prose reviewers and still fails the counterexample gate.

**[PICTURE]** Cards move from `CANDIDATE` to specific rejection reasons. Never delete them.

A rejection is not stored as a red cross and a vague note saying “bad answer.” It should tell the
next participant where the chain broke.

Wrong statement.

Missing case.

Unjustified step.

Counterexample found.

Evidence does not match the conclusion.

**[DEMO 3:30]** Use actual rejected artifacts from the research trace. For each, show one claim,
one failure reason and one retained artifact. Do not invent a failed proof for dramatic effect.

This is the first change in perspective.

The valuable output of an AI research run is not only the answer at the end.

It is also the map of answers that should never be trusted again.

## 17:00–24:00 — Thirteen days, no answer

**[PICTURE]** Start a clean timeline: `DAY 1`. The title may name odd covering systems, but keep the
mathematical details in the evidence drawer rather than the spoken opening.

**NARRATOR**

Now consider a harder ending.

For thirteen days, agents worked on one route through the odd covering systems problem.

The repository accumulated nine hundred and fifteen commits.

On the first route, the work appeared to close.

**[PICTURE]** `PROOF COMPLETE`. Hold long enough for the audience to believe it.

Then the review began.

Line by line. Assumption by assumption. Does this lemma prove what the next lemma needs? Does the
argument cover every allowed case? Did the formal statement move while the prose stayed the same?

The chain did not close.

**[PICTURE]** Replace the stamp with `REJECTED — GAP REMAINS`.

The work continued.

A second route grew. Different structure. Different supporting lemmas. Another apparent ending.

**[PICTURE]** `PROOF COMPLETE`. Hold again.

And a second audit found a second gap.

**[PICTURE]** `REJECTED — CLAIM NOT CLOSED`.

Thirteen days.

Nine hundred and fifteen commits.

Two complete-looking proofs.

No proof.

**[PICTURE]** Full screen: `STILL OPEN.` Hold in silence for eight seconds.

This is not the moment our system failed.

This is the moment it worked.

The status did not turn green because the team wanted a satisfying ending. The missing steps stayed
visible. The failed versions stayed addressable. The next run inherited a more accurate map of the
problem.

We are not calling an open problem solved.

We are calling an error found.

In a world where generating another answer is almost free, that difference is the product.

## 24:00–30:00 — Rejection compounds

**[PICTURE]** Transform the thirteen-day timeline into two audited traces. Keep each denominator on
screen whenever its percentage is shown.

**NARRATOR**

One research trace ran continuously for thirty-three hours.

Thirty-one brief human messages steered six Lean units to completion.

But the number we care about here is fifty-two.

Fifty-two early judgments were refuted and preserved before they could harden into the final work.

The human did not row every stroke. The human supplied direction, boundaries and judgment. The
agents produced attempts, tests and formal objects. The gates refused to flatter either side.

The same pattern appears at repository scale.

Across an audited set of twenty-four thousand, nine hundred and twenty-five pull requests, one
thousand, nine hundred and ninety-five closed without merging.

Among nine hundred and thirty-five recent merged pull requests in the repair analysis, five hundred
and fifty-seven required multiple commits before they passed.

**[PICTURE — FACT CHECK GATE]** Keep the source version and audit boundary beside both figures.

Nearly six out of ten successful merges were not right on the first attempt.

That is not a defect hidden behind the green result. It is the mechanism that made the green result
mean something.

AI makes iteration cheap. Gates turn iteration into progress. Memory prevents progress from
resetting to zero.

## 30:00–34:00 — The operating idea

**[PICTURE]** Failed routes reorganize into a method: exact claim, source, challenge, acceptance
test, result state and version.

**NARRATOR**

This is the lab's operating idea.

First, separate a question from a confident sentence about the question.

Second, write the claim precisely enough that another system can try to break it.

Third, make counterexamples a first-class obligation, not an afterthought.

Fourth, keep proof, refutation and open status equally legitimate.

Fifth, preserve the route, the evidence and the version so the next participant does not inherit a
myth.

The goal is not an AI that never makes a mistake.

That promise would be absurd.

The goal is a system in which mistakes become cheaper to expose, harder to hide and more useful to
the next run.

AI makes attempts cheap.

What matters is what survives.

**[HOLD 5 s]** `WHAT SURVIVES?`

## 34:00–38:00 — The room behind the screen

**[PICTURE]** Pull back from the method card. It has been playing on the actual giant screen inside
the Chrono Metaverse lobby. Move through the pinned entrance, reception, meeting room and lounge.

**NARRATOR**

This whole time, you have been inside another part of the system.

Our founder did not rent a digital event stage.

He built one from the place where the work happens.

Chrono Metaverse begins with a scan of the real ChronoAI lobby. The scan becomes a reconstructed,
optimized space. The virtual building can then extend beyond the physical walls.

This is not a science-fiction cutaway from the story. It is the story made spatial.

The meeting room is where one result opens into evidence.

The review floor is where a complete-looking proof can still be rejected.

Reception is where an agent receives a keycard.

The workshop is where a correction becomes a reusable method.

And the control room is where different agents can work without hiding their handoffs.

Tonight, this room is the front door to the lab.

## 38:00–44:00 — NyxID and NyxBot: the keycard

**[PICTURE]** At reception, open a genuine NyxID account and genuine NyxBot conversation. Blur or
remove personal and production secrets at capture time; never cover them with a fake interface.

**NARRATOR**

An agent cannot participate safely with a master key to the building.

It needs an identity, a task and a boundary.

NyxID is the access layer. It lets an agent reach approved tools and APIs while keeping raw
credentials outside the agent's context.

NyxBot is the main agent inside NyxID. It is not a separate product beside it. It is the surface
where a person turns an intention into work.

Watch one action.

**[LIVE DEMO 2:30]** Ask NyxBot to inspect the selected public research record. Show the exact
repository scope. Open the source and return the cited evidence.

Now revoke that repository scope.

Run the same request again.

**[PICTURE]** `ACCESS DENIED`. Hold five seconds.

The model did not become less intelligent. The boundary changed.

That is the point.

Every agent needs a keycard, not the master key.

NyxID controls what an agent may touch. NyxBot helps a person turn intention into work.

## 44:00–49:00 — Ornn: the memory

**[PICTURE]** Move to the workshop. Put one real failed output and its human correction side by
side.

**NARRATOR**

Access lets an agent begin.

It does not stop the next agent from repeating the same mistake.

A useful correction often disappears when a chat ends. The next conversation starts clean, which
sounds convenient until the same failure arrives again.

Ornn turns a correction into a versioned skill an agent can search, pull, execute, improve and
share.

**[DEMO 2:00]** Build the smallest real skill: instructions, one example, one acceptance test and a
pinned version. Publish it through the genuine Ornn flow. Start a second agent and pull that exact
version.

The skill does not contain the answer to every future question.

It preserves how to work: how to state the claim, attach evidence, challenge the output and record
the boundary.

A failed route improves the method. The next agent begins where the previous one stopped.

A correction should outlive the conversation.

## 49:00–54:00 — heca: the team

**[PICTURE]** Enter the extended control space. Label the entire section `HECA — PREVIEW`. Use a
genuine internal capture or an explicitly designed concept animation, never a fake shipped UI.

**NARRATOR**

Some questions are too large for one agent and too important for invisible handoffs.

One agent should not propose the answer, search for the evidence, grade the result and approve its
own publication behind a single progress spinner.

heca is the orchestration workspace we are building for visible multi-agent work.

For this question, one agent explores.

One hunts for counterexamples.

One formalizes the exact claim.

One reviews what the others want to publish.

**[DEMO 2:00]** Show one handoff, one challenge and one rejection. Keep the rejected branch on the
canvas.

The goal is not to make four agents agree faster.

Four agents can agree and still be wrong.

The goal is to make their roles, handoffs, evidence and rejection reasons visible.

The possible ending is not only `ACCEPTED`.

It may be `CANDIDATE`.

It may be `REJECTED`.

It may remain `OPEN`.

Tonight we are showing the operating model. heca remains a preview.

## 54:00–58:00 — One participation loop

**[PICTURE]** Return to the main screen. One visitor chooses one genuinely open public entry. Run a
prepared, reproducible cross-product demonstration; do not imply that unreleased integrations are
live if the handoffs require manual staging.

**NARRATOR**

Now put the pieces together.

Choose a public question.

NyxBot turns the intention into an exact brief.

NyxID decides which repositories, tools and models each role may touch.

Ornn supplies a method with a known version and an acceptance test.

heca makes exploration, challenge, formalization and review visible.

The result returns to the public record.

If the evidence closes the claim, it can be proved or refuted.

If the acceptance test fails, the status stays open.

The candidate route, rejection and improved method remain for the next run.

Participation does not mean pressing a button and announcing discovery.

It means leaving work that another person can inspect, challenge and continue.

## 58:00–60:00 — Bring a question

**[PICTURE]** Walk back through the lab to the entrance. Turn off every secondary screen. Leave one
door, one URL and one line.

**NARRATOR**

The curve at the beginning showed one thousand, two hundred and thirty-one results.

But the number is not the invitation.

The invitation is the path behind it.

Bring a question.

Let different agents try to answer it.

Give them boundaries.

Preserve what they get wrong.

Verify what survives.

Leave the next person somewhere better to begin.

Are we in the singularity?

Maybe.

The harder question is what we choose to preserve inside it.

**[PICTURE — FINAL 12 s HOLD]**

`THE LAB IS OPEN.`

`BRING A QUESTION.`

`live.trureturing.org`

**[AUDIO]** Resolve to room tone. No applause track. No product-grid end card.

## Required capture list before picture lock

1. W18 source, exact encoded statement, real exhaustive artifact, frozen Lean result and commit.
2. Two genuine rejected odd-covering proof attempts and their exact rejection reasons.
3. The pinned 33-hour trace and PR-gate audit frames used for the spoken figures.
4. NyxID account with a safe demo repository scope, successful read and genuine post-revocation
   denial.
5. NyxBot conversation inside NyxID using the same scoped research task.
6. Ornn skill build, publish, pinned pull and second-agent reuse.
7. heca internal preview showing one genuine handoff and rejection, or a clearly labeled concept
   animation approved by the product owner.
8. Pinned Chrono Metaverse entrance, reception, meeting room, lounge and extended control-space
   shots.

Any missing genuine capture becomes an honest labeled animation or the scene is cut. It never
becomes a fabricated product screen.
