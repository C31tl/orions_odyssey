/* =====================================================================
   FINALE LAYER - Umbra's art, arena, phase changes, purification, ending
   ===================================================================== */
Object.assign(Sound.songs, {
  umbra2: Object.assign({}, Sound.songs.umbra, { bpm: 176, root: 43, mel: [7, 10, 7, 6, 8, 10, 11, 8, 7, 10, 7, 6, 12, 11, 10, 8] }),
  umbra3: Object.assign({}, Sound.songs.umbra, { bpm: 194, root: 45, mel: [14, 7, 13, 7, 12, 7, 10, 8, 14, 7, 13, 7, 15, 14, 12, 10] })
});

const UMBRA_TINT = ['#7b2cbf', '#2f6fe0', '#e0246f'];

function softGlow(x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}

/* cx = centre, gy = feet. o: { phase, t, look, hurt (0..1 cracks), pure, squash, flash } */
function drawUmbraBeast(cx, gy, s, o) {
  const t = o.t, ph = o.phase, pure = !!o.pure;
  const tint = pure ? '#ffd86b' : UMBRA_TINT[ph];
  ctx.save();
  ctx.translate(cx, gy); ctx.scale(s * (1 + (o.squash || 0)), s * (1 - (o.squash || 0)));
  const alpha = ctx.globalAlpha;
  softGlow(0, -30, 62, tint, .55);
  /* smoke tendrils */
  ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const side = i - 4, sway = Math.sin(t * 2.2 + i * 1.7) * 9;
    ctx.strokeStyle = i % 2 ? '#1c0730' : '#2b0b47';
    ctx.lineWidth = 7 - Math.abs(side);
    ctx.beginPath(); ctx.moveTo(side * 6, -22);
    ctx.bezierCurveTo(side * 11, -14 + sway * .4, side * 9 + sway, -4, side * 12 + sway, ph === 1 ? 12 + Math.abs(sway) : 0);
    ctx.stroke();
  }
  if (ph === 1 && !pure) {                       // storm wings
    for (const d of [-1, 1]) {
      const beat = Math.sin(t * 5) * 9;
      poly(ctx, [[d * 16, -40], [d * 50, -66 + beat], [d * 64, -38 + beat], [d * 50, -36 + beat * .5], [d * 52, -20 + beat * .5], [d * 36, -28], [d * 34, -14], [d * 18, -26]], '#24093d');
      ctx.strokeStyle = '#7aa8ff'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(d * 18, -40); ctx.lineTo(d * 50, -66 + beat); ctx.lineTo(d * 64, -38 + beat); ctx.stroke();
    }
  }
  /* body: a breathing, ragged mass */
  ctx.fillStyle = pure ? '#4a2c55' : '#150524';
  ctx.beginPath();
  for (let i = 0; i <= 26; i++) {
    const a = i / 26 * TAU, rough = 1 + (i % 2 ? .1 : -.03) + Math.sin(t * 3 + i * 2.3) * .04;
    const x = Math.cos(a) * 30 * rough, y = -28 + Math.sin(a) * 26 * rough;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.fill();
  ctx.strokeStyle = tint; ctx.lineWidth = 1.2; ctx.globalAlpha = alpha * .6; ctx.stroke(); ctx.globalAlpha = alpha;
  /* horns */
  for (const d of [-1, 1]) {
    ctx.fillStyle = pure ? '#e8d6a8' : '#3d1560';
    ctx.beginPath(); ctx.moveTo(d * 10, -49);
    ctx.quadraticCurveTo(d * 36, -56, d * 31, -80);
    ctx.quadraticCurveTo(d * 27, -62, d * 21, -43);
    ctx.fill();
    disc(ctx, d * 31, -79, 1.8, 1.8, tint);
  }
  const look = clamp(o.look || 0, -1, 1) * 3;
  /* eyes */
  for (const d of [-1, 1]) {
    const ex = d * 10 + look, ey = -37;
    if (pure) {
      ctx.strokeStyle = '#fff0b8'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(ex, ey - 1, 4, .2, Math.PI - .2); ctx.stroke();
    } else {
      softGlow(ex, ey, 11, tint, .9);
      poly(ctx, [[ex - 6, ey - 3 - d * 2.5], [ex + 6, ey - 3 + d * 2.5], [ex + 3, ey + 3], [ex - 3, ey + 3]], '#fff');
      disc(ctx, ex + look * .5, ey, 1.6, 2.6, tint);
    }
  }
  if (!pure) {                                   // maw
    const open = 4 + (o.roar || 0) * 8 + Math.sin(t * 4);
    disc(ctx, look, -22, 13, open * .7, '#05010a');
    for (let i = -2; i <= 2; i++) {
      poly(ctx, [[look + i * 5 - 2, -22 - open * .6], [look + i * 5 + 2, -22 - open * .6], [look + i * 5, -22 - open * .6 + 4]], '#e9dcff');
      poly(ctx, [[look + i * 5 - 2, -22 + open * .6], [look + i * 5 + 2, -22 + open * .6], [look + i * 5, -22 + open * .6 - 3]], '#e9dcff');
    }
  }
  if (ph === 0 && !pure) {                       // armour that cracks as it takes hits
    for (const [x, y, w] of [[-22, -16, 13], [22, -16, 13], [0, -51, 15], [0, -8, 16]]) {
      poly(ctx, [[x - w, y], [x - w * .5, y - 8], [x + w * .5, y - 8], [x + w, y], [x, y + 6]], '#5d5a7a');
      poly(ctx, [[x - w * .5, y - 8], [x + w * .5, y - 8], [x, y - 3]], '#8d89ad');
    }
    const cracks = Math.round((o.hurt || 0) * 8);
    ctx.strokeStyle = '#ffb3f5'; ctx.lineWidth = 1;
    for (let i = 0; i < cracks; i++) {
      const x = [-22, 22, 0, 0][i % 4] + (hash2(i, 2) - .5) * 14, y = [-18, -18, -54, -10][i % 4];
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 4, y + 4); ctx.lineTo(x + 1, y + 7); ctx.lineTo(x + 6, y + 11); ctx.stroke();
    }
  }
  if (ph === 2 && !pure) {                       // the exposed heart, on top: the target
    const beat = 1 + Math.pow(Math.abs(Math.sin(t * 5)), 6) * .35;
    softGlow(0, -55, 22 * beat, '#ff2bd6', .9);
    disc(ctx, -4 * beat, -57, 5 * beat, 5 * beat, '#ff4fd8'); disc(ctx, 4 * beat, -57, 5 * beat, 5 * beat, '#ff4fd8');
    poly(ctx, [[-9 * beat, -55], [9 * beat, -55], [0, -55 + 10 * beat]], '#ff4fd8');
    disc(ctx, -4, -58, 1.6, 1.6, '#fff');
  }
  if (o.flash > 0) softGlow(0, -30, 48, '#ffffff', o.flash);
  ctx.restore();
}

Umbra.prototype.draw = function() {
  if (this.gone) return;
  const cx = this.x + this.w / 2, gy = this.y + this.h, t = this.t, p = G.player, dz = this.state === 'dazed';
  let squash = 0, roar = clamp(this.inv - 1.2, 0, 1);
  /* every attack announces itself */
  if (!dz && this.phase === 0 && this.fire < .7) {
    const k = 1 - clamp(this.fire / .7, 0, 1);
    squash = k * .1;
    softGlow(cx, this.groundY - 6, 20 + k * 30, '#c04bff', k);
    ctx.fillStyle = 'rgba(255,120,220,' + (.3 + .5 * k) + ')';
    for (let i = 1; i <= 4; i++) for (const d of [-1, 1]) poly(ctx, [[cx + d * (34 + i * 20), this.groundY - 8], [cx + d * (42 + i * 20), this.groundY - 4], [cx + d * (34 + i * 20), this.groundY]], ctx.fillStyle);
  }
  if (!dz && this.phase === 1 && this.fire < .6 && this.inv <= 0) {
    const k = 1 - clamp(this.fire / .6, 0, 1), ang = Math.atan2(p.y - this.y - 30, p.x - cx);
    ctx.strokeStyle = 'rgba(150,190,255,' + .35 * k + ')'; ctx.lineWidth = 1; ctx.setLineDash([4, 5]);
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(cx, this.y + 30); ctx.lineTo(cx + Math.cos(ang + i * .35) * 110, this.y + 30 + Math.sin(ang + i * .35) * 110); ctx.stroke(); }
    ctx.setLineDash([]);
    softGlow(cx, this.y + 30, 10 + k * 22, '#9ec5ff', k);
  }
  if (!dz && this.phase === 2 && this.vy === 0 && this.timer < .8) {
    const k = 1 - clamp(this.timer / .8, 0, 1);
    squash = k * .18;
    const goal = G.level.w * T * [0.2, 0.5, 0.8, 0.5][(this.hop || 0) % 4];
    const tx = clamp(cx + clamp((goal - cx) * .95, -220, 220) * 1.03, 32, G.level.w * T - 32);
    ctx.strokeStyle = 'rgba(255,70,150,' + (.3 + .7 * k) + ')'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(tx, this.groundY - 2, 34 - k * 10, 6 - k * 2, 0, 0, TAU); ctx.stroke();
  }
  ctx.save();
  if (this.inv > 0 && this.inv < 1 && Math.floor(t * 16) % 2) ctx.globalAlpha = .65;
  drawUmbraBeast(cx, gy, 1, { phase: this.phase, t, look: (p.x - cx) / 90, hurt: 1 - this.hp / this.maxHp, pure: dz, squash, roar, flash: clamp((this.inv - .15) * 1.2, 0, .5) * (this.hp < this.maxHp ? 1 : 0) });
  ctx.restore();
  if (dz) {
    for (let i = 0; i < 10; i++) { const k = (t * .5 + i * .1) % 1; fourPoint(cx + Math.sin(i * 2.4 + t) * 40, gy - k * 90, 3 * (1 - k) + 1, '#fff3b0'); }
    text(DeviceInfo.mobile ? 'Tap Possess' : 'Press [E]', cx, this.y - 44, 11, '#fff59a', 'center');
  }
};

/* the arena darkens and changes with each phase */

function drawBackground__finale(previous, b, camX, camY, t) {
  previous(b, camX, camY, t);
  if (G.screen !== 'play' || !G.umbraFight || !G.boss) return;
  const ph = G.boss.phase, pure = G.boss.state === 'dazed' || G.ending;
  ctx.save();
  softGlow(W / 2, H * .42, W * .6, pure ? '#ffd86b' : UMBRA_TINT[ph], .35);
  /* a colossal shadow watching from behind */
  if (!pure) {
    const blink = Math.sin(t * .7) > .97 ? .15 : 1, dx = Math.sin(t * .3) * 8 - camX * .05;
    for (const d of [-1, 1]) {
      softGlow(W / 2 + d * 70 + dx, 74, 40, UMBRA_TINT[ph], .5);
      ctx.globalAlpha = .35;
      poly(ctx, [[W / 2 + d * 46 + dx, 74 + 6 * blink], [W / 2 + d * 70 + dx, 74 - 7 * blink], [W / 2 + d * 100 + dx, 74 - 11 * blink], [W / 2 + d * 74 + dx, 74 + 8 * blink]], '#fff');
      ctx.globalAlpha = 1;
    }
  }
  if (ph === 1 && !pure && (t % 3.7) < .16) {
    ctx.fillStyle = 'rgba(170,200,255,.22)'; fillScreen();
    let x = hash2(Math.floor(t / 3.7), 4) * W, y = 0;
    ctx.strokeStyle = '#e6efff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y);
    for (let i = 0; i < 9; i++) { x += (hash2(i, Math.floor(t)) - .5) * 30; y += 20; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  for (let i = 0; i < 26; i++) {                // drifting embers
    const y = H - ((t * (12 + hash2(i, 5) * 30) + hash2(i, 6) * H) % H);
    ctx.fillStyle = pure ? 'rgba(255,240,160,.7)' : 'rgba(220,140,255,.55)';
    ctx.fillRect((hash2(i, 7) * W + Math.sin(t + i) * 12), y, 1.5, 1.5);
  }
  ctx.restore();
}

/* phase changes are staged */

function Umbra_takeHit__umbraHits(previous, how, form) {
  const phase = this.phase, hp = this.hp;
  previous.call(this, how, form);
  if (this.hp !== hp || this.phase !== phase) G.hitStop = Math.max(G.hitStop || 0, how === 'shot' ? .03 : .08);
  if (this.phase !== phase) {
    this.inv = 2.6; this.fire = 3.2; this.timer = 3.2;
    if (!told('phase-card' + this.phase)) G.phaseCard = { t: 0, phase: this.phase };
    G.hitStop = .3; shake(16);
    abilityFX('ring', this.x + this.w / 2, this.y + 28, 1, '#fff');
    burst(this.x + this.w / 2, this.y + 28, '#e58bff', 90, 260);
    Sound.music('umbra' + (this.phase + 1));
  }
}

let umbraChip = 1;

function drawUmbraBar(boss) {
  const bw = 230, bx = W / 2 - bw / 2, by = 31, frac = boss.hp / boss.maxHp;
  const total = (2 - boss.phase + frac) / 3;
  umbraChip = total > umbraChip ? total : Math.max(total, umbraChip - .004);
  panel(bx - 4, by - 2, bw + 8, 27, 'rgba(14,6,28,.85)', UMBRA_TINT[boss.phase]);
  text(boss.name.toUpperCase(), W / 2, by + 1, 8, '#f3d5ff', 'center');
  ctx.fillStyle = '#2a0d38'; ctx.fillRect(bx + 2, by + 13, bw - 4, 7);
  ctx.fillStyle = '#ffe9a8'; ctx.fillRect(bx + 2, by + 13, (bw - 4) * umbraChip, 7);
  ctx.fillStyle = UMBRA_TINT[boss.phase]; ctx.fillRect(bx + 2, by + 13, (bw - 4) * total, 7);
  ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(bx + 2, by + 13, (bw - 4) * total, 2);
  ctx.fillStyle = '#0e061c';
  for (const i of [1, 2]) ctx.fillRect(bx + 2 + (bw - 4) * i / 3 - 1, by + 12, 2, 9);
}

function letterbox(k) {
  ctx.fillStyle = '#05020c';
  ctx.fillRect(-OX, -OY, VW, 30 * k + OY);
  ctx.fillRect(-OX, BASE_H - 30 * k + (H - BASE_H), VW, 30 * k + OY + 2);
}

/* purification: the five Kings lend their light */
const PURIFY_TIME = 9.5;

function Umbra_possess__umbraHits(previous) {
  G.purify = { x: this.x + this.w / 2, y: this.y + this.h };
  previous.call(this);
  G.endTimer = PURIFY_TIME;
  Sound.music('ending');
}

function drawEffects__finale(previous) {
  previous();
  if (!G.ending || !G.purify || !G.umbraFight) return;
  const t = PURIFY_TIME - G.endTimer, { x, y } = G.purify, cy = y - 30;
  const shrink = clamp((t - 3.6) / 1.6, 0, 1);
  if (shrink < 1) {
    ctx.save(); ctx.globalAlpha = 1 - shrink;
    drawUmbraBeast(x, y, 1 - shrink * .5, { phase: 2, t: G.time, pure: true });
    ctx.restore();
  }
  ['rabbit', 'lion', 'bear', 'penguin', 'scorpion'].forEach((k, i) => {
    const arrive = easeOut(clamp((t - .3 - i * .45) / 1.1, 0, 1));
    if (arrive <= 0) return;
    const a = i / 5 * TAU - Math.PI / 2 + t * .25;
    const r = lerp(260, 76, arrive), kx = x + Math.cos(a) * r, ky = cy + Math.sin(a) * r * .62 + 14;
    const col = ['#9dff8a', '#ffd36b', '#d9a066', '#bfe9ff', '#ff9ec4'][i];
    if (t > 2.6 && shrink < 1) {
      ctx.strokeStyle = col; ctx.globalAlpha = .6 + Math.sin(G.time * 20 + i) * .25; ctx.lineWidth = 2 + clamp(t - 2.6, 0, 1) * 4;
      ctx.beginPath(); ctx.moveTo(kx, ky - 12); ctx.lineTo(x, cy); ctx.stroke(); ctx.globalAlpha = 1;
    }
    softGlow(kx, ky - 12, 26, col, .9);
    ctx.save(); ctx.globalAlpha = .9;
    drawAnimal(k, kx, ky, 1.7, kx > x, G.time + i, 'free', false);
    ctx.restore();
    drawCrown(kx + 5, ky - 30, 1, G.time + i);
  });
  if (t > 5) {
    drawLyra(x, y, 1.7, G.player.x < x);
    for (let i = 0; i < 3; i++) { const k = (t * .6 + i / 3) % 1; drawHeart(x - 4 + Math.sin(i * 3 + t * 2) * 12, y - 30 - k * 40, true); }
  }
  softGlow(x, cy, 320, '#ffffff', clamp(1 - Math.abs(t - 4.6) / 1.1, 0, 1));
}

function drawHUD__finale(previous) {
  if (G.ending && G.purify && G.umbraFight) {
    const t = PURIFY_TIME - G.endTimer;
    letterbox(clamp(t * 2, 0, 1));
    const line = t < 2.6 ? 'Five Kings answer the Spiritwalker.' : t < 5 ? 'Wait... there is someone inside.' : t < 7.2 ? 'A girl. A human girl.' : '\u201cI had a name once... Lyra.\u201d';
    text(line, W / 2, H - 20, 11, '#fff3b0', 'center');
    return;
  }
  previous();
  const c = G.phaseCard;
  if (!c || !G.umbraFight || G.paused) return;
  const fade = clamp(Math.min(c.t * 4, (2.4 - c.t) * 3), 0, 1);
  ctx.save(); ctx.globalAlpha = fade;
  letterbox(fade);
  ctx.fillStyle = 'rgba(10,4,22,.72)'; ctx.fillRect(-OX, 96, VW, 60);
  ctx.fillStyle = UMBRA_TINT[c.phase]; ctx.fillRect(-OX, 96, VW, 2); ctx.fillRect(-OX, 154, VW, 2);
  const slide = (1 - easeOut(clamp(c.t * 2, 0, 1))) * 120;
  text(['', 'SECOND FORM', 'FINAL FORM'][c.phase], W / 2 - slide, 104, 9, '#d9c2ff', 'center');
  text(UMBRA_PHASES[c.phase].name.toUpperCase(), W / 2 + slide, 119, 24, '#fff', 'center');
  text(['', '\u201cYou\u2019re one of them. You\u2019ll bring nets.\u201d', '\u201cIf I let go, who will protect them?\u201d'][c.phase], W / 2, 162, 10, '#e8c9ff', 'center');
  ctx.restore();
}

function updatePlay__finale(previous, dt) {
  if (G.phaseCard && !G.paused && !G.confirmLeave) { G.phaseCard.t += dt; if (G.phaseCard.t > 2.4) G.phaseCard = null; }
  if (G.ending && G.purify && PURIFY_TIME - G.endTimer > 2 && Keys.pressed('jump')) G.endTimer = .01;
  previous(dt);
}

function startUmbra__finale(previous) { G.phaseCard = null; G.purify = null; umbraChip = 1; previous(); }

/* ---------- the ending, repainted ---------- */
function endGround(top, body) {
  ctx.fillStyle = body; ctx.fillRect(-OX, 188, VW, BASE_H);
  ctx.fillStyle = top; ctx.fillRect(-OX, 186, VW, 5);
  for (let x = -OX; x < VW; x += 9) ctx.fillRect(x, 182 + hash2(x | 0, 1) * 3, 2, 5);
}

function endMotes(t, color, n) {
  for (let i = 0; i < n; i++) {
    const x = (hash2(i, 11) * W + Math.sin(t * .8 + i) * 18), y = 180 - ((t * (6 + hash2(i, 12) * 14) + hash2(i, 13) * 180) % 180);
    fourPoint(x, y, 1 + hash2(i, 14) * 2 + Math.sin(t * 3 + i) * .5, color);
  }
}

const JUNIPER_STARS = [[0, 30], [8, 8], [2, -14], [14, -4], [30, -10], [38, -30], [42, -8], [34, 8], [52, 14], [56, 34], [24, 32], [76, 2]];

const JUNIPER_LINKS = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 0], [8, 11]];

function drawCredits__finale(previous) {
  previous();
  if (pixelText) pixelate();
  const t = G.screenTime;
  ANIMAL_ORDER.forEach((k, i) => {              // everyone walks home beneath the credits
    const x = W + 30 + i * 46 - t * 34;
    if (x > -OX - 30 && x < W + OX + 30) drawAnimal(k, x, H - 3, 1.5, true, t + i, 'free', true);
  });
  backButton();                                  // on top, so the parade never hides it
}

/* ---------- 4. the final battle is hard, but winnable ---------- */
let umbraReached = 0;                              // phases already broken stay broken after a fall

function startUmbra__lastBattle(previous) { umbraReached = 0; previous(); }

function maxHealth__lastBattle(previous) { return previous() + (G.umbraFight ? 2 : 0); }

function loadStage__lastBattle(previous, s, form, hp) {
  previous(s, form, hp);
  const b = G.boss;
  if (!G.umbraFight || !b || !umbraReached) return;
  b.phase = umbraReached;
  b.maxHp = b.hp = UMBRA_PHASES[b.phase].hp;
  b.scaledFor = null;
  b.name = 'Umbra \u2014 ' + UMBRA_PHASES[b.phase].name;
}

/* the animals come to help: they wait, ready to be joined, and never attack */

function Shrine_update__lastBattle(previous, dt) {
  previous.call(this, dt);
  const e = this.enemy;
  if (G.umbraFight && e && !e.dead) { e.state = 'dazed'; e.daze = 9; }
}

function Umbra_takeHit__lastBattle(previous, how, form) {
  const phase = this.phase, hp = this.hp;
  previous.call(this, how, form);
  if ((this.hp !== hp || this.phase !== phase) && G.player) G.player.inv = Math.max(G.player.inv, 1.1);
  umbraReached = Math.max(umbraReached, this.phase);
}

/* thrown attacks seek Umbra while it floats */

function Player_attack__lastBattle(previous) {
  const b = G.boss, n = G.shots.length;
  previous.call(this);
  if (!G.umbraFight || !b || b.phase !== 1 || b.state === 'dazed') return;
  for (const s of G.shots.slice(n)) {
    if (!s.friendly) continue;
    const dx = b.x + b.w / 2 - (s.x + s.w / 2), dy = b.y + b.h / 2 - (s.y + s.h / 2);
    const t = Math.max(.15, Math.hypot(dx, dy) / 240);
    s.vx = dx / t; s.vy = dy / t - (s.d.grav || 0) * t / 2;
    s.life = Math.max(s.life, t + .3);
    this.dir = dx < 0 ? -1 : 1;
  }
}
