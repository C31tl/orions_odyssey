/* =====================================================================
   TERRAIN  -  the ground between each level's own ideas.
   Every kingdom has five shapes of its own, each in three layouts (and a
   mirror image), mixed with older shapes so no stretch is ever met twice.
   Each entry: (v) => [width, build]. Heights are tiles above the ground.
   ===================================================================== */
const mound = (g, x, n, h, ch) => { g.hill(x, n, h, ch); g.coins(x, h + 2, Math.min(n, 3)); };
const ledge = (g, x, h, n, ch) => { g.plat(x, h, n, ch); g.coins(x + (n > 2 ? 1 : 0), h + 1, Math.max(1, n - 2)); };
const foes = (g, ...xs) => xs.forEach(x => g.put(x, 1, 'e'));

/* helpers shared by shapes that different lands dress differently */
const towers = (g, list, ch) => list.forEach(([x, n, h]) => mound(g, x, n, h, ch));
const bridge = (g, list) => list.forEach(([x, h, n, ch]) => ledge(g, x, h, n, ch || '='));

const TERRAIN = [
/* ---------- Grasslands ---------- */
{
  terraces: v => [34, g => {
    towers(g, [[[4, 4, 2], [8, 4, 4], [18, 4, 3], [25, 3, 2]], [[4, 3, 2], [7, 4, 4], [15, 4, 4], [23, 4, 2]], [[4, 3, 3], [10, 3, 5], [20, 3, 4], [27, 3, 2]]][v]);
    if (v === 0) ledge(g, 14, 2, 3); if (v === 1) g.pit(11, 3); if (v === 2) { g.pit(7, 3); g.pit(13, 4); ledge(g, 14, 3, 3); }
    foes(g, v ? 31 : 15);
  }],
  fences: v => [34, g => {
    if (v === 2) { g.run(5, 1, 24, '^'); bridge(g, [[4, 3, 3], [9, 4, 3], [14, 3, 3], [19, 4, 3], [25, 2, 3]]); foes(g, 31); return; }
    towers(g, [6, 12, 18, 25].map((x, i) => [x, 1 + v, [2, 3, 2, 3][(i + v) % 4]]));
    if (v) for (const x of [9, 22]) g.run(x, 1, 2, '^'); else foes(g, 9, 15, 30);
  }],
  ponds: v => [34, g => {
    g.pool(4, 25);
    const d = [[[5, 1], [10, 1], [15, 1], [20, 1], [25, 1]], [[5, 1], [9, 2], [14, 3], [19, 2], [25, 1]], [[5, 2], [10, 2], [15, 4], [20, 2], [25, 2]]][v];
    d.forEach(([x, h], i) => ledge(g, x, h, 3, v === 2 && i % 2 ? '%' : '='));
    foes(g, 31);
  }],
  bouncers: v => [34, g => {
    if (v === 0) { g.put(5, 1, 'j'); ledge(g, 7, 6, 5); ledge(g, 15, 4, 4); g.put(21, 1, 'j'); ledge(g, 23, 7, 5); foes(g, 13, 18, 30); }
    else if (v === 1) { g.pit(9, 4); g.pit(20, 4); ledge(g, 10, 2, 2); g.put(16, 1, 'j'); ledge(g, 14, 7, 6); ledge(g, 21, 2, 2); foes(g, 30); }
    else { g.put(8, 1, 'j'); mound(g, 12, 8, 6); g.put(23, 1, 'j'); ledge(g, 25, 7, 4); foes(g, 31); }
  }],
  hedges: v => [34, g => {
    if (v === 0) { ledge(g, 4, 2, 3); g.plat(8, 4, 16, '#'); g.coins(10, 6, 10); foes(g, 13, 19); ledge(g, 25, 2, 3); }
    else if (v === 1) { ledge(g, 5, 3, 7, '#'); ledge(g, 12, 6, 9, '='); ledge(g, 21, 3, 7, '#'); foes(g, 9, 16, 24); }
    else { g.run(8, 1, 18, '^'); ledge(g, 4, 3, 3); g.plat(9, 5, 15, '#'); g.coins(10, 7, 12); ledge(g, 26, 3, 3); foes(g, 31); }
  }]
},
/* ---------- Savanna ---------- */
{
  termites: v => [34, g => {
    towers(g, [[[5, 2, 2], [12, 2, 3], [20, 2, 3], [27, 2, 2]], [[5, 2, 2], [10, 2, 4], [15, 2, 6], [23, 3, 3]], [[5, 1, 3], [9, 1, 4], [13, 1, 5], [18, 2, 5], [24, 1, 4], [28, 1, 2]]][v]);
    if (v === 2) { g.run(6, 1, 3, '^'); g.run(10, 1, 3, '^'); g.run(14, 1, 4, '^'); } else foes(g, 9, 24);
  }],
  boughs: v => [36, g => {
    g.run(5, 1, 25, '^');
    bridge(g, [[[4, 3, 4], [10, 4, 4], [16, 5, 4], [22, 4, 4], [28, 3, 3]], [[4, 3, 3], [9, 5, 3], [14, 3, 3], [19, 5, 3], [24, 3, 3], [29, 2, 2]], [[4, 2, 3], [8, 4, 3], [12, 6, 8], [22, 5, 3], [27, 3, 3]]][v]);
    if (v === 2) g.put(15, 7, 'h');
  }],
  gullies: v => [36, g => {
    const d = [[[7, 2], [14, 3], [22, 4]], [[6, 4], [14, 3], [21, 2], [27, 3]], [[5, 4], [12, 4], [19, 4], [26, 4]]][v];
    d.forEach(([x, n], i) => { g.pit(x, n); g.coins(x, 4, n); if (v === 2 && i % 2 === 0) g.hill(x + n + 1, 2, 2); });
    foes(g, 33);
  }],
  overhang: v => [36, g => {
    g.plat(10, 5 + (v === 1 ? 1 : 0), 14, '#'); ledge(g, 6, 3, 3); ledge(g, 26, 3, 3); g.coins(11, 7 + (v === 1 ? 1 : 0), 10);
    if (v === 0) foes(g, 14, 20, 31);
    else if (v === 1) { g.run(14, 1, 2, '^'); g.run(20, 1, 2, '^'); foes(g, 31); }
    else { g.pit(13, 3); g.pit(19, 3); g.put(17, 6, 'e'); foes(g, 31); }
  }],
  kopjes: v => [36, g => {
    towers(g, [[[4, 4, 2], [8, 5, 5], [20, 5, 4], [27, 3, 2]], [[4, 3, 3], [7, 4, 6], [17, 3, 3], [23, 4, 5]], [[4, 3, 2], [7, 3, 5], [14, 3, 7], [22, 3, 5], [28, 3, 2]]][v]);
    if (v === 0) ledge(g, 15, 3, 3); if (v === 1) ledge(g, 13, 7, 3); if (v === 2) { g.pit(19, 3); foes(g, 32); } else foes(g, 16);
  }]
},
/* ---------- Forest ---------- */
{
  logs: v => [34, g => {
    g.pit(4, 26);
    bridge(g, [[[5, 1, 4], [11, 2, 4, '%'], [17, 1, 4], [23, 2, 4, '%']], [[5, 2, 3, '%'], [10, 3, 3, '%'], [15, 4, 3], [20, 3, 3, '%'], [25, 2, 3, '%']], [[5, 2, 2], [9, 4, 2, '%'], [13, 2, 2], [17, 4, 2, '%'], [21, 2, 2], [25, 3, 2, '%']]][v]);
    foes(g, 31);
  }],
  hollow: v => [34, g => {
    const top = [6, 8, 9][v];
    for (let h = 1; h <= top + 1; h++) g.put(6, h, 'v');
    g.hill(7, 3, top); g.coins(6, 3, 1);
    if (v === 0) for (let h = 1; h <= top + 1; h++) g.put(10, h, 'v');     // climbable from either side g.coins(7, top + 2, 3);
    if (v === 0) { bridge(g, [[13, 5, 5], [21, 4, 4]]); foes(g, 15, 27); }
    else if (v === 1) { g.run(10, 1, 14, '^'); bridge(g, [[13, 7, 3], [19, 6, 3], [25, 3, 3]]); foes(g, 30); }
    else { g.pit(12, 10); bridge(g, [[13, 8, 2], [18, 7, 2], [23, 5, 3]]); g.put(26, 1, 'e'); foes(g, 31); }
  }],
  toadstools: v => [36, g => {
    g.pit(8, 20);
    const xs = [[11, 17, 23], [12, 20], [10, 15, 20, 25]][v];
    xs.forEach((x, i) => { g.plat(x, 1 + (v === 2 ? i % 2 : 0), 2); g.put(x, 2 + (v === 2 ? i % 2 : 0), 'j'); g.coins(x, 7 + i % 2, 2); });
    ledge(g, 5, 2, 3); if (v === 1) ledge(g, 16, 5, 3); foes(g, 32);
  }],
  roots: v => [34, g => {
    for (const x of [[9, 19], [8, 16, 24], [7, 13, 19, 25]][v]) { g.run(x, 1, 2, '^'); g.plat(x - 1, 6, 4, '#'); g.coins(x - 1, 8, 4); }
    foes(g, ...[[14, 29], [12, 30], [31]][v]);
  }],
  deadfall: v => [36, g => {
    if (v === 0) { towers(g, [[5, 3, 2], [13, 2, 3], [21, 3, 2]]); bridge(g, [[9, 4, 3], [16, 5, 4], [26, 3, 3]]); foes(g, 11, 30); }
    else if (v === 1) { g.pit(8, 4); g.pit(17, 4); g.pit(26, 3); towers(g, [[12, 4, 3], [21, 4, 4]]); bridge(g, [[9, 3, 2]]); foes(g, 32); }
    else { g.run(9, 1, 3, '^'); g.run(17, 1, 4, '^'); g.run(26, 1, 3, '^'); towers(g, [[6, 3, 3], [13, 3, 4], [22, 3, 3]]); bridge(g, [[18, 6, 3, '%']]); foes(g, 32); }
  }]
},
/* ---------- Antarctica ---------- */
{
  floes: v => [36, g => {
    g.pool(4, 27);
    const d = [[[5, 1, 4], [11, 1, 4], [18, 1, 4], [25, 1, 4]], [[5, 1, 3], [10, 2, 3], [16, 3, 3], [22, 2, 3], [27, 1, 2]], [[5, 2, 2], [10, 1, 2], [15, 3, 2], [20, 1, 2], [25, 2, 3]]][v];
    d.forEach(([x, h, n]) => ledge(g, x, h, n, 'i')); foes(g, 33);
  }],
  slide: v => [36, g => {
    g.run(3, 0, 30, 'i');
    towers(g, [[[5, 3, 2], [8, 4, 3], [12, 3, 2], [23, 3, 1]], [[5, 3, 3], [8, 3, 5], [11, 3, 3], [21, 3, 2], [27, 2, 1]], [[5, 2, 2], [7, 3, 4], [16, 3, 4], [26, 2, 3]]][v], 'i');
    if (v === 0) { g.run(17, 1, 3, '^'); foes(g, 29); } else if (v === 1) { g.run(16, 1, 3, '^'); foes(g, 31); } else { g.pit(11, 4); g.pit(21, 4); foes(g, 31); }
  }],
  bergs: v => [36, g => {
    g.pit(9, 19);
    towers(g, [[[6, 3, 2], [12, 3, 3], [18, 3, 3], [24, 3, 2]], [[5, 3, 3], [11, 2, 5], [16, 3, 4], [23, 3, 2]], [[6, 2, 3], [11, 1, 4], [15, 1, 5], [19, 1, 4], [23, 2, 3]]][v], 'i');
    for (const [x, , h] of [[[6, 3, 2], [12, 3, 3], [18, 3, 3], [24, 3, 2]], [[5, 3, 3], [11, 2, 5], [16, 3, 4], [23, 3, 2]], [[6, 2, 3], [11, 1, 4], [15, 1, 5], [19, 1, 4], [23, 2, 3]]][v]) for (let d = -3; d <= 0; d++) g.run(x, d, x === 11 && v === 2 || x === 15 || x === 19 ? 1 : 2, 'i');
    ledge(g, 29, 1, 2, 'i'); foes(g, 33);
  }],
  crevasse: v => [34, g => {
    g.pit(4, 25);
    const d = [[[5, 1, 5, '%'], [13, 1, 3, 'i'], [19, 1, 5, '%']], [[5, 1, 3, '%'], [10, 2, 3, '%'], [15, 3, 2, 'i'], [19, 2, 3, '%'], [25, 1, 3, '%']], [[5, 2, 2, '%'], [9, 3, 2, '%'], [13, 4, 2, '%'], [17, 4, 2, 'i'], [21, 3, 2, '%'], [25, 2, 2, '%']]][v];
    d.forEach(([x, h, n, ch]) => ledge(g, x, h, n, ch)); foes(g, 31);
  }],
  cavern: v => [36, g => {
    for (let h = 8; h <= 10; h++) g.run(5, h, 26, '#');
    g.run(5, 0, 26, 'i');
    for (const x of [[11, 23], [9, 17, 25], [8, 13, 20, 27]][v]) g.put(x, 7, 'I');
    towers(g, [[[14, 4, 2]], [[12, 3, 2], [21, 2, 2]], [[10, 2, 2], [17, 2, 3], [23, 3, 2]]][v], 'i');
    if (v === 2) { g.run(14, 1, 2, '^'); g.run(28, 1, 2, '^'); }
    g.coins(8, 3, 3); foes(g, 32);
  }]
},
/* ---------- Desert ---------- */
{
  dunes: v => [36, g => {
    for (const x of [[13], [11, 23], [8, 18, 28]][v]) g.pool(x, 3 + (v === 0 ? 4 : 0), 'q');
    towers(g, [[[5, 3, 1], [8, 3, 2], [21, 3, 2], [24, 3, 1]], [[5, 3, 2], [8, 2, 3], [16, 3, 2], [19, 3, 3], [28, 3, 1]], [[4, 3, 2], [13, 2, 3], [23, 3, 3]]][v]);
    if (v === 0) ledge(g, 15, 3, 3); foes(g, 33);
  }],
  columns: v => [36, g => {
    g.pool(4, 27, 'q');
    const d = [[[6, 2], [11, 2], [16, 2], [21, 2], [26, 2]], [[6, 1], [11, 3], [16, 5], [21, 3], [26, 1]], [[6, 3], [10, 1], [15, 4], [19, 2], [24, 4], [28, 2]]][v];
    d.forEach(([x, h]) => { for (let y = -2; y <= h; y++) g.run(x, y, 2, '#'); g.coins(x, h + 2, 2); });
    foes(g, 33);
  }],
  ziggurat: v => [36, g => {
    for (let i = 0; i < 3 + (v > 0); i++) g.hill(5 + i * 2, 22 - i * 4, (i + 1) * (v === 2 ? 2 : 1));
    if (v === 0) { g.coins(10, 5, 14); foes(g, 16); }
    else if (v === 1) { g.run(15, 4, 4, ' '); g.run(15, 3, 4, '^'); g.coins(12, 6, 3); g.coins(20, 6, 3); foes(g, 31); }
    else { g.coins(12, 10, 10); g.put(17, 10, 'h'); foes(g, 32); }
  }],
  caravan: v => [34, g => {
    g.pit(4, 26);
    bridge(g, [[[5, 1, 5, 'm'], [12, 2, 4], [18, 3, 4, 'm'], [24, 2, 4]], [[5, 2, 3, 'm'], [10, 3, 3, '%'], [15, 2, 3, 'm'], [20, 3, 3, '%'], [25, 2, 3, 'm']], [[5, 2, 2, '%'], [9, 4, 2, 'm'], [13, 5, 4], [19, 4, 2, 'm'], [23, 3, 2, '%'], [27, 1, 2]]][v]);
    foes(g, 31);
  }],
  bazaar: v => [36, g => {
    towers(g, [[[6, 4, 3], [24, 4, 3]], [[5, 3, 3], [16, 3, 3], [27, 3, 3]], [[5, 3, 2], [13, 3, 5], [22, 3, 5]]][v]);
    bridge(g, [[[11, 5, 4], [19, 5, 4]], [[9, 5, 6], [20, 5, 6]], [[9, 4, 3], [17, 7, 4], [26, 3, 3]]][v]);
    if (v === 1) { g.run(9, 1, 6, '^'); g.run(20, 1, 6, '^'); foes(g, 32); } else foes(g, 13, 17, 31);
  }]
}];

/* older shapes each land keeps; each appears once as built and once mirrored */
const KEPT = [
  ['rolling', 'stumps', 'canopy', 'ferries', 'fork', 'islands', 'valley', 'tunnel', 'crumble', 'hurdles', 'mesa'],
  ['rolling', 'canopy', 'ruins', 'crumble', 'vents', 'stumps', 'fork', 'valley', 'islands', 'hurdles', 'pyramid'],
  ['canopy', 'stones', 'tunnel', 'crumble', 'fork', 'beat', 'valley', 'ferries', 'stumps', 'hurdles', 'vines'],
  ['glacier', 'islands', 'stones', 'belts', 'beat', 'icefall', 'ferries', 'valley', 'stumps', 'hurdles', 'springs'],
  ['mirage', 'timers', 'valley', 'sands', 'crumble', 'rolling', 'vents', 'fork', 'belts', 'hurdles', 'tower']
];

/* 42 places a kingdom (7 levels x 3 stages x 2), easiest layouts first */
const DECKS = TERRAIN.map((own, b) => {
  const names = Object.keys(own), old = KEPT[b];
  const fresh = v => names.map(k => ({ k, v: v % 3, own: true, flip: v === 3 }));
  const kept = flip => old.map(k => ({ k, flip }));
  const mix = (a, c) => { const out = []; for (let i = 0; i < Math.max(a.length, c.length); i++) { if (c[i]) out.push(c[i]); if (a[i]) out.push(a[i]); } return out; };
  return [...mix(kept(false), fresh(0)), ...fresh(1), ...mix(kept(true), fresh(2)), ...fresh(3)];
});

/* shapes that only work left-to-right are never mirrored */
const ONE_WAY_SHAPES = ['springs', 'vines', 'glacier', 'pyramid'];

function mirrorRows(rows) { return rows.map(r => r.split('').reverse().map(c => c === '<' ? '>' : c === '>' ? '<' : c).join('')); }

function terrainPick(b, l, s, j) { return b === 0 && l === 0 ? { k: OPENING[s * 2 + j] } : DECKS[b][l * 6 + s * 2 + j]; }

function terrainRows(b, l, s, j, o) {
  const e = terrainPick(b, l, s, j);
  const [w, make] = e.own ? TERRAIN[b][e.k](e.v) : SEG[e.k](o);
  let rows = piece(w, make);
  if (e.flip && !ONE_WAY_SHAPES.includes(e.k)) rows = mirrorRows(rows);
  if (b === 3) rows[PIECE_AIR - 1] = rows[PIECE_AIR - 1][0] + 'f' + rows[PIECE_AIR - 1].slice(2);   // a campfire at the start of each stretch
  return rows;
}
