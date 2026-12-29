/* ---------------------------------------------------------------------
   05  ENTITIES  -  tiles, physics bodies, enemies, projectiles, effects
   --------------------------------------------------------------------- */
const SOLID = { '#': 1, 'B': 1, 'i': 1, 'D': 1, 'S': 1, '<': 1, '>': 1, 'N': 1 };

const ONEWAY = { '=': 1, '%': 1, 'm': 1, 'n': 1, '1': 1, '2': 1 };

function tileAt(tx, ty) {
  const L = G.level;
  if (tx < 0 || tx >= L.w) return '#';
  if (ty < 0 || ty >= ROWS) return ' ';
  return L.grid[ty][tx];
}

function setTile(tx, ty, ch) {
  G.level.grid[ty][tx] = ch;
}

function isSolidTile(ch) {
  return SOLID[ch] === 1;
}

// A quicksand column is an open shaft: any mapped floor beneath its first
// quicksand tile is ignored, so the pit has no hidden bottom.
function isBottomlessSandShaft(tx, ty) {
  if (tx < 0 || tx >= G.level.w || ty < 0) return false;
  for (let row = 0; row < Math.min(ty, ROWS); row++) {
    if (G.level.grid[row][tx] === 'q') return true;
  }
  return false;
}

function boxHitsSolid(x, y, w, h) {
  const x0 = Math.floor(x / T), x1 = Math.floor((x + w - 0.01) / T);
  const y0 = Math.floor(y / T), y1 = Math.floor((y + h - 0.01) / T);
  for (let ty = y0; ty <= y1; ty++) {
    for (let tx = x0; tx <= x1; tx++) {
      if (isSolidTile(tileAt(tx, ty)) && !isBottomlessSandShaft(tx, ty)) return true;
    }
  }
  return false;
}

function tileKey(tx, ty) {
  return tx + ',' + ty;
}

function platformActive(tx, ty, ch) {
  const st = G.tileState[tileKey(tx, ty)];
  if (ch === '%') return !st || st.t < 0.55;
  if (ch === 'm') return !st || st.t < 0.9;
  if (ch === '1' || ch === '2') return beatOn(ch);
  if (ch === 'n') return moonSolid(tx, ty);
  return true;
}

/* Move a body {x,y,w,h,vx,vy} against the tile map, axis by axis. */
function moveBody(b, dt, dropThrough) {
  b.hitWall = 0;
  b.onGround = false;
  b.hitHead = false;
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(b.vx), Math.abs(b.vy)) * dt / 6));
  const sdt = dt / steps;
  for (let i = 0; i < steps; i++) {
    if (b.vx !== 0) {
      b.x += b.vx * sdt;
      if (boxHitsSolid(b.x, b.y, b.w, b.h)) {
        if (b.vx > 0) {
          b.x = Math.floor((b.x + b.w) / T) * T - b.w - 0.01;
          b.hitWall = 1;
        } else {
          b.x = (Math.floor(b.x / T) + 1) * T + 0.01;
          b.hitWall = -1;
        }
        b.vx = 0;
      }
    }
    const oldBottom = b.y + b.h;
    b.y += b.vy * sdt;
    if (b.isPlayer && b.vy < 0 && boxHitsSolid(b.x, b.y, b.w, b.h)) {   // clipped a corner: slip round it
      for (const o of [1, -1, 2, -2, 3, -3, 4, -4, 5, -5]) if (!boxHitsSolid(b.x + o, b.y, b.w, b.h) && !boxHitsSolid(b.x + o, b.y + 3, b.w, b.h)) { b.x += o; break; }
    }
    if (boxHitsSolid(b.x, b.y, b.w, b.h)) {
      if (b.vy > 0) {
        b.y = Math.floor((b.y + b.h) / T) * T - b.h - 0.01;
        b.onGround = true;
      } else {
        b.y = (Math.floor(b.y / T) + 1) * T + 0.01;
        b.hitHead = true;
      }
      b.vy = 0;
    } else if (b.vy >= 0 && !dropThrough) {
      const ty = Math.floor((b.y + b.h) / T);
      if (oldBottom <= ty * T + 0.5) {
        const x0 = Math.floor(b.x / T), x1 = Math.floor((b.x + b.w - 0.01) / T);
        for (let tx = x0; tx <= x1; tx++) {
          const ch = tileAt(tx, ty);
          if (ONEWAY[ch] && platformActive(tx, ty, ch)) {
            b.y = ty * T - b.h - 0.01;
            b.vy = 0;
            b.onGround = true;
            if (b.isPlayer && (ch === '%' || ch === 'm')) {
              const k = tileKey(tx, ty);
              if (!G.tileState[k]) G.tileState[k] = { t: 0, ch, tx, ty };
            }
          }
        }
      }
    }
  }
  if (!b.onGround && b.vy >= 0) {
    if (boxHitsSolid(b.x, b.y + b.h, b.w, 1.5)) b.onGround = true;
  }
}

/* ---------- particles ---------- */
function burst(x, y, color, n, power) {
  for (let i = 0; i < n; i++) {
    if (G.parts.length > 500) return;
    const a = rand(0, Math.PI * 2);
    const v = rand(0.3, 1) * (power || 90);
    G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, life: rand(0.3, 0.8), color, size: rand(1.5, 3.5), g: 260 });
  }
}

function floatText(x, y, str, color) {
  for (let i = 0; i < 4 && G.floats.some(f => f.life > .6 && Math.abs(f.x - x) < 60 && Math.abs(f.y - y) < 11); i++) y -= 12;      // never one on top of another
  G.floats.push({ x, y, str, color: color || '#fff', life: 1.1 });
}

function shake(amount, x) {                          // x: where it happened; a thump off the screen is heard, not felt
  if (x !== undefined && G.cam && (x < G.cam.x - 12 || x > G.cam.x + VW / ZOOM + 12)) return;
  if (Save.settings.shake) G.shake = Math.max(G.shake, amount);
}

function updateEffects(dt) {
  if (G.fx) {
    for (let i = G.fx.length - 1; i >= 0; i--) { G.fx[i].age += dt; if (G.fx[i].age >= G.fx[i].life) G.fx.splice(i, 1); }
  }
  for (let i = G.parts.length - 1; i >= 0; i--) {
    const p = G.parts[i];
    p.life -= dt;
    if (p.life <= 0) {
      G.parts.splice(i, 1);
      continue;
    }
    p.vy += p.g * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  for (let i = G.floats.length - 1; i >= 0; i--) {
    const f = G.floats[i];
    f.life -= dt;
    f.y -= 22 * dt;
    if (f.life <= 0) G.floats.splice(i, 1);
  }
  G.shake = Math.max(0, G.shake - 30 * dt);
}

function drawEffects() {
  if (G.fx) for (const f of G.fx) {
    const q = clamp(f.age / f.life, 0, 1), fade = 1 - q;
    ctx.save(); ctx.globalAlpha = fade;
    if (f.kind === 'ring') {
      ctx.strokeStyle = f.color; ctx.lineWidth = 1 + fade * 2.5;
      ctx.beginPath(); ctx.arc(f.x, f.y, 5 + q * 20, 0, Math.PI * 2); ctx.stroke();
    } else if (f.kind === 'slash') {
      // The arc starts at the actual hitbox edge and scales with attack reach.
      ctx.translate(f.x, f.y); ctx.scale(f.dir, 1); ctx.rotate(-.16 + q * .20);
      ctx.lineCap = 'round';
      const r = Math.max(15, f.reach * .82);
      ctx.strokeStyle = 'rgba(8,5,20,.97)';
      ctx.lineWidth = Math.max(6, Math.min(11, f.reach * .30)) * (1 - q * .32);
      ctx.beginPath(); ctx.arc(2, 0, r, -1.08, 1.08); ctx.stroke();
      ctx.fillStyle = 'rgba(8,5,20,.18)';
      ctx.beginPath(); ctx.moveTo(2, 0); ctx.arc(2, 0, r + 2, -1.08, 1.08); ctx.closePath(); ctx.fill();
    } else if (f.kind === 'roar') {
      const r = 14 + q * 92;
      for (let n = 0; n < 3; n++) {
        ctx.beginPath(); ctx.ellipse(f.x, f.y, r + n * 13, (r + n * 13) * .58, 0, 0, Math.PI * 2);
        ctx.strokeStyle = n === 0 ? '#ffe28a' : '#ffad53'; ctx.lineWidth = 3 - n * .55; ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,220,120,.12)'; ctx.beginPath(); ctx.arc(f.x, f.y, r * .72, 0, Math.PI * 2); ctx.fill();
    } else if (f.kind === 'dash') {
      ctx.translate(f.x, f.y); ctx.scale(f.dir, 1);
      for (let n = 0; n < 4; n++) { ctx.strokeStyle = n % 2 ? '#d6fbff' : f.color; ctx.lineWidth = 4 - n * .55; ctx.beginPath(); ctx.moveTo(-8 - n * 9, -8 + n * 5); ctx.lineTo(-40 - n * 12, -13 + n * 9); ctx.stroke(); }
    } else if (f.kind === 'impact') {
      ctx.strokeStyle = f.color; ctx.lineWidth = 3;
      for (let n = 0; n < 8; n++) { const a = n * Math.PI / 4, r1 = 8 + q * 8, r2 = 22 + q * 24; ctx.beginPath(); ctx.moveTo(f.x + Math.cos(a) * r1, f.y + Math.sin(a) * r1); ctx.lineTo(f.x + Math.cos(a) * r2, f.y + Math.sin(a) * r2); ctx.stroke(); }
    }
    ctx.restore();
  }
  for (const p of G.parts) {
    ctx.globalAlpha = clamp(p.life * 2.5, 0, 1);
    ctx.fillStyle = p.color;
    const s = p.size * clamp(.35 + p.life * 1.5, .35, 1); ctx.fillRect(p.x, p.y, s, s);
  }
  ctx.globalAlpha = 1;
  for (const f of G.floats) {
    ctx.globalAlpha = clamp(f.life * 2, 0, 1);
    text(f.str, f.x, f.y, 8, f.color, 'center');
  }
  ctx.globalAlpha = 1;
}

/* ---------- moving platforms ---------- */
class Mover {
  constructor(tx, ty, vertical) {
    this.ox = tx * T;
    this.oy = ty * T;
    this.x = this.ox;
    this.y = this.oy;
    this.w = Save.settings.easy ? 48 : 40;
    this.h = 8;
    this.vertical = vertical;
    this.t = 0;
    this.dx = 0;
    this.dy = 0;
  }
  update(dt) {
    this.t += dt;
    const px = this.x, py = this.y, pace = Save.settings.easy ? 1 : 1.15;
    if (!this.lane) this.lane = this.findLane();
    const [middle, reach] = this.lane, swing = Math.sin(this.t * (this.vertical ? 1.3 : 1.2) * pace * Math.min(1.5, (this.vertical ? 48 : 72) / Math.max(reach, 1)));
    if (this.vertical) this.y = middle + swing * reach; else this.x = middle + swing * reach;
    this.dx = this.x - px;
    this.dy = this.y - py;
    const p = G.player;
    if (p.riding === this) {
      if (!boxHitsSolid(p.x + this.dx, p.y, p.w, p.h)) p.x += this.dx;
      p.y = this.y - p.h - 0.01;
    }
  }
  /* how far it can go each way before it meets land: it turns back at the bank, never into it */
  findLane() {
    const far = this.vertical ? 48 : 72, clear = d => !boxHitsSolid(this.ox + (this.vertical ? 1 : d), this.oy + (this.vertical ? d : 1), this.w - (this.vertical ? 2 : 0), this.h - 2);
    let lo = 0, hi = 0; while (lo > -far && clear(lo - 2)) lo -= 2; while (hi < far && clear(hi + 2)) hi += 2;
    return [(this.vertical ? this.oy : this.ox) + (lo + hi) / 2, (hi - lo) / 2];
  }
  carry(p, prevBottom) {
    const inX = p.x + p.w > this.x && p.x < this.x + this.w;
    if (inX && p.vy >= 0 && prevBottom <= this.y + Math.abs(this.dy) + 4 && p.y + p.h >= this.y) {
      p.y = this.y - p.h - 0.01;
      p.vy = 0;
      p.onGround = true;
      p.riding = this;
      return true;
    }
    return false;
  }
  draw() {
    const b = G.biome;
    ctx.fillStyle = '#3b2a18';
    ctx.fillRect(this.x, this.y, this.w, this.h);
    ctx.fillStyle = b.top;
    ctx.fillRect(this.x + 1, this.y + 1, this.w - 2, 3);
    ctx.fillStyle = b.ground;
    ctx.fillRect(this.x + 1, this.y + 4, this.w - 2, 3);
  }
}

/* ---------- projectiles ---------- */
const SHOTS = {
  quill:  { speed: 250, grav: 260, size: 4, color: '#f1d9b5', hi: '#2a1a10' },
  acorn:  { speed: 280, grav: 160, size: 6, color: '#a86b2d', hi: '#5b3a12' },
  banana: { speed: 270, grav: 140, size: 7, color: '#ffe135', hi: '#9b7d00' },
  bubble: { speed: 230, grav: 220, size: 8, color: 'rgba(170,230,255,.75)', hi: '#ffffff' },
  spit:   { speed: 290, grav: 120, size: 6, color: '#9fe870', hi: '#3f7a1c' },
  sting:  { speed: 340, grav: 40,  size: 6, color: '#ff5d73', hi: '#7b1c13' },
  dark:   { speed: 150, grav: 0,   size: 8, color: '#c04bff', hi: '#3a0057' },
  rock:   { speed: 160, grav: 420, size: 9, color: '#9d9488', hi: '#57514a' },
  icicle: { speed: 40,  grav: 520, size: 7, color: '#d9f6ff', hi: '#5aa9d6' },
  carrot: { speed: 190, grav: 300, size: 8, color: '#ff8c1a', hi: '#2f8f2f' }
};

class Shot {
  constructor(kind, x, y, vx, vy, friendly) {
    const d = SHOTS[kind];
    this.kind = kind;
    this.d = d;
    this.w = d.size;
    this.h = d.size;
    this.x = x - this.w / 2;
    this.y = y - this.h / 2;
    this.vx = vx;
    this.vy = vy;
    this.friendly = friendly;
    this.life = 3.5;
    this.t = 0;
    this.dead = false;
  }
  update(dt) {
    this.t += dt;
    this.life -= dt;
    this.vy += this.d.grav * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.life <= 0 || this.y > ROWS * T + 40) this.dead = true;
    const tx = Math.floor((this.x + this.w / 2) / T);
    const ty = Math.floor((this.y + this.h / 2) / T);
    const ch = tileAt(tx, ty);
    const reach = { x: this.x - 4, y: this.y - 4, w: this.w + 8, h: this.h + 8 };   // your throws are forgiving
    const near = this.friendly && ch !== 'S' && [[reach.x, this.y], [reach.x + reach.w, this.y], [this.x, reach.y], [this.x, reach.y + reach.h]]
      .map(([px, py]) => [Math.floor(px / T), Math.floor(py / T)]).find(([a, b]) => tileAt(a, b) === 'S');
    if (this.friendly && (ch === 'S' || near)) {
      hitSwitch(...(ch === 'S' ? [tx, ty] : near));
      this.dead = true;
    } else if (isSolidTile(ch) && ch !== 'N' && !(this.kind === 'icicle' && this.t < 0.3)) {
      this.dead = true;
      burst(this.x, this.y, this.d.color, 5, 60);
    }
    if (this.dead) return;
    if (this.friendly) {
      for (const e of G.enemies) {
        if (e.hittable() && overlap(reach, e)) {
          e.takeHit('shot', this.vx > 0 ? 1 : -1);
          this.dead = true;
          return;
        }
      }
      if (G.boss && G.boss.hittable() && overlap(reach, G.boss)) {
        G.boss.takeHit('shot', G.player.form);
        this.dead = true;
      }
    } else if (overlap(this, G.player)) {
      G.player.hurt(this.x);
      this.dead = true;
    }
  }
  draw() {
    const s = this.d.size, x = this.x, y = this.y;
    ctx.fillStyle = this.d.hi;
    ctx.fillRect(x - 1, y - 1, s + 2, s + 2);
    ctx.fillStyle = this.d.color;
    if (this.kind === 'icicle') {
      ctx.beginPath();
      ctx.moveTo(x, y - 6);
      ctx.lineTo(x + s, y - 6);
      ctx.lineTo(x + s / 2, y + s + 3);
      ctx.fill();
    } else {
      ctx.fillRect(x, y, s, s);
    }
    ctx.fillStyle = 'rgba(255,255,255,.6)';
    ctx.fillRect(x + 1, y + 1, 2, 2);
  }
}

function hitSwitch(tx, ty) {
  const L = G.level;
  if (L.grid[ty][tx] !== 'S') return;
  const requiredForm = L.switchRequirements && L.switchRequirements[tx + ',' + ty];
  // any animal that throws things can work a switch meant for a thrower
  const thrower = G.player && G.player.form && ANIMALS[G.player.form].attack === 'shot';
  if (requiredForm && !(ANIMALS[requiredForm].attack === 'shot' ? thrower : G.player && G.player.form === requiredForm)) {
    if (!G.switchHintAt || G.time - G.switchHintAt > 1.1) {
      G.switchHintAt = G.time;
      floatText(tx * T + 8, ty * T - 12, ANIMALS[requiredForm].attack === 'shot' ? 'Hit crystals with projectiles!' : 'A different animal can do this!', '#9ff7ff');
      Sound.play('deny');
    }
    return;
  }
  L.switchesOn.push([tx, ty]);
  crystalBreaks(L, tx, ty);
  let best = -1;
  for (let x = tx - 1; x >= tx - 3 && x > 0; x--) if (L.grid.some(r => r[x] === 'D')) best = x;       // a crystal tucked in right behind its own gate
  if (best < 0) for (let x = tx; x < L.w; x++) {
    if (L.grid.some(r => r[x] === 'D')) {
      best = x;
      break;
    }
  }
  if (best >= 0) {
    for (let x = best; x < L.w && L.grid.some(r => r[x] === 'D'); x++) {        // the whole door, however thick
      for (let y = 0; y < ROWS; y++) {
        if (L.grid[y][x] === 'D') {
          L.grid[y][x] = ' ';
          burst(x * T + 8, y * T + 8, '#ffe45c', 8);
        }
      }
    }
  }
  Sound.play('switch');
  shake(5);
  floatText(tx * T + 8, ty * T - 12, 'Gate opened!', '#ffe45c');
}

function breakBlocks(box) {
  let n = 0;
  const x0 = Math.floor(box.x / T), x1 = Math.floor((box.x + box.w) / T);
  const y0 = Math.floor(box.y / T), y1 = Math.floor((box.y + box.h) / T);
  for (let tx = x0; tx <= x1; tx++) {
    for (let ty = y0; ty <= y1; ty++) {
      if (tileAt(tx, ty) === 'B') {
        /* shatter the whole connected column so a gate opens in one go */
        const stack = [[tx, ty]];
        while (stack.length) {
          const [cx, cy] = stack.pop();
          if (tileAt(cx, cy) !== 'B') continue;
          setTile(cx, cy, ' ');
          burst(cx * T + 8, cy * T + 8, G.biome.ground, 6, 120);
          n++;
          stack.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]);
        }
      }
    }
  }
  if (n) {
    Sound.play('break');
    shake(8);
  }
  return n;
}

/* ---------- enemies ---------- */
/* nothing may stand inside a wall: whatever ends up there is put back at the nearest free spot beside it */
function outOfWalls(o, reach = 20) {
  if (!boxHitsSolid(o.x, o.y, o.w, o.h)) return true;
  for (let d = 1; d <= reach; d++) for (const [a, b] of [[d, 0], [-d, 0], [0, -d], [d, -d], [-d, -d], [0, d]]) if (!boxHitsSolid(o.x + a, o.y + b, o.w, o.h)) { o.x += a; o.y += b; return true; }
  return false;
}

class Enemy {
  constructor(kind, x, y, shrine) {
    this.kind = kind;
    this.a = ANIMALS[kind];
    this.w = 14;
    this.h = this.a.small ? 10 : 14;
    this.x = x;
    this.y = y - this.h;
    this.hx = x;
    this.hy = this.y;
    this.vx = 0;
    this.vy = 0;
    this.dir = -1;
    this.t = rand(0, 10);
    this.state = 'active';
    this.daze = 0;
    this.cool = rand(1, 2.5);
    this.shrine = shrine || null;
    this.dead = false;
    this.inv = 0;
    this.onGround = false;
    this.stuckTime = 0;
    this.lastMoveX = x;
  }
  hittable() {
    return !this.dead && this.state === 'active' && this.inv <= 0;
  }
  takeHit(how, dir) {
    this.state = 'dazed';
    this.daze = 5 + (Save.upgrades.daze ? 4 : 0);
    this.vx = dir * 70;
    this.vy = -120;
    Sound.play('stomp');
    const first = !this.paid;
    if (first) {
      this.paid = true;
      Save.coins++;
      G.coinsEarned++;
      writeSave();
      Sound.play('coin');
    }
    burst(this.x + 7, this.y + 4, '#fff59a', 10);
    burst(this.x + 7, this.y - 2, '#ffd23f', 8, 75);
    abilityFX('ring', this.x + 7, this.y + 6, 1, '#fff59a');
    G.hitStop = 0.08;
    shake(3);
    const hero = G.player;
    if (hero.form === 'wolf' && how === 'attack') { hero.attackCool = 0; hero.vy = Math.min(hero.vy, -190); }   // the next pounce is ready
    let bonus = 0;
    if (first) {                            // chain dazes within 3 seconds for bonus coins
      combo.n = G.runTime - combo.at < 3 && G.runTime >= combo.at ? combo.n + 1 : 1;
      combo.at = G.runTime;
      bonus = Math.min(combo.n - 1, 4);
      Save.coins += bonus; G.coinsEarned += bonus;
      if (bonus) writeSave();
    }
    floatText(this.x + 7, this.y - 42, bonus ? 'COMBO x' + combo.n + '!  +' + (bonus + 1) + ' coins' : first ? 'DAZED!  +1 coin' : 'DAZED!', bonus ? '#ff9ec4' : '#fff59a');
  }
  update(dt) {
    this.t += dt;
    this.inv -= dt;
    const p = G.player;
    const nearby = Math.abs(this.x - p.x) <= W * 1.1;
    if (this.state === 'dazed') {
      this.daze -= dt;
      this.vx = approach(this.vx, 0, 300 * dt);
      this.vy = Math.min(this.vy + GRAV * dt, 500);
      moveBody(this, dt, false);
      this.offThorns(dt);
      if (this.daze <= 0) {
        this.state = 'active';
        this.inv = 0.6;
        this.cool = Math.max(this.cool, 0.35);
      }
      this.checkFall();
      return;
    }

    // Off-screen animals still settle onto the ground, but pause their AI.
    // This avoids freezing them in mid-air when Orion moves away.
    if (!nearby) {
      if (this.a.ai === 'flyer') {
        this.x = clamp(this.x, this.hx - 72, this.hx + 72);
        this.y = this.hy - 44 + Math.sin(this.t * 1.5) * 12;
        if (boxHitsSolid(this.x, this.y, this.w, this.h)) this.y = this.hy - 24;
        return;
      }
      this.vx = approach(this.vx, 0, 240 * dt);
      this.vy = Math.min(this.vy + GRAV * dt, 500);
      moveBody(this, dt, false);
      this.offThorns(dt);
      this.checkFall();
      return;
    }

    const ease = Save.settings.easy ? 0.75 : isHard() ? 1.22 : 1;
    const hard = (1 + G.levelIndex * 0.05) * ease;
    const dx = p.x - this.x;
    const see = Math.abs(dx) < 140 && Math.abs(p.y - this.y) < 70 && !p.under && !this.calm;   // nobody sees a burrowed rabbit
    if (see && !this.saw && (this.a.ai === 'charger' || this.a.ai === 'slider') && this.onGround) { this.rest = Math.max(this.rest || 0, .38); this.alert = .45; }
    this.saw = see;
    this.alert = Math.max(0, (this.alert || 0) - dt);
    if (this.a.ai === 'flyer') {
      const oldX = this.x, oldY = this.y;
      this.x += this.dir * 45 * hard * dt * this.gather();
      if (Math.abs(this.x - this.hx) > 72 || boxHitsSolid(this.x, this.y, this.w, this.h)) {
        this.x = oldX;
        this.turn(-this.dir);
      }
      this.y = this.hy - 44 + Math.sin(this.t * 2.2) * 12;
      if (boxHitsSolid(this.x, this.y, this.w, this.h)) this.y = oldY;
      return;
    }

    switch (this.a.ai) {
      case 'hopper':
        if (this.onGround) {
          this.vx = approach(this.vx, 0, 1400 * dt);          // lands and stays put
          this.cool -= dt;
          if (this.cool <= 0) this.hop(see ? Math.sign(dx) || this.dir : Math.random() < 0.7 ? this.dir : -this.dir, see, hard);
        }
        break;
      case 'charger':
        if (this.keen(see, dx, dt) && this.onGround && Math.abs(dx) > 14) this.turn(Math.sign(dx));
        this.vx = this.dir * (see && !(this.foiled > 0) ? 105 : 48) * hard;
        this.patrol();
        break;
      case 'slider':
        this.keen(see, dx, dt); this.vx = this.dir * (see && !(this.foiled > 0) ? 130 : 50) * hard;
        this.patrol();
        break;
      case 'shooter':
        this.vx = see ? 0 : this.dir * 40 * hard;
        if (see) {
          if (Math.abs(dx) > 14) this.turn(Math.sign(dx));
          this.cool -= dt;
          if (this.cool <= 0) {
            const d = SHOTS[this.a.shot];
            G.shots.push(new Shot(this.a.shot, this.x + 7 + this.dir * 10, this.y + 4, this.dir * d.speed * 0.55, -70, false));
            enemyFX(this, 'impact', this.x + 7 + this.dir * 12, this.y + 7, this.dir, '#ffe5a1');
            Sound.play('shoot');
            this.cool = Save.settings.easy ? 3.2 : isHard() ? 1.7 : 2.3;
          }
        } else this.patrol();
        break;
      default:
        this.vx = this.dir * 52 * hard;
        this.patrol();
    }

    // a charging animal leaves the same rush trail Orion does in that form
    if ((this.a.ai === 'charger' || this.a.ai === 'slider') && see && !(this.foiled > 0) && runway(this, this.dir, 30) && this.onGround && Math.abs(this.vx) > 60 && (this.rushFx = (this.rushFx || 0) - dt) <= 0) {
      this.rushFx = .55;
      enemyFX(this, 'dash', this.x + this.w / 2, this.y + this.h * .55, this.dir, '#ffcf66');
    }
    if (this.onGround) this.vx *= this.gather();              // out of a turn it gathers speed instead of snapping to it
    if ((this.thrown = Math.max(0, (this.thrown || 0) - dt)) > 0 && !this.onGround) this.vx = this.dir * 120;
    const oldX = this.x;
    if (this.rest > 0) { this.rest -= dt; if (this.onGround) this.vx = 0; }
    this.vy = Math.min(this.vy + GRAV * dt, 500);
    moveBody(this, dt, false);
    if (this.hitWall) {
      this.turn(-this.hitWall);
      this.stuckTime = 0;
    }
    // Recover from corner/edge cases where collision resolution leaves an
    // animal pressing against an obstacle without making forward progress.
    const moved = Math.abs(this.x - oldX);
    if (this.onGround && Math.abs(this.vx) > 18 && moved < Math.max(0.15, Math.abs(this.vx) * dt * 0.12)) {
      this.stuckTime += dt;
      if (this.stuckTime > 0.22) {
        this.turn(-this.dir);
        this.vx = this.dir * Math.max(45, Math.abs(this.vx));
        if (this.a.ai !== 'slider' && this.a.ai !== 'shooter') {
          this.vy = -Math.min(185, this.a.jump * 0.42);
          this.onGround = false;
        }
        this.stuckTime = 0;
      }
    } else this.stuckTime = Math.max(0, this.stuckTime - dt * 2);
    this.lastMoveX = this.x;
    this.offThorns(dt);
    this.checkFall();
  }
  edgeAhead(tiles) {
    const fx = this.x + this.w / 2 + this.dir * T * tiles * 0.6;
    const tx = Math.floor(fx / T), ty = Math.floor((this.y + this.h + 4) / T);
    const ch = tileAt(tx, ty);
    return !(isSolidTile(ch) || ONEWAY[ch]) || tileAt(tx, ty - 1) === '^';
  }
  
  checkFall() {
    if (this.y > ROWS * T + 20) {
      this.x = this.hx;
      this.y = this.hy;
      this.vx = 0;
      this.vy = 0;
      this.state = 'active';
    }
  }
  draw() {
    const cx = this.x + this.w / 2, by = this.y + this.h + (this.a.small ? 0 : 1);
    const calm = this.state === 'dazed', dazed = calm && !this.coming;      // one that is running after you has its wits about it
    if (dazed && this.daze < 1.5 && Math.floor(this.t * 10) % 2) ctx.globalAlpha = 0.55;
    const q = turnPose(this, 7);
    leaning(cx, by, q.lean, () => inTurn(q, () => drawAnimal(this.kind, cx, by, 1.25, q.flip, this.t, calm ? 'free' : 'evil', !dazed && !(this.rest > 0), q.w, (dazed ? 0.82 : 1) * q.h)));
    ctx.globalAlpha = 1;
    if (dazed) {
      for (let i = 0; i < 3; i++) {
        const a = this.t * 4 + i * 2.1;
        drawStar(cx + Math.cos(a) * 12, this.y - 9 + Math.sin(a) * 3, 3.5, this.t);
      }
    } else if (!calm) {
      ctx.fillStyle = 'rgba(190,60,255,' + (0.35 + Math.sin(this.t * 5) * 0.2) + ')';
      for (let i = 0; i < 3; i++) {
        const k = (this.t * 0.8 + i / 3) % 1;
        ctx.fillRect(cx - 8 + i * 7, this.y - k * 16, 2, 2);
      }
    }
  }
}

/* A shrine keeps one copy of a required animal available, so no stage can soft-lock. */
class Shrine {
  constructor(kind, x, y) {
    this.kind = kind;
    this.x = x;
    this.y = y;
    this.timer = 0;
    this.enemy = null;
    this.t = 0;
    this.spawn();
  }
  asleep() { return !!ANIMALS[this.kind].night && !isNight(); }
  
  update(dt) {
    this.t += dt;
    // at dawn a night animal slips away once it is out of sight
    const e = this.enemy;
    if (e && this.asleep() && e.state === 'active' && Math.abs(e.x - G.cam.x - VW / ZOOM / 2) > VW / ZOOM / 2 + 24) {
      G.enemies = G.enemies.filter(o => o !== e);
      this.enemy = null;
      this.timer = 0;
    }
    if (this.enemy && this.enemy.dead) {
      this.enemy = null;
      this.timer = this.pool ? 5 : 2.5;
    }
    if (!this.enemy) {
      this.timer -= dt;
      if (this.timer <= 0) this.spawn();
    }
  }
  
}

/* <<END APP>> */
/* <<FIXES>> */

/* ---------- 1. cornered animals stop and think instead of flickering ---------- */
Enemy.prototype.turn = function (d) {
  if (!d || d === this.dir || this.rest > 0) return false;
  if (this.t - (this.turnedAt || -9) < .6) { this.rest = 1.2; this.vx = 0; return false; }   // turned a moment ago: boxed in, so wait
  if (this.t - (this.turnedAt || -9) < 1.8 && this.onGround) this.rest = rand(.7, 1.3);      // little room here: it turns, then stands a while instead of pacing
  this.turnedAt = this.t;
  this.dir = d;
  return true;
};

/* is there room to run that way: no wall in front, and ground all along? */
function runway(e, d, px) {
  for (let k = 8; k <= px; k += 8) { const x = e.x + d * k; if (boxHitsSolid(x, e.y - .5, e.w, e.h)) return false; const tx = Math.floor((x + (d > 0 ? e.w : 0)) / T), ty = Math.floor((e.y + e.h + 4) / T), c = tileAt(tx, ty); if (!(isSolidTile(c) || ONEWAY[c]) || tileAt(tx, ty - 1) === '^') return false; }
  return true;
}
/* it wants you, but a wall or a drop is in the way: it thinks better of it, walks off, and tries again later */
Enemy.prototype.keen = function (see, dx, dt) {
  this.foiled = Math.max(0, (this.foiled || 0) - dt); const d = Math.sign(dx);
  if (see && this.onGround && !(this.foiled > 0) && Math.abs(dx) > 14 && !runway(this, d, 14)) { this.foiled = rand(1.8, 3); this.dir = -d; this.turnedAt = this.t; this.vx = 0; }
  return see && !(this.foiled > 0);
};
Enemy.prototype.gather = function () { return clamp((this.t - (this.turnedAt === undefined ? -9 : this.turnedAt)) / .32, .08, 1); };

/* a hopper looks at where it will come down, not just at the next step: every tile on the way must be good ground */
Enemy.prototype.clearHop = function (dir, reach) {
  const row = Math.floor((this.y + this.h + 4) / T);
  for (let d = 6; d <= reach + 12; d += 6) {
    const tx = Math.floor((this.x + this.w / 2 + dir * d) / T), under = tileAt(tx, row), here = tileAt(tx, row - 1);
    if (!(isSolidTile(under) || ONEWAY[under]) || here === '^' || here === 'T' || isSolidTile(here) || here === '~' || here === 'q') return false;
  }
  return true;
};
Enemy.prototype.hop = function (want, see, hard) {
  const lift = see ? 235 : 185, air = lift * 2 / GRAV;                                  // small hops when at ease, bigger ones after you
  for (const speed of [70 * hard, 40]) for (const d of [want, -want]) {
    if (!this.clearHop(d, speed * air)) continue;
    this.dir = d; this.vx = d * speed; this.vy = -lift; this.hopVx = this.vx;
    this.bouts = (this.bouts || 0) + 1; this.cool = see ? rand(.8, 1.3) : this.bouts % 3 ? rand(.12, .3) : rand(1.2, 2.6);   // two or three hops, then a rest
    return;
  }
  this.dir = want; this.vx = 0; this.cool = rand(.8, 1.6);                              // hemmed in: just look the other way
};

/* nobody stands about on thorns: jump clear, and if that fails, come back at home */
Enemy.prototype.offThorns = function (dt) {
  const tx = Math.floor((this.x + this.w / 2) / T), ty = Math.floor((this.y + this.h - 2) / T);
  if (!this.onGround || tileAt(tx, ty) !== '^') { if (this.onGround) this.pricked = 0; return; }
  this.pricked = (this.pricked || 0) + 1;
  if (this.pricked > 3) { burst(this.x + 7, this.y + 6, '#cbb6ff', 10, 70); this.x = this.hx; this.y = this.hy; this.vx = this.vy = 0; this.pricked = 0; this.onGround = false; return; }
  let way = Math.sign(this.hx - this.x) || 1;
  for (let k = 1; k < 9; k++) { const free = d => { const u = tileAt(tx + d * k, ty); return u !== '^' && !isSolidTile(u) && isSolidTile(tileAt(tx + d * k, ty + 1)); }; if (free(way)) break; if (free(-way)) { way = -way; break; } }
  this.dir = way; this.vx = way * 120; this.vy = -290; this.onGround = false; this.thrown = .5;
};
Enemy.prototype.patrol = function () {
  if (!this.onGround || !this.edgeAhead(1)) return;
  this.turn(-this.dir);
  if (this.edgeAhead(1)) this.vx = 0;                 // never step off while making up its mind
  else this.vx = Math.abs(this.vx) * this.dir;
};

/* ---------- 3. no invincibility in a boss fight, none against spikes or pits ---------- */
function bossFight() {
  const b = G.boss, p = G.player;
  if (!b || b.gone || !p) return false;
  return !!(G.umbraFight || b.king || p.x > (G.level.w - 32 - 6) * T);
}

function useItem__fairness(previous, kind) {
  if ((kind === 'star' || kind === 'shield') && bossFight()) {   // refused, so the pack is not spent
    Sound.play('deny');
    floatText(G.player.x, G.player.y - 14, 'No ' + (kind === 'star' ? 'Comet Dust' : 'shields') + ' in a boss fight', '#ff9aa9');
    return;
  }
  previous(kind);
}

function updatePlay__fairness(previous, dt) {
  const p = G.player;
  if (G.screen === 'play' && p && p.starTime > 0 && !DevTools.invincible && bossFight()) {
    p.starTime = 0;
    floatText(p.x, p.y - 14, 'The Comet Dust fades near the shadow', '#ff9aa9');
  }
  if (G.screen === 'play' && p && p.shield && bossFight()) {
    p.shield = false;
    floatText(p.x, p.y - 24, 'Your shield fades near the shadow', '#ff9aa9');
  }
  previous(dt);
}

/* shadows and lamplight belong to the zoomed world */

function drawDarkness__zoom(previous, alpha) { inWorld(() => previous(alpha)); }

/* ---------- 5. the coveted golden sheep ---------- */
const SHEEP_CHANCE = .012;                          // about one stage in eighty

function loadStage__goldenSheep(previous, s, form, hp) {
  previous(s, form, hp);
  if (G.tutorial || G.umbraFight || Math.random() >= (Dev.sheep ? 1 : twistNow('golden') ? .5 : SHEEP_CHANCE)) return;
  spawnSheep();
}

function spawnSheep() {
  const list = G.enemies.filter(e => !e.shrine && e.x > 20 * T);
  if (!list.length) return false;
  const old = list[Math.floor(Math.random() * list.length)];
  G.enemies[G.enemies.indexOf(old)] = new Enemy('goldsheep', old.x, old.y + old.h);
  return true;
}

function updatePlay__goldenSheep(previous, dt) {
  previous(dt);
  const p = G.player;
  if (G.screen !== 'play' || !p) return;
  for (const e of G.enemies) if (e.kind === 'goldsheep' && Math.abs(e.x - p.x) < 260) {
    if (Math.random() < dt * 12) burst(e.x + Math.random() * e.w, e.y + Math.random() * e.h, '#fff3a0', 1, 25);
    if (!e.announced) { e.announced = true; Sound.play('magic'); floatText(e.x, e.y - 20, 'A Golden Sheep!', '#ffd23f'); }
  }
  if (p.form === 'goldsheep' && !p.shield && !bossFight() && (p.fleece = (p.fleece || 0) + dt) > 8) { p.shield = true; p.fleece = 0; }
}

function Player_tryPossess__goldenSheep(previous) {
  previous.call(this);
  if (this.form !== 'goldsheep' || Save.skins.sheep) return;
  Save.skins.sheep = true; this.shield = true; writeSave();
  floatText(this.x, this.y - 30, 'Golden Sheep skin unlocked!', '#ffd23f');
}
