import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = Object.fromEntries(process.argv.slice(2).reduce((pairs, value, index, all) => {
  if (value.startsWith('--')) pairs.push([value.slice(2), all[index + 1]]);
  return pairs;
}, []));

const opening = path.resolve(args.opening || 'build/launch-review/The-Lab-Is-Open-Marina-Bay-720p.mp4');
const output = path.resolve(args.out || 'build/launch-review/The-Lab-Is-Open-Story-Sample-720p.mp4');
const work = path.resolve(args.work || 'build/launch-review/story-sample');
const font = args.font || '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';
const generated = path.join(here, 'assets', 'generated');
const fps = 30;

fs.mkdirSync(work, { recursive: true });
fs.mkdirSync(path.dirname(output), { recursive: true });

function run(command, commandArgs) {
  const result = spawnSync(command, commandArgs, { stdio: 'inherit' });
  if (result.status !== 0) throw new Error(`${command} exited with ${result.status}`);
}

function textFilter(text, size = 58, y = '(h-text_h)/2') {
  const escaped = text.replaceAll('\\', '\\\\').replaceAll(':', '\\:').replaceAll("'", "\\'");
  return `drawtext=fontfile=${font}:text='${escaped}':fontcolor=white:fontsize=${size}:x=(w-text_w)/2:y=${y}:shadowcolor=black@0.8:shadowx=2:shadowy=3`;
}

function stillClip({ input, duration, name, text, size = 58, dark = 0.18, zoom = 0.00018 }) {
  const out = path.join(work, `${name}.mp4`);
  const frames = Math.round(duration * fps);
  const filters = [
    'scale=1280:720:force_original_aspect_ratio=increase',
    'crop=1280:720',
    `zoompan=z='min(zoom+${zoom},1.045)':d=1:s=1280x720:fps=${fps}`,
    `drawbox=x=0:y=0:w=iw:h=ih:color=black@${dark}:t=fill`,
  ];
  if (text) filters.push(textFilter(text, size));
  filters.push('format=yuv420p');
  run('ffmpeg', [
    '-y', '-loop', '1', '-framerate', String(fps), '-i', input,
    '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo',
    '-t', String(duration), '-filter_complex', `[0:v]${filters.join(',')}[v]`,
    '-map', '[v]', '-map', '1:a', '-frames:v', String(frames),
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '128k', '-ar', '48000', '-shortest', out,
  ]);
  return out;
}

function blackClip({ duration, name, text, size = 68 }) {
  const out = path.join(work, `${name}.mp4`);
  run('ffmpeg', [
    '-y', '-f', 'lavfi', '-i', `color=c=0x020710:s=1280x720:r=${fps}:d=${duration}`,
    '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo',
    '-t', String(duration), '-vf', `${textFilter(text, size)},format=yuv420p`,
    '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18',
    '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-ar', '48000', '-shortest', out,
  ]);
  return out;
}

const endpoint = path.join(work, 'opening-endpoint.png');
run('ffmpeg', ['-y', '-sseof', '-0.08', '-i', opening, '-frames:v', '1', endpoint]);

const clips = [
  stillClip({ input: endpoint, duration: 15.5, name: '01-endpoint-hold', dark: 0.42, zoom: 0.00006 }),
  stillClip({ input: endpoint, duration: 17, name: '02-singularity-question', text: 'ARE WE IN THE SINGULARITY?', size: 56, dark: 0.72, zoom: 0.00004 }),
  blackClip({ duration: 6, name: '03-maybe', text: 'MAYBE.', size: 82 }),
  stillClip({ input: path.join(generated, 'candidates-one-survivor.png'), duration: 27, name: '04-what-survives', text: 'WHAT SURVIVES?', size: 66, dark: 0.20 }),
  stillClip({ input: path.join(generated, 'candidates-three-survivors.png'), duration: 35, name: '05-fast-mistakes', text: 'FAST ANSWERS. FAST MISTAKES.', size: 52, dark: 0.28, zoom: 0.00014 }),
  stillClip({ input: path.join(generated, 'candidates-three-survivors.png'), duration: 10, name: '06-result', text: 'ONE RESULT SURVIVED.', size: 58, dark: 0.32, zoom: 0.00010 }),
  stillClip({ input: path.join(generated, 'candidates-three-survivors.png'), duration: 10, name: '07-proofs', text: 'TWO PROOFS DID NOT.', size: 58, dark: 0.38, zoom: 0.00010 }),
  stillClip({ input: path.join(generated, 'candidates-three-survivors.png'), duration: 10, name: '08-memory', text: 'THE SYSTEM REMEMBERED.', size: 58, dark: 0.44, zoom: 0.00010 }),
  stillClip({ input: path.join(generated, 'w18-keyframe.png'), duration: 20, name: '09-w18', text: 'CAN INFECTION PERSIST?', size: 56, dark: 0.08, zoom: 0.00008 }),
];

const concatList = path.join(work, 'concat.txt');
const all = [opening, ...clips];
fs.writeFileSync(concatList, all.map((file) => `file '${file.replaceAll("'", "'\\''")}'`).join('\n') + '\n');

run('ffmpeg', [
  '-y', '-f', 'concat', '-safe', '0', '-i', concatList,
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(fps),
  '-c:a', 'aac', '-b:a', '128k', '-ar', '48000', '-movflags', '+faststart', output,
]);

console.log(JSON.stringify({ output, duration: 210, width: 1280, height: 720, fps }, null, 2));
