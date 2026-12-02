# The Lab Is Open — 53-second opening

Status: current direction, updated 2026-12-02.

Copy the structure of the 53-second atareh cumulative-growth video that Elon Musk reposted. Do not reinterpret it as a montage or a generic count-up. The entire opening is one chart, one line and one counter. The only substituted material is trureturing's verified research data.

`opening-keyframe.png` is a rejected question-card attempt. It must not be used as a reference or asset.

## The one sentence

**From 0 to 191 recorded open-problem resolutions in under 89 days: 155 proved and 36 refuted.**

The large screen title is `OPEN PROBLEMS RESOLVED`. The permanent fine-print label is `Recorded in the trureturing public library`.

## Exact 53-second structure

No voiceover, people, puzzle, source-code montage, product demo, camera move or scene cut appears during these 53 seconds.

| Time | What remains on screen | Data and motion | Sound |
| --- | --- | --- | --- |
| 00:00–00:30 | One dark cumulative line chart. Title at top, date on the x-axis, cumulative count on the y-axis, large live counter beside the line. | Reveal the verified points from `2026-09-01 · 0` through `2026-10-19 · 28`. Keep the reveal deliberately calm so the viewer learns the original pace. | Sparse dry ticks and a restrained low pulse. No melody and no voice. |
| 00:30–00:42 | The exact same chart. Never cut away. | Accelerate through `40 → 56 → 68 → 103 → 108 → 120 → 134 → 149 → 175 → 188 → 191`. The line steepens, the counter changes from cool white to warm amber, and the y-axis expands as the data outgrows the first scale. | Ticks merge into a rising rhythm. Stop all forward motion exactly at 00:42. |
| 00:42–00:53 | Freeze the final chart for eleven full seconds. | Hold `191` completely still. Add only `+191 RECORDED IN UNDER 89 DAYS` and `155 PROVED · 36 REFUTED`. Keep the frame readable and screenshot-ready. | One restrained landing hit, then a low tail. No new cue during the hold. |
| After 00:53 | The frozen chart becomes the content of the giant screen in the founder-built chrono-metaverse venue. | Pull back only after the 53-second opening has completed. | Venue ambience enters. |

Recommended reveal markers for the steep section:

| Screen time | Snapshot value |
| --- | --- |
| 00:30.0 | 2026-10-19 · 28 |
| 00:31.0 | 2026-10-22 · 40 |
| 00:32.0 | 2026-10-24 · 56 |
| 00:33.0 | 2026-10-26 · 68 |
| 00:35.0 | 2026-10-30 · 103 |
| 00:36.0 | 2026-11-02 · 108 |
| 00:37.0 | 2026-11-05 · 120 |
| 00:38.0 | 2026-11-07 · 134 |
| 00:39.0 | 2026-11-10 · 149 |
| 00:40.2 | 2026-11-19 · 175 |
| 00:41.2 | 2026-11-25 · 188 |
| 00:42.0 | 2026-11-29 · 191 |

## Visual rules

- 16:9, 4K master, 30 fps.
- Deep black or near-black background; thin low-contrast grid; one luminous line; one large monospaced counter.
- Use actual timestamps for horizontal positions. Animate the reveal speed, not the data geometry.
- The y-axis may rescale, but the plotted values must never be smoothed into a larger increase or replaced with generated values.
- The final frame must remain visually unchanged from 00:42 through 00:53.
- Do not show a logo until after the eleven-second hold.
- Regenerate every visual and audio element. The only existing asset allowed after 00:53 is the founder-built chrono-metaverse venue.

## Data lock and claim boundary

The renderer must read `opening-data-lock.json`. It must fail before rendering unless all of the following remain true:

1. `total = proved + refuted = 191`.
2. Every counted record has a unique `slug`, a public `url`, a `resolution.kind` of `proved` or `refuted`, `resolution.kernel_verified.freeze_status = frozen`, and a `sections.Motivation` value containing `open-problem-resolution`.
3. The plotted count is non-decreasing and the last point matches the locked source commit and snapshot digest.
4. The first and last timestamps differ by less than 89 days.

The snapshot timeline records when resolutions appeared in the public library, not necessarily the day the underlying research was completed. Keep the on-screen word `RECORDED` in the delta label.

For comparison only: the same current snapshot contains 2,397 problem records, of which 33 have no resolution. The public conjectures page therefore reports 2,364 resolved formal results (`1,571 proved + 793 refuted`). Neither 2,397 nor 2,364 should be described as the number of strictly audited public open problems resolved. The strict opening number is 191.

## Next review deliverable

Render only this 53-second opening in the cloud. Deliver the MP4 and the exact `opening-data-lock.json` used. Do not continue into the one-hour film until the curve, final claim and eleven-second hold are approved.
