/* =====================================================================
   FINALE LAYER - Umbra's art, arena, phase changes, purification, ending
   ===================================================================== */
const UMBRA_TINT = ['#7b2cbf', '#2f6fe0', '#e0246f', '#d9702a', '#3fa6d8', '#c08a2e'];

function softGlow(x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, color[0] === '#' ? hexA(color, 0) : color.replace(/[\d.]+\)$/, '0)'));      // fades out in its own colour, not through grey
  ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}

/* cx = centre, gy = feet. o: { phase, t, look, hurt (0..1 cracks), pure, squash, flash } */
/* drawUmbraBeast itself is with the other pixel art, in 37-finish.js */


Umbra.prototype.draw = function() {
  if (this.gone) return;
  const cx = this.x + this.w / 2, gy = this.y + this.h, t = this.t, p = G.player, dz = this.state === 'dazed';
  let squash = 0, roar = Math.max(clamp(this.inv - 1.2, 0, 1), this.call > 0 ? .9 : 0);
  /* every attack announces itself */
  if (!dz && this.round.id === 'shell' && this.fire < .7) {
    const k = 1 - clamp(this.fire / .7, 0, 1);
    squash = k * .1;
    softGlow(cx, this.groundY - 6, 20 + k * 30, '#c04bff', k);
    ctx.fillStyle = 'rgba(255,120,220,' + (.3 + .5 * k) + ')';
    for (let i = 1; i <= 4; i++) for (const d of [-1, 1]) poly(ctx, [[cx + d * (34 + i * 20), this.groundY - 8], [cx + d * (42 + i * 20), this.groundY - 4], [cx + d * (34 + i * 20), this.groundY]], ctx.fillStyle);
  }
  if (!dz && this.round.id === 'storm' && this.fire < .6 && this.inv <= 0) {
    const k = 1 - clamp(this.fire / .6, 0, 1), ang = Math.atan2(p.y - this.y - 30, p.x - cx);
    ctx.strokeStyle = 'rgba(150,190,255,' + .35 * k + ')'; ctx.lineWidth = 1; ctx.setLineDash([4, 5]);
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(cx, this.y + 30); ctx.lineTo(cx + Math.cos(ang + i * .35) * 110, this.y + 30 + Math.sin(ang + i * .35) * 110); ctx.stroke(); }
    ctx.setLineDash([]);
    softGlow(cx, this.y + 30, 10 + k * 22, '#9ec5ff', k);
  }
  if (!dz && this.heart && this.vy === 0 && this.timer < .8) {
    const k = 1 - clamp(this.timer / .8, 0, 1);
    squash = k * .18;
    const goal = G.level.w * T * [0.2, 0.5, 0.8, 0.5][(this.hop || 0) % 4];
    const tx = clamp(cx + clamp((goal - cx) * .95, -220, 220) * 1.03, 32, G.level.w * T - 32);
    ctx.strokeStyle = 'rgba(255,70,150,' + (.3 + .7 * k) + ')'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(tx, this.groundY - 2, 34 - k * 10, 6 - k * 2, 0, 0, TAU); ctx.stroke();
  }
  ctx.save();
  if (this.inv > 0 && this.inv < 1 && Math.floor(t * 16) % 2) ctx.globalAlpha = .65;
  drawUmbraBeast(cx, gy, .82, { phase: this.round.art, t, look: (p.x - cx) / 90, hurt: 1 - this.hp / this.maxHp, pure: dz, squash, roar, flash: clamp((this.inv - .15) * 1.2, 0, .5) * (this.hp < this.maxHp ? 1 : 0) });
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
  const ph = G.boss.round.art, pure = G.boss.state === 'dazed' || G.ending;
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
    if (!told('round-card:' + this.round.id)) G.phaseCard = { t: 0, phase: this.phase };
    G.hitStop = .3; shake(16);
    abilityFX('ring', this.x + this.w / 2, this.y + 28, 1, '#fff');
    burst(this.x + this.w / 2, this.y + 28, '#e58bff', 90, 260);
  }
}

let umbraChip = 1;

function drawUmbraBar(boss) {
  const bw = 230, bx = W / 2 - bw / 2, by = 31, frac = boss.hp / boss.maxHp;
  const total = (LAST_ROUND - boss.phase + frac) / (LAST_ROUND + 1);
  umbraChip = total > umbraChip ? total : Math.max(total, umbraChip - .004);
  panel(bx - 4, by - 2, bw + 8, 27, 'rgba(14,6,28,.85)', UMBRA_TINT[boss.round.art]);
  text(boss.name.toUpperCase(), W / 2, by + 1, 8, '#f3d5ff', 'center');
  ctx.fillStyle = '#2a0d38'; ctx.fillRect(bx + 2, by + 13, bw - 4, 7);
  ctx.fillStyle = '#ffe9a8'; ctx.fillRect(bx + 2, by + 13, (bw - 4) * umbraChip, 7);
  ctx.fillStyle = UMBRA_TINT[boss.round.art]; ctx.fillRect(bx + 2, by + 13, (bw - 4) * total, 7);
  ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(bx + 2, by + 13, (bw - 4) * total, 2);
  ctx.fillStyle = '#0e061c';
  for (let i = 1; i <= LAST_ROUND; i++) ctx.fillRect(bx + 2 + (bw - 4) * i / (LAST_ROUND + 1) - 1, by + 12, 2, 9);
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
  const fade = clamp(Math.min(c.t * 4, (3.4 - c.t) * 3), 0, 1), R = UMBRA_PHASES[c.phase];
  ctx.save(); ctx.globalAlpha = fade;
  letterbox(fade);
  ctx.fillStyle = 'rgba(10,4,22,.72)'; ctx.fillRect(-OX, 96, VW, 60);
  ctx.fillStyle = UMBRA_TINT[R.art]; ctx.fillRect(-OX, 96, VW, 2); ctx.fillRect(-OX, 154, VW, 2);
  const slide = (1 - easeOut(clamp(c.t * 2, 0, 1))) * 120;
  text(R.gift, W / 2 - slide, 104, 9, '#ffe9a8', 'center');
  const lent = R.king === 'all' ? BIOMES.map(b => b.king) : [R.king]; lent.forEach((k, i) => { const x = 74 - slide * 1.6 + (i - (lent.length - 1) / 2) * 25, s = lent.length > 1 ? 1.5 : 2.6; drawAnimal(k, x, 151, s, false, G.time + i, 'free', false); drawCrown(x + 5 * s / 2, 151 - 15 * s, s * .5, G.time); });
  [...new Set(R.by)].forEach((k, i, all) => drawAnimal(k, W - 74 + slide * 1.6 + (i - (all.length - 1) / 2) * 46, 151, 2.2, true, G.time, 'free', true));
  text(UMBRA_PHASES[c.phase].name.toUpperCase(), W / 2 + slide, 119, 24, '#fff', 'center');
  text(UMBRA_LINES[R.id], W / 2, 162, 10, '#e8c9ff', 'center');
  ctx.restore();
}

function updatePlay__finale(previous, dt) {
  if (G.phaseCard && G.umbraFight && !G.paused && !G.confirmLeave) {        // everything waits while the round is announced
    const c = G.phaseCard; c.t += dt; if (c.t > .6 && (Keys.pressed('jump') || Mouse.click)) { Mouse.click = false; c.t = Math.max(c.t, 3.05); } if (c.t > 3.4) G.phaseCard = null; if (G.boss) G.boss.t += dt; updateEffects(dt); Keys.clear(); return;
  }
  if (G.ending && G.purify && PURIFY_TIME - G.endTimer > 2 && Keys.pressed('jump')) G.endTimer = .01;
  previous(dt);
}

function startUmbra__finale(previous) { G.phaseCard = null; G.purify = null; umbraChip = 1; previous(); }

/* ---------- the ending, repainted ---------- */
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
  if (!G.umbraFight || !b || b.round.id !== 'storm' || b.state === 'dazed') return;
  for (const s of G.shots.slice(n)) {
    if (!s.friendly) continue;
    const dx = b.x + b.w / 2 - (s.x + s.w / 2), dy = b.y + b.h / 2 - (s.y + s.h / 2);
    const t = Math.max(.15, Math.hypot(dx, dy) / 240);
    s.vx = dx / t; s.vy = dy / t - (s.d.grav || 0) * t / 2;
    s.life = Math.max(s.life, t + .3);
    this.dir = dx < 0 ? -1 : 1;
  }
}
