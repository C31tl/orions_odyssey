/* =====================================================================
   26  THE FIVE GAMES (sky and savanna)
   ===================================================================== */
const GAMES = [];

/* ---------------- Grasslands: Sky Rings ---------------- */
/* hit shapes follow the drawn shapes; only the bird's body counts, so a wingtip can brush past */
const BIRD_R = .24;
function sailHit(o, x, y) {                                     // one windmill's sails and spars, seen head on
  for (let k = 0; k < 4; k++) {
    const a = o.turn + k * Math.PI / 2, dx = x - o.x, dy = y - o.y, u = dx * Math.cos(a) + dy * Math.sin(a), v = -dx * Math.sin(a) + dy * Math.cos(a);
    const near = (u0, u1, v0, v1) => Math.hypot(u - clamp(u, u0, u1), v - clamp(v, v0, v1)) < BIRD_R;
    if (near(.2, 3.5, -.08, .08) || near(.9, 3.39, .08, .7)) return true;
  }
  return Math.hypot(x - o.x, y - o.y) < .32 + BIRD_R;          // the hub
}
function skyHit(o, x, y, z) {
  const dz = o.z - z, dx = x - o.x;
  if (o.kind === 'mill') {
    if (Math.abs(dz - .1) < .32 && sailHit(o, x, y)) return true;
    const h = y - (o.y + .5);                                   // the tower and its roof, a little further on
    const w = h <= 0 ? (y < 1.5 ? 1.3 - (y + 2) * .1 : .95 - (y - 1.5) * .094) : .85 * (1 - h);
    return Math.abs(dz + .7) < .5 && h < 1 && Math.abs(dx) < w + BIRD_R * .6;
  }
  if (o.kind === 'balloon') {
    const h = y - o.y, shape = [[-.9, .12], [-.45, .72], [.2, .98], [.8, .74], [1.08, .1]];
    if (Math.abs(dz) < .6) for (let i = 0; i < 4; i++) {
      const [y0, r0] = shape[i], [y1, r1] = shape[i + 1];
      if (h >= y0 - BIRD_R && h <= y1 + BIRD_R && Math.abs(dx) < r0 + (r1 - r0) * clamp((h - y0) / (y1 - y0), 0, 1) + BIRD_R * .6) return true;
    }
    return Math.abs(dz) < .5 && Math.abs(dx) < .28 + BIRD_R && Math.abs(h + 1.65) < .21 + BIRD_R;   // the basket
  }
  if (o.kind === 'crow') return Math.abs(dz) < .5 && Math.hypot((dx - Math.sign(o.v) * .25) / (.7 + BIRD_R), (y - o.y - .06) / (.26 + BIRD_R)) < 1;
  return o.warn > .9 && Math.abs(dz) < .8 && Math.abs(dx) < .45 + BIRD_R;                          // lightning
}
GAMES[0] = {
  name: 'Sky Rings', animal: 'bird', skin: 'skylark', time: 60, goals: [30, 70, 130], unit: 'points',
  how: 'Chain rings to multiply your score. Blue rings give a speed boost that smashes through anything. Watch for balloons, windmill blades, crows and lightning.',
  keys: 'Arrow keys to steer', touch: 'Drag to steer',
  start() { return { x: 0, y: 4, vx: 0, vy: 0, z: 0, next: 2, rings: [], foes: [], boost: 0, stage: -1, feathers: [] }; },
  meter: g => g.boost > 0 ? { label: 'BOOST!', value: g.boost / 2.6, color: '#5ce8ff', full: true } : { label: 'Chain ' + MINI.combo + '   x' + Math.min(4, 1 + Math.floor(MINI.combo / 4)), value: (MINI.combo % 4) / 4 + (MINI.combo >= 12 ? 1 : 0), color: '#ffd23f' },
  update(g, dt) {
    let ix = axis('left', 'right'), iy = axis('downk', 'up');
    if (Finger.down) { ix = clamp(((Finger.x - W / 2) / 110 * 6.5 - g.x) * .9, -1, 1); iy = clamp((4 - (Finger.y - H / 2) / 55 * 3.4 - g.y) * .9, -1, 1); }
    g.vx += (ix * 11 - g.vx) * Math.min(1, dt * 8); g.vy += (iy * 9 - g.vy) * Math.min(1, dt * 8);
    const st = newStage(g, ['', 'WINDMILL VALLEY', 'INTO THE STORM']);
    const gust = st === 1 ? Math.sin(MINI.clock * 1.7) * 2.4 : 0;
    g.x = clamp(g.x + (g.vx + gust) * dt, -7, 7); g.y = clamp(g.y + g.vy * dt, 1, 8.4); g.gust = gust;
    g.boost = Math.max(0, g.boost - dt);
    const speed = (19 + MINI.clock * .16) * (g.boost > 0 ? 1.65 : 1); g.z += speed * dt; g.speed = speed;
    while (g.next * 15 < g.z + 130) {
      const i = g.next++, z = i * 15, at = Math.min(2, Math.floor(z / 420)), h = k => hash2(i, k);
      const type = i % 11 === 6 ? 'boost' : i % 7 === 3 ? 'gold' : 'ring';
      g.rings.push({ z, x: Math.sin(i * 1.05) * 4.2 * (.6 + h(3) * .55), y: 4.3 + Math.sin(i * .77 + 2) * 2.4, type, sway: at > 0 && i % 3 === 0 ? 1.8 + h(4) : 0, phase: h(5) * TAU, done: 0 });
      if (i < 4) continue;
      const fz = z + 7.5, pick = h(9);
      if (at === 0) { if (pick > .45) g.foes.push({ kind: 'balloon', z: fz, x: (h(11) - .5) * 10, y: 2 + h(12) * 5, c: ['#ff5c74', '#ffd23f', '#8a5cff', '#3fc98a'][i % 4] }); else if (pick > .2) g.foes.push({ kind: 'crow', z: fz, x: -9, y: 2.5 + h(12) * 4.5, v: 5 + h(13) * 3 }); }
      else if (at === 1) { if (i % 4 === 1) g.foes.push({ kind: 'mill', z: fz, x: (h(11) - .5) * 4, y: 4.2, spin: 1.5 + h(12), turn: h(13) * TAU }); else if (pick > .4) g.foes.push({ kind: 'balloon', z: fz, x: (h(11) - .5) * 10, y: 2 + h(12) * 5, c: '#ff8a3a', drift: 2.5 }); else g.foes.push({ kind: 'crow', z: fz, x: 9, y: 2.5 + h(12) * 4.5, v: -7 }); }
      else { g.foes.push({ kind: 'bolt', z: fz, x: (h(11) - .5) * 9, warn: 0 }); if (pick > .5) g.foes.push({ kind: 'crow', z: fz + 4, x: h(14) > .5 ? 10 : -10, y: 2.5 + h(12) * 4.5, v: h(14) > .5 ? -8 : 8 }); }
    }
    const mult = () => Math.min(4, 1 + Math.floor(MINI.combo / 4));
    for (const r of g.rings) {
      r.px = r.x + Math.sin(MINI.clock * 2 + r.phase) * r.sway;
      if (r.done || r.z > g.z) continue;
      const hit = Math.hypot(r.px - g.x, r.y - g.y) < (r.type === 'gold' ? 1.45 : 1.75);   // anywhere inside the hoop
      r.done = hit ? 1 : -1;
      if (!hit) { MINI.combo = 0; continue; }
      MINI.combo++;
      miniScore((r.type === 'gold' ? 3 : 1) * mult(), W / 2, H / 2 - 40, r.type === 'boost' ? '#5ce8ff' : undefined);
      if (r.type === 'boost') { g.boost = 2.6; miniShout('BOOST!', '#5ce8ff'); Sound.play('jump'); }
      if (MINI.combo % 4 === 0 && MINI.combo <= 12) miniShout('x' + mult() + ' CHAIN', '#ffd23f');
      for (let k = 0; k < 8; k++) g.feathers.push({ x: g.x, y: g.y, z: g.z, a: k / 8 * TAU, t: 0 });
    }
    for (const o of g.foes) {
      const dz = o.z - g.z;
      if (o.kind === 'crow' && dz < 40) o.x += o.v * dt;
      if (o.drift && dz < 45) o.x += Math.sin(MINI.clock * 1.5 + o.z) * o.drift * dt;
      if (o.kind === 'mill') o.turn += o.spin * dt;
      if (o.kind === 'bolt' && dz < 34) o.warn += dt;
      if (o.hit || g.boost > 0 || Math.abs(dz) > 2) continue;
      const hit = skyHit(o, g.x, g.y, g.z);
      if (hit) { o.hit = true; miniHurt(); }
    }
    for (const f of g.feathers) f.t += dt;
    g.feathers = g.feathers.filter(f => f.t < .5);
    g.rings = g.rings.filter(r => r.z > g.z - 4); g.foes = g.foes.filter(o => o.z > g.z - 4);
  },
  draw(g, t) {
    const st = Math.max(0, g.stage), storm = st === 2;
    const fog = storm ? '#6a6f92' : st ? '#ffd8b0' : '#cfe9ff';
    skyFill(storm ? '#1d2040' : st ? '#6a6fc8' : '#3f86dc', storm ? '#414770' : st ? '#d89ac0' : '#7fbaf0', fog);
    if (!storm) { disc(ctx, W * .8, 46, 20, 20, st ? '#ffe0a0' : '#fffbe0'); miniRidge(H * .56, 46, st ? '#a98ac0' : '#9cc4e8', g.x * 3, 1); miniRidge(H * .58, 26, st ? '#8a7aa8' : '#7fb0c8', g.x * 6, 4); }
    if (storm && Math.sin(t * 3.1) * Math.sin(t * 7.7) > .72) { ctx.fillStyle = 'rgba(220,225,255,.28)'; fillScreen(); }
    R3.begin({ x: g.x * .7, y: g.y * .65 + 2.5, z: g.z - 7, pitch: .09, f: 285, h: H * .5 }, fog, 40, 105);
    const base = Math.floor(g.z / 7);
    for (let i = base - 2; i < base + 17; i++) {
      const z = i * 7, greens = storm ? ['#355a48', '#2f5042'] : st ? ['#8ab848', '#7aa83c'] : ['#62c24c', '#55b443'];
      R3.face([[-60, -2, z], [60, -2, z], [60, -2, z + 7], [-60, -2, z + 7]], greens[i & 1], { floor: true });
      const river = k => Math.sin(k * .42) * 6;
      R3.face([[river(i) - 3, -1.95, z], [river(i) + 2, -1.95, z], [river(i + 1) + 2, -1.95, z + 7], [river(i + 1) - 3, -1.95, z + 7]], storm ? '#3a6a92' : '#5cb8ec', { floor: true });
      for (const side of [-1, 1]) {
        const x = side * (10 + hash2(i, side + 8) * 9);
        if (hash2(i, side + 5) > .25) treeModel(x, -2, z + hash2(i, side + 2) * 6, 1.2 + hash2(i, 4) * .9, st === 0 && i % 3 === 0 ? 'blossom' : storm ? 'pine' : 'round', i * 7 + side);
        if (hash2(i, side + 30) > .5) R3.lump(side * (5 + hash2(i, 31) * 4), -2, z + 3, .5 + hash2(i, 32) * .5, i + side, storm ? '#5a6070' : '#9aa39c');
      }
      if (i % 3 === 0) { tuft3((hash2(i, 41) - .5) * 14, -2, z + 2, storm ? '#4a7a5a' : '#3f9a3a', 1.6); }
      if (i % 4 === 0) cloud3((hash2(i, 61) - .5) * 44, 11 + hash2(i, 62) * 5, z, storm ? 2.6 : 1.7, storm ? '#4a4e70' : undefined);
    }
    for (const r of g.rings) {
      if (r.z < g.z - .6) continue;
      const col = r.done > 0 ? '#9dff8a' : r.done < 0 ? '#9aa4b8' : r.type === 'gold' ? '#ffd23f' : r.type === 'boost' ? '#4ce4ff' : '#ff5c8a', R = r.type === 'gold' ? 1.35 : 1.65;
      const nodes = [];
      for (let k = 0; k <= 16; k++) { const a = k / 16 * TAU; nodes.push([r.px + Math.cos(a) * R, r.y + Math.sin(a) * R, r.z, .17, .17]); }
      R3.tube(nodes, (i) => (i + Math.floor(t * 9)) % 4 === 0 ? hexShade(col, 60) : col, { sides: 5, caps: false, k: 1.15 });
      if (r.type === 'boost' && !r.done) for (let k = 0; k < 2; k++) R3.face([[r.px - .7, r.y - .5 + k * .6, r.z], [r.px, r.y + .1 + k * .6, r.z], [r.px + .7, r.y - .5 + k * .6, r.z], [r.px, r.y - .2 + k * .6, r.z]], '#e8fdff');
      if (r.type === 'gold' && !r.done) R3.ball(r.px, r.y, r.z, .3 + Math.sin(t * 6) * .05, '#fff3b0');
    }
    for (const o of g.foes) {
      if (o.kind === 'balloon') {
        R3.tube([[o.x, o.y - .9, o.z, .12], [o.x, o.y - .45, o.z, .72], [o.x, o.y + .2, o.z, .98], [o.x, o.y + .8, o.z, .74], [o.x, o.y + 1.08, o.z, .1]], (i, k) => k % 2 ? o.c : '#fff6e0', { sides: 10 });
        for (const s of [-1, 1]) R3.face([[o.x + s * .25, o.y - .85, o.z], [o.x + s * .22, o.y - 1.45, o.z], [o.x + s * .19, o.y - 1.45, o.z], [o.x + s * .21, o.y - .85, o.z]], '#4a3420');
        R3.box(o.x, o.y - 1.65, o.z, .55, .42, .55, '#a8743c', .5);
      } else if (o.kind === 'crow') {
        const d = Math.sign(o.v), f = Math.sin(t * 16 + o.z) * .5;
        R3.egg(o.x, o.y, o.z, .42, .26, .26, '#2a2438'); R3.egg(o.x + d * .48, o.y + .16, o.z, .22, .2, .2, '#2a2438');
        R3.tube([[o.x + d * .68, o.y + .14, o.z, .08], [o.x + d * .98, o.y + .08, o.z, .008]], '#e8a020', { sides: 5 });
        for (const s of [-1, 1]) R3.face([[o.x - .25, o.y + .1, o.z + s * .1], [o.x + .25, o.y + .1, o.z + s * .1], [o.x - d * .35, o.y + .2 + f, o.z + s * 1.05]], '#3a3050', { k: 1.1 });
      } else if (o.kind === 'mill') {
        R3.tube([[o.x, -2, o.z + .7, 1.3], [o.x, 1.5, o.z + .7, .95], [o.x, o.y + .5, o.z + .7, .65]], (i, k) => (i + k) % 2 ? '#e8d8b4' : '#dccaa0', { sides: 9 });
        R3.tube([[o.x, o.y + .5, o.z + .7, .85], [o.x, o.y + 1.5, o.z + .7, .03]], '#b4483a', { sides: 9 });
        for (let k = 0; k < 4; k++) {
          const a = o.turn + k * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), p = (u, v) => [o.x + c * u - s * v, o.y + s * u + c * v, o.z - .1];
          R3.face([p(.2, -.08), p(3.5, -.08), p(3.5, .08), p(.2, .08)], '#6e4a2c', { bias: -.2 });
          for (let j = 0; j < 3; j++) R3.face([p(.9 + j * .87, .08), p(1.65 + j * .87, .08), p(1.65 + j * .87, .7), p(.9 + j * .87, .7)], j % 2 ? '#fff4dc' : '#e86a5a');
        }
        R3.ball(o.x, o.y, o.z - .2, .32, '#4a3424', { bias: -.4 });
      } else {
        cloud3(o.x, 10.5, o.z, .9, '#2c2f4e');
        if (o.warn > 0 && o.warn <= .9) for (let k = 0; k < 9; k += 2) R3.ball(o.x, -1 + k * 1.2, o.z, .14 + Math.sin(t * 30) * .05, '#fff59a', { flat: true });
        if (o.warn > .9) { let px = o.x; for (let k = 0; k < 7; k++) { const ny = 10 - (k + 1) * 1.7, nx = o.x + (hash2(k, Math.floor(t * 20)) - .5) * 1.4; R3.face([[px - .2, 10 - k * 1.7, o.z], [px + .2, 10 - k * 1.7, o.z], [nx + .2, ny, o.z], [nx - .2, ny, o.z]], k % 2 ? '#ffffff' : '#fff59a', { k: 1.3 }); px = nx; } }
      }
    }
    for (const f of g.feathers) R3.ball(f.x + Math.cos(f.a) * f.t * 5, f.y + Math.sin(f.a) * f.t * 5, f.z + 1, .13 * (1 - f.t * 2), '#fff3b0', { flat: true });
    birdModel(g.x, g.y, g.z, t, g.vx * .045, g.boost > 0);
    if (g.boost > 0) for (let k = 1; k < 6; k++) R3.ball(g.x - g.vx * k * .03, g.y - g.vy * k * .03, g.z - k * .5, .24 - k * .03, '#8ff4ff', { flat: true, alpha: .7 - k * .11 });
    R3.spot(g.x, g.z, .8, .2, -1.9);
    R3.end();
    if (Math.abs(g.gust || 0) > .6) for (let i = 0; i < 9; i++) { const y = 60 + hash2(i, 5) * 160, x = ((t * 220 * Math.sign(g.gust) + hash2(i, 6) * W) % W + W) % W; ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(x, y, 22, 1); }
    speedLines(g.boost > 0 ? 1 : 0, t);
  }
};

/* ---------------- Savanna: Stampede Sprint ---------------- */
const LANE = 2.7;
GAMES[1] = {
  name: 'Stampede Sprint', animal: 'cheetah', skin: 'cheetahcoat', time: 60, goals: [800, 1600, 2500], unit: 'metres', dash: 'DASH',
  how: 'Leap logs and ravines, slide under branches, dodge rocks, elephants and rolling boulders. Collect paw tokens to charge a DASH that smashes through everything.',
  keys: 'Left and right change lane, Space jumps, Down slides, Z dashes', touch: 'Swipe to change lane or slide, tap to leap, DASH button when charged',
  start() { return { lane: 0, x: 0, y: 0, vy: 0, z: 0, next: 40, things: [], paws: [], power: 0, dash: 0, duck: 0, swiped: false, bits: [], stage: -1, bonus: 0, run: 0 }; },
  meter: g => g.dash > 0 ? { label: 'DASHING!', value: g.dash / 3.2, color: '#ff8a2a', full: true } : { label: g.power >= 8 ? (DeviceInfo.mobile ? 'DASH READY!' : 'DASH READY: Z') : 'Paw tokens ' + g.power + '/8', value: g.power / 8, color: '#ffd23f', full: g.power >= 8 },
  update(g, dt) {
    let move = (Keys.pressed('right') ? 1 : 0) - (Keys.pressed('left') ? 1 : 0), jump = actionKey() && !Keys.pressed('attack'), slide = Keys.pressed('downk');
    if (Finger.down && !g.swiped) {
      const dx = Finger.x - Finger.sx, dy = Finger.y - Finger.sy;
      if (Math.abs(dx) > 26 && Math.abs(dx) > Math.abs(dy)) { move = Math.sign(dx); g.swiped = true; }
      else if (dy > 26) { slide = true; g.swiped = true; }
      else if (dy < -26) { jump = true; g.swiped = true; }
    }
    if (!Finger.down) { if (g.touching && !g.swiped && Math.hypot(Finger.sx - DASH_AT[0], Finger.sy - DASH_AT[1]) > 34) jump = true; g.swiped = false; }
    g.touching = Finger.down;
    if (dashPressed() && g.power >= 8 && g.dash <= 0) { g.power = 0; g.dash = 3.2; miniShout('DASH!', '#ff8a2a'); Sound.play('star'); }
    if (move) { g.lane = clamp(g.lane + move, -1, 1); Sound.play('tick'); }
    if (jump && g.y <= 0) { g.vy = 11; g.duck = 0; Sound.play('jump'); }
    if (slide) { g.duck = .65; if (g.y > 0) g.vy = -16; }
    g.duck = Math.max(0, g.duck - dt); g.dash = Math.max(0, g.dash - dt);
    g.vy -= 30 * dt; g.y = Math.max(0, g.y + g.vy * dt); if (g.y === 0) g.vy = Math.max(0, g.vy);
    g.x += (g.lane * LANE - g.x) * Math.min(1, dt * 14);
    const st = newStage(g, ['', 'DUST STORM', 'SUNSET STAMPEDE']);
    const speed = Math.min(33, 19 + MINI.clock * .27) * (g.dash > 0 ? 1.7 : 1); g.z += speed * dt; g.speed = speed; g.run += dt * (13 + speed * .25);
    MINI.score = Math.floor(g.z + g.bonus);
    while (g.next < g.z + 120) {
      const i = Math.floor(g.next), h = k => hash2(i, k), open = Math.floor(h(5) * 3) - 1, pick = h(2);
      const add = (lane, kind, dz) => g.things.push({ z: g.next + (dz || 0), lane, x: lane * LANE, kind, hit: false });
      if (pick < .12 && i > 120) add(0, 'ravine');
      else if (pick < .26 && i > 80) add(0, 'branch');
      else if (pick < .4 && st > 0) { const from = h(6) > .5 ? 1 : -1; g.things.push({ z: g.next, lane: 0, x: from * 9, kind: 'boulder', v: -from * (5 + h(7) * 3), hit: false }); }
      else {
        for (const lane of [-1, 0, 1]) if (lane !== open) add(lane, ['rock', 'log', 'mound', 'elephant'][Math.floor(h(lane + 13) * (i > 200 ? 4 : 3))]);
        if (h(8) > .6) add(open, 'log', 0);                     // the way through must still be jumped
      }
      const lane = pick < .26 ? Math.floor(h(20) * 3) - 1 : open;
      for (let k = 0; k < 4; k++) g.paws.push({ z: g.next - 8 + k * 2, lane, y: pick < .12 ? 1 + Math.sin(k / 3 * Math.PI) * 1.4 : .9, got: false });
      g.next += Math.max(14.5, speed * .56) + h(7) * 6;
    }
    for (const p of g.paws) if (!p.got && Math.abs(p.z - g.z) < 1 && Math.abs(p.lane * LANE - g.x) < 1.2 && Math.abs(p.y - .9 - g.y) < 1.6) { p.got = true; if (g.dash <= 0) g.power = Math.min(8, g.power + 1); Sound.play('coin'); if (g.power === 8) miniShout('DASH READY', '#9dff8a'); }
    for (const o of g.things) {
      if (o.kind === 'boulder' && o.z - g.z < 40) o.x += o.v * dt;
      if (o.hit || Math.abs(o.z - g.z) > .9) continue;
      let hit;
      if (o.kind === 'ravine') hit = g.y < .25;
      else if (o.kind === 'branch') hit = g.duck <= 0;
      else if (Math.abs(o.x - g.x) > 1.4) hit = false;
      else hit = g.y < { log: .85, rock: 1.55, mound: 1.6, elephant: 9, boulder: 1.6 }[o.kind];
      if (!hit) continue;
      o.hit = true;
      if (g.dash > 0) {
        g.bonus += 25; miniPop('+25', W / 2, H * .5, '#ff8a2a'); Sound.play('break'); MINI.shake = .15;
        if (o.kind !== 'ravine') { o.gone = true; for (let k = 0; k < 7; k++) g.bits.push({ x: o.x, z: o.z, vx: (hash2(k, 3) - .5) * 14, vy: 4 + hash2(k, 4) * 8, t: 0 }); }
      } else if (miniHurt() && o.kind !== 'ravine' && o.kind !== 'branch') o.gone = true;
    }
    for (const b of g.bits) b.t += dt;
    g.bits = g.bits.filter(b => b.t < .8);
    g.things = g.things.filter(o => o.z > g.z - 8 && !o.gone); g.paws = g.paws.filter(p => !p.got && p.z > g.z - 4);
  },
  draw(g, t) {
    const st = Math.max(0, g.stage), dust = st === 1;
    const fog = dust ? '#d9a870' : st ? '#ff9a6a' : '#ffe2ae';
    skyFill(dust ? '#a87850' : st ? '#3c2868' : '#4f8ed8', dust ? '#c49060' : st ? '#c4507a' : '#a8c8e8', fog);
    if (!dust) { disc(ctx, W * .72, H * (st ? .2 : .1), st ? 34 : 22, st ? 34 : 22, st ? '#ffd070' : '#fff8d0'); miniRidge(H * .32, 22, st ? '#7a3c60' : '#c8a878', g.x * 2, 7); miniRidge(H * .34, 11, st ? '#5a2c4c' : '#b08a58', g.x * 5, 2); }
    R3.begin({ x: g.x * .55 + 1.6, y: 5.3 + g.y * .25, z: -5.6, yaw: -.24, pitch: .36, f: 285, h: H * .43 }, fog, dust ? 22 : 45, dust ? 62 : 108);
    const soil = st === 2 ? ['#c47a3c', '#b86f34'] : ['#dfaa48', '#d39d40'], path = st === 2 ? '#8e522c' : '#b8783a';
    const gaps = g.things.filter(o => o.kind === 'ravine').map(o => o.z - g.z);
    const off = g.z % 3;
    for (let i = -3; i < 36; i++) {
      const z0 = i * 3 - off, z1 = z0 + 3, k = Math.floor((g.z + z0) / 3 + .5);
      R3.face([[-40, 0, z0], [40, 0, z0], [40, 0, z1], [-40, 0, z1]], soil[k & 1], { floor: true });
      R3.face([[-4.2, .01, z0], [4.2, .01, z0], [4.2, .01, z1], [-4.2, .01, z1]], k & 1 ? path : hexShade(path, 8), { floor: true });
      for (const x of [-LANE / 2, LANE / 2]) if (k & 1) R3.face([[x - .06, .02, z0], [x + .06, .02, z0], [x + .06, .02, z0 + 1.6], [x - .06, .02, z0 + 1.6]], '#e8c07a', { floor: true });
    }
    for (const z of gaps) {                                       // the ravine is painted over the ground
      R3.face([[-40, .03, z - 1.1], [40, .03, z - 1.1], [40, .03, z + 1.1], [-40, .03, z + 1.1]], '#3a1c14', { floor: true });
      R3.face([[-40, .04, z + .5], [40, .04, z + .5], [40, .04, z + 1.1], [-40, .04, z + 1.1]], '#7a4428', { floor: true });
    }
    for (let i = Math.floor(g.z / 6); i < g.z / 6 + 18; i++) for (const s of [-1, 1]) {
      const z = i * 6 - g.z, x = s * (6.5 + hash2(i, s + 3) * 9), pick = hash2(i, s + 9);
      if (pick > .72) treeModel(x, 0, z, 1 + hash2(i, 2) * .7, 'acacia', i * 3 + s);
      else if (pick > .55) R3.lump(x, 0, z, .5 + hash2(i, 4) * .8, i * 5 + s, '#a8806a');
      tuft3(s * (4.6 + hash2(i, s + 20) * 2.5), 0, z + 2, '#c88a2a', 1.3); tuft3(s * (8 + hash2(i, s + 21) * 6), 0, z + 4, '#e8b84a', 1.7);
    }
    for (const p of g.paws) { const z = p.z - g.z, x = p.lane * LANE, y = p.y + Math.sin(t * 5 + p.z) * .08; R3.ball(x, y, z, .26, '#ffd23f'); for (let k = -1; k <= 1; k++) R3.ball(x + k * .2, y + .3 - Math.abs(k) * .06, z, .09, '#fff0a0', { flat: true }); }
    for (const o of g.things) {
      const x = o.x, z = o.z - g.z;
      if (o.kind === 'ravine' || z < (o.kind === 'branch' ? -.5 : -2.2)) continue;
      if (o.kind === 'branch') {
        for (const s of [-1, 1]) R3.tube([[s * 4.8, 0, z, .34], [s * 4.6, 1.5, z, .24], [s * 4.3, 2.2, z, .2]], '#6e4628', { sides: 7 });
        R3.tube([[-4.4, 2.0, z, .26], [-1.5, 1.72, z, .3], [1.4, 1.82, z, .28], [4.4, 2.0, z, .24]], '#7a5030', { sides: 7 });
        for (let k = 0; k < 7; k++) R3.lump(-3.8 + k * 1.27, 1.85, z, .55, o.z + k, k % 2 ? '#6f9230' : '#86aa38', .6);
        continue;
      }
      R3.spot(x, z, o.kind === 'elephant' ? 1.6 : 1.15, .3);
      if (o.kind === 'log') { R3.tube([[x - 1.25, .46, z, .44], [x - .4, .5, z + .08, .48], [x + .5, .46, z - .05, .46], [x + 1.25, .46, z, .42]], (i, k) => k % 3 ? '#8a5a32' : '#6e4424', { sides: 9 }); for (const s of [-1, 1]) { R3.ball(x + s * 1.28, .46, z, .3, '#e0b076', { flat: true, bias: -.3 }); R3.ball(x + s * 1.3, .46, z, .13, '#a8743c', { flat: true, bias: -.4 }); } }
      else if (o.kind === 'rock') { R3.lump(x, 0, z, 1.05, Math.floor(o.z) + o.lane, '#8f8696', 1); R3.lump(x + .7, 0, z - .5, .5, Math.floor(o.z), '#a59cae'); }
      else if (o.kind === 'mound') { R3.tube([[x, 0, z, 1.0], [x + .1, .8, z, .6], [x - .05, 1.5, z, .34], [x + .05, 2.0, z, .08]], (i, k) => (i + k) % 3 ? '#b4633a' : '#c4744a', { sides: 9 }); R3.tube([[x - .6, 0, z - .2, .5], [x - .7, .9, z - .2, .08]], '#a85a34', { sides: 7 }); }
      else if (o.kind === 'boulder') { const spin = o.x * .8; R3.egg(x, 1, z, 1, 1, 1, (i, k) => hash2(i, (k + Math.floor(spin * 2) + 90) % 9) > .6 ? '#6a5a5a' : '#8a7870'); R3.ball(x - Math.sign(o.v) * 1.3, .3, z, .4, '#e8c890', { flat: true, alpha: .7 }); }
      else {                                                       // an elephant, side on
        const grey = (i, k) => hash2(i, k) > .7 ? '#8a8a9c' : '#9696a8';
        R3.egg(x, 1.75, z, .95, .95, 1.15, grey);
        R3.egg(x, 2.35, z - 1.15, .62, .62, .55, grey);
        R3.tube([[x, 2.2, z - 1.6, .24], [x, 1.45, z - 1.85, .18], [x + Math.sin(t * 3) * .2, .8, z - 1.9, .12], [x + Math.sin(t * 3) * .4, .65, z - 2.2, .08]], grey, { sides: 7 });
        for (const s of [-1, 1]) {
          R3.egg(x + s * .78, 2.4 + Math.sin(t * 4) * .04, z - 1.0, .1, .62, .48, '#a8849c');
          R3.tube([[x + s * .26, 1.9, z - 1.6, .09], [x + s * .42, 1.45, z - 2.15, .02]], '#fdf4dc', { sides: 6 });
          eye3(x + s * .3, 2.55, z - 1.65, .08);
          for (const fb of [-.6, .65]) R3.tube([[x + s * .55, 1.3, z + fb, .3], [x + s * .58, 0, z + fb, .27]], '#85859a', { sides: 8 });
        }
      }
    }
    for (const b of g.bits) R3.lump(b.x + b.vx * b.t, Math.max(0, .8 + b.vy * b.t - 14 * b.t * b.t), b.z - g.z + 10 * b.t, .24, Math.floor(b.vx * 7), '#a8806a');
    for (let i = 0; i < 3; i++) {                                  // the herd at your heels, closer as hearts run out
      const x = (i - 1) * 3.6 + Math.sin(t * 2 + i * 3) * .4, z = -5.8 + (3 - MINI.hearts) * .75 - (i % 2) * .7, hop = Math.abs(Math.sin(t * 9 + i * 2)) * .28;
      R3.egg(x, 1.0 + hop, z, .6, .62, .95, '#5e4438'); R3.egg(x, 1.45 + hop, z + .55, .5, .48, .42, '#4a342c'); R3.egg(x, 1.2 + hop, z + 1.0, .3, .32, .34, '#3a2a24');
      for (const s of [-1, 1]) { R3.tube([[x + s * .25, 1.45 + hop, z + 1.0, .09], [x + s * .7, 1.55 + hop, z + 1.05, .07], [x + s * .72, 1.95 + hop, z + 1.1, .015]], '#f0e0c0', { sides: 5 }); R3.ball(x + s * .4, .1, z - .6, .28 + hop * .3, '#e8c890', { flat: true, alpha: .65 }); }
    }
    R3.spot(g.x, 0, .9, .32);
    cheetahModel(g.x, g.y, 0, g.run, { air: g.y > .15, duck: g.duck > 0, gold: g.dash > 0 });
    for (let k = 1; k < 5; k++) if (g.y <= 0) R3.ball(g.x + (hash2(k, Math.floor(t * 12)) - .5), .15 + k * .06, -1.6 - k * .5, .12 + k * .05, '#f0d098', { flat: true, alpha: .6 - k * .12 });
    R3.end();
    if (dust) for (let i = 0; i < 40; i++) { const x = ((hash2(i, 1) * W + t * (260 + i * 6)) % (W + 40)) - 20; ctx.fillStyle = 'rgba(255,225,170,' + (.25 + hash2(i, 2) * .3) + ')'; ctx.fillRect(x, hash2(i, 3) * H, 6 + hash2(i, 4) * 16, 1.5); }
    speedLines(g.dash > 0 ? 1 : clamp((g.speed - 26) / 14, 0, .6), t);
  }
};
