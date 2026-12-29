/* ---------------------------------------------------------------------
   08  GAME RUNTIME  -  stages, hazards, camera, rendering, HUD
   --------------------------------------------------------------------- */
const G = {
  screen: 'logo',
  history: [],
  time: 0,
  screenTime: 0,
  fade: 1,
  paused: false,
  confirmLeave: false,
  biomeIndex: 0,
  biome: BIOMES[0],
  levelIndex: 0,
  stageIndex: 0,
  tutorial: false,
  umbraFight: false,
  lives: 3,
  level: null,
  player: null,
  enemies: [],
  shrines: [],
  shots: [],
  movers: [],
  items: [],
  parts: [],
  fx: [],
  floats: [],
  herd: [],
  tileState: {},
  boss: null,
  portal: null,
  cam: { x: 0, y: 0 },
  shake: 0,
  banner: 0,
  bannerText: '',
  bannerSub: '',
  cold: 0,
  hazardTimer: 0,
  stampedeWarn: 0,
  stampedeY: 0,
  storm: 0,
  stormTimer: 0,
  ending: false,
  endTimer: 0,
  finishTimer: 0,
  starMask: 0,
  coinsEarned: 0,
  runTime: 0
};

function go(screen, keepHistory) {
  if (keepHistory !== false) G.history.push(G.screen);
  G.screen = screen;
  G.screenTime = 0;
  G.fade = 0.6;
  UI.reset();
}

function back() {
  G.screen = G.history.pop() || 'title';
  G.screenTime = 0;
  G.fade = 0.6;
  UI.reset();
}

function jumpTo(screen, history) {
  G.history = history || [];
  go(screen, false);
}

function maxHealth() {
  return 3 + (Save.upgrades.hearts || 0) + (Save.settings.easy ? 1 : isHard() ? -1 : 0);
}

function startLevel(b, l) {
  leaveTester();
  G.biomeIndex = b;
  G.biome = BIOMES[b];
  G.levelIndex = l;
  G.tutorial = false;
  G.umbraFight = false;
  G.lives = isHard() ? 2 : 3;
  G.starMask = 0;
  G.coinsEarned = 0;
  G.hitStop = 0;
  G.heldHits = null;
  G.runTime = 0;
  G.paused = false;
  G.confirmLeave = false;
  G.taken = new Set();
  G.respawnAt = null;
  G.respawn = false;
  loadStage(0, null, maxHealth());
  jumpTo('play', ['title', 'gallery']);
}

function startTutorial() {
  leaveTester();
  G.biomeIndex = 0;
  G.biome = BIOMES[0];
  G.levelIndex = 0;
  G.tutorial = true;
  G.umbraFight = false;
  G.lives = isHard() ? 2 : 3;
  G.starMask = 0;
  G.coinsEarned = 0;
  G.hitStop = 0;
  G.heldHits = null;
  G.runTime = 0;
  G.paused = false;
  G.confirmLeave = false;
  G.taken = new Set();
  G.respawnAt = null;
  G.respawn = false;
  loadStage(0, null, maxHealth());
  jumpTo('play', ['title', 'gallery']);
}

function startUmbra() {
  leaveTester();
  G.biomeIndex = 2;
  G.biome = Object.assign({}, BIOMES[2], {
    sky: ['#0b0214', '#3b0b52'], far: '#2b0c3d', mid: '#1d0829', near: '#10031a',
    ground: '#3a2150', groundDark: '#241234', top: '#8c3fc0', topDark: '#5a2384',
    music: 'umbra', particle: 'firefly', key: 'void'
  });
  G.levelIndex = 6;
  G.tutorial = false;
  G.umbraFight = true;
  G.lives = isHard() ? 2 : 3;
  G.starMask = 0;
  G.coinsEarned = 0;
  G.hitStop = 0;
  G.heldHits = null;
  G.runTime = 0;
  G.paused = false;
  G.confirmLeave = false;
  G.taken = new Set();
  G.respawnAt = null;
  G.respawn = false;
  loadStage(0, null, maxHealth());
  jumpTo('play', ['title', 'map']);
}

function loadStage(s, form, hp) {
  G.stageIndex = s;
  let L;
  if (G.tutorial) L = buildTutorial();
  else if (G.umbraFight) L = buildUmbraStage();
  else if (G.tester) L = buildTesterStage();
  else L = buildStage(G.biomeIndex, G.levelIndex, s);
  L.switchesOn = [];
  G.level = L;
  G.enemies = [];
  G.shrines = [];
  G.shots = [];
  G.movers = [];
  G.items = [];
  G.parts = [];
  G.floats = [];
  G.herd = [];
  G.fx = [];
  G.tileState = {};
  G.moonLit = {};
  G.moonFx = null;
  G.checkpoints = [];
  G.orbs = [];
  G.icicles = [];
  G.cine = null;
  G.dying = null;
  G.boss = null;
  G.portal = null;
  G.cold = 0;
  G.hazardTimer = 6;
  G.stampedeWarn = 0;
  G.storm = 0;
  G.stormTimer = 9;
  G.ending = false;
  G.finishTimer = 0;
  const rng = makeRng(77 + G.biomeIndex * 31 + G.levelIndex * 7 + s);
  let px = 3 * T, py = -1, shrineN = 0, bossX = 0, bossY = 0;
  const pending = [];
  for (let x = 0; x < L.w; x++) {
    for (let y = 0; y < ROWS; y++) {
      const ch = L.grid[y][x];
      const wx = x * T, wy = y * T;
      let clear = true;
      switch (ch) {
        case 'P': px = wx + 3; py = wy + T; break;
        case 'O': G.portal = { x: wx - 8, y: wy + T - 48, w: 32, h: 48 }; break;
        case 'X': bossX = wx; bossY = wy + T; break;
        case 'o':
        case 'c': G.items.push({ kind: 'coin', x: wx + 8, y: wy + 8, t: x * 0.3, id: x + ',' + y }); break;
        case '*': G.items.push({ kind: 'relic', x: wx + 8, y: wy + 8, t: 0, id: x + ',' + y }); break;
        case 'h': G.items.push({ kind: 'heart', x: wx + 8, y: wy + 8, t: 0, id: x + ',' + y }); break;
        case 'W': G.items.push({ kind: Save.skins.owl ? 'heart' : 'mask', x: wx + 8, y: wy + 8, t: 0, id: x + ',' + y }); break;
        case 'K': G.checkpoints.push({ x: wx + 8, y: wy + T, lit: false }); break;
        case 'y': G.orbs.push({ x: wx + 8, y: wy + 8, wait: 0 }); break;
        case 'I': G.icicles.push({ x: wx + 8, home: wy, y: wy, vy: 0, state: 'hang', t: 0 }); break;
        case 'e': {
          let kind;
          if (G.tutorial) kind = 'rabbit';
          else {
            const night = isNight() && NIGHT_POOL[G.biome.key].length && rng() < 0.6;
            const list = night ? NIGHT_POOL[G.biome.key] : G.biome.animals;
            kind = list[Math.floor(rng() * list.length)];
          }
          pending.push({ kind, x: wx, y: wy + T });
          break;
        }
        case 'R': pending.push({ kind: L.shrines[shrineN++], x: wx, y: wy + T, shrine: true }); break;
        case 'M': if (x === 0 || L.grid[y][x - 1] !== '_') G.movers.push(new Mover(x, y, false)); L.grid[y][x] = '_'; clear = false; break;
        case 'V': G.movers.push(new Mover(x, y, true)); break;
        default: clear = false;
      }
      if (clear) {                                       // what lay in water or sand leaves water or sand behind, not a hole
        const beside = [x > 0 && L.grid[y][x - 1], x + 1 < L.w && L.grid[y][x + 1]], up = y > 0 && L.grid[y - 1][x], down = y + 1 < ROWS && L.grid[y + 1][x];
        L.grid[y][x] = '~q'.split('').find(c => beside.includes(c)) || (up === 'v' && down === 'v' ? 'v' : ' ');
      }
    }
  }
  for (const row of L.grid) for (let x = 0; x < row.length; x++) if (row[x] === '_') row[x] = ' ';
  if (py < 0) {
    for (let y = 0; y < ROWS; y++) {
      if (isSolidTile(L.grid[y][3])) {
        py = y * T;
        break;
      }
    }
  }
  G.player = new Player(px, py, null, hp);
  if (form) G.player.setForm(form, true);
  for (const e of pending) {
    if (e.shrine) G.shrines.push(new Shrine(e.kind, e.x, e.y));
    else G.enemies.push(new Enemy(e.kind, e.x, e.y));
  }
  if (G.umbraFight) G.boss = new Umbra(bossX + T, bossY);
  else if (L.king) G.boss = new Boss(G.biome.king, bossX, bossY, true);
  else if (L.guardian) G.boss = new Boss(guardKind(G.biomeIndex, G.levelIndex), bossX, bossY, false);
  G.items = G.items.filter(it => !G.taken.has(it.id));
  G.cam.x = clamp(px - VW / ZOOM / 3, 0, Math.max(0, L.w * T - VW / ZOOM));
  G.cam.y = clamp(py - VH / ZOOM * 0.65, 0, (SURFACE + 4) * T - VH / ZOOM);
  if (G.tutorial) {
    G.bannerText = 'Tutorial';
    G.bannerSub = 'Learn the ways of a Spiritwalker';
  } else if (G.umbraFight) {
    G.bannerText = 'Umbra, the Hollow Beast';
    G.bannerSub = 'Use every gift the animals gave you';
  } else if (G.boss && G.boss.king) {
    G.bannerText = G.boss.name;
    G.bannerSub = KING_MOVES[G.boss.kind].title;
  } else if (G.boss) {
    G.bannerText = G.boss.name;
    G.bannerSub = DeviceInfo.mobile ? 'Daze it, then tap Possess' : 'Daze it, then press [E] to possess it';
  } else {
    G.bannerText = (G.levelIndex + 1) + '. ' + G.biome.levels[G.levelIndex];
    G.bannerSub = G.biome.name + '  \u2022  Stage ' + (s + 1) + ' of 3';
  }
  G.banner = 3;
  G.fade = 1;
  playOpeningScene();
}

function loseLife() {                               // the fall plays first; 28-feel.js then restarts or ends the run
  if (G.dying) return;
  Save.falls = (Save.falls || 0) + 1;
  if (!G.tutorial) G.lives--;
  Sound.play('lose');
  startFall();
}

function respawnPlayer() {
  const at = G.respawnAt, hadLit = at && G.checkpoints.some(k => k.lit);
  G.respawn = false;
  loadStage(G.stageIndex, null, maxHealth());
  if (!hadLit) return;
  const p = G.player;
  p.x = p.safeX = at.x;
  p.y = p.safeY = at.y - p.h - 0.01;
  p.inv = 1.8;
  for (const k of G.checkpoints) if (k.x <= at.x + 6) k.lit = true;
  G.cam.x = clamp(p.x - VW / ZOOM / 3, 0, Math.max(0, G.level.w * T - VW / ZOOM));
  G.banner = 0;
}

function completeLevel() {
  if (G.finishTimer > 0) return;
  const b = G.biomeIndex, l = G.levelIndex;
  Save.completed[b][l] = true;
  Save.stars[b][l] = (Save.stars[b][l] || 0) | G.starMask;
  Save.coins += 60 + l * 10;
  G.coinsEarned += 60 + l * 10;
  writeSave();
  G.finishTimer = 1.8;
  G.shots = [];
  Sound.play('win');
}

function usePortal() {
  Sound.play('portal');
  if (G.tutorial) {
    Save.tutorialDone = true;
    writeSave();
    jumpTo('gallery', ['title']);
    return;
  }
  const p = G.player;
  writeSave();
  G.taken = new Set();
  G.respawnAt = null;
  loadStage(G.stageIndex + 1, p.form, p.hp);
  // power-ups that were still running carry through the portal
  Object.assign(G.player, { shield: p.shield, speedTime: p.speedTime, starTime: p.starTime });
}

function useItem(kind) {
  const p = G.player;
  if (!Save.items[kind]) {
    Sound.play('deny');
    floatText(p.x, p.y - 14, 'None left. Visit a shop!', '#ff9aa9');
    return;
  }
  if (kind === 'shield' && p.shield) return;
  if (kind === 'speed' && p.speedTime > 0) return;
  if (kind === 'star' && p.starTime > 0) return;
  Save.items[kind]--;
  writeSave();
  Sound.play('power');
  if (kind === 'speed') p.speedTime = 10;
  if (kind === 'shield') p.shield = true;
  if (kind === 'star') p.starTime = 8;
  floatText(p.x, p.y - 14, { speed: 'Speed boost!', shield: 'Shield up!', star: 'Invincible!' }[kind], '#ffe45c');
}

/* ---------- hazards ---------- */

/* ---------- main play update ---------- */
function updatePlay(dt) {
  const vw = viewW(), vh = viewH();
  if (G.confirmLeave || G.paused) return;
  if (G.cine) { updateScene(dt); return; }
  if (Keys.pressed('pause')) {
    G.paused = true;
    Keys.clear();
    UI.reset();
    Sound.play('click');
    return;
  }
  if (Keys.pressed('back')) {
    G.confirmLeave = true;
    Keys.clear();
    UI.reset();
    Sound.play('click');
    return;
  }
  if (Mouse.click && inRect(Mouse, pauseRect())) {
    Mouse.click = false;
    G.paused = true;
    UI.reset();
    return;
  }
  if (Mouse.click && !G.ending && !(G.finishTimer > 0)) {
    for (let i = 0; i < POWER_UPS.length; i++) {
      if (!inRect(Mouse, powerUpRect(i))) continue;
      Mouse.click = false; // one tap uses exactly one item
      useItem(POWER_UPS[i]);
      break;
    }
  }
  if (G.hitStop > 0) {
    G.hitStop -= dt;
    G.heldHits = Object.assign(G.heldHits || {}, Keys.hit);
    return;
  }
  if (G.heldHits) { Object.assign(Keys.hit, G.heldHits); G.heldHits = null; }
  G.banner -= dt;
  updateEffects(dt);
  if (G.finishTimer > 0) {
    G.finishTimer -= dt;
    if (G.finishTimer <= 0 && !tellWhy()) {
      jumpTo('complete', ['title', 'gallery']);
    }
    return;
  }
  if (G.ending) {
    G.endTimer -= dt;
    if (Math.random() < 0.5) burst(G.cam.x + rand(0, vw), G.cam.y + rand(0, vh), choice(['#fff59a', '#3df5ff', '#9dff8a']), 4, 100);
    if (G.endTimer <= 0) {
      G.ending = false;
      startEnding();
    }
    return;
  }
  G.runTime += dt;
  if (!G.tutorial && !G.umbraFight) {
    const wasNight = isNight();
    Save.dayClock = (Save.dayClock || 0) + dt;
    if (!wasNight && isNight()) wakeNightAnimals();
    if (wasNight && !isNight()) endNightShift();
    if (!Save.nightSeen && isNight() && G.player.onGround && !G.boss) {
      Save.nightSeen = true;
      writeSave();
      G.cine = Object.assign({ type: 'night', t: 0, onDone: null }, SCENES.night);
      Sound.play(G.cine.sound);
      return;
    }
  }
  if (Keys.pressed('item1')) useItem('speed');
  if (Keys.pressed('item2')) useItem('shield');
  if (Keys.pressed('item3')) useItem('star');

  for (const m of G.movers) m.update(dt);
  const p = G.player;
  p.update(dt);
  if (G.screen !== 'play') return;

  /* switches can also be struck in melee */
  const hb = p.hitbox();
  if (hb) {
    for (let tx = Math.floor(hb.x / T); tx <= Math.floor((hb.x + hb.w) / T); tx++) {
      for (let ty = Math.floor(hb.y / T); ty <= Math.floor((hb.y + hb.h) / T); ty++) {
        if (tileAt(tx, ty) === 'S') hitSwitch(tx, ty);
      }
    }
  }

  updateFeatures(dt);
  if (G.screen !== 'play') return;

  /* crumbling and mirage platforms */
  for (const k in G.tileState) {
    const s = G.tileState[k];
    s.t += dt;
    if (s.t > 3.4) delete G.tileState[k];
  }

  /* springs and spikes */
  const x0 = Math.floor(p.x / T), x1 = Math.floor((p.x + p.w) / T);
  const y0 = Math.floor(p.y / T), y1 = Math.floor((p.y + p.h) / T);
  let spiked = false;
  if (!p.under && !p.oops) for (let tx = x0; tx <= x1; tx++) {
    for (let ty = y0; ty <= y1; ty++) {
      const ch = tileAt(tx, ty);
      if (ch === 'j' && p.vy >= 0 && p.y + p.h > ty * T + 6) {
        p.vy = -570;
        p.springing = true;
        p.riding = null;
        p.flaps = 0;
        Sound.play('spring');
        burst(tx * T + 8, ty * T + 10, '#ff8df2', 12);
      } else if (ch === '^' && overlap(p, { x: tx * T + 2, y: ty * T + 8, w: 12, h: 8 })) {
        spiked = true;
      }
    }
  }
  if (spiked && !p.under && !p.oops) {
    if (DevTools.invincible || p.dashTime > 0) {
      if (p.onGround && p.y > (ROWS - 3) * T) p.fallOut();
    } else {
      p.fallOut();
    }
  }
  if (G.screen !== 'play') return;

  for (const s of G.shrines) s.update(dt);
  for (const e of G.enemies) {
    e.update(dt);
    if (e.dead) continue;
    if (Math.abs(e.x - p.x) < vw * 0.6) Save.seen[e.kind] = true;
    if (e.state === 'active' && !p.under && !p.oops && !(p.hide > .5) && overlap(p, e)) {
      if ((p.vy > 40 || p.diving || p.vy > 0 && !p.onGround && p.y + p.h < e.y + e.h * .55) && p.y + p.h < e.y + e.h * 0.75) {      // coming down on it counts, however gently you float
        e.takeHit('stomp', Math.sign(e.x - p.x) || 1);
        p.vy = Keys.is('jump') ? -330 : -250;
        p.diving = false;
        p.flaps = 0;
        p.inv = Math.max(p.inv, 0.2);
      } else if (p.starTime > 0 || p.dashTime > 0 || p.sliding) {
        if (e.hittable()) e.takeHit('attack', p.dir);
      } else if (e.inv <= 0) {
        const move = e.a && { melee: 'slash', kick: 'slash', roar: 'roar' }[e.a.attack];
        if (p.inv <= 0 && move && !e.strike) enemyFX(e, move, e.x + e.w / 2 + e.dir * e.w / 2, e.y + e.h * .5, e.dir, '#171126', e.a.reach || 24);
        p.hurt(e.x);
      }
    }
  }
  G.enemies = G.enemies.filter(e => !e.dead || e.shrine);
  G.enemies = G.enemies.filter(e => !e.dead);

  const boss = G.boss;
  if (boss && !boss.gone) {
    boss.update(dt);
    Save.seen[boss.kind || 'wolf'] = true;
    const core = { x: boss.x + 5, y: boss.y + 4, w: boss.w - 10, h: boss.h - 4 };
    if (boss.state !== 'dazed' && !boss.under && !p.oops && overlap(p, core)) {
      if ((p.vy > 40 || p.diving) && p.y + p.h < boss.y + boss.h * 0.5) {
        const slams = p.form === 'elephant' && !p.diving;           // a tired boss cannot shrug off an elephant
        if (!(p.diving || slams) || !stompOpen(boss)) deflect(boss, p);
        else {
          if (boss.hittable()) { boss.takeHit(slams && !boss.umbra ? 'slam' : 'dive', p.form); if (slams) heavyLanding(p); boss.open = 0; p.vx = (p.x < boss.x + boss.w / 2 - p.w / 2 ? -1 : 1) * 200; }
          p.vy = -350;
        }
        p.diving = false;
        p.flaps = 0;
        p.inv = Math.max(p.inv, 0.6);
      } else if (boss.inv <= 0 && !(boss.umbra && p.attackTime > 0)) {
        p.hurt(boss.x + boss.w / 2);
      }
    }
  }
  if (G.screen !== 'play') return;

  friendTick(dt);
  for (const s of G.shots) s.update(dt);
  G.shots = G.shots.filter(s => !s.dead);
  if (G.screen !== 'play') return;

  for (let i = G.items.length - 1; i >= 0; i--) {
    const it = G.items[i];
    it.t += dt;
    const dx = p.x + p.w / 2 - it.x, dy = p.y + p.h / 2 - it.y;
    const d = Math.hypot(dx, dy);
    if (it.kind === 'coin' && Save.upgrades.magnet && d < 80 && d > 1) {
      it.x += dx / d * 190 * dt;
      it.y += dy / d * 190 * dt;
    }
    if (Math.abs(dx) < p.w / 2 + 8 && Math.abs(dy) < p.h / 2 + 8) {
      if (it.kind === 'coin') {
        const worth = twistNow('coins') ? 3 : 1;
        Save.coins += worth;
        G.coinsEarned += worth;
        Sound.play('coin');
      } else if (it.kind === 'mask') {
        Save.skins.owl = true;
        Save.mask = 'owl';
        writeSave();
        ensureSkin();
        Sound.play('win');
        floatText(it.x, it.y - 18, 'Owl Mask unlocked!', '#ffe08a');
        burst(it.x, it.y, '#d9e9ff', 30, 140);
      } else if (it.kind === 'heart') {
        if (p.hp >= maxHealth()) continue;
        p.hp++;
        Sound.play('heart');
      } else {
        G.starMask |= 1 << G.stageIndex;
        Sound.play('star');
        floatText(it.x, it.y - 12, hollows().length ? 'Hidden star relic!' : 'Star relic!', '#ffe45c');
      }
      burst(it.x, it.y, '#ffe45c', 10);
      G.taken.add(it.id);
      G.items.splice(i, 1);
    }
  }

  updateHazards(dt);
  if (G.screen !== 'play') return;

  if (G.dying) return;
  if (G.portal && !p.oops && overlap(p, G.portal)) {
    usePortal();
    return;
  }

  /* camera */
  /* it looks ahead only as far as you are really moving, and eases into it, so turning round never swings the view */
  G.cam.lead = lerp(G.cam.lead || 0, clamp(p.vx * .42, -110, 110), 1 - Math.pow(.06, dt));
  let tx = p.x + p.w / 2 - vw / 2 + G.cam.lead;
  const foe = G.boss && !G.boss.gone && G.boss.x !== undefined ? G.boss.x + (G.boss.w || 0) / 2 - p.x - p.w / 2 : 9999; if (Math.abs(foe) < 460) tx = p.x + p.w / 2 - vw / 2 + clamp(foe * .5, -vw * .3, vw * .3);      // in a fight, both of you are in the picture
  let ty = p.y + p.h / 2 - vh * 0.58;
  if (!p.onGround && !p.climbing && !p.inWater && p.y + p.h < (SURFACE + 1) * T) ty = clamp(G.cam.y, ty - 26, ty + 58);      // an ordinary hop leaves the view level
  if (Math.abs(foe) < 460) ty = Math.min((SURFACE + 4) * T - vh, p.y - 30);      // in a boss fight the whole floor stays in sight
  G.cam.x = lerp(G.cam.x, tx, 1 - Math.pow(0.012, dt));
  G.cam.y = lerp(G.cam.y, ty, 1 - Math.pow(0.016, dt));
  G.cam.x = clamp(G.cam.x, 0, Math.max(0, G.level.w * T - vw));
  const low = (p.inWater || p.y > (SURFACE + 2) * T ? ROWS : SURFACE + 4) * T; G.cam.low = G.cam.low ? approach(G.cam.low, low, 170 * dt) : low;      // the floor of the view slides, never jumps
  G.cam.y = clamp(G.cam.y, 0, G.cam.low - vh);
}

/* ---------- 7. phones held upright are asked to turn ---------- */
(function () {
  const div = document.createElement('div');
  div.id = 'rotate';
  div.innerHTML = '<div class="ph"></div><p>Turn your device sideways</p><small>Orion\u2019s Odyssey plays in landscape</small>';
  const css = document.createElement('style');
  css.textContent = '#rotate{position:fixed;inset:0;z-index:99999;display:none;flex-direction:column;align-items:center;justify-content:center;background:#120a26;color:#ffcf4d;font:bold 20px "Trebuchet MS",sans-serif;text-align:center;padding:24px;touch-action:none}'
    + '#rotate small{color:#d8d0ee;font-size:13px}#rotate .ph{width:54px;height:96px;border:5px solid #ffcf4d;border-radius:10px;margin-bottom:26px;animation:turn 2s ease-in-out infinite}'
    + '@keyframes turn{0%,20%{transform:rotate(0)}70%,100%{transform:rotate(-90deg)}}';
  document.head.appendChild(css); document.body.appendChild(div);
  const check = () => {
    const tall = DeviceInfo.mobile && window.innerHeight > window.innerWidth;
    div.style.display = tall ? 'flex' : 'none';
    if (tall && G.screen === 'play' && !G.cine) G.paused = true;
  };
  window.addEventListener('resize', check);
  window.addEventListener('orientationchange', () => setTimeout(check, 260));
  setInterval(check, 500);
})();
