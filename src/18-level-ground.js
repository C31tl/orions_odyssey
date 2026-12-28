/* <<UNIQUE>> */

/* =====================================================================
   ONE OF A KIND  -  every level has its own ground, its own gates
   ===================================================================== */
const SEG = {
  rolling(o) { return [28, g => {
    let x = 3;
    for (const h of o.shuffle([1, 3, 2, 3])) { g.hill(x, 4, h); g.coins(x + 1, h + 2, 2); x += 5; if (x === 13) g.run(x - 1, 1, 1, '^'); }
    g.put(25, 1, 'e');
  }]; },
  hurdles(o) { return [30, g => {
    for (let i = 0; i < 4; i++) {
      const x = 4 + i * 7, h = 2 + (i + o.s) % 2;
      g.hill(x, 1, h); g.coins(x, h + 2, 1);
      if (i < 3) g.run(x + 3, 1, o.hard ? 3 : 2, '^');
    }
    g.put(28, 1, 'e');
  }]; },
  islands(o) { return [34, g => {
    g.pit(4, 26);
    o.shuffle([1, 2, 1]).concat([2, 1]).forEach((h, i) => { const x = 6 + i * 5; g.plat(x, h, o.hard > 1 ? 2 : 3); g.coins(x, h + 2, 2); });
    g.put(31, 1, 'e');
  }]; },
  stones(o) { return [32, g => {
    g.pool(4, 24);
    for (let i = 0; i < 4; i++) {
      const x = 7 + i * 5 + (i + o.s) % 2, top = i % 2;
      for (let h = -2; h <= top; h++) g.run(x, h, 2, '#');
      g.coins(x, top + 2, 2);
    }
    g.put(30, 1, 'e');
  }]; },
  stumps(o) { return [33, g => {
    g.pit(4, 24);
    o.shuffle([1, 2, 3, 2, 1]).forEach((h, i) => {
      const x = 6 + i * 5 - (i === 4 ? 1 : 0);
      for (let y = -3; y <= h; y++) g.run(x, y, 2, '#');
      g.coins(x, h + 2, 2);
    });
    g.put(30, 1, 'e');
  }]; },
  mesa(o) { return [36, g => {
    g.hill(3, 3, 2); g.hill(6, 3, 4); g.hill(9, 16, 6); g.hill(25, 3, 4); g.hill(28, 3, 2);
    const gx = 14 + o.s;
    for (let h = 4; h <= 6; h++) g.run(gx, h, 3, ' ');
    g.run(gx, 4, 3, '^');
    g.coins(gx, 8, 3); g.coins(10, 8, 3); g.coins(20, 7, 3);
    g.put(22, 7, 'e'); g.put(33, 1, 'e');
  }]; },
  vents(o) { return [34, g => {
    for (const x of [6, 20]) {
      g.pit(x, 10);
      for (let h = -1; h <= 9; h++) g.run(x + 3, h, 4, 'u');
      g.coins(x + 3, 7, 4); g.coins(x + 4, 9, 2);
    }
    g.put(18, 1, 'e');
    if (o.hard) g.run(31, 1, 1, '^');
  }]; },
  canopy(o) { return [36, g => {
    g.run(5, 1, 26, '^');
    [2, 4, 3, 5, 3, 2].forEach((h, i) => { const x = 4 + i * 5; g.plat(x, h, 3); g.coins(x + 1, h + 1, 1); });
    g.plat(17 + o.s, 8, 6); g.coins(18 + o.s, 9, 4); g.put(20 + o.s, 9, 'h');
    g.put(33, 1, 'e');
  }]; },
  fork(o) { return [36, g => {
    g.plat(4, 3, 3); g.plat(8, 6, 18); g.coins(10, 7, 12); g.put(24, 7, 'h'); g.plat(28, 3, 3);
    for (const x of o.s % 2 ? [11, 17, 23] : [10, 19]) { g.run(x, 1, 2, '^'); g.coins(x, 3, 2); }
    g.put(15, 1, 'e'); g.put(32, 1, 'e');
  }]; },
  ferries(o) { return [34, g => {
    g.pit(4, 10); g.put(7, 0, 'M'); g.coins(8, 3, 3);
    g.pit(18, 10); g.put(21, 0, 'M'); g.coins(22, 3, 3);
    g.put(16, 1, 'e'); g.put(31, 1, 'e');
    if (o.s) { g.plat(15, 4, 2); g.coins(15, 5, 2); }
  }]; },
  tower(o) { return [32, g => {
    g.plat(4, 3, 4); g.plat(9, 6, 4);
    g.hill(14, 3, 8);
    g.coins(5, 4, 2); g.coins(10, 7, 2); g.coins(14, 10, 3);
    g.plat(19, 6, 4); g.plat(25, 3, 3); g.coins(20, 7, 3); g.coins(25, 4, 3);
    g.put(29, 1, 'e');
  }]; },
  tunnel(o) { return [34, g => {
    for (let h = 7; h <= 11; h++) g.run(5, h, 24, '#');   // high enough that Orion can clear the thorns
    for (const x of [9, 23]) g.run(x, 6, 2, '#');
    g.hill(12, 2, 1); g.run(17, 1, o.hard ? 3 : 2, '^'); g.hill(20, 2, 1);
    g.coins(12, 3, 2); g.coins(17, 3, 2); g.coins(25, 2, 3);
    g.put(26, 1, 'e'); g.put(31, 1, 'e');
  }]; },
  vines(o) { return [32, g => {
    for (const x of [7, 20]) {
      const top = x === 7 ? 7 : 8;
      for (let h = 1; h <= top + 1; h++) g.put(x, h, 'v');
      g.hill(x + 1, 3, top);
      g.coins(x, 3, 1); g.coins(x + 1, top + 2, 3);
    }
    g.plat(13, 4, 3); g.put(16, 1, 'e'); g.put(29, 1, 'e');
  }]; },
  ruins(o) { return [34, g => {
    for (let i = 0; i < 4; i++) {
      const x = 4 + i * 8, h = 2 + (i + o.s) % 2;
      g.hill(x, 2, h);
      if (i < 3) { g.plat(x + 3, h + 3, 4); g.coins(x + 3, h + 4, 3); }
    }
    g.pit(14, o.hard ? 4 : 3); g.put(9, 1, 'e'); g.put(25, 1, 'e');
  }]; },
  springs(o) { return [34, g => {
    g.put(5, 1, 'j'); g.hill(8, 5, 6); g.coins(9, 8, 3);
    g.pit(16, 3); g.put(21, 1, 'j'); g.hill(24, 4, 7); g.coins(24, 9, 3);
    g.coins(5, 5, 1); g.coins(21, 5, 1);
    g.put(31, 1, 'e');
  }]; },
  crumble(o) { return [34, g => {
    g.pit(4, 26);
    [0, 1, 2, 1, 0].forEach((h, i) => { const x = 6 + i * 5; g.plat(x, h + 1, 3, '%'); g.coins(x, h + 3, 2); });
    g.put(31, 1, 'e');
  }]; },
  pyramid(o) { return [34, g => {
    for (let i = 0; i < 6; i++) g.hill(5 + i * 2, 24 - i * 4, i + 1);
    g.coins(15, 8, 4); g.put(17, 9, 'h');
    for (const x of [8, 25]) g.coins(x, 5, 2);
    g.run(3, 1, 1, '^'); g.put(31, 1, 'e');
  }]; },
  valley(o) { return [36, g => {
    for (const x of [4, 14, 24]) g.hill(x, 7, 3);
    for (const x of [11, 21]) { g.run(x, 1, 3, ' '); g.put(x + 1, 1, '^'); g.plat(x, 5, 3); g.coins(x, 6, 3); }
    g.coins(5, 5, 3); g.coins(26, 5, 3); g.put(17, 4, 'e'); g.put(33, 1, 'e');
  }]; },
  beat(o) { return [34, g => {
    g.pit(4, 26);
    [['1', 1], ['2', 3], ['1', 4], ['2', 3], ['1', 1]].forEach(([ch, h], i) => { const x = 5 + i * 5; g.plat(x, h, 4, ch); g.coins(x + 1, h + 1, 2); });
    g.put(31, 1, 'e');
  }]; },
  mirage(o) { return [34, g => {
    g.pool(4, 26, 'q');
    [['m', 1], ['=', 2], ['m', 3], ['=', 2], ['m', 1]].forEach(([ch, h], i) => { const x = 6 + i * 5; g.plat(x, h, 3, ch); g.coins(x, h + 1, 3); });
    g.put(31, 1, 'e');
  }]; },
  sands(o) { return [34, g => {
    for (const x of [5, 14, 23]) { g.pool(x, 5, 'q'); g.plat(x + 1, 2, 3); g.coins(x + 1, 4, 3); }
    g.put(11, 1, 'e'); g.put(31, 1, 'e');
  }]; },
  belts(o) { return [34, g => {
    g.run(4, 0, 9, '>'); g.run(13, 0, 9, '<'); g.run(22, 0, 8, '>');
    for (const x of [8, 17, 25]) { g.run(x, 1, 2, '^'); g.coins(x, 4, 2); }
    g.plat(12, 4, 3); g.put(31, 1, 'e');
  }]; },
  timers(o) { return [34, g => {
    for (const x of o.s % 2 ? [6, 13, 20, 27] : [8, 17, 26]) { g.run(x, 1, 2, 'T'); g.coins(x, 3, 2); }
    g.plat(12, 5, 5); g.coins(13, 6, 3); g.put(31, 1, 'e');
  }]; },
  glacier(o) { return [34, g => {
    g.run(3, 0, 28, 'i');
    g.hill(8, 3, 2, 'i'); g.pit(14, 3); g.hill(20, 2, 1, 'i'); g.hill(22, 3, 3, 'i'); g.pit(28, o.hard ? 3 : 2);
    g.coins(8, 4, 3); g.coins(14, 3, 3); g.coins(22, 5, 3); g.put(32, 1, 'e');
  }]; },
  icefall(o) { return [34, g => {
    for (let h = 8; h <= 10; h++) g.run(5, h, 24, '#');
    for (let x = 8; x <= 26; x += 6) g.put(x, 7, 'I');
    g.run(5, 0, 24, 'i'); g.hill(15, 3, 1, 'i');
    g.coins(10, 3, 3); g.coins(20, 3, 3); g.put(31, 1, 'e');
  }]; }
};

/* ---------- ability gates: many shapes of each kind ---------- */
function tallWall(g, x, n, from) { for (let h = from || 1; h <= 14; h++) g.run(x, h, n, '#'); }

function switchDoor(g, x, tall) { tallWall(g, x, 2, tall + 1); for (let h = 1; h <= tall; h++) g.run(x, h, 2, 'D'); }

function gateChunk(type, n, animal, hard) {             // the obstacles themselves are in 47-fresh-ground.js
  if (type === 'swim') return { rows: freshSwim('swim' + n), ceiling: true, depth: 10 };
  const rows = freshGate(type, n, animal); return { rows, tip: rows.tip, ceiling: rows.lid || type === 'break' || type === 'switch' || type === 'tunnel' };
}

function gateHint(type, animal) {
  const m = DeviceInfo.mobile, name = ANIMALS[animal].name;
  if (type === 'burrow') return 'No way over this one. Hold ' + (m ? 'the ability button' : '[Z]') + ' as the rabbit to dig underneath.';
  if (type === 'sky') return 'A steady wind blows here. The songbird gets ' + SKY_FLAPS + ' flaps, and every golden ring gives them back.';
  if (type === 'sand') return 'Only the camel can walk on quicksand.';
  if (animal === 'giraffe') return m ? 'Too high to jump! Hold attack to stretch your neck, let go when the ledge glows.' : 'Too high to jump! Hold [Z] to stretch your neck, let go when the ledge glows.';
  if (type === 'switch') return 'A crystal holds this gate shut. Find a clear line and ' + (m ? 'throw' : 'throw with [Z]') + '.';
  if (type === 'tunnel') return animal === 'snake' ? 'A very narrow gap. The snake can slither through.' : m ? 'A very narrow gap. Become the penguin and tap its button to slide.' : 'A very narrow gap. Become the penguin and press [Z] to slide.';
  return GATES[type].hint;
}

/* ---------- which level gets what ---------- */

/* gate kinds (index into the biome's three) for stage 1, stage 2 and the guardian stage */
const GATE_PLAN = [
  [[0, 1], [2, 0], [1]], [[1, 2], [0, 1], [2]], [[2, 0], [1, 2], [0]], [[0, 2], [2, 1], [1]], [[1, 0], [0, 2], [2]], [[2, 1], [1, 0], [0]], [[1, 2], [1, 0], []]
];

const SAVANNA_GATES = [                              // the giraffe is needed all over its home
  [[2, 0], [1, 2], [2]], [[0, 2], [2, 1], [1]], [[1, 2], [2, 0], [2]], [[2, 1], [0, 2], [0]], [[2, 0], [2, 1], [2]], [[0, 2], [1, 2], [1]], [[2, 1], [2, 0], []]
];

/* the meadows have five kinds: 0 the lynx's cliff, 1 a crystal, 2 the rabbit's ledges, 3 a burrow, 4 open sky.  Never more than one or two crystals in a level, and no two alike */
const GRASS_GATES = [
  [[0, 3], [4, 3], [4]], [[1, 4], [3, 4], [2]], [[4, 1], [3, 4], [0]], [[0, 4], [3, 4], [1]], [[4, 3], [2, 3], [4]], [[3, 1], [4, 3], [0]], [[0, 4], [3, 4], []]
];
const DESERT_GATES = [
  [[0, 2], [1, 0], [2]], [[1, 0], [2, 0], [0]], [[0, 1], [2, 0], [2]], [[3, 0], [0, 2], [1]], [[2, 0], [0, 2], [0]], [[2, 0], [0, 2], [1]], [[0, 2], [2, 0], []]
];
const gatePlan = (b, l) => [GRASS_GATES, SAVANNA_GATES, GATE_PLAN, GATE_PLAN, DESERT_GATES][b][l];

function shapeNumber(b, l, s, k) {                   // count the earlier gates of this kind, so no two in a kingdom share a number
  const kind = (L, S, K) => (K ? gateFor(BIOMES[b], gatePlan(b, L)[S][K], L, -1 - S) : gateFor(BIOMES[b], gatePlan(b, L)[S][K], L, S)).join(), type = kind(l, s, k);
  let n = b * 100 + b;
  for (let L = 0; L < 7; L++) for (let S = 0; S < 3; S++) for (let K = 0; K < gatePlan(b, L)[S].length; K++) {
    if (L === l && S === s && K === k) return n;
    if (kind(L, S, K) === type) n++;
  }
  return n;
}

/* ---------- every level its own place: light, soil and a landmark ---------- */
/* [light overlay top, light overlay bottom, ground, ground shade, turf, turf shade, landmark] */
const LOOKS = [
  [['rgba(255,190,220,.20)', 'rgba(255,240,200,0)', '#8a5a33', '#6b4224', '#63cc4c', '#43982f', 'blossoms'],
   ['rgba(255,220,60,.20)', 'rgba(255,250,170,.12)', '#94662f', '#724a1f', '#a9c93a', '#7d9c24', 'flowerhills'],
   ['rgba(255,130,30,.28)', 'rgba(255,190,90,.10)', '#7a4a2a', '#5c341b', '#c0862f', '#93601c', 'oaks'],
   ['rgba(80,110,230,.22)', 'rgba(200,220,255,.08)', '#77706a', '#57514c', '#7fae6a', '#5b8650', 'crags'],
   ['rgba(50,70,110,.42)', 'rgba(110,140,150,.18)', '#5f4630', '#463220', '#3f8f56', '#2a6b3d', 'willows'],
   ['rgba(255,100,120,.24)', 'rgba(255,190,100,.14)', '#9a6a3c', '#784e27', '#7cbf45', '#579b2c', 'windmills'],
   ['rgba(0,0,0,0)', 'rgba(0,0,0,0)', '#6a4630', '#4c2f1f', '#8d6a45', '#6a4c2e', null, 'burrow']],
  [['rgba(255,240,150,.12)', 'rgba(255,220,120,0)', '#b97836', '#8d5521', '#e8c45a', '#b89230', 'termites'],
   ['rgba(120,200,140,.20)', 'rgba(230,240,150,.10)', '#a96f34', '#82501f', '#a8b846', '#80902c', 'acacias'],
   ['rgba(200,80,30,.24)', 'rgba(230,170,100,.18)', '#9c5a32', '#763e1d', '#d6a04a', '#a97628', 'boulders'],
   ['rgba(255,200,90,.26)', 'rgba(255,230,160,.22)', '#c4904e', '#9a6c32', '#eed590', '#c3a860', 'mesas'],
   ['rgba(150,60,90,.28)', 'rgba(255,170,120,.10)', '#8f5238', '#6c3824', '#d9b48a', '#ad885f', 'bones'],
   ['rgba(30,30,70,.52)', 'rgba(130,90,90,.22)', '#6e4c34', '#513522', '#a08a46', '#776630', 'baobabs'],
   ['rgba(140,20,30,.34)', 'rgba(255,120,40,.14)', '#8b6248', '#684530', '#d0904c', '#a06a2c', 'citadel']],
  [['rgba(190,220,215,.22)', 'rgba(220,240,230,.20)', '#5b432c', '#3f2d1b', '#3f9a4c', '#25672f', 'pines'],
   ['rgba(120,230,110,.18)', 'rgba(180,255,150,.08)', '#4d4a28', '#34311a', '#7cb83c', '#568a24', 'toadstools'],
   ['rgba(60,30,100,.34)', 'rgba(170,90,140,.14)', '#453650', '#2f2338', '#4f7a5c', '#345940', 'deadwood'],
   ['rgba(0,0,0,0)', 'rgba(0,0,0,0)', '#3c3a44', '#282630', '#4f7a5c', '#345940', null, 'hollow'],
   ['rgba(255,220,100,.18)', 'rgba(150,230,150,.06)', '#6a4a26', '#4c3216', '#56b442', '#37842a', 'treehouses'],
   ['rgba(120,70,30,.34)', 'rgba(90,60,40,.24)', '#5e3a24', '#432614', '#96763a', '#705420', 'roots'],
   ['rgba(20,90,100,.30)', 'rgba(255,190,90,.12)', '#4a3a3a', '#32272a', '#2f8a6c', '#1e6450', 'heartwood']],
  [['rgba(200,230,255,.14)', 'rgba(240,250,255,0)', '#7fa8c9', '#5a7fa3', '#f4fbff', '#c4e2f3', 'snowpines'],
   ['rgba(100,140,200,.24)', 'rgba(200,220,240,.12)', '#6c8cb0', '#4c6a90', '#dcecf8', '#a8c8e4', 'glaciers'],
   ['rgba(20,140,170,.24)', 'rgba(150,240,240,.10)', '#5c9cb4', '#3d768e', '#e2fbff', '#aee0ea', 'icebergs'],
   ['rgba(70,20,130,.34)', 'rgba(60,220,170,.14)', '#6a70b4', '#484c8c', '#e6e0ff', '#b9b0ea', 'crystals'],
   ['rgba(190,200,215,.34)', 'rgba(230,235,245,.30)', '#8c98a8', '#687386', '#ffffff', '#ccd4e0', 'peaks'],
   ['rgba(0,20,80,.46)', 'rgba(40,110,170,.22)', '#43688c', '#2c4a6c', '#bfe4f4', '#86bcd8', 'whales'],
   ['rgba(255,120,190,.20)', 'rgba(170,200,255,.16)', '#94a8d8', '#6d80b4', '#fff0fa', '#dcc4ee', 'icepalace']],
  [['rgba(255,220,100,.10)', 'rgba(255,200,100,0)', '#c99a56', '#a37838', '#f0d78e', '#cfae5e', 'dunes'],
   ['rgba(90,190,220,.24)', 'rgba(255,240,190,.14)', '#c0a066', '#9a7c46', '#f7e8ac', '#d4bf7a', 'oases'],
   ['rgba(0,0,0,0)', 'rgba(0,0,0,0)', '#a3743e', '#7e5628', '#cfa766', '#a78244', null, 'serpent'],
   ['rgba(230,90,40,.24)', 'rgba(255,190,110,.18)', '#b57a42', '#905a28', '#eab865', '#c08f40', 'pyramids'],
   ['rgba(130,60,150,.30)', 'rgba(255,160,110,.14)', '#a4705c', '#7e503e', '#dca98a', '#b48062', 'obelisks'],
   ['rgba(170,110,40,.38)', 'rgba(230,180,100,.30)', '#b38a4c', '#8d6830', '#d9bc7a', '#b2955a', 'caravan'],
   ['rgba(0,0,0,0)', 'rgba(0,0,0,0)', '#8c7a62', '#685844', '#b8a582', '#938060', null, 'tomb']]
];

function levelLook(b, l) {
  const [ot, ob, ground, groundDark, top, topDark, landmark, cave] = LOOKS[b][l];
  const light = LIGHTS[b][l];                       // its own sky replaces the old colour wash
  if (light) light.id = l + 1;
  return Object.assign({}, BIOMES[b], { light, grade: light ? null : [ot, ob], ground, groundDark, top, topDark, landmark, cave });
}

/* each landmark draws one repeat of itself, standing on y = 0 */
const MARKS = {
  blossoms: [170, (i) => { ctx.fillStyle = '#7a4a3a'; ctx.fillRect(-5, -70, 10, 70); for (const [x, y, r] of [[-22, -76, 22], [6, -92, 28], [28, -70, 19]]) { disc(ctx, x, y, r, r * .8, '#f7a8c8'); disc(ctx, x - 5, y - 5, r * .5, r * .4, '#ffd0e2'); } }],
  flowerhills: [150, (i) => { disc(ctx, 0, 6, 92, 58 + i % 3 * 14, '#e0bf2e'); for (let k = 0; k < 16; k++) disc(ctx, -66 + k * 9, -14 - hash2(i, k) * 26, 2.4, 2.4, k % 3 ? '#fff6b0' : '#ff8a5c'); }],
  oaks: [190, (i) => { ctx.fillStyle = '#5c3418'; ctx.fillRect(-12, -96, 24, 96); poly(ctx, [[-12, -60], [-40, -96], [-32, -98], [-4, -70]], '#5c3418'); for (const [x, y, r] of [[-38, -104, 28], [0, -124, 36], [36, -100, 30]]) disc(ctx, x, y, r, r * .75, i % 2 ? '#d9731f' : '#c4901f'); disc(ctx, 0, -44, 5, 7, '#2a1608'); }],
  crags: [210, (i) => { poly(ctx, [[-120, 0], [-50, -96], [-26, -80], [12, -150], [52, -90], [70, -104], [130, 0]], '#66719c'); poly(ctx, [[-6, -120], [12, -150], [32, -118], [14, -126]], '#eef2ff'); ctx.fillStyle = '#e0364f'; ctx.fillRect(12, -172, 2, 22); poly(ctx, [[14, -172], [34, -167], [14, -162]], '#e0364f'); }],
  willows: [160, (i) => { ctx.fillStyle = '#3d2f28'; ctx.fillRect(-5, -82, 10, 82); disc(ctx, 0, -92, 40, 26, '#2f6450'); ctx.strokeStyle = '#3f7a5c'; ctx.lineWidth = 2; for (let k = -36; k <= 36; k += 8) { ctx.beginPath(); ctx.moveTo(k, -92); ctx.quadraticCurveTo(k * 1.2 + 3, -56, k * 1.25 + Math.sin(G.time + k) * 3, -26); ctx.stroke(); } }],
  windmills: [230, (i) => { poly(ctx, [[-22, 0], [-13, -96], [13, -96], [22, 0]], '#e9d3b4'); poly(ctx, [[-17, -96], [0, -118], [17, -96]], '#a8432f'); ctx.fillStyle = '#6b4a2c'; ctx.fillRect(-5, -26, 10, 26); ctx.save(); ctx.translate(0, -96); ctx.rotate(G.time * .5 + i); for (let k = 0; k < 4; k++) { ctx.rotate(TAU / 4); ctx.fillStyle = '#6b4a2c'; ctx.fillRect(-1.5, 0, 3, 52); ctx.fillStyle = '#f6ecd8'; ctx.fillRect(1.5, 12, 12, 38); } ctx.restore(); }],
  termites: [180, (i) => { const h = 70 + i % 3 * 22; poly(ctx, [[-24, 0], [-12, -h * .6], [-6, -h * .5], [0, -h], [8, -h * .55], [15, -h * .72], [26, 0]], '#9a5526'); ctx.fillStyle = '#6e3814'; for (let k = 0; k < 6; k++) ctx.fillRect(-10 + hash2(i, k) * 20, -10 - hash2(k, i) * h * .5, 3, 4); }],
  acacias: [190, (i) => { ctx.strokeStyle = '#5a3a1c'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(4, -56); ctx.lineTo(-28, -96); ctx.moveTo(4, -56); ctx.lineTo(34, -108); ctx.stroke(); disc(ctx, -30, -100, 40, 12, '#5f7a2c'); disc(ctx, 36, -112, 46, 13, '#6c8a32'); }],
  boulders: [170, (i) => { disc(ctx, -18, -20, 40, 30, '#8a5030'); disc(ctx, 24, -14, 30, 24, '#a2643a'); disc(ctx, -8, -62, 24 + i % 2 * 8, 22, '#a2643a'); disc(ctx, -14, -68, 10, 7, '#c4885a'); }],
  mesas: [250, (i) => { const h = 84 + i % 2 * 36; poly(ctx, [[-84, 0], [-64, -h], [58, -h], [80, 0]], '#c2743c'); ctx.fillStyle = '#9d5524'; for (let k = 18; k < h; k += 22) ctx.fillRect(-64 - (h - k) * .2, -k, 122 + (h - k) * .42, 5); }],
  bones: [220, (i) => { ctx.strokeStyle = '#efe2c6'; ctx.lineCap = 'round'; for (let k = 0; k < 5; k++) { ctx.lineWidth = 7 - k * .6; ctx.beginPath(); ctx.moveTo(-56 + k * 24, 0); ctx.quadraticCurveTo(-74 + k * 24, -96 + k * 9, -30 + k * 24, -104 + k * 11); ctx.stroke(); } disc(ctx, -84, -14, 22, 15, '#efe2c6'); disc(ctx, -90, -18, 5, 5, '#4a2418'); }],
  baobabs: [210, (i) => { poly(ctx, [[-24, 0], [-17, -84], [17, -84], [24, 0]], '#4c332a'); ctx.strokeStyle = '#4c332a'; ctx.lineWidth = 6; for (const [x, y] of [[-44, -112], [-14, -124], [16, -122], [46, -108]]) { ctx.beginPath(); ctx.moveTo(x * .25, -80); ctx.lineTo(x, y); ctx.stroke(); disc(ctx, x, y - 3, 15, 8, '#4f5a30'); } }],
  citadel: [150, (i) => { const h = 90 + i % 2 * 44; ctx.fillStyle = '#7d3f30'; ctx.fillRect(-34, -h, 68, h); ctx.fillRect(-75, -62, 150, 62); for (let x = -34; x < 34; x += 17) ctx.fillRect(x, -h - 10, 10, 10); for (let x = -75; x < 75; x += 20) ctx.fillRect(x, -72, 11, 10); ctx.fillStyle = '#ffb347'; ctx.fillRect(-12, -h + 16, 7, 12); ctx.fillRect(8, -h + 16, 7, 12); poly(ctx, [[34, -h - 10], [34, -h - 34], [58, -h - 28], [36, -h - 22]], '#e8b23c'); }],
  pines: [96, (i) => { const h = 100 + hash2(i, 2) * 70; ctx.fillStyle = '#2c3a2c'; ctx.fillRect(-4, -26, 8, 26); for (let k = 0; k < 4; k++) poly(ctx, [[-34 + k * 6, -20 - k * h * .19], [0, -20 - k * h * .19 - h * .34], [34 - k * 6, -20 - k * h * .19]], i % 2 ? '#2e6450' : '#24523f'); }],
  toadstools: [160, (i) => { const h = 62 + i % 3 * 30, c = ['#c4506a', '#8a5ac4', '#d98a3c'][i % 3]; poly(ctx, [[-11, 0], [-7, -h], [7, -h], [11, 0]], '#e3dcc0'); disc(ctx, 0, -h, 46, 24, c); ctx.fillStyle = '#e3dcc0'; ctx.fillRect(-40, -h + 8, 80, 4); for (const [x, y] of [[-20, -8], [6, -15], [24, -4]]) disc(ctx, x, -h + y, 5, 4, '#fff6e0'); }],
  deadwood: [180, (i) => { ctx.strokeStyle = '#2a1c38'; ctx.lineCap = 'round'; const br = (x, y, a, len, w) => { if (len < 9) return; const nx = x + Math.cos(a) * len, ny = y + Math.sin(a) * len; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(nx, ny); ctx.stroke(); br(nx, ny, a - .6, len * .68, w * .65); br(nx, ny, a + .5 + hash2(i, len | 0) * .3, len * .62, w * .65); }; br(0, 0, -TAU / 4, 56, 11); }],
  treehouses: [240, (i) => { ctx.fillStyle = '#5a3d20'; ctx.fillRect(-16, -190, 32, 190); ctx.fillStyle = '#8a6034'; ctx.fillRect(-44, -104, 88, 8); ctx.fillRect(-28, -140, 56, 36); poly(ctx, [[-36, -140], [0, -166], [36, -140]], '#a8432f'); ctx.fillStyle = '#ffd86b'; ctx.fillRect(-7, -130, 14, 14); ctx.strokeStyle = '#8a6034'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(32, -96); ctx.lineTo(32, 0); ctx.moveTo(42, -96); ctx.lineTo(42, 0); for (let y = -88; y < 0; y += 10) { ctx.moveTo(32, y); ctx.lineTo(42, y); } ctx.stroke(); disc(ctx, 0, -196, 70, 30, '#3f7a34'); }],
  roots: [200, (i) => { ctx.strokeStyle = '#5a3420'; ctx.lineCap = 'round'; for (let k = 0; k < 5; k++) { ctx.lineWidth = 12 - k * 1.6; ctx.beginPath(); ctx.moveTo(-10 + k * 6, -200); ctx.bezierCurveTo(-60 + k * 34, -130, 40 - k * 24, -80, -70 + k * 36, 6); ctx.stroke(); } disc(ctx, 30, -10, 24, 14, '#6e4a30'); }],
  heartwood: [120, (i) => { ctx.fillStyle = '#3c2a30'; ctx.fillRect(-18, -230, 36, 230); ctx.fillStyle = '#4d3840'; ctx.fillRect(-10, -230, 6, 230); poly(ctx, [[-18, -30], [-38, 0], [38, 0], [18, -30]], '#3c2a30'); ctx.strokeStyle = 'rgba(255,200,110,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(42, -180); ctx.lineTo(42, -112); ctx.stroke(); softGlow(42, -104, 18, '#ffc46b', .8); disc(ctx, 42, -104, 5, 7, '#ffe2a0'); }],
  snowpines: [110, (i) => { const h = 80 + hash2(i, 3) * 50; for (let k = 0; k < 3; k++) { const y = -10 - k * h * .26, w = 32 - k * 7; poly(ctx, [[-w, y], [0, y - h * .4], [w, y]], '#4f7a94'); poly(ctx, [[-w * .5, y - h * .2], [0, y - h * .4], [w * .5, y - h * .2], [0, y - h * .24]], '#fff'); } }],
  glaciers: [220, (i) => { poly(ctx, [[-120, 0], [-110, -78], [-66, -86], [-52, -62], [-6, -108], [30, -74], [78, -92], [118, -54], [124, 0]], '#9cc4e4'); ctx.fillStyle = '#6f9cc4'; for (let k = -90; k < 100; k += 36) ctx.fillRect(k, -56, 4, 56); }],
  icebergs: [200, (i) => { const b = Math.sin(G.time + i) * 3; poly(ctx, [[-60, -22 + b], [-30, -94 + b], [-10, -66 + b], [14, -118 + b], [58, -22 + b]], '#dff6ff'); poly(ctx, [[14, -118 + b], [58, -22 + b], [18, -30 + b]], '#a4d8ea'); ctx.fillStyle = 'rgba(40,130,170,.6)'; ctx.fillRect(-105, -22, 210, 22); }],
  crystals: [150, (i) => { for (let k = 0; k < 4; k++) { const x = -40 + k * 26, h = 50 + hash2(i, k) * 80, c = ['#a78bfa', '#7fe0d0', '#c4a0ff', '#8fc4ff'][(i + k) % 4]; poly(ctx, [[x - 11, 0], [x - 8, -h], [x, -h - 15], [x + 8, -h], [x + 11, 0]], c); poly(ctx, [[x, -h - 15], [x + 8, -h], [x + 11, 0], [x, 0]], 'rgba(60,30,110,.35)'); } }],
  peaks: [170, (i) => { const h = 130 + i % 3 * 30; poly(ctx, [[-100, 0], [0, -h], [100, 0]], '#8a96ac'); poly(ctx, [[-32, -h * .68], [0, -h], [32, -h * .68], [12, -h * .74], [-8, -h * .62]], '#fff'); }],
  whales: [340, i => drawFarWhale(i)],
  icepalace: [210, (i) => { for (const [x, w, h] of [[-58, 24, 92], [-26, 52, 70], [0, 28, 146], [52, 24, 104]]) { ctx.fillStyle = '#c4d4fa'; ctx.fillRect(x - w / 2, -h, w, h); poly(ctx, [[x - w / 2 - 3, -h], [x, -h - 34], [x + w / 2 + 3, -h]], '#e8a8e0'); ctx.fillStyle = '#6a7cc8'; ctx.fillRect(x - 3, -h + 14, 6, 12); } }],
  dunes: [240, (i) => { disc(ctx, 0, 16, 150, 64 + i % 2 * 24, '#e4b468'); disc(ctx, 34, 24, 100, 52, '#d39c50'); }],
  oases: [260, (i) => { disc(ctx, 0, -2, 70, 9, '#5fc0d8'); for (const [x, h, lean] of [[-30, 86, -10], [14, 108, 12], [40, 66, 18]]) { ctx.strokeStyle = '#8a6034'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, 0); ctx.quadraticCurveTo(x, -h * .6, x + lean, -h); ctx.stroke(); for (let k = 0; k < 5; k++) { const a = -2.9 + k * .7; ctx.strokeStyle = '#3f8a4c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + lean, -h); ctx.quadraticCurveTo(x + lean + Math.cos(a) * 20, -h + Math.sin(a) * 22, x + lean + Math.cos(a) * 34, -h + Math.sin(a) * 10 + 10); ctx.stroke(); } } }],
  pyramids: [250, (i) => { const h = 96 + i % 2 * 44; poly(ctx, [[-h, 0], [0, -h], [h, 0]], '#cf9450'); poly(ctx, [[0, -h], [h, 0], [h * .3, 0]], '#a86e34'); ctx.fillStyle = 'rgba(110,70,30,.3)'; for (let y = 14; y < h - 12; y += 14) for (let x = -h + y + 8 + (y % 28); x < h - y - 14; x += 34) ctx.fillRect(x, -y, 9, 2); }],
  obelisks: [140, (i) => { const h = 80 + hash2(i, 9) * 70, broken = i % 3 === 1; poly(ctx, broken ? [[-13, 0], [-9, -h * .55], [-2, -h * .48], [3, -h * .62], [9, -h * .5], [13, 0]] : [[-13, 0], [-8, -h], [0, -h - 17], [8, -h], [13, 0]], '#8a5a66'); ctx.fillStyle = '#ffd08a'; for (let y = 16; y < h * .5; y += 13) ctx.fillRect(-3, -y, 6, 4); }],
  caravan: [330, (i) => { disc(ctx, 0, 30, 210, 66, '#b98c50'); for (let k = 0; k < 3; k++) { const x = -60 + k * 54, y = -36 + Math.abs(k - 1) * 4; disc(ctx, x, y - 20, 17, 9, '#5c3c24'); disc(ctx, x - 3, y - 29, 8, 7, '#5c3c24'); ctx.fillStyle = '#5c3c24'; ctx.fillRect(x + 12, y - 38, 5, 18); ctx.fillRect(x + 12, y - 40, 11, 6); for (const d of [-13, -6, 5, 11]) ctx.fillRect(x + d, y - 14, 3, 16); ctx.fillStyle = '#b8442c'; ctx.fillRect(x - 10, y - 30, 14, 6); } }]
};

/* how far the view has risen above its resting height: distance sinks by its share of that */
const sceneLift = camY => G.screen === 'play' && G.cam ? clamp(((SURFACE + 4) * T - VH / zoomNow()) - camY, 0, 240) * zoomNow() : 0;

function drawLandmarks(b, camX, camY, t) {
  const [gap, paint] = MARKS[b.landmark];
  ctx.save();
  ctx.translate(-OX, -OY);
  if (b.grade) {
    const g = ctx.createLinearGradient(0, 0, 0, VH);
    g.addColorStop(0, b.grade[0]); g.addColorStop(1, b.grade[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
  }
  const scroll = camX * DEPTH[2], first = Math.floor((scroll - gap) / gap), base = VH - BASE_H + (FILMING ? 192 : 244) + sceneLift(camY) * DEPTH[2];
  for (let i = first; i * gap - scroll < VW + gap; i++) {
    ctx.save();
    ctx.translate(i * gap - scroll + gap * .5, base);
    if (NEW_MARKS[b.landmark]) {
      const c = markSprite(b.landmark, gap, Math.abs(i), b.light ? b.light.sky[2] : '#ffffff'), w = c.width / 3, h = c.height / 3;
      ctx.imageSmoothingEnabled = true; ctx.drawImage(c, -w / 2, 14 - h, w, h);
    } else { ctx.globalAlpha = .94; paint(Math.abs(i)); }
    ctx.restore();
  }
  ctx.fillStyle = 'rgba(20,16,40,.14)'; ctx.fillRect(0, base - 6, VW, VH);
  ctx.restore();
}

/* ---------- underground: no sky at all ---------- */
const CAVES = {
  burrow: { wall: ['#1d100c', '#4a2c1e'], stone: '#5a3826', hang: '#8a6440', glow: '#ffd9a0' },
  hollow: { wall: ['#0c1418', '#1f3336'], stone: '#2c3f3a', hang: '#41584a', glow: '#7ff5d0' },
  serpent: { wall: ['#2a1a0a', '#6e4a1e'], stone: '#86602c', hang: '#a67e40', glow: '#c6ff6b' },
  tomb: { wall: ['#161420', '#3a3444'], stone: '#4e465a', hang: '#6e6478', glow: '#ffb347' }
};

function silkThreads(x, i, color, t) {             // how real glow worms hang: beads of light on fine silk
  for (let k = 0; k < 5; k++) {
    const tx = x + k * 11 + hash2(i, k) * 8, len = 28 + hash2(k, i) * 78, sway = Math.sin(t * .8 + i + k) * 1.5;
    ctx.strokeStyle = 'rgba(190,240,225,.2)'; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(tx, 0); ctx.quadraticCurveTo(tx + sway, len * .6, tx + sway * 2, len); ctx.stroke();
    for (let d = 10; d < len - 6; d += 9) { ctx.fillStyle = 'rgba(200,255,235,.3)'; ctx.fillRect(tx + sway * d / len * 2 - .5, d, 1.2, 1.6); }
    const pulse = .55 + Math.sin(t * 1.7 + i * 3 + k * 2) * .25;
    softGlow(tx + sway * 2, len, 8, color, pulse);
    disc(ctx, tx + sway * 2, len, 1.3, 2, '#eafff6');
  }
}

function drawBackground__scenery(previous, b, camX, camY, t) {
  if (b.cave) { drawCave(b, camX, t); return; }
  previous(b, camX, camY, t);
  if (b.landmark) drawLandmarks(b, camX, camY, t);
  drawVerge(b, camX, camY);
}

function drawDesertCycle__scenery(previous) { if (!G.biome || !G.biome.cave) previous(); }

/* ---------- true darkness: the circle is how far Orion, or the animal he is, can see.  Things in flight carry no light ---------- */

function drawDarkness__caveDark(previous, alpha) {
  if (alpha < .6) return previous(alpha);       // dusk is only dim
  const suns = (G.level.places || []).filter(q => PLACES[q.kind].sky), who = mid(G.player);      // where a cave opens to the sky, the sun comes in
  const open = suns.reduce((k, q) => Math.max(k, clamp(Math.min(who - q.a * T, q.b * T - who) / 44 + .6, 0, 1)), 0); if (open >= 1) return;
  darkCanvas = darkCanvas || document.createElement('canvas');
  const w = Math.ceil(VW), h = Math.ceil(VH);
  if (darkCanvas.width !== w || darkCanvas.height !== h) { darkCanvas.width = w; darkCanvas.height = h; }
  const d = darkCanvas.getContext('2d'), kind = difficulty();
  d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, w, h);
  d.fillStyle = '#030108'; d.fillRect(0, 0, w, h);
  d.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r) => {
    x += OX - G.cam.x; y += OY - G.cam.y;
    const g = d.createRadialGradient(x, y, r * .35, x, y, r);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.7, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    d.fillStyle = g; d.beginPath(); d.arc(x, y, r, 0, TAU); d.fill();
  };
  const p = G.player;
  hole(p.x + p.w / 2, p.y + p.h / 2, (lampNow || (kind === 'story' ? 84 : kind === 'hard' ? 60 : 70)) + Math.sin(G.time * 5) * 2);
  for (const k of G.checkpoints) if (k.lit) hole(k.x, k.y - 14, 30);
  const boss = G.boss;                              // a boss glows with its own shadow-light, so it can be read
  if (boss && !boss.gone) hole(boss.x + boss.w / 2, boss.y + boss.h / 2, boss.w * 1.8 + (SD && SD.boss === boss && (SD.card || SD.free) ? 40 : 0));
  if (lampNow) for (const s of SIG.parts) if (s.m === SIG.m) for (const o of s.o) if (!o.gone) hole(o.x, o.y, 20);      // a glow worm shows itself, and nothing else
  for (const q of suns) {                              // daylight is daylight, even seen from inside
    const a = q.a * T - G.cam.x + OX, z = q.b * T - G.cam.x + OX, g = d.createLinearGradient(a - 26, 0, z + 26, 0), e = 40 / (z - a + 52); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(e, '#000'); g.addColorStop(1 - e, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = g; d.fillRect(a - 26, 0, z - a + 52, h);
  }
  if (boss) { const gap = clamp(G.time - (boss.litAt || G.time), 0, .1); boss.litAt = G.time; boss.lit = approach(boss.lit || 0, boss.gone || !(SD && SD.seen) && p.x < arenaStart() - 30 ? 0 : 1, gap * 1.3); }      // a fight in a cave is fought in the light: the room brightens as you step in
  ctx.globalAlpha = (1 - open) * (1 - (boss ? boss.lit : 0) * .74); ctx.drawImage(darkCanvas, -OX, -OY); ctx.globalAlpha = 1;
}

/* ---------- say it once ---------- */
function told(key) {                              // true if this was already explained on this save
  Save.told = Save.told || {};
  if (Save.told[key]) return true;
  Save.told[key] = 1;
  writeSave();
  return false;
}

function firstSight(key, owner) {                 // stays true for as long as its first showing lasts
  owner = owner || G;
  owner._told = owner._told || {};
  if (!(key in owner._told)) owner._told[key] = !told(key);
  return owner._told[key];
}

const ONCE_TEXT = /required!$|with projectiles!$|different animal|^Gate opened!|^Not enough room|freed!$|^Shield broke|^Possess an animal|^No effect|^Now! |^None left|^Speed boost|^Shield up|^Invincible!|^Sandstorm|^Freezing|^Moon bridge|^Checkpoint|^Guarded/;

function floatText__saidOnce(previous, x, y, str, color) {
  if (/^DAZED! (Press|Tap)/.test(str)) { if (told('possess-prompt')) str = 'DAZED!'; }
  else if (ONCE_TEXT.test(str) && told('say:' + str)) return;
  previous(x, y, str, color);
}

function loadStage__saidOnce(previous, s, form, hp) {
  const b = G.biomeIndex, l = G.levelIndex, story = !G.tutorial && !G.umbraFight;
  if (story) G.biome = levelLook(b, l);
  previous(s, form, hp);
  if (G.tutorial) return;
  G.level.hints = G.level.hints.filter(h => !(Save.told && Save.told['hint:' + h.text]));
  if (/possess it$/.test(G.bannerSub) && told('guardian')) G.bannerSub = guardOf(b, l).name + ' needs you';
  if (G.boss && G.boss.king && told('king:' + G.boss.kind)) G.bannerSub = 'King of ' + (b === 3 ? '' : 'the ') + BIOMES[b].name;
  if (G.umbraFight && told('umbra-banner')) G.bannerSub = 'The final battle';
}

function startLevel__saidOnce(previous, b, l) {
  previous(b, l);
  const d = LEVELS[b] && LEVELS[b][l];
  if (d && !(G.boss && G.boss.king) && told('line:' + b + ':' + l)) G.bannerSub = BIOMES[b].name + '  \u2022  Stage 1 of 3';
}

function drawHUD__saidOnce(previous) {
  previous();
  if (!Save.settings.hints || G.banner > 0 || G.boss || G.tutorial || !G.level) return;
  const col = (G.player.x + G.player.w / 2) / T;
  for (const h of G.level.hints) if (col >= h.x - 2 && col < h.x + h.w * .65) told('hint:' + h.text);
}

/* ---------- the giraffe's neck, drawn from its own pixels ---------- */
const neckCache = {};

function neckSprite(rows, lean) {                 // rows = extra neck pixels, lean = pixels toward the ledge
  const key = rows + ',' + lean;
  if (neckCache[key]) return neckCache[key];
  const a = ART.giraffe, body = a.body.concat(a.legs[0]), pad = r => r + '......';
  const shifted = (r, n) => ('.'.repeat(n) + r).slice(0, 16) + '......';
  const art = [];
  for (let y = 0; y < 5; y++) art.push(('.'.repeat(lean) + body[y] + '......').slice(0, 22));      // the head
  const seg = ['.........adb....', '.........baa....', '.........aad....', '.........baa....', '.........daa....', '.........aaa....'];
  for (let i = 0; i < rows; i++) art.push(shifted(seg[i % seg.length], Math.round(lean * (1 - (i + 1) / (rows + 1)))));
  for (let y = 5; y < body.length; y++) art.push(pad(body[y]));
  const pal = a.pal, cv = rasterize(art, { a: pal[0], b: pal[1], c: pal[2], d: pal[3], k: '#14101c', w: '#ffffff', e: '#3df5ff' });
  return (neckCache[key] = cv);
}

function Player_draw__pixelLook(previous) {
  const n = this.neck;
  if (this.form !== 'giraffe' || !n || !n.grab && n.t <= NECK.tap) return previous.call(this);
  const s = 1.25, cx = this.x + this.w / 2, by = this.y + this.h + 1, flip = this.dir < 0;
  let extra = Math.round(n.len / s), lean = 0;
  if (n.grab) {                                   // head stays hooked on the edge while the body rises
    const top = n.ty + this.h - 11;
    extra = Math.max(0, Math.round((by - 16 * s - top) / s));
    lean = Math.min(5, Math.round(n.t / n.dur * 8));
  }
  const ledge = !n.grab && neckLedge(this, n.len);
  if (ledge) {
    lean = 3;
    const x = ledge.tx * T + 8, y = ledge.ty * T, pulse = .6 + .4 * Math.sin(this.t * 12);
    softGlow(x, y, 18, '#ffe45c', pulse);
    ctx.fillStyle = '#ffe45c'; ctx.fillRect(x - 8, y - 2, 16, 3);
    poly(ctx, [[x - 5, y - 16 - pulse * 3], [x + 5, y - 16 - pulse * 3], [x, y - 9 - pulse * 3]], '#fff3a0');
    if (firstSight('neck-release', G.level)) text(DeviceInfo.mobile ? 'Lift finger!' : 'Release!', x, y - 30, 8, '#ffe45c', 'center');
  }
  lean = Math.min(lean, Math.floor(extra / 3));   // a short neck cannot lean without coming apart
  const spr = neckSprite(extra, lean);
  // the sprite is 22 wide with the body in the first 16 columns
  drawSprite(spr, cx + (flip ? -3 : 3) * s, by, s, flip);
  drawStar(cx + (flip ? -1 : 1) * (5 + lean) * s, by - spr.height * s - 6, 3.5, this.t, '#ffcf4d');
}

/* what the newer dark levels say about themselves */
LEVELS[2][3].line = 'Owlwatch is black as pitch. You can only see what is close.';
