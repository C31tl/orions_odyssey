/* =====================================================================
   EASTER EGGS  -  the front page answers when you poke it, and it knows
   what day it is.
   ===================================================================== */
let DAY = (() => { const d = new Date(), m = d.getMonth() + 1, n = d.getDate(); return m === 4 && n === 1 ? 'fools' : m === 12 && n === 31 || m === 1 && n === 1 ? 'newyear' : m === 12 && n >= 24 && n <= 26 ? 'winter' : m === 10 && n === 31 ? 'spooky' : ''; })();
const POKE = { mill: 0, spin: 0, last: 0, orion: -9, juniper: -9, n: 0 };
/* the letters only Juniper needs */
Object.assign(LETTERS, { J: [23, [[7, -30], [13, -31.4], [19, -30.6]], [[14, -31], [14.4, -16], [13.4, -4], [8, -.2], [2.6, -5]]], u: [23, [[2.6, -20], [2.6, -8], [6, -1], [11, -1.4], [15.6, -8]], [[16, -20], [16, -8], [18.6, 0]]], p: [23.5, [[2.6, -20], [3.4, -4], [3, 11]], [[3.4, -11], [7.4, -18.6], [13.6, -18.4], [17, -10], [13, -1.6], [7, -1], [3.6, -5]]] });
const gameWord = () => DAY === 'fools' ? "Juniper's Odyssey" : "Orion's Odyssey";

function titleSpots() { const cx = 23 - OX * .55; return { orion: [cx - 13, 154, 26, 42], juniper: [cx + 14, 168, 26, 28], mill: [79 - OX * .45 - 40, 112, 80, 96] }; }
function handleSecretAnimalPointer__poke(previous, e) {
  previous(e); if (G.screen !== 'title' || e.button !== undefined && e.button !== 0 || UI.list.some(b => inRect(Mouse, b))) return; const S = titleSpots(), hit = r => Mouse.x > r[0] && Mouse.x < r[0] + r[2] && Mouse.y > r[1] && Mouse.y < r[1] + r[3];
  if (hit(S.juniper)) { POKE.juniper = G.time; POKE.n++; Sound.cry('lynx', 1.35, .6); Mouse.click = false; } else if (hit(S.orion)) { POKE.orion = G.time; Sound.play('jump'); Mouse.click = false; } else if (hit(S.mill)) { POKE.mill = Math.min(9, POKE.mill + 3.2); Sound.play('whoosh'); Mouse.click = false; }
}
function drawMill__poked(previous, x, y, s, t) { if (G.screen === 'title') { const dt = clamp(t - POKE.last, 0, .1); POKE.last = t; POKE.mill = Math.max(0, POKE.mill - dt * 1.1); POKE.spin += dt * POKE.mill * 2.2; previous(x, y, s, t + POKE.spin); } else previous(x, y, s, t); }
/* how far each is off the ground, and leaning, after a poke: a jump of surprise; the lynx turns right round in the air every third time */
const pokeHop = (at, h) => { const k = (G.time - at) / .5; return k > 0 && k < 1 ? Math.sin(k * Math.PI) * h : 0; };
const HAT_ROWS = ['......ww', '...rrrww', '..rrrr..', '.rrrrrr.', '.rrrrrr.', 'wwwwwwww', 'wwwwwwww'];
function drawSprite__title(previous, spr, x, y, scale, flip, sx, sy) {
  if (G.screen !== 'title' || spr !== sceneCache.lynx && !(sceneCache['hero' + ((OUTFITS.find(q => q.id === Save.outfit) || OUTFITS[0]).id) + '0'] === spr || sceneCache['hero' + ((OUTFITS.find(q => q.id === Save.outfit) || OUTFITS[0]).id) + '1'] === spr)) return previous(spr, x, y, scale, flip, sx, sy);
  const lynx = spr === sceneCache.lynx, hop = lynx ? pokeHop(POKE.juniper, 15) : pokeHop(POKE.orion, 11), k = (G.time - POKE.juniper) / .5, h = spr.height * scale; ctx.save(); ctx.translate(0, -hop);
  if (lynx && hop && POKE.n % 3 === 0) { ctx.translate(x, y - h / 2); ctx.rotate(-easeInOut(clamp(k, 0, 1)) * TAU); ctx.translate(-x, -y + h / 2); } previous(spr, x, y, scale, flip, sx, sy);
  if (DAY === 'winter') { const hat = airSprite('hat', HAT_ROWS, { r: '#d8323f', w: '#ffffff' }), z = lynx ? 1.15 : 1.55; ctx.imageSmoothingEnabled = false; ctx.drawImage(hat, x - 4.6 * z, y - h - 4.4 * z + (lynx ? 3 : 2), 8 * z, 7 * z); }
  ctx.restore();
}
function drawTitleScene__day(previous, b, t) {
  previous(b, t); if (DAY === 'newyear') { const c = ['#ffe45c', '#ff6b8b', '#6ee7ff', '#9dff8a', '#e58bff']; for (let i = 0; i < 70; i++) { const y = (hash2(i, 91) * 320 + t * (16 + hash2(i, 92) * 22)) % 320 - 30 - OY, x = -OX + hash2(i, 93) * VW + Math.sin(t * 1.5 + i) * 9, f = Math.abs(Math.sin(t * 4 + i)); ctx.fillStyle = c[i % 5]; ctx.fillRect(x, y, 3.4 * f + .8, 2.4); } }
  if (DAY === 'spooky') for (let i = 0; i < 7; i++) { const x = (t * (22 + i * 3) + i * 97) % (VW + 60) - OX - 30, y = 56 + i * 11 + Math.sin(t * 2.4 + i * 2) * 9; drawSprite(batSprite(Math.floor(t * 12 + i) % 4, 'free'), x, y, .55, i % 2 === 0); }
}
