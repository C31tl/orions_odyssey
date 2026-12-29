/* =====================================================================
   THE FUN NUMBERS  -  a second page to the journey's tally: who your rival is, who your best friend is, and how it all went
   ===================================================================== */
const funSave = () => Save.fun = Object.assign({ hearts: 0, by: {}, jumps: 0, walked: 0, forms: {}, idle: 0, air: 0, dizzy: 0, coins: 0, spent: 0, swaps: 0, mishaps: 0, cries: 0 }, Save.fun || {});
let blame = null;
const kindOf = o => !o ? null : o.umbra ? 'umbra' : o.kind;
function culprit(fromX) {                                  // whoever did it: the one acting just now, or the one who was touched
  if (blame) return blame; const e = G.enemies.find(q => !q.dead && Math.abs(q.x - fromX) < .01); if (e) return kindOf(e);
  const b = G.boss; if (b && !b.gone && Math.abs(b.x + b.w / 2 - fromX) < .01) return kindOf(b); return (G.herd || []).some(h => Math.abs(h.x + h.w - fromX) < .01) ? 'buffalo' : null;
}
function Player_hurt__tally(previous, fromX, ...rest) {
  const hp = this.hp; previous.call(this, fromX, ...rest); if (this !== G.player || G.tester || !(this.hp < hp)) return;
  const f = funSave(), who = culprit(fromX); f.hearts += hp - this.hp; const key = who || 'mishap'; f.by[key] = (f.by[key] || 0) + hp - this.hp;
}
function blaming(who, fn) { const was = blame; blame = who; try { return fn(); } finally { blame = was; } }
function Enemy_update__tally(previous, dt) { const n = G.shots.length; blaming(kindOf(this), () => previous.call(this, dt)); for (let i = n; i < G.shots.length; i++) if (!G.shots[i].by) G.shots[i].by = kindOf(this); }
function Boss_update__tally(previous, ...args) { const n = G.shots.length; blaming(kindOf(this), () => previous.apply(this, args)); for (let i = n; i < G.shots.length; i++) if (!G.shots[i].by) G.shots[i].by = kindOf(this); }
function Shot_update__tally(previous, ...args) { return this.by && !this.friendly ? blaming(this.by, () => previous.apply(this, args)) : previous.apply(this, args); }
function Enemy_takeHit__tally(previous, ...args) { const was = this.state; previous.apply(this, args); if (was !== 'dazed' && this.state === 'dazed' && !G.tester) funSave().dizzy++; }
function updatePlay__tally(previous, dt) {
  const p = G.player, g = p && p.onGround, o = p && p.oops, x = p && p.x, form = p && p.form; previous(dt); if (!p || p !== G.player || G.screen !== 'play' || G.paused || G.cine || G.tester || G.tutorial) return; const f = funSave();
  if (g && !p.onGround && p.vy < -120) f.jumps++; if (!o && p.oops) f.mishaps++; if (form !== p.form && p.form) f.swaps++; const step = Math.abs(p.x - x); if (step < 20) f.walked += step / T;
  const who = p.form || 'orion'; f.forms[who] = (f.forms[who] || 0) + dt; if (!p.onGround) f.air += dt; else if (step < .05) f.idle += dt;
}
let coinsThen = null, coinsOf = null, funClock = 0;
function frameUpdate__tally(previous, dt) {                // coins come and go in many places, the shop among them: count what changed since the last frame
  previous(dt); const s = Save, c = s.coins, cheat = SecretAccess.infinite || G.tester;
  if (coinsOf === s && coinsThen !== null && c !== coinsThen && !cheat) { const f = funSave(); if (c > coinsThen) f.coins += c - coinsThen; else f.spent += coinsThen - c; }
  coinsThen = cheat ? null : c; coinsOf = s; if (G.screen === 'play' && !G.paused && (funClock += dt) > 10) keepFun();
}
/* the numbers are put away every few seconds, and when the game is closed, so nothing counted is lost with a stage left half-way */
function keepFun() {
  funClock = 0; const d = saveSlots[activeSaveSlot]; if (!d || !Save.fun || G.tester) return;
  try { const q = storedSlots(); if (q) q.slots.forEach((o, i) => { if (i !== activeSaveSlot) saveSlots[i] = o; }); } catch (e) {}
  d.fun = JSON.parse(JSON.stringify(Save.fun)); d.playTime = Save.playTime; writeSaveSlots();
}
addEventListener('pagehide', keepFun); document.addEventListener('visibilitychange', () => { if (document.hidden) keepFun(); });

/* what has changed since the page was last looked at */
const funCounts = f => [f.hearts, f.by.mishap || 0, f.jumps, f.walked, f.air, f.idle, f.dizzy, f.spent].map(n => Math.floor(n));
let funNews = null;
function openFun() { const f = funSave(), now = funCounts(f); funNews = f.looked ? now.map((n, i) => Math.max(0, n - (f.looked[i] || 0))) : null; f.looked = now; keepFun(); }

const topOf = (o, ok) => Object.entries(o).filter(([k, v]) => ok(k) && v > 0).sort((a, b) => b[1] - a[1])[0];
const plural = (n, one, many = one + 's') => n + ' ' + (n === 1 ? one : many);
const funName = k => k === 'umbra' ? 'Umbra' : k === 'buffalo' ? 'Stampeding Buffalo' : ANIMALS[k].name;
function funPortrait(k, x, y, s, t, mode) {
  if (k === 'buffalo') { drawBuffalo({ x: x - 13, y: y - 17, w: 26, h: 17, size: s * .64, coat: 0, beat: t * 9, lift: 0 }); return; }
  if (k === 'umbra') { softGlow(x, y - 18, 34, '#a24bff', .7); drawAnimal('stag', x, y, s, true, t, 'shadow', false); return; }
  castFlat(k, x, y, s, true, t, false, y, 1); drawAnimal(k, x, y, s, true, t, mode, true);
}
function drawFunStats(t, up) {
  const f = funSave(), rival = topOf(f.by, k => k !== 'mishap' && (ANIMALS[k] || k === 'umbra' || k === 'buffalo')), pal = topOf(f.forms, k => ANIMALS[k]);
  const card = (x, k, title, color, who, mode, lines) => { if (!k) return; ctx.save(); ctx.globalAlpha *= k; const y = 45 + (1 - k) * 12; panel(x, y, 224, 66, 'rgba(20,16,40,.92)', color); softGlow(x + 38, y + 40, 40, color, .28); if (who) funPortrait(who, x + 38, y + 57, 2.7, t, mode); else text('?', x + 38, y + 20, 26, '#6f6890', 'center'); text(title, x + 78, y + 8, 7, '#cfd8ff'); text(lines[0], x + 78, y + 19, lines[0].length > 14 ? 11 : 14, color); wrapText(lines[1], x + 78, y + 40, 138, 7.5, '#fff', 10); ctx.restore(); };
  card(12, up(.2), 'YOUR ANIMAL RIVAL', '#ff8fa3', rival && rival[0], 'evil', rival ? [funName(rival[0]), 'Has taken ' + plural(rival[1], 'heart') + ' from you. ' + (rival[1] > 24 ? 'It is personal now.' : rival[1] > 9 ? 'It knows your name.' : rival[1] > 3 ? 'Watch your back.' : 'So far.')] : ['Nobody yet', 'No animal has hurt you. They are planning something.']);
  card(244, up(.4), 'YOUR BEST FRIEND', '#9dff8a', pal && pal[0], 'free', pal ? [funName(pal[0]), 'You have spent ' + playTimeText(pal[1]) + ' in its paws.'.replace('paws', { bird: 'feathers', hawk: 'feathers', owl: 'feathers', albatross: 'feathers', penguin: 'flippers', seal: 'flippers', snake: 'scales', bat: 'wings', elephant: 'footsteps', giraffe: 'hooves', camel: 'hooves', stag: 'hooves', rhino: 'hooves', goldsheep: 'wool', scorpion: 'claws', crocodile: 'scales' }[pal[0]] || 'paws')] : ['Nobody yet', 'Possess an animal and get to know it.']);
  const m = Math.round(f.walked), km = m >= 1000 ? (m / 1000).toFixed(1) + ' km' : m + ' m', herself = f.by.mishap || 0;
  [['Hearts lost', f.hearts, '#ff8fa3', f.hearts === 0 ? 'Untouchable' : f.hearts < 10 ? 'Barely a scratch' : f.hearts < 40 ? 'Walk it off' : f.hearts < 120 ? 'Ouch. Repeatedly' : 'Please look where you go'],
   ['Own goals', herself, '#ffb45c', herself ? 'Hearts lost with nobody else to blame' : 'Flawless footwork'],
   ['Jumps', f.jumps, '#8fd6f5', f.jumps > 5000 ? 'Part rabbit by now' : f.jumps > 1000 ? 'Knees of steel' : 'Just warming up'],
   ['Distance walked', km, '#9dff8a', m > 42195 ? 'More than a marathon' : m > 5000 ? 'Those poor boots' : 'A nice stroll'],
   ['Time in the air', playTimeText(f.air), '#b9a2f5', f.air > 1800 ? 'Frequent flyer' : 'No ticket needed'],
   ['Standing around', playTimeText(f.idle), '#cfd8ff', f.idle > 1200 ? 'Enjoying the view?' : 'Always on the move'],
   ['Animals made dizzy', f.dizzy, '#fff59a', f.dizzy > 300 ? 'They see stars. So many stars' : 'For their own good'],
   ['Coins spent', f.spent, '#ffcf4d', f.coins ? Math.round(clamp(f.spent / f.coins, 0, 1) * 100) + '% of all you found' : 'Saving up']].forEach(([label, value, color, quip], i) => {
    const more = funNews && funNews[i];
    const k = up(.6 + i * .1, .4), x = 12 + (i % 4) * 116, y = 118 + Math.floor(i / 4) * 58 + (1 - k) * 10; if (!k) return; ctx.save(); ctx.globalAlpha *= k; panel(x, y, 108, 52, 'rgba(20,16,40,.9)', color);
    text(typeof value === 'number' ? String(Math.round(value * up(.7 + i * .1, .9))) : value, x + 54, y + 5, 14, color, 'center'); text(label, x + 54, y + 22, 7.5, '#fff', 'center'); if (more) text('+' + (i === 3 ? more + ' m' : i === 4 || i === 5 ? playTimeText(more) : more) + ' since last time', x + 54, y + 34, 6.5, '#9dff8a', 'center'); else wrapText(quip, x + 54, y + 34, 100, 6.5, '#bdb3d6', 8, 'center'); ctx.restore();
  });
}
