/* =====================================================================
   NEW LEVEL MECHANICS  -  lantern checkpoints, updrafts, spike traps,
   moon bridges, and the stage pieces built around them
   ===================================================================== */
const SINK_HOLD = 1.3;   // seconds of slow sinking before quicksand lets go

const TRAP_PERIOD = 2.6;

function trapState(tx) {
  const k = ((G.time + (tx >> 1) * 0.22) % TRAP_PERIOD) / TRAP_PERIOD;
  return k < 0.5 ? 'down' : k < 0.66 ? 'warn' : 'up';
}

const CHECKPOINT_CHUNK = [
  '            ',
  '            ',
  '            ',
  '            ',
  '            ',
  '            ',
  '     K      ',
  '############',
  '############',
  '############',
  '############'
];

const MOON_CHUNK = { shrine: 'owl', hint: 'Faint bridges sleep here. An owl, out only at night, can wake them.', rows: [
  '                                  ',
  '              ooo  W  ooo         ',
  '             nnnnnnnnnnnnn        ',
  '                                  ',
  '         nnn               nnn    ',
  '                                  ',
  '    R                           e ',
  '##################################',
  '##################################',
  '##################################',
  '##################################'] };

function updateFeatures(dt) {
  const p = G.player;
  if (G.moonFx) G.moonFx.t += dt;
  const midX = Math.floor((p.x + p.w / 2) / T);
  const inWind = tileAt(midX, Math.floor((p.y + p.h / 2) / T)) === 'u' || tileAt(midX, Math.floor((p.y + p.h - 1) / T)) === 'u';
  p.inWind = inWind;
  if (inWind && !p.diving) {
    p.vy = approach(p.vy, -235, 2100 * dt);
    p.riding = null;
    p.dashReady = true;
    if (Math.random() < 0.3) burst(p.x + rand(0, p.w), p.y + p.h, '#eafcff', 1, 30);
  }
  for (let tx = Math.floor(p.x / T); tx <= Math.floor((p.x + p.w) / T); tx++) {
    for (let ty = Math.floor(p.y / T); ty <= Math.floor((p.y + p.h) / T); ty++) {
      if (tileAt(tx, ty) === 'T' && trapState(tx) === 'up' && overlap(p, { x: tx * T + 2, y: ty * T + 6, w: 12, h: 10 })) {
        p.spikeHurt(tx * T + 8);
      }
    }
  }
  updateMechanisms(dt);
  for (const k of G.checkpoints) {
    if (!k.lit && Math.abs(p.x + p.w / 2 - k.x) < 14 && p.y + p.h < k.y + 48) {
      k.lit = true;
      G.respawnAt = { x: k.x - 5, y: k.y };
      Sound.play('heart');
      burst(k.x, k.y - 24, '#ffe08a', 24, 110);
      floatText(k.x, k.y - 44, 'Checkpoint!', '#ffe08a');
    }
  }
}

// the two colours overlap for a moment, so there is always time to hop across
function beatLeft(ch) { const u = (G.time + (ch === '1' ? 0 : BEAT)) % (BEAT * 2); return BEAT + BEAT_OVERLAP - u; }

function beatOn(ch) { return beatLeft(ch) > 0; }

const BEAT = 2, BEAT_OVERLAP = 0.8;

function updateMechanisms(dt) {
  const p = G.player;
  // conveyor belts carry whoever stands on them
  if (p.onGround) {
    const under = tileAt(Math.floor((p.x + p.w / 2) / T), Math.floor((p.y + p.h + 2) / T));
    if (under === '<' || under === '>') {
      const push = (under === '>' ? 58 : -58) * dt;
      if (!boxHitsSolid(p.x + push, p.y, p.w, p.h)) p.x += push;
    }
  }
  for (const o of G.orbs) {
    o.wait -= dt;
    if (o.wait <= 0 && overlap(p, { x: o.x - 8, y: o.y - 8, w: 16, h: 16 })) {
      o.wait = 2;
      p.vy = -350;
      p.springing = true;
      p.diving = false;
      p.flaps = 0;
      p.airJump = true;
      p.dashReady = true;
      if (p.form === 'owl') p.owlLiftEnergy = OWL.energy;
      Sound.play('magic');
      burst(o.x, o.y, '#9ff3ff', 16, 120);
    }
  }
  for (const c of G.icicles) {
    c.t += dt;
    if (c.state === 'hang') {
      if (Math.abs(p.x + p.w / 2 - c.x) < 30 && p.y > c.y && p.y - c.y < 130) { c.state = 'shake'; c.t = 0; }
    } else if (c.state === 'shake') {
      if (c.t > 0.55) { c.state = 'fall'; c.vy = 40; }
    } else if (c.state === 'fall') {
      c.vy = Math.min(380, c.vy + 700 * dt);
      c.y += c.vy * dt;
      if (overlap(p, { x: c.x - 4, y: c.y, w: 8, h: 14 })) p.hurt(c.x);
      if (isSolidTile(tileAt(Math.floor(c.x / T), Math.floor((c.y + 14) / T))) || c.y > ROWS * T) {
        burst(c.x, c.y + 10, '#dff6ff', 10, 70);
        c.state = 'gone'; c.t = 0;
      }
    } else if (c.t > 3) { c.state = 'hang'; c.y = c.home; c.t = 0; }
  }
}

function drawMechanisms(t) {
  for (const o of G.orbs) {
    const y = o.y + Math.sin(t * 3 + o.x) * 2, ready = o.wait <= 0;
    ctx.globalAlpha = ready ? 1 : 0.25;
    const g = ctx.createRadialGradient(o.x, y, 2, o.x, y, 17);
    g.addColorStop(0, 'rgba(170,250,255,.8)'); g.addColorStop(1, 'rgba(170,250,255,0)');
    ctx.fillStyle = g; ctx.fillRect(o.x - 17, y - 17, 34, 34);
    disc(ctx, o.x, y, 6, 6, '#3fc6e8');
    fourPoint(o.x, y, 6 + Math.sin(t * 6), '#ffffff');
    ctx.globalAlpha = 1;
  }
  const ice = G.biome.key === 'ice';
  for (const c of G.icicles) {
    if (c.state === 'gone') continue;
    const x = c.x + (c.state === 'shake' ? Math.sin(t * 60) * 1.5 : 0);
    // nothing hangs in thin air: draw the shelf it grows from
    const tx = Math.floor(c.x / T), ty = Math.floor((c.home - 2) / T);
    if (!isSolidTile(tileAt(tx, ty))) { ctx.fillStyle = ice ? '#9fd0ee' : '#8a7660'; ctx.fillRect(c.x - 11, c.home - 6, 22, 6); ctx.fillStyle = ice ? '#eaf8ff' : '#b9a58c'; ctx.fillRect(c.x - 11, c.home - 7, 22, 2); }
    poly(ctx, [[x - 6, c.y], [x + 6, c.y], [x, c.y + 16]], ice ? '#bfeaff' : '#b9a58c');
    poly(ctx, [[x + 1, c.y], [x + 6, c.y], [x, c.y + 16]], ice ? '#6fb4dc' : '#7d6a58');
  }
}

function drawSandLip() {
  const p = G.player;
  if (!p.quicksandSinking) return;
  const tx = Math.floor((p.x + p.w / 2) / T);
  let ty = Math.floor((p.y + p.h - 2) / T);
  if (tileAt(tx, ty) !== 'q') return;
  while (tileAt(tx, ty - 1) === 'q') ty--;
  const top = ty * T + 1, depth = p.y + p.h - top + 3;
  if (depth <= 0) return;
  ctx.fillStyle = 'rgba(190,130,70,.95)';
  ctx.fillRect(p.x - 4, top, p.w + 8, Math.min(depth, p.h + 4));
  ctx.fillStyle = '#e8bd7c';
  for (let i = 0; i < 4; i++) ctx.fillRect(p.x - 6 + i * ((p.w + 8) / 3), top - 1 + Math.sin(G.time * 6 + i), 4, 2);
}

function drawMaskItem(x, y, t) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, 20);
  g.addColorStop(0, 'rgba(255,230,150,.85)'); g.addColorStop(1, 'rgba(255,230,150,0)');
  ctx.fillStyle = g; ctx.fillRect(x - 20, y - 20, 40, 40);
  poly(ctx, [[x - 9, y - 9], [x - 3, y - 5], [x + 3, y - 5], [x + 9, y - 9], [x + 8, y + 3], [x, y + 8], [x - 8, y + 3]], '#6b4327');
  disc(ctx, x - 3.5, y, 3.5, 3.5, '#fff0d4'); disc(ctx, x + 3.5, y, 3.5, 3.5, '#fff0d4');
  disc(ctx, x - 3.5, y, 2, 2, '#ffb52e'); disc(ctx, x + 3.5, y, 2, 2, '#ffb52e');
  poly(ctx, [[x - 1.5, y + 2], [x + 1.5, y + 2], [x, y + 6]], '#e89a22');
  fourPoint(x + 10, y - 9, 3 + Math.sin(t * 5), '#fff');
}

function drawCheckpoints(t) {
  for (const k of G.checkpoints) {
    ctx.fillStyle = '#3b2a22'; ctx.fillRect(k.x - 2, k.y - 30, 3, 30); ctx.fillRect(k.x - 2, k.y - 31, 11, 3);
    const ly = k.y - 24 + (k.lit ? Math.sin(t * 2) : 0);
    if (k.lit) {
      const g = ctx.createRadialGradient(k.x + 8, ly, 2, k.x + 8, ly, 30);
      g.addColorStop(0, 'rgba(255,220,130,.6)'); g.addColorStop(1, 'rgba(255,220,130,0)');
      ctx.fillStyle = g; ctx.fillRect(k.x - 22, ly - 30, 60, 60);
    }
    ctx.fillStyle = '#2b2034'; ctx.fillRect(k.x + 4, ly - 6, 9, 12);
    ctx.fillStyle = k.lit ? '#ffe08a' : '#7d86a8'; ctx.fillRect(k.x + 6, ly - 4, 5, 8);
  }
}

/* hazards and helpers are drawn from the same materials as the land around them */
function hazardLook(key) {
  return {
    grass:   { base: '#2f5a2c', stem: '#3f7a35', tip: '#ff6a5c', soil: '#6b4a2c', cap: '#b98150', shade: '#8a5a34', spot: '#f3e3bd' },
    savanna: { base: '#6e4a22', stem: '#94682f', tip: '#f4dfae', soil: '#8d5a26', cap: '#d9a24a', shade: '#a8742c', spot: '#ffe9b0' },
    forest:  { base: '#2a2118', stem: '#4c3a28', tip: '#ff6a5c', soil: '#3f2d1b', cap: '#6d7fb8', shade: '#48557f', spot: '#cfe8ff' },
    ice:     { base: '#6fa6cc', stem: '#a9d8f2', tip: '#ffffff', soil: '#8fbcdc', cap: '#eef9ff', shade: '#a9cde6', spot: '#ffffff' },
    desert:  { base: '#47663c', stem: '#648a4c', tip: '#f6e8bd', soil: '#a9704a', cap: '#c9925e', shade: '#97653f', spot: '#f1d3a0' }
  }[key] || { base: '#1d0830', stem: '#4a1a6e', tip: '#d9a6ff', soil: '#2c0c44', cap: '#7b32a8', shade: '#4e1268', spot: '#e9b3ff' };
}

/* Every hazard is the same sign in local dress: curved points, a dark outline and a pale bite at the end.
   What they are made of belongs to the land: briar, acacia, splintered root, ice, devil's claw. */
const BARBS = {
  grass:   { line: '#24101c', body: '#7a3350', lit: '#a9506e', tip: '#f6e7c0', cane: '#4d2035' },
  savanna: { line: '#3a1f0e', body: '#d9bd84', lit: '#f3e2b4', tip: '#fffbe8', cane: '#6a4122' },
  forest:  { line: '#150d08', body: '#7b5233', lit: '#a97a4c', tip: '#f7e3b2', cane: '#3c2616' },
  ice:     { line: '#1d4c84', body: '#7cc4ee', lit: '#c9ecff', tip: '#ffffff', cane: '#4a90c6' },
  desert:  { line: '#2e1410', body: '#8f4a30', lit: '#c4774a', tip: '#ffeec4', cane: '#5c2c1c' },
  dark:    { line: '#0d0416', body: '#5a2386', lit: '#8a45bd', tip: '#f0c9ff', cane: '#2c0c44' }
};

function barb(x, y, tall, lean, w, c, straight) {        // one curved point, outlined, lit from the left
  const tx = x + lean, ty = y - tall, bend = straight ? .5 : .12;
  const shape = (g, up) => { ctx.beginPath(); ctx.moveTo(x - w - g, y); ctx.quadraticCurveTo(x - w * .7 - g + lean * bend, y - tall * .6, tx, ty - up); ctx.quadraticCurveTo(x + w * .9 + g + lean * bend, y - tall * .45, x + w + g, y); ctx.closePath(); ctx.fill(); };
  ctx.fillStyle = c.line; shape(1.1, 2.2);
  ctx.fillStyle = c.body; shape(0, 0);
  ctx.fillStyle = c.lit; ctx.beginPath(); ctx.moveTo(x - w * .8, y); ctx.quadraticCurveTo(x - w * .6 + lean * bend, y - tall * .6, tx, ty); ctx.quadraticCurveTo(x - w * .1 + lean * bend, y - tall * .5, x - w * .15, y); ctx.fill();
  const k = .36, px = lerp(x, tx, 1 - k * .62), py = y - tall * (1 - k);
  poly(ctx, [[px - w * .42, py], [tx, ty], [px + w * .42, py]], c.tip);
}

function drawThorns(key, x, y, h, seed) {
  const c = BARBS[key] || BARBS.dark, k = h / 11, j = i => hash2(seed, i) - .5;
  disc(ctx, x + 8, y, 8.5, 2 * k, c.line);                // bare earth under them
  if (key === 'grass' || key === 'forest' || !BARBS[key]) {   // canes or roots looping along the ground
    ctx.lineCap = 'round';
    for (const [w, col] of [[4, c.line], [2, c.cane]]) {
      ctx.strokeStyle = col; ctx.lineWidth = w * Math.max(.5, k);
      ctx.beginPath(); ctx.moveTo(x, y - 1); ctx.quadraticCurveTo(x + 4, y - (5 + j(9) * 3) * k, x + 8, y - 1.5); ctx.quadraticCurveTo(x + 12, y - (4 + j(8) * 3) * k, x + 16, y - 1); ctx.stroke();
    }
  }
  if (key === 'desert') {                                 // devil's claw: hooks crossing over one another
    for (const [dx, lean, t, w] of [[3.4, 5, 9.5, 2.4], [12.6, -5, 9.5, 2.4], [8, seed % 2 ? 2 : -2, 14, 3]]) barb(x + dx, y, (t + j(dx) * 2) * k, lean, w, c);
    return;
  }
  /* two big points and a small one to a tile: few enough to count, so they never read as grass */
  const straight = key === 'ice' || key === 'savanna', bend = key === 'ice' ? 1.2 : key === 'savanna' ? 2.6 : 4.4, tallFirst = seed % 2;
  barb(x + 8, y, (7 + j(1) * 2) * k, j(2) * 3, 2, c, straight);
  barb(x + 4.2, y, ((tallFirst ? 14 : 11) + j(3) * 2) * k, -bend * (.7 + hash2(seed, 6) * .5), 3, c, straight);
  barb(x + 11.8, y, ((tallFirst ? 11 : 14) + j(4) * 2) * k, bend * (.7 + hash2(seed, 7) * .5), 3, c, straight);
}

function drawBouncer(key, x, y, t, seed) {   // a springy mushroom
  const hz = hazardLook(key), breathe = Math.sin(t * 3 + seed) * .6;
  poly(ctx, [[x + 5, y + T], [x + 6, y + 9], [x + 10, y + 9], [x + 11, y + T]], hz.spot);
  disc(ctx, x + 8, y + 9.5, 8.5, 2.2, hz.shade);
  ctx.fillStyle = hz.cap; ctx.beginPath(); ctx.ellipse(x + 8, y + 9.5, 9, 6.5 + breathe, 0, Math.PI, TAU); ctx.fill();
  disc(ctx, x + 5, y + 6, 1.8, 1.3, hz.spot); disc(ctx, x + 11, y + 5.5, 1.4, 1, hz.spot); disc(ctx, x + 8.5, y + 4, 1, .8, hz.spot);
}

function drawCurrent(d, x, y, tx, t) {
  const key = G.biome.key, hz = hazardLook(key);
  if (key === 'ice' || key === 'desert') {   // a running stream of slush or sand
    ctx.fillStyle = key === 'ice' ? '#4f93c4' : '#c28a4e'; ctx.fillRect(x, y, T, T);
    ctx.fillStyle = key === 'ice' ? '#d9f4ff' : '#f3cf8c';
    for (let i = 0; i < 4; i++) {
      const k = (((t * 34 * d + hash2(tx, i) * T) % T) + T) % T;
      ctx.fillRect(x + k, y + 1 + i * 4, Math.min(5 - i, T - k), 1.5);
    }
    ctx.fillRect(x, y, T, 1);
  } else {                                   // rolling logs
    ctx.fillStyle = hz.soil; ctx.fillRect(x, y, T, T);
    for (const cx of [x + 4, x + 12]) {
      disc(ctx, cx, y + 4.5, 4.4, 4.4, '#5c3b22'); disc(ctx, cx, y + 4.5, 3.2, 3.2, '#c99b66');
      const a = t * 7 * d;
      ctx.strokeStyle = '#7a5232'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(cx - Math.cos(a) * 3, y + 4.5 - Math.sin(a) * 3); ctx.lineTo(cx + Math.cos(a) * 3, y + 4.5 + Math.sin(a) * 3); ctx.stroke();
    }
    const k = (((t * 40 * d + tx * 11) % T) + T) % T;
    disc(ctx, x + k, y + .5, 2, 1, key === 'savanna' ? '#f4dfae' : '#9fd06a');
  }
}

function drawFeatureTile(ch, tx, ty, t) {
  const x = tx * T, y = ty * T;
  if (ch === 'u') {
    if (ty >= SURFACE && tileAt(tx, ty + 1) !== 'u') {   // the air comes out of a rock chimney
      ctx.fillStyle = '#5a4a44'; ctx.fillRect(x, y + 8, T, T * 4);
      ctx.fillStyle = '#8a766a'; ctx.fillRect(x, y + 8, T, 4);
      ctx.fillStyle = '#1c1416'; ctx.fillRect(x + 3, y + 9, 3, 3); ctx.fillRect(x + 10, y + 9, 3, 3);
      disc(ctx, x + 8, y + 5 - (t * 14 + tx * 5) % 6, 3, 2, 'rgba(235,252,255,.45)');
    }
    ctx.fillStyle = 'rgba(200,245,255,.10)'; ctx.fillRect(x, y, T, T);
    ctx.fillStyle = 'rgba(235,252,255,.75)';
    for (let i = 0; i < 2; i++) {
      const k = (t * (1.3 + i * .4) + hash2(tx * 3 + i, ty)) % 1;
      ctx.fillRect(x + 2 + hash2(tx, i + 7) * 11 + Math.sin(t * 4 + ty + i) * 2, y + T - k * T, 1.5, 6);
    }
  } else if (ch === 'T') {
    // thorns that push up out of a mound of soil
    const st = trapState(tx), key = G.biome.key, hz = hazardLook(key);
    const h = st === 'up' ? 11 : st === 'warn' ? 3 + Math.sin(t * 40) : 0;
    if (h > 0) drawThorns(key, x + (st === 'warn' ? Math.sin(t * 55) : 0), y + T - 2, h, tx);
    disc(ctx, x + 8, y + T, 8, 3.2, hz.soil);
    ctx.fillStyle = hz.base; ctx.fillRect(x + 4, y + T - 3, 3, 1); ctx.fillRect(x + 9, y + T - 2, 4, 1);
    if (st === 'warn') {
      ctx.fillStyle = hz.tip;
      for (let i = 0; i < 3; i++) ctx.fillRect(x + 2 + i * 5, y + T - 7 - ((t * 30 + i * 7) % 6), 1.5, 1.5);
    }
  } else if (ch === '<' || ch === '>') {
    drawCurrent(ch === '>' ? 1 : -1, x, y, tx, t);
  } else if (ch === '1' || ch === '2') {
    const col = ch === '1' ? '255,120,170' : '90,210,255';
    if (beatOn(ch)) {
      const ending = beatLeft(ch) < 0.6 && Math.floor(t * 10) % 2;
      ctx.fillStyle = 'rgba(' + col + ',' + (ending ? 0.45 : 1) + ')'; ctx.fillRect(x, y, T, 7);
      ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(x + 1, y + 1, T - 2, 2);
    } else {
      ctx.strokeStyle = 'rgba(' + col + ',.55)'; ctx.lineWidth = 1;
      ctx.strokeRect(x + 1.5, y + 0.5, T - 3, 6);
    }
  } else if (ch === 'n') {
    const left = (G.moonLit[tileKey(tx, ty)] || 0) - G.time;
    if (left > 0 && (left > 1.5 || Math.floor(t * 9) % 2)) {
      ctx.fillStyle = 'rgba(170,190,255,.25)'; ctx.fillRect(x, y - 2, T, 11);
      ctx.fillStyle = '#e8f0ff'; ctx.fillRect(x, y, T, 4);
      ctx.fillStyle = '#9aa8ee'; ctx.fillRect(x, y + 4, T, 2);
    } else {
      ctx.fillStyle = 'rgba(220,230,255,' + (0.22 + Math.sin(t * 2 + tx) * 0.1) + ')';
      ctx.fillRect(x + 2, y + 1, 4, 1); ctx.fillRect(x + 10, y + 1, 4, 1);
    }
  }
}
