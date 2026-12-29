/* =====================================================================
   SHADOWS  -  every shadow is the shape of whoever casts it, thrown away
   from the sun onto whatever ground is really below: it drapes over ledges,
   stays behind on the ground when its owner takes off, slides away from the
   light and grows softer and paler with height, and stops where land stops.
   ===================================================================== */
const shadowShapes = {};

/* flatten a sprite along the light: how much of the body stands over each column of ground, and where it touches.
   Given several frames it takes their average, so a trot does not make the shadow flicker. */
function shadowShape(sprites, key, lean) {
  const id = key + ':' + lean; if (shadowShapes[id]) return shadowShapes[id]; const list = Array.isArray(sprites) ? sprites : [sprites], w = list[0].width, h = list[0].height, pad = Math.ceil(Math.abs(lean) * h) + 1, body = new Float32Array(w + pad * 2), foot = new Float32Array(w + pad * 2);
  for (const sprite of list) {
    const px = sprite.getContext('2d').getImageData(0, 0, w, h).data, on = (x, y) => px[(y * w + x) * 4 + 3] > 60, mass = new Float32Array(body.length), touch = new Float32Array(body.length); let low = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (on(x, y)) low = y;
    for (let y = 0; y <= low; y++) for (let x = 0; x < w; x++) if (on(x, y)) { const at = x + pad + (low - y) * lean, a = Math.floor(at), f = at - a; mass[a] += 1 - f; if (a + 1 < mass.length) mass[a + 1] += f; if (low - y < 3) touch[Math.round(at)] = 1; }
    const full = Math.max(1, low * .34); for (let k = 0; k < body.length; k++) { body[k] += Math.min(1, mass[k] / full) / list.length; foot[k] += touch[k] / list.length; }
  }
  return (shadowShapes[id] = { from: -w / 2 - pad, body, foot });
}
/* for things without a sprite of their own: a soft oval */
const ovals = {};
function ovalSprite(w, h) { const k = w + 'x' + h; if (!ovals[k]) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); disc(g, w / 2, h / 2, w / 2, h / 2, '#000'); ovals[k] = c; } return ovals[k]; }

function beastShape(kind) {                                    // one steady shape for each animal, whatever its legs or wings are doing
  if (kind === 'bat') return [[0, 1, 2, 3].map(f => batSprite(f, 'free')), 'bat', .68];
  if (kind === 'owl') return [ovalSprite(22, 16), 'owl', 1];
  return [[animalSprite(kind, 0, 'free'), animalSprite(kind, 1, 'free')], kind, 1];
}

/* the light: x lean, strength and softness here and now */
function lightAt(x) {
  const p = placeAt(x), cave = G.biome && G.biome.cave && !(p && PLACES[p.kind].sky);
  if (cave || p && !PLACES[p.kind].sky) return [0, .34, 1.5];             // lamplight from above
  const L = G.biome && G.biome.light, orb = L && L.orb ? L.orb[0] : .76, dull = L && L.orb && !L.orb[2];
  const lean = dull ? 0 : Math.round(clamp((.5 - orb) * 1.7, -.5, .5) * 10) / 10;
  return [lean, isNight() ? .26 : dull ? .28 : .44, dull ? 1.6 : 1];
}

/* walking in through a doorway the light turns over a few steps, not all at once */
function lightHere(x) {
  let lean = 0, dark = 0, haze = 0; for (let i = -2; i <= 2; i++) { const l = lightAt(x + i * 14); lean += l[0]; dark += l[1]; haze += l[2]; }
  return [Math.round(lean * 4) / 20, dark / 5, haze / 5];
}

const SHADOW_REACH = 190;                                    // above this height nothing is cast
/* floor(x) gives the ground under a column, or null where there is none. Every column works out for itself how far below the
   body it lies, so the shadow bends over a ledge and never jumps; each level stretch is one smooth stroke, with no seams.
   flip runs from 0 to 1 and may be anywhere between while the body turns round. */
function castShadow([sprite, key, k], cx, feet, scale, flip, floor, light, alpha = 1) {
  const [lean, dark, haze] = light, s = scale * k, R = shadowShape(sprite, key, lean), L = shadowShape(sprite, key, -lean || 0), n = R.body.length, turn = +flip, half = -R.from * s; cx = Math.round(cx); feet = Math.round(feet * 2) / 2;
  const at = (arr, u) => { let v = 0; if (turn < 1) { const i = Math.floor(u / s - R.from); if (i >= 0 && i < n) v += R[arr][i] * (1 - turn); } if (turn > 0) { const i = Math.floor(-u / s - L.from); if (i >= 0 && i < n) v += L[arr][i] * turn; } return v; };
  let deep = 0; for (let X = cx - half - 110; X <= cx + half + 110; X += 8) { const y = floor(X, feet); if (y !== null && Math.abs(X - cx) < half + 14 + Math.abs(lean) * .55 * Math.max(0, y - feet)) deep = Math.max(deep, y - feet); } deep = Math.min(deep, SHADOW_REACH);
  const blurAt = air => 1 + air * .055 * haze, growAt = air => 1 + Math.min(air, 120) * .0012, far = lean * deep * .55, reach = half * growAt(deep) + blurAt(deep) + 2, a0 = Math.floor(cx + Math.min(0, far) - reach), a1 = Math.ceil(cx + Math.max(0, far) + reach), hex = G.biome && G.screen === 'play' ? mixHex(G.biome.groundDark, '#1a0a26', .62) : '#1d0f2a';
  let run = null; const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const stroke = () => {
    const q = run; run = null; if (!q || q.length < 2 || !q.some(c => c[2] > .015)) return; const x0 = q[0][0], len = q.length, fill = ctx.createLinearGradient(x0, 0, x0 + len, 0), every = Math.max(1, Math.floor(len / 48));
    for (let i = 0; i < len; i += every) fill.addColorStop((i + .5) / len, 'rgba(' + r + ',' + g + ',' + b + ',' + q[i][2].toFixed(3) + ')');
    ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(x0, q[0][1]); for (const c of q) { ctx.lineTo(c[0], c[1]); ctx.lineTo(c[0] + 1, c[1]); } for (let i = len - 1; i >= 0; i--) { ctx.lineTo(q[i][0] + 1, q[i][1] + q[i][3]); ctx.lineTo(q[i][0], q[i][1] + q[i][3]); } ctx.closePath(); ctx.fill();
  };
  ctx.save(); ctx.globalAlpha *= Math.min(1, alpha);
  for (let X = a0; X <= a1; X++) {
    const gy = floor(X + .5, feet); if (gy === null) { stroke(); continue; }
    const air = Math.max(0, gy - feet), fade = 1 - air / SHADOW_REACH; if (fade <= 0) { stroke(); continue; }
    const blur = blurAt(air), u = (X + .5 - cx - lean * air * .55) / growAt(air), round = Math.sqrt(Math.max(0, 1 - Math.pow(u / (half + blur), 2))); let m = 0; for (let j = -2; j <= 2; j++) m += at('body', u + j * blur * .5);      // an oval lying on the ground: thin and pale at its ends
    const touch = air < 9 ? (at('foot', u - 1) + at('foot', u) + at('foot', u + 1)) / 3 * (1 - air / 9) : 0, a = Math.min(.9, (dark * fade * fade * m / 5 + dark * .3 * touch) * (.35 + .65 * round));
    if (run && Math.abs(run[run.length - 1][1] - gy) > 3) stroke(); (run = run || []).push([X, gy, a, Math.round((1 + 2.6 * round) * 2) / 2]);
  }
  stroke(); ctx.restore();
}

/* what you stand on is not always flat: how far below its highest line the top of a carrier lies at x */
const ROUND_TOPS = {
  tumble: (m, d) => 17 - Math.sqrt(Math.max(0, 289 - d * d)) - 2,
  bubble: (m, d) => 13 - 13 * Math.sqrt(Math.max(0, 1 - d * d / 324)) - 2,
  teeter: (m, d) => m.cy + d * Math.tan(m.ang) - m.y,
  storm: (m, d) => 5 * Math.pow(Math.abs(d) / (m.w / 2), 3)
};
function sagOf(m, x) { const f = m.key && ROUND_TOPS[m.key]; return f ? clamp(f(m, x - m.x - m.w / 2), -30, 14) : 0; }
/* the ground below a point: land, ledges, sand and things that carry you. Water, thorns and pits take no shadow. */
let groundMemo = {};
function shadowFloor(x, feet) {
  const tx = Math.floor(x / T), from = Math.max(0, Math.floor((feet - 5) / T)), key = tx * 64 + from;
  let y = groundMemo[key];
  if (y === undefined) {
    y = null;
    for (let ty = from; ty < Math.min(ROWS, from + 14); ty++) { const ch = tileAt(tx, ty); if (ch === '^' || ch === '~') break; if (isSolidTile(ch) || ch === 'q' || ONEWAY[ch] && platformActive(tx, ty, ch)) { y = ty * T; break; } }
    groundMemo[key] = y;
  }
  if (y !== null && y < feet - 4) y = null;
  for (const m of G.movers) if (m.on !== false && x >= m.x && x <= m.x + m.w && m.y >= feet - 5 && (y === null || m.y < y)) y = m.y + sagOf(m, x);
  return y;
}

const facing = o => clamp((1 - (o.turnF === undefined ? o.dir : o.turnF)) / 2, 0, 1);      // the shadow comes round with the body, not ahead of it
function drawShadows() {
  groundMemo = {};
  const near = o => o.x > G.cam.x - 90 && o.x < G.cam.x + W + 90, at = o => o.x + o.w / 2, cast = (o, shape, scale, flip, a) => castShadow(shape, at(o), o.y + o.h, scale, flip, shadowFloor, lightHere(at(o)), a);
  for (const e of G.enemies) if (!e.dead && near(e)) cast(e, beastShape(e.kind, e.state !== 'dazed' && !(e.rest > 0), e.t), 1.25, facing(e));
  const o = G.boss; if (o && !o.gone && !o.under && near(o)) { if (o.umbra) cast(o, [ovalSprite(58, 40), 'umbra', 1], 1.35, false); else cast(o, beastShape(o.kind, Math.abs(o.vx) > 10, o.t), o.king ? 4 : 2.6, facing(o)); }
  for (const h of G.herd) if (near(h) && !boxHitsSolid(h.x + 4, h.y, 18, 12)) castShadow([ovalSprite(34, 12), 'buffalo', 1], h.x + 13, h.y + h.h, 1, false, shadowFloor, lightHere(h.x));
  for (const s of G.shots) if (near(s)) castShadow([ovalSprite(7, 6), 'shot', 1], s.x + s.w / 2, s.y + s.h, 1, false, shadowFloor, lightHere(s.x), .8);
  const p = G.player; if (!p || p.hidden || p.inWater || p.under) return;
  if (p.riding) p.y += p.sag || 0;
  if (p.form) cast(p, beastShape(p.form, Math.abs(p.vx) > 20 || !p.onGround, p.t), 1.25, facing(p));
  else cast(p, [orionSprites.idle, 'orionstand', 1], 1, facing(p));
  if (p.riding) p.y -= p.sag || 0;
}

/* films and side games have level ground */
const FILM_LIGHT = [-.3, .42, 1];
function castFlat(kind, x, feet, scale, flip, t, moving, ground, alpha, light) { castShadow(ANIMALS[kind] ? beastShape(kind, moving, t) : kind === 'orion' || kind === 'lyra' ? [orionSprites.idle, 'orionidle', 1] : [ovalSprite(26, 20), 'blob', 1], x, feet, scale, flip, typeof ground === 'function' ? ground : () => ground, light || FILM_LIGHT, alpha); }

/* on a round back the rider sits where the surface really is */
function Player_draw__sag(previous, ...args) {
  const m = this === G.player && this.riding, want = m && m.key !== 'teeter' ? clamp(sagOf(m, this.x + this.w / 2), 0, 8) : 0; this.sag = want; if (!want) return previous.apply(this, args);
  ctx.save(); ctx.translate(0, want); previous.apply(this, args); ctx.restore();
}
