"""Build a narrated review cut with the conference repository's own film engine."""
import argparse
import json
import os
import shutil
import subprocess
import tempfile
import tomllib
from pathlib import Path


HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
FILMS = ROOT / "books/launch-keynote/films"
ENGINE = ROOT / "theme/film"


def write_json(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def seconds(stamp):
    minutes, secs = map(int, stamp.split(":"))
    return 60 * minutes + secs


def read_show():
    show = json.loads((HERE / "show.json").read_text(encoding="utf-8"))
    end = 0
    used = set()
    for scene in show["scenes"]:
        start, stop = map(seconds, scene["slot"].split("–"))
        if start != end or stop <= start or scene["id"] in used:
            raise ValueError(f"Discontinuous slot or duplicate scene at {scene['id']}")
        if not scene["lines"] or any(len(pair) != 2 or not all(pair) for pair in scene["lines"]):
            raise ValueError(f"Missing narration or translation in {scene['id']}")
        for cue in scene.get("shots", []):
            if not 0 <= cue["line"] < len(scene["lines"]):
                raise ValueError(f"Shot has no matching narration in {scene['id']}")
        used.add(scene["id"])
        end = stop
    if end != 3600:
        raise ValueError(f"The complete show's planned running time is {end} seconds")
    return show


def stage(film_dir, show, scenes):
    (film_dir / "assets").mkdir()
    (film_dir / "data").mkdir()
    art = {}
    native = []
    functions = []
    for scene in scenes:
        sid = scene["id"]
        native.append({"id": sid, "name": scene["name"], "lead": 0.65, "tail": 1.0, "lines": scene["lines"]})
        art[sid] = {key: scene[key] for key in ("name", "kind", "headline", "detail", "shots") if key in scene}
        functions.append(f"SCENES.{sid} = S => drawReview(S, '{sid}');")
        for shot in scene.get("shots", []):
            name = shot["image"]
            if Path(name).name != name:
                raise ValueError(f"Invalid image name: {name}")
            src = HERE / "assets" / name
            if not src.is_file():
                src = FILMS / "virtual-launch-2026" / "assets" / name
            shutil.copyfile(src, film_dir / "assets" / name)
    meta = {
        "title": show["title"], "title_zh": "今晚，实验室开门", "publication_basis": "pinned",
        "released": show["script_date"], "duration": "0:01", "resolution": "1280x720@30",
        "narration": {"language": "en", "engine": "Kokoro-82M v1.0", "voice": show["voice"]},
        "subtitles": ["en"], "lean": [],
        "outputs": {"narrated_720p": "review.mp4", "cover": "review-cover.jpg"},
    }
    write_json(film_dir / "film.json", meta)
    write_json(film_dir / "script.json", {"voice": show["voice"], "speed": show["speed"],
                                         "say": show["pronunciation"], "scenes": native})
    write_json(film_dir / "data" / "cards.json", art)
    script = (HERE / "scenes.js").read_text(encoding="utf-8")
    (film_dir / "scenes.js").write_text(script + "\n" + "\n".join(functions) + "\n", encoding="utf-8")
    shutil.copyfile(HERE / "assets/2-reception.jpg", film_dir / "poster.jpg")
    return meta


def render_timed(film_dir, meta, fps, output, env):
    out = film_dir / "out"
    tl = json.loads((out / "timeline.json").read_text(encoding="utf-8"))
    length = round(tl["duration"])
    meta["duration"] = f"{length // 60}:{length % 60:02d}"
    write_json(film_dir / "film.json", meta)
    subprocess.run(["bash", ENGINE / "film.sh", film_dir, "build"], cwd=ROOT, env=env, check=True)
    subprocess.run(["node", HERE / "render_frames.mjs", film_dir, str(fps)], cwd=ROOT, env=env, check=True)
    # Commit the completed file on the destination filesystem so a failed retry preserves the old cut.
    with tempfile.TemporaryDirectory(prefix=".lab-review-", dir=output.parent) as dest:
        complete = Path(dest) / "complete.mp4"
        subprocess.run([env.get("FFMPEG") or "ffmpeg", "-nostdin", "-v", "error",
                        "-i", str(out / "video.mp4"), "-i", str(out / "narration.wav"),
                        "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac",
                        "-b:a", "128k", "-t", str(tl["duration"]), "-movflags", "+faststart", str(complete)],
                       check=True)
        complete.replace(output)
    print(f"{output.name} • {len(tl['scenes'])} scenes • {tl['duration']:.2f}s • {fps} fps", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--scene", default="all", help="One scene ID from show.json, or all")
    parser.add_argument("--fps", type=int, choices=range(1, 31), default=6, metavar="1..30")
    parser.add_argument("--out", type=Path, required=True, help="Output MP4 file")
    args = parser.parse_args()
    show = read_show()
    scenes = [s for s in show["scenes"] if args.scene in ("all", s["id"])]
    if not scenes:
        parser.error(f"Unknown scene {args.scene!r}")
    output = args.out.resolve()
    if output.suffix.lower() != ".mp4":
        parser.error("--out needs a .mp4 filename")
    output.parent.mkdir(parents=True, exist_ok=True)
    env = dict(os.environ, FILM_STRICT="1")
    with tempfile.TemporaryDirectory(prefix="chronoai-lab-review-") as temp:
        book_dir = Path(temp) / "launch-keynote"
        film_dir = book_dir / "films/the-lab-is-open"
        film_dir.mkdir(parents=True)
        book_meta = FILMS.parent / "book.toml"
        shutil.copyfile(book_meta, book_dir / "book.toml")
        # The book validator resolves its registered long-form films even for a single-scene render.
        for name in tomllib.loads(book_meta.read_text(encoding="utf-8")).get("films", {}).get("long_form", []):
            registered = book_dir / "films" / name
            registered.mkdir(exist_ok=True)
            shutil.copyfile(FILMS / name / "film.json", registered / "film.json")
        meta = stage(film_dir, show, scenes)
        subprocess.run(["bash", ENGINE / "film.sh", film_dir, "tts"], cwd=ROOT, env=env, check=True)
        render_timed(film_dir, meta, args.fps, output, env)


if __name__ == "__main__":
    main()
