/* =====================================================================
   75  STARS  -  one painter for the stars in every sky, and one star, the
   one that falls: for Lyra, for Orion, on the TL Studios page and in Starfall.
   ===================================================================== */
const STAR_TINTS = ['#ffffff', '#dbe7ff', '#fff1d6', '#c9dbff', '#ffe2c4'], starDots = new Map();
function starDot(tint) {                                    // a clean hard point of light, painted once
  let c = starDots.get(tint); if (c) return c; c = newCanvas(64, 64); const g = c.getContext('2d'); disc(g, 32, 32, 30, 30, tint); disc(g, 32, 32, 22, 22, '#ffffff'); starDots.set(tint, c); return c;
}
/* the few brightest: the same point with a breath of light and hair-thin glints */
function starBright(g, x, y, r, tint) {
  const a = g.globalAlpha, q = g.createRadialGradient(x, y, 0, x, y, r * 5); q.addColorStop(0, hexA(tint, .34)); q.addColorStop(1, hexA(tint, 0)); g.fillStyle = q; g.fillRect(x - r * 5, y - r * 5, r * 10, r * 10);
  g.globalAlpha = a * .6; for (const [L, W0] of [[r * 3.6, r * .2], [r * .2, r * 3.6]]) poly(g, [[x - L, y], [x, y - W0], [x + L, y], [x, y + W0]], '#ffffff'); g.globalAlpha = a; g.drawImage(starDot(tint), x - r, y - r, r * 2, r * 2);
}
/* place i of a sky w by h: scattered as real stars are, thick here and thin there.  Nearly all are faint, very few are bright */
function skyStar(i, w, h) { const m = hash2(i, 962), k = Math.pow(m, 5); return { x: hash2(i * 3 + 1, 960) * w, y: Math.pow(hash2(i * 7 + 2, 961), 1.2) * h, r: .3 + k * .62, a: .3 + m * m * .7, bright: m > .955, tint: STAR_TINTS[Math.floor(hash2(i, 963) * 5)] }; }
function skyStars(g, n, w, h, t, slide = 0, top = 0, tint = null, size = 1) {
  const a0 = g.globalAlpha, was = g.imageSmoothingEnabled; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  n = Math.round(n * 1.7); for (let i = 0; i < n; i++) { const s = skyStar(i, w, h), x = ((s.x - slide) % w + w) % w, y = top + s.y, tw = 1 - (.12 + .3 * hash2(i, 964)) * (.5 + .5 * Math.sin(t * (.7 + hash2(i, 965) * 1.3) + i * 2.4)), low = 1 - .55 * Math.pow(s.y / h, 2), R = s.r * size, col = tint && i % 3 ? tint : s.tint; g.globalAlpha = a0 * s.a * tw * low; if (s.bright) starBright(g, x, y, R, col); else g.drawImage(starDot(col), x - R, y - R, R * 2, R * 2); }
  g.globalAlpha = a0; g.imageSmoothingEnabled = was;
}
/* the star itself: four soft-sided rays round a white heart, in a warm haze */
function wishStar(x, y, r, T = 0, g = ctx) {
  g.save(); g.translate(x, y); const p = 1 + Math.sin(T * 3.1) * .05; let q = g.createRadialGradient(0, 0, 0, 0, 0, r * 2.4); q.addColorStop(0, 'rgba(255,244,205,.95)'); q.addColorStop(.16, 'rgba(255,228,170,.5)'); q.addColorStop(.5, 'rgba(255,205,150,.14)'); q.addColorStop(1, 'rgba(255,200,150,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r * 2.4, 0, TAU); g.fill();
  const rays = (L, c) => { g.beginPath(); g.moveTo(L, 0); for (let k = 1; k <= 4; k++) { const n = k * Math.PI / 2; g.quadraticCurveTo(0, 0, Math.cos(n) * L, Math.sin(n) * L); } g.closePath(); g.fillStyle = c; g.fill(); };
  rays(r * 1.1 * p, 'rgba(255,214,130,.75)'); rays(r * p, '#fffaf0'); g.beginPath(); g.arc(0, 0, r * .23, 0, TAU); g.fillStyle = '#ffffff'; g.fill(); g.restore();
}
/* the light it leaves: (dx, dy) points back the way it came */
function wishTail(x, y, dx, dy, len, w, T) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(dy, dx)); ctx.imageSmoothingEnabled = true; ctx.globalCompositeOperation = 'lighter';
  for (const [k, col, l] of [[1, '150,170,255', 1], [.56, '255,220,150', .82], [.24, '255,250,232', .58]]) { const L = len * l, h = w * k, g = ctx.createLinearGradient(0, 0, L, 0); g.addColorStop(0, 'rgba(' + col + ',' + (k === 1 ? .22 : k > .5 ? .42 : .9) + ')'); g.addColorStop(1, 'rgba(' + col + ',0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -h); ctx.quadraticCurveTo(L * .32, -h * .5, L, 0); ctx.quadraticCurveTo(L * .32, h * .5, 0, h); ctx.closePath(); ctx.fill(); }
  for (let i = 0; i < 22; i++) { const k = (T * (.9 + hash2(i, 3) * .8) + hash2(i, 4)) % 1, r = (1 - k) * w * .11; ctx.globalAlpha = (1 - k) * .9; ctx.drawImage(starDot(STAR_TINTS[i % 3 + 1]), k * len - r * 2, (hash2(i, 5) - .5) * w * (.8 + k * 2.2) - r * 2, r * 4, r * 4); }
  ctx.restore();
}
