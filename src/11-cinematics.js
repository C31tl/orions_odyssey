/* ---------------------------------------------------------------------
   10  CINEMATICS  -  studio logo, opening story, ending, credits
   --------------------------------------------------------------------- */
/* ---------- shared scene helpers ---------- */
function sceneSky(top, bottom, ground, grass) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  fillScreen();
  ctx.fillStyle = ground;
  ctx.fillRect(-OX, 185, VW, H - 185 + OY);
  ctx.fillStyle = grass;
  ctx.fillRect(-OX, 185, VW, 6);
}

function sceneStars(t, color) {
  ctx.fillStyle = color || '#fff';
  for (let i = 0; i < 70; i++) {
    ctx.globalAlpha = 0.25 + 0.7 * Math.abs(Math.sin(t * 1.4 + i));
    ctx.fillRect(hash2(i, 11) * W, hash2(i, 12) * 170, 1.6, 1.6);
  }
  ctx.globalAlpha = 1;
}

function sceneUmbra(x, y, s, t) {
  for (let i = 0; i < 6; i++) {
    const a = t * 0.7 + i;
    ctx.fillStyle = 'rgba(130,20,200,.2)';
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * 7 * s, y - 8 * s + Math.sin(a * 1.3) * 5 * s, (7 + i) * s, 0, Math.PI * 2);
    ctx.fill();
  }
  drawAnimal('wolf', x, y, s, true, t, 'shadow', true);
}

const STORY = [
  { text: 'Long ago, five kingdoms of animals shared one world. Each was watched over by a King who kept the peace.',
    draw(t) {
      sceneSky('#6ec6ff', '#fff0c2', '#8a5a33', '#58c04a');
      drawStar(400, 50, 34, 0, '#fff4a8');
      ['rabbit', 'lion', 'bear', 'penguin', 'scorpion'].forEach((k, i) => {
        const hop = Math.abs(Math.sin(t * 2.2 + i)) * 12;
        drawAnimal(k, 60 + i * 90, 188 - hop, 3, false, t + i, 'free', true);
        drawCrown(70 + i * 90, 140 - hop, 1.8, t + i);
      });
    } },
  { text: 'But beneath the roots of the oldest tree slept Umbra, a beast with no shape of its own... and it was hungry to wear theirs.',
    draw(t) {
      sceneSky('#0b0214', '#3b0b52', '#241234', '#5a2384');
      sceneStars(t, '#c9a0ff');
      ctx.fillStyle = '#180a10';
      ctx.fillRect(210, 30, 60, 160);
      ctx.beginPath();
      ctx.arc(240, 40, 110, 0, Math.PI * 2);
      ctx.fill();
      const rise = easeOut(clamp(t / 4, 0, 1));
      sceneUmbra(240, 260 - rise * 72, 5 + rise * 3, t);
    } },
  { text: 'In a single night its shadow swept the world. One by one, every creature\u2019s eyes turned cold and violet. Even the Kings fell.',
    draw(t) {
      sceneSky('#2a0b3d', '#8a2f6b', '#3f2d1b', '#25672f');
      const wave = t * 85;
      ['bird', 'squirrel', 'cheetah', 'monkey', 'giraffe', 'camel'].forEach((k, i) => {
        const x = 50 + i * 78;
        drawAnimal(k, x, 188, 2.7, false, t + i, x < wave ? 'evil' : 'free', x >= wave);
      });
      const g = ctx.createLinearGradient(wave - 120, 0, wave, 0);
      g.addColorStop(0, 'rgba(120,20,190,.55)');
      g.addColorStop(1, 'rgba(120,20,190,0)');
      ctx.fillStyle = g;
      ctx.fillRect(-OX, -OY, wave + OX, VH);
    } },
  { text: 'In a small village, a boy named Orion watched his best friend, a little lynx named Juniper, turn and run into the dark.',
    draw(t) {
      sceneSky('#1b2150', '#5b4a8f', '#5b432c', '#3f9a4c');
      sceneStars(t);
      ctx.fillStyle = '#7b4f2b';
      ctx.fillRect(40, 122, 100, 64);
      ctx.fillStyle = '#a02c45';
      ctx.beginPath();
      ctx.moveTo(28, 124);
      ctx.lineTo(90, 74);
      ctx.lineTo(152, 124);
      ctx.fill();
      ctx.fillStyle = '#ffd86b';
      ctx.fillRect(62, 140, 24, 22);
      drawSprite(orionSprites.idle, 195, 188, 3, false);
      drawAnimal('lynx', 270 + t * 34, 188, 3, false, t, 'evil', true);
    } },
  { text: 'That night a falling star struck the hill above his home. Its light poured into him, and with it an ancient gift: the power of the Spiritwalker.',
    draw(t) {
      sceneSky('#070b26', '#26306b', '#2f4a2b', '#3f9448');
      sceneStars(t);
      const p = clamp(t / 2.2, 0, 1);
      if (p < 1) {
        const x = lerp(460, 240, p), y = lerp(-20, 150, p * p);
        ctx.strokeStyle = 'rgba(255,240,150,.7)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(x + 90 * (1 - p) + 30, y - 70);
        ctx.lineTo(x, y);
        ctx.stroke();
        drawStar(x, y, 16, t * 3);
      } else {
        const g = clamp(t - 2.2, 0, 1.6);
        ctx.fillStyle = 'rgba(255,240,150,' + (0.55 - g * 0.22) + ')';
        ctx.beginPath();
        ctx.arc(240, 140, 50 + g * 130, 0, Math.PI * 2);
        ctx.fill();
        for (let i = 0; i < 12; i++) {
          const a = t + i * 0.52;
          drawStar(240 + Math.cos(a) * 95, 130 + Math.sin(a) * 58, 6, t);
        }
      }
      drawSprite(orionSprites[p < 1 ? 'idle' : 'jump'], 240, 188 - (p < 1 ? 0 : 24 + Math.sin(t * 2) * 7), 3.4, false);
    } },
  { text: 'A Spiritwalker can daze a possessed animal, step into its spirit, and burn the shadow out from within, borrowing its strength along the way.',
    draw(t) {
      sceneSky('#6ec6ff', '#d9f3ff', '#8a5a33', '#58c04a');
      const c = t % 4.5;
      if (c < 1.3) {
        drawSprite(orionSprites.jump, lerp(110, 290, c / 1.3), 190 - Math.sin(c / 1.3 * Math.PI * 0.62) * 130, 3, false);
        drawAnimal('gorilla', 310, 188, 3.6, true, t, 'evil', true);
      } else if (c < 2.7) {
        drawSprite(orionSprites.idle, 230, 188, 3, false);
        drawAnimal('gorilla', 310, 188, 3.6, true, t, 'free', false, 1, 0.82);
        for (let i = 0; i < 4; i++) drawStar(310 + Math.cos(t * 4 + i * 1.57) * 42, 115 + Math.sin(t * 4 + i * 1.57) * 10, 7, t);
        panel(290, 66, 40, 30, '#2b1b4a');
        text('E', 310, 71, 19, '#fff59a', 'center');
      } else {
        ctx.fillStyle = 'rgba(61,245,255,.3)';
        ctx.beginPath();
        ctx.arc(280, 150, 70 + Math.sin(t * 6) * 8, 0, Math.PI * 2);
        ctx.fill();
        drawAnimal('gorilla', 280, 188, 5, false, t, 'orion', true);
      }
    } },
  { text: 'Grassland, savanna, forest, ice and sand. Five kingdoms to cross. Five Kings to free. And at the end of the road, Umbra itself.',
    draw(t) {
      sceneSky('#173a6b', '#2c78a8', '#1c4f75', '#2c78a8');
      BIOMES.forEach((b, i) => {
        const p = easeOut(clamp(t / 1.2 - i * 0.35, 0, 1));
        ctx.globalAlpha = p;
        const x = 58 + i * 91, y = 110 + Math.sin(t * 1.5 + i) * 7;
        ctx.fillStyle = b.ground;
        ctx.beginPath();
        ctx.ellipse(x, y + 46, 43, 24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = b.top;
        ctx.beginPath();
        ctx.ellipse(x, y + 40, 43, 23, 0, 0, Math.PI * 2);
        ctx.fill();
        drawAnimal(b.king, x, y + 47, 3, false, t + i, 'evil', true);
        drawCrown(x + 10, y, 1.8, t + i);
        ctx.globalAlpha = 1;
      });
    } },
  { text: 'Somewhere out there, Juniper is waiting to come home. Orion laced up his boots. The odyssey had begun.',
    draw(t) {
      sceneSky('#ff8a5c', '#ffe3a3', '#8a5a33', '#58c04a');
      ctx.fillStyle = '#fff4a8';
      ctx.beginPath();
      ctx.arc(360, 185, 92, Math.PI, 0);
      ctx.fill();
      const x = lerp(30, 320, clamp(t / 6.5, 0, 1));
      drawSprite(orionSprites[walkPose(t * 16)], x, 188, 3.2, false);
    } }
];

let story = { i: 0, t: 0 };

function finishStory() {
  Save.storySeen = true;
  writeSave();
  jumpTo('title');
}

/* ---------- ending ---------- */

let ending = { i: 0, t: 0 };

function startEnding() {
  ending = { i: 0, t: 0 };
  jumpTo('ending', ['title']);
}

/* ---------- credits ---------- */
const CREDITS = [
  ['logo', 60, ''], ['A TL Studios Game', 12, '#fff'], ['', 26],
  ['Starring', 10, '#8fd6f5'], ['Orion, the Spiritwalker', 12, '#fff'], ['Juniper, a very good lynx', 12, '#fff'], ['', 22],
  ['The Kings', 10, '#8fd6f5'], ['King Thistlefoot', 11, '#fff'], ['King Aurelion', 11, '#fff'], ['King Oakenpaw', 11, '#fff'], ['Emperor Waddleton', 11, '#fff'], ['King Sandsting', 11, '#fff'], ['', 22],
  ['The Animals', 10, '#8fd6f5'], ['Rabbit, Songbird, Squirrel, Lynx', 10, '#fff'], ['Cheetah, Lion, Elephant, Giraffe', 10, '#fff'], ['Wolf, Owl, Bear, Monkey, Gorilla, Hawk', 10, '#fff'], ['Penguin, Seal, Polar Bear', 10, '#fff'], ['Camel, Scorpion, Snake', 10, '#fff'], ['Fox, Hedgehog, Bat, Hyena', 10, '#fff'], ['and the coveted Golden Sheep', 10, '#ffd23f'], ['', 22],
  ['And Umbra', 10, '#8fd6f5'], ['who waits in the dark', 11, '#fff'], ['', 26],
  ['Game Testing and Review Feedback', 10, '#8fd6f5'], ['AL', 12, '#fff'], ['', 30],
  ['Thank you for playing', 16, '#9dff8a'], ['', 20], ['THE END', 20, '#ffcf4d'], ['', 24], ['\u00a9 2026 TL Studios. All rights reserved.', 9, '#c8bfe6']
];

function drawCredits() {
  const t = G.screenTime;
  ctx.fillStyle = '#070b26';
  fillScreen();
  sceneStars(t);
  let total = 0;
  for (const c of CREDITS) total += c[1] + 7;
  let y = H - Math.min(t * 30, total + H * 0.55);
  for (const [str, size, color] of CREDITS) {
    if (str === 'logo') { if (y > -80 && y < H + OY) ctx.drawImage(nameArt(), W / 2 - 190, y - 8, 380, 74); }
    else if (str && y > -30 && y < H) text(str, W / 2, y, size, color, 'center');
    y += size + 7;
  }
  if (Keys.is('jump')) G.screenTime += STEP * 3;
}

/* =====================================================================
   CUTSCENES  -  short, skippable, shown once per visit
   ===================================================================== */
const SCENES = {
  stampede: { title: 'STAMPEDE!', line: 'The ground is shaking. Jump over the herd!', color: '#ffb347', dur: 8, sound: 'slam' },
  sandstorm: { title: 'SANDSTORM', line: 'The wind will shove you back. Keep your footing.', color: '#ffe0a0', dur: 7, sound: 'whoosh' },
  rockfall: { title: 'ROCKFALL', line: 'The roots are stirring. Never stand still for long.', color: '#c9f7a1', dur: 7, sound: 'slam' },
  blizzard: { title: 'THE LONG COLD', line: 'Warm yourself at campfires before you freeze.', color: '#cdefff', dur: 7, sound: 'whoosh' },
  quicksand: { title: 'HUNGRY SANDS', line: 'You sink slowly at first. Jump out before it swallows you.', color: '#ffd29a', dur: 7, sound: 'thump' },
  night: { title: 'NIGHTFALL', line: 'When the sun sets, the night animals wake.', line2: 'Foxes, hedgehogs, bats, hyenas and owls roam until dawn.', color: '#cfd8ff', dur: 10, sound: 'magic' },
  king: { title: '', line: '', color: '#ffd84a', dur: 7, sound: 'roar' }
};

function playScene(type, onDone, extra) {
  // each cutscene plays once per save file (each king gets his own entrance)
  const id = extra && extra.kind ? type + '-' + extra.kind : type;
  if (!Save.scenes) Save.scenes = {};
  if (Save.scenes[id] || DevTools.invincible || Dev.skip) return false;
  Save.scenes[id] = true;
  writeSave();
  G.cine = Object.assign({ type, t: 0, onDone }, SCENES[type], extra || {});
  Sound.play(G.cine.sound);
  return true;
}

const SKIP_AFTER = 2;

function updateScene(dt) {
  const c = G.cine;
  c.t += dt;
  if (c.type === 'stampede' && Math.floor(c.t * 3) !== Math.floor((c.t - dt) * 3) && c.t < c.dur - 0.6) { Sound.play('thump'); shake(4); }
  const skip = c.t > SKIP_AFTER && (Mouse.click || Keys.pressed('jump') || Keys.pressed('ok') || Keys.pressed('back'));
  if (skip || c.t >= c.dur) {
    Mouse.click = false;
    Keys.clear();
    G.cine = null;
    if (c.onDone) c.onDone();
  }
}

function drawScene() {
  const c = G.cine, t = c.t * 0.65;   // scenery moves at an unhurried pace
  const inOut = Math.min(easeOut(clamp(t / 0.35, 0, 1)), clamp((c.dur - c.t) / 0.5, 0, 1));
  ctx.save();
  ctx.globalAlpha = inOut;
  const base = H - 62;
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  const tones = {
    stampede: ['#3a1638', '#f08a3c'], sandstorm: ['#7a4a2a', '#e8b76a'], rockfall: ['#06181c', '#2c6a50'],
    night: ['#05081f', '#2b2a66'], blizzard: ['#0d1a46', '#8fc6e0'], quicksand: ['#4a2458', '#f4a56a'], king: ['#0d0420', '#5a1670']
  }[c.type];
  sky.addColorStop(0, tones[0]); sky.addColorStop(1, tones[1]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = c.type === 'blizzard' ? '#dff4ff' : 'rgba(30,10,28,.85)';

  if (c.type === 'stampede') {
    disc(ctx, W * .5, base - 12, 58, 58, 'rgba(255,214,130,.85)');
    ctx.fillStyle = '#3a141f'; ctx.fillRect(0, base, W, H - base);
    for (let row = 0; row < 3; row++) {
      const s = .7 + row * .55;
      for (let i = 0; i < 7; i++) {
        const span = W + 220;
        const x = W + 40 + i * (62 + row * 22) + hash2(i, row) * 40 - t * (95 + row * 75);
        const px = ((x % span) + span) % span - 80;
        const y = base - 14 + row * 15 + Math.abs(Math.sin(t * 13 + i + row)) * -5;
        if (x > W + 60) continue;
        ctx.save(); ctx.translate(px, y); ctx.scale(s, s);
        const col = ['#6b2a35', '#431626', '#1e0913'][row];
        disc(ctx, 6, 0, 18, 12, col); disc(ctx, -12, 3, 9, 9, col); disc(ctx, 2, -7, 12, 9, col);
        const g = Math.sin(t * 16 + i) * 5;
        ctx.fillStyle = col; ctx.fillRect(-7 + g, 7, 4, 12); ctx.fillRect(3 - g, 7, 4, 12); ctx.fillRect(16 + g, 7, 4, 12);
        ctx.strokeStyle = '#f2dcc0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-16, -3); ctx.quadraticCurveTo(-25, -4, -22, -11); ctx.stroke();
        ctx.fillStyle = '#ff2bd6'; ctx.fillRect(-16, 0, 2, 2);
        ctx.restore();
      }
      for (let i = 0; i < 12; i++) {
        const x = ((i * 71 - t * (60 + row * 60)) % (W + 80) + W + 80) % (W + 80) - 40;
        disc(ctx, x, base + 6 + row * 14, 20 + hash2(i, row) * 18, 8 + hash2(row, i) * 7, 'rgba(240,180,110,.28)');
      }
    }
  } else if (c.type === 'sandstorm' || c.type === 'blizzard') {
    ctx.fillStyle = c.type === 'blizzard' ? '#bfe4f8' : '#8a5430';
    ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = 0; x <= W + 8; x += 8) ctx.lineTo(x, base + Math.sin(x * .02) * 14);
    ctx.lineTo(W, H); ctx.fill();
    drawSprite(orionSprites.idle, W * .3, base + Math.sin(W * .3 * .02) * 14 + 2, 2, false);
    const wall = W - t * W * .42;
    for (let i = 0; i < 110; i++) {
      const x = ((hash2(i, 1) * W - t * (200 + hash2(i, 2) * 240)) % W + W) % W;
      ctx.fillStyle = c.type === 'blizzard' ? 'rgba(255,255,255,.8)' : 'rgba(255,224,165,.65)';
      ctx.fillRect(x, hash2(i, 3) * H, c.type === 'blizzard' ? 3 : 11, c.type === 'blizzard' ? 2 : 1);
    }
    for (let i = 0; i < 16; i++) disc(ctx, wall + 60 + hash2(i, 4) * 80, i * H / 15, 55, 30, c.type === 'blizzard' ? 'rgba(225,245,255,.3)' : 'rgba(208,150,80,.38)');
  } else if (c.type === 'rockfall') {
    for (let i = 0; i < 12; i++) pine(ctx, i * W / 11, base + 14, 90 + hash2(i, 6) * 70, '#0c2a25');
    ctx.fillStyle = '#0a201d'; ctx.fillRect(0, base, W, H - base);
    drawSprite(orionSprites.jump, W * .34, base + 1, 2, false);
    for (let i = 0; i < 11; i++) {
      const k = (t * (.55 + hash2(i, 7) * .5) + hash2(i, 8)) % 1;
      const x = hash2(i, 9) * W, y = -20 + k * k * (base + 30), r = 6 + hash2(i, 10) * 11;
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * 3 + i);
      poly(ctx, [[-r, -r * .4], [-r * .2, -r], [r * .8, -r * .6], [r, r * .4], [r * .1, r], [-r * .8, r * .6]], '#8d8a7c');
      poly(ctx, [[-r * .2, -r], [r * .8, -r * .6], [0, 0]], '#bdb9a4');
      ctx.restore();
    }
  } else if (c.type === 'night') {
    const set = easeInOut(clamp(t / 3, 0, 1));
    const glow = ctx.createLinearGradient(0, base - 90, 0, base);
    glow.addColorStop(0, 'rgba(255,120,80,0)'); glow.addColorStop(1, 'rgba(255,120,80,' + .8 * (1 - set) + ')');
    ctx.fillStyle = glow; ctx.fillRect(0, base - 90, W, 90);
    for (let i = 0; i < 60; i++) {
      ctx.globalAlpha = inOut * set * (.3 + .7 * Math.abs(Math.sin(t * 1.5 + i)));
      ctx.fillStyle = '#fff'; ctx.fillRect(hash2(i, 91) * W, 30 + hash2(i, 92) * 130, 1.5, 1.5);
    }
    ctx.globalAlpha = inOut;
    disc(ctx, W * .2, lerp(base - 80, base + 40, set), 24, 24, '#ffb457');
    disc(ctx, W * .76, lerp(base + 30, 82, set), 22, 22, '#eef3ff');
    disc(ctx, W * .76 - 7, lerp(base + 30, 82, set) - 4, 5, 4, '#cbd6ee');
    ctx.fillStyle = '#0b0a24';
    ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = 0; x <= W + 8; x += 8) ctx.lineTo(x, base - 8 + Math.sin(x * .025) * 8);
    ctx.lineTo(W, H); ctx.fill();
    ['fox', 'hedgehog', 'bat', 'hyena', 'owl'].forEach((k, i) => {
      const q = easeOut(clamp((t - 1.2 - i * .6) / .6, 0, 1));
      if (!q) return;
      const x = W * (.14 + i * .18), y = k === 'bat' ? base - 48 + Math.sin(t * 4) * 6 : base + 2;
      ctx.globalAlpha = inOut * q;
      disc(ctx, x, y - 16, 30, 24, 'rgba(180,190,255,.16)');
      drawAnimal(k, x, y, 2.4, i > 1, t, 'free', k === 'bat');
      text(ANIMALS[k].name, x, base + 8, 9, '#cfd8ff', 'center');
    });
    ctx.globalAlpha = inOut;
  } else if (c.type === 'quicksand') {
    disc(ctx, W * .72, 76, 30, 30, '#ffe0a8');
    ctx.fillStyle = '#c8894c'; ctx.fillRect(0, base, W, H - base);
    for (let r = 7; r > 0; r--) disc(ctx, W / 2, base + 24, r * 22 + Math.sin(t * 3 + r) * 3, r * 5, r % 2 ? '#a86c38' : '#d69c5a');
    drawAnimal('camel', W / 2, base + 24 + t * 2, 3, false, t, 'free', false);
  } else if (c.type === 'king') {
    for (let i = 0; i < 46; i++) {
      const a = i / 46 * TAU + t * .12;
      poly(ctx, [[W / 2, H / 2], [W / 2 + Math.cos(a) * W, H / 2 + Math.sin(a) * W], [W / 2 + Math.cos(a + .05) * W, H / 2 + Math.sin(a + .05) * W]], 'rgba(200,110,255,.07)');
    }
    const rise = easeOut(clamp(t / 1.1, 0, 1));
    disc(ctx, W / 2, base + 4, 90, 14, 'rgba(0,0,0,.4)');
    drawAnimal(c.kind, W / 2, base + (1 - rise) * 110, 7, false, t, 'evil', false);
    if (rise > .9) drawCrown(W / 2 + 10, base - 118, 4, t);
  }

  // letterbox and caption
  const bar = 30 * inOut;
  ctx.fillStyle = '#05020c'; ctx.fillRect(0, 0, W, bar); ctx.fillRect(0, H - bar - 12, W, bar + 12);
  const pop = easeOut(clamp((c.t - 0.6) / 0.7, 0, 1));
  ctx.globalAlpha = inOut * pop;
  text(c.title, W / 2, 38 + (1 - pop) * 10, 24, c.color, 'center');
  text(c.line, W / 2, H - (c.line2 ? 39 : 36), c.line2 ? 9 : 10, '#fff', 'center');
  if (c.line2) text(c.line2, W / 2, H - 24, 9, '#cfd8ff', 'center');
  if (c.t > SKIP_AFTER) text(DeviceInfo.mobile ? 'Tap to skip' : 'SPACE to skip', W - 8, 7, 8, '#a89fc4', 'right');
  ctx.restore();
}

function playOpeningScene() {
  if (G.tutorial) return;
  if (G.umbraFight) return;
  if (G.boss && G.boss.king) return;                       // a king is met at the door of his own hall
  if (G.biome.key === 'ice') playScene('blizzard');
  else if (G.biome.key === 'desert') playScene('quicksand');
}

/* =====================================================================
   TL STUDIOS INTRO  -  a falling star draws the Orion constellation and
   lights the studio crest
   ===================================================================== */
const STARS_ORION = [[-52, -44], [34, -50], [-10, -6], [3, -2], [16, 2], [-38, 46], [48, 40], [-6, -66]];

const LINKS_ORION = [[0, 7], [7, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6]];

function fourPoint(x, y, r, color) {
  poly(ctx, [[x, y - r], [x + r * .22, y - r * .22], [x + r, y], [x + r * .22, y + r * .22], [x, y + r], [x - r * .22, y + r * .22], [x - r, y], [x - r * .22, y - r * .22]], color);
}

function drawCrest(cx, cy, s, glow, t) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  const halo = ctx.createRadialGradient(0, 0, 10, 0, 0, 90);
  halo.addColorStop(0, 'rgba(120,110,255,' + .5 * glow + ')'); halo.addColorStop(1, 'rgba(120,110,255,0)');
  ctx.fillStyle = halo; ctx.fillRect(-90, -90, 180, 180);
  const gold = ctx.createLinearGradient(-44, -44, 44, 44);
  gold.addColorStop(0, '#fff2b8'); gold.addColorStop(.5, '#ffbe3d'); gold.addColorStop(1, '#c56a1c');
  disc(ctx, 0, 0, 46, 46, gold);
  const night = ctx.createLinearGradient(0, -40, 0, 40);
  night.addColorStop(0, '#120a34'); night.addColorStop(1, '#3b2070');
  disc(ctx, 0, 0, 41, 41, night);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 41, 0, TAU); ctx.clip();
  for (let i = 0; i < 16; i++) fourPoint(hash2(i, 61) * 80 - 40, hash2(i, 62) * 50 - 40, 1 + hash2(i, 63), 'rgba(255,255,255,.7)');
  poly(ctx, [[-44, 26], [-20, 14], [4, 25], [22, 17], [44, 28], [44, 44], [-44, 44]], '#251256');
  poly(ctx, [[-44, 36], [-8, 25], [20, 35], [44, 33], [44, 44], [-44, 44]], '#0c0524');
  ctx.restore();
  ctx.font = '900 38px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 4; ctx.strokeStyle = '#12062c'; ctx.strokeText('TL', 0, -4);
  ctx.fillStyle = gold; ctx.fillText('TL', 0, -4);
  fourPoint(31, -33, 11 + Math.sin(t * 4) * 1.5, '#ffffff');
  ctx.restore();
}

function drawLogo() {
  const t = G.screenTime;
  const sky = ctx.createLinearGradient(0, -OY, 0, H + OY);
  sky.addColorStop(0, '#03010c'); sky.addColorStop(.6, '#160c3c'); sky.addColorStop(1, '#4a2568');
  ctx.fillStyle = sky; fillScreen();
  for (let i = 0; i < 120; i++) {
    ctx.globalAlpha = .2 + .7 * Math.abs(Math.sin(G.time * (.5 + hash2(i, 65)) + i));
    ctx.fillStyle = i % 9 ? '#fff' : '#ffdf9a';
    ctx.fillRect(hash2(i, 66) * VW - OX, hash2(i, 67) * 215 - OY, i % 13 ? 1 : 2, i % 13 ? 1 : 2);
  }
  ctx.globalAlpha = 1;
  // the hill where Orion's story begins
  ctx.fillStyle = '#0a0520';
  ctx.beginPath(); ctx.moveTo(-OX, H + OY);
  const brow = x => { const q = Math.exp(-Math.pow(Math.max(0, Math.abs(x - 84) - 36) / 70, 2)); return 246 - q * 33 + Math.sin(x * .03) * 4 * (1 - q); };      // level on top, where the two of them stand
  for (let x = -OX; x <= W + OX + 4; x += 4) ctx.lineTo(x, brow(x));
  ctx.lineTo(W + OX, H + OY); ctx.fill();
  drawSprite(orionSprites.idle, 72, 214, 1.4, false);
  drawJuniper(98, 214, 1.2, true, G.time, 'free', false);
  ctx.fillStyle = '#0a0520'; for (let i = 0; i < 46; i++) { const x = 26 + i * 2.6 + hash2(i, 91) * 2, h = 1.5 + hash2(i, 92) * 2.6, y = brow(x) + 1; ctx.beginPath(); ctx.moveTo(x - .8, y); ctx.lineTo(x + (hash2(i, 93) - .5) * 2.4, y - h); ctx.lineTo(x + .8, y); ctx.fill(); }      // grass about their feet

  if (!G.logoStarted) {
    drawCrest(W / 2, 108, 1, .5 + .2 * Math.sin(G.time * 2), G.time);
    text(DeviceInfo.mobile ? 'Tap to begin' : 'Click or press any key to begin', W / 2, 188, 11, 'rgba(255,255,255,' + (0.6 + 0.4 * Math.sin(G.time * 3)) + ')', 'center');
    if (Mouse.click || Object.keys(Keys.hit).length) {
      Mouse.click = false; Keys.clear();
      G.logoStarted = true; G.screenTime = 0;
      Sound.unlock();
      setTimeout(() => Sound.play('logo'), 120);
    }
    return;
  }
  // constellation
  const fade = 1 - clamp((t - 2.5) / 0.7, 0, 1);
  const at = i => [W / 2 + STARS_ORION[i][0] * 1.35, 118 + STARS_ORION[i][1] * 1.35];
  ctx.strokeStyle = 'rgba(170,200,255,' + .75 * fade + ')'; ctx.lineWidth = 1;
  LINKS_ORION.forEach(([a, b], i) => {
    const k = clamp((t - .4 - i * .17) / .3, 0, 1);
    if (!k) return;
    const [x1, y1] = at(a), [x2, y2] = at(b);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(lerp(x1, x2, k), lerp(y1, y2, k)); ctx.stroke();
  });
  ctx.globalAlpha = fade;
  STARS_ORION.forEach((_, i) => {
    const k = clamp((t - .2 - i * .15) / .3, 0, 1);
    if (k) fourPoint(...at(i), 6 * k + Math.sin(G.time * 5 + i), '#fff');
  });
  ctx.globalAlpha = 1;
  // the falling star
  if (t > 1.8 && t < 2.6) {
    const k = easeInOut((t - 1.8) / .8), x = lerp(W + 40, W / 2, k), y = lerp(-40, 100, k);
    const trail = ctx.createLinearGradient(x, y, x + 110, y - 66);
    trail.addColorStop(0, 'rgba(255,240,180,.95)'); trail.addColorStop(1, 'rgba(255,240,180,0)');
    ctx.strokeStyle = trail; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 110, y - 66); ctx.stroke();
    fourPoint(x, y, 12, '#fff');
  }
  if (t > 2.6) {
    const k = easeOut(clamp((t - 2.6) / .7, 0, 1));
    drawCrest(W / 2, lerp(100, 90, k), .5 + .6 * k, k, G.time);
    for (let i = 0; i < 28; i++) {
      const a = i / 28 * TAU, r = 50 + (t - 2.6) * (70 + hash2(i, 68) * 70);
      ctx.globalAlpha = clamp(1 - (t - 2.6) / 1.2, 0, 1);
      fourPoint(W / 2 + Math.cos(a) * r, 100 + Math.sin(a) * r * .7, 3, i % 2 ? '#ffd45c' : '#9fd8ff');
    }
    ctx.globalAlpha = 1;
    const word = 'TL STUDIOS';
    ctx.font = 'bold 26px Georgia, "Times New Roman", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (let i = 0; i < word.length; i++) {
      const q = easeOut(clamp((t - 3 - i * .06) / .35, 0, 1));
      ctx.globalAlpha = q; ctx.fillStyle = '#fff4cf';
      ctx.fillText(word[i], W / 2 - 99 + i * 22, 150 + (1 - q) * 12);
    }
    ctx.globalAlpha = clamp((t - 3.8) / .5, 0, 1);
    ctx.fillStyle = '#ffbe3d'; ctx.fillRect(W / 2 - 108, 184, 216, 1);
    text('presents an Orion\u2019s Odyssey', W / 2, 192, 9, '#d8ccff', 'center');
    ctx.globalAlpha = 1;
    if (t < 2.9) { ctx.fillStyle = 'rgba(255,250,230,' + (2.9 - t) * 2 + ')'; fillScreen(); }
  }
  if (t > 6 || (t > 0.5 && (Mouse.click || Keys.pressed('ok') || Keys.pressed('jump') || Keys.pressed('back')))) {
    Mouse.click = false; Keys.clear();
    Sound.stopLogo();
    if (Save.storySeen) { jumpTo('title'); }
    else startStory();
  }
}

/* ---------- 2. bosses: only an animal's attack hurts them; health follows difficulty ---------- */
const BOSS_HEALTH = { story: .6, normal: 1, hard: 1.7 };
