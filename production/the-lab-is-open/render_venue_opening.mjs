#!/usr/bin/env node

import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas';

const DESIGN_WIDTH = 3840;
const DESIGN_HEIGHT = 2160;
const WIDTH = 1280;
const HEIGHT = 720;
const FPS = 30;
const FLIGHT_SECONDS = 6;
const SCREEN_SECONDS = 4;

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 2) args[argv[i].replace(/^--/, '')] = path.resolve(argv[i + 1]);
  for (const key of ['chart', 'metaverse', 'out', 'work']) {
    if (!args[key]) throw new Error(`Missing --${key}`);
  }
  return args;
}

function registerFonts() {
  const files = [
    ['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 'Chrono Sans'],
    ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 'Chrono Sans Bold'],
    ['/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf', 'Chrono Mono'],
  ];
  for (const [file, name] of files) if (existsSync(file)) GlobalFonts.registerFromPath(file, name);
}

function clamp(value, min = 0, max = 1) {
  return Math.max(min, Math.min(max, value));
}

function ease(value) {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
}

function cover(ctx, image, zoom = 1, panX = 0.5, panY = 0.5) {
  const scale = Math.max(DESIGN_WIDTH / image.width, DESIGN_HEIGHT / image.height) * zoom;
  const w = image.width * scale;
  const h = image.height * scale;
  const x = (DESIGN_WIDTH - w) * panX;
  const y = (DESIGN_HEIGHT - h) * panY;
  ctx.drawImage(image, x, y, w, h);
}

function stars(ctx, second) {
  ctx.fillStyle = '#010207';
  ctx.fillRect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);
  let seed = 0x4a17;
  for (let i = 0; i < 320; i += 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const x = (seed % DESIGN_WIDTH) + 18 * Math.sin(second * 0.18 + i);
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const y = seed % DESIGN_HEIGHT;
    const radius = i % 29 === 0 ? 3.2 : i % 7 === 0 ? 1.8 : 0.9;
    ctx.globalAlpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(i * 2.7 + second * 1.4));
    ctx.fillStyle = i % 13 === 0 ? '#65b8ff' : '#f5fbff';
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawEarth(ctx, second) {
  const approach = ease(second / 3.15);
  const radius = 360 + 1930 * approach;
  const cx = 1920 - 280 * approach;
  const cy = 1120 + 780 * approach;
  const glow = ctx.createRadialGradient(cx, cy, radius * 0.72, cx, cy, radius * 1.12);
  glow.addColorStop(0, 'rgba(20,95,210,0)');
  glow.addColorStop(0.88, 'rgba(45,155,255,0.18)');
  glow.addColorStop(1, 'rgba(45,155,255,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.12, 0, Math.PI * 2);
  ctx.fill();

  const earth = ctx.createRadialGradient(cx - radius * 0.34, cy - radius * 0.38, radius * 0.08, cx, cy, radius);
  earth.addColorStop(0, '#86d9ff');
  earth.addColorStop(0.35, '#1675c4');
  earth.addColorStop(0.73, '#06335f');
  earth.addColorStop(1, '#010915');
  ctx.fillStyle = earth;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.globalAlpha = 0.72;
  ctx.fillStyle = '#67b58a';
  ctx.beginPath();
  ctx.ellipse(cx + radius * 0.22, cy - radius * 0.08, radius * 0.29, radius * 0.17, -0.34, 0, Math.PI * 2);
  ctx.ellipse(cx + radius * 0.38, cy + radius * 0.06, radius * 0.12, radius * 0.31, -0.12, 0, Math.PI * 2);
  ctx.ellipse(cx - radius * 0.18, cy - radius * 0.16, radius * 0.18, radius * 0.1, 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.23;
  ctx.strokeStyle = '#e9fbff';
  ctx.lineWidth = 10;
  for (let i = -2; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.arc(cx + i * radius * 0.12, cy - i * radius * 0.07, radius * 0.74, 3.55, 5.75);
    ctx.stroke();
  }
  ctx.restore();

  const marker = clamp((second - 1.15) / 1.2);
  if (marker > 0) {
    const mx = cx + radius * 0.33;
    const my = cy + radius * 0.035;
    ctx.globalAlpha = marker;
    ctx.strokeStyle = '#4aa8ff';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(mx, my, 28 + 48 * marker, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(mx, my, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '48px "Chrono Mono"';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('SINGAPORE', mx + 72, my - 20);
    ctx.fillStyle = '#55aaff';
    ctx.font = '34px "Chrono Mono"';
    ctx.fillText('1.279° N  ·  103.854° E', mx + 72, my + 38);
    ctx.globalAlpha = 1;
  }
}

function label(ctx, kicker, title, subtitle, alpha = 1) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#48a7ff';
  ctx.fillRect(180, 1620, 150, 7);
  ctx.font = '38px "Chrono Mono"';
  ctx.fillStyle = '#89a7b8';
  ctx.fillText(kicker, 180, 1710);
  ctx.font = '118px "Chrono Sans Bold"';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(title, 180, 1850);
  ctx.font = '42px "Chrono Sans"';
  ctx.fillStyle = '#b8c8d1';
  ctx.fillText(subtitle, 184, 1935);
  ctx.globalAlpha = 1;
}

function synthFlightAudio() {
  const sampleRate = 48000;
  const length = FLIGHT_SECONDS * sampleRate;
  const buffer = Buffer.alloc(44 + length * 4);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + length * 4, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(2, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 4, 28);
  buffer.writeUInt16LE(4, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(length * 4, 40);
  for (let i = 0; i < length; i += 1) {
    const t = i / sampleRate;
    const rise = ease(t / 5.7);
    const rumble = 0.055 * Math.sin(2 * Math.PI * (42 + 18 * rise) * t);
    const pulse = 0.025 * Math.sin(2 * Math.PI * 91 * t) * (0.4 + 0.6 * rise);
    const arrival = t > 5.25 ? 0.2 * Math.sin(2 * Math.PI * 55 * (t - 5.25)) * Math.exp(-(t - 5.25) * 5) : 0;
    const value = Math.max(-1, Math.min(1, rumble + pulse + arrival));
    buffer.writeInt16LE(Math.round(value * 32767), 44 + i * 4);
    buffer.writeInt16LE(Math.round(value * 32767), 46 + i * 4);
  }
  return buffer;
}

async function run(command, argv) {
  const child = spawn(command, argv, { stdio: ['ignore', 'inherit', 'inherit'] });
  const [code] = await once(child, 'close');
  if (code !== 0) throw new Error(`${command} exited with ${code}`);
}

async function renderFlight(work, overview) {
  registerFonts();
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext('2d');
  const video = path.join(work, 'venue-flight.mp4');
  const audio = path.join(work, 'venue-flight.wav');
  await writeFile(audio, synthFlightAudio());
  const ffmpeg = spawn('ffmpeg', [
    '-nostdin', '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', 'pipe:0',
    '-i', audio, '-c:v', 'libx264', '-threads', '4', '-preset', 'ultrafast', '-crf', '16', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '192k', '-t', String(FLIGHT_SECONDS), '-movflags', '+faststart', video,
  ], { stdio: ['pipe', 'inherit', 'inherit'] });
  const closed = once(ffmpeg, 'close');
  async function* frames() {
    for (let frame = 0; frame < FLIGHT_SECONDS * FPS; frame += 1) {
      const second = frame / FPS;
      ctx.setTransform(WIDTH / DESIGN_WIDTH, 0, 0, HEIGHT / DESIGN_HEIGHT, 0, 0);
      if (second < 3.2) {
        stars(ctx, second);
        drawEarth(ctx, second);
        const alpha = clamp(1 - (second - 2.65) / 0.55);
        label(ctx, 'EARTH / SINGAPORE', 'MARINA BAY', 'THE LAB IS OPEN', alpha);
      } else {
        const local = (second - 3.2) / 2.8;
        ctx.fillStyle = '#020307';
        ctx.fillRect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);
        cover(ctx, overview, 1.04 + local * 0.18, 0.72, 0.38);
        const shade = ctx.createLinearGradient(0, 0, 0, DESIGN_HEIGHT);
        shade.addColorStop(0, 'rgba(0,0,0,0.18)');
        shade.addColorStop(1, 'rgba(0,0,0,0.78)');
        ctx.fillStyle = shade;
        ctx.fillRect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);
        const fadeIn = ease(local / 0.28);
        label(ctx, '8 MARINA BOULEVARD', 'CHRONOAI', 'THE SCREEN IS LIVE', fadeIn);
      }
      yield canvas.toBuffer('image/jpeg', 96);
    }
  }
  await pipeline(Readable.from(frames()), ffmpeg.stdin);
  const [code] = await closed;
  if (code !== 0) throw new Error(`ffmpeg exited with ${code}`);
  return video;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  await mkdir(args.work, { recursive: true });
  await mkdir(path.dirname(args.out), { recursive: true });
  const showcase = path.join(args.metaverse, 'infra/chrono-cd/demo/showcase');
  const overviewPath = path.join(showcase, '6-overview.jpg');
  const entryPath = path.join(showcase, '1-entry.jpg');
  if (!existsSync(args.chart) || !existsSync(overviewPath) || !existsSync(entryPath)) {
    throw new Error('The chart or pinned ChronoAI metaverse showcase assets are missing');
  }
  const overview = await loadImage(overviewPath);
  const flight = await renderFlight(args.work, overview);

  // Screen corners are measured on the repository's accepted 1440x714 entrance render,
  // after cover-scaling it to 3840x2160. The data film starts in the real cabinet-01
  // panel, then dissolves to its native 720p frame without restarting the clock.
  const filter = [
    '[1:v]scale=1452:720,crop=1280:720:86:0,setsar=1[room]',
    `[2:v]trim=duration=${SCREEN_SECONDS},setpts=PTS-STARTPTS,scale=1280:720,format=rgba,` +
      'perspective=x0=235:y0=57:x1=759:y1=167:x2=275:y2=679:x3=757:y3=511:sense=destination[panel]',
    '[room][panel]overlay=shortest=1,fps=30,settb=AVTB,setpts=PTS-STARTPTS[stage]',
    `[2:v]trim=duration=${SCREEN_SECONDS},fps=30,settb=AVTB,setpts=PTS-STARTPTS[chart0]`,
    `[stage][chart0]xfade=transition=fade:duration=0.65:offset=3.35,trim=duration=${SCREEN_SECONDS},setpts=PTS-STARTPTS[stagein]`,
    `[2:v]trim=start=${SCREEN_SECONDS},setpts=PTS-STARTPTS[chartrest]`,
    '[0:v]setpts=PTS-STARTPTS[flightv]',
    '[flightv][stagein][chartrest]concat=n=3:v=1:a=0[v]',
    `[2:a]atrim=duration=${SCREEN_SECONDS},asetpts=PTS-STARTPTS[charta0]`,
    `[2:a]atrim=start=${SCREEN_SECONDS},asetpts=PTS-STARTPTS[chartarest]`,
    '[0:a][charta0][chartarest]concat=n=3:v=0:a=1[a]',
  ].join(';');
  await run('ffmpeg', [
    '-nostdin', '-v', 'error', '-y', '-i', flight, '-loop', '1', '-t', String(SCREEN_SECONDS), '-i', entryPath, '-i', args.chart,
    '-filter_complex', filter, '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-threads', '4', '-preset', 'ultrafast', '-crf', '16',
    '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
    '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', args.out,
  ]);

  for (const [name, second] of [['orbit', 1.5], ['marina-bay', 4.6], ['venue-screen', 8.0], ['chart', 12.0], ['final', 59.0]]) {
    await run('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-ss', String(second), '-i', args.out, '-frames:v', '1', path.join(args.work, `${name}.png`)]);
  }
}

await main();
