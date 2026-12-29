/* =====================================================================
   FRONT DOOR  -  the title scene, and the shared look of panels,
   buttons and headings that every other screen inherits
   ===================================================================== */

const isHex = c => typeof c === 'string' && c[0] === '#' && c.length === 7;

/* a board in a wooden frame */
function framedPanel(x, y, w, h, fill, border) {
  const plain = !border || border === '#f5d67b', edge = plain ? '#9c6d3f' : border, big = w > 150 && h > 80, lit = isHex(edge) ? shadeHex(edge, 34) : edge, low = isHex(edge) ? shadeHex(edge, -52) : edge, b = big ? 4 : 2;
  if (big) { ctx.fillStyle = 'rgba(20,10,8,.3)'; ctx.fillRect(x + 3, y + 4, w, h); }
  ctx.fillStyle = fill || 'rgba(36,24,34,.95)'; ctx.fillRect(x + b, y + b, w - b * 2, h - b * 2);
  ctx.fillStyle = edge; ctx.fillRect(x + 1, y, w - 2, b); ctx.fillRect(x + 1, y + h - b, w - 2, b); ctx.fillRect(x, y + 1, b, h - 2); ctx.fillRect(x + w - b, y + 1, b, h - 2);
  ctx.fillStyle = lit; ctx.fillRect(x + 1, y, w - 2, 1); ctx.fillRect(x, y + 1, 1, h - 2);
  ctx.fillStyle = low; ctx.fillRect(x + 1, y + h - 1, w - 2, 1); ctx.fillRect(x + w - 1, y + 1, 1, h - 2);
  if (!big) return;
  ctx.fillRect(x + b, y + b, w - b * 2, 1); ctx.fillRect(x + b, y + b, 1, h - b * 2);         // the frame stands proud of the board
  grain(x + 6, y + .8, w - 12, 2.6, low, 5); grain(x + 6, y + h - 3.4, w - 12, 2.6, low, 9);
  for (const [cx, cy] of [[x + 2, y + 2], [x + w - 2, y + 2], [x + 2, y + h - 2], [x + w - 2, y + h - 2]]) { ctx.fillStyle = '#2e1c10'; ctx.fillRect(cx - .8, cy - .8, 1.8, 1.8); }
}

/* a few short strokes along a board, always the same for the same board */
function grain(x, y, w, h, col, seed) {
  ctx.fillStyle = col;
  for (let i = 0, n = Math.round(w / 15); i < n; i++) { const l = 5 + hash2(i, seed + 2) * 13; ctx.fillRect(x + hash2(i, seed) * Math.max(0, w - l), y + hash2(i, seed + 1) * (h - .7), Math.min(l, w), .7); }
}

/* a painted plank: grain, two nails, a worn edge; it lifts a little when chosen */
const PAINT = { '#5b3fa0': '#6d4a7c', '#3d3660': '#5d5148', '#2f7a57': '#4c7a48', '#b77900': '#a9782e', '#e0364f': '#b9473a', '#6b3fc0': '#6d4a7c' };
function buttonFace(x, y, w, h, base, hot, off) {
  const col = off ? '#4b4744' : PAINT[base] || (isHex(base) ? base : '#6d4a7c'), up = hot && !off, tone = n => shadeHex(col, n + (up ? 18 : 0)); if (up) y--;
  const seed = Math.round(w * 3 + x * 7 + y) % 97, c = tone(0), dark = shadeHex(col, -44);
  ctx.fillStyle = 'rgba(20,10,8,.38)'; ctx.fillRect(x + 1, y + 2 + (up ? 1 : 0), w, h);
  ctx.fillStyle = up ? '#fff3d6' : dark; ctx.fillRect(x + 1, y, w - 2, h); ctx.fillRect(x, y + 1, w, h - 2);
  ctx.fillStyle = c; ctx.fillRect(x + 1.5, y + 1.5, w - 3, h - 3);
  ctx.fillStyle = tone(24); ctx.fillRect(x + 1.5, y + 1.5, w - 3, 1); ctx.fillStyle = tone(-22); ctx.fillRect(x + 1.5, y + h - 3, w - 3, 1.5);
  if (w > 30) {
    grain(x + 5, y + 4, w - 10, h - 9, tone(-13), seed); grain(x + 5, y + 4, w - 10, h - 9, tone(9), seed + 31);
    if (h > 14) for (const nx of [x + 4.5, x + w - 5.5]) { ctx.fillStyle = tone(-40); ctx.fillRect(nx, y + h / 2 - .6, 1.6, 1.6); ctx.fillStyle = tone(40); ctx.fillRect(nx, y + h / 2 - .6, .7, .7); }
  }
}

/* headings: warm paint with a brown edge */
function heading(str, x, y, size) {
  ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(2, size * .17); ctx.strokeStyle = '#3a2016'; ctx.strokeText(str, x, y + 1); ctx.strokeText(str, x, y);
  ctx.fillStyle = '#ffe3a0'; ctx.fillText(str, x, y);
}

/* ---------- the title scene: first light over the lands ---------- */
const MORNING = {                                         // by day: first light over whichever land comes next
  grass:   { id: 91, sky: ['#5b9bd6', '#93c5e6', '#d9e6dc', '#ffe6bf'], orb: [.76, 74, 17], day: 1, crisp: .45 },
  savanna: { id: 92, sky: ['#5f93c4', '#a9c3cf', '#f3d3a2', '#ffc681'], orb: [.76, 84, 20], day: 1, crisp: .45 },
  forest:  { id: 93, sky: ['#4d8f9a', '#8dbfae', '#d5e4b4', '#fff0c4'], orb: [.76, 70, 16], day: 1, crisp: .45, wash: ['#7fae8c', .18] },
  ice:     { id: 94, sky: ['#4f86c6', '#8fbbe2', '#cfe2ee', '#fdeedd'], orb: [.76, 78, 15], day: 1, crisp: .45 },
  desert:  { id: 95, sky: ['#4f93c0', '#9cc6cc', '#f4dcae', '#ffcd8c'], orb: [.76, 80, 19], day: 1, crisp: .45 }
};

const sceneCache = {};

function branchSprite(key) {                              // leaves leaning in at the edge of the view
  if (sceneCache['br' + key]) return sceneCache['br' + key];
  const R = 4, c = document.createElement('canvas'); c.width = 190 * R; c.height = 120 * R; const g = c.getContext('2d'); g.scale(R, R);
  const p = { grass: ['#17452f', '#23663a', '#3a8a45', '#86bf5c'], forest: ['#0e332d', '#17503f', '#2a7250', '#63ab6a'], savanna: ['#3c3a18', '#5d5a22', '#8a8430', '#c4b64e'], desert: ['#1b5234', '#2b7a48', '#4ca05a', '#a4d27a'], ice: ['#7fb6de', '#b4dcf4', '#e4f5ff', '#ffffff'] }[key];
  if (key === 'ice') { for (let i = 0; i < 17; i++) { const x = i * 10, h = 14 + hash2(i, 5) * 40 * (1 - i / 20); poly(g, [[x, 0], [x + 10, 0], [x + 5, h]], p[1]); poly(g, [[x, 0], [x + 4, 0], [x + 5, h]], p[3]); } g.fillStyle = '#fff'; g.fillRect(0, 0, 176, 5); }
  else if (key === 'desert') { for (let k = 0; k < 7; k++) for (const [w, col, o] of [[9, p[0], 0], [5, p[1], -1], [1.4, p[3], -2]]) { const a = .05 + k * .2; g.strokeStyle = col; g.lineWidth = w * (1 - k * .06); g.lineCap = 'round'; g.beginPath(); g.moveTo(-6, 4); g.quadraticCurveTo(Math.cos(a) * 80, Math.sin(a) * 34 - 6 + o, Math.cos(a) * 150, Math.sin(a) * 96 + 14 + o); g.stroke(); } }
  else { g.strokeStyle = '#3a2418'; g.lineCap = 'round'; for (const [w, x, y] of [[7, 80, 20], [4, 130, 26], [3, 60, 54]]) { g.lineWidth = w; g.beginPath(); g.moveTo(-6, -2); g.quadraticCurveTo(x * .5, 2, x, y); g.stroke(); } for (const [x, y, rx, ry, s] of [[10, 12, 44, 30, 3], [62, 18, 36, 22, 9], [108, 22, 30, 17, 5], [36, 48, 30, 18, 12], [146, 28, 20, 11, 7]]) foliage(g, x, y, rx, ry, p, s); }
  return (sceneCache['br' + key] = c);
}

/* The view walks along with everyone.  Whatever stands on the land slides back with it: the road at walking pace, the
   meadow slower the farther off it is, and the hills slowest of all.  Only those who walk stay with the view. */
const WALK = 30, paradeX = (i, t) => ((t * 9 + i * 98) % PARADE_LOOP + PARADE_LOOP) % PARADE_LOOP - 260;      // the herd is a little quicker than Orion
function drawHomeMeadow(t) {
  const span = VW + 340, go = (x, y) => ((x - t * WALK * clamp(.34 + (y - 208) / 36 * .5, .34, .86)) % span + span) % span - OX - 170;
  for (const [name, x, y, k] of [['oak', 60, 210, .4], ['oak', 300, 210, .36], ['cottage', 520, 210, .5], ['oak', 590, 210, .44], ['oak', 742, 210, .38]]) {
    const X = go(x, y); disc(ctx, X, y + 1, 58 * k, 5 * k, 'rgba(24,60,30,.26)'); drawPiece(name, X, y, k); if (name === 'cottage') chimneySmoke(X + 38 * k, y - 137 * k, t);
  }
  for (let i = 0; i < 150; i++) {                          // drifts of one colour, thicker at the heart
    const drift = i % 10, u = hash2(i, 611) + hash2(i, 612) - 1, y = 214 + hash2(drift, 614) * 17 + (hash2(i, 615) - .5) * 15, x = go((drift + hash2(drift, 613) * .8) * span / 10 + u * 44, 214 + hash2(drift, 614) * 17), near = (y - 206) / 36, r = .7 + near * .9, sw = Math.sin(t * 1.6 + x * .06) * near * .8, col = ['#ffffff', '#ffe066', '#ff9cc0', '#ffffff', '#b9a2f5', '#ffb45c'][drift % 6];
    ctx.fillStyle = '#4c8a3c'; ctx.fillRect(x - .3, y - r, .7, r * 2.6); ctx.fillStyle = col; ctx.fillRect(x + sw - r * 1.5, y - r * 1.5, r * 3, r); ctx.fillRect(x + sw - r * .5, y - r * 2.5, r, r * 3); ctx.fillStyle = drift % 6 === 1 ? '#e8923a' : '#ffcf4d'; ctx.fillRect(x + sw - r * .5, y - r * 1.5, r, r);
  }
}

/* the title's distance is painted while the studio's name is still up, so that nothing halts on the way in */
function warmTitle() {
  if (G.screen !== 'logo') return; let i = 0; while (i < 4 && biomeUnlocked(i + 1)) i++; const b = BIOMES[i], light = MORNING[b.key] || MORNING.grass;
  warming = true; try { prepareScenery(b.key, light, light.id); } catch (e) { /* it will be painted when it is needed */ } warming = false;
}
setTimeout(warmTitle, 1700);

function drawTitleScene(b, t) {
  const light = MORNING[b.key] || MORNING.grass, scene = Object.assign({}, b, { light });
  drawBackground(scene, t * WALK, 0, t);
  if (b.key === 'grass') drawHomeMeadow(t);
  /* the road home, with everyone on it */
  const gy = 244; layBand(b, t * WALK, -OX, W + OX + 1, gy, H + OY);
  const tufts = front => { for (let i = 0; i < 64; i++) { if (i % 2 === (front ? 0 : 1)) continue; const x = (((i + hash2(i, 21)) / 64 * (VW + 24) - t * WALK) % (VW + 24) + VW + 24) % (VW + 24) - OX - 12, h = (front ? 7 : 5) + hash2(i, 22) * 6, s = Math.sin(t * 1.7 + i * .4) * 1.6, y = front ? gy + 5 : gy + 1; for (const d of [-2, 0, 2]) poly(ctx, [[x + d - 1, y], [x + d * 1.6 + s, y - h + Math.abs(d)], [x + d + 1, y]], front ? b.topDark : b.top); if (!front && i % 7 === 1 && b.key !== 'ice' && b.key !== 'desert') { ctx.fillStyle = b.topDark; ctx.fillRect(x + s * .6, y - h - 2, 1, h); for (let k = 0; k < 5; k++) disc(ctx, x + s + Math.cos(k * 1.257) * 2, y - h - 3 + Math.sin(k * 1.257) * 2, 1.5, 1.5, ['#ff8fb4', '#ffe45c', '#fff'][i % 3]); disc(ctx, x + s, y - h - 3, 1.2, 1.2, '#ffb52e'); } } };
  tufts(false);
  ['rabbit', 'squirrel', 'cheetah', 'elephant', 'bear', 'penguin', 'camel', 'lion', 'wolf', 'giraffe'].forEach((k, i) => {
    const x = paradeX(i, t), hop = Math.abs(Math.sin(t * 7 + i * 1.3)) * 1.6;
    castFlat(k, x, 247 - hop, 1.6, false, t + i, true, 247); drawAnimal(k, x, 247 - hop, 1.6, false, t + i, 'free', true);
  });
  /* Orion and Juniper lead the way, a step nearer to us */
  const cx = 62 - OX * .6, by = 248.5, bob = Math.abs(Math.sin(t * 7)) * 1.2;
  castFlat('lynx', cx - 30, by - bob, 1.7, false, t, true, by); drawJuniper(cx - 30, by - bob, 1.7, false, t + .3, 'free', true);
  castFlat('orion', cx, by - bob, 1.7, false, t, true, by); drawSprite(orionSprites[walkPose(t * 9)], cx, by - bob, 1.7, false);
  tufts(true);
  const br = branchSprite(b.key), sway = Math.sin(t * .7) * .018;
  for (const d of [1, -1]) { ctx.save(); ctx.translate(d > 0 ? -OX : -OX + VW, -OY); ctx.scale(d * .74, .74); ctx.rotate(sway * d - .05); ctx.globalAlpha = .96; ctx.drawImage(br, -10, -8, 190, 120); ctx.restore(); }
  drawAmbient(b, t);
}

/* ---------- the name, lettered by hand with a slanted brush ----------
   each letter is a few strokes; x, y from the baseline, y up is negative */
const ring = (x, y, rx, ry) => Array.from({ length: 13 }, (_, i) => { const a = -1.9 - i / 12 * TAU * 1.01, w = 1 + Math.sin(i * 2.1 + rx) * .025; return [x + Math.cos(a) * rx * w, y + Math.sin(a) * ry * w]; });
const LETTERS = {
  O: [34, ring(15.5, -15.5, 13.5, 15.5)],
  r: [16, [[2.5, -20], [3.6, -10], [3, 0]], [[3.4, -11], [6.5, -17.5], [10.5, -20], [13.5, -18]]],
  i: [9, [[2.6, -19.5], [3.4, -10], [3.2, -.4]]],
  o: [22.5, ring(9.8, -9.8, 8.4, 9.8)],
  n: [23, [[2.4, -20], [3.4, -10], [3, 0]], [[3.4, -12], [7, -18], [12, -20], [15.6, -16], [16, -8], [16.6, 0]]],
  "'": [8.5, [[3.4, -33], [4.2, -30], [2.4, -25.5]]],
  s: [17.5, [[13, -16.4], [9.6, -19.8], [4.6, -18.6], [3.2, -14.4], [7, -11], [11.8, -8.2], [12.6, -3.6], [8.4, -.2], [2, -2.6]]],
  d: [26, ring(9.8, -9.6, 8.2, 9.6), [[18.6, -33], [18.8, -16], [18.4, -4], [20.8, 0]]],
  y: [22.5, [[2.4, -19.6], [3.6, -9], [8, -4.4], [13.4, -7], [16.6, -13]], [[17.2, -20], [16.8, -6], [14.4, 5], [8.4, 9.4], [2.6, 7]]],
  e: [20.5, [[3.4, -9], [10, -10.4], [15.6, -13.4], [13, -19], [7.2, -18.6], [2.6, -11.4], [4.4, -3], [10, -.2], [16.6, -4]]],
  ' ': [13]
};
const BOB = [0, 1.2, -.6, .5, -.9, 0, .8, 0, -.4, .9, -.5, .7, -.8, .4, -.2];

function smoothPath(pts) {                                 // a gentle curve through every point
  const out = [], at = i => pts[clamp(i, 0, pts.length - 1)];
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 14; k++) {
    const t = k / 14, f = j => { const [a, b, c, d] = [at(i - 1)[j], at(i)[j], at(i + 1)[j], at(i + 2)[j]]; return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); };
    out.push([f(0), f(1)]);
  }
  out.push(at(pts.length - 1));
  return out;
}

function nameArt() {
  if (sceneCache.name) return sceneCache.name;
  const word = "Orion's Odyssey", S = 1.12, R = 6, wide = [...word].reduce((n, ch) => n + LETTERS[ch][0], 0) - 3;
  const c = document.createElement('canvas'); c.width = 380 * R; c.height = 74 * R; const g = c.getContext('2d'); g.scale(R, R); g.translate(190 - wide * S / 2, 48); g.scale(S, S);
  const paths = []; let x = 0;
  [...word].forEach((ch, i) => { const [adv, ...strokes] = LETTERS[ch], lift = BOB[i] - Math.sin((x + adv / 2) / wide * Math.PI) * 4; for (const st of strokes) paths.push(smoothPath(st).map(([a, b]) => [x + a, b + lift])); if (ch === 'i') paths.dot = [x + 3, -28.6 + lift]; x += adv; });
  const star = (r, dy) => { g.beginPath(); for (let k = 0; k < 10; k++) { const a = -1.45 + k * Math.PI / 5, q = k % 2 ? r * .5 : r; g.lineTo(paths.dot[0] + Math.cos(a) * q, paths.dot[1] + dy + Math.sin(a) * q); } g.closePath(); g.fill(); };
  const brush = (grow, col, dy) => {                       // stamp the nib along every stroke
    g.fillStyle = col;
    for (const p of paths) p.forEach(([a, b], i) => { const u = i / (p.length - 1), press = .82 + .18 * Math.sin(Math.min(1, u * 1.15) * Math.PI); for (let k = 0; k < 3; k++) { const n = p[Math.min(i + 1, p.length - 1)], ax = a + (n[0] - a) * k / 3, ay = b + (n[1] - b) * k / 3; g.beginPath(); g.ellipse(ax, ay + dy, 3.9 * press + grow, 2 * press + grow, -.62, 0, TAU); g.fill(); } });
    star(5.2 + grow * 1.5, dy);
  };
  brush(2.6, 'rgba(30,18,14,.35)', 3.6); brush(2.3, '#4a2a1a', 1.2); brush(2.3, '#4a2a1a', 0);
  brush(.35, '#c98e4b', .9); brush(0, '#fff2d2', 0);
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(214,150,80,.20)';                     // dry-brush marks in the paint
  for (let i = 0; i < 260; i++) { const l = 3 + hash2(i, 41) * 9; g.save(); g.translate(hash2(i, 42) * wide, -36 + hash2(i, 43) * 48); g.rotate(-.62); g.fillRect(0, 0, l, .32); g.restore(); }
  return (sceneCache.name = c);
}

function sprig(x, y, d) { if (d < 0) { ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1); sprig(0, 0, 1); ctx.restore(); return; }                                  // a small leafy twig either side of the studio line
  ctx.strokeStyle = '#4a2a1a'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + d * 13, y - 2.5, x + d * 27, y + 1.5); ctx.stroke();
  for (let i = 0; i < 6; i++) { const u = .22 + i * .15, lx = x + d * 27 * u, ly = y - Math.sin(u * 3) * 1.4, up = i % 2 ? 1 : -1; ctx.save(); ctx.translate(lx, ly); ctx.rotate(d * (.5) * up + (d < 0 ? Math.PI : 0)); ctx.fillStyle = '#2f4f26'; ctx.beginPath(); ctx.ellipse(3.6, up * 1.6, 4.1, 2.1, up * .3, 0, TAU); ctx.fill(); ctx.fillStyle = i % 3 ? '#7fae4a' : '#a5c860'; ctx.beginPath(); ctx.ellipse(3.6, up * 1.6, 3.3, 1.4, up * .3, 0, TAU); ctx.fill(); ctx.restore(); }
}

function drawLogotype() {
  const k = easeOut(clamp(G.screenTime * 1.6, 0, 1)), str = 'A TL Studios adventure', cy = 90;
  ctx.save(); ctx.globalAlpha = k;
  ctx.drawImage(nameArt(), W / 2 - 190, 14 + (1 - k) * -5, 380, 74);
  ctx.font = 'bold 9.5px "Trebuchet MS", Verdana, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  const m = ctx.measureText(str), left = m.actualBoundingBoxLeft, right = m.actualBoundingBoxRight, half = (left + right) / 2, x = W / 2 - half + left, y = cy + 3.4;   // centred by its ink, not its box
  ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = '#4a2a1a'; ctx.strokeText(str, x, y); ctx.fillStyle = '#fff2d2'; ctx.fillText(str, x, y);
  sprig(W / 2 - half - 8, cy, -1); sprig(W / 2 + half + 8, cy, 1);
  ctx.restore();
}
