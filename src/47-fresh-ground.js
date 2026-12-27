/* =====================================================================
   FRESH GROUND  -  layouts drawn up per stage instead of picked off a shelf.
   A stretch of ground is two or three of the kingdom's own features in sizes
   and an order that belong to that one place. Ability gates and relic nooks
   work the same way. Everything is drawn from a fixed number, so a stage is
   the same every time it is played. REDRAW holds the few that had to be
   drawn again because the first version could not be crossed.
   ===================================================================== */
const REDRAW = {};

function dice(name) {                                    // the same name always rolls the same numbers
  let s = 7 + (REDRAW[name] || 0) * 7919; for (let i = 0; i < name.length; i++) s = (s * 131 + name.charCodeAt(i)) % 1000003;
  const f = makeRng(s + 11); for (let i = 0; i < 3; i++) f();
  const r = { f, i: (a, b) => a + Math.floor(f() * (b - a + 1)), p: k => f() < k, of: a => a[Math.floor(f() * a.length)] };
  r.mix = a => { const c = a.slice(); for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c; };
  return r;
}

/* rock that goes all the way down, for standing in pits and pools */
const pillar = (g, x, n, h, ch) => { for (let k = -3; k <= h; k++) g.run(x, k, n, ch || '#'); };

/* a chain of footholds across `len` tiles that Orion can always follow */
function footholds(g, x, len, r, o = {}) {
  let cx = x, h = o.from || 0, i = 0;
  const lo = o.lo || 1, hi = o.hi || 4, put = o.put || ((X, H, n) => ledge(g, X, H, n, o.ch ? o.ch(i) : '='));
  while (x + len - cx > (h > 3 ? 4 : 3)) {
    let next = clamp(h + r.of(i ? [-2, -1, 1, 1, 2] : [1, 2, 2]), lo, hi); if (next === h && i) next = clamp(h + (h >= hi ? -1 : 1), lo, hi);
    const left = x + len - cx, gap = Math.min(next - h > 1 ? r.i(1, 2) : r.i(2, 3), left - 2), n = Math.min(r.i(o.min || 2, o.max || 4), left - gap);
    if (n < 2) break;
    put(cx + gap, next, n); cx += gap + n; h = next; i++;
  }
}

/* features: (g, x, r, d) => width. d runs from 0 (first level) to 1 (last) */
const FEATURE = {
  knolls(g, x, r, d) { let h = r.i(1, 3), cx = x; for (let i = r.i(2, 3); i > 0; i--) { const n = r.i(2, 5); if (i % 2) mound(g, cx, n, h); else g.hill(cx, n, h); cx += n; h = clamp(h + r.of([-2, -1, 1, 2, 3]), 1, 6); } return cx - x; },
  saddle(g, x, r, d) {
    const a = r.i(2, 3), b = r.i(2, 4), n = r.i(2, 4), m = r.i(2, 4), gap = r.i(4, 7);
    mound(g, x, n, a); g.hill(x + n + gap, m, b); if (r.p(.4 + d * .4)) g.run(x + n + 1, 1, gap - 2, '^'); else foes(g, x + n + 2);
    if (gap > 5 || b > a + 1) ledge(g, x + n + 2, a + 1, gap - 3); return n + gap + m;
  },
  causeway(g, x, r, d) { const n = r.i(8, 12 + Math.round(d * 4)); g.pit(x, n); footholds(g, x, n, r); return n; },
  stilts(g, x, r, d) { const n = r.i(9, 14); g.pit(x, n); footholds(g, x, n, r, { lo: 1, hi: 3, max: d > .5 ? 2 : 3, put: (X, h, w) => { pillar(g, X, w, h); g.coins(X, h + 2, 1); } }); return n; },
  hollow(g, x, r, d) { const n = r.i(6, 10); for (const h of [0, -1]) g.run(x, h, n, ' '); if (r.p(.5)) { ledge(g, x + r.i(1, 2), 2, n - 4); g.coins(x + 2, -1, 3); } else { pillar(g, x + (n >> 1) - 1, 2, 1); g.coins(x + 1, -1, Math.min(2, (n >> 1) - 2)); } foes(g, x + n - 2); return n; },
  cairn(g, x, r, d) { const h = r.i(5, 6), n = r.i(2, 5), k = r.i(2, 3); ledge(g, x, r.i(2, 3), k); mound(g, x + k + r.i(1, 2), n, h); const at = k + 2 + n; if (r.p(.6)) ledge(g, x + at + 1, r.i(2, 4), 3); return at + 4; },
  gallery(g, x, r, d) { const n = r.i(8, 13), h = r.i(4, 5); ledge(g, x, 2, 2); g.plat(x + 4, h, n); g.coins(x + 5, h + 1, n - 2, r.i(1, 2)); for (let i = x + 6; i < x + n + 1; i += r.i(5, 7)) if (r.p(.35 + d * .5)) g.run(i, 1, 2, '^'); else foes(g, i); return n + 5; },
  fork(g, x, r, d) { const n = r.i(10, 14); g.pit(x, n); footholds(g, x, n, r, { hi: 2 }); ledge(g, x - 1, 3, 2); g.plat(x + 3, 6, n - 5); g.coins(x + 4, 7, n - 7); return n; },
  thornbed(g, x, r, d) { const n = r.i(7, 11 + Math.round(d * 3)); g.run(x, 1, n, '^'); ledge(g, x - 1, 3, 3); footholds(g, x + 2, n - 2, r, { from: 3, lo: 3, hi: 5 }); return n; },
  tors(g, x, r, d) { let cx = x; const k = r.i(2, 3); for (let i = 0; i < k; i++) { g.hill(cx, r.i(2, 3), r.i(1, 3)); g.coins(cx, 5, 1); cx += r.i(4, 6); if (i < k - 1 && r.p(.3 + d * .4)) g.put(cx - 2, 1, '^'); } return cx - x - 2; },
  /* grasslands */
  bounce(g, x, r, d) { const h = r.i(6, 7), n = r.i(3, 6); g.put(x, 1, 'j'); mound(g, x + r.i(2, 3), n, h); g.coins(x, 5, 1); return n + 4; },
  lilies(g, x, r, d) { const n = r.i(9, 14); g.pool(x, n); footholds(g, x, n, r, { hi: 3, max: 3, ch: i => d > .4 && i % 2 ? '%' : '=' }); return n; },
  terrace(g, x, r, d) { const up = r.p(.5), k = r.i(3, 4), n = r.i(2, 4), rise = r.i(1, 2); let cx = x; for (let i = 0; i < k; i++) { const h = 1 + (up ? i : k - 1 - i) * rise; if (!up && !i && h > 3) { ledge(g, cx, 3, 2); cx += 3; } g.hill(cx, n, h); g.coins(cx, h + 1, i % 2 ? n : 0); cx += n; } return cx - x; },
  /* savanna */
  thermals(g, x, r, d) { const n = r.i(8, 11), u = r.i(3, 4), at = x + ((n - u) >> 1); g.pit(x, n); for (let h = -1; h <= 8; h++) g.run(at, h, u, 'u'); g.coins(at, 7, u); if (r.p(.5)) ledge(g, at + u + 1, 6, 3); return n; },
  ramparts(g, x, r, d) { const n = r.i(10, 14), h = r.i(2, 3); g.hill(x, n, h); for (let i = r.i(2, 3); i < n - 3; i += r.i(4, 6)) { if (r.p(.3 + d * .3)) g.put(x + i, h + 1, '^'); else g.hill(x + i, 2, h + r.i(1, 2)); g.coins(x + i + 1, h + 2, 1); } foes(g, x + n - 2 + 3); return n + 2; },
  kopje(g, x, r, d) { const a = r.i(2, 3), b = a + r.i(1, 2), c = r.i(1, 3); g.hill(x, 2, a); mound(g, x + 2, r.i(3, 5), b); g.hill(x + 7, 2, c); g.pit(x + 9, r.i(2, 3)); return 12; },
  /* forest */
  vines(g, x, r, d) { const h = r.i(6, 9), n = r.i(3, 5); for (let k = 1; k <= h + 1; k++) { g.put(x, k, 'v'); g.put(x + n + 1, k, 'v'); } mound(g, x + 1, n, h); g.coins(x, 4, 1); if (r.p(.6)) ledge(g, x + n + 3, r.i(3, 5), 3); return n + 6; },
  logs(g, x, r, d) { const n = r.i(10, 15); g.pit(x, n); footholds(g, x, n, r, { ch: () => '%', hi: 4 }); return n; },
  beats(g, x, r, d) { const k = r.i(2, 4); let h = 1; g.pit(x, k * 5 + 2); for (let i = 0; i < k; i++) { ledge(g, x + 1 + i * 5, h, 4, i % 2 ? '2' : '1'); h = clamp(h + r.of([-1, 1, 1, 2]), 1, 5); } return k * 5 + 2; },
  roots(g, x, r, d) { const n = r.i(3, 4), a = r.i(2, 3); mound(g, x, n, a); g.pit(x + n, r.i(3, 4)); g.hill(x + n + 4, 2, a + 1); if (r.p(.5)) g.hill(x + n + 6, r.i(2, 4), r.i(1, 2)); return n + 10; },
  /* ice */
  icehills(g, x, r, d) { let cx = x; for (let i = r.i(2, 3); i > 0; i--) { const n = r.i(3, 5); g.run(cx, 0, n, 'i'); if (r.p(.7)) { const h = r.i(1, 3); mound(g, cx, n, h, 'i'); } cx += n; const q = r.i(2, 3); if (i > 1) { g.pit(cx, q); cx += q; } } return cx - x; },
  belts(g, x, r, d) { const n = r.i(8, 11); g.run(x, 0, n, r.p(.5) ? '<' : '>'); const t = r.i(3, n - 5); g.run(x + t, 1, r.i(1, 2), '^'); g.coins(x + t, 4, 2); if (r.p(.5)) ledge(g, x + r.i(1, 4), 4, 3); return n; },
  bergs(g, x, r, d) { const n = r.i(10, 15); g.pool(x, n); footholds(g, x, n, r, { hi: 3, max: 3, put: (X, h, w) => { for (let k = -2; k <= h; k++) g.run(X, k, w, 'i'); g.coins(X, h + 2, 1); } }); return n; },
  icestair(g, x, r, d) { const k = r.i(2, 4), n = r.i(2, 3); for (let i = 0; i < k; i++) g.hill(x + i * n, n, i + 1, 'i'); g.coins(x + (k - 1) * n, k + 2, n); const q = r.i(3, 4); g.pit(x + k * n, q); ledge(g, x + k * n + q + 1, r.i(2, 3), 3); return k * n + q + 4; },
  /* desert */
  sinks(g, x, r, d) { const n = r.i(8, 13); g.pool(x, n, 'q'); footholds(g, x, n, r, { hi: 3 }); return n; },
  mirages(g, x, r, d) { const k = r.i(2, 4), odd = r.i(0, 1); let h = r.i(1, 2); g.pool(x, k * 5 + 1, 'q'); for (let i = 0; i < k; i++) { ledge(g, x + 1 + i * 5, h, 3, (i + odd) % 2 ? 'm' : '='); h = clamp(h + r.of([-1, 1, 1]), 1, 4); } return k * 5 + 1; },
  darttiles(g, x, r, d) { let cx = x; for (let i = r.i(2, 3); i > 0; i--) { g.run(cx, 1, 2, 'T'); g.coins(cx, 3, 2); cx += r.i(5, 7); if (r.p(.4) && i > 1) g.hill(cx - 3, 2, r.i(1, 2)); } return cx - x - 3; },
  ziggurat(g, x, r, d) { const k = r.i(2, 4), s = r.i(1, 2), top = r.i(2, 5); for (let i = 0; i < k; i++) g.hill(x + i * s, top + (k - 1 - i) * s * 2, i + 1); g.coins(x + (k - 1) * s, k + 2, Math.min(top, 4)); return top + (k - 1) * s * 2; }
};

/* what each kingdom's ground is made of. Its own features come round first */
const FEATURES_OF = [
  ['bounce', 'lilies', 'terrace', 'knolls', 'saddle', 'causeway', 'hollow', 'cairn', 'gallery', 'fork', 'tors', 'thornbed'],
  ['thermals', 'ramparts', 'kopje', 'cairn', 'tors', 'gallery', 'stilts', 'saddle', 'thornbed', 'causeway', 'terrace', 'hollow'],
  ['vines', 'logs', 'beats', 'roots', 'stilts', 'fork', 'thornbed', 'hollow', 'knolls', 'gallery', 'cairn', 'causeway'],
  ['icehills', 'belts', 'bergs', 'icestair', 'stilts', 'beats', 'saddle', 'causeway', 'cairn', 'tors', 'fork', 'knolls'],
  ['sinks', 'mirages', 'darttiles', 'ziggurat', 'ramparts', 'thermals', 'belts', 'tors', 'stilts', 'cairn', 'hollow', 'thornbed']
];

/* the features are dealt like cards: all twelve go round before any comes up again */
const DEALT = FEATURES_OF.map((all, b) => { const r = dice('deal' + b), out = []; while (out.length < 160) { let next = r.mix(all); while (out.length && next.slice(0, 2).some(k => out.slice(-2).includes(k))) next = r.mix(all); out.push(...next); } return out; });

function freshRows(b, n) {                               // the n-th stretch of kingdom b
  const r = dice('ground' + b + ':' + n), d = clamp(n / 28, 0, 1), W = r.i(32, 38);
  let made = 0;
  const rows = piece(64, g => {
    let x = r.i(3, 5);
    for (let i = 0; i < 4; i++) {
      const w = FEATURE[DEALT[b][(n * 3 + i) % 160]](g, x, r, d);
      x += w; made = x + r.i(3, 4);
      if (x > W - 10) break;
      const rest = r.i(3, 5); if (rest > 3 && r.p(.6)) foes(g, x + 1); x += rest;
    }
    g.put(made - 2, 1, 'e');
  });
  return rows.map(q => q.slice(0, made));
}

/* ---------- ability gates ---------- */
/* what lies before and after the obstacle, so that two gates of one kind never share an approach */
function porch(g, x, n, r, low) {                           // always easy going: any animal can cross it
  if (n < 3) return;
  const kind = low ? r.of([0, 2, 4, 5]) : r.i(0, 6);   // before a tall wall nothing may serve as a step up
  if (kind === 0) g.hill(x, n - 1, 1); else if (kind === 1) { g.hill(x + 1, n - 1, 1); g.hill(x + 2, Math.max(1, n - 3), 2); } else if (kind === 2) { g.run(x + 1, 0, n - 2, ' '); g.coins(x + 1, 0, n - 2); }
  else if (kind === 3) ledge(g, x, 3, Math.min(n, 4)); else if (kind === 4) { g.hill(x, 2, 1); if (n > 4) g.hill(x + n - 2, 2, 1); g.coins(x + 1, 2, n - 2); } else if (kind === 5) g.coins(x, r.i(2, 3), n); else { g.hill(x + 1, 2, 2); g.coins(x + 1, 4, 1); }
}
const crystal = (g, x, h) => g.put(x, h, 'S');

const GATE_CORES = {
  /* for great jumpers, and for the giraffe's neck */
  wall: [
    (g, x, r) => { const n = r.i(2, 5); mound(g, x, n, 7); return n; },
    (g, x, r) => { const a = r.i(2, 4), n = r.i(3, 6), h = r.i(2, 3); g.hill(x, a, h); mound(g, x + a, n, h + 5); return a + n; },
    (g, x, r) => { const n = r.i(8, 12); g.run(x, 1, n, '^'); g.plat(x - 1, 7, n + 2); g.coins(x, 9, n - 1); return n; },
    (g, x, r) => { const a = r.i(4, 7), n = r.i(4, 8); g.hill(x, a, 6); g.hill(x + a, n, 12); g.coins(x + 1, 8, 3); g.coins(x + a + 1, 13, n - 2); return a + n; },
    (g, x, r) => { const n = r.i(2, 3); g.plat(x, 6, 4); g.plat(x + 6, 12, 4); g.hill(x + 11, n, 12); g.run(x + 5, 1, 6, '^'); g.coins(x + 1, 7, 2); g.coins(x + 7, 13, 2); return 11 + n; },
    (g, x, r) => { const t = r.i(2, 4), a = r.i(2, 3); g.hill(x, a, 7); g.run(x + a, 1, t, '^'); g.hill(x + a + t, a, r.i(6, 7)); g.coins(x + a, 9, t); return a * 2 + t; },
    (g, x, r) => { const n = r.i(8, 14); g.hill(x, n, 7); g.run(x + (n >> 1) - 1, 8, 2, '^'); g.hill(x + n, 3, 5); g.hill(x + n + 3, 3, 3); g.coins(x + (n >> 1) - 1, 10, 2); return n + 6; },
    (g, x, r) => { const a = r.i(2, 3), k = r.i(3, 4); g.hill(x, a, 7); g.plat(x + a + 1, 6, k); g.hill(x + a + k + 2, 3, 5); g.run(x + a, 1, k + 2, '^'); g.coins(x + a + 1, 8, k); return a + k + 5; }
  ],
  dash: [
    (g, x, r) => { const n = r.i(12, 14); g.pit(x, n); g.coins(x + 3, 4, r.i(3, 6)); return n; },
    (g, x, r) => { const n = r.i(10, 12), h = r.i(1, 2), w = r.i(3, 7); g.pit(x, n); g.hill(x + n, w, h); g.coins(x + 3, 5, 3); return n + w; },
    (g, x, r) => { const h = r.i(1, 3), a = r.i(5, 7); g.hill(x, a, h); g.pit(x + a, 13); g.coins(x + a + 3, h + 3, 4); return a + 13; },
    (g, x, r) => { const n = r.i(9, 10), w = r.i(4, 6); g.pit(x, n); g.pit(x + n + w, n); g.coins(x + 3, 4, 3); g.coins(x + n + w + 3, 4, 3); return n * 2 + w; },
    (g, x, r) => { const n = r.i(13, 14); g.pit(x, n); g.plat(x + r.i(4, 7), 8, 3); g.coins(x + 2, 4, 2); g.coins(x + n - 5, 4, 2); return n; },
    (g, x, r) => { const k = r.i(2, 3); g.hill(x, 3, 1); g.hill(x + 3, 4, 2); g.pit(x + 7, 12); g.hill(x + 19, k, 2); g.hill(x + 19 + k, 2, 1); g.coins(x + 11, 5, 3); return 21 + k; },
    (g, x, r) => { const n = r.i(10, 11), w = r.i(4, 5); g.pit(x, n); pillar(g, x + n, w, 1); g.pit(x + n + w, 9); g.coins(x + n, 3, w); return n + w + 9; },
    (g, x, r) => { const a = r.i(5, 6); for (const h of [0, -1]) g.run(x, h, a, ' '); g.coins(x + 1, -1, 3); g.pit(x + a + 5, 12); g.hill(x + a + 17, 3, 1); return a + 20; }
  ],
  fly: [
    (g, x, r) => { const n = r.i(15, 18); g.pit(x, n); g.coins(x + 3, 5, 3); g.coins(x + 10, 6, 3); return n; },
    (g, x, r) => { const n = r.i(13, 15), h = r.i(3, 5); g.pit(x, n); g.hill(x + n, r.i(4, 7), h); g.coins(x + 4, 6, 3); g.coins(x + 9, 7, 3); return n + 7; },
    (g, x, r) => { const n = r.i(2, 4), h = r.i(9, 11); mound(g, x, n, h); return n; },
    (g, x, r) => { const n = r.i(20, 22), k = r.i(8, 11), h = r.i(2, 4); g.pit(x, n); ledge(g, x + k, h, 2); g.coins(x + 4, 6, 3); g.coins(x + n - 6, 6, 3); return n; },
    (g, x, r) => { const n = r.i(18, 20), k = r.i(8, 10), h = r.i(1, 3); g.pit(x, n); pillar(g, x + k, 2, h); g.coins(x + k, h + 2, 2); g.coins(x + 3, 6, 3); return n; },
    (g, x, r) => { const h = r.i(2, 3); g.hill(x, 4, h); g.pit(x + 4, 18); g.hill(x + 22, r.i(4, 6), 2); g.coins(x + 8, 6, 3); g.coins(x + 15, 5, 3); return 28; },
    (g, x, r) => { const k = r.i(6, 8), h = r.i(6, 8); g.pit(x, k * 2 + 2); pillar(g, x + k, 2, h); g.coins(x + k, h + 2, 2); g.coins(x + 2, 5, 3); return k * 2 + 2; }
  ],
  climb: [
    (g, x, r) => { mound(g, x, 4, 10); return 4; },
    (g, x, r) => { g.hill(x, 4, 9); g.hill(x + 4, 5, 13); g.coins(x, 11, 3); g.coins(x + 5, 14, 3); return 9; },
    (g, x, r) => { g.hill(x, 3, 9); g.run(x + 3, 1, 7, '^'); g.hill(x + 10, 3, 10); g.coins(x, 11, 3); g.coins(x + 10, 12, 3); return 13; },
    (g, x, r) => { g.hill(x, 2, 13); g.coins(x - 1, 6, 1); g.coins(x - 1, 10, 1); return 2; },
    (g, x, r) => { g.hill(x, 18, 9); g.run(x + 8, 10, 3, '^'); g.coins(x + 2, 11, 3); g.coins(x + 12, 11, 3); return 18; },
    (g, x, r) => { g.plat(x, 3, 3); g.hill(x + 4, 3, 12); g.hill(x + 7, 6, 6); g.coins(x + 4, 13, 3); g.coins(x + 8, 8, 4); return 13; }
  ],
  /* the rest reach to the sky, so nothing can hop over them */
  break: [
    (g, x, r) => { const n = r.i(2, 5), h = r.i(2, 4); rubble(g, x, n, h); return n; },
    (g, x, r) => { const a = r.i(2, 3), room = r.i(4, 8); tallWall(g, x, a * 2 + room, 4); for (const X of [x, x + a + room]) for (let h = 1; h <= 3; h++) g.run(X, h, a, 'B'); g.coins(x + a + 1, 2, room - 2); return a * 2 + room; },
    (g, x, r) => { const gap = r.i(4, 6); for (let i = 0; i < 3; i++) { rubble(g, x + i * (gap + 2), 2, 2 + (i + gap) % 3); if (i < 2) g.coins(x + i * (gap + 2) + 3, 2, 2); } return gap * 2 + 6; },
    (g, x, r) => { const h = r.i(2, 3), n = r.i(7, 11), k = r.i(2, 3); g.hill(x, 3, 1); g.hill(x + 3, n, h); rubble(g, x + 6, k, 3, h); g.coins(x + 7 + k, h + 2, n - 5 - k); return n + 3; },
    (g, x, r) => { const n = r.i(12, 18), at = r.i(4, n - 5), k = r.i(2, 4); tallWall(g, x, n, 4); for (let h = 1; h <= 3; h++) g.run(x + at, h, k, 'B'); g.coins(x + 1, 2, at - 1); foes(g, x + at + k + 1); return n; },
    (g, x, r) => { const k = r.i(2, 3), h = r.i(4, 5); ledge(g, x, 3, 3); rubble(g, x + 5, k, h); return k + 5; },
    (g, x, r) => { const a = r.i(2, 3), gap = r.i(5, 7); rubble(g, x, a, 3); g.hill(x + a + 2, gap + a - 2, 1); rubble(g, x + a + gap, a, 3, 1); g.coins(x + a + 2, 3, gap - 3); return a * 2 + gap; },
    (g, x, r) => { const n = r.i(6, 9); tallWall(g, x, n, 4); for (let i = 0; i < n; i += 3) for (let h = 1; h <= 3; h++) g.run(x + i, h, 2, 'B'); return n; },
    (g, x, r) => { const k = r.i(2, 3); for (let i = 0; i < 3; i++) for (let h = 1; h <= i + 1; h++) g.put(x + i, h, 'B'); rubble(g, x + 6, k, 4); g.coins(x + 3, 3, 2); return 6 + k; }
  ],
  /* a crystal is never just standing by the road: it takes a climb, a drop, a jump shot or a clear line */
  switch: [
    /* on a high shelf beyond a bed of thorns: climb to its height first. The step at the far end leads back over */
    (g, x, r) => { const a = r.i(2, 4), t = r.i(4, 6), h = r.i(4, 5); g.plat(x, h - 2, a); g.plat(x + a + 1, h, 3); g.run(x + a + 4, 1, t, '^'); g.plat(x + a + t + 4, h, 3); crystal(g, x + a + t + 5, h + 1); g.coins(x + a + 1, h + 2, 3); g.plat(x + a + t + 8, h - 2, 2); const D = x + a + t + 9 + r.i(2, 5); crystalDoor(g, D, r); return D + 3 - x; },
    /* across a wide pit, behind a wall: only a shot in mid-jump clears the top */
    (g, x, r) => { const n = r.i(5, 6), a = r.i(2, 4); g.hill(x, a, 2); g.pit(x + a, n); g.plat(x + a + 1, 3, 2); g.hill(x + a + n + 2, 2, 3); g.plat(x + a + n + 5, 4, 3); crystal(g, x + a + n + 6, 5); g.run(x + a + n + 3, 5, 2, '#'); g.run(x + a + n + 3, 4, 2, '#'); g.coins(x + a + 1, 5, 2); const D = x + a + n + 10 + r.i(1, 5); crystalDoor(g, D, r); return D + 3 - x; },
    /* in a slot under the ceiling: line up with the gap. A step on both sides of the wall, so dropping behind it is no dead end */
    (g, x, r) => { const a = r.i(3, 6), e = r.i(5, 7); g.plat(x, 3, 3); g.hill(x + 4, a, 5); const s = x + 4 + a + 3; g.plat(s - 3, 3, 2); for (let h = 8; h <= 14; h++) g.run(s, h, e, '#'); crystal(g, s + e - 2, 7); g.run(s, 6, e, '#'); g.run(s, 5, e, '#'); g.coins(x + 5, 7, a - 1); const D = s + e + r.i(5, 8); crystalDoor(g, D, r); return D + 3 - x; },
    /* up a staircase and back over your shoulder. The low step past the thorns leads back up */
    (g, x, r) => { const s = r.i(3, 4); crystal(g, x + 1, 7); g.plat(x, 6, 3); for (let i = 0; i < 3; i++) g.plat(x + 5 + i * s, 3 + i * 2, 3); g.run(x + 4, 1, s * 2 + 2, '^'); g.coins(x + 5 + s * 2, 9, 3); g.plat(x + 8 + s * 2, 3, 2); const D = x + 11 + s * 2 + r.i(2, 5); crystalDoor(g, D, r); return D + 3 - x; },
    /* two of them: the first over a pit, the second on a high shelf */
    (g, x, r) => { const p = r.i(3, 5), m = r.i(3, 5); g.hill(x, 3, 2); g.pit(x + 3, p); g.plat(x + p + 5, 4, 3); crystal(g, x + p + 6, 5); const A = x + p + 10 + r.i(0, 2); crystalDoor(g, A, r); const y = A + 2 + m; g.plat(y, 3, 3); g.plat(y + 4, 5, 3); g.run(y, 1, 8, '^'); for (let h = 8; h <= 14; h++) g.run(y + 10, h, 3, '#'); g.run(y + 9, 5, 4, '#'); g.run(y + 11, 6, 2, '#'); g.run(y + 11, 7, 2, '#'); crystal(g, y + 10, 6); g.coins(y + 4, 7, 3); const D = y + 16 + r.i(2, 4); crystalDoor(g, D, r); return D + 3 - x; },
    /* sunk in a well beside the road: drop to the ledge, shoot, climb out */
    (g, x, r) => { const w = r.i(3, 4), e = r.i(2, 4), n = 5 + w + e; g.hill(x, 2, 3); g.hill(x + 2, n - 2, 6); for (let i = 0; i < w; i++) for (let h = 4; h <= 6; h++) g.put(x + 5 + i, h, ' '); crystal(g, x + 5 + w, 5); g.coins(x + 5, 5, w - 1); g.plat(x + n + 1, 3, 2); const D = x + n + 5 + r.i(2, 6); crystalDoor(g, D, r); return D + 3 - x; },
    /* tucked in behind a wall: over the top, turn round, throw back the way you came */
    (g, x, r) => { const h = r.i(3, 4), n = r.i(5, 8); if (h > 3) ledge(g, x, 2, 2); g.hill(x + 3, 2, h); crystal(g, x + 5, r.i(1, 2)); g.coins(x + 3, h + 2, 2); g.run(x + 9, 1, 2, '^'); const D = x + 9 + n + r.i(2, 4); crystalDoor(g, D, r); return D + 3 - x; },
    /* on a pillar out in a pit: jump from the brink and throw as you pass its height */
    (g, x, r) => { const h = r.i(3, 5), p = r.i(3, 4); g.hill(x, r.i(3, 4), 2); g.pit(x + 5, p * 2 + 2); pillar(g, x + 5 + p, 2, h); crystal(g, x + 6 + p, h + 1); g.plat(x + 6, 2, 2); g.plat(x + p * 2 + 4, 3, 2); g.coins(x + 6, 4, 2); const D = x + p * 2 + 10 + r.i(1, 4); crystalDoor(g, D, r); return D + 3 - x; },
    /* down among the thorns between two crags: throw from the high side */
    (g, x, r) => { const a = r.i(3, 4), t = r.i(6, 7); g.hill(x, 2, 2); g.hill(x + 2, a, 3); g.run(x + 2 + a, 1, t, '^'); g.hill(x + 1 + a + t, 1, 1); crystal(g, x + 1 + a + t, 2); g.hill(x + 2 + a + t, a, 3); ledge(g, x + 3 + a, 5, 3); const D = x + 5 + a * 2 + t + r.i(3, 5); crystalDoor(g, D, r); return D + 3 - x; },
    /* under a long roof: the way in is at the far end */
    (g, x, r) => { const n = r.i(6, 9); g.hill(x, 1, 3); g.hill(x + 1, n, 5); for (let i = 2; i <= n; i++) for (const h of [2, 3]) g.put(x + i, h, ' '); crystal(g, x + 2, 2); g.coins(x + 2, 7, n - 2); g.plat(x + n + 2, 2, 2); const D = x + n + 7 + r.i(2, 4); crystalDoor(g, D, r); return D + 3 - x; },
    /* over the lintel of its own gate: throw high, or climb and throw level */
    (g, x, r) => { const n = r.i(3, 4), k = r.i(2, 3); g.plat(x, 3, n); g.plat(x + n + k, 6, 3); g.coins(x, 5, n); const D = x + n + k + 7 + r.i(0, 2); switchDoor(g, D, 3); g.put(D - 1, 6, '#'); crystal(g, D - 1, 7); return D + 3 - x; },
    /* one before the wall and one behind it, in reach of the same ledge */
    (g, x, r) => { const t = r.i(4, 5); g.plat(x, 3, 3); crystal(g, x + 7, 4); g.hill(x + 7, 1, 3); g.run(x + 4, 1, 3, '^'); g.plat(x + 9, 5, 3); g.run(x + 9, 1, t, '^'); g.hill(x + 9 + t, 2, 4); crystal(g, x + 13 + t, 2); g.put(x + 13 + t, 1, '#'); g.coins(x + 9, 7, 3); const D = x + 17 + t + r.i(2, 3); crystalDoor(g, D, r); return D + 3 - x; }
  ],
  tunnel: [
    (g, x, r) => { const n = r.i(6, 12); tallWall(g, x, n, 2); g.coins(x + 1, 1, r.i(2, n - 2)); return n; },
    (g, x, r) => { const a = r.i(4, 7), b = r.i(4, 7), gap = r.i(4, 6); tallWall(g, x, a, 2); tallWall(g, x + a + gap, b, 2); g.coins(x + a + 1, 2, gap - 2); return a + b + gap; },
    (g, x, r) => { const n = r.i(13, 17); tallWall(g, x, n, 2); g.coins(x + 2, 1, 3); g.coins(x + r.i(7, 9), 1, 3); return n; },
    (g, x, r) => { const h = r.i(2, 3), n = r.i(6, 9); g.hill(x, 3, 1); g.hill(x + 3, n + 4, h); tallWall(g, x + 5, n, h + 2); g.coins(x + 7, h + 1, 4); return n + 7; },
    (g, x, r) => { const a = r.i(3, 5), m = r.i(4, 6), h = r.i(4, 5); tallWall(g, x, a, 2); tallWall(g, x + a, m, h); tallWall(g, x + a + m, a, 2); g.coins(x + a + 1, 2, m - 2); return a * 2 + m; },
    (g, x, r) => { const n = r.i(6, 9); g.run(x, 1, 1, '^'); tallWall(g, x + 5, n, 2); g.coins(x + 6, 1, n - 2); return n + 5; },
    (g, x, r) => { const n = r.i(3, 4), gap = r.i(3, 4); for (let i = 0; i < 3; i++) { tallWall(g, x + i * (n + gap), n, 2); if (i < 2) g.coins(x + i * (n + gap) + n, 1, gap); } return n * 3 + gap * 2; },
    (g, x, r) => { const a = r.i(5, 7), h = r.i(1, 2); tallWall(g, x, a, 2); g.hill(x + a + 3, a + 5, h); tallWall(g, x + a + 6, a, h + 2); g.coins(x + 1, 1, a - 2); g.coins(x + a + 7, h + 1, a - 2); return a * 2 + 8; },
    (g, x, r) => { const a = r.i(4, 6), p = r.i(2, 3); tallWall(g, x, a, 2); g.pit(x + a + 4, p); tallWall(g, x + a + p + 8, a, 2); g.coins(x + a + 4, 3, p); return a * 2 + p + 8; }
  ]
};
function crystalDoor(g, x, r) { const n = r.i(2, 3), tall = r.i(2, 5); tallWall(g, x, n, tall + 1); for (let h = 1; h <= tall; h++) g.run(x, h, n, 'D'); if (tall > 2 && r.p(.4)) g.hill(x + n, r.i(2, 3), 1); }      // no step right after a low lintel: there is no headroom to hop
function rubble(g, x, n, h, on = 0) { tallWall(g, x, n, on + h + 1); for (let k = on + 1; k <= on + h; k++) g.run(x, k, n, 'B'); }      // cracked stone under rock that goes up for ever

function freshSwim(name) {                               // a flooded passage; the rock above and the bed below roll as you go
  const r = dice(name), lid = r.i(4, 15), left = r.i(4, 6), right = r.i(4, 7), x0 = r.i(6, 8), lead = r.i(4, 7), w = x0 + left + lid + right + lead, H = 21, rows = [];
  const a = r.i(0, 9), wave = r.i(2, 4), under = [], bed = [];
  for (let x = -1; x <= w; x++) under[x + 1] = 6 + Math.round(Math.sin((x + a) / wave));
  for (let x = 0; x < w; x++) bed[x] = x < x0 + 2 || x >= x0 + left + lid + right - 2 ? 10 : clamp(9 + Math.round(Math.sin((x + a * 2) / 3)), Math.max(under[x], under[x + 1], under[x + 2]) + 3, 10);
  under.shift();
  for (let y = 0; y < H; y++) {
    let line = '';
    for (let x = 0; x < w; x++) { const d = y - 11, pool = x >= x0 && x < x0 + left + lid + right, roof = x >= x0 + left && x < x0 + left + lid; line += d < 0 ? (roof ? '#' : ' ') : !pool ? '#' : roof && d < under[x] ? '#' : d < bed[x] ? '~' : '#'; }
    rows.push(line.split(''));
  }
  rows[10][2] = 'f'; rows[10][w - 3] = 'f'; rows[10][5] = 'R'; rows[12][x0 + 2] = 'c'; rows[12][x0 + left + lid + 1] = 'c';
  for (let x = x0 + left + 1; x < x0 + left + lid; x += 3) rows[11 + under[x] + 1][x] = 'c';
  return rows.map(q => q.join(''));
}

function freshGate(type, n, animal) {                            // n picks the obstacle; every other size comes from its own dice
  const cores = coresFor(type, animal), r = dice(type + (animal || '') + n), core = cores[n % 101 % cores.length], before = r.i(3, 6), after = r.i(3, 7);
  let w = 0;
  const rows = piece(90, g => { const x = 6 + before + r.i(1, 2) + (type === 'dash' ? 3 : type === 'fly' ? 1 : 0), end = x + core(g, x, r); if (type !== 'dash') porch(g, 6, before, r, type === 'wall'); porch(g, end + 3, after, r); w = end + 3 + after + r.i(1, 3); g.put(4, 1, 'R'); });
  const out = rows.map(q => q.slice(0, w)); out.tip = core.tip; out.lid = !!core.lid || /[SBD]/.test(out.join('')); return out;
}

/* ---------- the ends of stages ---------- */
function endRows(b, l, s) {                              // the last few steps up to the portal
  const r = dice('end' + b + l + s), k = r.i(0, 5), w = r.i(20, 25), x = w - 6, h = [0, 1, 2, 0, 1, 0][k];
  return piece(w, g => {
    if (k === 0) { const n = r.i(4, 8); ledge(g, 2, 2, 2); g.plat(6, r.i(4, 5), n); g.coins(6, 6, n); }
    if (k === 1) { g.hill(w - 11, 11, 1); mound(g, 4, r.i(2, 4), 2); }
    if (k === 2) { g.hill(w - 12, 3, 1); g.hill(w - 9, 9, 2); g.coins(4, 2, r.i(3, 6)); }
    if (k === 3) { g.run(4, 0, 6, ' '); g.coins(4, 0, 6); ledge(g, 5, 3, 4); }
    if (k === 4) { const n = r.i(2, 3); g.hill(3, n, 2); g.hill(3 + n, n, 3); g.coins(3 + n, 5, n); g.hill(w - 10, 10, 1); }
    if (k === 5) for (let i = 0; i < 3; i++) g.coins(3 + i * 3, 2 + (i === 1 ? r.i(1, 2) : 0), 2);
    if (r.p(.7)) foes(g, k === 1 || k === 4 ? 9 : 11); g.put(x, h + 1, 'O');
  });
}

/* ---------- where the star relics are ---------- */
/* each returns its width; hidden ones also say where the hollow is: [first x, last x, lowest h, highest h, the x where you get in] */
const NOOK_KINDS = {
  seen: [
    /* up a zigzag of ledges, higher than the road ever goes */
    (g, r) => { const x = r.i(4, 7), s = r.i(4, 5), k = r.i(3, 4); let h = 3; for (let i = 0; i < k; i++) { const at = x + (i % 2) * s + (i > 1 ? r.i(0, 1) : 0); g.plat(at, h, 3); if (i < k - 1) { g.coins(at, h + 1, r.i(1, 3)); h += s > 4 ? 2 : r.i(2, 3); } else g.put(at + 1, h + 1, '*'); } return x + s + r.i(8, 13); },
    /* over the hill, then turn round and jump back */
    (g, r) => { const x = r.i(9, 13), a = r.i(2, 3), h = r.i(4, 5), n = r.i(3, 6), k = r.i(2, 4); g.hill(x, a, 2); g.hill(x + a, n, h); g.plat(x + a - 3 - k, h + 2, k); g.put(x + a - 3 - k, h + 3, '*'); g.coins(x + a + 1, h + 1, n - 1); return x + a + n + r.i(5, 8); },
    /* on the roof: get up at the far end and come back across the thorns */
    (g, r) => { const x = r.i(6, 9), n = r.i(9, 13), a = r.i(3, 4); g.run(x, 5, n, '#'); g.put(x + a, 6, '^'); if (n > 10) g.put(x + a + 3 + r.i(0, 1), 6, '^'); g.put(x + 1, 6, '*'); g.hill(x + n + 2, r.i(2, 4), 2); g.coins(x + 2, 2, r.i(3, 6)); return x + n + r.i(9, 12); },
    /* down a shaft in the middle of a crag */
    (g, r) => { const x = r.i(8, 10), a = r.i(3, 5), c = r.i(3, 5), h = r.i(5, 7); g.plat(x - 4, 3, 3); g.hill(x, a + c + 3, h); for (let i = 0; i < 3; i++) for (let k = 1; k <= h; k++) g.put(x + a + i, k, ' '); const side = r.i(0, 1); g.put(x + a + (side ? 0 : 2), 3, '='); g.put(x + a + (side ? 2 : 0), 1, '*'); g.coins(x + 1, h + 1, a - 1); g.coins(x + a + 4, h + 1, c - 1); return x + a + c + 3 + r.i(5, 8); },
    /* down a well, under the lip on the near side */
    (g, r) => { const x = r.i(9, 13), n = r.i(3, 5), k = r.i(3, 4); for (let h = 0; h >= -2; h--) g.run(x, h, n, ' '); for (const h of [-1, -2]) g.run(x - k, h, k, ' '); g.put(x - k, -2, '*'); g.plat(x + n + 2, 3, 3); g.coins(x + n + 2, 4, 3); if (r.p(.5)) g.hill(x - k - 3, 2, 1); return x + n + r.i(8, 11); },
    /* stairs that climb back the way you came */
    (g, r) => { const s = r.i(4, 5), x = r.i(4, 6), k = r.i(3, 4); for (let i = 0; i < k; i++) { const at = x + (k - 1 - i) * s, h = 2 + i * 2 + (i > 1 ? 1 : 0); g.plat(at, h, r.i(2, 3)); if (i === k - 1) g.put(at + 1, h + 1, '*'); else g.coins(at, h + 1, 2); } return x + k * s + r.i(5, 9); },
    /* along a rotten branch that will not hold you long */
    (g, r) => { const x = r.i(5, 7), s = 4; g.hill(x + s * 3 + 1, r.i(2, 6), 3); let h = 5; for (let i = 2; i >= 0; i--) { g.plat(x + i * s, h, i ? 3 : 2, i ? '%' : '='); if (i) g.coins(x + i * s, h + 1, 2); else g.put(x, h + 1, '*'); h += r.i(1, 2); } return x + s * 3 + r.i(10, 13); },
    /* in a niche on the far side of a crag, in plain sight once you look back */
    (g, r) => { const x = r.i(7, 10), n = r.i(6, 9), h = r.i(5, 6), k = r.i(3, n - 2); g.plat(x - 4, 3, 3); g.hill(x, n, h); for (let i = 0; i < k; i++) for (const q of [h - 3, h - 2]) g.put(x + n - 1 - i, q, ' '); g.put(x + n - k, h - 3, '*'); g.plat(x + n + 1, Math.max(1, h - 4), r.i(2, 3)); g.coins(x + 1, h + 2, n - 2); return x + n + r.i(8, 11); }
  ],
  hidden: [
    /* halfway up the far side of a crag, level with a small ledge */
    (g, r) => { const x = r.i(8, 10), n = r.i(8, 11), h = r.i(5, 7), q = h - 3, k = r.i(5, n - 2), a = x + n - k, z = x + n - 1; g.plat(x - 4, 3, 3); g.hill(x, n, h); for (let X = a; X <= z; X++) for (const H of [q, q + 1]) g.put(X, H, ' '); g.plat(z + 2, q - 1, 3); g.put(a + 1, q, '*'); g.coins(a + 3, q, k - 4); g.coins(x + 2, h + 2, n - 4); return [z + r.i(8, 11), [a, z, q, q + 1, z]]; },
    /* inside a hill, from the side you have already passed */
    (g, r) => { const x = r.i(6, 8), n = r.i(8, 11), h = r.i(4, 5), k = r.i(5, n - 2), a = x + 2 + n - k, z = x + 1 + n; g.hill(x, 2, 2); g.hill(x + 2, n, h); for (let X = a; X <= z; X++) for (const H of [1, 2]) g.put(X, H, ' '); g.put(a + 1, 1, '*'); g.coins(a + 3, 1, k - 4); g.coins(x + 4, h + 2, n - 4); return [z + r.i(7, 10), [a, z, 1, 2, z]]; },
    /* the cellar runs back the way you came */
    (g, r) => { const k = r.i(6, 9), x = r.i(6, 8), n = r.i(2, 3), z = x + k - 1; for (let i = 0; i < n; i++) for (let h = 0; h >= -2; h--) g.put(z + 1 + i, h, ' '); for (let X = x; X <= z; X++) for (const h of [-1, -2]) g.put(X, h, ' '); g.put(x + 1, -2, '*'); g.coins(x + 3, -2, k - 4); if (r.p(.6)) mound(g, x + 1, r.i(2, 4), r.i(1, 2)); return [z + n + r.i(6, 9), [x, z, -2, -1, z]]; },
    /* a notch in a hilltop, with more to it than there seems */
    (g, r) => { const x = r.i(7, 9), k = r.i(4, 6), c = r.i(2, 4), h = r.i(5, 6), a = x + 2, z = a + k - 1; g.plat(x - 4, 3, 3); g.hill(x, 2 + k + 2 + c, h); for (const X of [z + 1, z + 2]) for (let H = h - 2; H <= h; H++) g.put(X, H, ' '); for (let X = a; X <= z; X++) for (const H of [h - 2, h - 1]) g.put(X, H, ' '); g.put(a + 1, h - 2, '*'); g.coins(a + 3, h - 2, k - 3); g.coins(x + 1, h + 1, 3); return [z + c + r.i(7, 10), [a, z, h - 2, h - 1, z]]; },
    /* behind the top step of a stair, once you are on your way down it */
    (g, r) => { const x = r.i(7, 9), n = r.i(7, 9), s = r.i(3, 5), k = r.i(5, n - 2), a = x + n - k, z = x + n - 1, q = r.i(2, 3), h = q + 4; g.plat(x - 4, 3, 3); g.hill(x, n, h); g.hill(x + n, s, q); g.hill(x + n + s, 2, 1); for (let X = a; X <= z; X++) for (const H of [q + 1, q + 2]) g.put(X, H, ' '); g.put(a + 1, q + 1, '*'); g.coins(a + 3, q + 1, k - 4); g.coins(x + 1, h + 1, r.i(2, 5)); return [z + s + r.i(8, 10), [a, z, q + 1, q + 2, z]]; }
  ]
};
const nookCount = (b, l, s) => { let n = 0; for (let L = 0; L < 7; L++) for (let S = 0; S < 3; S++) { if (L === l && S === s) return n; if ((S === hiddenStage(b, L)) === (s === hiddenStage(b, l))) n++; } return n; };
function nookFor(b, l, s) {                              // [width, builder, hollow]
  const list = NOOK_KINDS[s === hiddenStage(b, l) ? 'hidden' : 'seen'], name = 'nook' + b + l + s, make = b + l + s === 0 ? list[0] : list[(nookCount(b, l, s) + b * 3) % list.length];
  let out; piece(60, g => { out = make(g, dice(name)); });
  const [w, hollow] = Array.isArray(out) ? out : [out];
  return [w, g => make(g, dice(name)), hollow];
}

/* ---------- five kings, five ways in, five halls ---------- */
const KING_ROADS = [
  /* the spring festival: long tables, a cake in tiers, and drums to bounce on */
  [66, g => { ledge(g, 5, 2, 5); ledge(g, 12, 2, 5); g.put(19, 1, 'j'); g.hill(23, 13, 2); g.hill(25, 9, 4); mound(g, 27, 5, 6); g.put(38, 1, 'j'); g.plat(41, 7, 6); g.coins(41, 8, 6); g.run(41, 1, 6, '^'); ledge(g, 49, 4, 4); ledge(g, 55, 2, 5); foes(g, 10, 21, 62); }],
  /* the court: broad steps, and a pair of scales that will not balance */
  [70, g => { for (let i = 0; i < 3; i++) g.hill(5 + i * 4, i === 2 ? 8 : 4, i + 1); g.coins(14, 5, 5); g.pit(22, 14); pillar(g, 28, 2, 6); ledge(g, 23, 3, 4); ledge(g, 31, 2, 4); g.coins(28, 8, 2); for (let i = 0; i < 3; i++) g.hill(40 + i * 4, i === 0 ? 8 : 4, 3 - i); g.pit(54, 9); ledge(g, 56, 2, 5); foes(g, 20, 38, 66); }],
  /* the den: a loft up the vines, rotten boards, and a hollow the size of a very large bear */
  [68, g => { for (let h = 1; h <= 8; h++) g.put(6, h, 'v'); g.hill(7, 5, 7); g.coins(8, 9, 3); g.plat(13, 6, 3, '%'); g.plat(18, 5, 3, '%'); g.plat(23, 4, 3, '%'); g.coins(18, 6, 3); g.run(13, 1, 12, '^'); for (const h of [0, -1, -2]) g.run(30, h, 12, ' '); g.coins(32, -2, 8); g.plat(34, 1, 4); g.hill(46, 3, 3); g.hill(49, 3, 5); mound(g, 52, 3, 3); foes(g, 28, 40, 62); }],
  /* the parade ground: ranks of ice, evenly spaced, and a floor that marches */
  [72, g => { g.put(4, 1, 'f'); g.pool(8, 25); [0, 1, 2, 1, 0].forEach((h, i) => { for (let k = -2; k <= h; k++) g.run(10 + i * 5, k, 2, 'i'); g.coins(10 + i * 5, h + 2, 2); }); g.put(35, 1, 'f'); g.run(38, 0, 10, '>'); g.run(42, 1, 2, '^'); g.coins(42, 4, 2); g.run(48, 0, 10, '<'); g.run(52, 1, 2, '^'); g.coins(52, 4, 2); g.put(61, 1, 'f'); ledge(g, 62, 3, 4); foes(g, 34, 60, 68); }],
  /* the trials: patience, nerve, then trust in what cannot be seen to hold */
  [74, g => { for (const x of [6, 12, 18]) { g.run(x, 1, 2, 'T'); g.coins(x, 3, 2); } g.pit(24, 13); pillar(g, 26, 2, 2); pillar(g, 30, 2, 3); pillar(g, 34, 2, 2); for (const [x, h] of [[27, 4], [31, 5], [34, 4]]) g.coins(x, h, 1); g.hill(39, 3, 1); g.pool(45, 21, 'q'); [['=', 1], ['m', 2], ['m', 3], ['=', 2]].forEach(([c, h], i) => ledge(g, 46 + i * 5, h, 3, c)); foes(g, 10, 42, 70); }]
];
const KING_HALLS = [
  g => { g.put(5, 1, 'j'); g.put(26, 1, 'j'); g.plat(3, 6, 5); g.plat(24, 6, 5); g.plat(12, 3, 8); g.coins(14, 4, 4); g.put(4, 7, 'h'); },
  g => { g.plat(5, 3, 4); g.plat(23, 3, 4); g.plat(11, 5, 3); g.plat(18, 5, 3); g.coins(11, 6, 3); g.coins(18, 6, 3); g.put(6, 4, 'h'); },
  g => { g.plat(2, 3, 4); g.plat(8, 5, 5); g.plat(17, 4, 7); g.plat(27, 2, 4); g.coins(9, 6, 3); g.coins(18, 5, 5); g.put(3, 4, 'h'); },
  g => { g.run(7, 0, 18, 'i'); g.plat(4, 3, 3); g.plat(10, 3, 3); g.plat(19, 3, 3); g.plat(25, 3, 3); g.plat(14, 6, 4); g.coins(14, 7, 4); g.put(5, 4, 'h'); },
  g => { g.plat(3, 2, 3); g.plat(8, 4, 3); g.plat(14, 6, 4); g.plat(21, 4, 3); g.plat(26, 2, 3); g.coins(8, 5, 3); g.coins(21, 5, 3); g.put(15, 7, 'h'); }
];
const kingRoad = b => piece(...KING_ROADS[b]);
const kingHall = b => piece(32, g => { KING_HALLS[b](g); g.put(23, 1, 'X'); });
