/* =====================================================================
   FINISH  -  Orion's walk, the look of the power-ups, and the item icons:
   everything drawn in the same chunky pixels as the animals
   ===================================================================== */

/* ---------- eight steps to a stride: the legs swing, the body stays level ---------- */
const WALK_ARMS = [
  ['rrrtttgttttt....', 'rrrttgggtttts...', 'rr.tttgtttt.s...', '...tttttttt.....', '...oooooooo.....'],
  ['rrrtttgtttt.....', 'rrrttgggtttt....', 'rr.tttgtttts....', 'r..tttttttt.....', '...oooooooo.....'],
  ['rrrtttgtttt.....', 'rrsttgggttt.....', 'rrstttgtttt.....', 'r..tttttttt.....', '...oooooooo.....']
];
/* where a foot is through one stride: down in front, back under him along the ground, then up behind and through */
const STEP_X = [4, 1.6, -.9, -3.4, -4.4, -2.6, .6, 3.4], STEP_Y = [0, 0, 0, 0, 1, 2, 2, 1];
function walkLegs(frame) {
  const g = Array.from({ length: 7 }, () => Array(16).fill('.')), put = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < 16 && y >= 0 && y < 7) g[y][x] = c; };
  for (const [f, hip, leg, shoe] of [[(frame + 4) % 8, 4, 'P', 'K'], [frame, 6, 'p', 'k']]) {      // the far leg first, a shade darker
    const ankle = 5 - STEP_Y[f], foot = hip + STEP_X[f] * (f > 3 ? .9 : 1), bend = [.3, .5, .3, .2, .8, 2, 2.4, 1.2][f];
    for (let r = 0; r < ankle; r++) { const u = r / 5, x = hip + (foot - hip) * u + Math.sin(Math.min(1, r / ankle) * Math.PI) * bend; for (let i = 0; i < 3; i++) put(x + i, r, leg); }
    if (f === 4 || f === 5) { for (let i = 0; i < 2; i++) for (let k = 0; k < 2; k++) put(foot + i, ankle + k, shoe); put(foot + 2, ankle + 1, shoe); put(foot - 1, ankle, shoe); }      // pushing off: the heel is up
    else { for (let i = 0; i < 3; i++) put(foot + i, ankle, shoe); for (let i = 0; i < 4; i++) put(foot + i, ankle + 1, shoe); }
  }
  for (let i = 3; i < 11; i++) g[0][i] = 'p';
  return g.map(r => r.join(''));
}
ORION_COLORS.P = shadeHex(ORION_COLORS.p, -12); ORION_COLORS.K = shadeHex(ORION_COLORS.k, -26);
for (let i = 0; i < 8; i++) {
  const pose = 'walk' + i;
  ORION_POSES[pose] = WALK_ARMS[[2, 2, 1, 0, 0, 0, 1, 2][i]].concat(walkLegs(i));
  SKIN_POSES.push(pose); orionSprites[pose] = rasterize(ORION_TOP.concat(ORION_POSES[pose]), ORION_COLORS); orionSprites[pose].hero = true;
}
const walkPose = steps => 'walk' + (Math.floor(steps) % 8 + 8) % 8;
const STRIDE = 34;                                          // pixels to a full stride, so the feet never skate

function strideOf(p) {
  const d = Math.abs(p.x - (p.strideX === undefined ? p.x : p.strideX)); p.strideX = p.x;
  if (d < 14) p.stride = (p.stride || 0) + d;
  return p.stride / STRIDE * 8;
}

/* the view moves in whole pixels, in step with Orion: rounded apart, the two shiver against each other */
function viewAt() {
  const p = G.player, c = G.cam; if (!p) return [Math.round(c.x), Math.round(c.y)];
  const px = p.x + p.w / 2, py = p.y + p.h, near = Math.abs(c.vy - c.y) < .8 && c.vy !== undefined;
  /* up and down the view only moves when it has really moved a pixel: tied to a jumping Orion it flickered between two rows */
  c.vy = p.riding ? Math.round(py) - Math.round(py - c.y) : near ? c.vy : Math.round(c.y);
  return [Math.round(px) - Math.round(px - c.x), c.vy];
}

/* ---------- item icons ---------- */
const ICON_PAL = { o: '#2b1433', y: '#ffc21a', Y: '#d98a10', l: '#fff3b0', g: '#58b83e', G: '#2f7a2c', h: '#b8ec7a', b: '#3fb4e8', B: '#1f7fb8', c: '#c4f3ff', w: '#ffffff', p: '#ff8df2', P: '#a95cf0', r: '#e63950', R: '#a81f3c', q: '#ff93a0', n: '#8a5a34', N: '#5c3a20', t: '#d9a35b', a: '#ff9f1c' };
const ICONS = {
  speed: ['.....oo..oo..', '....oggoogho.', '...oghggggo..', '....oogGoo...', '...oooNooo...', '..oyyyNyyyo..', '.oyllyyyyyYo.', '.oylyyyyyyYo.', '.oyyyyyyyYYo.', '.oyyyyyyyYYo.', '..oyyyyYYYo..', '...oYYYYYo...', '....ooooo....'],
  shield: ['..ooooooooo..', '.occccccccbo.', '.ocbbbbbbbBo.', '.ocbwbwbwbBo.', '.ocbwbwbwbBo.', '.ocbbbbbbbBo.', '.ocbbwwwbbBo.', '.ocbwwwwwbBo.', '..obbwwwbBo..', '..obbbbbBBo..', '...obbbBBo...', '....obBBo....', '.....ooo.....'],
  star: ['.........ooo.', '.......ooppo.', '.....ooPppo..', '....oPPppPo..', '...ooPppPo...', '..oyyoPPo....', '.ooylyooo....', 'oyyllllyyo...', '.oylwwlyo....', '..ollllyo....', '..oylyyyo....', '.oyyooyyYo...', '.ooo..oooo...'],
  daze: ['...oo........', '..oyyo.......', '.oylwyo..oo..', 'oyyllyyooppo.', '.oyyyyoopwppo', '..oyyo..oppo.', '...oo.oo.oo..', '.....obbo....', '....obcwbo...', '...obbccbbo..', '....obbbbo...', '.....obbo....', '......oo.....'],
  heart: ['..ooo...ooo..', '.orrro.orrro.', 'orqqrroorrrRo', 'orqwqrrrrrrRo', 'orqqrrrrrrrRo', 'orrrrrrrrrRRo', '.orrrrrrrRRo.', '..orrrrrRRo..', '...orrrRRo...', '....orRRo....', '.....oRo.....', '......o......', '.............'],
  magnet: ['...ooo.ooo...', '..ohggoggho..', '.ohgggogggGo.', '.ogggggggggo.', '..ogggggggo..', '...oogggoo...', '..ogggggggo..', '.ogggggggggo.', '.oggggogggGo.', '..oGgGooGGo..', '...ooo.oGoo..', '........oGo..', '.........oo..'],
  boots: ['.............', '..ooooo......', '..olllo......', '..oaaao......', '..oaaao......', '..oayao......', '..oaaao......', '..oaaaooo....', '..oaaaaaaoo..', '..oaaaaaaaao.', '.oYYYYYYYYYYo', '.oNNNNNNNNNNo', '..oooooooooo.'],
  cloak: ['....ooooo....', '...oyyyyyo...', '..oghgygggo..', '..oghgggggo..', '.oghggGgggGo.', '.oghggGgggGo.', '.oghggGgggGo.', 'oghgggGgggGGo', 'oghggGggGgGGo', 'oghggGggGgGGo', 'ohgggGggGggGo', 'oogogoogogoo.', '..o.o..o.o...'],
  scarf: ['..ooooooo....', '.orqrrrrRo...', 'orqrooorrRo..', 'orro...orRo..', 'orrRooorrRo..', '.oyyyyyyyoo..', '..oorrrrrrRo.', '....oorrrrRo.', '......oyyyYo.', '......orrrRo.', '......orrrRo.', '......oyyyYo.', '......o.o.oo.'],
  soles: ['.....oooo....', '...oottttoo..', '..ottllttttO.', '..otltttnttO.', '..ottttnnttO.', '..ottnnnnttO.', '..oottnnttoO.', '...ottttttO..', '...ottttttO..', '...otltttO...', '...otltttO...', '....ottto....', '.....ooo.....']
};
ICON_PAL.O = ICON_PAL.o;
const iconSprites = {};
function drawItemIcon(kind, x, y) { const s = iconSprites[kind] || (iconSprites[kind] = rasterize(ICONS[kind], ICON_PAL)); drawSprite(s, x, y + 8, 1.25, false); }

/* ---------- power-ups as you wear them ---------- */
const SPARK = ['...l...', '...l...', '..lwl..', 'llwwwll', '..lwl..', '...l...', '...l...'], LEAF = ['...cc.', '..cwbo', '.cwbbo', 'cwbbBo', 'cbbBo.', '.oBo..', '.oo...'];
const sparkBits = {};
function bit(name, rows, pal) { return sparkBits[name] || (sparkBits[name] = rasterize(rows, Object.assign({}, ICON_PAL, pal))); }

/* where he has just been: the trail is made of this */
function trailOf(p) {
  const T0 = p.trail = p.trail || [];
  if (!T0.length || G.time - T0[0].at > .028) { T0.unshift({ x: p.x + p.w / 2, y: p.y + p.h, at: G.time, dir: p.dir, air: !p.onGround, step: p.stride || 0 }); if (T0.length > 16) T0.pop(); }
  return T0;
}

function drawBehindPowers(p) {
  const trail = trailOf(p), cx = p.x + p.w / 2, cy = p.y + p.h / 2, comet = p.starTime > 0, fast = p.speedTime > 0;
  if (fast && Math.abs(p.vx) > 40) {                       // Speed Berry: golden after-images and air tearing past
    for (const i of [9, 6, 3]) {
      const q = trail[i]; if (!q || Math.abs(q.x - cx) > 90) continue;
      ctx.globalAlpha = .42 - i * .035;
      if (p.form) { if (p.form !== 'owl') drawAnimal(p.form, q.x, q.y + 1, 1.25, q.dir < 0, p.t - i * .03, 'free', true); }
      else drawSprite(orionSprites[q.air ? 'jump' : walkPose(q.step / STRIDE * 8)], q.x + q.dir, q.y + 1, 1, q.dir < 0);
    }
    ctx.globalAlpha = 1;
    const back = -Math.sign(p.vx);
    for (let i = 0; i < 5; i++) { const u = (G.time * 3.2 + i * .37) % 1, y = p.y + 1 + (i * 5 + 2) % (p.h - 1); ctx.fillStyle = i % 2 ? '#fff3b0' : '#ffc21a'; ctx.globalAlpha = 1 - u; ctx.fillRect(Math.round(cx + back * (10 + u * 26)) - (back < 0 ? 12 - u * 6 : 0), Math.round(y), 12 - u * 6, 1); }
    ctx.globalAlpha = 1;
    if (p.onGround) for (let i = 0; i < 3; i++) { const u = (G.time * 2.6 + i / 3) % 1; ctx.globalAlpha = 1 - u; ctx.fillStyle = '#ffe08a'; const s = u < .5 ? 3 : 2; ctx.fillRect(Math.round(cx + back * (6 + u * 18)), Math.round(p.y + p.h - 2 - u * 9 - i), s, s); } ctx.globalAlpha = 1;
  }
  if (comet) {                                             // Comet Dust: he is the head of a comet, and this is its tail
    const ending = p.starTime < 2 && Math.floor(G.time * 9) % 2 && !DevTools.invincible, still = Math.hypot(p.vx, p.vy) < 40;
    softGlow(cx, cy, 30, '#ffd6f6', ending ? .25 : .6);
    if (!ending) for (const [w, col] of [[11, '#8a3fe0'], [8, '#ff7be4'], [5, '#ffd36b'], [2.5, '#fffbe0']]) for (let i = 14; i >= 0; i--) {
      const u = i / 15, q = still ? { x: cx + Math.sin(G.time * 5 + i * .7) * 3 * u, y: cy + 8 - i * 2.6 } : trail[i] && { x: trail[i].x, y: trail[i].y - p.h / 2 + Math.sin(G.time * 9 + i) * 2 * u }; if (!q || Math.abs(q.x - cx) > 120) continue;
      const r = w * (1 - u) * (still ? .8 : 1); if (r > .7) disc(ctx, q.x, q.y, r, r, col);
    }
  }
  if (p.shield) drawShieldLeaves(p, false);
}

/* Spirit Shield: three leaves of light circling him. They go behind him and come round in front. */
function drawShieldLeaves(p, front) {
  const cx = p.x + p.w / 2, cy = p.y + p.h / 2 + 1, leaf = bit('leaf', LEAF, { o: '#1b5d92' });
  for (let i = 0; i < 3; i++) {
    const a = G.time * 2.3 + i * TAU / 3, z = Math.sin(a); if (z > 0 !== front) continue;
    const x = cx + Math.cos(a) * 19, y = cy + z * 5 + Math.sin(G.time * 4 + i) * 1.2 + 5;
    ctx.globalAlpha = front ? 1 : .6; drawSprite(leaf, x, y, front ? 1.6 : 1.25, Math.cos(a) < 0);
    for (let k = 1; k < 4; k++) { const b = a - k * .2; ctx.globalAlpha = (front ? .7 : .35) * (1 - k / 4); ctx.fillStyle = '#c4f3ff'; ctx.fillRect(Math.round(cx + Math.cos(b) * 19), Math.round(cy + Math.sin(b) * 5), 2, 2); }
  }
  ctx.globalAlpha = 1;
}

function drawBeforePowers(p) {
  const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
  if (p.shield) drawShieldLeaves(p, true);
  if (p.starTime > 0) for (let i = 0; i < 4; i++) {        // sparks thrown off the front
    const u = (G.time * 1.5 + i / 4) % 1, a = i * 2.1 + Math.floor(G.time * 1.5 + i / 4) * 1.7; if (u > .7) continue;
    drawSprite(bit('spark', SPARK), cx + Math.cos(a) * (9 + u * 14), cy + Math.sin(a) * (9 + u * 12) + 4, u < .35 ? 1 : .6, false);
  }
  const w = p.powerPop; if (w && G.time - w.at < .5) {     // the moment one is used
    const u = (G.time - w.at) / .5; ctx.globalAlpha = 1 - u;
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + u, r = 8 + easeOut(u) * 30; ctx.fillStyle = w.cols[i % w.cols.length]; const s = 4 - u * 2; ctx.fillRect(Math.round(cx + Math.cos(a) * r - s / 2), Math.round(cy + Math.sin(a) * r - s / 2), s, s); }
    ctx.globalAlpha = 1; drawItemIcon(w.kind, cx, p.y - 34 - easeOut(u) * 8);
  }
}
const POWER_TONES = { speed: ['#ffc21a', '#fff3b0', '#58b83e'], shield: ['#3fb4e8', '#c4f3ff', '#ffffff'], star: ['#ff8df2', '#ffe45c', '#a95cf0'] };

function useItem__pop(previous, kind) {
  const had = Save.items[kind]; previous(kind);
  if (Save.items[kind] < had) G.player.powerPop = { kind, at: G.time, cols: POWER_TONES[kind] };
}
function shieldBreaks(p) {                                 // the leaves take the blow and scatter
  p.powerPop = { kind: 'shield', at: G.time, cols: POWER_TONES.shield };
  burst(p.x + p.w / 2, p.y + p.h / 2, '#c4f3ff', 14, 150); burst(p.x + p.w / 2, p.y + p.h / 2, '#3fb4e8', 10, 110);
}

/* ---------- Umbra, in the same pixels as everyone else ---------- */
const UMBRA_PX = 1.25, UMBRA_W = 116, UMBRA_H = 104;
let umbraCanvas = null;
const umbraShots = {};

function pixelUmbra(o) {
  const step = Math.floor(o.t * 10), key = [step, o.phase, !!o.pure, Math.round((o.look || 0) * 3), Math.round((o.hurt || 0) * 8), Math.round((o.roar || 0) * 5)].join();
  const slot = o.shade ? 'shade' : 'beast', was = umbraShots[slot]; if (was && was.key === key) return was.c;
  if (!umbraCanvas) umbraCanvas = document.createElement('canvas');
  umbraCanvas.width = UMBRA_W; umbraCanvas.height = UMBRA_H;
  const g = umbraCanvas.getContext('2d', { willReadFrequently: true });
  g.translate(UMBRA_W / 2, UMBRA_H - 4); g.scale(1 / UMBRA_PX, 1 / UMBRA_PX); g.lineCap = 'round'; g.lineJoin = 'round';
  paintUmbra(g, Object.assign({}, o, { t: step / 10, look: Math.round((o.look || 0) * 3) / 3 }));
  const im = g.getImageData(0, 0, UMBRA_W, UMBRA_H), d = im.data, on = new Uint8Array(UMBRA_W * UMBRA_H);
  for (let i = 0; i < on.length; i++) { on[i] = d[i * 4 + 3] > 120 ? 1 : 0; d[i * 4 + 3] = on[i] * 255; for (let k = 0; k < 3; k++) d[i * 4 + k] = Math.round(d[i * 4 + k] / 22) * 22; }
  for (let i = 0; i < on.length; i++) if (!on[i] && (on[i - 1] || on[i + 1] || on[i - UMBRA_W] || on[i + UMBRA_W])) { d[i * 4] = o.pure ? 92 : 20; d[i * 4 + 1] = o.pure ? 60 : 8; d[i * 4 + 2] = o.pure ? 40 : 34; d[i * 4 + 3] = 255; }
  const c = was ? was.c : document.createElement('canvas'); c.width = UMBRA_W; c.height = UMBRA_H; c.getContext('2d').putImageData(im, 0, 0);
  umbraShots[slot] = { key, c }; return c;
}

const TINES = [[[3, 0], [9, -8], [12, -18], [10, -27]], [[9, -8], [17, -12], [21, -20]], [[12, -18], [19, -24]]];
function paintUmbra(g, o) {
  const t = o.t, ph = o.phase, pure = !!o.pure, roar = clamp(o.roar || 0, 0, 1), look = clamp(o.look || 0, -1, 1), rise = Math.sin(t * 1.6) * 1.3;
  const tint = pure ? '#ffd86b' : UMBRA_TINT[ph], cloak = pure ? '#a07fb0' : '#34195a', fold = pure ? '#c4a2cc' : '#532c86', deep = pure ? '#7d5f92' : '#210f3c';
  if (ph === 1 && !pure) for (const d of [-1, 1]) for (let i = 4; i >= 0; i--) {                // wings of a few broad feathers
    const a = -.85 + i * .4, len = 58 - i * 6, x = d * 12, y = -44 + rise, ex = x + d * Math.cos(a) * len, ey = y + Math.sin(a) * len + Math.sin(t * 3.4) * 7 * (1 - i / 6);
    poly(g, [[x, y - 5], [lerp(x, ex, .65), lerp(y, ey, .65) - 7], [ex, ey], [lerp(x, ex, .6), lerp(y, ey, .6) + 6], [x, y + 9]], i % 2 ? '#26407e' : '#345ba6');
  }
  for (const d of [-1, 1]) {                                // arms, sleeves and claws
    const sw = Math.sin(t * 1.4 + d) * 2, hx = d * (28 + roar * 13), hy = -16 - roar * 26 + sw;
    g.strokeStyle = deep; g.lineWidth = 12; g.beginPath(); g.moveTo(d * 13, -40 + rise); g.quadraticCurveTo(d * (27 + roar * 5), -34 - roar * 8, hx, hy); g.stroke();
    g.strokeStyle = cloak; g.lineWidth = 7; g.beginPath(); g.moveTo(d * 13, -40 + rise); g.quadraticCurveTo(d * (27 + roar * 5), -34 - roar * 8, hx, hy); g.stroke();
    g.strokeStyle = pure ? '#f2dcae' : '#b8a4c4'; g.lineWidth = 3; for (let k = -1; k < 2; k++) { const a = Math.PI / 2 - d * k * .5 - d * roar * .9; g.beginPath(); g.moveTo(hx, hy + 3); g.lineTo(hx + Math.cos(a) * 9, hy + 3 + Math.sin(a) * 9); g.stroke(); }
  }
  const hem = []; for (let i = 0; i <= 8; i++) hem.push([lerp(30 + roar * 4, -30 - roar * 4, i / 8), (i % 2 ? 2 : -5) + Math.sin(t * 2.2 + i * 1.3) * 2]);
  const body = () => { g.beginPath(); g.moveTo(-9, -52 + rise); g.bezierCurveTo(-22, -46 + rise, -21, -26, hem[8][0], hem[8][1]); for (let i = 8; i >= 0; i--) g.lineTo(hem[i][0], hem[i][1]); g.bezierCurveTo(21, -26, 22, -46 + rise, 9, -52 + rise); g.closePath(); };
  body(); g.fillStyle = cloak; g.fill(); g.save(); body(); g.clip();
  for (const [x, c, w] of [[-19, deep, 8], [19, deep, 8], [-8, fold, 5], [9, fold, 5]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x * .5, -50); g.quadraticCurveTo(x * .9, -26, x * 1.4 + Math.sin(t * 1.5 + x) * 2, 6); g.stroke(); }
  g.fillStyle = tint; g.globalAlpha = .5; g.fillRect(-40, -7, 80, 3); g.globalAlpha = 1; g.restore();
  for (let i = 0; i < 7; i++) { const u = i / 6 * 2 - 1, x = u * 17, y = -45 + rise + Math.abs(u) * 6; poly(g, [[x - 5, y - 4], [x + 5, y - 4], [x + u * 3, y + 9]], pure ? (i % 2 ? '#8fb46a' : '#a9cc7c') : i % 2 ? '#3d5a3a' : '#2c4430'); }   // a collar of old forest leaves
  if (ph === 0 && !pure) for (const [i, x, y, w] of [[0, -18, -40, 11], [1, 18, -40, 11], [2, 0, -22, 12]]) {
    const yy = y + rise; poly(g, [[x - w, yy], [x - w * .55, yy - 8], [x + w * .55, yy - 8], [x + w, yy], [x + w * .5, yy + 9], [x - w * .5, yy + 9]], '#5c5878'); poly(g, [[x - w * .8, yy - 1], [x - w * .45, yy - 6], [x + w * .45, yy - 6], [x + w * .8, yy - 1]], '#8f8bb0');
    g.strokeStyle = '#ff8df2'; g.lineWidth = 2; for (let k = 0; k < Math.round((o.hurt || 0) * 8); k++) if (k % 3 === i) { const cx = x - 5 + k * 1.6; g.beginPath(); g.moveTo(cx, yy - 6); g.lineTo(cx + 3, yy); g.lineTo(cx, yy + 7); g.stroke(); }
  }
  if (ph === 3 && !pure) for (let i = 0; i < 9; i++) {       // the Stampede: dust and horn, a mane that never lies still
    const a = Math.PI * (.95 + i / 8 * 1.1), r = 27 + Math.sin(t * 7 + i * 1.9) * 3, x = Math.cos(a) * 15, y = -46 + rise + Math.sin(a) * 8; poly(g, [[x - 5, y + 5], [Math.cos(a) * r, -46 + rise + Math.sin(a) * r * .8], [x + 5, y + 5]], i % 2 ? '#a8481c' : '#e08a34');
  }
  if (ph === 4 && !pure) for (const [x, y, w, h] of [[-21, -36, 7, 20], [21, -36, 7, 20], [-13, -42, 6, 15], [13, -42, 6, 15], [0, -14, 9, 16]]) {      // the Long Cold: ice growing out of it
    poly(g, [[x - w, y + rise + 4], [x + (x > 0 ? 5 : x < 0 ? -5 : 0), y + rise - h], [x + w, y + rise + 4]], '#4a9cc8'); poly(g, [[x - w * .5, y + rise + 3], [x + (x > 0 ? 5 : x < 0 ? -5 : 0), y + rise - h], [x + w * .1, y + rise + 3]], '#d4f4ff');
  }
  if (ph === 5 && !pure) for (const [x, y, w] of [[0, -40, 17], [0, -30, 20], [0, -20, 22]]) {           // the Burrow: plated like something that lives in the ground
    const yy = y + rise; poly(g, [[-w, yy], [-w * .7, yy - 7], [w * .7, yy - 7], [w, yy], [w * .8, yy + 4], [-w * .8, yy + 4]], '#7a5220'); poly(g, [[-w * .86, yy - 1], [-w * .62, yy - 6], [w * .62, yy - 6], [w * .86, yy - 1]], '#c08a3a'); g.fillStyle = '#e8bf6e'; g.fillRect(-w * .5, yy - 5, w, 1.6);
  }
  if (ph === 2 && !pure) {
    const b = 1 + Math.pow(Math.abs(Math.sin(t * 5)), 6) * .25, y = -27 + rise; poly(g, [[-5, -44], [5, -44], [13, -27], [5, -8], [-5, -8], [-13, -27]], '#4a0a34');
    poly(g, [[0, y - 12 * b], [9 * b, y - 1], [0, y + 11 * b], [-9 * b, y - 1]], '#ff4fd8'); poly(g, [[0, y - 12 * b], [9 * b, y - 1], [0, y + 1]], '#ffb0f0'); poly(g, [[0, y - 7], [0, y + 1], [-5, y - 1]], '#ffffff');
  }
  /* a big head, as everyone here has: hood, antlers, mask */
  const bone = pure ? '#fff4d6' : '#f0e6dc', bone2 = pure ? '#e3c890' : '#b9a3b6', horn = pure ? '#c99a5a' : '#8a6248', horn2 = pure ? '#e6c084' : '#b0845e';
  g.save(); g.translate(look * 4, -63 + rise - roar * 2); g.rotate(look * .06);
  for (const d of [-1, 1]) for (const [w, c, ox] of [[5, horn, 0], [2, horn2, -.8]]) { g.strokeStyle = c; TINES.forEach((br, k) => { g.lineWidth = w * (k ? .8 : 1); g.beginPath(); br.forEach(([x, y], i) => i ? g.lineTo(d * (x + 5) + ox, y - 11) : g.moveTo(d * (x + 5) + ox, y - 11)); g.stroke(); }); }
  poly(g, [[-17, -7], [-9, -18], [9, -18], [17, -7], [17, 9], [9, 20], [-9, 20], [-17, 9]], deep);
  if (roar > .15) { g.fillStyle = '#0a0212'; g.fillRect(-6, 13, 12, 4 + roar * 6); poly(g, [[-6, 15 + roar * 6], [6, 15 + roar * 6], [4, 21 + roar * 6], [-4, 21 + roar * 6]], bone2); }
  poly(g, [[-12, -13], [-5, -16], [5, -16], [12, -13], [13, 0], [8, 6], [6, 17], [0, 20], [-6, 17], [-8, 6], [-13, 0]], bone2);
  poly(g, [[-11, -13], [-5, -15], [5, -15], [10, -13], [10, -1], [5, 5], [4, 15], [0, 18], [-5, 15], [-7, 5], [-11, -1]], bone);
  g.fillStyle = bone2; g.fillRect(-1, -13, 2, 6); g.fillStyle = '#3a2036'; g.fillRect(-4, 11, 2.6, 3); g.fillRect(1.6, 11, 2.6, 3);
  const shut = Math.sin(t * .9) > .985;
  for (const d of [-1, 1]) {
    if (pure) { g.strokeStyle = '#8a5a2c'; g.lineWidth = 2; g.beginPath(); g.arc(d * 6, -3, 3, .1, Math.PI - .1); g.stroke(); continue; }
    poly(g, [[d * 2, -1], [d * 3, -6], [d * 11, -9], [d * 11, 0], [d * 6, 3]], '#1c0a28');
    if (!shut) { g.fillStyle = '#ff2bd6'; g.fillRect(d * 6.4 - 2.6 + look, -4.6, 5.2, 4); g.fillStyle = '#ffffff'; g.fillRect(d * 6.4 - 1.2 + look, -4.6, 2.4, 2); }      // the same eyes as every animal in its shadow
  }
  g.restore();
}

function drawUmbraBeast(cx, gy, s, o) {
  const pure = !!o.pure, tint = pure ? '#ffd86b' : UMBRA_TINT[o.phase], sx = s * (1 + (o.squash || 0)), sy = s * (1 - (o.squash || 0));
  if (!o.shade) { softGlow(cx, gy - 38 * s, 64 * s, tint, .34 + (o.roar || 0) * .25); disc(ctx, cx, gy, 32 * s, 3.4 * s, 'rgba(8,2,18,.4)'); }
  ctx.save(); ctx.translate(Math.round(cx), Math.round(gy)); ctx.scale(sx * UMBRA_PX, sy * UMBRA_PX); ctx.imageSmoothingEnabled = false;
  ctx.drawImage(pixelUmbra(o), -UMBRA_W / 2, -(UMBRA_H - 4)); ctx.restore();
  if (o.phase === 2 && !pure) softGlow(cx, gy - 27 * s, 22 * s, '#ff4fd8', .5 + .3 * Math.abs(Math.sin(o.t * 5)));
  if (o.flash > 0) softGlow(cx, gy - 40 * s, 54 * s, '#ffffff', o.flash);
}
