/* =====================================================================
   BACKDROPS  -  the finishing coat.  Clouds with real volume, one more
   range behind the farthest hills, light along every edge, the marks of
   a brush, and a scene of its own behind each page of the menus.
   All of it is painted once and kept; a frame only copies it.
   ===================================================================== */
const newCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };

/* ---------- noise that repeats ---------- */
function smoothNoise(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), h = (i, j) => hash2(xi + i + s * 17, yi + j + s * 31); return lerp(lerp(h(0, 0), h(1, 0), a), lerp(h(0, 1), h(1, 1), a), b); }

const CLOUD_W = 300, CLOUD_H = 140;                         // the clouds themselves are in 84-far-country.js
setTimeout(() => brushwork(), 1200);

/* ---------- one more range, almost the colour of the air ---------- */
const FAR_RANGE = {
  grass: g => { for (let i = 0; i < 7; i++) wrapped(i * 141 + 30, x => peak(g, x, 196, 118 + hash2(i, 111) * 50, 74 + hash2(i, 112) * 46, '#a9c0e8', '#8ba6d8', '#fbfdff')); },
  savanna: g => { wrapped(610, x => { peak(g, x, 196, 250, 118, '#a2708c', '#8a5a80', '#fff0e6'); }); for (let i = 0; i < 5; i++) wrapped(i * 201 + 80, x => { const t = 146 - hash2(i, 113) * 26, w = 70 + hash2(i, 114) * 40; poly(g, [[x - w, 200], [x - w * .8, t + 20], [x - w * .72, t], [x + w * .6, t - 3], [x + w * .7, t + 16], [x + w, 200]], '#b07a86'); poly(g, [[x + w * .2, t - 1], [x + w * .6, t - 3], [x + w * .7, t + 16], [x + w, 200], [x + w * .4, 200]], '#94627a'); }); },
  forest: g => { for (const [base, amp, col, lit, n, s] of [[126, 20, '#5b9486', '#74ab98', 120, 13], [152, 16, '#4a8474', '#629a86', 104, 18]]) { const h = x => wave(x, base, [[amp, 2, base], [amp * .45, 5, 1]]); ridge(g, h, col, col, 100); for (let i = 0; i < n; i++) wrapped(i / n * BG_P, x => pine(g, x, h(i / n * BG_P) + 5, s + hash2(i, base) * s * .9, col, lit)); } },
  ice: g => { for (let i = 0; i < 8; i++) wrapped(i * 122 + 60, x => peak(g, x, 200, 96 + hash2(i, 115) * 40, 92 + hash2(i, 116) * 60, '#a8c6e8', '#84a6d4', '#ffffff')); },
  desert: g => { for (let i = 0; i < 4; i++) wrapped(i * 243 + 120, x => { const t = 138 - hash2(i, 117) * 30, w = 58 + hash2(i, 118) * 46; poly(g, [[x - w * 1.2, 200], [x - w * .82, t + 26], [x - w * .74, t], [x + w * .66, t], [x + w * .78, t + 22], [x + w * 1.2, 200]], '#dca088'); poly(g, [[x + w * .1, t], [x + w * .66, t], [x + w * .78, t + 22], [x + w * 1.2, 200], [x + w * .3, 200]], '#c08484'); for (let k = 0; k < 3; k++) { g.fillStyle = 'rgba(150,84,96,.25)'; g.fillRect(x - w * .76 - k * 3, t + 9 + k * 12, w * 1.5 + k * 6, 2.4); } }); ridge(g, x => wave(x, 178, [[8, 4, 1], [5, 9]]), '#e8b494', '#d89c84', 168); }
};

/* ---------- the finishing coat: brush marks, patches of sun, a lit edge and a shaded one ---------- */
const brushMarks = {};
function brushwork() {
  if (brushMarks[BG_R]) return brushMarks[BG_R]; const w = BG_P, h = BG_H, k = BG_R > 2 ? BG_R : 1, c = newCanvas(w * k, h * k), g = c.getContext('2d'); g.scale(k, k); g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { const x = hash2(i, 121) * w, y = hash2(i, 122) * h, r = 50 + hash2(i, 123) * 90, up = i % 5 < 3; for (const o of [-w, 0, w]) { const q = g.createRadialGradient(x + o, y, 0, x + o, y, r); q.addColorStop(0, up ? 'rgba(255,248,214,.30)' : 'rgba(26,18,70,.24)'); q.addColorStop(1, up ? 'rgba(255,248,214,0)' : 'rgba(26,18,70,0)'); g.save(); g.translate(0, y); g.scale(1, .42); g.translate(0, -y); g.fillStyle = q; g.fillRect(x + o - r, y - r, r * 2, r * 2); g.restore(); } }
  for (let i = 0; i < 5200; i++) { const x = hash2(i, 124) * w, y = hash2(i, 125) * h, l = 2.5 + hash2(i, 126) * 9, a = (hash2(i, 127) - .5) * 1.1, up = hash2(i, 128) > .5; disc(g, x, y, l, .7 + hash2(i, 129) * 1.5, up ? 'rgba(255,255,255,.07)' : 'rgba(10,6,40,.06)', a); if (x < 14) disc(g, x + w, y, l, 1.2, 'rgba(255,255,255,.08)', a); }
  return (brushMarks[BG_R] = c);
}
function finishCoat(c, edge, amount = 1, glow = '#fff6d8') {
  const w = c.width, h = c.height, k = BG_R / 2, g = c.getContext('2d'), t = newCanvas(w, h), q = t.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  q.drawImage(brushwork(), 0, 0, w, h); q.globalCompositeOperation = 'destination-in'; q.drawImage(c, 0, 0); g.globalCompositeOperation = 'overlay'; g.globalAlpha = amount; g.drawImage(t, 0, 0);
  g.globalCompositeOperation = 'source-over';
  for (const [dx, dy, col, a] of [[2.4, 3.4, glow, edge], [-3, 2, '#1a1040', edge * .32]]) { q.globalCompositeOperation = 'copy'; q.drawImage(c, 0, 0); q.globalCompositeOperation = 'destination-out'; for (const o of w > 1500 ? [-w, 0, w] : [0]) q.drawImage(c, dx * k + o, dy * k); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, w, h); g.globalAlpha = a; g.drawImage(t, 0, 0); }
  g.restore(); return c;
}

/* everything the painter keeps for one sky */
function dressScenery(key, light) {
  const far = light ? light.sky[2] : null, art = PAINTERS[key], hi = key === 'void' ? '#c98aff' : light ? mixHex(light.sky[3], '#ffffff', .35) : key === 'forest' || key === 'ice' ? '#c8f4ea' : '#ffe2b0';
  Scenery.layers.forEach((l, i) => { if (l.img === Scenery.base[i]) { const c = newCanvas(l.img.width, l.img.height); c.getContext('2d').drawImage(l.img, 0, 0); l.img = c; } finishCoat(l.img, [.42, .5, .4][i], [.7, .9, 1][i], hi); });
  Scenery.far = null; if (FAR_RANGE[key]) { const c = bgLayer(FAR_RANGE[key]), g = c.getContext('2d'); finishCoat(c, .3, .6, hi); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; const col = light ? mixHex(light.sky[1], light.sky[2], .42) : mixHex(art.sky[art.sky.length - 3][1], art.sky[art.sky.length - 2][1], .45), low = far || art.sky[art.sky.length - 2][1]; g.fillStyle = hexA(col, .5); g.fillRect(0, 0, c.width, c.height); const s = g.createLinearGradient(0, BG_R * (BG_TOP + 60), 0, BG_R * (BG_TOP + 200)); s.addColorStop(0, hexA(low, 0)); s.addColorStop(1, hexA(low, .8)); g.fillStyle = s; g.fillRect(0, 0, c.width, c.height); Scenery.far = c; }
  const mist = newCanvas(BG_P, 120), m = mist.getContext('2d'), mc = light ? mixHex(light.sky[3], light.sky[2], .3) : art.sky[art.sky.length - 1][1]; for (let i = 0; i < 22; i++) { const x = i / 22 * BG_P + hash2(i, 131) * 40, y = 46 + hash2(i, 132) * 40, r = 60 + hash2(i, 133) * 80; for (const o of [-BG_P, 0, BG_P]) { const q = m.createRadialGradient(x + o, 0, 0, x + o, 0, r); q.addColorStop(0, hexA(mc, .26)); q.addColorStop(1, hexA(mc, 0)); m.save(); m.translate(0, y); m.scale(1, .2); m.fillStyle = q; m.fillRect(x + o - r, -r, r * 2, r * 2); m.restore(); } } Scenery.mist = mist;
}

/* ---------- behind the menus ---------- */
const PAGE_LIGHT = {
  grass: { id: 81, sky: ['#4676c0', '#93b4e0', '#ffdcb4', '#ffc68a'], day: 1, orb: [.24, 96, 20], wash: ['#f0a070', .14] },
  savanna: { id: 82, sky: ['#3a2a6a', '#a34c76', '#f58c52', '#ffd272'], orb: [.76, 120, 36] },
  forest: { id: 83, sky: ['#0b2840', '#1a6570', '#58ae98', '#ffdca0'], orb: [.7, 62, 18] },
  ice: { id: 84, sky: ['#0b1140', '#2c3a88', '#6a8ad0', '#c8f0f0'], aurora: 1, wash: ['#5a4ab0', .16] },
  desert: { id: 85, sky: ['#382a78', '#8a54a8', '#ea8aa0', '#ffcaa2'], orb: [.75, 66, 20] }
};
const PAGE_MARK = ['blossoms', 'acacias', 'heartwood', 'icepalace', 'oases'], pageLooks = [];
function pageBackdrop(n, dim = .3, drift = 5) {
  const b = pageLooks[n] || (pageLooks[n] = Object.assign({}, BIOMES[n], { light: PAGE_LIGHT[BIOMES[n].key], landmark: PAGE_MARK[n] })), t = G.time; drawBackground(b, t * drift, 0, t); drawAmbient(b, t);
  const br = branchSprite(b.key), sway = Math.sin(t * .6) * .02; for (const d of [1, -1]) { ctx.save(); ctx.translate(d > 0 ? -OX : -OX + VW, -OY); ctx.scale(d * .9, .9); ctx.rotate(sway * d); ctx.drawImage(br, -10, -8, 190, 120); ctx.restore(); }
  const v = ctx.createRadialGradient(W / 2, H * .5, 60, W / 2, H * .5, Math.max(VW, VH) * .62); v.addColorStop(0, 'rgba(14,8,34,' + dim + ')'); v.addColorStop(.6, 'rgba(14,8,34,' + (dim + .1) + ')'); v.addColorStop(1, 'rgba(10,4,28,' + Math.min(.9, dim + .42) + ')'); ctx.fillStyle = v; fillScreen();
}
