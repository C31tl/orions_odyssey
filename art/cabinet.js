/* =====================================================================
   70  THE TROPHY CABINET  -  every deed has a trophy made for it alone.
   Made by art/bake.py from art/trophies.js and art/cabinet.js: change
   those, not this file.
   ===================================================================== */
const TROPHY_ORDER = '@@ORDER@@'.split(' ');
/* drawn twice, by the pixel: once for the shelf and once for the close-up */
const TROPHY_ART = [[36, 43, 'data:image/png;base64,@@SMALL@@'], [52, 62, 'data:image/png;base64,@@BIG@@']].map(([w, h, src]) => { const sheet = new Image(); sheet.src = src; return { w, h, sheet, cuts: {} }; });
function trophyCut(id, big) {                             // one trophy, and the same one still in shadow
  const A = TROPHY_ART[big ? 1 : 0], { w, h, sheet } = A, i = TROPHY_ORDER.indexOf(id); if (A.cuts[id]) return A.cuts[id]; if (i < 0 || !sheet.complete || !sheet.naturalWidth) return null;
  const won = newCanvas(w, h), g = won.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(sheet, (i % 7) * w, Math.floor(i / 7) * h, w, h, 0, 0, w, h);
  const dim = newCanvas(w, h), q = dim.getContext('2d'), im = g.getImageData(0, 0, w, h), d = im.data; for (let k = 0; k < d.length; k += 4) if (d[k + 3]) { const v = Math.floor((d[k] * .3 + d[k + 1] * .59 + d[k + 2] * .11) / 52) * 9; d[k] = 34 + v; d[k + 1] = 25 + v; d[k + 2] = 60 + v * 1.3; } q.putImageData(im, 0, 0);
  return (A.cuts[id] = { won, dim, w, h });
}
/* x: its middle, y: the shelf it stands on, px: the size of one of its pixels (2 is the close-up). gleam 0 to 1 passes a light across it */
function drawTrophy(id, x, y, px, won, gleam) {
  const t = trophyCut(id, px > 1); if (!t) return; const { w, h } = t, X = Math.round(x - w * px / 2), Y = Math.round(y - h * px + px); ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(won ? t.won : t.dim, X, Y, w * px, h * px);
  if (won && gleam > 0 && gleam < 1) { t.light = t.light || newCanvas(w, h); const g = t.light.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.drawImage(t.won, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = 'rgba(255,255,255,.62)'; const at = Math.floor(-8 + gleam * (w + h * .35 + 16)), band = Math.round(w / 9); g.beginPath(); for (let r = 0; r < h; r++) { const s = at - Math.floor(r * .35); g.rect(s, r, band, 1); g.rect(s + band + 2, r, 1, 1); } g.fill(); ctx.drawImage(t.light, X, Y, w * px, h * px); }
  ctx.restore();
}
/* ---------- the cabinet itself ---------- */
function drawShelf(x, y, w, lit) {                        // y: the top of the board
  const g = ctx.createLinearGradient(0, y - 42, 0, y); g.addColorStop(0, '#2b1712'); g.addColorStop(1, '#4e2c1c'); ctx.fillStyle = g; ctx.fillRect(x, y - 42, w, 42);
  for (let i = 0; i < 9; i++) { ctx.fillStyle = 'rgba(20,8,8,.35)'; ctx.fillRect(x + i * w / 9, y - 42, 1, 42); } ctx.fillStyle = 'rgba(12,4,8,.45)'; ctx.fillRect(x, y - 42, w, 4);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y - 42, w, 42); ctx.clip(); for (let i = 0; i < lit; i++) softGlow(x + (i + .5) * w / lit, y - 44, 46, '#ffd08a', .3); ctx.restore();
  ctx.fillStyle = '#c58a4e'; ctx.fillRect(x - 3, y, w + 6, 2); ctx.fillStyle = '#8f5a30'; ctx.fillRect(x - 3, y + 2, w + 6, 3.4); ctx.fillStyle = '#4a2a18'; ctx.fillRect(x - 3, y + 5.4, w + 6, 1.4);
}
function drawDeeds() {
  drawTrophyHall(); deedCatchUp(); const n = DEEDS.filter(d => deedDone(d.id)).length, X = 14, W1 = 286, cw = W1 / 7;
  text('Trophies', 12, 7, 17, '#ffcf4d'); text(n + ' / ' + DEEDS.length + ' won', W - 12, 13, 8, '#fff', 'right');
  const at = i => [X + (i % 7) * cw, 33 + Math.floor(i / 7) * 49.5]; DEEDS.forEach((d, i) => { const [x, y] = at(i); UI.button(x, y, cw, 46, '', () => { deedSel = i; }, { color: '#3a2116' }); });
  ctx.fillStyle = '#5a341e'; ctx.fillRect(X - 6, 28, W1 + 12, 206); ctx.fillStyle = '#a56c3a'; ctx.fillRect(X - 6, 28, W1 + 12, 2); ctx.fillRect(X - 6, 28, 2, 206); ctx.fillStyle = '#2e1810'; ctx.fillRect(X - 6, 232, W1 + 12, 2); ctx.fillRect(X + W1 + 4, 28, 2, 206);
  for (let r = 0; r < 4; r++) drawShelf(X, 33 + r * 49.5 + 43, W1, 4);
  DEEDS.forEach((d, i) => {
    const [x, y] = at(i), done = deedDone(d.id), cx = x + cw / 2, on = deedSel === i, hot = UI.focus === i; if (on) { softGlow(cx, y + 24, 25, '#ffe2a0', .6); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 1.4; ctx.strokeRect(x + 1.5, y + 2, cw - 3, 41); } else if (hot) { ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1; ctx.strokeRect(x + 1.5, y + 2, cw - 3, 41); }
    drawTrophy(d.id, cx, y + 43, 1, done, ((G.time + i * .37) % 7) * 1.3); if (!done && d.count) { const [a, b] = d.count(), k = clamp(a / b, 0, 1); if (k > 0) { ctx.fillStyle = '#1c0f16'; ctx.fillRect(cx - 13, y + 45, 26, 2.4); ctx.fillStyle = '#8fd6f5'; ctx.fillRect(cx - 12.5, y + 45.4, 25 * k, 1.6); } }
  });
  const d = DEEDS[deedSel], x = 310, w = 160, cx = x + w / 2, done = deedDone(d.id); panel(x, 28, w, 206); ctx.save(); ctx.beginPath(); ctx.rect(x + 4, 32, w - 8, 198); ctx.clip();
  if (done) { ctx.translate(cx, 94); for (let i = 0; i < 12; i++) { ctx.save(); ctx.rotate(i * TAU / 12 + G.time * .16); poly(ctx, [[-4, 0], [4, 0], [17, -130], [-17, -130]], 'rgba(255,214,120,.09)'); ctx.restore(); } ctx.translate(-cx, -94); softGlow(cx, 96, 74, '#ffd98a', .42); } ctx.restore();
  disc(ctx, cx, 154, 42, 5, 'rgba(8,4,20,.6)'); drawTrophy(d.id, cx, 155, 2, done, (G.time % 3.4) / 1.5);
  if (done) for (let i = 0; i < 5; i++) { const k = (G.time * .5 + i / 5) % 1; fourPoint(cx + (hash2(i, 3) - .5) * 100, 50 + hash2(i, 4) * 82, Math.sin(k * Math.PI) * 4.4, '#fffbe0'); }
  text(d.name, cx, 162, 12, '#ffcf4d', 'center'); let y = wrapText(d.how, cx, 179, w - 18, 7.5, '#fff', 10, 'center') + 3;
  if (done) text('Won!', cx, y, 8, '#9dff8a', 'center'); else if (d.count) { const [a, b] = d.count(); text(a + ' / ' + b, cx, y, 8, '#8fd6f5', 'center'); }
  drawCoin(cx - 14, 221, G.time); text((done ? '+' : '') + d.coins, cx - 4, 216, 8, done ? '#9dff8a' : '#ffe9a8'); backButton();
}
/* a trophy won: it rises out of its card, and the light goes across it */
function drawDeedNews() {
  const q = deedNews[0]; if (!q || !q.t || !deedShown()) return; const id = q.d.id, name = q.many ? q.many + (q.many > 1 ? ' trophies' : ' trophy') + ' already won' : q.d.name, wideW = Math.max(wide(name, 9), id ? wide('Trophy won!', 7) : 0), w = Math.max(wideW + (id ? 62 : 52), 118), k = easeOut(clamp(Math.min(q.t * 3, (4 - q.t) * 3), 0, 1)), mid = DeviceInfo.mobile && G.screen === 'play', x = mid ? W / 2 - w / 2 : W + OX - k * (w + 6), y = mid ? H + 4 - k * 42 : G.screen === 'complete' ? 100 : H - 42;
  panel(x, y, w, 36, 'rgba(24,18,46,.95)', '#ffd23f');
  if (id && TROPHY_ORDER.includes(id)) { const up = easeOut(clamp((q.t - .25) * 2.4, 0, 1)); softGlow(x + 25, y + 8, 34, '#ffd98a', .55 * up); drawTrophy(id, x + 25, y + 33 + Math.round((1 - up) * 14), 1, true, clamp((q.t - .9) / 1.1, 0, 1)); text('Trophy won!', x + 50, y + 4, 7, '#8fd6f5'); text(name, x + 50, y + 13, 9, '#ffcf4d'); drawCoin(x + 55, y + 28, G.time); text('+' + (q.coins || q.d.coins), x + 63, y + 24, 8, '#fff'); if (up >= 1 && q.t < 1.8) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, r = 18 + (q.t - .65) * 16; fourPoint(x + 25 + Math.cos(a) * r, y + 8 + Math.sin(a) * r, 4 * clamp(1.8 - q.t, 0, 1), '#fff7c4'); } return; }
  disc(ctx, x + 19, y + 28, 11, 2.4, 'rgba(0,0,0,.4)'); drawAnimal(q.d.icon, x + 19, y + 29, q.d.icon === 'owl' ? 1 : 1.3, false, G.time, 'free', true); text(name, x + 37, y + 7, 9, '#ffcf4d'); if (q.d.note) text(q.d.note, x + 37, y + 20, 8, '#fff'); else { drawCoin(x + 42, y + 24, G.time); text('+' + (q.coins || q.d.coins), x + 50, y + 20, 8, '#fff'); }
}
