# The Lab Is Open. — AI video production canvas

Status: production canvas, 2026-12-03.

This is the bridge between the V4 script and generated footage. The one-hour film is never sent to
a video model as one prompt. It is assembled from short, locked shots plus genuine product captures.

## Production rule

Each generated shot has exactly:

- one subject;
- one visible action;
- one start frame;
- one end frame;
- `5–8 s` duration;
- no model-generated text, numbers, logos or interfaces.

Titles, counters, verdicts, source labels and captions are added in the edit from exact locked data.
Product screens and research evidence are genuine captures. AI video is used only for spatial
movement, abstract physical metaphors and transitions between real plates.

## Master specifications

| Field | Locked value |
| --- | --- |
| Master | `1280 × 720`, 16:9, 30 fps |
| Social safe zone | Essential object and text inside centered 9:16 area |
| Shot length | `5–8 s`; exceptional verdict holds may be longer |
| Camera | Slow controlled dolly, orbit or locked tripod; no random handheld motion |
| Palette | Near-black, white, electric blue, red, green, amber |
| Lighting | High-contrast scientific exhibition, restrained bloom, readable black levels |
| Text | Added after generation; never ask the model to spell |
| UI | Real screen recording only |
| Logos | Official assets composited after generation |
| Continuity | Reuse the same venue plates, camera height, lens family and light direction |

## Shot-card schema

Every canvas card must contain:

| Field | Meaning |
| --- | --- |
| `ID` | Stable shot identifier, e.g. `M02-S04` |
| `TIME` | Intended edit range |
| `SOURCE` | `REAL`, `AI`, `COMPOSITE` or `SCREEN RECORDING` |
| `START FRAME` | Exact visual state at the first frame |
| `ACTION` | One motion only |
| `END FRAME` | Exact visual state at the last frame |
| `OVERLAY` | Exact post-production text, maximum seven words |
| `AUDIO` | Narration, score, hit or silence |
| `PROMPT` | Model instruction with no text-generation request |
| `ACCEPTANCE` | One objective pass/fail check |

## Style anchor

All AI-generated shots share this base prompt:

> Cinematic scientific exhibition inside a dark futuristic research laboratory, near-black
> architecture, clean white light and restrained electric-blue accents, precise physical objects,
> realistic materials, controlled slow camera, high contrast, no people, no holographic clutter,
> no text, no symbols, no logos, no interface, no random particles, no fantasy machinery, coherent
> geometry, 16:9 composition with the main object centered for a vertical crop.

Negative prompt:

> illegible writing, generated letters, fake UI, fake terminal, code rain, cyberpunk neon overload,
> excessive lens flare, shaky camera, morphing geometry, duplicated objects, floating screens,
> humanoid presenter, stock-office people, decorative equations, low resolution.

## Asset classes

### Must remain real

- Audited growth chart and all exact counts.
- Chrono Metaverse entrance, reception, meeting room, lounge and overview plates.
- TrueTuring source, Lean file, commit and research records.
- NyxID/NyxBot, Ornn and heca product interfaces.
- Permission grant, revocation and `ACCESS DENIED` result.
- Every source URL, date, commit and verdict.

### May be generated

- A clean physical wheel with 18 lights in total: 17 on the rim and one hub.
- Candidate proof cards with no embedded words.
- A red audit beam crossing a physical card.
- A correction becoming a sealed skill package.
- Four visible work lanes in the control room.
- Space-to-venue and room-to-room transitions.

## Module inventory

| Module | Runtime | Generated shots | Real/composite shots | Primary terminal frame |
| --- | ---: | ---: | ---: | --- |
| M01 Growth opening | 01:00 | 1 venue transition | Existing 53.5 s film | `1,231` |
| M02 Reversal | 02:30 | 4 | 3 | `WHAT SURVIVES?` |
| M03 One result | 06:30 | 12 | 10 | `REFUTED` |
| M04 Failed routes | 07:00 | 12 | 8 | `WHAT NOT TO TRY AGAIN` |
| M05 Two false endings | 07:00 | 10 | 8 | `STILL OPEN` |
| M06 Rejection at scale | 06:00 | 6 | 8 | `MEMORY` |
| M07 Operating rule | 04:00 | 8 | 2 | `WHAT MATTERS IS WHAT SURVIVES` |
| M08 Venue reveal | 04:00 | 4 transitions | 8 venue plates | `THE LAB` |
| M09 NyxID/NyxBot | 06:00 | 2 transitions | 12 screen captures | `ACCESS DENIED` |
| M10 Ornn | 05:00 | 5 | 8 screen captures | `THE CORRECTION SURVIVES` |
| M11 heca preview | 05:00 | 4 | 8 captures/composites | `VISIBLE DISAGREEMENT` |
| M12 Participation and close | 06:00 | 8 | 6 | `BRING A QUESTION` |

The target is roughly `76` generated shots, not hundreds of unrelated clips. Long sections use real
screen capture, readable holds, repeated angles and evidence navigation.

## First production batch: 00:00–03:30

This batch establishes the visual language. Do not generate the remaining hour until these cards
pass review.

### M01-S01 — audited curve

- `TIME`: `00:00–00:53.5`
- `SOURCE`: `REAL`
- `START FRAME`: existing 720p audited chart opening.
- `ACTION`: play unchanged.
- `END FRAME`: frozen `435 / 1,231` terminal chart.
- `OVERLAY`: none beyond the audited film.
- `ACCEPTANCE`: exact existing file and timing; no regeneration.

### M01-S02 — screen becomes a room

- `TIME`: `00:53.5–01:00`
- `SOURCE`: `COMPOSITE`
- `START FRAME`: terminal chart fills the frame.
- `ACTION`: camera pulls back to reveal the chart is playing on the real venue's giant screen.
- `END FRAME`: entrance screen and surrounding dark room are readable.
- `OVERLAY`: none.
- `PROMPT`: use the pinned real entrance plate as image reference; animate only a smooth six-second
  backward dolly, preserve all architecture and screen geometry exactly, no new objects.
- `ACCEPTANCE`: chart perspective remains locked to the physical screen; no room morphing.

### M02-S01 — speed

- `TIME`: `01:00–01:15`
- `SOURCE`: `COMPOSITE`
- `START FRAME`: wide venue screen with the final chart.
- `ACTION`: surrounding room falls dark while the blue endpoint remains lit.
- `END FRAME`: only the blue line and `1,231` remain visible.
- `OVERLAY`: `77 DAYS`.
- `ACCEPTANCE`: one number and one line are the only focal points.

### M02-S02 — the viral question

- `TIME`: `01:15–01:32`
- `SOURCE`: `COMPOSITE`
- `START FRAME`: blue endpoint held.
- `ACTION`: chart dims into the background.
- `END FRAME`: clean black screen with one centered question.
- `OVERLAY`: `ARE WE IN THE SINGULARITY?`
- `AUDIO`: narrator asks the same question, then two seconds of silence.
- `ACCEPTANCE`: no attribution or endorsement appears inside the film frame.

### M02-S03 — maybe

- `TIME`: `01:32–01:38`
- `SOURCE`: `EDIT`
- `START FRAME`: question remains.
- `ACTION`: hard cut.
- `END FRAME`: one word.
- `OVERLAY`: `MAYBE.`
- `AUDIO`: one restrained low hit.
- `ACCEPTANCE`: exactly one word, held long enough to screenshot.

### M02-S04 — the harder question

- `TIME`: `01:38–02:05`
- `SOURCE`: `AI + EDIT`
- `APPROVED PLATE`: `assets/generated/candidates-one-survivor.png`
- `START FRAME`: dark physical table with hundreds of identical blank candidate cards.
- `ACTION`: a red audit beam passes across the cards; most fall through slots in the table, five
  remain standing.
- `END FRAME`: one surviving blank card at center.
- `OVERLAY`: `WHAT SURVIVES?`
- `PROMPT`: apply the style anchor; top-down dark laboratory table, hundreds of identical blank
  white cards, one controlled red scanning line travels left to right, rejected cards drop cleanly
  through narrow slots, one card remains upright at center, physically plausible motion, no text.
- `ACCEPTANCE`: rejection action is understandable with audio muted; no card text is generated.

### M02-S05 — fast answers can be fast mistakes

- `TIME`: `02:05–02:40`
- `SOURCE`: `AI + EDIT`
- `START FRAME`: one blank card enters from the left every second.
- `ACTION`: arrival accelerates until cards pile up and obscure the table.
- `END FRAME`: red audit line cuts through the pile and reveals empty space underneath.
- `OVERLAY`: `FAST ANSWERS. FAST MISTAKES.`
- `PROMPT`: apply the style anchor; locked camera, blank white cards arrive on a precise conveyor,
  gradually accelerating, pile becomes unstable, a thin red verification plane passes through and
  rejected cards dissolve into clean black space, no text, no logos.
- `ACCEPTANCE`: the viewer sees acceleration followed by rejection, not a decorative card storm.

### M02-S06 — promise of the hour

- `TIME`: `02:40–03:10`
- `SOURCE`: `EDIT`
- `APPROVED PLATE`: `assets/generated/candidates-three-survivors.png`
- `START FRAME`: black.
- `ACTION`: three cards enter one at a time.
- `END FRAME`: all three remain visible.
- `OVERLAY`:
  1. `ONE RESULT SURVIVED.`
  2. `TWO PROOFS DID NOT.`
  3. `THE SYSTEM REMEMBERED.`
- `AUDIO`: narrator speaks only the three lines.
- `ACCEPTANCE`: each sentence receives its own visual beat; never show all copy at once initially.

### M02-S07 — enter the first question

- `TIME`: `03:10–03:30`
- `SOURCE`: `AI → REAL COMPOSITE`
- `APPROVED END FRAME`: `assets/generated/w18-keyframe.png`
- `DETERMINISTIC RENDERER`: `render_w18_keyframe.mjs`
- `START FRAME`: the one surviving candidate card.
- `ACTION`: card rotates ninety degrees and becomes a clean physical wheel with 18 unlit nodes in
  total: 17 on the rim and one hub.
- `END FRAME`: wheel centered on the real meeting-room table.
- `OVERLAY`: `CAN INFECTION PERSIST?`
- `PROMPT`: apply the style anchor; one blank white card on a dark table rotates and unfolds through
  mechanically plausible joints into a precise circular wheel with eighteen evenly spaced small
  lights, slow controlled camera, end centered and motionless, no text.
- `ACCEPTANCE`: exactly 18 nodes are visible in the approved end frame—17 rim nodes plus one hub; if node count mutates, use a
  still transition rather than generated unfolding.

## Generation order

1. Approve the end-frame stills for `M02-S04`, `M02-S05` and `M02-S07`.
2. Generate three motion tests at `5–8 s`, 720p.
3. Composite exact overlays in the edit.
4. Review the full `00:53.5–03:30` sequence without audio.
5. Approve or reject the visual grammar.
6. Only then build the remaining module cards and motion clips.

The current `00:00–03:30` cloud review is rendered by `render_story_sample.mjs` and
`.github/workflows/lab-story-sample.yml`. It is an animatic for judging comprehension and rhythm,
not a final claim that the still plates already contain production-quality motion.

## Acceptance checklist for every generated clip

- The subject count is stable from first to last frame.
- The camera performs only the requested move.
- Architecture and physical geometry do not morph.
- No generated writing, numbers, logos or interface elements appear.
- The last frame can hold for three seconds without visual instability.
- The clip remains readable when center-cropped to 9:16.
- The visible action matches one five-beat state only.
- The output looks like the same lab as the previous clip.
