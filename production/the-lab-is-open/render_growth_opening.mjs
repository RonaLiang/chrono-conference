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
const DURATION = 53.5;
const PIVOT_SECOND = 35.37;
const FINAL_SECOND = 43.72;
const Y_MAX = 1300;

function parseArgs(argv) {
  const args = {
    data: path.join(ROOT, 'creative/the-lab-is-open/opening-data-lock.json'),
    reference: path.join(ROOT, 'creative/the-lab-is-open/atareh-reference-lock.json'),
    out: path.join(ROOT, 'build/launch-review/The-Lab-Is-Open-Growth-Opening.mp4'),
    keyframes: path.join(ROOT, 'build/launch-review/keyframes'),
    manifest: path.join(ROOT, 'build/launch-review/render-manifest.json'),
    width: 3840,
    height: 2160,
    fps: 30,
    validateOnly: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--validate-only') args.validateOnly = true;
    else if (arg === '--data') args.data = path.resolve(argv[++i]);
    else if (arg === '--reference') args.reference = path.resolve(argv[++i]);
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

function validateReference(reference) {
  if (reference.schema !== 'atareh-growth-video-reference.v1') throw new Error('Unexpected reference schema');
  if (!Array.isArray(reference.samples) || reference.samples.length !== 14) throw new Error('Incomplete reference lock');
  let previousSecond = -Infinity;
  let previousYear = -Infinity;
  let previousTotal = -Infinity;
  for (const point of reference.samples) {
    if (!(point.screen_second > previousSecond)) throw new Error('Reference sample times are not strictly increasing');
    if (point.year < previousYear || point.total < previousTotal) throw new Error('Reference series is not cumulative');
    previousSecond = point.screen_second;
    previousYear = point.year;
    previousTotal = point.total;
  }
  const final = reference.samples.at(-1);
  if (final.screen_second !== FINAL_SECOND || final.year !== 2026 || final.total !== 333) {
    throw new Error('Reference final checkpoint changed');
  }
  if (DURATION - FINAL_SECOND < 9.5) throw new Error('Reference final hold is too short');
}

function validateData(data) {
  if (data.schema !== 'trureturing-open-problem-growth.v1') throw new Error('Unexpected data schema');
  const { current, series, source } = data;
  if (!current || !source || !Array.isArray(series) || series.length !== 13) throw new Error('Incomplete data lock');
  if (current.total !== 1231 || current.proved !== 721 || current.refuted !== 510) throw new Error('Headline data changed');
  if (current.total !== current.proved + current.refuted) throw new Error('Headline totals do not balance');
  if (source.problem_records !== 2397 || source.resolved_formal_results !== 2364) {
    throw new Error('Whole-snapshot audit totals changed');
  }
  if (data.selection?.screen_label !== 'external named open-problem claims with frozen Lean resolutions') {
    throw new Error('Screen claim boundary changed');
  }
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
  if (Date.parse(current.first_recorded_at_utc) !== Date.parse(series[1].captured_at_utc)) {
    throw new Error('First recorded point changed');
  }
  if (Date.parse(current.release_locked_at_utc) !== Date.parse(series.at(-1).captured_at_utc)) {
    throw new Error('Release lock timestamp changed');
  }
  return { firstRecordedAt: current.first_recorded_at_utc, releaseLockedAt: current.release_locked_at_utc };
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

function makeBlueModel(data) {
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
    [24.91, findTotal(26)],
    [30.07, findTotal(68)],
    [33.25, findTotal(95)],
    [35.37, findTotal(305)],
    [36.83, findTotal(461)],
    [38.42, findTotal(663)],
    [40.01, findTotal(878)],
    [41.60, findTotal(984)],
    [42.40, findTotal(1141)],
    [43.10, findTotal(1228)],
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

  const expected = [[0, 0], [24.91, 26], [30.07, 68], [33.25, 95], [35.37, 305],
    [36.83, 461], [38.42, 663], [40.01, 878], [41.60, 984], [42.40, 1141],
    [43.10, 1228], [43.72, 1231], [53.4, 1231]];
  for (const [second, total] of expected) {
    if (Math.round(sampleAt(dataTimeAt(second)).total) !== total) throw new Error(`Timing marker failed at ${second}s`);
  }

  return { points, firstMs, lastMs, schedule, dataTimeAt, screenTimeAt, sampleAt };
}

function makeReferenceModel(reference) {
  const points = reference.samples.map(point => ({ ...point }));

  function sampleAt(second) {
    if (second <= points[0].screen_second) return { ...points[0] };
    if (second >= FINAL_SECOND) return { ...points.at(-1) };
    const right = points.findIndex(point => point.screen_second >= second);
    const a = points[right - 1];
    const b = points[right];
    const u = (second - a.screen_second) / (b.screen_second - a.screen_second);
    return {
      screen_second: second,
      year: lerp(a.year, b.year, u),
      total: lerp(a.total, b.total, u),
    };
  }

  function visibleAt(second) {
    const visible = points.filter(point => point.screen_second <= second);
    const sample = sampleAt(second);
    const last = visible.at(-1);
    if (!last || last.screen_second !== sample.screen_second) visible.push(sample);
    return visible;
  }

  function eventAt(second) {
    return points.filter(point => point.event && point.screen_second <= second).at(-1)?.event || '';
  }

  for (const point of points) {
    const sample = sampleAt(point.screen_second);
    if (Math.round(sample.year) !== point.year || Math.round(sample.total) !== point.total) {
      throw new Error(`Reference timing marker failed at ${point.screen_second}s`);
    }
  }
  return { points, sampleAt, visibleAt, eventAt };
}

function makeFrameRenderer(data, reference, width, height) {
  registerFonts();
  const blueModel = makeBlueModel(data);
  const referenceModel = makeReferenceModel(reference);
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  const sx = width / 1920;
  const sy = height / 1080;
  const S = Math.min(sx, sy);
  const font = (size, family = 'Chrono Sans') => `${Math.round(size * S)}px "${family}"`;
  const chart = { left: 125 * sx, top: 250 * sy, right: 1385 * sx, bottom: 860 * sy };
  const WHITE = '#f4f7f9';
  const BLUE = '#42a5ff';
  const xForReferenceYear = year => lerp(chart.left, chart.right, (year - 1880) / (2026 - 1880));
  const xForBlueTime = ms => lerp(chart.left, chart.right, (ms - blueModel.firstMs) / (blueModel.lastMs - blueModel.firstMs));
  const yFor = value => lerp(chart.bottom, chart.top, value / Y_MAX);

  function fillArea(points, xFor, color) {
    if (!points.length) return;
    const area = ctx.createLinearGradient(0, chart.top, 0, chart.bottom);
    area.addColorStop(0, color);
    area.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.beginPath();
    ctx.moveTo(xFor(points[0]), chart.bottom);
    for (const point of points) ctx.lineTo(xFor(point), yFor(point.total));
    ctx.lineTo(xFor(points.at(-1)), chart.bottom);
    ctx.closePath();
    ctx.fillStyle = area;
    ctx.fill();
  }

  function strokeSeries(points, xFor, color, lineWidth, shadowBlur) {
    if (!points.length) return;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth * S;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.shadowColor = color;
    ctx.shadowBlur = shadowBlur * S;
    ctx.beginPath();
    points.forEach((point, index) => {
      const x = xFor(point);
      const y = yFor(point.total);
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.restore();
  }

  function drawEndpoint(point, xFor, color, radius, glow) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(xFor(point), yFor(point.total), radius * S, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = glow * S;
    ctx.fill();
    ctx.restore();
  }

  function drawFrame(second) {
    const frozen = second >= FINAL_SECOND;
    const displaySecond = frozen ? FINAL_SECOND : Math.max(0, second);
    const referenceSample = referenceModel.sampleAt(displaySecond);
    const referenceVisible = referenceModel.visibleAt(displaySecond);
    const cutoffMs = blueModel.dataTimeAt(displaySecond);
    const blueSample = blueModel.sampleAt(cutoffMs);
    const referenceCounter = Math.round(referenceSample.total);
    const blueCounter = frozen ? data.current.total : Math.round(blueSample.total);
    const year = Math.round(referenceSample.year);
    const blueReveal = lerp(0.30, 1, clamp((displaySecond - 30.07) / (PIVOT_SECOND - 30.07)));

    const blueVisible = [];
    for (let i = 0; i < blueModel.points.length; i += 1) {
      const point = blueModel.points[i];
      if (point.ms <= cutoffMs) blueVisible.push(point);
      else {
        const previous = blueModel.points[i - 1];
        if (previous && cutoffMs > previous.ms) blueVisible.push({ ms: cutoffMs, total: blueSample.total });
        break;
      }
    }
    if (!blueVisible.length) blueVisible.push({ ms: blueModel.firstMs, total: 0 });

    ctx.clearRect(0, 0, width, height);
    const background = ctx.createRadialGradient(1050 * sx, 420 * sy, 80 * S, 1050 * sx, 420 * sy, 1100 * S);
    background.addColorStop(0, '#101820');
    background.addColorStop(0.55, '#070b10');
    background.addColorStop(1, '#020406');
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);

    // Canvas text state persists across frames; reset it before drawing the
    // header so the previous frame's right-aligned source note cannot distort
    // tracked text on the next frame.
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#eef6f8';
    ctx.font = font(42, 'Chrono Sans Bold');
    drawTrackingText(ctx, 'OPEN-PROBLEM RESOLUTIONS — TWO PUBLIC DATASETS', 125 * sx, 94 * sy, 1.8 * S);
    ctx.font = font(16, 'Chrono Mono Bold');
    ctx.fillStyle = WHITE;
    ctx.fillRect(128 * sx, 132 * sy, 48 * sx, 3 * sy);
    ctx.fillText('ATAREH REFERENCE VIDEO · 1880–2026', 190 * sx, 139 * sy);
    ctx.fillStyle = BLUE;
    ctx.fillRect(645 * sx, 132 * sy, 48 * sx, 3 * sy);
    ctx.fillText('TRUERETURING PUBLIC LIBRARY · SEP 13–NOV 29, 2026', 707 * sx, 139 * sy);

    const eventLabel = referenceModel.eventAt(displaySecond);
    if (eventLabel) {
      ctx.fillStyle = '#9aa6ad';
      ctx.font = font(17, 'Chrono Mono');
      ctx.fillText(eventLabel.toUpperCase(), 128 * sx, 211 * sy);
    }

    ctx.strokeStyle = 'rgba(149, 169, 178, 0.14)';
    ctx.lineWidth = Math.max(1, S);
    ctx.fillStyle = '#71808a';
    ctx.font = font(17, 'Chrono Mono');
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let i = 0; i <= 5; i += 1) {
      const value = Math.round((Y_MAX * i) / 5);
      const y = yFor(value);
      ctx.beginPath();
      ctx.moveTo(chart.left, y);
      ctx.lineTo(chart.right, y);
      ctx.stroke();
      ctx.fillText(value.toLocaleString('en-US'), chart.left - 22 * sx, y);
    }

    const ticks = [1880, 1920, 1960, 2000, 2026];
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = WHITE;
    ctx.font = font(16, 'Chrono Mono Bold');
    for (const tick of ticks) {
      const x = xForReferenceYear(tick);
      ctx.beginPath();
      ctx.moveTo(x, chart.top);
      ctx.lineTo(x, chart.bottom);
      ctx.stroke();
      ctx.fillText(String(tick), x, chart.bottom + 18 * sy);
    }

    ctx.fillStyle = BLUE;
    ctx.font = font(15, 'Chrono Mono Bold');
    for (const tick of ticks) {
      const ratio = (tick - 1880) / (2026 - 1880);
      const x = xForReferenceYear(tick);
      const ms = lerp(blueModel.firstMs, blueModel.lastMs, ratio);
      ctx.fillText(formatDate(ms).replace(', 2026', ''), x, chart.bottom + 52 * sy);
    }

    fillArea(referenceVisible, point => xForReferenceYear(point.year), 'rgba(244, 247, 249, 0.09)');
    strokeSeries(referenceVisible, point => xForReferenceYear(point.year), WHITE, 5, 14);
    drawEndpoint(referenceVisible.at(-1), point => xForReferenceYear(point.year), WHITE, 7, 20);

    ctx.save();
    ctx.globalAlpha = blueReveal;
    fillArea(blueVisible, point => xForBlueTime(point.ms), 'rgba(66, 165, 255, 0.06)');
    strokeSeries(blueVisible, point => xForBlueTime(point.ms), BLUE, 6, 26);
    drawEndpoint(blueVisible.at(-1), point => xForBlueTime(point.ms), BLUE, 8, 28);
    ctx.restore();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#82919a';
    ctx.font = font(14, 'Chrono Mono Bold');
    drawTrackingText(ctx, 'YEAR', 1460 * sx, 254 * sy, 1.5 * S);
    ctx.fillStyle = '#eef6f8';
    ctx.font = font(70, 'Chrono Mono Bold');
    ctx.fillText(String(year), 1450 * sx, 338 * sy);

    ctx.fillStyle = '#82919a';
    ctx.font = font(14, 'Chrono Mono Bold');
    drawTrackingText(ctx, 'ATAREH REFERENCE', 1460 * sx, 404 * sy, 1.2 * S);
    ctx.fillStyle = WHITE;
    ctx.font = font(frozen ? 112 : 94, 'Chrono Mono Bold');
    ctx.fillText(String(referenceCounter), 1448 * sx, 510 * sy);
    if (frozen) {
      ctx.fillStyle = '#c7d0d5';
      ctx.font = font(20, 'Chrono Sans Bold');
      ctx.fillText(reference.final_callout, 1460 * sx, 548 * sy);
    }

    ctx.save();
    ctx.globalAlpha = blueReveal;
    ctx.fillStyle = BLUE;
    ctx.font = font(14, 'Chrono Mono Bold');
    drawTrackingText(ctx, 'TRUERETURING', 1460 * sx, 628 * sy, 1.2 * S);
    ctx.font = font(frozen ? 96 : 86, 'Chrono Mono Bold');
    ctx.fillText(blueCounter.toLocaleString('en-US'), 1448 * sx, 736 * sy);
    ctx.restore();

    if (frozen) {
      ctx.fillStyle = BLUE;
      ctx.font = font(20, 'Chrono Sans Bold');
      ctx.fillText('OPEN-PROBLEM CLAIMS', 1460 * sx, 774 * sy);
      ctx.fillStyle = '#a7b4bb';
      ctx.font = font(17, 'Chrono Mono Bold');
      ctx.fillText('721 PROVED · 510 REFUTED', 1460 * sx, 816 * sy);
      ctx.fillStyle = '#82919a';
      ctx.font = font(15, 'Chrono Mono Bold');
      ctx.fillText('LEAN-VERIFIED · PUBLICLY TRACEABLE', 1460 * sx, 852 * sy);
    } else {
      ctx.fillStyle = '#6f7e87';
      ctx.font = font(14, 'Chrono Mono');
      ctx.fillText(formatDate(cutoffMs), 1460 * sx, 774 * sy);
    }

    ctx.fillStyle = '#788791';
    ctx.font = font(18, 'Chrono Sans Bold');
    ctx.textAlign = 'center';
    ctx.fillText('INDEPENDENT DATASETS · SAME COUNT SCALE · DIFFERENT TIME AXES', (chart.left + chart.right) / 2, 997 * sy);
    ctx.fillStyle = '#5f6e77';
    ctx.font = font(15, 'Chrono Sans');
    ctx.fillText('Blue dates record public-library releases, not research completion dates.', (chart.left + chart.right) / 2, 1026 * sy);
    return canvas;
  }

  return { drawFrame, model: blueModel, referenceModel };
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

async function renderVideo(args, data, reference, renderer) {
  await mkdir(path.dirname(args.out), { recursive: true });
  await mkdir(args.keyframes, { recursive: true });
  const audioPath = path.join(path.dirname(args.out), 'growth-opening-audio.wav');
  const audio = synthesizeAudio(renderer.model);
  await writeFile(audioPath, audio.buffer);

  const keyframeHashes = {};
  for (const second of [0, 30, 35.37, 40.01, 41.60, 43.72, 53]) {
    const png = renderer.drawFrame(second).toBuffer('image/png');
    const name = `frame-${String(second).replace('.', 'p').padStart(2, '0')}s.png`;
    await writeFile(path.join(args.keyframes, name), png);
    keyframeHashes[name] = createHash('sha256').update(png).digest('hex');
  }
  if (keyframeHashes['frame-43p72s.png'] !== keyframeHashes['frame-53s.png']) {
    throw new Error('The required final hold is not visually frozen');
  }

  const ffmpeg = spawn(process.env.FFMPEG || 'ffmpeg', [
    '-nostdin', '-v', 'error', '-y',
    '-f', 'image2pipe', '-framerate', String(args.fps), '-c:v', 'mjpeg', '-i', 'pipe:0',
    '-i', audioPath, '-map', '0:v:0', '-map', '1:a:0',
    '-c:v', 'libx264', '-threads', '2', '-preset', 'medium', '-tune', 'stillimage',
    '-crf', '12', '-profile:v', 'high', '-level', '5.1', '-pix_fmt', 'yuv420p',
    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
    '-c:a', 'aac', '-b:a', '192k', '-t', String(DURATION), '-movflags', '+faststart', args.out,
  ], { stdio: ['pipe', 'ignore', 'inherit'] });
  const closed = once(ffmpeg, 'close');
  const frameCount = DURATION * args.fps;
  async function* frames() {
    for (let frame = 0; frame < frameCount; frame += 1) {
      yield renderer.drawFrame(frame / args.fps).toBuffer('image/jpeg', 98);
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
    final_hold_frame_sha256: keyframeHashes['frame-43p72s.png'],
    sources: {
      trureturing: data.source,
      reference_video: {
        url: reference.source_url,
        duration_seconds: reference.duration_seconds,
        scope_label: reference.scope_label,
      },
    },
    different_time_bases: true,
    screen_claim: data.selection.screen_label,
    not_claimed: data.selection.not_claimed,
    current: data.current,
    keyframes: keyframeHashes,
  };
  await writeFile(args.manifest, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  console.log(`${args.out} • ${DURATION}s • ${args.width}x${args.height} • ${args.fps} fps`);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const data = JSON.parse(await readFile(args.data, 'utf8'));
  const reference = JSON.parse(await readFile(args.reference, 'utf8'));
  const audit = validateData(data);
  validateReference(reference);
  console.log(`Data valid: ${data.current.total} = ${data.current.proved} proved + ${data.current.refuted} refuted; first recorded ${audit.firstRecordedAt}; release locked ${audit.releaseLockedAt}`);
  console.log(`Reference valid: ${reference.samples.length} checkpoints; final ${reference.samples.at(-1).total} at ${FINAL_SECOND}s`);
  const renderer = makeFrameRenderer(data, reference, args.width, args.height);
  if (args.validateOnly) return;
  await renderVideo(args, data, reference, renderer);
}

await main();
