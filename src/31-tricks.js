/* =====================================================================
   TRICKS  -  what wings can do besides dive, the elephant's slam,
   tired arms, the tucked-up golden sheep, and one set of level meters.
   ===================================================================== */

/* ---------- in the air ---------- */
const WINGS = { bird: 'song', hawk: 'gust', bat: 'echo', goldsheep: null, owl: null };
const SONG_R = 74, ECHO_R = 135;

/* one button for wings: on the ground Z is the bird's own trick, in the air it is the dive */
const isBird = form => form !== 'goldsheep' && form in WINGS;

function skyTrick(p) {
  const trick = WINGS[p.form];
  if (!isBird(p.form) || p.inWater || p.climbing) return false;
  if (!p.onGround) {                                      // fold the wings and drop
    if (p.diving) return true;
    if (p.form === 'bat') { sonicBeam(p); return true; }    // the bat does not dive: it sings straight down
    p.diving = true; p.flapping = false; p.attackCool = .3; Sound.play('whoosh'); abilityFX('dash', p.x + p.w / 2, p.y + p.h * .5, p.dir, '#d7f4ff');
    return true;
  }
  if (p.form === 'owl') { if (p.trickCool > 0) Sound.play('deny'); else { fireMoonbeam(p); p.trickCool = p.attackCool; p.attackCool = .3; } return true; }
  if (bossFight()) { if (p.trickCool > 0) return false; p.attackTime = .22; }                       // toe to toe with a boss, the beak goes in as well
  if (p.trickCool > 0) { Sound.play('deny'); return true; }
  const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
  if (trick === 'song') {                                 // everyone who hears it stops to listen
    p.trickCool = 3; p.ringAt = { t: 0, x: cx, y: cy, r: SONG_R, kind: 'song' };
    Sound.play('magic');
    for (const e of G.enemies) if (e.hittable() && Math.hypot(e.x + e.w / 2 - cx, e.y + e.h / 2 - cy) < SONG_R) e.takeHit('song', Math.sign(e.x - p.x) || 1);
  } else if (trick === 'gust') {                          // the hawk rides a gust: level, fast, claws out
    if (!p.dashReady) { Sound.play('deny'); return true; }
    p.trickCool = .9; p.dashReady = false; p.vx = p.dir * 340; p.leapLock = .3; p.attackTime = .3; p.leapt = false;
    Sound.play('whoosh'); abilityFX('dash', cx, cy, p.dir, '#eafcff');
  } else {                                                // the bat shouts ahead: foes reel, switches ring
    p.trickCool = 2; p.ringAt = { t: 0, x: cx, y: cy, r: ECHO_R, kind: 'echo', dir: p.dir };
    Sound.play('shoot');
    const box = { x: p.dir > 0 ? cx : cx - ECHO_R, y: cy - 38, w: ECHO_R, h: 76 };
    for (const e of G.enemies) if (e.hittable() && overlap(box, e)) e.takeHit('echo', p.dir);
    for (let tx = Math.floor(box.x / T); tx <= Math.floor((box.x + box.w) / T); tx++) for (let ty = Math.floor(box.y / T); ty <= Math.floor((box.y + box.h) / T); ty++) if (tileAt(tx, ty) === 'S') hitSwitch(tx, ty);
  }
  p.attackCool = .3;
  return true;
}

/* press Jump in the middle of a dive and the speed turns into a climb, once per flight */
function skyMoves(p, dt) {
  p.trickCool = Math.max(0, (p.trickCool || 0) - dt); tickBeam(p, dt);
  if (p.ringAt && (p.ringAt.t += dt) > .5) p.ringAt = null;
  if (p.onGround || p.inWater) p.swooped = false;
  if (!(p.form in WINGS) || p.stun > 0) return;
  if (p.diving && !p.pound && !p.swooped && (Keys.pressed('jump') || Keys.pressed('jumpAlt'))) {
    p.diving = false; p.swooped = true; p.vy = -315; p.vx = p.dir * 265; p.leapLock = .28; p.leapt = false; p.buffer = 0; p.coyote = 0; p.springing = true;
    Keys.hit = {}; Sound.play('flap'); abilityFX('dash', p.x + p.w / 2, p.y + p.h / 2, p.dir, '#d7f4ff'); burst(p.x + p.w / 2, p.y + p.h, '#eafcff', 12, 90);
  }
}

function drawSkyRing(p) {
  const s = p.ringAt; if (!s) return;
  const k = s.t / .5; ctx.save(); ctx.globalAlpha = 1 - k; ctx.lineWidth = 2;
  if (s.kind === 'song') {
    for (const d of [0, .18]) { ctx.strokeStyle = d ? '#ffe45c' : '#ffb3d9'; ctx.beginPath(); ctx.arc(s.x, s.y, s.r * easeOut(Math.max(0, k - d)), 0, TAU); ctx.stroke(); }
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + k, r = s.r * .8 * easeOut(k), x = s.x + Math.cos(a) * r, y = s.y + Math.sin(a) * r, c = ['#ffe45c', '#ffb3d9', '#9ff6ff'][i % 3]; disc(ctx, x, y, 2.6, 2, c); ctx.fillStyle = c; ctx.fillRect(x + 1.4, y - 9, 1.4, 9); ctx.fillRect(x + 1.4, y - 9, 4, 2); }
  } else for (let i = 0; i < 4; i++) {
    const r = s.r * clamp(easeOut(k) - i * .12, 0, 1); if (r <= 0) continue;
    ctx.strokeStyle = i % 2 ? '#d9b8ff' : '#fff'; ctx.beginPath(); ctx.arc(s.x, s.y, r, s.dir > 0 ? -.55 : Math.PI - .55, s.dir > 0 ? .55 : Math.PI + .55); ctx.stroke();
  }
  ctx.restore();
}

/* ---------- the slam: elephants every time they land, gorillas when they pound ---------- */
function openCrate(o, up) {                               // the coins leap out of the top, hang there a moment, then fly to you
  if (o.used) return;
  o.used = true; o.bump = up ? -1 : 1; Sound.play('coin'); taskHit('crate' + o.tx);
  Save.coins += 3; G.coinsEarned += 3;
  (G.pops = (G.pops || []).filter(c => c.level === G.level)).push({ level: G.level, x: o.x, y: o.y, t: G.time, rang: 0 });
  burst(o.x, o.y - 4, '#ffd84a', 14, 90); burst(o.x, o.y, '#ffb7cf', 8, 70);
}

function isCrate(tx, ty) {
  const at = SIG.parts; if (!at || !SIG.m || SIG.m.key !== 'meadow') return false;
  if (!at.crates) at.crates = new Set(at.flatMap(q => q.m.key === 'meadow' ? q.o.map(o => o.tx + ',' + o.ty) : []));
  return at.crates.has(tx + ',' + ty);
}

function drawCoinPops() {
  if (!G.pops || !G.player) return;
  G.pops = G.pops.filter(c => c.level === G.level && G.time - c.t < 1.5);
  for (const c of G.pops) {
    const a = G.time - c.t, p = G.player;
    for (let i = 0; i < 3; i++) {
      const u = easeOut(clamp(a / .4, 0, 1)), go = clamp((a - .62 - i * .1) / .28, 0, 1); if (go >= 1) { if (c.rang <= i) { c.rang = i + 1; Sound.play('coin'); burst(mid(p), p.y + 6, '#ffe45c', 4, 60); } continue; }
      const x0 = c.x + (i - 1) * 17 * u, y0 = c.y - 4 - 22 * u - (i === 1 ? 7 * u : 0), k = go * go;
      if (!go) softGlow(x0, y0, 12, '#ffd84a', .45 * u); drawCoin(lerp(x0, mid(p), k), lerp(y0, p.y + p.h / 2, k), a * 2 + i * .2);
    }
    if (a > .12) { ctx.globalAlpha = clamp((1.5 - a) / .3, 0, 1); text('+3 coins', c.x + 34, c.y - 30 - Math.min(a, .5) * 6, 9, '#ffe45c'); ctx.globalAlpha = 1; }
  }
}

/* a crate of picked blossoms, nailed shut; once bumped its lid hangs open and it is plainly empty */
function drawBlossomCrate(o, t) {
  const y = o.y - Math.sin((o.bump || 0) * Math.PI) * 6, x = o.x - 8, w = o.used ? ['#4d3a28', '#7d6750', '#937c62'] : ['#6b3f17', '#c07a2e', '#e2a253'];
  inkBox(x, y, 16, 16, w[0]); for (let i = 0; i < 3; i++) { inkBox(x + 1, y + 1 + i * 5, 14, 4, w[1]); inkBox(x + 1, y + 1 + i * 5, 14, 1.2, w[2]); }
  if (o.used) { inkBox(x + 2, y + 1, 12, 7, '#241710'); inkBox(x + 2, y + 1, 12, 1.6, '#120a08'); poly(ctx, [[x + 14, y + 1], [x + 21, y - 6], [x + 23, y - 4], [x + 16, y + 3]], w[1]); poly(ctx, [[x + 14, y + 1], [x + 21, y - 6], [x + 21.8, y - 5.2], [x + 14.8, y + 1.8]], w[2]); return; }
  inkBox(x, y, 3, 16, w[0]); inkBox(x + 13, y, 3, 16, w[0]); inkBox(x + .8, y + 1, 1.4, 14, w[2]); inkBox(x + 13.8, y + 1, 1.4, 14, w[2]);
  for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 1.57; disc(ctx, o.x + Math.cos(a) * 3.5, y + 8 + Math.sin(a) * 3.5, 2.5, 2.5, '#d86a90'); } for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 1.57; disc(ctx, o.x + Math.cos(a) * 3.5, y + 7.7 + Math.sin(a) * 3.5, 2, 2, '#ffe3ec'); } disc(ctx, o.x, y + 7.8, 1.9, 1.9, '#ffd23f');
  const g = (t * .6 + o.tx * .13) % 2; if (g < .5) fourPoint(o.x + 5, y + 3, 3.4 * Math.sin(g * TAU), '#fffbe0');                  // a glint: there is something in here
}

/* said once, beside the first crate, and gone as soon as one is open */
function crateTip(s) {
  const p = G.player, o = s.o.find(q => !q.used); if (!o || G.pops && G.pops.length || (SIG.parts || []).some(q => q.m === s.m && q.o.some(c => c.used)) || Math.abs(mid(p) - o.x) > 120) return;
  if (firstSight('crate-tip', G.level)) { const y = o.y + 22 + Math.sin(G.time * 5) * 2; poly(ctx, [[o.x - 4, y + 5], [o.x, y], [o.x + 4, y + 5]], '#ffe45c'); textBox('Jump and bump it: 3 coins!', o.x, o.y - 22, 150, 7, '#fff2b8', 'rgba(20,16,40,.82)', '#ffd84a'); }
}

function slam(p) {
  const by = p.y + p.h, cx = p.x + p.w / 2;
  for (const s of SIG.parts || []) if (s.m.key === 'meadow') for (const o of s.o) if (Math.abs(o.x - cx) < 26 && Math.abs(o.y - by) < 8) openCrate(o, true);
  breakBlocks({ x: p.x - 10, y: by - 2, w: p.w + 20, h: 12 });      // cracked stone underfoot gives way
  heavyLanding(p);
}

/* ---------- arms get tired: only solid ground gives the grip back ---------- */
const GRIP = 2.4;

/* ---------- the golden sheep folds up small ---------- */
function tuckTick(p) {
  if (p.form !== 'goldsheep') { p.tuck = false; return; }
  const feet = tileAt(Math.floor((p.x + p.w / 2) / T), Math.floor((p.y + p.h + 2) / T));
  const want = Keys.is('downk') && p.onGround && !p.inWater && !ONEWAY[feet];
  if (want && !p.tuck && p.resize(14, 10)) { p.tuck = true; Sound.play('jump'); }
  else if (p.tuck && !want) { const [w, h] = p.dims(p.form, false); if (p.resize(w, h)) p.tuck = false; }      // stays small until there is headroom
}

/* ---------- meters over his head: small, and always level however he leans ---------- */
function thinBar(cx, y, w, k, color) {
  const x = Math.round(cx - w / 2); y = Math.round(y);
  ctx.fillStyle = 'rgba(12,10,24,.6)'; ctx.fillRect(x - 1, y - 1, w + 2, 4);
  ctx.fillStyle = color; ctx.fillRect(x, y, w * clamp(k, 0, 1), 2);
}

function drawMeters(p) {
  const cx = p.x + p.w / 2, a = p.form && ANIMALS[p.form], low = Math.floor(p.t * 10) % 2 ? '#ff7b7b' : '#ffd0d0';
  if (!a || p.neck) return;
  if (p.form === 'owl') { const k = p.owlLiftEnergy / OWL.energy; if (!p.onGround || k < 1) thinBar(cx, p.y - 20, 24, k, k > .3 ? '#bfe2ff' : low); }
  else if (a.climb && p.grip < GRIP) { const k = p.grip / GRIP; thinBar(cx, p.y - 20, 20, k, k > .3 ? '#9dff8a' : low); }
  else if (a.flaps && !p.onGround && !p.inWater) for (let i = 0; i < wingBeats(p); i++) {      // one dot for each flap left
    ctx.fillStyle = i < wingBeats(p) - p.flaps ? '#fff' : 'rgba(255,255,255,.25)';
    ctx.fillRect(Math.round(cx - wingBeats(p) * 2) + i * 4, Math.round(p.y - 20), 3, 3);
  }
}

/* ---------- how long a power-up has left ---------- */
const POWER_LASTS = { speed: 10, star: 8 };
const powerSecs = (p, k) => k === 'shield' ? null : k === 'speed' ? p.speedTime : DevTools.invincible ? 999 : p.starTime;          // a shield lasts until it is hit
const powerColor = s => s === null || s > 3 ? '#7dffb0' : Math.floor(G.time * 6) % 2 ? '#fff' : '#ff8a6a';

const POWER_TINT = { speed: '#ffc93c', shield: '#6fd4ff', star: '#ff8df2' };

/* the same bars follow you, so there is no need to look away: one row for each that is running, with its own picture and colour */
function drawPowerBars(p) {
  const rows = ['speed', 'star'].map(k => [k, powerSecs(p, k)]).filter(([, s]) => s > 0 && s < 99); if (!rows.length) return;
  const w = 28, x = Math.round(p.x + p.w / 2 - w / 2) + 4; let y = Math.round(p.y - 29);
  for (const [k, s] of rows) {
    ctx.fillStyle = 'rgba(12,10,24,.72)'; ctx.fillRect(x - 1, y - 1, w + 2, 6); ctx.fillStyle = s > 3 ? POWER_TINT[k] : powerColor(s); ctx.fillRect(x, y, w * clamp(s / POWER_LASTS[k], 0, 1), 4); ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(x, y, w * clamp(s / POWER_LASTS[k], 0, 1), 1);
    const art = iconSprites[k] || (iconSprites[k] = rasterize(ICONS[k], ICON_PAL)); drawSprite(art, x - 6, y + 7, .8, false); y -= 11;
  }
}

function tickPowers(p, dt) {
  for (const k of ['speed', 'star']) {
    const s = powerSecs(p, k), after = s - dt; if (!(s > 0) || s > 99) continue;
    if (after <= 0) { Sound.play('deny'); floatText(p.x, p.y - 14, k === 'speed' ? 'Speed is over' : 'Comet is over', '#ffd29a'); }
    else if (s <= 3.02 && Math.ceil(after) < Math.ceil(s)) Sound.play('tick');
  }
}

/* ---------- power-up slots: a slot never moves or changes hands while you are in a stage ---------- */
function powerSlots() {
  const key = [G.biomeIndex, G.levelIndex, G.stageIndex, G.umbraFight ? 1 : 0].join('.');
  if (G.slotKey !== key || !G.slots) { G.slotKey = key; G.slots = []; }
  G.slots = POWER_UPS.filter(k => powerHeld(k) || G.slots.includes(k));                                  // always in the order of their keys: 1, 2, 3
  return G.slots;
}

function useItem__slots(previous, kind) {
  const p = G.player, on = kind === 'shield' ? p.shield : kind === 'speed' ? p.speedTime > 0 : p.starTime > 0;
  if (G.time - (G.usedAt || -9) < .25) return;             // one press, one item
  G.usedAt = G.time;
  if (on) { Sound.play('deny'); floatText(p.x, p.y - 14, 'Still active', '#9ff6ff'); return; }
  if (Save.items[kind] > 0 && (G.dying || p.oops)) return; // never spent on a fall
  previous(kind);
}
