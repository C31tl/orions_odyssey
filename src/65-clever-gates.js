/* =====================================================================
   65  CLEVER GATES  -  a gift is only half of it. The other half is the
   place: the wind, the lift, the rotten branch, the wall it bounces off.
   Every one of these has been played through by the solver in tools/.
   ===================================================================== */
/* a crystal at the back of a slot that opens to the left: only a level throw at its own height goes in */
function slot(g, x, h, deep = 2) { g.run(x, h - 1, deep + 2, '#'); g.run(x, h + 2, deep + 2, '#'); g.run(x, h + 3, deep + 2, '#'); for (const k of [h, h + 1]) { g.put(x + deep + 1, k, '#'); g.put(x + deep, k, '#'); } crystal(g, x + deep, h); g.put(x, h, 'N'); g.put(x, h + 1, 'N'); }      // a lattice across the mouth: throws go through, nobody climbs in
const draught = (g, x, w, h) => { for (let k = 1; k <= h; k++) g.run(x, k, w, 'u'); };
/* a window too small to climb through, a wall behind it, and the crystal round the corner */
const bankShot = (sill, room, low, step) => (g, x, r) => {
  const w = x + 7; if (step) g.plat(x, step, 3); if (step > 4) g.plat(x + 1, step - 3, 2); for (let h = 1; h <= 14; h++) g.run(w, h, 2, h === sill ? ' ' : h <= 3 ? 'D' : '#'); const back = w + 2 + room; tallWall(g, back, 2, 4); crystal(g, w + 2, low); if (low > 4) g.run(w + 2, low - 1, 1, '#'); g.coins(x + 1, (step || 0) + 2, 2); return back + 2 - x;
};
const lift = (g, x, h) => g.put(x, h, 'V');

const CLEVER = {
  /* ----- throwing, for anyone who throws ----- */
  thrown: {
    wind: (g, x, r) => { const h = r.i(7, 8); g.run(x, 1, 13, '^'); g.run(x + 4, 1, 3, ' '); draught(g, x + 4, 3, h); slot(g, x + 10, h); g.coins(x + 5, 5, 1); g.coins(x + 5, 7, 1); const D = x + 17 + r.i(1, 3); crystalDoor(g, D, r); return D + 3 - x; },
    drum: (g, x, r) => { const h = r.i(7, 8); g.put(x + 2, 1, 'j'); slot(g, x + 7, h); g.coins(x + 2, 4, 1); g.coins(x + 2, 6, 1); const D = x + 14 + r.i(1, 4); crystalDoor(g, D, r); return D + 3 - x; },
    lift: (g, x, r) => { const h = r.i(7, 8); g.run(x + 1, 1, 9, '^'); lift(g, x + 4, 4); slot(g, x + 10, h); g.coins(x + 5, 8, 1); const D = x + 17 + r.i(1, 3); crystalDoor(g, D, r); return D + 3 - x; },
    rotten: (g, x, r) => { const h = r.i(8, 9); g.plat(x, 2, 2); g.plat(x + 4, 4, 2, '%'); g.plat(x + 8, 6, 2, '%'); g.run(x + 3, 1, 9, '^'); slot(g, x + 13, h); g.coins(x + 4, 5, 2); g.coins(x + 8, 7, 2); const D = x + 20 + r.i(1, 3); crystalDoor(g, D, r); return D + 3 - x; },
    beat: (g, x, r) => { g.plat(x + 1, 3, 3, '1'); g.plat(x + 5, 6, 3, '2'); g.run(x + 1, 1, 9, '^'); slot(g, x + 11, r.i(8, 9)); g.coins(x + 5, 7, 3); const D = x + 18 + r.i(1, 3); crystalDoor(g, D, r); return D + 3 - x; },
    lid: (g, x, r) => { g.plat(x, 3, 3); g.put(x + 7, 5, '#'); g.put(x + 7, 7, '#'); g.put(x + 8, 7, '#'); g.put(x + 8, 5, '#'); g.put(x + 9, 6, '#'); crystal(g, x + 8, 6); const L = x + 12; for (const h of [1, 2, 3]) g.put(L, h, 'D'); g.run(L, 4, 3, '#'); g.put(L + 2, 1, '#'); g.put(L + 2, 2, '#'); g.put(L + 2, 3, '#'); crystal(g, L + 1, 2); g.put(L + 1, 1, '#'); g.put(L + 1, 3, '#'); g.plat(L - 3, 3, 2); g.coins(x, 5, 3); const D = L + 7 + r.i(1, 3); crystalDoor(g, D, r); return D + 3 - x; }
  },
  camel: { sands: (g, x, r) => { const n = r.i(10, 12); g.pool(x, n, 'q'); for (let h = 5; h <= 14; h++) g.run(x + 1, h, 2, '#'); slot(g, x + n + 1, r.i(6, 7)); g.coins(x + 5, 2, 3); const D = x + n + 8 + r.i(1, 3); crystalDoor(g, D, r); return D + 3 - x; } },
  squirrel: { bankA: bankShot(5, 4, 2, 3), bankB: bankShot(5, 6, 1, 3), bankC: bankShot(8, 5, 5, 6), bankD: bankShot(4, 3, 2, 2),
    /* the crystal sits in the cliff right under your feet, facing away: send an acorn across and let the far wall send it back */
    well: (g, x, r) => { const w = r.i(5, 6); g.plat(x, 3, 3); g.hill(x + 4, 4, 6); g.run(x + 8, 1, w, '^'); g.hill(x + 8 + w, 3, 9); for (const h of [2, 3]) g.put(x + 7, h, ' '); crystal(g, x + 7, 2); g.put(x + 7, 3, '#'); g.coins(x + 5, 8, 2); const D = x + 13 + w + r.i(1, 3); crystalDoor(g, D, r); return D + 3 - x; },
    under: (g, x, r) => { const w = r.i(4, 5); g.plat(x, 3, 3); g.hill(x + 4, 4, 5); g.run(x + 8, 1, w, '^'); g.hill(x + 8 + w, 2, 8); crystal(g, x + 7, 3); g.coins(x + 5, 7, 2); const D = x + 12 + w + r.i(2, 4); crystalDoor(g, D, r); return D + 3 - x; } },
  /* ----- leaping ----- */
  leap: {
    lift: (g, x, r) => { const h = r.i(12, 13); g.run(x + 1, 1, 9, '^'); lift(g, x + 4, 4); g.hill(x + 10, r.i(3, 5), h); g.coins(x + 5, 9, 1); return 15; },
    rotten: (g, x, r) => { const s = r.i(4, 5); g.plat(x, 5, 3, '%'); g.plat(x + s, 9, 3, '%'); g.run(x + 1, 1, s + 5, '^'); g.hill(x + s + 6, 3, 12); g.coins(x, 6, 3); g.coins(x + s, 10, 3); return s + 9; },
    beat: (g, x, r) => { g.plat(x + 1, 5, 3, '1'); g.plat(x + 6, 10, 3, '2'); g.run(x + 1, 1, 9, '^'); g.hill(x + 11, 3, 13); g.coins(x + 1, 6, 3); g.coins(x + 6, 11, 3); return 14; },
twigs: (g, x, r) => { g.pit(x, 21); g.plat(x + 3, 3, 2, '%'); g.plat(x + 8, 8, 2, '%'); g.plat(x + 14, 5, 2, '%'); g.coins(x + 3, 4, 2); g.coins(x + 8, 9, 2); g.coins(x + 14, 6, 2); return 21; }
  },
  giraffe: {
    tier: (g, x, r) => { g.hill(x, 3, 6); g.plat(x + 3, 6, 2); g.run(x + 3, 1, 5, '^'); g.hill(x + 8, 3, 12); g.plat(x + 5, 6, 3, '='); g.coins(x, 8, 3); g.coins(x + 8, 14, 3); return 11; },
    teeth: (g, x, r) => { g.run(x, 1, 4, 'T'); g.hill(x + 4, r.i(3, 5), 6); g.coins(x, 3, 3); g.coins(x + 4, 8, 3); return 9; },
    stump: (g, x, r) => { g.pit(x, 9); pillar(g, x + 3, 3, 2); g.hill(x + 7, 2, 0); for (let k = -3; k <= 8; k++) g.run(x + 7, k, 3, '#'); g.coins(x + 3, 4, 3); g.coins(x + 7, 10, 3); return 10; }
  },
  /* ----- running ----- */
  cheetah: {
    rotten: (g, x, r) => { const a = r.i(6, 7); g.pit(x, a + 12); g.plat(x, 0, a, '%'); g.coins(x + 1, 2, a - 2); g.coins(x + a + 4, 4, 4); return a + 12; },
    raft: (g, x, r) => { const n = r.i(22, 24); g.pit(x, n); g.put(x + (n >> 1) - 1, 0, 'M'); g.coins(x + 4, 4, 3); g.coins(x + n - 7, 4, 3); return n; },
    drum: (g, x, r) => { g.put(x + 1, 1, 'j'); g.pit(x + 4, 13); g.hill(x + 17, r.i(4, 6), 3); g.coins(x + 7, 7, 5); return 23; },
    twigs: (g, x, r) => { g.pit(x, 22); g.plat(x + 10, 0, 2, '%'); g.coins(x + 4, 4, 3); g.coins(x + 15, 4, 3); return 22; }
  },
  /* ----- breaking ----- */
  stomp: {
    /* a tower with no door: climb to the top, then go down through every floor of it */
    silo: (g, x, r) => { const w = r.i(4, 5); g.plat(x, 3, 3); g.plat(x + 4, 6, 3); g.hill(x + 8, 1, 8); tallWall(g, x + 9 + w, 2, 3); for (const h of [8, 5]) g.run(x + 9, h, w, 'B'); for (let h = 1; h <= 7; h++) g.put(x + 8, h, '#'); g.coins(x + 10, 7, w - 2); g.coins(x + 10, 3, w - 2); return w + 11; },
    /* the wall goes up for ever, but there is a cellar under it */
    cellar: (g, x, r) => { const n = r.i(5, 7); g.plat(x - 3, 3, 3); for (const h of [0, -1, -2]) g.run(x + 1, h, 3, h ? ' ' : 'B'); for (const h of [-1, -2]) g.run(x + 4, h, n, ' '); for (const h of [0, -1, -2]) g.run(x + 4 + n, h, 4, ' '); g.plat(x + 5 + n, -1, 3); tallWall(g, x + 5, n - 2, 1); g.coins(x + 5, -2, n - 2); return n + 8; }
  },
  polarbear: {
    thorns: (g, x, r) => { const n = 4, k = r.i(2, 3); g.run(x, 1, n, '^'); rubble(g, x + n, k, 5); g.coins(x + 1, 4, n - 2); return n + k; },
    steps: (g, x, r) => { const k = r.i(2, 3); g.hill(x, 6, 3); g.hill(x + 6, 3, 2); g.run(x + 9, 1, 4, '^'); rubble(g, x + 13, k, 4); g.coins(x + 1, 5, 4); return 13 + k; },
    pair: (g, x, r) => { g.run(x, 1, 4, '^'); rubble(g, x + 4, 2, 5); g.hill(x + 11, 3, 1); g.run(x + 14, 1, 4, '^'); rubble(g, x + 18, 2, 5); g.coins(x + 8, 2, 3); return 20; }
  },
  /* ----- climbing ----- */
  monkey: {
    perch: (g, x, r) => { const h = r.i(9, 10); g.hill(x, 3, h); g.run(x + 3, 1, 6, '^'); slot(g, x + 9, h + 1); g.coins(x, h + 1, 2); const D = x + 16 + r.i(1, 3); crystalDoor(g, D, r); return D + 3 - x; },
    rotten: (g, x, r) => { g.hill(x, 2, 9); g.plat(x + 4, 9, 2, '%'); g.plat(x + 8, 10, 2, '%'); g.hill(x + 12, 2, 13); g.run(x + 2, 1, 10, '^'); g.coins(x + 4, 10, 2); g.coins(x + 8, 11, 2); return 14; },
    masts: (g, x, r) => { g.pit(x, 18); pillar(g, x + 5, 1, 7); pillar(g, x + 11, 1, 10); g.coins(x + 5, 9, 1); g.coins(x + 11, 12, 1); return 18; },
    lift: (g, x, r) => { g.run(x, 1, 8, '^'); lift(g, x + 3, 4); g.hill(x + 8, 3, 13); g.coins(x + 4, 8, 1); return 11; }
  },
  /* ----- flying ----- */
  hawk: {
    windows: Object.assign((g, x, r) => { const hs = r.of([[8, 3, 10], [3, 9, 4], [9, 4, 9]]); g.pit(x, 26); hs.forEach((h, i) => { const X = x + 5 + i * 8; for (let k = -3; k <= 14; k++) if (k < h || k > h + 3) g.run(X, k, 2, '#'); g.coins(X, h + 1, 2); }); return 26; }, { lid: true }),
    chimney: Object.assign((g, x, r) => { const w = 5; tallWall(g, x + w + 3, 2, 3); g.hill(x + w + 3, 2, 9); for (let k = 10; k <= 12; k++) g.run(x + w + 3, k, 2, ' '); tallWall(g, x + w + 12, 2, 4); g.run(x + w + 5, 1, 7, '^'); g.coins(x + w + 3, 11, 2); g.coins(x + w + 8, 5, 2); return w + 14; }, { lid: true }),
    raft: (g, x, r) => { g.pit(x, 30); g.put(x + 14, 2, 'M'); g.coins(x + 5, 6, 4); g.coins(x + 20, 6, 4); return 30; }
  },
  /* ----- low passages ----- */
  low: {
    rotten: (g, x, r) => { const n = r.i(8, 11); g.pit(x + 2, n - 4); g.run(x + 2, 0, n - 4, '%'); tallWall(g, x, n, 2); g.coins(x + 2, 1, n - 4); return n; },
    against: (g, x, r) => { const n = r.i(8, 10); g.run(x, 0, n, '<'); tallWall(g, x, n, 2); g.coins(x + 1, 1, n - 2); return n; },
    cellar: (g, x, r) => { const a = r.i(4, 5), b = r.i(5, 7); tallWall(g, x, a + 3 + b, 2); for (const h of [0, -1]) g.run(x + a, h, 3, ' '); g.run(x + a + 3, -1, b, ' '); g.run(x + a + 3 + b, 0, 3, ' '); g.run(x + a + 3 + b, -1, 3, ' '); g.coins(x + a, -1, 3); g.coins(x + a + 4, -1, b - 2); return a + b + 6; }
  },
  snake: {
    teeth: (g, x, r) => { const n = r.i(11, 13); tallWall(g, x, n, 2); g.run(x + 3, 1, 2, 'T'); g.run(x + 7, 1, 2, 'T'); g.coins(x + 5, 1, 2); return n; },
    fork: (g, x, r) => { const n = 14; tallWall(g, x, n, 2); for (const h of [2, 3]) g.put(x + 4, h, ' '); g.run(x + 4, 4, 7, ' '); g.coins(x + 6, 4, 4); g.run(x + 7, 1, 3, 'T'); g.put(x + 10, 3, ' '); g.put(x + 10, 2, ' '); return n; }
  }
};
/* which of them each animal's gates choose from: the clever ones first, then the best of the old */
const pickOf = (o, ...names) => names.map(n => o[n]);
const CLEVER_FOR = {
  squirrel: [CLEVER.thrown.drum, CLEVER.squirrel.bankA, CLEVER.squirrel.well, CLEVER.thrown.wind, CLEVER.thrown.lid, CLEVER.squirrel.bankD, CLEVER.thrown.rotten, CLEVER.squirrel.bankB, CLEVER.thrown.beat, CLEVER.squirrel.under, CLEVER.thrown.lid, CLEVER.squirrel.bankC],
  scorpion: [CLEVER.thrown.beat, CLEVER.thrown.lid, CLEVER.thrown.wind, CLEVER.thrown.rotten, CLEVER.thrown.drum],
  camel: [CLEVER.camel.sands, CLEVER.thrown.lid],
  lynx: pickOf(CLEVER.leap, 'lift', 'rotten', 'beat'), rabbit: pickOf(CLEVER.leap, 'rotten', 'lift', 'beat'), giraffe: pickOf(CLEVER.giraffe, 'teeth', 'tier', 'stump'),
  cheetah: pickOf(CLEVER.cheetah, 'raft', 'rotten', 'drum', 'twigs'), elephant: pickOf(CLEVER.stomp, 'silo', 'cellar'), gorilla: pickOf(CLEVER.stomp, 'silo', 'cellar'), polarbear: pickOf(CLEVER.polarbear, 'thorns', 'steps', 'pair'),
  monkey: pickOf(CLEVER.monkey, 'perch', 'masts', 'rotten', 'lift'), hawk: pickOf(CLEVER.hawk, 'windows', 'raft', 'chimney'), penguin: pickOf(CLEVER.low, 'rotten', 'cellar', 'against'), snake: [CLEVER.snake.teeth, CLEVER.low.cellar, CLEVER.snake.fork, CLEVER.low.rotten]
};

/* a word for the ones that ask something new */
for (const k of ['bankA', 'bankB', 'bankC', 'bankD']) CLEVER.squirrel[k].tip = 'The crystal is round the corner. Bounce an acorn off the back wall.';
CLEVER.squirrel.well.tip = CLEVER.squirrel.under.tip = 'The crystal is in the cliff under you. Throw across, and let the far wall send it back.';
CLEVER.thrown.wind.tip = 'Ride the wind up and throw at the right height.'; CLEVER.thrown.drum.tip = 'Bounce up and throw on the way.'; CLEVER.camel.sands.tip = 'Nobody else can stand out here. Throw from the sand.';
CLEVER.stomp.silo.tip = 'No door. Climb up and drop through the cracked floors.'; CLEVER.stomp.cellar.tip = 'The ground sounds hollow here. Land on it hard.'; CLEVER.polarbear.thorns.tip = CLEVER.polarbear.pair.tip = 'You cannot stand close. Roll a snowball over the thorns.';
CLEVER.monkey.perch.tip = 'Climb up, then throw a banana from the top.'; CLEVER.cheetah.raft.tip = CLEVER.cheetah.twigs.tip = 'One dash is not enough. Land in the middle and dash again.';

/* the first gate is the plain one, to learn on; after that the clever ones and the old ones take turns */
const gateLists = {};
/* a cliff nine high: only the lynx */
const LYNX_WALLS = [
  (g, x, r) => { const n = r.i(2, 5); mound(g, x, n, 9); return n; },
  (g, x, r) => { const a = r.i(3, 4), n = r.i(3, 6); g.hill(x, a, 3); mound(g, x + a, n, 12); return a + n; },
  (g, x, r) => { const n = r.i(8, 11); g.run(x, 1, n, '^'); g.plat(x - 1, 9, n + 2); g.coins(x, 11, n - 1); return n; },
  (g, x, r) => { const t = r.i(3, 4), a = r.i(2, 3); g.hill(x, a, 9); g.run(x + a, 1, t, '^'); g.hill(x + a + t, a, 8); g.coins(x + a, 11, t); return a * 2 + t; },
  (g, x, r) => { const n = r.i(9, 13); g.hill(x, n, 9); g.run(x + (n >> 1) - 1, 10, 2, '^'); g.hill(x + n, 3, 5); g.coins(x + (n >> 1) - 1, 12, 2); return n + 3; }
];
function coresFor(type, animal) {
  const id = type + animal; if (gateLists[id]) return gateLists[id]; if (type === 'switch' && CLEVER_FOR[animal]) return (gateLists[id] = CLEVER_FOR[animal]);      // every crystal asks something of its own
  const own = CLEVER_FOR[animal] || [], old = type === 'wall' && animal === 'lynx' ? LYNX_WALLS : GATE_CORES[type], out = []; if (type === 'swim' || !own.length) return (gateLists[id] = old);
  out.push(old[0]); for (let i = 0; i < Math.max(own.length, old.length - 1); i++) { if (own[i]) out.push(own[i]); if (old[i + 1]) out.push(old[i + 1]); } return (gateLists[id] = out);
}
