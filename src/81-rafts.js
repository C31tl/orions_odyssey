/* =====================================================================
   RAFTS  -  what carries you through the air, and who carries it.
   ===================================================================== */
function flyerUnder(x, y, t, body, wing, spot, glow) {      // a small stout insect, working hard
  const f = Math.sin(t * 34) > 0, bx = Math.round(x), by = Math.round(y + Math.sin(t * 7 + x) * .8); if (glow) softGlow(bx, by + 2, 11, glow, .5); ctx.fillStyle = wing;
  if (f) { ctx.fillRect(bx - 7, by - 3, 5, 2); ctx.fillRect(bx - 8, by - 4, 3, 1); ctx.fillRect(bx + 2, by - 3, 5, 2); ctx.fillRect(bx + 5, by - 4, 3, 1); } else { ctx.fillRect(bx - 7, by + 1, 5, 2); ctx.fillRect(bx - 7, by + 3, 3, 1); ctx.fillRect(bx + 2, by + 1, 5, 2); ctx.fillRect(bx + 4, by + 3, 3, 1); }
  ctx.fillStyle = '#1c1220'; ctx.fillRect(bx - 3, by - 2, 6, 5); ctx.fillRect(bx - 2, by - 3, 4, 7); ctx.fillStyle = body; ctx.fillRect(bx - 2, by - 1, 4, 3); ctx.fillRect(bx - 1, by - 2, 2, 5); ctx.fillStyle = spot; ctx.fillRect(bx - 1, by - 1, 1, 1); ctx.fillRect(bx + 1, by + 1, 1, 1); ctx.fillStyle = '#1c1220'; ctx.fillRect(bx - 2, by - 5, 1, 2); ctx.fillRect(bx + 1, by - 5, 1, 2);
}
const CREW = { grass: ['#e8483c', 'rgba(255,255,255,.8)', '#2a1420'], savanna: ['#f0a030', 'rgba(255,240,200,.85)', '#4a2810'], forest: ['#cfe8b0', 'rgba(210,255,230,.8)', '#5a7a58', '#7dffc8'], ice: ['#e8f6ff', 'rgba(190,226,255,.9)', '#6fa8d8', '#bfe8ff'], void: ['#b46cff', 'rgba(220,170,255,.8)', '#2a1040', '#a24bff'] };
Mover.prototype.draw = function () {
  const b = this.key ? G.biome : groundLook(clamp(Math.floor((this.x + this.w / 2) / T), 0, G.level.w - 1)), x = Math.round(this.x), y = Math.round(this.y), w = this.w, t = this.t, k = b.key, px = (dx, dy, a, h, c) => { ctx.fillStyle = c; ctx.fillRect(x + dx, y + dy, a, h); };
  if (k === 'desert') {                                    // a carpet: it ripples, and nobody asks how
    const wave = i => Math.round(Math.sin(t * 5 + i * .16) * 1.5 * Math.min(1, Math.abs(i - w / 2) / 9));
    for (let i = -3; i < w + 3; i++) { const v = wave(i), edge = i < 1 || i > w - 2, band = i % 10; if (i < 0 || i >= w) { if (i % 2 === 0) { px(i, v + 1, 1, 5, '#ffd977'); } continue; } px(i, v - 1, 1, 7, '#3a1220'); px(i, v, 1, 5, edge ? '#ffcf5a' : '#c23a4a'); px(i, v, 1, 1, edge ? '#fff0b8' : '#ec6a68'); px(i, v + 4, 1, 1, '#e0a63a'); if (band > 3 && band < 7) px(i, v + 2 - (band === 5 ? 1 : 0), 1, band === 5 ? 3 : 1, '#ffd977'); }
    softGlow(x + w / 2, y + 12, 22, '#ffe09a', .22); for (let i = 0; i < 5; i++) { const q = (t * .7 + i / 5) % 1; ctx.globalAlpha = 1 - q; px(5 + i * (w - 10) / 4, 8 + q * 12, 1.4, 1.4, '#fff0b8'); ctx.globalAlpha = 1; } return;
  }
  const c = CREW[k] || CREW.grass; for (const s of [.2, .8]) flyerUnder(x + w * s, y + 13, t + s, c[0], c[1], c[2], c[3]);
  if (k === 'forest') {                                    // the cap of a toadstool, gills below
    for (let i = 0; i < w; i++) { const u = Math.abs(i - w / 2 + .5) / (w / 2), rise = Math.round(Math.pow(u, 5) * 3); px(i, rise, 1, 6 - Math.min(2, rise), '#241a30'); px(i, rise, 1, 4 - Math.min(2, rise), u > .92 ? '#5a3b72' : '#8a5cb0'); px(i, rise, 1, 1, '#c79ae4'); if (rise < 2) px(i, 5, 1, 2, i % 3 ? '#e6d6c0' : '#a08e88'); } for (const [i, r] of [[.17, 3], [.45, 4], [.76, 3]]) px(Math.round(w * i), 1, r, 2, '#f4e6ff');
  } else if (k === 'ice') {                                // a raft of packed snow
    px(0, 0, w, 8, '#3f719c'); px(1, 1, w - 2, 6, '#a9d8f2'); px(1, 5, w - 2, 2, '#7ab6dc'); px(0, -1, w, 3, '#ffffff'); for (let i = 2; i < w - 2; i++) { const h = Math.round(hash2(i, 5) * 2 + (i % 7 === 3 ? 2 : 0)); if (h > 0) px(i, 2, 1, h, '#ffffff'); } for (const i of [.24, .62]) px(Math.round(w * i), 8, 2, 3, '#bfe8fb');
  } else if (k === 'savanna') {                            // reeds, tied across
    px(0, 0, w, 8, '#4a2a14'); for (let j = 0; j < 3; j++) { px(1, 1 + j * 2, w - 2, 2, ['#e8c878', '#cfa050', '#b08038'][j]); } px(1, 1, w - 2, 1, '#fbe6a8'); for (const i of [.12, .5, .84]) { px(Math.round(w * i), 0, 3, 8, '#8a4a28'); px(Math.round(w * i), 1, 1, 6, '#c0703c'); } for (let i = 3; i < w - 3; i += 5) px(i, 8, 1, 1 + Math.floor(hash2(i, 3) * 3), '#cfa050');
  } else if (k === 'void') { px(0, 0, w, 8, '#1a0c2c'); px(1, 1, w - 2, 6, '#54307c'); px(1, 1, w - 2, 1, '#c79aff'); for (let i = 4; i < w - 4; i += 9) px(i, 3, 4, 2, '#8a4bd0');
  } else {                                                 // one great leaf
    for (let i = 0; i < w; i++) { const u = (i - w / 2 + .5) / (w / 2), a = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(u), 3))), h = Math.round(2 + a * 5); px(i, 0, 1, h + 1, '#1f4a22'); px(i, 0, 1, h, '#4fa03e'); px(i, 0, 1, 1, '#a6e070'); px(i, Math.max(1, h - 2), 1, 1, '#3c8432'); if (i % 6 === 2 && h > 4) { px(i, 2, 1, 2, '#7cc858'); px(i + 1, 4, 1, 1, '#7cc858'); } } px(2, 2, w - 4, 1, '#86d05e'); px(w, 1, 4, 2, '#3c8432');
  }
};
