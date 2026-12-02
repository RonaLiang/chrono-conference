#!/usr/bin/env node
// Standalone renderer for the 53-second growth-chart opening.
// It intentionally does not import the legacy show, scenes, assets or TTS pipeline.

import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { once } from 'node:events';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const DURATION = 53;
const PIVOT_SECOND = 30;
const FINAL_SECOND = 42;

function parseArgs(argv) {
  const args = {
    data: path.join(ROOT, 'creative/the-lab-is-open/opening-data-lock.json'),
    out: path.join(ROOT, 'build/launch-review/The-Lab-Is-Open-Growth-Opening.mp4'),
    keyframes: path.join(ROOT, 'build/launch-review/keyframes'),
    manifest: path.join(ROOT, 'build/launch-review/render-manifest.json'),
    width: 1920,
    height: 1080,
    fps: 30,
    validateOnly: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--validate-only') args.validateOnly = true;
    else if (arg === '--data') args.data = path.resolve(argv[++i]);
    else if (arg === '--out') args.out = path.resolve(argv[++i]);
    else if (arg === '--keyframes') args.keyframes = path.resolve(argv[++i]);
    else if (arg === '--manifest') args.manifest = path.resolve(argv[++i]);
    else if (arg === '--width') args.width = Number(argv[++i]);
    else if (arg === '--height') args.height = Number(argv[++i]);
    else if (arg === '--fps') args.fps = Number(argv[++i]);
    else throw new Error(`Unknown argument: ${arg}`);
  }
  if (!Number.isInteger(args.width) || args.width < 640) throw new Error('Invalid width');
  if (!Number.isInteger(args.height) || args.height < 360) throw new Error('Invalid height');
  if (!Number.isInteger(args.fps) || args.fps < 1 || args.fps > 60) throw new Error('Invalid fps');
  return args;
}

function validateData(data) {
  if (data.schema !== 'trureturing-open-problem-growth.v1') throw new Error('Unexpected data schema');
  const { current, series, source } = data;
  if (!current || !source || !Array.isArray(series) || series.length !== 26) throw new Error('Incomplete data lock');
  if (current.total !== 191 || current.proved !== 155 || current.refuted !== 36) throw new Error('Headline data changed');
  if (current.total !== current.proved + current.refuted) throw new Error('Headline totals do not balance');
  if (source.source_commit !== series.at(-1).source_commit) throw new Error('Last point does not match source commit');
  if (!source.snapshot_digest?.startsWith('sha256:')) throw new Error('Snapshot digest is missing');
  let previousTime = -Infinity;
  let previousTotal = -Infinity;
  for (const point of series) {
    const stamp = Date.parse(point.captured_at_utc);
    if (!Number.isFinite(stamp) || stamp <= previousTime) throw new Error('Series timestamps are not strictly increasing');
    if (point.total < previousTotal) throw new Error('Series is not cumulative');
    if (point.total !== point.proved + point.refuted) throw new Error(`Point ${point.snapshot} does not balance`);
    previousTime = stamp;
    previousTotal = point.total;
  }
  if (series[0].total !== 0 || series.at(-1).total !== current.total) throw new Error('Series endpoints changed');
  const elapsed = (Date.parse(current.last_captured_at_utc) - Date.parse(current.first_captured_at_utc)) / 86_400_000;
  if (!(elapsed > 88 && elapsed < 89)) throw new Error('Elapsed-time claim changed');
  return { elapsed };
}

function registerFonts() {
  const candidates = [
    ['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 'Chrono Sans'],
    ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 'Chrono Sans Bold'],
    ['/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf', 'Chrono Mono'],
    ['/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf', 'Chrono Mono Bold'],
    ['/System/Library/Fonts/Supplemental/Arial.ttf', 'Chrono Sans'],
    ['/System/Library/Fonts/Supplemental/Arial Bold.ttf', 'Chrono Sans Bold'],
    ['/System/Library/Fonts/Supplemental/Courier New.ttf', 'Chrono Mono'],
    ['/System/Library/Fonts/Supplemental/Courier New Bold.ttf', 'Chrono Mono Bold'],
  ];
  for (const [fontPath, family] of candidates) {
    if (existsSync(fontPath)) GlobalFonts.registerFromPath(fontPath, family);
  }
}

function clamp(value, min = 0, max = 1) {
  return Math.max(min, Math.min(max, value));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function mixRgb(a, b, t) {
  const x = clamp(t);
  const c = a.map((v, i) => Math.round(lerp(v, b[i], x)));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

function formatDate(ms) {
  const date = new Date(ms);
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  return `${months[date.getUTCMonth()]} ${String(date.getUTCDate()).padStart(2, '0')}, ${date.getUTCFullYear()}`;
}

function drawTrackingText(ctx, text, x, y, tracking) {
  let cursor = x;
  for (const char of text) {
    ctx.fillText(char, cursor, y);
    cursor += ctx.measureText(char).width + tracking;
  }
}

function makeModel(data) {
  const points = data.series.map(point => ({ ...point, ms: Date.parse(point.captured_at_utc) }));
  const firstMs = points[0].ms;
  const lastMs = points.at(-1).ms;
  const findTotal = total => {
    const point = points.find(item => item.total === total);
    if (!point) throw new Error(`Approved ${total}-result marker is missing`);
    return point.ms;
  };
  const schedule = [
    [0, firstMs],
    [PIVOT_SECOND, findTotal(28)],
    [31, findTotal(40)],
    [32, findTotal(56)],
    [33, findTotal(68)],
    [35, findTotal(103)],
    [36, findTotal(108)],
    [37, findTotal(120)],
    [38, findTotal(134)],
    [39, findTotal(149)],
    [40.2, findTotal(175)],
    [41.2, findTotal(188)],
    [FINAL_SECOND, lastMs],
  ];

  function interpolateSchedule(value, fromIndex, toIndex) {
    if (value <= schedule[0][fromIndex]) return schedule[0][toIndex];
    if (value >= schedule.at(-1)[fromIndex]) return schedule.at(-1)[toIndex];
    const right = schedule.findIndex(item => item[fromIndex] >= value);
    const a = schedule[right - 1];
    const b = schedule[right];
    return lerp(a[toIndex], b[toIndex], (value - a[fromIndex]) / (b[fromIndex] - a[fromIndex]));
  }

  function dataTimeAt(screenSecond) {
    if (screenSecond >= FINAL_SECOND) return lastMs;
    return interpolateSchedule(Math.max(0, screenSecond), 0, 1);
  }

  function screenTimeAt(ms) {
    return interpolateSchedule(ms, 1, 0);
  }

  function sampleAt(ms) {
    if (ms <= firstMs) return { total: points[0].total, ms: firstMs };
    if (ms >= lastMs) return { total: points.at(-1).total, ms: lastMs };
    const right = points.findIndex(point => point.ms >= ms);
    const a = points[right - 1];
    const b = points[right];
    const u = (ms - a.ms) / (b.ms - a.ms);
    return { total: lerp(a.total, b.total, u), ms };
  }

  const expected = [[0, 0], [30, 28], [31, 40], [32, 56], [33, 68], [35, 103], [36, 108],
    [37, 120], [38, 134], [39, 149], [40.2, 175], [41.2, 188], [42, 191], [52.9, 191]];
  for (const [second, total] of expected) {
    if (Math.round(sampleAt(dataTimeAt(second)).total) !== total) throw new Error(`Timing marker failed at ${second}s`);
  }

  return { points, firstMs, lastMs, schedule, dataTimeAt, screenTimeAt, sampleAt };
}

function yMaximum(value) {
  if (value <= 8) return 10;
  if (value <= 20) return 25;
  if (value <= 42) return 50;
  if (value <= 65) return 75;
  if (value <= 110) return 125;
  if (value <= 150) return 175;
  return 200;
}

function makeFrameRenderer(data, width, height) {
  registerFonts();
  const model = makeModel(data);
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  const sx = width / 1920;
  const sy = height / 1080;
  const S = Math.min(sx, sy);
  const font = (size, family = 'Chrono Sans') => `${Math.round(size * S)}px "${family}"`;
  const chart = { left: 150 * sx, top: 240 * sy, right: 1390 * sx, bottom: 875 * sy };
  const cyan = [83, 228, 255];
  const amber = [255, 177, 74];

  const xFor = ms => lerp(chart.left, chart.right, (ms - model.firstMs) / (model.lastMs - model.firstMs));

  function drawFrame(second) {
    const frozen = second >= FINAL_SECOND;
    const displaySecond = frozen ? FINAL_SECOND : Math.max(0, second);
    const cutoffMs = model.dataTimeAt(displaySecond);
    const sample = model.sampleAt(cutoffMs);
    const counter = frozen ? data.current.total : Math.round(sample.total);
    const warm = clamp((displaySecond - PIVOT_SECOND) / (FINAL_SECOND - PIVOT_SECOND));
    const accent = mixRgb(cyan, amber, warm);
    const yMax = frozen ? 200 : yMaximum(sample.total);
    const yFor = value => lerp(chart.bottom, chart.top, value / yMax);

    ctx.clearRect(0, 0, width, height);
    const background = ctx.createRadialGradient(1050 * sx, 420 * sy, 80 * S, 1050 * sx, 420 * sy, 1100 * S);
    background.addColorStop(0, '#101820');
    background.addColorStop(0.55, '#070b10');
    background.addColorStop(1, '#020406');
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#eef6f8';
    ctx.font = font(44, 'Chrono Sans Bold');
    drawTrackingText(ctx, 'OPEN PROBLEMS RESOLVED', 150 * sx, 102 * sy, 2.5 * S);
    ctx.fillStyle = '#75848d';
    ctx.font = font(17, 'Chrono Mono');
    drawTrackingText(ctx, 'RECORDED IN THE TRURETURING PUBLIC LIBRARY', 152 * sx, 144 * sy, 2.1 * S);

    ctx.strokeStyle = 'rgba(149, 169, 178, 0.14)';
    ctx.lineWidth = Math.max(1, S);
    ctx.fillStyle = '#71808a';
    ctx.font = font(15, 'Chrono Mono');
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let i = 0; i <= 5; i += 1) {
      const value = Math.round((yMax * i) / 5);
      const y = yFor(value);
      ctx.beginPath();
      ctx.moveTo(chart.left, y);
      ctx.lineTo(chart.right, y);
      ctx.stroke();
      ctx.fillText(String(value), chart.left - 22 * sx, y);
    }

    const ticks = [
      ['SEP 01', model.firstMs],
      ['OCT 01', Date.UTC(2026, 9, 1)],
      ['NOV 01', Date.UTC(2026, 10, 1)],
      ['NOV 29', model.lastMs],
    ];
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (const [label, ms] of ticks) {
      const x = xFor(ms);
      ctx.beginPath();
      ctx.moveTo(x, chart.top);
      ctx.lineTo(x, chart.bottom);
      ctx.stroke();
      ctx.fillText(label, x, chart.bottom + 20 * sy);
    }

    const visible = [];
    for (let i = 0; i < model.points.length; i += 1) {
      const point = model.points[i];
      if (point.ms <= cutoffMs) visible.push(point);
      else {
        const previous = model.points[i - 1];
        if (previous && cutoffMs > previous.ms) visible.push({ ms: cutoffMs, total: sample.total });
        break;
      }
    }
    if (!visible.length) visible.push({ ms: model.firstMs, total: 0 });

    const area = ctx.createLinearGradient(0, chart.top, 0, chart.bottom);
    area.addColorStop(0, warm > 0.65 ? 'rgba(255, 177, 74, 0.20)' : 'rgba(83, 228, 255, 0.18)');
    area.addColorStop(1, 'rgba(20, 30, 38, 0)');
    ctx.beginPath();
    ctx.moveTo(xFor(visible[0].ms), chart.bottom);
    for (const point of visible) ctx.lineTo(xFor(point.ms), yFor(point.total));
    ctx.lineTo(xFor(visible.at(-1).ms), chart.bottom);
    ctx.closePath();
    ctx.fillStyle = area;
    ctx.fill();

    ctx.save();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4 * S;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.shadowColor = accent;
    ctx.shadowBlur = 18 * S;
    ctx.beginPath();
    visible.forEach((point, index) => {
      const x = xFor(point.ms);
      const y = yFor(point.total);
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.restore();

    const end = visible.at(-1);
    const endX = xFor(end.ms);
    const endY = yFor(end.total);
    ctx.beginPath();
    ctx.arc(endX, endY, 7 * S, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 22 * S;
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#82919a';
    ctx.font = font(16, 'Chrono Mono Bold');
    drawTrackingText(ctx, frozen ? 'FINAL PUBLIC SNAPSHOT' : 'CUMULATIVE RECORD', 1470 * sx, 278 * sy, 1.8 * S);
    ctx.fillStyle = accent;
    ctx.font = font(frozen ? 188 : 158, 'Chrono Mono Bold');
    ctx.fillText(String(counter), 1455 * sx, 485 * sy);
    ctx.fillStyle = '#dce7ea';
    ctx.font = font(20, 'Chrono Mono');
    drawTrackingText(ctx, formatDate(cutoffMs), 1462 * sx, 532 * sy, 1.2 * S);

    if (frozen) {
      ctx.fillStyle = '#ffb14a';
      ctx.font = font(26, 'Chrono Sans Bold');
      ctx.fillText('+191 RECORDED', 1460 * sx, 650 * sy);
      ctx.fillStyle = '#eef6f8';
      ctx.font = font(27, 'Chrono Sans Bold');
      ctx.fillText('IN UNDER 89 DAYS', 1460 * sx, 694 * sy);
      ctx.fillStyle = '#9eacb3';
      ctx.font = font(18, 'Chrono Mono Bold');
      ctx.fillText('155 PROVED  ·  36 REFUTED', 1460 * sx, 756 * sy);
    } else {
      ctx.fillStyle = '#9eacb3';
      ctx.font = font(17, 'Chrono Sans');
      ctx.fillText(displaySecond < PIVOT_SECOND ? 'The pace the audience learns.' : 'The pace suddenly changes.', 1460 * sx, 650 * sy);
    }

    ctx.fillStyle = '#58666f';
    ctx.font = font(13, 'Chrono Sans');
    ctx.fillText('Snapshot dates record publication, not research completion.', 150 * sx, 1010 * sy);
    ctx.textAlign = 'right';
    ctx.font = font(13, 'Chrono Mono');
    ctx.fillText(`SOURCE COMMIT ${data.source.source_commit.slice(0, 12)}`, 1775 * sx, 1010 * sy);
    return canvas;
  }

  return { drawFrame, model };
}

function encodeWav(samples, sampleRate) {
  const channels = 2;
  const dataSize = samples.length * channels * 2;
  const buffer = Buffer.alloc(44 + dataSize);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(channels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * channels * 2, 28);
  buffer.writeUInt16LE(channels * 2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);
  let offset = 44;
  for (const sample of samples) {
    const value = Math.round(clamp(sample, -1, 1) * 32767);
    buffer.writeInt16LE(value, offset);
    buffer.writeInt16LE(value, offset + 2);
    offset += 4;
  }
  return buffer;
}

function synthesizeAudio(model) {
  const sampleRate = 48_000;
  const samples = new Float32Array(DURATION * sampleRate);
  for (let i = 0; i < samples.length; i += 1) {
    const t = i / sampleRate;
    const entrance = clamp(t / 2);
    const tail = t < FINAL_SECOND ? 1 : Math.exp(-(t - FINAL_SECOND) / 8);
    samples[i] = 0.018 * entrance * tail * Math.sin(2 * Math.PI * 52 * t)
      + 0.006 * entrance * tail * Math.sin(2 * Math.PI * 104 * t);
  }
  const addBurst = (at, duration, frequency, amplitude, low = false) => {
    const start = Math.max(0, Math.floor(at * sampleRate));
    const length = Math.min(samples.length - start, Math.floor(duration * sampleRate));
    for (let j = 0; j < length; j += 1) {
      const u = j / sampleRate;
      const envelope = Math.exp(-u * (low ? 2.4 : 32));
      const overtone = low ? 0.28 * Math.sin(2 * Math.PI * frequency * 2 * u) : 0;
      samples[start + j] += amplitude * envelope * (Math.sin(2 * Math.PI * frequency * u) + overtone);
    }
  };
  for (const point of model.points.slice(1)) addBurst(model.screenTimeAt(point.ms), 0.055, 920, 0.08);
  let t = PIVOT_SECOND;
  let interval = 0.68;
  while (t < FINAL_SECOND - 0.2) {
    addBurst(t, 0.07, 620 + 24 * (t - PIVOT_SECOND), 0.06);
    t += interval;
    interval = Math.max(0.16, interval * 0.91);
  }
  addBurst(FINAL_SECOND, 2.5, 46, 0.34, true);
  return { buffer: encodeWav(samples, sampleRate), sampleRate };
}

async function renderVideo(args, data, renderer) {
  await mkdir(path.dirname(args.out), { recursive: true });
  await mkdir(args.keyframes, { recursive: true });
  const audioPath = path.join(path.dirname(args.out), 'growth-opening-audio.wav');
  const audio = synthesizeAudio(renderer.model);
  await writeFile(audioPath, audio.buffer);

  const keyframeHashes = {};
  for (const second of [0, 30, 42, 52]) {
    const png = renderer.drawFrame(second).toBuffer('image/png');
    const name = `frame-${String(second).padStart(2, '0')}s.png`;
    await writeFile(path.join(args.keyframes, name), png);
    keyframeHashes[name] = createHash('sha256').update(png).digest('hex');
  }
  if (keyframeHashes['frame-42s.png'] !== keyframeHashes['frame-52s.png']) {
    throw new Error('The required final eleven-second hold is not visually frozen');
  }

  const ffmpeg = spawn(process.env.FFMPEG || 'ffmpeg', [
    '-nostdin', '-v', 'error', '-y',
    '-f', 'image2pipe', '-framerate', String(args.fps), '-c:v', 'mjpeg', '-i', 'pipe:0',
    '-i', audioPath, '-map', '0:v:0', '-map', '1:a:0',
    '-c:v', 'libx264', '-threads', '2', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '192k', '-t', String(DURATION), '-movflags', '+faststart', args.out,
  ], { stdio: ['pipe', 'ignore', 'inherit'] });
  const closed = once(ffmpeg, 'close');
  const frameCount = DURATION * args.fps;
  async function* frames() {
    for (let frame = 0; frame < frameCount; frame += 1) {
      yield renderer.drawFrame(frame / args.fps).toBuffer('image/jpeg', 92);
      if (frame > 0 && frame % (args.fps * 10) === 0) console.log(`Rendered ${frame}/${frameCount} frames`);
    }
  }
  try {
    await pipeline(Readable.from(frames()), ffmpeg.stdin);
    const [code] = await closed;
    if (code !== 0) throw new Error(`FFmpeg exited with ${code}`);
  } finally {
    if (ffmpeg.exitCode === null) ffmpeg.kill();
  }

  const manifest = {
    title: 'The Lab Is Open — growth opening review',
    output: path.basename(args.out),
    duration_seconds: DURATION,
    fps: args.fps,
    width: args.width,
    height: args.height,
    audio_sample_rate: audio.sampleRate,
    final_hold_seconds: DURATION - FINAL_SECOND,
    final_hold_frame_sha256: keyframeHashes['frame-42s.png'],
    source: data.source,
    current: data.current,
    keyframes: keyframeHashes,
  };
  await writeFile(args.manifest, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  console.log(`${args.out} • ${DURATION}s • ${args.width}x${args.height} • ${args.fps} fps`);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const data = JSON.parse(await readFile(args.data, 'utf8'));
  const audit = validateData(data);
  console.log(`Data valid: ${data.current.total} = ${data.current.proved} proved + ${data.current.refuted} refuted; ${audit.elapsed.toFixed(2)} days`);
  const renderer = makeFrameRenderer(data, args.width, args.height);
  if (args.validateOnly) return;
  await renderVideo(args, data, renderer);
}

await main();
