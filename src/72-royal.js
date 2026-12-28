/* =====================================================================
   72  THE ROYAL FIVE  -  at half strength each King does the one thing no
   other animal can. Every one is a small puzzle with a clear answer, and
   every one leaves him wide open at the end of it.
     Thistlefoot  hides under one of three mounds: jump on the one with the crown
     Aurelion     leaps out of sight: watch the shadow, and his claws stick fast
     Oakenpaw     sends down three logs: the big one comes back, and meets him
     Waddleton    brings the ceiling down: one place is safe each time
     Sandsting    drags the floor in towards him: run, or get off the sand
   ===================================================================== */
const ROYAL = {
  rabbit: ['WHICH BURROW?', 'Watch the crown, then jump on it!'], lion: ['FROM THE SKY', 'Get away from the shadow'], bear: ['TIMBER!', 'Jump the logs. The big one rolls back!'],
  penguin: ['ICEFALL', 'Stand in the green light'], scorpion: ['SINKING SAND', 'Run from him, or climb up!']
};
const royalPace = () => Save.settings.easy ? 1.3 : isHard() ? .88 : 1;
const hallEnds = () => [(G.level.w - 27) * T + 8, (G.level.w - 5) * T - 8];

/* which attack comes next. Hurt badly enough, it stops going round in a circle: it picks one that suits how far off you are, never the same twice */
function bossChoice(b) {
  const p = G.player, hurt = b.hp <= b.maxHp / 2, king = b.king && ROYAL[b.kind];
  if (king && hurt && (b.angry || (b.sinceRoyal = (b.sinceRoyal || 0) + 1) >= 4)) { b.angry = false; b.sinceRoyal = 0; return 'royal'; }
  if (b.angry) { b.angry = false; return 'leap'; }
  let m = b.moves[b.move++ % b.moves.length];
  if (hurt && b.moves.length > 2) { const far = Math.abs(p.x - b.x) > 150, suits = far ? ['charge', 'slide', 'volley', 'rain', 'burrow', 'call'] : ['leap', 'roar', 'burrow', 'slide', 'call', 'rain']; for (let i = 0; i < b.moves.length && (m === b.lastMove || !suits.includes(m)); i++) m = b.moves[b.move++ % b.moves.length]; }
  return (b.lastMove = m);
}
function royalBegin(b) {
  const p = G.player, [x0, x1] = hallEnds(), k = royalPace(); b.vx = 0; b.timer = 30; b.royal = { at: 'start', t: 0, n: 0, k }; const R = b.royal;
  Sound.play('roar'); Sound.cry(b.kind, .6, 1.3); shake(9); G.shots = G.shots.filter(s => s.friendly);
  if (b.kind === 'bear') { R.d = p.x < b.x ? -1 : 1; b.dir = R.d; R.logs = []; }
  if (b.kind === 'rabbit') { const mid = (x0 + x1) / 2; R.spots = [mid - 116, mid, mid + 116]; R.true = Math.floor(Math.random() * 3); R.order = [0, 1, 2]; }      // order[i]: where mound i is now
}
function royalOver(b, rest, stuck) { b.royal = null; b.under = false; b.rest(rest); b.dizzy = Math.max(0, b.timer - .42); if (stuck) b.stuckFor = b.timer; }

const ROYAL_STEP = {
  rabbit(b, R, p, dt) {
    const floor = SURFACE * T, cx = b.x + b.w / 2, go = at => { R.at = at; R.t = 0; };
    if (R.at === 'start') { if (Math.random() < .6) earthBurst(cx + rand(-14, 14), floor, 3, 90); if (R.t > .6) { b.under = true; Sound.play('thump'); go('show'); } return; }
    b.under = true; const at = i => R.x ? R.x[i] : R.spots[i]; R.x = R.x || R.spots.slice(); b.x = at(R.true) - b.w / 2; b.y = floor - b.h; b.vx = b.vy = 0;
    if (R.at === 'show') { if (R.t > 1.25 * R.k) go('swap'); return; }
    if (R.at === 'swap') {
      if (!R.pair) { const a = Math.floor(Math.random() * 3), c = (a + 1 + Math.floor(Math.random() * 2)) % 3; R.pair = [a, c, R.x[a], R.x[c]]; Sound.play('whoosh'); }
      const u = clamp(R.t / (.62 * R.k), 0, 1), e = u * u * (3 - 2 * u), [a, c, xa, xc] = R.pair; R.x[a] = lerp(xa, xc, e); R.x[c] = lerp(xc, xa, e); if (Math.random() < .5) earthBurst(R.x[Math.random() < .5 ? a : c], floor, 1, 60);
      if (u >= 1) { R.pair = null; R.n++; R.t = -.12; if (R.n >= 3) { go('guess'); R.was = true; Sound.play('warn'); } } return;
    }
    /* now you choose */
    const landed = p.onGround && !R.was && p.y + p.h > floor - 6; R.was = p.onGround;
    if (landed) for (let i = 0; i < 3; i++) if (Math.abs(p.x + p.w / 2 - R.x[i]) < 26) {
      if (i === R.true) { b.x = R.x[i] - b.w / 2; b.y = floor - b.h - 2; earthBurst(R.x[i], floor, 40, 200); Sound.play('bosshit'); shake(9); G.hitStop = .1; floatText(R.x[i], floor - 70, 'Found him!', '#9dff8a'); p.vy = -300; p.vx = (p.x + p.w / 2 < R.x[i] ? -1 : 1) * 190; p.inv = Math.max(p.inv, .9); royalOver(b, 3.6); return; }
      if (!(R.gone = R.gone || {})[i]) { R.gone[i] = true; earthBurst(R.x[i], floor, 16, 110); Sound.play('deny'); floatText(R.x[i], floor - 40, 'Empty!', '#ffd98a'); }
    }
    if (R.t < 3.2 * R.k) return;
    b.under = false; b.royal = null; b.state = 'leap'; b.wind = 0; b.hops = 3; b.timer = 3; b.vy = -400; b.aimX = p.x; b.onGround = false; Sound.play('slam'); shake(10); earthBurst(R.x[R.true], floor, 40, 200);
    for (const d of [-1, 1]) G.shots.push(new Shot(b.shot, R.x[R.true] + d * 14, floor - 40, d * 95, -230, false));
  },
  lion(b, R, p, dt) {
    const floor = SURFACE * T - b.h, [x0, x1] = hallEnds(), last = R.n >= 1;
    if (R.at === 'start') { if (R.t < .55 * R.k) return; R.at = 'up'; R.t = 0; R.x = b.x + b.w / 2; Sound.play('jump'); burst(R.x, floor + b.h, G.biome.ground, 20, 160); return; }
    b.vx = b.vy = 0; b.onGround = false; if (R.at === 'up') { b.x = R.x - b.w / 2; b.y = floor - 620 * R.t; if (R.t > .42) { R.at = 'hunt'; R.t = 0; b.under = true; } return; }
    if (R.at === 'hunt') { const want = clamp(p.x + p.w / 2, x0, x1), lock = 1.35 * R.k; if (R.t < lock - .62) R.x = approach(R.x, want, 210 * dt); else if (!R.set) { R.set = true; Sound.play('warn'); } b.x = R.x - b.w / 2; b.y = floor - 260; if (R.t > lock) { R.at = 'fall'; R.t = 0; R.set = false; b.under = false; } return; }
    if (R.at === 'fall') { const u = clamp(R.t / .2, 0, 1); b.x = R.x - b.w / 2; b.y = floor - 260 * (1 - u * u); if (u < 1) return; b.y = floor; b.onGround = true; Sound.play('slam'); shake(14); (SD.marks = SD.marks || []).push({ x: R.x, w: b.w, t: 0 }); burst(R.x, floor + b.h - 3, G.biome.ground, 30, 200);
      if (last) { floatText(R.x, floor - 26, 'His claws are stuck!', '#ffe45c'); royalOver(b, 3.8, true); } else { R.n++; R.at = 'start'; R.t = -.35; } }
  },
  bear(b, R, p, dt) {
    const floor = SURFACE * T, [x0, x1] = hallEnds(), cx = b.x + b.w / 2; b.vx = 0;
    if (R.n < 3 && R.t > (.75 + R.n * 1.05) * R.k) { const big = R.n === 2; R.n++; R.logs.push({ x: cx + R.d * 26, y: floor - 60, vy: -60, r: big ? 14 : 9, d: R.d, v: (big ? 128 : 150) / R.k, big, a: 0 }); Sound.play('slam'); shake(6); b.rear = .3; }
    b.rear = Math.max(0, (b.rear || 0) - dt);
    for (const g of R.logs) {
      g.vy += 700 * dt; g.y += g.vy * dt; if (g.y > floor - g.r) { if (g.vy > 120) { shake(3); burst(g.x, floor - 2, G.biome.ground, 6, 80); } g.y = floor - g.r; g.vy = 0; } g.x += g.d * g.v * dt; g.a += g.d * g.v * dt / g.r;
      const end = g.d < 0 ? g.x < x0 - 26 : g.x > x1 + 26;
      if (end && g.big && !g.back) { g.back = true; g.d = -g.d; g.v *= 1.12; Sound.play('slam'); shake(7); burst(g.x, g.y, '#c99a5c', 16, 140); } else if (end) { g.dead = true; Sound.play('thump'); burst(g.x, g.y, '#c99a5c', 18, 130); }
      if (!p.oops && Math.abs(p.x + p.w / 2 - g.x) < g.r + p.w / 2 - 4 && p.y + p.h > g.y - g.r + 5 && p.y < g.y + g.r) p.hurt(g.x);
      if (g.back && Math.abs(g.x - cx) < b.w / 2 + 4) { burst(g.x, g.y - 6, '#c99a5c', 34, 210); Sound.play('bosshit'); shake(11); G.hitStop = .12; floatText(cx, b.y - 24, 'Bonk!', '#ffe45c'); royalOver(b, 3.8); return; }
    }
    R.logs = R.logs.filter(g => !g.dead); if (R.t > 13) royalOver(b, 2.8);
  },
  penguin(b, R, p, dt) {
    const floor = SURFACE * T, [x0, x1] = hallEnds(), cx = b.x + b.w / 2, WAIT = 1.35 * R.k; b.vx = 0;
    if (R.at === 'start') { if (R.t > .6) { R.at = 'mark'; R.t = 0; } return; }
    if (R.at === 'mark') {
      if (R.gap === undefined) { const me = clamp(p.x + p.w / 2, x0, x1), ways = [-104, -76, 76, 104].map(d => me + d).filter(x => x > x0 + 14 && x < x1 - 14 && Math.abs(x - cx) > b.w / 2 + 34), clear = ways.filter(x => (x - cx) * (me - cx) > 0), pick = clear.length ? clear : [me, me - 40, me + 40].filter(x => Math.abs(x - cx) > b.w / 2 + 34 && x > x0 && x < x1); R.gap = pick.length ? pick[Math.floor(Math.random() * pick.length)] : cx < (x0 + x1) / 2 ? cx + 90 : cx - 90; Sound.play('warn'); }      // always within a short run, and never on the far side of him
      if (R.t > WAIT) { R.at = 'fall'; R.t = 0; Sound.play('whoosh'); } return;
    }
    if (R.t > .24 && !R.hit) { R.hit = true; Sound.play('slam'); shake(9); for (let x = x0 - 10; x < x1 + 10; x += 26) if (Math.abs(x - R.gap) > 26) burst(x, floor - 4, '#dff4ff', 3, 110); if (!p.oops && Math.abs(p.x + p.w / 2 - R.gap) > 27) p.hurt(p.x + p.w / 2 + (R.gap > p.x ? -1 : 1)); }
    if (R.t > .6) { R.hit = false; R.gap = undefined; R.at = 'mark'; R.t = 0; if (++R.n >= 3) { floatText(cx, b.y - 24, 'He slipped on the ice!', '#ffe45c'); Sound.play('thump'); royalOver(b, 3.8); } }
  },
  scorpion(b, R, p, dt) {
    const floor = SURFACE * T, cx = b.x + b.w / 2, LONG = 4.2; b.vx = 0; R.deep = R.t < .6 ? R.t / .6 : R.t > LONG ? clamp(1 - (R.t - LONG) / .3, 0, 1) : 1;
    if (R.t > .6 && R.t < LONG) {
      const gap = cx - p.x - p.w / 2, on = p.y + p.h > floor - 4 && p.onGround; if (on && !p.oops && Math.abs(gap) > 4) { const nx = p.x + Math.sign(gap) * 78 / R.k * dt; if (!boxHitsSolid(nx, p.y, p.w, p.h - 1)) p.x = nx; }
      if (Math.random() < .5) { const d = Math.random() < .5 ? -1 : 1; G.parts.push({ x: cx + d * rand(60, 190), y: floor - rand(1, 5), vx: -d * 90, vy: 0, life: .8, color: '#e8c078', size: rand(1.5, 3), g: 0 }); }
      if (R.n < 2 && R.t > 1.5 + R.n * 1.4) { R.n++; (b.waves = b.waves || []).push({ x: cx, r: b.w * .4 }); Sound.play('slam'); shake(6); }
    }
    if (R.t > LONG + .3) { floatText(cx, b.y - 24, 'He wore himself out!', '#ffe45c'); royalOver(b, 3.8); }
  }
};
function Boss_update__royal(previous, dt) {
  previous.call(this, dt); this.stuckFor = Math.max(0, (this.stuckFor || 0) - dt);
  if (this.state !== 'royal') { if (this.royal) { this.royal = null; if (!this.bur) this.under = false; } return; }
  if (!this.royal) royalBegin(this); this.royal.t += dt; ROYAL_STEP[this.kind](this, this.royal, G.player, dt);
}

/* ---------- what you see of it ---------- */
function royalMound(x, floor, t, crown, gone) {
  const c = groundLook(Math.floor(x / T)), wob = gone ? 0 : Math.sin(t * 24 + x) * 1.2, h = gone ? .45 : 1;
  if (crown > 0) { if (!crownArt) crownArt = rasterize(CROWN, Object.assign({}, ICON_PAL, { r: '#ff3b5c', b: '#38b6ff' })); softGlow(x, floor - 18, 24, '#ffd23f', .6 * crown); ctx.save(); ctx.beginPath(); ctx.rect(x - 30, floor - 60, 60, 52); ctx.clip(); ctx.imageSmoothingEnabled = false; ctx.drawImage(crownArt, Math.round(x - 14), Math.round(floor - 8 - 17 * crown), 28, 15); ctx.restore(); }
  poly(ctx, [[x - 26, floor + 1], [x - 18, floor - 7 * h + wob * .5], [x - 8, floor - 13 * h], [x + 1, floor - 15 * h + wob], [x + 10, floor - 12 * h], [x + 19, floor - 6 * h], [x + 27, floor + 1]], '#24120c');
  poly(ctx, [[x - 22, floor + 1], [x - 14, floor - 6 * h], [x - 5, floor - 11 * h], [x + 3, floor - 12 * h + wob], [x + 10, floor - 7 * h], [x + 18, floor + 1]], shadeHex(c.ground, 34));
  poly(ctx, [[x - 14, floor - 6 * h], [x - 5, floor - 11 * h], [x + 3, floor - 12 * h + wob], [x + 6, floor - 9 * h], [x - 4, floor - 7 * h]], shadeHex(c.ground, 66)); for (let i = 0; i < 4; i++) disc(ctx, x - 12 + i * 8, floor - 2 - i % 2 * 2, 1.8, 1.4, shadeHex(c.ground, -20));
}
function drawLog(g) {
  ctx.save(); ctx.translate(g.x, g.y); disc(ctx, 0, 0, g.r + 1, g.r + 1, '#2e1a10'); disc(ctx, 0, 0, g.r, g.r, '#6b4426'); ctx.rotate(g.a); disc(ctx, 0, 0, g.r * .78, g.r * .78, '#d9a86a'); ctx.lineWidth = 1.2; ctx.strokeStyle = '#a87440'; for (const q of [.56, .32]) { ctx.beginPath(); ctx.arc(0, 0, g.r * q, 0, TAU); ctx.stroke(); } inkLine([[0, 0], [g.r * .7, g.r * .12]], 1.3, '#8a5a30'); ctx.fillStyle = '#4e301a'; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; ctx.fillRect(Math.cos(a) * g.r * .88 - 1, Math.sin(a) * g.r * .88 - 1, 2, 2); } ctx.restore();
}
function drawEffects__royal(previous) {
  const b = G.boss, R = b && !b.gone && b.royal, floor = SURFACE * T, t = G.time, blink = Math.floor(t * 12) % 2 ? '#ff5c74' : '#fff59a';
  if (R && b.kind === 'lion' && (R.at === 'hunt' || R.at === 'fall')) { const k = R.at === 'fall' ? 1 : clamp(R.t / (1.35 * R.k), 0, 1), r = b.w * (.3 + k * .4); disc(ctx, R.x, floor - 1, r, 3 + k * 3, 'rgba(20,4,16,' + (.3 + k * .35) + ')'); if (R.set || R.at === 'fall') { ctx.strokeStyle = blink; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(R.x, floor - 1, b.w * .75, 7, 0, 0, TAU); ctx.stroke(); } }
  if (R && b.kind === 'penguin' && R.at !== 'start') {
    const [x0, x1] = hallEnds(), fall = R.at === 'fall', k = fall ? 1 : clamp(R.t / (1.35 * R.k), 0, 1), top = G.cam.y - 6;
    if (R.gap !== undefined) {
      const g = ctx.createLinearGradient(0, floor - 90, 0, floor); g.addColorStop(0, 'rgba(120,255,170,0)'); g.addColorStop(1, 'rgba(60,240,130,.72)'); ctx.fillStyle = g; ctx.fillRect(R.gap - 26, floor - 90, 52, 90); ctx.fillStyle = '#0f7a43'; ctx.fillRect(R.gap - 27, floor - 3, 54, 4); ctx.fillStyle = '#7dffab'; ctx.fillRect(R.gap - 26, floor - 2, 52, 2); for (const d of [-1, 1]) { ctx.fillStyle = 'rgba(30,190,100,.9)'; ctx.fillRect(R.gap + d * 26 - .7, floor - 44, 1.4, 44); } const hop = Math.abs(Math.sin(t * 5)) * 5, ay = floor - 62 - hop; for (const [q, c] of [[1.4, '#0f5a35'], [0, '#a8ffc4']]) poly(ctx, [[R.gap - 4 - q, ay - 10 - q], [R.gap + 4 + q, ay - 10 - q], [R.gap + 4 + q, ay], [R.gap + 9 + q * 1.6, ay - q * .4], [R.gap, ay + 10 + q * 1.4], [R.gap - 9 - q * 1.6, ay - q * .4], [R.gap - 4 - q, ay]], c);
      const drop = fall ? clamp(R.t / .24, 0, 1) : 0; if (!(fall && R.t > .26)) for (let x = x0 - 10, i = 0; x < x1 + 14; x += 26, i++) { if (Math.abs(x - R.gap) <= 26) continue; const y = lerp(top + k * 16 + (fall ? 0 : Math.sin(t * 40 + i) * k * 1.4), floor - 26, drop * drop); poly(ctx, [[x - 8, y - 12], [x + 8, y - 12], [x + 4, y + 8], [x, y + 26], [x - 5, y + 6]], '#4d83ad'); poly(ctx, [[x - 6.4, y - 11], [x + 6.4, y - 11], [x + 3, y + 7], [x, y + 22], [x - 3.6, y + 5]], '#cdeeff'); poly(ctx, [[x - 6.4, y - 11], [x - 2, y - 11], [x - 1, y + 14], [x - 3.6, y + 5]], '#ffffff'); if (!fall) { ctx.strokeStyle = 'rgba(255,92,116,' + (.25 + k * .5) + ')'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(x, floor - 1, 10 - k * 3, 2.6, 0, 0, TAU); ctx.stroke(); } }
    }
  }
  if (R && b.kind === 'scorpion') { const cx = b.x + b.w / 2, a = clamp(R.deep, 0, 1); ctx.save(); ctx.globalAlpha *= a; for (let i = 0; i < 6; i++) { const k = 1 - (t * .8 + i / 6) % 1, r = 24 + k * 170; ctx.strokeStyle = i % 2 ? 'rgba(255,232,180,' + (1 - k) * .8 + ')' : 'rgba(96,58,24,' + (1 - k) * .7 + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, floor + 1, r, 3 + r * .03, 0, 0, TAU); ctx.stroke(); } for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { const x = cx + d * (190 - ((t * 78 + i * 38) % 152)); poly(ctx, [[x + d * 5, floor - 9], [x - d * 3, floor - 5], [x + d * 5, floor - 1], [x + d * 2, floor - 5]], 'rgba(255,214,130,.85)'); } ctx.restore(); }
  previous();
  if (R && b.kind === 'rabbit' && b.under) for (let i = 0; i < 3; i++) { const X = R.x || R.spots; royalMound(X[i], floor, t, i === R.true && R.at === 'show' ? clamp(Math.min(R.t * 5, (1.25 * R.k - R.t) * 5), 0, 1) : 0, R.gone && R.gone[i]); if (R.at === 'guess' && !(R.gone && R.gone[i])) { ctx.strokeStyle = blink; ctx.lineWidth = 1.5; const u = clamp(R.t / (3.2 * R.k), 0, 1); ctx.beginPath(); ctx.ellipse(X[i], floor - 1, 40 - u * 14, 6, 0, 0, TAU); ctx.stroke(); } }
  if (R && R.logs) R.logs.forEach(drawLog);
  if (R && b.kind === 'bear' && R.n < 3) { const cx = b.x + b.w / 2; for (let i = 0; i < 6; i++) { const x = cx + R.d * (b.w * .6 + i * 24 + (t * 90) % 24); poly(ctx, [[x - R.d * 5, floor - 9], [x + R.d * 3, floor - 5], [x - R.d * 5, floor - 1], [x - R.d * 2, floor - 5]], 'rgba(255,92,116,' + (.85 - i * .12) + ')'); } }
}
function Boss_draw__royal(previous) {
  const R = this.royal, cx = this.x + this.w / 2, by = this.y + this.h + 2, S = SURFACE * T + 1; if (this.gone) return;
  if (R && this.under) return;                              // out of sight: the mounds or the shadow stand for him
  if (R && this.kind === 'rabbit') { const k = easeOut(clamp(R.t / .6, 0, 1)); ctx.save(); ctx.beginPath(); ctx.rect(cx - 90, S - 160, 180, 160); ctx.clip(); ctx.translate(0, this.h * k); previous.call(this); ctx.restore(); return; }
  if (R && this.kind === 'scorpion') { ctx.save(); ctx.beginPath(); ctx.rect(cx - 90, S - 160, 180, 160); ctx.clip(); ctx.translate(Math.sin(this.t * 40) * R.deep, R.deep * 14); previous.call(this); ctx.restore(); return; }
  if (R && this.kind === 'lion' && R.at === 'start') { const k = clamp(R.t / (.55 * R.k), 0, 1); ctx.save(); ctx.translate(cx, by); ctx.scale(1 + k * .1, 1 - k * .16); ctx.translate(-cx, -by); previous.call(this); ctx.restore(); return; }
  if (this.stuckFor > 0 && this.state === 'idle') { ctx.save(); ctx.translate(cx, by); ctx.rotate(this.dir * (.1 + Math.sin(this.t * 16) * .025)); ctx.translate(-cx, -by + 3); previous.call(this); ctx.restore(); return; }
  if (R && this.kind === 'bear' && this.rear > 0) { ctx.save(); ctx.translate(cx, by); ctx.rotate(-this.dir * this.rear * .5); ctx.translate(-cx, -by); previous.call(this); ctx.restore(); return; }
  previous.call(this);
}

/* ---------- the Daily Challenge opens with the first King ---------- */
function completeLevel__opensDaily(previous) {
  const shut = !dailyReady(); previous(); if (shut && dailyReady() && !DevTools.allUnlocked) deedNews.push({ d: { name: 'Daily Challenge unlocked!', note: 'Find it on the map', icon: 'rabbit' }, t: 0 });
}
