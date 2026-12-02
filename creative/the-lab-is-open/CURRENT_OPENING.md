# The Lab Is Open — 53-second opening

Status: current direction, updated 2026-12-02.

Use the cumulative-growth visual grammar: one uninterrupted chart, a deliberately patient build, a late acceleration and a long final hold. Every plotted value now comes from a pinned public repository. Do not present either corpus as a worldwide census or as a direct performance comparison.

`opening-keyframe.png` is a rejected question-card attempt. It must not be used as a reference or asset.

## The one sentence

**White: the public Erdős Problems repository's recorded count of solution entries formalized in Lean, rising from 0 to 435 between 2025-08-31 and 2026-11-29. Blue: 1,231 distinct external named open-problem claims with frozen Lean resolutions in the pinned TrueTuring release, recorded from 2026-09-13 to 2026-11-29 — 721 proved and 510 refuted.**

The screen title is `PUBLIC REPOSITORY GROWTH — TWO INDEPENDENT CORPORA`. Both lines use the same calendar axis, `2025-08-31 → 2026-11-29`, and the same fixed y-axis, `0–1,300`. The white and blue series are independent corpora with different inclusion rules. They must never be added together, converted into a speedup ratio or described as a human-versus-AI benchmark.

## Exact 53-second structure

No voiceover, people, puzzle, source-code montage, product demo, camera move or scene cut appears during these 53 seconds.

| Time | What remains on screen | Data and motion | Sound |
| --- | --- | --- | --- |
| 00:00–00:36.30 | One dark cumulative chart. Only the white Erdős series is visible at first. | The white line begins at `2025-08-31 · 0` and follows the locked monthly repository records. The blue series does not exist before its first record date. | Sparse dry ticks build into a restrained riser. No melody and no voice. |
| 00:36.30–00:43.72 | The same chart. Never cut away. | Blue begins at `2026-09-13 · 0`; both lines continue on the shared calendar axis to `2026-11-29`. White lands at `435`; blue accelerates through the locked public-library observations and lands at `1,231`. | The accelerated ticks land at 00:43.72. |
| 00:43.72–00:53.50 | Freeze both lines, counters and the final calendar date. | Hold white `435 / LEAN-FORMALIZED SOLUTION RECORDS` and blue `1,231 / OPEN-PROBLEM CLAIMS / 721 PROVED · 510 REFUTED`. The evidence boundary remains readable. | One restrained landing hit, then a low tail. |
| After 00:53.50 | The frozen chart becomes the content of the giant screen in the founder-built chrono-metaverse venue. | Pull back only after the opening has completed. | Venue ambience enters. |

White repository-history observations:

| Repository-record date | Erdős entries recorded as Lean-formalized solutions |
| --- | ---: |
| 2025-08-31 | 0 |
| 2025-09-30 | 3 |
| 2025-10-31 | 4 |
| 2025-11-29 | 16 |
| 2025-12-31 | 38 |
| 2026-01-31 | 69 |
| 2026-02-28 | 110 |
| 2026-03-31 | 124 |
| 2026-04-30 | 167 |
| 2026-05-31 | 186 |
| 2026-06-30 | 199 |
| 2026-07-31 | 207 |
| 2026-08-31 | 292 |
| 2026-09-28 | 317 |
| 2026-10-29 | 318 |
| 2026-11-29 | 435 |

Blue public-library observations:

| Repository-record date | TrueTuring strict opening set |
| --- | ---: |
| 2026-09-13 | 0 |
| 2026-09-16 | 26 |
| 2026-09-21 | 68 |
| 2026-09-26 | 95 |
| 2026-10-08 | 305 |
| 2026-10-17 | 461 |
| 2026-10-24 | 663 |
| 2026-10-30 | 878 |
| 2026-11-05 | 984 |
| 2026-11-15 | 1,141 |
| 2026-11-28 | 1,228 |
| 2026-11-29 | 1,231 |

## Visual rules

- 16:9, native 4K master (`3840 × 2160`), 30 fps, high-quality H.264.
- Deep near-black background; thin low-contrast grid; one white Erdős line and one electric-blue TrueTuring line.
- Fix the shared y-axis at `0–1,300` and use one calendar x-axis from `2025-08-31` through `2026-11-29`.
- Position every observation by its actual repository-record date. Blue must be absent before `2026-09-13`; do not stretch either series across time in which it did not exist.
- Animate the reveal speed, not the locked values or calendar positions.
- The final frame must remain visually unchanged from 00:43.72 through 00:53.50.
- Do not show a logo until after the hold.
- Use the source labels `ERDŐS DB · ENTRIES WITH LEAN-FORMALIZED SOLUTIONS` and `TRUERETURING · OPEN-PROBLEM CLAIMS WITH FROZEN LEAN RESOLUTIONS`.
- Keep the readable boundary `DIFFERENT INCLUSION RULES · NOT A BENCHMARK · DO NOT COMPARE RAW COUNTS`; put the full evidence boundary in the audit artifacts.
- Regenerate every visual and audio element. The only existing asset allowed after 00:53 is the founder-built chrono-metaverse venue.

## Data locks and claim boundary

The renderer reads `opening-data-lock.json` and `erdos-reference-lock.json`. The cloud workflow audits both locks before rendering.

The Erdős audit fails unless all of the following remain true:

1. The source is the public `teorth/erdosproblems` repository, pinned to the recorded repository commit, Git blob, SHA-256 digest and byte size in `erdos-reference-lock.json`.
2. The metric is `lean_solved`: catalogue entries whose solution is recorded as formalized in Lean.
3. The 16 monthly observations are strictly chronological and non-decreasing, beginning at `2025-08-31 · 0` and ending at `2026-11-29 · 435`.
4. Every observation retains its full row commit so the aggregate repository history can be traced.

The TrueTuring audit fails unless all of the following remain true:

1. The downloaded snapshot has the locked SHA-256 digest and contains `2,397` problem records, including `2,364` resolved formal results (`1,571` proved and `793` refuted).
2. The strict opening set is `1,231 = 721 proved + 510 refuted`; every counted record carries `open-problem-resolution` in at least one section, has a proved/refuted resolution and has a frozen Lean verification.
3. All `1,231` counted records have distinct `slug`, `source_digest` and `resolution.declaration_gid` values. `1,221` also carry a top-level external URL; the remaining ten remain traceable through their public repository record, source digest, declaration and source path.
4. The plotted count is non-decreasing and the last point matches the locked source commit and snapshot digest.

The calendar dates in both lines are repository-record dates. They are not claims about when a mathematical problem was originally solved, formalized or published. The Erdős Problems catalogue and the TrueTuring library are independent corpora with different admission rules, coverage and record structures. There is no semantic crosswalk between them, and the chart must not be used to infer comparative speed, coverage, quality or system performance.

The pinned TrueTuring repository contract limits `open-problem-resolution` to externally named, published claims checked as still unresolved and preregistered before the Lean probe. The automated audit verifies the current metadata, unique identifiers and frozen Lean status. It does not independently repeat every literature search or establish worldwide priority.

For comparison only, the same public page reports all `2,364` resolved formal results. Neither `2,397` nor `2,364` is the blue opening number. The blue headline is the narrower, contract-bound set of `1,231` external named open-problem claims with frozen Lean resolutions.

## Next review deliverable

Render only this 53-second opening in the cloud. Deliver the 4K MP4, both exact data locks, both JSON audit summaries, the 1,231-record TrueTuring CSV and the 16-row Erdős series CSV. Do not continue into the one-hour film until the curves, final claims and hold are approved.
