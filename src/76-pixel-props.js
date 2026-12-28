/* =====================================================================
   76  PIXEL PROPS  -  whatever people made or left behind, and everything
   of Juniper's, is drawn in squares like the rest of the cast.
   Also: Orion's star, and what a hyena's laugh looks like.
   ===================================================================== */
let propPad = null;
/* draws into a small picture where one square is one pixel, gives it a dark outline, and sets it down enlarged */
function inPixels(x, y, L, U, w, h, cell, draw, ink = '#24161c') {
  const W1 = Math.ceil(w / cell) + 2, H1 = Math.ceil(h / cell) + 2; if (W1 < 3 || H1 < 3) return; if (!propPad) { propPad = document.createElement('canvas'); propPad.width = propPad.height = 8; propPad.g = propPad.getContext('2d', { willReadFrequently: true }); }
  const c = propPad, g = c.g; if (c.width < W1 || c.height < H1) { c.width = Math.max(c.width, W1); c.height = Math.max(c.height, H1); }
  const x0 = Math.round((x + L) / cell) * cell - cell, y0 = Math.round((y + U) / cell) * cell - cell, main = ctx, dim = main.globalAlpha; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W1, H1); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.save(); g.setTransform(1 / cell, 0, 0, 1 / cell, -x0 / cell, -y0 / cell); ctx = g; try { draw(); } finally { ctx = main; g.restore(); }
  const pic = g.getImageData(0, 0, W1, H1), d = pic.data, n = W1 * H1, solid = new Uint8Array(n), k = parseInt(ink.slice(1), 16);
  for (let i = 0; i < n; i++) { const a = d[i * 4 + 3]; solid[i] = a > 104 ? 1 : 0; if (solid[i]) { d[i * 4 + 3] = 255; for (let q = 0; q < 3; q++) d[i * 4 + q] = Math.min(255, Math.round(d[i * 4 + q] / 17) * 17); } else d[i * 4 + 3] = 0; }
  for (let i = 0; i < n; i++) if (!solid[i]) { const X = i % W1; if (X > 0 && solid[i - 1] || X < W1 - 1 && solid[i + 1] || i >= W1 && solid[i - W1] || i < n - W1 && solid[i + W1]) { d[i * 4] = k >> 16; d[i * 4 + 1] = k >> 8 & 255; d[i * 4 + 2] = k & 255; d[i * 4 + 3] = 255; } }
  g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(pic, 0, 0); main.save(); main.globalAlpha = dim; main.imageSmoothingEnabled = false; main.drawImage(c, 0, 0, W1, H1, x0, y0, W1 * cell, H1 * cell); main.restore();
}

/* ---------- things people made ---------- */
const PROP_CELL = 1;
function drawNet__pixels(previous, x, y, w, h) { inPixels(x, y, -5, -h * 1.25 - 3, w + 10, h * 1.25 + 7, PROP_CELL, () => previous(x, y, w, h)); }
function drawFence__pixels(previous, x, y, n) { inPixels(x, y, -6, -24, n * 9 + 12, 28, PROP_CELL, () => previous(x, y, n)); }
function drawCage__pixels(previous, x, y) { inPixels(x, y, -16, -28, 42, 32, PROP_CELL, () => previous(x, y)); }
function drawStump__pixels(previous, x, y) { inPixels(x, y, -16, -17, 36, 20, PROP_CELL, () => previous(x, y)); }
function drawNetHeap__pixels(previous, x, y, s) { inPixels(x, y, -26 * s, -14 * s, 52 * s, 18 * s, PROP_CELL * 1.2, () => previous(x, y, s)); }
function drawHarpoons__pixels(previous, x, y) { inPixels(x, y, -26, -44, 62, 50, PROP_CELL, () => previous(x, y)); }
function drawDiggings__pixels(previous, x, y) { inPixels(x, y, -26, -40, 66, 46, PROP_CELL, () => previous(x, y)); }
function drawCrate__pixels(previous, c, a, front) { const o = a.on && c.actors[a.on], w = (a.w || (o ? Math.max(bodyShape(o).half * 1.32 + 8, 26) : 32)) + 44, h = 170; inPixels(a.x, a.y, -w, -h, w * 2, h + 12, 1.2, () => previous(c, a, front)); }
function drawSnare__pixels(previous, c, a, front) { if (a.a <= 0) return; const o = c.actors[a.on], from = a.thrown || [o.x + 120, o.y - 90], x0 = Math.min(o.x, from[0]) - 90, x1 = Math.max(o.x, from[0]) + 90, y0 = Math.min(o.y - 130, from[1] - 60); inPixels(0, 0, x0, y0, x1 - x0, o.y + 24 - y0, 1.2, () => previous(c, a, front)); }

/* ---------- Juniper's collar: red leather with a stitched edge, a buckle, and a gold bell that swings ---------- */
const COLLAR_ROWS = ['....DDDDDDD....', '..DDRRRRRRRDD..', '.DRRrrrrrrrRRD.', '.DRrD.....DrRD.', 'DRrD.......DrRD', 'DRr.........rRD', 'DRr.........rRD', 'DRr........BBBB', 'DRr........B..B', 'DRrD.......BBBB', '.DRrD.....DrRD.', '.DRRrDDDDDrRRD.', '..DRsRsRsRsRD..', '...DDRRRRRDD...', '.....DDDDD.....'];
const BELL_ROWS = ['...gg...', '..gyyg..', '.gywyyg.', '.gywyyg.', '.gyyyyg.', 'gyyyyyyg', 'gggggggg', '...kk...'];
const COLLAR_INK = { D: '#6e1326', R: '#e0364f', r: '#a81f3c', s: '#ffc9d2', B: '#e6e1ee', g: '#8a5a12', y: '#ffcf4a', w: '#fff6c8', k: '#4a3208' }; let collarArt = null;
function drawPixelCollar(x, y, swing, cell = 1.2) {         // (x, y) is the top of the loop
  if (!collarArt) collarArt = [rasterize(COLLAR_ROWS, COLLAR_INK), rasterize(BELL_ROWS, COLLAR_INK)]; const [a, b] = collarArt; ctx.save(); ctx.imageSmoothingEnabled = false; const lean = Math.round(swing * 5) * cell * .5;
  ctx.drawImage(b, x - b.width * cell / 2 + lean, y + (a.height - 1.4) * cell, b.width * cell, b.height * cell); ctx.drawImage(a, x - a.width * cell / 2, y, a.width * cell, a.height * cell); ctx.restore();
}
{
  const px = (key, L, U, w, h, cell = 1.2) => { const old = TRAIL_PROPS[key]; if (old) TRAIL_PROPS[key] = function (a, T, x, y, s) { inPixels(x, y, L, U, w, h, cell, () => old.call(this, a, T, x, y, s)); }; };
  const post = TRAIL_PROPS.gatepost; TRAIL_PROPS.gatepost = (a, T, x, y) => { inPixels(x, y, -112, -74, 230, 80, 1.2, () => post(Object.assign({}, a, { grow: 1 }), T, x, y)); if (a.grow !== undefined && a.grow >= 1) return; const sw = Math.sin(T * 2.6) * .7 + Math.sin(T * 5.3) * .3; drawPixelCollar(x + 1, y - 68, sw); if (Math.sin(T * 2.6) > .93) fourPoint(x + 5, y - 44, 5, '#fff7c4'); };
  TRAIL_PROPS.tag = (a, T, x, y) => { drawPixelCollar(x, y - 26, Math.sin(T * 1.7) * .4); if (Math.sin(T * 2.3) > .8) fourPoint(x + 6, y - 6, 6, '#fffbe0'); };
  px('bramble', -122, -96, 244, 102); px('bough', -44, -190, 250, 200); px('gate', -100, -80, 200, 86); px('well', -50, -100, 100, 112); px('nest', -30, -22, 70, 34); px('dig', -46, -24, 140, 38); px('eggs', -48, -24, 98, 40); px('peel', -14, -14, 28, 22);
}
function drawProp__pixels(previous, a, T) {
  if (a.kind === 'collar') return drawPixelCollar(a.x, a.y - 26, 0); if (a.kind === 'bell') { if (!collarArt) drawPixelCollar(-999, -999, 0); ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(collarArt[1], a.x - 5, a.y - 10, 10, 10); ctx.restore(); return; }
  previous(a, T);
}
/* worn: a strap that follows the neck, one square high and shaded, and a bell with a light in it */
function wornCollar(cell) { cell(9, 7.8, '#8a1a32', 2, 1.4); cell(9, 7.8, '#e0364f', 2, .8); cell(11, 8.2, '#8a1a32', 2, 1.4); cell(11, 8.2, '#ff5a70', 2, .8); cell(13, 8.8, '#8a1a32', 1, 1.4); cell(13, 8.8, '#e0364f', 1, .8); cell(11.7, 9.6, '#7a5200', 2.2, 2.2); cell(11.9, 9.6, '#ffcf4a', 1.8, 1.8); cell(12, 9.7, '#fff6c8', .7, .7); cell(12.4, 11.3, '#4a3208', .8, .5); }

/* ---------- the star on Orion's chest: a small eight-pointed star with a white heart.  In a level it stays the plain little cross ---------- */
const EMBLEM = ['.....y.....', '.....y.....', '..o..y..o..', '...oyyyo...', '...yywyy...', 'yyyywwwyyyy', '...yywyy...', '...oyyyo...', '..o..y..o..', '.....y.....', '.....y.....'];
function emblemAt(cells, w, h) {                            // where the cross is, on any sprite that wears it
  const at = (x, y) => cells[y * w + x]; for (let y = 10; y < Math.min(h - 2, 18); y++) for (let x = 2; x < w - 2; x++) { const c = at(x, y), t = at(x - 1, y - 1); if (c && t && c !== t && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([i, j]) => at(x + i, y + j) === c) && [[1, 1], [-1, 1], [1, -1]].every(([i, j]) => at(x + i, y + j) !== c)) return { x, y, c, t }; } return null;
}
function paintEmblem(e, cell, put) {                        // put(x, y, colour) works in thirds of a square
  for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) put((e.x + i) * 3 + a, (e.y + j) * 3 + b, e.t);
  const ink = { y: e.c, w: '#ffffff', o: mixHex(e.c, '#e08a2c', .45) }; EMBLEM.forEach((r, j) => [...r].forEach((q, i) => { if (q !== '.') put(e.x * 3 + 1 + i - 5, e.y * 3 + 1 + j - 5, ink[q]); }));
}
function bigHero__emblem(previous, spr) { const set = fineArt.get(spr), had = set && set.big, c = previous(spr); if (had) return c; const e = emblemAt(hexCells(spr), spr.width, spr.height); if (e) { const g = c.getContext('2d'); paintEmblem(e, 9, (x, y, col) => { g.fillStyle = col; g.fillRect(x * 3, y * 3, 3, 3); }); } return c; }
function finePerson__emblem(previous, spr, face) {
  const c = previous(spr, face); if (c.starred || !(spr.hero || face && FACES[face.who])) return c; c.starred = true; const e = emblemAt(hexCells(spr), spr.width, spr.height); if (!e) return c; const g = c.getContext('2d');
  paintEmblem(e, 3, (x, y, col) => { g.fillStyle = col; g.fillRect(x + FPAD, y + FPAD, 1, 1); }); return c;
}

/* ---------- the laugh: a gust of sound in broken arcs, and then it hops from one to the next ---------- */
function soundArc(x, y, r, dir, half, col, size) {         // one curved bar of sound, in squares, with a dark edge so that it shows on any sky
  const n = Math.max(3, Math.ceil(r * half * 2 / (size * .8))), spots = []; for (let i = 0; i <= n; i++) { const a = (i / n - .5) * 2 * half; spots.push([Math.round((x + dir * Math.cos(a) * r) / size) * size, Math.round((y + Math.sin(a) * r) / size) * size]); }
  ctx.fillStyle = '#5a2c0c'; for (const [a, b] of spots) ctx.fillRect(a - 1, b - 1, size + 2, size + 2); ctx.fillStyle = col; for (const [a, b] of spots) ctx.fillRect(a, b, size, size);
}
function hyenaLaughArt(f, q) { for (const d of [1, -1]) for (let n = 0; n < 3; n++) { const k = clamp(q * 1.45 - n * .2, 0, 1); if (k <= 0 || k >= 1) continue; ctx.save(); ctx.globalAlpha *= Math.min(1, (1 - k) * 2) * (d > 0 ? 1 : .6); soundArc(d * 6, -13, 12 + easeOut(k) * (d > 0 ? 88 : 54), d, .36, n % 2 ? '#fff3c4' : '#ffb84a', 3); ctx.restore(); } }
let hops = [];
const LAUGH_REACH = 210;
function laughSpreads(e, n) {                              // from this one to the nearest two who are still serious
  if (n >= 6) return; const near = G.enemies.filter(o => o !== e && o.hittable() && !o.toLaugh && Math.hypot(o.x - e.x, (o.y - e.y) * 1.4) < LAUGH_REACH).sort((a, b) => Math.abs(a.x - e.x) - Math.abs(b.x - e.x)).slice(0, 2);
  for (const o of near) { o.toLaugh = true; hops.push({ x: e.x + e.w / 2, y: e.y + 2, o, n: n + 1, t: 0, dur: clamp(Math.hypot(o.x - e.x, o.y - e.y) / 190, .3, 1), trail: [] }); } if (near.length) Sound.cry('hyena', .3, 1 + n * .08);
}
function hopSpot(h) { const k = clamp(h.t / h.dur, 0, 1), tx = h.o.x + h.o.w / 2, ty = h.o.y + 2, leaps = Math.max(1, Math.round(Math.abs(tx - h.x) / 70)), lift = Math.abs(Math.sin(k * Math.PI * leaps)) * 22; return [lerp(h.x, tx, k), lerp(h.y, ty, k) - lift - 4]; }
function hopTick(dt) {
  if (hops.level !== G.level) { hops = []; hops.level = G.level; }
  for (const h of hops) { h.t += dt; const [x, y] = hopSpot(h); h.trail.push([x, y]); if (h.trail.length > 26) h.trail.shift(); if (h.t < h.dur) continue; h.done = true; const o = h.o; o.toLaugh = false; if (!o.hittable()) continue; o.takeHit('song', Math.sign(o.x - h.x) || 1); if (o.state === 'dazed') { o.laugh = { t: 0, n: h.n }; o.giggle = 2.2; FX.ring(o.x + o.w / 2, o.y + 6, 24, '#ffd98a'); floatText(o.x + o.w / 2, o.y - 18, 'x' + (h.n + 1), '#ffe08a'); } }
  const keep = hops.level; hops = hops.filter(h => !h.done && !h.o.dead); hops.level = keep;
  for (const e of G.enemies) if (e.giggle > 0) e.giggle -= dt;
}
function drawHops() {
  for (const h of hops) { h.trail.forEach(([x, y], i) => { if (i % 3) return; const s = i > 16 ? 3 : 2, q = h.trail.length; ctx.save(); ctx.globalAlpha *= clamp((i + 4) / q, 0, 1); ctx.fillStyle = '#5a2c0c'; ctx.fillRect(Math.round(x) - 2, Math.round(y) - 2, s + 2, s + 2); ctx.fillStyle = i % 2 ? '#fff3c4' : '#ffb84a'; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, s, s); ctx.restore(); }); const [x, y] = hopSpot(h), d = Math.sign(h.o.x - h.x) || 1; softGlow(x, y, 22, '#ffcf6a', .7); for (let i = 0; i < 3; i++) soundArc(x - d * 10, y, 5 + i * 6, d, .75, i === 1 ? '#fff3c4' : '#ffb84a', 2); }
  for (const e of G.enemies) if (e.giggle > 0 && !e.dead) { const x = e.x + e.w / 2, y = e.y + 4, k = G.time * 2.6 % 1; ctx.save(); ctx.globalAlpha *= clamp(e.giggle, 0, 1) * (1 - k); for (const d of [-1, 1]) soundArc(x, y, 12 + k * 10, d, .5, '#ffd98a', 2); ctx.restore(); }
}
