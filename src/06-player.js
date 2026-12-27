/* ---------------------------------------------------------------------
   06  PLAYER  -  Orion and every animal form
   --------------------------------------------------------------------- */
const HURT_STUN = .26;
const ORION_STATS = { speed: 122, jump: 335 };

/* is it standing there, or did a wing only brush the corner on the way past? Flyers get their strength back from the first, not the second */
function footed(p) {
  if (!p.form || !ANIMALS[p.form].flaps && p.form !== 'owl' || p.riding || p.stood > .12) return true;
  const ty = Math.floor((p.y + p.h + 2) / T); let under = 0; for (let k = .5; k < p.w; k++) { const c = tileAt(Math.floor((p.x + k) / T), ty); if (isSolidTile(c) || ONEWAY[c] || c === 'q') under++; }
  return under >= p.w * .5;
}

class Player {
  constructor(x, y, form, hp) {
    this.isPlayer = true;
    this.form = null;
    this.w = 10;
    this.h = 21;
    this.x = x;
    this.y = y - this.h;
    this.vx = 0;
    this.vy = 0;
    this.dir = 1;
    this.t = 0;
    this.hp = hp;
    this.inv = 1;
    this.coyote = 0;
    this.buffer = 0;
    this.flaps = 0;
    this.owlLiftEnergy = OWL.energy;
    this.owlFlapPhase = 0;
    this.airJump = false;
    this.dashTime = 0;
    this.dashReady = true;
    this.attackTime = 0;
    this.attackCool = 0;
    this.diving = false;
    this.sliding = false;
    this.climbing = false;
    this.inWater = false;
    this.riding = null;
    this.onGround = false;
    this.safeX = this.x;
    this.safeY = this.y;
    this.sink = 0;
    this.quicksandSinking = false;
    this.squash = 0;
    this.shield = false;
    this.speedTime = 0;
    this.starTime = 0;
    this.morph = 0;
    this.stun = 0;                               // seconds of reeling after a hit
    this.leapt = false;                          // in the air because of a jump of his own
    this.gallop = 0;
    this.leapLock = 0;
    this.grip = GRIP;                            // seconds of climbing left
    if (form) this.setForm(form, true);
  }
  get stats() {
    return this.form ? ANIMALS[this.form] : ORION_STATS;
  }
  dims(form, sliding) {
    if (!form) return [10, 21];
    if (ANIMALS[form].small || sliding) return [14, 10];
    return [13, 17];                             // taller than one tile: only the small or sliding fit low gaps
  }
  resize(w, h) {
    const bottom = this.y + this.h;
    const cx = this.x + this.w / 2;
    const tries = [cx - w / 2, this.x, this.x + this.w - w];
    for (const nx of tries) {
      if (!boxHitsSolid(nx, bottom - h, w, h)) {
        this.x = nx;
        this.y = bottom - h;
        this.w = w;
        this.h = h;
        return true;
      }
    }
    return false;
  }
  setForm(form, silent) {
    const [w, h] = this.dims(form, false);
    if (!this.resize(w, h)) {
      if (!silent) {
        floatText(this.x, this.y - 12, 'Not enough room!', '#ff9aa9');
        Sound.play('deny');
      }
      return false;
    }
    this.form = form;
    this.gallop = 0;
    this.tuck = false;
    this.grip = GRIP;
    this.sliding = false;
    this.diving = false;
    this.climbing = false;
    this.dashTime = 0;
    this.flaps = 0;
    this.owlLiftEnergy = OWL.energy;
    this.morph = 0.5;
    if (!silent) {
      burst(this.x + w / 2, this.y + h / 2, form ? '#3df5ff' : '#ffcf4d', 28, 150);
      Sound.play(form ? 'possess' : 'release'); if (form) setTimeout(() => Sound.cry(form, 1, .55), 260);
    }
    return true;
  }
  // What Possess would act on right now. The touch button uses this too,
  // so it only appears when pressing it will actually work.
  possessTarget() {
    const b = G.boss;
    if (b && !b.gone && b.state === 'dazed') {
      const nx = clamp(this.x, b.x - 40, b.x + b.w + 40);
      if (Math.abs(nx - this.x) < 1 && Math.abs(b.y + b.h - this.y - this.h) < 90) return b;
    }
    let best = null, bd = 46;
    for (const e of G.enemies) {
      if (e.dead || e.state !== 'dazed') continue;
      const d = Math.hypot(e.x + e.w / 2 - this.x - this.w / 2, e.y + e.h / 2 - this.y - this.h / 2);
      if (d < bd) {
        bd = d;
        best = e;
      }
    }
    return best;
  }
  tryPossess() {
    const best = this.possessTarget();
    if (!best) return;
    if (best === G.boss) {
      best.possess();
      return;
    }
    const was = this.form;
    if (!this.setForm(best.kind)) return;
    best.dead = true; if (best === G.friend) G.friend = null;
    if (was) stayClose(this, was);               // whoever you were stays beside you, even if you change into another of the same kind
    this.inv = Math.max(this.inv, 1);
    recordRescue(best.kind, ANIMALS[best.kind].biome, 1);
    writeSave();
    floatText(this.x, this.y - 16, ANIMALS[best.kind].name + ' freed!', '#9dff8a');
  }
  hurt(fromX) {
    if (this.inv > 0 || this.starTime > 0 || G.ending || this.oops || this.under || G.dying) return;
    if (this.shield) {
      this.shield = false; shieldBreaks(this);
      this.inv = 1.2;
      floatText(this.x, this.y - 12, 'Shield broke!', '#5ac8ff');
      Sound.play('break');
      return;
    }
    this.hp--; taskHurt();
    this.inv = Save.settings.easy ? 2 : isHard() ? 1.05 : 1.4;
    this.vx = (this.x < fromX ? -1 : 1) * 135;
    this.vy = -190;
    this.stun = HURT_STUN;
    this.leapt = false;
    this.dashTime = 0;
    this.diving = false;
    Sound.play('hurt');
    G.hitStop = 0.15;
    shake(7); rumble(.6, 160);
    burst(this.x + 5, this.y + 8, '#ff3b5c', 14);
    if (this.hp <= 0) loseLife();
  }
  fallOut(pit) {
    if (G.ending || this.oops || G.dying) return;
    this.vx = 0;
    this.vy = 0;
    this.sink = 0;
    this.riding = null;
    const before = this.inv;
    this.inv = 0;
    const star = this.starTime;
    this.starTime = 0;
    this.hurt(this.x);
    this.starTime = star;
    this.vx = 0;
    this.vy = 0;
    this.stun = 0;
    this.inv = Math.max(before, 1.5);
    if (!G.dying) startOops(this, pit);          // a beat to see what happened, then back to safe ground
  }
  attack() {
    if (!this.form) {
      floatText(this.x, this.y - 12, 'Possess an animal to attack', '#fff');
      return;
    }
    if (this.attackCool > 0) return;
    const a = this.stats;
    const cx = this.x + this.w / 2;
    if (this.form === 'owl') {
      fireMoonbeam(this);
      return;
    }
    switch (a.attack) {
      case 'shot': {
        const d = SHOTS[a.shot];
        G.shots.push(new Shot(a.shot, cx + this.dir * 9, this.y + 4, this.dir * d.speed, -40, true));
        this.attackCool = 0.38;
        Sound.play('shoot');
        abilityFX('impact', cx + this.dir * 12, this.y + 7, this.dir, '#ffe5a1');
        break;
      }
      case 'melee':
        this.attackTime = 0.25;
        this.attackCool = 0.38;
        const slashReach = this.stats.reach || 24;
        const slashOriginX = this.dir > 0 ? this.x + this.w - 4 : this.x + 4;
        abilityFX('slash', slashOriginX, this.y + this.h * .5, this.dir, '#171126', slashReach);
        Sound.play('slash');
        break;
      case 'kick': {
        // The rabbit's signature move is a backward kick: it strikes behind
        // the direction Orion is facing, without turning the character around.
        this.attackTime = 0.25;
        this.attackCool = 0.38;
        const kickDir = -this.dir;
        const kickReach = this.stats.reach || 24;
        const kickOriginX = kickDir > 0 ? this.x + this.w - 4 : this.x + 4;
        abilityFX('slash', kickOriginX, this.y + this.h * .68, kickDir, '#171126', kickReach);
        Sound.play('slash');
        break;
      }
      case 'roar':
        this.attackTime = 0.45;
        this.attackCool = 1.3;
        Sound.play('roar');
        abilityFX('roar', cx + this.dir * 8, this.y + this.h * .55, this.dir);
        shake(6);
        break;
      case 'dash':
        if (!this.dashReady) return;
        this.dashTime = 0.34;
        this.dashReady = false;
        this.attackCool = 1.1;
        Sound.play('whoosh');
        abilityFX('dash', cx, this.y + this.h * .55, this.dir, '#ffcf66');
        break;
      case 'lunge':
        this.vx = this.dir * 330;
        this.vy = Math.min(this.vy, -150);
        this.attackTime = 0.42;
        this.attackCool = 0.7;
        Sound.play('whoosh');
        abilityFX('dash', cx, this.y + this.h * .55, this.dir, '#d4eaff');
        break;
      case 'slide':
        if (!this.sliding) {
          const [w, h] = this.dims(this.form, true);
          if (this.resize(w, h)) {
            this.sliding = true;
            this.attackTime = 0.9;
            this.attackCool = 0.5;
            Sound.play('whoosh');
            abilityFX('dash', cx, this.y + this.h * .55, this.dir, '#b8eaff');
          }
        }
        break;
      case 'dive':
        if (this.onGround) {
          this.attackTime = 0.22;
          Sound.play('thump');
          abilityFX('impact', cx, this.y + this.h, this.dir, '#e7f6ff');
        } else {
          this.diving = true;
          Sound.play('whoosh');
          abilityFX('dash', cx, this.y + this.h * .5, this.dir, '#d7f4ff');
        }
        this.attackCool = 0.45;
        break;
    }
  }
  hitbox() {
    const a = this.stats;
    if (!this.form) return null;
    if (this.form === 'owl' && this.attackTime > 0) {
      const cx = this.x + this.w / 2, cy = this.y + this.h / 2;
      return { x: this.dir > 0 ? cx - 14 : cx - 116, y: cy - 36, w: 130, h: 68 };
    }
    if (a.attack === 'roar' && this.attackTime > 0) {
      return { x: this.x - 84, y: this.y - 64, w: this.w + 168, h: this.h + 100 };
    }
    if (this.ball) return { x: this.x - 4, y: this.y - 4, w: this.w + 8, h: this.h + 8 };
    if (this.rush) return { x: this.dir > 0 ? this.x : this.x - 12, y: this.y - 3, w: this.w + 12, h: this.h + 1 };
    if (this.dashTime > 0 || this.diving || this.sliding) {
      return { x: this.x - 4, y: this.y - 2, w: this.w + 8, h: this.h + 6 };
    }
    if (this.attackTime > 0) {
      const r = a.reach || 24;
      const attackDir = a.attack === 'kick' ? -this.dir : this.dir;
      return { x: attackDir > 0 ? this.x + this.w - 4 : this.x - r + 4, y: this.y - 10, w: r, h: this.h + 14 };
    }
    return null;
  }
  update(dt) {
    this.t += dt;
    this.inv -= dt;
    this.attackCool -= dt;
    this.morph = Math.max(0, this.morph - dt);
    this.squash = approach(this.squash, 0, dt * 3);
    tickPowers(this, dt);
    this.speedTime = Math.max(0, this.speedTime - dt);
    this.starTime = Math.max(0, this.starTime - dt);
    if (this.attackTime > 0) this.attackTime -= dt;
    const a = this.stats;
    this.stun = Math.max(0, this.stun - dt);
    this.leapLock = Math.max(0, this.leapLock - dt);
    const reeling = this.stun > 0;
    const planted = this.form === 'rabbit' && this.dig > .12;      // about to dig: feet still
    const left = !reeling && !planted && Keys.is('left'), right = !reeling && !planted && Keys.is('right');
    const jumpKey = Keys.is('jump') || (Keys.is('jumpAlt') && !this.nearClimbable());
    const jumpHit = !reeling && Keys.pressed('jump') || (!reeling && Keys.pressed('jumpAlt') && !this.nearClimbable());
    let dir = (right ? 1 : 0) - (left ? 1 : 0);

    if (Keys.pressed('possess')) this.tryPossess();
    if (Keys.pressed('attack')) this.attack();
    if (Keys.pressed('release') && this.form) { const was = this.form; if (this.setForm(null)) stayClose(this, was); }

    /* end a slide as soon as there is headroom */
    if (this.sliding && this.attackTime <= 0) {
      const [w, h] = this.dims(this.form, false);
      if (this.resize(w, h)) this.sliding = false;
    }

    /* environment */
    const midX = Math.floor((this.x + this.w / 2) / T);
    const midTile = tileAt(midX, Math.floor((this.y + this.h * 0.6) / T));
    const wasWater = this.inWater;
    this.inWater = midTile === '~';
    if (this.inWater !== wasWater) {
      Sound.play('splash');
      burst(this.x + 6, this.y + this.h, '#bfe9ff', 12);
    }
    const under = tileAt(midX, Math.floor((this.y + this.h + 2) / T));
    const onIce = this.onGround && under === 'i' && this.form !== 'polarbear' && this.form !== 'snowleopard';   // claws
    const arc = arcOf(this.form);
    let maxSpeed = a.speed * 0.92 * (this.speedTime > 0 ? 1.45 : 1) * (Stick.tilt || 1);
    if (GALLOP[this.form]) {
      if (this.onGround) this.gallop = dir && dir === this.dir && !this.hitWall ? Math.min(1, this.gallop + dt * 1.2) : Math.max(0, this.gallop - dt * 4);
      maxSpeed *= 1 + GALLOP[this.form] * this.gallop;
    }
    if (this.leapt && arc.reach) maxSpeed *= arc.reach;
    if (this.sliding && under === 'i' && Keys.is('attack')) this.attackTime = Math.max(this.attackTime, .1);   // ice never slows a belly slide
    if (this.sliding) maxSpeed = 215;
    if (this.tuck) maxSpeed *= .7;
    if (this.form === 'albatross') maxSpeed *= this.onGround ? .72 : this.vy > 0 && Keys.is('jump') ? 1.2 : 1.05;
    if (this.blaze > 0) maxSpeed = Math.max(maxSpeed, 290);
    if (this.ball && !reeling) { if (this.ball.stuck) maxSpeed = 95; else { dir = this.ball.d; maxSpeed = 255; } }
    if (this.rush && !reeling) { dir = this.rush.d; maxSpeed = 200 + 130 * Math.min(1, this.rush.t); }

    /* quicksand */
    const feetTile = tileAt(midX, Math.floor((this.y + this.h - 2) / T));
    const sandSafe = (this.form && a.sand) || Save.upgrades.soles;
    let inSand = feetTile === 'q';
    const sandTop = inSand && !sandSafe && tileAt(midX, Math.floor((this.y + this.h - 2) / T) - 1) !== 'q';
    this.sandHeld = sandTop && this.sink < SINK_HOLD;
    if (inSand && !sandSafe) {
      maxSpeed *= 0.6;
      this.quicksandSinking = true;
      this.sink += dt;
    } else {
      this.sink = Math.max(0, this.sink - dt * 3);
    }

    /* climbing: monkeys on walls, everyone on vines */
    this.climbing = false;
    const onVine = tileAt(midX, Math.floor((this.y + this.h / 2) / T)) === 'v' ||
      tileAt(midX, Math.floor((this.y + this.h - 1) / T)) === 'v';
    if (onVine && (Keys.is('up') || Keys.is('downk'))) {
      this.climbing = true;
    } else if (this.form && a.climb && Keys.is('up') && this.grip > 0 && !reeling) {
      if (boxHitsSolid(this.x + this.dir * 3, this.y, this.w, this.h)) this.climbing = true;
    }

    if (this.climbing && !onVine) this.grip -= dt;
    if (dir !== 0 && this.dashTime <= 0) this.dir = dir;
    if (this.sliding && dir === 0) dir = this.dir;

    if (this.dashTime > 0) {
      this.dashTime -= dt;
      this.vx = this.dir * (this.roll ? this.inWater ? 330 : 250 : 400);
      this.vy = this.roll && this.inWater ? ((Keys.is('downk') ? 1 : 0) - (Keys.is('up') ? 1 : 0)) * 230 : 0;
      if (!this.roll && Math.random() < 0.7) burst(this.x, this.y + this.h / 2, '#ffe45c', 1, 40);
    } else if (this.diving) {
      this.vx = this.dir * 110;
      this.vy = 470;
    } else if (this.inWater) {
      if (this.form && a.swim) swimPhysics(this, dt, dir, maxSpeed, true);
      else {
        swimPhysics(this, dt, dir, maxSpeed, false);
        if (jumpHit) {
          this.vy = -315;
          Sound.play('splash');
        }
      }
    } else if (this.climbing) {
      const vd = (Keys.is('downk') ? 1 : 0) - (Keys.is('up') ? 1 : 0);
      this.vy = vd * 100;
      this.vx = dir * 70;
    } else {
      const back = dir * this.vx < 0, high = this.leapt && Math.abs(this.vy) < arc.apex;
      let accel = this.onGround ? (dir === 0 ? 1450 : back ? 1700 : 950) : (dir === 0 ? 480 : back ? 1000 : 700) * (high ? 1.25 : 1);
      if (reeling) accel = 90;
      if (this.leapLock > 0) accel = 0;
      if (onIce) accel = dir === 0 ? 125 : 300;
      this.vx = approach(this.vx, dir * maxSpeed, accel * dt);
      let g = GRAV;
      if (this.springing || this.riding || this.inWind) this.leapt = false;
      if (this.leapt) g *= arcPull(arc, this.vy, jumpKey); else if (this.form && a.flaps && this.vy > 0) g *= lerp(1, arc.down, clamp(this.vy / 60, 0, 1));   // wings fall as softly after a flap as after a hop
      const canGlide = (this.form && a.glide) || Save.upgrades.cloak;
      this.vy += g * dt;
      this.flapping = false;
      if (this.form === 'owl' && !this.onGround && !this.inWind && jumpKey && this.owlLiftEnergy > 0 && this.vy > -OWL.lift - 40) {
        this.flapping = true;
        this.owlLiftEnergy = Math.max(0, this.owlLiftEnergy - dt);
        const beat = this.owlFlapPhase;
        this.owlFlapPhase += dt * 3.6;          // wingbeats per second
        const stroke = Math.max(0, Math.sin(this.owlFlapPhase * TAU));
        this.vy = approach(this.vy, -OWL.lift * (0.65 + stroke * 0.7), 1600 * dt);
        if (Math.floor(this.owlFlapPhase) !== Math.floor(beat)) {
          Sound.play('flap');
          burst(this.x + this.w / 2, this.y + this.h, '#f3e6cf', 4, 40);
        }
      } else if (jumpKey && this.vy > 0 && (canGlide || arc.tail)) {      // the air takes the weight little by little
        const cap = this.form === 'albatross' ? 58 : canGlide ? 78 : arc.tail; this.vy -= g * dt * Math.min(1, this.vy / cap); if (this.vy > cap) this.vy = approach(this.vy, cap, 2200 * dt);
      }
      this.cling = clingWall(this, dir);
      if (this.cling && this.vy > 24) { this.vy = 24; this.leapt = false; this.grip -= dt * .5; }
      if (!jumpKey && this.vy < -120 && !this.springing) this.vy += g * dt * 0.9;
      this.vy = Math.min(this.vy, 520);
    }
    if (this.vy >= 0) this.springing = false;

    /* jumping with coyote time and input buffering */
    this.coyote = this.onGround && footed(this) ? (Save.settings.easy ? 0.13 : 0.1) : this.coyote - dt;
    this.buffer = jumpHit ? 0.14 : this.buffer - dt;
    if (this.buffer > 0 && !this.inWater && !this.diving && !this.sliding) {
      const wall = this.cling || (this.climbing && !onVine ? this.dir : 0);
      if (wall && jumpHit && !this.onGround) {   // kick away from the wall
        this.vy = -leapSpeed(a.jump * .92, arc); this.vx = -wall * 175; this.dir = -wall;
        this.leapt = true; this.leapLock = .16; this.climbing = false; this.cling = 0;
        this.grip -= .25; this.coyote = 0; this.buffer = 0; this.squash = -0.25;
        Sound.play('jump'); burst(this.x + (wall > 0 ? this.w : 0), this.y + this.h * .7, '#e8dcc0', 8, 70);
      } else if (this.coyote > 0 || this.sandHeld || this.climbing) {
        this.vy = -leapSpeed(a.jump, arc) * (inSand && !sandSafe ? 0.82 : 1);
        this.leapt = true;
        this.coyote = 0;
        this.buffer = 0;
        this.riding = null;
        this.squash = -0.25;
        Sound.play('jump');
      } else if (jumpHit && this.form && a.flaps && this.flaps < wingBeats(this)) {
        this.flaps++;
        this.leapt = false;
        this.vy = -265;
        this.buffer = 0;
        Sound.play('flap');
        burst(this.x + 6, this.y + this.h, '#fff', 5, 50);
      } else if (jumpHit && Save.upgrades.boots && this.airJump) {
        this.airJump = false;
        this.leapt = true;
        this.vy = -leapSpeed(a.jump * 0.88, arc);
        this.buffer = 0;
        Sound.play('jump');
        burst(this.x + 6, this.y + this.h, '#ff9f1c', 10, 70);
      }
    }

    // Keep the cap active for the entire fall, even after Orion sinks below
    // the original quicksand tile and the tile lookup no longer reads 'q'.
    if (this.quicksandSinking && !sandSafe && this.vy > 90) this.vy = 90;

    // slow first sink: still time to jump clear
    if (this.sandHeld && this.vy > 9) this.vy = 9;

    /* integrate */
    const prevBottom = this.y + this.h;
    const wasGround = this.onGround;
    const fallSpeed = this.vy;
    moveBody(this, dt, Keys.is('downk') && !this.climbing);
    // Re-apply after collision resolution too; the persistent sinking state
    // prevents a speed increase deeper in the bottomless shaft.
    if (this.quicksandSinking && !sandSafe && this.vy > 90) this.vy = 90;
    if (this.sandHeld && this.vy > 9) this.vy = 9;
    if (inSand && sandSafe && this.vy > 0) {
      const ty = Math.floor((this.y + this.h) / T);
      let top = ty;
      while (tileAt(midX, top - 1) === 'q') top--;
      this.y = top * T - this.h + 1;
      this.vy = 0;
      this.onGround = true;
      const step = this.hitWall;                 // walk up onto the bank instead of bumping its edge
      if (step && !boxHitsSolid(this.x + step * 3, top * T - this.h - .5, this.w, this.h)) { this.x += step * 3; this.y = top * T - this.h - .5; }
    }
    if (this.riding) {
      const m = this.riding;
      if (this.vy < 0 || this.x + this.w < m.x || this.x > m.x + m.w) this.riding = null;
      else {
        this.y = m.y - this.h - 0.01;
        this.vy = 0;
        this.onGround = true;
      }
    }
    if (!this.riding) {
      for (const m of G.movers) if (m.carry(this, prevBottom)) break;
    }
    if (this.onGround && !wasGround && fallSpeed > 210) Sound.play('land');
    if (this.onGround || this.inWater || this.climbing) this.leapt = false;
    if (this.onGround || this.inWater) this.grip = Math.min(GRIP, this.grip + dt * 6);
    this.stood = this.onGround ? (this.stood || 0) + dt : 0;
    if (this.onGround) {
      if (footed(this)) this.flaps = 0;
      this.flapping = false;
      if (this.form === 'owl' && footed(this)) this.owlLiftEnergy = Math.min(OWL.energy, this.owlLiftEnergy + dt * OWL.recharge);
      this.airJump = true;
      if (this.dashTime <= 0) this.dashReady = true;
      if (!wasGround && fallSpeed > 250) {
        this.squash = 0.25;
        burst(this.x + this.w / 2, this.y + this.h, 'rgba(255,255,255,.7)', 6, 50);
      }
      if (this.diving) {
        this.diving = false;
        shake(5);
        Sound.play('slam');
      }
    }
    if (this.inWater || this.climbing) {
      this.diving = false;
      this.dashReady = true;
    }

    /* remember safe footing */
    if (this.onGround && !this.riding && !inSand) {
      this.quicksandSinking = false;
      const ty = Math.floor((this.y + this.h + 2) / T);
      const l = Math.floor((this.x - 10) / T), r = Math.floor((this.x + this.w + 10) / T);
      const okTile = c => c === '#' || c === 'i';
      const fy = ty - 1;
      if (okTile(tileAt(l, ty)) && okTile(tileAt(r, ty)) && tileAt(l, fy) !== '^' && tileAt(r, fy) !== '^') {
        this.safeX = this.x;
        this.safeY = this.y;
      }
    }

    /* attack hitbox against enemies, blocks and switches */
    const hb = this.hitbox();
    if (hb) {
      if (!this.roll) for (const e of G.enemies) {         // the crocodile picks them up instead
        if (e.hittable() && overlap(hb, e)) {
          e.takeHit('attack', Math.sign(e.x - this.x) || 1);
          if (this.diving) {
            this.diving = false;
            this.vy = -260;
          }
        }
      }
      if (G.boss && G.boss.hittable() && overlap(hb, G.boss)) {
        const how = this.diving ? 'dive' : ((isRare(this.form) || this.ambush) && !G.boss.umbra ? 'slam' : a.heavy ? 'heavy' : 'melee');
        if ((this.diving || G.boss.heart) && !stompOpen(G.boss)) { if (this.diving) deflect(G.boss, this); }
        else { G.boss.takeHit(how, this.form); if (this.diving) G.boss.open = 0; }
        if (this.diving) {
          this.diving = false;
          this.vy = -300;
        }
      }
      if (a.breaker && (this.attackTime > 0 || this.dashTime > 0 || this.rush)) breakBlocks(hb);
    }

    /* world bounds and bottomless quicksand */
    this.x = clamp(this.x, 0, G.level.w * T - this.w);
    // Quicksand is lethal only after Orion has actually fallen off the
    // bottom of the visible play area. Do not let the ordinary pit recovery
    // trigger first while the camera is still following the fall.
    if (this.quicksandSinking && this.y + this.h > G.cam.y + H) {
      this.quicksandSinking = false;
      loseLife();
      return;
    }
    if (!this.quicksandSinking && this.y > (SURFACE + 5) * T && !this.inWater && tileAt(Math.floor((this.x + this.w / 2) / T), Math.floor((this.y + this.h) / T)) !== '~') this.fallOut(true);
  }
  nearClimbable() {
    const midX = Math.floor((this.x + this.w / 2) / T);
    if (tileAt(midX, Math.floor((this.y + this.h / 2) / T)) === 'v') return true;
    if (tileAt(midX, Math.floor((this.y + this.h - 1) / T)) === 'v') return true;
    if (this.form && ANIMALS[this.form].swim && this.inWater) return true;
    if (this.form && ANIMALS[this.form].climb && boxHitsSolid(this.x + this.dir * 3, this.y, this.w, this.h)) return true;
    return false;
  }
  draw() {
    if (this.inv > 0 && !(this.starTime > 0) && Math.floor(this.t * 16) % 2 && this.morph <= 0) return;
    const cx = this.x + this.w / 2, by = this.y + this.h + 1;
    const moving = Math.abs(this.vx) > 20;
    const q = turnPose(this), sx = (1 + this.squash * 0.6) * q.w, sy = (1 - this.squash * 0.6) * q.h;
    drawBehindPowers(this);
    if (this.form) {
      const a = this.stats;
      let scx = sx, scy = sy;
      if (this.sliding || this.tuck) {
        scx = 1.25 * q.w;
        scy = 0.68;
      }
      if (this.form === 'owl') {
        const pose = this.onGround ? (moving ? 'walk' : 'perch') : this.flapping || this.vy < -40 ? 'flap' : 'glide';
        const frame = this.flapping ? Math.floor((this.owlFlapPhase + 0.25) * 8) % 8 : undefined;
        drawOwl(cx, by, 1.25, q.flip, this.t, 'orion', pose, frame, scx, scy);
      } else inTurn(q, () => drawAnimal(this.form, cx, by, 1.25, q.flip, this.inWater ? (this.swim || 0) * .5 : this.t, 'orion', moving || this.climbing || this.inWater, scx, scy));
      drawStar(cx, this.y - (this.form === 'owl' ? 11 : a.small || this.sliding ? 12 : 11), 3.5, this.t, '#ffcf4d');
    } else {
      let pose = 'idle'; const steps = strideOf(this);
      if (!this.onGround && !this.inWater) pose = 'jump';
      else if (this.inWater) pose = ['run1', 'jump', 'run2', 'jump'][Math.floor((this.swim || 0) * 2.6) % 4];     // kicking
      else if (moving) pose = walkPose(steps);
      drawSprite(orionNow(pose, q), cx + (q.view === 2 ? 0 : q.flip ? -1 : 1), by, 1, q.flip, sx, sy);
    }
    drawBeforePowers(this);
  }
}

/* =====================================================================
   THE OWL  -  articulated art, limited flight, Moonbeam
   ===================================================================== */
const OWL = { energy: 1.0, lift: 112, recharge: 0.9 };

const owlFrames = {};

function owlSprite(pose, frame, mode) {
  const key = pose + frame + mode;
  if (owlFrames[key]) return owlFrames[key];
  const c = document.createElement('canvas'); c.width = 48; c.height = 36;
  const g = c.getContext('2d');
  const shadow = mode === 'shadow';
  const P = shadow
    ? { out: '#12061f', back: '#2a1440', wing: '#3a1c58', tip: '#2a1440', belly: '#4b2a70', face: '#5d3a84', bar: '#2a1440', eye: '#ff2bd6', beak: '#7d2ea8' }
    : { out: '#2a170d', back: '#8a5a34', wing: '#a9713f', tip: '#5d3a22', belly: '#f1dfbc', face: '#fff0d4', bar: '#b88a5a',
        eye: mode === 'evil' ? '#ff2bd6' : mode === 'orion' ? '#3df5ff' : '#ffb52e', beak: '#e89a22' };
  const fly = pose === 'flap' || pose === 'glide';
  const beat = pose === 'flap' ? Math.sin(frame / 8 * TAU) : pose === 'glide' ? .12 : 0;
  const bob = pose === 'flap' ? Math.round(beat * 1.5) : pose === 'walk' ? frame % 2 : pose === 'perch' && frame === 1 ? 1 : 0;
  const cx = 24, cy = 23 + bob - (fly ? 2 : 0);
  const shape = (pts, fill) => poly(g, pts, fill);
  const wing = side => {
    g.save(); g.translate(cx + side * 6, cy - 3); g.scale(side, 1);
    if (fly) {
      g.rotate(-beat * .72);
      const bend = -beat * 4 + (pose === 'glide' ? -1 : 0);
      shape([[0, -4], [8, -6 + bend * .5], [17, -2 + bend], [16, 2 + bend], [13, 1 + bend], [13, 5 + bend * .7], [9, 3 + bend * .5], [8, 7], [4, 5], [0, 5]], P.out);
      shape([[0, -3], [8, -5 + bend * .5], [15, -2 + bend], [12, 0 + bend], [12, 3 + bend * .7], [8, 2 + bend * .5], [7, 5], [0, 4]], P.wing);
      shape([[8, -4 + bend * .5], [15, -2 + bend], [12, 0 + bend], [12, 3 + bend * .7], [9, 1 + bend * .5]], P.tip);
      g.fillStyle = P.belly; for (let i = 0; i < 3; i++) g.fillRect(2 + i * 3, i % 2, 2, 1);
    } else {
      shape([[0, -4], [4, -2], [5, 4], [3, 10], [0, 12], [-2, 4]], P.out);
      shape([[0, -3], [3, -1], [4, 4], [2, 9], [0, 10], [-1, 4]], P.wing);
      g.fillStyle = P.tip; g.fillRect(1, 2, 2, 1); g.fillRect(1, 5, 2, 1); g.fillRect(0, 8, 2, 1);
    }
    g.restore();
  };
  shape([[cx - 5, cy + 5], [cx + 5, cy + 5], [cx + 4, cy + 11], [cx, cy + 9], [cx - 4, cy + 11]], P.tip);   // tail
  if (fly) { wing(-1); wing(1); }
  disc(g, cx, cy + 1, 8, 9.5, P.out); disc(g, cx, cy + 1, 7, 8.5, P.back);
  disc(g, cx + 1, cy + 3, 5, 6, P.belly);
  g.fillStyle = P.bar;
  for (let r = 0; r < 3; r++) for (let i = 0; i < 3 - (r === 2); i++) g.fillRect(cx - 2 + i * 3 + (r === 2), cy + 1 + r * 2 + (r % 2), 1, 1);
  if (!fly) { wing(-1); wing(1); }
  // head, ear tufts and heart-shaped face
  const hy = cy - 9;
  shape([[cx - 9, hy - 9], [cx - 3, hy - 5], [cx - 8, hy]], P.out);
  shape([[cx + 9, hy - 9], [cx + 3, hy - 5], [cx + 8, hy]], P.out);
  disc(g, cx, hy, 9.5, 8, P.out); disc(g, cx, hy, 8.5, 7, P.back);
  shape([[cx - 8, hy - 7], [cx - 4, hy - 5], [cx - 7, hy - 2]], P.wing);
  shape([[cx + 8, hy - 7], [cx + 4, hy - 5], [cx + 7, hy - 2]], P.wing);
  disc(g, cx - 3, hy + 1, 4.6, 4.8, P.face); disc(g, cx + 4, hy + 1, 4.6, 4.8, P.face);
  const blink = pose === 'perch' && frame === 2;
  for (const ex of [cx - 3, cx + 4]) {
    if (blink) { g.fillStyle = P.out; g.fillRect(ex - 2, hy, 4, 1); continue; }
    disc(g, ex, hy, 2.6, 2.6, P.eye);
    g.fillStyle = '#140a14'; g.fillRect(ex - 1 + 0, hy - 1, 2, 2);
    g.fillStyle = '#ffffff'; g.fillRect(ex, hy - 2, 1, 1);
  }
  shape([[cx - 1, hy + 2], [cx + 3, hy + 2], [cx + 1, hy + 6]], P.beak);
  g.fillStyle = P.beak;
  if (!fly) { const step = pose === 'walk' && frame % 2 ? 1 : 0; g.fillRect(cx - 5 - step, 33, 3, 2); g.fillRect(cx + 3 + step, 33, 3, 2); }
  else { g.fillRect(cx - 3, cy + 9, 2, 2); g.fillRect(cx + 2, cy + 9, 2, 2); }
  // snap soft edges so the owl keeps a crisp pixel-art outline
  const img = g.getImageData(0, 0, 48, 36), d = img.data;
  for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 110 ? 255 : 0;
  g.putImageData(img, 0, 0);
  return (owlFrames[key] = c);
}

function drawOwl(x, y, scale, flip, t, mode, pose, frame, sx, sy) {
  if (frame === undefined) {
    if (pose === 'flap') frame = Math.floor(t * 14) % 8;
    else if (pose === 'walk') frame = Math.floor(t * 7) % 2;
    else if (pose === 'perch') frame = (t % 3.4) > 3.25 ? 2 : Math.floor(t * 1.4) % 2;
    else frame = 0;
  }
  drawSprite(owlSprite(pose, frame, mode || 'free'), x, y + 1, scale * 0.6, flip, sx, sy);
}

function fireMoonbeam(p) {
  const cx = p.x + p.w / 2, cy = p.y + p.h * 0.4;
  p.attackTime = 0.32;
  p.attackCool = 1.8;
  G.moonFx = { x: cx, y: cy, dir: p.dir, t: 0 };
  let woke = 0;
  const L = G.level;
  const tx = Math.floor(cx / T), ty = Math.floor(cy / T);
  for (let x = Math.max(0, tx - 24); x < Math.min(L.w, tx + 25); x++) {
    for (let y = Math.max(0, ty - 10); y < Math.min(ROWS, ty + 8); y++) {
      if (L.grid[y][x] === 'n') { G.moonLit[tileKey(x, y)] = G.time + 7; woke++; }
    }
  }
  if (woke) floatText(cx, p.y - 24, 'Moon bridge revealed!', '#d9e9ff');
  Sound.play('magic');
  burst(cx + p.dir * 12, cy, '#e8f1ff', 14, 110);
}

function drawMoonFx() {
  const f = G.moonFx;
  if (!f || f.t > 0.55) return;
  const k = f.t / 0.55, fade = 1 - k, reach = 40 + easeOut(k) * 90;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(f.x, 0, f.x + f.dir * reach, 0);
  g.addColorStop(0, 'rgba(210,230,255,' + 0.75 * fade + ')');
  g.addColorStop(1, 'rgba(150,120,255,0)');
  poly(ctx, [[f.x + f.dir * 6, f.y - 5], [f.x + f.dir * reach, f.y - 36], [f.x + f.dir * reach, f.y + 32], [f.x + f.dir * 6, f.y + 5]], g);
  ctx.strokeStyle = 'rgba(220,235,255,' + fade + ')'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(f.x, f.y, easeOut(k) * 130, 0, TAU); ctx.stroke();
  ctx.restore();
}

/* =====================================================================
   GIRAFFE NECK  -  no super jump: the long neck grabs ledges and reaches up
   ===================================================================== */
const NECK = { tap: .16, speed: 150, max: 112, base: 19 };

function neckLedge(p, len) {                     // nearest ledge the head is high enough to hook
  const feet = p.y + p.h, footRow = Math.floor((feet + 1) / T), mid = p.x + p.w / 2;
  for (const off of [10, 22, 34, 46]) {
    const tx = Math.floor((mid + p.dir * off) / T);
    for (let ty = footRow - 2; ty >= Math.max(1, footRow - 8); ty--) {
      if (feet - ty * T > NECK.base + len + 4) break;
      const ch = tileAt(tx, ty);
      if (!(isSolidTile(ch) || ONEWAY[ch] && platformActive(tx, ty, ch))) continue;
      if (isSolidTile(tileAt(tx, ty - 1))) continue;
      const x = tx * T + 8 - p.w / 2, y = ty * T - p.h - .01;
      if (boxHitsSolid(x, y, p.w, p.h)) continue;
      let open = true;                          // room to be lifted straight up
      for (let yy = p.y; yy > y; yy -= 6) if (boxHitsSolid(p.x, yy, p.w, p.h)) { open = false; break; }
      if (open) return { x, y, tx, ty };
    }
  }
  return null;
}

function neckSwing(p) {
  p.attackTime = .25; p.attackCool = .38;
  abilityFX('slash', p.dir > 0 ? p.x + p.w - 4 : p.x + 4, p.y + p.h * .5, p.dir, '', p.stats.reach || 34);
  Sound.play('slash');
}

function Player_attack__giraffeNeck(previous) {
  if (this.form !== 'giraffe') return previous.call(this);
  if (this.attackCool > 0 || this.neck) return;
  if (this.onGround) this.neck = { t: 0, len: 0 };   // tap or hold is decided on release
  else neckSwing(this);
}

function Player_update__giraffeNeck(previous, dt) {
  const n = this.neck;
  if (n && (this.form !== 'giraffe' || !n.grab && !this.onGround)) this.neck = null;
  else if (n && n.grab) {                        // chin over the edge, body follows
    n.t += dt; this.t += dt; this.inv -= dt; this.attackCool -= dt;
    const k = clamp(n.t / n.dur, 0, 1);
    this.x = lerp(n.sx, n.tx, k * k);
    this.y = lerp(n.sy, n.ty, easeOut(k));
    this.vx = this.vy = 0; this.onGround = false;
    if (k >= 1) { this.x = n.tx; this.y = n.ty; this.onGround = true; this.neck = null; burst(this.x + this.w / 2, this.y + this.h, '#e8c45a', 10, 60); }
    return;
  } else if (n) {
    n.t += dt;
    if (!Keys.is('attack')) {
      this.neck = null;
      const ledge = n.t > NECK.tap && neckLedge(this, n.len);
      if (n.t <= NECK.tap) neckSwing(this);
      else if (ledge) {
        this.neck = { grab: true, t: 0, dur: .42, sx: this.x, sy: this.y, tx: ledge.x, ty: ledge.y, len: n.len };
        this.attackCool = .5;
        Sound.play('whoosh');
      }
    } else {                                     // still holding: stand firm and grow
      if (Keys.is('left')) this.dir = -1;
      if (Keys.is('right')) this.dir = 1;
      if (n.t > NECK.tap) n.len = Math.min(NECK.max, n.len + NECK.speed * dt);
      for (const it of G.items) {                // the rising head picks things up
        if (Math.abs(it.x - this.x - this.w / 2 - this.dir * 10) < 18 && it.y < this.y && it.y > this.y - n.len) { it.x = this.x + this.w / 2; it.y = this.y + this.h / 2; }
      }
      const is = Keys.is, pressed = Keys.pressed, still = ['left', 'right', 'jump', 'jumpAlt'];
      Keys.is = k => !still.includes(k) && is.call(Keys, k);
      Keys.pressed = k => !still.includes(k) && pressed.call(Keys, k);
      this.vx = 0;
      const dir = this.dir;
      try { previous.call(this, dt); } finally { Keys.is = is; Keys.pressed = pressed; }
      this.dir = dir;
      return;
    }
  }
  previous.call(this, dt);
}

function Player_draw__giraffeNeck(previous) {
  previous.call(this);
  const n = this.neck;
  if (!n || this.form !== 'giraffe' || !n.grab && n.t <= NECK.tap) return;
  const bx = this.x + this.w / 2 + this.dir * 7, by = this.y + this.h - NECK.base;
  let hx = bx + this.dir * 3, hy = by - n.len;
  if (n.grab) { hx = n.tx + this.w / 2 + this.dir * 8; hy = n.ty + this.h - 7; }   // head stays on the edge
  const ledge = !n.grab && neckLedge(this, n.len);
  ctx.save(); ctx.lineCap = 'round';
  if (ledge) {                                   // "let go now and you climb up here"
    const x = ledge.tx * T + 8, y = ledge.ty * T, pulse = .6 + .4 * Math.sin(this.t * 12);
    softGlow(x, y, 18, '#ffe45c', pulse);
    ctx.fillStyle = '#ffe45c'; ctx.fillRect(x - 8, y - 2, 16, 3);
    poly(ctx, [[x - 5, y - 16 - pulse * 3], [x + 5, y - 16 - pulse * 3], [x, y - 9 - pulse * 3]], '#fff3a0');
    text(DeviceInfo.mobile ? 'Lift finger!' : 'Release!', x, y - 30, 8, '#ffe45c', 'center');
  }
  const mx = (bx + hx) / 2 - this.dir * 8, my = (by + hy) / 2;
  const path = () => { ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(mx, my, hx, hy); ctx.stroke(); };
  ctx.strokeStyle = '#7a3e06'; ctx.lineWidth = 9; path();
  ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 6.5; path();
  for (let i = 1; i < 6; i++) {
    const k = i / 6, a = 1 - k;
    disc(ctx, a * a * bx + 2 * a * k * mx + k * k * hx + (i % 2 ? 1 : -1), a * a * by + 2 * a * k * my + k * k * hy, 2, 2.2, '#9b5a14');
  }
  disc(ctx, hx + this.dir * 3, hy - 1, 7, 5, '#7a3e06'); disc(ctx, hx + this.dir * 3, hy - 1, 6, 4, '#f2c14e');
  disc(ctx, hx + this.dir * 8, hy + 1, 3, 2.5, '#fff0b8');
  ctx.strokeStyle = '#7a3e06'; ctx.lineWidth = 1.5;
  for (const d of [-1, 3]) { ctx.beginPath(); ctx.moveTo(hx + d, hy - 4); ctx.lineTo(hx + d - 1, hy - 9); ctx.stroke(); disc(ctx, hx + d - 1, hy - 9, 1.5, 1.5, '#9b5a14'); }
  disc(ctx, hx + this.dir * 4, hy - 2, 1.2, 1.4, '#1a0d00');
  ctx.restore();
}

Player.prototype.spikeHurt = function (fromX) {    // spikes and thorns ignore Comet Dust
  const star = this.starTime;
  if (!DevTools.invincible) this.starTime = 0;
  this.hurt(fromX);
  if (this.starTime === 0) this.starTime = star;
};
