/* =====================================================================
   26b  THE FIVE GAMES (river, ice and desert)
   ===================================================================== */

/* ---------------- Forest: Salmon Run ---------------- */
GAMES[2] = {
  name: 'Salmon Run', animal: 'bear', skin: 'salmon', time: 60, goals: [80, 180, 300], unit: 'salmon',
  how: 'Swipe fish out of the stream. Red salmon are worth 2, golden 3. Catch 8 in a row for a FEEDING FRENZY. Missed swipes and old boots break your streak; logs and pufferfish hurt.',
  keys: 'Left and right to move, Space to swipe', touch: 'Drag to move, tap to swipe',
  start() { return { x: 0, swipe: 0, cool: 0, stun: 0, fish: [], next: .4, n: 0, frenzy: 0, splash: [], stage: -1, flow: 0 }; },
  meter: g => g.frenzy > 0 ? { label: 'FRENZY! x2', value: g.frenzy / 7, color: '#ff8a2a', full: true } : { label: 'Streak ' + MINI.combo + '/8', value: MINI.combo / 8, color: '#5ce8ff' },
  update(g, dt) {
    let ix = axis('left', 'right');
    if (Finger.down) ix = clamp(((Finger.x - W / 2) / 34 - g.x) * 1.4, -1, 1);
    g.stun = Math.max(0, g.stun - dt); g.cool = Math.max(0, g.cool - dt); g.swipe = Math.max(0, g.swipe - dt / .34); g.frenzy = Math.max(0, g.frenzy - dt);
    if (g.stun <= 0) g.x = clamp(g.x + ix * 10.5 * dt, -5.6, 5.6);
    const st = newStage(g, ['', 'WHITE WATER', 'MOONLIT RUN']);
    g.flow += dt * (6.5 + st * 1.6);
    g.next -= dt;
    if (g.next <= 0) {
      const i = g.n++, h = k => hash2(i, k), p = h(1);
      let kind = p < .09 ? 'log' : p < .16 ? 'puff' : p < .23 ? 'boot' : p < .31 && i > 4 ? 'gold' : p < .54 ? 'red' : 'pink';
      if (g.frenzy > 0 && (kind === 'log' || kind === 'puff' || kind === 'boot')) kind = 'red';
      const leap = kind !== 'log' && kind !== 'boot' && h(4) < .28 + st * .08;
      g.fish.push({ kind, z: 21, x: (h(2) - .5) * 10.4, base: (h(2) - .5) * 10.4, leap, seed: h(6) * TAU, v: (6.4 + st * 1.7 + h(3) * 1.8) * ({ gold: 1.5, log: .8, boot: .85 }[kind] || 1) });
      g.next = (g.frenzy > 0 ? .36 : .72 - st * .11) * (.7 + h(5) * .6);
    }
    for (const f of g.fish) {
      f.z -= f.v * dt;
      if (f.kind === 'red') f.x = clamp(f.base + Math.sin(f.z * .55 + f.seed) * 1.8, -5.6, 5.6);
      else if (f.kind === 'gold') f.x = clamp(f.base + Math.sin(f.z * .4 + f.seed) * 2.6, -5.6, 5.6);
      else if (st === 1) f.x = clamp(f.base + Math.sin(f.z * .35 + f.seed) * .8, -5.6, 5.6);
      f.y = f.leap && f.z < 11 && f.z > .5 ? Math.sin((11 - f.z) / 10.5 * Math.PI) * 2.6 : .12;
    }
    if (actionKey() || (Finger.tapped && g.tapWait <= 0) || Finger.extra) g.want = .18;
    g.tapWait = Math.max(0, (g.tapWait || 0) - dt);
    g.want = Math.max(0, (g.want || 0) - dt);
    if (g.want > 0 && g.cool <= 0 && g.stun <= 0) {
      g.want = 0; g.swipe = 1; g.cool = g.frenzy > 0 ? .2 : .42; g.live = .16; g.got = 0; Sound.play('jump');
    }
    if (g.live > 0) {                                            // the paw stays dangerous for a moment
      g.live -= dt;
      const reach = g.frenzy > 0 ? 2.1 : 1.3;
      for (const f of g.fish) {
        if (f.kind === 'log' || f.done || Math.abs(f.x - g.x) > reach || f.z > 4.1 || f.z < .2) continue;
        f.done = true; g.got++;
        g.splash.push({ x: f.x, z: f.z, t: 0, y: f.y });
        if (f.kind === 'boot') { g.stun = .9; MINI.combo = 0; miniPop('Old boot!', W / 2, 150, '#c8a070'); Sound.play('deny'); continue; }
        if (f.kind === 'puff') { miniHurt(); continue; }
        MINI.combo++;
        const n = ({ pink: 1, red: 2, gold: 3 }[f.kind] + (f.y > .8 ? 1 : 0)) * (g.frenzy > 0 ? 2 : 1);
        miniScore(n, W / 2 + (f.x - g.x) * 30, 150 - f.y * 22, f.y > .8 ? '#9dff8a' : undefined);
        if (MINI.combo >= 8 && g.frenzy <= 0) { g.frenzy = 5.5; MINI.combo = 0; miniShout('FEEDING FRENZY!', '#ff8a2a'); Sound.play('star'); }
      }
      if (g.live <= 0 && !g.got) MINI.combo = 0;
    }
    for (const f of g.fish) if (f.kind === 'log' && !f.done && f.z < 1.2 && f.z > -.2 && Math.abs(f.x - g.x) < 2.1) { f.done = true; miniHurt(); }
    for (const s of g.splash) s.t += dt;
    g.splash = g.splash.filter(s => s.t < .55);
    g.fish = g.fish.filter(f => f.z > -5 && !(f.done && f.kind !== 'log'));
  },
  draw(g, t) {
    const st = Math.max(0, g.stage), night = st === 2;
    const fog = night ? '#2c3a66' : '#bfe4e0';
    skyFill(night ? '#10163a' : '#62aee8', night ? '#223060' : '#a8d8ee', fog);
    if (night) { disc(ctx, W * .2, 34, 13, 13, '#f4f4d8'); for (let i = 0; i < 40; i++) { ctx.fillStyle = 'rgba(255,255,255,' + (.3 + hash2(i, 9) * .6) + ')'; ctx.fillRect(hash2(i, 1) * W, hash2(i, 2) * 90, 1.5, 1.5); } }
    miniRidge(H * .32, 40, night ? '#26345c' : '#8ab8c4', 0, 3); miniRidge(H * .34, 22, night ? '#1c3040' : '#5a9a88', 40, 6);
    R3.begin({ x: g.x * .35, y: 7.6, z: -8.2, pitch: .5, f: 300, h: H * .38 }, fog, 26, 48);
    const water = night ? ['#1f4670', '#23507c'] : st ? ['#3f9ab4', '#48a6be'] : ['#3fa6c4', '#4ab0cc'];
    for (let i = -3; i < 22; i++) {
      const z = i * 2.2, k = Math.floor(i + g.flow / 2.2), shift = g.flow % 2.2;
      R3.face([[-6.8, 0, z - shift], [6.8, 0, z - shift], [6.8, 0, z + 2.2 - shift], [-6.8, 0, z + 2.2 - shift]], water[k & 1], { floor: true });
      for (const s of [-1, 1]) {
        R3.face([[s * 6.8, .05, z - shift], [s * 30, .5, z - shift], [s * 30, .5, z + 2.2 - shift], [s * 6.8, .05, z + 2.2 - shift]], night ? '#24483a' : k & 1 ? '#58a84a' : '#62b251', { floor: true });
        R3.lump(s * (7 + hash2(k, s + 2) * .7), -.2, z - shift, .55 + hash2(k, s + 4) * .5, k * 3 + s, night ? '#4a5470' : '#96a09a', .7);
        if (hash2(k, s + 7) > .45) treeModel(s * (9 + hash2(k, s + 11) * 5), .1, z - shift, 1 + hash2(k, 3) * .8, 'pine', k * 5 + s);
        if (hash2(k, s + 17) > .6) tuft3(s * 7.8, .1, z - shift + 1, night ? '#3a6a50' : '#7ac860', 1.6);
      }
      for (let j = 0; j < 3; j++) { const x = (hash2(k, j + 20) - .5) * 12, len = st === 1 ? 1.5 : .8; R3.face([[x - .5, .02, z - shift + j * .7], [x + .5, .02, z - shift + j * .7], [x + .2, .02, z - shift + j * .7 + len * .3], [x - .2, .02, z - shift + j * .7 + len * .3]], night ? '#4a78a8' : '#c8f0f4', { floor: true }); }
    }
    if (st === 1) for (let i = 0; i < 4; i++) { const z = ((i * 11 - g.flow) % 44 + 44) % 44 - 2, x = (hash2(i, 77) > .5 ? 1 : -1) * 6.2; R3.lump(x, -.3, z, 1, i + 40, '#788488'); for (let k = 0; k < 5; k++) R3.ball(x + (hash2(k, i) - .5) * 2, .2, z - 1 - k * .2, .22, '#eefcff', { flat: true, alpha: .8 }); }
    const reach = g.frenzy > 0 ? 2.1 : 1.3;
    R3.face([[g.x - reach, .03, .4], [g.x + reach, .03, .4], [g.x + reach, .03, 4], [g.x - reach, .03, 4]], g.frenzy > 0 ? '#e8a860' : '#6ccce0', { floor: true, alpha: .4 });
    for (const f of g.fish) {
      if (f.y > .4) R3.spot(f.x, f.z, .7, .22, .04); else R3.spot(f.x, f.z, .9, .16, .04);
      if (f.kind === 'log') { R3.tube([[f.x - 1.7, .25, f.z, .42], [f.x - .5, .3, f.z + .15, .46], [f.x + .7, .25, f.z - .1, .44], [f.x + 1.7, .25, f.z, .4]], (i, k) => k % 3 ? '#7a5030' : '#5c3a22', { sides: 9 }); R3.tube([[f.x + .3, .5, f.z, .14], [f.x + .6, 1.1, f.z, .05]], '#6a4428', { sides: 5 }); for (const s of [-1, 1]) R3.ball(f.x + s * 1.74, .25, f.z, .28, '#d8a870', { flat: true, bias: -.3 }); }
      else if (f.kind === 'boot') { R3.tube([[f.x, .9, f.z + .1, .24], [f.x, .35, f.z + .1, .27], [f.x, .24, f.z - .25, .26], [f.x, .2, f.z - .65, .2]], '#7a5436', { sides: 8 }); R3.tube([[f.x, .95, f.z + .1, .28], [f.x, .82, f.z + .1, .28]], '#4a3020', { sides: 8 }); }
      else {
        const air = f.y > .4, size = f.y;
        fishModel(f.x, size + (air ? 0 : .08), f.z, f.kind, t, air ? Math.cos((11 - f.z) / 10.5 * Math.PI) * .8 : 0);
        if (!air) for (let k = 1; k < 4; k++) R3.face([[f.x - .2 - k * .22, .05, f.z + .5 + k * .5], [f.x - .1 - k * .2, .05, f.z + .45 + k * .5], [f.x, .05, f.z + .2 + k * .3]], '#d8f8fc', { floor: true });
        if (f.kind === 'gold') for (let k = 0; k < 4; k++) { const a = t * 5 + k * 1.57; R3.ball(f.x + Math.cos(a) * .7, f.y + .3 + Math.sin(a * 1.7) * .3, f.z + Math.sin(a) * .7, .08, '#fff6b0', { flat: true }); }
      }
    }
    for (const s of g.splash) for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; R3.ball(s.x + Math.cos(a) * s.t * 3.4, Math.max(0, s.y + s.t * 6 - s.t * s.t * 16) + Math.sin(a * 3) * .2, s.z + Math.sin(a) * s.t * 2, .15 * (1 - s.t), '#f0feff', { flat: true }); }
    for (let k = 0; k < 9; k++) { const a = k / 9 * TAU + t * 2; R3.ball(g.x + Math.cos(a) * 1.3, .06, -.1 + Math.sin(a) * .9, .17 + Math.sin(t * 6 + k) * .05, '#e0fafc', { flat: true, alpha: .65 }); }
    bearModel(g.x, t, g.swipe, g.frenzy > 0);
    if (g.stun > 0) for (let k = 0; k < 3; k++) R3.ball(g.x + Math.cos(t * 9 + k * 2.1) * .8, 2.7, Math.sin(t * 9 + k * 2.1) * .5, .13, '#ffe45c', { flat: true, bias: -2 });
    if (night) for (let k = 0; k < 22; k++) R3.ball((hash2(k, 4) - .5) * 26 + Math.sin(t + k) * .6, 1 + hash2(k, 5) * 3, hash2(k, 6) * 26, .07, '#eaff7a', { flat: true, alpha: .5 + .5 * Math.sin(t * 4 + k) });
    R3.end();
    if (g.frenzy > 0) speedLines(.45, t);
  }
};

/* ---------------- Antarctica: Ice Chute ---------------- */
const chuteBend = z => Math.sin(z * .028) * 5 + Math.sin(z * .013 + 1) * 3.5;
GAMES[3] = {
  name: 'Ice Chute', animal: 'penguin', skin: 'tuxedo', time: 60, goals: [90, 200, 320], unit: 'fish',
  how: 'Belly-slide down the chute. Arrows pads boost you and double your fish. Hop crevasses and snowballs, hit ramps and press again in the air to flip for bonus fish.',
  keys: 'Left and right to steer, Space to hop, Space in the air to flip', touch: 'Drag to steer, tap to hop, tap in the air to flip',
  start() { return { x: 0, y: 0, vx: 0, vy: 0, z: 0, next: 30, things: [], fish: [], boost: 0, flip: 0, flips: 0, air: false, stage: -1, n: 0 }; },
  meter: g => g.boost > 0 ? { label: 'BOOST! fish x2', value: g.boost / 2.5, color: '#5ce8ff', full: true } : { label: 'Speed ' + Math.round((g.speed || 18) * 3) + ' km/h', value: ((g.speed || 18) - 16) / 24, color: '#ffd23f' },
  update(g, dt) {
    let ix = axis('left', 'right'), hop = actionKey();
    if (Finger.down) ix = clamp(((Finger.x - W / 2) / 40 - g.x) * 1.2, -1, 1);
    if (!Finger.down && g.touching && Math.hypot(Finger.x - Finger.sx, Finger.y - Finger.sy) < 14 && MINI.clock - g.downAt < .25) hop = true;
    if (Finger.down && !g.touching) g.downAt = MINI.clock;
    g.touching = Finger.down;
    if (Finger.extra) hop = true;
    const st = newStage(g, ['', 'THE BLUE CAVE', 'ORCA WATERS']);
    g.vx += (ix * 12 - g.vx) * Math.min(1, dt * (g.air ? 2.5 : 6));
    g.x = clamp(g.x + g.vx * dt, -4.6, 4.6);
    g.boost = Math.max(0, g.boost - dt);
    const speed = Math.min(31, 18 + MINI.clock * .22) * (g.boost > 0 ? 1.55 : 1); g.z += speed * dt; g.speed = speed;
    if (hop) {
      if (!g.air) { g.air = true; g.vy = 9.5; Sound.play('jump'); }
      else if (g.flip <= 0 && g.y > .6) { g.flip = .001; Sound.play('possess'); }
    }
    if (g.flip > 0 && g.flip < 1) g.flip = Math.min(1, g.flip + dt / .5);
    if (g.flip >= 1 && g.air) { g.flips++; g.flip = 0; }
    if (g.air) {
      g.vy -= 26 * dt; g.y += g.vy * dt;
      if (g.y <= 0) {
        g.y = 0; g.air = false;
        if (g.flip > 0 && g.flip < .8) { g.flips = 0; miniHurt(); miniPop('Belly flop!', W / 2, 150, '#ff8a8a'); }
        else { if (g.flip >= .8) g.flips++; if (g.flips) { miniScore(5 * g.flips * g.flips, W / 2, 130, '#9dff8a'); miniShout(g.flips > 1 ? 'DOUBLE FLIP!' : 'FLIP!', '#9dff8a'); } g.flips = 0; }
        g.flip = 0;
      }
    }
    while (g.next < g.z + 120) {
      const i = g.n++, h = k => hash2(i, k), z = g.next, lane = (h(1) - .5) * 8, p = h(2), stage = Math.min(2, Math.floor(i / 22));
      const add = (kind, x, dz, more) => g.things.push(Object.assign({ kind, x, z: z + (dz || 0), hit: false }, more));
      if (i % 7 === 3) { add('ramp', lane * .5); for (let k = 0; k < 4; k++) g.fish.push({ x: lane * .5, z: z + 5 + k * 3.4, y: 2.2 + Math.sin((k + .5) / 4 * Math.PI) * 1.6, gold: k === 2 }); }
      else {
        if (i % 9 === 5) add('pad', lane * .6);
        else if (i % 8 === 6 && i > 7) add('crevasse', 0);
        else if (stage === 2 && i % 6 === 1) add('orca', p > .5 ? -1.8 : 1.8, 0, { go: 0 });
        else if (p < .24 && i > 3) add('roller', lane, 0, { v: 6 + h(3) * 5 });
        else if (p < .42 && i > 10) add('spinner', (h(4) - .5) * 3, 0, { spin: (h(5) > .5 ? 1 : -1) * (1.8 + stage * .5) });
        else { const what = stage === 1 ? 'spike' : p < .7 ? 'snowman' : 'seal'; add(what, lane, 0); if (i > 4) add(what, lane > 0 ? lane - 4.4 - h(6) : lane + 4.4 + h(6), stage ? 0 : 6); }
        const fx = (h(7) - .5) * 8;
        for (let k = 0; k < 5; k++) g.fish.push({ x: clamp(fx + Math.sin(k * .8 + i) * 1.4, -4.3, 4.3), z: z + 4 + k * 1.9, y: .45, gold: h(8) > .86 && k === 4 });
      }
      g.next += Math.max(13, 18 - stage * 2) + h(9) * 5;
    }
    for (const f of g.fish) if (!f.got && Math.abs(f.z - g.z) < 1.2 && Math.abs(f.x - g.x) < 1.15 && Math.abs(f.y - .45 - g.y) < 1.3) { f.got = true; miniScore((f.gold ? 5 : 1) * (g.boost > 0 ? 2 : 1), W / 2 + (f.x - g.x) * 30, 150, f.gold ? '#ffd23f' : undefined); }
    for (const o of g.things) {
      const dz = o.z - g.z;
      if (o.kind === 'roller' && dz < 45) o.z -= o.v * dt;
      if (o.kind === 'orca' && dz < 26) o.go += dt * speed / 24;
      if (o.hit) continue;
      let hit = false;
      if (o.kind === 'spinner') { if (Math.abs(dz) < 1.6) { const a = MINI.clock * o.spin, px = g.x - o.x; for (let u = -3.2; u <= 3.2; u += .4) if (Math.hypot(u * Math.cos(a) - px, u * Math.sin(a) - (g.z - o.z)) < .6) hit = g.y < .9; } }
      else if (Math.abs(dz) < (o.kind === 'crevasse' ? 1.5 : 1)) {
        const near = Math.abs(o.x - g.x);
        if (o.kind === 'pad') { if (near < 1.5 && g.y < .3) { o.hit = true; g.boost = 2.5; miniShout('BOOST!', '#5ce8ff'); Sound.play('star'); } }
        else if (o.kind === 'ramp') { if (near < 1.9 && g.y < .5) { o.hit = true; g.air = true; g.vy = 13.5; g.y = .5; Sound.play('jump'); } }
        else if (o.kind === 'crevasse') hit = g.y < .3;
        else if (o.kind === 'orca') { const u = (o.go - .25) / .9; hit = u > 0 && u <= 1.1 && Math.abs(g.x - (o.x + Math.sign(o.x) * (1 - u) * 3)) < 1.6 && Math.abs(Math.sin(clamp(u, 0, 1) * Math.PI) * 2.3 - .3 - (g.y + .35)) < 1.1; }
        else hit = near < 1.0 && g.y < (o.kind === 'seal' ? .55 : 1.4);
      }
      if (hit) { o.hit = true; if (miniHurt()) g.boost = 0; }
    }
    g.things = g.things.filter(o => o.z > g.z - 8); g.fish = g.fish.filter(f => !f.got && f.z > g.z - 4);
  },
  draw(g, t) {
    const st = Math.max(0, g.stage), cave = st === 1, dusk = st === 2;
    const fog = cave ? '#173a68' : dusk ? '#e8b0c8' : '#dcf0ff';
    skyFill(cave ? '#08142e' : dusk ? '#3a3478' : '#4a94e0', cave ? '#0e2448' : dusk ? '#9a70b0' : '#9cc8f4', fog);
    if (!cave) { if (dusk) for (let i = 0; i < 3; i++) { ctx.fillStyle = 'rgba(120,255,190,.16)'; ctx.beginPath(); ctx.moveTo(-OX, 40 + i * 14); for (let x = -OX; x <= W + OX; x += 20) ctx.lineTo(x, 34 + i * 16 + Math.sin(x * .02 + t + i) * 12); for (let x = W + OX; x >= -OX; x -= 20) ctx.lineTo(x, 52 + i * 16 + Math.sin(x * .02 + t + i) * 12); ctx.fill(); } miniRidge(H * .43, 50, dusk ? '#c89ac8' : '#c4e0fa', g.z * .15, 2); miniRidge(H * .46, 28, dusk ? '#9a7ab8' : '#9cc4ec', g.z * .3, 9); }
    const bend = z => chuteBend(g.z + z) - chuteBend(g.z), here = g.x;
    R3.begin({ x: here * .7, y: 4.4 + g.y * .45, z: -6.8, pitch: .27, f: 285, h: H * .43 }, fog, 42, 100);
    const off = g.z % 3;
    for (let i = -3; i < 34; i++) {
      const z0 = i * 3 - off, z1 = z0 + 3, k = Math.floor((g.z + z0) / 3 + .5), a = bend(z0), b = bend(z1);
      const floor = cave ? ['#4a86c8', '#4280c0'] : ['#e6f6ff', '#d4ecfc'];
      R3.face([[a - 5.4, 0, z0], [a + 5.4, 0, z0], [b + 5.4, 0, z1], [b - 5.4, 0, z1]], floor[k & 1], { floor: true });
      for (const s of [-1, 1]) {
        R3.face([[a + s * 5.4, 0, z0], [a + s * 7, 1.7, z0], [b + s * 7, 1.7, z1], [b + s * 5.4, 0, z1]], cave ? (k & 1 ? '#2a5490' : '#325e9c') : k & 1 ? '#a8d4f4' : '#bce0f8', { floor: false, bias: .6 });
        R3.face([[a + s * 7, 1.7, z0], [a + s * 22, 1.2, z0], [b + s * 22, 1.2, z1], [b + s * 7, 1.7, z1]], cave ? '#16305c' : '#f4fbff', { bias: 3 });
        if (hash2(k, s + 3) > .55) {
          const x = a + s * (8 + hash2(k, s + 5) * 5);
          if (cave) { R3.tube([[x, 1.4, z0, 1], [x, 3.5 + hash2(k, 6) * 3, z0, .05]], '#3a68a8', { sides: 6 }); R3.ball(a + s * 6.6, 2.2, z0, .2 + Math.sin(t * 3 + k) * .05, '#7af4ff', { flat: true }); }
          else R3.lump(x, 1.2, z0, 1 + hash2(k, 8) * 1.4, k * 7 + s, dusk ? '#c8c0e8' : '#d0e8fc', 1.3);
        }
      }
      if (cave && k % 7 === 0) for (let j = -3; j <= 3; j++) R3.tube([[a + j * 2, 9, z0, .5], [a + j * 2 + .1, 7 - hash2(k, j + 9) * 1.8, z0, .02]], '#4a7ab8', { sides: 5 });
      if (k % 5 === 0) R3.face([[a - 5.4, .01, z0], [a + 5.4, .01, z0], [a + 5.4, .01, z0 + .2], [a - 5.4, .01, z0 + .2]], cave ? '#7ab4ec' : '#a8d8f8', { floor: true });
    }
    for (const f of g.fish) {
      const z = f.z - g.z, x = f.x + bend(z), w = Math.sin(t * 8 + f.z) * .12, c = f.gold ? '#ffc422' : '#6a9ab8';
      R3.egg(x, f.y, z, .15, .2, .36, (i, k) => k < 2 || k > 6 ? (f.gold ? '#fff0a0' : '#dceef8') : c);
      R3.face([[x, f.y, z + .3], [x + w, f.y + .25, z + .62], [x + w, f.y - .25, z + .62]], c);
      if (f.gold) R3.ball(x, f.y, z, .55, '#fff2a0', { flat: true, alpha: .35 });
    }
    for (const o of g.things) {
      const z = o.z - g.z, x = o.x + bend(z);
      if (z < (o.kind === 'crevasse' || o.kind === 'pad' || o.kind === 'ramp' ? -5 : -1.8)) continue;
      if (o.kind === 'pad') { for (let k = 0; k < 3; k++) { const zz = z - 1.4 + k * 1.1, lit = (Math.floor(t * 8) - k) % 3 === 0; R3.face([[x - 1.3, .03, zz], [x, .03, zz + 1], [x + 1.3, .03, zz], [x, .03, zz + .5]], lit ? '#e8ffff' : '#22c8f0', { floor: true }); } }
      else if (o.kind === 'ramp') { R3.face([[x - 1.8, .02, z - 1.6], [x + 1.8, .02, z - 1.6], [x + 1.8, 1.1, z + .8], [x - 1.8, 1.1, z + .8]], '#8accf8', { bias: -.3 }); for (const s of [-1, 1]) R3.face([[x + s * 1.8, 0, z - 1.6], [x + s * 1.8, 1.1, z + .8], [x + s * 1.8, 0, z + .8]], '#4a90d0'); R3.face([[x - 1.8, .96, z + .5], [x + 1.8, .96, z + .5], [x + 1.8, 1.14, z + .85], [x - 1.8, 1.14, z + .85]], '#ff5c74', { bias: -.5 }); }
      else if (o.kind === 'crevasse') {
        const a = bend(z);
        R3.face([[a - 7, .03, z - 1.3], [a + 7, .03, z - 1.3], [a + 7, .03, z + 1.3], [a - 7, .03, z + 1.3]], '#06204a', { floor: true });
        R3.face([[a - 7, .04, z + .6], [a + 7, .04, z + .6], [a + 7, .04, z + 1.3], [a - 7, .04, z + 1.3]], '#2a68b0', { floor: true });
        for (let j = -5; j <= 5; j += 2) R3.face([[a + j, .05, z - 1.3], [a + j + .5, .05, z - .7], [a + j + 1, .05, z - 1.3]], '#eefaff', { floor: true });
        for (const s of [-1, 1]) { R3.tube([[a + s * 5, 0, z - 1.6, .1], [a + s * 5, 1.5, z - 1.6, .08]], '#6a4428', { sides: 5 }); R3.face([[a + s * 5, 1.5, z - 1.6], [a + s * 4, 1.25, z - 1.6], [a + s * 5, 1, z - 1.6]], '#ff4560'); }
      }
      else if (o.kind === 'snowman') { R3.spot(x, z, 1.1, .2); R3.egg(x, .55, z, .7, .62, .7, '#f6fbff'); R3.egg(x, 1.35, z, .5, .46, .5, '#f6fbff'); R3.egg(x, 1.95, z, .34, .32, .34, '#f6fbff'); R3.tube([[x, 1.95, z - .3, .08], [x, 1.93, z - .72, .006]], '#ff8a2a', { sides: 5 }); for (const s of [-1, 1]) { R3.ball(x + s * .12, 2.06, z - .32, .06, '#1a1420', { flat: true, bias: -.5 }); R3.tube([[x + s * .45, 1.4, z, .05], [x + s * 1.1, 1.9, z, .03]], '#6a4428', { sides: 4 }); } R3.tube([[x, 1.72, z, .42], [x, 1.62, z, .46]], '#e83a5a', { sides: 9 }); }
      else if (o.kind === 'seal') { R3.spot(x, z, 1.3, .2); R3.tube([[x + 1.1, .15, z + .2, .08], [x + .6, .35, z, .36], [x - .2, .5, z, .5], [x - .65, .75, z - .1, .34]], '#8a94a8', { sides: 9 }); R3.egg(x - .8, 1.02, z - .2, .38, .36, .4, '#98a2b6'); R3.ball(x - .8, .94, z - .58, .14, '#c8ced8', { flat: true }); eye3(x - .95, 1.14, z - .52, .075); eye3(x - .65, 1.14, z - .52, .075); for (const s of [-1, 1]) R3.tube([[x - .3, .3, z + s * .4, .14, .06], [x - .6, .05, z + s * .85, .03, .02]], '#747e94', { sides: 5 }); }
      else if (o.kind === 'spike') { R3.spot(x, z, 1.1, .25); for (const [dx, h, r] of [[0, 2.3, .6], [-.6, 1.3, .4], [.55, 1.6, .42]]) R3.tube([[x + dx, 0, z, r], [x + dx * 1.3, h, z, .02]], (i, k) => k % 2 ? '#7ac8f8' : '#b8ecff', { sides: 6 }); }
      else if (o.kind === 'roller') { R3.spot(x, z, 1.1, .25); R3.egg(x, .9, z, .9, .9, .9, (i, k) => (i * 3 + k + Math.floor(t * 14)) % 5 === 0 ? '#b8d8f0' : '#f8fdff'); for (let k = 1; k < 4; k++) R3.ball(x + Math.sin(k * 9 + t * 20) * .5, .2, z + k * .8, .25 - k * .05, '#ffffff', { flat: true, alpha: .7 }); }
      else if (o.kind === 'spinner') {
        const a = MINI.clock * o.spin, c = Math.cos(a), s = Math.sin(a);
        R3.tube([[x, 0, z, .42], [x, 1.1, z, .26]], '#5a6a8a', { sides: 8 });
        R3.tube([[x - c * 3.2, .6, z - s * 3.2, .26], [x, .65, z, .3], [x + c * 3.2, .6, z + s * 3.2, .26]], (i, k) => k % 2 ? '#ff5c74' : '#fff2f4', { sides: 8 });
        for (const e of [-1, 1]) R3.ball(x + c * 3.2 * e, .6, z + s * 3.2 * e, .42, '#7adcff');
      } else {                                                     // an orca leaps across the chute
        const a = bend(z);
        if (o.go <= .25) { R3.spot(x, z, 2.2, .2 + .2 * Math.sin(t * 20), .04); R3.face([[x + Math.sin(t * 4) - .1, 0, z], [x + Math.sin(t * 4), 1.1, z + .5], [x + Math.sin(t * 4) + .1, 0, z + .8]], '#141c30'); }
        else if (o.go < 1.6) {
          const u = (o.go - .25) / .9, side = Math.sign(o.x), cx = x + side * (1 - u) * 3, cy = Math.sin(clamp(u, 0, 1) * Math.PI) * 2.3 - .3;
          if (u <= 1.1) {
            R3.tube([[cx + side * 2.2, cy - (1 - 2 * u) * 1.2, z, .12], [cx + side * 1.2, cy - (1 - 2 * u) * .4, z, .7], [cx, cy, z, .95], [cx - side * 1.1, cy + (1 - 2 * u) * .3, z, .75], [cx - side * 1.9, cy + (1 - 2 * u) * .5, z, .2]], (i, k) => k === 0 || k === 10 || k === 1 ? '#f4f8ff' : '#141c30', { sides: 11 });
            R3.face([[cx - .3, cy + .8, z], [cx + side * .7, cy + 2, z], [cx + side * .6, cy + .7, z]], '#141c30');
            R3.egg(cx - side * 1.1, cy + .25, z - .65, .34, .16, .08, '#ffffff'); R3.ball(cx - side * 1.45, cy + .1, z - .7, .08, '#ffffff', { flat: true, bias: -1 });
          }
          for (let k = 0; k < 8; k++) R3.ball(a + side * 4.5 + Math.cos(k) * u, Math.max(0, Math.sin(k * 2) + 1) * (1 - u) * 2, z + Math.sin(k) * u, .2, '#d8f4ff', { flat: true, alpha: Math.max(0, 1 - u) });
        }
      }
    }
    R3.spot(g.x, 0, .9 / (1 + g.y * .25), .28);
    penguinModel(g.x, g.y, 0, g.vx * .022, t, g.air, g.flip * TAU);
    if (!g.air) for (let k = 1; k < 7; k++) R3.ball(g.x - g.vx * k * .025 + (hash2(k, Math.floor(t * 15)) - .5) * .8, .12, -1 - k * .42, .1 + k * .025, '#ffffff', { flat: true, alpha: .8 - k * .11 });
    R3.end();
    if (!cave) for (let i = 0; i < 30; i++) { ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fillRect((hash2(i, 1) * W + Math.sin(t + i) * 9) % W, (hash2(i, 2) * H + t * (30 + i)) % H, 1.5, 1.5); }
    speedLines(g.boost > 0 ? 1 : clamp((g.speed - 25) / 14, 0, .55), t);
  }
};

/* ---------------- Desert: Serpent Feast ---------------- */
const PIT = 13;
GAMES[4] = {
  name: 'Serpent Feast', animal: 'snake', skin: 'serpent', time: 75, goals: [70, 180, 320], unit: 'points', dash: 'DASH',
  how: 'Eat quickly to build a chain up to x5. Catch the golden scarab, and eat a red chili to smash cacti and hunt scorpions. Dodge your tail, rolling tumbleweeds and the sandworm.',
  keys: 'Arrow keys to slither, Z to dash', touch: 'Drag to slither, DASH button to lunge',
  start() {
    const g = { x: 0, z: -4, dir: Math.PI / 2, want: Math.PI / 2, path: [], len: 9, items: [], cacti: [], scorps: [], weeds: [], worms: [], sand: [], chain: 0, chainT: 0, hot: 0, stam: 1, dashT: 0, stage: -1, n: 0, weedT: 9, wormT: 4, goldT: 8, chiliT: 12 };
    for (let k = 0; k < 90; k++) g.path.push([0, -4 - k * .16]);
    for (const [x, z] of [[-7, 4], [6, 6], [-6, -6], [8, -4], [0, 8]]) g.cacti.push({ x, z, r: .8 });
    g.sand.push({ x: -5, z: 1, r: 2.3 }, { x: 6, z: -8, r: 2 });
    for (let k = 0; k < 3; k++) GAMES[4].spawn(g, 'beetle');
    return g;
  },
  spawn(g, kind) {
    for (let tries = 0; tries < 30; tries++) {
      const i = g.n++, x = (hash2(i, 1) - .5) * (PIT * 2 - 3), z = (hash2(i, 2) - .5) * (PIT * 2 - 3);
      if (Math.hypot(x - g.x, z - g.z) < 5 || g.cacti.some(c => Math.hypot(c.x - x, c.z - z) < 1.8)) continue;
      g.items.push({ kind, x, z, life: kind === 'gold' ? 7 : kind === 'chili' ? 9 : 99, a: hash2(i, 3) * TAU });
      return;
    }
  },
  meter: g => g.hot > 0 ? { label: 'ON FIRE!', value: g.hot / 6, color: '#ff5a2a', full: true } : { label: 'Chain x' + Math.max(1, g.chain) + (g.stam >= .45 ? '   dash ready' : ''), value: g.chain ? g.chainT / 4 : g.stam, color: g.chain ? '#ffd23f' : '#9dff8a' },
  update(g, dt) {
    const ax = axis('left', 'right'), az = axis('downk', 'up');
    if (ax || az) g.want = Math.atan2(az, ax);
    if (Finger.down && Math.hypot(Finger.sx - DASH_AT[0], Finger.sy - DASH_AT[1]) > 34) {
      const dx = Finger.x - Finger.sx, dy = Finger.y - Finger.sy, d = Math.hypot(dx, dy);
      if (d > 12) { g.want = Math.atan2(-dy, dx); if (d > 40) { Finger.sx = Finger.x - dx / d * 40; Finger.sy = Finger.y - dy / d * 40; } }
    }
    const st = newStage(g, ['', 'SCORPION DUSK', 'THE WORM WAKES']);
    g.hot = Math.max(0, g.hot - dt); g.dashT = Math.max(0, g.dashT - dt); g.stam = Math.min(1, g.stam + dt * .22);
    if (dashPressed() && g.stam >= .45) { g.stam -= .45; g.dashT = .5; Sound.play('jump'); }
    const turn = Math.atan2(Math.sin(g.want - g.dir), Math.cos(g.want - g.dir)), rate = (g.dashT > 0 ? 3.4 : 5) * dt;
    g.dir += clamp(turn, -rate, rate);
    const slow = g.hot <= 0 && g.sand.some(s => Math.hypot(s.x - g.x, s.z - g.z) < s.r);
    const speed = (6.4 + st * .9 + g.len * .03) * (g.dashT > 0 ? 2 : 1) * (g.hot > 0 ? 1.35 : 1) * (slow ? .55 : 1);
    g.x += Math.cos(g.dir) * speed * dt; g.z += Math.sin(g.dir) * speed * dt;
    if (Math.abs(g.x) > PIT || Math.abs(g.z) > PIT) {                // the wall: bounce back in
      g.x = clamp(g.x, -PIT, PIT); g.z = clamp(g.z, -PIT, PIT);
      miniHurt(); g.dir = g.want = Math.atan2(-g.z, -g.x);
    }
    const last = g.path[0];
    if (Math.hypot(g.x - last[0], g.z - last[1]) >= .16) { g.path.unshift([g.x, g.z]); g.path.length = Math.min(g.path.length, 400); }
    g.chainT = Math.max(0, g.chainT - dt); if (!g.chainT) g.chain = 0;
    const eat = (n, color) => { g.chain = Math.min(5, g.chain + 1); g.chainT = 4; miniScore(n * g.chain, W / 2, 120, color); g.len = Math.min(34, g.len + 1.4); };
    g.goldT -= dt; g.chiliT -= dt;
    if (g.goldT <= 0) { g.goldT = 11; GAMES[4].spawn(g, 'gold'); miniShout('GOLDEN SCARAB!', '#ffd23f'); }
    if (g.chiliT <= 0) { g.chiliT = 16; GAMES[4].spawn(g, 'chili'); }
    for (const it of g.items) {
      it.life -= dt;
      if (it.kind !== 'chili') {
        const near = Math.hypot(it.x - g.x, it.z - g.z), flee = it.kind === 'gold' ? near < 7 : near < 3 && st > 0;
        if (flee) it.a = Math.atan2(it.z - g.z, it.x - g.x) + Math.sin(MINI.clock * 3 + it.x) * .6; else it.a += Math.sin(MINI.clock * 1.3 + it.z) * dt * 2;
        const v = it.kind === 'gold' ? (flee ? 5.4 : 2) : flee ? 2.6 : 1.1;
        it.x += Math.cos(it.a) * v * dt; it.z += Math.sin(it.a) * v * dt;
        if (Math.abs(it.x) > PIT - 1) { it.x = clamp(it.x, 1 - PIT, PIT - 1); it.a = Math.PI - it.a; }
        if (Math.abs(it.z) > PIT - 1) { it.z = clamp(it.z, 1 - PIT, PIT - 1); it.a = -it.a; }
      }
      if (Math.hypot(it.x - g.x, it.z - g.z) < 1) {
        it.life = 0;
        if (it.kind === 'chili') { g.hot = 6; miniShout('CHILI FIRE!', '#ff5a2a'); Sound.play('star'); }
        else eat(it.kind === 'gold' ? 5 : 1, it.kind === 'gold' ? '#ffd23f' : undefined);
      }
    }
    g.items = g.items.filter(it => it.life > 0);
    while (g.items.filter(it => it.kind === 'beetle').length < 3) { const n = g.items.length; GAMES[4].spawn(g, 'beetle'); if (g.items.length === n) break; }
    // scorpions march their rounds
    const want = st === 0 ? 1 : st === 1 ? 3 : 4;
    while (g.scorps.length < want) { const i = g.n++, side = g.x > 0 ? -1 : 1; g.scorps.push({ x: side * (PIT - 1), z: (hash2(i, 5) - .5) * 18, a: side > 0 ? Math.PI : 0 }); }
    for (const s of g.scorps) {
      const near = Math.hypot(s.x - g.x, s.z - g.z);
      s.a += Math.sin(MINI.clock * .9 + s.z * .3) * dt;
      if (st > 0 && near < 6 && g.hot <= 0) { const to = Math.atan2(g.z - s.z, g.x - s.x); s.a += clamp(Math.atan2(Math.sin(to - s.a), Math.cos(to - s.a)), -dt, dt); }
      s.x += Math.cos(s.a) * 2 * dt; s.z += Math.sin(s.a) * 2 * dt;
      if (Math.abs(s.x) > PIT - 1) { s.x = clamp(s.x, 1 - PIT, PIT - 1); s.a = Math.PI - s.a; }
      if (Math.abs(s.z) > PIT - 1) { s.z = clamp(s.z, 1 - PIT, PIT - 1); s.a = -s.a; }
      if (near < .95) { if (g.hot > 0) { s.dead = true; eat(4, '#ff8a2a'); Sound.play('break'); } else if (miniHurt()) s.dead = true; }
    }
    g.scorps = g.scorps.filter(s => !s.dead);
    for (const c of g.cacti) {
      if (c.gone > 0) { c.gone -= dt; continue; }
      if (Math.hypot(c.x - g.x, c.z - g.z) < .66) {
        if (g.hot > 0) { c.gone = 14; eat(2, '#9dff8a'); Sound.play('break'); MINI.shake = .15; }
        else { miniHurt(); g.dir = g.want = Math.atan2(g.z - c.z, g.x - c.x); g.x = c.x + Math.cos(g.dir) * 1; g.z = c.z + Math.sin(g.dir) * 1; }
      }
    }
    g.weedT -= dt;
    if (g.weedT <= 0 && st > 0) { g.weedT = 3.5 - st * .6; const i = g.n++, s = hash2(i, 1) > .5 ? 1 : -1; g.weeds.push({ x: -s * (PIT + 2), z: clamp(g.z + (hash2(i, 2) - .5) * 9, -11, 11), v: s * (6 + hash2(i, 3) * 3) }); }
    for (const w of g.weeds) { w.x += w.v * dt; if (Math.hypot(w.x - g.x, w.z - g.z) < 1.2 && g.hot <= 0) miniHurt(); }
    g.weeds = g.weeds.filter(w => Math.abs(w.x) < PIT + 3);
    g.wormT -= dt;
    if (g.wormT <= 0 && st === 2) { g.wormT = 3.2; g.worms.push({ x: clamp(g.x + Math.cos(g.dir) * speed * .9, 1 - PIT, PIT - 1), z: clamp(g.z + Math.sin(g.dir) * speed * .9, 1 - PIT, PIT - 1), t: 0 }); }
    for (const w of g.worms) { w.t += dt; if (w.t > 1.2 && w.t < 1.9 && Math.hypot(w.x - g.x, w.z - g.z) < 1.65) miniHurt(); if (w.t > 1.2 && !w.boom) { w.boom = true; MINI.shake = .3; Sound.play('break'); } }
    g.worms = g.worms.filter(w => w.t < 2.2);
    // biting your own tail
    let gone = 0;
    for (let k = 1; k < g.path.length && gone < g.len * .55; k++) {
      gone += Math.hypot(g.path[k][0] - g.path[k - 1][0], g.path[k][1] - g.path[k - 1][1]);
      if (gone > 2.6 && g.hot <= 0 && Math.hypot(g.path[k][0] - g.x, g.path[k][1] - g.z) < .5) { miniHurt(); break; }
    }
  },
  draw(g, t) {
    const st = Math.max(0, g.stage);
    const fog = ['#f4dc9c', '#e89868', '#34406c'][st];
    skyFill(fog, fog, fog);
    R3.begin({ x: g.x * .45, y: 17, z: g.z * .5 - 13.5, pitch: .9, f: 330, h: H * .5 }, fog, 30, 62);
    const sand = [['#e8bc62', '#e2b45a'], ['#cf8a50', '#c88248'], ['#52548a', '#4c4e82']][st];
    R3.face([[-60, -.02, -60], [60, -.02, -60], [60, -.02, 60], [-60, -.02, 60]], hexShade(sand[0], -34), { floor: true });
    const cell = PIT * 2 / 8;
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const x = -PIT + i * cell, z = -PIT + j * cell; R3.face([[x, 0, z], [x + cell, 0, z], [x + cell, 0, z + cell], [x, 0, z + cell]], sand[(i + j) & 1], { floor: true }); }
    for (let i = 0; i < 50; i++) { const x = (hash2(i, 70) - .5) * PIT * 2, z = (hash2(i, 71) - .5) * PIT * 2; R3.face([[x - .8, .01, z], [x, .01, z + .2], [x + .8, .01, z], [x, .01, z + .06]], hexShade(sand[0], -22), { floor: true }); }
    for (let k = 0; k < 40; k++) {                                  // the sandstone wall round the pit
      const side = k % 4, u = -PIT + (Math.floor(k / 4) + .5) * PIT * 2 / 10, e = PIT + 1, x = side === 0 ? u : side === 1 ? u : side === 2 ? -e : e, z = side === 0 ? e : side === 1 ? -e : u;
      R3.lump(x, -.2, z, 1.35, k + 3, ['#b4784a', '#a06844', '#6a5878'][st], side === 1 ? .28 : .7);
      if (side !== 1 && k % 3 === 0) treeModel(x + Math.sign(x) * 2.5, 0, z + Math.sign(z) * 2.5, 1.2, 'cactus', k);
    }
    for (const s of g.sand) { for (const [r, c] of [[s.r, -30], [s.r * .66, -48], [s.r * .3, -66]]) { const pts = []; for (let k = 0; k < 14; k++) { const a = k / 14 * TAU + t * .5 * (1 - r / 3); pts.push([s.x + Math.cos(a) * r, .02 + (s.r - r) * .002, s.z + Math.sin(a) * r]); } R3.face(pts, hexShade(sand[0], c), { floor: true }); } }
    for (const c of g.cacti) { if (c.gone > 0) { R3.lump(c.x, 0, c.z, .35, 5, '#57ab5e', .4); continue; } treeModel(c.x, 0, c.z, .95, 'cactus', Math.floor(c.x * 7)); }
    for (const it of g.items) {
      const bob = Math.sin(t * 9 + it.x) * .05;
      R3.spot(it.x, it.z, .6, .25);
      if (it.kind === 'chili') { R3.tube([[it.x - .5, .5, it.z - .2, .03], [it.x - .2, .55, it.z, .26], [it.x + .25, .7, it.z + .05, .3], [it.x + .45, .9, it.z, .18]], '#e8262e', { sides: 8 }); R3.tube([[it.x + .45, .92, it.z, .12], [it.x + .6, 1.2, it.z, .04]], '#3f9a3a', { sides: 6 }); R3.ball(it.x, .7, it.z, .85 + Math.sin(t * 6) * .12, '#ff8a2a', { flat: true, alpha: .28 }); continue; }
      const gold = it.kind === 'gold', fx = Math.cos(it.a), fz = Math.sin(it.a);
      for (const s of [-1, 1]) for (let k = -1; k <= 1; k++) { const run = Math.sin(t * 20 + k * 2 + s) * .14; R3.tube([[it.x + fx * k * .2, .25, it.z + fz * k * .2, .05], [it.x - fz * s * .55 + fx * (k * .3 + run), .03, it.z + fx * s * .55 + fz * (k * .3 + run), .025]], '#3a2418', { sides: 4 }); }
      R3.tube([[it.x - fx * .42, .28, it.z - fz * .42, .08, .06], [it.x - fx * .2, .34 + bob, it.z - fz * .2, .34, .24], [it.x + fx * .14, .34 + bob, it.z + fz * .14, .3, .22], [it.x + fx * .3, .3, it.z + fz * .3, .16, .12]], (i, k) => k === 4 ? (gold ? '#c88a08' : '#0e4a44') : gold ? '#ffd23f' : '#1f9a86', { sides: 9 });
      R3.egg(it.x + fx * .45, .3, it.z + fz * .45, .15, .12, .15, gold ? '#e8a818' : '#14322e');
      if (gold) { R3.ball(it.x, .4, it.z, .8, '#fff2a0', { flat: true, alpha: .3 + .15 * Math.sin(t * 8) }); }
      if (gold && it.life < 2 && Math.floor(t * 8) % 2) R3.ball(it.x, 1.2, it.z, .15, '#ffffff', { flat: true });
    }
    for (const s of g.scorps) {
      const fx = Math.cos(s.a), fz = Math.sin(s.a), p = (f, side, y) => [s.x + fx * f - fz * side, y, s.z + fz * f + fx * side], red = '#c23a2a', dk = '#7a2018';
      R3.spot(s.x, s.z, 1, .25);
      R3.tube([[...p(-.45, 0, .32), .22, .17], [...p(0, 0, .36), .42, .25], [...p(.4, 0, .34), .34, .21], [...p(.65, 0, .3), .16, .12]], (i, k) => i === 1 && k % 3 === 0 ? dk : red, { sides: 9 });
      R3.tube([[...p(-.45, 0, .35), .17], [...p(-.95, 0, .55), .14], [...p(-1.15, 0, 1.05), .12], [...p(-.85, 0, 1.42), .11], [...p(-.4, 0, 1.35), .09]], (i) => i % 2 ? dk : red, { sides: 6 });
      R3.tube([[...p(-.4, 0, 1.35), .15], [...p(.02, 0, 1.0), .008]], '#ffd23f', { sides: 6 });
      for (const side of [-1, 1]) {
        const snap = Math.sin(t * 7 + s.x) * .1;
        R3.tube([[...p(.4, side * .25, .3), .1], [...p(.75, side * .75, .42), .09], [...p(1.1, side * .6, .36), .2, .14]], red, { sides: 6 });
        for (const j of [-1, 1]) R3.tube([[...p(1.15, side * .6 + j * .11, .36), .08], [...p(1.6, side * .6 + j * (.06 + snap), .34), .01]], dk, { sides: 5 });
        for (let k = 0; k < 3; k++) R3.tube([[...p(.2 - k * .28, side * .3, .3), .055], [...p(.25 - k * .42 + Math.sin(t * 14 + k * 2 + side) * .12, side * .9, .02), .025]], dk, { sides: 4 });
        eye3(...p(.66, side * .12, .44), .065);
      }
    }
    for (const w of g.weeds) { const spin = t * 9 * Math.sign(w.v); R3.spot(w.x, w.z, 1, .25); for (let k = 0; k < 7; k++) { const nodes = [], tilt = k * .9 + spin; for (let j = 0; j <= 8; j++) { const a = j / 8 * TAU; nodes.push([w.x + Math.cos(a + spin) * .95 * Math.cos(tilt * .3 + k), .95 + Math.sin(a + spin) * .95, w.z + Math.cos(a + spin) * .95 * Math.sin(tilt * .3 + k), .06]); } R3.tube(nodes, k % 2 ? '#8a6432' : '#b08a4a', { sides: 4, caps: false }); } }
    for (const w of g.worms) {
      if (w.t < 1.2) { const R = 1.9 * Math.min(1, w.t / .5), pts = []; for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; pts.push([w.x + Math.cos(a) * R, .04, w.z + Math.sin(a) * R]); } R3.face(pts, Math.floor(w.t * 10) % 2 ? '#d84a2a' : '#8a3a20', { floor: true, alpha: .65 }); for (let k = 0; k < 6; k++) R3.lump(w.x + (hash2(k, 1) - .5) * 2.4, -.2, w.z + (hash2(k, 2) - .5) * 2.4, .25 + w.t * .15, k + Math.floor(t * 12), hexShade(sand[0], -40), .6); }
      else {
        const h = Math.sin((w.t - 1.2) / 1 * Math.PI) * 3.6;
        R3.tube([[w.x, -.5, w.z, 1.35], [w.x, h * .35, w.z, 1.15], [w.x + .2, h * .7, w.z, 1.05], [w.x + .4, h, w.z - .2, 1.2]], (i, k) => k % 3 === 0 ? '#a85a6a' : i % 2 ? '#d87a7a' : '#c86a70', { sides: 11, caps: false });
        const top = []; for (let k = 0; k < 11; k++) { const a = k / 11 * TAU; top.push([w.x + .4 + Math.cos(a) * 1.0, h + .02, w.z - .2 + Math.sin(a) * 1.0]); }
        R3.face(top, '#3a0c18', { bias: -.4 });
        for (let k = 0; k < 11; k += 1) { const a = k / 11 * TAU; R3.tube([[w.x + .4 + Math.cos(a), h, w.z - .2 + Math.sin(a), .14], [w.x + .4 + Math.cos(a) * .55, h + .45, w.z - .2 + Math.sin(a) * .55, .01]], '#fff4dc', { sides: 4 }); }
      }
    }
    // the snake: one smooth body laid along the path it has travelled
    const nodes = [], step = .42; let acc = 0, at = [g.x, g.z];
    nodes.push(at.slice());
    for (let k = 0; k < g.path.length && nodes.length * step < g.len * .55 + 1; k++) {
      const p = g.path[k]; let d = Math.hypot(p[0] - at[0], p[1] - at[1]);
      while (acc + d >= step) { const u = (step - acc) / d; at = [at[0] + (p[0] - at[0]) * u, at[1] + (p[1] - at[1]) * u]; nodes.push(at.slice()); d = Math.hypot(p[0] - at[0], p[1] - at[1]); acc = 0; }
      acc += d; at = p.slice();
    }
    const hot = g.hot > 0, skin = hot ? '#e0662c' : '#6f8c34', mark = hot ? '#ffd23f' : '#3f5320', rim = hot ? '#fff0a0' : '#c9b860', n = nodes.length;
    const wave = nodes.map((p, i) => {                                // the body ripples sideways as it travels
      const a = nodes[Math.max(0, i - 1)], b = nodes[Math.min(n - 1, i + 1)], d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
      const sway = Math.sin(i * .85 - g.len - (g.x + g.z) * 1.6) * .24 * Math.min(1, i / 4);
      return [p[0] - (a[1] - b[1]) / d * sway, p[1] + (a[0] - b[0]) / d * sway];
    });
    const spine = wave.map((p, i) => { const r = .4 * Math.min(1, (n - i) / (n * .6) + .05) * (i < 2 ? .82 : 1); return [p[0], r * .82 + .02, p[1], r, r * .8]; });
    const scales = coatPaint(12, mixHex(skin, '#1c2408', .2), skin, '#e8dca4');
    if (n > 2) R3.tube(spine, (i, k) => { const m = i % 4; if (m < 2 && k >= 5 && k <= 6) return mark; if ((m === 0 && (k === 4 || k === 7)) || (m === 2 && k >= 5 && k <= 6)) return rim; return scales(i, k); }, { sides: 12, smooth: 2 });
    for (let i = 0; i < n; i += 2) R3.spot(wave[i][0], wave[i][1], .42, .18);
    const fx = Math.cos(g.dir), fz = Math.sin(g.dir), hp = (f, side, y) => [g.x + fx * f - fz * side, y, g.z + fz * f + fx * side];
    R3.tube([[...hp(-.2, 0, .36), .3, .26], [...hp(.2, 0, .44), .46, .28], [...hp(.55, 0, .42), .38, .23], [...hp(.9, 0, .38), .22, .15], [...hp(1.08, 0, .36), .1, .08]],
      (i, k) => i < 3 && k >= 5 && k <= 6 ? mark : scales(i, k), { sides: 12, smooth: 3 });
    for (const s of [-1, 1]) { const e = hp(.52, s * .29, .62); R3.ball(...e, .095, '#e0a21c', { flat: true, bias: -.6 }); R3.ball(e[0] + fx * .03, e[1] + .02, e[2] + fz * .03, .045, '#140c04', { flat: true, bias: -.8 }); }
    if (Math.floor(t * 5) % 3 === 0) { R3.tube([[...hp(1.05, 0, .46), .05], [...hp(1.5, 0, .42), .04]], '#e8305a', { sides: 4 }); for (const s of [-1, 1]) R3.tube([[...hp(1.5, 0, .42), .04], [...hp(1.82, s * .2, .42), .008]], '#e8305a', { sides: 4 }); }
    if (hot || g.dashT > 0) for (let i = 1; i < n; i += 2) R3.ball(nodes[i][0] + Math.sin(t * 20 + i) * .3, .7 + Math.abs(Math.sin(t * 13 + i)) * .6, nodes[i][1], .2, hot ? (i % 4 === 1 ? '#ffd23f' : '#ff5a2a') : '#fff6d0', { flat: true, alpha: .7 });
    R3.end();
    if (st === 2) { ctx.fillStyle = 'rgba(20,20,70,.14)'; fillScreen(); }
  }
};
