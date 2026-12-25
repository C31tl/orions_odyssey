/* ---------------------------------------------------------------------
   07  BOSSES  -  level guardians, the five Kings, and Umbra
   --------------------------------------------------------------------- */
const KING_MOVES = {
  rabbit:   { moves: ['leap', 'volley', 'leap', 'summon'], shot: 'carrot', title: 'He bounds, he stomps, he throws his vegetables.' },
  lion:     { moves: ['charge', 'leap', 'charge', 'summon'], shot: 'rock', title: 'Jump his charge. Punish him while he catches his breath.' },
  bear:     { moves: ['leap', 'rain', 'charge', 'volley'], shot: 'rock', title: 'When the ceiling shakes, keep moving.' },
  penguin:  { moves: ['charge', 'rain', 'volley', 'summon'], shot: 'icicle', title: 'Icicles fall where you stand.' },
  scorpion: { moves: ['volley', 'charge', 'leap', 'rain'], shot: 'sting', title: 'The sting comes in threes.' }
};

class Boss {
  constructor(kind, x, groundY, king) {
    this.kind = kind;
    this.king = king;
    this.scale = king ? 4 : 2.6;
    this.w = king ? 48 : 32;
    this.h = king ? 46 : 30;
    this.x = x - this.w / 2;
    this.y = groundY - this.h;
    this.vx = 0;
    this.vy = 0;
    this.dir = -1;
    const lv = G.levelIndex;
    this.maxHp = king ? 10 + G.biomeIndex * 2 : 3 + Math.floor(lv / 2);
    if (Save.settings.easy) this.maxHp = Math.ceil(this.maxHp * 0.65);
    else if (isHard()) this.maxHp = Math.ceil(this.maxHp * 1.35);
    this.hp = this.maxHp;
    this.state = 'idle';
    this.timer = 1.6;
    this.t = 0;
    this.inv = 0;
    this.move = 0;
    this.onGround = true;
    this.lastSafeX = this.x;
    this.lastSafeY = this.y;
    this.shots = 0;
    this.moves = king ? KING_MOVES[kind].moves : ['charge', 'leap'];
    this.shot = king ? KING_MOVES[kind].shot : null;
    this.name = king ? BIOMES[G.biomeIndex].kingName : 'Possessed ' + ANIMALS[kind].name + ' Guardian';
  }
  hittable() {
    return this.state !== 'dazed' && this.inv <= 0;
  }
  takeHit(how) {
    this.hp -= how === 'slam' ? 3 : how === 'heavy' || how === 'dive' ? 2 : 1;      // nothing hits like an elephant from above
    this.inv = 0.75;
    Sound.play('bosshit');
    shake(6);
    burst(this.x + this.w / 2, this.y + 8, '#e58bff', 20, 140);
    if (this.hp <= 0) {
      this.hp = 0;
      this.state = 'dazed';
      this.vx = 0;
      Sound.play('bossdown');
      floatText(this.x + this.w / 2, this.y - 20, DeviceInfo.mobile ? 'DAZED! Tap Possess' : 'DAZED! Press [E]', '#fff59a');
      G.shots = G.shots.filter(s => s.friendly);
    }
  }
  possess() {
    Sound.play('possess');
    burst(this.x + this.w / 2, this.y + this.h / 2, '#3df5ff', 80, 220);
    Save.seen[this.kind] = true;
    recordRescue(this.kind, G.biomeIndex, this.king ? 10 : 1);
    this.gone = true;
    G.player.setForm(this.kind, true);
    completeLevel();
  }
  nextMove() {
    const m = this.moves[this.move++ % this.moves.length];
    const p = G.player;
    this.dir = p.x < this.x + this.w / 2 ? -1 : 1;
    this.state = m;
    const rage = this.hp < this.maxHp / 2;
    switch (m) {
      case 'charge':
        this.timer = 1.9;
        this.wind = 0.6;
        Sound.play('warn');
        break;
      case 'leap':
        this.vy = -430;
        this.vx = clamp((p.x - this.x) * 1.05, -210, 210);
        this.timer = 3;
        this.onGround = false;
        Sound.play('jump');
        break;
      case 'volley':
        this.timer = 2.1;
        this.shots = rage ? 4 : 3;
        this.fire = 0.5;
        break;
      case 'rain':
        this.timer = 2.6;
        this.shots = rage ? 7 : 5;
        this.fire = 0.6;
        Sound.play('warn');
        shake(5);
        break;
      case 'summon': {
        this.timer = 1.4;
        Sound.play('roar');
        const alive = G.enemies.filter(e => !e.dead).length;
        if (alive < 3) {
          const kind = choice(G.biome.animals);
          G.enemies.push(new Enemy(kind, this.x + this.w / 2, this.y + this.h));
        }
        break;
      }
    }
  }
  update(dt) {
    this.t += dt;
    this.inv -= dt;
    const p = G.player;
    const rage = this.hp < this.maxHp / 2 ? 1.25 : 1;
    if (this.state === 'dazed') {
      this.vx = 0;
    } else {
      this.timer -= dt;
      switch (this.state) {
        case 'idle':
          this.vx = 0;
          if (Math.abs(p.x + p.w / 2 - this.x - this.w / 2) > 12) this.dir = p.x < this.x + this.w / 2 ? -1 : 1;
          if (this.timer <= 0) this.nextMove();
          break;
        case 'charge':
          this.wind -= dt;
          this.vx = this.wind > 0 ? 0 : this.dir * (this.king ? 215 : 165) * rage;
          if (this.timer <= 0 || (this.hitWall && this.wind <= 0)) {
            if (this.hitWall) shake(7);
            this.rest(1.5);
          }
          break;
        case 'leap':
          if (this.onGround && this.timer < 2.8) {
            Sound.play('slam');
            shake(10);
            if (this.king) {
              G.shots.push(new Shot('dark', this.x, this.y + this.h - 6, -140, 0, false));
              G.shots.push(new Shot('dark', this.x + this.w, this.y + this.h - 6, 140, 0, false));
            }
            this.rest(1.4);
          }
          break;
        case 'volley':
          this.vx = 0;
          this.fire -= dt;
          if (this.fire <= 0 && this.shots > 0) {
            this.shots--;
            this.fire = 0.42;
            const sx = this.x + this.w / 2, sy = this.y + 10;
            const kind = this.shot === 'icicle' ? 'dark' : this.shot;
            const ang = Math.atan2(p.y - sy - 40, p.x - sx);
            G.shots.push(new Shot(kind, sx, sy, Math.cos(ang) * 210, Math.sin(ang) * 210, false));
            Sound.play('shoot');
          }
          if (this.timer <= 0) this.rest(1.3);
          break;
        case 'rain':
          this.vx = 0;
          this.fire -= dt;
          if (this.fire <= 0 && this.shots > 0) {
            this.shots--;
            this.fire = 0.3;
            const kind = this.shot === 'icicle' ? 'icicle' : 'rock';
            const x = this.shots % 2 ? p.x + 5 : rand(30, G.level.w * T - 30);
            G.shots.push(new Shot(kind, x, G.cam.y + 2, 0, 30, false));
          }
          if (this.timer <= 0) this.rest(1.3);
          break;
        case 'summon':
          this.vx = 0;
          if (this.timer <= 0) this.rest(1);
          break;
      }
    }
    this.vy = Math.min(this.vy + GRAV * dt, 600);
    const vx = this.vx;
    const wasGrounded = this.onGround;
    moveBody(this, dt, true);
    if (this.state === 'leap' && !this.onGround) this.vx = vx;
    this.x = clamp(this.x, 4, G.level.w * T - this.w - 4);

    // Bosses must stay in their arena: unlike the player, they cannot recover
    // from a pit. Remember grounded positions and snap back if a charge or
    // landing carries them over a gap.
    const footY = this.y + this.h + 2;
    const leftTx = Math.floor((this.x + 3) / T);
    const rightTx = Math.floor((this.x + this.w - 4) / T);
    const footTy = Math.floor(footY / T);
    const supported = [leftTx, rightTx].some(tx => {
      const ch = tileAt(tx, footTy);
      return isSolidTile(ch) || (ONEWAY[ch] && platformActive(tx, footTy, ch));
    });
    if (this.onGround && supported) {
      this.lastSafeX = this.x;
      this.lastSafeY = this.y;
    } else if (!supported && this.lastSafeX != null &&
               (this.state !== 'leap' || this.y > this.lastSafeY + 42)) {
      this.x = this.lastSafeX;
      this.y = this.lastSafeY;
      this.vx = 0;
      this.vy = 0;
      this.onGround = true;
      if (this.state === 'charge' || this.state === 'leap') this.rest(0.8);
    }
    if (this.y > (ROWS + 1) * T) {
      this.x = this.lastSafeX;
      this.y = this.lastSafeY;
      this.vx = this.vy = 0;
      this.onGround = true;
      this.rest(0.8);
    }
  }
  rest(time) {
    this.state = 'idle';
    this.timer = time * (Save.settings.easy ? 1.4 : isHard() ? 0.8 : 1);
    this.vx = 0;
  }
  draw() {
    if (this.gone) return;
    const cx = this.x + this.w / 2, by = this.y + this.h + 2;
    const dazed = this.state === 'dazed';
    ctx.fillStyle = 'rgba(0,0,0,.28)';
    ctx.fillRect(this.x, by - 3, this.w, 5);
    if (!dazed) {
      ctx.fillStyle = 'rgba(190,60,255,' + (0.2 + Math.sin(this.t * 4) * 0.1) + ')';
      ctx.beginPath();
      ctx.arc(cx, this.y + this.h / 2, this.w * 0.95, 0, Math.PI * 2);
      ctx.fill();
    }
    const wob = this.state === 'charge' && this.wind > 0 ? Math.sin(this.t * 50) * 2 : 0;
    if (this.inv > 0 && Math.floor(this.t * 18) % 2) ctx.globalAlpha = 0.5;
    drawAnimal(this.kind, cx + wob, by, this.scale, this.dir < 0, this.t, dazed ? 'free' : 'evil', Math.abs(this.vx) > 10, 1, dazed ? 0.85 : 1);
    ctx.globalAlpha = 1;
    if (this.king) drawCrown(cx + this.dir * this.w * 0.2, this.y - (dazed ? -6 : 2), 2.4, this.t);
    if (dazed) {
      for (let i = 0; i < 4; i++) {
        const a = this.t * 3 + i * 1.57;
        drawStar(cx + Math.cos(a) * this.w * 0.6, this.y - 14 + Math.sin(a) * 6, 6, this.t);
      }
      if (!(SD && SD.free)) text(DeviceInfo.mobile ? 'Tap Possess' : 'Press [E]', cx, this.y - 40, 10, '#fff59a', 'center');
    }
  }
}

/* ---------- Umbra, the Hollow Beast: three phases, three tactics ---------- */
const UMBRA_PHASES = [
  { name: 'The Shell', hint: 'Its armour only cracks under STRONG melee. Become the Gorilla!', hp: 6, accepts: ['heavy'] },
  { name: 'The Storm', hint: 'It floats out of reach. Hit it with PROJECTILES: Squirrel or Scorpion!', hp: 7, accepts: ['shot'] },
  { name: 'The Heart', hint: 'Right after it lands, strike its heart: Gorilla, or Hawk DIVE (Down)!', hp: 6, accepts: ['heavy', 'melee', 'dive'] }
];

UMBRA_PHASES[2].hp = 6;

class Umbra {
  constructor(x, groundY) {
    this.umbra = true;
    this.king = true;
    this.w = 64;
    this.h = 56;
    this.x = x - this.w;
    this.y = groundY - this.h;
    this.groundY = groundY;
    this.vx = 0;
    this.vy = 0;
    this.phase = 0;
    this.maxHp = UMBRA_PHASES[0].hp;
    this.hp = this.maxHp;
    this.state = 'idle';
    this.timer = 2.5;
    this.fire = 2;
    this.t = 0;
    this.inv = 1.5;
    this.dir = -1;
    this.name = 'Umbra \u2014 ' + UMBRA_PHASES[0].name;
    this.tipCool = 0;
  }
  hittable() {
    return this.state !== 'dazed' && this.inv <= 0;
  }
  takeHit(how) {
    const ph = UMBRA_PHASES[this.phase];
    if (!ph.accepts.includes(how)) {
      if (this.tipCool <= 0) {
        floatText(this.x + this.w / 2, this.y - 16, 'No effect!', '#ff9aa9');
        Sound.play('deny');
        this.tipCool = 1;
      }
      return;
    }
    this.hp -= how === 'shot' ? 1 : 2;
    this.inv = how === 'shot' ? 0.3 : 0.8;
    Sound.play('bosshit');
    shake(8);
    burst(this.x + this.w / 2, this.y + 12, '#e58bff', 28, 180);
    if (this.hp <= 0) {
      if (this.phase < 2) {
        this.phase++;
        this.maxHp = UMBRA_PHASES[this.phase].hp;
        this.hp = this.maxHp;
        this.inv = 2;
        this.name = 'Umbra \u2014 ' + UMBRA_PHASES[this.phase].name;
        Sound.play('roar');
        shake(14);
        G.shots = G.shots.filter(s => s.friendly);
      } else {
        this.hp = 0;
        this.state = 'dazed';
        Sound.play('bossdown');
        G.shots = G.shots.filter(s => s.friendly);
        floatText(this.x + this.w / 2, this.y - 20, DeviceInfo.mobile ? 'Now! Tap Possess to purify it' : 'Now! Press [E] to purify it', '#fff59a');
      }
    }
  }
  possess() {
    Sound.play('possess');
    burst(this.x + this.w / 2, this.y + this.h / 2, '#fff59a', 160, 280);
    this.gone = true;
    Save.finalDone = true;
    writeSave();
    G.ending = true;
    G.endTimer = 2.4;
  }
  update(dt) {
    this.t += dt;
    this.inv -= dt;
    this.tipCool -= dt;
    this.open = (this.open || 0) - dt;
    const p = G.player;
    const slow = Save.settings.easy ? 1.45 : isHard() ? 0.75 : 1;
    if (this.state === 'dazed') {
      this.y = approach(this.y, this.groundY - this.h, 120 * dt);
      return;
    }
    this.fire -= dt;
    this.timer -= dt;
    const cx = this.x + this.w / 2;
    const arena = G.level.w * T;               // Umbra follows its own route, not Orion
    if (this.phase === 0) {
      this.y = approach(this.y, this.groundY - this.h, 160 * dt);
      if (this.goal === undefined) this.goal = arena * 0.2;
      if (Math.abs(this.goal - cx) < 4) this.goal = this.goal < arena / 2 ? arena * 0.8 : arena * 0.2;
      this.dir = this.goal < cx ? -1 : 1;
      this.x += this.dir * 26 / slow * dt;
      if (this.fire <= 0) {
        this.fire = 5 * slow;
        G.shots.push(new Shot('dark', cx, this.groundY - 10, -80, 0, false));
        G.shots.push(new Shot('dark', cx, this.groundY - 10, 80, 0, false));
        Sound.play('slam');
        shake(6);
      }
    } else if (this.phase === 1) {
      const targetX = arena / 2 + Math.sin(this.t * 0.4) * arena * 0.3 - this.w / 2;
      this.x = lerp(this.x, targetX, dt * 1.2);
      this.y = lerp(this.y, this.groundY - 112 + Math.sin(this.t * 1.3) * 8, dt * 2);
      this.dir = p.x < cx ? -1 : 1;
      if (this.fire <= 0) {
        this.fire = 4.4 * slow;
        const ang = Math.atan2(p.y - this.y - 30, p.x - cx);
        for (let i = -1; i <= 1; i++) {
          G.shots.push(new Shot('dark', cx, this.y + 30, Math.cos(ang + i * 0.55) * 78, Math.sin(ang + i * 0.55) * 78, false));
        }
        Sound.play('shoot');
      }
    } else {
      const floor = this.groundY - this.h;
      const spots = [0.2, 0.5, 0.8, 0.5];
      const goal = arena * spots[(this.hop || 0) % spots.length];
      this.dir = goal < cx ? -1 : 1;
      this.vy += GRAV * dt;
      this.y += this.vy * dt;
      if (this.y >= floor) {
        this.y = floor;
        if (this.vy > 300) {
          Sound.play('slam');
          shake(10);
          this.open = 2.4;
          G.shots.push(new Shot('rock', rand(60, arena - 60), G.cam.y - 30, 0, 20, false));
        }
        this.vy = 0;
        this.vx = 0;
        if (this.timer <= 0) {
          this.timer = 4.8 * slow;
          this.vy = -500;
          this.vx = clamp((goal - cx) * 0.95, -220, 220);
          this.hop = (this.hop || 0) + 1;
        }
      }
      this.x += this.vx * dt;
    }
    this.x = clamp(this.x, 4, G.level.w * T - this.w - 4);
  }
  
}

/* =====================================================================
   GUARDED BOSSES  -  a stomp or dive only lands while a boss is tired
   ===================================================================== */

/* =====================================================================
   GUARDED BOSSES  -  a stomp or dive only lands while a boss is tired
   ===================================================================== */

function Boss_rest__bossOpenings(previous, time) {
  previous.call(this, time);
  this.open = Save.settings.easy ? 1.4 : isHard() ? .75 : 1;
}

function Boss_update__bossOpenings(previous, dt) {
  this.open = (this.open || 0) - dt;
  previous.call(this, dt);
}

function stompOpen(boss) {                       // Umbra's other phases already refuse stomps
  return boss.umbra ? boss.phase !== 2 || boss.open > 0 : boss.open > 0;
}

function Boss_draw__bossOpenings(previous) {
  previous.call(this);
  if (this.gone || this.state === 'dazed' || !(this.open > 0) || !G.player.form || ANIMALS[G.player.form].attack !== 'dive' && !'owl elephant'.includes(G.player.form)) return;
  const cx = this.x + this.w / 2, y = this.y - 8;
  for (let i = 0; i < 4; i++) { const a = G.time * 5 + i * TAU / 4; fourPoint(cx + Math.cos(a) * this.w * .45, y + Math.sin(a) * 4, 3.5, '#ffe45c'); }
  text('TIRED!', cx, y - 14, 8, '#ffe45c', 'center');
}

function Umbra_draw__bossOpenings(previous) {
  previous.call(this);
  if (!this.gone && this.state !== 'dazed' && this.phase === 2 && this.open > 0) text('NOW!', this.x + this.w / 2, this.y - 40, 10, '#ffe45c', 'center');
}

const bossHealth = base => Math.max(2, Math.round(base * BOSS_HEALTH[difficulty()]));

function baseHealth(b) { return b.umbra ? UMBRA_PHASES[b.phase].hp : b.king ? 10 + G.biomeIndex * 2 : 4 + Math.floor(G.levelIndex / 2); }

function scaleBoss(b) {                            // also re-scales if the setting changes mid-fight
  const key = difficulty() + ':' + (b.phase || 0);
  if (b.scaledFor === key) return;
  const frac = b.scaledFor && b.scaledFor.split(':')[1] === String(b.phase || 0) ? b.hp / b.maxHp : 1;
  b.maxHp = bossHealth(baseHealth(b));
  b.hp = b.hp <= 0 ? 0 : Math.max(1, Math.ceil(b.maxHp * frac));
  b.scaledFor = key;
}

for (const C of [Boss, Umbra]) {
  const upd = C.prototype.update;
  C.prototype.update = function (dt) { if (!this.gone) scaleBoss(this); upd.call(this, dt); };
}

function deflect(boss, p) {
  const away = p.x + p.w / 2 < boss.x + boss.w / 2 ? -1 : 1;
  p.vx = away * 250; p.vy = -300; p.diving = false;
  p.inv = Math.max(p.inv, .5);
  abilityFX('guard', boss.x + boss.w / 2, boss.y + 6, away, '', boss.w);
  Sound.play('deny'); shake(3);
  if (G.time - (boss.saidGuard || -9) > 2.5) {
    boss.saidGuard = G.time;
    floatText(boss.x + boss.w / 2, boss.y - 34, p.form ? 'Stomps bounce off! Use your attack' : 'Stomps bounce off! Possess an animal and attack', '#ffb3b3');
  }
}

/* every guardian and King arena keeps a fighter Orion can borrow */
const FIGHTERS = [['squirrel', 'lynx', 'rabbit'], ['elephant', 'giraffe', 'lion'], ['gorilla', 'bear', 'monkey'], ['polarbear', 'seal', 'penguin'], ['snake', 'scorpion', 'camel']];

function loadStage__fighterState(previous, s, form, hp) {
  previous(s, form, hp);
  if (!G.boss || G.boss.umbra || G.tutorial) return;
  const list = FIGHTERS[G.biomeIndex].filter(k => k !== G.boss.kind);
  const kind = list[G.levelIndex % list.length];
  const x = (G.level.w - 32 + 2) * T;
  G.shrines.push(new Shrine(kind, x, SURFACE * T));
}

/* ---------- 6. every kingdom's guardian fights its own way ---------- */
const KINGDOM = [
  { name: 'SEED STORM', col: '#c98f4a' }, { name: 'DUST DEVIL', col: '#e8c57a' }, { name: 'ROOT SNARE', col: '#7ac45a' },
  { name: 'ICEFALL', col: '#bfe9ff' }, { name: 'SAND SPOUTS', col: '#e8a84a' }
];

let BH = { list: [], wait: 3.5, boss: null };

function kingdomAttack(b, boss, p) {
  const x0 = (G.level.w - 30) * T, x1 = (G.level.w - 2) * T, floor = SURFACE * T, L = [];
  if (b === 0) { const d = boss.x > p.x ? -1 : 1; for (let i = 0; i < 3; i++) L.push({ t: 'seed', x: boss.x + boss.w / 2 - d * i * 56, y: floor - 7, vx: d * 92, wait: .6, life: 5 }); }
  if (b === 1) { const d = p.x > (x0 + x1) / 2 ? 1 : -1; L.push({ t: 'devil', x: d > 0 ? x0 : x1, y: floor, vx: d * 85, wait: .9, life: (x1 - x0) / 85 }); }
  if (b === 2) for (let i = 0; i < 3; i++) L.push({ t: 'root', x: null, y: floor, wait: .2 + i * .85, mark: .7, life: .55 });
  if (b === 3) for (let i = 0; i < 6; i++) L.push({ t: 'ice', x: clamp(p.x + (i - 2.5) * 46 + rand(-10, 10), x0, x1), y: floor - 170, vy: 0, wait: .7 + (i % 3) * .28, life: 3 });
  if (b === 4) { const d = boss.x > p.x ? -1 : 1, from = p.x + p.w / 2 - d * 4 * 52; for (let i = 0; i < 9; i++) L.push({ t: 'spout', x: clamp(from + d * i * 52, x0, x1), y: floor, wait: .7 + i * .22, life: .45 }); }
  return L;
}

function updatePlay__kingdomGuardians(previous, dt) {
  previous(dt);
  const boss = G.boss, p = G.player;
  if (G.screen !== 'play' || G.cine || G.paused || G.tutorial || G.umbraFight || !boss || boss.gone || boss.state === 'dazed' || p.x < (G.level.w - 30) * T) { BH.list = []; BH.wait = 3; return; }
  if (BH.boss !== boss) BH = { list: [], wait: 3, boss };
  const b = G.biomeIndex, slow = Save.settings.easy ? 1.4 : isHard() ? .8 : 1;
  if (!BH.list.length && (BH.wait -= dt) <= 0) {
    BH.list = kingdomAttack(b, boss, p);
    BH.wait = (boss.king ? 3.4 : 5) * slow * (boss.hp < boss.maxHp / 2 ? .75 : 1);
    floatText(boss.x + boss.w / 2, boss.y - 30, KINGDOM[b].name + '!', KINGDOM[b].col); Sound.play('warn');
  }
  for (const h of BH.list) {
    if (h.wait > 0) { h.wait -= dt; if (h.t === 'root' && h.x === null && h.wait <= h.mark) h.x = p.x + p.w / 2; continue; }
    h.life -= dt;
    let box = null;
    if (h.t === 'seed') { h.x += h.vx * dt; box = { x: h.x - 6, y: h.y - 6, w: 12, h: 12 }; }
    if (h.t === 'devil') { h.x += h.vx * dt; box = { x: h.x - 9, y: h.y - 40, w: 18, h: 40 }; }
    if (h.t === 'root') box = { x: h.x - 9, y: h.y - 44, w: 18, h: 44 };
    if (h.t === 'ice') { h.vy += 620 * dt; h.y += h.vy * dt; box = { x: h.x - 4, y: h.y, w: 8, h: 14 }; if (h.y > SURFACE * T - 14) { h.life = 0; burst(h.x, SURFACE * T - 4, '#dff4ff', 8, 80); } }
    if (h.t === 'spout') box = { x: h.x - 10, y: h.y - 52, w: 20, h: 52 };
    if (box && overlap(box, p)) {
      p.hurt(h.x);
      if (h.t === 'devil') { p.vy = -430; p.springing = true; }
    }
  }
  BH.list = BH.list.filter(h => h.wait > 0 || h.life > 0);
}

/* whatever falls from the sky comes out of a cloud you can see */
function skyCloud(x, y, t) { for (const [dx, dy, r] of [[-11, 1, 9], [0, -3, 12], [11, 1, 9]]) disc(ctx, x + dx + Math.sin(t * 5 + dx) * 1.5, y + dy, r, r * .65, 'rgba(70,45,100,.9)'); disc(ctx, x, y - 4, 8, 4, 'rgba(150,110,190,.8)'); }

function drawEffects__skyClouds(previous) {
  previous();
  for (const s of G.shots) if (!s.friendly && (s.kind === 'rock' || s.kind === 'icicle') && s.t < .6) {
    if (!s.from) s.from = [s.x + s.w / 2 - s.vx * s.t, s.y - s.vy * s.t];
    skyCloud(s.from[0], Math.max(s.from[1], G.cam.y + 10), G.time);
  }
  for (const h of BH.list) if (h.t === 'ice' && (h.wait > 0 || h.y < SURFACE * T - 150)) skyCloud(h.x, SURFACE * T - 172, G.time);
}

function drawEffects__kingdomGuardians(previous) {
  previous();
  if (!BH.list.length || !G.boss) return;
  const floor = SURFACE * T, t = G.time;
  for (const h of BH.list) {
    if (h.x === null) continue;
    const warn = h.wait > 0;
    if (warn && h.t !== 'seed') { if (h.wait < .8) { ctx.fillStyle = Math.floor(t * 12) % 2 ? '#ff5c74' : '#fff59a'; ctx.fillRect(h.x - 10, floor - 3, 20, 3); text('!', h.x, floor - 18, 9, '#ff5c74', 'center'); } continue; }
    if (h.t === 'seed') { disc(ctx, h.x, h.y, 7, 7, '#7a4a21'); disc(ctx, h.x, h.y - 3, 6, 3, '#c98f4a'); ctx.fillStyle = '#fff3c4'; ctx.fillRect(h.x + Math.cos(t * 14) * 3, h.y + Math.sin(t * 14) * 3, 2, 2); }
    if (h.t === 'devil') for (let i = 0; i < 6; i++) disc(ctx, h.x + Math.sin(t * 16 + i) * (3 + i), h.y - 4 - i * 7, 4 + i * 1.6, 3, i % 2 ? 'rgba(232,197,122,.85)' : 'rgba(180,140,80,.7)');
    if (h.t === 'root') for (const d of [-6, 0, 6]) poly(ctx, [[h.x + d - 4, floor], [h.x + d * 1.3, floor - 44 + Math.abs(d) * 2], [h.x + d + 4, floor]], d ? '#4a3018' : '#6b4a2c');
    if (h.t === 'ice') poly(ctx, [[h.x - 5, h.y], [h.x + 5, h.y], [h.x, h.y + 15]], '#dff4ff');
    if (h.t === 'spout') { ctx.fillStyle = 'rgba(232,168,74,.85)'; ctx.fillRect(h.x - 8, floor - 52, 16, 52); for (let i = 0; i < 6; i++) disc(ctx, h.x + Math.sin(t * 20 + i) * 6, floor - 52 + i * 3, 4, 3, '#ffd98a'); }
  }
}
