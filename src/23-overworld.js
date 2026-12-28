/* =====================================================================
   23  THE OVERWORLD
   Each kingdom's level map: a scrolling island with a road Orion walks,
   paths that open as levels are beaten, and the King's castle at the end.
   ===================================================================== */
const WORLD_W = 960;
const STOPS = [[96, 156], [208, 112], [318, 164], [430, 116], [544, 168], [650, 110], [780, 146]];
const MAP_HOME = [14, 184];                                    // the road comes in from here
const MAP_EXIT = [928, 172];                                   // and leaves from here, past the castle
const GATE_IN = -.55, GATE_OUT = 6.8;                          // where the two gateways stand along it
const SPUR_FROM = 2, SPUR_END = [322, 104];                    // the side path to the minigame

let galleryBiome_seen = -1, levelSel = 0, levelSeenAt = -9;
const map = { s: 0, v: 0, cam: 0, face: 1, side: 0, sideWant: false, moving: false, enter: null, reveal: null, deco: [], dust: [] };
const mapAt = {};                                             // where Orion last stood in each kingdom

/* the road: a smooth curve through every stop, measured so he walks it at an even pace */
const ROAD = (() => {
  const P = [MAP_HOME, ...STOPS, MAP_EXIT], segs = [];
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], pts = [];
    for (let k = 0; k <= 30; k++) {
      const u = k / 30;
      const at = j => .5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u);
      pts.push([at(0), at(1)]);
    }
    let len = 0;
    const acc = pts.map((p, k) => (len += k ? Math.hypot(p[0] - pts[k - 1][0], p[1] - pts[k - 1][1]) : 0));
    segs.push({ pts, acc, len });
  }
  return segs;                                                // segs[i + 1] runs from stop i to stop i + 1
})();

function roadPoint(s) {                                       // s = 0 at stop 0, 6 at the castle
  const i = clamp(Math.floor(s), -1, 6), u = clamp(s - i, 0, 1), g = ROAD[i + 1], want = u * g.len;
  let k = 1;
  while (k < 30 && g.acc[k] < want) k++;
  const f = (want - g.acc[k - 1]) / (g.acc[k] - g.acc[k - 1] || 1);
  return [lerp(g.pts[k - 1][0], g.pts[k][0], f), lerp(g.pts[k - 1][1], g.pts[k][1], f)];
}

const levelKind = (bi, l) => guardKind(BIOMES.indexOf(bi), l);
const openCount = b => [0, 1, 2, 3, 4, 5, 6].filter(l => levelUnlocked(b, l)).length;

/* scenery is scattered once per kingdom, keeping clear of the road and the stops */
function mapDecor(b) {
  const out = [], road = ROAD.flatMap(g => g.pts);
  for (let i = 0; i < 260 && out.length < 72; i++) {
    const x = hash2(i, b + 21) * (WORLD_W + 80) - 40, y = 88 + hash2(i, b + 47) * 108;
    if (road.some(p => Math.hypot((p[0] - x) * .8, p[1] - y) < 19)) continue;
    if (x > MAP_EXIT[0] - 26 && x < MAP_EXIT[0] + 14 && y > 140) continue;
    if (Math.abs(x - SPUR_END[0]) < 30 && y > SPUR_END[1] - 26 && y < STOPS[SPUR_FROM][1]) continue;
    if (STOPS.some(p => Math.abs(p[0] - x) < 42 && y > p[1] - 28 && y < p[1] + 46)) continue;     // room for the keepsakes
    if (out.some(d => Math.hypot(d.x - x, (d.y - y) * 1.8) < 17)) continue;
    const r = hash2(i, b + 83);
    out.push({ x, y, s: .7 + hash2(i, 5) * .5, type: r < .42 ? 'tree' : r < .62 ? 'rock' : r < .86 ? 'tuft' : 'bush' });
  }
  return out;
}

function mapThing(b, d, t) {
  const { x, y, s } = d, sway = Math.sin(t * 1.3 + x * .07) * 1.2 * s;
  const shadow = r => disc(ctx, x + 3, y + 1, r * s, r * s * .36, 'rgba(0,0,0,.22)');
  if (d.type === 'tree') {
    shadow(11);
    if (b === 0) { ctx.fillStyle = '#7a4a2a'; ctx.fillRect(x - 1.5, y - 10 * s, 3, 11 * s); const c = x % 3 > 1 ? ['#e8749f', '#ff9ec4', '#ffd1e2'] : ['#2f7d3a', '#43a04a', '#7ccb62']; disc(ctx, x + sway, y - 15 * s, 10 * s, 9 * s, c[0]); disc(ctx, x + sway - 1, y - 17 * s, 8 * s, 7 * s, c[1]); disc(ctx, x + sway - 3, y - 19 * s, 3.5 * s, 3 * s, c[2]); }
    else if (b === 1) { ctx.fillStyle = '#6b4226'; ctx.fillRect(x - 1.5, y - 17 * s, 3, 18 * s); disc(ctx, x + sway, y - 19 * s, 15 * s, 5.5 * s, '#5e7f24'); disc(ctx, x + sway - 2, y - 21 * s, 11 * s, 4 * s, '#8aab39'); }
    else if (b === 2) { ctx.fillStyle = '#4a2f1c'; ctx.fillRect(x - 1, y - 4, 2.5, 5); for (let k = 0; k < 3; k++) poly(ctx, [[x - (10 - k * 2.4) * s, y - (3 + k * 7) * s], [x + sway * (k / 2), y - (16 + k * 7) * s], [x + (10 - k * 2.4) * s, y - (3 + k * 7) * s]], ['#1f5232', '#2a6b3f', '#38854d'][k]); }
    else if (b === 3) { ctx.fillStyle = '#4a3a33'; ctx.fillRect(x - 1, y - 4, 2.5, 5); for (let k = 0; k < 3; k++) { const w = (9 - k * 2.2) * s, by = y - (3 + k * 6.5) * s, ty = y - (15 + k * 6.5) * s; poly(ctx, [[x - w, by], [x + sway * (k / 3), ty], [x + w, by]], '#3d7a78'); poly(ctx, [[x - w * .45, by - (by - ty) * .55], [x + sway * (k / 3), ty], [x + w * .45, by - (by - ty) * .55]], '#f2fbff'); } }
    else { ctx.fillStyle = '#3f8a4d'; ctx.fillRect(x - 2.5, y - 20 * s, 5, 21 * s); ctx.fillRect(x - 8 * s, y - 13 * s, 6 * s, 3); ctx.fillRect(x - 8 * s, y - 17 * s, 3, 5 * s); ctx.fillRect(x + 2, y - 9 * s, 6 * s, 3); ctx.fillRect(x + 6 * s, y - 14 * s, 3, 6 * s); ctx.fillStyle = '#6fbf6a'; ctx.fillRect(x - 1.5, y - 20 * s, 1.5, 20 * s); }
  } else if (d.type === 'rock') {
    shadow(8);
    const c = [['#8d8a9a', '#c2bfd0'], ['#9a6b45', '#cf9a68'], ['#5f6b64', '#93a398'], ['#8fb6d6', '#e3f4ff'], ['#b0814a', '#e6bd7c']][b];
    poly(ctx, [[x - 7 * s, y + 1], [x - 4 * s, y - 6 * s], [x + 2 * s, y - 8 * s], [x + 7 * s, y + 1]], c[0]);
    poly(ctx, [[x - 4 * s, y - 6 * s], [x + 2 * s, y - 8 * s], [x + 1, y - 3 * s], [x - 5 * s, y - 2 * s]], c[1]);
  } else if (d.type === 'bush') {
    shadow(9);
    const c = [['#3a8f45', '#63b955'], ['#8a8a2e', '#b7ad48'], ['#27603a', '#3f8a4f'], ['#cfe6f5', '#ffffff'], ['#8a7a3a', '#b8a65a']][b];
    for (const [dx, r] of [[-5, 4.5], [5, 4.5], [0, 6]]) disc(ctx, x + dx * s, y - 3 * s, r * s, r * s * .8, c[0]);
    disc(ctx, x - 1, y - 6 * s, 3.5 * s, 2.5 * s, c[1]);
    if (b === 0 || b === 2) { ctx.fillStyle = b ? '#ffd23f' : '#ff5c74'; ctx.fillRect(x - 4, y - 5, 2, 2); ctx.fillRect(x + 3, y - 3, 2, 2); }
  } else {
    const c = ['#2f8a3c', '#a8862c', '#1f5c36', '#9cc4e2', '#a87c3c'][b];
    for (const [dx, h] of [[-3, 5], [0, 7], [3, 4]]) poly(ctx, [[x + dx - 1.4, y], [x + dx + sway, y - h * s], [x + dx + 1.4, y]], c);
    if (b === 0 && x % 2 > 1) { disc(ctx, x + 5, y - 4, 1.8, 1.8, '#fff'); disc(ctx, x + 5, y - 4, .8, .8, '#ffd23f'); }
  }
}

function blob(cx, cy, rx, ry, seed, color) { mapIsland(cx, cy, rx, ry, seed, color, 0); }

function drawLand(b, t) {
  const bi = BIOMES[b];
  const top = x => 92 + Math.sin(x * .017 + b) * 9 + Math.sin(x * .043 + b * 3) * 4;
  const foot = x => 204 + Math.sin(x * .021 + b * 2) * 6;
  const shore = (dy, color) => {
    ctx.fillStyle = color; ctx.beginPath();
    for (let x = -120; x <= WORLD_W + 120; x += 10) ctx[x === -120 ? 'moveTo' : 'lineTo'](x, top(x) + dy);
    for (let x = WORLD_W + 120; x >= -120; x -= 10) ctx.lineTo(x, foot(x) + dy);
    ctx.fill();
  };
  // the water (dunes, in the desert) below the island
  const sea = [['#3f9fd8', '#2a77b8'], ['#4aa7b8', '#2f7f99'], ['#2f7d86', '#1f5c6b'], ['#2b5f9e', '#18396e'], ['#c98a45', '#9c6430']][b];
  const g = ctx.createLinearGradient(0, 190, 0, 280); g.addColorStop(0, sea[0]); g.addColorStop(1, sea[1]);
  ctx.fillStyle = g; ctx.fillRect(map.cam - OX - 10, 190, VW + 20, 120 + OY);
  shore(22, 'rgba(255,255,255,' + (.35 + Math.sin(t * 2) * .12) + ')');      // surf
  shore(18, sea[1]);
  shore(14, bi.groundDark || bi.ground);                                     // cliff
  shore(7, bi.ground);
  shore(0, bi.top);
  ctx.fillStyle = 'rgba(0,0,0,.14)';
  for (let x = -100; x < WORLD_W + 100; x += 17) ctx.fillRect(x + hash2(x, 3) * 8, foot(x) + 5 + hash2(x, 4) * 6, 3, 3);
  for (let i = 0; i < 38; i++) blob(hash2(i, b + 9) * WORLD_W, 108 + hash2(i, b + 10) * 82, 14 + hash2(i, 12) * 22, 5 + hash2(i, 13) * 7, i, i % 2 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.07)');
  for (const i of [1, 3, 5]) {                                               // raised ground under the high stops
    const [x, y] = STOPS[i];
    blob(x + 6, y + 19, 58, 17, i + b, 'rgba(0,0,0,.2)');
    blob(x, y + 13, 56, 17, i + b, bi.groundDark || bi.ground);
    blob(x, y + 8, 56, 17, i + b, bi.ground);
    blob(x, y + 2, 56, 17, i + b, bi.top);
    blob(x - 8, y - 2, 34, 8, i + b + 4, 'rgba(255,255,255,.14)');
  }
  for (const [x, y] of [[264, 116], [600, 186]]) {                           // ponds
    blob(x, y, 27, 10, 3 + b, bi.groundDark || bi.ground);
    blob(x, y + 1.5, 23, 7.5, 3 + b, b === 3 ? '#cfeeff' : sea[0]);
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    for (let k = 0; k < 3; k++) ctx.fillRect(x - 14 + k * 11 + Math.sin(t * 2 + k) * 3, y + (k % 2) * 3, 5, 1);
  }
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1;
  for (let i = 0; i < 34; i++) {                                             // ripples
    const x = (hash2(i, 31) * (WORLD_W + 200) + t * (4 + i % 3)) % (WORLD_W + 200) - 100, y = 232 + hash2(i, 32) * 36;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 4, y - 3, x + 8, y); ctx.stroke();
  }
}

function strokeRoad(pts, width, color) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y + 3)); ctx.stroke();
}

function drawRoad(b, t) {
  const open = openCount(b);
  ROAD.forEach((g, i) => {                                     // segment i leads to stop i
    let part = i < open || (i === 7 && b < 4 && biomeUnlocked(b + 1)) ? 1 : 0;
    if (map.reveal && map.reveal.b === b && i === map.reveal.seg) part = easeOut(clamp((map.reveal.t - .25) / 1.1, 0, 1));
    if (part < 1 && i > 0 && i < 7) for (let k = 3; k < 30; k += 4) disc(ctx, g.pts[k][0], g.pts[k][1] + 3, 1.8, 1.4, 'rgba(60,40,30,.35)');
    if (part <= 0) return;
    let pts = g.pts.slice(0, Math.max(2, Math.round(part * 30) + 1));
    if (i === 0) pts = [roadPoint(GATE_IN), ...pts.filter((p, k) => g.acc[k] > (1 + GATE_IN) * g.len)];
    if (i === 7) pts = [...pts.filter((p, k) => g.acc[k] < (GATE_OUT - 6) * g.len), roadPoint(GATE_OUT)];
    strokeRoad(pts, 13, 'rgba(70,42,20,.55)');
    strokeRoad(pts, 10, b === 3 ? '#b9a58c' : '#c99a5c');
    strokeRoad(pts, 7, b === 3 ? '#d9cbb2' : '#ecd29a');
    for (let k = 3; k < pts.length - 1; k += 5) disc(ctx, pts[k][0] + (k % 2 ? 1.5 : -1.5), pts[k][1] + 3, 1.5, 1, 'rgba(120,80,40,.4)');
    if (part < 1) { const [x, y] = pts[pts.length - 1]; softGlow(x, y + 3, 12, '#fff59a', 1); for (let k = 0; k < 5; k++) fourPoint(x + Math.cos(t * 8 + k * 1.3) * 10, y + Math.sin(t * 8 + k * 1.3) * 7, 2.5, '#fff'); }
  });
}

function drawStopDot(b, l, t) {
  const [x, y] = STOPS[l], open = levelUnlocked(b, l) && !(map.reveal && map.reveal.b === b && map.reveal.seg === l && map.reveal.t < 1.35), done = levelDone(b, l);
  const [rim, face, shine] = done ? ['#1d5fa8', '#3da5ff', '#bfe6ff'] : open ? ['#8f1730', '#ff4560', '#ffc2cb'] : ['#44434f', '#8a8998', '#c4c3d0'];
  if (open && !done) { const k = (t * .9) % 1; ctx.strokeStyle = 'rgba(255,255,255,' + (1 - k) + ')'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x, y + 3, 13 + k * 12, 8 + k * 7, 0, 0, TAU); ctx.stroke(); }
  disc(ctx, x, y + 6, 15, 9, 'rgba(0,0,0,.3)');
  disc(ctx, x, y + 4.5, 14, 8.5, rim);
  disc(ctx, x, y + 2.5, 14, 8.5, '#fff');
  disc(ctx, x, y + 2.5, 11.5, 6.8, rim);
  disc(ctx, x, y + 1.8, 10.5, 6, face);
  disc(ctx, x - 3.5, y, 3.5, 1.8, shine);
  disc(ctx, x, y + 17, 7, 6, 'rgba(20,12,36,.85)');
  text(String(l + 1), x, y + 13, 8, '#fff', 'center');
  if (done) { const m = Save.stars[b][l] || 0; relicRow(x - 13, y + 28, 3.4, 8, m, taskDone(b, l)); }
}

function drawCastle(b, t) {
  const [x, y] = STOPS[6], cx = x + 26, base = y - 4, done = levelDone(b, 6);
  const [stone, dark, roof] = [['#d9d4e8', '#a49fbb', '#e0556a'], ['#e8c48c', '#b88a55', '#b4532f'], ['#a9b8a0', '#71836c', '#6b4a8f'], ['#e3f3ff', '#9cc4e6', '#3d6fc4'], ['#f0d08c', '#c29a55', '#2f8f8a']][b];
  disc(ctx, cx + 4, base + 3, 44, 9, 'rgba(0,0,0,.25)');
  const tower = (tx, w, h) => {
    ctx.fillStyle = stone; ctx.fillRect(tx - w / 2, base - h, w, h);
    ctx.fillStyle = dark; ctx.fillRect(tx + w / 2 - 4, base - h, 4, h);
    for (let i = 0; i < 3; i++) ctx.fillRect(tx - w / 2 + i * (w - 3) / 2, base - h - 4, 3, 4);
    poly(ctx, [[tx - w / 2 - 2, base - h - 4], [tx, base - h - 4 - w], [tx + w / 2 + 2, base - h - 4]], roof);
    ctx.fillStyle = '#3a2b4a'; ctx.fillRect(tx - 2, base - h + 9, 4, 7);
    ctx.fillStyle = '#ffe9a8'; ctx.fillRect(tx - 1, base - h + 11, 2, 3);
    ctx.fillStyle = '#5a4a5a'; ctx.fillRect(tx - .5, base - h - 4 - w - 9, 1, 9);
    poly(ctx, [[tx, base - h - 4 - w - 9], [tx + 9, base - h - 4 - w - 6.5 + Math.sin(t * 5 + tx) * 1.5], [tx, base - h - 4 - w - 4]], done ? '#ffd23f' : '#8b3fd0');
  };
  tower(cx - 26, 17, 40); tower(cx + 30, 17, 40); tower(cx + 2, 24, 52);
  ctx.fillStyle = stone; ctx.fillRect(cx - 26, base - 24, 56, 24);
  ctx.fillStyle = dark; ctx.fillRect(cx - 26, base - 24, 56, 3);
  for (let i = 0; i < 6; i++) ctx.fillRect(cx - 24 + i * 9.5, base - 28, 5, 4);
  ctx.fillStyle = '#4a2c1c'; ctx.beginPath(); ctx.arc(cx + 2, base - 9, 8, Math.PI, 0); ctx.fill(); ctx.fillRect(cx - 6, base - 9, 16, 9);
  drawCrown(cx + 2, base - 37, 1.2, t);
  if (!done) softGlow(cx + 2, base - 32, 46, '#9b30e0', .3 + Math.sin(t * 2) * .1);
}

/* a gateway stands across the road: one pillar behind the path, one in front, so Orion walks through it */
function gateShape(at) {
  const [x, y] = roadPoint(at), y0 = y + 3;                    // middle of the road
  return { x, y: y0, back: [x - 10, y0 - 9], front: [x + 9, y0 + 8] };
}

function gatePillar(b, x, foot, h, shade) {
  const [dark, mid, light] = GATE_STONE[b];
  disc(ctx, x + 2, foot + 1, 8, 3, 'rgba(0,0,0,.28)');
  ctx.fillStyle = dark; ctx.fillRect(x - 4, foot - h - 1, 9, h + 2);
  for (let k = 0; k < 4; k++) {
    const yy = foot - (k + 1) * h / 4;
    ctx.fillStyle = shade ? dark : mid; ctx.fillRect(x - 3, yy + 1, 5, h / 4 - 1);
    ctx.fillStyle = shade ? mid : light; ctx.fillRect(x - 3, yy + 1, 5, 1.5);
    ctx.fillStyle = dark; ctx.fillRect(x + 2, yy + 1, 2, h / 4 - 1);          // the side turned away
  }
}

function gateArch(g, u, h) {                                   // a point on the arch, from the back pillar to the front one
  return [lerp(g.back[0], g.front[0], u) + Math.sin(u * Math.PI) * 1, lerp(g.back[1], g.front[1], u) - h - Math.sin(u * Math.PI) * 11];
}

function drawGateBack(b, at, t) {
  const g = gateShape(at), h = 22;
  disc(ctx, g.x + 3, g.y, 17, 8, 'rgba(127,232,255,' + (.2 + Math.sin(t * 3) * .06) + ')');
  const veil = [g.back];                                       // the shimmering doorway, narrow because it is seen at a slant
  for (let k = 0; k <= 10; k++) veil.push(gateArch(g, k / 10, h));
  veil.push(g.front);
  poly(ctx, veil, 'rgba(92,64,210,.72)');
  for (let k = 0; k < 9; k++) {
    const u = (k * .137 + .08) % 1, v = (t * .5 + k * .31) % 1;
    const x = lerp(g.back[0], g.front[0], u), y = lerp(g.back[1], g.front[1], u) - v * (h + Math.sin(u * Math.PI) * 9);
    ctx.fillStyle = 'rgba(200,248,255,' + (1 - v) + ')'; ctx.fillRect(x, y, 1.5, 3);
  }
  gatePillar(b, g.back[0], g.back[1], h, true);
}

function drawGateFront(b, at, t) {
  const g = gateShape(at), h = 22, [dark, mid, light, moss] = GATE_STONE[b];
  gatePillar(b, g.front[0], g.front[1], h, false);
  for (let k = 0; k <= 8; k++) {
    const [x, y] = gateArch(g, k / 8, h);
    disc(ctx, x + 1.5, y + .5, 4.4, 4.4, dark); disc(ctx, x, y, 3.4, 3.4, k < 4 ? dark : mid); disc(ctx, x - .8, y - 1.2, 1.8, 1.3, k < 4 ? mid : light);
    if (k === 2 || k === 6) disc(ctx, x, y - 3.4, 2.8, 1.3, moss);
  }
  const [kx, ky] = gateArch(g, .5, h);
  poly(ctx, [[kx, ky - 9], [kx + 3, ky - 5.5], [kx, ky - 2], [kx - 3, ky - 5.5]], '#7fe8ff');
  softGlow(kx, ky - 5.5, 8 + Math.sin(t * 4) * 1.5, '#bff6ff', .8);
}

/* ---------- walking, choosing, going in ---------- */
function mapArrive(b) {
  const best = openCount(b) - 1;
  let s = mapAt[b];
  if (s === undefined && Save.here && Save.here[0] === b) s = Save.here[1];
  if (s === undefined) { s = 0; for (let l = 0; l <= best; l++) { s = l; if (!levelDone(b, l)) break; } }
  map.s = clamp(s, 0, Math.max(0, best)); map.v = 0;
  if (map.sideWant && miniUnlocked(b) && mapAt.side === b) { map.s = SPUR_FROM; map.side = 1; }
  else { map.side = 0; map.sideWant = false; } map.enter = null; map.dust = [];
  levelSel = map.s;
  if (map.reveal && map.reveal.b === b) { levelSel = map.reveal.seg; map.reveal.t = 0; }
  map.deco = mapDecor(b);
  map.cam = clamp(roadPoint(map.s)[0] - BASE_W / 2, 0, WORLD_W - BASE_W);
  G.fade = .8; standAt(b, clamp(Math.round(map.s), 0, 6));
}
function forgetSpots() { for (const k in mapAt) delete mapAt[k]; galleryBiome_seen = -1; }      // another save file, another traveller

/* to another kingdom: Orion walks into the gateway, the old map slides away, and he steps out of the next one */
let mapSnap = null;
const SLIDE = .6;

function switchKingdom(to, dir, walk) {
  if (map.travel || map.enter || map.reveal) return;
  map.travel = { to, dir, walk, t: 0 };
  map.side = 0; map.sideWant = false;
  Sound.play(walk ? 'tick' : 'portal');
}

/* drawn over the land but under the top bar and dock, so only the world slides */
function mapSlide() {
  const tr = map.travel;
  if (!tr || (!tr.sliding && tr.walk && !tr.there)) return;
  const pixels = !!pixelText;
  if (pixels) pixelate();                                      // finish the land (sky, pixels, numbers) before moving it
  slideStep(tr);
  if (pixels) { sharpBackdrop(); pixelText = []; }             // set it aside so the bars are drawn cleanly on top
}

function slideStep(tr) {
  if (tr.sliding) {
    if (!mapSnap) return;
    const k = clamp(tr.t / SLIDE, 0, 1), e = k * k * (3 - 2 * k);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    const x = Math.round(-tr.dir * e * canvas.width);
    ctx.drawImage(mapSnap, x, 0);
    ctx.fillStyle = 'rgba(10,6,32,.55)';                       // the seam between the two lands
    ctx.fillRect(tr.dir > 0 ? x + canvas.width : x - 10, 0, 10, canvas.height);
    ctx.restore();
    return;
  }
  mapSnap = mapSnap || document.createElement('canvas');       // photograph this land, then move to the next
  mapSnap.width = canvas.width; mapSnap.height = canvas.height;
  mapSnap.getContext('2d').drawImage(canvas, 0, 0);
  const best = openCount(tr.to) - 1;
  mapAt[tr.to] = tr.dir > 0 ? 0 : best; standAt(tr.to, clamp(mapAt[tr.to], 0, 6));
  galleryBiome = galleryBiome_seen = tr.to;
  mapArrive(tr.to);
  map.s = tr.dir > 0 ? GATE_IN : best === 6 && tr.to < 4 ? GATE_OUT : best;
  map.cam = clamp(roadPoint(map.s)[0] - BASE_W / 2, 0, WORLD_W - BASE_W);
  map.face = tr.dir;
  G.fade = 0;
  tr.sliding = true; tr.t = 0;
  Sound.play('portal');
}

function mapChoose(b, l) {
  if (map.enter || map.travel) return;
  if (!levelUnlocked(b, l)) { Sound.play('deny'); floatLock = { l, t: 1.2 }; return; }
  if (!map.sideWant && levelSel === l && Math.abs(map.s - l) < .02 && !map.side) mapEnter(b, l);
  else { levelSel = l; map.sideWant = false; Sound.play('tick'); }
}

function spurPoint(u) {                                        // from the road up to the detour, with a little bend
  const [x0, y0] = STOPS[SPUR_FROM], [x1, y1] = SPUR_END, k = Math.sin(u * Math.PI) * 14;
  return [lerp(x0, x1, u) + k, lerp(y0, y1, u)];
}

const orionSpot = () => map.side > 0 ? spurPoint(map.side) : roadPoint(map.s);

function mapDetour(b) {                                        // walk there, or go in if already there
  if (map.enter || map.travel || map.reveal) return;
  if (!miniUnlocked(b)) { Sound.play('deny'); floatLock = { mini: true, t: 1.4 }; return; }
  if (map.sideWant && map.side > .98) mapEnter(b, -1);
  else { levelSel = SPUR_FROM; map.sideWant = true; mapAt.side = b; Sound.play('tick'); }
}

function mapEnter(b, l) {
  if (map.enter || map.travel) return;
  if (l === -1 || map.sideWant) {
    if (map.side < .98) return;
    map.enter = { t: 0, b, mini: true }; Sound.play('jump'); return;
  }
  if (!levelUnlocked(b, l)) return;
  levelSel = l; map.enter = { t: 0, b, l }; Sound.play('jump');
}

let floatLock = null;

function mapStep(b, dt) {
  if (map.reveal && map.reveal.b === b) {                      // a new road unrolls, then Orion walks it
    const before = map.reveal.t; map.reveal.t += dt;
    if (before < .25 && map.reveal.t >= .25) Sound.play('star');
    if (map.reveal.t >= 1.5) { levelSel = map.reveal.seg; map.reveal = null; }
  }
  if (floatLock && (floatLock.t -= dt) <= 0) floatLock = null;
  if (map.travel) {
    const tr = map.travel;
    if (tr.sliding && (tr.t += dt) >= SLIDE) map.travel = null;
    if (tr.walk && !tr.sliding && Math.abs(map.s - (tr.dir > 0 ? GATE_OUT : GATE_IN)) < .03) tr.there = true;
  }
  if (!map.enter && !map.reveal && !map.travel) {
    const step = (Keys.pressed('right') || Keys.pressed('downk') ? 1 : 0) - (Keys.pressed('left') || Keys.pressed('up') ? 1 : 0);
    const up = Keys.pressed('up'), down = Keys.pressed('downk');
    if (map.sideWant && (down || Keys.pressed('left') || Keys.pressed('right'))) { map.sideWant = false; Sound.play('tick'); }
    else if (!map.sideWant && up && levelSel === SPUR_FROM && miniUnlocked(b)) mapDetour(b);
    else if (map.sideWant) { /* already on the detour */ }
    else if (step > 0) {
      if (levelSel < 6 && levelUnlocked(b, levelSel + 1)) { levelSel++; Sound.play('tick'); }
      else if (levelSel === 6 && b < 4 && biomeUnlocked(b + 1)) switchKingdom(b + 1, 1, true);
      else Sound.play('deny');
    } else if (step < 0) {
      if (levelSel > 0) { levelSel--; Sound.play('tick'); }
      else if (b > 0) switchKingdom(b - 1, -1, true);
    }
  }
  const tr = map.travel, goal = tr && tr.walk && !tr.sliding ? (tr.dir > 0 ? GATE_OUT : GATE_IN) : levelSel;
  const onSpur = map.side > 0 || (map.sideWant && Math.abs(map.s - SPUR_FROM) < .002);
  if (onSpur && map.sideWant) map.s = SPUR_FROM;
  const gap = goal - map.s, dist = onSpur ? 0 : Math.abs(gap);
  if (dist > .002 && !map.reveal) {
    const want = Math.min(dist > 1 ? 3.6 : 2.2, dist * 7 + .3);
    map.v = approach(map.v, want, dt * 9);
    const move = Math.min(dist, map.v * dt), before = roadPoint(map.s)[0];
    map.s += Math.sign(gap) * move;
    const now = roadPoint(map.s)[0];
    if (Math.abs(now - before) > .05) map.face = now > before ? 1 : -1;
    map.moving = true;
    if (Math.random() < dt * 16) { const [x, y] = roadPoint(map.s); map.dust.push({ x: x - map.face * 4, y: y + 3, t: 0 }); }
  } else { map.s = dist <= .002 && !onSpur ? goal : map.s; map.v = 0; map.moving = false; }
  if (onSpur) {
    const was = map.side;
    map.side = clamp(map.side + (map.sideWant ? 1 : -1) * dt * 2.1, 0, 1);
    if (map.side !== was) { map.moving = true; map.face = map.sideWant === (SPUR_END[0] >= STOPS[SPUR_FROM][0]) ? 1 : -1; }
  }
  mapAt[b] = levelSel;
  for (const d of map.dust) d.t += dt;
  map.dust = map.dust.filter(d => d.t < .45);
  const lead = map.reveal ? STOPS[map.reveal.seg][0] : orionSpot()[0] + map.face * 30;
  map.cam = lerp(map.cam, clamp(lead - BASE_W / 2, 0, WORLD_W - BASE_W), 1 - Math.pow(.02, dt));
  if (map.enter && (map.enter.t += dt) > .85) {
    const { l, mini } = map.enter;
    map.enter = null;
    if (mini) startMini(b); else { standAt(b, l); startLevel(b, l); }
    return true;
  }
  return false;
}

function drawMapOrion(t) {
  let [x, y] = orionSpot(), lift = 0, spin = 0, size = 1;
  if (map.enter) {
    const k = clamp(map.enter.t / .6, 0, 1);
    lift = Math.sin(k * Math.PI) * 34 - (k > .5 ? (k - .5) * 8 : 0); spin = k * TAU; size = 1 - clamp((k - .7) / .3, 0, 1) * .8;
  }
  const walking = map.moving && !map.enter;
  const pose = map.enter ? 'jump' : walking ? walkPose(t * 20) : 'idle';
  const bob = walking ? 0 : Math.sin(t * 3) * .5 + .5;
  disc(ctx, x, y + 3, 8 - lift * .1, 3, 'rgba(0,0,0,.35)');
  ctx.save();
  ctx.translate(x, y + 3 - lift - bob - 14);
  ctx.scale(size * Math.cos(spin), size);
  const q = faceTurn('map', map.face < 0, t); drawSprite(orionNow(pose, q), 0, 14, 1.45, q.flip);
  ctx.restore();
}

const DOCK_Y = 214;
let cardShown = '', cardAt = 0;

/* the level card: what is there, what makes it special, what you have won and what is still left */
function drawLevelDetails(b, l) {
  const bi = BIOMES[b], done = levelDone(b, l), open = levelUnlocked(b, l), mech = MECH[b][l], y = DOCK_Y;
  if (cardShown !== b + ':' + l) { cardShown = b + ':' + l; cardAt = G.time; }
  const k = easeOut(clamp((G.time - cardAt) / .28, 0, 1));
  panel(6, y, 468, 52, 'rgba(20,14,38,.96)', done ? '#3da5ff' : '#ff4560');
  const task = TASKS[mech.key], won = taskDone(b, l), line = 'Challenge: ' + task[0].toLowerCase() + (task[1] ? ' (' + task[1] + ')' : '');
  if (open) { ctx.save(); ctx.font = 'bold 7px "Trebuchet MS", Verdana, sans-serif'; const tw = ctx.measureText(line).width + 24; ctx.restore(); ctx.fillStyle = 'rgba(30,18,24,.88)'; ctx.fillRect(12, y - 12, tw, 12); drawStar(20, y - 6, 4.4, 0, won ? BLUE_STAR : '#3d6a94'); text(line, 28, y - 9.6, 7, won ? '#9fdcff' : '#ffe9b8'); }
  ctx.save();
  ctx.beginPath(); ctx.rect(8, y + 2, 288, 48); ctx.clip();
  ctx.globalAlpha = k;
  ctx.translate(0, (1 - k) * 12);
  disc(ctx, 26, y + 18, 14, 14, '#fff'); disc(ctx, 26, y + 18, 12, 12, done ? '#3da5ff' : '#ff4560');
  text((b + 1) + '-' + (l + 1), 26, y + 13, 9, '#fff', 'center');
  text(done ? 'CLEARED' : open ? 'NEW' : 'LOCKED', 26, y + 37, 7, done ? '#7dffb0' : open ? '#ffe45c' : '#ff9aa9', 'center');
  text(bi.levels[l], 47, y + 5, 11, '#ffcf4d');
  text(mech.name, 47, y + 19, 8, '#3df5ff');
  wrapText(mech.line, 47, y + 30, 146, 7, '#e8e0f5', 9);
  const m = Save.stars[b][l] || 0;
  relicRow(198, y + 11, 4.6, 10, m, won);
  text('relics', 239, y + 7, 6, '#c8bfe6');
  let total = 0, run = 0;
  for (let st = 0; st < 3; st++) {
    const best = (Save.best || {})[b + '-' + l + '-' + st];
    if (best) { drawMedal(204 + st * 12, y + 26, best.m, 4.6); total += best.t; run++; }
    else disc(ctx, 204 + st * 12, y + 26, 3.6, 3.6, '#37314f');
  }
  text('medals', 236, y + 22, 6, '#c8bfe6');
  text(run === 3 ? 'Best ' + Math.floor(total / 60) + ':' + String(Math.floor(total % 60)).padStart(2, '0') : '3 stages', 199, y + 38, 7, run === 3 ? '#fff' : '#8d899c');
  // the boss waiting at the end
  ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(258, y + 7, 1, 38);
  disc(ctx, 280, y + 36, 14, 3, 'rgba(0,0,0,.4)');
  drawAnimal(levelKind(bi, l), 280, y + 37, l === 6 ? 1.3 : 1.15, true, G.time, open ? (done ? 'free' : 'evil') : 'shadow', false);
  text(done ? guardOf(b, l).name : l === 6 ? 'King' : 'Guardian', 280, y + 41, 6, '#c8bfe6', 'center');      // once you have met them, they have a name
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,.14)';
  ctx.fillRect(298, y + 7, 1, 38); ctx.fillRect(388, y + 7, 1, 38);
}

function drawGallery() {
  let b = galleryBiome;
  const t = G.time, dt = clamp(t - levelSeenAt, 0, .05);
  if (t - levelSeenAt > .25 || galleryBiome_seen !== b) mapArrive(b);
  levelSeenAt = t; galleryBiome_seen = b;
  if (mapStep(b, dt)) return;
  b = galleryBiome;
  const bi = BIOMES[b];
  if (b !== galleryBiome_seen) { mapArrive(b); galleryBiome_seen = b; }

  drawBackground(bi, map.cam * .8, 0, t);
  ctx.save(); ctx.translate(-Math.round(map.cam), 0);
  drawLand(b, t);
  mapScenery(b, 160, 190, t); mapScenery(b, 372, 98, t); mapScenery(b, 590, 96, t);
  drawRoad(b, t);
  drawSpur(b, t);
  for (let l = 0; l < 7; l++) drawStopDot(b, l, t);

  // everything that stands up is drawn back to front
  const things = map.deco.filter(d => d.x > map.cam - OX - 30 && d.x < map.cam + W + OX + 30).map(d => ({ y: d.y, draw: () => mapThing(b, d, t) }));
  things.push({ y: STOPS[6][1] - 6, draw: () => drawCastle(b, t) });
  for (const at of b < 4 && biomeUnlocked(b + 1) ? [GATE_IN, GATE_OUT] : [GATE_IN]) {
    const g = gateShape(at);
    things.push({ y: g.back[1], draw: () => drawGateBack(b, at, t) }, { y: g.front[1], draw: () => drawGateFront(b, at, t) });
  }
  for (let l = 0; l < 7; l++) {                                // each guardian paces beside its stop
    const [x, y] = STOPS[l], open = levelUnlocked(b, l), done = levelDone(b, l), king = l === 6;
    const roam = Math.sin(t * .8 + l * 2), ax = x + (king ? 34 : 24) + roam * 4, ay = y - (king ? 1 : 5);
    things.push({ y: ay, draw: () => {
      disc(ctx, ax, ay, king ? 14 : 9, 3, 'rgba(0,0,0,.25)');
      const q = faceTurn('stop' + l, Math.cos(t * .8 + l * 2) < 0, t, 5); inTurn(q, () => drawAnimal(levelKind(bi, l), ax, ay + 1, king ? 2 : 1.35, q.flip, t + l, open ? (done ? 'free' : 'evil') : 'shadow', open && Math.abs(Math.cos(t * .8 + l * 2)) > .5));
      if (king && done) drawCrown(ax, ay - 34, 1.1, t);
    } });
  }
  things.push({ y: SPUR_END[1], draw: () => drawDetourNode(b, t) });
  things.push(detourKeepsake(b, t));
  for (let l = 0; l < 7; l++) things.push(stopKeepsake(b, l, t));
  things.push({ y: orionSpot()[1] + 4, draw: () => {
    for (const d of map.dust) disc(ctx, d.x, d.y - d.t * 8, 2 + d.t * 6, 1.5 + d.t * 4, 'rgba(255,245,220,' + (.6 - d.t * 1.3) + ')');
    drawMapOrion(t);
  } });
  things.sort((p, q) => p.y - q.y).forEach(p => p.draw());
  for (let l = 0; l < 7; l++) if (!levelUnlocked(b, l)) drawLock(STOPS[l][0], STOPS[l][1] - 10);
  if (floatLock && !floatLock.mini) text('Locked', STOPS[floatLock.l][0], STOPS[floatLock.l][1] - 32, 9, '#ffb3b3', 'center');
  for (let i = 0; i < 6; i++) {                                // cloud shadows and a few low clouds drift by
    const x = (hash2(i, b + 61) * (WORLD_W + 300) + t * (7 + i)) % (WORLD_W + 300) - 150;
    disc(ctx, x, 120 + hash2(i, 62) * 70, 34, 11, 'rgba(10,20,50,.08)');
    if (i < 3) mapCloud(x + 40, 68 + i * 9, 1.3, .7);
  }
  ctx.restore();

  // buttons: Play comes first so that Enter or jump always means "go in"
  const over = UI.prev.findIndex(u => Mouse.x >= u.x && Mouse.x <= u.x + u.w && Mouse.y >= u.y && Mouse.y <= u.y + u.h);
  UI.focus = over >= 0 ? over : 0;
  mapSlide();
  if (map.sideWant) drawDetourDetails(b);
  else drawLevelDetails(b, levelSel);
  UI.button(304, DOCK_Y + 9, 76, 34, 'Play', () => mapEnter(b, levelSel), { size: 14, color: '#e0364f' });
  UI.button(394, DOCK_Y + 8, 74, 17, 'World Map', () => go('map'), { color: '#2f7a57' });
  UI.button(394, DOCK_Y + 28, 74, 17, 'Shop', () => { shopBiome = b; shopMsg = ''; go('shop'); }, { color: '#b77900' });

  // top bar: ways out on the left, the kingdom in the middle, the purse on the right
  UI.button(6, 7, 48, 22, 'Back', back, { color: '#3d3660' });
  UI.button(58, 7, 60, 22, 'Tutorial', () => startTutorial(), { color: '#3d3660' });
  panel(150, 3, 180, 34, 'rgba(20,14,38,.9)', '#f5d67b');
  text(bi.name, W / 2, 6, 14, '#ffcf4d', 'center');
  text(levelsDoneIn(b) + ' / 7 levels   \u2022   ' + starsIn(b) + ' / ' + RELICS_IN_LAND + ' relics', W / 2, 25, 7, '#fff', 'center');
  if (b > 0) UI.button(124, 8, 22, 24, '<', () => switchKingdom(b - 1, -1), { color: '#3d3660' });
  if (b < 4 && biomeUnlocked(b + 1)) UI.button(334, 8, 22, 24, '>', () => switchKingdom(b + 1, 1), { color: '#3d3660' });
  panel(402, 7, 72, 22, 'rgba(20,14,38,.9)', '#f5d67b');
  { const cw = wide(String(Save.coins), 10), c0 = 438 - (cw + 15) / 2; drawCoin(c0 + 5, 18, t); text(String(Save.coins), c0 + 15, 13, 10, '#ffe45c'); }

  if (Mouse.click && Math.abs(Mouse.x + map.cam - SPUR_END[0]) < 30 && Mouse.y > SPUR_END[1] - 40 && Mouse.y < SPUR_END[1] + 16) { Mouse.click = false; mapDetour(b); }
  if (Mouse.click) for (let l = 0; l < 7; l++) {               // tap a stop to walk there, again to go in
    const [x, y] = STOPS[l];
    if (Math.abs(Mouse.x + map.cam - x) < 24 && Mouse.y > y - 30 && Mouse.y < y + 24 && Mouse.y < DOCK_Y - 2) { Mouse.click = false; mapChoose(b, l); }
  }
  if (map.enter) {                                             // the iris closes on him
    const k = 1 - clamp((map.enter.t - .4) / .45, 0, 1), [x, y] = orionSpot();
    if (k < 1) { ctx.fillStyle = '#0a0620'; ctx.beginPath(); ctx.rect(-OX - 2, -OY - 2, VW + 4, VH + 4); ctx.arc(x - map.cam, y - 8, Math.max(0, k * 520), 0, TAU, true); ctx.fill(); }
  }
}

/* ---------- the side detour: a dotted-edged path, a striped tent and the prizes on offer ---------- */
function drawSpur(b, t) {
  const open = miniUnlocked(b), pts = [];
  for (let k = 0; k <= 16; k++) pts.push(spurPoint(k / 16));
  if (!open) { for (let k = 2; k < 16; k += 3) disc(ctx, pts[k][0], pts[k][1] + 3, 1.8, 1.4, 'rgba(60,40,30,.35)'); return; }
  strokeRoad(pts, 10, 'rgba(70,42,20,.55)');
  strokeRoad(pts, 7, b === 3 ? '#b9a58c' : '#c99a5c');
  strokeRoad(pts, 4, b === 3 ? '#e8dcc4' : '#f7e2b0');
}

function drawDetourNode(b, t) {
  const [x, y] = SPUR_END, open = miniUnlocked(b), got = miniSave(b).tier, game = GAMES[b];
  disc(ctx, x, y + 6, 17, 9, 'rgba(0,0,0,.3)');
  disc(ctx, x, y + 3, 15, 8.5, '#5b2fb0'); disc(ctx, x, y + 2, 12, 6.5, open ? '#8a5cff' : '#8a8998');
  // a little striped tent
  const stripe = open ? ['#ff4560', '#fff4e0'] : ['#77758a', '#b9b7c6'];
  for (let i = 0; i < 6; i++) poly(ctx, [[x - 15 + i * 5, y - 9], [x - 10 + i * 5, y - 9], [x, y - 25]], stripe[i & 1]);
  for (let i = 0; i < 6; i++) { ctx.fillStyle = stripe[i & 1]; ctx.fillRect(x - 12 + i * 4, y - 9, 4, 11); disc(ctx, x - 12.5 + i * 5, y - 9, 2.6, 2.2, stripe[i & 1]); }
  ctx.fillStyle = '#2b1b4a'; ctx.fillRect(x - 4, y - 7, 8, 9);
  ctx.fillStyle = '#5a4a5a'; ctx.fillRect(x - .5, y - 33, 1, 9);
  poly(ctx, [[x, y - 33], [x + 9, y - 30.5 + Math.sin(t * 5) * 1.2], [x, y - 28]], '#ffd23f');
  // what can be won, floating above it
  const bob = Math.sin(t * 2.2) * 1.5, cy = y - 49 + bob;
  panel(x - 31, cy - 10, 62, 21, 'rgba(20,14,38,.92)', got === 3 ? '#9dff8a' : '#f5d67b');
  poly(ctx, [[x - 4, cy + 11], [x + 4, cy + 11], [x, cy + 15]], got === 3 ? '#9dff8a' : '#f5d67b');
  for (let k = 0; k < 3; k++) drawStar(x - 22 + k * 10, cy, 4.6, 0, k < got ? '#ffe45c' : '#6d668c');
  drawSprite(orionPreview(game.skin, 'none'), x + 18, cy + 9, .92, false);
  if (!open) drawLock(x, y - 6);
  if (floatLock && floatLock.mini) text('Beat level 2 first', x, y - 74, 8, '#ffb3b3', 'center');
}

function drawDetourDetails(b) {
  const game = GAMES[b], y = DOCK_Y, save = miniSave(b);
  panel(6, y, 468, 52, 'rgba(20,14,38,.96)', '#8a5cff');
  disc(ctx, 26, y + 22, 14, 14, '#fff'); disc(ctx, 26, y + 22, 12, 12, '#8a5cff');
  drawStar(26, y + 22, 8, 0, '#ffe45c');
  text(game.name, 47, y + 5, 11, '#ffcf4d');
  text('Optional side game' + (save.best ? '  \u2022  best ' + save.best : ''), 47, y + 19, 8, '#3df5ff');
  wrapText(game.tips[0], 47, y + 30, 156, 7, '#e8e0f5', 9);
  for (let i = 0; i < 3; i++) drawStar(214 + i * 12, y + 13, 4.6, 0, i < save.tier ? '#ffe45c' : '#6d668c');
  text('relics', 252, y + 9, 6, '#c8bfe6');
  text('Skin prize:', 208, y + 25, 6, '#c8bfe6');
  text(OUTFITS.find(o => o.id === game.skin).name, 208, y + 35, 7, save.tier === 3 ? '#9dff8a' : '#fff');
  drawSprite(orionPreview(game.skin, 'none'), 282, y + 46, 1.35, false);
  ctx.fillStyle = 'rgba(255,255,255,.14)';
  ctx.fillRect(298, y + 7, 1, 38); ctx.fillRect(388, y + 7, 1, 38);
}

/* beating a level for the first time opens the road to the next */
function completeLevel__overworld(previous) {
  if (G.finishTimer > 0) return previous();
  const b = G.biomeIndex, l = G.levelIndex, first = !levelDone(b, l);
  previous();
  mapAt[b] = l;
  if (first && l < 6) map.reveal = { b, seg: l + 1, t: 0 };
}
