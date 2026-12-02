# The Lab Is Open. — review renderers

## Current 53-second growth opening

`render_growth_opening.mjs` is the isolated renderer for the approved opening. It reads the locked
TrueTuring series and the separately locked atareh reference checkpoints; it does not read the rehearsal show, old scenes,
product plates, venue images or TTS assets. The workflow **The Lab Is Open – growth opening** renders
a native 3840 × 2160, 30 fps, 53.5-second MP4 and attaches the film, review frames, a data-audit summary and the selected-record CSV.

```sh
npm ci --prefix production/the-lab-is-open --ignore-scripts
node --max-old-space-size=2048 production/the-lab-is-open/audit_trureturing_snapshot.mjs \
  --snapshot <locked-snapshot.json.gz> \
  --lock creative/the-lab-is-open/opening-data-lock.json \
  --summary <audit-summary.json> \
  --records <opening-records.csv>
node production/the-lab-is-open/render_growth_opening.mjs --validate-only
node production/the-lab-is-open/render_growth_opening.mjs
```

The fixed `0–1,300` chart reproduces the white 333-result reference rhythm and overlays a blue
TrueTuring series that reaches 1,231 by 00:43.72. Both use the single `1880–2026` calendar axis. Blue is absent before the reference reaches 2026 at 00:40.01, then climbs vertically at the far-right 2026 position; the Sep–Nov release dates are shown only as supporting text, never stretched across the historical axis. The blue headline means exactly: distinct external named open-problem claims carrying the repository's `open-problem-resolution` admission basis, with proved/refuted results and frozen Lean verification. The automated audit also requires distinct slugs, source digests and declaration GIDs. It is not a semantic crosswalk to the reference video's 333-item set. Both lines remain visually frozen through 00:53.50. Audio is generated programmatically; there is no
voiceover or copyrighted music.

## Rejected V3 rehearsal

Edit `show.json` to change the film. The 24 scenes cover the planned 60-minute event. Each scene contains its show slot, picture brief, spoken English sentences, Chinese translations and the pictured headline. The MP4 uses English voice and English captions. Its duration follows the recorded voice and the short edit pauses. Demonstration slots in the director's plan still need their screen recordings for the broadcast edit.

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
