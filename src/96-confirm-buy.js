/* =====================================================================
   ARE YOU SURE?  -  nothing is bought with one press. The shop and the
   wardrobe both ask here first, with what it costs and what is left.
   ===================================================================== */
const Buying = { ask: null, was: 0, at: 0 };
/* q: { name, price, unit: 'coin' or 'relic', have, icon(x, y), buy() } */
function askToBuy(q) { Buying.ask = q; Buying.got = null; Buying.was = UI.focus; Buying.at = G.time; Buying.focus = 0; Buying.screen = G.screen; Sound.play('click'); Keys.clear(); Mouse.click = false; }
function closeBuying(yes) { const q = Buying.ask; Buying.ask = null; UI.focus = Buying.was; Keys.clear(); if (yes) { q.buy(); Buying.got = q; Buying.gotAt = G.time; } }
function back__buying(previous, ...a) { if (Buying.ask && Buying.screen === G.screen) { closeBuying(false); return; } previous(...a); }
const amountOf = (n, unit) => n.toLocaleString('en-US') + ' ' + unit + (n === 1 ? '' : 's');
/* what you bought comes out to meet you, then is put away; it is only for show and gets in nobody's way */
function drawBought() {
  const q = Buying.got, k = q ? (G.time - Buying.gotAt) / 1.5 : 1; if (!q || k >= 1 || k < 0 || Buying.screen !== G.screen) { Buying.got = null; return; }
  if (pixelText) { pixelate(); pixelText = null; } const up = easeOut(clamp(k * 4, 0, 1)), a = clamp((1 - k) * 4, 0, 1), x = W / 2, y = 132 - up * 10; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = 'rgba(5,3,15,' + .66 * up + ')'; fillScreen(); softGlow(x, y, 88, '#fff0b8', .75 * a);
  for (let i = 0; i < 12; i++) { const r = i / 12 * TAU + k * .7; poly(ctx, [[x + Math.cos(r - .07) * 26, y + Math.sin(r - .07) * 26], [x + Math.cos(r) * (52 + i % 2 * 12), y + Math.sin(r) * (52 + i % 2 * 12)], [x + Math.cos(r + .07) * 26, y + Math.sin(r + .07) * 26]], 'rgba(255,228,120,.5)'); }
  ctx.save(); ctx.translate(x, y); const s = .4 + up * 1.2 + Math.sin(clamp(k * 5, 0, 1) * Math.PI) * .25; ctx.scale(s, s); q.icon(0, 0); ctx.restore(); for (let i = 0; i < 10; i++) { const r = i * 2.4, d = 22 + easeOut(clamp(k * 1.6, 0, 1)) * (34 + hash2(i, 5) * 26); fourPoint(x + Math.cos(r) * d, y + Math.sin(r) * d, 4 * (1 - k), i % 2 ? '#ffffff' : '#ffe45c'); }
  { const s1 = q.name + ' is yours!', bw = wide(s1, 13) + 28; panel(x - bw / 2, y + 48, bw, 24); text(s1, x, y + 53, 13, '#ffcf4d', 'center'); } ctx.restore();
}
function drawWithBuying(previous, ...a) {
  if (Buying.ask && Buying.screen !== G.screen) Buying.ask = null; const q = Buying.ask; if (!q) { previous(...a); drawBought(); return; }
  const mine = UI.focus, moved = Mouse.moved; UI.focus = Buying.was; Mouse.moved = false; previous(...a); UI.focus = clamp(mine, 0, 1); Mouse.moved = moved; if (!Buying.ask) return; if (Buying.first !== q) { Buying.first = q; UI.focus = 0; } UI.list = [];
  if (pixelText) { pixelate(); pixelText = null; }             // the page behind is finished, so the box can lie on top of it, sharp
  const k = easeOut(clamp((G.time - Buying.at) * 6, 0, 1)), left = q.have - q.price, w = 250, h = 138, x = W / 2 - w / 2, y = 62 + (1 - k) * 10, tx = x + 76, coin = q.unit === 'coin', money = (n, X, Y, c) => { if (coin) drawCoin(X + 4, Y + 5, 0); else drawStar(X + 4, Y + 5, 5, 0, GOLD_STAR); text(n.toLocaleString('en-US'), X + 13, Y, 10, c); };
  ctx.fillStyle = 'rgba(5,3,15,' + .72 * k + ')'; fillScreen(); ctx.save(); ctx.globalAlpha *= k; panel(x, y, w, h); panel(x + 12, y + 14, 54, 62, '#1b1238'); softGlow(x + 39, y + 45, 30, '#ffe9a8', .4); q.icon(x + 39, y + 45 + Math.sin(G.time * 2.4));
  text('Buy ' + q.name + '?', tx, y + 14, wide('Buy ' + q.name + '?', 13) > w - 88 ? 10 : 13, '#ffcf4d'); if (q.say) wrapText(q.say, tx, y + 32, w - 88, 7.5, '#d8d0ee', 9);
  text('Price', tx, y + 55, 7, '#a99fc8'); money(q.price, tx, y + 65, '#fff'); inkLine([[tx + 74, y + 70], [tx + 88, y + 70]], 1.6, '#a99fc8'); inkLine([[tx + 84, y + 66], [tx + 88, y + 70], [tx + 84, y + 74]], 1.6, '#a99fc8'); text('Left after', tx + 100, y + 55, 7, '#a99fc8'); money(left, tx + 100, y + 65, left < q.price ? '#ffc48a' : '#9dff8a');
  const ready = G.time - Buying.at > .25; UI.button(x + 12, y + h - 42, 110, 29, 'Buy', () => { if (ready) closeBuying(true); }, { color: '#2f7a57' }); UI.button(x + w - 122, y + h - 42, 110, 29, 'Cancel', () => closeBuying(false), { color: '#3d3660' }); ctx.restore();      // a double press does not buy by accident
}
