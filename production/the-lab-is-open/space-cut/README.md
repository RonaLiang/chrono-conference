# The Lab Is Open

An English narrated review cut of the 36-scene, one-hour Space storyboard.
The camera moves across eight still images, including two generated views of
the arena and laboratory. Each chapter title stays on screen for five seconds.
Listen with Preview.mp4 for a short excerpt or play The-Lab-Is-Open.mp4 for
the complete cut.

The narration follows the speaker notes. Lines with unresolved case names,
sources, counts or production cues were omitted. Some chapters leave time
for evidence inserts. Supply the original problem, proof and release records
before using those sequences as demonstrations of actual results.

## Render

Use the repository's film Python environment and Kokoro model files. Install
FFmpeg with libx264 and drawtext. Set KOKORO_MODEL_DIR to the directory
containing kokoro-v1.0.onnx and voices-v1.0.bin. Set FFMPEG if the executable
is outside PATH. Run `python render.py` from this directory. SPACE_RENDER_CACHE
can point to a temporary directory for intermediate WAV and MP4 files.
