/* ---------------------------------------------------------------------
   02  SOUND EFFECTS  -  layered: body, texture and tail, with a little
   room echo, small pitch changes so repeats never sound identical.
   --------------------------------------------------------------------- */
Object.assign(Sound, {
  last: {}, combo: 0, comboAt: 0, room: null,
  roomFor(out) {                                                   // one shared short echo
    if (this.room && this.room.ac === this.ac) return this.room.node;
    const ac = this.ac, send = ac.createGain(), delay = ac.createDelay(1), back = ac.createGain(), damp = ac.createBiquadFilter(), wet = ac.createGain();
    delay.delayTime.value = .11; back.gain.value = .34; damp.type = 'lowpass'; damp.frequency.value = 2400; wet.gain.value = .45;
    send.connect(delay); delay.connect(damp); damp.connect(back); back.connect(delay); damp.connect(wet); wet.connect(out);
    this.room = { ac, node: send };
    return send;
  },
  /* a pitched layer: from -> to over dur */
  zap(from, to, dur, type, vol, at, o) {
    const ac = this.ac, t = ac.currentTime + (at || 0), osc = ac.createOscillator(), g = ac.createGain();
    o = o || {};
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
    g.gain.setValueAtTime(.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + (o.attack || .004));
    g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    if (o.wobble) { const l = ac.createOscillator(), d = ac.createGain(); l.frequency.value = o.wobble; d.gain.value = from * .08; l.connect(d); d.connect(osc.frequency); l.start(t); l.stop(t + dur); }
    osc.connect(g); g.connect(this.sfxGain);
    if (o.echo) g.connect(this.roomFor(this.sfxGain));
    osc.start(t); osc.stop(t + dur + .02);
  },
  /* a noise layer through a filter that sweeps */
  hiss(kind, from, to, dur, vol, at, o) {
    const ac = this.ac, t = ac.currentTime + (at || 0), src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    o = o || {};
    src.buffer = this.noiseBuf; src.loop = true;
    f.type = kind; f.Q.value = o.q || .8;
    f.frequency.setValueAtTime(from, t);
    f.frequency.exponentialRampToValueAtTime(Math.max(40, to), t + dur);
    g.gain.setValueAtTime(.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + (o.attack || .003));
    g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    src.connect(f); f.connect(g); g.connect(this.sfxGain);
    if (o.echo) g.connect(this.roomFor(this.sfxGain));
    src.start(t, Math.random() * .5); src.stop(t + dur + .02);
  },
  play(name) {
    if (!this.ac || this.ac.state !== 'running') return;
    if (name === 'logo') { this.playLogo(); return; }
    if (name.startsWith('cry:')) { this.cry(name.slice(4), .6, 1.2); return; }
    const fx = SFX[name], now = this.ac.currentTime;
    if (!fx || now - (this.last[name] === undefined ? -1 : this.last[name]) < .035) return;   // no stacking the same hit
    this.last[name] = now;
    fx(this, .95 + Math.random() * .1, now);
  }
});

const chime = (s, notes, gap, vol, type, len) => notes.forEach((f, i) => {
  s.zap(f, f, len, type, vol, i * gap, { echo: true });
  s.zap(f * 2.01, f * 2.01, len * .5, 'sine', vol * .35, i * gap);
});

const SFX = {
  jump: (s, v) => { s.zap(210 * v, 520 * v, .13, 'square', .075); s.zap(420 * v, 1040 * v, .1, 'triangle', .07); s.hiss('highpass', 1800, 4000, .07, .05); },
  land: (s, v) => { s.zap(150 * v, 55, .09, 'sine', .22); s.hiss('lowpass', 900 * v, 200, .08, .12); },
  flap: (s, v) => { s.hiss('bandpass', 500 * v, 1900, .13, .3, 0, { attack: .03 }); s.hiss('lowpass', 900, 300, .1, .12, .03); },
  stomp: (s, v) => { s.zap(380 * v, 70, .16, 'square', .14); s.zap(120, 45, .18, 'sine', .3); s.hiss('lowpass', 2600, 300, .11, .22); },
  coin: (s, v, now) => {                                              // coins in a row climb the scale
    s.combo = now - s.comboAt < 1.2 ? Math.min(s.combo + 1, 8) : 0; s.comboAt = now;
    const up = Math.pow(2, [0, 2, 4, 5, 7, 9, 11, 12, 14][s.combo] / 12);
    s.zap(988 * up, 988 * up, .07, 'square', .07); s.zap(1319 * up, 1319 * up, .24, 'square', .065, .06, { echo: true });
    s.zap(2637 * up, 2637 * up, .18, 'sine', .05, .06);
  },
  relic: s => { chime(s, [523, 784, 1047, 1568, 2093], .09, .1, 'triangle', .5); s.hiss('highpass', 5000, 9000, .7, .05, .1, { attack: .2 }); },
  star: s => { chime(s, [659, 831, 988, 1319, 1661], .065, .11, 'triangle', .3); s.hiss('highpass', 6000, 9000, .4, .04, .1, { attack: .1 }); },
  heart: s => chime(s, [523, 659, 784, 1047], .08, .11, 'sine', .35),
  buy: s => { s.hiss('highpass', 4000, 7000, .05, .14); chime(s, [1175, 1568, 2349], .07, .08, 'square', .22); },
  power: s => { s.zap(220, 880, .45, 'sawtooth', .06, 0, { wobble: 22 }); s.zap(440, 1760, .45, 'triangle', .1, 0, { echo: true }); s.hiss('bandpass', 600, 5000, .45, .08, 0, { attack: .2 }); },
  hurt: (s, v) => { s.zap(520 * v, 110, .26, 'sawtooth', .14, 0, { wobble: 30 }); s.zap(130, 50, .22, 'square', .1); s.hiss('lowpass', 3000, 400, .14, .2); },
  possess: s => { s.hiss('bandpass', 300, 4200, .45, .14, 0, { attack: .3, echo: true }); [330, 415, 523, 659, 831, 988].forEach((f, i) => s.zap(f, f * 1.5, .28, 'triangle', .09, i * .045, { echo: true })); },
  release: s => { s.hiss('bandpass', 3200, 300, .3, .12); [784, 587, 392].forEach((f, i) => s.zap(f, f * .7, .2, 'triangle', .09, i * .055, { echo: true })); },
  shoot: (s, v) => { s.zap(1100 * v, 180, .12, 'square', .08); s.hiss('highpass', 3500, 1200, .08, .14); },
  punch: (s, v) => { s.hiss('lowpass', 2200, 250, .13, .42); s.zap(190 * v, 45, .17, 'sine', .34); s.zap(420, 90, .07, 'square', .08); },
  slash: (s, v) => { s.hiss('bandpass', 900 * v, 6000, .1, .4, 0, { q: 2.5 }); s.hiss('highpass', 6000, 2500, .16, .18, .07); s.zap(1500 * v, 300, .12, 'sawtooth', .05, .02); },
  thump: (s, v) => { s.zap(130 * v, 38, .26, 'sine', .42); s.hiss('lowpass', 700, 120, .22, .34); },
  whoosh: (s, v) => { s.hiss('bandpass', 250 * v, 3200, .26, .34, 0, { q: 1.4, attack: .1 }); },
  dash: (s, v) => { s.hiss('bandpass', 700, 5200 * v, .3, .34, 0, { q: 1.2 }); s.zap(180, 720, .25, 'sawtooth', .05); },
  magic: s => { [660, 988, 1320, 1760].forEach((f, i) => s.zap(f, f * 1.25, .3, 'sine', .075, i * .04, { echo: true, wobble: 14 })); },
  roar: (s, v) => {
    s.zap(150 * v, 62, .75, 'sawtooth', .17, 0, { wobble: 26, attack: .06 });
    s.zap(101 * v, 44, .8, 'square', .11, 0, { wobble: 19, attack: .08 });
    s.hiss('bandpass', 700, 240, .7, .42, 0, { attack: .1, echo: true });
  },
  break: (s, v) => { s.hiss('lowpass', 4200 * v, 300, .22, .4); for (let i = 0; i < 4; i++) s.zap((300 + Math.random() * 500) * v, 90, .07, 'square', .06, .02 + i * .035); },
  splash: (s, v) => { s.hiss('lowpass', 5000, 600, .3, .24); s.hiss('bandpass', 900 * v, 2600, .2, .16, .05, { q: 3 }); [520, 760, 640].forEach((f, i) => s.zap(f * v, f * 1.7, .06, 'sine', .08, .1 + i * .05)); },
  spring: (s, v) => { s.zap(160 * v, 940, .3, 'triangle', .2, 0, { wobble: 28 }); s.zap(320, 1400, .22, 'square', .04); },
  switch: s => { s.hiss('highpass', 3000, 3000, .03, .2); s.zap(440, 440, .08, 'square', .09); s.zap(880, 880, .2, 'square', .09, .09, { echo: true }); },
  portal: s => { s.hiss('bandpass', 200, 3000, .7, .16, 0, { attack: .35, echo: true }); chime(s, [262, 392, 523, 659, 784, 1047], .075, .085, 'sine', .45); },
  bosshit: (s, v) => { s.hiss('lowpass', 4000, 250, .22, .42, 0, { echo: true }); s.zap(330 * v, 55, .3, 'sawtooth', .17); s.zap(110, 35, .34, 'sine', .4); s.zap(1400 * v, 700, .09, 'square', .06); },
  bossdown: s => { s.hiss('lowpass', 3000, 80, 1.3, .4, 0, { echo: true }); s.zap(220, 30, 1.2, 'sawtooth', .14, 0, { wobble: 11 }); chime(s, [392, 523, 659, 784], .13, .1, 'triangle', .6); },
  slam: (s, v) => { s.zap(95 * v, 28, .55, 'sine', .5); s.hiss('lowpass', 1500, 70, .5, .48, 0, { echo: true }); s.zap(70, 30, .3, 'square', .12); },
  warn: s => [0, .2].forEach(at => { s.zap(740, 740, .13, 'square', .08, at); s.zap(1108, 1108, .13, 'square', .045, at); }),
  win: s => { chime(s, [523, 659, 784, 1047], .11, .12, 'square', .22); [523, 659, 784, 1047].forEach(f => s.zap(f, f, .9, 'triangle', .085, .5, { echo: true })); },
  lose: s => { [392, 370, 311, 262].forEach((f, i) => s.zap(f, f * .96, .34, 'triangle', .16, i * .2, { echo: true })); s.zap(131, 90, 1.1, 'sawtooth', .07, .8); },
  click: (s, v) => { s.zap(720 * v, 980, .06, 'square', .06); s.zap(1440, 1960, .04, 'sine', .05); },
  tick: (s, v) => s.zap(1300 * v, 900, .03, 'square', .04),
  deny: s => { [0, .09].forEach(at => s.zap(170, 120, .09, 'square', .1, at)); }
};
