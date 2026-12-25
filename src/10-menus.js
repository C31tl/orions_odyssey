/* ---------------------------------------------------------------------
   09  MENUS
   --------------------------------------------------------------------- */
let galleryBiome = 0;

let shopBiome = 0;

let shopMsg = '';

let checkSel = 'rabbit';

let howPage = 0;

let resetArmed = false;

function backButton() {
  UI.button(6, H - 26, 62, 20, '\u2190 Back', back, { size: 9, color: '#3d3660' });
}

/* ---------- title ---------- */
/* ten animals in the line */
const PARADE_LOOP = 10 * 98;

function drawTitle() {
  const t = G.time;
  // The title screen reflects the furthest biome unlocked through normal
  // progression. A biome unlocks only after the previous biome's level 7 boss.
  let titleBiomeIndex = 0;
  for (let b = 1; b < BIOMES.length; b++) {
    if (biomeUnlocked(b)) titleBiomeIndex = b;
    else break;
  }
  const titleBiome = BIOMES[titleBiomeIndex];
  drawTitleScene(titleBiome, t);
  drawLogotype(t);

  const bx = W / 2 - 80;
  const started = Save.tutorialDone && levelDone(0, 0);
  UI.button(bx, 108, 160, 28, started ? 'Continue' : 'Start', () => {
    if (!Save.tutorialDone) go('tutorialAsk');
    else {
      galleryBiome = titleBiomeIndex;                 // straight to the furthest land reached
      go('gallery');
    }
  }, { size: 14, color: '#e0364f' });
  const gx = W / 2 - 170;
  UI.button(gx, 146, 82, 23, 'World Map', () => go('map'), { size: 8, disabled: !Save.tutorialDone });
  UI.button(gx + 86, 146, 82, 23, 'Animals', () => go('checklist'), { size: 8 });
  UI.button(gx + 172, 146, 82, 23, 'How to Play', () => {
    howPage = 0;
    go('howto');
  }, { size: 8 });
  UI.button(gx + 258, 146, 82, 23, 'Settings', () => go('settings'), { size: 8 });
  UI.button(gx, 174, 82, 23, 'Story', () => startStory(), { size: 8 });
  UI.button(gx + 86, 174, 82, 23, 'Credits', () => go('credits'), { size: 8 });
  if (Keys.pressed('back')) go('title');
}

function drawTutorialAsk() {
  drawBackground(BIOMES[0], G.time * 10, 0, G.time);
  panel(90, 50, 300, 172);
  text('A new Spiritwalker?', W / 2, 68, 18, '#ffcf4d', 'center');
  wrapText('The tutorial takes about a minute and teaches movement, dazing, possessing, attacking, coins for skins, and star relics for the shop.', W / 2, 100, 260, 9, '#fff', 13, 'center');
  UI.button(140, 142, 200, 28, 'Play the Tutorial', () => startTutorial(), { color: '#e0364f' });
  UI.button(140, 176, 200, 28, 'Skip to the Grasslands', () => {
    Save.tutorialDone = true;
    writeSave();
    galleryBiome = 0;
    jumpTo('gallery', ['title']);
  });
  backButton();
}

/* ---------- world map ---------- */
const MAP_SPOTS = [[62, 172], [146, 100], [236, 178], [320, 100], [412, 176]];

function mapIsland(x, y, rx, ry, seed, color, grow) {     // an uneven coastline, the same every time
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i <= 28; i++) {
    const a = i / 28 * TAU, k = 1 + (hash2(i % 28, seed) - .5) * .2;
    const px = x + Math.cos(a) * (rx * k + grow), py = y + Math.sin(a) * (ry * k + grow * .7);
    if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
  }
  ctx.fill();
}

function mapScenery(i, x, y, t) {
  if (i === 0) {                                          // meadow: blossom trees and a windmill
    for (const [dx, dy, c] of [[-34, -6, '#ff9ec4'], [-23, -13, '#3f9a47']]) { ctx.fillStyle = '#6b4226'; ctx.fillRect(x + dx - 1, y + dy - 6, 3, 9); disc(ctx, x + dx, y + dy - 11, 8, 8, c); }
    poly(ctx, [[x + 24, y - 2], [x + 28, y - 24], [x + 34, y - 24], [x + 38, y - 2]], '#ead9b4');
    poly(ctx, [[x + 26, y - 23], [x + 31, y - 31], [x + 36, y - 23]], '#b4534a');
    ctx.strokeStyle = '#fff7e6'; ctx.lineWidth = 2;
    for (let k = 0; k < 4; k++) { const a = t * .9 + k * Math.PI / 2; ctx.beginPath(); ctx.moveTo(x + 31, y - 23); ctx.lineTo(x + 31 + Math.cos(a) * 12, y - 23 + Math.sin(a) * 12); ctx.stroke(); }
  } else if (i === 1) {                                   // savanna: flat-topped acacias
    for (const [dx, dy, s] of [[-30, -2, 1], [31, -7, .75]]) {
      ctx.fillStyle = '#6b4226'; ctx.fillRect(x + dx - 1, y + dy - 19 * s, 3, 21 * s);
      disc(ctx, x + dx, y + dy - 21 * s, 15 * s, 5 * s, '#6f8f2c'); disc(ctx, x + dx + 6 * s, y + dy - 25 * s, 9 * s, 4 * s, '#85a536');
    }
  } else if (i === 2) {                                   // forest: a stand of pines
    for (const [dx, dy, s] of [[-36, 0, .8], [-25, -9, 1.1], [26, -10, 1], [36, -1, .75], [-12, -13, .7], [13, -13, .8]]) {
      ctx.fillStyle = '#4a2f1c'; ctx.fillRect(x + dx - 1, y + dy - 4, 2, 6);
      for (let k = 0; k < 3; k++) poly(ctx, [[x + dx - (9 - k * 2) * s, y + dy - (3 + k * 7) * s], [x + dx, y + dy - (15 + k * 7) * s], [x + dx + (9 - k * 2) * s, y + dy - (3 + k * 7) * s]], k % 2 ? '#2f7a45' : '#245f37');
    }
  } else if (i === 3) {                                   // ice: peaks and an igloo
    for (const [dx, h, w] of [[-22, 36, 20], [4, 27, 17], [27, 33, 18]]) {
      poly(ctx, [[x + dx - w, y - 3], [x + dx, y - h], [x + dx + w, y - 3]], '#8fbfe0');
      poly(ctx, [[x + dx - w * .42, y - h * .6], [x + dx, y - h], [x + dx + w * .42, y - h * .6], [x + dx + 2, y - h * .68]], '#ffffff');
    }
    disc(ctx, x + 32, y + 1, 10, 8, '#eef8ff'); ctx.fillStyle = '#3d5a78'; ctx.fillRect(x + 29, y + 2, 6, 6);
  } else {                                                // desert: pyramids and cactus
    for (const [dx, h] of [[24, 30], [-30, 19]]) {
      poly(ctx, [[x + dx - h * .75, y - 2], [x + dx, y - h], [x + dx + h * .2, y + 2]], '#e2b35c');
      poly(ctx, [[x + dx + h * .2, y + 2], [x + dx, y - h], [x + dx + h * .72, y - 4]], '#b9843c');
    }
    ctx.fillStyle = '#3f8a4d'; ctx.fillRect(x - 16, y - 18, 4, 18); ctx.fillRect(x - 21, y - 13, 5, 3); ctx.fillRect(x - 21, y - 17, 3, 6); ctx.fillRect(x - 12, y - 10, 5, 3); ctx.fillRect(x - 10, y - 14, 3, 6);
  }
}

function mapCloud(x, y, s, a) {
  ctx.globalAlpha = a;
  for (const [dx, dy, r] of [[-12, 2, 8], [0, -2, 11], [12, 2, 9]]) disc(ctx, x + dx * s, y + dy * s, r * s, r * s * .7, '#c9d4ee');
  ctx.globalAlpha = 1;
}

function drawMap() {
  const t = G.time;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#12305e'); g.addColorStop(.55, '#1f5c93'); g.addColorStop(1, '#2f8fb0');
  ctx.fillStyle = g;
  fillScreen();
  ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(200,235,255,.28)';
  for (let i = 0; i < 46; i++) {                          // little rolling waves
    const x = (hash2(i, 3) * (W + 40) + t * (3 + i % 3)) % (W + 40) - 20, y = 34 + hash2(i, 4) * (H - 40) + Math.sin(t * 1.4 + i) * 1.5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 3, y - 3, x + 6, y); ctx.quadraticCurveTo(x + 9, y - 3, x + 12, y); ctx.stroke();
  }
  const bx = (t * 9) % (W + 60) - 30, by = 252 + Math.sin(t * 2) * 1.5;      // a sailing boat
  poly(ctx, [[bx - 9, by], [bx + 9, by], [bx + 5, by + 5], [bx - 5, by + 5]], '#7a4a2a');
  poly(ctx, [[bx, by - 14], [bx + 9, by - 2], [bx, by - 2]], '#fff4dc');

  for (let i = 0; i < 4; i++) {                           // the trail: gold as far as you may go
    const [x0, y0] = MAP_SPOTS[i], [x1, y1] = MAP_SPOTS[i + 1], open = biomeUnlocked(i + 1);
    for (let k = 1; k < 14; k++) {
      const u = k / 14, mx = (x0 + x1) / 2 + (i % 2 ? -16 : 16), my = (y0 + y1) / 2 + 6;
      const px = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * x1, py = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * my + u * u * y1;
      const glint = open && Math.floor(t * 6) % 14 === k;
      disc(ctx, px, py + 1, 2.6, 1.8, 'rgba(0,0,0,.3)');
      disc(ctx, px, py, glint ? 3.2 : 2.4, glint ? 2.4 : 1.7, glint ? '#fff' : open ? '#ffd76a' : '#7f93b8');
    }
  }

  const here = [4, 3, 2, 1, 0].find(i => biomeUnlocked(i));
  BIOMES.forEach((bi, i) => {
    const [x, y] = MAP_SPOTS[i], open = biomeUnlocked(i), freed = levelDone(i, 6), done = levelsDoneIn(i);
    const over = open && Math.abs(Mouse.x - x) < 50 && Math.abs(Mouse.y - y + 8) < 30;
    const lift = over ? 2 : 0, iy = y - lift;
    mapIsland(x, y + 7, 48, 22, i + 5, 'rgba(6,20,45,.35)', 6);
    ctx.globalAlpha = .45 + Math.sin(t * 2 + i) * .2; mapIsland(x, iy + 5, 48, 22, i + 5, '#dff6ff', 5); ctx.globalAlpha = 1;   // surf
    mapIsland(x, iy + 5, 48, 22, i + 5, bi.groundDark || bi.ground, 1);
    mapIsland(x, iy + 1, 48, 22, i + 5, bi.ground, 0);
    mapIsland(x, iy - 1, 43, 18, i + 5, bi.top, 0);
    mapScenery(i, x, iy, t);
    drawAnimal(bi.king, x, iy + 9, 1.9, false, t + i, open ? (freed ? 'free' : 'evil') : 'shadow', open && (over || i === here));
    if (freed) drawCrown(x + 7, iy - 21, 1.3, t);
    if (i === here && !freed) {                           // you are here
      drawSprite(orionSprites.idle, x - 19, iy + 14, 1.1, false);
      poly(ctx, [[x - 23, iy - 17 + Math.sin(t * 5) * 2], [x - 15, iy - 17 + Math.sin(t * 5) * 2], [x - 19, iy - 11 + Math.sin(t * 5) * 2]], '#fff59a');
    }
    if (!open) {
      mapIsland(x, iy - 4, 50, 28, i + 5, 'rgba(18,30,66,.68)', 2);
      mapCloud(x - 24 + Math.sin(t * .6 + i) * 5, iy - 6, 1, .75); mapCloud(x + 23 - Math.sin(t * .5 + i) * 5, iy + 6, .9, .7);
      drawLock(x, iy - 12);
    }
    const pick = () => { galleryBiome = i; go('gallery'); };
    UI.button(x - 46, y + 25, 92, 17, open ? bi.name : 'Locked', pick, { size: 9, disabled: !open, color: freed ? '#2f6b4f' : '#3a2766' });
    if (over && Mouse.click) { Mouse.click = false; Sound.play('click'); pick(); }
    panel(x - 46, y + 44, 92, 19, 'rgba(12,10,32,.86)', open ? '#7f9fd0' : '#4a5578');
    for (let l = 0; l < 7; l++) { ctx.fillStyle = l < done ? '#8dff8a' : '#3b3f63'; ctx.fillRect(x - 40 + l * 11.6, y + 47, 10, 3); }
    drawStar(x - 35, y + 57, 3.2, 0, '#ffe45c');
    text(starsIn(i) + '/21', x - 29, y + 54, 6, '#fff');
    text(Save.freed[i] + ' freed', x + 40, y + 54, 6, '#bfe9ff', 'right');
  });

  text('World Map', W / 2, 5, 18, '#ffcf4d', 'center');
  const all = [0, 1, 2, 3, 4].reduce((n, b) => n + levelsDoneIn(b), 0), stars = [0, 1, 2, 3, 4].reduce((n, b) => n + starsIn(b), 0);
  text(all + ' / 35 levels   \u2022   ' + stars + ' / 105 relics', W / 2, 27, 7, '#dcefff', 'center');

  const kings = [0, 1, 2, 3, 4].filter(b => levelDone(b, 6)).length, ux = 438, uy = 52, ready = allKingsFreed();
  softGlow(ux, uy, ready ? 34 + Math.sin(t * 4) * 4 : 24, '#b44dff', ready ? .9 : .45);
  for (let i = 0; i < 3; i++) { ctx.strokeStyle = ['#3b0b52', '#6a1f9a', '#a24be0'][i]; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ux, uy, 17 - i * 4.5, t * (1.2 + i * .6), t * (1.2 + i * .6) + 4.4); ctx.stroke(); }
  disc(ctx, ux - 4, uy - 1, 2, 1.4, '#ff3df0'); disc(ctx, ux + 4, uy - 1, 2, 1.4, '#ff3df0');
  for (let i = 0; i < 5; i++) disc(ctx, ux - 16 + i * 8, uy + 23, 2.6, 2.6, i < kings ? '#ffd23f' : '#3b3f63');
  if (ready) UI.button(ux - 40, uy + 29, 80, 18, Save.finalDone ? 'Rematch' : 'Face Umbra', () => startUmbra(), { size: 9, color: '#7a1fa2' });
  else text('Umbra: free 5 Kings', ux, uy + 29, 6, '#d9c4ff', 'center');
  backButton();
}

/* ---------- shop ---------- */
const BIOME_SPECIALS = [
  { id: 'magnet', name: 'Clover Charm', desc: 'Coins fly to you when you are near.', price: 9 },
  { id: 'boots', name: 'Sun Boots', desc: 'A second jump while in the air.', price: 14 },
  { id: 'cloak', name: 'Leaf Cloak', desc: 'Hold jump to fall slowly, in any form.', price: 15 },
  { id: 'scarf', name: 'Ember Scarf', desc: 'Complete immunity to the cold.', price: 13 },
  { id: 'soles', name: 'Dune Soles', desc: 'Walk across quicksand in any form.', price: 13 }
];

function relicsLeft() {
  if (SecretAccess.infiniteRelics) return 999;
  return Math.max(0, [0, 1, 2, 3, 4].reduce((n, b) => n + starsIn(b), 0) + miniRelics() - (Save.relicsSpent || 0));
}

function shopStock(b) {
  const owned = Save.upgrades.hearts || 0;
  const s = BIOME_SPECIALS[b];
  return [
    { icon: 'heart', name: 'Heart Container ' + (owned < 3 ? (owned + 1) : ''), desc: '+1 maximum health, forever.', price: [9, 12, 15][owned] || 15, relic: true,
      sold: owned >= 3, buy: () => { Save.upgrades.hearts = owned + 1; } },
    { icon: s.id, name: s.name, desc: s.desc, price: s.price, relic: true,
      sold: !!Save.upgrades[s.id], buy: () => { Save.upgrades[s.id] = true; } },
    { icon: 'star', name: 'Deep Daze', desc: 'Animals stay dazed 4 seconds longer.', price: 10, relic: true,
      sold: !!Save.upgrades.daze, buy: () => { Save.upgrades.daze = true; } },
    { icon: 'speed', name: 'Speed Berry  \u00d7' + Save.items.speed, desc: (DeviceInfo.mobile ? 'Tap its icon: ' : 'Press 1: ') + 'run faster for 10 seconds. Pack of 2.', price: 3, relic: true,
      buy: () => { Save.items.speed += 2; } },
    { icon: 'shield', name: 'Spirit Shield  \u00d7' + Save.items.shield, desc: (DeviceInfo.mobile ? 'Tap its icon: ' : 'Press 2: ') + 'blocks one hit (not in boss fights). Pack of 2.', price: 3, relic: true,
      buy: () => { Save.items.shield += 2; } },
    { icon: 'star', name: 'Comet Dust  \u00d7' + Save.items.star, desc: (DeviceInfo.mobile ? 'Tap its icon: ' : 'Press 3: ') + 'invincible 8s. Not in boss fights. Pack of 2.', price: 4, relic: true,
      buy: () => { Save.items.star += 2; } }
  ];
}

/* ---------- Bramble, who keeps every Trading Post ---------- */
const BRAMBLE = [
  '....kk........kk....', '...kwwk......kwwk...', '...kkwwkkkkkkwwkk...', '....kwwwwwwwwwwk....',
  '...kwkkwwwwwwkkwk...', '...wkyyywwwwyyykw...', '...wkyeyyyyyyeykw...', '...wwyyywwwwyyyww...',
  '....wwwwwnnwwwww....', '.....wwwwnnwwww.....', '......wwwmmwww......', '.....ggwwwwwwgg.....',
  '...gggaaggggaaggg...', '..ggggaaaaaaaagggg..', '..gg.gaaaaaaaag.gg..', '..bb.gaaccccaag.bb..',
  '..bb.gaaccccaag.bb..', '.....gaaaaaaaag.....'];

const BRAMBLE_COLORS = { k: '#2a2a38', w: '#f1eee6', y: '#e0a93c', e: '#1a1020', n: '#2a1a22', m: '#8a3a44', g: '#7d7a8c', a: '#8a5a34', c: '#c98f55', b: '#3a3848' };

/* she dresses for wherever the post is: flower, straw hat, leaf, scarf, sun hat */
const BRAMBLE_DRESS = [
  { rows: { 1: '...............f....', 2: '..............fhf...', 3: '...............f....' }, colors: { f: '#ff8ac0', h: '#ffe45c' } },
  { rows: { 0: '......ffffffff......', 1: '.....ffffffffff.....', 2: '.....hhhhhhhhhh.....', 3: '.ffffffffffffffffff.' }, colors: { f: '#e8c05a', h: '#b5574e' } },
  { rows: { 1: '.........ff.........', 2: '........fffh........', 3: '.........h..........' }, colors: { f: '#5cc24e', h: '#2f7d46' } },
  { rows: { 11: '.....ffffffffff.....', 12: '......ffffffff......', 13: '...........ff.......', 14: '...........ff.......' }, colors: { f: '#e0364f' } },
  { rows: { 0: '.......ffffff.......', 1: '.....ffffffffff.....', 2: '....ffffhhhhffff....', 3: '....ff........ff....' }, colors: { f: '#f4ead0', h: '#d9772b' } }
];

const brambleArt = {};

function brambleSprite(b, open) {
  const key = b + ':' + open;
  if (brambleArt[key]) return brambleArt[key];
  const d = BRAMBLE_DRESS[b];
  const rows = BRAMBLE.map((row, i) => {
    if (open && i === 10) row = '......wwmmmmww......';
    if (open && i === 11) row = '.....ggwwmmwwgg.....';
    const over = d.rows[i];
    return over ? [...row].map((ch, x) => over[x] && over[x] !== '.' ? over[x] : ch).join('') : row;
  });
  return (brambleArt[key] = rasterize(rows, Object.assign({}, BRAMBLE_COLORS, d.colors)));
}

const SHOP_TALK = {
  hello: [
    ['Welcome, welcome! Mind the clover.', 'A Spiritwalker! Come in, dear, come in.'],
    ['Dusty out there, isn\u2019t it? Browse a while.', 'Shut the flap! You\u2019ll let the stampede in.'],
    ['Shh. The owl\u2019s asleep. What do you need?', 'I wondered who was rustling my leaves.'],
    ['Brrr! Close the door and warm your paws.', 'Even badgers wear scarves down here.'],
    ['Sit in the shade before you shop.', 'Sand in everything. Even the till.']],
  special: {
    magnet: 'Clover Charm. Coins simply adore it.', boots: 'Sun Boots! Jump once, then jump again.',
    cloak: 'Leaf Cloak. Fall like a leaf, land like one.', scarf: 'Knitted it myself. No more shivers.', soles: 'Dune Soles. The sand won\u2019t get you now.'
  },
  heart: ['A bigger heart. Not that yours was small.', 'There. Harder to knock down now.'],
  daze: 'They\u2019ll see stars a good while longer.',
  speed: ['Speed Berries. Don\u2019t eat both at once!', 'Zoom, zoom. Watch the ledges.'],
  shield: ['One bump, free of charge. Well, not free.', 'A shield! My nerves thank you.'],
  dust: ['Comet Dust. Sneeze-proof bag, I hope.', 'Sparkly! Bosses don\u2019t care for it, mind.'],
  poor: ['Not quite enough relics, dear.', 'Come back with a few more stars.', 'I\u2019d love to, but a badger has to eat.'],
  chat: ['Juniper bought berries here once. Sweet girl.', 'Every level hides three star relics, you know.', 'The animals talk about you. Kind things.',
    'No, the apron does not come off.', 'Outfits? Try the Wardrobe, down in the corner.', 'Umbra never shops here. Says a lot.']
};

let bramble = { line: '', at: 0, seen: -9, hop: 0, n: 0 };

function brambleSay(line, happy) {
  if (Array.isArray(line)) line = line[bramble.n++ % line.length];
  bramble.line = line; bramble.at = G.time; bramble.hop = happy ? G.time : 0;
}

function drawBramble() {
  const talking = (G.time - bramble.at) * 34 < bramble.line.length;
  const f = fitLines(bramble.line, 8, 98), bw = Math.ceil(f.w) + 14, bh = f.rows.length * 11 + 7, by = 104 - bh;
  poly(ctx, [[58, 102], [70, 102], [63, 111]], '#9c6d3f');
  panel(64 - bw / 2, by, bw, bh, '#4a3350', '#f5d67b');
  let left = Math.ceil((G.time - bramble.at) * 34);
  f.rows.forEach((r, i) => { if (left > 0) text(r.slice(0, left), 64 - wide(r, 8) / 2, by + 5 + i * 11, 8, '#fff3d6'); left -= r.length + 1; });
  const k = G.time - bramble.hop, hop = bramble.hop && k < .7 ? Math.abs(Math.sin(k * 9)) * 9 * (1 - k / .7) : 0;
  UI.button(8, 112, 112, 80, '', () => brambleSay(SHOP_TALK.chat), { color: '#3a2c55' });   // click her for a chat
  drawSprite(brambleSprite(shopBiome, talking && Math.floor(G.time * 9) % 2), 64, 200 - hop + Math.sin(G.time * 2) * 1.2, 4, false);
  /* the counter, with her wares on it */
  ctx.fillStyle = '#6b3f1d'; ctx.fillRect(8, 196, 112, 28);
  ctx.fillStyle = '#a8743c'; ctx.fillRect(6, 192, 116, 7);
  ctx.fillStyle = '#4a2a12'; for (let x = 24; x < 116; x += 24) ctx.fillRect(x, 201, 2, 23);
  ctx.fillStyle = '#bfe9ff'; ctx.fillRect(16, 181, 12, 11); ctx.fillStyle = '#8a5a34'; ctx.fillRect(17, 178, 10, 3);
  ctx.fillStyle = '#ff5c74'; ctx.fillRect(19, 185, 3, 3); ctx.fillRect(23, 187, 3, 3);
  drawStar(106, 186, 6, G.time);
  text('Bramble', 64, 209, 9, '#ffe9a8', 'center');
}

function drawShop() {
  if (G.time - bramble.seen > .5 || G.time < bramble.seen) brambleSay(SHOP_TALK.hello[shopBiome]);   // you just walked in
  bramble.seen = G.time;
  const bi = BIOMES[shopBiome];
  drawBackground(bi, G.time * 6, 0, G.time);
  ctx.fillStyle = 'rgba(10,6,24,.55)';
  fillScreen();
  text(bi.name + ' Trading Post', W / 2, 7, 17, '#ffcf4d', 'center');
  drawStar(W - 76, 16, 7, G.time);
  text(relicsLeft() + ' relics', W - 65, 10, 11, '#ffe45c');
  shopStock(shopBiome).forEach((it, i) => {
    const x = 126 + (i % 2) * 176, y = 52 + Math.floor(i / 2) * 47;
    panel(x, y, 171, 40, 'rgba(25,18,50,.93)');
    drawItemIcon(it.icon, x + 14, y + 20, G.time);
    text(it.name, x + 27, y + 7, 8, '#fff');
    wrapText(it.desc, x + 27, y + 21, 139, 6.5, '#c9c2e6', 8);
    const funds = () => it.relic ? relicsLeft() : Save.coins;
    const unit = it.relic ? (it.price === 1 ? ' relic' : ' relics') : ' coins';
    const poor = funds() < it.price;
    UI.button(x + 117, y + 4, 50, 15, it.sold ? 'Owned' : it.price + unit, () => {
      if (it.sold) return;
      if (funds() < it.price) {
        shopMsg = it.relic ? 'Not enough star relics. Find more in levels.' : 'You need ' + (it.price - Save.coins) + ' more coins.';
        brambleSay(SHOP_TALK.poor);
        Sound.play('deny');
        return;
      }
      if (!it.relic) Save.coins -= it.price;
      else if (!SecretAccess.infiniteRelics) Save.relicsSpent = (Save.relicsSpent || 0) + it.price;
      it.buy();
      writeSave();
      Sound.play('buy');
      shopMsg = 'Purchased!';
      brambleSay(it.icon === 'heart' ? SHOP_TALK.heart : it.icon === 'speed' ? SHOP_TALK.speed : it.icon === 'shield' ? SHOP_TALK.shield
        : it.name.startsWith('Comet') ? SHOP_TALK.dust : it.name === 'Deep Daze' ? SHOP_TALK.daze : SHOP_TALK.special[it.icon], true);
    }, { size: 8, disabled: !!it.sold, color: poor ? '#6b5a30' : '#2f7a57' });
  });
  text(shopMsg, W / 2 + 30, H - 21, 9, '#9dff8a', 'center');
  drawBramble();
  UI.button(W - 86, H - 26, 80, 20, 'Wardrobe', () => { wardrobeMsg = ''; go('wardrobe'); }, { size: 8 });
  backButton();
}

/* ---------- animal checklist ---------- */
function nightHomes(kind) {
  const names = BIOMES.filter(b => NIGHT_POOL[b.key].includes(kind)).map(b => b.name);
  return names.length > 1 ? names.slice(0, -1).join(', ') + ' or ' + names[names.length - 1] : names[0];
}

function drawChecklist() {
  drawBackground(BIOMES[2], G.time * 5, 0, G.time);
  ctx.fillStyle = 'rgba(10,6,24,.6)';
  fillScreen();
  const seenN = ANIMAL_ORDER.filter(k => Save.seen[k]).length;
  const gotN = ANIMAL_ORDER.filter(k => Save.possessed[k]).length;
  text('Animal Checklist', 12, 7, 17, '#ffcf4d');
  text('Encountered ' + seenN + '/' + ANIMAL_ORDER.length + '    Possessed ' + gotN + '/' + ANIMAL_ORDER.length, W - 12, 13, 8, '#fff', 'right');
  // everyday animals fill a 6 x 4 block; the rare one gets a long bar of its own underneath
  ANIMAL_ORDER.forEach((k, i) => {
    const rare = ANIMALS[k].rare;
    const x = rare ? 12 : 12 + (i % 6) * 48, y = rare ? 194 : 34 + Math.floor(i / 6) * 40;
    const w = rare ? 285 : 45, seen = Save.seen[k], got = Save.possessed[k];
    UI.button(x, y, w, 37, '', () => {
      checkSel = k;
    }, { color: checkSel === k ? '#7a4fd0' : '#2b2347' });
    drawAnimal(k, x + 22, y + (k === 'owl' ? 32 : 30), k === 'owl' || k === 'bat' ? 1.25 : 1.5, false, G.time, seen ? 'free' : 'shadow', checkSel === k);   // owl and bat are big art
    if (rare) {
      ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 1.5; ctx.strokeRect(x + 1.5, y + 1.5, w - 3, 34);
      text('Golden Sheep', x + w / 2, y + 9, 10, '#ffd23f', 'center');
      text(got ? 'Befriended' : seen ? 'Encountered' : 'Rare and coveted', x + w / 2, y + 23, 7, '#d8d0ee', 'center');
    }
    if (got) { ctx.strokeStyle = '#9dff8a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + w - 15, y + 29); ctx.lineTo(x + w - 12, y + 32); ctx.lineTo(x + w - 6, y + 25); ctx.stroke(); }
    if (!seen) text('?', x + 22, y + 8, 16, '#fff', 'center');
  });
  UI.button(74, H - 26, 82, 20, 'View Stats', viewStats, { size: 9, color: '#397e55' });
  const a = ANIMALS[checkSel];
  const x = 306, y = 34, w = 164;
  panel(x, y, w, 197);          // same top and bottom as the grid
  const seen = Save.seen[checkSel];
  drawAnimal(checkSel, x + w / 2, y + 82, 4.6, false, G.time, seen ? 'free' : 'shadow', true);
  if (seen) {
    text(a.name, x + w / 2, y + 90, 13, '#ffcf4d', 'center');
    const saved = (Save.tally || {})[checkSel];
    if (saved) text('Saved \u00d7' + saved, x + w - 7, y + 7, 7, '#fff59a', 'right');
    text(a.rare ? 'Rare and coveted' : a.night ? 'Night animal' : BIOMES[a.biome].name, x + w / 2, y + 107, 8, '#bfe9ff', 'center');
    if (Save.possessed[checkSel]) {
      let yy = wrapText(a.ability, x + w / 2, y + 122, w - 16, 8, '#9dff8a', 10, 'center');
      yy = wrapText('Z: ' + a.z, x + w / 2, yy + 2, w - 16, 8, '#3df5ff', 10, 'center');
      wrapText(a.lore, x + w / 2, yy + 4, w - 16, 7, '#d8d0ee', 9, 'center');
    } else {
      wrapText('Encountered. Possess this animal to learn its abilities.', x + w / 2, y + 126, w - 20, 8, '#d8d0ee', 11, 'center');
    }
  } else {
    text(a.rare ? 'Golden Sheep' : '???', x + w / 2, y + 94, a.rare ? 12 : 15, a.rare ? '#ffd23f' : '#8d899c', 'center');
    wrapText(a.rare ? 'Rare and coveted. A traveler is lucky to come across one, in any land.' : a.night ? 'Not yet encountered. It only comes out at night. Look for it in the ' + nightHomes(checkSel) + '.' : 'Not yet encountered. Look for it in the ' + BIOMES[a.biome].name + '.', x + w / 2, y + 126, w - 20, 8, '#d8d0ee', 11, 'center');
  }
  backButton();
}

/* ---------- settings ---------- */
function drawSettings() {
  drawBackground(BIOMES[3], G.time * 5, 0, G.time);
  ctx.fillStyle = 'rgba(10,6,24,.6)';
  fillScreen();
  panel(100, 8, 280, 254);
  text('Settings', W / 2, 19, 18, '#ffcf4d', 'center');
  const s = Save.settings;
  const slider = (label, key, y) => {
    text(label, 122, y + 6, 10, '#fff');
    UI.button(230, y, 28, 22, '\u2212', () => {
      s[key] = Math.max(0, s[key] - 1);
      Sound.applyVolume();
      writeSave();
    });
    text(String(s[key]), 291, y + 6, 10, '#fff', 'center');
    UI.button(324, y, 28, 22, '+', () => {
      s[key] = Math.min(10, s[key] + 1);
      Sound.applyVolume();
      writeSave();
    });
  };
  slider('Music volume', 'music', 48);
  slider('Sound effects', 'sfx', 75);
  const toggle = (label, key, y) => {
    text(label, 122, y + 6, 10, '#fff');
    UI.button(274, y, 78, 22, s[key] ? 'On' : 'Off', () => {
      s[key] = !s[key];
      writeSave();
    }, { size: 9, color: s[key] ? '#2f7a57' : '#5a5367' });
  };
  toggle('Screen shake', 'shake', 102);
  toggle('Gameplay hints', 'hints', 129);
  {
    const d = difficulty(), info = DIFFICULTY[d];
    text('Difficulty', 122, 156, 10, '#fff');
    text(info.note, 122, 170, 7, '#cfd8ff');
    UI.button(274, 156, 78, 22, info.name, () => {
      const next = { story: 'normal', normal: 'hard', hard: 'story' }[difficulty()];
      s.difficulty = next;
      s.easy = next === 'story';
      if (G.player) G.player.hp = Math.min(G.player.hp, maxHealth());
      writeSave();
    }, { size: 9, color: info.color });
  }
  text('Display', 122, 189, 10, '#fff');
  UI.button(274, 183, 78, 22, document.fullscreenElement ? 'Windowed' : 'Fullscreen', () => {
    try {
      const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
      if (p && p.catch) p.catch(() => {});
    } catch (e) { /* fullscreen is not available here */ }
  }, { size: 9 });
  UI.button(122, 214, 230, 20, resetArmed ? 'Click again to erase ALL progress' : 'Reset save data', () => {
    if (!resetArmed) {
      resetArmed = true;
      return;
    }
    const keep = Object.assign({}, Save.settings);
    Save = freshSave();
    Save.settings = keep;
    Save.storySeen = true;
    writeSave();
    resetArmed = false;
    G.paused = false;
    jumpTo('title');
  }, { size: 8, color: '#a02c45' });
  UI.button(185, 238, 110, 19, 'Done', () => {
    resetArmed = false;
    back();
  }, { size: 9 });
}

/* ---------- how to play ---------- */
const HOW_PAGES = [
  { title: 'Controls', lines: ['[←] [→] / [A] [D]: Move', '[SPACE]: Jump (hold for height)', '[E]: Possess a dazed animal', '[Z]: Attack / animal ability', '[Q]: Return to Orion', '[S] / [↓]: Drop through platforms', '[1] [2] [3]: Use shop power-ups', '[P]: Pause menu', '[ESC]: Back / leave level'] },
  { title: 'Daze & Possess', lines: ['Possessed animals have glowing magenta eyes.', 'Jump on one, or hit it with an attack, to daze it.', DeviceInfo.mobile ? 'Stars will circle its head. Stand close and tap Possess.' : 'Stars will circle its head. Stand close and press [E].', 'You become that animal and gain its ability.', 'Daze and possess another animal to switch forms.', 'Dazed animals wake up after a few seconds, so be quick.', 'A purple shrine marks an animal you will need nearby.', 'Shrines bring their animal back, so you can never get stuck.'] },
  { title: 'Levels & Lives', lines: ['Every level has 3 stages. Reach the portal to advance.', 'The last stage holds a Guardian. Empty its health bar,', DeviceInfo.mobile ? 'then tap Possess and win the level.' : 'then press [E] to possess it and win the level.', 'Level 7 of each biome is ruled by a King.', 'Free the King to open the next biome.', 'You have 3 lives per level. Running out of hearts costs one.', 'Lose all three and you return to the biome menu.', 'Each level hides 3 star relics, one per stage.'] },
  { title: 'Levels & medals', lines: ['Every level has its own centrepiece, sky and twist.', 'Gusts, lightning and falling things always warn you first.', 'In dark places, coins, torches and animals glow.', 'Daze animals within 3 seconds of each other for combo coins.', 'Finish fast to earn gold, silver or bronze on each stage.', 'Each level sets a challenge worth 100 coins. The map shows it.', 'Some animals have a gift for a level: it shows under the challenge.'] },
  { title: 'Hazards', lines: ['Savanna: stampedes and sandstorms. Watch for the warning.', 'Forest: falling boulders, tall cliffs and vines to climb.', 'Antarctica: slick ice and cold. Warm up at campfires.', 'Desert: quicksand is bottomless; jump clear quickly or use the camel.', 'Lanterns are checkpoints. Night brings out different animals.', 'Traps, icicles and pits cost a heart. Orbs relaunch you in midair.', 'Cracked blocks break under a strong animal\u2019s attack.', 'Red switches open gates when hit by an attack or projectile.'] }
];

function drawHowTo() {
  drawBackground(BIOMES[1], G.time * 5, 0, G.time);
  ctx.fillStyle = 'rgba(10,6,24,.6)';
  fillScreen();
  panel(30, 12, 420, 226);
  const p = HOW_PAGES[howPage];
  text(p.title, W / 2, 26, 18, '#ffcf4d', 'center');
  if (howPage === 0) {
    text('COMPUTER', 52, 48, 9, '#ffcf4d');
    p.lines.forEach((ln, i) => text(ln, 52, 66 + i * 17, 7.2, '#fff'));
    text('MOBILE / TOUCH', 270, 48, 9, '#ffcf4d');
    [
      '[←] [→]  Move left / right',
      '[JUMP]  Jump (hold for height)',
      'Possess button: possess / interact',
      '[ABILITY]  Attack / animal ability',
      '[ORION]  Return to Orion',
      '[↑] [↓]  Climb / drop when shown',
      'Top right: tap power-ups / pause'
    ].forEach((ln, i) => text(ln, 270, 63 + i * 14, 7.2, '#fff'));
    text('CONTROLLER', 270, 168, 9, '#ffcf4d');
    ['Stick or pad: move      [A] Jump', '[X] Ability   [Y] Possess   [B] Orion', '[LB] [RB] [LT] Power-ups   [Start] Pause'].forEach((ln, i) => text(ln, 270, 183 + i * 14, 7.2, '#fff'));
  } else {
    p.lines.forEach((ln, i) => text(ln, 52, 62 + i * 19, 9, '#fff'));
  }
  text((howPage + 1) + ' / ' + HOW_PAGES.length, W / 2, 247, 9, '#fff', 'center');
  UI.button(W / 2 - 110, H - 28, 80, 22, '\u2190 Prev', () => {
    howPage = (howPage + HOW_PAGES.length - 1) % HOW_PAGES.length;
  }, { size: 9 });
  UI.button(W / 2 + 30, H - 28, 80, 22, 'Next \u2192', () => {
    howPage = (howPage + 1) % HOW_PAGES.length;
  }, { size: 9 });
  backButton();
}

/* ---------- results ---------- */
function drawComplete() {
  const b = G.biomeIndex, l = G.levelIndex, bi = BIOMES[b], t = G.time;
  drawBackground(bi, t * 12, 0, t);
  drawAmbient(bi, t, true);
  ctx.fillStyle = 'rgba(18,8,40,.42)'; fillScreen();
  panel(75, 14, 330, 242);
  ctx.save(); ctx.beginPath(); ctx.rect(78, 17, 324, 236); ctx.clip();        // a slow sunburst behind whoever you freed
  for (let i = 0; i < 14; i++) { const a = t * .12 + i * TAU / 14; ctx.fillStyle = 'rgba(255,214,120,.10)'; ctx.beginPath(); ctx.moveTo(W / 2, 112); ctx.arc(W / 2, 112, 230, a, a + TAU / 28); ctx.fill(); }
  softGlow(W / 2, 112, 92, '#ffd98a', .42); ctx.restore();
  disc(ctx, W / 2, 143, 62, 9, '#1c0c38'); disc(ctx, W / 2, 140, 60, 8, bi.groundDark); disc(ctx, W / 2, 138, 58, 7, bi.top); disc(ctx, W / 2, 139, 26, 3, 'rgba(10,4,24,.35)');
  const king = l === 6;
  text(king ? bi.kingName + ' is free!' : 'Level Complete!', W / 2, 26, 22, '#ffcf4d', 'center');
  text(bi.levels[l], W / 2, 54, 10, '#fff', 'center');
  const kind = king ? bi.king : bi.animals[l % bi.animals.length];
  drawAnimal(kind, W / 2, 140 - Math.abs(Math.sin(t * 3)) * (king ? 3 : 10), king ? 3.4 : 4, false, t, 'free', true);
  if (king) drawCrown(W / 2 + 12, 89 - Math.abs(Math.sin(t * 3)) * 3, 2, t);
  const m = Save.stars[b][l] || 0;
  if (G.completeFrame !== G.runTime) { G.completeFrame = G.runTime; G.completeAt = t; G.starsPopped = 0; }
  const since = t - G.completeAt;
  for (let i = 0; i < 3; i++) {
    const x = W / 2 - 30 + i * 30, got = m >> i & 1, k = clamp((since - 0.4 - i * 0.35) / 0.3, 0, 1);
    drawStar(x, 157, 10, 0, '#4d4762');
    if (!got || k <= 0) continue;
    if (!(G.starsPopped >> i & 1)) { G.starsPopped |= 1 << i; Sound.play('star'); }
    drawStar(x, 157, 12 + (1 - k) * 14, t + i, '#ffe45c');
  }
  const confetti = ['#ffe45c', '#ff6b8b', '#6ee7ff', '#9dff8a', '#e58bff'];
  for (let i = 0; i < 46; i++) {
    const y = since * (38 + hash2(i, 3) * 45) - hash2(i, 4) * 130;
    if (y < -4 || y > H) continue;
    ctx.fillStyle = confetti[i % confetti.length];
    ctx.fillRect(hash2(i, 1) * W + Math.sin(since * 3 + i) * 7, y, 3, 2 + Math.abs(Math.sin(since * 6 + i)) * 3);
  }
  const mins = Math.floor(G.runTime / 60), secs = Math.floor(G.runTime % 60);
  [['+' + G.coinsEarned, 'coins'], [mins + ':' + String(secs).padStart(2, '0'), 'time'], ['\u00d7' + G.lives, 'lives left']].forEach(([big, small], i) => {
    const x = W / 2 - 112 + i * 76; ctx.fillStyle = 'rgba(12,5,30,.62)'; ctx.fillRect(x, 173, 72, 17); ctx.fillStyle = 'rgba(245,214,123,.5)'; ctx.fillRect(x, 173, 72, 1);
    text(big, x + 6, 177, 9, '#fff'); text(small, x + 67, 178.5, 7, '#c9b8f0', 'right');
  });
  if (king && b < 4) text('New biome unlocked: ' + BIOMES[b + 1].name, W / 2, 204, 8, '#9dff8a', 'center');
  if (king && allKingsFreed()) text('All Kings are free. Umbra awaits on the World Map!', W / 2, 204, 8, '#e58bff', 'center');
  let label = 'Next Level', fn = () => startLevel(b, l + 1);
  if (king && allKingsFreed()) {
    label = 'Face Umbra';
    fn = () => startUmbra();
  } else if (king && b < 4) {
    label = 'Next Biome';
    fn = () => {
      galleryBiome = b + 1;
      jumpTo('gallery', ['title', 'map']);
    };
  } else if (king) {
    label = 'World Map';
    fn = () => jumpTo('map', ['title']);
  }
  UI.button(95, 217, 140, 28, label, fn, { color: '#e0364f' });
  UI.button(245, 217, 140, 28, 'Biome Menu', () => {
    galleryBiome = b;
    jumpTo('gallery', ['title']);
  });
}

function drawGameOver() {                              // night falls, the shadow looms, and nobody is left alone
  const t = G.time, age = G.screenTime, b = G.umbraFight ? null : G.biome || BIOMES[0], key = b ? b.key : 'void', L = -OX, R = -OX + VW, top = -OY, full = VW, rise = easeOut(clamp(age / 1.4, 0, 1));
  const sky = ctx.createLinearGradient(0, top, 0, 215);
  for (const [p, c] of [[0, '#080418'], [.4, '#25104a'], [.72, '#6a2478'], [1, '#d0587c']]) sky.addColorStop(p, c);
  ctx.fillStyle = sky; fillScreen();
  for (let i = 0; i < 70; i++) { ctx.globalAlpha = .25 + .6 * Math.abs(Math.sin(t * (.5 + hash2(i, 3)) + i)); ctx.fillStyle = i % 9 ? '#fff' : '#ffd9f4'; const s = i % 11 ? 1 : 1.8; ctx.fillRect(L + hash2(i, 1) * full, top + hash2(i, 2) * 140, s, s); }
  ctx.globalAlpha = 1;
  const st = t * .22 % 1; if (st < .16) { const k = st / .16, x = L + full * (.15 + hash2(Math.floor(t * .22), 5) * .6) + k * 90, y = 18 + k * 30; ctx.strokeStyle = 'rgba(255,255,255,' + Math.sin(k * Math.PI) * .9 + ')'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 26, y - 9); ctx.stroke(); }

  /* the shadow itself, rising out of the hills */
  const cx = W / 2, hy = 126 + (1 - rise) * 60 + Math.sin(t * .6) * 3;
  softGlow(cx, hy - 8, 150, '#c04bff', .34);
  for (let i = 0; i < 9; i++) { const a = -Math.PI + i / 8 * Math.PI, w = Math.sin(t * .9 + i * 1.7) * 9; disc(ctx, cx + Math.cos(a) * (98 + w), hy + 34 + Math.sin(a) * (44 + w * .6), 42, 32, '#1a0830'); }
  const head = [[-88, 110], [-80, 24], [-62, -8], [-70, -64], [-36, -30], [-14, -38], [14, -38], [36, -30], [70, -64], [62, -8], [80, 24], [88, 110]].map(([x, y]) => [cx + x + Math.sin(t * .8 + y * .05) * 2, hy + y]);
  poly(ctx, head, '#12051f');
  ctx.strokeStyle = 'rgba(208,110,255,.55)'; ctx.lineWidth = 1.6; ctx.beginPath(); head.slice(1, -1).forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
  const blink = Math.sin(t * .8) > .985 ? .12 : 1;
  for (const d of [-1, 1]) { softGlow(cx + d * 30, hy + 4, 32, '#ff4bd8', .75); poly(ctx, [[cx + d * 12, hy + 8], [cx + d * 28, hy + 4 - 7 * blink], [cx + d * 50, hy - 9 * blink], [cx + d * 37, hy + 4 + 6 * blink]], '#ff8cf0'); poly(ctx, [[cx + d * 19, hy + 6], [cx + d * 29, hy + 4 - 4 * blink], [cx + d * 42, hy - 5 * blink], [cx + d * 33, hy + 4 + 3 * blink]], '#fff'); }

  /* the land you were fighting for, in silhouette */
  const range = (seed, y0, amp, c, plants) => {
    const y = x => y0 + Math.sin(x * .017 + seed) * amp + Math.sin(x * .041 + seed * 2) * amp * .4;
    for (let i = 0; i < 13; i++) { const x = L + (i + .2 + hash2(i, seed) * .6) * full / 13; if (Math.abs(x - cx) < plants.clear) continue; const s = plants.size * (.75 + hash2(seed, i) * .5), yy = y(x) + 3;
      if (key === 'savanna') acacia(ctx, x, yy, s * 1.1, c); else if (key === 'desert') poly(ctx, i % 3 ? [[x - 3 * s, yy], [x - 3 * s, yy - 30 * s], [x + 3 * s, yy - 30 * s], [x + 3 * s, yy]] : [[x - 40 * s, yy + 8], [x, yy - 34 * s], [x + 40 * s, yy + 8]], c); else if (key === 'void') poly(ctx, [[x - 8 * s, yy], [x + 3 * s, yy - 52 * s], [x + 9 * s, yy]], c); else if (key === 'grass') { ctx.fillStyle = c; ctx.fillRect(x - 2 * s, yy - 26 * s, 4 * s, 28 * s); for (const [dx, dy, r] of [[0, -38, 15], [-10, -30, 11], [10, -31, 11]]) disc(ctx, x + dx * s, yy + dy * s, r * s, r * s * .85, c); } else pine(ctx, x, yy, 58 * s, c, c); }
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(L, H + OY + 2); for (let x = L; x <= R + 8; x += 8) ctx.lineTo(x, y(x)); ctx.lineTo(R + 8, H + OY + 2); ctx.fill();
  };
  range(1.3, 172, 6, '#3d1552', { size: .75, clear: 64 }); range(4.1, 190, 5, '#240c38', { size: 1.05, clear: 112 });
  for (let i = 0; i < 5; i++) softGlow(L + ((i * 137 + t * 9) % (full + 200)) - 60, 186 + Math.sin(t * .4 + i) * 4, 70, '#b86ad0', .16);

  /* the knoll, the fire, and the friends who stayed */
  disc(ctx, cx, 236, 200, 42, '#220d36'); disc(ctx, cx, 238, 176, 36, '#1f0c30');
  const gy = 203, fx = cx + 6, flick = .85 + Math.sin(t * 11) * .06 + Math.sin(t * 17) * .05;
  softGlow(fx, gy - 8, 118 * rise, '#ff9a3c', .55 * flick); softGlow(fx, gy - 6, 48 * rise, '#ffd98a', .7 * flick);
  disc(ctx, fx, gy + 2, 74, 7, 'rgba(255,170,80,.16)');
  const kinds = b ? b.animals : ['rabbit', 'elephant', 'monkey', 'penguin'], seats = [[-98, 1.7, false], [-66, 1.85, false], [60, 1.85, true], [94, 1.7, true]];
  seats.forEach(([dx, s, flip], i) => { const k = clamp((age - .5 - i * .22) * 2.4, 0, 1); if (k <= 0) return; const x = cx + dx + (flip ? 1 : -1) * (1 - easeOut(k)) * 46, hop = k < 1 ? Math.abs(Math.sin(k * 9)) * 4 : 0; ctx.globalAlpha = k; disc(ctx, x, gy + 2, 15, 3, 'rgba(0,0,0,.4)'); drawAnimal(kinds[i % kinds.length], x, gy + 2 - hop + Math.sin(t * 2 + i) * .6, s, flip, t, 'free', k < 1); ctx.globalAlpha = 1; });
  disc(ctx, cx - 27, gy + 2, 14, 3, 'rgba(0,0,0,.4)'); drawSprite(orionSprites.idle, cx - 27, gy + 2 + Math.sin(t * 1.8) * .5, 1.7, false, 1, .97);
  for (const [a, c] of [[.32, '#4a2c18'], [-.32, '#6d4526']]) { ctx.save(); ctx.translate(fx, gy); ctx.rotate(a); ctx.fillStyle = c; ctx.fillRect(-13, -2.5, 26, 5); ctx.restore(); }
  for (const [w, h, c, o] of [[9, 25, '#ff6a2a', 0], [6.4, 18, '#ffae34', 1.3], [3.6, 11, '#fff0a0', 2.1]]) { const s = Math.sin(t * 9 + o) * 2.4; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(fx - w, gy - 2); ctx.quadraticCurveTo(fx - w, gy - h * .55, fx + s, gy - h * flick * 1.1); ctx.quadraticCurveTo(fx + w, gy - h * .5, fx + w, gy - 2); ctx.quadraticCurveTo(fx, gy + 3, fx - w, gy - 2); ctx.fill(); }
  for (let i = 0; i < 16; i++) { const k = (t * (.22 + hash2(i, 6) * .2) + hash2(i, 7)) % 1; ctx.fillStyle = 'rgba(255,' + (150 + 90 * (1 - k) | 0) + ',90,' + (1 - k) + ')'; ctx.fillRect(fx + Math.sin(k * 7 + i) * (6 + k * 26), gy - 14 - k * 105, 1.7, 1.7); }

  const vg = ctx.createRadialGradient(cx, 150, 130, cx, 150, 330); vg.addColorStop(0, 'rgba(5,2,14,0)'); vg.addColorStop(1, 'rgba(5,2,14,.78)'); ctx.fillStyle = vg; fillScreen();
  ctx.globalAlpha = clamp(age * 1.6, 0, 1);
  for (const [o, c] of [[2, '#1a0530'], [0, '#ffd3f5']]) text('The shadows won this time', cx, 14 + o - (1 - rise) * 10, 24, c, 'center', false);
  text('But your friends are still by the fire.', cx, 43, 10, '#ffe0a8', 'center');
  ctx.globalAlpha = 1;
  const where = G.umbraFight ? 'The final battle' : b.name + ' ' + (G.levelIndex + 1) + '-' + (G.stageIndex + 1) + '  \u2022  ' + b.levels[G.levelIndex];
  text(where + (G.coinsEarned ? '  \u2022  ' + G.coinsEarned + ' coins kept' : ''), cx, 217, 8, '#e6cdf5', 'center');
  UI.button(cx - 146, 232, 140, 28, 'Try Again', () => {
    if (G.umbraFight) startUmbra();
    else startLevel(G.biomeIndex, G.levelIndex);
  }, { color: '#e0364f' });
  UI.button(cx + 6, 232, 140, 28, 'Biome Menu', () => {
    if (G.umbraFight) jumpTo('map', ['title']);
    else {
      galleryBiome = G.biomeIndex;
      jumpTo('gallery', ['title']);
    }
  });
}

function drawExit() {
  drawBackground(BIOMES[4], G.time * 5, 0, G.time);
  panel(90, 66, 300, 138);
  text('Leave Orion\u2019s Odyssey?', W / 2, 86, 16, '#ffcf4d', 'center');
  text(G.exitMsg || 'Your progress is saved automatically.', W / 2, 115, 9, '#fff', 'center');
  UI.button(110, 150, 125, 30, 'Stay', () => {
    G.exitMsg = '';
    jumpTo('title');
  });
  UI.button(245, 150, 125, 30, 'Exit Game', () => {
    writeSave();
    try {
      window.close();
    } catch (e) { /* browsers may block this */ }
    G.exitMsg = 'Progress saved. You can now close this window.';
  }, { color: '#a02c45' });
}

/* ---------- small toast for menu messages ---------- */
let toast = { msg: '', color: '#fff', until: 0 };

function showToast(msg, color) { toast = { msg, color: color || '#b9ffd4', until: performance.now() + 2600 }; }

function drawToast() {
  if (performance.now() > toast.until || G.screen === 'play') return;
  panel(W / 2 - 130, 248, 260, 18, 'rgba(10,6,24,.95)');
  text(toast.msg, W / 2, 252, 9, toast.color, 'center');
}

loadSave();

if (Save.coinsBeforeCheat !== undefined) {
  Save.coins = Save.coinsBeforeCheat;
  delete Save.coinsBeforeCheat;
  writeSave();
}

/* <<END STORY>> */
/* <<APP>> */

/* ---------- the desktop app: a button on the title and a page with both builds ---------- */
const GAME_VERSION = '3.2';

const RELEASE = 'https://github.com/C31tl/orions_odyssey/releases/latest/download/';

const BUILDS = [
  { os: 'Windows', file: 'Orions-Odyssey-Windows.zip', need: 'Windows 10 or 11', first: 'Unzip, then open Orions Odyssey.exe.', warn: 'If Windows warns you: More info, then Run anyway.' },
  { os: 'Mac', file: 'Orions-Odyssey-Mac.zip', need: 'Apple silicon (M1 or newer)', first: 'Unzip, then open the app.', warn: 'If blocked: System Settings, Privacy & Security, Open Anyway.' }
];

const canDownload = () => !/Electron/.test(navigator.userAgent || '') && DeviceInfo.type !== 'phone' && DeviceInfo.type !== 'tablet';

function drawComputer(x, y, laptop) {            // our own little pictures, not anyone's logo
  ctx.fillStyle = '#d9d2f5';
  if (laptop) {
    ctx.fillRect(x - 20, y, 40, 27); ctx.fillStyle = '#2b1b5a'; ctx.fillRect(x - 17, y + 3, 34, 21);
    poly(ctx, [[x - 27, y + 33], [x - 20, y + 27], [x + 20, y + 27], [x + 27, y + 33]], '#d9d2f5');
  } else {
    ctx.fillRect(x - 24, y, 48, 29); ctx.fillStyle = '#2b1b5a'; ctx.fillRect(x - 21, y + 3, 42, 23);
    ctx.fillStyle = '#d9d2f5'; ctx.fillRect(x - 4, y + 29, 8, 4); ctx.fillRect(x - 12, y + 33, 24, 3);
  }
  drawStar(x, y + 13, 6, G.time);
}

function drawTitle__download(previous) {
  previous();
  text('v' + GAME_VERSION, 6, H - 12, 7, '#fff', 'left');
  if (SecretAccess.unlocked) UI.button(32, H - 21, 72, 18, 'Dev Menu', () => { G.screen = 'secretMenu'; G.screenTime = 0; UI.reset(); }, { size: 8, color: '#3d3660' });
  if (canDownload()) UI.button(W - 108, H - 21, 102, 18, '\u2193 Download App', () => go('download'), { size: 8, color: '#6b3fc0' });
}

function drawDownload() {
  drawBackground(BIOMES[0], G.time * 8, 0, G.time);
  ctx.fillStyle = 'rgba(16,8,34,.55)'; fillScreen();
  text('Get the desktop app', W / 2, 18, 18, '#ffcf4d', 'center');
  text('Version ' + GAME_VERSION + '  \u2022  updates itself, plays offline too', W / 2, 42, 8, '#e8dcff', 'center');
  BUILDS.forEach((b, i) => {
    const x = W / 2 - 214 + i * 222;
    panel(x, 58, 206, 172, 'rgba(24,14,48,.94)', '#8a5cff');
    drawComputer(x + 103, 68, b.os === 'Mac');
    text(b.os, x + 103, 110, 14, '#fff', 'center');
    text(b.need, x + 103, 128, 7, '#cfd8ff', 'center');
    UI.button(x + 33, 140, 140, 24, '\u2193 Download', () => { window.location.href = RELEASE + b.file; }, { size: 9, color: '#6b3fc0' });
    wrapText(b.first, x + 103, 172, 188, 7, '#fff', 10, 'center');
    wrapText(b.warn, x + 103, 196, 188, 7, '#ffd9a0', 10, 'center');
  });
  UI.button(8, H - 24, 66, 18, '\u2190 Back', () => go('title'), { size: 9, color: '#3d3660' });
  if (Keys.pressed('back')) go('title');
}

function frameDraw__download(previous, dt) {
  if (G.screen === 'download') { beginFrame(); UI.begin(); drawDownload(); UI.update(); Keys.clear(); Mouse.click = false; return true; }
  return previous(dt);
}
