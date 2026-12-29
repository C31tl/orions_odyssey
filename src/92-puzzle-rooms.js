/* =====================================================================
   PUZZLE ROOMS  -  five more secret rooms, each with something to work
   out. Solve it once and it gives up a star relic to spend.
   Nothing is explained: every one shows what it wants by how it behaves.
   ===================================================================== */
const puzzleRelics = () => Object.keys(Save.solved || {}).length;
const solvedHere = q => !!(Save.solved || {})[q.id];
function nearSpot(q, p) { const R = ROOM_ART[q.kind], x = mid(p) - q.x0 * T; let best = -1, d = 15; R.spots.forEach((s, i) => { const k = Math.abs(s - x); if (k < d) { d = k; best = i; } }); return best; }
function spotPrompt(q, X, y) { if (!q.in || solvedHere(q) && !q.s.again) return; const i = nearSpot(q, G.player); if (i < 0) return; const x = X + ROOM_ART[q.kind].spots[i]; panel(x - 8, y - 15, 17, 15, '#2b1b4a'); if (DeviceInfo.mobile) drawStar(x + .5, y - 8, 5, 0, '#fff59a'); else text('E', x + .5, y - 13, 10, '#fff59a', 'center'); }
function solveRoom(q) {
  const all = Save.solved = Save.solved || {}; q.s.won = G.time; Sound.play('win'); if (all[q.id]) return; all[q.id] = 1; writeSave(); Sound.play('relic');
  floatText((q.x0 + ROOM_W / 2) * T, (ROOM_TOP + .6) * T, '+1 star relic to spend', '#ffe45c');
}
function drawPrize(q, x, y, t) {                             // it stands in a niche behind glass until it is earned
  const w = q.s.won, k = w ? clamp((G.time - w) / 1.8, 0, 1) : 0; if (solvedHere(q) && (!w || k >= 1)) { disc(ctx, x, y, 10, 10, 'rgba(0,0,0,.28)'); return; }
  disc(ctx, x, y, 11, 11, 'rgba(0,0,0,.34)'); softGlow(x, y, 26, '#ffe45c', .5); drawStar(x, y - easeOut(k) * 16 + Math.sin(t * 3) * .8, 7 * (k > .8 ? (1 - k) / .2 : 1) + easeOut(Math.min(1, k * 3)) * 3 * (k > .8 ? 0 : 1), 0, GOLD_STAR);
  if (!w) { ctx.strokeStyle = 'rgba(220,240,255,.55)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, 11, 0, TAU); ctx.stroke(); inkLine([[x - 6, y - 5], [x - 3, y - 8]], 1.2, '#ffffff'); } else for (let i = 0; i < 8; i++) fourPoint(x + Math.cos(i * TAU / 8 + k * 2) * (10 + k * 22), y - easeOut(k) * 16 + Math.sin(i * TAU / 8 + k * 2) * (10 + k * 22), 3 * (1 - k), '#ffe9a0');
}
const shuffled = a => { const c = a.slice(); for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c; };

Object.assign(ROOM_ART, {
  /* five shy flowers: wake one and its neighbours change their minds too */
  blooms: { spots: [48, 80, 112, 144, 176],
    set(q) { const s = q.s; s.on = [1, 1, 1, 1, 1]; s.k = [0, 0, 0, 0, 0]; if (solvedHere(q)) return; for (const i of shuffled([0, 1, 2, 3, 4]).slice(0, 3)) this.turn(s, i); if (s.on.every(Boolean)) this.turn(s, 2); },
    turn(s, i) { for (const j of [i - 1, i, i + 1]) if (j >= 0 && j < 5) s.on[j] ^= 1; },
    press(q, p, i) { const s = q.s; if (solvedHere(q)) return; this.turn(s, i); Sound.choirNote(262 * Math.pow(2, [0, 2, 4, 7, 9][i] / 12)); if (s.on.every(Boolean)) solveRoom(q); },
    tick(q) { if (!q.s.on) this.set(q); },
    draw(q, X, F, t) {
      const s = q.s; if (!s.on) this.set(q); drawPrize(q, X + 112, F - 68, t); lampAt(X + 28, F - 64, t); lampAt(X + 166, F - 74, t);
      this.spots.forEach((c, i) => {
        const x = X + c, k = s.k[i] = approach(s.k[i], s.on[i], .09), sway = Math.sin(t * 1.4 + i) * 1.2 * k, y = F - 27 - k * 5, col = ['#ff8fb4', '#ffb45c', '#ffe45c', '#8fb0ff', '#d59bff'][i]; if (k > .1) softGlow(x + sway, y, 24, col, .6 * k);
        inPixels(x, F, -14, -46, 28, 48, 1, () => {
          inkLine([[x, F], [x - 1, F - 13], [x + sway, y]], 2.4, '#4f9a44'); poly(ctx, [[x, F - 7], [x - 9, F - 13], [x - 5, F - 5]], '#5fb052'); poly(ctx, [[x, F - 10], [x + 9, F - 16], [x + 5, F - 7]], '#468c3e'); slabOf(x - 9, F - 3, 18, 4, '#6b4a2c', '#8a6238');
          for (let j = 0; j < 8; j++) { const a = j * TAU / 8 + .2, r = .6 + k * 7.4, c = mixHex('#6f8a5c', col, k); disc(ctx, x + sway + Math.cos(a) * r, y + Math.sin(a) * r, 1.6 + k * 2.8, 2.6 + k * 1.8, j % 2 ? c : shadeHex(c, -18)); }
          if (k > .5) { disc(ctx, x + sway, y, 4.4, 4.4, '#fff0b8'); slabOf(x + sway - 2.4, y - 1.4, 1.4, 1.8, '#5a3a20'); slabOf(x + sway + 1.2, y - 1.4, 1.4, 1.8, '#5a3a20'); slabOf(x + sway - 1.2, y + 1.6, 2.6, 1, '#c8604a'); } else { poly(ctx, [[x + sway - 4, y + 5], [x + sway + 4, y + 5], [x + sway, y - 2]], '#5fb052'); }
        });
      }); spotPrompt(q, X, F - 44);
    } },

  /* the band has one rule: play back what you hear */
  drums: { spots: [64, 96, 128, 160], pitch: [131, 165, 196, 262],
    press(q, p, i) {
      const s = q.s; if (solvedHere(q)) { this.hit(s, i); return; } if (!s.mode) { this.next(s, 3); return; } if (s.mode !== 'turn') return; this.hit(s, i);
      if (s.song[s.at] !== i) { s.mode = 'wrong'; s.wait = .9; Sound.play('deny'); return; } if (++s.at === s.song.length) { if (s.song.length >= 5) { s.mode = 'done'; solveRoom(q); } else { s.mode = 'good'; s.wait = .8; Sound.play('coin'); } }
    },
    hit(s, i) { (s.hits = s.hits || [0, 0, 0, 0])[i] = 1; Sound.choirNote(this.pitch[i]); Sound.play('thump'); },
    next(s, n) { s.song = Array.from({ length: n }, (_, i) => i && Math.random() < .25 ? s.lastPick : (s.lastPick = Math.floor(Math.random() * 4))); s.mode = 'play'; s.at = 0; s.wait = .7; },
    tick(q, p, dt) {
      const s = q.s; s.hits = (s.hits || [0, 0, 0, 0]).map(v => Math.max(0, v - dt * 3.4)); if (!s.mode || s.mode === 'turn' || s.mode === 'done') return; s.wait -= dt; if (s.wait > 0) return;
      if (s.mode === 'play') { if (s.at < s.song.length) { this.hit(s, s.song[s.at++]); s.wait = .52; } else { s.mode = 'turn'; s.at = 0; } } else if (s.mode === 'good') this.next(s, s.song.length + 1); else { s.mode = 'play'; s.at = 0; s.wait = .5; }
    },
    draw(q, X, F, t) {
      const s = q.s, hits = s.hits || [0, 0, 0, 0], mine = s.mode === 'turn', C = ['#e0564a', '#f0b23a', '#5fae5a', '#4a90d8']; drawPrize(q, X + 112, F - 68, t); lampAt(X + 36, F - 64, t); lampAt(X + 166, F - 74, t);
      const beat = s.mode === 'play' && Math.max(...hits) > .6 ? 2 : 0; drawAnimal('hyena', X + 32, F - beat, 1.3, false, t, 'free', false); inkLine([[X + 41, F - 13], [X + 47, F - 17 - beat * 3]], 1.4, '#e8d6b4');
      if (s.mode) { const w = s.song.length * 9; for (let i = 0; i < s.song.length; i++) disc(ctx, X + 112 - w / 2 + 4.5 + i * 9, F - 47, 2.6, 2.6, mine || s.mode === 'good' || s.mode === 'done' ? i < s.at ? '#9dff8a' : 'rgba(255,255,255,.35)' : s.mode === 'wrong' ? '#ff6a7a' : i < s.at ? '#ffe45c' : 'rgba(255,255,255,.35)'); }
      this.spots.forEach((c, i) => { const x = X + c, h = hits[i], y = F - 20 + h * 2; if (h) softGlow(x, y, 30, C[i], h);
        inPixels(x, F, -15, -28, 30, 30, 1, () => { poly(ctx, [[x - 12, y], [x + 12, y], [x + 8, F], [x - 8, F]], '#8a5a34'); poly(ctx, [[x - 12, y], [x - 5, y], [x - 4, F], [x - 8, F]], '#a87444'); for (let j = 0; j < 4; j++) poly(ctx, [[x - 11 + j * 6, y + 4], [x - 6 + j * 5, y + 4], [x - 8 + j * 5.2, y + 11]], C[i]); disc(ctx, x, y, 12.5, 4.4, '#5a3820'); disc(ctx, x, y - .8, 11, 3.4, h > .3 ? '#ffffff' : '#f2e2c0'); disc(ctx, x, y - .8, 4, 1.4, C[i]); }); });
      if (!s.mode || mine || solvedHere(q)) { if (solvedHere(q)) s.again = true; spotPrompt(q, X, F - 28); }
    } },

  /* keep your eye on it */
  cups: { spots: [72, 112, 152],
    press(q, p, i) {
      const s = q.s; if (solvedHere(q)) return; if (!s.mode) { s.round = 0; this.deal(s); return; } if (s.mode !== 'pick') return; const cup = s.slot.indexOf(i); s.open = cup; s.mode = cup === s.star ? 'right' : 'wrong'; s.k = 0; Sound.play(cup === s.star ? 'coin' : 'deny');
    },
    deal(s) { s.slot = [0, 1, 2]; s.star = Math.floor(Math.random() * 3); s.mode = 'show'; s.k = 0; s.left = 4 + s.round * 2; },
    tick(q, p, dt) {
      const s = q.s; if (!s.mode || s.mode === 'pick' || s.mode === 'done') return; const len = { show: 1.5, mix: [.52, .4, .3][s.round], right: 1.2, wrong: 1.7 }[s.mode]; s.k += dt / len; if (s.k < 1) return; s.k = 0;
      if (s.mode === 'show' || s.mode === 'mix') { if (s.swap) { const [a, b] = s.swap; [s.slot[a], s.slot[b]] = [s.slot[b], s.slot[a]]; s.swap = null; } if (s.left-- > 0) { s.swap = shuffled([0, 1, 2]).slice(0, 2); s.mode = 'mix'; Sound.play('whoosh'); } else s.mode = 'pick'; }
      else if (s.mode === 'right') { if (++s.round === 3) { s.mode = 'done'; solveRoom(q); } else this.deal(s); } else this.deal(s);
    },
    draw(q, X, F, t) {
      const s = q.s; drawPrize(q, X + 112, F - 68, t); lampAt(X + 40, F - 62, t); lampAt(X + 166, F - 74, t); for (let i = 0; i < 3; i++) disc(ctx, X + 103 + i * 9, F - 50, 2.4, 2.4, solvedHere(q) || i < (s.round || 0) ? '#9dff8a' : 'rgba(255,255,255,.3)');
      drawAnimal('monkey', X + 194, F, 1.35, true, s.mode === 'mix' ? t * 2 : t, 'free', s.mode === 'mix'); inPixels(X, F, 46, -13, 134, 14, 1, () => { slabOf(X + 48, F - 9, 130, 9, '#7a5230', '#9c7044'); disc(ctx, X + 178, F - 4.5, 3, 4.6, '#c79a62'); disc(ctx, X + 178, F - 4.5, 1.4, 2.4, '#9c7044'); });
      const cups = [0, 1, 2].map(c => { let x = this.spots[(s.slot || [0, 1, 2])[c]], y = 0, front = 0; if (s.swap && s.swap.includes(c)) { const [a, b] = s.swap, o = c === a ? b : a, k = easeInOut(clamp(s.k, 0, 1)); front = c === a ? 1 : -1; x = lerp(x, this.spots[s.slot[o]], k); y = Math.sin(k * Math.PI) * (c === a ? 0 : 9); } return { c, x, y, front }; }).sort((a, b) => a.front - b.front);
      for (const { c, x: cx, y: up } of cups) {
        const x = X + cx, up2 = s.mode === 'show' && c === s.star ? Math.sin(clamp(s.k * 1.15, 0, 1) * Math.PI) * 17 : (s.mode === 'right' || s.mode === 'wrong') && (c === s.open || c === s.star && s.k > .35) ? Math.sin(clamp(s.k * 1.1, 0, 1) * Math.PI) * 17 : 0, y = F - 9 - up;
        if (up2 > 1 && c === s.star) { softGlow(x, y - 6, 20, '#ffe45c', .7); drawStar(x, y - 6, 5.4, 0, GOLD_STAR); }
        inPixels(x, y - up2, -15, -24, 30, 25, 1, () => { ctx.fillStyle = '#c9905a'; ctx.beginPath(); ctx.moveTo(x - 9, y - up2 - 11); ctx.quadraticCurveTo(x - 8, y - up2 - 20, x, y - up2 - 21); ctx.quadraticCurveTo(x + 8, y - up2 - 20, x + 9, y - up2 - 11); ctx.fill(); disc(ctx, x - 4, y - up2 - 15, 1.6, 3, '#e8b988'); poly(ctx, [[x - 11, y - up2 - 12], [x + 11, y - up2 - 12], [x + 9, y - up2], [x - 9, y - up2]], '#6b4527'); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) slabOf(x - 9 + i * 4 + j % 2 * 2, y - up2 - 11 + j * 3.6, 1.6, 1.6, '#8a5e38'); });
      }
      if (!s.mode || s.mode === 'pick') spotPrompt(q, X, F - 36);
    } },

  /* a beam of cold light, four mirrors, and a crystal that would like some */
  mirrors: { spots: [58, 90, 134, 166], at4: [[58, 62], [58, 26], [150, 26], [150, 62]],
    want: [1, 1, 0, 0],                                      // 1 leans like \\, 0 like /
    set(q) { const s = q.s; s.m = solvedHere(q) ? this.want.slice() : [0, 1, 1, 1]; s.a = s.m.map(v => v ? 1 : 0); if (!solvedHere(q)) { if (Math.random() < .5) { s.m[0] = 1; s.m[1] = 0; } s.a = s.m.slice(); } },
    press(q, p, i) { const s = q.s; if (solvedHere(q)) return; s.m[i] ^= 1; const mate = [2, 3, 1, 0][i]; if (i > 1) s.m[mate] ^= 1; Sound.play('tick'); if (this.beam(s).lit) solveRoom(q); },      // the two on the right are geared to one on the left
    tick(q) { if (!q.s.m) this.set(q); },
    beam(s) {
      let x = 6, y = 62, dx = 1, dy = 0; const pts = [[x, y]]; let lit = false;
      for (let n = 0; n < 9; n++) {
        let hit = -1, d = 999; this.at4.forEach(([mx, my], i) => { const k = dx ? (my === y ? (mx - x) * dx : -1) : mx === x ? (my - y) * -dy : -1; if (k > 1 && k < d) { d = k; hit = i; } });      // y counts up from the floor
        if (hit < 0) { if (dx > 0 && y === 62) { pts.push([204, y]); lit = pts.length > 5; } else pts.push(dx ? [dx > 0 ? 222 : 2, y] : [x, dy > 0 ? 2 : 78]); break; }
        [x, y] = this.at4[hit]; pts.push([x, y]); const back = s.m[hit]; [dx, dy] = back ? [dy, dx] : [-dy, -dx];
      }
      return { pts, lit };
    },
    draw(q, X, F, t) {
      const s = q.s; if (!s.m) this.set(q); s.a = s.a.map((v, i) => approach(v, s.m[i], .12)); const { pts, lit } = this.beam(s), P = pts.map(([x, y]) => [X + x, F - y]);
      drawPrize(q, X + 104, F - 66, t); inPixels(X, F, 0, -72, 14, 22, 1, () => { slabOf(X, F - 69, 8, 14, '#5a7fa8', '#8fb4d8'); slabOf(X + 7, F - 65, 4, 6, '#d8f0ff'); });
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineJoin = 'round'; for (const [w, c] of [[7, 'rgba(110,220,255,.16)'], [3.4, 'rgba(150,235,255,.4)'], [1.4, 'rgba(240,255,255,.95)']]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); P.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.stroke(); } ctx.restore();
      const cx = X + 206, cy = F - 62; softGlow(cx, cy, 30, '#8fe8ff', lit ? 1 : .22); inPixels(cx, cy, -10, -16, 20, 32, 1, () => { poly(ctx, [[cx, cy - 13], [cx + 7, cy - 3], [cx + 4, cy + 11], [cx - 4, cy + 11], [cx - 7, cy - 3]], lit ? '#c9f6ff' : '#4f7ea8'); poly(ctx, [[cx, cy - 13], [cx - 7, cy - 3], [cx - 4, cy + 11], [cx - 1, cy - 2]], lit ? '#ffffff' : '#6d9cc4'); });
      this.at4.forEach(([mx, my], i) => { const x = X + mx, y = F - my, a = lerp(-Math.PI / 4, Math.PI / 4, s.a[i]), c = Math.cos(a) * 11, n = Math.sin(a) * 11; inkLine([[x, y], [x, y > F - 40 ? F - 10 : y - 18]], 1.4, '#38506e'); inkLine([[x - c, y - n], [x + c, y + n]], 4.4, '#2c4260'); inkLine([[x - c, y - n], [x + c, y + n]], 2.2, '#d8f4ff'); disc(ctx, x, y, 2, 2, '#ffcf4d'); });
      this.spots.forEach((c, i) => { const x = X + c, [mx, my] = this.at4[i]; inkLine([[x, F - 12], [X + mx, F - 14]], 1, 'rgba(20,34,54,.6)'); inPixels(x, F, -7, -17, 14, 18, 1, () => { slabOf(x - 4, F - 6, 8, 6, '#5a6f8c', '#8aa4c4'); inkLine([[x, F - 5], [x + (s.a[i] - .5) * 9, F - 14]], 2, '#c9a368'); disc(ctx, x + (s.a[i] - .5) * 9, F - 14, 2.2, 2.2, '#e0564a'); }); for (let k = 0; k <= i; k++) slabOf(x - i * 1.5 + k * 3 - .7, F - 2.6, 1.6, 1.6, '#ffffff'); for (let k = 0; k <= i; k++) slabOf(X + mx - i * 1.5 + k * 3 - .7, F - my + (my > 40 ? -17 : 12), 1.6, 1.6, '#ffffff'); });
      spotPrompt(q, X, F - 20);
    } },

  /* the answer has been on the wall for three thousand years */
  dials: { spots: [70, 98, 126, 154],
    set(q) { const s = q.s; s.want = shuffled([1, 2, 3, 4, 5]).slice(0, 4); s.d = solvedHere(q) ? s.want.slice() : [1, 1, 1, 1]; if (!solvedHere(q) && s.want.every(v => v === 1)) s.want[0] = 3; s.spin = [0, 0, 0, 0]; const all = []; s.want.forEach((n, k) => { for (let i = 0; i < n; i++) all.push(k); }); s.wall = shuffled(all); },
    press(q, p, i) { const s = q.s; if (solvedHere(q)) return; s.d[i] = s.d[i] % 5 + 1; s.spin[i] = 1; Sound.play('tick'); if (s.d.every((v, k) => v === s.want[k])) solveRoom(q); },
    tick(q, p, dt) { const s = q.s; if (!s.d) this.set(q); s.spin = s.spin.map(v => Math.max(0, v - dt * 5)); },
    glyph(k, x, y, c) {
      if (k === 0) { disc(ctx, x, y, 3, 3, c); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; inkLine([[x + Math.cos(a) * 4, y + Math.sin(a) * 4], [x + Math.cos(a) * 6, y + Math.sin(a) * 6]], 1, c); } }
      else if (k === 1) { poly(ctx, [[x - 6, y - 1], [x - 3, y - 5], [x, y - 4], [x + 1, y], [x + 6, y + 3], [x - 1, y + 3]], c); inkLine([[x - 1, y + 3], [x - 1, y + 6]], 1.1, c); inkLine([[x + 1.4, y + 3], [x + 1.4, y + 6]], 1.1, c); }
      else if (k === 2) { inkLine([[x - 6, y + 4], [x - 3, y], [x, y + 4], [x + 3, y], [x + 5, y - 4]], 1.8, c); disc(ctx, x + 5, y - 5, 1.8, 1.4, c); }
      else { inkLine([[x, y + 6], [x, y - 2]], 1.6, c); for (const d of [-1, 1]) for (const h of [0, 1]) inkLine([[x, y - 3], [x + d * 3, y - 5 + h * 2], [x + d * 6, y - 2 + h * 3]], 1.3, c); }
    },
    draw(q, X, F, t) {
      const s = q.s; if (!s.d) this.set(q); lampAt(X + 170, F - 74, t);
      inPixels(X, F, 34, -80, 128, 40, 1, () => { slabOf(X + 38, F - 77, 120, 34, '#8a6a42', '#a8844f'); slabOf(X + 41, F - 73, 114, 27, '#d8ba84'); });
      const per = Math.ceil(s.wall.length / 2); s.wall.forEach((k, i) => this.glyph(k, X + 41 + (i % per + .5) * 114 / per + (i >= per ? 2 : -2), F - 66 + Math.floor(i / per) * 13, ['#b5482e', '#2f5f8a', '#3f7a3a', '#7a4a1c'][k]));
      drawPrize(q, X + 20, F - 60, t);
      this.spots.forEach((c, i) => { const x = X + c, right = solvedHere(q), k = s.spin[i]; inPixels(x, F, -12, -36, 24, 38, 1, () => { slabOf(x - 10, F - 32, 20, 32, '#a3834f', '#cbab72'); slabOf(x - 10, F - 3, 20, 3, '#7e6238'); slabOf(x - 8, F - 14, 16, 9, right ? '#3f6a3a' : '#4a3620'); }); ctx.save(); ctx.translate(0, k * 2); this.glyph(i, x, F - 22, '#4a3018'); ctx.restore(); for (let j = 0; j < s.d[i]; j++) slabOf(x - s.d[i] * 1.5 + j * 3, F - 11 - k, 2, 4, right ? '#b8ff9a' : '#ffe08a'); });
      spotPrompt(q, X, F - 34);
    } }
});
