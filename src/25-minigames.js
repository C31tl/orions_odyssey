/* =====================================================================
   25  SIDE DETOURS: one 3D minigame per kingdom
   Optional. Reaching a goal earns relics; the last goal earns a costume.
   ===================================================================== */
const MINI = { b: 0, phase: 'intro', t: 0, clock: 0, score: 0, hearts: 3, g: null, last: 0, hurtT: 0, pops: [], won: [], paused: false };

const miniSave = b => (Save.mini || {})[b] || { best: 0, tier: 0 };
const miniUnlocked = b => levelUnlocked(b, 2);                 // the path opens once two levels are done
const miniRelics = () => [0, 1, 2, 3, 4].reduce((n, b) => n + miniSave(b).tier, 0);
const axis = (neg, pos) => (Keys.is(pos) ? 1 : 0) - (Keys.is(neg) ? 1 : 0);
const actionKey = () => Keys.pressed('jump') || Keys.pressed('attack') || Keys.pressed('ok') || Keys.pressed('up');

function miniPop(text_, x, y, color) { MINI.pops.push({ s: text_, x, y, t: 0, c: color || '#fff' }); }
function miniScore(n, x, y) { MINI.score += n; miniPop('+' + n, x, y, n > 1 ? '#ffd23f' : '#fff'); Sound.play(n > 1 ? 'star' : 'coin'); }
function miniHurt() {
  if (MINI.hurtT > 0) return;
  MINI.hearts--; MINI.hurtT = 1.2; Sound.play('hurt');
}

/* ---------- shared scenery ---------- */
function skyFill(top, low) {
  const g = ctx.createLinearGradient(0, 0, 0, H * .75); g.addColorStop(0, top); g.addColorStop(1, low);
  ctx.fillStyle = g; fillScreen();
}
function tree3(x, z, s, kind) {
  R3.spot(x, z, .9 * s, .25);
  if (kind === 'cactus') {
    R3.box(x, 1.2 * s, z, .45 * s, 2.4 * s, .45 * s, '#3f8a4d'); R3.box(x - .55 * s, 1.3 * s, z, .7 * s, .28 * s, .28 * s, '#3f8a4d');
    R3.box(x - .8 * s, 1.7 * s, z, .28 * s, .8 * s, .28 * s, '#57a85c'); R3.box(x + .5 * s, 1.0 * s, z, .6 * s, .25 * s, .25 * s, '#3f8a4d'); R3.box(x + .72 * s, 1.35 * s, z, .25 * s, .7 * s, .25 * s, '#57a85c');
    return;
  }
  R3.box(x, .7 * s, z, .35 * s, 1.4 * s, .35 * s, '#6b4226');
  if (kind === 'pine') for (let i = 0; i < 3; i++) R3.box(x, (1.4 + i * .7) * s, z, (1.7 - i * .45) * s, .75 * s, (1.7 - i * .45) * s, ['#1f5232', '#2a6b3f', '#38854d'][i], .5);
  else if (kind === 'acacia') { R3.box(x, 1.8 * s, z, .3 * s, 1 * s, .3 * s, '#6b4226'); R3.ball(x, 2.5 * s, z, 1.3 * s, '#7a9c32', { tall: .4 }); }
  else { R3.ball(x, 2 * s, z, .95 * s, kind === 'blossom' ? '#f48fb6' : '#43a04a'); R3.ball(x + .5 * s, 1.6 * s, z - .1, .6 * s, kind === 'blossom' ? '#ffb4d0' : '#55b350'); }
}
function cloud3(x, y, z, s) { for (const [dx, dy, r] of [[-1.3, 0, 1], [0, .4, 1.4], [1.4, 0, 1.1]]) R3.ball(x + dx * s, y + dy * s, z, r * s, '#ffffff', { tall: .7, alpha: .92 }); }
function ground3(color, stripe, travel, width) {
  const step = 4, off = travel % (step * 2);
  for (let i = -2; i < 22; i++) {
    const z0 = i * step - off, z1 = z0 + step;
    R3.face([[-width, 0, z0], [width, 0, z0], [width, 0, z1], [-width, 0, z1]], (i & 1) ? stripe : color, { floor: true });
  }
}

/* ---------- the five games ---------- */
const GAMES = [
  /* ---- Grasslands: fly a songbird through rings ---- */
  {
    name: 'Sky Rings', animal: 'bird', skin: 'skylark', time: 45, goals: [14, 26, 40], unit: 'points', fog: '#cfe9ff',
    how: 'Fly the songbird through the rings. Gold rings count triple. Dodge the balloons.',
    keys: 'Arrow keys to steer', touch: 'Drag to steer',
    start() { return { x: 0, y: 3, vx: 0, vy: 0, z: 0, next: 1, rings: [], balls: [], trail: [] }; },
    update(g, dt) {
      let ix = axis('left', 'right'), iy = axis('downk', 'up');
      if (Finger.down) { ix = clamp(((Finger.x - W / 2) / 110 * 6 - g.x) * .9, -1, 1); iy = clamp((3 - (Finger.y - H / 2) / 60 * 3 - g.y) * .9, -1, 1); }
      g.vx += (ix * 9 - g.vx) * Math.min(1, dt * 7); g.vy += (iy * 7 - g.vy) * Math.min(1, dt * 7);
      g.x = clamp(g.x + g.vx * dt, -6.5, 6.5); g.y = clamp(g.y + g.vy * dt, .8, 7);
      const speed = 15 + MINI.t * .12; g.z += speed * dt;
      while (g.next * 17 < g.z + 90) {
        const i = g.next++, gold = i % 6 === 0;
        g.rings.push({ z: i * 17, x: Math.sin(i * 1.7) * 4.2 * (.5 + hash2(i, 3) * .6), y: 3.2 + Math.sin(i * 1.1 + 2) * 2, gold, done: 0 });
        if (i > 3 && i % 3 === 1) g.balls.push({ z: i * 17 + 8.5, x: (hash2(i, 9) - .5) * 9, y: 1.5 + hash2(i, 11) * 4.5, c: ['#ff5c74', '#ffd23f', '#8a5cff'][i % 3], hit: false });
      }
      for (const r of g.rings) if (!r.done && r.z <= g.z) {
        const d = Math.hypot(r.x - g.x, r.y - g.y);
        r.done = d < (r.gold ? 1.25 : 1.55) ? 1 : -1;
        if (r.done > 0) miniScore(r.gold ? 3 : 1, W / 2, H / 2 - 40);
      }
      for (const o of g.balls) if (!o.hit && Math.abs(o.z - g.z) < .7 && Math.hypot(o.x - g.x, o.y - g.y) < 1.1) { o.hit = true; miniHurt(); }
      g.rings = g.rings.filter(r => r.z > g.z - 4); g.balls = g.balls.filter(o => o.z > g.z - 4);
    },
    draw(g, t) {
      skyFill('#4f9be8', '#cfe9ff');
      R3.begin({ x: g.x * .65, y: g.y * .6 + 2.6, z: g.z - 7.5, pitch: .1, f: 290, h: H * .48 }, '#cfe9ff', 30, 92);
      const base = Math.floor(g.z / 6);
      for (let i = base - 2; i < base + 17; i++) {
        const z = i * 6;
        R3.face([[-40, -2, z], [40, -2, z], [40, -2, z + 6], [-40, -2, z + 6]], i & 1 ? '#5fbf4a' : '#55b343', { floor: true });
        R3.face([[-3 + Math.sin(i * .5) * 5, -1.95, z], [1 + Math.sin(i * .5) * 5, -1.95, z], [1 + Math.sin((i + 1) * .5) * 5, -1.95, z + 6], [-3 + Math.sin((i + 1) * .5) * 5, -1.95, z + 6]], '#5cb8ec', { floor: true });
        for (const side of [-1, 1]) if (hash2(i, side + 5) > .35) tree3(side * (9 + hash2(i, side + 8) * 8), z + hash2(i, side + 2) * 5, 1 + hash2(i, 4), i % 3 ? 'round' : 'blossom');
        if (i % 4 === 0) cloud3((hash2(i, 61) - .5) * 40, 9 + hash2(i, 62) * 4, z, 1.6);
      }
      for (const r of g.rings) {
        const col = r.done > 0 ? '#9dff8a' : r.done < 0 ? '#9aa4b8' : r.gold ? '#ffd23f' : '#ff5c8a', n = 14, R = r.gold ? 1.4 : 1.7;
        for (let k = 0; k < n; k++) {
          const a = k / n * TAU, b = (k + 1) / n * TAU;
          R3.face([[r.x + Math.cos(a) * R, r.y + Math.sin(a) * R, r.z], [r.x + Math.cos(b) * R, r.y + Math.sin(b) * R, r.z], [r.x + Math.cos(b) * (R + .35), r.y + Math.sin(b) * (R + .35), r.z], [r.x + Math.cos(a) * (R + .35), r.y + Math.sin(a) * (R + .35), r.z]], col, { k: 1 + Math.sin(a + t * 4) * .18 });
        }
      }
      for (const o of g.balls) if (!o.hit) { R3.ball(o.x, o.y, o.z, .85, o.c, { tall: 1.15 }); R3.box(o.x, o.y - 1.35, o.z, .35, .3, .35, '#8a5a32'); R3.box(o.x, o.y - 1.05, o.z, .05, .4, .05, '#3a2b20'); }
      // the songbird
      const flap = Math.sin(t * 14) * .45, x = g.x, y = g.y, z = g.z, bank = g.vx * .03;
      for (const s of [-1, 1]) R3.face([[x + s * .25, y + .1, z + .25], [x + s * 1.35, y + flap - s * bank * 3, z - .15], [x + s * .9, y + flap * .6 - s * bank * 2, z - .55], [x + s * .22, y, z - .3]], '#2f7fd0', { k: s < 0 ? 1.1 : .92 });
      R3.ball(x, y, z, .45, '#46a6ff', { tall: .9 }); R3.ball(x, y + .3, z + .35, .3, '#63b8ff');
      R3.box(x, y + .25, z + .72, .14, .12, .3, '#ffa42b'); R3.face([[x - .15, y, z - .4], [x + .15, y, z - .4], [x, y + .05, z - 1.1]], '#1f5fa8');
      R3.spot(x, z, .8, .22, -1.9);
      R3.end();
    }
  },
  /* ---- Savanna: sprint as a cheetah ---- */
  {
    name: 'Stampede Sprint', animal: 'cheetah', skin: 'cheetahcoat', time: 50, goals: [260, 520, 780], unit: 'metres', fog: '#ffd9a0',
    how: 'Outrun the stampede. Change lanes around rocks and leap the logs.',
    keys: 'Left and right change lane, Space jumps', touch: 'Swipe sideways to change lane, tap to leap',
    start() { return { lane: 0, x: 0, y: 0, vy: 0, z: 0, next: 30, things: [], swiped: false }; },
    update(g, dt) {
      let move = (Keys.pressed('right') ? 1 : 0) - (Keys.pressed('left') ? 1 : 0), jump = actionKey();
      if (Finger.down && !g.swiped && Math.abs(Finger.x - Finger.sx) > 28) { move = Math.sign(Finger.x - Finger.sx); g.swiped = true; }
      if (!Finger.down) { if (g.touching && !g.swiped) jump = true; g.swiped = false; }
      g.touching = Finger.down;
      if (move) { g.lane = clamp(g.lane + move, -1, 1); Sound.play('tick'); }
      if (jump && g.y <= 0) { g.vy = 9.5; Sound.play('jump'); }
      g.vy -= 26 * dt; g.y = Math.max(0, g.y + g.vy * dt); if (g.y === 0) g.vy = Math.max(0, g.vy);
      g.x += (g.lane * 2.6 - g.x) * Math.min(1, dt * 13);
      const speed = Math.min(25, 14 + MINI.t * .24); g.z += speed * dt; MINI.score = Math.floor(g.z);
      while (g.next < g.z + 90) {
        const i = Math.floor(g.next), open = Math.floor(hash2(i, 5) * 3) - 1;          // one lane is always clear
        for (const lane of [-1, 0, 1]) if (lane !== open && hash2(i, lane + 9) > .35) g.things.push({ z: g.next, lane, kind: hash2(i, lane + 13) > .5 ? 'log' : 'rock', hit: false });
        g.next += 12 + hash2(i, 7) * 6;
      }
      for (const o of g.things) if (!o.hit && Math.abs(o.z - g.z) < .8 && Math.abs(o.lane * 2.6 - g.x) < 1.3 && g.y < (o.kind === 'log' ? .9 : 1.7)) { o.hit = true; miniHurt(); }
      g.things = g.things.filter(o => o.z > g.z - 6);
    },
    draw(g, t) {
      skyFill('#7a5ab8', '#ffd9a0');
      disc(ctx, W * .74, H * .28, 26, 26, '#fff0b0');
      R3.begin({ x: g.x * .5, y: 4.4, z: -7, pitch: .25, f: 290, h: H * .42 }, '#ffd9a0', 34, 82);
      ground3('#d9a441', '#cf9a3a', g.z, 30);
      R3.face([[-3.9, .01, -4], [3.9, .01, -4], [3.9, .01, 85], [-3.9, .01, 85]], '#b9793a', { floor: true });
      for (let k = Math.floor(g.z / 4); k < g.z / 4 + 20; k++) for (const x of [-1.3, 1.3]) R3.face([[x - .08, .02, k * 4 - g.z], [x + .08, .02, k * 4 - g.z], [x + .08, .02, k * 4 - g.z + 1.8], [x - .08, .02, k * 4 - g.z + 1.8]], '#e8c07a', { floor: true });
      for (let i = Math.floor(g.z / 9); i < g.z / 9 + 10; i++) for (const s of [-1, 1]) tree3(s * (6.5 + hash2(i, s + 3) * 8), i * 9 - g.z, 1 + hash2(i, 2) * .5, 'acacia');
      for (const o of g.things) {
        const x = o.lane * 2.6, z = o.z - g.z;
        R3.spot(x, z, 1.1, .3);
        if (o.kind === 'log') { R3.box(x, .42, z, 2.2, .75, .75, '#8a5a32'); R3.box(x - 1.13, .42, z, .08, .55, .55, '#e0b076'); R3.box(x + 1.13, .42, z, .08, .55, .55, '#e0b076'); }
        else { R3.ball(x, .8, z, 1.05, '#8d8494'); R3.ball(x + .5, .45, z - .3, .6, '#a9a0b2'); }
      }
      for (let i = 0; i < 3; i++) {                              // the herd behind
        const x = (i - 1) * 2.9 + Math.sin(t * 3 + i) * .3, z = -4.4 - (MINI.hearts - 1) * .35 - (i % 2) * .5, hop = Math.abs(Math.sin(t * 8 + i * 2)) * .2;
        R3.box(x, 1 + hop, z, 1.3, 1.1, 1.6, '#6b4a3a'); R3.box(x, 1.55 + hop, z + .9, .8, .7, .6, '#5a3c2e'); for (const s of [-1, 1]) R3.box(x + s * .55, 1.9 + hop, z + 1, .12, .5, .12, '#f0e0c0');
      }
      // the cheetah
      const x = g.x, y = g.y, run = g.y > 0 ? 1 : Math.sin(t * 17);
      R3.spot(x, 0, .9, .32);
      for (const s of [-1, 1]) { R3.box(x + s * .28, y + .35, .55 + run * .3, .2, .7, .22, '#d8912c'); R3.box(x + s * .28, y + .35, -.55 - run * .3, .2, .7, .22, '#d8912c'); }
      R3.box(x, y + .95, 0, .8, .65, 1.6, '#f0b23a'); R3.box(x, y + 1.35, .95, .68, .6, .62, '#f7c354'); R3.box(x, y + 1.18, 1.34, .4, .28, .2, '#fff0d0');
      for (const s of [-1, 1]) R3.box(x + s * .24, y + 1.74, .95, .17, .24, .12, '#8a5a1c');
      for (const [dx, dz] of [[-.2, -.5], [.18, -.15], [-.15, .25], [.22, .5], [.05, -.65]]) R3.box(x + dx, y + 1.29, dz, .14, .05, .16, '#4a2f10');
      R3.box(x, y + 1.05 + run * .1, -1.05, .16, .16, .6, '#e0a030'); R3.box(x, y + 1.25 + run * .2, -1.45, .15, .15, .35, '#3a2410');
      R3.end();
    }
  },
  /* ---- Forest: catch salmon as a bear ---- */
  {
    name: 'Salmon Run', animal: 'bear', skin: 'salmon', time: 50, goals: [18, 32, 48], unit: 'salmon', fog: '#bfe0d0',
    how: 'Stand in the stream and swat salmon as they leap. Golden salmon count as three.',
    keys: 'Left and right wade, Space swipes', touch: 'Drag to wade, tap to swipe',
    start() { return { x: 0, swipe: 0, cool: 0, next: .5, n: 0, fish: [], splash: [] }; },
    update(g, dt) {
      let ix = axis('left', 'right');
      if (Finger.down) ix = clamp(((Finger.x - W / 2) / 45 - g.x) * 1.5, -1, 1);
      g.x = clamp(g.x + ix * 7.5 * dt, -4.6, 4.6);
      g.swipe = Math.max(0, g.swipe - dt); g.cool = Math.max(0, g.cool - dt);
      if ((actionKey() || Finger.tapped) && g.cool <= 0) { g.swipe = .22; g.cool = .34; Sound.play('splash'); }
      if ((g.next -= dt) <= 0) {
        const i = ++g.n, x = (hash2(i, 41) - .5) * 9;
        g.fish.push({ x, z: 14, vx: (hash2(i, 42) - .5) * 1.4, speed: 4.6 + hash2(i, 43) * 2 + MINI.t * .04, jumpAt: 4 + hash2(i, 44) * 3, y: -.2, vy: 0, jumped: false, gold: i % 9 === 0, got: 0 });
        g.next = Math.max(.45, 1.05 - MINI.t * .013);
      }
      for (const f of g.fish) {
        if (f.got) { f.got += dt; f.x += (g.x - 6 - f.x) * dt * 2; f.y += 7 * dt; f.z -= dt; continue; }
        f.z -= f.speed * dt; f.x = clamp(f.x + f.vx * dt, -4.8, 4.8);
        if (!f.jumped && f.z < f.jumpAt) { f.jumped = true; f.vy = 7.2; g.splash.push({ x: f.x, z: f.z, t: 0 }); }
        if (f.jumped) { f.vy -= 11 * dt; f.y += f.vy * dt; if (f.y < -.2) { if (f.vy < 0) g.splash.push({ x: f.x, z: f.z, t: 0 }); f.y = -.2; f.vy = 0; } }
        if (g.swipe > .05 && f.z > -.4 && f.z < 2.9 && Math.abs(f.x - g.x) < 1.5) { f.got = .001; miniScore(f.gold ? 3 : 1, W / 2 + (f.x * 22), H * .5); }
      }
      g.fish = g.fish.filter(f => f.z > -3 && f.got < .7);
      for (const s of g.splash) s.t += dt;
      g.splash = g.splash.filter(s => s.t < .5);
    },
    draw(g, t) {
      skyFill('#6fb6c9', '#d8efdc');
      R3.begin({ x: g.x * .35, y: 5.4, z: -6.6, pitch: .4, f: 280, h: H * .46 }, '#bfe0d0', 20, 40);
      R3.face([[-30, -.3, -8], [30, -.3, -8], [30, -.3, 40], [-30, -.3, 40]], '#3f8a4f', { floor: true });
      for (let i = 0; i < 16; i++) {
        const z0 = -8 + i * 1.5 - (t * 3 % 3);
        R3.face([[-5.6, -.25, z0], [5.6, -.25, z0], [5.6, -.25, z0 + 1.5], [-5.6, -.25, z0 + 1.5]], (Math.floor(z0 / 1.5 + Math.floor(t * 3 / 3) * 2) & 1) ? '#3fa0c4' : '#3894ba', { floor: true });
      }
      for (let i = 0; i < 22; i++) { const x = (hash2(i, 71) - .5) * 10, z = 16 - ((hash2(i, 72) * 24 + t * 4) % 24); R3.face([[x, -.22, z], [x + .12, -.22, z], [x + .12, -.22, z + 1], [x, -.22, z + 1]], '#c8f0ff', { floor: true, alpha: .7 }); }
      // the little falls upstream
      R3.face([[-5.6, -.3, 16], [5.6, -.3, 16], [5.6, 2.2, 16.6], [-5.6, 2.2, 16.6]], '#a8e4f4', { bias: 2 });
      for (let i = 0; i < 16; i++) { const x = -5.4 + i * .72, v = (t * 1.8 + hash2(i, 75)) % 1; R3.face([[x, 2.1 - v * 2.2, 15.9], [x + .16, 2.1 - v * 2.2, 15.9], [x + .16, 2.6 - v * 2.2, 15.9], [x, 2.6 - v * 2.2, 15.9]], '#ffffff'); R3.ball(x, -.15, 15.4, .3 + Math.sin(t * 8 + i) * .08, '#eefcff', { flat: true }); }
      for (let i = 0; i < 12; i++) for (const s of [-1, 1]) {
        const z = -5 + i * 2.1;
        R3.ball(s * (6.1 + hash2(i, s + 2) * .6), -.1, z, .65 + hash2(i, s + 4) * .4, '#8d9a92', { tall: .6 });
        if (i % 2 === 0) tree3(s * (8.2 + hash2(i, s + 6) * 2), z + 1, 1.3 + hash2(i, 5) * .5, 'pine');
      }
      for (let i = 0; i < 9; i++) tree3(-12 + i * 3 + hash2(i, 3), 19 + hash2(i, 4) * 3, 1.8, 'pine');
      for (const s of g.splash) for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, r = s.t * 2.2; R3.ball(s.x + Math.cos(a) * r, Math.sin(s.t * TAU) * .6, s.z + Math.sin(a) * r, .12 * (1 - s.t), '#ffffff', { flat: true }); }
      for (const f of g.fish) {
        const body = f.gold ? '#ffcf3a' : '#ff8a70', belly = f.gold ? '#fff0a0' : '#ffc4b0', y = f.y, wag = Math.sin(t * 16 + f.x) * .18;
        if (f.y <= -.15 && !f.got) { R3.spot(f.x, f.z, .55, .3, -.21); R3.face([[f.x - .16, -.2, f.z + .5], [f.x + .16, -.2, f.z + .5], [f.x, .25, f.z + .7]], body); continue; }
        R3.ball(f.x, y, f.z, .34, body, { tall: .9 }); R3.ball(f.x, y + f.vy * .02, f.z - .38, .27, body); R3.ball(f.x, y - .12, f.z - .25, .2, belly); R3.ball(f.x, y - f.vy * .02, f.z + .4, .24, body);
        R3.face([[f.x, y - f.vy * .03, f.z + .55], [f.x + wag - .3, y + .3 - f.vy * .04, f.z + 1], [f.x + wag + .3, y - .3 - f.vy * .04, f.z + 1]], body, { k: .85 });
        R3.ball(f.x + .1, y + .08, f.z - .58, .06, '#1a1020', { flat: true, bias: -.3 });
        if (!f.got && f.z > -.4 && f.z < 2.9 && Math.abs(f.x - g.x) < 1.5) R3.spot(f.x, f.z, .7, .35, -.2);
      }
      // the bear, seen from behind, waist deep
      const x = g.x, sw = g.swipe > 0 ? Math.sin((1 - g.swipe / .22) * Math.PI) : 0, bob = Math.sin(t * 3) * .05;
      R3.spot(x, 0, 1.3, .3, -.2);
      R3.ball(x, .55 + bob, 0, 1.05, '#8a5530', { tall: .95 }); R3.ball(x, .25, -.5, .8, '#7a4828');
      R3.ball(x, 1.7 + bob, .45, .68, '#9a6238'); R3.ball(x, 1.55 + bob, 1.05, .3, '#d8ac78');
      for (const s of [-1, 1]) { R3.ball(x + s * .5, 2.28 + bob, .35, .24, '#8a5530'); R3.ball(x + s * .5, 2.28 + bob, .2, .12, '#d8ac78'); }
      for (const s of [-1, 1]) { R3.ball(x + s * (1.05 + sw * .1), .45 + sw * 1.1, .35 + sw * 1.4, .36, '#9a6238'); R3.ball(x + s * (1.12 - sw * .6), .15 + sw * 1.35, .7 + sw * 1.7, .3, '#7a4828'); }
      R3.end();
      if (sw > 0) { const p = R3.project([x, 1.4, 2]); if (p) { ctx.strokeStyle = 'rgba(255,255,255,' + sw + ')'; ctx.lineWidth = 2.5; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(p[0], p[1] + 10, 26 + i * 7, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke(); } } }
    }
  },
  /* ---- Antarctica: belly slide down an ice chute ---- */
  {
    name: 'Ice Chute', animal: 'penguin', skin: 'tuxedo', time: 45, goals: [35, 65, 95], unit: 'fish', fog: '#bfdcf5',
    how: 'Belly-slide down the chute, scoop up fish and swerve round the ice blocks.',
    keys: 'Left and right steer', touch: 'Drag to steer',
    start() { return { a: 0, va: 0, z: 0, next: 4, things: [] }; },
    bend: z => Math.sin(z * .045) * 5 + Math.sin(z * .019) * 4,
    update(g, dt) {
      let ix = axis('left', 'right');
      if (Finger.down) ix = clamp(((Finger.x - W / 2) / 130 - g.a) * 3, -1, 1);
      g.va += (ix * 2.5 - g.va) * Math.min(1, dt * 8); g.a = clamp(g.a + g.va * dt, -1.15, 1.15);
      const speed = Math.min(27, 16 + MINI.t * .25); g.z += speed * dt;
      while (g.next * 5 < g.z + 70) {
        const i = g.next++;
        if (i % 4 === 3) g.things.push({ z: i * 5, a: (hash2(i, 21) - .5) * 1.9, ice: true, done: false });
        else g.things.push({ z: i * 5, a: Math.sin(i * .55) * .85 * Math.sin(i * .17 + 1), ice: false, done: false });
      }
      for (const o of g.things) if (!o.done && o.z <= g.z + .3) {
        if (Math.abs(o.a - g.a) < (o.ice ? .32 : .36)) { o.done = true; if (o.ice) miniHurt(); else miniScore(1, W / 2, H * .62); }
        else if (o.z < g.z - 1) o.done = true;
      }
      g.things = g.things.filter(o => o.z > g.z - 3);
    },
    draw(g, t) {
      skyFill('#1d2f6b', '#bfdcf5');
      ctx.fillStyle = 'rgba(120,255,200,.18)';
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(W * (.2 + i * .22), 40 + Math.sin(t + i) * 8, 70, 9, .15, 0, TAU); ctx.fill(); }
      const bend = this.bend, here = bend(g.z), R = 4.2;
      const at = (z, a, lift) => [bend(z) - here + Math.sin(a) * (R - (lift || 0)), R - Math.cos(a) * (R - (lift || 0)), z - g.z];
      R3.begin({ x: Math.sin(g.a) * 1.6, y: 4.3, z: -6.2, pitch: .27, f: 280, h: H * .45, yaw: Math.atan((bend(g.z + 14) - here) / 24) }, '#bfdcf5', 24, 66);
      const seg = 3, first = Math.floor(g.z / seg) - 2, angles = [-1.5, -1.15, -.7, -.25, .25, .7, 1.15, 1.5];
      for (let i = first; i < first + 25; i++) {
        const z0 = i * seg, z1 = z0 + seg;
        for (let k = 0; k < angles.length - 1; k++) R3.face([at(z0, angles[k]), at(z0, angles[k + 1]), at(z1, angles[k + 1]), at(z1, angles[k])], (i + k) & 1 ? '#dff2ff' : '#cbe8fb', { floor: true, k: 1.04 - Math.abs(k - 3) * .075 });
        for (const s of [-1, 1]) R3.face([at(z0, s * 1.5), at(z0, s * 1.66), at(z1, s * 1.66), at(z1, s * 1.5)], i & 1 ? '#ff5c74' : '#ffffff', { floor: true });
        if (i % 3 === 0) for (const s of [-1, 1]) { const x = bend(z0) - here + s * (9 + hash2(i, s + 2) * 6), h = 3 + hash2(i, s + 5) * 6; R3.face([[x - 3, 0, z0 - g.z], [x, h, z0 - g.z], [x + 3, 0, z0 - g.z]], '#8fc0e8'); R3.face([[x - 1, h * .66, z0 - g.z - .05], [x, h, z0 - g.z - .05], [x + 1, h * .66, z0 - g.z - .05]], '#ffffff'); }
      }
      for (const o of g.things) {
        if (o.done) continue;
        const p = at(o.z, o.a, o.ice ? .65 : .7);
        if (o.ice) { R3.box(p[0], p[1], p[2], 1.25, 1.25, 1.25, '#5aa8e0', .6); R3.box(p[0], p[1] + .7, p[2], .9, .2, .9, '#e8f8ff', .6); }
        else { const spin = t * 4 + o.z, c = Math.cos(spin) * .5, s = Math.sin(spin) * .5; R3.ball(p[0], p[1], p[2], .3, '#ff9a4a', { tall: .75 }); R3.face([[p[0] - c, p[1], p[2] - s], [p[0] - c * 1.9, p[1] + .32, p[2] - s * 1.9], [p[0] - c * 1.9, p[1] - .32, p[2] - s * 1.9]], '#ff7a2a'); R3.ball(p[0] + c * .35, p[1] + .08, p[2] + s * .35, .07, '#1a1020', { flat: true, bias: -.4 }); }
      }
      // the penguin on its belly
      const p = at(g.z, g.a, .55), x = p[0], y = p[1], lean = g.va * .12;
      R3.spot(x, 0, .7, .2, y - .5);
      R3.ball(x, y, 0, .62, '#1c2440', { tall: .85, bias: .2 }); R3.ball(x, y - .05, .5, .5, '#1c2440');
      R3.ball(x, y + .25, -.15, .4, '#2c3860', { tall: .8 }); R3.ball(x + lean, y + .35, .95, .38, '#1c2440');
      R3.box(x + lean, y + .3, 1.35, .18, .14, .3, '#ff9a2a');
      for (const s of [-1, 1]) { R3.face([[x + s * .4, y + .1, .35], [x + s * 1.15, y + .15 + s * lean, -.2], [x + s * .5, y - .05, -.2]], '#141a30'); R3.box(x + s * .26, y - .2, -.75, .24, .12, .4, '#ff9a2a'); R3.ball(x + lean + s * .2, y + .46, .8, .09, '#ffffff', { flat: true, bias: -1 }); }
      R3.end();
    }
  },
  /* ---- Desert: the snake's feast ---- */
  {
    name: 'Serpent Feast', animal: 'snake', skin: 'serpent', time: 60, goals: [8, 13, 19], unit: 'beetles', fog: '#f4d9a0',
    how: 'Slither after golden beetles. You grow with each one. Avoid cacti, the fence and your own tail.',
    keys: 'Left and right turn', touch: 'Hold where you want to go',
    start() { return { x: 0, z: -4, dir: 0, path: [], len: 4, beetle: { x: 0, z: 3 }, n: 0, cacti: [[-6, 4], [6, -3], [-4, -7], [7, 7], [-8, -1], [2, 9]] }; },
    update(g, dt) {
      let turn = axis('left', 'right');
      if (Finger.down) {
        const want = Math.atan2(Finger.x - W / 2, H * .62 - Finger.y);                 // screen up is away
        turn = clamp(Math.atan2(Math.sin(want - g.dir), Math.cos(want - g.dir)) * 2.5, -1, 1);
      }
      g.dir += turn * 3.2 * dt;
      const speed = 5.4 + Math.min(2.2, MINI.score * .1);
      g.x += Math.sin(g.dir) * speed * dt; g.z += Math.cos(g.dir) * speed * dt;
      g.path.unshift([g.x, g.z]);
      let run = 0, keep = 1;
      for (; keep < g.path.length && run < g.len; keep++) run += Math.hypot(g.path[keep][0] - g.path[keep - 1][0], g.path[keep][1] - g.path[keep - 1][1]);
      g.path.length = keep;
      if (Math.hypot(g.x - g.beetle.x, g.z - g.beetle.z) < 1.2) {
        miniScore(1, W / 2, H * .4); g.len += .75;
        for (let i = 0; i < 40; i++) {
          const k = ++g.n, x = (hash2(k, 51) - .5) * 19, z = (hash2(k, 52) - .5) * 19;
          g.beetle = { x, z };
          if (g.cacti.every(c => Math.hypot(c[0] - x, c[1] - z) > 2) && g.path.every(p => Math.hypot(p[0] - x, p[1] - z) > 1.6) && Math.hypot(x - g.x, z - g.z) > 5) break;
        }
      }
      let crash = Math.abs(g.x) > 10.5 || Math.abs(g.z) > 10.5 || g.cacti.some(c => Math.hypot(c[0] - g.x, c[1] - g.z) < .85);
      let along = 0;
      for (let i = 1; i < g.path.length && !crash; i++) { along += Math.hypot(g.path[i][0] - g.path[i - 1][0], g.path[i][1] - g.path[i - 1][1]); if (along > 1.8 && Math.hypot(g.path[i][0] - g.x, g.path[i][1] - g.z) < .5) crash = true; }
      if (crash && MINI.hurtT <= 0) { miniHurt(); g.dir += Math.PI; g.x = clamp(g.x, -10.3, 10.3); g.z = clamp(g.z, -10.3, 10.3); }
      g.x = clamp(g.x, -11, 11); g.z = clamp(g.z, -11, 11);
    },
    draw(g, t) {
      skyFill('#e8a866', '#f4d9a0');
      R3.begin({ x: g.x * .75, y: 12.5, z: g.z * .75 - 11.5, pitch: .83, f: 300, h: H * .52 }, '#f4d9a0', 26, 50);
      for (let i = -7; i < 7; i++) for (let k = -7; k < 7; k++) R3.face([[i * 3, 0, k * 3], [i * 3 + 3, 0, k * 3], [i * 3 + 3, 0, k * 3 + 3], [i * 3, 0, k * 3 + 3]], Math.abs(i * 3 + 1.5) > 11 || Math.abs(k * 3 + 1.5) > 11 ? '#d9a860' : (i + k) & 1 ? '#f0cf86' : '#eac67a', { floor: true });
      for (let i = -11; i <= 11; i += 2.2) for (const [x, z] of [[i, 11.2], [i, -11.2], [11.2, i], [-11.2, i]]) { R3.box(x, .4, z, .35, .8, .35, '#9a6b3a'); R3.box(x, .85, z, .45, .15, .45, '#c99a5c'); }
      for (const [x, z] of g.cacti) tree3(x, z, .85, 'cactus');
      const b = g.beetle, hop = Math.abs(Math.sin(t * 6)) * .15;
      R3.spot(b.x, b.z, .7, .3); R3.ball(b.x, .4 + hop, b.z, .45, '#ffc21a', { tall: .75 }); R3.ball(b.x, .4 + hop, b.z + .42, .22, '#3a2410');
      R3.box(b.x, .72 + hop, b.z, .06, .04, .7, '#8a5a10'); R3.ball(b.x, 1.5 + Math.sin(t * 3) * .2, b.z, .12, '#fff8c0', { flat: true });
      let along = 0, part = 0;
      for (let i = 1; i < g.path.length; i++) {
        along += Math.hypot(g.path[i][0] - g.path[i - 1][0], g.path[i][1] - g.path[i - 1][1]);
        if (along < (part + 1) * .42) continue;
        part++;
        const [x, z] = g.path[i], r = .44 - .22 * Math.min(1, along / g.len);
        R3.ball(x, r, z, r, part % 2 ? '#7ab52c' : '#d8c23a');
      }
      const hx = g.x, hz = g.z, f = [Math.sin(g.dir), Math.cos(g.dir)], s = [f[1], -f[0]];
      R3.ball(hx, .55, hz, .58, '#8fce34', { tall: .8 });
      for (const k of [-1, 1]) { R3.ball(hx + f[0] * .25 + s[0] * k * .28, .9, hz + f[1] * .25 + s[1] * k * .28, .15, '#ffffff', { flat: true, bias: -1 }); R3.ball(hx + f[0] * .34 + s[0] * k * .28, .93, hz + f[1] * .34 + s[1] * k * .28, .07, '#1a1020', { flat: true, bias: -1.1 }); }
      if (Math.sin(t * 9) > .2) R3.face([[hx + f[0] * .55, .45, hz + f[1] * .55], [hx + f[0] * 1.15 + s[0] * .14, .45, hz + f[1] * 1.15 + s[1] * .14], [hx + f[0] * .95, .45, hz + f[1] * .95], [hx + f[0] * 1.15 - s[0] * .14, .45, hz + f[1] * 1.15 - s[1] * .14]], '#ff3b5c');
      R3.end();
    }
  }
];

/* ---------- running a game ---------- */
function startMini(b, dev) {                                  // dev: a test run from the developer menu
  Object.assign(MINI, { dev: !!dev, b, phase: 'intro', t: 0, clock: 0, score: 0, hearts: 3, hurtT: 0, pops: [], won: [], paused: false, g: GAMES[b].start(), last: G.time });
  Keys.clear(); Finger.tapped = false;
  go('mini');
  Sound.music(BIOMES[b].music);
}

function finishMini() {
  const b = MINI.b, game = GAMES[b], old = miniSave(b), score = MINI.score;
  const tier = game.goals.filter(n => score >= n).length;
  MINI.won = []; MINI.reached = tier;
  if (!MINI.dev) {
    for (let k = old.tier; k < tier; k++) MINI.won.push(k);
    Save.mini = Save.mini || {};
    Save.mini[b] = { best: Math.max(old.best, score), tier: Math.max(old.tier, tier) };
    if (tier === 3) Save.skins[game.skin] = true;
    writeSave();
  }
  MINI.phase = 'over'; MINI.t = 0;
  UI.reset();
  Sound.play(tier ? 'win' : 'deny');
}

function stepMini(dt) {
  const game = GAMES[MINI.b];
  MINI.t += dt; MINI.hurtT = Math.max(0, MINI.hurtT - dt);
  for (const p of MINI.pops) p.t += dt;
  MINI.pops = MINI.pops.filter(p => p.t < .8);
  if (MINI.phase === 'ready' && MINI.t >= 2) { MINI.phase = 'go'; MINI.t = 0; }
  else if (MINI.phase === 'go') {
    game.update(MINI.g, dt);
    MINI.clock += dt;
    if (MINI.hearts <= 0 || MINI.clock >= game.time) finishMini();
  }
}

function prizeRow(b, y, have, t) {
  const game = GAMES[b];
  for (let k = 0; k < 3; k++) {
    const x = W / 2 - 110 + k * 110, got = k < have;
    panel(x - 50, y, 100, 52, got ? 'rgba(46,110,74,.95)' : 'rgba(30,22,58,.95)', got ? '#9dff8a' : '#8a5cff');
    text(game.goals[k] + ' ' + game.unit, x, y + 4, 8, '#fff', 'center');
    if (k < 2) drawStar(x, y + 27, 8, 0, got ? '#ffe45c' : '#8b84a8');
    else { drawStar(x - 17, y + 27, 7, 0, got ? '#ffe45c' : '#8b84a8'); drawSprite(orionPreview(game.skin, 'none'), x + 15, y + 39, 1.25, false); }
    text(k < 2 ? '+1 relic' : '+1 relic and skin', x, y + 40, 7, got ? '#dfffd4' : '#c8bfe6', 'center');
  }
}

function drawMini() {
  const b = MINI.b, game = GAMES[b], t = G.time;
  const dt = clamp(t - MINI.last, 0, .05); MINI.last = t;
  if (Keys.pressed('back') || Keys.pressed('pause')) {
    if (MINI.phase === 'go' || MINI.phase === 'ready') { MINI.paused = !MINI.paused; UI.reset(); }
    else { Keys.clear(); leaveMini(); return; }
    Keys.clear();
  }
  if (!MINI.paused) {
    let left = dt;
    while (left > 0 && G.screen === 'mini') { const step = Math.min(left, STEP); stepMini(step); left -= step; Finger.tapped = false;
      if (MINI.phase === 'go' || MINI.phase === 'ready') Keys.hit = {};               // menus still need their key presses
    }
  }

  pixelText = []; backdropHeld = false;                        // same chunky pixels as the levels
  if (MINI.hurtT > .9) { ctx.save(); ctx.translate(rand(-3, 3), rand(-3, 3)); game.draw(MINI.g, t); ctx.restore(); }
  else game.draw(MINI.g, t);
  if (MINI.hurtT > .9) { ctx.fillStyle = 'rgba(255,40,60,' + (MINI.hurtT - .9) + ')'; fillScreen(); }
  pixelate();

  for (const p of MINI.pops) text(p.s, p.x, p.y - p.t * 26, 13, p.c, 'center');
  if (MINI.phase === 'go' || MINI.phase === 'ready') {
    panel(6, 6, 116, 34, 'rgba(20,14,38,.85)', '#f5d67b');
    text(MINI.score + ' ' + game.unit, 14, 10, 12, '#ffcf4d');
    const goal = game.goals.find(n => MINI.score < n);
    text(goal ? 'Next prize at ' + goal : 'Every prize reached!', 14, 27, 7, '#fff');
    panel(200, 6, 80, 22, 'rgba(20,14,38,.85)', '#f5d67b');
    text(String(Math.max(0, Math.ceil(game.time - MINI.clock))) + 's', W / 2, 11, 11, '#fff', 'center');
    for (let i = 0; i < 3; i++) drawMiniHeart(W - 58 + i * 18, 14, i < MINI.hearts);
    ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(6, 42, 116, 4);
    ctx.fillStyle = '#9dff8a'; ctx.fillRect(6, 42, 116 * clamp(MINI.score / game.goals[2], 0, 1), 4);
    ctx.fillStyle = '#fff'; for (const n of game.goals) ctx.fillRect(5 + 116 * n / game.goals[2], 41, 2, 6);
  }
  if (MINI.paused) {
    ctx.fillStyle = 'rgba(8,4,20,.6)'; fillScreen();
    text('Paused', W / 2, 82, 18, '#ffcf4d', 'center');
    UI.button(W / 2 - 60, 116, 120, 24, 'Keep playing', () => { MINI.paused = false; MINI.last = G.time; });
    UI.button(W / 2 - 60, 146, 120, 24, MINI.dev ? 'Developer menu' : 'Back to the map', leaveMini, { color: '#3d3660' });
  } else if (MINI.phase === 'intro') {
    ctx.fillStyle = 'rgba(8,4,20,.62)'; fillScreen();
    text(game.name, W / 2, 24, 22, '#ffcf4d', 'center');
    wrapText(game.how, W / 2, 56, 330, 9, '#fff', 13, 'center');
    text(DeviceInfo.mobile ? game.touch : game.keys, W / 2, 90, 8, '#bfe9ff', 'center');
    prizeRow(b, 112, miniSave(b).tier, t);
    if (miniSave(b).best) text('Your best: ' + miniSave(b).best, W / 2, 176, 8, '#ffe45c', 'center');
    UI.button(W / 2 - 62, 192, 124, 30, 'Start', () => { MINI.phase = 'ready'; MINI.t = 0; UI.reset(); Finger.tapped = false; }, { size: 14, color: '#e0364f' });
    UI.button(8, H - 28, 66, 20, '\u2190 Back', leaveMini, { color: '#3d3660' });
  } else if (MINI.phase === 'ready') {
    const n = MINI.t < 1.4 ? 'Ready' : 'Go!';
    text(n, W / 2, 96, 30, '#ffcf4d', 'center');
  } else if (MINI.phase === 'go') {
    UI.list.length = 0;                                        // nothing to press mid-game
  } else {
    ctx.fillStyle = 'rgba(8,4,20,.66)'; fillScreen();
    text(MINI.hearts <= 0 ? 'Bumped out!' : 'Time!', W / 2, 24, 20, '#ffcf4d', 'center');
    text(MINI.score + ' ' + game.unit, W / 2, 52, 16, '#fff', 'center');
    const n = MINI.won.length;
    text(MINI.dev ? 'Test run: ' + MINI.reached + ' of 3 goals reached, nothing saved.' : n ? 'New: ' + n + (n > 1 ? ' relics' : ' relic') + (MINI.won.includes(2) ? ' and a new skin!' : '!') : miniSave(b).tier === 3 ? 'All prizes are already yours.' : 'No new prize this time.', W / 2, 78, 9, n ? '#9dff8a' : '#c8bfe6', 'center');
    prizeRow(b, 100, MINI.dev ? MINI.reached : miniSave(b).tier, t);
    if (MINI.won.includes(2)) UI.button(W / 2 - 62, 160, 124, 20, 'Wear it now', () => { Save.outfit = game.skin; writeSave(); ensureSkin(); MINI.won = MINI.won.filter(k => k !== 2); }, { color: '#2f7a57' });
    if (MINI.t > 1.2) {                                         // a moment's grace so a held key does not skip the result
      UI.button(W / 2 - 130, 190, 124, 28, 'Play again', () => { startMini(b, MINI.dev); MINI.phase = 'ready'; }, { size: 13, color: '#e0364f' });
      UI.button(W / 2 + 6, 190, 124, 28, MINI.dev ? 'Developer menu' : 'Back to map', leaveMini, { size: 13, color: '#3d3660' });
    }
  }
}

function drawMiniHeart(x, y, full) {
  const c = full ? '#ff4560' : '#4a4060';
  disc(ctx, x - 3, y - 2, 4, 4, c); disc(ctx, x + 3, y - 2, 4, 4, c);
  poly(ctx, [[x - 7, y - 1], [x + 7, y - 1], [x, y + 8]], c);
}

function leaveMini() {
  G.screen = MINI.dev ? 'secretMenu' : 'gallery'; G.screenTime = 0; G.fade = .6; UI.reset();
  G.history = G.history.filter(s => s !== 'mini');
  if (G.history[G.history.length - 1] === G.screen) G.history.pop();
}

document.addEventListener('visibilitychange', () => { if (document.hidden && typeof G !== 'undefined' && G.screen === 'mini' && MINI.phase === 'go') MINI.paused = true; });
window.addEventListener('blur', () => { if (typeof G !== 'undefined' && G.screen === 'mini' && MINI.phase === 'go') MINI.paused = true; });
