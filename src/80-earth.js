/* =====================================================================
   THE EARTH  -  what everyone walks on, painted a dot at a time.
   The land knows how far each dot lies from the open air: light and crumbly near the surface, dark and close-packed
   deep down, so a hill grows out of the ground without a seam.  Every kingdom is built of its own stuff: clods and roots,
   sun-cracked clay, root-bound forest floor, packed ice, layered sandstone; and indoors of planks, bricks or flags.
   It is painted in pieces sixteen tiles wide, kept, and painted again only where the land has changed.
   ===================================================================== */
const PIECE = 16, BRINK = 44;
const STUFF = {
  grass:   { sx: 15, sy: 12, groove: .15, round: .13, roots: 1, stone: .06, stoneCol: '#94836c', lip: 5, drip: 3.4, blade: 4 },
  savanna: { sx: 21, sy: 12, groove: .14, round: .09, strata: .13, stone: .055, stoneCol: '#c08550', lip: 3, drip: 2.2, blade: 2.4 },
  forest:  { sx: 13, sy: 11, groove: .16, round: .15, roots: 2, stone: .06, stoneCol: '#6f776c', lip: 5, drip: 5, blade: 4.4 },
  ice:     { sx: 25, sy: 17, groove: -.1, round: .05, facet: .11, stone: .04, stoneCol: '#cfeeff', lip: 6, drip: 3.4, blade: 1.3 },
  desert:  { sx: 38, sy: 10, groove: .1, round: .07, strata: .19, stone: 0, stoneCol: '#dcb880', lip: 3, drip: 1.6, blade: 0 },
  void:    { sx: 18, sy: 15, groove: .24, round: .16, facet: .1, stone: .08, stoneCol: '#c98aff', lip: 4, drip: 4, blade: 2 },
  bricks:  { bw: 24, bh: 12, groove: .17, lip: 3, drip: 0, blade: 0 },
  planks:  { bw: 52, bh: 9, groove: .17, grain: 1, lip: 2.4, drip: 0, blade: 0 },
  flags:   { sx: 27, sy: 18, groove: .19, round: .08, stone: 0, lip: 3, drip: 0, blade: 0 }
};
const INDOORS = { barn: 'planks', wreck: 'planks', paint: 'flags', hall: 'bricks', tomb: 'bricks' };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - .47);
const rgbOf = hex => { const n = parseInt(hex.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const ramps = {};
function earthLook(tx) {                                   // the colours and the stuff of one column of land
  const L = G.level, look = L.places && L.places.length ? groundLook(tx) : G.biome, p = L.places && L.places.find(q => tx >= q.a && tx < q.b), kind = p && INDOORS[p.kind] || (STUFF[look.key] ? look.key : 'grass'), id = kind + look.ground + look.groundDark + look.top; if (ramps[id]) return ramps[id];
  const g = look.ground, d = look.groundDark, cold = kind === 'ice' ? '#0c1c46' : '#170a24';
  return (ramps[id] = { id, s: STUFF[kind], kind, ramp: [mixHex(d, cold, .66), mixHex(d, cold, .42), mixHex(d, cold, .18), mixHex(d, g, .3), mixHex(d, g, .72), g, mixHex(g, '#fff0cc', .17), mixHex(g, '#fff4d8', .36)].map(rgbOf), stone: [.62, .36, .1].map(k => mixHex(STUFF[kind].stoneCol || g, d, k)).concat(mixHex(STUFF[kind].stoneCol || g, '#ffffff', .22)).map(rgbOf),
    top: [mixHex(look.top, '#ffffff', .42), look.top, mixHex(look.top, look.topDark, .55), look.topDark, mixHex(look.topDark, cold, .4)].map(rgbOf) });
}
const softNoise = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(hash2(i, j * 57 + s), hash2(i + 1, j * 57 + s), a), lerp(hash2(i, (j + 1) * 57 + s), hash2(i + 1, (j + 1) * 57 + s), a), b); };
const landAt = (tx, ty) => { if (ty >= ROWS) return '#'; if (ty < 0) return ' '; const L = G.level, c = tx < 0 ? L.grid[ty][0] : tx >= L.w ? L.grid[ty][L.w - 1] : L.grid[ty][tx]; return c === '#' && tx >= 0 && tx < L.w && isCrate(tx, ty) ? ' ' : c; };
const packed = c => c === '#' || c === 'i' || c === 'q' || c === 'B';      // what leaves no gap beside the land

const earthSalt = () => G.level && G.level.sig ? (G.biomeIndex * 21 + G.levelIndex * 3 + G.stageIndex) * 197 : 0;      // no two stages have the same stones in them
function* paintEarth(n) {                                    // gives way every few rows, so that it can be spread over many pictures
  const w = PIECE * T, h = ROWS * T, X0 = n * w, W2 = w + BRINK * 2, c = newCanvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), out = im.data, far = new Float32Array(W2 * h), up = new Int16Array(W2 * h), tx0 = Math.floor((X0 - BRINK) / T), cols = Math.ceil(W2 / T) + 2, tiles = [], salt = earthSalt(); let any = false;
  for (let i = 0; i < cols; i++) { tiles.push([]); for (let j = 0; j < ROWS; j++) { const q = landAt(tx0 + i, j); tiles[i].push(q); if (q === '#' && i > 1) any = true; } }
  if (!any) return { c, empty: true };
  const tile = (x, y) => tiles[Math.floor((x + X0 - BRINK) / T) - tx0][Math.floor(y / T)];
  for (let x = 0; x < W2; x++) { let u = 0; for (let y = 0; y < h; y++) { const solid = packed(tile(x, y)); u = solid ? u + 1 : 0; up[y * W2 + x] = u || 0; far[y * W2 + x] = solid ? 999 : 0; } }
  for (let y = 0; y < h; y++) for (let x = 0; x < W2; x++) { const i = y * W2 + x; if (!far[i]) continue; let v = far[i]; if (x) v = Math.min(v, far[i - 1] + 1); if (y) { v = Math.min(v, far[i - W2] + 1); if (x) v = Math.min(v, far[i - W2 - 1] + 1.41); if (x < W2 - 1) v = Math.min(v, far[i - W2 + 1] + 1.41); } far[i] = v; }
  for (let y = h - 1; y >= 0; y--) for (let x = W2 - 1; x >= 0; x--) { const i = y * W2 + x; if (!far[i]) continue; let v = far[i]; if (x < W2 - 1) v = Math.min(v, far[i + 1] + 1); if (y < h - 1) { v = Math.min(v, far[i + W2] + 1); if (x) v = Math.min(v, far[i + W2 - 1] + 1.41); if (x < W2 - 1) v = Math.min(v, far[i + W2 + 1] + 1.41); } far[i] = v; }
  const looks = []; for (let x = 0; x < w; x++) looks.push(null); const seeds = new Map(), seed = (i, j) => { const k = i * 4096 + j; let q = seeds.get(k); if (!q) { const s = i + salt; seeds.set(k, q = [i + .16 + hash2(s, j * 3 + 701) * .68, j + .16 + hash2(s * 3 + 7, j + 702) * .68, hash2(s + 11, j * 5 + 703), hash2(s * 7 + 5, j + 704)]); } return q; };
  const put = (o, q) => { out[o] = q[0]; out[o + 1] = q[1]; out[o + 2] = q[2]; out[o + 3] = 255; };
  yield; for (let y = 0; y < h; y++) { if (y % 6 === 5) yield; for (let x = 0; x < w; x++) {
    const xe = x + BRINK; if (tile(xe, y) !== '#') continue; const wx = X0 + x, i = y * W2 + xe, d = far[i], u = up[i], o = (y * w + x) * 4, K = looks[x] && y % 16 ? looks[x] : (looks[x] = earthLook(clamp(Math.floor((wx + (hash2(wx >> 2, y >> 4) - .5) * 10) / T), 0, G.level.w - 1))), S = K.s;
    const roof = y - u + 1, above = roof > 0 && u === y - roof + 1 ? tile(xe, roof - 1) : ' ', bare = above === '^', open = up[i] < 40;
    /* the turf, the snow, the crust: a lip over the edge, hanging lower here and there */
    const hang = S.lip + (S.drip ? S.drip * (Math.abs(((wx * .137 + softNoise(wx * .06, 3, 41) * 3) % 1) * 2 - 1) * .7 + hash2(wx >> 1, 7) * .5) : 0);
    if (open && !bare && u <= hang) { const t = K.top, k = u <= 1 ? 0 : u > hang - 1 ? 4 : u > hang - 2.4 ? 3 : u > hang * .55 && hash2(wx, y) > .35 || hash2(wx >> 1, y) > .86 ? 2 : 1; put(o, t[k]); continue; }
    if (open && bare && u <= 3) { put(o, u < 2 ? K.top[3] : K.top[4]); continue; }
    const deep = clamp((d - 3) / 66, 0, 1); let v = 5.35 - Math.pow(deep, .72) * 3.5 + (softNoise(wx * .03, y * .03, 5) - .5) * 1.6 + (softNoise(wx * .11, y * .11, 9) - .5) * .5, rock = null;
    if (S.bw) {                                            // laid by somebody: courses, each shifted against the last
      const row = Math.floor(y / S.bh), sh = (row % 2) * S.bw / 2 + (S.grain ? hash2(row, 12) * S.bw : 0), col = Math.floor((wx + sh) / S.bw), fx = (wx + sh) - col * S.bw, fy = y - row * S.bh; v += (hash2(col, row + 91) - .5) * 1.3; if (fx < 1 || fy < 1) v -= S.groove * 9; else if (fy < 2 || fx < 2) v += .8; else if (fy > S.bh - 2) v -= .6; if (S.grain && hash2(wx >> 3, y * 3 + col) > .82) v -= .7; else if (!S.grain && hash2(wx, y) > .965) v -= .9;
    } else {
      if (S.strata) { const wob = y + softNoise(wx * .02, y * .02, 21) * 16 + softNoise(wx * .09, 0, 22) * 3, band = Math.floor(wob / 7); v += (hash2(band, 31) - .5) * S.strata * 11; if (wob / 7 - band < .16) v -= S.strata * 3; }
      const gx = wx / S.sx, gy = y / S.sy, ci = Math.floor(gx), cj = Math.floor(gy); let f1 = 9, f2 = 9, q1 = null; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const q = seed(ci + a, cj + b), dx = gx - q[0], dy = gy - q[1], e = dx * dx + dy * dy; if (e < f1) { f2 = f1; f1 = e; q1 = q; } else if (e < f2) f2 = e; }
      f1 = Math.sqrt(f1); f2 = Math.sqrt(f2); const gap = f2 - f1, ease = 1 - deep * .55; v += (q1[2] - .5) * (S.facet ? S.facet * 13 : 1.1) * ease; if (S.round) v += (-(gx - q1[0]) * .5 - (gy - q1[1])) * S.round * 7 * ease;
      if (gap < .085) v -= S.groove * 9 * ease; else if (S.facet && gap < .17) v += .8 * ease;
      if (q1[3] < S.stone && f1 < .4 && d > 9) rock = clamp(Math.floor(2.1 - (gy - q1[1]) * 4 - (gx - q1[0]) * 1.6 + BAYER[(wx & 3) + (y & 3) * 4] * .8), 0, 3);
    }
    if (open && !bare && u < hang + 3.2) v -= 2.1; else if (d < 2.6 && u > 4) { const left = far[i - 1] < d, right = far[i + 1] < d, foot = y < h - 1 && far[i + W2] < d; v += foot ? -2.4 : left && !right ? 1.5 : right ? -1.9 : 0; }
    if (rock !== null && v > 1.2) { put(o, K.stone[rock]); continue; }
    put(o, K.ramp[clamp(Math.round(v + BAYER[(wx & 3) + (y & 3) * 4] * .72), 0, 7)]);
  } }
  yield; g.putImageData(im, 0, 0); dressEarth(g, n, tiles, tx0, w, X0); return { c };
}
/* what is in the land and on it: roots, old shells, and a ragged edge of grass, snow or dry straw along the top */
function dressEarth(g, n, tiles, tx0, w, X0) {
  const at = (tx, ty) => (tiles[tx - tx0] || [])[ty], dot = (x, y, c, a = 1, b = 1) => { g.fillStyle = c; g.fillRect(Math.round(x - X0), Math.round(y), a, b); }, css = q => 'rgb(' + q.join() + ')';
  for (let tx = n * PIECE; tx < (n + 1) * PIECE && tx < G.level.w; tx++) for (let ty = 1; ty < ROWS; ty++) {
    if (at(tx, ty) !== '#') continue; const K = earthLook(tx), S = K.s, r = hash2(tx * 3 + 1 + earthSalt() * 5, ty), x = tx * T, y = ty * T, open = !packed(at(tx, ty - 1));
    if (open && at(tx, ty - 1) === ' ' && S.blade) for (let i = 0; i < T; i++) { const q = hash2(x + i, 77), b = Math.floor(S.blade * (.25 + .75 * softNoise((x + i) * .16, 2, 61)) * (K.kind === 'ice' ? 1 : q > .55 ? 1 : .35)); if (b > 0) { dot(x + i, y - b, css(K.top[K.kind === 'ice' ? 0 : 1]), 1, b); if (b > 2) dot(x + i, y - b, css(K.top[0])); } }
    if (open && S.roots && r < .3 * S.roots) { let rx = x + 2 + r * 30, ry = y + S.lip + 2; const long = 10 + hash2(tx, 78) * 20 * S.roots, lean = hash2(tx, 79) - .5, wood = css(K.ramp[1]), lit = css(K.ramp[6]); for (let k = 0; k < long; k++) { if (at(Math.floor(rx / T), Math.floor((ry + 1) / T)) !== '#') break; dot(rx, ry, wood, k < long * .4 ? 2 : 1, 1); if (k < long * .5 && k % 3) dot(rx - 1, ry, lit); ry++; if (hash2(k, tx) > .5) rx += Math.sign(lean + (hash2(tx, k + 9) - .5) * 1.2); if (k === Math.floor(long * .4)) { let sx = rx, sy = ry; for (let z = 0; z < 7; z++) { sx += lean > 0 ? -1 : 1; if (z % 2) sy++; if (at(Math.floor(sx / T), Math.floor(sy / T)) !== '#') break; dot(sx, sy, wood); } } } }
    if (!open && ty > 2 && !S.bw && [[0, 1], [0, -1], [1, 0], [-1, 0]].every(([a, b]) => at(tx + a, ty + b) === '#' || at(tx + a, ty + b) === undefined)) buriedThing(dot, css, K, x, y, r, tx);
  }
}
function buriedThing(dot, css, K, x, y, r, tx) {
  const dark = css(K.ramp[0]), mid = css(K.ramp[3]), lit = css(K.ramp[7]), stone = css(K.ramp[6]);
  if (r > .9975) { const s = [[4, 2, 6], [3, 3, 8], [2, 4, 10], [2, 5, 11], [2, 6, 11], [2, 7, 11], [3, 8, 9], [4, 9, 7]]; for (const [a, b, l] of s) dot(x + a, y + b, stone, l); for (const [a, b] of [[5, 3], [6, 3], [7, 3], [8, 4], [9, 5], [9, 6], [8, 7], [7, 7], [6, 7], [5, 6], [5, 5], [6, 5], [7, 5]]) dot(x + a, y + b, dark); dot(x + 4, y + 2, lit, 4); }      // a shell, wound like a horn
  else if (r > .993) { dot(x + 2, y + 6, stone, 11, 2); for (const [a, b] of [[1, 5], [1, 7], [12, 5], [12, 7]]) dot(x + a, y + b, stone, 2, 2); dot(x + 3, y + 6, lit, 8); }      // a bone
  else if (r > .95) { for (let k = 0; k < 9; k++) dot(x + 3 + k, y + 8 + Math.round(Math.sin(k * .9 + tx) * 1.4), k % 4 === 3 ? mid : dark); }
}
/* drawn before anything else that belongs to the land */
const earthKept = { level: null, pieces: new Map(), work: null };
function earthSign(n, soft) { const L = G.level; let s = ''; for (let j = 0; j < ROWS; j++) { const row = L.grid[j]; for (let i = Math.max(0, n * PIECE - 3), e = Math.min(L.w, (n + 1) * PIECE + 3); i < e; i++) { const c = row[i]; s += c === '#' || soft && (c === 'i' || c === 'q' || c === 'B' || c === '^') ? c : ' '; } } return s; }
function earthNow(n) { const it = paintEarth(n); let q; do q = it.next(); while (!q.done); return q.value; }
function earthLater(n, sign, soft) { if (!earthKept.work) earthKept.work = { n, sign, soft, it: paintEarth(n) }; }
function drawEarth() {
  const K = earthKept; if (K.level !== G.level) { K.level = G.level; K.pieces.clear(); K.work = null; }
  const wide = PIECE * T, many = Math.ceil(G.level.w / PIECE), a = Math.max(0, Math.floor(G.cam.x / wide)), b = Math.min(many - 1, Math.floor((G.cam.x + W + 40) / wide)), was = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  for (let n = a; n <= b; n++) {
    let q = K.pieces.get(n); const sign = earthSign(n);
    if (!q || q.sign !== sign) { if (K.work && K.work.n === n && K.work.sign === sign) { let z; do z = K.work.it.next(); while (!z.done); q = z.value; q.soft = K.work.soft; } else { q = earthNow(n); q.soft = earthSign(n, true); } if (K.work && K.work.n === n) K.work = null; q.sign = sign; K.pieces.set(n, q); }
    else { const soft = earthSign(n, true); if (q.soft !== soft) earthLater(n, sign, soft); }      // something beside the land changed: its edges are mended in passing
    if (!q.empty) ctx.drawImage(q.c, n * wide, 0);
  }
  ctx.imageSmoothingEnabled = was;
  if (!K.work) for (const n of [b + 1, a - 1, b + 2]) if (n >= 0 && n < many && !K.pieces.has(n)) { earthLater(n, earthSign(n), earthSign(n, true)); break; }
  if (K.work) { const end = performance.now() + 2.5; let z; do z = K.work.it.next(); while (!z.done && performance.now() < end); if (z.done) { z.value.sign = K.work.sign; z.value.soft = K.work.soft; K.pieces.set(K.work.n, z.value); K.work = null; } }
}
