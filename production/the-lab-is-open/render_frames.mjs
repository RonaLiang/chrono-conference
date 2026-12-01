// Render the repository's 2-D canvas scenes without a browser, network or display server.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const [stage, fpsArg] = process.argv.slice(2);
const out = path.join(stage, 'out');
const fps = Number(fpsArg);
const html = await readFile(path.join(out, 'index.html'), 'utf8');
const config = html.match(/<script>window\.FILM_TOKENS=(.*?);window\.DATA=(.*?);<\/script>/s);
if (!config) throw new Error('No compiled film data in index.html');
const film = JSON.parse(config[2]);
const window = { DATA: film, FILM_TOKENS: JSON.parse(config[1]), FILM_ERRORS: [] };
const canvas = createCanvas(1920, 1080);
const document = {
  getElementById: () => canvas,
  createElement: () => createCanvas(1, 1)
};
const families = {'chakra-petch': 'Chakra Petch', 'jetbrains-mono': 'JetBrains Mono',
                  'rajdhani': 'Rajdhani', 'orbitron': 'Orbitron', 'noto-sans-sc': 'Noto Sans SC'};
for (const [family, displayName] of Object.entries(families)) {
  const fontDir = path.join(out, 'fonts', family);
  for (const name of await readdir(fontDir)) {
    if (name.includes('-latin-') && name.endsWith('.woff2')) {
      GlobalFonts.registerFromPath(path.join(fontDir, name), displayName);
    }
  }
}
const context = vm.createContext({window, document, console});
for (const filename of [path.join(root, 'theme/film/engine.js'), path.join(stage, 'scenes.js')]) {
  vm.runInContext(await readFile(filename, 'utf8'), context, {filename});
}
for (const name of film.assets) {
  window.ASSETS[name] = await loadImage(path.join(out, 'assets', name));
}
vm.runInContext('buildResources(); for (const init of FILM.init) init(); computeStarPhase();', context);
const small = createCanvas(1280, 720);
const paint = small.getContext('2d');
const count = Math.ceil(film.timeline.duration * fps);
async function* frames() {
  for (let frame = 0; frame < count; frame++) {
    window.renderAt(frame / fps);
    paint.drawImage(canvas, 0, 0, 1280, 720);
    yield small.toBuffer('image/jpeg', 88);
    if (frame > 0 && frame % 600 === 0) console.log(`Rendering frame ${frame} of ${count}`);
  }
}
const ff = spawn(process.env.FFMPEG || 'ffmpeg', [
  '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', 'pipe:0',
  '-an', '-c:v', 'libx264', '-threads', '2', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p',
  path.join(out, 'video.mp4')
], {stdio: ['pipe', 'ignore', 'inherit']});
const closed = once(ff, 'close');
try {
  await pipeline(Readable.from(frames()), ff.stdin);
  const [code] = await closed;
  if (code !== 0) throw new Error(`FFmpeg exited with ${code}`);
  if (window.FILM_ERRORS.length) throw new Error(window.FILM_ERRORS.join('\n'));
} finally {
  if (ff.exitCode === null) ff.kill();
}
