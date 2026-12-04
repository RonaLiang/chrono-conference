# Welcome to the Singularity — launch film

## December 17 premiere

[Current director’s script](WELCOME_TO_THE_SINGULARITY.md) · [Audience research and media plan](SINGULARITY_CAMPAIGN.md)

The script includes the English narration, timed screen direction, research evidence, real product captures and short-form copy. The working premiere time is 16:00 Singapore time on December 17. The operations schedule still needs alignment before timed ads and reminders go out.

## Previous V4 production materials

[`STORYLINE_V4.md`](STORYLINE_V4.md) documents the previous narrative direction. It begins with the
audited growth opening, then follows one public question through candidate answers, rejection,
verification, reusable skills and a public record. NyxID, NyxBot, Ornn and the heca preview enter
only when that research journey creates a concrete need.

[`SCRIPT_V4_DRAFT.md`](SCRIPT_V4_DRAFT.md) is the first word-for-word production pass, including
silent holds, real-demo slots and the capture list required before picture lock.
[`VIRAL_REFERENCE_NOTES.md`](VIRAL_REFERENCE_NOTES.md) records the current X conversation, the
packaging mechanics being reused and the lines that must not imply endorsement or borrow another
team's research credit.
[`VISUAL_LOGIC_V4.md`](VISUAL_LOGIC_V4.md) is the mandatory picture grammar: every chapter must work
as connected short-form loops and remain understandable with the audio muted.
[`AI_VIDEO_CANVAS_V4.md`](AI_VIDEO_CANVAS_V4.md) converts that grammar into production cards,
asset rules and the first `00:00–03:30` generation batch.

The V4 broadcast has no Donna, flowers, seat-count sequence, media Q&A or five-layer feature-list
lecture. The existing `show.json` is the rejected V3 rehearsal and must not be treated as the
approved one-hour script. It remains in the branch only as a source record until the V4 spoken
script and genuine screen captures replace it.

## Current 53-second growth opening

`render_growth_opening.mjs` is the isolated renderer for the approved opening. It reads the locked
TrueTuring series and the separately locked public Erdős Problems repository history; it does not read the rehearsal show,
old scenes, product plates, venue images or TTS assets. The workflow **The Lab Is Open – growth opening** audits both locks,
renders a native 3840 × 2160, 30 fps, 53.5-second MP4 and attaches the film, review frames, both audit summaries and both CSV exports.

```sh
npm ci --prefix production/the-lab-is-open --ignore-scripts
node --max-old-space-size=2048 production/the-lab-is-open/audit_trureturing_snapshot.mjs \
  --snapshot <locked-snapshot.json.gz> \
  --lock creative/the-lab-is-open/opening-data-lock.json \
  --summary <audit-summary.json> \
  --records <opening-records.csv>
node production/the-lab-is-open/audit_erdos_reference.mjs \
  --lock creative/the-lab-is-open/erdos-reference-lock.json \
  --snapshot <pinned-statistics-history.csv> \
  --output-dir <audit-output-directory>
node production/the-lab-is-open/render_growth_opening.mjs --validate-only
node production/the-lab-is-open/render_growth_opening.mjs
```

The fixed `0–1,300` chart uses one real calendar axis from `2025-08-31` through `2026-11-29`.
The white series is the public Erdős Problems repository's `lean_solved` history: 16 monthly
repository records rising from 0 to 435. The blue TrueTuring series begins only at its first record,
`2026-09-13 · 0`, and reaches 1,231 by `2026-11-29`. The blue headline means exactly: distinct
external named open-problem claims carrying the repository's `open-problem-resolution` admission
basis, with proved/refuted results and frozen Lean verification. The TrueTuring audit also requires
distinct slugs, source digests and declaration GIDs.

Dates on both lines are repository-record dates, not dates when the underlying mathematics was
solved, formalized or published. The Erdős catalogue and TrueTuring library are independent corpora
with different inclusion rules; the overlay supplies context and is not a human-versus-AI or
system-performance benchmark. The counts must not be added, divided into a speedup ratio or treated
as a semantic crosswalk. Both lines remain visually frozen from 00:43.72 through 00:53.50. Audio is
generated programmatically; there is no voiceover or copyrighted music.

## Rejected V3 rehearsal — reference only

Do not extend `show.json` as the approved story. Its 24 scenes are retained as evidence and source
material for the old rehearsal. V4 deliberately replaces its puzzle-first opening, product-list
structure, host-character material and Q&A ending. Demonstration slots still require genuine
screen recordings before the broadcast edit.

The workflow **The Lab Is Open – review film** attaches a playable MP4 when an edit lands on `dev` or opens or updates a pull request targeting `dev`. Open the run and download its artifact. A manual run can render just one scene by ID, for example `venue`. The review workflow uses read-only repository permissions and writes its output as a run artifact. The existing Pages and Release pipelines have their own publishing steps.

## Local build

Use Node 22.12 or later, Python 3.12 and an FFmpeg build with libx264 and AAC. From the conference repository root, install the repository's fonts, film voice model and the review renderer once.

```sh
PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm ci --ignore-scripts
npm ci --prefix production/the-lab-is-open --ignore-scripts
bash theme/film/setup.sh
```

Render one scene at 24 fps, or all scenes at review speed. `--fps` controls picture sampling, never the speech rate or duration.

```sh
python3 production/the-lab-is-open/render_review.py --scene venue --fps 24 --out build/launch-review/venue.mp4
python3 production/the-lab-is-open/render_review.py --out build/launch-review/full-review.mp4
```

The command copies the launch-keynote book metadata into an isolated temporary directory. It reuses the conference narration, timing, subtitle and Canvas scene engine. A headless 2-D Canvas backend draws the timed frames and FFmpeg encodes and muxes the audio. Temporary staging is removed at the end. A successful run exits with zero and replaces the named output only when the mux is complete.

## Picture and research sources

The five numbered JPEGs are the original public 3-D venue showcase views, pinned to commit `c30524bbac02acc49e60bab4e1d716ac1c734d66`. They show the entry, reception, meeting room, lounge and floor overview. The room excerpt moves between these stills. [chrono-metaverse showcase](https://github.com/ChronoAIProject/chrono-metaverse/tree/c30524bbac02acc49e60bab4e1d716ac1c734d66/infra/chrono-cd/demo/showcase)

Other product and observatory views in the storyboard reuse the conference's existing plates. For broadcast, the picture briefs identify the source demos, permission revocation, skill reuse and heca preview to capture. [Conference plates](../../books/launch-keynote/films/virtual-launch-2026/assets)

The research numbers in V3 are rehearsal figures. The headline counts formal results in the referenced release. Source-level novelty, priority and duplicate original questions require separate review. For the air-date version, match the spoken lines and picture labels to the same frozen source. [Release history](https://www.trureturing.org/data/library-history.v1.json) · [Research films](https://github.com/the-omega-institute/trureturing-film) · [Observatory](https://live.trureturing.org/)
