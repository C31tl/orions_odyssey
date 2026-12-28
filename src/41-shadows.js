/* =====================================================================
   SHADOWS  -  every shadow is the shape of whoever casts it, thrown away
   from the sun onto whatever ground is really below: it drapes over ledges,
   stays behind on the ground when its owner takes off, slides away from the
   light and grows softer and paler with height, and stops where land stops.
   ===================================================================== */
const shadowShapes = {};

/* flatten a sprite along the light: how much of the body stands over each column of ground, and where it touches */
function shadowShape(sprite, key, lean) {
  const id = key + ':' + lean; if (shadowShapes[id]) return shadowShapes[id];
  const w = sprite.width, h = sprite.height, px = sprite.getContext('2d').getImageData(0, 0, w, h).data, pad = Math.ceil(Math.abs(lean) * h) + 1, mass = new Float32Array(w + pad * 2), foot = new Float32Array(w + pad * 2);
  let low = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 60) low = y;
  for (let y = 0; y <= low; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 60) { const at = Math.round(x + pad + (low - y) * lean); mass[at]++; if (low - y < 3) foot[at] = 1; }
  const full = Math.max(1, low * .34);
  return (shadowShapes[id] = { from: -w / 2 - pad, body: mass.map(v => Math.min(1, v / full)), foot });
}
/* for things without a sprite of their own: a soft oval */
const ovals = {};
function ovalSprite(w, h) { const k = w + 'x' + h; if (!ovals[k]) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); disc(g, w / 2, h / 2, w / 2, h / 2, '#000'); ovals[k] = c; } return ovals[k]; }

function beastShape(kind, moving, t) {                       // the frame being drawn right now, so legs and wings move in the shadow too
  if (kind === 'bat') { const f = moving ? Math.floor(t * 12) % 4 : Math.floor(t * 2) % 2; return [batSprite(f, 'free'), 'bat' + f, .68]; }
  if (kind === 'owl') return [ovalSprite(moving ? 30 : 15, 16), 'owl' + (moving ? 1 : 0), 1];
  const f = moving ? Math.floor(t * 7) % 2 : 0; return [animalSprite(kind, f, 'free'), kind + f, 1];
}

/* the light: x lean, strength and softness here and now */
function lightHere(x) {
  const p = placeAt(x), cave = G.biome && G.biome.cave && !(p && PLACES[p.kind].sky);
  if (cave || p && !PLACES[p.kind].sky) return [0, .34, 1.5];             // lamplight from above
  const L = G.biome && G.biome.light, orb = L && L.orb ? L.orb[0] : .76, dull = L && L.orb && !L.orb[2];
  const lean = dull ? 0 : Math.round(clamp((.5 - orb) * 1.7, -.5, .5) * 10) / 10;
  return [lean, isNight() ? .26 : dull ? .28 : .44, dull ? 1.6 : 1];
}

const SHADOW_REACH = 190;                                    // above this height nothing is cast
/* floor(x) gives the ground under a column, or null where there is none */
function castShadow([sprite, key, k], cx, feet, scale, flip, floor, light, alpha = 1) {
  const [lean, dark, haze] = light, s = scale * k, S = shadowShape(sprite, key, flip ? -lean : lean), n = S.body.length, x0 = S.from * s, x1 = (S.from + n) * s;
  const ink = G.biome && G.screen === 'play' ? mixHex(G.biome.groundDark, '#1a0a26', .62) : '#1d0f2a', half = (x1 - x0) / 2, from = { x: 0, a: 0, y: 0, t: 0 };
  const flush = X => { if (from.a > 0 && X > from.x) { ctx.globalAlpha = from.a; ctx.fillRect(from.x, from.y, X - from.x, from.t); } };
  ctx.save(); ctx.fillStyle = ink;
  const under = floor(cx, feet), rise = under === null ? 60 : Math.max(0, under - feet), slide = lean * rise * .55, blur = 1 + rise * .055 * haze, grow = 1 + Math.min(rise, 120) * .0012;
  let before = null; const mid0 = cx + slide + (x0 + x1) / 2 * grow, reach = half * grow + blur;
  for (let X = Math.floor(mid0 - reach); X <= mid0 + reach; X++) {
    const gy = floor(X + .5, feet), round = Math.sqrt(Math.max(0, 1 - Math.pow((X + .5 - mid0) / reach, 2))); let a = 0;      // an oval lying on the ground: thin and pale at its ends
    if (gy !== null) {
      const air = Math.max(0, gy - feet), fade = 1 - air / SHADOW_REACH;
      if (fade > 0) {
        const u = (X + .5 - cx - slide) / grow; let m = 0, f = 0;
        for (let j = -2; j <= 2; j++) { let i = (u + j * blur * .5) / s; if (flip) i = -i; i = Math.floor(i - S.from); if (i >= 0 && i < n) { m += S.body[i]; if (!j) f = S.foot[i]; } }
        a = dark * fade * fade * (m / 5) + (air < 2.5 && f ? dark * .3 : 0); a *= .35 + .65 * round;
      }
    }
    a = Math.round(a * alpha * 20) / 20; const step = gy !== null && before !== null ? Math.min(5, Math.abs(gy - before)) : 0, thick = Math.round((1 + 2.6 * round) * 2) / 2 + step; if (gy !== null) before = gy;
    if (a !== from.a || gy !== from.y || thick !== from.t) { flush(X); from.x = X; from.a = a; from.y = gy; from.t = thick; }
  }
  flush(Math.ceil(mid0 + reach) + 1);
  ctx.restore();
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
  const tx = Math.floor(x / T), from = Math.max(0, Math.floor((feet - 5) / T)), key = tx + ',' + from;
  let y = groundMemo[key];
  if (y === undefined) {
    y = null;
    for (let ty = from; ty < Math.min(ROWS, from + 14); ty++) { const ch = tileAt(tx, ty); if (ch === '^' || ch === '~') break; if (isSolidTile(ch) || ch === 'q' || ONEWAY[ch] && platformActive(tx, ty, ch)) { y = ty * T; break; } }
    if (y !== null && y < feet - 6) y = null; groundMemo[key] = y;
  }
  for (const m of G.movers) if (m.on !== false && x >= m.x && x <= m.x + m.w && m.y >= feet - 5 && (y === null || m.y < y)) y = m.y + sagOf(m, x);
  return y;
}

const facing = o => (o.turnF === undefined ? o.dir : o.turnF) < 0;      // the shadow comes round with the body, not ahead of it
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
  else cast(p, [orionSprites[p.onGround ? Math.abs(p.vx) > 20 ? walkPose(strideOf(p)) : 'idle' : 'jump'], 'orion' + (p.onGround ? Math.abs(p.vx) > 20 ? walkPose(strideOf(p)) : 'idle' : 'jump'), 1], 1, facing(p));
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
