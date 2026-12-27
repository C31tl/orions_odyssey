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
    a.tw = null; for (const q of a.cues || []) Object.assign(a, q[1]); a.cues = null;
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
    for (const key of ['mode', 'flip', 'pose', 'a', 's', 'sy', 'emote', 'kind', 'spin', 'beast', 'crown', 'look', 'on', 'thrown', 'w', 'h', 'fight', 'tilt', 'fly', 'door', 'grow', 'back', 'phase', 'thin', 'bowl', 'bare', 'eyes']) if (m[key] !== undefined) a[key] = m[key];
    if (m.emote) { a.emoteAt = c.T; if (m.emote === '!' && !m.hop) a.startle = c.T; } if (m.cues) { a.cues = m.cues.map(q => q.slice()); c.len = Math.max(c.len, ...m.cues.map(q => q[0])); }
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
    while (a.cues && a.cues.length && c.bt >= a.cues[0][0]) { const q = a.cues.shift(); Object.assign(a, q[1]); if (q[1].emote) a.emoteAt = c.T; if (q[2]) Sound.play(q[2]); }
    for (const k in a.tw || {}) { const [from, to, sec, wait] = a.tw[k]; a[k] = lerp(from, to, easeInOut(clamp((c.bt - wait) / sec, 0, 1))); }
    if (!a.to) continue;
    const p = clamp((c.bt - a.wait) / a.dur, 0, 1), e = a.hop ? p : easeInOut(p);
    const was = a.x; a.x = lerp(a.from[0], a.to[0], e); if (a.moving) a.trod = (a.trod || 0) + Math.abs(a.x - was); a.y = lerp(a.from[1], a.to[1], e) - Math.sin(p * Math.PI) * a.hop;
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
    case 'paws': for (let i = 0; i < 4; i++) drawPaw(x + 12 + i * 26, y + 2 + (i % 2) * 5, .8, 'rgba(60,38,20,.6)'); break;
    case 'collar': ctx.strokeStyle = '#e0364f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y - 6, 10, 5, -.15, 0, TAU); ctx.stroke(); disc(ctx, x + 8, y - 2, 3.4, 3.4, '#ffd84a'); disc(ctx, x + 8, y - 1, 1, 1, '#6b4a00'); break;
    case 'bell': disc(ctx, x, y - 4, 5, 5, '#ffd84a'); ctx.fillStyle = '#c99a20'; ctx.fillRect(x - 5, y - 4, 10, 2); disc(ctx, x, y - 1, 1.4, 1.4, '#5a3a00'); break;
    case 'tuft': for (let i = 0; i < 9; i++) { ctx.strokeStyle = i % 3 ? '#d9b27c' : '#f3e0bc'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y - 2); ctx.quadraticCurveTo(x - 10 + i * 2.5, y - 9, x - 12 + i * 3 + Math.sin(T * 2 + i), y - 12 - (i % 3) * 3); ctx.stroke(); } break;
    case 'claws': { const w = 21, up = y - 190; poly(ctx, [[x - w - 14, y + 3], [x - w - 2, y - 9], [x - w + 2, y - 40], [x - w + 5, up], [x + w - 5, up], [x + w - 1, y - 44], [x + w + 3, y - 9], [x + w + 17, y + 3], [x + 6, y + 1]], '#4b3324'); poly(ctx, [[x - w - 14, y + 3], [x - w - 2, y - 9], [x - w + 2, y - 40], [x - w + 5, up], [x - 3, up], [x - 7, y - 40], [x - 8, y + 1]], '#7a5638');
      for (let i = 0; i < 34; i++) { const bx = x - w + 5 + hash2(i, 71) * (w * 2 - 11), by = y - 8 - hash2(i, 72) * 176; inkLine([[bx, by], [bx + (hash2(i, 73) - .5) * 3, by - 7 - hash2(i, 74) * 13]], 1.3, i % 3 ? 'rgba(34,20,16,.55)' : 'rgba(206,160,112,.4)'); }
      for (const i of [-9, -3, 3, 11]) if (i !== 11 || true) { const x0 = x + i * 1.05, gap = i === 11 ? 2 : 0; poly(ctx, [[x0 - 1.6, y - 82 - gap], [x0 + 1.8, y - 83 - gap], [x0 + 5.8, y - 57], [x0 + 6.4, y - 47], [x0 + 3.6, y - 56]], '#2c1a12'); poly(ctx, [[x0 - .4, y - 81 - gap], [x0 + 1.3, y - 81 - gap], [x0 + 5.2, y - 57], [x0 + 5.8, y - 50], [x0 + 4, y - 57]], '#f0d2a0'); } break; }
    case 'flower': ctx.strokeStyle = '#4a7a30'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 3, y - 12); ctx.stroke(); for (let i = 0; i < 6; i++) disc(ctx, x + 3 + Math.cos(i) * 4, y - 12 + Math.sin(i) * 4, 2.4, 2.4, '#ff9fc0'); disc(ctx, x + 3, y - 12, 2, 2, '#ffe45c'); break;
    case 'net': drawNetHeap(x, y, s / 1.5); break;
    case 'netwall': drawNet(x - 9 * s, y, 18 * s, 5.5 * s); break;
    case 'cage': ctx.save(); ctx.translate(x, y); ctx.scale(s / 2, s / 2); drawCage(0, 0); ctx.restore(); break;
    case 'piece': drawPiece(a.look, x, y, s / 3); break;
    case 'ember': drawEmber(x, y, s / 3, T, a.bowl); break;
    case 'tide': drawTide(a, T); break;
    case 'stump': ctx.save(); ctx.translate(x, y); ctx.scale(s / 3, s / 3); drawStump(0, 0); ctx.restore(); break;
    case 'bigcage': { ctx.strokeStyle = '#a79bc4'; ctx.lineWidth = 2.5; ctx.strokeRect(x - 78, y - 104, 156, 104); ctx.lineWidth = 1.5; for (let i = -65; i <= 65; i += 13) { ctx.beginPath(); ctx.moveTo(x + i, y - 104); ctx.lineTo(x + i, y); ctx.stroke(); } poly(ctx, [[x - 82, y - 104], [x - 60, y - 120], [x + 60, y - 120], [x + 82, y - 104]], '#6e6290'); break; }
    case 'fence': ctx.save(); ctx.translate(x, y); ctx.rotate(a.spin || 0); drawFence(0, 0, 8); ctx.restore(); break;
    case 'sapling': { const g = clamp(a.grow || 0, 0, 1); if (g <= .02) break; const h = 62 * g, sw = Math.sin(T * 1.2 + x) * 1.4 * g, w = 1 + 2.6 * g; poly(ctx, [[x - w * 1.5, y + 1], [x - w * .6 + sw * .5, y - h * .7], [x + w * .6 + sw * .5, y - h * .7], [x + w * 1.6, y + 1]], '#5b3d28'); poly(ctx, [[x - w * 1.5, y + 1], [x - w * .6 + sw * .5, y - h * .7], [x + sw * .5, y - h * .7], [x - w * .2, y + 1]], '#8a6241');
      for (let i = 0; i < 15; i++) { const an = hash2(i, 81) * TAU, r = Math.sqrt(hash2(i, 82)), lx = x + sw + Math.cos(an) * r * 23 * g, ly = y - h * .92 + Math.sin(an) * r * 17 * g, q = (6 + hash2(i, 83) * 5) * g; disc(ctx, lx, ly + 1.5 * g, q, q * .8, '#2c6135'); disc(ctx, lx - q * .15, ly, q * .86, q * .66, i % 2 ? '#469044' : '#57a24e'); disc(ctx, lx - q * .3, ly - q * .25, q * .42, q * .26, '#93cd66'); } break; }
    case 'glow': if (s > .05) softGlow(x, y, 26 * s, '#fff0a0', .75); break;
    case 'smoke': drawShade(x, y, s, T, a.thin, a.eyes); break;
    case 'sky': { const k = clamp(a.grow || 0, 0, 1) * JUNIPER_LINKS.length, at = i => [x + JUNIPER_STARS[i][0], y + JUNIPER_STARS[i][1]];
      ctx.strokeStyle = 'rgba(255,236,170,.7)'; ctx.lineWidth = 1;
      JUNIPER_LINKS.forEach(([p, q], i) => { const f = clamp(k - i, 0, 1); if (!f) return; const [x1, y1] = at(p), [x2, y2] = at(q); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(lerp(x1, x2, f), lerp(y1, y2, f)); ctx.stroke(); });
      JUNIPER_STARS.forEach((_, i) => { const [px, py] = at(i); fourPoint(px, py, 2.5 + Math.sin(T * 3 + i), '#fff3b0'); }); break; }
    case 'fire': { ctx.save(); ctx.translate(x, y); ctx.scale(s / 3, s / 3); softGlow(0, -12, 62, '#ff9a30', .55 + Math.sin(T * 13) * .06); for (const [q, c2] of [[-1, '#5a3a24'], [1, '#6e4a2e']]) { ctx.save(); ctx.rotate(q * .22); inkBox(-15, -5, 30, 5, c2); inkBox(-15, -5, 30, 1.4, '#a1763f'); ctx.restore(); }
      for (const [w, h, col, ph] of [[13, 34, '#e0481f', 0], [9.5, 26, '#ff8a2a', 1.4], [6, 18, '#ffc74a', 2.6], [3, 10, '#fff3c0', 4]]) { const l = Math.sin(T * 9 + ph) * 3, k = 1 + Math.sin(T * 12 + ph) * .12; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-w, -4); ctx.bezierCurveTo(-w * 1.15, -h * .5, -w * .25 + l * .4, -h * .55, l, -h * k); ctx.bezierCurveTo(w * .4 + l * .4, -h * .6, w * 1.2, -h * .42, w, -4); ctx.quadraticCurveTo(0, 2, -w, -4); ctx.fill(); }
      for (let i = 0; i < 7; i++) { const k = (T * .7 + i / 7) % 1; ctx.fillStyle = 'rgba(255,196,96,' + (1 - k) + ')'; ctx.fillRect(Math.sin(i * 3 + T * 2) * 9, -22 - k * 40, 1.6, 1.6); } ctx.restore(); break; }
    case 'house': drawPiece('cottage', x, y, s / 3); break;
    case 'star': drawComet(a, T); break;
    case 'crown': drawCrown(x, y, s, T); break;
    case 'dust': for (let i = 0; i < 16; i++) disc(ctx, x + (i * 37) % 130 - 65 + Math.sin(T * 6 + i) * 6, y - (i * 13) % 34, 13, 9, 'rgba(216,170,110,.55)'); break;
    case 'ledge': { const h = GROUND + 2 - y; poly(ctx, [[x - 40, GROUND + 3], [x - 33, y + h * .5], [x - 30, y], [x + 28, y], [x + 34, y + h * .45], [x + 43, GROUND + 3]], '#7a4630'); poly(ctx, [[x - 40, GROUND + 3], [x - 33, y + h * .5], [x - 30, y], [x - 8, y], [x - 12, y + h * .55], [x - 10, GROUND + 3]], '#b8744a'); poly(ctx, [[x + 12, y], [x + 28, y], [x + 34, y + h * .45], [x + 43, GROUND + 3], [x + 24, GROUND + 3], [x + 18, y + h * .4]], '#5c3226'); for (let i = 1; i < 5; i++) inkLine([[x - 34, y + i * h / 5], [x - 6, y + i * h / 5 + 2], [x + 36, y + i * h / 5 - 1]], 1.4, 'rgba(60,26,22,.45)'); poly(ctx, [[x - 34, y + 2], [x - 30, y - 4], [x + 28, y - 4], [x + 33, y + 2]], '#e0b85a'); for (let i = 0; i < 16; i++) inkLine([[x - 30 + i * 4, y - 3], [x - 31 + i * 4 + hash2(i, 5) * 4, y - 7 - hash2(i, 6) * 4]], 1.2, i % 2 ? '#c89a3e' : '#f0d078'); break; }
    case 'rock': disc(ctx, x, y - 10 * s / 3, 11, 10, '#8d8a7c'); disc(ctx, x - 3, y - 13, 5, 4, '#bdb9a4'); break;
  }
}

function drawActor(c, a) {
  const T = c.T;
  if (a.a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a.a;
  const person = a.kind === 'folk', body = a.kind === 'orion' || a.kind === 'lyra', floor = a.back || a.y > GROUND ? a.y : GROUND;
  if (a.mode === 'shadow') softGlow(a.x, a.y - actorHeight(a) / 2, actorHeight(a) * .85, '#b45cff', .55);
  let sx = 1, sy = a.sy, lean = a.tilt || 0;
  if (a.hop && a.to && c.bt > a.wait) { const p = clamp((c.bt - a.wait) / a.dur, 0, 1); sx = 1 - .1 * Math.sin(p * Math.PI); sy *= 1 + .13 * Math.abs(Math.cos(p * Math.PI)) - .05; }
  const since = T - (a.landed || -9);
  if (since < .2) { const k = Math.sin(since / .2 * Math.PI); sx *= 1 + .1 * k; sy *= 1 - .12 * k; for (const d of [-1, 1]) for (let i = 0; i < 3; i++) disc(ctx, a.x + d * (8 + since * (60 + i * 40)), floor - 1 - i * 2 - since * 12, 4 - since * 14, 2.6 - since * 9, 'rgba(232,220,204,.4)'); }
  if (!a.moving && !a.hop && since >= .2) sy *= 1 + Math.sin(T * 2.6 + a.x * .1) * .011;       // breathing
  const scare = T - (a.startle || -9); if (scare < .5) { const k = Math.sin(clamp(scare / .5, 0, 1) * Math.PI); lean += (a.flip ? 1 : -1) * .13 * k; sy *= 1 + .05 * k; }
  if (a.fight) lean += Math.sin(T * 15) * .07 * a.fight;
  a.dir = a.flip ? -1 : 1; const q = turnPose(a, 9, T), flip = q.flip; sx *= q.w; sy *= q.h; const dx = a.fight ? Math.sin(T * 19) * 1.6 * a.fight : 0;
  if (person) folkLook(a, c.set);
  if (a.mode !== 'none' && a.mode !== 'shadow') {
    if (body) castShadow([bodySprite(a), a.kind + a.pose, 1], a.x, a.y, a.s, a.flip, () => floor, FILM_LIGHT); else if (person) castShadow([folkArt(a.look, 'idle', 0, true), 'folk' + a.look, 1], a.x, a.y, a.s, a.flip, () => floor, FILM_LIGHT);
    else if (ANIMALS[a.kind] || a.kind === 'umbra') castFlat(a.kind, a.x, a.y, a.s * (a.kind === 'umbra' ? 2.6 : 1), a.flip, T, a.moving || !!a.hop || a.pose === 'flap', floor);
  }
  const gift = c.order.map(id => c.actors[id]).find(g => g.kind === 'gift' && g.on === a.id && g.a > 0 && g.grow > 0);
  const paint = () => leaning(a.x, a.y, lean, () => {
    if (a.kind === 'orion') drawSprite(orionNow(a.hop && a.pose === 'idle' ? 'jump' : a.moving ? walkPose((a.trod || 0) / (a.s * 26) * 8) : a.pose, q), a.x + dx, a.y, a.s, flip, sx, sy);
    else if (a.kind === 'lyra') { const step = Math.floor((a.trod || 0) / (a.s * 6)) % 4, up = a.moving && step % 2 ? a.s * .5 : 0; drawSprite(lyraSprites[a.moving ? ['walk0', 'idle', 'walk1', 'idle'][step] : a.pose] || lyraSprites.idle, a.x + dx, a.y - up, a.s, flip, sx, sy); }
    else if (person) drawFolk(a, T, flip);
    else if (ANIMALS[a.kind]) {
      if ((a.crown || a.beast) && isBeast(a.kind)) inTurn(q, () => drawBeast(a.kind, a.x + dx, a.y, flip, T, a.mode === 'evil' ? 'evil' : 'free', a.moving || !!a.hop, !!a.crown, a.s / (a.crown ? 4 : 2.6) * sx, sy / sx));
      else inTurn(q, () => drawAnimal(a.kind, a.x + dx, a.y, a.s, flip, T, a.mode, a.moving || !!a.hop || a.pose === 'flap' || a.fight > .3, sx, sy));
      if (a.crown && !isBeast(a.kind)) drawCrown(a.x + (a.flip ? -8 : 8), a.y - actorHeight(a) * sy - 4, 1.7, T);
    }
    else if (a.kind === 'umbra') drawUmbraBeast(a.x, a.y + Math.sin(T * 1.8) * 2.5 - 2, a.s * .72, { phase: a.phase || 0, t: T, look: -1, roar: a.pose === 'roar' ? Math.abs(Math.sin(T * 9)) * .6 : 0 });
    else drawProp(a, T);
  });
  if (gift) { drawGift(c, gift, false); giftBody(c, a, gift, paint); drawGift(c, gift, true); } else paint();
  if (a.emote === '\u2665' && T - a.emoteAt < 1.9) warmMotes(a, T - a.emoteAt);
  ctx.restore();
}
/* affection is a little warmth in the air, not a drawn heart */
function warmMotes(a, age) { const h = actorHeight(a) * a.sy, k0 = Math.sin(clamp(age / 1.9, 0, 1) * Math.PI); ctx.save(); ctx.globalCompositeOperation = 'lighter'; softGlow(a.x, a.y - h * .55, h * .8, '#ffb870', .15 * k0); for (let i = 0; i < 12; i++) { const k = clamp(age * (.7 + hash2(i, 3) * .3) - i * .05, 0, 1); if (k <= 0 || k >= 1) continue; ctx.fillStyle = 'rgba(255,' + (204 + i % 3 * 14) + ',150,' + Math.sin(k * Math.PI) * .9 + ')'; ctx.beginPath(); ctx.arc(a.x + (hash2(i, 5) - .5) * h * .9 + Math.sin(age * 3 + i) * 3, a.y - h * .4 - k * h * .85, 1.1 + hash2(i, 6), 0, TAU); ctx.fill(); } ctx.restore(); }
/* nets, cages and gifts belong to somebody: part of them goes behind, part in front */
function drawCast(c) {
  const all = c.order.map((id, i) => [c.actors[id], i]).filter(q => q[0].a > 0), deep = a => a.kind === 'tide' ? 999 : a.back ? a.y - 60 : Math.max(a.y, GROUND); all.sort((p, q) => deep(p[0]) - deep(q[0]) || p[1] - q[1]);
  const held = {}; for (const [a] of all) if ((a.kind === 'snare' || a.kind === 'crate') && a.on) (held[a.on] = held[a.on] || []).push(a); const make = a => a.kind === 'snare' ? drawSnare : drawCrate;
  for (const [a] of all) {
    if (a.kind === 'gift' || a.kind === 'snare') continue; if (a.kind === 'crate') { if (!a.on || !c.actors[a.on] || c.actors[a.on].a <= 0) { drawCrate(c, a, false); drawCrate(c, a, true); } continue; }
    const h = held[a.id] || []; for (const n of h.slice().sort((p, q) => (p.kind === 'crate' ? 0 : 1) - (q.kind === 'crate' ? 0 : 1))) make(n)(c, n, false); drawActor(c, a); for (const n of h.slice().sort((p, q) => (p.kind === 'crate' ? 1 : 0) - (q.kind === 'crate' ? 1 : 0))) make(n)(c, n, true);
  }
}

function actorHeight(a) {
  if (a.kind === 'orion' || a.kind === 'lyra') return bodySprite(a).height * a.s;
  if (a.kind === 'folk') return 34 * a.s;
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
  if (a.emote !== 'zzz' || a.a <= 0 || T - a.emoteAt >= 1.6) return;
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

function paintSet(c, dx, dy, stage) {
  const S = c.set, camX = (c.cam.x - 240) * .5 + (S.scroll || 0), z = 1 + (c.cam.z - 1) * .4;
  ctx.save(); ctx.setTransform(SCALE, 0, 0, SCALE, OX * SCALE, OY * SCALE);
  if (S.sky) {
    const g = ctx.createLinearGradient(0, -OY, 0, H); g.addColorStop(0, S.sky[0]); g.addColorStop(1, S.sky[1]);
    ctx.fillStyle = g; ctx.fillRect(-OX, -OY, VW, VH);
    if (S.stars) sceneStars(c.T, S.stars === true ? undefined : S.stars);
  } else { if (!S.noGround) { const gy = dy + 150 + (GROUND - c.cam.y) * c.cam.z; ctx.translate(W / 2, gy - 9 * c.cam.z); ctx.scale(z, z); ctx.translate(-W / 2, -210 - (S.drop || 0)); } FILMING = S; drawBackground(S.look, camX + 300, 0, c.T); FILMING = null; ctx.setTransform(SCALE, 0, 0, SCALE, OX * SCALE, OY * SCALE); }
  if (S.tint) { ctx.fillStyle = S.tint; fillScreen(); }
  if (!S.noGround) {
    ctx.save(); stage(); for (const [name, x, y, s] of S.pieces || []) { drawPiece(name, x, GROUND - 7 + (y || 0), s || 1, S.night, S.pieceTint || S.gradeCast || (S.grade && hexA(S.grade, .2))); if (name === 'cottage') { chimneySmoke(x + 38 * (s || 1), GROUND - 137 * (s || 1), c.T); if (S.night) softGlow(x - 40 * (s || 1), GROUND - 58 * (s || 1), 34, '#ffc45a', .4); } }
    ctx.imageSmoothingEnabled = true; ctx.drawImage(filmGround(S), FIELD.x, FIELD.y, FIELD.w, FIELD.h); for (const [name, x, y, s] of S.near || []) drawPiece(name, x, GROUND + y, s || 1, S.night, S.pieceTint || S.gradeCast || (S.grade && hexA(S.grade, .2))); ctx.restore();
  }
  if (pixelText) sharpBackdrop();
  ctx.restore();
}
let FILMING = null;                                        // the set being painted, so the scenery can leave out what does not belong there

function drawFilm(c) {
  const dx = (W - 480) / 2, dy = H - 270, b = c.spec.beats[Math.min(c.i, c.spec.beats.length - 1)], S = c.set;
  ctx.save();
  ctx.fillStyle = '#05020c'; ctx.fillRect(-OX, -OY, VW, VH);
  const jx = c.shake ? Math.sin(c.T * 61) * c.shake : 0, jy = c.shake ? Math.cos(c.T * 47) * c.shake * .6 : 0;
  const stage = () => { ctx.translate(dx + 240 + jx, dy + 150 + jy); ctx.scale(c.cam.z, c.cam.z); ctx.translate(-c.cam.x, -c.cam.y); };
  paintSet(c, dx, dy, stage); pixelSize = SCALE / 2; stage();
  drawCast(c);
  ctx.setTransform(SCALE, 0, 0, SCALE, OX * SCALE, OY * SCALE);
  if (S.grade && pixelText) { ctx.save(); ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = S.gradeCast || hexA(S.grade, .24); fillScreen(); ctx.restore(); stageLights(c, stage); }      // everyone stands in the same light as the land
  if (S.motes) endMotes(c.T, S.motes, 26);
  if (S.confetti) { const col = ['#ffe45c', '#ff6b8b', '#6ee7ff', '#9dff8a', '#e58bff']; for (let i = 0; i < 60; i++) { ctx.fillStyle = col[i % 5]; ctx.fillRect(hash2(i, 1) * W + Math.sin(c.T * 2 + i) * 10, (c.T * (25 + hash2(i, 2) * 40) + hash2(i, 3) * 220) % 220, 3, 3); } }
  for (const id of c.order) drawEmote(c, c.actors[id], (x, y) => [dx + 240 + jx + (x - c.cam.x) * c.cam.z, dy + 150 + jy + (y - c.cam.y) * c.cam.z]);
  if (b && b.flash && c.bt < .7) { ctx.fillStyle = 'rgba(255,250,225,' + (1 - c.bt / .7) + ')'; fillScreen(); }
  if (b && b.memory === 2) { ctx.fillStyle = 'rgba(255,190,110,.12)'; fillScreen(); const v = ctx.createRadialGradient(W / 2, H / 2, 130, W / 2, H / 2, W * .66); v.addColorStop(0, 'rgba(60,24,40,0)'); v.addColorStop(1, 'rgba(60,24,40,.6)'); ctx.fillStyle = v; fillScreen(); } else if (b && b.memory) {                             // a remembered moment: warm and soft at the edges
    ctx.fillStyle = 'rgba(255,190,110,.22)'; fillScreen();
    const v = ctx.createRadialGradient(W / 2, H / 2, 90, W / 2, H / 2, W * .62); v.addColorStop(0, 'rgba(255,240,210,0)'); v.addColorStop(1, 'rgba(255,240,210,.85)'); ctx.fillStyle = v; fillScreen();
  }
  drawLens(S, c.cam.x); pixelate(); pixelSize = 0;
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
    const [who, line] = b.say, V = c.spec.voice && c.spec.voice.name === who ? c.spec.voice : null, inShadow = V && c.actors[V.id].mode === 'evil' && !b.memory, info = V ? [inShadow ? '#d884ff' : '#b9f29a', V.kind] : WHO[who] || ['#ffe9b0', null], q = easeOut(clamp(c.bt / .18, 0, 1));
    const narr = who === 'Narrator', f = fitLines(line, 10, narr ? 400 : 370), bw = Math.ceil(Math.max(f.w, narr ? 0 : 60)) + 34, bh = (narr ? 13 : 18) + f.rows.length * 14, bx = narr ? W / 2 - bw / 2 : 58, by = H - 58 + (1 - q) * 10;
    panel(bx, by, bw, bh, 'rgba(14,8,30,.94)', info[0]);
    if (!narr) {
      panel(10, by, 44, 46, 'rgba(40,26,70,.96)', info[0]);
      ctx.save(); ctx.beginPath(); ctx.rect(12, by + 2, 40, 42); ctx.clip();
      if (who === 'Orion') drawSprite(orionSprites.idle, 32, by + 80, 3.4, false);
      else if (who === 'Umbra') drawUmbraBeast(32, by + 92, .95, { phase: 0, t: c.T, look: -1 });
      else if (who === 'Lyra') drawLyra(32, by + 52, 2.6, false);
      else if (V) drawAnimal(V.kind, 32, by + 45, { giraffe: 2.4, elephant: 2.1, bird: 3 }[V.kind] || 2.5, false, c.T, inShadow ? 'evil' : 'free', false);
      ctx.restore();
      const pw = Math.max(44, Math.ceil(wide(who, 8)) + 14); panel(bx + 8, by - 9, pw, 13, info[0], info[0]); text(who, bx + 8 + pw / 2, by - 7, 8, '#1a0e30', 'center', false);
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

/* a place of its own for a scene: the hills of one of the kingdoms under whatever sky the story asks for */
function paintedSet(a, b, g, d, extra) {
  const x = extra || {}, dark = parseInt(a.slice(1, 3), 16) + parseInt(a.slice(3, 5), 16) + parseInt(a.slice(5, 7), 16) < 300, land = x.land || 0; let id = 7; for (const c of a + b + land) id = (id * 31 + c.charCodeAt(0)) % 9973;
  const light = { id: id + 200, sky: [a, mixHex(a, b, .36), mixHex(a, b, .74), b], day: dark ? 0 : 1, moon: dark && x.stars ? 1 : 0, stars: x.stars ? '#ffffff' : null, orb: x.orb || (dark ? [.78, 58, 15] : [.74, 62, 18]), wash: x.wash || (dark ? [mixHex(a, b, .3), .5] : [mixHex(a, b, .6), .2]) };
  return Object.assign({ look: Object.assign({}, BIOMES[land], { light }), ground: [g, d] }, x);
}

const HOME = paintedSet('#ff9e7a', '#ffe3b0', '#6cb84c', '#8a5a33', { pieces: [['hamlet', 420, -3, .62]], grade: '#ffe0c4' });

const NIGHT = paintedSet('#070b26', '#2b2a66', '#3f6a48', '#26352c', { stars: true, night: true, empty: true, grade: '#5a6cb8', gradeCast: 'rgba(26,34,96,.42)', pieces: [['hamlet', 60, -3, .5], ['pine', 430, 2, .8], ['pine', 474, 6, 1]] });

const VOID = { grade: '#b48ae0', gradeCast: 'rgba(60,16,110,.26)', look: Object.assign({}, BIOMES[2], { key: 'void', sky: ['#0b0214', '#3b0b52'], light: null, landmark: null }), ground: ['#5a2384', '#241234'] };

/* guardians and kings have a file of their own: 49-guardians.js */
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
  const kneelAt = px - (prop === 'claws' ? 52 : prop === 'paws' ? 34 : 44), sound = { bell: 'coin', fire: 'whoosh' }[prop] || 'step';
  const beats = [
    { cam: { x: 200, z: 1.12 }, camIn: .01, do: { o: { to: [kneelAt - 30, GROUND], in: 1.5 } } },
    { cam: { x: px - 14, y: 160, z: 1.85 }, camIn: 1.3, do: { o: { to: [kneelAt, GROUND], in: .8 } }, d: 1.3 },
    { do: { o: { pose: prop === 'claws' ? 'reach' : 'offer' } }, sfx: sound, d: .9 },
    { say: ['Orion', line], do: { o: { pose: prop === 'claws' ? 'reach' : 'kneel' } } }
  ];
  if (mem) beats.push(...memoryBeats(mem, b, l, px, kneelAt));
  beats.push({ say: ['Orion', ['Keep going. I\u2019m right behind you.', 'I\u2019m coming.', 'This way.', 'Wait for me.', 'Good girl. I see it.'][(b * 7 + l) % 5]], cam: { x: 240, z: 1.05 }, camIn: 1, do: { o: { pose: 'idle' } } },
    { do: { o: { to: [560, GROUND], in: 2 } }, d: 1.5 });
  return { set: levelSet(b, l), cast: [A('t', 'piece', 330, { a: 0, look: 'oak', s: 3.3, back: true, y: GROUND - 4 }), A('c', prop, px, { s: 2 }), A('j', 'lynx', 330, { a: 0, flip: true, s: 2.6 }), A('fr', 'fire', 300, { a: 0, s: 2.6 }), A('o', 'orion', -30)], beats };
}
/* what he remembers, each in its own place */
function memoryBeats(mem, b, l, px, at) {
  const day = paintedSet('#7fc8f4', '#fff2d0', '#6cb84c', '#8a5a33', { grade: '#ffeccc' }), dusk = paintedSet('#4a4486', '#ffb38a', '#5a9a58', '#5b432c', { stars: true, night: true, grade: '#d8a8b8', pieces: [['cottage', 330, 0, 1]] }), room = paintedSet('#0c1230', '#2c3668', '#dcecf8', '#6f93bd', { land: 3, stars: true, night: true, grade: '#8898d8', pieces: [['cottage', 372, 0, 1]] });
  const say = ['Orion', MEMORIES[mem]], home = { memory: true, set: levelSet(b, l), flash: true, cam: { x: px - 14, y: 160, z: 1.6 }, camIn: .01, do: { c: { a: 1 }, t: { a: 0 }, j: { a: 0, sy: 1 }, fr: { a: 0 }, o: { at: [at, GROUND], flip: false, pose: 'kneel', sy: 1 } }, d: 1 }; delete home.memory;
  const first = {
    back: [day, { t: { a: 1 }, o: { at: [150, GROUND], pose: 'idle', to: [232, GROUND], in: 1.4 }, j: { a: 1, at: [316, GROUND - 106], flip: true } }, { o: { pose: 'reach' }, j: { to: [276, GROUND], in: .8, hop: 24, face: false, wait: .4 } }],
    fight: [day, { o: { at: [250, GROUND], pose: 'kneel', flip: true }, j: { a: 1, s: 1.8, at: [70, GROUND], flip: false, to: [120, GROUND], in: 1.4 } }, { o: { pose: 'offer' }, j: { to: [206, GROUND], in: 1.2 } }],
    home: [dusk, { o: { at: [232, GROUND], pose: 'idle' }, j: { a: 1, at: [70, GROUND], flip: false, to: [160, GROUND], in: 1.8 } }, { o: { pose: 'offer', flip: true }, j: { to: [190, GROUND], in: .8 } }],
    warm: [room, { fr: { a: 1, at: [300, GROUND] }, o: { at: [206, GROUND], pose: 'sit' }, j: { a: 1, at: [120, GROUND], flip: false, to: [252, GROUND + 5], in: 2 } }, { j: { tween: { sy: [.72, .8] } } }]
  }[mem];
  return [{ memory: true, flash: true, set: first[0], say, cam: { x: 220, z: 1.2 }, camIn: .01, do: Object.assign({ c: { a: 0 } }, first[1]) }, { memory: true, cam: { x: 238, y: 158, z: 1.6 }, camIn: 1.6, do: Object.assign({}, first[2], { j: Object.assign({ emote: '\u2665' }, first[2].j) }), sfx: 'heart', d: 2.2 }, home];
}

/* ---------- warnings ---------- */
function hazardFilm(type) {
  const b = G.biomeIndex || 0, l = G.levelIndex || 0, set = levelSet(b, l);
  const o = () => A('o', 'orion', 150);
  if (type === 'stampede') return { set, cast: [A('p', 'ledge', 150, { y: 132, back: true }), o(), A('d', 'dust', 640, { y: GROUND }), A('e', 'elephant', 640, { s: 3.6, flip: true }), A('c', 'cheetah', 720, { flip: true }), A('g', 'giraffe', 780, { flip: true })], beats: [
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
  const [l1, l2, l3, l4, l5] = PARLEY, ghosts = [['r', 'rabbit', 286, 4], ['b', 'bird', 420, -2], ['w', 'wolf', 440, 12]];
  return { set: Object.assign({ motes: '#c9a0ff' }, VOID), cast: [
      A('sm', 'smoke', 352, { s: 3, a: 0 }), A('u', 'umbra', 352, { s: 1.5, a: 0 }), ...ghosts.map(([id, kind, x, y]) => A(id, kind, x, { y: GROUND + y, s: 2.5, a: 0, mode: 'evil', flip: x > 352 })),
      A('jm', 'smoke', 262, { s: 2, a: 0, thin: true }), A('j', 'lynx', 262, { s: 2.8, a: 0, mode: 'evil', flip: true }), A('nt', 'snare', 0, { a: 0, on: 'r', fly: 0, thrown: [286, 20] }), A('cg', 'crate', 440, { a: 0, on: 'w', door: 0, y: GROUND + 12 }), A('o', 'orion', -30)],
    beats: [
      { cam: { x: 185, z: 1.3 }, camIn: .01, do: { o: { to: [118, GROUND], in: 1.8 } } },
      { cam: { x: 330, y: 158, z: 1.4 }, camIn: 1.4, do: { sm: { tween: { a: [1, 1], s: [5, 1.4] } } }, sfx: 'warn', shake: 2, d: 1.6 },
      { cam: { x: 300, y: 135, z: 1.05 }, camIn: 1.8, do: { u: { tween: { a: [1, 1.2], s: [1.8, 1.7] } }, o: { emote: '!', to: [92, GROUND], in: .6, face: false } }, sfx: 'roar', shake: 6, d: 2.4 },
      { say: l1, cam: { x: 290, y: 146, z: 1.18 }, camIn: 1.8, do: { sm: { tween: { s: [3.6, 1] } } } },
      { say: l2, cam: { x: 205, y: 160, z: 1.4 }, do: { o: { pose: 'reach', to: [140, GROUND], in: .8, flip: false }, jm: { tween: { a: [1, .6, .3] } }, j: { tween: { a: [1, .8, .7] } } } },
      { cam: { x: 270, y: 162, z: 1.6 }, camIn: 1, do: { j: { flip: false, to: [330, GROUND], in: 1.4, tween: { a: [0, .6, .8] } }, jm: { to: [330, GROUND], in: 1.4, slide: true, tween: { a: [0, .4, 1.2] } }, o: { pose: 'reach', to: [176, GROUND], in: 1 } }, sfx: 'whoosh', d: 1.7 },
      /* what it is guarding them from: the net and the cage, seen as it remembers them */
      { say: l3, cam: { x: 330, y: 148, z: 1.2 }, camIn: 1.4, do: Object.assign({ o: { pose: 'idle' }, nt: { a: 1, fly: 0, tween: { fly: [1, 1.3, .9] } }, cg: { tween: { a: [1, .6, .4], door: [1, .7, 1.3] } } }, Object.fromEntries(ghosts.map(([id], i) => [id, { tween: { a: [1, .6, i * .2] }, cues: i !== 1 ? [[2.1, { fight: .7 }]] : [] }]))), sfx: 'whoosh', d: 4.4 },
      { do: { u: { pose: 'roar' }, nt: { tween: { a: [0, .3, .3] } }, cg: { tween: { a: [0, .3, .3] } }, r: { fight: 0 }, w: { fight: 0 } }, sfx: 'slash', shake: 5, d: 1.3 },
      { say: l4, cam: { x: 240, y: 152, z: 1.15 }, do: Object.assign({ u: { pose: 'idle' }, o: { pose: 'reach', to: [196, GROUND], in: .8, flip: false } }, Object.fromEntries(ghosts.map(([id]) => [id, { flip: true, cues: [[1, { sy: .9 }]] }]))) },
      { cam: { x: 330, y: 135, z: 1.2 }, do: Object.assign({ u: { pose: 'roar', tween: { s: [2.15, .8] } }, sm: { tween: { s: [7, .8] } }, o: { pose: 'idle', emote: '!', to: [128, GROUND], in: .7, face: false } }, Object.fromEntries(ghosts.map(([id, , x], i) => [id, { flip: x < 352, to: [x < 352 ? -60 : 560, GROUND], in: 1.2, tween: { a: [0, .4, .8] } }]))), sfx: 'break', shake: 10, d: 1.6 },
      { say: l5, cam: { x: 280, y: 140, z: 1.05 }, do: { u: { pose: 'idle' } } },
      { title: ['UMBRA', 'The Hollow Beast'], cam: { x: 240, y: 145, z: 1 }, do: { u: { pose: 'roar' }, o: { to: [140, GROUND], in: .5 } }, sfx: 'roar', shake: 8, d: 2.2 }
    ] };
}

/* ---------- the ending ---------- */
function endingFilm() {
  const forest = levelSet(2, 6, 'rgba(14,2,30,.5)'); forest.grade = '#a07ac8'; forest.gradeCast = 'rgba(40,10,70,.3)';
  const dawn = Object.assign(levelSet(2, 6, 'rgba(255,230,150,.12)'), { motes: '#fff3b0', grade: '#fff0c8' });
  const dusk = paintedSet('#1b2150', '#8f7ad0', '#4d8f5a', '#33463a', { stars: true, night: true, empty: true, grade: '#8a86d8', gradeCast: 'rgba(40,34,110,.34)', pieces: [['oak', 420, 6, 1.05], ['pine', 24, 2, .9], ['pine', 62, 4, .7]] });
  const lost = levelSet(2, 0, 'rgba(20,10,50,.35)'); lost.grade = '#8a86c0'; lost.gradeCast = 'rgba(30,20,80,.34)';
  const felled = paintedSet('#8a4a3c', '#e8a468', '#a08a48', '#5a3c26', { wash: ['#8a4a34', .34], empty: true, grade: '#f0c098', pieces: [['pine', 408, 0, .95], ['pine', 446, 2, 1.1], ['logs', 60, 0, 1.1]] });
  const caught = paintedSet('#6a3a3a', '#d98a5a', '#94803f', '#4a3424', { wash: ['#8a4a34', .42], empty: true, grade: '#e8b090', pieces: [['tent', 66, 0, 1], ['logs', 440, 0, 1]] });
  const cold = paintedSet('#151a3a', '#4a4270', '#4a5a4a', '#2a2e2c', { stars: true, night: true, empty: true, grade: '#7a80c0', gradeCast: 'rgba(24,26,80,.36)', pieces: [['tent', 66, 0, 1], ['logs', 440, 0, 1]] });
  const driven = paintedSet('#10142e', '#3c3a66', '#4a5a4a', '#2a2e2c', { stars: true, night: true, empty: true, grade: '#7a80c0', gradeCast: 'rgba(24,26,80,.36)', pieces: [['cottage', 74, 0, .95], ['barn', 176, 2, .8]] });
  const village = paintedSet('#8fd6ff', '#fff0c2', '#6cb84c', '#8a5a33', { grade: '#fff2d8', pieces: [['cottage', 400, 0, 1], ['barn', 296, 2, .85], ['hamlet', 90, -4, .7]] });
  const healed = paintedSet('#7fcdf6', '#fff4cc', '#6cb84c', '#8a5a33', { grade: '#fff2d8', pieces: [['oak', 74, 2, .95], ['hamlet', 380, -4, .7]] });
  const homeward = paintedSet('#6ec6ff', '#ffeab8', '#74c052', '#8a5a33', { mill: true, grade: '#fff0d0', pieces: [['oak', 446, 4, 1]] });
  const evening = paintedSet('#10163c', '#ff9e8a', '#5a9a5e', '#3a4a34', { stars: true, night: true, empty: true, motes: '#ffe9a8', grade: '#c898b8', gradeCast: 'rgba(80,30,90,.2)', pieces: [['cottage', 66, 0, .9]] });
  const cast = [];
  const add = (id, kind, x, o) => { cast.push(A(id, kind, x, Object.assign({ a: 0 }, o))); return id; };
  const stumps = [0, 1, 2, 3, 4].map(i => add('st' + i, 'stump', [36, 128, 214, 330, 414][i], { s: 3.6, y: GROUND - 2 + [0, 16, -1, 18, 0][i], back: i % 2 === 0 }));
  const saps = [0, 1, 2, 3].map(i => add('sa' + i, 'sapling', [56, 146, 300, 424][i], { grow: 0, y: GROUND - 2, back: true }));
  add('sky', 'sky', 318, { y: 62, grow: 0, mode: 'none' });
  add('f1', 'fence', 14, { y: GROUND - 3, back: true }); add('f2', 'fence', 330, { y: GROUND + 14 });
  add('glow', 'glow', 310, { y: 158, s: .01, mode: 'none' });
  add('u', 'umbra', 310, { s: 1.6, phase: 2 });
  add('sh', 'rabbit', 240, { s: 6, mode: 'shadow' });
  add('smoke', 'smoke', 240, { s: 6 });
  add('lyra', 'lyra', 310, { s: 3, flip: true });
  add('star', 'star', 520, { y: -30 }); add('em', 'ember', 240, { s: 2.4 });
  add('rb', 'rabbit', 40, { s: 2.6 }); add('bd', 'bird', 40, { s: 2 }); add('lx', 'lynx', 520, { s: 2.8, flip: true }); add('wf', 'wolf', 540, { s: 2.6, flip: true });
  add('net', 'snare', 0, { on: 'lx', fly: 0, thrown: [90, 120] }); add('cage', 'crate', 372, { on: 'rb', door: 0 }); add('heap', 'net', 245, { s: 2.4 });
  add('gift', 'gift', 240, { on: 'lyra', grow: 0 });
  const looks = ['cutter', 'trapper', 'lad', 'miller'], folk = looks.map((look, i) => add('v' + i, 'folk', -40 - i * 34, { look, s: 2.6 }));
  const herds = [['rabbit', 'bird', 'squirrel', 'lynx'], ['cheetah', 'lion', 'elephant', 'giraffe'], ['wolf', 'owl', 'bear', 'monkey'], ['penguin', 'seal', 'polarbear', 'albatross'], ['camel', 'scorpion', 'snake', 'armadillo']];
  const spot = (i, n) => [480 * (n + .75) / (herds[i].length + .5), GROUND + [0, 13, 3, 16][n]];
  herds.forEach((herd, i) => herd.forEach((kind, n) => add('h' + i + n, kind, spot(i, n)[0], { y: spot(i, n)[1], s: 2.6 + (n % 2) * .3, mode: 'evil', flip: n > 1 })));
  const kings = ['rabbit', 'lion', 'bear', 'penguin', 'scorpion'];
  kings.forEach((kind, i) => add('k' + i, kind, -60 - i * 80, { s: 3, crown: true }));
  add('j', 'lynx', 560, { s: 3, flip: true });
  add('o', 'orion', -30, { a: 1 });

  const clear = () => Object.fromEntries(cast.filter(a => a.id !== 'o').map(a => [a.id, { a: 0, tween: {} }]));
  const shot = more => Object.assign(clear(), more), tell = line => ['Narrator', line];
  /* a wave of light crosses each land, and every animal it touches comes back to itself */
  const herdBeats = herds.map((herd, i) => ({
    set: levelSet(i, 0), flash: i === 0, say: i === 0 ? tell('The shadow broke like a fever. Across five kingdoms, violet eyes blinked and turned warm again.') : undefined,
    cam: { x: 240 + (i % 2 ? 14 : -14), z: 1.06 }, camIn: .01,
    do: shot(Object.assign({ o: { a: 0 }, glow: { a: 1, at: [-90, 140], s: 3, to: [580, 140], in: i === 0 ? 2.6 : 1.7, slide: true } },
      Object.fromEntries(herd.map((k, n) => { const when = (i === 0 ? 2.6 : 1.7) * (.3 + n * .14); return ['h' + i + n, { a: 1, at: spot(i, n), mode: 'evil', sy: .9, cues: [[when, { mode: 'free', emote: '\u2665', sy: 1 }, n === 0 ? 'heart' : null], [when + .5 + n * .1, { flip: n < 2 }]] }]; })))),
    d: i === 0 ? 5.2 : 2.7, sfx: 'whoosh'
  }));

  return { set: forest, cast, beats: [
    /* the light at the centre of the shadow */
    { cam: { x: 215, y: 150, z: 1.15 }, camIn: .01, do: { u: { a: 1 }, smoke: { a: .8, at: [310, GROUND], s: 5 }, o: { to: [150, GROUND], in: 1.6 } } },
    { cam: { x: 290, y: 140, z: 1.35 }, camIn: 2.2, do: { glow: { a: 1, tween: { s: [6, 2.2] } }, u: { pose: 'roar', tween: { a: [.15, 1.3, 1.1] } }, smoke: { tween: { a: [0, 1.6, .8] } }, o: { pose: 'reach', to: [176, GROUND], in: 1.2 } }, sfx: 'magic', shake: 4, d: 2.6 },
    { set: dawn, flash: true, say: tell('The light reached the very center of Umbra, and found no monster there.'), cam: { x: 265, y: 158, z: 1.5 },
      do: { u: { a: 0, pose: 'idle' }, glow: { tween: { s: [2, 1.5], a: [.5, 2] } }, lyra: { a: 1, at: [310, GROUND], pose: 'curl' }, o: { pose: 'idle' } }, sfx: 'break' },
    { say: tell('Only a girl, curled up small, who had been cold for a very long time.'), cam: { x: 280, y: 166, z: 2 }, camIn: 2.4, do: { o: { to: [246, GROUND], in: 1.9 } } },
    { cam: { x: 280, y: 166, z: 2.1 }, do: { o: { pose: 'offer' }, lyra: { cues: [[.9, { pose: 'sit' }]] } }, sfx: 'heart', d: 2 },
    /* who she was */
    { set: dusk, say: tell('Her name was Lyra, and she was the first Spiritwalker.'), cam: { x: 240, z: 1.2 }, camIn: .01,
      do: shot({ o: { a: 0 }, lyra: { a: 1, at: [240, GROUND], pose: 'kneel', flip: false }, rb: { a: 1, at: [90, GROUND + 6], to: [176, GROUND + 6], in: 2, flip: false }, bd: { a: 1, at: [110, 60], to: [206, GROUND - 1], in: 2, slide: true, flip: false, pose: 'flap', cues: [[2, { pose: 'idle' }]] }, wf: { a: 1, at: [420, GROUND], to: [304, GROUND], in: 2.2, flip: true }, lx: { a: 1, at: [470, GROUND + 12], to: [352, GROUND + 12], in: 2.4, flip: true } }) },
    { say: tell('A star fell for her too, long before it ever fell for Orion.'), cam: { x: 256, y: 132, z: 1.02 }, camIn: 1.6, do: { star: { a: 1, at: [560, -70], to: [250, 122], in: 2.6, wait: .5, slide: true, s: 3.4 }, lyra: { cues: [[.9, { pose: 'idle' }], [2, { tilt: -.1 }]] }, rb: { cues: [[1.6, { flip: false }]] } }, sfx: 'whoosh', d: 3.4 },
    { cam: { x: 246, y: 152, z: 1.8 }, camIn: 1.4, do: { star: { tween: { a: [0, .25] } }, em: { a: 1, at: [256, 126], s: 2.2, to: [256, 152], in: 1.7, slide: true }, lyra: { tilt: 0, pose: 'reach' } }, sfx: 'star', d: 2 },
    { cam: { x: 240, y: 146, z: 1.42 }, camIn: 1.2, do: { em: { tween: { a: [0, .5], s: [.6, .5] } }, gift: { a: 1, grow: 0, tween: { grow: [1, 4.4] } }, lyra: { pose: 'spread', tween: { y: [GROUND - 34, 1.7, .4] }, cues: [[3.7, { pose: 'idle' }]] }, wf: { cues: [[.7, { emote: '\u2665' }]] }, lx: { cues: [[1, { emote: '\u2665' }]] } }, sfx: 'magic', d: 4 },
    { do: { lyra: { pose: 'idle', to: [240, GROUND], in: .8, slide: true }, gift: { tween: { a: [0, .8] } } }, sfx: 'heart', d: 1.2 },
    /* losing herself */
    { set: lost, flash: true, say: tell('She wore their shapes so often, to keep them safe, that one day she could not find her own.'), cam: { x: 240, y: 156, z: 1.35 }, camIn: .01,
      do: shot({ lyra: { a: 1, at: [130, GROUND], y: GROUND, pose: 'idle', flip: false, to: [240, GROUND], in: 2.2, cues: [[2.3, { a: 0 }, 'possess']] }, wf: { at: [240, GROUND], flip: false, s: 3, cues: [[2.3, { a: 1 }]] }, smoke: { at: [240, GROUND], s: 2.4, thin: true, tween: { a: [.8, .5, 1.9] } } }) },
    { do: { wf: { a: 0 }, lx: { a: 1, at: [240, GROUND], s: 3, flip: true } }, sfx: 'possess', d: .8 },
    { do: { lx: { a: 0 }, rb: { a: 1, at: [240, GROUND], s: 3, flip: false } }, sfx: 'possess', d: .7 },
    { do: { rb: { a: 0 }, wf: { a: 1, flip: true } }, sfx: 'possess', d: .6 },
    { cam: { x: 240, y: 164, z: 1.9 }, do: { wf: { a: 0 }, lyra: { a: 1, at: [240, GROUND], pose: 'kneel' } }, sfx: 'thump', d: 1.3 },
    { say: tell('The others were afraid of her. So she hid.'), cam: { x: 240, y: 156, z: 1.25 }, camIn: 1.6, do: { lyra: { pose: 'curl' }, smoke: { tween: { s: [3.4, 2] } }, rb: { a: 1, at: [330, GROUND + 4], s: 2.6, flip: true, to: [540, GROUND + 4], in: 2.2, wait: .7 }, lx: { a: 1, at: [130, GROUND], s: 2.8, flip: false, to: [-60, GROUND], in: 2, wait: .4 }, wf: { a: 1, at: [372, GROUND], s: 2.6, flip: true, to: [560, GROUND], in: 2, wait: 1 } } },
    /* what people did */
    { set: felled, flash: true, say: tell('Then people wanted more land. They felled the forests and fenced the meadows.'), cam: { x: 214, z: 1.06 }, camIn: .01,
      do: shot(Object.assign({ f2: { a: 1 }, v0: { a: 1, at: [104, GROUND + 12], flip: false, pose: 'work' }, v2: { a: 1, at: [306, GROUND + 10], flip: false, pose: 'work' }, v1: { a: 1, at: [-40, GROUND], to: [196, GROUND], in: 3.2, flip: false }, lx: { a: 1, at: [250, GROUND], flip: false, to: [560, GROUND], in: 3, wait: .5 }, bd: { a: 1, at: [406, 80], pose: 'flap', to: [560, 10], in: 1.6, wait: .6, slide: true, flip: false } }, Object.fromEntries(stumps.map(id => [id, { a: 1 }])))), sfx: 'thump' },
    { do: { v1: { pose: 'point' } }, sfx: 'thump', shake: 2, d: 1.6 },
    { set: caught, flash: true, say: tell('They caught animals in nets and locked them in cages.'), cam: { x: 250, y: 158, z: 1.25 }, camIn: .01,
      do: shot({ v1: { a: 1, at: [120, GROUND], flip: false, pose: 'heave', cues: [[.7, { pose: 'throw' }, 'whoosh']] }, lx: { a: 1, at: [300, GROUND], flip: false, to: [252, GROUND], in: .8, s: 2.8, cues: [[1.5, { fight: 1, flip: true }, 'hurt'], [3.6, { fight: .5, sy: .82 }]] }, net: { a: 1, fly: 0, on: 'lx', thrown: [150, 118], tween: { fly: [1, 1.5, .7] } }, rb: { a: 1, at: [378, GROUND], flip: true, sy: .9 }, cage: { a: 1, x: 378, at: [378, GROUND], door: 0, tween: { door: [1, .7, 2.2] } }, v0: { a: 1, bare: true, at: [444, GROUND + 6], flip: true, pose: 'idle', cues: [[2, { pose: 'push' }, 'thump']] } }) },
    { cam: { x: 330, y: 166, z: 1.8 }, camIn: 2, do: { v0: { pose: 'idle' }, rb: { sy: .8 }, v1: { to: [176, GROUND], in: 1.2, pose: 'idle' } }, d: 2.4 },
    /* what she did */
    { set: cold, flash: true, say: tell('Lyra cut their nets and broke their cages.'), cam: { x: 270, y: 158, z: 1.25 }, camIn: .01,
      do: { v0: { a: 0 }, v1: { a: 0 }, lx: { fight: .25, sy: .82, flip: false }, lyra: { a: 1, sy: 1, y: GROUND, at: [150, GROUND], to: [206, GROUND], in: 1.6, flip: false, pose: 'idle' } } },
    { cam: { x: 240, y: 164, z: 1.7 }, do: { lyra: { pose: 'offer' }, net: { tween: { a: [0, .35, .7] } }, heap: { at: [252, GROUND + 3], tween: { a: [1, .3, .75] } }, lx: { fight: 0, cues: [[1, { sy: 1, emote: '\u2665' }]] } }, sfx: 'slash', d: 1.9 },
    { cam: { x: 330, y: 160, z: 1.35 }, do: { lx: { to: [-50, GROUND], in: 2, flip: true, wait: .1 }, lyra: { pose: 'idle', to: [318, GROUND], in: 1.1, cues: [[1.1, { pose: 'reach' }, 'break']] }, cage: { tween: { door: [0, .5, 1.3] } }, rb: { sy: 1, flip: true, cues: [[1.9, { on: null }]], to: [440, GROUND + 14], in: 1, wait: 2, hop: 16 } }, d: 3.2 },
    { set: driven, flash: true, say: tell('Her own people called her a monster and drove her away.'), cam: { x: 240, y: 154, z: 1.1 }, camIn: .01,
      do: shot({ lyra: { a: 1, at: [250, GROUND], flip: true, pose: 'idle', cues: [[1.1, { tilt: -.08 }]] }, v0: { a: 1, bare: false, at: [40, GROUND], flip: false, pose: 'point', to: [128, GROUND], in: 1.6 }, v1: { a: 1, at: [6, GROUND + 10], flip: false, to: [92, GROUND + 10], in: 1.8 }, v2: { a: 1, at: [70, GROUND - 1], flip: false, to: [166, GROUND - 1], in: 1.7, pose: 'point' }, v3: { a: 1, at: [-30, GROUND + 4], flip: false, to: [54, GROUND + 4], in: 2 } }), sfx: 'warn' },
    { cam: { x: 300, y: 156, z: 1.25 }, camIn: 2.4, do: { lyra: { tilt: 0, flip: false, to: [520, GROUND], in: 4 }, v2: { pose: 'wave' }, v0: { pose: 'raise' }, v3: { pose: 'bow' } }, d: 3 },
    { set: VOID, say: tell('Alone, her anger grew into Umbra.'), cam: { x: 240, y: 162, z: 1.7 }, camIn: .01,
      do: shot({ lyra: { a: 1, at: [240, GROUND], pose: 'curl', flip: false, tilt: 0 }, smoke: { a: 1, at: [240, GROUND], s: 1.5, thin: false, tween: { s: [5.6, 3] } } }) },
    { say: tell('It seized the animals to build an army no one could ever cage, and took their freedom too.'), cam: { x: 240, y: 135, z: 1 }, camIn: 1.8,
      do: { u: { a: 0, at: [240, GROUND], s: 1.3, phase: 0, pose: 'roar', tween: { a: [1, 1], s: [1.8, 1.6] } }, lyra: { tween: { a: [0, .8] } }, smoke: { tween: { s: [7, 1.6] } },
        ...Object.fromEntries([['rb', 74, 0], ['lx', 134, 12], ['wf', 350, 10], ['bd', 418, 0]].map(([id, x, y], i) => [id, { a: 1, at: [x, GROUND + y], flip: x > 240, mode: 'free', sy: 1, s: id === 'bd' ? 2 : 2.6, cues: [[1.6 + i * .5, { mode: 'evil', sy: .86 }, 'possess'], [2.1 + i * .5, { sy: 1 }]] }])) }, sfx: 'roar', shake: 6, d: 5.6 },
    /* putting it right */
    { set: village, flash: true, say: tell('Orion told his village the truth.'), cam: { x: 250, y: 152, z: 1.18 }, camIn: .01,
      do: shot({ o: { a: 1, at: [190, GROUND], flip: false, pose: 'reach' }, lyra: { a: 1, at: [140, GROUND], pose: 'idle', flip: false }, ...Object.fromEntries(folk.map((id, i) => [id, { a: 1, bare: true, at: [282 + i * 40, GROUND + [2, 12, -1, 9][i]], flip: true, pose: 'idle' }])) }) },
    { cam: { x: 290, y: 156, z: 1.5 }, camIn: 1.6, do: { o: { pose: 'idle' }, v0: { pose: 'bow' }, v1: { pose: 'idle' }, v3: { to: [246, GROUND + 9], in: 1.6, cues: [[1.7, { pose: 'bow' }]] } }, d: 2.6 },
    { say: tell('They cut the nets, opened the cages and pulled down the fences.'), cam: { x: 256, z: 1.05 }, camIn: .01, set: healed, flash: true,
      do: shot({ o: { a: 1, at: [70, GROUND + 8], flip: false, pose: 'idle' }, lyra: { a: 1, at: [150, GROUND], pose: 'offer', flip: false }, heap: { a: 1, at: [196, GROUND + 3] }, rb: { a: 1, at: [290, GROUND], mode: 'free', flip: true, s: 2.4, to: [214, GROUND + 14], in: 1.2, wait: 1.8, hop: 14 }, cage: { a: 1, on: 'none', at: [300, GROUND - 1], w: 36, h: 52, door: 1, tween: { door: [0, .7, .8] } }, v3: { a: 1, at: [352, GROUND + 4], flip: true, pose: 'push', cues: [[1.6, { pose: 'idle' }]] }, f2: { a: 1, at: [404, GROUND - 2], spin: 0, tween: { spin: [.5, 1.2, 1.4], a: [.0, .8, 2.8] } }, v2: { a: 1, bare: false, at: [398, GROUND + 8], flip: false, pose: 'work' }, v1: { a: 1, at: [460, GROUND], flip: true, pose: 'push' } }), sfx: 'break' },
    { say: tell('The land went back to those who lived there first.'), cam: { x: 226, y: 150, z: 1.1 }, camIn: 1.4,
      do: Object.assign({ cage: { tween: { a: [0, .6] } }, heap: { tween: { a: [0, .6] } }, lyra: { pose: 'idle' }, v2: { bare: true, pose: 'crouch', to: [330, GROUND + 6], in: .01 }, v3: { pose: 'crouch' }, v1: { pose: 'idle' }, wf: { a: 1, at: [520, GROUND], mode: 'free', flip: true, sy: 1, to: [420, GROUND + 14], in: 2 }, lx: { a: 1, at: [-40, GROUND + 14], mode: 'free', flip: false, sy: 1, to: [120, GROUND + 14], in: 2.4 } },
        Object.fromEntries(saps.map((id, i) => [id, { a: 1, tween: { grow: [1, 2, .3 + i * .35] } }]))), sfx: 'magic' },
    ...herdBeats,
    /* the Kings go home */
    { set: homeward, flash: true, say: tell('The Kings walked home to their thrones.'), cam: { x: 220, z: 1.06 }, camIn: .01,
      do: shot(Object.assign({ o: { a: 0 } }, Object.fromEntries(kings.map((k, i) => ['k' + i, { a: 1, flip: false, at: [-60 - (4 - i) * 84, GROUND + [2, 9, 3, 10, 4][i]], to: [70 + i * 84, GROUND + [2, 9, 3, 10, 4][i]], in: 4 }])))), sfx: 'win' },
    { say: tell('The penguins held a parade. The bear, at long last, took his nap.'), cam: { x: 260, y: 160, z: 1.35 }, camIn: 1.4,
      do: { k3: { to: [360, GROUND + 10], in: 1.6 }, k2: { tween: { sy: [.62, 1, .4] }, emote: 'zzz', cues: [[1.6, { emote: 'zzz' }], [3.2, { emote: 'zzz' }]] }, k1: { flip: false }, k4: { to: [520, GROUND + 4], in: 2.4 } } },
    /* home */
    { set: evening, flash: true, say: tell('And one evening, as the first stars came out...'), cam: { x: 220, y: 140, z: 1.02 }, camIn: .01,
      do: shot({ o: { a: 1, at: [190, GROUND], flip: false, pose: 'sit' } }), d: 3.4 },
    { say: tell('...a little lynx with warm, ordinary eyes walked up the hill.'), cam: { x: 290, y: 160, z: 1.4 }, camIn: 2.4,
      do: { j: { a: 1, at: [520, GROUND], to: [340, GROUND], in: 3.4 } } },
    { cam: { x: 260, y: 165, z: 1.8 }, camIn: 1, do: { o: { pose: 'idle' }, j: { emote: '...' } }, d: 1.4 },
    { do: { o: { to: [226, GROUND], in: .8, cues: [[.85, { pose: 'offer' }]] }, j: { to: [272, GROUND], in: 1 } }, sfx: 'heart', d: 1.7 },
    { cam: { x: 252, y: 168, z: 2.1 }, say: ['Orion', 'There you are. Come on, Juniper. You\u2019re home.'], do: { j: { to: [260, GROUND], in: .6, emote: '\u2665', tween: { tilt: [-.12, .6] } }, o: { emote: '\u2665' } } },
    { say: tell('And someone new sat down beside them both.'), cam: { x: 220, y: 152, z: 1.3 }, camIn: 1.8, do: { o: { pose: 'sit' }, j: { tween: { tilt: [0, .5], sy: [.8, .8] } }, lyra: { a: 1, at: [20, GROUND], flip: false, pose: 'idle', to: [170, GROUND], in: 3, cues: [[3.05, { pose: 'sit', emote: '\u2665' }]] } } },
    { title: ['THE END', 'Orion\u2019s Odyssey'], cam: { x: 270, y: 128, z: 1 }, camIn: 2.4, do: { sky: { a: 1, tween: { grow: [1, 2.8] } } }, sfx: 'star', d: 5 }
  ] };
}

/* ---------- the opening ---------- */
function openingFilm() {
  const kings = ['rabbit', 'lion', 'bear', 'penguin', 'scorpion'], seat = i => [[96, 2], [160, 12], [246, 17], [332, 11], [394, 1]].map(([x, y]) => [x, GROUND + y])[i];
  const council = paintedSet('#6ec6ff', '#fff0c2', '#74c052', '#8a5a33', { grade: '#fff2d4', pieces: [['oak', 244, 2, 1.32]] }), swept = paintedSet('#2a0b3d', '#8a2f6b', '#4f6a48', '#3f2d2b', { empty: true, grade: '#a070b0', gradeCast: 'rgba(50,8,70,.34)', pieces: [['oak', 244, 2, 1.32]], pieceTint: 'rgba(46,10,66,.55)' });
  const doorstep = paintedSet('#1b2150', '#d08aa0', '#4f9058', '#4b3b34', { stars: true, night: true, empty: true, grade: '#a89ad0', gradeCast: 'rgba(50,30,100,.26)', pieces: [['cottage', 110, 0, 1.12], ['pine', 430, 2, .9]] });
  const hilltop = paintedSet('#070b26', '#34306e', '#456f4e', '#26352c', { stars: true, night: true, empty: true, grade: '#6474c0', gradeCast: 'rgba(26,34,96,.36)', pieces: [['hamlet', 70, -3, .5], ['pine', 446, 2, .95]] });
  const road = paintedSet('#ff9e7a', '#ffe3b0', '#74b84e', '#8a5a33', { grade: '#ffe2c4', pieces: [['cottage', 40, 0, 1], ['hamlet', 420, -4, .6]] });
  const cast = [A('h', 'stump', 70, { a: 0, s: 3.6 }), A('st2', 'stump', 404, { a: 0, s: 4, y: GROUND + 14 }), A('n', 'net', 146, { a: 0, s: 2.6, y: GROUND + 9 }), A('cg', 'crate', 352, { a: 0, on: 'none', w: 32, h: 46, door: .1, y: GROUND + 3 })];
  kings.forEach((k, i) => cast.push(A('k' + i, k, seat(i)[0], { y: seat(i)[1], s: 2.8 + (seat(i)[1] - GROUND) * .02, flip: i > 2, crown: true })));
  cast.push(A('sm', 'smoke', 240, { a: 0, s: 6 }), A('u', 'umbra', 240, { a: 0, s: 2 }), A('tide', 'tide', -200, { a: 0 }), A('j', 'lynx', 290, { a: 0, flip: true }), A('jsm', 'smoke', 300, { a: 0, s: 2, thin: true }), A('star', 'star', 520, { y: -30, a: 0 }), A('em', 'ember', 300, { a: 0, s: 3, bowl: true }), A('o', 'orion', 190, { a: 0 }), A('gift', 'gift', 0, { a: 0, on: 'o', grow: 0 }), A('gb', 'gift', 0, { a: 0, on: 'bear', grow: 0 }), A('bear', 'bear', 420, { a: 0, s: 3.4, mode: 'evil', flip: true }));
  const all = m => Object.fromEntries(kings.map((k, i) => ['k' + i, m(i)]));
  return { set: council, cast, beats: [
    { say: ['Narrator', 'Five kingdoms of animals shared one world, and each had a King to keep the peace.'], cam: { x: 244, y: 146, z: 1.04 }, camIn: .01, do: all(i => ({ at: [seat(i)[0] + (i < 2 ? -90 : i > 2 ? 90 : 0), seat(i)[1]], to: seat(i), in: 2 + i * .2 })) },
    { cam: { x: 244, y: 156, z: 1.4 }, camIn: 2.4, do: { k1: { emote: '\u2665' }, k2: { to: [246, GROUND + 17], in: .3 }, k3: { tween: { tilt: [.06, .5] } } }, d: 2 },
    { set: VOID, say: ['Narrator', 'But beneath the oldest tree, something lay awake. All it remembered were axes, nets and cages.'], cam: { x: 240, y: 154, z: 1.25 }, camIn: .01,
      do: Object.assign(all(() => ({ a: 0 })), { sm: { a: 1, at: [240, GROUND], s: 3, tween: { s: [7, 3.4] } }, u: { a: 0, at: [240, GROUND + 26], to: [240, GROUND], in: 3.4, slide: true, tween: { a: [1, 2, 1.3] } }, h: { a: 1 }, st2: { a: 1 }, cg: { a: 1 }, n: { a: 1 } }), sfx: 'roar' },
    { cam: { x: 240, y: 128, z: 1.6 }, camIn: 1.8, do: { u: { pose: 'roar' } }, sfx: 'warn', shake: 3, d: 1.9 },
    { set: swept, say: ['Narrator', 'In a single night its shadow swept the world. Every eye turned violet. Even the Kings fell.'], cam: { x: 244, y: 150, z: 1.08 }, camIn: .01,
      do: Object.assign(all(i => { const when = (seat(i)[0] + 120) / 181; return { a: 1, at: seat(i), tilt: 0, mode: 'free', cues: [[when, { sy: .82, fight: .5 }, 'possess'], [when + .7, { mode: 'evil', fight: 0, sy: .94 }]] }; }), { u: { a: 0, pose: 'idle' }, sm: { a: 0 }, h: { a: 0 }, st2: { a: 0 }, cg: { a: 0 }, n: { a: 0 }, tide: { a: 1, at: [-120, GROUND], to: [820, GROUND], in: 5.2, slide: true, hop: .001 } }), sfx: 'whoosh', shake: 4, d: 6 },
    { set: doorstep, say: ['Orion', 'Juniper? It\u2019s late. Where are you going?'], cam: { x: 220, y: 156, z: 1.4 }, camIn: .01,
      do: Object.assign(all(() => ({ a: 0 })), { tide: { a: 0 }, o: { a: 1, at: [136, GROUND], to: [186, GROUND], in: 1.3 }, j: { a: 1, at: [240, GROUND + 4], flip: false, to: [286, GROUND + 4], in: 1.6 } }) },
    { cam: { x: 284, y: 166, z: 2.1 }, camIn: 1, do: { jsm: { at: [288, GROUND + 4], tween: { a: [1, 1] } }, j: { flip: true, cues: [[.7, { fight: .7 }], [1.5, { mode: 'evil' }, 'possess'], [2, { fight: 0 }]] } }, sfx: 'warn', d: 2.6 },
    { cam: { x: 250, y: 156, z: 1.35 }, camIn: .8, do: { o: { emote: '!', pose: 'reach' }, j: { cues: [[.5, { flip: false }]] } }, d: .9 },
    { cam: { x: 300, z: 1.12 }, camIn: 1.4, do: { jsm: { tween: { a: [0, .3] } }, j: { to: [620, GROUND + 4], in: 1.5, flip: false }, o: { pose: 'idle', to: [336, GROUND], in: 1.7 } }, sfx: 'dash', d: 1.8 },
    { cam: { x: 336, y: 162, z: 1.6 }, camIn: 1.4, do: { o: { pose: 'kneel' } }, d: 1.8 },
    { set: hilltop, say: ['Narrator', 'That night a star fell on the hill above his house.'], cam: { x: 210, y: 132, z: 1.02 }, camIn: .01,
      do: { j: { a: 0 }, o: { at: [130, GROUND], flip: false, pose: 'sit' }, star: { a: 1, s: 4, at: [-60, -110], to: [330, GROUND - 4], in: 1.5, wait: 1.3, slide: true, cues: [[2.82, { a: 0 }, 'slam']] }, em: { at: [330, GROUND + 3], s: 3, cues: [[2.8, { a: 1 }]] } }, d: 3 },
    { cam: { x: 230, y: 150, z: 1.15 }, camIn: .5, flash: true, shake: 8, do: { o: { pose: 'idle', emote: '!' } }, d: 1.3 },
    { cam: { x: 300, y: 162, z: 1.7 }, camIn: 2.2, do: { o: { to: [286, GROUND], in: 2.4 } }, d: 2.5 },
    { do: { o: { pose: 'offer' } }, sfx: 'magic', d: 1.3 },
    { cam: { x: 288, y: 146, z: 1.4 }, camIn: 1.2, do: { em: { bowl: true, tween: { s: [1.2, 1.1], a: [0, .5, .9] } }, gift: { a: 1, grow: 0, tween: { grow: [1, 4.4] } }, o: { pose: 'spread', tween: { y: [GROUND - 34, 1.8, .3] } } }, sfx: 'star', d: 4.1 },
    { do: { o: { pose: 'idle', to: [286, GROUND], in: .8, slide: true }, gift: { tween: { a: [0, .8] } } }, sfx: 'heart', d: 1.3 },
    { say: ['Narrator', 'Its light gave him the old gift of the Spiritwalker: to daze a shadowed animal, step into its spirit, and set it free.'], cam: { x: 280, y: 154, z: 1.2 }, camIn: .01, flash: true,
      do: { em: { a: 0 }, o: { at: [150, GROUND], to: [206, GROUND], in: 1.2, cues: [[1.8, { pose: 'reach' }]] }, bear: { a: 1, at: [440, GROUND], to: [330, GROUND], in: 1.6, cues: [[2.2, { fight: .5, sy: .84 }, 'hurt'], [3.2, { fight: 0 }]] } } },
    { cam: { x: 312, y: 160, z: 1.55 }, camIn: .9, do: { o: { pose: 'reach', to: [312, GROUND], in: .7, slide: true, tween: { a: [0, .35, .4] } }, gb: { a: 1, grow: 0, tween: { grow: [.9, 2.6, .5] } }, bear: { cues: [[1.7, { mode: 'free', sy: 1 }, 'heart']] } }, sfx: 'possess', d: 3 },
    { cam: { x: 300, y: 158, z: 1.4 }, do: { gb: { a: 0 }, o: { pose: 'idle', at: [318, GROUND + 6], to: [252, GROUND + 6], in: 1, face: false, flip: false, tween: { a: [1, .4] } }, bear: { emote: '\u2665', tween: { tilt: [-.05, .5] } } }, d: 1.9 },
    { set: road, flash: true, say: ['Orion', 'Five kingdoms. Five Kings. And at the end of it, Juniper.'], cam: { x: 230, y: 150, z: 1.15 }, camIn: .01, do: { bear: { a: 0 }, o: { at: [96, GROUND], to: [210, GROUND], in: 2 } } },
    { say: ['Orion', 'Hold on. I\u2019m coming to get you.'], cam: { x: 220, y: 158, z: 1.6 }, camIn: 1.4, do: { o: { pose: 'idle' } } },
    { title: ['ORION\u2019S ODYSSEY', 'The journey begins'], cam: { x: 280, y: 146, z: 1 }, camIn: 1.6, do: { o: { to: [600, GROUND], in: 3.6 } }, sfx: 'win', d: 3 }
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
  if (Save.scenes[id] || DevTools.invincible || Dev.skip || G.trial) return false;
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
  const b = G.biomeIndex, l = G.levelIndex, foe = G.boss && !G.boss.gone && G.boss.hp > 0;
  if (G.level.guardian && foe && !G.boss.king) filmAtLine('door', arenaStart() - 70, () => playFilm('meet:' + b + ':' + l, guardianFilm(b, l)));
  else if (G.level.king && foe) filmAtLine('door', arenaStart() - 70, () => playFilm('meet:' + b + ':6', kingFilm(G.boss.kind)));
  else if (G.stageIndex === 1 && G.checkpoints.length) filmAtLine('clue', G.checkpoints[0].x + 6, () => playFilm('clue:' + b + ':' + l, clueFilm(b, l)));
}

/* A story scene waits behind an unseen line that runs from the top of the level to the bottom, so nobody can pass over or under it.
   The line stands above firm ground: whoever crosses it in the air comes down safely when the scene is over. */
function firmColumn(tx) {
  let floor = 0, open = false;                              // a roof is not a floor: only rock with air above it counts
  for (let y = 0; y < ROWS; y++) { const c = tileAt(tx, y); if (isSolidTile(c)) { if (open) floor = y; open = false; } else { if (c !== ' ') return 0; open = true; } }
  return open ? 0 : floor;
}
function sceneLine(key, x) {
  const L = G.level, had = L.lines || (L.lines = {}); if (had[key] !== undefined) return had[key];
  const at = Math.floor(x / T), good = tx => { const y = [0, 1, 2].map(d => firmColumn(tx + d)); return y.every(v => v) && Math.max(...y) - Math.min(...y) < 2; };
  let best = at; for (let d = 0; d < 24; d++) { if (good(at + d)) { best = at + d; break; } if (at - d > 4 && good(at - d)) { best = at - d; break; } }
  return (had[key] = best * T + T);
}
function filmAtLine(key, x, play) {
  const p = G.player, line = sceneLine(key, x), now = mid(p), L = G.level, seen = L.lineWas || (L.lineWas = {}), was = seen[key] === undefined || Math.abs(now - seen[key]) > 60 ? now : seen[key]; seen[key] = now;
  if (G.dying || p.oops || now < line || (was >= line && !p.onGround)) return false;       // past it already, as after a fall: wait for the ground
  if (!play()) return false;
  p.vx = 0; p.dashTime = 0; return true;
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
  previous(t);
}
