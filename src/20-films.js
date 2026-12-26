LEVELS.forEach((r, b) => r.forEach((d, l) => { d.twist = undefined; d.line = MECH[b][l].line; }));

/* <<END SIGNATURE>> */
/* <<STORY>> */

/* =====================================================================
   PICTURE SHOW  -  one director for every cutscene
   A film is a list of beats. Each beat moves actors, frames the camera
   and may carry one line of dialogue.
   ===================================================================== */
const WHO = { Orion: ['#ffd86b', 'orion'], Umbra: ['#d884ff', 'umbra'], Narrator: ['#bfe3ff', null], Lyra: ['#9ff0d0', 'lyra'] };

const GROUND = 188;

function A(id, kind, x, o) { return Object.assign({ id, kind, x, y: GROUND, s: 3, flip: false, mode: 'free', a: 1, pose: 'idle', sy: 1 }, o || {}); }

function makeCine(spec) {
  const c = { type: 'film', t: 0, dur: 1e9, spec, i: -1, bt: 0, T: 0, actors: {}, order: [], cam: { x: 240, y: 150, z: 1 }, out: 0, set: spec.set, chars: 0, onDone: spec.onDone || null };
  for (const a of spec.cast) { c.actors[a.id] = Object.assign({}, a); c.order.push(a.id); }
  nextBeat(c);
  return c;
}

function settle(c) {                              // jump every motion of the current beat to its end
  for (const id of c.order) {
    const a = c.actors[id];
    if (a.to) { a.x = a.to[0]; a.y = a.to[1]; a.to = null; a.hop = 0; a.moving = false; }
    for (const k in a.tw || {}) a[k] = a.tw[k][1];
    a.tw = null;
  }
  if (c.camTo) { c.cam = c.camTo; c.camTo = null; }
}

function nextBeat(c) {
  if (c.i >= 0) settle(c);
  c.i++; c.bt = 0; c.chars = 0;
  const b = c.spec.beats[c.i];
  if (!b) return false;
  if (b.set) c.set = b.set;
  c.len = 0;
  for (const [id, m] of Object.entries(b.do || {})) {
    const a = c.actors[id];
    for (const key of ['mode', 'flip', 'pose', 'a', 's', 'sy', 'emote', 'kind', 'spin']) if (m[key] !== undefined) a[key] = m[key];
    if (m.emote) a.emoteAt = c.T;
    if (m.at) { a.x = m.at[0]; a.y = m.at[1]; }
    if (m.to) {
      a.from = [a.x, a.y]; a.to = m.to; a.dur = m.in || .9; a.wait = m.wait || 0; a.hop = m.hop || 0; a.moving = !m.hop && !m.slide; c.len = Math.max(c.len, a.wait + a.dur);
      if (Math.abs(m.to[0] - a.x) > 4 && m.flip === undefined && m.face !== false) a.flip = m.to[0] < a.x;
    }
    for (const [k, [to, sec, wait]] of Object.entries(m.tween || {})) {
      a.tw = a.tw || {}; a.tw[k] = [a[k] || 0, to, sec, wait || 0]; c.len = Math.max(c.len, sec + (wait || 0));
    }
  }
  if (b.cam) { c.camFrom = Object.assign({}, c.cam); c.camTo = Object.assign({ x: 240, y: 150, z: 1 }, b.cam); c.camDur = b.camIn || 1.1; c.len = Math.max(c.len, c.camDur); }
  if (b.sfx) Sound.play(b.sfx);
  if (b.shake) c.shake = b.shake;
  const words = b.say ? b.say[1].length : 0;
  c.hold = b.d !== undefined ? b.d : Math.max(c.len + .35, words ? words / 38 + 1.9 : 1);
  return true;
}

function stepFilm(c, dt) {                        // returns false once the film is over
  c.t += dt; c.T += dt;
  c.shake = Math.max(0, (c.shake || 0) - dt * 14);
  if (c.out) { c.out += dt; return c.out < .55; }
  c.bt += dt;
  for (const id of c.order) {
    const a = c.actors[id];
    for (const k in a.tw || {}) { const [from, to, sec, wait] = a.tw[k]; a[k] = lerp(from, to, easeInOut(clamp((c.bt - wait) / sec, 0, 1))); }
    if (!a.to) continue;
    const p = clamp((c.bt - a.wait) / a.dur, 0, 1), e = a.hop ? p : easeInOut(p);
    a.x = lerp(a.from[0], a.to[0], e); a.y = lerp(a.from[1], a.to[1], e) - Math.sin(p * Math.PI) * a.hop;
    if (p >= 1) { if (a.hop) { a.landed = c.T; } a.to = null; a.moving = false; a.hop = 0; }
  }
  if (c.camTo) {
    const e = easeInOut(clamp(c.bt / c.camDur, 0, 1));
    c.cam = { x: lerp(c.camFrom.x, c.camTo.x, e), y: lerp(c.camFrom.y, c.camTo.y, e), z: lerp(c.camFrom.z, c.camTo.z, e) };
    if (e >= 1) { c.cam = c.camTo; c.camTo = null; }
  }
  const b = c.spec.beats[c.i];
  if (b && b.say) { const n = Math.min(b.say[1].length, Math.floor(c.bt * 38)); if (Math.floor(n / 4) > Math.floor(c.chars / 4)) Sound.play('tick'); c.chars = n; }
  if (c.bt >= c.hold && !nextBeat(c)) c.out = .001;
  return true;
}

function pressFilm(c) {                           // first press finishes the line, the next moves on
  const b = c.spec.beats[c.i];
  if (!b || c.out) return;
  if (b.say && c.chars < b.say[1].length || c.bt < c.len) { c.bt = Math.max(c.bt, c.len, b.say ? (b.say[1].length + 1) / 38 : 0); stepFilm(c, 0); }
  else if (!nextBeat(c)) c.out = .001;
}

const skipRect = () => ({ x: W - 62, y: 5, w: 56, h: 16 });

function filmInput(c) {                           // true when the viewer skips
  if (c.T < .25) { Mouse.click = false; return false; }
  if (Keys.pressed('back') || (Mouse.click && inRect(Mouse, skipRect()))) { Mouse.click = false; Keys.clear(); return true; }
  if (Mouse.click || Keys.pressed('jump') || Keys.pressed('ok')) { Mouse.click = false; Keys.clear(); pressFilm(c); }
  return false;
}

/* ---------- drawing ---------- */
function drawPaw(x, y, s, color) { disc(ctx, x, y, 2.6 * s, 2.1 * s, color); for (const [dx, dy] of [[-3, -2.6], [-1, -4], [1.4, -4], [3.4, -2.6]]) disc(ctx, x + dx * s, y + dy * s, 1.1 * s, 1.2 * s, color); }

function drawProp(a, T) {
  const x = a.x, y = a.y, s = a.s;
  switch (a.kind) {
    case 'paws': for (let i = 0; i < 4; i++) drawPaw(x + 12 + i * 26, y - 1 - (i % 2) * 4, .8, 'rgba(60,38,20,.55)'); break;
    case 'collar': ctx.strokeStyle = '#e0364f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y - 6, 10, 5, -.15, 0, TAU); ctx.stroke(); disc(ctx, x + 8, y - 2, 3.4, 3.4, '#ffd84a'); disc(ctx, x + 8, y - 1, 1, 1, '#6b4a00'); break;
    case 'bell': disc(ctx, x, y - 4, 5, 5, '#ffd84a'); ctx.fillStyle = '#c99a20'; ctx.fillRect(x - 5, y - 4, 10, 2); disc(ctx, x, y - 1, 1.4, 1.4, '#5a3a00'); break;
    case 'tuft': for (let i = 0; i < 9; i++) { ctx.strokeStyle = i % 3 ? '#d9b27c' : '#f3e0bc'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y - 2); ctx.quadraticCurveTo(x - 10 + i * 2.5, y - 9, x - 12 + i * 3 + Math.sin(T * 2 + i), y - 12 - (i % 3) * 3); ctx.stroke(); } break;
    case 'claws': ctx.fillStyle = '#6b4a2c'; ctx.fillRect(x - 11, y - 48, 22, 48); ctx.strokeStyle = '#f3e0bc'; ctx.lineWidth = 2; for (let i = -6; i <= 6; i += 6) { ctx.beginPath(); ctx.moveTo(x + i - 3, y - 36); ctx.lineTo(x + i + 3, y - 14); ctx.stroke(); } break;
    case 'flower': ctx.strokeStyle = '#4a7a30'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 3, y - 12); ctx.stroke(); for (let i = 0; i < 6; i++) disc(ctx, x + 3 + Math.cos(i) * 4, y - 12 + Math.sin(i) * 4, 2.4, 2.4, '#ff9fc0'); disc(ctx, x + 3, y - 12, 2, 2, '#ffe45c'); break;
    case 'net': drawNet(x - 9 * s, y, 18 * s, 5.5 * s); break;
    case 'cage': ctx.save(); ctx.translate(x, y); ctx.scale(s / 2, s / 2); drawCage(0, 0); ctx.restore(); break;
    case 'stump': ctx.save(); ctx.translate(x, y); ctx.scale(s / 3, s / 3); drawStump(0, 0); ctx.restore(); break;
    case 'bigcage': { ctx.strokeStyle = '#a79bc4'; ctx.lineWidth = 2.5; ctx.strokeRect(x - 78, y - 104, 156, 104); ctx.lineWidth = 1.5; for (let i = -65; i <= 65; i += 13) { ctx.beginPath(); ctx.moveTo(x + i, y - 104); ctx.lineTo(x + i, y); ctx.stroke(); } poly(ctx, [[x - 82, y - 104], [x - 60, y - 120], [x + 60, y - 120], [x + 82, y - 104]], '#6e6290'); break; }
    case 'fence': ctx.save(); ctx.translate(x, y); ctx.rotate(a.spin || 0); drawFence(0, 0, 8); ctx.restore(); break;
    case 'villager': villager(x, y - (a.moving ? Math.abs(Math.sin(T * 8 + x)) * 2 : 0), '#1d1018'); break;
    case 'sapling': { const g = a.grow || 0; if (g > .02) { ctx.fillStyle = '#6b4a2c'; ctx.fillRect(x, y - g * 34, 3, g * 34); disc(ctx, x + 1, y - g * 38, g * 15, g * 13, '#3f9448'); disc(ctx, x - 3, y - g * 42, g * 7, g * 6, '#7fd060'); } break; }
    case 'glow': if (s > .05) softGlow(x, y, 26 * s, '#fff0a0', .75); break;
    case 'smoke': for (let i = 0; i < 22; i++) { const k = (T * .35 + hash2(i, 3)) % 1; disc(ctx, x + (hash2(i, 4) - .5) * 26 * s + Math.sin(T * 2 + i) * 5, y - k * 24 * s, (1 - k) * 4 * s, (1 - k) * 3 * s, i % 2 ? 'rgba(60,10,90,.55)' : 'rgba(150,60,210,.3)'); } break;
    case 'sky': { const k = clamp(a.grow || 0, 0, 1) * JUNIPER_LINKS.length, at = i => [x + JUNIPER_STARS[i][0], y + JUNIPER_STARS[i][1]];
      ctx.strokeStyle = 'rgba(255,236,170,.7)'; ctx.lineWidth = 1;
      JUNIPER_LINKS.forEach(([p, q], i) => { const f = clamp(k - i, 0, 1); if (!f) return; const [x1, y1] = at(p), [x2, y2] = at(q); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(lerp(x1, x2, f), lerp(y1, y2, f)); ctx.stroke(); });
      JUNIPER_STARS.forEach((_, i) => { const [px, py] = at(i); fourPoint(px, py, 2.5 + Math.sin(T * 3 + i), '#fff3b0'); }); break; }
    case 'fire': softGlow(x, y - 8, 30, '#ff9a30', .7); poly(ctx, [[x - 7, y], [x - 2, y - 14 - Math.sin(T * 11) * 3], [x + 1, y - 7], [x + 4, y - 12 - Math.cos(T * 9) * 3], [x + 7, y]], '#ffb030'); ctx.fillStyle = '#6b4a2c'; ctx.fillRect(x - 9, y - 2, 18, 3); break;
    case 'house': ctx.fillStyle = '#7b4f2b'; ctx.fillRect(x - 40, y - 56, 80, 56); poly(ctx, [[x - 50, y - 54], [x, y - 96], [x + 50, y - 54]], '#a02c45'); ctx.fillStyle = '#ffd86b'; ctx.fillRect(x - 24, y - 40, 18, 18); ctx.fillStyle = '#4a2c14'; ctx.fillRect(x + 8, y - 32, 18, 32); break;
    case 'star': softGlow(x, y, 30, '#fff0a0', .9); ctx.strokeStyle = 'rgba(255,240,150,.7)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 46, y - 32); ctx.stroke(); drawStar(x, y, 12, T * 3); break;
    case 'crown': drawCrown(x, y, s, T); break;
    case 'dust': for (let i = 0; i < 16; i++) disc(ctx, x + (i * 37) % 130 - 65 + Math.sin(T * 6 + i) * 6, y - (i * 13) % 34, 13, 9, 'rgba(216,170,110,.55)'); break;
    case 'ledge': ctx.fillStyle = '#8a5030'; ctx.fillRect(x - 24, y, 48, GROUND - y); ctx.fillStyle = '#e8c45a'; ctx.fillRect(x - 27, y - 3, 54, 6); ctx.fillStyle = '#6e3814'; for (let i = 8; i < GROUND - y; i += 12) ctx.fillRect(x - 24, y + i, 48, 2); break;
    case 'rock': disc(ctx, x, y - 10 * s / 3, 11, 10, '#8d8a7c'); disc(ctx, x - 3, y - 13, 5, 4, '#bdb9a4'); break;
  }
}

function drawActor(c, a) {
  const T = c.T;
  if (a.a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a.a;
  if (a.mode === 'shadow') softGlow(a.x, a.y - actorHeight(a) / 2, actorHeight(a) * .85, '#b45cff', .55);
  let sx = 1, sy = a.sy;
  if (a.hop && a.to && c.bt > a.wait) { const p = clamp((c.bt - a.wait) / a.dur, 0, 1); sx = 1 - .14 * Math.sin(p * Math.PI); sy *= 1 + .18 * Math.abs(Math.cos(p * Math.PI)) - .06; }
  const since = T - (a.landed || -9);
  if (since < .22) { const k = Math.sin(since / .22 * Math.PI); sx *= 1 + .2 * k; sy *= 1 - .22 * k; for (const d of [-1, 1]) disc(ctx, a.x + d * (10 + since * 90), a.y - 3, 6 - since * 20, 4 - since * 14, 'rgba(255,255,255,.65)'); }
  if (!a.moving && !a.hop && since >= .22) sy *= 1 + Math.sin(T * 3 + a.x * .1) * .018;       // breathing
  if ((a.kind === 'orion' || ANIMALS[a.kind] || a.kind === 'lyra' || a.kind === 'umbra') && a.mode !== 'none' && a.mode !== 'shadow') castFlat(a.kind, a.x, a.y, a.s * (a.kind === 'umbra' ? 2.6 : 1), a.flip, T, a.moving || !!a.hop || a.pose === 'flap', GROUND);
  a.dir = a.flip ? -1 : 1; const q = turnPose(a, 9, T), flip = q.flip; sx *= q.w; sy *= q.h;
  if (a.kind === 'orion') {
    const pose = a.hop ? 'jump' : a.moving ? walkPose(T * 17) : a.pose;
    drawSprite(orionSprites[pose] || orionSprites.idle, a.x, a.y, a.s, flip, sx, sy);
  } else if (ANIMALS[a.kind]) {
    if (a.crown && isBeast(a.kind)) drawBeast(a.kind, a.x, a.y, a.flip, T, a.mode === 'evil' ? 'evil' : 'free', a.moving || !!a.hop, true, a.s / 4 * sx, sy / sx);
    else drawAnimal(a.kind, a.x, a.y, a.s, flip, T, a.mode, a.moving || !!a.hop || a.pose === 'flap', sx, sy);
    if (a.crown && !isBeast(a.kind)) drawCrown(a.x + (a.flip ? -8 : 8), a.y - actorHeight(a) * sy - 4, 1.7, T);
  } else if (a.kind === 'umbra') {
    drawUmbraBeast(a.x, a.y + Math.sin(T * 1.8) * 2.5 - 2, a.s * .72, { phase: a.phase || 0, t: T, look: -1, roar: a.pose === 'roar' ? Math.abs(Math.sin(T * 9)) * .6 : 0 });
  } else if (a.kind === 'lyra') drawLyra(a.x, a.y - (a.moving ? Math.abs(Math.sin(T * 10)) * 3 : 0), a.s * (sy > .9 ? 1 : sy), a.flip);
  else drawProp(a, T);
  ctx.restore();
}

function actorHeight(a) {
  if (a.kind === 'orion' || a.kind === 'lyra') return orionSprites.idle.height * a.s;
  if (a.kind === 'umbra') return 84 * a.s;
  if (a.kind === 'owl') return 24 * a.s;
  if (a.kind === 'bat') return 18 * a.s;
  return animalSprite(a.kind, 0, 'free').height * a.s;
}

/* where the head really is in a sprite: first painted row, and the middle of the pixels just under it */
const headCache = new Map();

function headOf(spr) {
  if (headCache.has(spr)) return headCache.get(spr);
  const w = spr.width, h = spr.height, d = spr.getContext('2d').getImageData(0, 0, w, h).data;
  const painted = (x, y) => d[(y * w + x) * 4 + 3] > 0;
  let top = 0; while (top < h - 1 && ![...Array(w).keys()].some(x => painted(x, top))) top++;
  let sum = 0, n = 0;
  for (let y = top; y < Math.min(h, top + 7); y++) for (let x = 0; x < w; x++) if (painted(x, y)) { sum += x + .5; n++; }
  const head = { up: h - top, side: n ? sum / n - w / 2 : 0 };
  headCache.set(spr, head);
  return head;
}

function headPoint(c, a) {                        // follows the same hop, squash and bob as the body
  let sy = a.sy;
  if (a.hop && a.to && c.bt > a.wait) sy *= 1 + .18 * Math.abs(Math.cos(clamp((c.bt - a.wait) / a.dur, 0, 1) * Math.PI)) - .06;
  const since = c.T - (a.landed || -9);
  if (since < .22) sy *= 1 - .22 * Math.sin(since / .22 * Math.PI);
  if (!a.moving && !a.hop && since >= .22) sy *= 1 + Math.sin(c.T * 3 + a.x * .1) * .018;
  const spr = a.kind === 'orion' ? orionSprites.idle : ANIMALS[a.kind] && a.kind !== 'owl' && a.kind !== 'bat' ? animalSprite(a.kind, 0, 'free') : null;
  if (spr) { const h = headOf(spr); return [a.x + h.side * a.s * (a.flip ? -1 : 1), a.y - h.up * a.s * sy]; }
  const bob = a.kind === 'lyra' && a.moving ? Math.abs(Math.sin(c.T * 10)) * 3 : a.kind === 'umbra' ? -Math.sin(c.T * 1.8) * 2.5 + 2 : 0;
  return [a.x, a.y - actorHeight(a) * sy - bob];
}

function drawEmote(c, a, toScreen) {               // just the symbol, riding above the head
  const T = c.T;
  if (!a.emote || a.emote === '...' || a.a <= 0 || T - a.emoteAt >= 1.6) return;
  const age = T - a.emoteAt, q = clamp(age / .2, 0, 1);
  const k = (q < 1 ? q * 1.3 : 1 + .3 * Math.max(0, 1 - (age - .2) / .15)) * clamp(Math.sqrt(c.cam.z), 1, 1.4);
  let [x, y] = toScreen(...headPoint(c, a));
  y = Math.max(40, y - 3);
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.globalAlpha *= a.a * clamp((1.6 - age) / .25, 0, 1);
  ctx.lineJoin = 'round'; ctx.strokeStyle = '#1a0c28';
  if (a.emote === '\u2665') {
    ctx.beginPath(); ctx.moveTo(0, -1);
    ctx.bezierCurveTo(-9, -7, -7, -14, -3.5, -13); ctx.bezierCurveTo(-1.5, -12.5, 0, -11, 0, -10);
    ctx.bezierCurveTo(0, -11, 1.5, -12.5, 3.5, -13); ctx.bezierCurveTo(7, -14, 9, -7, 0, -1);
    ctx.lineWidth = 2.5; ctx.stroke(); ctx.fillStyle = '#ff5470'; ctx.fill();
    disc(ctx, -3.5, -10, 1.3, 1.3, '#ffd0da');
  } else {
    ctx.font = 'bold ' + (a.emote.length > 1 ? 13 : 16) + 'px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.lineWidth = 3;
    ctx.strokeText(a.emote, 0, 0);
    ctx.fillStyle = a.emote === '!' ? '#ffd23f' : '#ffffff';
    ctx.fillText(a.emote, 0, 0);
  }
  ctx.restore();
}

function paintSet(c, dx, dy) {
  const S = c.set, camX = (c.cam.x - 240) * .5 + (S.scroll || 0);
  ctx.save(); ctx.setTransform(SCALE, 0, 0, SCALE, OX * SCALE, OY * SCALE);
  if (S.sky) {
    const g = ctx.createLinearGradient(0, -OY, 0, H); g.addColorStop(0, S.sky[0]); g.addColorStop(1, S.sky[1]);
    ctx.fillStyle = g; ctx.fillRect(-OX, -OY, VW, VH);
    if (S.stars) sceneStars(c.T, S.stars === true ? undefined : S.stars);
  } else drawBackground(S.look, camX + 300, 0, c.T);
  if (S.tint) { ctx.fillStyle = S.tint; fillScreen(); }
  if (pixelText) sharpBackdrop();
  ctx.restore();
}

function drawFilm(c) {
  const dx = (W - 480) / 2, dy = H - 270, b = c.spec.beats[Math.min(c.i, c.spec.beats.length - 1)], S = c.set;
  ctx.save();
  ctx.fillStyle = '#05020c'; ctx.fillRect(-OX, -OY, VW, VH);
  paintSet(c, dx, dy);
  const jx = c.shake ? Math.sin(c.T * 61) * c.shake : 0, jy = c.shake ? Math.cos(c.T * 47) * c.shake * .6 : 0;
  ctx.translate(dx + 240 + jx, dy + 150 + jy); ctx.scale(c.cam.z, c.cam.z); ctx.translate(-c.cam.x, -c.cam.y);
  if (!S.noGround) {
    ctx.fillStyle = S.ground[1]; ctx.fillRect(-400, GROUND, 1300, 240);
    ctx.fillStyle = S.ground[0]; ctx.fillRect(-400, GROUND - 2, 1300, 7);
    for (let x = -400; x < 900; x += 11) ctx.fillRect(x, GROUND - 6 + hash2(x + 400, 3) * 4, 2, 6);
    ctx.fillStyle = 'rgba(0,0,0,.16)'; for (let i = 0; i < 70; i++) ctx.fillRect(-300 + hash2(i, 5) * 1100, GROUND + 12 + hash2(i, 6) * 60, 4, 3);
  }
  for (const id of c.order) drawActor(c, c.actors[id]);
  ctx.setTransform(SCALE, 0, 0, SCALE, OX * SCALE, OY * SCALE);
  if (S.motes) endMotes(c.T, S.motes, 26);
  if (S.confetti) { const col = ['#ffe45c', '#ff6b8b', '#6ee7ff', '#9dff8a', '#e58bff']; for (let i = 0; i < 60; i++) { ctx.fillStyle = col[i % 5]; ctx.fillRect(hash2(i, 1) * W + Math.sin(c.T * 2 + i) * 10, (c.T * (25 + hash2(i, 2) * 40) + hash2(i, 3) * 220) % 220, 3, 3); } }
  for (const id of c.order) drawEmote(c, c.actors[id], (x, y) => [dx + 240 + jx + (x - c.cam.x) * c.cam.z, dy + 150 + jy + (y - c.cam.y) * c.cam.z]);
  if (b && b.flash && c.bt < .7) { ctx.fillStyle = 'rgba(255,250,225,' + (1 - c.bt / .7) + ')'; fillScreen(); }
  if (b && b.memory) {                             // a remembered moment: warm and soft at the edges
    ctx.fillStyle = 'rgba(255,190,110,.22)'; fillScreen();
    const v = ctx.createRadialGradient(W / 2, H / 2, 90, W / 2, H / 2, W * .62); v.addColorStop(0, 'rgba(255,240,210,0)'); v.addColorStop(1, 'rgba(255,240,210,.85)'); ctx.fillStyle = v; fillScreen();
  }
  pixelate();                                      // same pixel grid as the levels; words go on after
  const bars = easeOut(clamp(c.T / .45, 0, 1));
  ctx.fillStyle = '#05020c'; ctx.fillRect(-OX, -OY, VW, OY + 26 * bars); ctx.fillRect(-OX, H - 22 * bars, VW, 22 * bars + OY);
  if (b && b.title) {                              // the name card
    const q = easeOut(clamp(c.bt / .35, 0, 1));
    ctx.save(); ctx.translate((1 - q) * -W, 0);
    poly(ctx, [[-OX, 48], [W * .78, 48], [W * .72, 90], [-OX, 90]], 'rgba(12,4,24,.9)');
    ctx.fillStyle = '#ffd84a'; ctx.fillRect(-OX, 48, OX + W * .78, 2); ctx.fillRect(-OX, 88, OX + W * .72, 2);
    text(b.title[0], 26, 56, 19, '#ffd84a'); text(b.title[1], 27, 77, 8, '#e8dcff');
    ctx.restore();
  }
  if (b && b.say) {
    const [who, line] = b.say, info = WHO[who] || ['#ffe9b0', null], q = easeOut(clamp(c.bt / .18, 0, 1));
    const narr = who === 'Narrator', f = fitLines(line, 10, narr ? 400 : 370), bw = Math.ceil(Math.max(f.w, narr ? 0 : 60)) + 34, bh = (narr ? 13 : 18) + f.rows.length * 14, bx = narr ? W / 2 - bw / 2 : 58, by = H - 58 + (1 - q) * 10;
    panel(bx, by, bw, bh, 'rgba(14,8,30,.94)', info[0]);
    if (!narr) {
      panel(10, by, 44, 46, 'rgba(40,26,70,.96)', info[0]);
      ctx.save(); ctx.beginPath(); ctx.rect(12, by + 2, 40, 42); ctx.clip();
      if (who === 'Orion') drawSprite(orionSprites.idle, 32, by + 80, 3.4, false);
      else if (who === 'Umbra') drawUmbraBeast(32, by + 92, .95, { phase: 0, t: c.T, look: -1 });
      else if (who === 'Lyra') drawLyra(32, by + 52, 2.6, false);
      ctx.restore();
      panel(bx + 8, by - 9, 44, 13, info[0], info[0]); text(who, bx + 30, by - 7, 8, '#1a0e30', 'center', false);
    }
    let left = c.chars;                                    // typed out row by row, so words never jump
    f.rows.forEach((r, i) => { if (left > 0) text(r.slice(0, left), narr ? W / 2 - wide(r, 10) / 2 : bx + 12, by + (narr ? 7 : 11) + i * 14, 10, '#fff', 'left'); left -= r.length + 1; });
    if (c.chars >= line.length && Math.floor(c.T * 3) % 2) poly(ctx, [[bx + bw - 14, by + bh - 10], [bx + bw - 7, by + bh - 10], [bx + bw - 10.5, by + bh - 5.5]], info[0]);
  }
  if (c.T > .3 && !c.out) { const r = skipRect(); panel(r.x, r.y, r.w, r.h, 'rgba(20,16,40,.75)', '#8d86b0'); text('Skip >>', r.x + r.w / 2, r.y + 4, 8, '#e8e0ff', 'center'); }
  /* iris in, iris out */
  const open = c.out ? 1 - easeInOut(clamp(c.out / .5, 0, 1)) : easeOut(clamp(c.T / .6, 0, 1));
  if (open < 1) { ctx.fillStyle = '#05020c'; ctx.beginPath(); ctx.rect(-OX, -OY, VW, VH); ctx.arc(W / 2, H / 2, Math.max(0, open * Math.hypot(VW, VH) / 2), 0, TAU, true); ctx.fill('evenodd'); }
  ctx.restore();
}

/* ---------- sets ---------- */
function levelSet(b, l, tint) { const L = levelLook(b, l); return { look: L, ground: [L.top, L.ground], tint }; }

const paintedSet = (a, b, g, d, extra) => Object.assign({ sky: [a, b], ground: [g, d] }, extra);

const HOME = paintedSet('#ff9e7a', '#ffe3b0', '#58c04a', '#8a5a33');

const NIGHT = paintedSet('#070b26', '#2b2a66', '#2f4a2b', '#1c2a1c', { stars: true });

const VOID = paintedSet('#0b0214', '#3b0b52', '#5a2384', '#241234', { stars: '#c9a0ff' });

/* ---------- guardians: one entrance for each way an animal moves ---------- */
const GUARD_LINES = [
  [['A rabbit, guarding the meadow gate?', 'Those eyes. That isn\u2019t you in there. Hold still, I\u2019ll help.'], ['Listen. The birds have stopped singing.', 'Come down here. I\u2019ll get your song back.'], ['Acorns everywhere, and not one of them buried.', 'You\u2019ve forgotten your winter. Let me help you remember.'], ['Juniper? ...No. Your ears are darker.', 'But you\u2019re a lynx. Maybe you saw her. First I have to wake you.'], ['You again, little one? Your whole warren is looking for you.', 'All right. Round two.'], ['The windmill has stopped turning. So has the birdsong.', 'Nearly there. Stay with me.']],
  [['Easy. I only want to cross your plain.', 'Fast, then. So I\u2019ll have to be patient.'], ['A lion shouldn\u2019t look that lost.', 'Roar all you like. I\u2019m not leaving you like this.'], ['The herd ran right past you. They were calling.', 'They want you back. So do I.'], ['You can see over every storm. Did you see her pass?', 'You can\u2019t hear me yet. Soon.'], ['Those are old tusk marks. You were digging for water.', 'Let me take the shadow off you.'], ['Lightning, and you didn\u2019t even flinch.', 'That\u2019s the shadow. You\u2019re scared of storms. I know.']],
  [['The pack is howling, and one voice is missing.', 'It\u2019s yours, isn\u2019t it?'], ['That tree had honey in it. You walked right past.', 'Now I know something is wrong.'], ['Those are her prints under your feet.', 'You were the last to see her. Wake up and tell me.'], ['You mind this canopy. You\u2019ve let the vines go.', 'Big fists. I\u2019ll be quick on mine.'], ['Nothing on the ground is safe from those eyes.', 'Good thing I jump.'], ['Again, old friend? The shadow doesn\u2019t give up.', 'Neither do I.']],
  [['You\u2019re standing guard over an empty rookery.', 'Your family is waiting. Let\u2019s get you to them.'], ['No song tonight? The sky is waiting for you.', 'I\u2019ll help you find the tune.'], ['You\u2019re shivering. Polar bears don\u2019t shiver.', 'That cold isn\u2019t the ice. It\u2019s Umbra.'], ['She walked past here. You watched her, didn\u2019t you?', 'I\u2019ll ask again when your eyes are your own.'], ['Deep water, and you wouldn\u2019t come up for air.', 'Come on. Up you come.'], ['The palace doors are frozen open.', 'Last guard before the Emperor. Let me through, please.']],
  [['Caravans used to stop for you.', 'Keep your water. I just want you back.'], ['You write poems in the sand. This one stops halfway.', 'Let\u2019s finish it.'], ['Her tracks go straight into your tunnel.', 'I have to get by. I\u2019m sorry.'], ['Even the sand is trying to swallow you.', 'Then take my hand. So to speak.'], ['These traps were built to catch your kind.', 'People did that. I know. Let me do something better.'], ['The last well before the tomb.', 'Almost, Juniper. Almost there.']]
];

function guardianFilm(b, l) {
  const kind = G.boss.kind || BIOMES[b].animals[l % BIOMES[b].animals.length], a = ANIMALS[kind], [line1, line2] = GUARD_LINES[b][l], name = G.boss.name;
  const beast = A('g', kind, 700, { s: 4.4, flip: true, mode: 'evil' });
  const enter = {
    flyer:   [{ at: [440, -30], to: [350, GROUND - 46], in: 1.1, pose: 'flap' }, { to: [350, GROUND], in: .5, hop: 0, slide: true }],
    hopper:  [{ at: [520, GROUND], to: [420, GROUND], in: .5, hop: 90 }, { to: [345, GROUND], in: .5, hop: 60 }],
    charger: [{ at: [600, GROUND], to: [300, GROUND], in: .7, flip: true }, { to: [350, GROUND], in: .4, hop: 14, face: false }],
    slider:  [{ at: [600, GROUND], to: [330, GROUND], in: .8, slide: true, flip: true }, { to: [350, GROUND], in: .3, hop: 20, face: false }],
    shooter: [{ at: [350, -40], to: [350, GROUND], in: .55, slide: true }, { to: [350, GROUND], in: .4, hop: 34 }],
    walker:  [{ at: [540, GROUND], to: [395, GROUND], in: 1.3, flip: true }, { to: [350, GROUND], in: .7 }]
  }[a.ai] || [{ at: [540, GROUND], to: [350, GROUND], in: 1.4 }, {}];
  return {
    set: levelSet(b, l, 'rgba(30,8,50,.22)'),
    cast: [A('p', 'paws', 190, { s: 1 }), beast, A('o', 'orion', -30)],
    beats: [
      { cam: { x: 200, z: 1.15 }, camIn: .01, do: { o: { to: [120, GROUND], in: 1.1 } } },
      { say: ['Orion', line1], cam: { x: 240, z: 1 }, do: { o: { pose: 'idle' } } },
      { do: { g: enter[0] }, sfx: a.ai === 'flyer' ? 'flap' : 'whoosh', d: 1.5 },
      { do: { g: enter[1], o: { emote: '!', to: [104, GROUND], in: .35, hop: 16, face: false } }, sfx: 'thump', shake: 4, d: 1 },
      { cam: { x: 330, y: 158, z: 1.7 }, camIn: .5, do: { g: { to: [350, GROUND], in: .5, hop: 12, face: false } }, sfx: 'cry:' + kind, shake: 6, d: 1.3 },
      { title: ['SHADOWED ' + a.name.toUpperCase(), 'Guardian of ' + BIOMES[b].levels[l]], cam: { x: 270, z: 1.12 }, d: 2.2 },
      { say: ['Orion', line2], cam: { x: 240, z: 1 }, do: { o: { to: [135, GROUND], in: .4, flip: false } } }
    ]
  };
}

const KING_SCENES = {
  rabbit:   ['Your Majesty? You used to open the spring festival.', 'You\u2019ll open it again. I promise.'],
  lion:     ['The King who settled every quarrel on the plain.', 'You\u2019d hate seeing yourself like this. Let\u2019s end it.'],
  bear:     ['Asleep on the throne? No. Your eyes are open.', 'Wake up properly, and then take that nap.'],
  penguin:  ['Emperor. The whole rookery is waiting for your call.', 'They can wait a little longer. Not much.'],
  scorpion: ['The last King. She passed you to reach him, didn\u2019t she?', 'Five kingdoms. Yours is the last one still in the dark.']
};

function kingFilm(kind) {
  const b = BIOMES.findIndex(x => x.king === kind), lines = KING_SCENES[kind];
  return {
    set: levelSet(b, 6, 'rgba(40,6,66,.34)'),
    cast: [A('g', kind, 352, { s: 6.4, flip: true, a: 0, mode: 'evil' }), A('c', 'crown', 368, { y: -40, s: 3.6, mode: 'none' }), A('o', 'orion', -30)],
    beats: [
      { cam: { x: 205, z: 1.15 }, camIn: .01, do: { o: { to: [112, GROUND], in: 1.3 } } },
      { say: ['Orion', lines[0]], do: { o: { pose: 'idle' } } },
      { cam: { x: 345, y: 140, z: 1.5 }, do: { g: { a: 1, at: [352, GROUND + 90], to: [352, GROUND], in: 1.1, slide: true } }, sfx: 'thump', shake: 5, d: 1.5 },
      { do: { c: { at: [368, -40], to: [368, 96], in: .8, slide: true } }, sfx: 'whoosh', d: 1 },
      { do: { g: { to: [352, GROUND], in: .55, hop: 26, face: false }, o: { emote: '!' } }, sfx: 'cry:' + kind, shake: 9, d: 1.4 },
      { title: [G.boss ? G.boss.name.toUpperCase() : BIOMES[b].kingName.toUpperCase(), 'King of the ' + BIOMES[b].name], cam: { x: 265, z: 1.08 }, d: 2.3 },
      { say: ['Orion', lines[1]], cam: { x: 240, z: 1 } }
    ]
  };
}

/* ---------- Juniper's trail: one find in every level ---------- */
const CLUES = [
  [['paws', 'Small prints. The left forepaw has a nick in it. That\u2019s Juniper.'], ['tuft', 'Her winter coat. She always did shed all over my bed.'], ['paws', 'She stopped under this oak. She never could ignore a squirrel.'], ['claws', 'Claw marks, high up. She climbed here to look back.', 'back'], ['flower', 'She used to sleep in flowers like these. The prints circle it twice.'], ['bell', 'The bell from her collar. She came through the windmill field.'], ['collar', 'Her collar. She didn\u2019t lose this. She was pulling at it.']],
  [['paws', 'Her prints again, deep and far apart. She was running.'], ['claws', 'She tried to hold on to this trunk. Something dragged her on.'], ['tuft', 'Fur on the thorns. The herd must have pushed her this way.'], ['paws', 'The prints turn in a circle, then stop, then go east. She\u2019s fighting it.', 'fight'], ['net', 'A cut net. Those are lynx claws. She freed something.'], ['flower', 'A meadow flower, all the way out here. She carried it with her.'], ['paws', 'Two sets of prints. A girl\u2019s bare feet beside Juniper\u2019s.']],
  [['paws', 'The moss keeps a print for days. She slept here.'], ['claws', 'Three scratches and a gap. That\u2019s how she asks to come inside.', 'home'], ['tuft', 'She hid from the howling. So would I.'], ['cage', 'An old cage, broken from the outside. Juniper doesn\u2019t like cages either.'], ['bell', 'Someone hung this up where I\u2019d see it. She wants to be found.'], ['paws', 'The girl\u2019s footprints again. They walk beside her, never ahead.'], ['flower', 'A flower left on the roots. Somebody is looking after her.']],
  [['paws', 'Prints in fresh snow. She can\u2019t be far.'], ['tuft', 'Her fur, frozen to the ice. She hates the cold.'], ['fire', 'A campfire, still warm. Lynxes don\u2019t light fires. Who did?'], ['paws', 'Her prints and the girl\u2019s, curled together. They kept each other warm.', 'warm'], ['claws', 'She marked every third post. She\u2019s leaving me a path.'], ['bell', 'The ribbon is gone. Only the little bell. Hold on, Juniper.'], ['flower', 'A flower made of ice. Someone here remembers spring.']],
  [['paws', 'The wind is already filling her prints. I have to hurry.'], ['flower', 'A dried flower from home. She held on to it all this way.'], ['claws', 'She dug her claws in at the tunnel mouth. She didn\u2019t want to go down.'], ['tuft', 'Soft fur, not sand coloured. Still hers.'], ['net', 'So many nets. No wonder someone stopped trusting people.'], ['paws', 'The prints are steady now. She isn\u2019t being dragged. She\u2019s walking.'], ['collar', 'The tomb door. And her collar tag, propped where I can\u2019t miss it.']]
];

const MEMORIES = {
  back: 'The day we met, she was stuck in our plum tree, too proud to cry.',
  fight: 'When she was small she was scared of everything. She still came when I called.',
  home: 'Every night at dusk: three scratches on the door. I always got up.',
  warm: 'The first winter she slept on my feet. Neither of us moved until morning.'
};

function clueFilm(b, l) {
  const [prop, line, mem] = CLUES[b][l], px = prop === 'claws' ? 292 : prop === 'paws' ? 230 : 284;
  const beats = [
    { cam: { x: 210, z: 1.15 }, camIn: .01, do: { o: { to: [200, GROUND], in: 1.1 } } },
    { do: { o: { emote: '?', pose: 'idle' } }, sfx: 'star', cam: { x: 265, y: 160, z: 1.9 }, camIn: .7, d: 1.2 },
    { do: { o: { to: [246, GROUND], in: .5 } }, d: .6 },
    { say: ['Orion', line], do: { o: { pose: 'idle', sy: .8 } } }
  ];
  if (mem) beats.push(
    { memory: true, set: HOME, say: ['Orion', MEMORIES[mem]], cam: { x: 240, z: 1.2 }, camIn: .01, do: { c: { a: 0 }, t: { a: 1 }, o: { at: [190, GROUND], sy: 1, flip: false }, j: { a: 1, at: [330, GROUND], to: [250, GROUND], in: 1.6 } } },
    { memory: true, cam: { x: 225, z: 1.45 }, do: { o: { emote: '\u2665' }, j: { to: [232, GROUND], in: .4, hop: 18, face: false } }, sfx: 'heart', d: 1.5 },
    { set: levelSet(b, l), cam: { x: 265, y: 160, z: 1.5 }, camIn: .01, do: { c: { a: 1 }, t: { a: 0 }, j: { a: 0 }, o: { at: [246, GROUND] } }, d: .7 });
  beats.push({ say: ['Orion', ['Keep going. I\u2019m right behind you.', 'I\u2019m coming.', 'This way.', 'Wait for me.', 'Good girl. I see it.'][(b * 7 + l) % 5]], cam: { x: 240, z: 1 }, do: { o: { sy: 1, to: [246, GROUND], in: .4, hop: 20, emote: '!' } } },
    { do: { o: { to: [560, GROUND], in: 1.1 } }, sfx: 'dash', d: 1 });
  return { set: levelSet(b, l), cast: [A('t', 'house', 110, { a: 0 }), A('c', prop, px, { s: 2 }), A('j', 'lynx', 330, { a: 0, flip: true, s: 2.6 }), A('o', 'orion', -30)], beats };
}

/* ---------- warnings ---------- */
function hazardFilm(type) {
  const b = G.biomeIndex || 0, l = G.levelIndex || 0, set = levelSet(b, l);
  const o = () => A('o', 'orion', 150);
  if (type === 'stampede') return { set, cast: [A('p', 'ledge', 150, { y: 132 }), o(), A('d', 'dust', 640, { y: GROUND }), A('e', 'elephant', 640, { s: 3.6, flip: true }), A('c', 'cheetah', 720, { flip: true }), A('g', 'giraffe', 780, { flip: true })], beats: [
    { do: { o: { emote: '?' } }, shake: 3, sfx: 'thump', d: 1 },
    { do: { o: { emote: '!', flip: false } }, shake: 6, sfx: 'thump', d: .9 },
    { title: ['STAMPEDE!', 'Get to high ground'], cam: { x: 300, z: 1 }, shake: 8, sfx: 'slam', do: { d: { to: [-120, GROUND], in: 2.4, slide: true }, e: { to: [-140, GROUND], in: 2.4 }, c: { to: [-80, GROUND], in: 2.2 }, g: { to: [-20, GROUND], in: 2.6 }, o: { to: [150, 129], in: .9, hop: 36 } }, d: 2.8 },
    { say: ['Orion', 'When the ground shakes, climb first and look second.'], cam: { x: 210, z: 1.3 } }] };
  if (type === 'blizzard') return { set, cast: [A('f', 'fire', 330), o()], beats: [
    { do: { o: { to: [190, GROUND], in: 1.2 } } },
    { title: ['THE LONG COLD', 'Keep your warmth up'], sfx: 'whoosh', shake: 3, do: { o: { sy: .86, emote: '...' } }, d: 2 },
    { say: ['Orion', 'My fingers are going numb. That fire looks very good.'], cam: { x: 265, z: 1.25 } },
    { do: { o: { sy: 1, to: [300, GROUND], in: .8, emote: '\u2665' } }, sfx: 'heart', d: 1.4 },
    { say: ['Orion', 'Fire to fire. No dawdling in between.'] }] };
  if (type === 'quicksand') return { set, cast: [o(), A('r', 'rock', 290, { s: 3 })], beats: [
    { do: { o: { to: [200, GROUND], in: .8 } } },
    { cam: { x: 270, y: 160, z: 1.7 }, do: { r: { to: [290, GROUND + 30], in: 1.8, slide: true }, o: { emote: '!' } }, sfx: 'thump', d: 2 },
    { title: ['HUNGRY SANDS', 'Jump before it takes you'], cam: { x: 240, z: 1 }, d: 2 },
    { say: ['Orion', 'It swallows slowly at first. That\u2019s my chance to jump.'], do: { o: { to: [160, GROUND], in: .4, hop: 26, face: false } } }] };
  if (type === 'night') return { set: levelSet(b, l, 'rgba(8,12,50,.55)'), cast: [o(), A('f', 'fox', 600, { flip: true }), A('h', 'hedgehog', 600, { flip: true }), A('w', 'owl', 390, { y: -40, flip: true, s: 3.4 }), A('b', 'bat', 620, { y: 120, flip: true })], beats: [
    { do: { o: { to: [120, GROUND], in: .8 } } },
    { title: ['NIGHTFALL', 'The night animals wake'], sfx: 'magic', d: 2.2 },
    { do: { f: { to: [260, GROUND], in: 1 }, o: { emote: '!' } }, d: 1.1 },
    { do: { h: { to: [320, GROUND], in: 1 }, b: { to: [345, 122], in: 1, slide: true }, w: { to: [420, GROUND - 40], in: 1, pose: 'flap', slide: true } }, sfx: 'flap', d: 1.2 },
    { say: ['Orion', 'Foxes, hedgehogs, bats, owls. They only come out until dawn.'], do: { o: { emote: '\u2665' } } }] };
  return null;
}

function parleyFilm() {
  const [l1, l2, l3, l4, l5] = PARLEY;
  const ghosts = [['r', 'rabbit', 285, 112], ['b', 'bird', 418, 100], ['w', 'wolf', 430, 158]];
  return { set: Object.assign({ motes: '#c9a0ff' }, VOID), cast: [
      A('sm', 'smoke', 352, { s: 6, a: 0 }), A('u', 'umbra', 352, { s: .3, a: 0 }),
      ...ghosts.map(([id, kind, x, y]) => A(id, kind, x, { y, s: 2.2, a: 0, mode: 'shadow', flip: x > 352 })),
      A('n', 'net', 262, { y: -60, s: 6, a: 0 }), A('cg', 'bigcage', 355, { y: -130, s: 1, a: 0 }),
      A('j', 'lynx', 262, { s: 2.8, a: 0, mode: 'evil', flip: true }), A('o', 'orion', -30)],
    beats: [
      { cam: { x: 185, z: 1.3 }, camIn: .01, do: { o: { to: [118, GROUND], in: 1.4 } } },
      { cam: { x: 345, y: 160, z: 1.5 }, camIn: 1, do: { sm: { tween: { a: [1, .8] } }, o: { emote: '?' } }, sfx: 'warn', shake: 2, d: 1.3 },
      { cam: { x: 300, y: 135, z: 1.05 }, camIn: 1.6, do: { u: { tween: { a: [1, .7], s: [1.7, 1.7] } }, o: { emote: '!', to: [96, GROUND], in: .4, hop: 18, face: false } }, sfx: 'roar', shake: 7, d: 2.2 },
      { say: l1, cam: { x: 285, y: 150, z: 1.15 }, do: { sm: { tween: { s: [4, 1] } } } },
      { say: l2, cam: { x: 215, y: 160, z: 1.3 }, do: { o: { to: [138, GROUND], in: .7, flip: false }, j: { tween: { a: [.9, .8, .6] } } } },
      { cam: { x: 240, y: 165, z: 1.6 }, do: { j: { to: [335, GROUND], in: .9, face: false, tween: { a: [0, .5, .6] } }, o: { to: [165, GROUND], in: .8, emote: '!' } }, sfx: 'whoosh', d: 1.4 },
      { say: l3, cam: { x: 290, y: 140, z: 1.05 }, do: Object.assign({ n: { a: 1, to: [262, 142], in: .8, slide: true }, u: { pose: 'roar' } },
          Object.fromEntries(ghosts.map(([id], i) => [id, { tween: { a: [.95, .6, i * .35] } }]))), sfx: 'whoosh' },
      { do: Object.assign({ n: { to: [262, -60], in: .5, slide: true, tween: { a: [0, .5] } }, u: { pose: 'idle' } },
          Object.fromEntries(ghosts.map(([id, , x, y], i) => [id, { to: [x < 352 ? x + 30 : x - 30, y + (i - 1) * 8], in: 1, slide: true, face: false }]))), sfx: 'slash', shake: 4, d: 1.1 },
      { say: l4, cam: { x: 250, y: 150, z: 1.15 }, do: Object.assign({ cg: { a: .95, to: [355, GROUND], in: .7, slide: true }, o: { to: [185, GROUND], in: .7, hop: 14, flip: false } },
          Object.fromEntries(ghosts.map(([id]) => [id, { emote: '...' }]))) },
      { cam: { x: 330, y: 135, z: 1.2 }, flash: true, do: Object.assign({ cg: { tween: { a: [0, .3] } }, u: { pose: 'roar', tween: { s: [2.15, .8] } }, sm: { tween: { s: [9, .8] } }, o: { emote: '!', to: [120, GROUND], in: .5, hop: 30, face: false } },
          Object.fromEntries(ghosts.map(([id, , x], i) => [id, { to: [x < 352 ? -60 : 560, 40 + i * 20], in: .8, slide: true, face: false }]))), sfx: 'break', shake: 11, d: 1.4 },
      { say: l5, cam: { x: 280, y: 140, z: 1.05 }, do: { u: { pose: 'idle' } } },
      { title: ['UMBRA', 'The Hollow Beast'], cam: { x: 240, y: 145, z: 1 }, do: { u: { pose: 'roar' }, o: { to: [135, GROUND], in: .5, emote: '!' } }, sfx: 'roar', shake: 9, d: 2.2 }
    ] };
}

/* ---------- the ending ---------- */
function endingFilm() {
  const forest = levelSet(2, 6, 'rgba(14,2,30,.62)');
  const dawn = Object.assign({ motes: '#fff3b0' }, levelSet(2, 6, 'rgba(255,230,150,.10)'));
  const dusk = paintedSet('#1b2150', '#8f7ad0', '#3f9448', '#2f4a2b', { stars: true });
  const taken = paintedSet('#6a3a3a', '#d98a5a', '#7a6a3a', '#4a3424');
  const cold = paintedSet('#232a4a', '#6a4a6a', '#3a4a34', '#2a2a24', { stars: true });
  const village = paintedSet('#8fd6ff', '#fff0c2', '#58c04a', '#8a5a33');
  const evening = paintedSet('#10163c', '#ff9e8a', '#3f9448', '#2f4a2b', { stars: true, motes: '#ffe9a8' });
  const cast = [];
  const add = (id, kind, x, o) => { cast.push(A(id, kind, x, Object.assign({ a: 0 }, o))); return id; };
  const stumps = [0, 1, 2, 3, 4, 5, 6].map(i => add('st' + i, 'stump', 40 + i * 66, { s: 3 }));
  const saps = [0, 1, 2, 3].map(i => add('sa' + i, 'sapling', 80 + i * 108, { grow: 0 }));
  add('sky', 'sky', 318, { y: 62, grow: 0, mode: 'none' });
  add('f1', 'fence', 14); add('f2', 'fence', 398);
  add('glow', 'glow', 310, { y: 158, s: .01, mode: 'none' });
  add('u', 'umbra', 310, { s: 1.6, phase: 2 });
  add('smoke', 'smoke', 240, { s: 6 });
  add('sh', 'rabbit', 240, { s: 6, mode: 'shadow' });
  add('lyra', 'lyra', 310, { s: 3, flip: true });
  add('star', 'star', 520, { y: -30 });
  add('rb', 'rabbit', 40, { s: 2.6 }); add('bd', 'bird', 40, { s: 2 }); add('lx', 'lynx', 520, { s: 2.8, flip: true }); add('wf', 'wolf', 540, { s: 2.6, flip: true });
  add('net', 'net', 212, { y: -40, s: 8 }); add('cage', 'cage', 352, { y: -40, s: 3.4 });
  const folk = [0, 1, 2].map(i => add('v' + i, 'villager', -40 - i * 34));
  const herds = [['rabbit', 'bird', 'squirrel', 'lynx'], ['cheetah', 'lion', 'elephant', 'giraffe'], ['wolf', 'owl', 'bear', 'monkey'], ['penguin', 'seal', 'polarbear'], ['camel', 'scorpion', 'snake']];
  herds.forEach((herd, i) => herd.forEach((kind, n) => add('h' + i + n, kind, 480 * (n + .75) / (herd.length + .5), { s: 2.6, mode: 'evil' })));
  const kings = ['rabbit', 'lion', 'bear', 'penguin', 'scorpion'];
  kings.forEach((kind, i) => add('k' + i, kind, -60 - i * 80, { s: 3, crown: true }));
  add('j', 'lynx', 560, { s: 3, flip: true });
  add('o', 'orion', -30, { a: 1 });

  const clear = () => Object.fromEntries(cast.filter(a => a.id !== 'o').map(a => [a.id, { a: 0, tween: {} }]));
  const shot = (more) => Object.assign(clear(), more);
  const tell = line => ['Narrator', line];
  const herdBeats = herds.map((herd, i) => ({
    set: levelSet(i, 0), flash: false, say: i === 0 ? tell('The shadow broke like a fever. Across five kingdoms, violet eyes blinked and turned warm again.') : undefined,
    cam: { x: 240, z: 1 }, camIn: .01,
    do: shot(Object.assign({ o: { a: 0 }, glow: { a: 1, at: [-90, 140], s: 3, to: [580, 140], in: 1.5, slide: true } },
      Object.fromEntries(herd.map((k, n) => ['h' + i + n, { a: 1, mode: 'evil', tween: {} }])))),
    d: .8, sfx: 'whoosh'
  })).flatMap((beat, i) => [beat, {
    say: i === 0 ? beat.say : undefined, flash: true, sfx: 'heart',
    do: Object.fromEntries(herds[i].map((k, n) => { const x = 480 * (n + .75) / (herds[i].length + .5); return ['h' + i + n, { mode: 'free', to: [x, GROUND], in: .45, wait: n * .14, hop: 26, face: false, emote: n % 2 ? '\u2665' : '' }]; })),
    d: i === 0 ? 3.4 : 1.4
  }]);
  delete herdBeats[0].say;

  return { set: forest, cast, beats: [
    /* the light at the centre of the shadow */
    { cam: { x: 215, y: 150, z: 1.15 }, camIn: .01, do: { u: { a: 1 }, o: { to: [150, GROUND], in: 1.4 } } },
    { cam: { x: 290, y: 140, z: 1.25 }, do: { glow: { a: 1, tween: { s: [6, 1.8] } }, u: { pose: 'roar' }, o: { emote: '!' } }, sfx: 'magic', shake: 5, d: 2 },
    { set: dawn, flash: true, say: tell('The light reached the very center of Umbra, and found no monster there.'), cam: { x: 265, y: 158, z: 1.5 },
      do: { u: { a: 0, pose: 'idle' }, glow: { tween: { s: [2, 1.5] } }, lyra: { a: 1, at: [310, GROUND], sy: .72 } }, sfx: 'break' },
    { say: tell('Only a girl, curled up small, who had been cold for a very long time.'), cam: { x: 270, y: 162, z: 1.9 }, do: { o: { to: [260, GROUND], in: 1.3, emote: '...' } } },
    /* who she was */
    { set: dusk, say: tell('Her name was Lyra, and she was the first Spiritwalker.'), cam: { x: 240, z: 1.15 }, camIn: .01,
      do: shot({ o: { a: 0 }, lyra: { a: 1, at: [240, GROUND], sy: 1, flip: false }, rb: { a: 1, at: [-20, GROUND], to: [130, GROUND], in: 1.6, flip: false }, bd: { a: 1, at: [-20, 90], to: [185, GROUND], in: 1.8, slide: true, flip: false }, wf: { a: 1, at: [500, GROUND], to: [330, GROUND], in: 1.5, flip: true }, lx: { a: 1, at: [540, GROUND], to: [385, GROUND], in: 2, flip: true } }) },
    { say: tell('A star fell for her too, long before it ever fell for Orion.'), cam: { x: 240, y: 135, z: 1 }, do: { star: { a: 1, at: [470, -20], to: [244, 140], in: 1.6, slide: true } } },
    { cam: { x: 240, y: 158, z: 1.6 }, camIn: .4, flash: true, do: { star: { a: 0 }, glow: { a: 1, at: [240, 165], s: 2.2 }, lyra: { to: [240, GROUND], in: .7, hop: 40, emote: '!' }, rb: { emote: '\u2665' }, wf: { emote: '\u2665' } }, sfx: 'star', shake: 4, d: 1.7 },
    /* losing herself */
    { set: VOID, say: tell('She wore their shapes so often, to keep them safe, that one day she could not find her own.'), cam: { x: 240, y: 150, z: 1.3 }, camIn: .01,
      do: shot({ lyra: { a: 1, at: [240, GROUND] }, sh: { a: .9, kind: 'rabbit' } }), sfx: 'possess', d: 1.4 },
    { do: { sh: { kind: 'wolf' } }, flash: true, sfx: 'possess', d: .9 },
    { do: { sh: { kind: 'bear' } }, flash: true, sfx: 'possess', d: .9 },
    { say: tell('The others were afraid of her. So she hid.'), do: { sh: { kind: 'lynx', tween: { a: [0, 1.4] } }, lyra: { sy: .75 }, smoke: { a: 1, at: [240, GROUND] } } },
    /* what people did */
    { set: taken, say: tell('Then people wanted more land. They felled the forests and fenced the meadows.'), cam: { x: 240, z: 1 }, camIn: .01,
      do: shot(Object.assign({ f1: { a: 1 }, f2: { a: 1 }, rb: { a: 1, at: [185, GROUND], flip: false }, lx: { a: 1, at: [245, GROUND], flip: true }, bd: { a: 1, at: [352, GROUND], s: 1.2 } },
        Object.fromEntries(stumps.map((id, i) => [id, { a: 0, tween: { a: [1, .2, .3 + i * .28] } }])),
        Object.fromEntries(folk.map((id, i) => [id, { a: 1, at: [-40 - i * 34, GROUND], to: [118 - i * 34, GROUND], in: 2.4 }])))), sfx: 'thump', shake: 3 },
    { say: tell('They caught animals in nets and locked them in cages.'), cam: { x: 265, y: 162, z: 1.35 },
      do: { net: { a: 1, at: [212, -40], to: [212, GROUND], in: .7, wait: .5, slide: true }, cage: { a: 1, at: [352, -40], to: [352, GROUND], in: .6, wait: 1.2, slide: true }, rb: { emote: '!' }, lx: { emote: '!' } }, sfx: 'slam' },
    /* what she did */
    { set: cold, say: tell('Lyra cut their nets and broke their cages.'), cam: { x: 250, z: 1.2 },
      do: { lyra: { a: 1, sy: 1, at: [530, GROUND], to: [285, GROUND], in: 1.2, flip: true } } },
    { flash: true, do: { net: { tween: { a: [0, .4] } }, cage: { tween: { a: [0, .4] } }, rb: { flip: true, to: [-40, GROUND], in: 1.1, hop: 40 }, lx: { to: [-60, GROUND], in: 1.3, flip: true }, bd: { to: [30, 20], in: 1.3, slide: true, flip: true }, lyra: { to: [265, GROUND], in: .4, hop: 24, face: false } }, sfx: 'slash', shake: 6, d: 1.4 },
    { say: tell('Her own people called her a monster and drove her away.'), cam: { x: 240, z: 1 },
      do: Object.assign({ lyra: { to: [560, GROUND], in: 2.4, wait: .9, flip: false, emote: '...' } },
        Object.fromEntries(folk.map((id, i) => [id, { a: 1, to: [330 - i * 44, GROUND], in: 2.6 }]))), sfx: 'warn' },
    { set: VOID, say: tell('Alone, her anger grew into Umbra.'), cam: { x: 240, y: 155, z: 1.5 }, camIn: .01,
      do: shot({ lyra: { a: 1, at: [240, GROUND], sy: .75, flip: false }, smoke: { a: 1, at: [240, GROUND], s: 3, tween: { s: [9, 2.5] } } }) },
    { say: tell('It seized the animals to build an army no one could ever cage, and took their freedom too.'), cam: { x: 240, y: 135, z: 1 }, camIn: 1.4,
      do: { u: { a: 1, at: [240, GROUND], s: .5, phase: 0, pose: 'roar', tween: { s: [1.8, 1.6] } }, lyra: { tween: { a: [0, 1] } },
        rb: { a: 1, at: [70, GROUND], flip: false, mode: 'evil', to: [95, GROUND], in: .4, wait: .8, hop: 14 }, lx: { a: 1, at: [130, GROUND], flip: false, mode: 'evil', to: [150, GROUND], in: .4, wait: 1.2, hop: 14 },
        wf: { a: 1, at: [345, GROUND], flip: true, mode: 'evil', to: [335, GROUND], in: .4, wait: 1.6, hop: 14 }, bd: { a: 1, at: [415, GROUND], flip: true, mode: 'evil', s: 2, to: [405, GROUND], in: .4, wait: 2, hop: 14 } }, sfx: 'roar', shake: 6 },
    /* putting it right */
    { set: village, say: tell('Orion told his village the truth.'), cam: { x: 240, z: 1.2 }, camIn: .01,
      do: shot(Object.assign({ o: { a: 1, at: [200, GROUND], flip: false, emote: '!' }, lyra: { a: 1, at: [265, GROUND], sy: 1, flip: true }, f2: { a: 1, spin: 0 }, cage: { a: 1, at: [70, GROUND] }, bd: { a: 1, at: [70, GROUND], s: 1.4, mode: 'free', flip: false } },
        Object.fromEntries(stumps.map(id => [id, { a: 1 }])),
        Object.fromEntries(folk.map((id, i) => [id, { a: 1, at: [360 + i * 34, GROUND] }])))) },
    { say: tell('They cut the nets, opened the cages and pulled down the fences.'), cam: { x: 240, z: 1 },
      do: Object.assign({ f2: { tween: { spin: [-.4, 1], a: [0, .6, .8] } }, cage: { tween: { a: [0, .5, .3] } }, bd: { to: [300, 40], in: 1.8, wait: .4, slide: true } },
        Object.fromEntries(folk.map((id, i) => [id, { to: [390 + i * 30, GROUND], in: .5, hop: 16 }]))), sfx: 'break' },
    { say: tell('The land went back to those who lived there first.'),
      do: Object.assign({ rb: { a: 1, at: [-30, GROUND], mode: 'free', flip: false, to: [130, GROUND], in: 1.6, hop: 30 }, lyra: { emote: '\u2665' } },
        Object.fromEntries(saps.map((id, i) => [id, { a: 1, tween: { grow: [1, 1.4, i * .3] } }]))), sfx: 'magic' },
    ...herdBeats,
    /* the Kings go home */
    { set: Object.assign({ confetti: true }, village), say: tell('The Kings walked home to their thrones.'), cam: { x: 240, z: 1 }, camIn: .01,
      do: shot(Object.assign({ o: { a: 0 } }, Object.fromEntries(kings.map((k, i) => ['k' + i, { a: 1, at: [-60 - (4 - i) * 80, GROUND], to: [80 + i * 80, GROUND], in: 3 }])))), sfx: 'win' },
    { say: tell('The penguins held a parade. The bear, at long last, took his nap.'), cam: { x: 240, y: 158, z: 1.2 },
      do: { k3: { to: [320, GROUND], in: .5, hop: 30, emote: '\u2665' }, k2: { sy: .72, emote: 'zzz' }, k0: { to: [80, GROUND], in: .5, wait: .4, hop: 30 }, k1: { emote: '\u2665' } } },
    /* home */
    { set: evening, say: tell('And one evening, as the first stars came out...'), cam: { x: 240, y: 140, z: 1 }, camIn: .01,
      do: shot({ o: { a: 1, at: [210, GROUND], flip: false, sy: .86 } }), d: 3 },
    { say: tell('...a little lynx with warm, ordinary eyes walked up the hill.'), cam: { x: 280, y: 160, z: 1.4 }, camIn: 2,
      do: { j: { a: 1, at: [520, GROUND], to: [330, GROUND], in: 2.6 } } },
    { cam: { x: 265, y: 165, z: 2 }, do: { o: { flip: false, emote: '!', sy: 1 }, j: { emote: '...' } }, d: 1.5 },
    { do: { o: { to: [236, GROUND], in: .5, hop: 22 }, j: { to: [272, GROUND], in: .5, hop: 30, face: false, emote: '\u2665' } }, sfx: 'heart', d: 2 },
    { say: ['Orion', 'There you are. Come on, Juniper. You\u2019re home.'] },
    { say: tell('And someone new sat down beside them both.'), cam: { x: 235, y: 150, z: 1.25 }, do: { lyra: { a: 1, at: [-20, GROUND], sy: 1, flip: false, to: [190, GROUND], in: 2.2, emote: '\u2665' } } },
    { title: ['THE END', 'Orion\u2019s Odyssey'], cam: { x: 270, y: 128, z: 1 }, camIn: 2, do: { sky: { a: 1, tween: { grow: [1, 2.5] } } }, sfx: 'star', d: 4.5 }
  ] };
}

/* ---------- the opening ---------- */
function openingFilm() {
  const kings = ['rabbit', 'lion', 'bear', 'penguin', 'scorpion'];
  const meadow = paintedSet('#6ec6ff', '#fff0c2', '#58c04a', '#8a5a33');
  const cast = [];
  cast.push(A('h', 'house', 90, { a: 0 }), A('n', 'net', 180, { a: 0, y: 40 }), A('cg', 'cage', 396, { a: 0 }), A('st', 'stump', 70, { a: 0 }), A('st2', 'stump', 108, { a: 0 }));
  kings.forEach((k, i) => cast.push(A('k' + i, k, 80 + i * 80, { s: 2.8 })));
  cast.push(A('u', 'umbra', 240, { a: 0, s: 2 }), A('j', 'lynx', 290, { a: 0, flip: true }), A('star', 'star', 520, { y: -30, a: 0 }), A('o', 'orion', 190, { a: 0 }));
  const all = m => Object.fromEntries(kings.map((k, i) => ['k' + i, m(i)]));
  return { set: meadow, cast, beats: [
    { say: ['Narrator', 'Five kingdoms of animals shared one world, and each had a King to keep the peace.'], cam: { x: 240, z: 1.15 }, do: all(i => ({ to: [80 + i * 80, GROUND], in: .5 + i * .12, hop: 22 })) },
    { set: VOID, say: ['Narrator', 'But beneath the oldest tree, something lay awake. All it remembered were axes, nets and cages.'], cam: { x: 240, y: 135, z: 1 },
      do: Object.assign(all(() => ({ a: 0 })), { u: { a: 1, at: [240, GROUND + 110], to: [240, GROUND], in: 2.2, slide: true }, st: { a: .7 }, st2: { a: .7 }, cg: { a: .7 }, n: { a: .7, at: [160, GROUND] } }), sfx: 'roar', shake: 3 },
    { set: paintedSet('#2a0b3d', '#8a2f6b', '#25672f', '#3f2d1b'), say: ['Narrator', 'In a single night its shadow swept the world. Every eye turned violet. Even the Kings fell.'],
      do: Object.assign(all(i => ({ a: 1, mode: 'evil', to: [80 + i * 80, GROUND], in: .4 + i * .2, hop: 14 })), { u: { a: 0 }, st: { a: 0 }, st2: { a: 0 }, cg: { a: 0 }, n: { a: 0 } }), sfx: 'whoosh', shake: 5 },
    { set: paintedSet('#1b2150', '#8f6ab0', '#3f9a4c', '#5b432c', { stars: true }), say: ['Orion', 'Juniper? It\u2019s late. Where are you going?'], cam: { x: 215, z: 1.35 }, camIn: .01,
      do: Object.assign(all(() => ({ a: 0 })), { h: { a: 1 }, o: { a: 1, at: [172, GROUND] }, j: { a: 1, at: [262, GROUND], flip: true } }) },
    { cam: { x: 262, y: 162, z: 1.9 }, camIn: .6, do: { j: { mode: 'evil', emote: '...' }, o: { emote: '!' } }, sfx: 'warn', d: 1.5 },
    { cam: { x: 240, z: 1.1 }, do: { j: { to: [580, GROUND], in: 1.1, flip: false }, o: { to: [260, GROUND], in: 1.3 } }, sfx: 'dash', d: 1.8 },
    { set: NIGHT, say: ['Narrator', 'That night a star fell on the hill above his house.'], cam: { x: 240, y: 135, z: 1 },
      do: { h: { a: 0 }, j: { a: 0 }, o: { at: [240, GROUND], flip: false, pose: 'idle' }, star: { a: 1, at: [470, -20], to: [244, 150], in: 1.7, slide: true } } },
    { cam: { x: 240, y: 158, z: 1.8 }, camIn: .4, do: { star: { a: 0 }, o: { to: [240, GROUND], in: .8, hop: 46, emote: '!' } }, sfx: 'star', shake: 7, d: 1.6 },
    { say: ['Narrator', 'Its light gave him the old gift of the Spiritwalker: to daze a shadowed animal, step into its spirit, and set it free.'], cam: { x: 270, z: 1.25 },
      do: { k2: { a: 1, mode: 'evil', at: [345, GROUND], flip: true }, o: { to: [268, GROUND], in: 1.4, hop: 70 } }, sfx: 'possess' },
    { do: { k2: { mode: 'free', to: [362, GROUND], in: .5, hop: 26, face: false, emote: '\u2665' }, o: { to: [255, GROUND], in: .5, hop: 26, face: false } }, sfx: 'heart', d: 1.5 },
    { set: HOME, say: ['Orion', 'Five kingdoms. Five Kings. And at the end of it, Juniper.'], cam: { x: 240, z: 1.2 }, do: { k2: { a: 0 }, o: { at: [150, GROUND], to: [215, GROUND], in: 1 } } },
    { say: ['Orion', 'Hold on. I\u2019m coming to get you.'], do: { o: { to: [215, GROUND], in: .45, hop: 24, emote: '!' } }, sfx: 'jump' },
    { title: ['ORION\u2019S ODYSSEY', 'The journey begins'], cam: { x: 270, z: 1 }, do: { o: { to: [580, GROUND], in: 1.6 } }, sfx: 'win', d: 2.2 }
  ] };
}

/* ---------- hooking it up ---------- */
const FILM_FOR = c => c.type === 'king' ? kingFilm(c.kind) : c.type === 'parley' ? parleyFilm() : hazardFilm(c.type);

function toFilm(c) {
  if (c.type === 'film') return c;
  const spec = FILM_FOR(c);
  if (!spec) return c;
  spec.onDone = c.onDone;
  return (G.cine = makeCine(spec));
}

function playFilm(id, spec) {
  if (!Save.scenes) Save.scenes = {};
  if (Save.scenes[id] || DevTools.invincible) return false;
  Save.scenes[id] = true; writeSave();
  G.cine = makeCine(spec); Keys.clear(); Mouse.click = false;
  return true;
}

function updateScene__films(previous, dt) {
  let c = toFilm(G.cine);
  if (c.type !== 'film') return previous(dt);
  if (filmInput(c) || !stepFilm(c, dt)) { G.cine = null; Keys.clear(); Mouse.click = false; if (c.onDone) c.onDone(); }
}

function drawScene__films(previous) { const c = toFilm(G.cine); if (c.type !== 'film') return previous(); drawFilm(c); }

/* the storybook and the ending use the same director */
let reel = null;

function startStory() { story = { i: 0, t: 0 }; reel = makeCine(openingFilm()); jumpTo('story', ['title']); }

function drawStory(dt) {
  if (!reel) reel = makeCine(openingFilm());
  if (filmInput(reel) || !stepFilm(reel, dt)) { reel = null; finishStory(); return; }
  drawFilm(reel);
}

function startEnding__films(previous) { reel = null; previous(); ending.reel = makeCine(endingFilm()); }

function drawEnding(dt) {                       // the film, then the journey's tally
  if (ending.reel && !filmInput(ending.reel) && stepFilm(ending.reel, dt)) { drawFilm(ending.reel); return; }
  ending.reel = null;
  showStats();
}

/* guardians are introduced as Orion reaches the arena; Juniper's clue waits at the middle checkpoint */
function arenaStart() { return (G.level.w - 32) * T; }

function updatePlay__story(previous, dt) {
  previous(dt);
  if (G.screen !== 'play' || G.cine || G.paused || G.tutorial || G.umbraFight || !G.level || !G.level.sig) return;
  const p = G.player, b = G.biomeIndex, l = G.levelIndex;
  if (!p.onGround || p.riding) return;
  if (G.level.guardian && G.boss && !G.boss.king && !G.boss.gone && G.boss.hp > 0 && p.x > arenaStart() - 70) playFilm('intro:' + b + ':' + l, guardianFilm(b, l));
  else if (G.stageIndex === 1 && G.checkpoints.length && p.x > G.checkpoints[0].x - 4 && p.x < G.checkpoints[0].x + 90) playFilm('clue:' + b + ':' + l, clueFilm(b, l));
}

function pawTrail() {                              // prints on flat ground, all heading onward
  const L = G.level;
  if (L.paws) return L.paws;
  L.paws = [];
  if (G.tutorial || G.umbraFight || !L.sig) return L.paws;
  let last = -99;
  for (let x = 6; x < L.w - 8; x++) {
    if (L.paws.length >= 2 || x - last < 30 || x < 10) continue;
    let flat = true;
    for (let d = 0; d < 4; d++) if (!isSolidTile(L.grid[SURFACE][x + d]) || L.grid[SURFACE - 1][x + d] !== ' ') flat = false;
    if (flat) { L.paws.push(x * T); last = x; }
  }
  return L.paws;
}

function drawCheckpoints__junipersTrail(previous, t) {
  for (const x of pawTrail()) {
    const near = clamp(1 - Math.abs(G.player.x - x - 16) / 90, 0, 1);
    for (let i = 0; i < 3; i++) {
      const px = x + 8 + i * 13, py = SURFACE * T + 2.5 + (i % 2) * 1.8;
      ctx.save(); ctx.translate(px, py); ctx.rotate(Math.PI / 2); drawPaw(0, 0, .5, 'rgba(45,25,12,' + (.26 + near * .2) + ')'); ctx.restore();
      if (near > 0 && i === Math.floor(t * 2) % 3) fourPoint(px, py - 4, 2 * near, 'rgba(255,240,180,.8)');
    }
  }
  if (G.stageIndex === 1 && G.checkpoints.length && !G.tutorial && !(Save.scenes || {})['clue:' + G.biomeIndex + ':' + G.levelIndex] && G.level.sig) {
    const x = G.checkpoints[0].x + 30, y = SURFACE * T - 16 + Math.sin(t * 3) * 2;
    softGlow(x, y, 16, '#fff0a0', .8); fourPoint(x, y, 5 + Math.sin(t * 6), '#fff');
  }
  previous(t);
}
