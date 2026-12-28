/* =====================================================================
   THE DAILY CHALLENGE  -  a level you know, with something different about it
   ===================================================================== */
const TWISTS = [
  { id: 'rare', name: 'Rare Company', say: 'A rare animal waits in every stage.', icon: b => RARE_OF[b] },
  { id: 'night', name: 'Night Walk', say: 'The sun never rises, and the night animals are out.', icon: () => 'owl' },
  { id: 'coins', name: 'Gold Rush', say: 'Every coin counts three times.', icon: () => 'squirrel' },
  { id: 'heart', name: 'One Heart', say: 'One heart is all you get. Tread carefully.', icon: () => 'lynx' },
  { id: 'fast', name: 'Quick March', say: 'Everything runs a quarter faster.', icon: () => 'cheetah' },
  { id: 'golden', name: 'Golden Day', say: 'The Golden Sheep has been seen around here.', icon: () => 'goldsheep' }
];
const dayKey = (off = 0) => { const d = new Date(); d.setDate(d.getDate() - off); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
let dailyArmed = false;
const dailyReady = () => levelDone(0, 6);                 // once the first King is free
function daily() {                                          // today's level is chosen once and stays put until tomorrow
  const key = dayKey(), was = Save.daily; if (was && was.day === key) return was;
  const list = []; for (let b = 0; b < 5; b++) for (let l = 0; l < 7; l++) if (levelDone(b, l)) list.push([b, l]);
  let h = 7; for (const c of key) h = (h * 31 + c.charCodeAt(0)) % 99991; const seen = (was && was.past) || [], fresh = list.filter(q => !seen.slice(-Math.min(12, list.length - 1 || 0) || list.length).includes(q.join())), [b, l] = (fresh.length ? fresh : list)[h % (fresh.length || list.length || 1)] || [0, 0];
  const tw = drawTwist(Math.floor(h / 7));
  Save.daily = { day: key, b, l, twist: tw, done: false, past: [...seen, b + ',' + l].slice(-12), walked: (was && was.walked) || [] }; writeSave(); return Save.daily;
}
const twistNow = id => !!(G.daily && G.daily.twist === id);
/* a time to beat: the length of the road at an easy run, and a fair while for whoever waits at the end of it */
function dailyGoal() {
  const d = daily(); if (d.goal) return d.goal; let w = 0; for (let s = 0; s < 3; s++) w += buildStage(d.b, d.l, s).w; const id = TWISTS[d.twist].id;
  d.goal = Math.ceil((w * T / 105 * 1.45 + (d.l === 6 ? 75 : 45)) * (id === 'fast' ? .85 : id === 'heart' ? 1.15 : TWIST_PACE[id] || 1) / 5) * 5; writeSave(); return d.goal;
}
const GOAL_PAY = 60;
function updatePlay__daily(previous, dt) { if (G.daily && !G.paused && !G.confirmLeave && !G.cine && !G.warp && !G.dying && !(G.finishTimer > 0)) G.daily.t += dt; previous(dt); }
function drawHUD__daily(previous, ...args) {
  previous(...args); const q = G.daily, d = Save.daily; if (!q || G.cine || !d || !d.goal) return; const late = q.t > d.goal, close = !late && d.goal - q.t < 20;
  panel(W - 122, 6, 82, 18, 'rgba(20,16,40,.8)', late ? '#7d7690' : close ? '#ff9a5c' : '#ffd23f'); text(clockOf(q.t) + ' / ' + clockOf(d.goal), W - 81, 11, 8, late ? '#b8b0cc' : close ? '#ffc09a' : '#ffe9a8', 'center');
}
function dailyStreak() { const w = (Save.daily && Save.daily.walked) || []; let n = 0; for (let i = w.includes(dayKey()) ? 0 : 1; w.includes(dayKey(i)); i++) n++; return n; }
const dailyPay = () => 80 + Math.min(6, dailyStreak()) * 20;

function startDaily() { const d = daily(); dailyGoal(); dailyArmed = true; startLevel(d.b, d.l); dailyArmed = false; }
function startLevel__daily(previous, b, l) {
  const g = G.daily, d = Save.daily; if (dailyArmed) G.daily = { b, l, twist: TWISTS[d.twist].id, t: 0 }; else if (!g || g.b !== b || g.l !== l) G.daily = null; if (G.daily) G.daily.t = 0; previous(b, l);
  if (G.daily) G.bannerSub = 'Daily Challenge: ' + TWISTS.find(q => q.id === G.daily.twist).say;
}
function jumpTo__daily(previous, screen, history) { if (G.daily && ['map', 'gallery', 'title', 'daily'].includes(screen)) G.daily = null; previous(screen, history); }
function loadStage__daily(previous, s, ...args) { previous(s, ...args); if (G.umbraFight || G.tutorial || G.tester) G.daily = null; }
function maxHealth__daily(previous) { return twistNow('heart') ? 1 : previous(); }
function dayPhase__daily(previous) { return twistNow('night') ? .9 : previous(); }
function completeLevel__daily(previous) {
  const d = Save.daily, on = G.daily && !(G.finishTimer > 0) && d && d.day === dayKey();
  if (on) { const t = G.daily.t; d.time = d.time ? Math.min(d.time, t) : t; if (t <= d.goal && !d.beat) { d.beat = true; Save.coins += GOAL_PAY; deedNews.push({ d: { name: 'Beat the clock: ' + clockOf(t), coins: GOAL_PAY, icon: 'cheetah' }, t: 0 }); } writeSave(); }
  if (on && !d.done) { const pay = dailyPay(); d.done = true; d.walked = [...d.walked.filter(k => k !== d.day), d.day].slice(-14); Save.coins += pay; writeSave(); deedNews.push({ d: { name: 'Daily Challenge done!', coins: pay, icon: guardKind(d.b, d.l) }, t: 0 }); }
  previous();
}

function drawDaily() {
  const d = daily(), B = BIOMES[d.b], tw = TWISTS[d.twist], t = G.time, kind = guardKind(d.b, d.l), who = tw.icon(d.b); pageBackdrop(d.b, .16); panel(60, 10, 360, 224);
  text('Daily Challenge', W / 2, 20, 18, '#ffcf4d', 'center'); text('Replay one of your levels with a twist, and win coins. New every day.', W / 2, 43, 8, '#fff', 'center');
  view(76, 60, 160, 88, d.b, (x, g) => { if (tw.id === 'night') { ctx.fillStyle = 'rgba(12,10,50,.6)'; ctx.fillRect(x, g - 90, 160, 120); disc(ctx, x + 132, g - 58, 8, 8, '#fdf6d8'); } if (tw.id === 'golden' || tw.id === 'rare') softGlow(x + 112, g - 14, 44, '#ffd23f', .55); if (!OLD_TWISTS.includes(tw.id)) { twistPicture(tw.id, x, g, t, who); return; } orion(x + 34, g, 1.6); drawAnimal(who === 'owl' ? 'owl' : who, x + 112, g - (tw.id === 'fast' ? Math.abs(Math.sin(t * 9)) * 5 : 0), who === 'owl' ? 1.6 : 2.4, true, t, 'free', tw.id === 'fast'); if (tw.id === 'coins') for (let i = 0; i < 7; i++) drawCoin(x + 60 + i * 13, g - 44 - Math.sin(i * .5) * 14, t + i * .3); if (tw.id === 'heart') drawHeart(x + 30, g - 56 + Math.sin(t * 4) * 2, true); });
  const tag = (s, y) => text(s, 248, y, 7, '#8fd6f5'); tag('TODAY\u2019S LEVEL', 60); text(B.name + ' ' + (d.l + 1) + ': ' + B.levels[d.l], 248, 70, 9, '#fff'); tag('TODAY\u2019S TWIST, ONE OF ' + TWISTS.length, 88); if (SecretAccess.unlocked) UI.button(392, 14, 70, 16, 'Next Twist', () => { d.twist = (d.twist + 1) % TWISTS.length; delete d.goal; writeSave(); }, { size: 7, color: '#3d3660' }); text(tw.name, 248, 98, 10, '#ffcf4d'); wrapText(tw.say, 248, 112, 162, 7.5, '#fff', 10);
  if (d.done) text('Done! A new one comes tomorrow.', 248, 134, 8, '#9dff8a'); else { text('Prize:', 248, 134, 8, '#8fd6f5'); drawCoin(281, 139, t); text(dailyPay() + ' coins', 290, 134, 8, '#ffe9a8'); }
  const goal = clockOf(dailyGoal()); text(d.beat ? 'Time goal ' + goal + ' beaten! Best: ' + clockOf(d.time) : 'Finish in ' + goal + ' for ' + GOAL_PAY + ' more' + (d.time ? '. Best: ' + clockOf(d.time) : ' coins'), 248, 146, 8, d.beat ? '#9dff8a' : '#ffcf4d');
  const w = d.walked, n = dailyStreak(); text(n > 1 ? n + ' days in a row! ' + (n < 6 ? 'The prize grows each day you keep it up.' : 'That is the biggest prize.') : 'Play on days in a row and the prize grows.', W / 2, 160, 8, '#fff', 'center');
  for (let i = 6; i >= 0; i--) { const x = W / 2 + (3 - i) * 30, got = w.includes(dayKey(i)); disc(ctx, x, 184, 11, 11, i ? '#1c1236' : '#ffcf4d'); disc(ctx, x, 184, 9.6, 9.6, got ? '#3f9a4c' : '#2b2150'); if (got) drawPawprint(x, 184); }
  UI.button(W / 2 - 60, 202, 120, 24, d.done ? d.beat ? 'Play Again' : 'Beat the Clock' : 'Play', startDaily, { size: 12, color: '#e0364f' }); backButton();
}
function drawPawprint(x, y) { disc(ctx, x, y + 2.4, 3.8, 3, '#eaffdf'); for (const [a, b] of [[-4, -1.5], [-1.5, -4], [1.8, -4], [4.2, -1.5]]) disc(ctx, x + a, y + b, 1.5, 1.7, '#eaffdf'); }
function frameDraw__daily(previous, dt) {
  if (G.screen !== 'daily') return previous(dt);
  beginFrame(); UI.begin(); drawDaily(); if (G.fade > 0) { G.fade = Math.max(0, G.fade - dt * 2); if (pixelText) pixelate(); ctx.fillStyle = 'rgba(0,0,0,' + G.fade + ')'; fillScreen(); }
  if (Keys.pressed('back')) back(); else UI.update(); Keys.clear(); Mouse.click = false; return true;
}
