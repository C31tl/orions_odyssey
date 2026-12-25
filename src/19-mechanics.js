LEVELS[4][6].line = 'The tomb. No light but the little you carry.';

/* <<END UNIQUE>> */
/* <<SIGNATURE>> */

/* =====================================================================
   SIGNATURE  -  thirty-five levels, thirty-five different ideas
   Each level owns one mechanic that no other level uses.  All mechanic
   state is plain data (SIG.s and fields on movers) or a function of time.
   ===================================================================== */
let SIG = { m: null, s: { o: [] } };

const pick = (k, list) => list[k % list.length];

const sigObjs = c => SIG.s.o.filter(o => o.c === c);

const feet = p => p.y + p.h;

const mid = p => p.x + p.w / 2;

const touch = (p, x, y, w, h) => overlap(p, { x, y, w, h });

const GY = SURFACE * T;                                  // top of ordinary ground

/* things hang from something: a leafy bough on a trunk, or a post standing on the ground */
function bough(x0, x1, y, trunk) {
  ctx.fillStyle = 'rgba(70,45,25,.85)'; ctx.fillRect(trunk - 5, y, 10, GY - y + 40);
  ctx.strokeStyle = '#5a3a1c'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(trunk, y + 3); ctx.quadraticCurveTo((x0 + x1) / 2, y - 7, x1 + 6, y); if (x0 < trunk) { ctx.moveTo(trunk, y + 3); ctx.lineTo(x0 - 6, y); } ctx.stroke();
  for (let x = Math.min(x0, trunk); x <= x1; x += 17) { disc(ctx, x, y - 8 - hash2(x | 0, 3) * 5, 14, 8, '#35662e'); disc(ctx, x + 6, y - 11, 9, 6, '#4a8238'); }
}

const postTo = (x, y, col) => { ctx.fillStyle = col || 'rgba(80,55,35,.9)'; ctx.fillRect(x - 2, y, 4, GY + 48 - y); ctx.fillRect(x - 5, y - 2, 10, 4); };

/* a moving or temporary platform owned by a mechanic */
class Plat extends Mover {
  constructor(o) { super(0, 0, false); Object.assign(this, { w: 40, h: 8, on: true }, o); }
  update(dt) {
    const px = this.x, py = this.y, p = G.player;
    MECH_BY[this.key].plat(this, dt, p);
    this.dx = this.x - px; this.dy = this.y - py;
    if (p.riding === this) {
      if (!this.on) p.riding = null;
      else {
        if (!boxHitsSolid(p.x + this.dx, p.y, p.w, p.h)) p.x += this.dx;
        p.y = this.y - p.h - .01;
      }
    }
  }
  carry(p, prevBottom) { return this.on && super.carry(p, prevBottom); }
  draw() { if (this.look) this.look(); }
}

Plat.prototype.look = function () { MECH_BY[this.key].look(this); };

const addPlat = o => G.movers.push(new Plat(Object.assign({ key: SIG.s.m.key }, o)));

/* every section is a list of builder calls on the piece() helper; k = 0..5 */
const MECH = [
/* ================= GRASSLANDS ================= */
[
{ key: 'meadow', name: 'Meadow Morning', line: 'Stomp, hop, and bump the blossom crates for coins.', mk: '3', w: 36,
  make(g, k) {
    const d = pick(k, [
      { c: [9, 10, 11], e: [20, 30], h: [[24, 3, 1]] },
      { c: [8, 17, 18], e: [13, 28], h: [[22, 2, 1], [24, 2, 2]] },
      { c: [12, 13, 24], e: [18, 31], p: [[20, 2]] },
      { c: [7, 8, 27], e: [12, 24], h: [[16, 4, 1]], p: [[29, 2]] },
      { c: [14, 15, 16], e: [9, 27, 31], p: [[21, 3]] },
      { c: [6, 19, 20], e: [15, 26], h: [[9, 2, 1], [11, 3, 2]], p: [[23, 2]] }]);
    for (const x of d.c) g.put(x, 4, '3');
    for (const [x, n, h] of d.h || []) { g.hill(x, n, h); g.coins(x, h + 2, n); }
    for (const [x, n] of d.p || []) { g.pit(x, n); g.coins(x, 3, n); }
    for (const x of d.e) g.put(x, 1, 'e');
    g.coins(3 + k % 3, 2, 3);
  },
  start(s) { for (const o of s.o) setTile(o.tx, o.ty, '#'); },
  update(s, dt, p) {
    for (const o of s.o) {
      o.bump = approach(o.bump || 0, 0, dt * 5);
      if (!o.used && bonded('meadow') && p.attackTime > 0 && Math.abs(mid(p) - o.x) < 34 && Math.abs(p.y - o.y) < 60) openCrate(o, false);
      if (o.used) taskHit('crate' + o.tx);
      if (!o.used && p.hitHead && Math.abs(mid(p) - o.x) < 13 && Math.abs(p.y - (o.y + T)) < 4) {
        openCrate(o, false);
      }
    }
  },
  draw(s) {
    for (const o of s.o) {
      const y = o.y - Math.sin((o.bump || 0) * Math.PI) * 5;
      ctx.fillStyle = o.used ? '#8a7a66' : '#c8842c'; ctx.fillRect(o.x - 8, y, 16, 16);
      ctx.strokeStyle = o.used ? '#5a5046' : '#7a4a14'; ctx.lineWidth = 1.5; ctx.strokeRect(o.x - 7.2, y + .8, 14.4, 14.4);
      if (!o.used) { for (let i = 0; i < 5; i++) disc(ctx, o.x + Math.cos(i * TAU / 5 - 1.57) * 3.6, y + 8 + Math.sin(i * TAU / 5 - 1.57) * 3.6, 2.2, 2.2, '#fff3f6'); disc(ctx, o.x, y + 8, 2, 2, '#ffd23f'); }
    }
  } },
{ key: 'puff', name: 'Caps and Dandelions', line: 'Float on dandelions. Press jump on a mushroom for a big bounce.', mk: '34', w: 36,
  make(g, k) {
    if (k >= 2) {
      const [h, gap] = pick(k - 2, [[7, 10], [8, 12], [9, 13], [10, 15]]);
      g.put(5, 1, '3'); g.hill(9, 4, h); g.coins(9, h + 2, 4);
      g.pit(13, gap); g.put(15, h, '4'); if (gap > 11) g.put(21, h - 3, '4');
      g.coins(17, h - 1, 3, 2); g.put(13 + gap + 3, 1, 'e');
      return;
    }
    const [gap, h] = pick(k, [[13, 3], [15, 4], [17, 2], [16, 5], [19, 3], [21, 4]]);
    g.pit(8, gap);
    g.put(6, 2, '4');
    for (let x = 8 + 7; x < 8 + gap - 3; x += 7) g.put(x, h, '4');
    g.coins(11, h + 2, 4, 2);
    if (k % 2) g.plat(8 + Math.floor(gap / 2) - 1, 1, 3);
    g.put(31, 1, 'e');
  },
  update(s, dt, p) {
    s.press = Keys.pressed('jump') || Keys.pressed('jumpAlt') ? .2 : Math.max(0, (s.press || 0) - dt);
    for (const o of sigObjs('3')) {
      o.sq = Math.max(0, (o.sq || 0) - dt * 4);
      if (p.vy >= 0 && touch(p, o.x - 9, o.y + 4, 18, 12)) {
        const big = s.press > 0;
        p.vy = big ? -600 : -300; p.springing = true; p.riding = null; p.flaps = 0; o.sq = 1; s.press = 0; s.float = 0;
        Sound.play('spring'); burst(o.x, o.y + 6, big ? '#fff59a' : '#ffb0d0', big ? 16 : 6, 90);
      }
    }
    for (const o of sigObjs('4')) {
      o.wait = Math.max(0, (o.wait || 0) - dt);
      if (!o.wait && touch(p, o.x - 9, o.y - 10, 18, 20)) {
        o.wait = 1.6; s.float = bonded('puff') ? 5 : 2.4; taskHit('puff' + o.tx); p.vy = -230; p.springing = true; p.flaps = 0; Sound.play('flap'); burst(o.x, o.y, '#fff', 14, 60);
      }
    }
    if (p.onGround) s.float = 0;
    if (s.float > 0) { s.float -= dt; if (p.vy > 34) p.vy = 34; }
  },
  draw(s, t) {
    for (const o of sigObjs('3')) {
      const sq = (o.sq || 0) * 5;
      ctx.fillStyle = '#f4e6c8'; ctx.fillRect(o.x - 3, o.y + 7 + sq, 6, 9 - sq);
      disc(ctx, o.x, o.y + 7 + sq, 11 + sq * .5, 6 - sq * .4, '#e0364f');
      for (const dx of [-6, 0, 5]) disc(ctx, o.x + dx, o.y + 5 + sq, 1.8, 1.4, '#fff');
    }
    for (const o of sigObjs('4')) {
      ctx.strokeStyle = '#5f9a3a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(o.x, o.y + 4); ctx.lineTo(o.x + Math.sin(t * 2 + o.x) * 3, o.y + 22); ctx.stroke();
      ctx.globalAlpha = o.wait ? .25 : 1;
      for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t * .4; disc(ctx, o.x + Math.cos(a) * 7, o.y + Math.sin(a) * 7, 1.6, 1.6, '#fff'); }
      disc(ctx, o.x, o.y, 2.5, 2.5, '#e8d060'); ctx.globalAlpha = 1;
    }
    if (s.float > 0) { const p = G.player; for (let i = 0; i < 5; i++) disc(ctx, mid(p) - 10 + i * 5, p.y - 8 - Math.sin(t * 8 + i) * 2, 1.4, 1.4, '#fff'); }
  } },
{ key: 'acorns', name: 'Rolling Acorns', line: 'Giant acorns roll down the hollow. Hop them or climb above.', mk: '5', w: 38, period: 3,
  make(g, k) {
    g.put(34, 1, '5');
    const perch = pick(k, [[10, 22], [8, 17, 26], [15], [9, 24], [12, 20, 28], [17]]);
    for (const x of perch) { g.plat(x, 3 + k % 2, 3); g.coins(x, 5 + k % 2, 3); }
    g.coins(5, 2, 3); g.put(36, 4, 'h');
  },
  log() {                                              // what launches them: drawn over the acorns inside it, but behind anyone passing
    const gap = SIG.s.k % 2 ? 2.4 : 3;
    for (const o of sigObjs('5')) {
      const since = (G.time + o.x * .01) % gap, kick = since < .25 ? (1 - since / .25) * 4 : 0, x = o.x + kick;
      ctx.fillStyle = '#4a2c14'; ctx.fillRect(x - 8, GY - 21, 46, 21);
      ctx.fillStyle = '#7a4a21'; ctx.fillRect(x - 8, GY - 20, 46, 18);
      ctx.fillStyle = '#946034'; ctx.fillRect(x - 6, GY - 18, 42, 3); ctx.fillRect(x, GY - 9, 30, 2);
      disc(ctx, x - 8, GY - 11, 7, 11, '#c99a62'); disc(ctx, x - 8, GY - 11, 5, 8.5, '#1e1008');
      disc(ctx, x + 38, GY - 11, 6, 10.5, '#d9a968'); disc(ctx, x + 38, GY - 11, 3, 6, '#a8743c');
      disc(ctx, x + 14, GY - 21, 9, 3, '#4f8a34');
      if (since < .25) for (let i = 0; i < 3; i++) disc(ctx, x - 16 - since * 50 - i * 5, GY - 14 + (i - 1) * 6, 4 - since * 10, 4 - since * 10, 'rgba(240,230,200,.8)');
    }
  },
  rocks(o) {
    const gap = SIG.s.k % 2 ? 2.4 : 3, sp = 82, span = 33 * T, out = [];
    for (let i = 0; i < 5; i++) {
      const d = ((G.time + i * gap + o.x * .01) % (gap * 5)) * sp;
      const turn = i + ':' + Math.floor((G.time + i * gap + o.x * .01) / (gap * 5));
      if (d < span && !(o.eaten && o.eaten[i] === turn)) out.push({ x: o.x - d, y: GY - 9, i, turn });
    }
    return out;
  },
  update(s, dt, p) { for (const o of sigObjs('5')) for (const r of this.rocks(o)) if (touch(p, r.x - 6, r.y - 6, 12, 14)) { if (bonded('acorns')) { o.eaten = o.eaten || {}; o.eaten[r.i] = r.turn; Save.coins += 2; G.coinsEarned += 2; Sound.play('coin'); floatText(r.x, r.y - 14, '+2', '#ffd23f'); } else p.hurt(r.x + 8); } },
  draw() {
    for (const o of sigObjs('5')) {
      for (const r of this.rocks(o)) {
        ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(-r.x / 9);
        disc(ctx, 0, 1, 8, 9, '#b9772f'); disc(ctx, 0, -5, 9, 5, '#6b4224'); ctx.fillStyle = '#4a2c14'; ctx.fillRect(-1, -12, 2, 3); disc(ctx, -3, 2, 2, 3, '#d99a4e');
        ctx.restore();
      }
    }
    this.log();
  } },
{ key: 'gale', name: 'Ridge Winds', line: 'Watch the flags: leap the wide gaps while the wind is behind you.', mk: '6', w: 38, period: 6,
  make(g, k) {
    const gaps = pick(k, [[[10, 7]], [[8, 7], [23, 6]], [[13, 7]], [[7, 6], [22, 7]], [[17, 7]], [[8, 7], [24, 7]]]);
    for (const [x, n] of gaps) { g.pit(x, n); g.plat(x + Math.floor(n / 2) - 1, 1, 2); g.coins(x + 2, 4, 3, 2); g.put(x - 2, 4, '6'); }
    g.put(35, 1, 'e');
  },
  wind() { return G.time % 6 < 3.4 ? 92 : -70; },
  update(s, dt, p) {
    const f = this.wind() * dt;
    if (f > 0 && bonded('gale') && p.x > s.x0 && p.x < s.x1) p.flaps = 0;
    if (p.x > s.x0 && p.x < s.x1 && !p.onGround && !p.climbing && !boxHitsSolid(p.x + f, p.y, p.w, p.h)) p.x += f;
    else if (p.x > s.x0 && p.x < s.x1 && f < 0 && !boxHitsSolid(p.x + f * .4, p.y, p.w, p.h)) p.x += f * .4;
  },
  draw(s, t) {
    const w = this.wind(), d = Math.sign(w);
    for (const o of sigObjs('6')) {
      ctx.fillStyle = '#6b4a2c'; ctx.fillRect(o.x - 1, o.y - 10, 2, GY - o.y + 10);
      poly(ctx, [[o.x, o.y - 10], [o.x + d * 20, o.y - 6 + Math.sin(t * 14) * 2], [o.x, o.y - 1]], d > 0 ? '#58c04a' : '#e0364f');
    }
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1;
    for (let i = 0; i < 22; i++) { const x = s.x0 + ((hash2(i, 9) * 600 + t * w * 2.4) % 600 + 600) % 600, y = GY - 12 - hash2(i, 3) * 130; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - d * 14, y); ctx.stroke(); }
  } },
{ key: 'thorns', name: 'Living Brambles', line: 'The brambles breathe. Cross when they sink back.', mk: '7', w: 36, period: 3,
  make(g, k) {
    const xs = pick(k, [[8, 14, 20, 26], [8, 10, 17, 19, 27], [9, 13, 17, 21, 25], [8, 16, 18, 26], [10, 12, 14, 24, 26], [8, 12, 18, 22, 28]]);
    for (const x of xs) g.put(x, 1, '7');
    g.coins(11, 3, 2); g.coins(17, 5, 3); g.coins(23, 3, 2);
    if (k > 2) g.plat(15, 4, 3);
    g.put(33, 1, 'e');
  },
  height(o) { const ph = (G.time + o.x * .012) % 3; return ph < 1.3 ? 0 : ph < 1.6 ? (ph - 1.3) / .3 * 8 : ph < 2.7 ? 40 : (3 - ph) / .3 * 40; },
  update(s, dt, p) { for (const o of sigObjs('7')) { const h = this.height(o); if (h > 10 && !bonded('thorns') && touch(p, o.x - 5, GY - h + 4, 10, h - 4)) p.hurt(o.x); } },
  draw() {
    for (const o of sigObjs('7')) {
      const h = this.height(o);
      disc(ctx, o.x, GY, 9, 3, '#2f5a24');
      if (h <= 0) continue;
      ctx.strokeStyle = '#3f7a2c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(o.x, GY); ctx.quadraticCurveTo(o.x + 6, GY - h / 2, o.x - 1, GY - h); ctx.stroke();
      for (let y = 4; y < h; y += 8) { const d = (y / 8 & 1) ? 1 : -1; poly(ctx, [[o.x, GY - y], [o.x + d * 8, GY - y - 4], [o.x, GY - y - 5]], '#c0392b'); }
    }
  } },
{ key: 'mill', name: 'Turning Sails', line: 'Ride the windmill sails across.', mk: '8', w: 36,
  make(g, k) {
    const [gap, h] = pick(k, [[14, 5], [15, 4], [16, 5], [22, 5], [24, 4], [26, 5]]);
    g.pit(8, gap);
    if (gap > 18) { g.put(8 + 5, h, '8'); g.put(8 + gap - 6, h, '8'); g.plat(8 + Math.floor(gap / 2) - 1, 3, 3); }
    else g.put(8 + Math.floor(gap / 2), h, '8');
    g.coins(8 + Math.floor(gap / 2) - 1, h + 4, 3); g.put(8 + gap + 2, 1, 'e');
  },
  start(s) { for (const o of sigObjs('8')) for (let i = 0; i < 3; i++) G.movers.push(new SailMover(o.x, o.y + 8, i * TAU / 3 + o.x)); },
  update(s, dt, p) { if (bonded('mill') && !p.diving && !p.onGround && sigObjs('8').some(o => Math.abs(mid(p) - o.x) < 84) && p.y > GY - 9 * T) { if (p.vy > -40) p.vy = approach(p.vy, -40, 1500 * dt); } },
  draw() { for (const o of sigObjs('8')) { ctx.fillStyle = '#e9d3b4'; ctx.fillRect(o.x - 5, o.y + 12, 10, GY - o.y - 12 + 40); disc(ctx, o.x, o.y + 8, 6, 6, '#4a321c'); } } },
{ key: 'glow', name: 'Glow Worms', line: 'Your light is fading. Gather glow worms to feed it.', mk: '9', w: 36, dark: true,
  make(g, k) {
    g.plat(5, 6, 26, '#');
    const xs = pick(k, [[8, 18, 28], [10, 24], [7, 14, 22, 29], [12, 27], [9, 20, 30], [8, 16, 25]]);
    xs.forEach((x, i) => g.put(x, 2 + (i + k) % 2, '9'));
    pick(k, [[13, 23], [15, 16, 24], [11, 19, 27], [14, 21], [12, 17, 25], [13, 22, 23]]).forEach(x => g.put(x, 1, '^'));
    g.coins(10, 3, 3); g.coins(20, 3, 3); g.put(33, 1, 'e');
  },
  update(s, dt, p) {
    for (const o of sigObjs('9')) if (!o.gone && touch(p, o.x - 8, o.y - 8, 16, 16)) { o.gone = true; taskHit('worm' + o.tx); SIG.fuel = 150; Sound.play('heart'); burst(o.x, o.y, '#d8ff8a', 14, 70); }
  },
  front(s, t) { for (const o of sigObjs('9')) if (!o.gone) { const y = o.y + Math.sin(t * 3 + o.x) * 2; drawGlowWorm(o.x, y, t + o.x); } } }
],
/* ================= SAVANNA ================= */
[
{ key: 'tumble', name: 'Tumbleweed Ferries', line: 'Hop on the bouncing tumbleweeds to cross the thorns.', mk: '34', w: 38, period: 3,
  make(g, k) {
    const gap = pick(k, [14, 17, 19, 22, 24, 26]);
    g.pit(7, gap);
    for (let i = 0, n = gap > 18 ? 2 : 1; i < n; i++) g.put(7 + Math.floor(gap / n * (i + .5)), 2 + (k + i) % 2, '3');
    g.put(36, 1, 'e'); g.coins(10, 5, 4, 3);
    g.run(2, 9, 1, ' ');
    g.put(4, 1, '4'); g.put(7 + gap, 1, '4');
  },
  start(s) {
    const ends = sigObjs('4').map(o => o.x).sort((a, b) => a - b), tumbles = sigObjs('3');
    const l = ends[0] + 8, span = (ends[1] - l) / tumbles.length;
    tumbles.forEach((o, i) => addPlat({ x: o.x, y: o.y + 8, w: 34, a: l + span * i, b: l + span * (i + 1) - 34, base: o.y + 8, ph: i * 1.5 }));
  },
  plat(m) { const u = (1 - Math.cos((G.time + m.ph) * TAU / 6)) / 2; m.x = m.a + (m.b - m.a) * u; m.y = m.base - Math.abs(Math.sin((G.time + m.ph) * TAU / 3)) * 22; const p = G.player; if (p.riding === m && bonded('tumble')) { p.dashReady = true; p.attackCool = 0; } },
  look(m) {
    ctx.save(); ctx.translate(m.x + m.w / 2, m.y + 15); ctx.rotate(m.x / 14); ctx.strokeStyle = '#a9772f'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(0, 0, 17, 8 + i, i * .55, 0, TAU); ctx.stroke(); }
    ctx.restore();
  } },
{ key: 'bees', name: 'Angry Hives', line: 'Bees chase what moves. Stand perfectly still to calm them.', mk: '4', w: 36,
  make(g, k) {
    const xs = pick(k, [[18], [12, 26], [16, 22], [10, 28], [14, 22, 30], [11, 19, 27]]);
    xs.forEach((x, i) => { g.put(x, 6 + (i + k) % 3, '4'); g.plat(x - 2, 3, 5); g.coins(x - 1, 4, 3); });
    g.put(33, 1, 'e');
  },
  start() { for (const o of sigObjs('4')) Object.assign(o, { bx: o.x, by: o.y, mode: 0, still: 0 }); },
  update(s, dt, p) {
    for (const o of sigObjs('4')) {
      const near = Math.hypot(mid(p) - o.x, p.y - o.y) < 110;
      o.still = p.onGround && Math.abs(p.vx) < 8 ? o.still + dt : 0;
      if (!o.mode && near && o.still < .2) { o.mode = 1; Sound.play('warn'); }
      if (o.mode && (o.still > .8 || Math.abs(mid(p) - o.x) > 190)) o.mode = 0;
      const tx = o.mode ? mid(p) : o.x, ty = o.mode ? p.y + 8 : o.y, d = Math.hypot(tx - o.bx, ty - o.by) || 1, sp = (o.mode ? 72 : 110) * dt;
      o.bx += (tx - o.bx) / d * Math.min(sp, d); o.by += (ty - o.by) / d * Math.min(sp, d);
      if (o.mode && !bonded('bees') && touch(p, o.bx - 5, o.by - 5, 10, 10)) { p.hurt(o.bx); o.mode = 0; o.bx = o.x; o.by = o.y; }
    }
  },
  draw(s, t) {
    for (const o of sigObjs('4')) {
      bough(o.x - 14, o.x + 14, o.y - 24, o.x - 34);
      ctx.fillStyle = '#6b4a2c'; ctx.fillRect(o.x - 1, o.y - 22, 2, 16);
      for (let i = 0; i < 4; i++) disc(ctx, o.x, o.y - 6 + i * 4, 8 - Math.abs(i - 1.5) * 2, 3, i % 2 ? '#c8881c' : '#e8a82c');
      for (let i = 0; i < 9; i++) { const x = o.bx + Math.sin(t * 9 + i * 2.1) * 9, y = o.by + Math.cos(t * 11 + i) * 7; ctx.fillStyle = '#221400'; ctx.fillRect(x, y, 3, 2); ctx.fillStyle = o.mode ? '#ff5030' : '#ffd830'; ctx.fillRect(x + 1, y, 1, 2); }
    }
  } },
{ key: 'stampede', name: 'Stampede', line: 'When the ground shakes, get to high ground, or bounce off their backs.', mk: '', w: 36,
  make(g, k) {
    const set = pick(k, [[[7, 2, 3], [18, 3, 4], [28, 2, 3]], [[6, 3, 3], [13, 2, 2], [20, 3, 2], [27, 3, 4]], [[9, 2, 6], [23, 3, 6]], [[5, 2, 2], [11, 4, 3], [19, 2, 2], [26, 4, 3]], [[8, 3, 8], [24, 2, 5]], [[6, 2, 3], [12, 4, 3], [18, 6, 4], [26, 3, 4]]]);
    for (const [x, h, n] of set) { g.hill(x, n, h); g.coins(x, h + 2, n); }
    g.put(34, 1, 'e');
  } },
{ key: 'devils', name: 'Dust Devils', line: 'Step into a dust devil and let it throw you.', mk: '5', w: 36,
  make(g, k) {
    const h = pick(k, [8, 9, 8, 9, 9, 9]);
    g.put(7 + k % 3, 1, '5'); g.hill(13, 7, h); g.coins(14, h + 2, 5);
    if (k % 2) { g.put(23, 1, '5'); g.plat(27, h, 5); g.coins(27, h + 2, 4); }
    else { g.pit(23, 5); g.plat(24, 4, 3); }
    g.put(34, 1, 'e');
  },
  update(s, dt, p) {
    for (const o of sigObjs('5')) {
      o.wait = Math.max(0, (o.wait || 0) - dt);
      const x = o.x + Math.sin(G.time * 1.4 + o.x) * 18;
      if (!o.wait && Math.abs(mid(p) - x) < 12 && feet(p) > GY - 52 && feet(p) <= GY + 4) { p.vy = bonded('devils') ? -665 : -590; taskHit('devil' + o.tx); p.springing = true; p.riding = null; p.flaps = 0; o.wait = 1.2; Sound.play('spring'); }
    }
  },
  draw(s, t) {
    for (const o of sigObjs('5')) {
      const x = o.x + Math.sin(G.time * 1.4 + o.x) * 18;
      for (let i = 0; i < 10; i++) { ctx.strokeStyle = 'rgba(190,140,80,' + (.85 - i * .06) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x + Math.sin(t * 8 + i) * 3, GY - 3 - i * 6, 4 + i * 1.6, 2.5, 0, t * 9 + i, t * 9 + i + 4.6); ctx.stroke(); }
    }
  } },
{ key: 'teeter', name: 'Teeter Bones', line: 'The old bones tip under your weight. Keep your balance.', mk: '6', w: 38,
  make(g, k) {
    const n = pick(k, [1, 2, 2, 3, 3, 3]), gap = n * 6 + 2 + k % 2;
    g.pit(7, gap);
    for (let i = 0; i < n; i++) { const h = k === 5 ? [2, 1, 2][i] + (i === 1 ? 1 : 0) : 1 + (i + k) % 2; g.put(10 + i * 6, h, '6'); g.coins(9 + i * 6, h + 3, 3); }
    g.put(7 + gap + 2, 1, 'e');
  },
  start() { for (const o of sigObjs('6')) addPlat({ x: o.x - 34, y: o.y + 10, w: 68, cx: o.x, cy: o.y + 10, ang: 0 }); },
  plat(m, dt, p) {
    const on = p.riding === m, want = on ? clamp((mid(p) - m.cx) / 34, -1, 1) * (bonded('teeter') ? .08 : .34) : 0;
    m.ang = approach(m.ang, want, dt * .8);
    m.y = m.cy + (on ? (mid(p) - m.cx) * Math.tan(m.ang) : 0);
    if (on) { const push = Math.sin(m.ang) * 130 * dt; if (!boxHitsSolid(p.x + push, p.y, p.w, p.h)) p.x += push; }
  },
  look(m) {
    ctx.save(); ctx.translate(m.cx, m.cy + 4); poly(ctx, [[-7, 16], [0, 2], [7, 16]], '#9a6a3a'); ctx.rotate(m.ang);
    ctx.fillStyle = '#efe2c6'; ctx.fillRect(-34, -4, 68, 7); for (const x of [-34, 34]) { disc(ctx, x, -4, 4, 4, '#efe2c6'); disc(ctx, x, 3, 4, 4, '#efe2c6'); }
    ctx.restore();
  } },
{ key: 'storm', name: 'Storm Clouds', line: 'Lightning on the rods wakes the clouds. Cross while they glow.', mk: '7', w: 38, period: 5,
  make(g, k) {
    const n = pick(k, [2, 3, 3, 4, 3, 4]), gap = n * 5 + 1;
    g.pit(7, gap);
    for (let i = 0; i < n; i++) { const h = 1 + pick(k, [[0, 1], [0, 1, 0], [1, 2, 1], [0, 1, 2, 1], [2, 1, 0], [1, 0, 1, 0]])[i % [2, 3, 3, 4, 3, 4][k % 6]]; g.put(9 + i * 5, h, '7'); g.coins(8 + i * 5, h + 2, 3); }
    g.put(4, 1, '8'); g.put(7 + gap + 2, 1, 'e');
  },
  start() { for (const o of sigObjs('7')) addPlat({ x: o.x - 24, y: o.y + 8, w: 48, on: false }); },
  update(s, dt, p) { s.awake = bonded('storm') && p.attackTime > 0 ? 4 : Math.max(0, (s.awake || 0) - dt); },
  plat(m) { m.on = (G.time % 5) > .8 && (G.time % 5) < 4.4 || SIG.s.awake > 0; },
  look(m) {
    ctx.globalAlpha = m.on ? 1 : .22;
    for (let i = 0; i < 4; i++) disc(ctx, m.x + 7 + i * 11, m.y + 6, 9, 6, m.on ? '#dfe8ff' : '#8890a8');
    ctx.globalAlpha = 1;
  },
  draw(s, t) {
    for (const o of sigObjs('8')) {
      ctx.fillStyle = '#555c6e'; ctx.fillRect(o.x - 1, o.y - 40, 2, 56); disc(ctx, o.x, o.y - 40, 3, 3, '#c8d0e8');
      if (t % 5 < .7 || t % 5 > 4.7) { ctx.strokeStyle = t % 5 < .7 ? '#fffbe0' : 'rgba(255,251,224,.3)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(o.x + 14, o.y - 150); ctx.lineTo(o.x - 6, o.y - 100); ctx.lineTo(o.x + 8, o.y - 76); ctx.lineTo(o.x, o.y - 40); ctx.stroke(); }
    }
  } },
{ key: 'crush', name: 'Stone Jaws', line: 'The citadel slabs slam in turn. Time your run.', mk: '9', w: 38, period: 3,
  make(g, k) {
    const xs = pick(k, [[10, 18, 26], [9, 14, 24, 29], [10, 15, 20, 25], [8, 17, 20, 29], [9, 13, 17, 21, 29], [10, 14, 22, 26, 30]]);
    for (const x of xs) g.put(x, 7, '9');
    for (const x of [13, 22]) g.coins(x, 2, 2);
    g.put(34, 1, 'e');
  },
  drop(o) { const ph = (G.time + o.x * .009) % 3; return ph < 1.7 ? 0 : ph < 1.9 ? (ph - 1.7) / .2 : ph < 2.3 ? 1 : 1 - (ph - 2.3) / .7; },
  update(s, dt, p) { for (const o of sigObjs('9')) { const d = this.drop(o); if (d > .6 && !bonded('crush') && touch(p, o.x - 11, o.y - 8, 22, (GY - o.y) * d + 8)) p.hurt(o.x); } },
  draw() {
    const all = sigObjs('9');
    if (all.length) {
      const xs = all.map(o => o.x), x0 = Math.min(...xs) - 30, x1 = Math.max(...xs) + 30, y = all[0].y - 70;
      for (const x of [x0, x1]) { ctx.fillStyle = 'rgba(100,55,42,.85)'; ctx.fillRect(x - 7, y, 14, GY - y); }
      ctx.fillStyle = '#7a4436'; ctx.fillRect(x0 - 12, y, x1 - x0 + 24, 14); ctx.fillStyle = '#a5654e'; ctx.fillRect(x0 - 12, y, x1 - x0 + 24, 3);
    }
    for (const o of all) {
      const y = o.y - 8 + (GY - o.y - 14) * this.drop(o);
      ctx.fillStyle = '#4a2a20'; ctx.fillRect(o.x - 2, o.y - 60, 4, y - o.y + 60);
      ctx.fillStyle = '#8a5040'; ctx.fillRect(o.x - 12, y, 24, 16); ctx.fillStyle = '#b06a50'; ctx.fillRect(o.x - 12, y, 24, 3);
      for (let i = -12; i < 12; i += 6) poly(ctx, [[o.x + i, y + 16], [o.x + i + 3, y + 22], [o.x + i + 6, y + 16]], '#e8d8c0');
    }
  } }
],
/* ================= FOREST ================= */
[
{ key: 'sap', name: 'Sticky Sap', line: 'Sap grips your feet. Jump before you step in it.', mk: '3', w: 36,
  make(g, k) {
    const set = pick(k, [[[8, 5], [20, 5]], [[7, 4], [15, 4], [23, 4]], [[9, 6], [23, 6]], [[8, 3], [15, 7], [28, 3]], [[7, 5], [16, 5], [25, 5]], [[9, 8], [22, 8]]]);
    set.forEach(([x, n], i) => { for (let j = 0; j < n; j++) g.put(x + j, 1, '3'); g.run(x + n, 1, 1, '^'); g.coins(x + 1, 4, n - 1); if (n > 5) g.plat(x + 2, 3, 3); });
    g.put(34, 1, 'e');
  },
  update(s, dt, p) {
    const stuck = !bonded('sap') && sigObjs('3').some(o => !this.amber(s, o) && touch(p, o.x - 8, o.y + 10, 16, 8));
    if (stuck && p.onGround) { taskFail(); p.vx = clamp(p.vx, -38, 38); s.stuck = .1; } else s.stuck = Math.max(0, (s.stuck || 0) - dt);
    if (s.stuck > 0 && p.vy < -150) p.vy = -150;
  },
  /* from the second stage on, a shaft of sunlight wanders through: sap turns to hard amber while it is lit */
  beam(s) { const w = s.x1 - s.x0 + 160; return s.x0 - 80 + (G.time * 62) % w; },
  amber(s, o) { return s.k > 1 && Math.abs(o.x - this.beam(s)) < 50; },
  front(s) {
    if (s.k < 2) return;
    const x = this.beam(s), y = GY - 230;
    for (const [w, a] of [[50, .10], [34, .10]]) poly(ctx, [[x - w + 60, y], [x + w + 60, y], [x + w, GY], [x - w, GY]], 'rgba(255,240,170,' + a + ')');
    for (let i = 0; i < 9; i++) { const u = (G.time * .12 + hash2(i, 5)) % 1; ctx.fillStyle = 'rgba(255,248,205,.8)'; ctx.fillRect(x - 36 + hash2(i, 6) * 72 + 60 * (1 - u), y + u * 230, 1.6, 1.6); }
  },
  draw(s, t) { for (const o of sigObjs('3')) { if (this.amber(s, o)) { ctx.fillStyle = '#e8a83a'; ctx.fillRect(o.x - 8, o.y + 12, 16, 4); ctx.fillStyle = '#fff0b0'; ctx.fillRect(o.x - 8, o.y + 12, 16, 1.4); ctx.fillRect(o.x - 3 + (o.tx % 3) * 3, o.y + 14, 3, 1); continue; } ctx.fillStyle = '#c8901c'; ctx.fillRect(o.x - 8, o.y + 11, 16, 5); disc(ctx, o.x + Math.sin(o.x) * 4, o.y + 12, 3, 2 + Math.sin(t * 2 + o.x), '#ffd050'); } } },
{ key: 'rope', name: 'Swinging Vines', line: 'Leap onto a swinging vine, then jump off at the top of the swing.', mk: '4', w: 38, period: 2.8,
  make(g, k) {
    const n = pick(k, [1, 1, 2, 2, 2, 2]), gap = n === 1 ? 11 + k : [17, 18, 19, 16][k - 2];
    g.pit(8, gap);
    for (let i = 0; i < n; i++) g.put(8 + Math.floor(gap / n * (i + .5)), 10, '4');
    g.coins(11, 6, 4, 2); g.put(8 + gap + 2, 1, 'e');
  },
  end(o) { const a = Math.sin(G.time * TAU / 2.8 + (o.i || 0) * Math.PI) * 1.0; return { x: o.x + Math.sin(a) * 92, y: o.y + Math.cos(a) * 92, a }; },
  start() { sigObjs('4').forEach((o, i) => o.i = i); },
  update(s, dt, p) {
    s.cool = Math.max(0, (s.cool || 0) - dt);
    if (s.hold !== undefined && s.hold !== null) {
      const o = sigObjs('4')[s.hold], e = this.end(o), jump = Keys.pressed('jump') || Keys.pressed('jumpAlt');
      const speed = Math.cos(G.time * TAU / 2.8 + o.i * Math.PI);
      p.x = e.x - p.w / 2; p.y = e.y - 4; p.vx = 0; p.vy = 0; p.inv = Math.max(p.inv, 0); p.flaps = 0;
      if (jump) { const far = bonded('rope') ? 1.25 : 1; p.vx = speed * 250 * far; p.vy = (-360 - Math.abs(speed) * 40) * (far > 1 ? 1.08 : 1); p.springing = true; s.fly = p.vx; s.hold = null; s.cool = .35; Sound.play('jump'); }
    } else {
      if (s.fly) { if (p.onGround) s.fly = 0; else p.vx = approach(p.vx, s.fly, 900 * dt); }
      if (!s.cool) sigObjs('4').forEach((o, i) => { const e = this.end(o); if (touch(p, e.x - 10, e.y - 12, 20, 24)) { s.hold = i; taskHit('vine' + o.tx); s.fly = 0; Sound.play('flap'); } });
    }
  },
  draw() {
    const tops = sigObjs('4');
    if (tops.length) bough(tops[0].x - 20, tops[tops.length - 1].x + 20, tops[0].y - 4, tops[0].x - 110);
    for (const o of tops) {
      const e = this.end(o);
      ctx.strokeStyle = '#3f7a35'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(e.x, e.y); ctx.stroke();
      for (let u = .2; u < 1; u += .2) disc(ctx, o.x + (e.x - o.x) * u + 3, o.y + (e.y - o.y) * u, 3.5, 2, '#58a845');
      disc(ctx, e.x, e.y, 5, 5, '#8fd060'); disc(ctx, o.x, o.y, 8, 5, '#2f5a24');
    }
  } },
{ key: 'howl', name: 'The Great Howl', line: 'When the howl comes, shelter behind a standing stone.', mk: '5', w: 40, period: 5,
  make(g, k) {
    const xs = pick(k, [[11, 20, 29], [13, 26], [9, 17, 25, 33], [12, 23, 31], [10, 21, 32], [14, 24, 33]]);
    for (const x of xs) { g.hill(x, 1, 2); g.coins(x - 1, 2, 1); }
    pick(k, [[7, 16], [8, 19], [13], [8, 17, 27], [15, 27], [9, 19]]).forEach(x => g.put(x, 1, '^'));
    g.put(36, 1, '5'); g.coins(15, 4, 3); g.put(38, 1, 'e');
  },
  phase() { const t = G.time % 5; return t < 2.8 ? 0 : t < 3.8 ? 1 : 2; },
  safe(p) { const ty = Math.floor((feet(p) - 6) / T); for (let tx = Math.floor((p.x + p.w) / T); tx <= Math.floor((p.x + p.w + 40) / T); tx++) if (isSolidTile(tileAt(tx, ty))) return true; return false; },
  update(s, dt, p) {
    if (this.phase() === 2 && p.x > s.x0 + 70 && p.x < s.x1 && this.safe(p)) taskHit('howl' + Math.floor(G.time / 5));
    if (this.phase() === 2 && !bonded('howl') && p.x > s.x0 + 70 && p.x < s.x1 && !this.safe(p) && !boxHitsSolid(p.x - 130 * dt, p.y, p.w, p.h)) p.x -= 130 * dt;
  },
  draw(s, t) {
    const ph = this.phase();
    for (const o of sigObjs('5')) { disc(ctx, o.x, o.y + 4, 12, 9, '#4a4f66'); disc(ctx, o.x - 9, o.y - 4, 7, 7, '#5a6078'); poly(ctx, [[o.x - 14, o.y - 8], [o.x - 12, o.y - 20], [o.x - 7, o.y - 10]], '#5a6078'); if (ph) text(ph === 1 ? '!' : 'AWOOO', o.x - 8, o.y - 34, ph === 1 ? 14 : 9, '#cfd8ff', 'center'); }
    if (ph === 2) { ctx.strokeStyle = 'rgba(207,216,255,.6)'; ctx.lineWidth = 2; for (let i = 0; i < 9; i++) { const x = s.x1 - ((t * 260 + i * 70) % (s.x1 - s.x0)); ctx.beginPath(); ctx.arc(x, GY - 30 - (i % 3) * 22, 9, 1.9, 4.4); ctx.stroke(); } }
  } },
{ key: 'watch', name: 'The Watcher', line: 'Freeze while the great owl\u2019s eyes are open.', mk: '6', w: 38, period: 4.6,
  make(g, k) {
    pick(k, [[13, 25], [10, 19, 28], [16, 17, 27], [12, 22, 31], [9, 18, 19, 29], [14, 23, 30]]).forEach(x => g.put(x, 1, '^'));
    g.put(19, 7, '6');
    g.plat(8 + k % 3 * 2, 3, 3); g.plat(23 + k % 2 * 3, 3, 3); g.coins(14, 3, 3); g.coins(24, 5, 3); g.put(35, 1, 'e');
  },
  open() { const t = G.time % 4.6; return t > 3.3 ? 2 : t > 2.6 ? 1 : 0; },
  update(s, dt, p) {
    if (this.open() === 2 && !bonded('watch') && p.x > s.x0 + 40 && p.x < s.x1 - 40 && (Math.abs(p.vx) > 14 || !p.onGround) && G.time % 4.6 > 3.5) p.hurt(p.x + p.dir * 20);
  },
  draw() {
    const st = this.open();
    for (const o of sigObjs('6')) {
      bough(o.x - 30, o.x + 30, o.y + 28, o.x - 62);
      for (const d of [-9, 9]) { ctx.fillStyle = '#e8a33d'; ctx.fillRect(o.x + d - 3, o.y + 23, 6, 5); }
      disc(ctx, o.x, o.y, 30, 26, '#2a2440'); poly(ctx, [[o.x - 28, o.y - 14], [o.x - 22, o.y - 38], [o.x - 10, o.y - 22]], '#2a2440'); poly(ctx, [[o.x + 28, o.y - 14], [o.x + 22, o.y - 38], [o.x + 10, o.y - 22]], '#2a2440');
      for (const d of [-12, 12]) { if (st) { disc(ctx, o.x + d, o.y - 3, 9, st === 2 ? 9 : 3, '#ffd830'); disc(ctx, o.x + d, o.y - 3, 3, st === 2 ? 4 : 2, '#14101c'); } else { ctx.fillStyle = '#6a608a'; ctx.fillRect(o.x + d - 8, o.y - 4, 16, 2); } }
      poly(ctx, [[o.x - 4, o.y + 7], [o.x + 4, o.y + 7], [o.x, o.y + 15]], '#e8a33d');
      if (st === 2) { ctx.fillStyle = 'rgba(255,216,48,.09)'; ctx.fillRect(o.x - 190, o.y - 30, 380, GY - o.y + 30); }
    }
  } },
{ key: 'flood', name: 'Rising Flood', line: 'The river is coming up. Climb!', mk: '7', w: 40,
  make(g, k) {
    const hs = pick(k, [[2, 4, 6, 8, 8, 6], [3, 5, 7, 9, 7, 5], [2, 5, 7, 7, 9, 6], [3, 4, 6, 8, 10, 7], [2, 4, 7, 9, 9, 8], [3, 6, 8, 10, 8, 6]]);
    hs.forEach((h, i) => { g.plat(7 + i * 5, h, k > 2 ? 3 : 4); g.coins(8 + i * 5, h + 2, 2); });
    g.put(6, 1, '7'); g.put(37, 1, 'e');
  },
  update(s, dt, p) {
    const inside = p.x > s.x0 + 90 && p.x < s.x1 - 40;
    if (!inside) { s.water = GY + 8; return; }
    s.water = Math.max(GY - 8 * T, (s.water === undefined ? GY + 8 : s.water) - dt * (Save.settings.easy ? 9 : 13));
    if (bonded('flood') && feet(p) > s.water + 4) { p.vy = Math.min(p.vy, -380); p.springing = true; p.riding = null; Sound.play('splash'); burst(mid(p), s.water, '#dff4ff', 10, 90); }
    else if (feet(p) > s.water + 8) { s.water = GY + 8; p.safeX = s.x0 + 40; p.safeY = GY - p.h; p.fallOut(); }
  },
  front(s, t) {
    const y = s.water === undefined ? GY + 8 : s.water;
    ctx.fillStyle = 'rgba(60,140,200,.55)'; ctx.fillRect(s.x0 + 90, y, s.x1 - s.x0 - 130, GY + 80 - y);
    ctx.fillStyle = '#cdeeff'; for (let x = s.x0 + 90; x < s.x1 - 48; x += 12) ctx.fillRect(x, y + Math.sin(t * 4 + x) * 2, 8, 2);
  } },
{ key: 'roots', name: 'Waking Roots', line: 'Touch a glowing bulb and the roots grow a bridge, for a while.', mk: '89', w: 38,
  make(g, k) {
    const gap = pick(k, [10, 12, 14, 18, 20, 22]), two = gap > 16;
    g.pit(9, gap); g.put(6, 1, '8'); g.put(9, 1, '9');
    if (two) { g.plat(9 + Math.floor(gap / 2) - 1, 1, 3, '='); g.put(9 + Math.floor(gap / 2), 2, '8'); }
    g.put(9 + gap, 1, '9'); g.coins(12, 3, 4, 2); g.put(9 + gap + 3, 1, 'e');
  },
  start() {
    const marks = sigObjs('9').map(o => o.x).sort((a, b) => a - b), bulbs = sigObjs('8').sort((a, b) => a.x - b.x);
    const l = marks[0] - 8, r = marks[1] - 8, n = bulbs.length;
    bulbs.forEach((b, i) => {
      const a = l + (r - l) / n * i, z = l + (r - l) / n * (i + 1);
      b.left = 0; b.id = i;
      for (let x = a; x < z - 1; x += 40) addPlat({ x, y: GY, w: Math.min(40, z - x), bulb: i, on: false });
    });
  },
  update(s, dt, p) {
    for (const o of sigObjs('8')) {
      o.left = Math.max(0, o.left - dt);
      if (o.left < 1 && touch(p, o.x - 9, o.y - 4, 18, 20)) { taskHit('bulb' + o.tx); o.left = (Save.settings.easy ? 7 : 5) * (bonded('roots') ? 2 : 1); Sound.play('magic'); burst(o.x, o.y + 4, '#9dff8a', 14, 80); }
    }
  },
  plat(m) { const b = sigObjs('8').find(o => o.id === m.bulb); m.on = !!b && b.left > 0; m.blink = m.on && b.left < 1.4; },
  look(m) {
    if (!m.on) { ctx.fillStyle = 'rgba(140,100,60,.18)'; ctx.fillRect(m.x, m.y + 2, m.w, 3); return; }
    if (m.blink && Math.floor(G.time * 12) % 2) return;
    ctx.fillStyle = '#7a5230'; ctx.fillRect(m.x, m.y, m.w, 6); ctx.strokeStyle = '#5a3a1c'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = 0; x <= m.w; x += 8) ctx.lineTo(m.x + x, m.y + 6 + (x / 8 % 2) * 5); ctx.stroke(); disc(ctx, m.x + 8, m.y, 4, 2, '#58a845');
  },
  draw(s, t) { for (const o of sigObjs('8')) { disc(ctx, o.x, o.y + 8, 12, 12, 'rgba(157,255,138,' + (.2 + Math.sin(t * 4) * .08) + ')'); disc(ctx, o.x, o.y + 9, 6, 7, o.left ? '#e8ffd8' : '#6fdc5a'); ctx.fillStyle = '#3f7a35'; ctx.fillRect(o.x - 1, o.y - 2, 2, 5); } } },
{ key: 'hollow', name: 'Hollow Doors', line: 'Step into a hollow tree to come out of its twin.', mk: '8', w: 40,
  make(g, k) {
    const [wx, two] = pick(k, [[18, 0], [16, 0], [22, 0], [13, 1], [14, 1], [12, 1]]);
    for (let h = 1; h <= 13; h++) g.run(wx, h, 2, '#');
    g.put(wx - 5, 1, '8'); g.put(wx + 5, 1, '8'); g.coins(wx - 9, 2, 3); g.coins(wx + 8, 2, 3);
    if (two) { for (let h = 1; h <= 13; h++) g.run(wx + 13, h, 2, '#'); g.put(wx + 10, 1 + 0, '8'); g.put(wx + 18, 1, '8'); g.coins(wx + 6, 4, 2); }
    else g.put(wx + 12, 1, 'e');
    if (k % 3 === 2) g.put(wx - 9, 1, '^');
  },
  start() { sigObjs('8').sort((a, b) => a.x - b.x).forEach((o, i) => { o.i = i; }); },
  update(s, dt, p) {
    s.cool = Math.max(0, (s.cool || 0) - dt);
    const d = sigObjs('8').sort((a, b) => a.i - b.i);
    for (const o of d) if (!s.cool && touch(p, o.x - 5, o.y, 10, 16)) {
      const to = d[o.i ^ 1];
      if (!to) break;
      const nx = to.x - p.w / 2;
      taskHit('door' + o.tx);
      if (bonded('hollow') && !o.nuts) { o.nuts = true; for (let i = 0; i < 4; i++) G.items.push({ kind: 'coin', x: to.x + 14 + i * 12, y: to.y + 2, t: i, id: 'nut' + o.tx + '.' + i + '.' + G.stageIndex }); }
      burst(mid(p), p.y + 8, '#c9a2ff', 14, 80); p.x = nx; p.y = to.y + T - p.h - .5; p.vy = 0; s.cool = .9; Sound.play('magic');
      G.cam.x = clamp(p.x - VW / ZOOM / 3, 0, Math.max(0, G.level.w * T - VW / ZOOM));
      break;
    }
  },
  draw(s, t) { for (const o of sigObjs('8')) { ctx.fillStyle = '#5a3a1c'; ctx.fillRect(o.x - 14, o.y - 24, 28, 40); disc(ctx, o.x, o.y - 26, 22, 14, '#2f6a3a'); disc(ctx, o.x, o.y + 4, 8, 12, '#14081c'); disc(ctx, o.x, o.y + 4, 4 + Math.sin(t * 5 + o.i) * 2, 7, 'rgba(201,162,255,.7)'); text(String.fromCharCode(65 + (o.i >> 1)), o.x, o.y - 20, 8, '#f0e0ff', 'center'); } } }
],
/* ================= ANTARCTICA ================= */
[
{ key: 'skate', name: 'Glass Ice', line: 'Nothing grips here. Plan your slides, and bowl the snowmen over.', mk: '3', w: 38,
  make(g, k) {
    g.run(3, 0, 32, 'i');
    const set = pick(k, [{ p: [[14, 2], [24, 2]], h: [] }, { p: [[12, 3], [25, 3]], h: [[19, 2, 1]] }, { p: [[10, 2], [18, 3], [28, 2]], h: [] }, { p: [[13, 4], [26, 4]], h: [[7, 2, 1], [21, 2, 2]] }, { p: [[9, 3], [16, 3], [23, 3], [30, 2]], h: [] }, { p: [[11, 4], [21, 5]], h: [[17, 1, 2], [29, 2, 2]] }]);
    for (const [x, n] of set.p) { g.pit(x, n); g.coins(x, 4, n); }
    for (const [x, n, h] of set.h) g.hill(x, n, h, 'i');
    const free = x => !set.p.some(([a, n]) => x >= a - 1 && x <= a + n) && !set.h.some(([a, n]) => x >= a - 1 && x <= a + n);
    let last = 0; for (let x = 5; x < 35; x++) if (free(x) && x - last > 4) { g.put(x, 1, '3'); last = x; }
    g.put(36, 1, 'e');
  },
  update(s, dt, p) {
    for (const o of sigObjs('3')) {
      if (o.hit) { o.hit += dt; continue; }
      if (!touch(p, o.x - 6, o.y - 4, 12, 20)) continue;
      o.hit = .01; o.dir = Math.sign(p.vx) || p.dir; taskHit('snow' + o.tx);
      const n = bonded('skate') ? 4 : 2; Save.coins += n; G.coinsEarned += n; Sound.play('thump'); burst(o.x, o.y + 4, '#fff', 16, 120); floatText(o.x, o.y - 14, '+' + n, '#ffd23f');
    }
  },
  draw() {
    for (const o of sigObjs('3')) {
      const u = o.hit || 0; if (u > 1.1) continue;
      const ball = (r, y, vx, vy) => { const x = o.x + (o.dir || 0) * vx * u, yy = o.y + y - vy * u + 260 * u * u; disc(ctx, x, yy, r, r, '#a9cde6'); disc(ctx, x - .6, yy - .8, r - .8, r - .8, '#fff'); return [x, yy]; };
      ball(6, 10, 60, 40); ball(4.6, 2, 95, 90); const [x, y] = ball(3.6, -5, 130, 140);
      ctx.fillStyle = '#2a2238'; ctx.fillRect(x - 2, y - 1.5, 1.3, 1.3); ctx.fillRect(x + 1, y - 1.5, 1.3, 1.3); ctx.fillStyle = '#f08a30'; ctx.fillRect(x - .5, y, 3, 1.2); ctx.fillStyle = '#c0392b'; if (!u) ctx.fillRect(o.x - 4, o.y - 2, 8, 1.8);
    }
  } },
{ key: 'belts', name: 'Moving Shelf', line: 'The shelf slides under your feet. Touch a bell to turn it around.', mk: '3', w: 38,
  make(g, k) {
    const seq = pick(k, ['>><<', '<<>>', '><><', '<><>', '>>><', '<><<']);
    [...seq].forEach((c, i) => { g.run(4 + i * 8, 0, 8, c); g.run(8 + i * 8, 1, 2, '^'); g.coins(8 + i * 8, 4, 2); });
    if (k > 2) { g.pit(20, 3); }
    g.put(6, 3, '3'); g.put(24, 3, '3');
    g.put(37, 1, 'e');
  },
  update(s, dt, p) {
    for (const o of sigObjs('3')) {
      o.wait = Math.max(0, (o.wait || 0) - dt); o.ring = Math.max(0, (o.ring || 0) - dt);
      if (o.wait || !touch(p, o.x - 7, o.y - 3, 14, 18)) continue;
      o.wait = 1.2; o.ring = 1; taskHit('bell' + o.tx); Sound.play('star');
      for (let x = Math.floor(s.x0 / T); x < s.x1 / T; x++) for (let y = 0; y < ROWS; y++) { const c = G.level.grid[y][x]; if (c === '<' || c === '>') setTile(x, y, c === '<' ? '>' : '<'); }
      burst(o.x, o.y + 6, '#ffe45c', 10, 80);
    }
  },
  draw() {
    for (const o of sigObjs('3')) {
      const a = o.ring ? Math.sin(o.ring * 22) * o.ring * .6 : 0;
      ctx.fillStyle = '#6b4a2c'; ctx.fillRect(o.x - 12, o.y - 8, 3, GY - o.y + 8); ctx.fillRect(o.x - 12, o.y - 8, 16, 3);
      ctx.save(); ctx.translate(o.x, o.y - 5); ctx.rotate(a); poly(ctx, [[-2.5, 0], [2.5, 0], [4.5, 9], [7, 13], [-7, 13], [-4.5, 9]], '#9a6a1c'); poly(ctx, [[-1.5, 1], [1.5, 1], [3.4, 9], [5, 12], [-5, 12], [-3.4, 9]], '#e8b23c'); disc(ctx, 0, 14.5, 2, 2, '#9a6a1c'); ctx.restore();
    }
  } },
{ key: 'floes', name: 'Sinking Floes', line: 'Each floe sinks while you stand on it. Keep hopping.', mk: '3', w: 38,
  make(g, k) {
    const xs = pick(k, [[10, 16, 22], [9, 14, 19, 24], [11, 18, 25], [9, 15, 20, 26], [10, 15, 20, 25, 30], [11, 17, 23, 29]]);
    g.pool(7, xs[xs.length - 1] - 3); g.run(7, -1, xs[xs.length - 1] - 3, '~');
    xs.forEach((x, i) => { g.put(x, 1 + (i * (k % 3)) % 2, '3'); g.coins(x, 4, 2); });
    g.put(xs[xs.length - 1] + 6, 1, 'e');
  },
  start() { for (const o of sigObjs('3')) addPlat({ x: o.x - 22, y: o.y + 10, w: 44, base: o.y + 10, sink: 0 }); },
  plat(m, dt, p) { m.sink = p.riding === m ? Math.min(46, m.sink + dt * (Save.settings.easy ? 18 : 30) * (bonded('floes') ? .3 : 1)) : Math.max(0, m.sink - dt * 26); m.y = m.base + m.sink; if (p.riding === m && m.sink >= 40) { m.sink = 0; m.y = m.base; p.riding = null; p.fallOut(); } },
  look(m) { poly(ctx, [[m.x, m.y], [m.x + m.w, m.y], [m.x + m.w - 7, m.y + 12], [m.x + 9, m.y + 14]], '#cdeeff'); ctx.fillStyle = '#fff'; ctx.fillRect(m.x, m.y, m.w, 3); } },
{ key: 'aurora', name: 'Aurora Steps', line: 'The lights take turns. Move with the beat.', mk: '', w: 38, period: 4,
  make(g, k) {
    const hs = pick(k, [[2, 3, 4, 3, 2], [3, 5, 3, 5, 3], [2, 4, 6, 4, 2], [3, 3, 5, 5, 3], [4, 6, 4, 2, 4], [2, 4, 5, 6, 4]]);
    g.pit(5, 27);
    hs.forEach((h, i) => { g.plat(6 + i * 5, h, 4, (i + k) % 2 ? '2' : '1'); g.coins(7 + i * 5, h + 2, 2); });
    g.put(36, 1, 'e');
  } },
{ key: 'cold', name: 'Whiteout', line: 'The cold bites. Run from one campfire to the next.', mk: '', w: 40,
  make(g, k) {
    pick(k, [[8, 30], [7, 20, 33], [10, 28], [6, 22, 34], [12, 32], [9, 19, 31]]).forEach(x => g.put(x, 1, 'f'));
    const set = pick(k, [[[14, 3, 2], [22, 3, 3]], [[11, 2, 3], [26, 2, 3]], [[15, 4, 2], [23, 2, 4]], [[10, 2, 2], [15, 2, 3], [27, 4, 2]], [[17, 3, 3], [24, 3, 2]], [[13, 2, 4], [24, 2, 4]]]);
    for (const [x, n, h] of set) { g.hill(x, n, h, 'i'); g.coins(x, h + 2, n); }
    g.put(37, 1, 'e');
  },
  draw(s, t) { ctx.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 70; i++) ctx.fillRect(s.x0 + ((hash2(i, 1) * 640 - t * 210) % 640 + 640) % 640, GY - hash2(i, 2) * 190 + Math.sin(t * 3 + i) * 6, 3, 1.5); } },
{ key: 'bubble', name: 'Bubble Lifts', line: 'Ride the bubbles up from the deep.', mk: '3', w: 38, period: 4,
  make(g, k) {
    const hs = pick(k, [[8], [9], [10], [8, 11], [9, 12], [10, 8]]);
    g.put(9, 1, '3');
    if (hs.length === 1) { g.hill(13, 12, hs[0]); g.coins(15, hs[0] + 2, 7); g.coins(9, 4, 1); g.coins(9, 7, 1); g.put(31, 1, 'e'); }
    else { g.hill(13, 6, hs[0]); g.put(22, 1, '3'); g.plat(25, hs[1], 7); g.coins(26, hs[1] + 2, 5); g.coins(9, 5, 1); g.coins(22, 6, 1); }
  },
  start() { for (const o of sigObjs('3')) for (let i = 0; i < 2; i++) addPlat({ x: o.x - 16, y: GY, w: 32, ph: i * 2 + o.x * .01, on: false }); },
  plat(m) { const u = (G.time + m.ph) % 4; m.on = u < 3.6; m.y = GY - 2 - u * 56; },
  update(s, dt, p) { const on = p.riding && p.riding.key === 'bubble'; if (s.was && !on && p.vy < -100 && bonded('bubble')) { p.vy = -480; p.springing = true; } s.was = on; },
  look(m) {
    if (!m.on) return;
    ctx.strokeStyle = 'rgba(210,245,255,.95)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(m.x + 16, m.y + 10, 17, 11, 0, 0, TAU); ctx.stroke(); disc(ctx, m.x + 16, m.y + 10, 15, 9, 'rgba(150,220,255,.3)'); disc(ctx, m.x + 8, m.y + 6, 4, 2, '#fff');
  } },
{ key: 'icicles', name: 'Falling Spears', line: 'The palace ceiling drops its spears. Bait them, then run.', mk: '', w: 38,
  make(g, k) {
    g.plat(5, 9, 28, '#'); g.run(5, 0, 28, 'i');
    for (let x = 8; x < 31; x += pick(k, [6, 5, 4, 4, 3, 3])) g.put(x, 8, 'I');
    pick(k, [[[18, 1]], [[13, 1], [24, 1]], [[11, 2], [22, 1]], [[16, 2], [27, 2]], [[12, 1], [19, 2], [26, 1]], [[14, 2], [23, 3]]]).forEach(([x, h]) => g.hill(x, 2, h, 'i'));
    g.coins(10, 4, 3); g.coins(20, 4, 3); g.put(35, 1, 'e');
  } }
],
/* ================= DESERT ================= */
[
{ key: 'surf', name: 'Sand Surfing', line: 'Ride the slick sand and leap at the last moment.', mk: '3', w: 42,
  make(g, k) {
    const [run, gap] = pick(k, [[9, 10], [8, 12], [10, 13], [7, 11], [12, 12], [8, 13]]);
    for (let x = 6; x < 6 + run; x++) g.put(x, 1, '3');
    g.pit(6 + run, gap); g.coins(7 + run, 5, Math.floor(gap / 2), 2); g.put(39, 1, 'e');
    if (k > 2) { g.plat(10 + run + gap, 3, 4); g.coins(10 + run + gap, 4, 4); }
  },
  update(s, dt, p) {
    const on = sigObjs('3').some(o => Math.abs(mid(p) - o.x) <= 9 && Math.abs(feet(p) - (o.y + T)) < 3);
    if (on && p.onGround) { s.boost = 1; p.vx = Math.max(p.vx, bonded('surf') ? 310 : 265); if (Math.random() < .4) burst(p.x, feet(p), '#f4d28c', 2, 50); }
    else if (p.onGround) s.boost = 0;
    if (s.boost && !p.onGround) { if (p.vy < -80) taskHit('surf' + s.k); const f = 135 * dt; if (p.vx >= 0 && !boxHitsSolid(p.x + f, p.y, p.w, p.h)) p.x += f; }
  },
  draw(s, t) { for (const o of sigObjs('3')) { ctx.fillStyle = '#ffe9b0'; ctx.fillRect(o.x - 8, o.y + 14, 16, 4); ctx.fillStyle = '#c98a30'; const x = ((t * 60) % 8); poly(ctx, [[o.x - 6 + x, o.y + 13], [o.x + x, o.y + 16], [o.x - 6 + x, o.y + 18]], '#c98a30'); } } },
{ key: 'mirage', name: 'Mirage Road', line: 'Some of this road is only heat. It fades beneath you.', mk: '', w: 38, period: 3.4,
  make(g, k) {
    g.pool(5, 27, 'q');
    const set = pick(k, [['m=m=m', [2, 2, 2, 2, 2]], ['=mm=m', [2, 3, 4, 3, 2]], ['mm=mm', [3, 2, 3, 2, 3]], ['=m=mm', [2, 4, 2, 4, 2]], ['m=mm=', [4, 3, 2, 3, 4]], ['mmm=m', [2, 3, 2, 3, 2]]]);
    [...set[0]].forEach((c, i) => { g.plat(6 + i * 5, set[1][i], 4, c); g.coins(7 + i * 5, set[1][i] + 1, 2); });
    g.put(36, 1, 'e');
  },
  front(s, t) {
    if (!bonded('mirage')) return;
    for (let x = Math.floor(s.x0 / T); x < s.x1 / T; x++) for (let y = 0; y < ROWS; y++) if (G.level.grid[y][x] === 'm') { ctx.fillStyle = 'rgba(170,120,255,' + (.4 + Math.sin(t * 5 + x) * .15) + ')'; ctx.fillRect(x * T, y * T - 3 + Math.sin(t * 4 + x) * 1.5, T, 2); }
  } },
{ key: 'darts', name: 'Serpent Statues', line: 'The stone serpents spit in rhythm. Jump the darts.', mk: '4', w: 38, period: 2.4,
  make(g, k) {
    const set = pick(k, [[[33, 1]], [[20, 1], [34, 1]], [[34, 1], [34, 4]], [[17, 1], [27, 1], [35, 1]], [[22, 1], [34, 1], [34, 4]], [[16, 1], [26, 3], [35, 1]]]);
    for (const [x, h] of set) g.put(x, h, '4');
    g.plat(9 + k % 3, 3, 3); g.plat(23, 3 + k % 2, 3); g.coins(9 + k % 3, 5, 3); g.coins(23, 6 + k % 2, 3); g.put(37, 1, 'e');
  },
  darts(o) { const out = []; for (let i = 0; i < 2; i++) { const u = (G.time + i * 2.4 + o.x * .013) % 4.8, x = o.x - 10 - u * 105; if (x > SIG.s.x0 + 40) out.push({ x, y: o.y + 9 }); } return out; },
  update(s, dt, p) { for (const o of sigObjs('4')) for (const d of this.darts(o)) if (!bonded('darts') && touch(p, d.x - 6, d.y - 2, 12, 4)) p.hurt(d.x + 10); },
  draw() {
    for (const o of sigObjs('4')) {
      ctx.fillStyle = '#6a5a42'; ctx.fillRect(o.x - 6, o.y - 2, 14, 18); disc(ctx, o.x - 4, o.y + 4, 8, 7, '#8a7a5a'); disc(ctx, o.x - 7, o.y + 2, 2, 2, '#ff5030'); ctx.fillStyle = '#2a2016'; ctx.fillRect(o.x - 12, o.y + 7, 5, 4);
      for (const d of this.darts(o)) { ctx.fillStyle = '#4a3418'; ctx.fillRect(d.x - 6, d.y - 1, 12, 2); poly(ctx, [[d.x - 10, d.y], [d.x - 5, d.y - 3], [d.x - 5, d.y + 3]], '#9dff5a'); }
    }
  } },
{ key: 'sands', name: 'Hungry Basin', line: 'You sink slowly at first. Spring off before it takes you.', mk: '', w: 40,
  make(g, k) {
    const [w, isles] = pick(k, [[9, [[13, 2]]], [11, [[15, 2]]], [20, [[14, 2], [21, 2]]], [22, [[14, 3], [22, 2]]], [25, [[13, 2], [19, 3], [26, 2]]], [27, [[13, 3], [20, 4], [27, 3]]]]);
    g.pool(8, w, 'q');
    for (const [x, h] of isles) { g.plat(x, h, 2); g.coins(x, h + 2, 2); }
    g.coins(10, 2, 3); g.put(8 + w + 3, 1, 'e');
  } },
{ key: 'traps', name: 'Old Traps', line: 'The floor spikes still work. Can you carry the idol past them?', mk: '34', w: 38, period: 3.2,
  make(g, k) {
    const set = pick(k, [[[9, 3], [20, 3]], [[8, 2], [15, 2], [22, 2], [29, 2]], [[10, 5], [23, 5]], [[8, 3], [14, 3], [27, 4]], [[9, 2], [13, 2], [17, 2], [28, 3]], [[8, 6], [18, 6], [28, 4]]]);
    for (const [x, n] of set) { g.run(x, 1, n, 'T'); g.coins(x, 3, n); if (n > 4) g.plat(x + 1, 3, 3); }
    g.put(5, 1, '3'); g.put(34, 1, '4');
    g.put(36, 1, 'e');
  },
  update(s, dt, p) {
    const [a] = sigObjs('3'), [z] = sigObjs('4');
    if (!s.home && !s.carry && touch(p, a.x - 6, a.y - 6, 12, 14)) { s.carry = true; Sound.play('magic'); burst(a.x, a.y, '#ffe45c', 12, 80); }
    if (s.carry && touch(p, z.x - 8, z.y - 8, 16, 24)) { s.carry = false; s.home = true; Save.coins += 15; G.coinsEarned += 15; Sound.play('star'); taskHit('idol' + s.k); burst(z.x, z.y, '#ffe45c', 24, 130); floatText(z.x, z.y - 16, '+15', '#ffd23f'); }
  },
  idol(x, y) { ctx.fillStyle = '#8a5a12'; ctx.fillRect(x - 5, y - 11, 10, 12); ctx.fillStyle = '#f2b830'; ctx.fillRect(x - 4, y - 10, 8, 10); ctx.fillRect(x - 6, y - 7, 2, 5); ctx.fillRect(x + 4, y - 7, 2, 5); ctx.fillStyle = '#fff0a0'; ctx.fillRect(x - 4, y - 10, 8, 1.5); ctx.fillStyle = '#5a3208'; ctx.fillRect(x - 3, y - 7, 2, 2); ctx.fillRect(x + 1, y - 7, 2, 2); ctx.fillRect(x - 2, y - 3, 4, 1.2); },
  draw(s) {
    for (const o of s.o) { ctx.fillStyle = '#6e5636'; ctx.fillRect(o.x - 8, o.y + 8, 16, 8); ctx.fillStyle = '#a88a5a'; ctx.fillRect(o.x - 9, o.y + 6, 18, 3); if (o.c === '4' && !s.home) { ctx.strokeStyle = 'rgba(255,228,92,.6)'; ctx.lineWidth = 1; ctx.strokeRect(o.x - 4.5, o.y - 4.5, 9, 10); } }
    if (!s.carry) { const o = sigObjs(s.home ? '4' : '3')[0]; this.idol(o.x, o.y + 6); }
  },
  front(s) { if (s.carry) this.idol(mid(G.player), G.player.y - 5 + Math.sin(G.time * 6)); } },
{ key: 'thirst', name: 'The Long Thirst', line: 'Drink from the jars before your canteen runs dry.', mk: '5', w: 42,
  make(g, k) {
    pick(k, [[14, 30], [20, 34], [12, 24, 36], [18, 33], [10, 26, 37], [22, 36]]).forEach((x, i) => { const h = [1, 4, 3][(i + k) % 3]; if (h > 1) g.plat(x - 1, h - 1, 3); g.put(x, h, '5'); });
    const set = pick(k, [[[8, 3], [23, 4]], [[10, 4], [27, 3]], [[16, 3], [29, 4]], [[8, 4], [24, 5]], [[14, 4], [30, 4]], [[9, 5], [28, 5]]]);
    for (const [x, n] of set) { g.pit(x, n); g.coins(x, 4, n); }
    g.put(40, 1, 'e');
  },
  update(s, dt, p) {
    if (s.water === undefined) s.water = 1;
    s.water = Math.max(0, s.water - dt / ((Save.settings.easy ? 26 : 18) * (bonded('thirst') ? 4 : 1)));
    for (const o of sigObjs('5')) { o.wait = Math.max(0, (o.wait || 0) - dt); if (!o.wait && touch(p, o.x - 8, o.y, 16, 16)) { o.wait = 6; s.water = 1; taskHit('jar' + o.tx); Sound.play('splash'); burst(o.x, o.y + 6, '#8fd8ff', 14, 70); } }
    if (!s.water) { s.water = .35; p.hurt(mid(p) + p.dir * 20); floatText(p.x, p.y - 12, 'So thirsty!', '#ffd29a'); }
  },
  draw() { for (const o of sigObjs('5')) { ctx.globalAlpha = o.wait ? .35 : 1; disc(ctx, o.x, o.y + 9, 7, 7, '#b5622c'); ctx.fillStyle = '#b5622c'; ctx.fillRect(o.x - 3, o.y - 1, 6, 5); disc(ctx, o.x, o.y, 4, 2, '#6fc8ff'); ctx.globalAlpha = 1; } },
  hud(s) { const w = s.water === undefined ? 1 : s.water; panel(W / 2 - 52, 30, 104, 9, 'rgba(50,20,5,.75)'); ctx.fillStyle = w < .25 ? '#ff6a3a' : '#5ac8ff'; ctx.fillRect(W / 2 - 50, 32, 100 * w, 5); text('WATER', W / 2, 41, 7, '#fff', 'center'); } },
{ key: 'glyphs', name: 'Sun and Moon Stones', line: 'Each plate swaps which stones are solid: sun or moon.', mk: '789', w: 40,
  make(g, k) {
    /* 7 = sun stone (solid first), 8 = moon stone, 9 = plate */
    const gap = pick(k, [8, 10, 12, 12, 14, 16]);
    const x = 11;
    for (let h = 1; h <= 3; h++) g.put(x - 3 + 0, h, ' ');
    for (let h = 1; h <= 13; h++) g.run(x, h, 2, '7');
    g.put(x - 3, 1, '9');
    const px = x + 5;
    g.pit(px, gap);
    for (let i = 0; i < gap; i++) g.put(px + i, 0, '8');
    g.put(px - 2, 1, '9'); g.coins(px + 1, 3, Math.floor(gap / 2), 2);
    if (k > 2) { for (let h = 1; h <= 13; h++) g.run(px + gap + 3, h, 2, '7'); g.put(px + gap + 1, 1, '9'); }
    g.put(Math.min(38, px + gap + 7), 1, 'e'); g.coins(x - 7, 2, 3);
  },
  paint(s) { for (const o of s.o) if (o.c === '7' || o.c === '8') setTile(o.tx, o.ty, (o.c === '7') !== !!s.moon ? '#' : ' '); },
  start(s) { s.moon = false; this.paint(s); },
  update(s, dt, p) {
    const plate = sigObjs('9').find(o => p.onGround && touch(p, o.x - 7, o.y + 8, 14, 9)), tail = bonded('glyphs') && p.attackTime > 0 || bonded('glyphs') && p.attackCool > .3, on = !!plate || tail;
    if (plate) taskHit('plate' + plate.tx);
    if (on && !s.was) {
      s.moon = !s.moon; this.paint(s); Sound.play('magic');
      if (boxHitsSolid(p.x, p.y, p.w, p.h)) { s.moon = !s.moon; this.paint(s); }
      p.safeX = p.x; p.safeY = p.y;                  // never respawn on a stone that just vanished
    }
    s.was = on;
  },
  draw(s) {
    for (const o of s.o) if (o.c === '7' || o.c === '8') {
      const solid = (o.c === '7') !== !!s.moon, col = o.c === '7' ? '#e8a020' : '#5a6ad0';
      if (solid) { ctx.fillStyle = col; ctx.fillRect(o.tx * T, o.ty * T, T, T); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(o.tx * T, o.ty * T, T, 2); disc(ctx, o.x, o.y + 8, 3, 3, o.c === '7' ? '#fff3b0' : '#dfe4ff'); }
      else { ctx.strokeStyle = col; ctx.globalAlpha = .45; ctx.lineWidth = 1; ctx.strokeRect(o.tx * T + 2.5, o.ty * T + 2.5, T - 5, T - 5); ctx.globalAlpha = 1; }
    }
    for (const o of sigObjs('9')) { ctx.fillStyle = s.moon ? '#5a6ad0' : '#e8a020'; ctx.fillRect(o.x - 8, o.y + 13, 16, 4); ctx.fillStyle = '#3a2a18'; ctx.fillRect(o.x - 10, o.y + 16, 20, 2); }
  } }
]
];

const MECH_BY = {};

MECH.forEach(r => r.forEach(m => MECH_BY[m.key] = m));

/* ================= SET PIECES - rides and chases shared by every world ================= */
const setLit = (o, r) => Math.hypot(mid(G.player) - o.x, G.player.y + G.player.h / 2 - o.y) < r;

const SETS = [
{ key: 'cannon', name: 'Barrel Blast', line: 'Hop into a barrel, then press Jump to fire yourself across.', mk: '3', w: 40,
  make(g, k) {
    g.pit(6, 28); g.put(5, 2, '3'); g.put(15, pick(k, [5, 4, 6]), '3'); g.put(26, pick(k, [4, 6, 3]), '3');
    g.coins(9, 5, 4); g.coins(19, 6, 4); g.coins(29, 4, 3); g.put(37, 1, 'e');
  },
  at(s, i) { const o = s.o[i]; return { x: o.x, y: o.y + 8 + (i ? Math.sin(G.time * 1.6 + i) * 10 : 0) }; },
  aim(s, i) { const a = this.at(s, i), n = i + 1 < s.o.length ? this.at(s, i + 1) : { x: s.x1 - 40, y: GY - 60 }; return Math.atan2(n.y - a.y, n.x - a.x); },
  start(s) { s.o.sort((a, b) => a.x - b.x); s.in = null; s.shot = 0; s.cool = 0; },
  update(s, dt, p) {
    s.cool -= dt;
    if (s.in !== null) {
      const a = this.at(s, s.in);
      p.x = a.x - p.w / 2; p.y = a.y - p.h / 2; p.vx = p.vy = 0;
      if (Keys.pressed('jump') || Keys.pressed('jumpAlt')) { const g = this.aim(s, s.in); s.vx = Math.cos(g) * 270; s.vy = Math.sin(g) * 270; s.shot = .75; s.cool = .2; s.from = s.in; s.in = null; Sound.play('slam'); shake(5); burst(a.x, a.y, '#ffd23f', 14, 130); }
      return;
    }
    if (s.shot > 0) { s.shot -= dt; if (p.onGround) s.shot = 0; else { p.vx = s.vx; p.vy = s.vy - GRAV * dt; } p.inv = Math.max(p.inv, .05); }
    s.o.forEach((o, i) => { if (s.in !== null || (i === s.from && s.cool > -.3)) return; const a = this.at(s, i); if (setLit(a, 20)) { s.in = i; s.shot = 0; Sound.play('possess'); } });
  },
  draw(s, t) {
    s.o.forEach((o, i) => {
      const a = this.at(s, i), g = this.aim(s, i);
      postTo(a.x, a.y + 8);
      ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(g);
      ctx.fillStyle = '#7a4a21'; ctx.fillRect(-13, -11, 26, 22); ctx.fillStyle = '#a8743c'; ctx.fillRect(-13, -8, 26, 5); ctx.fillRect(-13, 3, 26, 5);
      ctx.fillStyle = '#3a3848'; ctx.fillRect(-9, -12, 4, 24); ctx.fillRect(5, -12, 4, 24); ctx.fillStyle = '#1a0c10'; ctx.fillRect(11, -7, 4, 14);
      ctx.restore();
      ctx.fillStyle = s.in === i ? '#fff59a' : 'rgba(255,245,160,.45)';
      for (let n = 1; n < 6; n++) { const d = 18 + n * 11 + (t * 30) % 11; ctx.fillRect(a.x + Math.cos(g) * d - 1, a.y + Math.sin(g) * d - 1, 2, 2); }
    });
    if (s.in !== null) text('JUMP!', this.at(s, s.in).x, this.at(s, s.in).y - 28, 8, '#fff59a', 'center');
  } },
{ key: 'zip', name: 'Zipline Canyon', line: 'Grab a cable and ride it down. Jump to leap off.', mk: '34', w: 40,
  make(g, k) {
    g.pit(6, 28);
    for (const [x, h, x2, h2] of pick(k, [[[5, 4, 14, 2], [17, 5, 25, 2], [28, 5, 35, 2]], [[5, 5, 16, 2], [19, 4, 24, 2], [27, 5, 35, 2]], [[5, 4, 12, 3], [15, 5, 24, 1], [27, 4, 35, 2]]])) { g.put(x, h, '3'); g.put(x2, h2, '4'); g.coins(x + 2, h, 3, 2); }
    g.put(37, 1, 'e');
  },
  start(s) {
    const a = s.o.filter(o => o.c === '3').sort((p, q) => p.x - q.x), b = s.o.filter(o => o.c === '4').sort((p, q) => p.x - q.x);
    s.cables = a.map((o, i) => [o.x, o.y + 4, b[i].x, b[i].y + 4]); s.on = null; s.cool = 0;
  },
  update(s, dt, p) {
    s.cool -= dt;
    if (s.on) {
      const [x, y, x2, y2] = s.cables[s.on.i], len = Math.hypot(x2 - x, y2 - y);
      s.on.v = Math.min(210, s.on.v + 150 * dt); s.on.u += s.on.v * dt / len;
      const u = Math.min(1, s.on.u);
      p.x = x + (x2 - x) * u - p.w / 2; p.y = y + (y2 - y) * u; p.vx = 0; p.vy = 0;
      const jump = Keys.pressed('jump') || Keys.pressed('jumpAlt');
      if (jump || s.on.u >= 1) { p.vx = 200; p.vy = jump ? -350 : -180; p.springing = true; s.fly = 200; s.last = s.on.i; s.on = null; s.cool = .3; Sound.play('jump'); }
      return;
    }
    if (s.fly) { if (p.onGround) s.fly = 0; else p.vx = approach(p.vx, s.fly, 900 * dt); }
    s.cables.forEach(([x, y, x2, y2], i) => {
      if (s.on || (i === s.last && s.cool > -.4) || s.cool > 0 || p.onGround && mid(p) > x + 24) return;
      const u = (mid(p) - x) / (x2 - x);
      if (u < -.05 || u > .85) return;
      const cy = y + (y2 - y) * Math.max(0, u);
      if (cy > p.y - 14 && cy < p.y + p.h - 2) { s.on = { i, u: Math.max(0, u), v: 90 }; s.fly = 0; Sound.play('whoosh'); }
    });
  },
  draw(s) {
    for (const [x, y, x2, y2] of s.cables) {
      postTo(x - 1, y - 4); postTo(x2 + 1, y2 - 4);
      ctx.strokeStyle = '#e8d8b0'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke();
      const on = s.on && s.cables[s.on.i][0] === x, u = on ? Math.min(1, s.on.u) : 0;
      const hx = x + (x2 - x) * u, hy = y + (y2 - y) * u;
      ctx.fillStyle = '#e0364f'; ctx.fillRect(hx - 5, hy - 2, 10, 5); ctx.fillStyle = '#ffd23f'; ctx.fillRect(hx - 2, hy + 3, 4, 4);
    }
  } },
{ key: 'wheel', name: 'The Great Wheels', line: 'Ride the turning wheels across. Step off at the far side.', mk: '34', w: 40,
  make(g, k) { g.pit(6, 28); g.put(12, 4, '3'); g.put(26, pick(k, [4, 4, 5]), '4'); g.coins(11, 9, 3); g.coins(25, 9, 3); g.coins(19, 4, 2); g.put(37, 1, 'e'); },
  start(s) { for (const o of s.o) for (let i = 0; i < 4; i++) addPlat({ cx: o.x, cy: o.y + 8, a: i * TAU / 4, dir: o.c === '3' ? 1 : -1, w: 40, x: o.x, y: o.y }); },
  plat(m) { const a = m.a + G.time * m.dir * (Save.settings.easy ? .65 : isHard() ? 1.05 : .85); m.x = m.cx + Math.cos(a) * 62 - m.w / 2; m.y = m.cy + Math.sin(a) * 58; },
  look(m) {
    if (m.a === 0) { postTo(m.cx - 9, m.cy + 4); postTo(m.cx + 9, m.cy + 4); }
    ctx.strokeStyle = 'rgba(150,110,60,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(m.cx, m.cy); ctx.lineTo(m.x + m.w / 2, m.y + 3); ctx.stroke();
    ctx.fillStyle = '#a8743c'; ctx.fillRect(m.x, m.y, m.w, 6); ctx.fillStyle = '#ffd98a'; ctx.fillRect(m.x, m.y, m.w, 2); disc(ctx, m.cx, m.cy, 6, 6, '#7a4a21');
  } },
{ key: 'boulder', name: 'Runaway Roll', line: 'Something big is loose! Outrun it and leap the obstacles.', mk: '', w: 46,
  make(g, k) {
    for (const [x, t] of pick(k, [[[13, 'h'], [20, 's'], [27, 'h'], [32, 's']], [[14, 's'], [21, 'h'], [26, 'h'], [32, 's']], [[13, 'h'], [18, 'h'], [26, 's'], [32, 'h']]])) {
      if (t === 'h') { g.hill(x, 2, 1); g.coins(x, 4, 2); } else { g.run(x, 1, 2, '^'); g.coins(x, 4, 2); }
    }
    g.pit(37, 3); g.coins(37, 4, 3); g.put(43, 1, 'e');
  },
  ramp(s) { return { x: s.x0 + 3 * T, y: GY - 40 }; },
  ground(x, from) {                                    // the first solid surface at or below a height
    const tx = Math.floor(x / T);
    for (let ty = Math.max(0, Math.floor(from / T)); ty < ROWS; ty++) { const c = tileAt(tx, ty); if (c === '#' || c === 'i') return ty * T; }
    return 1e9;
  },
  start(s) { s.rock = null; s.done = false; },
  update(s, dt, p) {
    if (!s.rock && !s.done && mid(p) > s.x0 + 8 * T && mid(p) < s.x0 + 20 * T) {
      const a = this.ramp(s); s.rock = { x: a.x, y: a.y, vx: 40, vy: 0, r: 15, a: 0, hop: 0 };
      Sound.play('warn'); shake(6); floatText(p.x + 20, p.y - 16, 'RUN!', '#ff9aa9'); burst(a.x + 10, a.y + 14, '#d9b98a', 14, 90);
    }
    const r = s.rock;
    if (!r) return;
    const top = Save.settings.easy ? 82 : isHard() ? 112 : 98, max = top + (s.k > 1 ? 8 : 0);
    r.vx = approach(r.vx, max, 55 * dt); r.vy = Math.min(r.vy + 700 * dt, 420);
    r.x += r.vx * dt; r.y += r.vy * dt;
    // a ledge ahead bounces it up and over, as a heavy round thing would
    const ahead = this.ground(r.x + r.r * .8, r.y - r.r * 2);
    if (ahead < r.y + r.r - 6 && r.vy > -60) { r.vy = -Math.sqrt(1400 * (r.y + r.r - ahead + 8)); burst(r.x + r.r, ahead, '#d9b98a', 8, 70); Sound.play('break'); shake(3); }
    const floor = this.ground(r.x, r.y);
    if (r.y + r.r >= floor && r.vy >= 0) {
      if (r.vy > 130) { shake(4); burst(r.x, floor, '#d9b98a', 9, 80); r.vy = -r.vy * .28; } else r.vy = 0;
      r.y = floor - r.r;
    }
    r.a += r.vx * dt / r.r;
    if (r.y > GY + 110) { s.rock = null; s.done = true; shake(10); Sound.play('slam'); return; }
    if (mid(p) < s.x0 - 40) { s.rock = null; return; }
    if (mid(p) < r.x - 90) { s.rock = null; return; }   // Orion fell behind: it starts again from the ramp
    if (Math.hypot(mid(p) - r.x, p.y + p.h / 2 - r.y) < r.r + 6) { p.hurt(r.x); r.x -= 80; r.vx = 40; }
    if (r.vy === 0 && Math.random() < dt * 14) burst(r.x - r.r, r.y + r.r, '#c9a878', 3, 40);
  },
  body(x, y, r, a) {                                   // snowball on the ice, a felled log in the woods
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    if (G.biome.key === 'ice') {
      disc(ctx, 0, 0, r + 1, r + 1, '#8fb4d8'); disc(ctx, 0, 0, r, r, '#f4fbff');
      for (const [dx, dy] of [[-6, -4], [7, 3], [-2, 8], [5, -8]]) disc(ctx, dx, dy, 3, 2.4, '#cfe4f6');
    } else {
      disc(ctx, 0, 0, r + 1, r + 1, '#3f2814'); disc(ctx, 0, 0, r, r, '#8a5a2c'); disc(ctx, 0, 0, r - 4, r - 4, '#d9a968');
      ctx.strokeStyle = '#a8743c'; ctx.lineWidth = 1; for (const q of [3, 7]) { ctx.beginPath(); ctx.arc(0, 0, q, 0, TAU); ctx.stroke(); }
      ctx.fillStyle = '#6b4224'; ctx.fillRect(-1, -r, 2, r);
    }
    ctx.restore();
  },
  draw(s) {
    const a = this.ramp(s);                            // where it waits: a timber ramp with a chock
    poly(ctx, [[a.x - 34, GY - 34], [a.x + 24, GY - 14], [a.x + 24, GY - 8], [a.x - 34, GY - 28]], '#8a5a2c');
    ctx.fillStyle = '#5a3a1c'; ctx.fillRect(a.x - 30, GY - 30, 5, 30); ctx.fillRect(a.x + 4, GY - 18, 5, 18);
    if (!s.rock && !s.done) { this.body(a.x - 8, a.y - 1, 15, 0); poly(ctx, [[a.x + 7, GY - 20], [a.x + 16, GY - 17], [a.x + 12, GY - 26]], '#c0392b'); }
  },
  front(s) { const r = s.rock; if (r) this.body(r.x, r.y, r.r, r.a); } },
{ key: 'cart', name: 'Rail Rider', line: 'Jump into the mine cart. Press Jump to hop rocks and broken track.', mk: '345', w: 44,
  make(g, k) {
    g.pit(6, 32); g.put(5, 1, '3');
    for (const [x, c] of pick(k, [[[14, '4'], [23, '5'], [31, '4']], [[13, '5'], [22, '4'], [30, '5']], [[15, '4'], [22, '4'], [31, '5']]])) { g.put(x, 1, c); g.coins(x - 1, 5, 3); }
    g.coins(9, 3, 3); g.put(41, 1, 'e');
  },
  start(s) {
    s.x0c = s.o.find(o => o.c === '3').x; s.rocks = s.o.filter(o => o.c === '4').map(o => o.x); s.gaps = s.o.filter(o => o.c === '5').map(o => o.x);
    s.cart = { x: s.x0c, y: 0, vy: 0, on: false }; s.end = s.x1 - 6 * T;
  },
  reset(s) { s.cart = { x: s.x0c, y: 0, vy: 0, on: false }; },
  update(s, dt, p) {
    const c = s.cart, rail = GY - 4;
    if (!c.on) {
      if (c.x !== s.x0c) this.reset(s);
      else if (Math.abs(mid(p) - c.x) < 14 && p.y + p.h > rail - 30) { c.on = true; Sound.play('possess'); }
      return;
    }
    c.x += (Save.settings.easy ? 105 : isHard() ? 150 : 128) * dt;
    if (c.y === 0 && (Keys.pressed('jump') || Keys.pressed('jumpAlt'))) { c.vy = -290; Sound.play('jump'); }
    const hole = s.gaps.some(x => Math.abs(c.x - x) < 17);
    if (c.y < 0 || c.vy || hole) { c.vy += 850 * dt; c.y += c.vy * dt; if (c.y >= 0 && !hole && c.y < 12) c.y = c.vy = 0; }
    p.x = c.x - p.w / 2; p.y = rail + c.y - 8 - p.h; p.vx = 0; p.vy = 0;
    const hit = s.rocks.some(x => Math.abs(c.x - x) < 13 && c.y > -16) || c.y > 26;
    if (hit) { this.reset(s); p.inv = 0; p.x = s.x0c - 4 * T; p.y = GY - p.h - 1; p.hurt(p.x + 30); p.vx = 0; shake(8); return; }
    if (c.x >= s.end) { c.on = false; p.x = c.x + 10; p.y = GY - p.h - 24; p.vx = 170; p.vy = -300; c.x = s.end; this.reset(s); Sound.play('whoosh'); }
  },
  draw(s, t) {
    const rail = GY - 4;
    ctx.fillStyle = '#9aa0b0';
    for (let x = s.x0c - 8; x < s.end + 8; x += 4) if (!s.gaps.some(g => Math.abs(x - g) < 17)) { ctx.fillRect(x, rail + 4, 4, 2); if ((x | 0) % 16 < 4) { ctx.fillStyle = '#6b4a2c'; ctx.fillRect(x, rail + 6, 3, 40); ctx.fillStyle = '#9aa0b0'; } }
    for (const x of s.rocks) { disc(ctx, x, rail - 3, 8, 8, '#6a5a50'); disc(ctx, x - 2, rail - 5, 3, 3, '#a89078'); }
  },
  front(s) {
    const c = s.cart, y = GY - 4 + c.y;
    ctx.fillStyle = '#3a3848'; ctx.fillRect(c.x - 13, y - 11, 26, 12); ctx.fillStyle = '#a8743c'; ctx.fillRect(c.x - 15, y - 13, 30, 4);
    disc(ctx, c.x - 8, y + 2, 4, 4, '#1a1a24'); disc(ctx, c.x + 8, y + 2, 4, 4, '#1a1a24');
  } },
{ key: 'balloon', name: 'Balloon Drift', line: 'Catch the balloon. Hold Jump to rise, steer clear of the thorn balls.', mk: '34', w: 42,
  make(g, k) {
    g.pit(6, 30); g.put(5, 2, '3');
    for (const [x, h] of pick(k, [[[12, 2], [18, 7], [25, 3], [31, 7]], [[12, 7], [18, 2], [25, 8], [31, 3]], [[13, 4], [20, 8], [20, 1], [29, 5]]])) { g.put(x, h, '4'); g.coins(x, h + (h > 5 ? -3 : 3), 2); }
    g.put(39, 1, 'e');
  },
  start(s) { s.home = s.o.find(o => o.c === '3'); s.b = null; s.wait = 0; },
  update(s, dt, p) {
    s.wait -= dt;
    if (!s.b) { if (s.wait <= 0 && setLit({ x: s.home.x, y: s.home.y + 8 }, 20)) { s.b = { vy: -20 }; Sound.play('flap'); } return; }
    const hold = Keys.down.Space || Keys.is('jump') || Keys.is('up');
    s.b.vy = approach(s.b.vy, hold ? -65 : 48, 220 * dt);
    let x = p.x + (Keys.is('left') ? -40 : Keys.is('right') ? 105 : 55) * dt, y = p.y + s.b.vy * dt;
    y = clamp(y, GY - 165, GY - p.h - 3);
    p.x = x; p.y = y; p.vx = 0; p.vy = 0;
    const thorn = s.o.some(o => o.c === '4' && (Math.hypot(mid(p) - o.x, y + 8 - (o.y + 8)) < 15 || Math.hypot(mid(p) - o.x, y - 22 - (o.y + 8)) < 16));
    if (thorn || Keys.is('downk')) { s.b = null; s.wait = 1; if (thorn) { Sound.play('break'); burst(mid(p), y - 20, '#ff6a8a', 16, 110); } return; }
    if (x > s.x1 - 6 * T) { s.b = null; s.wait = 1; p.vy = -120; p.vx = 100; }
  },
  draw(s, t) {
    const p = G.player;
    const at = s.b ? { x: mid(p), y: p.y - 22 } : s.wait <= 0 ? { x: s.home.x, y: s.home.y - 14 + Math.sin(t * 2) * 2 } : null;
    if (at) {
      ctx.strokeStyle = '#eee'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(at.x, at.y + 11); ctx.lineTo(at.x, at.y + 24); ctx.stroke();
      disc(ctx, at.x, at.y, 11, 13, '#e0364f'); disc(ctx, at.x - 4, at.y - 5, 3, 4, '#ff9aa9');
    }
    for (const o of s.o) if (o.c === '4') {
      const y = o.y + 8;
      ctx.strokeStyle = 'rgba(70,60,50,.75)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(o.x, y); ctx.lineTo(o.x, GY + 48); ctx.stroke();
      ctx.fillStyle = '#e8e0d0';
      for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t; ctx.fillRect(o.x + Math.cos(a) * 10 - 1.5, y + Math.sin(a) * 10 - 1.5, 3, 3); }
      disc(ctx, o.x, y, 8, 8, '#5a2a48');
    }
  } },
{ key: 'flip', name: 'Upside-Down Hollow', line: 'The sky pulls both ways here. Press Jump to flip between floor and roof.', mk: '34', w: 44,
  make(g, k) {
    g.run(6, 7, 30, '#'); g.run(6, 8, 30, '#');
    const spans = k < 3 ? [[11, 3, '3'], [18, 3, '4'], [25, 3, '3'], [31, 3, '4']] : [[10, 3, '3'], [16, 4, '4'], [23, 4, '3'], [30, 4, '4']];
    for (const [x, n, c] of spans) { g.run(x, c === '3' ? 1 : 6, n, c); g.coins(x, c === '3' ? 5 : 2, n); }
    g.put(40, 1, 'e');
  },
  start(s) { s.f = null; },
  update(s, dt, p) {
    const a = s.x0 + 6 * T, b = s.x0 + 36 * T, roof = GY - 6 * T;
    if (mid(p) < a || mid(p) > b || p.y < roof - 6) { s.f = null; p.flipped = false; return; }
    if (!s.f) s.f = { y: p.y, vy: Math.max(0, p.vy), d: 1 };
    const f = s.f, stuck = f.d > 0 ? f.y + p.h >= GY - 1 : f.y <= roof + 1;
    if (stuck && (Keys.pressed('jump') || Keys.pressed('jumpAlt'))) { f.d = -f.d; Sound.play('whoosh'); burst(mid(p), f.d < 0 ? f.y + p.h : f.y, '#c9a6ff', 8, 60); }
    f.vy = clamp(f.vy + f.d * 900 * dt, -270, 270); f.y += f.vy * dt;
    if (f.y + p.h >= GY) { f.y = GY - p.h - .01; f.vy = 0; }
    if (f.y <= roof) { f.y = roof + .01; f.vy = 0; }
    p.y = f.y; p.vy = 0; p.flipped = f.d < 0; p.onGround = f.vy === 0; p.springing = false;
    if (s.o.some(o => o.c === '3' ? touch(p, o.x - 6, GY - 8, 12, 8) : touch(p, o.x - 6, roof, 12, 8))) {
      s.f = null; p.flipped = false; p.inv = 0; p.hurt(mid(p) + 20); p.x = a - 2 * T; p.y = GY - p.h - 1; p.vx = p.vy = 0; shake(8);
    }
  },
  draw(s, t) {
    const a = s.x0 + 6 * T, roof = GY - 6 * T;
    ctx.fillStyle = 'rgba(170,110,255,.10)'; ctx.fillRect(a, roof, 30 * T, 6 * T);
    ctx.fillStyle = 'rgba(220,190,255,.5)';
    for (let i = 0; i < 24; i++) { const x = a + hash2(i, 41) * 30 * T, y = roof + ((hash2(i, 43) * 96 + t * (i % 2 ? 34 : -34)) % 96 + 96) % 96; ctx.fillRect(x, y, 1, 3); }
    for (const o of s.o) {
      const up = o.c === '3', y = up ? GY : roof, d = up ? -1 : 1;
      poly(ctx, [[o.x - 8, y], [o.x - 4, y + d * 9], [o.x, y]], '#d7c7f5'); poly(ctx, [[o.x, y], [o.x + 4, y + d * 9], [o.x + 8, y]], '#b79ce8');
    }
  } },
{ key: 'swap', name: 'Switch Stones', line: 'Every jump swaps which stones are real: red, then blue.', mk: '34', w: 46,
  make(g, k) {
    g.pit(6, 32);
    const hs = pick(k, [[1, 2, 1, 3, 1], [2, 1, 3, 2, 1], [1, 3, 2, 1, 2]]);
    hs.forEach((h, i) => { const x = 8 + i * 6; g.put(x, h, i % 2 ? '3' : '4'); g.put(x + 1, h, k < 3 ? '3' : '4'); g.coins(x, h + 3, 2); });
    g.put(42, 1, 'e');
  },
  start(s) {
    s.tog = 0; s.air = false;
    const k3 = s.k >= 3, first = s.o.slice().sort((a, b) => a.tx - b.tx);
    let i = 0, last = -99;
    for (const o of first) {                           // the first marker of each pair names the stone
      if (o.tx - last < 3) continue;
      last = o.tx; addPlat({ x: o.x - 8, y: o.y + 6, w: k3 ? 34 : 46, c: i++ % 2 ? '3' : '4', on: false });
    }
  },
  update(s, dt, p) {
    if (!p.onGround && !s.air && p.vy < -120) { s.tog ^= 1; Sound.play('click'); }
    s.air = !p.onGround;
    if (p.onGround && mid(p) < s.x0 + 6 * T) s.tog = 0;
  },
  plat(m) { m.on = m.c === (SIG.s.tog ? '4' : '3'); },
  look(m) {
    const col = m.c === '3' ? ['#e0495f', '#ff9aa9'] : ['#3f86e0', '#9ad0ff'];
    if (m.on) { ctx.fillStyle = col[0]; ctx.fillRect(m.x, m.y, m.w, 10); ctx.fillStyle = col[1]; ctx.fillRect(m.x, m.y, m.w, 3); ctx.fillStyle = 'rgba(0,0,0,.25)'; for (let x = 8; x < m.w - 3; x += 12) ctx.fillRect(m.x + x, m.y + 4, 2, 6); }
    else { ctx.strokeStyle = col[0]; ctx.globalAlpha = .65; ctx.lineWidth = 1; ctx.setLineDash([4, 3]); ctx.strokeRect(m.x + .5, m.y + .5, m.w - 1, 9); ctx.setLineDash([]); ctx.globalAlpha = 1; }
  } },
{ key: 'giant', name: 'Spirit Berry', line: 'Eat the glowing berry, then charge straight through the old ruins!', mk: '34', w: 46,
  make(g, k) {
    g.put(7, 1, '3');
    const walls = k < 3 ? [[14, 6], [21, 7], [28, 6], [34, 8]] : [[13, 6], [18, 8], [24, 6], [29, 7], [35, 9]];
    for (const [x, h] of walls) for (let y = 1; y <= h; y++) g.run(x, y, 2, '4');
    for (const x of k < 3 ? [10, 17, 24, 31] : [10, 15, 21, 26, 32]) g.coins(x, 1, 2);
    g.put(17, 1, 'e'); g.put(25, 1, 'e'); if (k >= 3) g.put(32, 1, 'e');
  },
  start(s) { s.big = false; s.ate = false; G.player.giant = false; for (const o of sigObjs('4')) setTile(o.tx, o.ty, '#'); },
  update(s, dt, p) {
    const berry = sigObjs('3')[0];
    if (!s.ate && touch(p, berry.x - 10, berry.y - 4, 20, 20)) { s.ate = s.big = true; Sound.play('relic'); shake(6); floatText(p.x, p.y - 30, 'GIANT!', '#ffd23f'); burst(berry.x, berry.y + 8, '#ff5fb0', 26, 140); }
    if (s.big && mid(p) > s.x1 - 5 * T) { s.big = false; Sound.play('possess'); burst(mid(p), p.y, '#ff5fb0', 18, 90); }
    p.giant = s.big;
    if (!s.big) return;
    p.inv = Math.max(p.inv, .1);
    let hit = false;
    const fell = sigObjs('4').filter(o => !o.gone && Math.abs(o.x - mid(p)) < 22 && o.y + T > p.y - 24 && o.y < p.y + p.h - 1).map(o => o.tx);
    for (const o of sigObjs('4')) if (!o.gone && fell.includes(o.tx)) { o.gone = true; setTile(o.tx, o.ty, ' '); hit = true; if ((o.tx + o.ty) % 2) burst(o.x, o.y + 8, '#c9a878', 7, 130); } // the whole column comes down
    if (hit) { shake(5); Sound.play('break'); }
    for (const e of G.enemies) if (!e.dead && touch(p, e.x - 8, e.y - 16, 30, 32)) { e.dead = true; burst(e.x + 7, e.y + 7, '#fff', 14, 120); Sound.play('stomp'); }
  },
  draw(s, t) {
    for (const o of sigObjs('4')) {
      if (o.gone) continue;
      ctx.fillStyle = '#8d8270'; ctx.fillRect(o.x - 8, o.y, 16, 16); ctx.fillStyle = '#b3a88f'; ctx.fillRect(o.x - 8, o.y, 16, 3);
      ctx.fillStyle = '#5c5346'; ctx.fillRect(o.x - 8, o.y + 8, 16, 1); ctx.fillRect(o.x + (o.ty % 2 ? -2 : 3), o.y + 3, 1, 5); ctx.fillRect(o.x + (o.ty % 2 ? 4 : -4), o.y + 9, 1, 7);
    }
    const b = sigObjs('3')[0];
    if (!s.ate) { const y = b.y + 6 + Math.sin(t * 3) * 3; disc(ctx, b.x, y, 13 + Math.sin(t * 5) * 2, 13 + Math.sin(t * 5) * 2, 'rgba(255,120,200,.25)'); disc(ctx, b.x - 3, y + 2, 6, 6, '#d92f86'); disc(ctx, b.x + 4, y + 1, 5, 5, '#ff5fb0'); disc(ctx, b.x, y - 4, 5, 5, '#f0479c'); ctx.fillStyle = '#4a8238'; ctx.fillRect(b.x - 1, y - 13, 2, 5); disc(ctx, b.x + 4, y - 11, 4, 2, '#63a845'); }
  } },
{ key: 'bumpers', name: 'Toadstool Pinball', line: 'Land on a bumper and it flings you onward. Steer your landing.', mk: '3', w: 46,
  make(g, k) {
    g.pit(6, 32);
    const hs = pick(k, [[1, 3, 1, 2], [2, 1, 3, 1], [1, 2, 3, 2]]);
    hs.forEach((h, i) => { g.put(11 + i * 7, h, '3'); g.coins(13 + i * 7, h + 4, 3); });
    g.put(42, 1, 'e');
  },
  at(s, o) { return { x: o.x, y: o.y + 8 + (s.k >= 3 ? Math.sin(G.time * 1.8 + o.x * .05) * 14 : 0) }; },
  start(s) { s.fly = 0; },
  update(s, dt, p) {
    for (const o of s.o) {
      o.sq = Math.max(0, (o.sq || 0) - dt * 4);
      const a = this.at(s, o);
      if (p.vy >= -30 && Math.abs(mid(p) - a.x) < 17 && feet(p) > a.y - 14 && feet(p) < a.y + 8) { p.vy = -345; p.springing = true; p.flaps = 0; p.riding = null; s.fly = 150; o.sq = 1; Sound.play('spring'); shake(2); burst(a.x, a.y - 8, '#ffe45c', 10, 110); }
    }
    if (s.fly) { if (p.onGround) s.fly = 0; else if (!Keys.is('left')) p.vx = approach(p.vx, Keys.is('right') ? 165 : 125, 800 * dt); }
  },
  draw(s) {
    for (const o of s.o) {
      const a = this.at(s, o), q = (o.sq || 0) * 4;
      postTo(a.x, a.y + 4, '#d8cdb0');
      disc(ctx, a.x, a.y, 15 + q, 11 - q * .6, '#6a2f9a'); disc(ctx, a.x, a.y - 2, 13 + q, 8 - q * .6, '#a45fd6');
      for (const dx of [-7, 0, 7]) disc(ctx, a.x + dx, a.y - 4, 2, 1.6, '#ffe45c');
    }
  } }
];

SETS.forEach(m => MECH_BY[m.key] = m);

/* ten rides in all, and none is met more than twice; the second time is harder */
const RIDES = [
  [null, 'swap', null, 'giant', 'bumpers', 'cart', null],
  ['cannon', null, 'giant', null, 'zip', 'swap', null],
  ['boulder', null, 'balloon', null, 'cart', 'flip', null],
  ['boulder', 'zip', null, 'flip', null, 'cannon', null],
  ['wheel', null, 'bumpers', null, 'balloon', 'wheel', null]
];

const setPieceFor = (b, l, s) => s === 1 && RIDES[b][l] ? MECH_BY[RIDES[b][l]] : null;

function rideRound(b, l) { const key = RIDES[b][l]; return RIDES.slice(0, b).some(r => r.includes(key)) || RIDES[b].indexOf(key) < l ? 1 : 0; }

/* tall-wall gates are kept to one stage a level; the other stages use a different kind of gate */
const isCliff = type => type === 'wall' || type === 'climb';

function gateFor(biome, plan, l, s) {
  const [type] = biome.gates[plan];
  if (!isCliff(type) || s === l % 3) return biome.gates[plan];
  return biome.gates.find(g => !isCliff(g[0])) || biome.gates[plan];
}

/* the hero can be drawn huge (spirit berry) or upside down (flipped gravity) */

function Player_draw__rideHero(previous) {
  if (!this.giant && !this.flipped) return previous.call(this);
  const cx = this.x + this.w / 2, foot = this.y + this.h;
  ctx.save();
  if (this.giant) { ctx.translate(cx, foot); ctx.scale(2.2, 2.2); ctx.translate(-cx, -foot); }
  if (this.flipped) { ctx.translate(0, this.y * 2 + this.h); ctx.scale(1, -1); }
  previous.call(this);
  ctx.restore();
}

/* ---------- stages: platforming, gates, one signature twist, and old friends ---------- */
const OPENING = ['rolling', 'stumps', 'hurdles', 'fork', 'mesa', 'springs'];   // the very first level stays gentle

function leadRows(b) { return piece(8, g => { g.put(2, 1, 'P'); if (b === 3) g.put(5, 1, 'f'); }); }

function sigRows(m, k) { return piece(m.w, g => m.make(g, k)); }

function sigArena(b, l) {                              // no two guardians share a floor plan
  const n = b * 7 + l;
  return piece(32, g => {
    const h1 = 2 + n % 4, h2 = 3 + Math.floor(n / 4) % 4, x1 = 3 + n % 5, w1 = 3 + Math.floor(n / 5) % 4;
    g.plat(x1, h1, w1); g.plat(32 - x1 - w1, h1, w1);
    g.plat(16 - (3 + n % 3), Math.min(8, h1 + h2 - 1), 6 + n % 3 * 2);
    g.coins(14, 10, 4); g.put(2, 3, 'h'); g.put(23, 1, 'X');
  });
}

function buildStage(b, l, s) {
  if (b === -1) return null;
  const biome = BIOMES[b], m = MECH[b][l];
  const st = emptyStage();
  st.shrines = []; st.switchRequirements = {}; st.gateBarriers = []; st.sig = []; st.spans = [];
  if (s === 2 && l === 6) { appendChunk(st, CHECKPOINT_CHUNK); appendChunk(st, CHUNK_ARENA); st.king = true; return st; }
  const hard = isHard() ? 2 : Save.settings.easy ? 0 : 1;
  const gates = gatePlan(b, l)[s];
  const gate = i => {
    const [type, animal] = i ? gateFor(biome, gates[i], l, -1) : gateFor(biome, gates[i], l, s);
    const c = gateChunk(type, shapeNumber(b, l, s, i), animal, hard);
    const from = st.w;
    appendChunk(st, c.rows, gateHint(type, animal), c.ceiling, c.depth);
    st.shrines.push(animal);
    st.spans.push([from, st.w]);
    if (type === 'switch') for (let y = 0; y < ROWS; y++) for (let x = from; x < st.w; x++) if (st.grid[y][x] === 'S') st.switchRequirements[x + ',' + y] = animal;
  };
  const section = (mech, k) => {
    const from = st.w;
    appendChunk(st, sigRows(mech, k), mech.line, mech.mk === '789' || mech.key === 'hollow');
    st.sig.push({ from, to: st.w, k, key: mech.key });
  };
  const rng = makeRng(4100 + b * 977 + l * 131 + s * 17);
  const o = { s, hard, shuffle: a => { const c = a.slice(); for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c; } };
  const classic = j => appendChunk(st, terrainRows(b, l, s, j, o));
  const own = k => section(m, k);                       // the level's idea, taught, twisted, then mastered
  const secondGate = () => { if (gates.length > 1) gate(1); };
  const flag = () => appendChunk(st, CHECKPOINT_CHUNK);
  const moon = () => { if (b === 2 && l === 3 && s === 1) { appendChunk(st, MOON_CHUNK.rows, MOON_CHUNK.hint); st.shrines.push(MOON_CHUNK.shrine); } };
  const ride = () => { const m2 = setPieceFor(b, l, s); if (m2) section(m2, rideRound(b, l) * 3 + b % 3); };
  appendChunk(st, leadRows(b));
  const relay = relayFor(b, l, s);
  const step = {
    c: () => classic(0), C: () => classic(1), g: () => { if (gates.length) gate(0); }, G: secondGate,
    o: () => own(s * 2), O: () => own(s * 2 + 1), F: flag, M: moon, R: ride, 4: () => own(4), 5: () => own(5),
    E: () => { if (relay) addRelay(st, relay, hard); else { step.C(); secondGate(); } }
  };
  const runs = [];                                         // stretches of ordinary ground, where a stage may go indoors
  for (const ch of COURSES[s][l]) {
    const from = st.w; step[ch]();
    if (!'cCg'.includes(ch) && ch !== 'G' || st.w === from) continue;
    if (runs.length && runs[runs.length - 1][1] === from) runs[runs.length - 1][1] = st.w; else runs.push([from, st.w]);
  }
  st.places = placeFor(b, l, s, runs);
  if (s === 2) { flag(); appendChunk(st, sigArena(b, l)); st.guardian = true; }
  else appendChunk(st, CHUNK_END);
  const candidates = [];
  for (let x = 24; x < st.w - 24; x++) for (let y = 2; y < ROWS - 1; y++) if (st.grid[y][x] === 'c') candidates.push([x, y]);
  if (candidates.length && s !== 2) { const p = candidates[Math.floor(rng() * candidates.length)]; st.grid[p[1]][p[0]] = '*'; }
  else st.grid[SURFACE - 10][st.w - 16] = '*';
  return st;
}

/* ---------- runtime ---------- */
/* each section keeps its own state, so two copies of a mechanic never mix */
function sigSetup(L, m) {
  const parts = (L.sig || []).map(part => {
    const own = MECH_BY[part.key] || m;
    const s = { o: [], m: own, k: part.k, x0: part.from * T, x1: part.to * T };
    for (let x = part.from; x < part.to; x++) for (let y = 0; y < ROWS; y++) {
      const ch = L.grid[y][x];
      if (own.mk.includes(ch)) { s.o.push({ c: ch, x: x * T + 8, y: y * T, tx: x, ty: y }); L.grid[y][x] = ' '; }
    }
    return s;
  });
  SIG = { m, parts, s: parts[0] || { o: [] } };
  for (const s of parts) { SIG.s = s; if (s.m.start) s.m.start(s); }
}

function sigEach(fn) { if (!SIG.m) return; for (const s of SIG.parts) { SIG.s = s; fn(s.m, s); } }

const sigMain = () => SIG.parts.find(s => s.m === SIG.m && sigNear(s));    // the level's own section, if Orion is in it

const sigNear = s => G.player && mid(G.player) > s.x0 - 40 && mid(G.player) < s.x1 + 40;

function sigLevel() { return !G.tutorial && !G.umbraFight && G.level && G.level.sig ? MECH[G.biomeIndex][G.levelIndex] : null; }

/* movers look their section up by position, so they can find their own bulbs */

function Plat_update__mechanics(previous, dt) { const s = SIG.parts && SIG.parts.find(q => this.x + 20 >= q.x0 && this.x + 20 < q.x1); if (s) SIG.s = s; previous.call(this, dt); }

function loadStage__mechanics(previous, s, form, hp) {
  SIG = { m: null, parts: [], s: { o: [] } };
  previous(s, form, hp);
  const m = sigLevel();
  if (!m) return;
  sigSetup(G.level, m);
  G.level.hints = G.level.hints.filter((h, i, all) => h.text !== m.line && all.findIndex(o => o.text === h.text) === i);
  if (!(G.boss && G.boss.king) && !told('sig:' + m.key)) { G.bannerSub = m.line; G.banner = 4.5; }
}

function startLevel__mechanics(previous, b, l) {
  previous(b, l);
  const m = sigLevel();
  TW = { kind: m && m.dark && !(G.boss && G.boss.king) ? 'dark' : null, sky: TW.sky, clock: 1e9, list: [], x0: G.player.x };
  if (m && !(G.boss && G.boss.king) && G.bannerSub !== m.line) G.bannerSub = BIOMES[b].name + '  \u2022  ' + m.name;
}

/* the glow level's light: it drains inside worm tunnels, settles back to normal outside them, and never jumps */
const lampBase = () => Save.settings.easy ? 120 : isHard() ? 90 : 104;

function lampTick(dt) {
  if (SIG.fuel === undefined) SIG.fuel = SIG.lamp = lampBase();
  const inside = SIG.parts.some(s => s.m === SIG.m && sigNear(s));
  SIG.fuel = inside ? Math.max(bonded('glow') ? 100 : 46, SIG.fuel - dt * 6) : approach(SIG.fuel, lampBase(), dt * 14);
  SIG.lamp = approach(SIG.lamp, SIG.fuel, dt * 110);
}

function sigTick(dt) { const p = G.player; sigEach((m, s) => { if (m.update && sigNear(s)) m.update(s, dt, p); }); if (SIG.m && SIG.m.key === 'glow') lampTick(dt); }

function updatePlay__mechanics(previous, dt) {
  const t = G.runTime;
  previous(dt);
  if (G.screen === 'play' && G.runTime !== t && !G.ending) sigTick(dt);
}

function drawMechanisms__mechanics(previous, t) { previous(t); sigEach((m, s) => { if (m.draw) m.draw(s, G.time); }); }

function drawEffects__mechanics(previous) { previous(); sigEach((m, s) => { if (m.front) m.front(s, G.time); }); }

function drawDarkness__mechanics(previous, alpha) {
  if (SIG.m && SIG.m.key === 'glow' && G.player) {
    const r = SIG.lamp || lampBase();
    const x = (mid(G.player) - G.cam.x), y = (G.player.y + 8 - G.cam.y);
    const g = ctx.createRadialGradient(x, y, r * .35, x, y, r);
    g.addColorStop(0, 'rgba(4,3,10,0)'); g.addColorStop(1, 'rgba(4,3,10,.97)');
    const boss = G.boss;
    if (!boss || boss.gone) { ctx.fillStyle = g; fillScreen(); return; }
    darkCanvas = darkCanvas || document.createElement('canvas');       // same dark, with the boss cut out of it
    if (darkCanvas.width !== Math.ceil(VW) || darkCanvas.height !== Math.ceil(VH)) { darkCanvas.width = Math.ceil(VW); darkCanvas.height = Math.ceil(VH); }
    const d = darkCanvas.getContext('2d');
    d.save(); d.clearRect(0, 0, darkCanvas.width, darkCanvas.height);
    d.translate(OX, OY); d.fillStyle = g; d.fillRect(-OX, -OY, darkCanvas.width, darkCanvas.height);
    d.globalCompositeOperation = 'destination-out';
    const hole = (hx, hy, hr) => {
      const h = d.createRadialGradient(hx - G.cam.x, hy - G.cam.y, hr * .35, hx - G.cam.x, hy - G.cam.y, hr);
      h.addColorStop(0, 'rgba(0,0,0,.95)'); h.addColorStop(1, 'rgba(0,0,0,0)');
      d.fillStyle = h; d.beginPath(); d.arc(hx - G.cam.x, hy - G.cam.y, hr, 0, TAU); d.fill();
    };
    hole(boss.x + boss.w / 2, boss.y + boss.h / 2, boss.w * 1.8 + (SD && SD.boss === boss && (SD.card || SD.free) ? 40 : 0));
    for (const q of G.shots) if (!q.friendly) hole(q.x + q.w / 2, q.y + q.h / 2, 22);
    d.restore();
    ctx.drawImage(darkCanvas, -OX, -OY);
    return;
  }
  previous(alpha);
}

function drawHUD__mechanics(previous) {
  previous();
  if (!SIG.m || !SIG.m.hud || G.boss) return;
  const s = sigMain();
  if (s && G.banner <= 0) SIG.m.hud(s);
}

/* biome-wide hazards now belong to single levels */
function updateHazards(dt) {
  const p = G.player;
  if (G.tutorial || G.boss || !SIG.m) return;
  const near = !!sigMain();
  if (SIG.m.key === 'stampede') {
    G.hazardTimer -= dt;
    if (G.hazardTimer <= 0 && G.stampedeWarn <= 0 && !G.herd.length && near) {
      if (p.onGround && playScene('stampede')) return;
      G.stampedeWarn = 1.8; G.stampedeY = GY; Sound.play('warn');
    }
    if (G.stampedeWarn > 0) {
      G.stampedeWarn -= dt;
      if (G.stampedeWarn <= 0) { for (let i = 0; i < 3; i++) G.herd.push({ x: G.cam.x + W + 30 + i * 170, y: G.stampedeY - 17, w: 26, h: 16 }); G.hazardTimer = 7; shake(8); Sound.play('slam'); }
    }
    for (let i = G.herd.length - 1; i >= 0; i--) {
      const h = G.herd[i];
      h.x -= (Save.settings.easy ? 190 : isHard() ? 280 : 245) * dt;
      if (overlap(h, p) && !bonded('stampede')) {
        if (p.vy > 40 && feet(p) < h.y + 10) { p.vy = -345; p.springing = true; p.flaps = 0; h.id = h.id || ++G.herdN || (G.herdN = 1); taskHit('herd' + h.id); Save.coins++; G.coinsEarned++; Sound.play('spring'); burst(mid(p), h.y, '#ffd23f', 8, 80); }
        else p.hurt(h.x + h.w);
      }
      if (h.x < G.cam.x - 80) G.herd.splice(i, 1);
    }
  }
  if (SIG.m.key === 'cold') {
    if (near && p.onGround && G.cold > .2 && playScene('blizzard')) return;
    const warm = Save.upgrades.scarf || (p.form && ANIMALS[p.form].warm);
    const fire = SIG.parts.length && (() => { const tx = Math.floor(p.x / T); for (let x = tx - 3; x <= tx + 3; x++) for (let y = 0; y < ROWS; y++) if (tileAt(x, y) === 'f' && Math.abs(y * T - p.y) < 56) return true; return false; })();
    if (fire || warm) G.cold = Math.max(0, G.cold - dt * .6);
    else if (near) G.cold += dt / 15;
    else G.cold = Math.max(0, G.cold - dt * .2);
    if (G.cold >= 1) { G.cold = .6; p.hurt(mid(p) + p.dir * 20); floatText(p.x, p.y - 12, 'Freezing!', '#cdefff'); }
  }
}
