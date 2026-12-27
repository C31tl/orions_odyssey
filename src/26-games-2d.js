/* =====================================================================
   26  THE FIVE SIDE DETOURS, seen from the side like the levels
   ===================================================================== */
const GAMES = [];

/* ---------------- Grasslands: Sky Rings (songbird) ---------------- */
function ringHalf(x, y, rx, ry, front, color) {
  ctx.lineWidth = 6; ctx.strokeStyle = '#2b1b30';
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, front ? -Math.PI / 2 : Math.PI / 2, front ? Math.PI / 2 : Math.PI * 1.5); ctx.stroke();
  ctx.lineWidth = 3.5; ctx.strokeStyle = color; ctx.stroke();
}
/* lightning: it charges as you come, strikes just as you would get there, rests, and charges again */
const BOLT_WARN = .95, BOLT_ON = .5, BOLT_REST = .5, ARC_ON = 1.1;
function zigzag(x0, y0, x1, y1, t) {
  const n = Math.max(4, Math.round(Math.hypot(x1 - x0, y1 - y0) / 13)), f = Math.floor(t * 22), up = Math.abs(y1 - y0) > Math.abs(x1 - x0), pts = []; for (let i = 0; i <= n; i++) { const u = i / n, j = i && i < n ? (hash2(i, f) - .5) * 11 : 0; pts.push([lerp(x0, x1, u) + (up ? j : 0), lerp(y0, y1, u) + (up ? 0 : j)]); }
  ctx.lineJoin = 'round'; ctx.lineCap = 'round'; for (const [w, c] of [[9, 'rgba(120,170,255,.35)'], [4.6, '#ffe98a'], [2, '#ffffff']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); }
  for (let i = 1; i < n; i += 3) { const p = pts[i], d = hash2(i, f + 3) > .5 ? 1 : -1; ctx.strokeStyle = '#ffe98a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + (up ? d * 12 : 7), p[1] + (up ? 9 : d * 10)); ctx.stroke(); }
}
function stormCloud(x, y, s, lit, t) {
  const c = lit >= 1 ? ['#5a5c86', '#8a90c0', '#e8ecff'] : ['#2c2d4a', mixHex('#44466c', '#8a7ab0', lit), mixHex('#666a94', '#c8b0e8', lit)]; ctx.save(); ctx.translate(x, y + Math.sin(t * 1.3 + x * .01)); ctx.scale(s, s);
  for (const [k, dy, g] of [[0, 2.4, 0], [1, 0, 0], [2, -3, -3.4]]) for (const [a, b, r, q] of [[-15, 3, 13, 8], [14, 3, 14, 8.6], [0, -3, 16, 11], [-5, 5, 20, 7]]) disc(ctx, a - (k === 2 ? 2 : 0), b + dy, r + g, q + g * .8, c[k]); if (lit >= 1) softGlow(0, 0, 40, '#dfe8ff', .6); ctx.restore();
}
function skyShapes(o, clock) {                                  // world-space hit shapes, matching the drawings
  if (o.kind === 'balloon') return [dot(o.x, o.y, 12), box(o.x - 5, o.y + 17, 10, 8)];
  if (o.kind === 'crow') return [box(o.x - 8, o.y - 4, 16, 8)];
  if (o.kind === 'bolt') return o.warn > BOLT_WARN && o.warn < BOLT_WARN + BOLT_ON ? [box(o.x - 4, 0, 8, o.ground)] : [];
  if (o.kind === 'arc') return [dot(o.x, o.y, 9), dot(o.x + o.w, o.y, 9), ...(o.warn > BOLT_WARN && o.warn < BOLT_WARN + ARC_ON ? [box(o.x, o.y - 4, o.w, 8)] : [])];
  const list = [box(o.x - 6, o.y, 12, o.ground - o.y), dot(o.x, o.y, 5)];          // windmill: tower, hub, four sails
  for (let k = 0; k < 4; k++) { const a = o.turn + k * Math.PI / 2; for (let r = 10; r <= o.len; r += 6) list.push(dot(o.x + Math.cos(a) * r, o.y + Math.sin(a) * r, 3.5)); }
  return list;
}
function drawSkyThing(o, camX, t, v) {
  const x = o.x - camX, y = o.y;
  if (o.kind === 'balloon') {
    ctx.strokeStyle = '#4a3420'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - 7, y + 9); ctx.lineTo(x - 4, y + 18); ctx.moveTo(x + 7, y + 9); ctx.lineTo(x + 4, y + 18); ctx.stroke();
    outlineCircle(x, y, 12, o.c);
    disc(ctx, x, y, 5, 12, '#fff4e0'); disc(ctx, x - 5, y - 5, 2, 3, 'rgba(255,255,255,.7)');
    ctx.fillStyle = '#2b1b30'; ctx.fillRect(x - 6, y + 16, 12, 10); ctx.fillStyle = '#a8743c'; ctx.fillRect(x - 5, y + 17, 10, 8);
  } else if (o.kind === 'crow') {
    const d = Math.sign(o.v), f = Math.floor(t * 9) % 2;
    ctx.fillStyle = '#241c34'; ctx.fillRect(x - 8, y - 3, 14, 7); ctx.fillRect(x + d * 5 - 3, y - 6, 7, 6);
    poly(ctx, [[x + d * 8, y - 4], [x + d * 13, y - 2], [x + d * 8, y - 1]], '#ffb02a');
    poly(ctx, [[x - 5, y - 2], [x + 3, y - 2], [x - d * 6, f ? y - 11 : y + 9]], '#3d3458');
    ctx.fillStyle = '#ff5c74'; ctx.fillRect(x + d * 5 - 1, y - 4, 2, 2);
  } else if (o.kind === 'bolt') {
    const k = clamp(o.warn / BOLT_WARN, 0, 1), on = o.warn > BOLT_WARN && o.warn < BOLT_WARN + BOLT_ON; stormCloud(x, 18, 1.15, on ? 1 : k * .6, t);
    if (o.warn > 0 && k < 1) { ctx.fillStyle = 'rgba(255,70,70,' + (.1 + k * .24) + ')'; ctx.fillRect(x - 7, 28, 14, o.ground - 28); if (Math.floor(t * 12) % 2) { ctx.fillStyle = '#fff59a'; for (let yy = 34; yy < 34 + (o.ground - 34) * k; yy += 16) ctx.fillRect(x - 1, yy, 2, 7); } text('!', x, o.ground - 16, 13, '#ff4a4a', 'center'); }
    if (on) { zigzag(x, 28, x, o.ground, t); softGlow(x, o.ground, 26, '#cfe4ff', .7); }
  } else if (o.kind === 'arc') {
    const x2 = x + o.w, on = o.warn > BOLT_WARN && o.warn < BOLT_WARN + ARC_ON, k = clamp(o.warn / BOLT_WARN, 0, 1); stormCloud(x, y, .62, on ? 1 : k * .6, t); stormCloud(x2, y, .62, on ? 1 : k * .6, t + 3);
    if (o.warn > 0 && k < 1) { ctx.fillStyle = 'rgba(255,70,70,' + (.12 + k * .26) + ')'; ctx.fillRect(x + 12, y - 5, o.w - 24, 10); if (Math.floor(t * 12) % 2) { ctx.fillStyle = '#fff59a'; for (let q = 14; q < (o.w - 24) * k; q += 14) ctx.fillRect(x + q, y - 1, 6, 2); } }
    if (on) zigzag(x + 10, y, x2 - 10, y, t);
  } else {
    poly(ctx, [[x - 13, o.ground], [x - 6, y], [x + 6, y], [x + 13, o.ground]], '#d8c49c');
    poly(ctx, [[x - 8, y + 2], [x, y - 12], [x + 8, y + 2]], '#b4483a');
    ctx.fillStyle = '#6e4a2c'; ctx.fillRect(x - 3, o.ground - 11, 6, 11);
    for (let k = 0; k < 4; k++) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(o.turn + k * Math.PI / 2);
      ctx.fillStyle = '#2b1b30'; ctx.fillRect(4, -4, o.len - 1, 8);
      ctx.fillStyle = '#6e4a2c'; ctx.fillRect(4, -1, o.len - 4, 2);
      for (let r = 9; r < o.len; r += 8) { ctx.fillStyle = (r / 8 | 0) % 2 ? '#fff4dc' : '#e86a5a'; ctx.fillRect(r, -3, 6, 6); }
      ctx.restore();
    }
    outlineCircle(x, y, 4, '#c8a060');
  }
}
GAMES[0] = {
  name: 'Sky Rings', animal: 'bird', skin: 'skylark', time: 60, goals: [20, 60, 120], unit: 'points', pad: ['left', 'right', 'jump', 'attack'],
  how: 'Flap through the rings and chain them to multiply your score. Blue rings give a speed boost that smashes through anything. Z dives at crows and balloons to pop them.',
  tips: ["Fly through rings. Chain them to multiply points.", "Blue ring: boost through anything. Z dives to pop crows.", "In the storm, red marks where lightning is about to strike. Slow down or speed up, and go over or under the ones that cross."],
  keys: 'Space flaps (hold to glide), Left and Right move, Z dives', touch: 'Tap Jump to flap (hold to glide), arrows move, Dive pops things',
  start(v) { return { camX: 0, p: miniBody(90, v.gy - 90), dive: 0, boost: 0, rings: [], foes: [], next: 1, stage: -1 }; },
  meter: g => g.boost > 0 ? { label: 'BOOST!', value: g.boost / 2.6, color: '#5ce8ff', full: true } : { label: 'Chain ' + MINI.combo + '   x' + Math.min(4, 1 + Math.floor(MINI.combo / 4)), value: (MINI.combo % 4) / 4 + (MINI.combo >= 12 ? 1 : 0), color: '#ffd23f' },
  ringY: (i, v) => v.gy - 92 + Math.sin(i * .83 + 2) * 46 + (hash2(i, 3) - .5) * 24,
  update(g, dt, v) {
    const p = g.p, st = newStage(g, ['', 'WINDMILL VALLEY', 'INTO THE STORM']);
    g.boost = Math.max(0, g.boost - dt); g.dive = Math.max(0, g.dive - dt);
    const speed = (88 + MINI.clock * .8) * (g.boost > 0 ? 1.7 : 1); g.camX += speed * dt; g.speed = speed;
    if (padJump()) { p.vy = -205; g.dive = 0; Sound.play('flap'); burst2(p.x, p.y, '#fff', 3, 40); }
    if (padZ() && g.dive <= 0) { g.dive = .38; p.vy = 300; Sound.play('jump'); }
    p.vy += 560 * dt;
    if (padHold() && g.dive <= 0 && p.vy > 55) p.vy = 55;                  // glide
    p.vy = Math.min(p.vy, 330);
    g.push = approach(g.push || 0, padX() * 105, 700 * dt);
    let sx = p.x - (g.camX - speed * dt) + g.push * dt;
    sx = clamp(sx, 40, v.w * .55); p.x = g.camX + sx; p.y += p.vy * dt;
    if (p.y > v.gy) { p.y = v.gy; p.vy = -150; burst2(p.x, p.y, '#8ad860', 5, 50); }
    if (p.y < v.gy - 186) { p.y = v.gy - 186; p.vy = Math.max(0, p.vy); }
    while (g.next * 118 < g.camX + v.w + 140) {
      const i = g.next++, x = 120 + i * 118, at = st, h = k => hash2(i, k);
      const type = i % 11 === 6 ? 'boost' : i % 7 === 3 ? 'gold' : 'ring';
      const high = n => n % 3 === 0 ? v.gy - 55 : v.gy - 122 - hash2(n, 3) * 26;
      const ry = at === 1 ? high(i) : this.ringY(i, v);
      g.rings.push({ x, y: ry, type, sway: at > 0 && i % 3 === 0 ? 18 : 0, phase: h(5) * TAU, done: 0 });
      if (i < 3) continue;
      const fx = x + 59, between = (ry + (at === 1 ? high(i + 1) : this.ringY(i + 1, v))) / 2;
      const off = between > v.gy - 92 ? -62 - h(8) * 20 : 58 + h(8) * 18;                        // away from the line between rings
      const fy = clamp(between + off, v.gy - 172, v.gy - 26);
      if (at === 0) { if (h(9) > .5) g.foes.push({ kind: 'balloon', x: fx, y: fy, c: ['#ff5c74', '#ffd23f', '#8a5cff', '#3fc98a'][i % 4] }); else if (h(9) > .15) g.foes.push({ kind: 'crow', x: fx + 60, y: fy, v: -34 }); }
      else if (at === 1) { if (i % 3 === 1) g.foes.push({ kind: 'mill', x: fx, y: v.gy - 46, len: 34, spin: (h(12) > .5 ? 1 : -1) * 1.6, turn: h(13) * TAU, ground: v.gy }); else g.foes.push({ kind: h(9) > .5 ? 'balloon' : 'crow', x: fx, y: fy, c: '#ff8a3a', v: -46, bob: 22 }); }
      else if (i % 3 === 1) g.foes.push({ kind: 'arc', x: fx - 38, w: 76, y: clamp(between + (between > v.gy - 92 ? -36 : 36), v.gy - 160, v.gy - 34), warn: 0 });      // cloud to cloud, straight across: go over it or under it
      else if (i % 3 === 0) g.foes.push({ kind: 'crow', x: fx + 50, y: fy, v: -60 });      // a breath between strikes
      else { g.foes.push({ kind: 'bolt', x: fx, warn: 0, ground: v.gy }); if (h(9) > .7) g.foes.push({ kind: 'crow', x: fx + 90, y: fy, v: -60 }); }
    }
    const me = beastBox('bird', p.x, p.y, 1.25, false, 3), cx = me.x + me.w / 2, cy = me.y + me.h / 2;
    const mult = () => Math.min(4, 1 + Math.floor(MINI.combo / 4));
    for (const r of g.rings) {
      r.py = r.y + Math.sin(MINI.clock * 2.2 + r.phase) * r.sway;
      if (r.done || r.x > cx) continue;
      const hit = Math.abs(cy - r.py) < (r.type === 'gold' ? 22 : 27);                    // inside the hoop
      r.done = hit ? 1 : -1;
      if (!hit) { MINI.combo = 0; continue; }
      MINI.combo++;
      miniScore((r.type === 'gold' ? 3 : 1) * mult(), (p.x - g.camX) * ZOOM, p.y * ZOOM - 40, r.type === 'boost' ? '#5ce8ff' : undefined);
      burst2(r.x, cy, r.type === 'gold' ? '#ffd23f' : '#fff', 8, 70);
      if (r.type === 'boost') { g.boost = 2.6; miniShout('BOOST!', '#5ce8ff'); }
      if (MINI.combo % 4 === 0 && MINI.combo <= 12) miniShout('x' + mult() + ' CHAIN', '#ffd23f');
    }
    for (const o of g.foes) {
      if (o.kind === 'crow' && o.x - g.camX < v.w + 30) o.x += o.v * dt;
      if (o.bob) o.y = clamp(o.y + Math.cos(MINI.clock * 2.4 + o.x) * o.bob * dt, 20, v.gy - 16);
      if (o.kind === 'mill') o.turn += o.spin * dt;
      if (o.kind === 'bolt' || o.kind === 'arc') {
        const early = o.warn, on = o.kind === 'arc' ? ARC_ON : BOLT_ON; if (o.warn > 0 || o.x - cx < speed * (BOLT_WARN + .12)) o.warn += dt;      // timed to meet you: hold back, or hurry through
        if (early <= BOLT_WARN && o.warn > BOLT_WARN && o.x - g.camX < v.w) Sound.play('slam'); if (o.warn > BOLT_WARN + on + BOLT_REST) { o.warn = .001; o.hit = false; }
      }
      if (o.gone || o.hit || !touches(me, skyShapes(o))) continue;
      if ((g.boost > 0 || g.dive > 0) && (o.kind === 'crow' || o.kind === 'balloon')) {
        o.gone = true; p.vy = -190; g.dive = 0; burst2(o.x, o.y, o.c || '#3d3458', 14, 100); miniScore(2, (o.x - g.camX) * ZOOM, o.y * ZOOM - 20, '#9dff8a'); Sound.play('break');
      } else if (g.boost <= 0) { o.hit = true; miniHurt({ crow: 'Crow', balloon: 'Balloon', mill: 'Windmill', bolt: 'Lightning', arc: 'Lightning' }[o.kind]); }
    }
    g.rings = g.rings.filter(r => r.x > g.camX - 30); g.foes = g.foes.filter(o => !o.gone && o.x > g.camX - 130);
  },
  draw(g, t, v) {
    const b = BIOMES[0], st = Math.max(0, g.stage), c = g.camX;
    if (st === 1) darken('rgba(255,150,90,.18)', v);
    if (st === 2) { darken('rgba(20,20,60,.46)', v); if (Math.sin(t * 3.1) * Math.sin(t * 7.7) > .72) darken('rgba(220,225,255,.25)', v); ctx.fillStyle = 'rgba(190,210,255,.4)'; for (let i = 0; i < 50; i++) ctx.fillRect(((hash2(i, 1) * v.w - t * 80) % v.w + v.w) % v.w, (hash2(i, 2) * v.h + t * 260) % v.h, 1, 6); }
    for (let i = Math.floor((c * .5) / 170); i < (c * .5 + v.w) / 170 + 1; i++) { const x = i * 170 - c * .5 + hash2(i, 4) * 60, y = 26 + hash2(i, 5) * 60; disc(ctx, x, y, 22, 8, 'rgba(255,255,255,.75)'); disc(ctx, x + 12, y - 5, 13, 9, 'rgba(255,255,255,.75)'); }
    miniGround(b, c, v.gy + 8, v.w, v.h);
    const ring = (r, front) => {
      const gold = r.type === 'gold', col = r.done > 0 ? '#9dff8a' : r.done < 0 ? '#9aa4b8' : gold ? '#ffd23f' : r.type === 'boost' ? '#4ce4ff' : '#ff5c8a';
      ringHalf(r.x - c, r.py === undefined ? r.y : r.py, gold ? 8 : 10, gold ? 24 : 29, front, col);
    };
    for (const r of g.rings) { ring(r, false); if (r.type === 'boost' && !r.done) for (let k = 0; k < 2; k++) poly(ctx, [[r.x - c - 3, r.py - 9 + k * 10], [r.x - c + 4, r.py - 4 + k * 10], [r.x - c - 3, r.py + 1 + k * 10]], '#e8fdff'); }
    for (const o of g.foes) drawSkyThing(o, c, t, v);
    const p = g.p;
    if (g.boost > 0) for (let k = 1; k < 5; k++) { ctx.globalAlpha = .5 - k * .1; drawAnimal('bird', p.x - c - k * 9, p.y - p.vy * k * .01, 1.25, false, t, 'orion', true); } ctx.globalAlpha = 1;
    if (g.dive > 0) { ctx.save(); ctx.translate(p.x - c, p.y - 9); ctx.rotate(.6); drawAnimal('bird', 0, 9, 1.25, false, t, 'orion', false); ctx.restore(); }
    else { p.shade = v.gy + 8; drawHero('bird', p, c, t, true); }
    for (const r of g.rings) ring(r, true);
    drawBits(c);
  }
};

/* ---------------- Savanna: Stampede Sprint (cheetah) ---------------- */
function runShapes(o) {
  if (o.kind === 'thorns') return [box(o.x + 2, o.y - 9, o.w - 4, 9)];
  if (o.kind === 'rock') return [box(o.x + 2, o.y - 17, o.w - 4, 17)];
  if (o.kind === 'branch') return [box(o.x, o.y - 120, o.w, 106)];                // only a slide fits underneath
  if (o.kind === 'elephant') return [beastBox('elephant', o.x, o.y, 1.85, true, 3, 'evil')];
  if (o.kind === 'boulder') return [dot(o.x, o.y - 11, 10)];
  return [];
}
GAMES[1] = {
  name: 'Stampede Sprint', animal: 'cheetah', skin: 'cheetahcoat', time: 60, goals: [350, 900, 1600], unit: 'metres', pad: ['left', 'right', 'down', 'jump', 'attack'],
  how: 'Outrun the herd. Jump ravines, rocks and elephants, and slide under fallen branches. Z is your air dash. Eight paw tokens start a STAMPEDE DASH that smashes everything.',
  tips: ["Run as far as you can. Paw tokens charge a smashing dash.", "Jump ravines and rocks. Hold Down under vine curtains.", "Elephants are tall: jump, then press Z in the air."],
  keys: 'Space jumps, Down slides, Z dashes in the air, Left and Right move', touch: 'Jump, Down to slide, Dash in mid-air',
  start(v) { return { camX: 0, p: miniBody(110, v.gy), next: 420, things: [], gaps: [], paws: [], power: 0, rush: 0, air: 0, lead: 0, used: false, slide: 0, bonus: 0, stage: -1, sx: 110 }; },
  meter: g => g.rush > 0 ? { label: 'STAMPEDE DASH!', value: g.rush / 3.5, color: '#ff8a2a', full: true } : { label: 'Paw tokens ' + g.power + '/8', value: g.power / 8, color: '#ffd23f' },
  update(g, dt, v) {
    const p = g.p, a = ANIMALS.cheetah, st = newStage(g, ['', 'DUST STORM', 'SUNSET STAMPEDE']);
    g.rush = Math.max(0, g.rush - dt); g.air = Math.max(0, g.air - dt);
    const speed = Math.min(235, 135 + MINI.clock * 1.8) * (g.rush > 0 ? 1.6 : 1); g.speed = speed; g.camX += speed * dt;
    g.sx = clamp(g.sx + padX() * 90 * dt, 60, 150);
    if (Keys.is('downk') && p.onGround) g.slide = .2; else g.slide = Math.max(0, g.slide - dt);
    if (Keys.is('downk') && !p.onGround) p.vy = Math.max(p.vy, 320);
    if (padZ() && !p.onGround && !g.used) { g.used = true; g.air = .24; Sound.play('jump'); burst2(p.x, p.y - 8, '#ffd23f', 8, 60); }
    p.vx = 0;
    stepBody(p, dt, a, { dir: 0, floor: x => g.gaps.some(q => x > q.x + 3 && x < q.x + q.w - 3) ? Infinity : v.gy, noJump: g.slide > 0 && !padJump() });
    if (p.onGround) g.used = false;
    if (g.air > 0) p.vy = 0;                                               // the cheetah's dash holds its height
    g.lead = g.air > 0 ? Math.min(60, g.lead + 140 * dt) : Math.max(0, g.lead - 45 * dt);   // the dash's lead eases off; it never snaps back
    p.x = g.camX + g.sx + g.lead; p.dir = 1;
    if (g.rush > 0 && p.y > v.gy - 4 && g.gaps.some(q => p.x > q.x - 8 && p.x < q.x + q.w + 8)) { p.y = v.gy; p.vy = 0; p.onGround = true; }
    if (p.y > v.gy + 46) { miniHurt('Ravine'); p.y = v.gy - 70; p.vy = -120; g.used = false; }
    MINI.score = Math.floor((g.camX + g.bonus) / 8);
    while (g.next < g.camX + v.w + 200) {
      const x = g.next, i = Math.floor(x / 97), h = k => hash2(i, k), pick = h(2), s = speed / 170;
      const add = (kind, dx, w, more) => g.things.push(Object.assign({ kind, x: x + dx, y: v.gy, w }, more));
      const paws = (from, len, height) => { for (let k = 0; k < 4; k++) g.paws.push({ x: from + len * k / 3, y: v.gy - 10 - Math.sin(k / 3 * Math.PI) * height, got: false }); };
      let used = 40;
      if (pick < .2 && x > 700) { const w = st > 0 && h(3) > .65 ? 140 * s : (48 + h(4) * 30) * s; g.gaps.push({ x, w }); paws(x - 12, w + 24, 46); used = w; }
      else if (pick < .36 && x > 600) { add('branch', 0, 46); paws(x + 4, 40, 0); used = 46; }
      else if (pick < .52) { const w = 24 + Math.floor(h(5) * 2) * 16; add('thorns', 0, w); paws(x - 26, w + 52, 50); used = w; }
      else if (pick < .68) { add('rock', 0, 20); paws(x - 30, 80, 52); used = 20; }
      else if (pick < .82 && st > 0) { add('boulder', 30, 22, { v: 46 }); used = 40; }
      else if (x > 900) { add('elephant', 16, 34); paws(x - 30, 100, 66); used = 40; }
      else { add('rock', 0, 20); used = 20; }
      g.next += used + speed * .72 + h(7) * 70;
    }
    const tall = g.slide > 0 ? .55 : 1;
    const whole = beastBox('cheetah', p.x, p.y, 1.25, false, 2), me = box(whole.x + 2, p.y - whole.h * tall, whole.w - 4, whole.h * tall);
    for (const q of g.paws) if (!q.got && touches(box(me.x - 4, me.y - 4, me.w + 8, me.h + 8), [dot(q.x, q.y, 5)])) {
      q.got = true; Sound.play('coin');
      if (g.rush <= 0 && ++g.power >= 8) { g.power = 0; g.rush = 3.5; miniShout('STAMPEDE DASH!', '#ff8a2a'); Sound.play('star'); }
    }
    for (const o of g.things) {
      if (o.kind === 'elephant' && o.x - g.camX < v.w) o.x -= 14 * dt;
      if (o.kind === 'boulder' && o.x - g.camX < v.w + 10) o.x -= o.v * dt;
      if (o.hit || !touches(me, runShapes(o))) continue;
      o.hit = true;
      if (g.rush > 0) { o.gone = true; g.bonus += 200; burst2(o.x, v.gy - 14, '#c8a070', 18, 150); miniPop('+25', (o.x - g.camX) * ZOOM, (v.gy - 30) * ZOOM, '#ff8a2a'); Sound.play('break'); MINI.shake = .15; }
      else if (miniHurt({ thorns: 'Thorns', rock: 'Rock', branch: 'Branch: slide', elephant: 'Elephant', boulder: 'Boulder' }[o.kind]) && o.kind !== 'branch' && o.kind !== 'thorns') { o.gone = true; burst2(o.x, v.gy - 14, '#c8a070', 10, 90); }
    }
    g.things = g.things.filter(o => !o.gone && o.x + o.w > g.camX - 40); g.gaps = g.gaps.filter(q => q.x + q.w > g.camX - 20); g.paws = g.paws.filter(q => !q.got && q.x > g.camX - 10);
  },
  draw(g, t, v) {
    const b = BIOMES[1], st = Math.max(0, g.stage), c = g.camX, gy = v.gy;
    if (st === 2) darken('rgba(150,40,90,.24)', v);
    for (let i = Math.floor(c * .7 / 210); i < (c * .7 + v.w) / 210 + 1; i++) {                   // far acacias
      const x = i * 210 - c * .7 + hash2(i, 8) * 90;
      ctx.fillStyle = 'rgba(92,58,32,.75)'; ctx.fillRect(x, gy - 46, 5, 54); disc(ctx, x + 2, gy - 50, 32, 9, 'rgba(120,128,48,.8)'); disc(ctx, x - 8, gy - 56, 17, 7, 'rgba(140,146,56,.8)');
    }
    for (const q of g.gaps) { ctx.fillStyle = '#2a140e'; ctx.fillRect(q.x - c, gy, q.w, v.h - gy); }
    miniGround(b, c, gy, v.w, v.h, g.gaps);
    for (const q of g.gaps) { ctx.fillStyle = '#2a140e'; ctx.fillRect(q.x - c, gy, q.w, v.h - gy); ctx.fillStyle = b.groundDark; ctx.fillRect(q.x - c - 3, gy, 3, v.h - gy); ctx.fillRect(q.x - c + q.w, gy, 3, v.h - gy); }
    for (const q of g.paws) { const x = q.x - c, y = q.y + Math.sin(t * 5 + q.x) * 1.2; outlineCircle(x, y + 1, 3, '#ffd23f'); for (let k = -1; k <= 1; k++) disc(ctx, x + k * 3.6, y - 3.6 + Math.abs(k), 1.6, 1.6, '#fff0a0'); }
    for (const o of g.things) {
      const x = o.x - c;
      if (x > v.w + 40) continue;
      if (o.kind === 'thorns') for (let i = 0; i < o.w; i += 16) drawThorns('savanna', x + i - (i + 16 > o.w ? i + 16 - o.w : 0), gy, 11, Math.floor(o.x / 16) + i);
      else if (o.kind === 'rock') { poly(ctx, [[x, gy], [x + 2, gy - 12], [x + 7, gy - 18], [x + 15, gy - 17], [x + 19, gy - 8], [x + 20, gy]], '#2b1b30'); poly(ctx, [[x + 2, gy], [x + 3, gy - 11], [x + 8, gy - 16], [x + 14, gy - 15], [x + 18, gy - 7], [x + 18, gy]], '#9a8f9e'); ctx.fillStyle = '#c4bac8'; ctx.fillRect(x + 6, gy - 14, 6, 3); }
      else if (o.kind === 'branch') {
        ctx.fillStyle = '#6e4628'; ctx.fillRect(x + o.w / 2 - 4, 0, 8, gy - 26);
        // a curtain of vines as tall as the hit area, so it plainly cannot be jumped
        for (let i = 3; i < o.w; i += 8) { ctx.fillStyle = '#4f6e24'; ctx.fillRect(x + i, gy - 120, 2, 94); for (let yy = gy - 114 + (i % 3) * 5; yy < gy - 34; yy += 13) disc(ctx, x + i + 1, yy, 4.5, 3.2, (i + yy | 0) % 2 ? '#6f9230' : '#86aa38'); }
        ctx.fillStyle = '#2b1b30'; ctx.fillRect(x, gy - 28, o.w, 14); ctx.fillStyle = '#8a5a32'; ctx.fillRect(x + 1, gy - 27, o.w - 2, 12); ctx.fillStyle = '#6e4424'; for (let i = 4; i < o.w - 6; i += 11) ctx.fillRect(x + i, gy - 22, 6, 2);
        for (let k = 0; k < 4; k++) disc(ctx, x + 6 + k * (o.w - 12) / 3, gy - 30 - (k % 2) * 4, 10, 8, k % 2 ? '#6f9230' : '#86aa38');
      }
      else if (o.kind === 'elephant') castFlat('elephant', x, gy, 1.85, true, t, true, gy), drawAnimal('elephant', x, gy, 1.85, true, t, 'evil', true);
      else { ctx.save(); ctx.translate(x, gy - 11); ctx.rotate(-o.x / 11); outlineCircle(0, 0, 10, '#8a7870'); ctx.fillStyle = '#6a5a5a'; ctx.fillRect(-6, -4, 5, 4); ctx.fillRect(2, 2, 5, 4); ctx.fillRect(1, -7, 3, 3); ctx.restore(); }
    }
    for (let i = 0; i < 3; i++) drawBuffalo({ x: 34 - MINI.hearts * 14 - i * 20 + Math.sin(t * 3 + i) * 3, y: gy - 17 - Math.abs(Math.sin(t * 8 + i * 2)) * 3 }, t + i * .13);
    const p = g.p;
    if (g.rush > 0 || g.air > 0) for (let k = 1; k < 5; k++) { ctx.globalAlpha = .45 - k * .09; drawAnimal('cheetah', p.x - c - k * 10, p.y, 1.25, false, t, 'orion', true); } ctx.globalAlpha = 1;
    p.shade = x => (g.gaps || []).some(q => x + c > q.x && x + c < q.x + q.w) ? null : gy;
    drawHero('cheetah', p, c, t * 1.8, p.onGround && g.slide <= 0, g.slide > 0 ? .55 : 1);
    if (p.onGround && Math.random() < .3) burst2(p.x - 12, p.y - 2, '#e8c890', 1, 30);
    drawBits(c);
    if (st === 1) { darken('rgba(196,144,96,.3)', v); ctx.fillStyle = 'rgba(255,225,170,.55)'; for (let i = 0; i < 46; i++) ctx.fillRect(v.w - ((hash2(i, 1) * v.w + t * (240 + i * 5)) % (v.w + 30)), hash2(i, 3) * v.h, 5 + hash2(i, 4) * 12, 1); }
  }
};

/* ---------------- Forest: Salmon Run (bear) ---------------- */
const FISH = { pink: ['#ff9ab0', '#c85878'], red: ['#ff5a44', '#a82a20'], gold: ['#ffd23f', '#c08a10'], puff: ['#c8d860', '#7a8a2a'] };
function drawFish(f, t) {
  if (f.kind === 'boot') {
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.spin);
    ctx.fillStyle = '#2b1b30'; ctx.fillRect(-5, -9, 9, 16); ctx.fillRect(-5, 0, 14, 8);
    ctx.fillStyle = '#8a6240'; ctx.fillRect(-4, -8, 7, 14); ctx.fillRect(-4, 1, 12, 5);
    ctx.fillStyle = '#4a3020'; ctx.fillRect(-4, -8, 7, 3); ctx.fillRect(-4, 6, 12, 1); ctx.restore(); return;
  }
  const [c, d] = FISH[f.kind];
  ctx.save(); ctx.translate(f.x, f.y);
  if (f.kind === 'puff') {
    for (let k = 0; k < 10; k++) { const a = k / 10 * TAU + t; poly(ctx, [[Math.cos(a - .2) * 7, Math.sin(a - .2) * 7], [Math.cos(a) * 11, Math.sin(a) * 11], [Math.cos(a + .2) * 7, Math.sin(a + .2) * 7]], d); }
    outlineCircle(0, 0, 7, c); ctx.fillStyle = '#20102a'; ctx.fillRect(1, -3, 2, 2); ctx.fillRect(-4, -3, 2, 2); ctx.fillRect(-2, 2, 4, 2); ctx.restore(); return;
  }
  ctx.scale(f.vx < 0 ? -1 : 1, 1); ctx.rotate(clamp(f.vy / Math.max(40, Math.abs(f.vx)) * .45, -1, 1));
  poly(ctx, [[-7, 0], [-14, -6], [-12, 0], [-14, 6]], d);
  disc(ctx, 0, 0, 11, 6, '#2b1b30'); disc(ctx, 0, 0, 10, 5, c);
  disc(ctx, 0, 2, 8, 2.4, '#fff0e0'); poly(ctx, [[-3, -4], [2, -9], [4, -4]], d);
  ctx.fillStyle = '#fff'; ctx.fillRect(4, -3, 3, 3); ctx.fillStyle = '#20102a'; ctx.fillRect(5, -2, 2, 2);
  ctx.restore();
  if (f.kind === 'gold') for (let k = 0; k < 3; k++) fourPoint(f.x + Math.cos(t * 5 + k * 2.1) * 13, f.y + Math.sin(t * 7 + k * 2.1) * 9, 2.5, '#fff6b0');
}

/* The bear: the level sprite's body on four legs that step in turn. The step follows the distance
   walked, so the paws do not skate. Drawn at a whole multiple so every sprite pixel stays square. */
const BEAR = 2;
let bearTorso = null;
function drawBear(x, feet, dir, o) {
  const a = ART.bear;
  if (!bearTorso) bearTorso = rasterize(a.body, { a: a.pal[0], b: a.pal[1], c: a.pal[2], d: a.pal[3], k: '#14101c', w: '#ffffff', e: '#3df5ff' });
  ctx.save(); ctx.translate(Math.round(x), Math.round(feet)); ctx.scale(dir < 0 ? -BEAR : BEAR, BEAR);
  const bob = o.walking ? (Math.floor(o.stride / 8) % 2) : 0;
  const leg = (hip, phase, far) => {                              // hip: column in the 16-wide sprite
    let dx = 0, up = 0;
    if (o.air) { dx = hip < 7 ? -1 : 1; up = 1; }
    else if (o.walking) { const q = (o.stride / 32 + phase) % 1; dx = Math.round(q < .65 ? 1.5 - q / .65 * 3 : -1.5 + (q - .65) / .35 * 3); up = q >= .65 ? 1 : 0; }
    ctx.fillStyle = far ? a.pal[1] : a.pal[0]; ctx.fillRect(hip - 8 + dx, -4, 2, 4 - up);
    ctx.fillStyle = a.pal[3]; ctx.fillRect(hip - 8 + dx, -1 - up, 3, 1);
  };
  leg(3, .5, true); leg(10, .75, true);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(bearTorso, -8, -16 + bob);
  leg(1, 0, false); if (!o.swipe) leg(8, .25, false);
  if (o.swipe) { ctx.fillStyle = a.pal[0]; ctx.fillRect(3, -7, 4, 3); ctx.fillRect(6, -9, 3, 3); ctx.fillStyle = a.pal[3]; ctx.fillRect(8, -10, 2, 2); }   // the reaching paw
  ctx.restore();
}

/* two banks and an island, with water between them and at both edges */
const riverLand = v => [{ x: 24, w: v.w * .30 - 24 }, { x: v.w * .43, w: v.w * .14 }, { x: v.w * .70, w: v.w * .30 - 24 }];
const riverChannels = v => [12, v.w * .365, v.w * .635, v.w - 12];
const VALUE = { pink: 1, red: 2, gold: 4 };
const loadBonus = n => n >= 5 ? 2 : n >= 3 ? 1.5 : 1;
GAMES[2] = {
  name: 'Salmon Run', animal: 'bear', skin: 'salmon', time: 75, goals: [30, 110, 250], unit: 'salmon', pad: ['left', 'right', 'jump', 'attack'],
  how: 'Swipe leaping salmon, then carry them to your cub to score. A load of 3 counts x1.5, 5 or more x2, but a knock or a ducking spills half. Fill orders for bonus fish. Swat the hawk, and leave the island when the river rises.',
  tips: ["Swipe leaping salmon, then carry them to your cub.", "Bigger loads score more: 3 is x1.5, 5 is x2.", "Puffers and the hawk hurt. Falling in spills half."],
  keys: 'Left and Right walk, Space jumps the water, Z swipes', touch: 'Arrows walk, Jump the water, Punch to swipe',
  start(v) { return { p: miniBody(v.w * .15, v.gy), fish: [], next: .8, n: 0, swipe: 0, cool: 0, stun: 0, frenzy: 0, stage: -1, load: [], cub: 1, flying: [], order: null, orders: 0, hawk: null, hawkNext: 9, flood: 0, floodNext: 7, stride: 0, splash: 0 }; },
  meter: g => g.load.length ? { label: 'Carrying ' + g.load.length + '/8   x' + loadBonus(g.load.length), value: g.load.length / 8, color: g.load.length >= 5 ? '#9dff8a' : '#ffd23f', full: g.load.length >= 8 } : g.frenzy > 0 ? { label: 'FRENZY! x2', value: g.frenzy / 7, color: '#ff8a2a', full: true } : { label: 'Streak ' + MINI.combo + '/6', value: MINI.combo / 6, color: '#5ce8ff' },
  paw(g) { const p = g.p, r = g.frenzy > 0 ? 62 : 52, back = 18; return box(p.dir > 0 ? p.x - back : p.x - r + back, p.y - 66, r, 74); },
  body(p) { return box(p.x - 10, p.y - 25, 20, 25); },
  cubAt: (g, v) => g.cub ? v.w - 44 : 44,
  sunk: g => g.flood > 2 ? 0 : g.flood > 0 ? 1 : 0,                  // the island is under while this is 1
  floor(g, v, x) {
    for (let i = 0; i < 3; i++) { const l = riverLand(v)[i]; if (x > l.x - 3 && x < l.x + l.w + 3 && !(i === 1 && this.sunk(g))) return v.gy; }
    return Infinity;
  },
  spill(g) {                                                        // half of what is carried goes back in the river
    const n = Math.ceil(g.load.length / 2);
    for (let i = 0; i < n; i++) { const kind = g.load.pop(); g.flying.push({ kind, x: g.p.x, y: g.p.y - 34, tx: g.p.x + (i - n / 2) * 22, ty: g.p.y + 26, t: 0 }); }
  },
  newOrder(g) { const i = g.orders++, kind = ['red', 'pink', 'red', 'gold'][i % 4]; g.order = { kind, need: kind === 'gold' ? 1 : 3, have: 0, pay: kind === 'gold' ? 8 : 6 + Math.min(6, i * 2) }; },
  update(g, dt, v) {
    const p = g.p, a = ANIMALS.bear, water = v.gy + 14, st = newStage(g, ['', 'THE RIVER RISES', 'MOONLIT RUN']);
    if (!g.order) this.newOrder(g);
    g.stun = Math.max(0, g.stun - dt); g.cool = Math.max(0, g.cool - dt); g.swipe = Math.max(0, g.swipe - dt); g.frenzy = Math.max(0, g.frenzy - dt);
    const was = p.x;
    stepBody(p, dt, a, { floor: x => this.floor(g, v, x), dir: g.stun > 0 ? 0 : padX(), pace: g.load.length >= 6 ? .92 : 1.12, noJump: g.stun > 0 });
    p.x = clamp(p.x, 32, v.w - 32);
    if (p.onGround) g.stride += Math.abs(p.x - was);
    if (p.y > v.gy + 24) {                                           // fell in: swim out on the nearer bank
      miniShout('SPLASH!', '#5ce8ff'); Sound.play('splash'); MINI.combo = 0; this.spill(g); g.stun = .8; burst2(p.x, water, '#e0fafc', 22, 130);
      const l = riverLand(v), to = p.x < v.w / 2 ? l[0].x + l[0].w - 16 : l[2].x + 16;
      p.x = to; p.y = v.gy - 34; p.vx = 0; p.vy = 0;
    }
    if (st > 0) {                                                    // the river rises over the island now and then
      if (g.flood > 0) g.flood = Math.max(0, g.flood - dt);
      else if ((g.floodNext -= dt) <= 0) { g.flood = 5; g.floodNext = st === 2 ? 6 : 8; miniShout('RIVER RISING!', '#5ce8ff'); Sound.play('deny'); }
    }
    g.next -= dt;
    if (g.next <= 0) {
      const i = g.n++, h = k => hash2(i, k), q = h(1), ch = riverChannels(v);
      let kind = q < .05 ? 'puff' : q < .1 ? 'boot' : q < .2 && i > 4 ? 'gold' : q < .52 ? 'red' : 'pink';
      if (g.frenzy > 0 && (kind === 'puff' || kind === 'boot')) kind = 'red';
      const from = Math.floor(h(2) * 4), to = (from + 1 + Math.floor(h(3) * (h(4) > .7 ? 3 : 1.4))) % 4;
      const height = kind === 'gold' ? 70 + h(5) * 18 : 40 + h(5) * 42, grav = 135 + st * 25, vy = -Math.sqrt(2 * grav * (height + 6)), air = -2 * vy / grav;
      g.fish.push({ kind, x: ch[from], y: water, vx: (ch[to] - ch[from]) / air, vy, grav, warn: .55, spin: 0 });
      g.next = (g.frenzy > 0 ? .38 : .92 - st * .12) * (.7 + h(6) * .6);
    }
    if (padZ() && g.cool <= 0 && g.stun <= 0) { g.swipe = .32; g.cool = g.frenzy > 0 ? .3 : .36; g.got = 0; Sound.play('slash'); }
    const body = this.body(p), paw = this.paw(g);
    for (const f of g.fish) {
      if (f.warn > 0) { f.warn -= dt; if (f.warn <= 0) burst2(f.x, water, '#e0fafc', 7, 60); continue; }
      f.x += f.vx * dt; f.vy += f.grav * dt; f.y += f.vy * dt; f.spin += dt * 6;
      if (f.y > water + 2 && f.vy > 0) { f.done = true; burst2(f.x, water, '#c8f0f4', 5, 45); continue; }
      const shape = [dot(f.x, f.y, f.kind === 'puff' ? 8 : f.kind === 'boot' ? 6 : 11)];
      if (g.swipe > 0 && g.load.length < 8 && touches(paw, shape)) {
        f.done = true; g.got++; burst2(f.x, f.y, '#f0feff', 10, 80);
        if (f.kind === 'boot') { g.stun = .4; MINI.combo = 0; miniPop('Old boot!', f.x * ZOOM, f.y * ZOOM - 20, '#c8a070'); Sound.play('deny'); continue; }
        if (f.kind === 'puff') { g.got--; miniPop('Swatted!', f.x * ZOOM, f.y * ZOOM - 20, '#c8d860'); continue; }
        MINI.combo++; g.load.push(f.kind); if (g.frenzy > 0 && g.load.length < 8) g.load.push(f.kind);
        Sound.play('coin'); miniPop(p.onGround ? 'Got it' : 'Mid-air!', f.x * ZOOM, f.y * ZOOM - 20, '#fff');
        if (!p.onGround && g.load.length < 8) g.load.push('pink');                             // a leaping catch scoops an extra
        const o = g.order;
        if (o.kind === f.kind && ++o.have >= o.need) { miniScore(o.pay, v.w / 2 * ZOOM, 70, '#9dff8a'); miniShout('ORDER FILLED! +' + o.pay, '#9dff8a'); Sound.play('star'); this.newOrder(g); }
        if (g.load.length >= 8) miniShout('ARMS FULL!', '#ffd23f');
        if (MINI.combo >= 6 && g.frenzy <= 0) { g.frenzy = 7; MINI.combo = 0; miniShout('FEEDING FRENZY!', '#ff8a2a'); Sound.play('star'); }
      } else if (f.kind === 'puff' && touches(body, shape)) { f.done = true; miniHurt('Puffer fish'); this.spill(g); }
    }
    if (g.swipe <= 0 && g.got === 0) { MINI.combo = 0; g.got = -1; }                           // a swipe at nothing
    const cubX = this.cubAt(g, v);
    if (g.load.length && p.onGround && Math.abs(p.x - cubX) < 26) {                             // hand the catch to the cub
      const n = g.load.length, total = Math.round(g.load.reduce((s, k) => s + VALUE[k], 0) * loadBonus(n));
      g.load.forEach((kind, i) => g.flying.push({ kind, x: p.x, y: p.y - 34, tx: cubX, ty: v.gy - 8, t: -i * .08 }));
      g.load = []; miniScore(total, cubX * ZOOM, (v.gy - 40) * ZOOM, '#ffd23f'); g.cub ^= 1; Sound.play('win');
    }
    if (st > 0 && !g.hawk && (g.hawkNext -= dt) <= 0) { const left = hash2(++g.n, 8) > .5; g.hawk = { x: left ? -20 : v.w + 20, y: 30, state: 'circle', t: 0 }; g.hawkNext = st === 2 ? 7 : 10; miniPop('Hawk!', g.hawk.x < 0 ? 60 : v.w * ZOOM - 60, 70, '#ffb03a'); }
    const k = g.hawk;
    if (k) {
      k.t += dt;
      const flee = k.state === 'flee', tx = flee ? k.x + (k.x < v.w / 2 ? -200 : 200) : p.x, ty = flee ? -40 : k.t > 1.4 ? p.y - 22 : 34;
      const dx = tx - k.x, dy = ty - k.y, d = Math.hypot(dx, dy) || 1, sp = flee ? 190 : k.t > 1.4 ? 118 : 80;
      k.x += dx / d * Math.min(d, sp * dt); k.y += dy / d * Math.min(d, sp * dt); k.dir = dx < 0 ? -1 : 1;
      const hb = box(k.x - 10, k.y - 8, 20, 14);
      if (!flee && g.swipe > 0 && overlap(paw, hb)) { k.state = 'flee'; burst2(k.x, k.y, '#c8a070', 14, 100); miniScore(3, k.x * ZOOM, k.y * ZOOM - 20, '#9dff8a'); Sound.play('break'); }
      else if (!flee && overlap(body, hb)) { k.state = 'flee'; if (g.load.length) { this.spill(g); miniShout('THE HAWK SNATCHED SOME!', '#ff8a8a'); Sound.play('hurt'); } else miniHurt('Hawk'); }
      if (flee && (k.y < -30 || k.x < -30 || k.x > v.w + 30)) g.hawk = null;
    }
    if (MINI.clock + dt >= this.time && g.load.length) { miniScore(g.load.reduce((s, x) => s + VALUE[x], 0), p.x * ZOOM, p.y * ZOOM - 40); g.load = []; }   // what you hold still counts
    for (const q of g.flying) q.t += dt / .55;
    g.flying = g.flying.filter(q => q.t < 1); g.fish = g.fish.filter(f => !f.done);
  },
  draw(g, t, v) {
    const b = BIOMES[2], st = Math.max(0, g.stage), night = st === 2, gy = v.gy, water = gy + 14, p = g.p;
    if (night) darken('rgba(8,12,50,.45)', v);
    for (let i = -1; i < v.w / 46 + 1; i++) { const x = i * 46 + hash2(i, 3) * 20, h = 40 + hash2(i, 4) * 36; ctx.fillStyle = '#3a2a22'; ctx.fillRect(x - 3, gy - 14, 6, 18); for (let k = 0; k < 3; k++) poly(ctx, [[x - 20 + k * 4, gy - 8 - k * h / 5], [x, gy - 8 - k * h / 5 - h / 2.4], [x + 20 - k * 4, gy - 8 - k * h / 5]], night ? '#16342e' : '#2f6a44'); }
    ctx.fillStyle = night ? '#163a62' : '#2f86ac'; ctx.fillRect(-4, gy + 2, v.w + 8, v.h - gy);
    const flood = g.flood;                                          // 5..2 is the warning, 2..0 is under water
    riverLand(v).forEach((l, i) => {
      const sink = i === 1 && this.sunk(g) ? 22 : 0, shake = i === 1 && flood > 2 ? Math.sin(t * 40) * 1.2 : 0, x = l.x + shake, y = gy + sink;
      ctx.fillStyle = '#2b1b30'; ctx.fillRect(x - 4, y, l.w + 8, v.h - y);
      ctx.fillStyle = b.ground; ctx.fillRect(x - 3, y, l.w + 6, v.h - y);
      ctx.fillStyle = b.groundDark; for (let k = 0; k < l.w / 9; k++) ctx.fillRect(x + hash2(k, i) * (l.w - 4), y + 9 + hash2(i, k) * 26, 4, 3);
      ctx.fillStyle = b.top; ctx.fillRect(x - 4, y, l.w + 8, 5); ctx.fillStyle = b.topDark; ctx.fillRect(x - 4, y + 5, l.w + 8, 2);
      for (let k = 5; k < l.w - 4; k += 13) { ctx.fillStyle = b.top; ctx.fillRect(x + k + Math.sin(t * 2 + k) * 1.2, y - 4, 2, 4); }
    });
    ctx.fillStyle = night ? 'rgba(40,90,140,.66)' : 'rgba(96,196,216,.62)'; ctx.fillRect(-4, water + (flood > 0 && flood <= 2 ? -4 : 0), v.w + 8, v.h - water + 4);
    ctx.fillStyle = night ? '#8ab8e8' : '#e0fafc';
    for (let i = 0; i < 30; i++) ctx.fillRect(((hash2(i, 1) * v.w + t * (26 + st * 22)) % (v.w + 20)) - 10, water + 2 + (i % 5) * 6, 5 + hash2(i, 2) * 9, 1.5);
    if (flood > 2 && Math.floor(t * 7) % 2) text('!', v.w / 2, gy - 22, 13, '#ff5a2a', 'center');
    const cubX = this.cubAt(g, v);                                  // the cub waits for the catch
    drawAnimal('bear', cubX, gy - (g.load.length ? Math.abs(Math.sin(t * 7)) * 3 : 0), 1, cubX > v.w / 2, t, 'free', false);
    poly(ctx, [[cubX - 4, gy - 28], [cubX + 4, gy - 28], [cubX, gy - 22]], Math.floor(t * 4) % 2 && g.load.length ? '#ffd23f' : '#fff');
    text('CUB', cubX, gy - 39, 8, '#fff', 'center');
    if (!(MINI.hurtT > 0 && Math.floor(MINI.hurtT * 12) % 2)) drawBear(p.x, p.y, p.dir, { stride: g.stride, walking: p.onGround && Math.abs(p.vx) > 6, air: !p.onGround, swipe: g.swipe > 0 });
    drawStar(p.x, p.y - 36, 3.5, t, '#ffcf4d');
    g.load.forEach((kind, i) => { const x = p.x - (Math.min(g.load.length, 4) - 1) * 5 + (i % 4) * 10, y = p.y - 44 - (i / 4 | 0) * 6, [c1, c2] = FISH[kind]; disc(ctx, x, y, 5, 3, '#2b1b30'); disc(ctx, x, y, 4, 2.2, c1); poly(ctx, [[x - 3, y], [x - 7, y - 3], [x - 7, y + 3]], c2); });
    for (const f of g.fish) {
      if (f.warn > 0) { for (let k = 0; k < 3; k++) disc(ctx, f.x - 6 + k * 6, water - 1 - Math.abs(Math.sin(t * 14 + k)) * 4, 1.8, 1.8, f.kind === 'gold' ? '#fff0a0' : '#f0feff'); }
      else drawFish(f, t);
    }
    if (g.hawk) { const q = turnPose(g.hawk, 7, t); inTurn(q, () => drawAnimal('hawk', g.hawk.x, g.hawk.y + 8, 1.5, q.flip, t * 2, 'evil', true)); }
    for (const q of g.flying) if (q.t > 0) drawFish({ kind: q.kind, x: lerp(q.x, q.tx, q.t), y: lerp(q.y, q.ty, q.t) - Math.sin(q.t * Math.PI) * 24, vx: q.tx - q.x || 1, vy: (q.t - .5) * 90 }, t);
    if (g.swipe > 0) { const r = this.paw(g), k = 1 - g.swipe / .32, cx = p.x, cy = p.y - 28; ctx.strokeStyle = g.frenzy > 0 ? '#ffb03a' : '#fff'; ctx.lineWidth = 3.5 - k * 2; for (const rr of [r.w - 18, r.w - 28]) { ctx.beginPath(); ctx.arc(cx, cy, rr, p.dir > 0 ? -1 + k * .5 : Math.PI - 1 + k * .5, p.dir > 0 ? .5 + k * .5 : Math.PI + .5 + k * .5); ctx.stroke(); } }
    if (g.stun > 0) for (let k = 0; k < 3; k++) fourPoint(p.x + Math.cos(t * 9 + k * 2.1) * 13, p.y - 36 + Math.sin(t * 9 + k * 2.1) * 4, 3, '#ffe45c');
    if (g.order) { const o = g.order, x = v.w / 2, [c1, c2] = FISH[o.kind]; panel(x - 46, 27, 92, 15, 'rgba(20,14,38,.85)', '#f5d67b'); text('ORDER ' + o.have + '/' + o.need, x - 40, 31, 7, '#fff'); disc(ctx, x + 14, 34.5, 6, 3.5, c1); poly(ctx, [[x + 10, 34.5], [x + 5, 31], [x + 5, 38]], c2); text('+' + o.pay, x + 24, 31, 7, '#9dff8a'); }
    if (night) for (let k = 0; k < 24; k++) { ctx.globalAlpha = .5 + .5 * Math.sin(t * 4 + k); disc(ctx, hash2(k, 4) * v.w + Math.sin(t + k) * 8, hash2(k, 5) * (gy - 30), 1.4, 1.4, '#eaff7a'); } ctx.globalAlpha = 1;
    drawBits(0);
  }
};

/* ---------------- Antarctica: Ice Chute (penguin) ---------------- */
const chuteY = (x, gy) => gy - 14 + Math.sin(x / 190) * 20 + Math.sin(x / 71 + 2) * 7;
function iceShapes(o, y) {                                      // y: the slope's height at the thing
  if (o.kind === 'snowman') return [dot(o.x, y - 7, 6), dot(o.x, y - 17, 4)];
  if (o.kind === 'seal') return [box(o.x - 9, y - 12, 18, 12)];
  if (o.kind === 'spikes') return [box(o.x + 1, y - 10, 30, 10)];
  if (o.kind === 'icicle') return [box(o.x - 6, 0, 12, y - 14)];                // duck under with a belly slide
  if (o.kind === 'orca') return o.up > 0 ? [dot(o.x, y + 16 - Math.sin(o.up * Math.PI) * 28, 10)] : [];
  return [];
}
GAMES[3] = {
  name: 'Ice Chute', animal: 'penguin', skin: 'tuxedo', time: 60, goals: [40, 130, 280], unit: 'fish', pad: ['left', 'right', 'down', 'jump', 'attack'],
  how: 'Toboggan down the ice. Z is your belly slide: a burst of speed that bowls over snowmen and fits under icicles. Hit ramps, then jump again in the air to flip for bonus fish.',
  tips: ["Collect fish. Ramps + Jump again = flip bonus.", "Belly slide bowls over snowmen and seals, fits under icicles.", "Jump spikes and cracks. Don't land mid-flip."],
  keys: 'Space jumps (again in the air to flip), Z or Down belly slides', touch: 'Jump (again in the air to flip), Slide',
  start(v) { return { camX: 0, p: miniBody(110, chuteY(110, v.gy)), next: 420, things: [], fish: [], gaps: [], slide: 0, cool: 0, pad: 0, flip: 0, flips: 0, stage: -1, n: 0, sx: 110 }; },
  meter: g => g.pad > 0 ? { label: 'BOOST! fish x2', value: g.pad / 2.5, color: '#5ce8ff', full: true } : { label: g.cool > 0 ? 'Belly slide...' : 'Belly slide ready', value: 1 - g.cool / 1.4, color: g.cool > 0 ? '#ffd23f' : '#9dff8a' },
  update(g, dt, v) {
    const p = g.p, st = newStage(g, ['', 'ICICLE CAVE', 'ORCA WATERS']);
    g.pad = Math.max(0, g.pad - dt); g.slide = Math.max(0, g.slide - dt); g.cool = Math.max(0, g.cool - dt);
    const slope = (chuteY(p.x + 8, v.gy) - chuteY(p.x - 8, v.gy)) / 16;
    g.speed = approach(g.speed || 120, Math.min(225, 125 + MINI.clock * 1.4) * (g.pad > 0 ? 1.5 : 1) * (g.slide > 0 ? 1.25 : 1) + slope * 90, 260 * dt);
    g.camX += g.speed * dt; g.sx = clamp(g.sx + padX() * 95 * dt, 60, 160);
    if ((padZ() || Keys.is('downk')) && g.cool <= 0 && p.onGround) { g.slide = .65; g.cool = 1.4; Sound.play('jump'); }
    if (Keys.is('downk') && !p.onGround) p.vy = Math.max(p.vy, 300);
    p.x = g.camX + g.sx;
    const floor = x => g.gaps.some(q => x > q.x + 3 && x < q.x + q.w - 3) ? Infinity : chuteY(x, v.gy);
    const wasGround = p.onGround, flipPress = padJump() && !wasGround && p.coyote <= 0;
    if (wasGround && floor(p.x) < Infinity) { p.y = floor(p.x); p.vy = 0; }                       // hug the slope
    p.vx = 0;
    stepBody(p, dt, { speed: 0, jump: ANIMALS.penguin.jump }, { dir: 0, floor });
    p.x = g.camX + g.sx; p.dir = 1;
    if (flipPress && g.flip <= 0 && p.y < chuteY(p.x, v.gy) - 14) { g.flip = .001; Sound.play('possess'); }
    if (g.flip > 0 && g.flip < 1) g.flip = Math.min(1, g.flip + dt / .42);
    if (g.flip >= 1 && !p.onGround) { g.flips++; g.flip = 0; }
    if (p.onGround && !wasGround) {
      if (g.flip > 0 && g.flip < .75) { g.flips = 0; miniHurt('Belly flop'); miniPop('Belly flop!', g.sx * ZOOM, p.y * ZOOM - 40, '#ff8a8a'); }
      else { if (g.flip >= .75) g.flips++; if (g.flips) { miniScore(5 * g.flips * g.flips, g.sx * ZOOM, p.y * ZOOM - 40, '#9dff8a'); miniShout(g.flips > 1 ? 'DOUBLE FLIP!' : 'FLIP!', '#9dff8a'); } g.flips = 0; }
      g.flip = 0;
    }
    if (p.y > chuteY(p.x, v.gy) + 50) { miniHurt('Crevasse'); p.y = chuteY(p.x, v.gy) - 70; p.vy = -100; }
    while (g.next < g.camX + v.w + 220) {
      const x = g.next, i = g.n++, h = k => hash2(i, k), q = h(2);
      const add = (kind, more) => g.things.push(Object.assign({ kind, x }, more));
      const school = (from, len, height, gold) => { for (let k = 0; k < 5; k++) { const fx = from + len * k / 4; g.fish.push({ x: fx, y: chuteY(fx, v.gy) - 10 - Math.sin(k / 4 * Math.PI) * height, gold: gold && k === 2 }); } };
      let used = 30;
      if (i % 7 === 3) { add('ramp'); school(x + 60, 150, 78, true); used = 130; }
      else if (i % 9 === 5) { add('pad'); school(x + 40, 80, 0); used = 40; }
      else if (q < .2 && i > 3) { const w = 44 + h(3) * 30; g.gaps.push({ x, w }); school(x - 14, w + 28, 46); used = w; if (st === 2) add('orca', { x: x + w / 2, up: 0 }); }
      else if (st === 1 && q < .55) { add('icicle'); school(x - 30, 60, 0); used = 20; }
      else if (q < .5) { add('snowman'); school(x - 34, 68, 44, h(4) > .8); }
      else if (q < .75) { add('seal'); school(x - 34, 68, 36); }
      else if (i > 2) { add('spikes'); school(x - 24, 80, 44); }
      else { school(x, 90, 0); }
      g.next += used + g.speed * .7 + h(9) * 70;
    }
    const low = g.slide > 0;
    const whole = beastBox('penguin', p.x, p.y, 1.25, false, 2), me = low ? box(p.x - 9, p.y - 11, 18, 11) : box(whole.x + 1, whole.y, whole.w - 2, whole.h);
    for (const f of g.fish) if (!f.got && touches(box(me.x - 4, me.y - 4, me.w + 8, me.h + 8), [dot(f.x, f.y, 5)])) { f.got = true; miniScore((f.gold ? 5 : 1) * (g.pad > 0 ? 2 : 1), (f.x - g.camX) * ZOOM, f.y * ZOOM - 14, f.gold ? '#ffd23f' : undefined); }
    for (const o of g.things) {
      const y = chuteY(o.x, v.gy);
      if (o.kind === 'orca' && (o.up > 0 || o.x - p.x < g.speed * .56)) o.up = Math.min(1, o.up + dt * .9);
      if (o.kind === 'orca' && o.up >= 1) o.up = 0, o.gone = true;
      if (o.hit) continue;
      if (o.kind === 'ramp' || o.kind === 'pad') {
        if (p.onGround && Math.abs(p.x - o.x) < 13) { o.hit = true; if (o.kind === 'ramp') { p.vy = -430; p.onGround = false; Sound.play('jump'); } else { g.pad = 2.5; miniShout('BOOST!', '#5ce8ff'); Sound.play('star'); } }
        continue;
      }
      if (!touches(me, iceShapes(o, y))) continue;
      o.hit = true;
      if (low && (o.kind === 'snowman' || o.kind === 'seal')) { o.gone = true; burst2(o.x, y - 10, '#fff', 18, 130); miniScore(3, (o.x - g.camX) * ZOOM, y * ZOOM - 30, '#9dff8a'); Sound.play('break'); }
      else if (miniHurt({ snowman: 'Snowman', seal: 'Seal', spikes: 'Ice spikes', icicle: 'Icicle: slide', orca: 'Orca' }[o.kind])) g.pad = 0;
    }
    g.things = g.things.filter(o => !o.gone && o.x > g.camX - 60); g.gaps = g.gaps.filter(q => q.x + q.w > g.camX - 20); g.fish = g.fish.filter(f => !f.got && f.x > g.camX - 10);
  },
  draw(g, t, v) {
    const st = Math.max(0, g.stage), c = g.camX, p = g.p, gy = v.gy;
    if (st === 1) darken('rgba(10,30,80,.55)', v);
    if (st === 2) { darken('rgba(120,50,130,.22)', v); ctx.fillStyle = 'rgba(120,255,190,.18)'; for (let i = 0; i < 3; i++) for (let x = 0; x < v.w; x += 8) ctx.fillRect(x, 24 + i * 15 + Math.sin(x * .025 + t + i) * 11, 8, 12); }
    for (const q of g.gaps) { ctx.fillStyle = '#12406a'; ctx.fillRect(q.x - c, chuteY(q.x, gy) + 14, q.w, v.h); }
    for (let x = -(c % 4); x < v.w + 4; x += 4) {                              // the slope itself
      const wx = x + c;
      if (g.gaps.some(q => wx + 4 > q.x && wx < q.x + q.w)) continue;
      const y = chuteY(wx + 2, gy), seam = Math.floor(wx / 4) % 9 === 0;
      ctx.fillStyle = st === 1 ? '#3a6aa8' : '#bfe4fa'; ctx.fillRect(x, y, 4.5, v.h - y);
      ctx.fillStyle = st === 1 ? '#7ab8e8' : '#ffffff'; ctx.fillRect(x, y, 4.5, 5);
      ctx.fillStyle = st === 1 ? '#284a80' : '#8fc4e8'; ctx.fillRect(x, y + 14 + Math.sin(wx / 30) * 4, 4.5, 3); if (seam) ctx.fillRect(x, y + 6, 1.5, v.h);
    }
    for (const o of g.things) {
      const x = o.x - c, y = chuteY(o.x, gy);
      if (x > v.w + 40) continue;
      if (o.kind === 'snowman') { outlineCircle(x, y - 7, 7, '#fff', '#5a86a8'); outlineCircle(x, y - 18, 5, '#fff', '#5a86a8'); ctx.fillStyle = '#20102a'; ctx.fillRect(x - 3, y - 20, 2, 2); ctx.fillRect(x + 1, y - 20, 2, 2); poly(ctx, [[x - 1, y - 17], [x - 8, y - 16], [x - 1, y - 15]], '#ff8a2a'); ctx.fillStyle = '#e0364f'; ctx.fillRect(x - 5, y - 14, 10, 2.5); }
      else if (o.kind === 'seal') drawAnimal('seal', x, y + 1, 1.35, true, t, 'evil', false);
      else if (o.kind === 'spikes') { drawThorns('ice', x, y, 11, 1); drawThorns('ice', x + 16, chuteY(o.x + 16, gy), 11, 2); }
      else if (o.kind === 'icicle') { poly(ctx, [[x - 9, -4], [x + 9, -4], [x, y - 14]], '#5a9ad0'); poly(ctx, [[x - 6, -4], [x + 3, -4], [x, y - 20]], '#d0f0ff'); }
      else if (o.kind === 'ramp') { poly(ctx, [[x - 16, chuteY(o.x - 16, gy) + 1], [x + 12, y - 14], [x + 12, chuteY(o.x + 12, gy) + 2]], '#3f7ab0'); poly(ctx, [[x - 16, chuteY(o.x - 16, gy)], [x + 12, y - 14], [x + 12, y - 10]], '#fff'); }
      else if (o.kind === 'pad') { for (let k = 0; k < 3; k++) poly(ctx, [[x - 14 + k * 9, y - 1], [x - 8 + k * 9, y - 7], [x - 8 + k * 9, y - 4], [x - 2 + k * 9, y - 1]], Math.floor(t * 9 + k) % 3 ? '#ff9a2a' : '#ffe45c'); }
      else if (o.up > 0) { const oy = y + 16 - Math.sin(o.up * Math.PI) * 28; ctx.save(); ctx.translate(x, oy); ctx.rotate((o.up - .5) * 2.4); ctx.scale(.75, .75); disc(ctx, 0, 0, 12, 18, '#14182a'); disc(ctx, -3, 4, 6, 10, '#fff'); poly(ctx, [[8, -4], [20, -10], [10, 4]], '#14182a'); poly(ctx, [[-4, 14], [-12, 24], [0, 18], [12, 24], [4, 14]], '#14182a'); ctx.fillStyle = '#fff'; ctx.fillRect(-6, -10, 4, 3); ctx.restore(); }
      else { disc(ctx, x, y + 17, 9 + Math.sin(t * 10) * 2, 2, '#e0fafc'); }
    }
    for (const f of g.fish) { const x = f.x - c, y = f.y + Math.sin(t * 6 + f.x) * 1.2, col = f.gold ? '#ffd23f' : '#5ac8f0'; if (x > v.w + 10) continue; disc(ctx, x, y, 6, 3.6, '#2b1b30'); disc(ctx, x, y, 5, 2.6, col); poly(ctx, [[x - 4, y], [x - 9, y - 4], [x - 9, y + 4]], col); ctx.fillStyle = '#20102a'; ctx.fillRect(x + 2, y - 1.5, 1.5, 1.5); }
    const x = p.x - c, blink = MINI.hurtT > 0 && Math.floor(MINI.hurtT * 12) % 2;
    if (g.pad > 0) for (let k = 1; k < 5; k++) { ctx.globalAlpha = .45 - k * .09; drawAnimal('penguin', x - k * 10, p.y, 1.25, false, t, 'orion', false); } ctx.globalAlpha = 1;
    if (!blink) {
      ctx.save(); ctx.translate(x, p.y - 9);
      if (g.flip > 0) ctx.rotate(-g.flip * TAU);
      else if (g.slide > 0) ctx.rotate(Math.PI / 2 + Math.atan((chuteY(p.x + 8, gy) - chuteY(p.x - 8, gy)) / 16));
      else if (p.onGround) ctx.rotate(Math.atan((chuteY(p.x + 8, gy) - chuteY(p.x - 8, gy)) / 16) + .15);
      drawAnimal('penguin', 0, g.slide > 0 ? 8 : 9, 1.25, false, t, 'orion', false);
      ctx.restore();
    }
    drawStar(x, p.y - (g.slide > 0 ? 18 : 27), 3.5, t, '#ffcf4d');
    if (p.onGround && Math.random() < .5) burst2(p.x - 8, p.y - 2, '#fff', 1, 35);
    drawBits(c);
    if (st !== 1) { ctx.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 30; i++) ctx.fillRect(v.w - ((hash2(i, 1) * v.w + t * (40 + i * 3)) % v.w), (hash2(i, 2) * v.h + t * (18 + i)) % v.h, 1.5, 1.5); }
  }
};

/* ---------------- Desert: Serpent Feast (snake) ---------------- */
function duneLedges(v) {
  const gy = v.gy;
  return [{ x: v.w * .08, y: gy - 46, w: 80 }, { x: v.w * .72, y: gy - 46, w: 80 }, { x: v.w * .4, y: gy - 92, w: 80 }];
}
GAMES[4] = {
  name: 'Serpent Feast', animal: 'snake', skin: 'serpent', time: 75, goals: [40, 120, 220], unit: 'points', pad: ['left', 'right', 'down', 'jump', 'attack'],
  how: 'Chase down beetles and grow. Eat again within three seconds to chain up to x5. Leave the purple ones: they are poison. Z strikes scorpions, but never while the stinger is up, and a miss breaks your chain. A chili makes you unstoppable.',
  tips: ["Eat again fast to chain up to x5. Purple is poison.", "Z strikes scorpions when the stinger is down. A miss breaks your chain.", "Watch the ! for tumbleweeds and sandworms."],
  keys: 'Left and Right move, Space jumps, Down drops through ledges, Z strikes', touch: 'Arrows move, Jump, Down drops, Bite strikes',
  start(v) { const p = miniBody(v.w / 2, v.gy); return { p, trail: [], len: 4, food: [], foes: [], worm: null, chain: 0, chainT: 0, hot: 0, strike: 0, cool: 0, next: 0, goldNext: 9, badNext: 5, tired: 0, landed: true, chiliNext: 20, weedNext: 6, wormNext: 12, scorpNext: 1.5, n: 0, stage: -1 }; },
  meter: g => g.hot > 0 ? { label: 'CHILI! unstoppable', value: g.hot / 6, color: '#ff5a2a', full: true } : { label: g.chain > 1 ? 'Chain x' + Math.min(5, g.chain) : 'Eat to chain', value: g.chainT / 3, color: '#ffd23f' },
  spot(g, v, i) {                                               // somewhere to put food: the sand or a ledge
    const l = duneLedges(v), at = Math.floor(hash2(i, 5) * 5);
    const on = at < 3 ? l[at] : { x: 20, y: v.gy, w: v.w - 40 };
    let x = on.x + 8 + hash2(i, 6) * (on.w - 16);
    if (Math.abs(x - g.p.x) < 50 && Math.abs(on.y - g.p.y) < 30) x = on.x + ((x - on.x + on.w / 2) % on.w);
    return { x, y: on.y - 6, lo: on.x + 7, hi: on.x + on.w - 7 };
  },
  update(g, dt, v) {
    const p = g.p, a = ANIMALS.snake, st = newStage(g, ['', 'SANDSTORM', 'WORM SEASON']), ledges = duneLedges(v);
    g.hot = Math.max(0, g.hot - dt); g.strike = Math.max(0, g.strike - dt); g.cool = Math.max(0, g.cool - dt); g.tired = Math.max(0, g.tired - dt);
    if ((g.chainT = Math.max(0, g.chainT - dt)) <= 0) g.chain = 0;
    if (Keys.pressed('downk') && p.onGround && p.y < v.gy - 2) { p.drop = .22; p.onGround = false; p.coyote = 0; }
    stepBody(p, dt, a, { floor: () => v.gy, ledges, pace: g.hot > 0 ? 1.55 : g.tired > 0 ? .45 : 1.1 });
    p.x = clamp(p.x, 12, v.w - 12);
    if (padZ()) { if (g.cool > 0 || g.tired > 0) { if (g.tired > 0) Sound.play('deny'); } else { g.strike = .18; g.cool = .6; g.landed = false; Sound.play('slash'); } }
    if (!g.landed && g.strike <= 0) {                      // snapped at nothing: the chain goes, and so does your breath
      g.landed = true; if (g.hot <= 0) { if (g.chain > 1) miniShout('MISSED! Chain lost', '#ff8a8a'); g.chain = 0; g.chainT = 0; g.tired = .8; }
    }
    if (g.strike > 0) p.x = clamp(p.x + p.dir * 190 * dt, 12, v.w - 12);
    const last = g.trail[0];
    if (!last || Math.hypot(last.x - p.x, last.y - p.y) > 1.5) g.trail.unshift({ x: p.x, y: p.y });
    g.trail.length = Math.min(g.trail.length, 220);
    const put = kind => g.food.push(Object.assign({ kind, life: kind === 'bug' ? 9 : kind === 'bad' ? 10 : 7 }, this.spot(g, v, ++g.n)));
    if (g.food.filter(f => f.kind === 'bug').length < (st ? 3 : 2) && (g.next -= dt) <= 0) { put('bug'); g.next = .7; }
    if ((g.badNext -= dt) <= 0) { put('bad'); g.badNext = 6.5 - st * 1.5; }
    if ((g.goldNext -= dt) <= 0) { put('gold'); g.goldNext = 13; }
    if ((g.chiliNext -= dt) <= 0) { put('chili'); g.chiliNext = 26; }
    if (g.foes.filter(o => o.kind === 'scorp').length < 1 + st && (g.scorpNext -= dt) <= 0) {
      const i = ++g.n, on = hash2(i, 2) > .65 ? ledges[Math.floor(hash2(i, 3) * 3)] : { x: 0, y: v.gy, w: v.w };
      const left = p.x > on.x + on.w / 2;                                            // the far end from you
      g.foes.push({ kind: 'scorp', x: left ? on.x + 6 : on.x + on.w - 6, y: on.y, lo: on.x + 6, hi: on.x + on.w - 6, v: (left ? 1 : -1) * (30 + st * 11), born: .8, c: hash2(i, 8) * 2.6 }); g.scorpNext = 3.5;
    }
    if ((g.weedNext -= dt) <= 0) { const left = hash2(++g.n, 9) > .5; g.foes.push({ kind: 'weed', x: left ? -8 : v.w + 8, y: v.gy - 30, vy: 0, v: (left ? 1 : -1) * (50 + st * 16), born: 1 }); g.weedNext = st === 1 ? 3 : 6.5; }
    if (st > 0 && !g.worm && (g.wormNext -= dt) <= 0) { g.worm = { x: clamp(p.x + p.vx * .7, 24, v.w - 24), t: 0 }; g.wormNext = st === 2 ? 5 : 9; }
    const me = beastBox('snake', p.x, p.y, 1.25, p.dir < 0, 1);
    const bite = g.strike > 0 ? box(p.dir > 0 ? p.x - 4 : p.x - 30, p.y - 20, 34, 20) : null;
    for (const f of g.food) {
      f.life -= dt;
      if (f.kind === 'bug' || f.kind === 'gold') {          // it hears you coming and runs for it; at the end of its ledge it is cornered
        const dx = f.x - p.x; f.run = Math.abs(dx) < 74 && Math.abs(f.y - p.y) < 26 && g.hot <= 0;
        if (f.run) { f.d = Math.sign(dx) || 1; f.x = clamp(f.x + f.d * (f.kind === 'gold' ? 74 : 46 + st * 9) * dt, f.lo, f.hi); }
      }
      if (f.eaten || !touches(box(me.x - 2, me.y - 2, me.w + 4, me.h + 4), [dot(f.x, f.y, 5)])) continue;
      if (f.kind === 'bad' && g.hot > 0) { f.eaten = true; burst2(f.x, f.y, '#b05cff', 8, 60); continue; }
      f.eaten = true; g.landed = true; burst2(f.x, f.y, f.kind === 'chili' ? '#ff5a2a' : f.kind === 'bad' ? '#b05cff' : '#ffe45c', 8, 60);
      if (f.kind === 'bad') { g.chain = 0; g.chainT = 0; g.tired = 1.4; miniShout('POISON! Chain lost', '#c98bff'); Sound.play('deny'); continue; }
      if (f.kind === 'chili') { g.hot = 6; miniShout('CHILI!', '#ff5a2a'); Sound.play('star'); continue; }
      g.chain++; g.chainT = 3; g.len = Math.min(26, g.len + 1);
      miniScore((f.kind === 'gold' ? 5 : 1) * Math.min(5, g.chain), f.x * ZOOM, f.y * ZOOM - 16, f.kind === 'gold' ? '#ffd23f' : undefined);
    }
    const hurt = why => { if (g.hot > 0 || !miniHurt(why)) return; g.chain = 0; g.len = Math.max(4, g.len - 4); p.vy = -220; p.onGround = false; };
    for (const o of g.foes) {
      if (o.born > 0) { o.born -= dt; continue; }
      if (o.kind === 'scorp') { o.x += o.v * dt; if (o.x < o.lo || o.x > o.hi) { o.v *= -1; o.x = clamp(o.x, o.lo, o.hi); } }
      else { o.x += o.v * dt; o.vy += 420 * dt; o.y += o.vy * dt; if (o.y > v.gy - 9) { o.y = v.gy - 9; o.vy = -130 - hash2(Math.floor(o.x), 3) * 55; } }
      if (o.kind === 'scorp') { o.c += dt; o.up = o.c % 2.6 > 1.35; }      // stinger up, stinger down
      const shape = o.kind === 'scorp' ? [beastBox('scorpion', o.x, o.y, 1.15, o.v < 0, 2, 'evil')] : [dot(o.x, o.y, 8)];
      if (bite && o.up && g.hot <= 0 && touches(bite, shape)) { g.landed = true; g.strike = 0; hurt('Stinger'); continue; }
      if ((bite && touches(bite, shape)) || (g.hot > 0 && touches(me, shape))) { o.gone = true; g.landed = true; burst2(o.x, o.y - 6, '#c86a3a', 14, 100); miniScore(o.kind === 'scorp' ? 3 : 1, o.x * ZOOM, o.y * ZOOM - 20, '#9dff8a'); Sound.play('break'); }
      else if (touches(me, shape)) { hurt(o.kind === 'scorp' ? 'Scorpion' : 'Tumbleweed'); if (o.kind === 'weed') o.gone = true; }
    }
    if (g.worm) {
      const w = g.worm; w.t += dt;
      w.h = w.t < 1.1 ? 0 : Math.sin(clamp((w.t - 1.1) / 1.1, 0, 1) * Math.PI) * 74;
      if (w.t >= 1.1 && w.t - dt < 1.1) { burst2(w.x, v.gy, '#e8c080', 20, 140); MINI.shake = .2; Sound.play('break'); }
      if (w.h > 10 && touches(me, [box(w.x - 11, v.gy - w.h, 22, w.h)])) hurt('Sandworm');
      if (w.t > 2.2) g.worm = null;
    }
    g.food = g.food.filter(f => !f.eaten && f.life > 0); g.foes = g.foes.filter(o => !o.gone && o.x > -30 && o.x < v.w + 30);
  },
  draw(g, t, v) {
    const b = BIOMES[4], st = Math.max(0, g.stage), p = g.p, gy = v.gy;
    if (st === 2) darken('rgba(90,30,80,.24)', v);
    for (let i = 0; i < 6; i++) { const x = i * v.w / 5 + hash2(i, 3) * 40; ctx.fillStyle = 'rgba(70,116,60,.8)'; ctx.fillRect(x, gy - 34 - hash2(i, 4) * 18, 6, 56); ctx.fillRect(x - 7, gy - 24, 7, 4); ctx.fillRect(x - 7, gy - 32, 4, 9); ctx.fillRect(x + 6, gy - 16, 7, 4); ctx.fillRect(x + 9, gy - 25, 4, 10); }
    miniGround(b, 0, gy, v.w, v.h);
    for (const l of duneLedges(v)) miniLedge(b, l.x, l.y, l.w);
    if (g.worm) {
      const w = g.worm;
      if (w.t < 1.1) { for (let k = 0; k < 7; k++) disc(ctx, w.x - 15 + k * 5, gy - Math.abs(Math.sin(t * 18 + k)) * (2 + w.t * 5), 2.4, 2, k % 2 ? '#c99a5b' : '#f0d098'); text('!', w.x, gy - 26, 12, '#ff5a2a', 'center'); }
      else { for (let y = gy - 4; y > gy - w.h; y -= 9) outlineCircle(w.x + Math.sin(y * .08 + t * 6) * 2, y, 11, Math.floor(y / 9) % 2 ? '#c87a6a' : '#b4645a'); const top = gy - w.h; outlineCircle(w.x, top, 12, '#c87a6a'); disc(ctx, w.x, top - 2, 8, 6, '#3a1420'); for (let k = -2; k <= 2; k++) poly(ctx, [[w.x + k * 3.4 - 1.5, top - 7], [w.x + k * 3.4 + 1.5, top - 7], [w.x + k * 3.4, top - 2]], '#fdf4dc'); }
    }
    for (const f of g.food) {
      if (f.life < 2 && Math.floor(t * 9) % 2) continue;
      const x = f.x, y = f.y + Math.sin(t * 5 + f.x) * 1;
      if (f.kind === 'chili') { poly(ctx, [[x - 6, y - 1], [x + 2, y - 4], [x + 6, y], [x + 1, y + 4]], '#e0243a'); ctx.fillStyle = '#4a8a2a'; ctx.fillRect(x + 4, y - 4, 3, 3); }
      else { const c = f.kind === 'gold' ? '#ffd23f' : f.kind === 'bad' ? '#a24bff' : '#3ab0a0'; if (f.run && Math.floor(t * 14) % 2) { ctx.fillStyle = 'rgba(240,208,152,.9)'; ctx.fillRect(x - f.d * 9 - 1, y + 3, 3, 2); ctx.fillRect(x - f.d * 13 - 1, y + 1, 2, 2); } ctx.fillStyle = '#20102a'; for (let k = -1; k <= 1; k++) ctx.fillRect(x + k * 3.5 - 1, y + 2, 1.5, 4); outlineCircle(x, y, 4, c); outlineCircle(x + 4.5, y, 2.2, '#20303a'); ctx.fillStyle = '#e8fff8'; ctx.fillRect(x - 2, y - 2.5, 2, 1.5); if (f.kind === 'gold') fourPoint(x - 6, y - 6 + Math.sin(t * 8) * 2, 3, '#fff6b0'); if (f.kind === 'bad') for (let k = 0; k < 3; k++) { const q = (t * .9 + k / 3) % 1; disc(ctx, x - 4 + k * 4, y - 6 - q * 9, 1.8 * (1 - q) + .5, 1.8 * (1 - q) + .5, 'rgba(190,110,255,' + (1 - q) + ')'); } }
    }
    for (const o of g.foes) {
      if (o.born > 0 && o.kind === 'weed') { if (Math.floor(t * 8) % 2) text(o.x < 0 ? '! \u25b6' : '\u25c0 !', o.x < 0 ? 16 : v.w - 16, gy - 26, 11, '#ff5a2a', 'center'); continue; }
      if (o.born > 0) { if (Math.floor(t * 8) % 2) for (let k = -2; k <= 2; k++) disc(ctx, o.x + k * 4, o.y - 2, 2, 2, '#f0d098'); continue; }
      if (o.kind === 'scorp') castFlat('scorpion', o.x, o.y, 1.15, o.v < 0, t, true, gy), o.dir = o.v, inTurn(turnPose(o, 7, t), () => drawAnimal('scorpion', o.x, o.y, 1.15, turnPose(o, 7, t).flip, t, 'evil', true)), o.up && (softGlow(o.x - Math.sign(o.v) * 7, o.y - 19, 11, '#ff3b5c', .75 + Math.sin(t * 16) * .15), poly(ctx, [[o.x - 3, o.y - 34], [o.x + 3, o.y - 34], [o.x, o.y - 28]], '#ff5c74'));
      else { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.x / 9); ctx.strokeStyle = '#7a5428'; ctx.lineWidth = 1.5; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(0, 0, 9, 4 + k, k * .8, 0, TAU); ctx.stroke(); } ctx.restore(); }
    }
    const blink = MINI.hurtT > 0 && Math.floor(MINI.hurtT * 12) % 2;
    if (!blink) {                                                  // the growing tail follows the path the head took
      let left = 7, n = 0; const seg = [];
      for (let i = 1; i < g.trail.length && n < g.len; i++) {
        const a = g.trail[i - 1], c = g.trail[i]; left += Math.hypot(a.x - c.x, a.y - c.y);
        if (left >= 6) { left = 0; seg.push(c); n++; }
      }
      for (let i = seg.length - 1; i >= 0; i--) { const s = seg[i], r = 4.6 - 2.6 * i / Math.max(8, g.len); outlineCircle(s.x, s.y - r - 1 + Math.sin(t * 9 - i * .9) * 1.3, r, g.hot > 0 ? (i % 2 ? '#ff7a2a' : '#ffd23f') : i % 2 ? '#5cb338' : '#3f8a22'); if (i % 2 === 0) { ctx.fillStyle = '#e9f5a1'; ctx.fillRect(s.x - 1, s.y - r - 1 + Math.sin(t * 9 - i * .9) * 1.3, 2, 2); } }
    }
    p.shade = gy; drawHero('snake', p, 0, t, Math.abs(p.vx) > 8);
    if (g.tired > 0) for (let i = 0; i < 3; i++) { const q = (t * 1.5 + i / 3) % 1; disc(ctx, p.x + p.dir * (8 + q * 10), p.y - 16 - q * 7, 1.7, 2.4, 'rgba(160,225,255,' + (1 - q) + ')'); }
    if (g.strike > 0) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(p.x + p.dir * 10, p.y - 8 + k * 5); ctx.lineTo(p.x + p.dir * 22, p.y - 8 + k * 7); ctx.stroke(); } }
    drawBits(0);
    if (st === 1) { darken('rgba(196,144,96,.28)', v); ctx.fillStyle = 'rgba(255,225,170,.5)'; for (let i = 0; i < 44; i++) ctx.fillRect((hash2(i, 1) * v.w + t * (220 + i * 5)) % v.w, hash2(i, 3) * v.h, 4 + hash2(i, 4) * 12, 1); }
  }
};
