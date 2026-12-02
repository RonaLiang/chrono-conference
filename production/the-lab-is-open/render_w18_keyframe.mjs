import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createCanvas, loadImage } from '@napi-rs/canvas';

const here = path.dirname(fileURLToPath(import.meta.url));
const source = path.join(here, 'assets', '3-meeting.jpg');
const output = process.argv[2] || path.join(here, 'assets', 'generated', 'w18-keyframe.png');
const width = 1280;
const height = 720;
const outerCount = 17;
const totalVertices = outerCount + 1;

if (totalVertices !== 18) throw new Error(`Expected 18 vertices, received ${totalVertices}`);

const canvas = createCanvas(width, height);
const ctx = canvas.getContext('2d');
const image = await loadImage(source);

const scale = Math.max(width / image.width, height / image.height);
const drawWidth = image.width * scale;
const drawHeight = image.height * scale;
ctx.drawImage(image, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);

ctx.fillStyle = 'rgba(2, 7, 16, 0.88)';
ctx.fillRect(0, 0, width, height);

const roomGlow = ctx.createRadialGradient(640, 390, 20, 640, 390, 520);
roomGlow.addColorStop(0, 'rgba(22, 90, 160, 0.20)');
roomGlow.addColorStop(0.55, 'rgba(6, 22, 45, 0.10)');
roomGlow.addColorStop(1, 'rgba(0, 0, 0, 0.45)');
ctx.fillStyle = roomGlow;
ctx.fillRect(0, 0, width, height);

// The source venue capture contains a small Chinese annotation over the sofa.
// Preserve the physical room while removing that production-only label.
const labelMask = ctx.createRadialGradient(240, 345, 8, 240, 345, 105);
labelMask.addColorStop(0, 'rgba(2, 7, 16, 0.98)');
labelMask.addColorStop(0.55, 'rgba(2, 7, 16, 0.90)');
labelMask.addColorStop(1, 'rgba(2, 7, 16, 0)');
ctx.fillStyle = labelMask;
ctx.fillRect(130, 280, 220, 130);

const cx = 640;
const cy = 420;
const rx = 290;
const ry = 122;

ctx.save();
ctx.shadowColor = 'rgba(38, 151, 255, 0.36)';
ctx.shadowBlur = 38;
ctx.beginPath();
ctx.ellipse(cx, cy + 25, rx + 88, ry + 67, 0, 0, Math.PI * 2);
ctx.fillStyle = 'rgba(5, 12, 24, 0.94)';
ctx.fill();
ctx.restore();

ctx.beginPath();
ctx.ellipse(cx, cy + 25, rx + 88, ry + 67, 0, 0, Math.PI * 2);
ctx.strokeStyle = 'rgba(70, 169, 255, 0.35)';
ctx.lineWidth = 2;
ctx.stroke();

const points = Array.from({ length: outerCount }, (_, index) => {
  const angle = -Math.PI / 2 + (index * Math.PI * 2) / outerCount;
  return {
    x: cx + Math.cos(angle) * rx,
    y: cy + Math.sin(angle) * ry,
  };
});

ctx.lineCap = 'round';
ctx.lineJoin = 'round';
ctx.strokeStyle = 'rgba(87, 173, 255, 0.34)';
ctx.lineWidth = 2.4;
for (let index = 0; index < outerCount; index += 1) {
  const current = points[index];
  const next = points[(index + 1) % outerCount];
  ctx.beginPath();
  ctx.moveTo(current.x, current.y);
  ctx.lineTo(next.x, next.y);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(current.x, current.y);
  ctx.stroke();
}

function drawNode(x, y, radius, center = false) {
  ctx.save();
  ctx.shadowColor = center ? 'rgba(60, 166, 255, 0.95)' : 'rgba(205, 231, 255, 0.80)';
  ctx.shadowBlur = center ? 30 : 18;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = center ? '#309CFF' : '#F5FAFF';
  ctx.fill();
  ctx.restore();

  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = center ? '#91CEFF' : '#8EC8F6';
  ctx.lineWidth = 2;
  ctx.stroke();
}

for (const point of points) drawNode(point.x, point.y, 9);
drawNode(cx, cy, 15, true);

const vignette = ctx.createRadialGradient(width / 2, height / 2, 220, width / 2, height / 2, 760);
vignette.addColorStop(0, 'rgba(0,0,0,0)');
vignette.addColorStop(1, 'rgba(0,0,0,0.62)');
ctx.fillStyle = vignette;
ctx.fillRect(0, 0, width, height);

fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, canvas.toBuffer('image/png'));
console.log(JSON.stringify({ output, width, height, outerCount, totalVertices }, null, 2));
