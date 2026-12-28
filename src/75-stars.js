/* =====================================================================
   75  STARS  -  one painter for the stars in every sky, and one star, the
   one that falls: for Lyra, for Orion, on the TL Studios page and in Starfall.
   ===================================================================== */
const STAR_TINTS = ['#ffffff', '#dbe7ff', '#fff1d6', '#c9dbff', '#ffe2c4'], starDots = new Map();
function starDot(tint) {                                    // one point of light as an eye or a lens sees it: a hot middle that dies away quickly, with no edge anywhere
  let c = starDots.get(tint); if (c) return c; c = newCanvas(96, 96); const g = c.getContext('2d'), q = g.createRadialGradient(48, 48, 0, 48, 48, 48);
  for (const [p, a] of [[0, 1], [.12, 1], [.2, .8], [.28, .46], [.4, .2], [.58, .07], [.8, .018], [1, 0]]) q.addColorStop(p, p < .2 ? '#ffffff' : hexA(tint, a)); g.fillStyle = q; g.fillRect(0, 0, 96, 96); starDots.set(tint, c); return c;
}
/* the evening sky: indigo, violet, mauve, rose and peach, each melting into the next.  own is the place's own colours, and part how much of them to keep */
const DUSK = [[0, '#0f1040'], [.12, '#1a1b5a'], [.25, '#2e2d7c'], [.37, '#493c98'], [.48, '#6c4dab'], [.58, '#925fb2'], [.68, '#b872b1'], [.78, '#d98aac'], [.89, '#f1a7a5'], [1, '#ffcba4']];
const NIGHTFALL = [[0, '#080a2a'], [.16, '#10133f'], [.32, '#1d1f5c'], [.48, '#312d78'], [.63, '#4b3e8c'], [.77, '#6b5299'], [.89, '#8d68a2'], [1, '#ab7fa8']];
function duskStops(g, own, part = 0, stops = DUSK) { for (const [p, c] of stops) { if (!own || !part) { g.addColorStop(p, c); continue; } const i = p < .42 ? 0 : p < .74 ? 1 : 2, at = [0, .42, .74, 1], mine = mixHex(own[i], own[i + 1], (p - at[i]) / (at[i + 1] - at[i])); g.addColorStop(p, mixHex(mixHex(c, NIGHTFALL[Math.min(7, Math.floor(p * 7.99))][1], .55), mine, part)); } }
/* soft clouds of chance, 0 to 1; with loop the left edge meets the right */
function skyNoise(x, y, seed, loop = 0) {
  let v = 0, amp = .5; for (let o = 0; o < 4; o++) { const k = 1 << o, X = x * k, Y = y * k, i = Math.floor(X), j = Math.floor(Y), m = loop * k, at = (p, q) => hash2(m ? (p % m + m) % m : p, q * 31 + seed + o * 7), f = u => u * u * (3 - 2 * u), a = f(X - i), b = f(Y - j); v += amp * lerp(lerp(at(i, j), at(i + 1, j), a), lerp(at(i, j + 1), at(i + 1, j + 1), a), b); amp *= .5; } return v / .9375;
}
/* A whole night of stars.  Thousands of pinpricks, crowded where the Milky Way runs and thin beside it, gathered into
   knots and lanes; then a handful that are nearer, brighter and coloured.
   n how many tries, u how large a point is, band(x) where the Milky Way runs, wide how wide, low where they fade into the haze */
function starField(g, w, h, { n = 3000, u = .3, band, wide = .16, low = 1, tint = null, seed = 0, loop = 0, big = 7, cloud = .1 }) {
  const cells = loop || 7, cy = cells * h / w, way = (x, y) => Math.exp(-Math.pow((y / h - band(x / w)) / wide, 2) * 1.4), knots = (x, y) => skyNoise(x / w * cells, y / h * cy, seed + 3, loop), lane = (x, y) => clamp((skyNoise(x / w * cells * 1.6, y / h * cy * 1.6, seed + 40, loop && 0) - .4) * 4, .25, 1), was = g.globalAlpha;
  if (cloud) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 420; i++) { const x = hash2(i, seed + 11) * w, y = (band(x / w) + (hash2(i, seed + 12) + hash2(i, seed + 13) - 1) * wide * 1.3) * h, k = way(x, y) * Math.pow(knots(x, y), 2) * lane(x, y), r = h * (.03 + hash2(i, seed + 14) * .09), col = ['96,120,255', '150,110,240', '120,170,255', '226,130,220'][i % 4]; for (const o of loop ? [-w, 0, w] : [0]) { const q = g.createRadialGradient(x + o, y, 0, x + o, y, r); q.addColorStop(0, 'rgba(' + col + ',' + cloud * k + ')'); q.addColorStop(1, 'rgba(' + col + ',0)'); g.fillStyle = q; g.fillRect(x + o - r, y - r, r * 2, r * 2); } } g.restore(); }
  for (let i = 0; i < n; i++) {
    const x = hash2(i, seed + 21) * w, y = hash2(i, seed + 22) * h * low, k = knots(x, y), keep = .1 + .3 * Math.pow(k, 2) + way(x, y) * lane(x, y) * (.25 + k) * 1.1; if (hash2(i, seed + 23) > keep) continue;
    const m = hash2(i, seed + 24), r = u * (.55 + m * .5 + Math.pow(m, 18) * .7), fade = clamp((1 - y / (h * low)) * 3.4, 0, 1), c = hash2(i, seed + 25); g.globalAlpha = was * fade * (m > .9 ? .85 : .3 + .7 * Math.pow(hash2(i, seed + 26), 1.6)); g.fillStyle = tint && c < .5 ? tint : c < .62 ? '#ffffff' : c < .84 ? '#cfdcff' : c < .94 ? '#ffe9cc' : '#ffcfd8'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  }
  for (let i = 0; i < big; i++) { const x = (i + .15 + hash2(i, seed + 31) * .7) / big * w, y = (.05 + hash2(i, seed + 32) * .62) * h * low, r = u * (5 + Math.pow(hash2(i, seed + 33), 2) * 7); g.globalAlpha = was; g.drawImage(starDot(STAR_TINTS[1 + i % 4]), x - r, y - r, r * 2, r * 2); }
  g.globalAlpha = was;
}
/* the sky over the levels and the story: painted once, w across and joined end to end, with a few points that shimmer */
const skyFields = new Map();
function skyStars(g, n, w, h, t, slide = 0, top = 0, tint = null) {
  const id = [n, Math.round(w), Math.round(h), tint].join(); let c = skyFields.get(id);
  if (!c) { if (skyFields.size > 5) skyFields.delete(skyFields.keys().next().value); c = newCanvas(Math.round(w * 3), Math.round(h * 3)); const q = c.getContext('2d'); q.scale(c.width / w, c.height / h); starField(q, w, h, { n: n * 46, u: .52, band: x => .42 + Math.sin(x * TAU + .6) * .24, wide: .26, tint, loop: 6, seed: n, big: 14, cloud: .08 }); skyFields.set(id, c); }
  const a0 = g.globalAlpha, was = g.imageSmoothingEnabled, off = ((slide % w) + w) % w; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, -off, top, w, h); if (off > 0) g.drawImage(c, w - off, top, w, h);
  shimmer(g, 16, w, h, t, off, top); g.globalAlpha = a0; g.imageSmoothingEnabled = was;
}
function shimmer(g, n, w, h, t, off, top) { const a0 = g.globalAlpha; for (let i = 0; i < n; i++) { const k = Math.pow(.5 + .5 * Math.sin(t * (.8 + hash2(i, 965) * 1.4) + i * 2.4), 3); if (k < .05) continue; const x = ((hash2(i, 966) * w - off) % w + w) % w, y = top + hash2(i, 967) * h * .7, r = 1.5 + hash2(i, 968) * 1.3; g.globalAlpha = a0 * k * .9; g.drawImage(starDot(STAR_TINTS[i % 5]), x - r, y - r, r * 2, r * 2); } g.globalAlpha = a0; }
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
  for (let i = 0; i < 22; i++) { const k = (T * (.9 + hash2(i, 3) * .8) + hash2(i, 4)) % 1, r = (1 - k) * w * .2; ctx.globalAlpha = (1 - k) * .9; ctx.drawImage(starDot(STAR_TINTS[i % 3 + 1]), k * len - r * 2, (hash2(i, 5) - .5) * w * (.8 + k * 2.2) - r * 2, r * 4, r * 4); }
  ctx.restore();
}

/* the moon: one face for every night in the game.  Grey seas that run into one another, and small craters with a lit rim */
let moonArt = null;
function moonFace(x, y, r, g = ctx) {
  if (!moonArt) {
    const R = 120, c = moonArt = newCanvas(R * 2, R * 2), q = c.getContext('2d'), rnd = i => hash2(i, 977); q.translate(R, R); q.beginPath(); q.arc(0, 0, R - 1, 0, TAU); q.clip();
    const base = q.createRadialGradient(-R * .3, -R * .35, R * .1, 0, 0, R); base.addColorStop(0, '#ffffff'); base.addColorStop(.6, '#f1f4ff'); base.addColorStop(1, '#c9d3ee'); q.fillStyle = base; q.fillRect(-R, -R, R * 2, R * 2);
    const seas = [[-.38, -.36, .3], [-.12, -.5, .2], [-.5, -.02, .26], [-.3, .16, .2], [.2, -.3, .19], [.4, -.12, .2], [.46, .12, .15], [.1, -.12, .13]]; let k = 0;
    for (const [a, b, s] of seas) for (let i = 0; i < 16; i++, k++) { const w = rnd(k) * TAU, d = Math.sqrt(rnd(k + 500)) * s * R, X = a * R + Math.cos(w) * d, Y = b * R + Math.sin(w) * d * .8, rr = s * R * (.35 + rnd(k + 900) * .4), m = q.createRadialGradient(X, Y, 0, X, Y, rr); m.addColorStop(0, 'rgba(140,156,204,.13)'); m.addColorStop(.7, 'rgba(140,156,204,.09)'); m.addColorStop(1, 'rgba(140,156,204,0)'); q.fillStyle = m; q.fillRect(X - rr, Y - rr, rr * 2, rr * 2); }
    for (let i = 0; i < 26; i++) { const w = rnd(i + 2000) * TAU, d = Math.sqrt(rnd(i + 2100)) * .9 * R, X = Math.cos(w) * d, Y = Math.sin(w) * d, rr = R * (.018 + Math.pow(rnd(i + 2200), 3) * .06); q.fillStyle = 'rgba(255,255,255,.7)'; q.beginPath(); q.arc(X + rr * .22, Y + rr * .22, rr, 0, TAU); q.fill(); q.fillStyle = 'rgba(160,174,216,.55)'; q.beginPath(); q.arc(X, Y, rr * .86, 0, TAU); q.fill(); }
  }
  const was = g.imageSmoothingEnabled, how = g.imageSmoothingQuality; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(moonArt, x - r, y - r, r * 2, r * 2); g.imageSmoothingEnabled = was; g.imageSmoothingQuality = how;
}
