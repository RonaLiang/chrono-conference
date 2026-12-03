"""Render the 36-scene space cut. Set FFMPEG and KOKORO_MODEL_DIR before running."""
import json
import os
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

HERE = Path(__file__).resolve().parent
cache = Path(os.environ.get("SPACE_RENDER_CACHE", HERE / ".render"))
cache.mkdir(parents=True, exist_ok=True)
timeline = json.loads((HERE / "timeline.json").read_text())
speech = json.loads((HERE / "narration.json").read_text())
ff = os.environ.get("FFMPEG", "ffmpeg")

def run(*args):
    subprocess.run([ff, "-loglevel", "error", "-y", *map(str, args)], check=True)

def seconds(stamp):
    m, s = map(int, stamp.split(":"))
    return 60*m+s

def voice():
    model = Path(os.environ["KOKORO_MODEL_DIR"])
    engine = Kokoro(str(model/"kokoro-v1.0.onnx"), str(model/"voices-v1.0.bin"))
    with sf.SoundFile(cache/"voice.wav", "w", 24000, 1) as track:
        for i, (scene, script) in enumerate(zip(timeline, speech, strict=True)):
            start, end = map(seconds, scene["time"].split("–"))
            size = (end-start)*24000
            samples, rate = engine.create(script, voice="af_heart", speed=0.96, lang="en-us")
            assert rate == 24000 and len(samples) > 1000
            raw = cache/f"voice-{i}.wav"
            sf.write(raw, samples, rate)
            target = min(size-24000, max(len(samples), int(size*0.90)))
            tempo = max(0.82, len(samples)/target)
            adjusted = cache/f"timed-{i}.wav"
            run("-i", raw, "-af", f"atempo={tempo:.6f}", adjusted)
            audio, _ = sf.read(adjusted)
            pad = size-len(audio)
            assert pad >= 0
            track.write(np.pad(audio, (min(pad,12000), pad-min(pad,12000))))
            print("Voiced", i+1, flush=True)

def video():
    segments = []
    for i, scene in enumerate(timeline):
        start, end = map(seconds, scene["time"].split("–"))
        duration = end-start
        frames = duration*24
        # A continuous, gentle push or pull, with a short chapter caption.
        zoom = f"1+0.09*on/{frames}" if i%2 else f"1.09-0.09*on/{frames}"
        title = scene["title"].replace("'", "")
        vf = (f"scale=1600:900,zoompan=z='{zoom}':x='iw/2-iw/zoom/2':"
              f"y='ih/2-ih/zoom/2':d={frames}:s=1280x720:fps=24,"
              f"drawtext=text='{title}':fontsize=34:fontcolor=white:shadowx=2:shadowy=2:"
              "x=48:y=h-80:enable='lt(t,5)',format=yuv420p")
        out = cache/f"scene-{i:02d}.mp4"
        run("-i", HERE/f"scene-{scene['scene']}.jpg", "-vf", vf, "-frames:v", frames,
            "-c:v","libx264","-preset","veryfast","-threads","3","-crf","27",out)
        segments.append(f"file '{out.resolve()}'")
        print("Rendered", i+1, flush=True)
    playlist = cache/"list.txt"
    playlist.write_text("\n".join(segments))
    mux()

def mux():
    track = sf.info(cache/"voice.wav")
    if track.frames != 3600 * track.samplerate:
        raise ValueError("Finish rendering the 60-minute narration before muxing.")
    chapters = [";FFMETADATA1", "title=The Lab Is Open"]
    for scene in timeline:
        start, end = map(seconds, scene["time"].split("–"))
        chapters.extend(["[CHAPTER]", "TIMEBASE=1/1", f"START={start}",
                         f"END={end}", "title=" + scene["title"]])
    metadata = cache/"chapters.txt"
    metadata.write_text("\n".join(chapters) + "\n")
    run("-f","concat","-safe",0,"-i",cache/"list.txt","-i",cache/"voice.wav",
        "-i",metadata,"-map_metadata","2","-map_chapters","2",
        "-map","0:v","-map","1:a","-c:v","copy","-c:a","aac","-b:a","80k",
        "-movflags","+faststart",HERE/"The-Lab-Is-Open.mp4")

if __name__ == "__main__":
    if "mux" in sys.argv:
        mux()
    if "voice" in sys.argv or len(sys.argv)==1:
        voice()
    if "video" in sys.argv or len(sys.argv)==1:
        video()
