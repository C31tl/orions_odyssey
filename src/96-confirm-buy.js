/* =====================================================================
   ARE YOU SURE?  -  nothing is bought with one press. The shop and the
   wardrobe both ask here first, with what it costs and what is left.
   ===================================================================== */
const Buying = { ask: null, was: 0, at: 0 };
/* q: { name, price, unit: 'coin' or 'relic', have, icon(x, y), buy() } */
function askToBuy(q) { Buying.ask = q; Buying.was = UI.focus; Buying.at = G.time; Buying.focus = 0; Buying.screen = G.screen; Sound.play('click'); Keys.clear(); Mouse.click = false; }
function closeBuying(yes) { const q = Buying.ask; Buying.ask = null; UI.focus = Buying.was; Keys.clear(); if (yes) q.buy(); }
function back__buying(previous, ...a) { if (Buying.ask && Buying.screen === G.screen) { closeBuying(false); return; } previous(...a); }
const amountOf = (n, unit) => n.toLocaleString('en-US') + ' ' + unit + (n === 1 ? '' : 's');
function drawWithBuying(previous, ...a) {
  if (Buying.ask && Buying.screen !== G.screen) Buying.ask = null; const q = Buying.ask; if (!q) return previous(...a);
  const mine = UI.focus, moved = Mouse.moved; UI.focus = Buying.was; Mouse.moved = false; previous(...a); UI.focus = clamp(mine, 0, 1); Mouse.moved = moved; if (!Buying.ask) return; if (Buying.first !== q) { Buying.first = q; UI.focus = 0; } UI.list = [];
  if (pixelText) { pixelate(); pixelText = []; } const k = easeOut(clamp((G.time - Buying.at) * 6, 0, 1)), left = q.have - q.price, w = 236, h = 118, x = W / 2 - w / 2, y = 72 + (1 - k) * 10;
  ctx.fillStyle = 'rgba(5,3,15,' + .68 * k + ')'; fillScreen(); ctx.save(); ctx.globalAlpha *= k; panel(x, y, w, h); q.icon(x + 34, y + 38);
  text('Buy ' + q.name + '?', x + 62, y + 15, wide('Buy ' + q.name + '?', 12) > w - 72 ? 9 : 12, '#ffcf4d'); text('Price: ' + amountOf(q.price, q.unit), x + 62, y + 35, 9, '#fff'); text('You have ' + amountOf(q.have, q.unit) + ', leaving ' + left.toLocaleString('en-US') + '.', x + 62, y + 50, 7.5, '#d8d0ee');
  const ready = G.time - Buying.at > .25; UI.button(x + 12, y + h - 40, 102, 28, 'Buy', () => { if (ready) closeBuying(true); }, { color: '#2f7a57' }); UI.button(x + w - 114, y + h - 40, 102, 28, 'Cancel', () => closeBuying(false), { color: '#3d3660' }); ctx.restore();      // a double press does not buy by accident
}
