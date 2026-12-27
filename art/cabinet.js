/* =====================================================================
   70  THE TROPHY CABINET  -  every deed has a trophy made for it alone.
   Made by art/bake.py from art/trophies.js and art/cabinet.js: change
   those, not this file.
   ===================================================================== */
const TROPHY_ORDER = '@@ORDER@@'.split(' '), TROPHY_CELL = [320, 384], TROPHY_SHEET = new Image(); TROPHY_SHEET.src = 'data:image/webp;base64,@@SHEET@@';
const trophyCuts = {};
function trophyCut(id) {                                  // one trophy, and the same one still in shadow
  if (trophyCuts[id]) return trophyCuts[id]; const i = TROPHY_ORDER.indexOf(id), [w, h] = TROPHY_CELL; if (i < 0 || !TROPHY_SHEET.complete || !TROPHY_SHEET.naturalWidth) return null;
  const won = newCanvas(w, h), g = won.getContext('2d'); g.drawImage(TROPHY_SHEET, (i % 7) * w, Math.floor(i / 7) * h, w, h, 0, 0, w, h);
  const dim = newCanvas(w, h), q = dim.getContext('2d'); q.filter = 'grayscale(1)'; q.drawImage(won, 0, 0); q.filter = 'none'; q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(34,24,64,.8)'; q.fillRect(0, 0, w, h);
  return (trophyCuts[id] = { won, dim });
}
let trophyGleam = null;
/* x: its middle, y: the shelf it stands on, h: how tall. gleam 0 to 1 passes a light across it */
function drawTrophy(id, x, y, h, won, gleam) {
  const t = trophyCut(id); if (!t) return; const [cw, ch] = TROPHY_CELL, w = h * cw / ch, top = y - h * 232 / 240; ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(won ? t.won : t.dim, x - w / 2, top, w, h);
  if (won && gleam > 0 && gleam < 1) { trophyGleam = trophyGleam || newCanvas(cw, ch); const g = trophyGleam.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cw, ch); g.drawImage(t.won, 0, 0); g.globalCompositeOperation = 'source-in'; const q = -80 + gleam * (cw + 160), f = g.createLinearGradient(q - 44, 0, q + 44, 34); f.addColorStop(0, 'rgba(255,255,255,0)'); f.addColorStop(.5, 'rgba(255,255,255,.8)'); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.fillRect(0, 0, cw, ch); ctx.drawImage(trophyGleam, x - w / 2, top, w, h); }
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
  pageBackdrop(0, .5); deedCatchUp(); const n = DEEDS.filter(d => deedDone(d.id)).length, X = 14, W1 = 286, cw = W1 / 7;
  text('Trophies', 12, 7, 17, '#ffcf4d'); text(n + ' / ' + DEEDS.length + ' won', W - 12, 13, 8, '#fff', 'right');
  const at = i => [X + (i % 7) * cw, 33 + Math.floor(i / 7) * 49.5]; DEEDS.forEach((d, i) => { const [x, y] = at(i); UI.button(x, y, cw, 46, '', () => { deedSel = i; }, { color: '#3a2116' }); });
  ctx.fillStyle = '#5a341e'; ctx.fillRect(X - 6, 28, W1 + 12, 206); ctx.fillStyle = '#a56c3a'; ctx.fillRect(X - 6, 28, W1 + 12, 2); ctx.fillRect(X - 6, 28, 2, 206); ctx.fillStyle = '#2e1810'; ctx.fillRect(X - 6, 232, W1 + 12, 2); ctx.fillRect(X + W1 + 4, 28, 2, 206);
  for (let r = 0; r < 4; r++) drawShelf(X, 33 + r * 49.5 + 43, W1, 4);
  DEEDS.forEach((d, i) => {
    const [x, y] = at(i), done = deedDone(d.id), cx = x + cw / 2, on = deedSel === i, hot = UI.focus === i; if (on) { softGlow(cx, y + 24, 25, '#ffe2a0', .6); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 1.4; ctx.strokeRect(x + 1.5, y + 2, cw - 3, 41); } else if (hot) { ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1; ctx.strokeRect(x + 1.5, y + 2, cw - 3, 41); }
    drawTrophy(d.id, cx, y + 43.6, on ? 42 : 39, done, ((G.time + i * .37) % 7) * 1.3); if (!done && d.count) { const [a, b] = d.count(), k = clamp(a / b, 0, 1); if (k > 0) { ctx.fillStyle = '#1c0f16'; ctx.fillRect(cx - 13, y + 45, 26, 2.4); ctx.fillStyle = '#8fd6f5'; ctx.fillRect(cx - 12.5, y + 45.4, 25 * k, 1.6); } }
  });
  const d = DEEDS[deedSel], x = 310, w = 160, cx = x + w / 2, done = deedDone(d.id); panel(x, 28, w, 206); ctx.save(); ctx.beginPath(); ctx.rect(x + 4, 32, w - 8, 198); ctx.clip();
  if (done) { ctx.translate(cx, 94); for (let i = 0; i < 12; i++) { ctx.save(); ctx.rotate(i * TAU / 12 + G.time * .16); poly(ctx, [[-4, 0], [4, 0], [17, -130], [-17, -130]], 'rgba(255,214,120,.09)'); ctx.restore(); } ctx.translate(-cx, -94); softGlow(cx, 96, 74, '#ffd98a', .42); } ctx.restore();
  disc(ctx, cx, 154, 42, 5, 'rgba(8,4,20,.6)'); drawTrophy(d.id, cx, 153, 116, done, (G.time % 3.4) / 1.5);
  if (done) for (let i = 0; i < 5; i++) { const k = (G.time * .5 + i / 5) % 1; fourPoint(cx + (hash2(i, 3) - .5) * 100, 50 + hash2(i, 4) * 82, Math.sin(k * Math.PI) * 4.4, '#fffbe0'); }
  text(d.name, cx, 162, 12, '#ffcf4d', 'center'); let y = wrapText(d.how, cx, 179, w - 18, 7.5, '#fff', 10, 'center') + 3;
  if (done) text('Won!', cx, y, 8, '#9dff8a', 'center'); else if (d.count) { const [a, b] = d.count(); text(a + ' / ' + b, cx, y, 8, '#8fd6f5', 'center'); }
  drawCoin(cx - 14, 221, G.time); text((done ? '+' : '') + d.coins, cx - 4, 216, 8, done ? '#9dff8a' : '#ffe9a8'); backButton();
}
/* a trophy won: it rises out of its card, and the light goes across it */
function drawDeedNews() {
  const q = deedNews[0]; if (!q || !q.t || !deedShown()) return; const id = q.d.id, name = q.many ? q.many + ' trophies already won' : q.d.name, wideW = Math.max(wide(name, 9), id ? wide('Trophy won!', 7) : 0), w = Math.max(wideW + (id ? 62 : 52), 118), k = easeOut(clamp(Math.min(q.t * 3, (4 - q.t) * 3), 0, 1)), mid = DeviceInfo.mobile && G.screen === 'play', x = mid ? W / 2 - w / 2 : W + OX - k * (w + 6), y = mid ? H + 4 - k * 42 : G.screen === 'complete' ? 100 : H - 42;
  panel(x, y, w, 36, 'rgba(24,18,46,.95)', '#ffd23f');
  if (id && TROPHY_ORDER.includes(id)) { const up = easeOut(clamp((q.t - .25) * 2.4, 0, 1)), h = 34 + up * 20; softGlow(x + 25, y + 8, 34, '#ffd98a', .55 * up); drawTrophy(id, x + 25, y + 33, h, true, clamp((q.t - .9) / 1.1, 0, 1)); text('Trophy won!', x + 50, y + 4, 7, '#8fd6f5'); text(name, x + 50, y + 13, 9, '#ffcf4d'); drawCoin(x + 55, y + 28, G.time); text('+' + (q.coins || q.d.coins), x + 63, y + 24, 8, '#fff'); if (up >= 1 && q.t < 1.8) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, r = 18 + (q.t - .65) * 16; fourPoint(x + 25 + Math.cos(a) * r, y + 8 + Math.sin(a) * r, 4 * clamp(1.8 - q.t, 0, 1), '#fff7c4'); } return; }
  disc(ctx, x + 19, y + 28, 11, 2.4, 'rgba(0,0,0,.4)'); drawAnimal(q.d.icon, x + 19, y + 29, q.d.icon === 'owl' ? 1 : 1.3, false, G.time, 'free', true); text(name, x + 37, y + 7, 9, '#ffcf4d'); drawCoin(x + 42, y + 24, G.time); text('+' + (q.coins || q.d.coins), x + 50, y + 20, 8, '#fff');
}
