/* =====================================================================
   HOW TO PLAY  -  shown, rather than told
   ===================================================================== */
const HELP_PAGES = [['Controls', helpControls], ['Daze and Possess', helpPossess], ['A Level', helpLevel], ['Good to Know', helpThings], ['Look Out!', helpHazards]];

function cap(x, y, label, o = {}) {                         // a key (or a round button), returns where it ends
  const w = o.round ? 15 : Math.max(15, wide(label, 8) + 9);
  if (o.round) { disc(ctx, x + 7.5, y + 8.5, 7.5, 7.5, '#130b22'); disc(ctx, x + 7.5, y + 7, 7.5, 7.5, o.round); disc(ctx, x + 6, y + 4.6, 4, 2.2, 'rgba(255,255,255,.3)'); }
  else { ctx.fillStyle = '#130b22'; ctx.fillRect(x, y, w, 16); ctx.fillStyle = '#8f86b4'; ctx.fillRect(x + 1, y + 1, w - 2, 13); ctx.fillStyle = '#f3eefc'; ctx.fillRect(x + 1, y + 1, w - 2, 11); }
  text(label, x + w / 2, y + 2.5, 8, o.round ? '#fff' : '#2a1d48', 'center', o.round ? undefined : false); return x + w + 3;
}
function capRow(x, y, caps, label, round) { let q = x; for (const c of caps) q = cap(q, y, c, round ? { round: Array.isArray(round) ? round[0] : round } : {}); text(label, q + 3, y + 3.5, 8, '#fff'); }
function view(x, y, w, h, b, paint, ground = 14) {          // a little window onto the world
  const B = BIOMES[b], gy = y + h - ground; ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, gy); g.addColorStop(0, B.sky[0]); g.addColorStop(1, B.sky[1]); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  disc(ctx, x + w * .22, gy + 6, w * .34, 21, B.far); disc(ctx, x + w * .8, gy + 8, w * .4, 26, B.mid); ctx.fillStyle = B.ground; ctx.fillRect(x, gy, w, ground); ctx.fillStyle = B.groundDark; for (let i = 0; i < w / 14; i++) ctx.fillRect(x + i * 14 + hash2(i, 3) * 8, gy + 6 + hash2(i, 5) * 4, 4, 2); ctx.fillStyle = B.top; ctx.fillRect(x, gy, w, 3);
  paint(x, gy, B); ctx.restore(); ctx.strokeStyle = '#a3713f'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
}
function orion(x, y, s, flip, jump) { drawSprite(jump ? orionSprites.jump : orionSprites.idle, x, y, s, !!flip); }
function under(x, y, w, lines, size = 8) { lines.forEach((s, i) => text(s, x + w / 2, y + i * 11, size, '#fff', 'center')); }
function arrowTo(x, y) { poly(ctx, [[x, y - 5], [x + 7, y], [x, y + 5]], '#ffcf4d'); }
function stunned(x, y) { for (let i = 0; i < 3; i++) { const a = G.time * 4 + i * TAU / 3; drawStar(x + Math.cos(a) * 11, y + Math.sin(a) * 3, 3, G.time, '#ffe45c'); } }

function helpControls() {
  const keys = y => { text('KEYBOARD', 46, y, 8, '#ffcf4d'); y += 14; [[['\u2190', '\u2192'], 'Move'], [['SPACE'], 'Jump (hold: higher)'], [['E'], 'Possess a dazed animal'], [['Z'], 'Attack or ability'], [['Q'], 'Back to Orion'], [['\u2193'], 'Drop through a ledge'], [['1', '2', '3'], 'Power-ups'], [['P'], 'Pause']].forEach(([c, s], i) => capRow(46 + (i % 2) * 190, y + (i >> 1) * 19, c, s)); return y + 82; };
  const touch = y => { text('TOUCH', 46, y, 8, '#ffcf4d'); y += 14; [['Joystick: move', 'Jump: hold to go higher'], ['Possess: when an animal is dazed', 'Ability: attack'], ['Orion: leave the animal', 'Top right: power-ups and pause']].forEach((r, i) => r.forEach((s, k) => { disc(ctx, 51 + k * 190, y + 5 + i * 14, 3, 3, ['#8fd6f5', '#ffcf4d', '#c79bff'][i]); text(s, 60 + k * 190, y + i * 14, 8, '#fff'); })); return y + 48; };
  const pad = y => { text('CONTROLLER', 46, y, 8, '#ffcf4d'); y += 13; [['A', 'Jump', '#3f9a4c'], ['X', 'Ability', '#3a6fd0'], ['Y', 'Possess', '#c9932a'], ['B', 'Orion', '#c43c46']].forEach(([c, s, col], i) => { cap(46 + i * 96, y, c, { round: col }); text(s, 65 + i * 96, y + 3.5, 8, '#fff'); }); return y + 24; };
  let y = 47; for (const part of DeviceInfo.mobile ? [touch, pad, keys] : [keys, pad, touch]) y = part(y);
}
function helpPossess() {
  const t = G.time, u = t * .7 % 1, h = Math.sin(u * Math.PI) * 26, hit = u > .86 || u < .1;
  view(44, 50, 122, 88, 0, (x, g) => { drawAnimal('lynx', x + 76, g, 1.9, true, t, 'evil', !hit); orion(x + 34 + u * 42, g - 24 * u - h, 1.5, false, true); if (hit) for (let i = 0; i < 6; i++) fourPoint(x + 76 + Math.cos(i) * 14, g - 24 + Math.sin(i * 2) * 7, 3, '#fff59a'); });
  view(179, 50, 122, 88, 0, (x, g) => { orion(x + 36, g, 1.5); drawAnimal('lynx', x + 80, g, 1.9, true, 0, 'evil', false, 1, .84); stunned(x + 77, g - 31); if (DeviceInfo.mobile) disc(ctx, x + 36, g - 40, 8, 8, '#9b5cf0'); else cap(x + 28, g - 50 + Math.max(0, Math.sin(t * 5)) * 2, 'E'); });
  view(314, 50, 122, 88, 0, (x, g) => { const k = t * .5 % 2, l = k > 1, q = l ? 2 - k : k; softGlow(x + 30 + q * 62, g - 12, 24, '#ffe9a8', .5); drawAnimal('lynx', x + 30 + q * 62, g - Math.abs(Math.sin(t * 5)) * 9, 1.9, l, t, 'orion', true); drawStar(x + 30 + q * 62, g - 38, 4, t, '#ffcf4d'); });
  arrowTo(169, 94); arrowTo(304, 94);
  under(44, 144, 122, ['Pink eyes: under a', 'shadow. Jump on it.']); under(179, 144, 122, ['Dazed! Be quick:', DeviceInfo.mobile ? 'tap Possess' : 'press E next to it']); under(314, 144, 122, ['Now you are the lynx,', 'with all it can do']);
  view(44, 176, 60, 50, 0, (x, g) => { const b = G.biome, pl = G.player; G.biome = BIOMES[0]; G.player = pl || { x: 0, y: 0, w: 14, h: 24 }; Shrine.prototype.draw.call({ asleep: () => false, x: x + 22, y: g, t, enemy: {}, timer: 9, kind: 'lynx' }); G.biome = b; G.player = pl; drawAnimal('lynx', x + 32, g, 1.2, true, t, 'evil', false); }, 10);
  text('Den stones with a paw print: this animal always', 114, 182, 8, '#fff'); text('comes back here, so you can never get stuck.', 114, 193, 8, '#fff'); text('The other animal is let go when you change into a new one.', 114, 210, 7, '#cfc4ea');
}
function helpLevel() {
  const t = G.time, gate = (x, g) => { const pl = G.player, wp = G.warp, b = G.biomeIndex; G.player = { x: x + 40, w: 14, y: 0, h: 24 }; G.warp = null; G.biomeIndex = 0; ctx.save(); ctx.translate(x + 84, g); ctx.scale(.86, .86); drawPortal({ x: -14, y: -40, w: 28, h: 40 }, t); ctx.restore(); G.player = pl; G.warp = wp; G.biomeIndex = b; };
  view(44, 50, 122, 74, 0, (x, g) => { orion(x + 26 + Math.sin(t) * 6, g, 1.4); gate(x, g); }); view(179, 50, 122, 74, 0, (x, g) => { drawAnimal('squirrel', x + 32, g, 1.6, false, t, 'orion', true); gate(x, g); }); view(314, 50, 122, 74, 0, (x, g) => { orion(x + 20, g, 1.4); drawAnimal('rabbit', x + 82, g, 3, true, t, 'evil', true); });
  arrowTo(169, 88); arrowTo(304, 88); under(44, 129, 122, ['Stage 1: find the gate']); under(179, 129, 122, ['Stage 2: farther in']); under(314, 129, 122, ['Beat the Guardian,', 'then possess it']);
  const row = (x, y, icon, a, b) => { icon(x + 12, y + 9); text(a, x + 32, y, 8, '#ffe9a8'); text(b, x + 32, y + 11, 7.2, '#fff'); };
  row(46, 158, (x, y) => { drawHeart(x - 5, y - 6, true); drawHeart(x + 5, y - 2, true); }, 'Hearts and lives', 'No hearts left costs one of 3 lives.'); row(248, 158, (x, y) => drawStar(x, y, 9, t, GOLD_STAR), 'Gold star relics', 'One in each stage. Some are hidden.');
  row(46, 188, (x, y) => drawStar(x, y, 10, t, BLUE_STAR), 'Blue star relic', 'For the challenge every level sets.'); row(248, 188, (x, y) => drawMedal(x, y, 3, 8), 'Medals', 'Bronze, silver or gold for being quick.');
  text('Every seventh level belongs to a King. Free him to open the next land.', W / 2, 218, 7.5, '#cfc4ea', 'center');
}
function helpThings() {
  const t = G.time, W0 = [44, 179, 314], cell = (i, b, paint, a, c) => { const x = W0[i % 3], y = 46 + (i > 2 ? 95 : 0); view(x, y, 122, 62, b, paint, 12); under(x, y + 66, 122, [a, c], 7.5); }, inB = (b, f) => { const k = G.biome; G.biome = BIOMES[b]; f(); G.biome = k; }, bare = { w: 12, grid: Array.from({ length: ROWS }, () => Array(12).fill(' ')) };
  cell(0, 2, (x, g, b) => { const s = Math.max(0, Math.sin(t * 3)) * 4; const L = G.level; G.level = bare; for (const k of [1, 2]) drawCracked(x + 78, g - 16 * k, 5, k, b); G.level = L; drawAnimal('gorilla', x + 48 + s, g, 1.7, false, t, 'orion', true); }, 'Cracked stone breaks for', 'big, strong animals');
  cell(1, 0, (x, g, b) => { const u = t * .8 % 1; drawAnimal('squirrel', x + 26, g, 1.6, false, t, 'orion', false); disc(ctx, x + 38 + u * 48, g - 14 - Math.sin(u * 3) * 6, 3, 3, '#a86b2d'); drawSwitch(x + 86, g - 16, t, b); }, 'Red crystals open gates:', 'hit or throw something at them');
  cell(2, 0, (x, g) => { inB(0, () => drawLantern({ x: x + 70, y: g, lit: true }, t)); orion(x + 40, g, 1.3); }, 'A lantern is a checkpoint:', 'you start again from there');
  cell(3, 1, (x, g) => { softGlow(x + 60, g - 14, 34, '#ffd23f', .6); drawAnimal('rhino', x + 60, g, 1.9, false, t, 'evil', true); }, 'Rare animals glow gold. They', 'take two hits, and are worth it');
  cell(4, 2, (x, g) => { ctx.fillStyle = 'rgba(12,10,50,.62)'; ctx.fillRect(x, g - 60, 122, 80); disc(ctx, x + 96, g - 38, 8, 8, '#fdf6d8'); drawAnimal('owl', x + 40, g, 1.3, false, t, 'free', false); drawAnimal('fox', x + 78, g, 1.5, true, t, 'free', false); }, 'Some animals only come', 'out at night');
  cell(5, 4, (x, g) => { [22, 60, 98].forEach((q, i) => { drawAnimal(['camel', 'snake', 'camel'][i], x + q, g, 1.4, false, 0, 'evil', false); stunned(x + q, g - 27); drawCoin(x + q, g - 39 - i * 2, t + i); }); }, 'Daze one after another,', 'quickly, for extra coins');
}
function helpHazards() {
  const t = G.time, cell = (i, b, paint, a, c, ground) => { const x = 44 + (i % 2) * 200, y = 46 + (i > 1 ? 95 : 0); view(x, y, 192, 62, b, paint, ground || 12); text(BIOMES[b].name + ': ' + a, x + 96, y + 66, 8, '#ffe9a8', 'center'); text(c, x + 96, y + 77, 7.5, '#fff', 'center'); };
  cell(0, 1, (x, g) => { ctx.fillStyle = '#7d4a26'; ctx.fillRect(x + 20, g - 23, 44, 3); ctx.fillRect(x + 25, g - 20, 3, 20); ctx.fillRect(x + 56, g - 20, 3, 20); orion(x + 42, g - 23, 1.1, false, false); for (let i = 0; i < 3; i++) { const q = 210 - (t * 70 + i * 74) % 240; for (let k = 0; k < 3; k++) disc(ctx, x + q + 16 + k * 7, g - 2 - k, 5 - k, 3, 'rgba(240,215,160,.6)'); drawAnimal(['cheetah', 'hyena', 'cheetah'][i], x + q, g - Math.abs(Math.sin(t * 9 + i)) * 2, 1.1, true, t, 'evil', true); } }, 'stampedes', 'The ground shakes first. Get up high.');
  cell(1, 2, (x, g) => { const q = 190 - t * 46 % 210; ctx.save(); ctx.translate(x + q, g - 12); ctx.rotate(-t * 4); disc(ctx, 0, 0, 13, 13, '#2c2a2e'); disc(ctx, 0, 0, 12, 12, '#6d6a72'); disc(ctx, -3, -4, 6, 5, '#918d98'); disc(ctx, 5, 4, 3, 2.4, '#4c4950'); ctx.restore(); const near = clamp(1 - Math.abs(q - 46) / 42, 0, 1); orion(x + 46, g - Math.sin(near * Math.PI / 2) * 30, 1.3, false, near > 0); }, 'falling boulders', 'Look for the shadow, then jump or step aside.');
  cell(2, 3, (x, g) => { for (let i = 0; i < 22; i++) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x + ((hash2(i, 1) * 200 - t * 34 + 2000) % 200), g - 54 + (hash2(i, 2) * 60 + t * 26) % 56, 1.6, 1.6); } orion(x + 76, g, 1.3, true); softGlow(x + 48, g - 8, 34, '#ffb04a', .7); poly(ctx, [[x + 38, g], [x + 58, g - 4], [x + 58, g - 1], [x + 38, g]], '#5b3a2a'); poly(ctx, [[x + 41, g - 1], [x + 44, g - 12], [x + 48 + Math.sin(t * 9) * 2, g - 21], [x + 52, g - 11], [x + 55, g - 1]], '#ff8a2a'); poly(ctx, [[x + 45, g - 1], [x + 48 + Math.sin(t * 11), g - 12], [x + 52, g - 1]], '#ffe07a'); drawAnimal('polarbear', x + 140, g, 1.6, true, t, 'free', false); }, 'the cold', 'Warm up at fires, or borrow some fur.');
  cell(3, 4, (x, g) => { ctx.fillStyle = '#c99a4a'; ctx.fillRect(x + 24, g, 66, 20); ctx.fillStyle = '#a87a34'; for (let i = 0; i < 6; i++) ctx.fillRect(x + 28 + i * 10, g + 3 + Math.sin(t * 2 + i) * 1.5, 7, 1.5); ctx.save(); ctx.beginPath(); ctx.rect(x, g - 60, 192, 61); ctx.clip(); orion(x + 56, g + 9 + Math.sin(t * 1.6) * 5, 1.4, false, true); ctx.restore(); drawAnimal('camel', x + 140, g, 1.7, true, t, 'free', false); }, 'quicksand', 'Jump out at once. Camels walk over it.', 18);
}

function drawHowTo() {
  drawBackground(BIOMES[1], G.time * 5, 0, G.time); ctx.fillStyle = 'rgba(10,6,24,.6)'; fillScreen(); panel(30, 8, 420, 232); howPage = clamp(howPage, 0, HELP_PAGES.length - 1);
  const [title, paint] = HELP_PAGES[howPage]; text(title, W / 2, 19, 18, '#ffcf4d', 'center'); paint();
  HELP_PAGES.forEach((q, i) => disc(ctx, W / 2 - 20 + i * 10, 254, i === howPage ? 3.4 : 2.2, i === howPage ? 3.4 : 2.2, i === howPage ? '#ffcf4d' : '#8d83ae'));
  const turn = d => { howPage = (howPage + HELP_PAGES.length + d) % HELP_PAGES.length; };
  UI.button(W / 2 - 112, H - 27, 80, 21, '\u2190 Prev', () => turn(-1), { size: 9 }); UI.button(W / 2 + 32, H - 27, 80, 21, 'Next \u2192', () => turn(1), { size: 9 }); backButton();
}
