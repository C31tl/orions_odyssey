/* =====================================================================
   LEVEL IDENTITY - every level has its own set piece, sky and twist
   ===================================================================== */
const PIECE_AIR = 14;

function piece(w, build) {
  const rows = Array.from({ length: PIECE_AIR + 4 }, (_, y) => Array(w).fill(y < PIECE_AIR ? ' ' : '#'));
  const set = (x, y, ch) => { if (x >= 0 && x < w && y >= 0 && y < rows.length) rows[y][x] = ch; };
  const g = {
    put: (x, h, ch) => set(x, PIECE_AIR - h, ch),                        // h = tiles above the ground
    run: (x, h, n, ch) => { for (let i = 0; i < n; i++) g.put(x + i, h, ch); },
    plat: (x, h, n, ch) => g.run(x, h, n || 3, ch || '='),
    hill: (x, n, top, ch) => { for (let h = 1; h <= top; h++) g.run(x, h, n, ch || '#'); },
    coins: (x, h, n, step) => { for (let i = 0; i < n; i++) g.put(x + i * (step || 1), h, 'c'); },
    pit: (x, n, ch) => { for (let i = 0; i < n; i++) for (let d = 0; d < 4; d++) set(x + i, PIECE_AIR + d, d === 0 ? ' ' : d === 1 ? (ch || '^') : '#'); },
    pool: (x, n, ch) => { for (let i = 0; i < n; i++) for (let d = 0; d < 3; d++) set(x + i, PIECE_AIR + d, ch || '~'); }
  };
  build(g);
  return rows.map(r => r.join(''));
}

/* v = stage within the level (0, 1, 2): later stages add danger */
const LEVELS = [
 [ /* Grasslands */
  { sky: 'petals', line: 'Spring is waking. Bounce on the mushrooms!', w: 30, make: (g, v) => { [6, 14, 22].forEach((x, i) => { g.put(x, 1, 'j'); g.plat(x + 2, 5 + i % 2 * 2, 4); g.coins(x + 3, 6 + i % 2 * 2, 2); g.coins(x, 5, 1); }); if (v) g.run(10, 1, 2, '^'); if (v > 1) g.run(18, 1, 2, '^'); g.put(18, 3, 'e'); } },
  { sky: 'butterflies', line: 'A golden trail: grab every coin you can.', w: 32, make: (g, v) => { [[4, 2], [8, 3], [12, 4], [16, 3], [20, 2], [24, 3]].forEach(([x, h]) => { g.plat(x, h, 3); g.coins(x, h + 1, 3); g.coins(x, h + 2, 1); }); if (v) { g.pit(11, 3); g.pit(19, 3); } g.put(28, 1, 'e'); } },
  { sky: 'leaves', twist: 'acorns', line: 'Ripe acorns are falling. Watch the shadows!', w: 30, make: (g, v) => { g.hill(8, 2, 3); g.plat(8, 4, 2); g.hill(20, 2, 3); g.plat(10, 6, 10, '='); g.coins(11, 7, 8); g.plat(13, 3, 4); g.coins(14, 4, 2); if (v) g.run(13, 1, 4, '^'); g.put(25, 1, 'e'); } },
  { sky: 'birds', twist: 'gust', line: 'The ridge is windy. Lean into the gusts.', w: 32, make: (g, v) => { g.hill(5, 4, 2); g.hill(9, 4, 4); g.hill(13, 3, 6); g.hill(19, 4, 4); g.hill(23, 4, 2); g.coins(14, 8, 2); g.coins(10, 6, 2); g.coins(20, 6, 2); if (v) { g.pit(16, 3); g.plat(16, 4, 3); } if (v > 1) g.put(21, 5, 'e'); } },
  { sky: 'rain', line: 'Brambles everywhere. Cross on the branches.', w: 30, make: (g, v) => { g.run(6, 1, 4, '^'); g.plat(7, 3, 2); g.run(13, 1, 5, '^'); g.plat(14, 3, 3); g.run(21, 1, 4, '^'); g.plat(22, 3, 2); g.coins(7, 4, 2); g.coins(14, 5, 3); g.coins(22, 4, 2); if (v) { g.put(11, 1, '^'); g.put(19, 1, '^'); } } },
  { sky: 'seeds', twist: 'windmill', line: 'Ride the turning sails of the old windmill.', w: 34, make: (g, v) => { g.pit(9, 4); g.plat(9, 2, 4); g.pit(21, 4); g.plat(21, 2, 4); g.hill(15, 4, 2); g.coins(15, 3, 4); g.coins(10, 3, 2); g.coins(22, 3, 2); g.run(16, 13, 3, 'o'); if (v) g.run(27, 1, 2, '^'); g.put(30, 1, 'e'); } },
  { sky: 'motes', twist: 'dark', line: 'Down in the burrow. Stay near your light.', w: 32, make: (g, v) => { g.plat(5, 6, 22, '#'); g.hill(9, 2, 2); g.hill(16, 2, 2); g.hill(23, 2, 2); g.coins(12, 2, 3); g.coins(19, 2, 3); g.coins(9, 4, 2); if (v) { g.put(14, 1, '^'); g.put(21, 1, '^'); } g.put(28, 1, 'e'); } }
 ],
 [ /* Savanna */
  { sky: 'seeds', line: 'Open plains. Termite towers make good lookouts.', w: 32, make: (g, v) => { g.hill(7, 2, 2); g.hill(14, 2, 3); g.put(13, 1, '#'); g.hill(22, 2, 2); g.coins(7, 4, 2); g.coins(14, 5, 2); g.coins(22, 4, 2); g.plat(17, 5, 4); g.coins(18, 6, 2); if (v) g.run(10, 1, 3, '^'); g.put(27, 1, 'e'); } },
  { sky: 'leaves', line: 'Take the high road along the acacia canopy.', w: 34, make: (g, v) => { g.plat(5, 3, 3); g.plat(9, 5, 5); g.plat(16, 6, 4); g.plat(22, 5, 5); g.plat(28, 3, 3); g.coins(10, 6, 3); g.coins(16, 8, 4); g.coins(23, 6, 3); if (v) { g.run(12, 1, 3, '^'); g.run(19, 1, 3, '^'); } g.put(24, 1, 'e'); } },
  { sky: 'dust', twist: 'rocks', line: 'The ground shakes and stones tumble.', w: 30, make: (g, v) => { g.hill(8, 3, 2); g.hill(18, 3, 2); g.plat(12, 5, 5); g.coins(13, 6, 3); g.coins(8, 3, 3); g.coins(18, 3, 3); if (v) { g.pit(13, 3); } g.put(25, 1, 'e'); } },
  { sky: 'dust', twist: 'devils', devils: [7, 19], line: 'Dust devils will fling you skyward. Use them!', w: 34, make: (g, v) => { g.plat(9, 8, 4); g.plat(21, 8, 4); g.coins(9, 9, 4); g.coins(21, 9, 4); g.coins(15, 3, 3); if (v) { g.run(14, 1, 2, '^'); g.run(19, 1, 2, '^'); } g.put(28, 1, 'e'); } },
  { sky: 'birds', line: 'A canyon of old bones. Mind the drops.', w: 34, make: (g, v) => { g.pit(7, 4); g.plat(8, 1, 2); g.pit(15, 4); g.plat(16, 2, 2); g.pit(23, 4); g.plat(24, 1, 2); g.coins(8, 3, 2); g.coins(16, 4, 2); g.coins(24, 3, 2); if (v) g.coins(12, 4, 2); g.put(30, 1, 'e'); } },
  { sky: 'storm', twist: 'lightning', line: 'Lightning marks the ground before it strikes.', w: 34, make: (g, v) => { g.hill(8, 3, 2); g.hill(16, 3, 3); g.put(15, 1, '#'); g.hill(24, 3, 2); g.coins(8, 3, 3); g.coins(16, 4, 3); g.coins(24, 3, 3); if (v) { g.pit(12, 2); g.pit(21, 2); } g.put(30, 1, 'e'); } },
  { sky: 'embers', line: 'The citadel walls. Climb the ramparts.', w: 34, make: (g, v) => { g.hill(7, 3, 2); g.hill(10, 3, 4); g.hill(13, 8, 5); g.hill(21, 3, 4); g.hill(24, 3, 2); g.put(13, 6, '#'); g.put(20, 6, '#'); g.coins(15, 7, 4); g.coins(11, 6, 1); g.coins(22, 6, 1); if (v) g.run(16, 6, 2, '^'); g.put(30, 1, 'e'); } }
 ],
 [ /* Forest */
  { sky: 'fog', line: 'Mist among the pines. Step carefully.', w: 32, make: (g, v) => { g.hill(7, 2, 3); g.put(6, 1, '#'); g.plat(11, 4, 4); g.plat(17, 5, 4); g.hill(23, 2, 3); g.put(25, 1, '#'); g.coins(12, 5, 2); g.coins(18, 6, 2); g.coins(7, 4, 2); if (v) g.run(13, 1, 6, '^'); g.put(29, 1, 'e'); } },
  { sky: 'spores', line: 'Climb the vines: hold Up.', w: 32, make: (g, v) => { for (const x of [8, 18]) { for (let h = 1; h <= 7; h++) g.put(x, h, 'v'); g.plat(x + 1, 6, 5); g.coins(x + 2, 7, 3); g.coins(x, 5, 1); } g.coins(14, 3, 3); if (v) g.run(14, 1, 3, '^'); g.put(27, 1, 'e'); } },
  { sky: 'fireflies', twist: 'dusk', line: 'Something howls in the dusk.', w: 30, make: (g, v) => { g.hill(9, 4, 2); g.hill(11, 2, 3); g.hill(19, 4, 2); g.plat(14, 5, 4); g.coins(15, 6, 2); g.coins(11, 4, 2); g.coins(19, 3, 3); if (v) g.run(15, 1, 3, '^'); g.put(25, 1, 'e'); g.put(6, 1, 'e'); } },
  { sky: 'fireflies', twist: 'dark', line: 'Owlwatch is black as pitch. Follow the glow of coins.', w: 32, make: (g, v) => { g.plat(6, 3, 3); g.plat(11, 5, 3); g.plat(17, 5, 3); g.plat(23, 3, 3); g.put(3, 1, 'f'); g.put(28, 1, 'f'); g.coins(6, 4, 3); g.coins(11, 6, 3); g.coins(17, 6, 3); g.coins(23, 4, 3); if (v) g.run(14, 1, 3, '^'); } },
  { sky: 'leaves', line: 'Spring up through the canopy.', w: 30, make: (g, v) => { g.put(5, 1, 'j'); g.plat(7, 7, 4); g.put(10, 8, 'j'); g.plat(13, 11, 6); g.plat(21, 7, 4); g.coins(8, 8, 2); g.coins(14, 12, 4); g.coins(22, 8, 2); if (v) g.run(12, 1, 4, '^'); g.put(26, 1, 'e'); } },
  { sky: 'spores', twist: 'rocks', line: 'Roots and falling stones. Keep moving.', w: 32, make: (g, v) => { g.plat(6, 5, 7, '#'); g.plat(18, 5, 7, '#'); g.coins(7, 6, 5); g.coins(19, 6, 5); g.plat(2, 3, 2); g.plat(14, 3, 2); g.coins(8, 2, 3); g.coins(20, 2, 3); if (v) { g.pit(15, 2); } g.put(28, 1, 'e'); } },
  { sky: 'fireflies', line: 'The great hall of the heartwood.', w: 34, make: (g, v) => { for (const x of [7, 17, 27]) { g.plat(x, 3, 3); g.coins(x + 1, 4, 1); } g.plat(12, 5, 4); g.plat(22, 5, 4); g.coins(12, 6, 4); g.coins(22, 6, 4); g.put(3, 1, 'f'); g.put(31, 1, 'f'); if (v) { g.run(13, 1, 2, '^'); g.run(23, 1, 2, '^'); } g.put(19, 1, 'e'); } }
 ],
 [ /* Antarctica */
  { sky: 'snow', line: 'First frost: the ice is slippery.', w: 32, make: (g, v) => { g.run(5, 0, 8, 'i'); g.run(19, 0, 8, 'i'); g.hill(13, 3, 2, 'i'); g.coins(13, 4, 3); g.coins(6, 2, 4); g.coins(21, 2, 4); g.put(16, 5, 'h'); if (v) g.run(9, 1, 2, '^'); if (v > 1) g.run(23, 1, 2, '^'); } },
  { sky: 'snow', line: 'The shelf is moving under your feet.', w: 34, make: (g, v) => { g.run(5, 0, 9, '>'); g.run(17, 0, 9, '<'); g.plat(9, 3, 3); g.plat(21, 3, 3); g.coins(9, 4, 3); g.coins(21, 4, 3); g.coins(28, 2, 2); if (v) { g.pit(14, 3); } g.put(30, 1, 'e'); } },
  { sky: 'bubbles', line: 'Cold water under the floe. Swim or hop.', w: 34, make: (g, v) => { g.pool(7, 7); g.pool(20, 7); g.plat(9, 2, 3, 'i'); g.plat(22, 2, 3, 'i'); g.coins(9, 3, 3); g.coins(22, 3, 3); g.coins(15, 2, 4); if (v) g.run(16, 1, 2, '^'); g.put(30, 1, 'e'); } },
  { sky: 'aurora', line: 'Step in time with the aurora.', w: 32, make: (g, v) => { g.plat(5, 3, 4, '1'); g.plat(10, 5, 4, '2'); g.plat(16, 7, 4, '1'); g.plat(22, 5, 4, '2'); g.coins(11, 6, 2); g.coins(17, 8, 2); g.coins(23, 6, 2); g.plat(12, 2, 3, 'i'); if (v) g.run(19, 1, 2, '^'); g.put(28, 1, 'e'); } },
  { sky: 'blizzard', twist: 'gust', line: 'A blizzard howls through the pass.', w: 32, make: (g, v) => { g.hill(7, 3, 2, 'i'); g.hill(15, 3, 3, 'i'); g.put(14, 1, 'i'); g.hill(23, 3, 2, 'i'); g.put(11, 1, 'f'); g.put(20, 1, 'f'); g.coins(7, 4, 3); g.coins(15, 5, 3); g.coins(23, 4, 3); if (v) g.pit(28, 2); } },
  { sky: 'bubbles', line: 'The deep blue. Dive for treasure.', w: 36, make: (g, v) => { g.pool(6, 24); g.plat(9, 1, 3, 'i'); g.plat(16, 1, 3, 'i'); g.plat(23, 1, 3, 'i'); g.coins(10, 2, 2); g.coins(17, 2, 2); g.coins(24, 2, 2); g.coins(13, -1, 2); g.coins(20, -1, 2); if (v) g.coins(27, -1, 2); g.put(33, 1, 'e'); } },
  { sky: 'aurora', twist: 'icicle', line: 'The palace ceiling drops its spears.', w: 34, make: (g, v) => { g.plat(5, 8, 24, '#'); for (let x = 8; x < 27; x += v ? 4 : 6) g.put(x, 7, 'I'); g.hill(11, 2, 1, 'i'); g.hill(21, 2, 1, 'i'); g.coins(11, 3, 2); g.coins(16, 2, 3); g.coins(21, 3, 2); g.put(31, 1, 'e'); } }
 ],
 [ /* Desert */
  { sky: 'heat', line: 'The dunes shimmer in the heat.', w: 32, make: (g, v) => { g.hill(6, 3, 1); g.hill(9, 3, 2); g.hill(12, 3, 3); g.hill(15, 3, 2); g.hill(18, 3, 1); g.hill(24, 3, 2); g.coins(12, 5, 3); g.coins(24, 4, 3); g.coins(6, 3, 2); if (v) g.run(21, 1, 2, '^'); g.put(29, 1, 'e'); } },
  { sky: 'heat', line: 'Not every platform on this road is real.', w: 34, make: (g, v) => { g.pool(9, 4, 'q'); g.plat(9, 2, 4, 'm'); g.pool(20, 4, 'q'); g.plat(20, 2, 4, '='); g.plat(14, 4, 4, 'm'); g.coins(9, 3, 4); g.coins(20, 3, 4); g.coins(15, 2, 2); if (v) g.run(27, 1, 2, '^'); g.put(31, 1, 'e'); } },
  { sky: 'motes', twist: 'dark', line: 'Serpent tunnels, coiling into darkness.', w: 34, make: (g, v) => { g.plat(4, 5, 9, '#'); g.plat(16, 6, 9, '#'); g.plat(27, 5, 4, '#'); g.hill(13, 2, 2); g.coins(6, 2, 5); g.coins(18, 2, 5); g.coins(13, 4, 2); g.put(2, 1, 'f'); g.put(26, 1, 'f'); if (v) { g.put(9, 1, '^'); g.put(21, 1, '^'); } } },
  { sky: 'dust', twist: 'devils', devils: [14], line: 'Quicksand below, dust devils above.', w: 36, make: (g, v) => { g.pool(8, 4, 'q'); g.plat(9, 2, 2); g.pool(17, 4, 'q'); g.plat(18, 2, 2); g.pool(26, 4, 'q'); g.plat(27, 2, 2); g.coins(9, 3, 2); g.coins(18, 3, 2); g.coins(27, 3, 2); if (v) { g.plat(13, 8, 4); g.coins(13, 9, 4); } g.put(32, 1, 'e'); } },
  { sky: 'embers', line: 'Old traps still work. Wait, then run.', w: 34, make: (g, v) => { for (const x of v > 1 ? [7, 13, 19, 25] : [8, 16, 24]) { g.run(x, 1, 2, 'T'); g.coins(x, 3, 2); } g.plat(11, 4, 3); g.plat(21, 4, 3); g.coins(11, 5, 3); g.coins(21, 5, 3); g.put(30, 1, 'e'); } },
  { sky: 'heat', twist: 'gust', line: 'A hot headwind, and a long way to go.', w: 38, make: (g, v) => { g.pool(8, 4, 'q'); g.plat(9, 2, 2); g.hill(16, 3, 2); g.pool(23, 4, 'q'); g.plat(24, 2, 2); g.hill(31, 2, 2); g.coins(9, 3, 2); g.coins(16, 3, 3); g.coins(24, 3, 2); g.put(20, 1, 'h'); if (v) g.run(28, 1, 2, '^'); g.put(35, 1, 'e'); } },
  { sky: 'embers', twist: 'dark', line: 'The tomb. Torches are your only friends.', w: 36, make: (g, v) => { g.hill(7, 2, 2); g.pit(12, 3); g.plat(12, 2, 3); g.hill(19, 4, 3); g.put(18, 1, '#'); g.pit(27, 3); g.plat(27, 2, 3); g.put(3, 1, 'f'); g.put(16, 1, 'f'); g.put(33, 1, 'f'); g.coins(7, 3, 2); g.coins(12, 3, 3); g.coins(19, 5, 4); g.coins(27, 3, 3); if (v) g.run(24, 1, 2, '^'); } }
 ]
];

/* a windmill sail: a platform that circles its hub */
class SailMover extends Mover {
  constructor(hx, hy, angle) {
    super(0, 0, false);
    this.hx = hx; this.hy = hy; this.angle = angle; this.w = 40;
    this.place();
  }
  place() { this.x = this.hx + Math.cos(this.angle) * 58 - this.w / 2; this.y = this.hy + Math.sin(this.angle) * 50; }
  update(dt) {
    const px = this.x, py = this.y, p = G.player;
    this.angle += dt * .7;
    this.place();
    this.dx = this.x - px; this.dy = this.y - py;
    if (p.riding === this) {
      if (!boxHitsSolid(p.x + this.dx, p.y, p.w, p.h)) p.x += this.dx;
      p.y = this.y - p.h - .01;
    }
  }
  draw() {
    ctx.strokeStyle = '#6b4a2c'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(this.hx, this.hy); ctx.lineTo(this.x + this.w / 2, this.y + 4); ctx.stroke();
    disc(ctx, this.hx, this.hy, 7, 7, '#4a321c'); disc(ctx, this.hx, this.hy, 3, 3, '#c99b66');
    ctx.fillStyle = '#f3e6cf'; ctx.fillRect(this.x, this.y, this.w, this.h);
    ctx.fillStyle = '#a8432f'; ctx.fillRect(this.x, this.y + 5, this.w, 3);
    ctx.fillStyle = '#6b4a2c'; for (let i = 6; i < this.w; i += 8) ctx.fillRect(this.x + i, this.y, 1, 5);
  }
}

/* ---------- runtime: twists and skies ---------- */
let TW = { kind: null, sky: null, clock: 0, list: [] };

function startLevel__levelIdentity(previous, b, l) {
  previous(b, l);
  const d = LEVELS[b] && LEVELS[b][l];
  if (!d) return;
  TW = { kind: G.boss && G.boss.king ? null : d.twist || null, sky: d.sky, clock: 3.5, list: [], x0: G.player.x };
  if (!(G.boss && G.boss.king)) {
    G.bannerSub = d.line;
    G.banner = 4;
    if (TW.kind === 'windmill') for (let i = 0; i < 3; i++) G.movers.push(new SailMover((G.level.pieceAt + 17) * T, (SURFACE - 8) * T, i * TAU / 3));
    if (TW.kind === 'devils') for (const dx of d.devils) {   // beside the high ledges of the set piece
      const x = (G.level.pieceAt + dx) * T;
      TW.list.push({ x, home: x, wait: 0 });
    }
  }
}

function startTutorial__levelIdentity(previous) { TW = { kind: null, sky: null, list: [] }; previous(); }

function startUmbra__levelIdentity(previous) { TW = { kind: null, sky: null, list: [] }; previous(); }

function gustForce() {                     // px per second, negative is a headwind
  const k = G.time % 7;
  return k > 4.4 && k < 6.6 ? -46 * Math.min(1, (k - 4.4) * 2, (6.6 - k) * 2) : 0;
}

function groundBelow(x, fromY) {
  for (let ty = Math.max(0, Math.floor(fromY / T)); ty < ROWS; ty++) if (isSolidTile(tileAt(Math.floor(x / T), ty)) || ONEWAY[tileAt(Math.floor(x / T), ty)]) return ty * T;
  return ROWS * T;
}

function updateTwist(dt) {
  const p = G.player, k = TW.kind;
  if (!k || G.ending) return;
  if (k === 'gust') {
    const f = gustForce() * dt * (Save.settings.easy ? .6 : isHard() ? 1.15 : 1);
    if (f && !p.climbing && !boxHitsSolid(p.x + f, p.y, p.w, p.h)) p.x += f;
  } else if (k === 'devils') {
    for (const d of TW.list) {
      d.x = d.home + Math.sin(G.time * .9 + d.home) * 22;
      d.wait -= dt;
      const gy = groundBelow(d.x, (SURFACE - 3) * T);
      if (d.wait <= 0 && Math.abs(p.x + p.w / 2 - d.x) < 11 && p.y + p.h > gy - 52 && p.y + p.h <= gy + 4) {
        p.vy = -540; p.springing = true; p.riding = null; p.flaps = 0; d.wait = 1.2;
        Sound.play('spring');
      }
    }
  } else if ((k === 'acorns' || k === 'rocks' || k === 'lightning') && G.banner <= 0 && p.x > TW.x0 + 180) {
    TW.clock -= dt;
    if (TW.clock <= 0) {
      TW.clock = (k === 'lightning' ? 4.5 : 3.6) * (Save.settings.easy ? 1.5 : isHard() ? .7 : 1);
      const x = p.x + p.w / 2 + clamp(p.vx, -120, 120) * .8;
      TW.list.push({ x, y: groundBelow(x, p.y), t: 0, hit: false });
      Sound.play('warn');
    }
    for (let i = TW.list.length - 1; i >= 0; i--) {
      const s = TW.list[i];
      s.t += dt;
      if (s.t >= 1.1 && !s.hit) {
        const box = k === 'lightning' ? { x: s.x - 10, y: s.y - 90, w: 20, h: 90 } : { x: s.x - 7, y: s.y - 14, w: 14, h: 14 };
        if (overlap(p, box)) p.hurt(s.x);
        s.hit = true;
        shake(k === 'lightning' ? Math.max(0, 7 - Math.abs(s.x - mid(p)) / 26) : 3, s.x);
        Sound.play(k === 'lightning' ? 'slam' : 'thump');
        burst(s.x, s.y - 4, k === 'lightning' ? '#dff0ff' : '#c79a6a', 16, 120);
      }
      if (s.t > (k === 'lightning' ? 1.35 : 1.12)) { if (k !== 'lightning') burst(s.x, s.y - 5, k === 'acorns' ? '#5c3b1e' : '#a89c8c', 12, 90); TW.list.splice(i, 1); }
    }
  }
}

function updatePlay__levelIdentity(previous, dt) {
  const t = G.runTime;
  previous(dt);
  if (G.screen === 'play' && G.runTime !== t) updateTwist(dt);
}

function drawEffects__levelIdentity(previous) {
  previous();
  if (!TW.kind) return;
  if (TW.kind === 'devils') for (const d of TW.list) {
    const gy = groundBelow(d.x, (SURFACE - 3) * T);
    for (let i = 0; i < 9; i++) {
      ctx.strokeStyle = 'rgba(240,210,150,' + (.75 - i * .06) + ')'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(d.x + Math.sin(G.time * 8 + i) * 3, gy - 3 - i * 6, 4 + i * 1.5, 2.5, 0, G.time * 9 + i, G.time * 9 + i + 4.6); ctx.stroke();
    }
  } else for (const s of TW.list) {
    const k = clamp(s.t / 1.1, 0, 1);
    ctx.strokeStyle = TW.kind === 'lightning' ? 'rgba(190,225,255,' + (.4 + .6 * k) + ')' : 'rgba(30,15,10,' + (.3 + .6 * k) + ')';
    ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(s.x, s.y - 1, 4 + 8 * k, 2 + 2 * k, 0, 0, TAU); ctx.stroke();
    if (TW.kind === 'lightning') {
      if (s.t >= 1.1) {
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(s.x, G.cam.y);
        for (let y = G.cam.y, i = 0; y < s.y; y += 16, i++) ctx.lineTo(s.x + (hash2(i, Math.floor(s.x)) - .5) * 18, Math.min(y + 16, s.y));
        ctx.stroke();
      }
    } else {
      const y = lerp(G.cam.y - 12, s.y - 7, k * k);
      if (TW.kind === 'acorns') { disc(ctx, s.x, y + 2, 5, 6, '#a8682e'); disc(ctx, s.x, y - 3, 6, 3.5, '#5c3b1e'); ctx.fillStyle = '#5c3b1e'; ctx.fillRect(s.x - 1, y - 9, 2, 4); }
      else { poly(ctx, [[s.x - 7, y], [s.x - 3, y - 7], [s.x + 5, y - 6], [s.x + 8, y + 2], [s.x + 2, y + 7], [s.x - 5, y + 5]], '#7d7266'); poly(ctx, [[s.x - 3, y - 7], [s.x + 5, y - 6], [s.x, y - 1]], '#a89c8c'); }
    }
  }
}

/* what drifts through the air, in pixels you can read: a leaf with a stalk and a rib, a petal, a butterfly with four wings and a body */
const AIR_LEAF = [['.....dd.', '..mmlld.', '.mllrld.', 'mlrrlm..', 'drlmm...', 's.......', '........'], ['........', '........', '.mllllm.', 'srrrrrrd', '.dmmmmd.', '........', '........'], ['........', 's.......', 'drmm....', 'mlrlmm..', '.mlrrlm.', '..dllrd.', '....dd..']];
const AIR_PETAL = [['.lll..', 'llmml.', 'lmmmm.', '.mmmd.', '..dd..'], ['......', 'lllll.', 'mmmmmd', '.dddd.', '......'], ['..ll..', '.lmml.', '.mmmml', '.dmmml', '..ddd.']];
const AIR_WINGS = [['.ww...ww.', 'wllw.wllw', 'wlllblllw', '.wllbllw.', '..wwbww..', '.wdwbwdw.', '..w...w..'], ['..w...w..', '.wlw.wlw.', '.wllbllw.', '..wlblw..', '...wbw...', '..wdbdw..', '...w.w...'], ['....w....', '...ww....', '...wlb...', '...wlb...', '....wb...', '...wdb...', '....w....']];
const airArt = {};
function airSprite(id, rows, pal) { return airArt[id] = airArt[id] || rasterize(rows, pal); }
function airDraw(s, x, y, flip) { const k = 1.25, z = zoomNow(); if (isSolidTile(tileAt(Math.floor((G.cam.x + x / z) / T), Math.floor((G.cam.y + y / z + 2) / T)))) return;      // in the air, never across the earth
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(Math.round(x), Math.round(y)); if (flip) ctx.scale(-1, 1); ctx.drawImage(s, -s.width * k / 2, -s.height * k / 2, s.width * k, s.height * k); ctx.restore(); }
function airLeaf(k, i, x, y, u, turn) {
  const f = Math.abs(u) < .4 ? 1 : u > 0 ? 0 : 2, c = i % 3;
  if (k === 'petals') airDraw(airSprite('p' + f, AIR_PETAL[f], { l: '#ffe4ef', m: '#ffb8d2', d: '#e88fb4' }), x, y, turn < 0);
  else airDraw(airSprite('l' + c + f, AIR_LEAF[f], [{ l: '#f6cf5a', m: '#e0a530', d: '#a86f1c', r: '#b98324', s: '#7a4c1c' }, { l: '#ee9450', m: '#cf6a2e', d: '#8f3f1a', r: '#a34f22', s: '#6b3316' }, { l: '#b4d868', m: '#86b444', d: '#527a2a', r: '#64902f', s: '#5a5a24' }][c]), x, y, false);
}
function airButterfly(i, x, y, t, dir) { const beat = Math.floor(t * 9 + i * 1.7) % 4, f = [0, 1, 2, 1][beat], c = i % 3; airDraw(airSprite('b' + c + f, AIR_WINGS[f], [{ w: '#c97a14', l: '#ffc94a', d: '#ffe9a0', b: '#3a2418' }, { w: '#b83a80', l: '#ff8fc8', d: '#ffd0e8', b: '#3a1a30' }, { w: '#2a6cb0', l: '#7cc8ff', d: '#d4f0ff', b: '#1a2440' }][c]), x, y - (f === 2 ? 1 : 0), dir < 0); }

function drawSky(t) {
  const k = TW.sky, cx = G.cam.x, n = { rain: 70, storm: 90, snow: 55, blizzard: 110 }[k] || (G.biomeIndex === 0 ? 5 : 22);
  const wrap = (v, m) => ((v % m) + m) % m;
  for (let i = 0; i < n; i++) {
    const a = hash2(i, 31), b = hash2(i, 32), c = hash2(i, 33), sway = Math.sin(t * 2 + i) * 8;
    const fall = sp => wrap(b * H + t * sp * (.7 + c * .6), H), side = sp => wrap(a * W - cx * .4 + t * sp * (.7 + c * .6), W);
    if (k === 'rain' || k === 'storm') { ctx.fillStyle = 'rgba(190,215,255,.45)'; ctx.fillRect(side(-70), fall(260), 1, 7); }
    else if (k === 'snow' || k === 'blizzard') { ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fillRect(side(k === 'blizzard' ? -170 : 8) + sway, fall(k === 'blizzard' ? 80 : 30), 1 + c * 1.6, 1 + c * 1.6); }
    else if (k === 'petals' || k === 'leaves') { const q = t * 1.5 + i * 2.1, u = Math.sin(q); airLeaf(k, i, side(-14) + u * 15, fall(17) - Math.cos(q * 2) * 3, u, Math.cos(q)); }
    else if (k === 'butterflies' && i < 2) airButterfly(i, side(12) + sway * 2, 70 + b * 120 + Math.sin(t * 1.7 + i) * 16 + Math.sin(t * 5 + i) * 2, t, Math.cos(t * 2 + i) * 16 + 12 > 0 ? 1 : -1);
    else if (k === 'fireflies' || k === 'motes' || k === 'spores' || k === 'bubbles' || k === 'embers') {
      const up = { embers: 26, bubbles: 20, spores: 9 }[k] || 3, x = side(4) + sway, y = H - fall(up), on = k === 'fireflies' ? Math.max(0, Math.sin(t * 2.5 + i * 2)) : .8;
      if (k === 'bubbles') { ctx.strokeStyle = 'rgba(220,245,255,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, 1.5 + c * 2, 0, TAU); ctx.stroke(); }
      else { const col = { fireflies: '255,245,140', embers: '255,150,70', spores: '180,255,170', motes: '255,240,210' }[k]; disc(ctx, x, y, 3.5, 3.5, 'rgba(' + col + ',' + on * .18 + ')'); disc(ctx, x, y, 1.2, 1.2, 'rgba(' + col + ',' + on + ')'); }
    } else if (k === 'seeds' || k === 'dust') { ctx.fillStyle = k === 'dust' ? 'rgba(235,200,140,.55)' : 'rgba(255,255,240,.75)'; ctx.fillRect(side(k === 'dust' ? -60 : -18), wrap(b * H + sway * 2, H), k === 'dust' ? 5 : 2, 1.2); }
    else if (k === 'birds' && i < 5) farBird(side(19), 46 + b * 60 + Math.sin(t * .7 + i) * 7, .8 + c * .5, t, i * 3.1 + 2, 'rgba(38,38,66,.7)', 1);
  }
  if (k === 'fog') for (let i = 0; i < 6; i++) softGlow(wrap(i * 130 - cx * .5 + t * 9, W + 200) - 100, H - 70 + Math.sin(t * .5 + i) * 10, 95, '#dfeee8', .32);
  if (k === 'aurora') for (let j = 0; j < 3; j++) {
    ctx.strokeStyle = ['rgba(90,255,180,.20)', 'rgba(120,190,255,.18)', 'rgba(220,130,255,.15)'][j]; ctx.lineWidth = 12;
    ctx.beginPath();
    for (let x = 0; x <= W + 24; x += 24) { const y = 40 + j * 13 + Math.sin(x * .018 + t * .6 + j * 2) * 14; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke();
  }
  if (k === 'storm' || k === 'rain' || k === 'blizzard') { ctx.fillStyle = k === 'blizzard' ? 'rgba(200,225,255,.12)' : 'rgba(20,30,70,.18)'; fillScreen(); }
}

let darkCanvas = null;

function drawDarkness(alpha) {
  darkCanvas = darkCanvas || document.createElement('canvas');
  const w = Math.ceil(VW), h = Math.ceil(VH);
  if (darkCanvas.width !== w || darkCanvas.height !== h) { darkCanvas.width = w; darkCanvas.height = h; }
  const d = darkCanvas.getContext('2d');
  d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, w, h);
  d.fillStyle = 'rgba(6,3,18,' + alpha + ')'; d.fillRect(0, 0, w, h);
  d.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r) => {
    x += OX - G.cam.x; y += OY - G.cam.y;
    if (x < -r || x > w + r || y < -r || y > h + r) return;
    const g = d.createRadialGradient(x, y, r * .3, x, y, r);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    d.fillStyle = g; d.beginPath(); d.arc(x, y, r, 0, TAU); d.fill();
  };
  hole(G.player.x + G.player.w / 2, G.player.y + G.player.h / 2, 98);
  for (const it of G.items) if (!underCover(it)) hole(it.x, it.y, it.kind === 'coin' ? 18 : 30);
  for (const e of G.enemies) hole(e.x + 7, e.y + 7, 26);
  for (const s of G.shrines) hole(s.x + 8, s.y - 10, 40);
  const x0 = Math.max(0, Math.floor(G.cam.x / T) - 4), x1 = Math.min(G.level.w, x0 + Math.ceil(W / T) + 9);
  for (let tx = x0; tx < x1; tx++) for (let ty = 0; ty < ROWS; ty++) {
    const ch = G.level.grid[ty][tx];
    if (ch === 'f') hole(tx * T + 8, ty * T + 8, 74 + Math.sin(G.time * 9 + tx) * 4);
    else if (ch === '^') hole(tx * T + 8, ty * T + 12, 16);
  }
  if (G.portal) hole(G.portal.x + 16, G.portal.y + 24, 60);
  const boss = G.boss;                              // the boss is always lit
  if (boss && !boss.gone) hole(boss.x + boss.w / 2, boss.y + boss.h / 2, 110);
  ctx.drawImage(darkCanvas, -OX, -OY);
}

/* ---------- medals, combos, iris ---------- */
function medalFor(secs, width) {
  const par = width * T / 105;
  return secs <= par * 1.15 ? 'gold' : secs <= par * 1.6 ? 'silver' : 'bronze';
}

const MEDAL_COLOR = { gold: '#ffd23f', silver: '#d9e2f0', bronze: '#d9915a' };

function drawMedal(x, y, m, r) { disc(ctx, x, y, r, r, MEDAL_COLOR[m]); disc(ctx, x, y, r * .62, r * .62, 'rgba(0,0,0,.18)'); fourPoint(x, y, r * .6, '#fff'); }

function drawHUD__levelIdentity(previous) {
  if (G.screen === 'play' && !G.umbraFight && !G.tutorial && TW.sky) {
    if (!indoors()) {
      const lamp = G.daily && G.daily.twist === 'dark', p = G.player;      // butterflies and petals show only where the lantern reaches
      ctx.save(); if (lamp) { ctx.beginPath(); ctx.arc((p.x + p.w / 2 - G.cam.x) * zoomNow(), (p.y + p.h / 2 - G.cam.y) * zoomNow(), 72 * zoomNow(), 0, TAU); ctx.clip(); }
      outOfDoors(() => drawSky(G.time)); ctx.restore();
    }
    if (TW.kind === 'dark') drawDarkness(Save.settings.easy ? .62 : isHard() ? .9 : .82);
    else if (TW.kind === 'dusk') drawDarkness(.3);
    if (TW.kind === 'gust') {
      const f = gustForce(), soon = G.time % 7 > 3.6 && G.time % 7 <= 4.4;
      if (f) { ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 1; for (let i = 0; i < 16; i++) { const x = W - ((G.time * 420 + hash2(i, 8) * W) % (W + 60)), y = 60 + hash2(i, 9) * (H - 90); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 26, y); ctx.stroke(); } }
      if (soon && firstSight('gust', G.level)) text('<< Gust coming', W - 8, H / 2, 10, '#fff', 'right');
    }
  }
  previous();
  if (G.banner > 3.1 && !G.tutorial) {       // iris opens on the hero
    const k = easeOut(clamp((4 - G.banner) / .9, 0, 1)), x = (G.player.x + G.player.w / 2 - G.cam.x) * zoomNow(), y = (G.player.y - G.cam.y) * zoomNow();
    ctx.fillStyle = '#05020c'; ctx.beginPath(); ctx.rect(-OX, -OY, VW, VH); ctx.arc(x, y, 8 + k * (VW + 80), 0, TAU, true); ctx.fill('evenodd');
  }
}

let combo = { n: 0, at: -9 };

function drawComplete__levelIdentity(previous) {
  const b = G.biomeIndex, l = G.levelIndex;
  if (G.medalFrame !== G.runTime) {
    G.medalFrame = G.runTime;
    Save.best = Save.best || {};
    const key = b + '-' + l + '-' + G.stageIndex, old = Save.best[key];
    G.newBest = !old || G.runTime < old.t;
    G.medal = medalFor(G.runTime, G.level.w);
    if (G.newBest) { Save.best[key] = { t: Math.round(G.runTime * 10) / 10, m: G.medal }; writeSave(); }
  }
  previous();
  drawMedal(121, 112, G.medal, 17);
  text(G.medal.toUpperCase() + ' TIME', 121, 134, 8, MEDAL_COLOR[G.medal], 'center');
  if (G.newBest) text('New best!', 121, 145, 8, '#9dff8a', 'center');
}

/* ---------- difficulty ---------- */
const DIFFICULTY = {
  story: { name: 'Story', color: '#2f7a57', note: 'Extra heart, slower foes' },
  normal: { name: 'Normal', color: '#5b3fa0', note: 'The intended adventure' },
  hard: { name: 'Hard', color: '#a02c45', note: 'Less health, 2 lives, fierce foes' }
};

function difficulty() {
  const s = Save.settings;
  return DIFFICULTY[s.difficulty] ? s.difficulty : s.easy ? 'story' : 'normal';
}
