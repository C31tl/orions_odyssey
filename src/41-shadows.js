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
  let last = null, runX = 0, runA = 0, runY = 0;
  const flush = X => { if (runA > 0 && X > runX) { ctx.globalAlpha = runA; ctx.fillRect(runX, runY, X - runX, 2); ctx.globalAlpha = runA * .5; ctx.fillRect(runX, runY + 2, X - runX, 1.4); } };
  ctx.save(); ctx.fillStyle = '#140a1e';
  const under = floor(cx, feet), rise = under === null ? 60 : Math.max(0, under - feet), slide = lean * rise * .55, blur = 1 + rise * .055 * haze, grow = 1 + Math.min(rise, 120) * .0012;
  for (let X = Math.floor(cx + slide + x0 * grow - blur); X <= cx + slide + x1 * grow + blur; X++) {
    const gy = floor(X + .5, feet); let a = 0;
    if (gy !== null) {
      const air = Math.max(0, gy - feet), fade = 1 - air / SHADOW_REACH;
      if (fade > 0) {
        const u = (X + .5 - cx - slide) / grow; let m = 0, f = 0;
        for (let j = -2; j <= 2; j++) { let i = (u + j * blur * .5) / s; if (flip) i = -i; i = Math.floor(i - S.from); if (i >= 0 && i < n) { m += S.body[i]; if (!j) f = S.foot[i]; } }
        a = dark * fade * fade * (m / 5) + (air < 2.5 && f ? dark * .38 : 0);
      }
    }
    a = Math.round(a * alpha * 16) / 16;
    if (a !== runA || gy !== runY) { flush(X); runX = X; runA = a; runY = gy; }
  }
  flush(Math.ceil(cx + slide + x1 * grow + blur) + 1);
  ctx.restore();
}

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
  for (const m of G.movers) if (m.on !== false && x >= m.x && x <= m.x + m.w && m.y >= feet - 5 && (y === null || m.y < y)) y = m.y;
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
  if (p.form) cast(p, beastShape(p.form, Math.abs(p.vx) > 20 || !p.onGround, p.t), 1.25, facing(p));
  else cast(p, [orionSprites[p.onGround ? Math.abs(p.vx) > 20 ? walkPose(strideOf(p)) : 'idle' : 'jump'], 'orion' + (p.onGround ? Math.abs(p.vx) > 20 ? walkPose(strideOf(p)) : 'idle' : 'jump'), 1], 1, facing(p));
}

/* films and side games have level ground */
const FILM_LIGHT = [-.3, .42, 1];
function castFlat(kind, x, feet, scale, flip, t, moving, ground, alpha, light) { castShadow(ANIMALS[kind] ? beastShape(kind, moving, t) : kind === 'orion' || kind === 'lyra' ? [orionSprites.idle, 'orionidle', 1] : [ovalSprite(26, 20), 'blob', 1], x, feet, scale, flip, typeof ground === 'function' ? ground : () => ground, light || FILM_LIGHT, alpha); }
