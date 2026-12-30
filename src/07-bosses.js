/* ---------------------------------------------------------------------
   07  BOSSES  -  level guardians, the five Kings, and Umbra
   --------------------------------------------------------------------- */
const KING_MOVES = {
  rabbit:   { moves: ['leap', 'volley', 'call', 'burrow'], shot: 'carrot', title: 'He bounds, he burrows, he throws his vegetables.' },
  lion:     { moves: ['charge', 'roar', 'call', 'leap'], shot: 'rock', title: 'Jump his charge, jump his roar, then strike.' },
  bear:     { moves: ['leap', 'rain', 'call', 'roar'], shot: 'rock', title: 'When the ceiling shakes, keep moving.' },
  penguin:  { moves: ['slide', 'volley', 'call', 'leap'], shot: 'icicle', title: 'He slides from wall to wall. Jump him every time.' },
  scorpion: { moves: ['volley', 'burrow', 'call', 'charge'], shot: 'sting', title: 'When he sinks into the sand, do not stand still.' }
};

/* a guardian fights like the animal it is: two tricks of its own, and the land's */
const GUARD_MOVES = {
  rabbit: ['leap', 'burrow'], bird: ['slide', 'leap'], squirrel: ['volley', 'leap'], lynx: ['leap', 'charge'],
  cheetah: ['charge', 'slide'], lion: ['roar', 'charge'], elephant: ['charge', 'roar'], giraffe: ['roar', 'leap'],
  wolf: ['charge', 'leap'], bear: ['rain', 'charge'], monkey: ['volley', 'leap'], gorilla: ['leap', 'roar'], hawk: ['slide', 'leap'],
  penguin: ['slide', 'volley'], seal: ['volley', 'slide'], polarbear: ['charge', 'roar'],
  albatross: ['slide', 'leap'], armadillo: ['slide', 'burrow'],
  camel: ['volley', 'charge'], scorpion: ['volley', 'burrow'], snake: ['burrow', 'charge']
};
const GUARD_SHOT = { squirrel: 'acorn', bear: 'rock', monkey: 'banana', penguin: 'bubble', seal: 'bubble', camel: 'spit', scorpion: 'sting' };
const THEIR_WORD = { elephant: { roar: 'STOMP' }, giraffe: { roar: 'STOMP' }, gorilla: { roar: 'GROUND POUND' }, bird: { slide: 'SWOOP' }, hawk: { slide: 'SWOOP' }, albatross: { slide: 'SWOOP' }, armadillo: { slide: 'CANNONBALL' }, cheetah: { slide: 'SPRINT' }, lynx: { leap: 'POUNCE' }, wolf: { leap: 'POUNCE' }, camel: { volley: 'SPIT' }, scorpion: { volley: 'STING' } };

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
    this.moves = king ? KING_MOVES[kind].moves : G.biomeIndex + lv === 0 ? ['leap', 'charge', 'call'] : [...(GUARD_MOVES[kind] || ['charge', 'leap']), 'call'];
    this.shot = king ? KING_MOVES[kind].shot : GUARD_SHOT[kind] || 'rock';
    this.name = king ? BIOMES[G.biomeIndex].kingName : guardOf(G.biomeIndex, G.levelIndex).name + ' the ' + ANIMALS[kind].name;
  }
  hittable() {
    return this.state !== 'dazed' && this.inv <= 0 && !this.under && (G.tutorial || fightOn());
  }
  takeHit(how) {
    this.hp -= (this.dizzy > 0 ? 1 : 0) + (how === 'slam' ? 3 : how === 'heavy' || how === 'dive' ? 2 : 1);      // nothing hits like an elephant from above
    this.inv = 0.75;
    Sound.play('bosshit');
    shake(6);
    burst(this.x + this.w / 2, this.y + 8, '#e58bff', 20, 140);
    if (this.hp <= 0) {
      this.hp = 0;
      this.state = 'dazed'; this.daze = 9 + (Save.upgrades.daze ? 4 : 0) + (Save.settings.easy ? 4 : 0);
      this.vx = 0;
      Sound.play('bossdown');
      floatText(this.x + this.w / 2, this.y - 20, DeviceInfo.mobile ? 'DAZED! Tap Possess' : 'DAZED! Press [E]', '#fff59a');
      G.shots = G.shots.filter(s => s.friendly);
    }
  }
  comeRound() {                                            // left too long, it gets up again, with a little of its strength back
    this.hp = Math.min(this.maxHp, this.king ? 3 : 2); this.state = 'idle'; this.timer = 1.4; this.inv = .9; this.dizzy = 0; if (SD && SD.boss === this) SD.down = null;
    Sound.play('roar'); Sound.cry(this.kind, .8, .9); shake(7); burst(this.x + this.w / 2, this.y + this.h / 2, '#a04be0', 26, 150); floatText(this.x + this.w / 2, this.y - 22, 'It got back up!', '#e58bff');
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
    const m = bossChoice(this);                            // 72-royal.js
    const p = G.player;
    this.dir = p.x < this.x + this.w / 2 ? -1 : 1;
    this.state = m;
    const rage = this.hp < this.maxHp / 2;
    switch (m) {
      case 'charge':
        this.timer = 3.2;
        this.wind = 0.6;
        Sound.play('warn');
        break;
      case 'leap':
        this.wind = rage ? .34 : .46;                        // it crouches and marks the spot; nothing you do now calls it off
        this.aimX = p.x; this.timer = 3; this.hops = 0;
        break;
      case 'burrow':
        this.bur = { at: 'dig', t: 0 }; this.timer = 9; Sound.play('warn');
        break;
      case 'roar':
        this.roars = (rage ? 2 : 1) + (guardRank(this) > .55 ? 1 : 0); this.timer = this.king || !guarding(this) ? (rage ? 2.2 : 1.7) : 1.1 + this.roars * .6; this.wind = .75; Sound.play('warn');
        break;
      case 'slide':
        this.timer = 4; this.wind = .6; this.bounces = rage ? 3 : 2; Sound.play('warn');
        break;
      case 'volley':
        this.timer = 2.1;
        this.shots = (rage ? 4 : 3) + (guardRank(this) > .6 ? 1 : 0); if (guarding(this)) this.timer = Math.max(2.1, .5 + this.shots * .42 + .25);
        this.fire = 0.5;
        break;
      case 'rain':
        this.timer = 2.6;
        this.shots = rage ? 7 : 5;
        this.fire = 0.6;
        Sound.play('warn');
        shake(5);
        break;
      case 'call':                                           // the kingdom itself fights for a moment, and the boss only watches
        this.wind = .7; this.called = false; this.timer = 4; Sound.play('roar'); Sound.cry(this.kind, .8, .9);
        break;
    }
  }
  update(dt) {
    this.t += dt;
    this.inv -= dt;
    const p = G.player;
    const rage = this.hp < this.maxHp / 2 ? 1.25 : 1;
    if (this.state === 'dazed') {
      this.vx = 0; if (!(SD && SD.free) && !G.dying && !p.oops) this.daze -= dt;
      if (this.daze <= 0 && this.onGround) this.comeRound();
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
          this.vx = this.wind > 0 ? 0 : this.dir * (this.king ? 215 : guarding(this) ? 180 + guardRank(this) * 25 : 165) * rage;
          if (this.wind <= 0 && Math.random() < .5) burst(this.x + (this.dir > 0 ? 4 : this.w - 4), this.y + this.h - 3, '#e8d2a8', 1, 60);
          if (this.timer <= 0 || (this.hitWall || this.atEdge) && this.wind <= 0) {
            const spun = this.hitWall || this.atEdge; this.atEdge = false;
            if (spun) { shake(8); Sound.play('slam'); burst(this.x + this.w / 2, this.y + this.h - 6, '#fff0c8', 18, 150); }
            this.rest(spun ? 2.6 : 1.5); if (spun) this.dizzy = this.timer - .42;      // it ran itself dizzy: the best chance you get
          }
          break;
        case 'leap':
          if (this.wind > 0) {
            this.wind -= dt; this.vx = 0; if (this.wind > .14) this.aimX = p.x + (guarding(this) ? clamp(p.vx * (.12 + guardRank(this) * .2), -46, 46) : 0); this.dir = this.aimX < this.x + this.w / 2 ? -1 : 1;
            if (this.wind > 0) break;
            this.vy = this.hops ? -350 : -430; this.vx = clamp((this.aimX - this.x) * (this.hops ? 1.25 : 1.05), -210, 210); this.timer = 3; this.onGround = false; Sound.play('jump'); break;
          }
          if (this.onGround && this.timer < 2.8) {
            Sound.play('slam');
            shake(10);
            if (this.king) {
              G.shots.push(new Shot('dark', this.x, this.y + this.h - 6, -140, 0, false));
              G.shots.push(new Shot('dark', this.x + this.w, this.y + this.h - 6, 140, 0, false));
              if (this.kind === 'rabbit' && rage > 1 && ++this.hops < 3) { this.wind = .24; this.timer = 3; this.aimX = p.x; break; }      // three bounds in a row once he is angry
            }
            this.rest(1.4);
          }
          break;
        case 'burrow': this.tunnel(p, rage, dt); break;
        case 'roar':
          this.vx = 0; this.wind -= dt;
          if (this.wind <= 0 && this.roars > 0) { this.roars--; this.wind = .6; (this.waves = this.waves || []).push({ x: this.x + this.w / 2, r: this.w * .4 }); Sound.play('roar'); Sound.cry(this.kind, .6, 1.2); shake(9); }
          if (this.timer <= 0) this.rest(1.5);
          break;
        case 'slide':
          this.wind -= dt; if (this.wind > 0) { this.vx = 0; break; }
          this.vx = this.dir * 235 * rage;
          if (this.hitWall || this.atEdge) { this.atEdge = false; shake(8); Sound.play('slam'); if (--this.bounces < 0) { this.rest(1.9); break; } this.dir = -this.dir; this.vx = this.dir * 235 * rage; burst(this.x + this.w / 2, this.y + this.h - 6, '#dff4ff', 16, 140); }
          if (this.timer <= 0) this.rest(1.9);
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
            const aimed = this.shots % 2, x = aimed ? p.x + 5 : clamp(p.x + rand(-170, 170), (G.level.w - 30) * T, (G.level.w - 3) * T);
            const rock = new Shot(kind, x, G.cam.y + 2, 0, 30, false); rock.aimed = aimed; G.shots.push(rock);
          }
          if (this.timer <= 0) this.rest(1.3);
          break;
        case 'call':
          this.vx = 0; this.wind -= dt;
          if (this.wind <= 0 && !this.called) { this.called = true; BH = { list: kingdomAttack(G.biomeIndex, this, p), wait: 0, boss: this }; }
          if (this.called && !BH.list.length || this.timer <= 0) this.rest(1.7);
          break;
      }
    }
    this.tickWaves(p, dt);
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
               (this.state !== 'leap' && this.y > this.lastSafeY - 3 || this.y > this.lastSafeY + 42)) {      // still in the air is not the same as off the edge: let it fall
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
  /* down into the ground, along under your feet, and up again: the soil shows where he is */
  tunnel(p, rage, dt) {
    const b = this.bur; b.t += dt; const cx = this.x + this.w / 2;
    if (b.at === 'dig') { this.vx = 0; if (Math.random() < .6) earthBurst(cx + rand(-14, 14), this.y + this.h, 3, 90); if (b.t > .6) { b.at = 'run'; b.t = 0; this.under = true; Sound.play('thump'); shake(5); } return; }
    if (b.at === 'run') { this.vx = clamp((p.x + p.w / 2 - cx) * 4, -165 * rage, 165 * rage); if (Math.random() < .4) earthBurst(cx, this.y + this.h, 2, 60); if (b.t > 1.5) { b.at = 'mark'; b.t = 0; this.vx = 0; Sound.play('warn'); } return; }
    this.vx = 0; if (Math.random() < .7) earthBurst(cx + rand(-16, 16), this.y + this.h, 3, 110);
    if (b.t < .55 / (rage > 1 ? 1.15 : 1)) return;
    this.bur = null; this.under = false; this.state = 'leap'; this.wind = 0; this.hops = 3; this.timer = 3; this.vy = -400; this.onGround = false; Sound.play('slam'); shake(10); earthBurst(cx, this.y + this.h, 40, 200);
    for (const d of [-1, 1]) G.shots.push(new Shot(this.shot === 'icicle' ? 'rock' : this.shot, cx + d * 14, this.y + 6, d * 95, -230, false));
  }
  /* a roar you can see run along the ground: jump it */
  tickWaves(p, dt) {
    if (!this.waves) return; const floor = SURFACE * T;
    for (const w of this.waves) { w.r += 205 * dt; const d = Math.abs(p.x + p.w / 2 - w.x); if (Math.abs(d - w.r) < 9 && p.y + p.h > floor - 13 && p.y < floor && !p.oops) p.hurt(w.x); }
    this.waves = this.state === 'dazed' ? [] : this.waves.filter(w => w.r < 330);
  }
  rest(time) {
    this.bur = null; this.under = false;
    this.state = 'idle';
    this.timer = time * (Save.settings.easy ? 1.4 : isHard() ? 0.8 : 1);
    this.vx = 0;
  }
  draw() {
    if (this.gone) return;
    const cx = this.x + this.w / 2, by = this.y + this.h + 2;
    const dazed = this.state === 'dazed';
    const stirs = dazed && this.daze < 2.6 && !(SD && SD.free);              // the shadow is taking hold again
    const wob = this.state === 'charge' && this.wind > 0 ? Math.sin(this.t * 50) * 2 : stirs ? Math.sin(this.t * 44) * (2.6 - this.daze) : 0;
    if (this.inv > 0 && Math.floor(this.t * 18) % 2) ctx.globalAlpha = 0.5;
    const q = turnPose(this, 6);
    leaning(cx, by, q.lean * .7, () => { inTurn(q, () => drawBeast(this.kind, cx + wob, by, q.flip, this.t, dazed && !(stirs && Math.floor(this.t * 7) % 2) ? 'free' : 'evil', Math.abs(this.vx) > 10, this.king, 1, (dazed ? .85 : 1) * q.h)); });
    ctx.globalAlpha = 1;
    if (dazed) {
      for (let i = 0; i < 4; i++) {
        const a = this.t * 3 + i * 1.57;
        drawStar(cx + Math.cos(a) * this.w * 0.6, this.y - 14 + Math.sin(a) * 6, 6, this.t);
      }
      if (!(SD && SD.free)) text(DeviceInfo.mobile ? 'Tap Possess' : 'Press [E]', cx, this.y - 40, 10, '#fff59a', 'center');
    }
  }
}

/* ---------- Umbra, the Hollow Beast: six rounds, and in each a King you freed brings the animals who can win it ---------- */
const UMBRA_PHASES = [
  { id: 'shell', art: 0, name: 'The Shell', king: 'bear', by: ['gorilla', 'gorilla'], hp: 6, accepts: ['heavy'], hint: 'Its armour only cracks under a heavy fist. Become the Gorilla!', wrong: 'Only a heavy fist cracks it!', gift: 'King Oakenpaw brings his strongest' },
  { id: 'rush', art: 3, name: 'The Stampede', king: 'lion', by: ['lion', 'lion'], hp: 6, accepts: ['herd'], hint: 'Be the Lion. Let the shadow herd come close, then roar: it turns and runs down Umbra!', wrong: 'Turn its own herd on it!', gift: 'King Aurelion lends you his roar' },
  { id: 'sand', art: 5, name: 'The Burrow', king: 'scorpion', by: ['armadillo', 'armadillo'], hp: 6, accepts: ['heavy'], hint: 'It hunts you from under the ground. Roll into the moving mound as the Armadillo!', wrong: 'Roll into it!', gift: 'King Sandsting sends his best digger' },
  { id: 'cold', art: 4, name: 'The Long Cold', king: 'penguin', by: ['polarbear', 'polarbear'], hp: 6, accepts: ['heavy'], hint: 'Only a BIG snowball breaks the ice. Be the Polar Bear and roll it from far away!', wrong: 'Too small! Roll it from farther away', gift: 'Emperor Waddleton sends a friend with big paws' },
  { id: 'storm', art: 1, name: 'The Storm', king: 'rabbit', by: ['squirrel', 'scorpion'], hp: 7, accepts: ['shot'], hint: 'It floats out of reach. Throw things at it: Squirrel or Scorpion!', wrong: 'Throw something at it!', gift: 'King Thistlefoot brings a good throwing arm' },
  { id: 'heart', art: 2, name: 'The Heart', king: 'all', by: ['gorilla', 'hawk'], hp: 6, accepts: ['heavy', 'melee', 'dive'], hint: 'Right after it lands, strike its heart: Gorilla, or dive as the Hawk!', wrong: 'Aim for the heart!', gift: 'All five Kings stand with you' }
];
const LAST_ROUND = UMBRA_PHASES.length - 1;

class Umbra {
  constructor(x, groundY) {
    this.umbra = true;
    this.king = true;
    this.w = 64;
    this.h = 64;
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
  get round() { return UMBRA_PHASES[this.phase]; }
  get heart() { return this.phase === LAST_ROUND; }
  hittable() {
    return this.state !== 'dazed' && this.inv <= 0;
  }
  takeHit(how) {
    const ph = UMBRA_PHASES[this.phase];
    if (!ph.accepts.includes(how)) {
      if (this.tipCool <= 0 && !G.player.ball) {
        floatText(this.x + this.w / 2, this.sunk ? this.y - 4 : this.y - 16, ph.wrong, '#ff9aa9');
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
      if (!this.heart) {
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
    const slow = (Save.settings.easy ? 1.45 : isHard() ? 0.75 : 1) * (this.hp <= this.maxHp * .4 ? .84 : 1);      // each round quickens as it nears its end
    if (this.state === 'dazed') {
      this.y = approach(this.y, this.groundY - this.h, 120 * dt);
      return;
    }
    this.fire -= dt;
    this.timer -= dt;
    const cx = this.x + this.w / 2;
    const arena = G.level.w * T;               // Umbra follows its own route, not Orion
    if (UMBRA_ROUNDS[this.round.id]) UMBRA_ROUNDS[this.round.id](this, dt, slow);
    else if (this.round.id === 'shell') {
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
    } else if (this.round.id === 'storm') {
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
  if (guarding(this) && time > 1) { const k = guardRank(this); this.timer = Math.max(time * (.84 - k * .1), 1.45 - k * .25) + (isHard() ? -.25 : 0); this.open = Math.max(.75, this.timer - .34); return; }      // a guardian gives you a shorter one, shorter still further on
  if (time > 1) this.timer = Math.max(time, 1.7) + (Save.settings.easy ? .4 : isHard() ? -.4 : 0);      // a real pause after every attack: this is when you strike
  this.open = Math.max(.75, this.timer - .42);
}

function Boss_update__bossOpenings(previous, dt) {
  this.open = (this.open || 0) - dt; this.dizzy = Math.max(0, (this.dizzy || 0) - dt);
  previous.call(this, dt);
}

function stompOpen(boss) {                       // Umbra's other phases already refuse stomps
  return boss.umbra ? !boss.heart || boss.open > 0 : boss.open > 0;
}

function Boss_draw__bossOpenings(previous) {
  previous.call(this);
  if (this.gone || this.state === 'dazed' || !(this.open > 0) || !G.player.form || ANIMALS[G.player.form].attack !== 'dive' && !'owl elephant'.includes(G.player.form)) return;
  const cx = this.x + this.w / 2, y = this.y - 8;
  for (let i = 0; i < 4; i++) { const a = G.time * 5 + i * TAU / 4; fourPoint(cx + Math.cos(a) * this.w * .45, y + Math.sin(a) * 4, 3.5, '#ffe45c'); }
}

function Umbra_draw__bossOpenings(previous) {
  previous.call(this);
  if (!this.gone && this.state !== 'dazed' && this.heart && this.open > 0) text('NOW!', this.x + this.w / 2, this.y - 40, 10, '#ffe45c', 'center');
}

/* how far along the road a guardian stands: 0 for the very first, 1 for the last before the Desert King. Kings and the easy setting are left as they are. */
const guardRank = b => !b || b.king || b.umbra || G.tutorial || Save.settings.easy ? 0 : clamp((G.biomeIndex * 7 + G.levelIndex) / 33, 0, 1), guarding = b => !!b && !b.king && !b.umbra && !G.tutorial && !Save.settings.easy && G.biomeIndex + G.levelIndex > 0;
const bossHealth = base => Math.max(2, Math.round(base * BOSS_HEALTH[difficulty()]));

function baseHealth(b) { return b.umbra ? UMBRA_PHASES[b.phase].hp : b.king ? 10 + G.biomeIndex * 2 : 4 + Math.floor(G.levelIndex / 2) + (G.biomeIndex + G.levelIndex ? 1 : 0) + Math.floor(G.biomeIndex / 2); }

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

/* every guardian and King arena keeps a fighter Orion can borrow. Nearly always it is one that has to go up to the boss:
   an animal that throws things from the far side of the room makes a fight too easy, so that is a treat now and then */
const FIGHTERS = [['squirrel', 'lynx', 'bird', 'rabbit'], ['elephant', 'giraffe', 'cheetah', 'lion'], ['gorilla', 'monkey', 'wolf', 'hawk', 'bear'], ['polarbear', 'seal', 'albatross', 'penguin'], ['snake', 'camel', 'armadillo', 'scorpion']];
const NIGHT_FIGHTERS = [['fox', 'hedgehog'], ['hyena'], ['bat'], [], []], THROWERS = new Set(['squirrel', 'monkey', 'seal', 'polarbear', 'camel', 'scorpion']);
const mixed = a => { const c = a.slice(); for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c; };
/* who comes out of the den next: only animals that live in this land, each in turn before anybody comes twice,
   and a thrower only one time in six */
function nextFighter(den) {
  const free = k => !ANIMALS[k].night || isNight(), last = den.kind, far = den.pool.filter(k => THROWERS.has(k)); den.dry = (den.dry || 0) + 1;
  if (den.king && last && !ANIMALS[last].rare && Math.random() < .12) return den.kind = RARE_OF[G.biomeIndex];
  if (far.length && den.dry > 5 && !(den.king && den.pool.filter(k => !THROWERS.has(k) && free(k)).length > 1)) {      // a King's never throws, where there is anybody else to send
    den.dry = 0; den.far = ((den.far === undefined ? Math.floor(Math.random() * far.length) : den.far) + 1) % far.length; return den.kind = far[den.far]; }
  let bag = (den.bag || []).filter(free); if (!bag.length) {
    const close = den.pool.filter(k => !THROWERS.has(k) && free(k)); bag = mixed(close.length > 1 || !far.length ? close : [...close, far[den.far = ((den.far === undefined ? -1 : den.far) + 1) % far.length]]); if (bag.length > 1 && bag[0] === last) bag.push(bag.shift());
  }
  den.bag = bag; return den.kind = bag.shift() || last;
}

/* and nobody who throws is left standing about near the end of the stage before, or on the boss's own stage, to be carried in.
   Those a gate needs stay where they are */
function noThrowers(s) {
  const from = s === 2 ? 0 : (G.level.w - 130) * T, kinds = FIGHTERS[G.biomeIndex].filter(k => !THROWERS.has(k)); let n = 0;
  G.enemies = G.enemies.map(e => e.shrine || e.x < from || !THROWERS.has(e.kind) ? e : new Enemy(kinds[n++ % kinds.length], e.x, e.y + e.h, null));
}
/* throwing from the far side of the room works once each time the boss makes a move; after that it knocks them away until its next */
function Boss_nextMove__watching(previous, ...a) { this.thrown = 0; return previous.apply(this, a); }
function Boss_takeHit__watching(previous, how, ...a) {
  if (how !== 'shot' || G.tutorial || Save.settings.easy || this.dizzy > 0) return previous.call(this, how, ...a);
  this.thrown = (this.thrown || 0) + 1; if (this.thrown < 2) return previous.call(this, how, ...a);
  this.inv = .3; Sound.play('deny'); burst(this.x + this.w / 2, this.y + this.h * .4, '#ffffff', 7, 90);
  if (G.time - (this.saidThrown || -9) > 3) { this.saidThrown = G.time; floatText(this.x + this.w / 2, this.y - 34, 'It knocks your throws away! Get in close', '#ffb3b3'); }
}

function loadStage__fighterState(previous, s, form, hp) {
  previous(s, form, hp);
  if (!G.tutorial && !G.umbraFight && !G.trial && !G.vault && s > 0) noThrowers(s);
  if (!G.boss || G.boss.umbra || G.tutorial || G.vault) return;
  const b = G.biomeIndex, L = G.level, pool = [...FIGHTERS[b], ...NIGHT_FIGHTERS[b]].filter(k => k !== G.boss.kind), x = (L.w - 32 + 2) * T;
  G.enemies = G.enemies.filter(e => e.x < (L.w - 40) * T);      // nobody else in the arena: the fight is between the two of you
  /* those on the road to it are all different too, and none of them throws; whoever is needed for a gate stays */
  const road = G.enemies.filter(e => e.x > (L.w - 90) * T && !e.shrine && !ANIMALS[e.kind].rare), here = new Set(G.enemies.filter(e => e.shrine).map(e => e.kind)), others = mixed(FIGHTERS[b].filter(k => !THROWERS.has(k)));
  for (const e of road) { if (!THROWERS.has(e.kind) && !here.has(e.kind)) { here.add(e.kind); continue; } const k = others.find(q => !here.has(q)) || (THROWERS.has(e.kind) ? others[0] : null); if (!k) continue; here.add(k); G.enemies[G.enemies.indexOf(e)] = new Enemy(k, e.x, e.y + e.h, null); }
  const first = { pool, king: G.boss.king }, d = new Shrine(nextFighter(first), x, SURFACE * T); Object.assign(d, first); if (d.enemy) d.enemy.calm = true; G.shrines.push(d);      // one calm animal at a time
}

/* ---------- 6. every kingdom's guardian fights its own way ---------- */
/* what it is doing right now, and what to do about it: shown under its health bar */
const CALL_TIPS = ['Jump the rolling seeds', 'Jump the dust devil', 'Keep walking', 'Step out from under them', 'Keep moving, then stop'];
const MOVE_TIPS = { charge: ['CHARGE', 'Jump over'], leap: ['LEAP', 'Get out of the ring'], volley: ['THROW', 'Dodge, one at a time'], rain: ['ROCKFALL', 'Lead one onto its head!'], burrow: ['BURROW', 'Get out of the ring'], roar: ['ROAR', 'Jump the wave'], slide: ['SLIDE', 'Jump over'] };
function bossSays(b) {
  if (b.umbra || b.gone || b.state === 'dazed') return null;
  if (b.state === 'call') return [KINGDOM[G.biomeIndex].name, CALL_TIPS[G.biomeIndex], '#ff9a6a'];
  if (b.state === 'royal') return [...ROYAL[b.kind], '#ffcf4d'];
  if (b.state === 'slide' && isFlyer(b)) return ['SWOOP', 'Off the marked line!', '#ff9a6a'];
  if (MOVE_TIPS[b.state]) return [(THEIR_WORD[b.kind] || {})[b.state] || MOVE_TIPS[b.state][0], MOVE_TIPS[b.state][1], '#ff9a6a'];
  if (b.dizzy > 0) return ['DIZZY', 'Extra damage now!', '#ffe45c'];
  return b.open > 0 ? ['TIRED', 'Hit now!', '#9dff8a'] : null;
}

const KINGDOM = [
  { name: 'SEED STORM', col: '#c98f4a' }, { name: 'DUST DEVIL', col: '#e8c57a' }, { name: 'ROOT SNARE', col: '#7ac45a' },
  { name: 'ICEFALL', col: '#bfe9ff' }, { name: 'SAND SPOUTS', col: '#e8a84a' }
];

let BH = { list: [], wait: 3.5, boss: null };

function kingdomAttack(b, boss, p) {
  const x0 = (G.level.w - 30) * T, x1 = (G.level.w - 2) * T, floor = SURFACE * T, L = [];
  if (b === 0) { const d = boss.x > p.x ? -1 : 1; for (let i = 0; i < 3; i++) L.push({ t: 'seed', x: boss.x + boss.w / 2 - d * i * 62, y: floor - 7, vx: d * 112, wait: .4, life: 3.6 }); }
  if (b === 1) { const d = p.x > (x0 + x1) / 2 ? 1 : -1; L.push({ t: 'devil', x: d > 0 ? x0 : x1, y: floor, vx: d * 125, wait: .5, life: (x1 - x0) / 125 }); }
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
  for (const h of BH.list) if (h.t === 'seed' && h.wait <= 0 && (h.life <= 0 || h.x < (G.level.w - 30) * T + 8 || h.x > (G.level.w - 2) * T - 8)) { h.life = 0; burst(h.x, h.y, '#c07c34', 12, 110); burst(h.x, h.y, '#eab466', 6, 80); if (Math.abs(h.x - mid(p)) < 260) Sound.play('break'); }      // they split open; nothing just stops being there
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
    if (h.t === 'seed') drawRollingSeed(h, t);
    if (h.t === 'devil') { const q = clamp(h.life * 2.2, .05, 1); ctx.save(); ctx.translate(h.x, floor); ctx.scale(q, q); ctx.translate(-h.x, -floor); drawDustDevil(h.x, floor, t, 2); ctx.restore(); }
    if (h.t === 'root') drawSnareRoot(h.x, floor, h.life);
    if (h.t === 'ice') drawFallingSpear(h.x, h.y);
    if (h.t === 'spout') drawSandSpout(h.x, floor, h.life, t);
  }
}
