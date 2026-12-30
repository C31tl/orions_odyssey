/* =====================================================================
   SMALL THINGS  -  the world has a sense of humour, and keeps it to itself.
   None of it stops the game, most of it happens only now and then, and
   whoever comes on also goes off again on their own legs or wings.
   ===================================================================== */
const quipsSeen = () => Save.quips = Save.quips || {};

/* ---------- a few words, in a bubble over whoever says them ---------- */
let QUIP = null;
function quip(line, who, secs) { QUIP = { line, who, t: 0, len: secs || Math.max(1.7, line.length / 16 + 1.1), level: G.level }; }
const overPlayer = () => { const p = G.player; return [p.x + p.w / 2, p.y - (p.form ? 14 : 16)]; };
function drawQuip() {
  const q = QUIP; if (!q || hushed) return; const at = q.who(); if (!at) { QUIP = null; return; }
  const k = easeOut(clamp(q.t / .14, 0, 1)), f = fitLines(q.line, 8, 130), w = Math.ceil(f.w) + 14, h = f.rows.length * 10 + 7, cx = clamp(at[0], G.cam.x + w / 2 + 4, G.cam.x + W - w / 2 - 4), y = Math.max(G.cam.y + 46, at[1] - h - 7);
  ctx.save(); ctx.globalAlpha *= clamp((q.len - q.t) / .25, 0, 1); ctx.translate(cx, y + h); ctx.scale(.7 + k * .3, .7 + k * .3); ctx.translate(-cx, -y - h);
  const tx = clamp(at[0], cx - w / 2 + 8, cx + w / 2 - 8); poly(ctx, [[tx - 5, y + h - 2], [tx + 5, y + h - 2], [tx, y + h + 6]], '#1a1430'); ctx.fillStyle = '#1a1430'; ctx.fillRect(cx - w / 2 - 1, y - 1, w + 2, h + 2); ctx.fillStyle = '#fff8e8'; ctx.fillRect(cx - w / 2, y, w, h); poly(ctx, [[tx - 3, y + h - 1], [tx + 3, y + h - 1], [tx, y + h + 3]], '#fff8e8');
  f.rows.forEach((r, i) => text(r, cx, y + 5 + i * 10, 8, '#2a2140', 'center', false)); ctx.restore();
}

/* ---------- faces the art did not have: eyes shut, and a flipper to the brow ---------- */
let MOOD = null;                                            // [kind, the look being asked for, the look to give]
const SALUTE = [[[2, 8], [1, 8], [0, 7], [0, 6]], [[3, 7], [2, 7], [1, 6], [0, 5], [0, 4], [1, 3], [2, 3], [3, 2], [3, 3], [4, 2]]];
function animalSprite__moods(previous, kind, frame, mode) {
  if (MOOD && MOOD[0] === kind && MOOD[1] === mode) mode = MOOD[2];
  if (/^pose:/.test(mode)) return penguinPose(mode.slice(5)); if (!/^(shut|salute|nap)/.test(mode)) return previous(kind, frame, mode);
  const key = kind + frame + mode; if (spriteCache[key]) return spriteCache[key];
  const a = ART[kind], base = mode.split(':')[1] || 'free', rows = a.body.concat(a.legs[frame]).map(r => [...r]); let pal = a.pal.slice(); if (mode === 'nap') pal = pal.map(c => shadeHex(c, -28));
  if (mode.startsWith('salute')) { for (const [x, y] of [[2, 8], [2, 9], [1, 10], [2, 10]]) if (rows[y][x] === 'b') rows[y][x] = '.'; for (const [x, y] of SALUTE[+mode[6] - 1]) rows[y][x] = 'b'; }
  const shut = mode === 'nap' || mode.startsWith('shut');
  return (spriteCache[key] = rasterize(rows.map(r => r.join('')), { a: pal[0], b: pal[1], c: pal[2], d: pal[3], k: '#14101c', w: shut ? pal[0] : '#ffffff', e: shut ? pal[1] : { orion: '#3df5ff' }[base] || '#1a1020' }));
}
function withMood(mood, fn) { const was = MOOD; MOOD = mood; try { fn(); } finally { MOOD = was; } }
function sleepyZ(x, y, t, n = 2) { for (let i = 0; i < n; i++) { const k = (t * .34 + i / n) % 1; ctx.save(); ctx.globalAlpha *= Math.sin(k * Math.PI) * .9; text('z', x + 4 + k * 7 + Math.sin(k * 6 + i) * 2, y - k * 15, 6 + k * 2.5, '#e8f0ff', 'center'); ctx.restore(); } }

/* ---------- 1. somebody small lands on Orion's head ---------- */
const PERCH_ART = {
  sit: ['...hhh...', '..hhheho.', '..hhhhh..', 'wwbrrr...', 'twwbrr...', '.ttbb....', '...l.l...'], look: ['...hhh...', '.ohehhh..', '..hhhhh..', 'wwbrrr...', 'twwbrr...', '.ttbb....', '...l.l...'],
  peck: ['.........', '..bb.....', 'wwbbhhh..', 'twwbhehh.', '.ttrrhho.', '...rr..o.', '...l.l...'], up: ['..w......', '..ww.hhh.', '..wwhheho', '.wwbbhhh.', 'ttbbrrr..', '..bbrr...', '.........'],
  mid: ['.....hhh.', '....hheho', 'wwwbbhhh.', 'twwwbrr..', '..bbrr...', '.........', '.........'], down: ['.....hhh.', '....hheho', '..bbbhhh.', 'ttbwwrr..', '..wwwr...', '..ww.....', '..w......']
};
const PERCH_PAL = [
  { h: '#7a5a3c', b: '#8d6a47', w: '#5f452d', t: '#4a3522', r: '#e8683a', e: '#1a1020', o: '#e8b04a', l: '#4a3522' }, { h: '#f2c230', b: '#d9a424', w: '#8a6a1c', t: '#5f4a16', r: '#ffe07a', e: '#1a1020', o: '#5a4a5a', l: '#5a4a3a' },
  { h: '#4f9a4a', b: '#3f7f3f', w: '#2f5f34', t: '#274c2b', r: '#d8e8a0', e: '#1a1020', o: '#e8903a', l: '#4a3a2a' }, null, { h: '#c9a06a', b: '#b0854f', w: '#7a5836', t: '#4f3a26', r: '#f2dfb8', e: '#1a1020', o: '#3a2f2f', l: '#4f3a26' }];
let VISIT = null, still = { t: 0, x: 0, y: 0, roll: null };
const perchSprite = (b, pose) => airSprite('perch' + b + pose, PERCH_ART[pose], PERCH_PAL[b]);
const hatHeight = () => headOf(orionSprites.idle).up;
const headSpot = p => [p.x + p.w / 2 + (p.dir < 0 ? -1 : 1), p.y + p.h + 1 - hatHeight() + 1];
function flatWay(p, d) {                                    // level, empty ground all the way off the screen, for somebody who walks
  const ty = Math.floor((p.y + p.h + 4) / T), x0 = Math.floor(mid(p) / T); let n = 0;
  for (; n < 27; n++) { const tx = x0 + d * n; if (tx < 1 || tx > G.level.w - 2 || !isSolidTile(tileAt(tx, ty)) || tileAt(tx, ty - 1) !== ' ' && tileAt(tx, ty - 1) !== 'c' && tileAt(tx, ty - 1) !== '.') break; } return n;
}
function visitWelcome(p) {
  if (G.boss && !G.boss.gone || G.tutorial || G.umbraFight || G.tester || indoors() || isNight() || TW.kind === 'dark' || ['rain', 'storm', 'blizzard'].includes(TW.sky) || G.cold > .4) return false;
  return !G.enemies.some(e => !e.dead && e.state === 'active' && Math.abs(e.x - p.x) < 170) && !G.shots.some(s => !s.friendly);
}
function visitCome(p) {
  const b = G.biomeIndex, vw = viewW(), dirs = Math.random() < .5 ? [1, -1] : [-1, 1];
  if (b === 3) { const d = dirs.find(q => { const need = q > 0 ? G.cam.x + vw - mid(p) : mid(p) - G.cam.x; return flatWay(p, q) * T > need + 14; }); if (!d) return; VISIT = { chick: true, at: 'in', t: 0, side: d, x: d > 0 ? G.cam.x + vw + 14 : G.cam.x - 14, y: p.y + p.h, dir: -d, stay: rand(6, 9), step: 0 }; return; }
  const d = dirs[0], [hx, hy] = headSpot(p), sx = d > 0 ? G.cam.x + vw + 14 : G.cam.x - 14, sy = Math.max(G.cam.y - 6, hy - rand(70, 105)); VISIT = { at: 'in', t: 0, sx, sy, x: sx, y: sy, dur: clamp(Math.hypot(hx - sx, hy - sy) / 105, 1.5, 3.2), dir: -d, stay: rand(6, 10), acts: 0, next: .9, pose: 'mid' };
}
function visitLeave(V, scared) {
  if (V.at === 'out') return; const flying = V.at === 'in'; V.at = 'out'; V.t = 0; V.scared = scared; if (V.chick) { V.dir = V.side; return; }
  V.vx = flying ? V.dir * 70 : V.dir * 18; V.vy = flying ? -20 : scared ? -95 : -60; if (!flying) { Sound.play('flap'); if (scared) V.feather = { x: V.x - V.dir * 3, y: V.y - 3, t: 0 }; }
}
function visitTick(dt) {
  const p = G.player, calm = !p.form && p.onGround && Math.abs(p.vx) < 4 && !p.oops && !(p.stun > 0) && !(p.attackTime > 0) && !flying(p) && Math.abs(p.x - still.x) < 1 && Math.abs(p.y - still.y) < 1; still.x = p.x; still.y = p.y;
  if (!calm) { still.t = 0; still.roll = null; } else still.t += dt;
  if (!VISIT && calm && still.t > 5 && still.roll === null) { still.roll = Math.random(); if (still.roll < .25 && visitWelcome(p)) visitCome(p); }
  const V = VISIT; if (!V) return; V.t += dt; if (V.feather) { V.feather.t += dt; if (V.feather.t > 3.2) V.feather = null; }
  if (!calm && V.at !== 'out') visitLeave(V, true); const off = V.x < G.cam.x - 18 || V.x > G.cam.x + viewW() + 18 || V.y < G.cam.y - 20;
  if (V.chick) {
    const spot = mid(p) + V.side * 16;
    if (V.at === 'in') { const go = Math.min(24 * dt, Math.abs(V.x - spot)); V.x -= V.side * go; V.step += go; if (Math.abs(V.x - spot) < .5) { V.at = 'sit'; V.t = 0; } }
    else if (V.at === 'sit') { if (V.t > V.stay) visitLeave(V); }
    else { if (V.t > (V.scared ? .3 : .5)) { const go = (V.scared ? 46 : 24) * dt, tx = Math.floor((V.x + V.side * 8) / T), ty = Math.floor((V.y + 4) / T); if (isSolidTile(tileAt(tx, ty)) && !isSolidTile(tileAt(tx, ty - 1))) { V.x += V.side * go; V.step += go; } } if (off) VISIT = null; }
    return;
  }
  if (V.at === 'in') {
    const k = clamp(V.t / V.dur, 0, 1), [hx, hy] = headSpot(p), u = 1 - Math.pow(1 - k, 1.7), v = 1 - Math.pow(1 - k, 1.25); V.x = lerp(V.sx, hx, u); V.y = lerp(V.sy, hy, v) - Math.sin(k * Math.PI) * 9 + Math.sin(V.t * 8) * 1.6 * (1 - k) - Math.max(0, 1 - (1 - k) * 7) * (1 - k) * 60; V.beat = V.t * (9 + k * 5);
    if (k >= 1) { V.at = 'sit'; V.t = 0; V.x = hx; V.y = hy; V.landed = 0; Sound.cry('bird', 1.5, .3); }
  } else if (V.at === 'sit') {
    [V.x, V.y] = headSpot(p); V.next -= dt; if (V.next <= 0) { V.pose = V.pose === 'sit' || V.pose === 'mid' ? choice(['look', 'peck', 'turn', 'look']) : 'sit'; V.poseAt = V.t; V.next = V.pose === 'sit' ? rand(.6, 1.5) : V.pose === 'peck' ? .55 : rand(.5, .9); if (V.pose === 'turn') { V.dir = -V.dir; V.hop = V.t; V.pose = 'sit'; } }
    if (V.t > V.stay) visitLeave(V);
  } else { const ready = V.scared ? .06 : .34; if (V.t < ready) return; V.vx = approach(V.vx, V.dir * 165, 210 * dt); V.vy = approach(V.vy, -34, 90 * dt); V.x += V.vx * dt; V.y += (V.vy + Math.sin(V.t * 9) * 16) * dt; V.beat = V.t * 13; if (off && !V.feather) VISIT = null; }
}
function drawVisit() {
  const V = VISIT; if (!V) return; const T0 = V.t;
  if (V.feather) { const f = V.feather, y = Math.min(f.y + f.t * 13, groundBelow(f.x, f.y) - 1), a = Math.sin(f.t * 2.6) * .7; ctx.save(); ctx.globalAlpha *= clamp((3.2 - f.t) / .5, 0, 1); ctx.translate(f.x + Math.sin(f.t * 2.6) * 7, y); ctx.rotate(a); ctx.fillStyle = PERCH_PAL[G.biomeIndex].w; ctx.fillRect(-3, -1, 6, 1.6); ctx.fillStyle = PERCH_PAL[G.biomeIndex].r; ctx.fillRect(-1, -1, 3, .8); ctx.restore(); }
  if (V.chick) {
    const walk = V.at === 'in' || V.at === 'out' && T0 > (V.scared ? .3 : .5), jump = V.at === 'out' && V.scared && T0 < .3 ? Math.sin(T0 / .3 * Math.PI) * 6 : 0, look = V.at === 'sit' && T0 % 3.2 > 1.9 && T0 % 3.2 < 2.9, flip = V.at === 'sit' ? (look ? V.side < 0 : V.side > 0) : V.dir < 0;
    const cheer = V.at === 'sit' && T0 > 1 && T0 < 1.5 ? Math.abs(Math.sin((T0 - 1) * Math.PI * 4)) * 2 : 0; castFlat('penguin', V.x, V.y, .75, flip, V.step * .3, walk, V.y, .8);
    leaning(V.x, V.y, walk ? Math.sin(V.step * .75) * .13 : 0, () => drawAnimal('penguin', V.x, V.y + 1 - jump - cheer, .75, flip, walk ? V.step * .16 : 0, 'free', walk)); return;
  }
  let pose = V.pose || 'sit', y = V.y; if (V.at === 'in' || V.at === 'out') { pose = V.at === 'out' && !V.scared && T0 < .34 ? (T0 < .17 ? 'up' : 'mid') : ['up', 'mid', 'down', 'mid'][Math.floor((V.beat || 0)) % 4]; if (V.at === 'out' && V.scared && T0 < .06) pose = 'up'; }
  else { if (pose === 'mid') pose = 'sit'; if (pose === 'peck' && Math.floor((T0 - V.poseAt) * 8) % 2) pose = 'sit'; if (T0 < .12) pose = 'up'; const h = T0 - (V.hop || -9); if (h < .18) y -= Math.sin(h / .18 * Math.PI) * 3; }
  const s = perchSprite(G.biomeIndex, pose), squat = V.at === 'sit' && T0 < .2 ? Math.sin(T0 / .2 * Math.PI) * .18 : 0; ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(Math.round(V.x), y); ctx.scale(V.dir < 0 ? -1 : 1, 1 - squat); ctx.drawImage(s, -s.width / 2, -s.height, s.width, s.height); ctx.restore();
}

/* ---------- 2. the third time you land on the same squirrel, it has had enough ---------- */
function Enemy_takeHit__gaveUp(previous, how, dir) {
  const was = this.state; previous.call(this, how, dir); if (how !== 'stomp' || was === 'dazed' || this.state !== 'dazed' || this.kind !== 'squirrel') return;
  this.bops = (this.bops || 0) + 1; this.flag = this.bops >= 3 ? this.t : undefined;
}
function drawSurrender(e) {
  const up = easeOut(clamp((e.t - e.flag - .45) / .35, 0, 1)) * clamp((e.daze - .15) / .35, 0, 1); if (up <= 0) return; const d = e.dir < 0 ? -1 : 1, x = Math.round(e.x + e.w / 2 + d * 9), by = Math.round(e.y + e.h - 2), h = Math.round(17 * up), t = e.t - e.flag, sway = Math.sin(t * 5) * 1.2 * up;
  ctx.save(); ctx.translate(x, by); ctx.rotate(sway * .07); ctx.fillStyle = '#4a2f18'; ctx.fillRect(-1, -h, 2, h); ctx.fillStyle = '#8a5f34'; ctx.fillRect(-1, -h, 1, h);
  if (h > 8) for (let i = 0; i < 10; i++) { const w = Math.round(Math.sin(t * 8 - i * .8) * i * .14), top = -h + w; ctx.fillStyle = '#8f93a8'; ctx.fillRect(d * (i + 1) - (d < 0 ? 1 : 0), top - 1, 1, 9); ctx.fillStyle = Math.sin(t * 8 - i * .8) > .3 ? '#dfe3f2' : '#ffffff'; ctx.fillRect(d * (i + 1) - (d < 0 ? 1 : 0), top, 1, 7); }
  ctx.restore();
}
/* ---------- 3. a dazed penguin still knows its duty ---------- */
function Enemy_draw__funny(previous, ...args) {
  if (this.state !== 'dazed') { this.dazedAt = undefined; return previous.apply(this, args); } if (this.dazedAt === undefined) this.dazedAt = this.t;
  const u = (this.t - this.dazedAt - .5) % 2.3; let look = null; if (this.kind === 'penguin' && this.t - this.dazedAt > .5) look = u < .1 || u > 1.25 && u < 1.36 ? 'salute1' : u < 1.25 ? 'salute2' : null;
  if (look) withMood(['penguin', 'free', look], () => previous.apply(this, args)); else previous.apply(this, args); if (this.flag !== undefined) drawSurrender(this);
}

/* ---------- 4. leave the bear standing about and he nods off ---------- */
const NOD = { wait: 7, down: 2.2, sleep: 5.4, jolt: .3, look: 1.7 };
let nod = 0;
function nodTick(p, dt) { const rest = p.form === 'bear' && p.onGround && Math.abs(p.vx) < 4 && !(p.attackTime > 0) && !(p.stun > 0) && !p.oops && !bossFight() && !p.inWater && !flying(p); nod = rest ? nod + dt : 0; const end = NOD.wait + NOD.down + NOD.sleep, all = end + NOD.jolt + NOD.look; if (nod - dt < end && nod >= end) Sound.play('tick'); if (nod > all) nod = -6; }
function Player_draw__nodsOff(previous) {
  if (this !== G.player || this.form !== 'bear' || nod <= NOD.wait) return previous.call(this);
  const t = nod - NOD.wait, cx = this.x + this.w / 2, by = this.y + this.h + 1, d = this.dir < 0 ? -1 : 1, asleep = t < NOD.down + NOD.sleep, j = t - NOD.down - NOD.sleep, br = Math.sin(t * 1.9); let lean = 0, sy = 1, hop = 0, shut = false, away = false;
  if (asleep) { const k = easeInOut(clamp(t / NOD.down, 0, 1)), dip = Math.max(0, Math.sin(clamp((t - .7) / .5, 0, 1) * Math.PI)) * .05; lean = k * .13 + dip * (t < NOD.down ? 1 : 0) + br * .012 * k; const late = clamp((t - NOD.down - NOD.sleep + .7) / .7, 0, 1); lean += late * late * .17; sy = 1 - k * .05 + br * .018 * k; shut = t > .5 && !(t > 1.25 && t < 1.5); }
  else if (j < NOD.jolt) { const k = j / NOD.jolt; lean = (1 - k) * .3 - Math.sin(k * Math.PI) * .12; sy = 1 + Math.sin(k * Math.PI) * .09; hop = Math.sin(k * Math.PI) * 3; }
  else { const k = j - NOD.jolt; away = k > .35 && k < 1.05; }
  const dir = this.dir; ctx.save(); ctx.translate(cx, by - hop); ctx.rotate(lean * d); ctx.scale(away ? -1 : 1, sy); ctx.translate(-cx, -by); if (shut) withMood(['bear', 'orion', 'shut:orion'], () => previous.call(this)); else previous.call(this); ctx.restore(); this.dir = dir;
  if (asleep && t > NOD.down) sleepyZ(cx + d * 9, by - 21, t);
}

/* ---------- 7. an elephant, hiding ---------- */
const HIDER = { at: [1, 3, 0] }; let hider = null;
function findHider() {
  hider = null; if (G.tutorial || G.umbraFight || G.biomeIndex !== HIDER.at[0] || G.levelIndex !== HIDER.at[1] || G.stageIndex !== HIDER.at[2]) return; const L = G.level, clear = x => L.grid[SURFACE][x] === '#' && [1, 2, 3, 4, 5].every(k => L.grid[SURFACE - k][x] === ' ');
  const inside = x => { const q = placeAt(x * T); return !!q && !PLACES[q.kind].sky; }, busy = x => inside(x) || (SIG.parts || []).some(q => x > q.x0 / T - 1 && x < q.x1 / T + 1) || (L.spans || []).some(([a, b]) => x >= a && x <= b) || G.checkpoints.some(k => Math.abs(k.x / T - x) < 5);
  let best = null; for (let x = 24; x < L.w - 24; x++) { let n = 0; while (n < 11 && clear(x + n) && !busy(x + n)) n++; if (n >= 7 && (!best || n > best[1])) best = [x, n]; } if (best) hider = { x: (best[0] + best[1] / 2) * T, off: 0, near: 0, t: 0 };
}
function hiderTick(dt) { const h = hider, p = G.player; if (!h) return; h.t += dt; const dx = mid(p) - h.x, near = Math.abs(dx) < 120 ? 1 : 0; h.near += (near - h.near) * Math.min(1, dt * 3.2); h.off += (clamp(-dx * .09, -7, 7) - h.off) * Math.min(1, dt * 2.2); h.look = dx; }
function drawHider() {
  const h = hider; if (!h || Math.abs(h.x - G.cam.x - W / 2) > W) return; const y = SURFACE * T, x = h.x, ex = x + h.off, away = h.near < .5, hold = h.near > .85 && Math.abs(h.look) < 74, moving = Math.abs(clamp(-h.look * .09, -7, 7) - h.off) > 1.2, br = hold ? 0 : Math.sin(h.t * 2) * .012;
  castFlat('elephant', ex, y, 1.5, h.look < 0, h.t, moving, y, .9);
  const body = () => drawAnimal('elephant', ex, y + 1, 1.5, h.look < 0, h.t * .8, 'free', moving, 1 - h.near * .07, 1 + h.near * .035 + br); if (hold && Math.floor(h.t * .55) % 4) withMood(['elephant', 'free', 'shut:free'], body); else body();
  const s = Math.sin(h.t * .9) * .8 + (moving ? Math.sin(h.t * 17) * .7 : 0); inPixels(x, y, -24, -66, 48, 68, 1, () => { poly(ctx, [[x - 3.4, y + 1], [x - 1.4, y - 10], [x - 1.2, y - 42], [x + 1.6, y - 42], [x + 1.4, y - 10], [x + 3.4, y + 1]], '#7a5232'); poly(ctx, [[x - 2, y], [x - .8, y - 10], [x - .6, y - 42], [x + .3, y - 42], [x + .2, y - 10], [x, y]], '#a87a4c'); inkLine([[x, y - 36], [x - 8, y - 46]], 1.6, '#7a5232'); inkLine([[x, y - 38], [x + 8, y - 47]], 1.6, '#7a5232');
    for (const [dx, dy, r] of [[-10, -49, 8], [9, -50, 8.5], [0, -54, 9.5]]) { disc(ctx, x + dx + s, y + dy, r, r * .5, '#6f8a34'); disc(ctx, x + dx + s - 1, y + dy - 1.4, r * .8, r * .32, '#9ab44a'); } disc(ctx, x + s - 4, y - 57, 4, 1.6, '#c3d468'); });
}

/* ---------- 5. Pemberton arrives ---------- */
const FLURRY = [];
let snowPile = null;                                           // the snow he pushed up with his face
function drawFlurry(c) {
  if (snowPile && c.i < 2) { const r = snowPile.r, x = snowPile.x, y = GROUND + 4; ctx.fillStyle = 'rgba(120,150,190,.35)'; ctx.beginPath(); ctx.ellipse(x, y + 1, 17 * r, 3 * r, 0, 0, TAU); ctx.fill(); for (const [dx, h, w, col] of [[0, 12, 15, '#d3e6f7'], [-5, 9, 9, '#eef7ff'], [5, 8, 9, '#e3f0fb'], [-1, 9.5, 11, '#ffffff']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x + dx * r, y, w * r, h * r, 0, Math.PI, TAU); ctx.fill(); } }
  for (const f of FLURRY) { const k = c.T - f.T; if (k < 0 || k > .9) continue; for (let i = 0; i < f.n; i++) { const a = -Math.PI * (.12 + hash2(i, f.s) * .76), v = f.v * (.4 + hash2(i, f.s + 1) * .8), x = f.x + Math.cos(a) * v * k + (f.w || 0) * k, y = f.y + Math.sin(a) * v * k + 150 * k * k; if (y > GROUND + 5) continue; const r = (1.4 + hash2(i, f.s + 2) * 2.4) * (1 - k * .5); ctx.fillStyle = i % 3 ? '#ffffff' : '#cfe6fb'; ctx.globalAlpha = clamp((.9 - k) / .3, 0, 1); ctx.fillRect(x - r, y - r, r * 2, r * 2); } ctx.globalAlpha = 1; } }
/* the poses a penguin goes through on the way down and up again, drawn, not tipped over */
const PENG_TOP = ['................', '.....aaaaaa.....', '....aaaaaaaa....', '....aaaaawea....', '....aaaaawwaddd.', '....aaaaaaaadd..', '....aadddcca....'];
const PENG_ARMS = {                                         // rows 7 to 12: the body, and where the flippers are flung
  fore: ['...baaccccccabb.', '..bbacccccccc.bb', '..b.acccccccc..b', '.bb.acccccccc...', '....acccccccc...', '.....acccccc....'], back: ['bb.baacccccca...', '.bbbaccccccccb..', '....acccccccc.b.', '....acccccccc.bb', '....acccccccc...', '.....acccccc....'],
  both: ['bb.baaccccccabbb', '.bbbacccccccc.bb', '....acccccccc...', '....acccccccc...', '....acccccccc...', '.....acccccc....'], down: ['...baacccccca...', '..bbaccccccccb..', '..b.acccccccc.b.', '.bb.acccccccc.bb', '....acccccccc...', '.....acccccc....']
};
const PENG_HIGH = { fore: [[15, 6]], back: [[1, 6], [0, 5], [0, 4]], both: [[15, 6], [1, 6], [0, 5], [0, 4]], down: [] };
const PENG_LEGS = { stand: ['......d..d......', '......d..d......', '......dd.dd.....'], out: ['....dd....dd....', '...dd......dd...', '...ddd.....ddd..'], under: ['......d.dd......', '......d..d......', '......dd.dd.....'], kick: ['....dd...dd.....', '..ddd....dd.....', '..d......ddd....'], heels: ['......dd..dd....', '.......dd..dd...', '.......d.d.d.d..'] };
const PENG_LOW = {
  belly: ['.............aaaa...', '............aaaaaa..', '..b...aaaaaaaawea...', '.bbbaaaaaaaaaawwaddd', '..aaabbbbaaaaaacadd.', 'ddaaaaabbbbaacccc...', 'd.aaccccccccccccc...', '...ccccccccccccc....'], flail: ['..bb.........aaaa...', '...bb.......aaaaaa..', '....bbaaaaaaaawea...', 'dd..aabaaaaaaawwaddd', '.d.aaaaaaaaaaaacadd.', '..aaaaaaaaaaacccbb..', '..aaccccccccccccc.bb', '...ccccccccccccc....'],
  flat: ['....................', '.....bb.............', '......bbaaaa........', '.dd.aaabaaaaaaaaa...', 'd..aaaaaaaaaaaaaaa..', '.daaaaaaaaaaaaabba..', '..aacccccccccaaaaa..', '...ccccccccccccc....'], limp: ['....................', '....................', '.....aaaaaaa........', '....aaaaaaaaaaaaa...', 'dd.aaabbbbaaaaaaaa..', '.daaaaabbbbaaaabba..', '..aacccccccccaaaaa..', '...ccccccccccccc....'],
  push: ['............aaaaa...', '...........aaaaaaa..', '...........aaaawea..', '..........aaaaawwadd', '.........aaaaaaaadd.', '.......aaaaaadddc...', '.....aaaaaaccccc....', '...aaaaaabbcccc.....', 'dd.aaaaccbbccc......', '.ddaacccc.bbb.......']
};
function penguinPose(id) {
  const key = 'pengpose' + id; if (spriteCache[key]) return spriteCache[key]; const a = ART.penguin, [arms, legs] = id.split('-'); let rows;
  if (PENG_LOW[arms]) rows = PENG_LOW[arms]; else { rows = PENG_TOP.concat(PENG_ARMS[arms], PENG_LEGS[legs]).map(r => [...r]); for (const [x, y] of PENG_HIGH[arms]) rows[y][x] = 'b'; rows = rows.map(r => r.join('')); }
  return (spriteCache[key] = rasterize(rows, { a: a.pal[0], b: a.pal[1], c: a.pal[2], d: a.pal[3], k: '#14101c', w: '#ffffff', e: '#1a1020' }));
}
function drawFineAnimal__poses(previous, kind, x, y, s, flip, t, mode, moving, sx, sy) { if (!/^pose:/.test(mode || '')) return previous(kind, x, y, s, flip, t, mode, moving, sx, sy); drawBeast(kind, x, y, flip, t, mode, false, false, sx || 1, (sy || 1) / (sx || 1), { k: s > 3.7 ? 4 : 3, size: s }); }

/* he marches in. A toe catches; three quick steps to stay under himself; for a moment he has it. Then both feet go. */
function pratfall(a, c, dt) {
  if (c.i > 0) { Object.assign(a, { x: 346, y: GROUND, tilt: 0, sy: 1, flip: false, moving: false, mode: 'free', play: null }); return; }
  const t = c.bt, S = 4.2, snow = (x, n, v, w) => FLURRY.push({ x, y: GROUND + 1, T: c.T, n, v, w, s: FLURRY.length * 7 + 3 }), once = (k, at, fn) => { if (t >= at && !a['did' + k]) { a['did' + k] = 1; fn(); } }, pose = id => { a.mode = 'pose:' + id; a.moving = false; }, seg = (from, to) => clamp((t - from) / (to - from), 0, 1);
  once('cam', 0, () => { if (c.camFrom) c.camFrom = { x: 322, y: 148, z: 1.04 }; }); a.sy = 1; a.flip = true; a.y = GROUND; a.tilt = 0;
  const TOE = 1.35, SAVE = 2.33, SLIP = 3.12, FLOP = 3.46, STOP = 4.5, PUSH = 5.35, RISE = 5.8, UP = 6.2, TURN = 7.0; snowPile = t < FLOP ? null : { x: 336 - 34, r: easeOut(seg(FLOP + .45, STOP)) };
  if (t < TOE) { a.mode = 'free'; a.moving = true; a.x = 560 - 53 * t; a.y -= Math.abs(Math.sin(t * 6.4)) * 1.4; a.tilt = Math.sin(t * 6.4) * .05; return; }
  if (t < SAVE) {                                           // toe, then steps that are each a little too late
    const u = t - TOE, k = u / (SAVE - TOE), x0 = 488.5; once('trip', TOE, () => { Sound.play('tick'); snow(a.x - 12, 5, 40, -20); }); a.x = x0 - 74 * (1 - Math.pow(1 - k, 1.45));
    const n = Math.floor(u / .17), f = (u % .17) / .17; pose(u < .15 ? 'both-kick' : (n % 2 ? 'fore-' : 'back-') + (n % 2 ? 'out' : 'under')); if (u > .15) once('s' + n, TOE + n * .17, () => { snow(a.x, 3, 30, 14); Sound.play('step' in SFX ? 'step' : 'tick'); });
    const lean = u < .15 ? .42 * easeOut(u / .15) : lerp(.42, .2, k) + Math.sin(u * 18.5) * .11 * (1 - k * .4); a.tilt = -lean; a.y -= u < .15 ? 0 : Math.sin(f * Math.PI) * 4.5 * (1 - k * .5); return;
  }
  if (t < SLIP) {                                           // too far back now, wheeling both flippers; then still, and very nearly proud of it
    const u = t - SAVE; a.x = 414.5 - 5 * easeOut(clamp(u / .4, 0, 1)); if (u < .46) { const k = u / .46; pose((Math.floor(u * 13) % 2 ? 'fore-' : 'back-') + (k < .8 ? 'heels' : 'stand')); a.tilt = lerp(-.2, .19, easeInOut(clamp(k * 1.7, 0, 1))) * (1 - easeInOut(clamp((k - .62) / .38, 0, 1))) + Math.sin(u * 27) * .025; }
    else { pose('down-stand'); a.tilt = 0; a.sy = 1 + Math.sin(clamp((u - .46) / .33, 0, 1) * Math.PI) * .03; } return;
  }
  if (t < FLOP) {                                           // the feet leave first; the rest follows in one curve
    const k = seg(SLIP, FLOP), ang = Math.PI / 2 * (k * k * .75 + k * .25), fx = 409.5 + 15 * k, fy = GROUND - 3.5 * S * k - Math.sin(k * Math.PI) * 13; once('slip', SLIP, () => { Sound.play('whoosh'); snow(414, 7, 52, 30); });
    if (ang < .72) { pose('both-kick'); a.x = fx; a.y = fy; a.tilt = -ang; } else { pose('flail'); a.x = fx - 8 * S * Math.sin(ang); a.y = fy - 8 * S * Math.cos(ang) + 3.5 * S; a.tilt = Math.PI / 2 - ang; } return;
  }
  const from = 409.5 + 15 - 8 * S;
  if (t < PUSH) {                                           // on his front, nose up, going nowhere he meant to; the snow stops him
    const k = seg(FLOP, STOP), u = t - FLOP; once('flop', FLOP, () => { Sound.play('thump'); c.shake = 3; snow(from - 6, 26, 100, -30); snow(from + 14, 14, 74, 20); }); a.x = lerp(from, 336, 1 - Math.pow(1 - k, 2.3)); if (k < .8 && Math.random() < dt * 24) snow(a.x - 26, 3, 40, -26);
    const bump = Math.max(0, Math.sin(clamp(u / .24, 0, 1) * Math.PI)); a.y = GROUND - bump * 5; a.sy = u < .1 ? 1 - .2 * (1 - u / .1) : 1; a.tilt = bump * .1 + Math.sin(u * 8) * .03 * (1 - k); pose(k < .86 ? (u < .3 ? 'flail' : 'belly') : t < STOP + .28 ? 'flat' : 'limp');
    once('nose', STOP - .14, () => { Sound.play('tick'); snow(a.x - 34, 8, 40, -14); }); if (k >= .86) { const q = clamp((t - STOP + .14) / .16, 0, 1); a.tilt = -.05 * (1 - q); } return;
  }
  if (t < RISE) { const k = easeInOut(seg(PUSH, PUSH + .3)); pose('push'); a.x = 336 + 4 * k; a.sy = .8 + .2 * k; a.tilt = -.05 * (1 - k); once('push', PUSH, () => snow(318, 5, 30, 0)); return; }
  a.x = 346;
  if (t < UP) { const k = easeInOut(seg(RISE, UP)); pose('down-' + (k < .7 ? 'under' : 'stand')); a.x = 344 + 2 * k; a.sy = .76 + .24 * k + Math.sin(k * Math.PI) * .03; a.tilt = -.24 * (1 - k); return; }
  a.mode = 'free'; const u = t - UP; once('shake', UP + .12, () => snow(346, 9, 48, 0)); a.tilt = u > .12 && u < .46 ? Math.sin((u - .12) / .34 * Math.PI * 4) * .05 : 0; a.sy = 1 + easeInOut(clamp((u - .5) / .25, 0, 1)) * .035; a.flip = t < TURN;      // a shake, chin up, about face
}
function guardianFilm__entrance(previous, b, l) {
  const f = previous(b, l); if (b !== 3 || l !== 0) return f; FLURRY.length = 0; const g = f.cast.find(a => a.id === 'g'); g.x = 560; g.flip = true; g.play = pratfall;
  f.beats[0] = { cam: { x: 262, y: 148, z: 1.04 }, camIn: 4.4, do: { o: { to: [132, GROUND], in: 1.7, cues: [[1.5, { mood: 'wide' }], [6.6, { mood: 'calm' }]] }, sm: { tween: { a: [.75, .6, 7.2] } } }, d: 7.9 }; f.beats[0].do.g = { cues: [[7.7, {}]] }; return f;
}
/* ---------- 6. Hazel counts them twice. Somebody else does not ---------- */
function heist(a, c, dt) {
  const T0 = c.i === 3 ? c.bt : c.i > 3 ? (a.went || 0) + c.bt : -1; if (c.i === 3) a.went = c.bt; if (T0 < 0) { a.a = 0; return; } a.a = 1; const P = .74, n = Math.floor(T0 / P), k = clamp((T0 - n * P) / .44, 0, 1), x = 40 + (n + easeInOut(k)) * 25, pull = Math.sin(k * Math.PI);
  if (a.kind === 'bignut') { a.x = x - 25 + pull * -1.5; a.y = GROUND - 11; a.tilt = .16 + pull * .07; } else { a.x = x; a.y = GROUND - 11; a.flip = true; a.tilt = .1 + pull * .2; a.moving = k > 0 && k < 1; a.sy = 1 - pull * .05; }
}
function freedFilm__heist(previous, b, l) { const f = previous(b, l); if (b === 0 && l === 2) f.cast.unshift(A('nut', 'bignut', -60, { a: 0, back: true, s: 1.7, play: heist, y: GROUND - 11 }), A('thief', 'squirrel', -60, { a: 0, back: true, s: 2.1, play: heist, y: GROUND - 11 })); return f; }
function stepFilm__plays(previous, c, dt) { const r = previous(c, dt); if (r) for (const id of c.order) { const a = c.actors[id]; if (a.play) a.play(a, c, dt); } return r; }
function drawProp__funny(previous, a, T) { if (a.kind !== 'bignut') return previous(a, T); inPixels(a.x, a.y, -24, -44, 48, 48, 1.4, () => { ctx.save(); ctx.translate(a.x, a.y - 13 * a.s * .62); ctx.scale(a.s, a.s); drawAcorn(0, 0, -1.25); ctx.restore(); }); }
function drawCast__flurry(previous, c) { previous(c); if (FLURRY.length && c.actors.g && c.actors.g.kind === 'penguin') drawFlurry(c); }

/* ---------- a king who did not expect you back so soon ---------- */
const beatenBy = {};
function loseLife__nap(previous, ...a) { const b = G.boss; if (!G.dying && b && b.king && SD && SD.boss === b && SD.seen) beatenBy[G.biomeIndex] = (beatenBy[G.biomeIndex] || 0) + 1; previous(...a); }
function loadStage__nap(previous, ...a) { previous(...a); const n = beatenBy[G.biomeIndex] || 0; if (G.boss && G.boss.king && n && !G.trial && (n === 1 || Math.random() < .3)) G.boss.nap = true; if (n === 1) beatenBy[G.biomeIndex] = 2; findHider(); VISIT = null; still.t = 0; if (QUIP && QUIP.level !== G.level) QUIP = null; }
function Boss_draw__nap(previous) {
  if (!this.nap || this.gone) return previous.call(this); const S = SD && SD.boss === this ? SD : null, c = S && S.card; if (S && S.seen && !c || this.state === 'dazed') { this.nap = false; return previous.call(this); }
  const t = c ? c.t : -1, cx = this.x + this.w / 2, by = this.y + this.h + 2, br = Math.sin(this.t * 1.7), dir = this.dir, d = dir < 0 ? -1 : 1; let lean = .1, sy = .9 + br * .02, hop = 0, shut = true, back = false;
  if (t > 1.25) { const k = clamp((t - 1.25) / .34, 0, 1), g = clamp((t - 2.2) / .18, 0, 1); shut = false; lean = .1 * (1 - k) - Math.sin(k * Math.PI) * .1; sy = lerp(.9, 1, k) + Math.sin(k * Math.PI) * .12 - Math.sin(g * Math.PI) * .12; hop = Math.sin(k * Math.PI) * 9; back = t > 1.68 && t < 2; }
  this.dir = back ? -dir : dir; ctx.save(); ctx.translate(cx, by - hop); ctx.rotate(lean * d); ctx.scale(1, sy); ctx.translate(-cx, -by); NAPPING = shut; try { previous.call(this); } finally { NAPPING = false; } ctx.restore(); this.dir = dir;
  if (shut) sleepyZ(cx + d * this.w * .4, this.y - 2, this.t);
}
let NAPPING = false;
function drawBeast__nap(previous, kind, cx, by, flip, t, mode, ...rest) { previous(kind, cx, by, flip, t, NAPPING && mode === 'evil' ? 'nap' : mode, ...rest); }

/* ---------- things said ---------- */
let later = null; const pitFalls = new Map(); let pitLevel = '';
function sayLater(line, wait, key) { later = { line, wait, key, form: G.player.form, level: G.level }; }
function Player_fallOut__iKnow(previous, ...a) {
  const x = this.x, deep = this.y + this.h > SURFACE * T + 6, was = this.oops; previous.apply(this, a); if (this !== G.player || was || !this.oops || !deep || G.tutorial) return; const id = G.biomeIndex + ':' + G.levelIndex; if (pitLevel !== id) { pitLevel = id; pitFalls.clear(); }
  let l = Math.floor((x + 6) / T), n = 0; while (n++ < 40 && l > 0 && !isSolidTile(tileAt(l, SURFACE))) l--; const key = G.stageIndex + ':' + l, k = (pitFalls.get(key) || 0) + 1; pitFalls.set(key, k); if (k === 3) sayLater('I know this pit.', .45, 'pit');
}
function Player_tryPossess__arms(previous) { const was = this.form; previous.call(this); if (this !== G.player || this.form !== 'snake' || was === 'snake' || quipsSeen().snake) return; quipsSeen().snake = 1; sayLater('Where are my legs?', .7, 'snake'); }
function Boss_takeHit__noFair(previous, ...a) { const dizzy = this.dizzy > 0 && !this.umbra, hp = this.hp; previous.apply(this, a); const S = SD && SD.boss === this ? SD : null; if (!dizzy || !S || S.fair || !(this.hp < hp) || this.hp <= 0) return; S.fair = true; if (Math.random() < .4) quip('Hey, no fair!', () => this.gone || this.state === 'dazed' || this.under ? null : [this.x + this.w / 2, this.y - 12], 1.6); }
function sayTick(dt) {
  if (QUIP && (QUIP.t += dt) > QUIP.len) QUIP = null; const p = G.player, b = G.boss;
  if (later) { if (later.level !== G.level || G.dying) later = null; else if (!p.oops && p.onGround && (later.wait -= dt) <= 0) { if (later.key !== 'snake' || p.form === 'snake') quip(later.line, overPlayer); later = null; } }
  if (b && b.king && !b.gone && b.bur && b.bur.at === 'dig' && !quipsSeen().fair && SD && SD.boss === b && !p.oops) { quipsSeen().fair = 1; SD.fair = true; quip('Hey, no fair!', overPlayer, 1.7); }
}

/* ---------- 11. a sign at the top of a long way down ---------- */
const SHORTCUTS = [[1, 0, 0, 57]];
const shortcutHere = () => SHORTCUTS.filter(([b, l, s]) => !G.tutorial && !G.umbraFight && b === G.biomeIndex && l === G.levelIndex && s === G.stageIndex);
function topOfColumn(tx) { for (let y = 2; y < ROWS; y++) if (isSolidTile(G.level.grid[y][tx]) && !isSolidTile(G.level.grid[y - 1][tx])) return y; return 0; }
function drawShortcuts() {
  for (const [, , , tx] of shortcutHere()) { const ty = topOfColumn(tx); if (!ty || ty > SURFACE - 5) continue; const x = (tx - .5) * T, y = ty * T; if (Math.abs(x - G.cam.x - W / 2) > W) continue;
    drawShortcutSign(x - 19, y); drawHatch(x, y); }
}
/* and it is one: Down on the hatch, or a pound, and he slides through the inside of the rock, under the thorns, and out beyond them */
const CHUTE_OUT = { '1:0:0': 91 }, CHUTE_ROW = SURFACE + 4;
function hatchNow() { const q = shortcutHere()[0]; if (!q) return null; const ty = topOfColumn(q[3]); return ty ? { x: (q[3] - .5) * T, y: ty * T, out: (CHUTE_OUT[q.slice(0, 3).join(':')] + .5) * T } : null; }
let hatchOpen = 0;
function drawHatch(x, y) {
  const k = clamp(hatchOpen / .5, 0, 1); inPixels(x, y, -16, -16, 32, 24, 1, () => {
    ctx.fillStyle = '#2a160c'; ctx.fillRect(x - 13, y, 26, 6);
    if (k > 0) { ctx.fillStyle = '#120806'; ctx.fillRect(x - 11, y, 22, 5); for (const d of [-1, 1]) { ctx.fillStyle = '#8a6238'; ctx.fillRect(x + d * 12 - 1.5, y - 10 * k, 3, 10 * k + 1); } return; }
    for (const d of [0, 1]) { ctx.fillStyle = '#b98b58'; ctx.fillRect(x - 12 + d * 12.5, y, 11.5, 4); ctx.fillStyle = '#d9ae74'; ctx.fillRect(x - 12 + d * 12.5, y, 11.5, 1); ctx.fillStyle = '#6b4a2c'; ctx.fillRect(x - 8 + d * 12.5, y + 1, 1, 3); }
    ctx.fillStyle = '#5b5560'; ctx.fillRect(x - 3, y - 1, 2, 2); ctx.fillRect(x + 1, y - 1, 2, 2);
  });
}
function loadStage__shortcut(previous, ...a) { previous(...a); const q = hatchNow(); if (q) for (const it of G.items) if (it.kind === 'coin' && Math.abs(it.x - q.x) < 60 && it.y > q.y - 56 && it.y < q.y) it.y -= 48; }      // no coins hanging in front of the sign
function chuteTick(dt) {
  hatchOpen = Math.max(0, hatchOpen - dt); const p = G.player, q = p && hatchNow(); if (!q || p.chute || p.oops || p.under || p.stun > 0 || p.climbing || G.dying) return;
  const on = p.onGround && Math.abs(p.y + p.h - q.y) < 3 && Math.abs(mid(p) - q.x) < 17; p.hatchWait = on && Math.abs(p.vx) < 6 ? (p.hatchWait || 0) + dt : 0;
  if (!on || !(Keys.is('downk') || p.hatchPound || DeviceInfo.mobile && p.hatchWait > .9)) { if (p.onGround) p.hatchPound = false; else p.hatchPound = !!(p.diving || p.pound); return; }
  p.hatchPound = false; p.hatchWait = 0; hatchOpen = .5; const low = CHUTE_ROW * T, pts = [[q.x, q.y - p.h / 2], [q.x, low - 14], [q.x + 14, low], [q.out - 14, low], [q.out, low - 14], [q.out, SURFACE * T - p.h / 2 - 1]];
  const len = []; let sum = 0; for (let i = 1; i < pts.length; i++) len.push(sum += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  p.chute = { pts, len, d: 0, v: 160, sum, trail: [] }; p.under = { row: CHUTE_ROW, t: 0, trail: [], x0: p.x }; p.vx = p.vy = 0; p.diving = p.pound = false; p.riding = null; p.dir = 1; Sound.play('whoosh'); earthBurst(q.x, q.y, 12, 80);
}
function Player_update__chute(previous, dt) {
  const c = this === G.player && this.chute; if (!c) return previous.call(this, dt); this.t += dt; c.v = Math.min(620, c.v + 900 * dt); c.d = Math.min(c.sum, c.d + c.v * dt);
  let i = c.len.findIndex(n => n >= c.d - 1e-6); if (i < 0) i = c.len.length - 1; const a = c.pts[i], b = c.pts[i + 1], from = i ? c.len[i - 1] : 0, k = clamp((c.d - from) / (c.len[i] - from), 0, 1), x = lerp(a[0], b[0], k), y = lerp(a[1], b[1], k);
  this.x = x - this.w / 2; this.y = y - this.h / 2; this.vx = this.vy = 0; this.inv = 0; c.trail.unshift([x, y]); if (c.trail.length > 24) c.trail.pop();
  if (c.d < c.sum) return; this.chute = null; this.under = null; this.y = SURFACE * T - this.h - .5; this.vy = -330; this.vx = 60; this.onGround = false; this.springing = true; this.flaps = 0; this.inv = 0; this.safeX = this.x; this.safeY = SURFACE * T - this.h - .01; this.squash = -.3;
  Sound.play('spring'); shake(2); earthBurst(x, SURFACE * T, 20, 130);
}
function Player_draw__chute(previous) {
  const c = this === G.player && this.chute; if (!c) return previous.call(this); const pts = c.trail, u = this.under;
  for (const [grow, dark] of [[2.5, '#6a4128'], [0, '#3d2417']]) for (let i = pts.length - 1; i >= 0; i--) { const [x, y] = pts[i], r = (11 + grow) * Math.sqrt(1 - i / 25), n = pts[i + 1] || pts[i]; ctx.fillStyle = dark; for (let j = 0; j < 3; j++) { const X = lerp(x, n[0], j / 3), Y = lerp(y, n[1], j / 3); if (Y + r > SURFACE * T || Math.abs(X - c.pts[0][0]) < 2) ctx.fillRect(Math.round(X - r), Math.round(Math.max(Y - r, Y > SURFACE * T ? SURFACE * T : c.pts[0][1] + this.h / 2)), Math.round(r * 2), Math.round(r * 2)); } }
  const [x, y] = pts[0] || c.pts[0]; this.under = null; this.chute = null; ctx.save(); ctx.translate(x, y); ctx.rotate(this.t * 11); ctx.scale(.8, .8); ctx.translate(-x, -y); previous.call(this); ctx.restore(); this.under = u; this.chute = c;
}


/* ---------- kept going together ---------- */
function updatePlay__funny(previous, dt) { previous(dt); if (G.screen !== 'play' || G.paused || G.confirmLeave || G.cine || !G.player || G.warp || SD && SD.card) return; if (G.hitStop > 0) return; visitTick(dt); nodTick(G.player, dt); hiderTick(dt); sayTick(dt); chuteTick(dt); }
function drawMechanisms__funny(previous, t) { drawShortcuts(); drawHider(); previous(t); }
function drawEffects__funny(previous) { drawVisit(); previous(); drawQuip(); }
