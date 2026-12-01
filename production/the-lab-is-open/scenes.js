/* Review pictures. The shared engine supplies the canvas, timed voices and captions. */
'use strict';
FILM.hud = false;
FILM.cinemaSubtitles = true;
const reviewInk = '#F4F5F7';
const reviewBlue = '#96B9FF';

function reviewText(text, x, y, size, color, width, weight = 600) {
  let top = y;
  for (const line of wrap(text, size, F.raj, weight, width)) {
    txt(line, x, top, {size, fam: F.raj, w: weight, c: color, base: 'top'});
    top += size * 1.10;
  }
  return top;
}

function label(text, x, y, size = 22) {
  txt(text, x, y, {size, fam: F.mono, w: 600, c: reviewBlue, ls: 1.5});
}

function room(S, card) {
  let cut = card.shots[0];
  for (const next of card.shots) {
    if (S.u >= lineAt(S, next.line).s) cut = next;
  }
  const start = cut.line ? lineAt(S, cut.line).s : 0;
  plate(cut.image, {x: 0, y: 0, w: W, h: H}, {
    zoomFrom: 1, zoomTo: 1.035, p: clamp((S.u - start) / 8), vignette: 0.05
  });
  const shade = ctx.createLinearGradient(0, H * 0.50, 0, H);
  shade.addColorStop(0, 'rgba(5,11,25,0)');
  shade.addColorStop(0.66, 'rgba(5,11,25,0.70)');
  shade.addColorStop(1, 'rgba(5,11,25,0.94)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, W, H);
  label('CHRONOAI   /   CHRONO-METAVERSE', 98, 768, 20);
  reviewText(cut.label, 94, 790, 90, reviewInk, 1600, 700);
}

function drawReview(S, id) {
  const card = DATA.data.cards[id];
  frameBarHeight = 25;
  if (card.kind === 'venue') {
    room(S, card);
    return;
  }
  ctx.fillStyle = '#0B1222';
  ctx.fillRect(0, 0, W, H);
  if (card.shots && card.shots.length) {
    const cut = card.shots.filter(s => S.u >= lineAt(S, s.line).s).at(-1) || card.shots[0];
    plate(cut.image, {x: 780, y: 0, w: 1140, h: H}, {p: S.p, zoomTo: 1.035, vignette: 0});
    const blend = ctx.createLinearGradient(620, 0, 1300, 0);
    blend.addColorStop(0, '#0B1222');
    blend.addColorStop(1, 'rgba(11,18,34,0)');
    ctx.fillStyle = blend;
    ctx.fillRect(615, 0, 685, H);
  }
  label('THE LAB IS OPEN.   /   CHRONOAI', 98, 113);
  label(card.name.toUpperCase(), 100, 301, 25);
  let headline = card.headline;
  if (card.kind === 'count') {
    // A count within one labeled snapshot; this animation does not invent a historical time series.
    const finish = lineAt(S, Math.max(1, S.L.length - 2)).s;
    const progress = clamp((S.u - 1) / Math.max(1, finish - 1));
    headline = Math.round(card.headline.replaceAll(',', '') * progress).toLocaleString('en-US');
  }
  if (card.kind === 'bound') {
    const current = S.L.filter(l => S.u >= l.s).length;
    headline = current >= 6 ? 'At least 9 moves.' : current >= 4 ? '36 ÷ 4' : '8 moves?';
  }
  const width = card.shots?.length ? 830 : 1570;
  const size = card.kind === 'count' ? 230 : card.kind === 'bound' ? 142 : card.shots?.length ? 82 : 116;
  const next = reviewText(headline, 92, 345, size, reviewInk, width, 700);
  reviewText(card.detail, 100, Math.max(next + 24, 605), 36, '#C4D1E4', width, 500);
}
