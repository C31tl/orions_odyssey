/* =====================================================================
   VOICES OF THE WORLD  -  every animal's own call, the arrival of a boss,
   footsteps that know what they are treading on, and the air of each place.
   ===================================================================== */
Object.assign(Sound, {
  /* one breath of a voice: a pitch that moves through several points, through a throat (filter) that opens and closes */
  breath(points, dur, type, vol, at, o) {
    o = o || {}; const ac = this.ac, t = ac.currentTime + (at || 0), osc = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
    osc.type = type; osc.frequency.setValueAtTime(points[0], t); points.forEach((p, i) => { if (i) osc.frequency.exponentialRampToValueAtTime(Math.max(20, p), t + dur * i / (points.length - 1)); });
    f.type = o.band ? 'bandpass' : 'lowpass'; f.Q.value = o.q || 1.2; const c = o.throat || [points[0] * 3, points[0] * 7, points[0] * 3]; f.frequency.setValueAtTime(c[0], t); c.forEach((p, i) => { if (i) f.frequency.exponentialRampToValueAtTime(p, t + dur * i / (c.length - 1)); });
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + (o.attack || .02)); g.gain.setValueAtTime(vol, t + dur * .55); g.gain.exponentialRampToValueAtTime(.0006, t + dur);
    if (o.shake) { const l = ac.createOscillator(), d = ac.createGain(); l.frequency.value = o.shake; d.gain.value = points[0] * (o.depth || .09); l.connect(d); d.connect(osc.frequency); l.start(t); l.stop(t + dur); }
    osc.connect(f); f.connect(g); g.connect(this.sfxGain); if (o.hall) { const s = ac.createGain(); s.gain.value = o.hall; g.connect(s); s.connect(this.hallOf('world', 2.6, this.sfxGain, 1)); }
    osc.start(t); osc.stop(t + dur + .03);
  },
  /* pitch: 1 is life size, .5 is a boss */
  cry(kind, pitch = 1, vol = 1) {
    if (!this.ac || this.ac.state !== 'running') return; const c = CRIES[kind] || CRIES.lion, hall = pitch < .8 ? .5 : .12, slow = pitch < .8 ? 1.5 : 1;
    c({ say: (pts, dur, type, v, at, o) => this.breath(pts.map(p => p * pitch), dur * slow, type, v * vol, (at || 0) * slow, Object.assign({ hall }, o, o && o.throat ? { throat: o.throat.map(p => p * Math.sqrt(pitch)) } : {})), air: (kindOf, a, b, dur, v, at, q) => this.hiss(kindOf, a * Math.sqrt(pitch), b * Math.sqrt(pitch), dur * slow, v * vol, (at || 0) * slow, { attack: .02, q, echo: pitch < .8 }) });
    if (pitch < .8) { this.breath([64, 46, 34], .9, 'sawtooth', .16 * vol, 0, { shake: 21, depth: .2, throat: [160, 420, 120], hall: .5 }); this.hiss('lowpass', 700, 160, .8, .24 * vol, 0, { attack: .06 }); }      // the shadow underneath the voice
  },
  /* the way in: the ground gives it away, then it is there, then it speaks */
  arrival(boss, dur) {
    if (!this.ac || this.ac.state !== 'running') return; const ac = this.ac, t0 = ac.currentTime, long = dur > 1.6, land = long ? 1.05 : .32, out = this.sfxGain, hall = this.hallOf('world', 2.6, out, 1), king = boss.king, b = G.biomeIndex;
    const boom = (t, v, low) => { this.thud(120, low || 30, .7, .5 * v, t, out); this.thud(120, low || 30, .5, .3 * v, t, hall); this.grit('lowpass', 900, .3, .34 * v, t, out); this.grit('lowpass', 1500, .4, .2 * v, t, hall); };
    if (long) { [.12, .46, .78].forEach((at, i) => boom(t0 + at, .34 + i * .2, 38 - i * 3)); this.hiss('bandpass', 220, 2600, .95, .16, .06, { attack: .8, q: 1.2 }); this.breath([48, 58, 92], 1, 'sawtooth', .10, .02, { attack: .8, throat: [120, 300, 1200], hall: .4 }); }
    boom(t0 + land, 1.15, 24);
    const mark = [() => { for (let i = 0; i < 9; i++) this.grit('highpass', 2400 + i * 200, .09, .06, t0 + land + .05 + i * .045, out); },                         // leaves and earth
      () => { for (let i = 0; i < 6; i++) this.thud(150 - i * 8, 70, .2, .26, t0 + land + .1 + i * .07, out); },                                                       // a roll on the war drums
      () => { [0, .06, .15].forEach(d => { this.grit('bandpass', 700, .12, .3, t0 + land + d, out, 3); this.thud(320, 120, .1, .14, t0 + land + d, out, 'square'); }); },   // timber splitting
      () => { for (let i = 0; i < 12; i++) this.thud(2100 + hash2(i, 3) * 2600, 1900 + hash2(i, 3) * 2400, .22, .035, t0 + land + .03 + i * .04, i % 2 ? hall : out); },    // ice falling in splinters
      () => { this.hiss('highpass', 5200, 1800, .8, .16, land, { attack: .05 }); this.hiss('bandpass', 900, 300, .6, .14, land + .05); }][b];                              // sand pouring off its back
    if (mark) mark(); this.cry(boss.kind, king ? .44 : .55, king ? 1.5 : 1.25);
    setTimeout(() => this.cry(boss.kind, king ? .44 : .55, king ? 1.6 : 1.3), (land + .12) * 1000);
    const s = SONGS[(king ? 'king' : 'guard') + b], at = t0 + land + (long ? .5 : .3), horn = (d, o, when, len, v) => this.voice(this.pitch(s, d, o), when, len, VOICES.horn, v, out);
    if (king && long) { [[0, 0], [4, .14], [7, .28]].forEach(([d, w]) => { horn(d, 0, at + w, .8 - w, .12); horn(d, -1, at + w, .8 - w, .10); this.voice(this.pitch(s, d, 0), at + w, .9, VOICES.choir, .06, hall); }); }
    else for (const d of [0, 1, 4]) { horn(d, -1, at, long ? .75 : .45, .09); this.voice(this.pitch(s, d, 0), at, .6, VOICES.choir, .05, hall); }
    this.hiss('highpass', 600, 7000, long ? .55 : .3, .12, dur - (long ? .6 : .32), { attack: long ? .5 : .28 });                                                                    // the breath before the first bar
  }
});

const CRIES = {
  lion:      s => { s.say([150, 190, 120, 78], .95, 'sawtooth', .20, 0, { shake: 27, depth: .16, attack: .07, throat: [380, 1300, 420] }); s.air('bandpass', 800, 260, .85, .28, 0, 1); },
  cheetah:   s => { [0, .13, .26].forEach(a => s.say([900, 1500, 1050], .1, 'triangle', .12, a)); s.say([170, 210, 130], .4, 'sawtooth', .11, .36, { shake: 34, depth: .2, throat: [420, 1200, 500] }); },
  lynx:      s => { s.say([420, 640, 520, 300], .5, 'sawtooth', .11, 0, { shake: 12, throat: [900, 2300, 900] }); s.air('highpass', 3200, 5200, .3, .08, .28); },
  wolf:      s => { s.say([260, 430, 520, 510, 470, 300], 1.1, 'triangle', .24, 0, { shake: 5.5, depth: .02, attack: .1, throat: [700, 1700, 900] }); s.say([262, 434, 526, 512, 470, 296], 1.1, 'sawtooth', .035, 0, { throat: [500, 1200, 600] }); },
  fox:       s => [0, .2].forEach(a => s.say([720, 1050, 560], .13, 'sawtooth', .13, a, { throat: [1400, 2800, 1100] })),
  hyena:     s => [0, .12, .23, .33, .42, .5].forEach((a, i) => s.say([520 + i * 46, 860 + i * 40, 560], .1, 'sawtooth', .12, a, { throat: [1200, 2400, 1200] })),
  elephant:  s => { s.say([330, 620, 760, 700, 420], .85, 'sawtooth', .13, 0, { shake: 38, depth: .06, throat: [900, 3000, 1300] }); s.say([334, 628, 770, 706, 424], .85, 'square', .05, 0, { shake: 38, depth: .06 }); s.air('bandpass', 1300, 2600, .6, .09, .05); },
  giraffe:   s => { s.say([112, 128, 104], .7, 'triangle', .24, 0, { attack: .12 }); s.air('lowpass', 900, 400, .45, .12, .1); },
  stag:      s => { s.say([230, 420, 460, 300], .9, 'sawtooth', .16, 0, { shake: 9, depth: .05, attack: .08, throat: [600, 1700, 800] }); s.air('bandpass', 900, 500, .5, .12, .1); },
  rhino:     s => { s.air('lowpass', 700, 260, .35, .4, 0); s.say([92, 120, 80], .6, 'sawtooth', .24, .2, { shake: 20, depth: .2, throat: [260, 700, 300] }); },
  panther:   s => { s.say([210, 330, 170, 96], .8, 'sawtooth', .18, 0, { shake: 30, depth: .2, throat: [420, 1500, 420] }); s.air('highpass', 2600, 4200, .35, .1, .3); },
  snowleopard: s => { s.say([360, 560, 420, 230], .6, 'sawtooth', .13, 0, { shake: 15, throat: [800, 2100, 800] }); s.air('highpass', 3000, 5600, .4, .1, .2); },
  crocodile: s => { s.say([70, 88, 60], .9, 'sawtooth', .25, 0, { shake: 32, depth: .3, throat: [220, 520, 240] }); s.air('lowpass', 500, 200, .8, .3, 0); },
  rabbit:    s => { [0, .11].forEach(a => s.say([1250, 1700, 1300], .08, 'triangle', .13, a)); s.say([150, 70], .1, 'sine', .3, .26); s.say([150, 70], .1, 'sine', .3, .38); },
  squirrel:  s => [0, .07, .14, .24, .31].forEach((a, i) => s.say([1500 - i * 60, 2300, 1400], .05, 'triangle', .13, a)),
  bird:      s => [[0, 2100, 2900], [.12, 2500, 3300], [.24, 2900, 2300], [.4, 2300, 3500]].forEach(([a, p, q]) => s.say([p, q, p], .1, 'sine', .15, a)),
  hawk:      s => { s.say([2600, 3000, 2500, 1700], .7, 'sawtooth', .07, 0, { shake: 31, depth: .035, throat: [4200, 6200, 3200] }); s.say([2610, 3010, 2510, 1710], .7, 'sine', .08, 0); },
  owl:       s => [[0, .16], [.3, .12], [.46, .5]].forEach(([a, d]) => s.say([400, 440, 370], d, 'sine', .26, a, { attack: .04, throat: [700, 900, 600] })),
  bat:       s => [0, .05, .1, .19, .24].forEach(a => s.say([4200, 5600, 3800], .035, 'sine', .11, a)),
  bear:      s => { s.say([120, 150, 104, 72], .85, 'sawtooth', .22, 0, { shake: 23, depth: .2, attack: .05, throat: [300, 900, 320] }); s.air('bandpass', 500, 220, .8, .3, 0, 1.2); },
  polarbear: s => { s.say([134, 172, 118, 80], .8, 'sawtooth', .21, 0, { shake: 25, depth: .18, throat: [340, 1050, 360] }); s.air('bandpass', 700, 300, .75, .28, 0, 1.1); },
  gorilla:   s => { [0, .1, .2, .3, .4].forEach(a => { s.say([170, 90], .09, 'sine', .34, a); s.air('lowpass', 900, 300, .06, .2, a); }); s.say([170, 210, 130], .4, 'sawtooth', .15, .52, { shake: 26, depth: .2, throat: [420, 1100, 400] }); },
  monkey:    s => [[0, 480, 620], [.15, 500, 660], [.3, 700, 1250], [.45, 820, 1500]].forEach(([a, p, q]) => s.say([p, q, p * .9], .12, 'sawtooth', .12, a, { throat: [900, 2200, 900] })),
  penguin:   s => [0, .22].forEach(a => s.say([300, 380, 290], .19, 'sawtooth', .16, a, { shake: 44, depth: .16, throat: [900, 1700, 800] })),
  seal:      s => [0, .2, .38].forEach(a => s.say([360, 430, 250], .15, 'sawtooth', .15, a, { shake: 30, depth: .1, throat: [800, 1500, 600] })),
  albatross: s => { s.say([620, 980, 760], .3, 'sawtooth', .1, 0, { shake: 26, depth: .1, throat: [1500, 2800, 1700] }); s.say([700, 1080, 640], .42, 'sawtooth', .1, .28, { shake: 24, depth: .12, throat: [1500, 3000, 1500] }); },
  armadillo: s => { [0, .13, .22].forEach((a, i) => s.say([260 + i * 40, 190], .1, 'square', .09, a, { throat: [900, 700] })); s.air('bandpass', 1300, 700, .18, .18, .05, 2); },
  camel:     s => s.say([150, 210, 190, 120], .85, 'sawtooth', .16, 0, { shake: 17, depth: .22, throat: [500, 1000, 420] }),
  scorpion:  s => { for (let i = 0; i < 11; i++) s.air('bandpass', 3600 + (i % 3) * 700, 3000, .03, .3, i * .042 + (i > 5 ? .06 : 0), 4); s.air('highpass', 5200, 3600, .35, .1, .5); s.say([96, 72], .5, 'sawtooth', .12, 0, { shake: 30, depth: .3, throat: [260, 520, 220] }); },
  snake:     s => { s.air('highpass', 4200, 7200, .7, .22, 0); s.air('bandpass', 6200, 5200, .5, .10, .1, 2); },
  hedgehog:  s => [0, .1, .24, .34].forEach(a => s.air('bandpass', 1700, 2600, .07, .22, a, 3)),
  goldsheep: s => { s.say([470, 560, 540, 470], .6, 'sawtooth', .13, 0, { shake: 15, depth: .1, throat: [1100, 2300, 1100] }); [1568, 2093, 2637].forEach((f, i) => s.say([f, f], .3, 'sine', .06, .3 + i * .08)); }
};

/* ---------- what is underfoot ---------- */
const TREAD = {
  grass: (s, v) => { s.hiss('bandpass', 2600, 1500, .055, .11 * v, 0, { q: .7 }); s.hiss('lowpass', 420, 160, .05, .16 * v); },
  sand:  (s, v) => { s.hiss('lowpass', 1500, 500, .10, .17 * v, 0, { attack: .02 }); },
  snow:  (s, v) => { s.hiss('highpass', 2600, 4200, .06, .09 * v); s.hiss('bandpass', 900, 500, .08, .15 * v, .02); },
  ice:   (s, v) => { s.zap(1900, 1500, .04, 'triangle', .05 * v); s.hiss('highpass', 5200, 3800, .05, .07 * v); },
  stone: (s, v) => { s.hiss('bandpass', 1500, 900, .04, .22 * v, 0, { q: 2, echo: true }); s.zap(230, 130, .04, 'sine', .10 * v); },
  wood:  (s, v) => { s.zap(250, 170, .06, 'triangle', .16 * v); s.hiss('bandpass', 800, 500, .05, .18 * v, 0, { q: 2.4 }); }
};
function treadOn(p) {
  const tx = Math.floor((p.x + p.w / 2) / T), ch = tileAt(tx, Math.floor((p.y + p.h + 3) / T)), place = placeAt(p.x);
  if (p.riding || ONEWAY[ch] && G.biome.key !== 'ice') return 'wood'; if (ch === 'i') return 'ice'; if (ch === 'q') return 'sand';
  if (place && !PLACES[place.kind].sky) return ['barn', 'wreck'].includes(place.kind) ? 'wood' : ['burrow', 'hollow'].includes(place.kind) ? 'grass' : place.kind === 'icecave' ? 'ice' : 'stone';
  if (G.biome.cave === 'tomb') return 'stone'; return { grass: 'grass', savanna: 'sand', forest: 'grass', ice: 'snow', desert: 'sand' }[G.biome.key] || 'grass';
}
const HEFT = { armadillo: .9, rhino: 2.1, crocodile: 1.6, elephant: 2.2, gorilla: 1.7, bear: 1.7, polarbear: 1.8, lion: 1.3, giraffe: 1.4, camel: 1.4 };

/* ---------- the air of a place: a bed of noise, and now and then something alive in it ---------- */
const AIRS = {
  meadow:  [620, .020, s => { const f = 2300 + Math.random() * 1500; for (let i = 0; i < 2 + Math.random() * 3; i++) s.zap(f, f * (1.2 - Math.random() * .5), .07, 'sine', .022, i * .11, { echo: true }); }, 3.4],
  night:   [420, .016, s => { for (let i = 0; i < 4; i++) s.zap(4300, 4250, .03, 'sine', .014, i * .06); }, 1.1],
  plain:   [480, .024, s => { for (let i = 0; i < 9; i++) s.hiss('bandpass', 5200, 5000, .03, .016, i * .045, { q: 6 }); }, 2.8],
  woods:   [760, .020, s => { if (Math.random() < .5) { s.zap(780, 640, .12, 'sine', .026, 0, { echo: true }); s.zap(620, 540, .2, 'sine', .026, .18, { echo: true }); } else for (let i = 0; i < 5; i++) s.zap(1500, 1100, .025, 'triangle', .02, i * .07, { echo: true }); }, 4.2],
  tundra:  [900, .034, s => s.hiss('bandpass', 500, 1400, 1.8, .05, 0, { attack: .9, q: 3 }), 4.6],
  dunes:   [700, .032, s => s.hiss('bandpass', 900, 400, 1.6, .05, 0, { attack: .8, q: 2 }), 4.2],
  cavern:  [210, .030, s => { const f = 1100 + Math.random() * 700; s.zap(f, f * 1.5, .06, 'sine', .05, 0, { echo: true }); }, 2.2],
  hearth:  [260, .022, s => { for (let i = 0; i < 3; i++) s.hiss('highpass', 3600, 2400, .02, .07, i * .07 * (1 + Math.random())); }, .9],
  timber:  [340, .020, s => s.zap(120 + Math.random() * 50, 92, .4, 'sawtooth', .012, 0, { wobble: 9, attack: .1, echo: true }), 4],
  falls:   [1100, .070, s => s.zap(700 + Math.random() * 500, 1300, .06, 'sine', .02, 0, { echo: true }), 1.6]
};
function airHere() {
  if (G.screen === 'title') return 'meadow'; if (G.screen !== 'play' || !G.player || !G.biome || G.umbraFight) return null;
  const p = placeAt(G.player.x), kind = p ? p.kind : G.biome.cave; if (kind && kind !== 'sky' && !(p && PLACES[p.kind].sky)) return { barn: 'timber', wreck: 'timber', hall: 'hearth', paint: 'hearth', tomb: 'hearth', grotto: 'falls' }[kind] || 'cavern';
  if (isNight() && ['grass', 'savanna', 'forest'].includes(G.biome.key)) return 'night'; return { grass: 'meadow', savanna: 'plain', forest: 'woods', ice: 'tundra', desert: 'dunes' }[G.biome.key] || null;
}
Object.assign(Sound, {
  tickWorld() {
    const ac = this.ac, now = ac.currentTime, p = G.player;
    /* the bed */
    if (!this.air || this.air.ac !== ac) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = this.noiseBuf; s.loop = true; s.playbackRate.value = .6; f.type = 'bandpass'; f.Q.value = .6; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(this.sfxGain); s.start(); this.air = { ac, f, g, name: null, next: 0 }; }
    const A = this.air, want = G.paused ? null : airHere(), d = AIRS[want];
    if (want !== A.name) { A.name = want; A.g.gain.setTargetAtTime(d ? d[1] : 0, now, .6); if (d) A.f.frequency.setTargetAtTime(d[0], now, .5); A.next = now + 1 + Math.random() * 2; }
    if (d) { if (!A.gust || now > A.gust) { A.gust = now + 1.4 + Math.random() * 1.6; A.g.gain.setTargetAtTime(d[1] * (.6 + Math.random() * .8), now, .8); } if (now > A.next && !(G.boss && SD && SD.seen)) { A.next = now + d[3] * (.6 + Math.random() * 1.2); d[2](this); } }
    /* feet */
    if (G.screen !== 'play' || G.paused || !p || p.under || p.inWater || p.climbing) { this.walked = 0; return; }
    if (p.onGround && this.wasAir > 120) TREAD[treadOn(p)](this, Math.min(2.4, this.wasAir / 170) * (HEFT[p.form] || 1)); this.wasAir = p.onGround ? 0 : Math.max(0, p.vy);
    if (!p.onGround || p.sliding) return; const x = p.x, moved = Math.abs(x - (this.lastX === undefined ? x : this.lastX)); this.lastX = x; if (moved > 30) return;
    this.walked = (this.walked || 0) + moved; const stride = p.form ? 19 + (HEFT[p.form] || 1) * 6 : 21; if (this.walked > stride) { this.walked = 0; TREAD[treadOn(p)](this, (.5 + Math.random() * .16) * (HEFT[p.form] || 1)); }
  }
});
