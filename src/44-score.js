/* =====================================================================
   SCORE  -  a boss stage is one long piece of music. It begins as something
   heard from far off, gathers layer by layer on the way to the arena, falls
   silent when the boss steps out, then breaks open. Every guardian and king
   has its own metre, drums and band; at half strength it runs hotter.
   Written on a grid of sixteenths. '.' is a rest.
     bass: 0 root, 5 fifth, 7 octave, 2 a step above     ost: scale steps above the chord
     drums: X loud, x plain, o ghost
   ===================================================================== */
Object.assign(VOICES, {
  fiddle:  { wave: 'sawtooth', attack: .025, hold: .9, cut: 4200, vib: 6, twin: 4, level: .052 },
  chant:   { wave: 'triangle', attack: .05, hold: .95, twin: 11, vib: 4.5, level: .12, low: true },
  cello:   { wave: 'sawtooth', attack: .05, hold: .95, cut: 1050, vib: 5, twin: 5, level: .10 },
  glass:   { wave: 'sine', attack: .008, hold: .55, shimmer: true, vib: 4, level: .13 },
  oud:     { wave: 'sawtooth', attack: .003, hold: .16, cut: 1900, level: .085 },
  marimba: { wave: 'sine', attack: .002, hold: .1, shimmer: true, level: .15 },
  pizz:    { wave: 'triangle', attack: .002, hold: .1, level: .16 },
  ney:     { wave: 'square', attack: .035, hold: .9, cut: 2600, vib: 6.5, twin: 3, level: .056 },
  horn:    { wave: 'sawtooth', attack: .055, hold: .92, cut: 2100, twin: 8, low: true, level: .062 },
  choir:   { wave: 'sawtooth', attack: .12, hold: 1, cut: 900, twin: 14, vib: 4, level: .05 },
  growl:   { wave: 'sawtooth', attack: .02, hold: .8, cut: 420, twin: 16, level: .15 }
});

const phrase = (chords, mel) => ({ chords, mel: mel.split('|').map(b => b.trim().split(/\s+/)) });
function battle(bpm, key, mode, o) { return Object.assign({ bpm, key, scale: MODES[mode], score: true, drive: true, n8: 8, form: 'ABAC' }, o); }

const BATTLES = {
  /* a reel over the thorns: fiddle and hand drum */
  guard0: battle(140, 62, 'dorian', { lead: 'fiddle', ostVoice: 'pizz', bass: '0...0.7.0...5.7.', ost: '0.4.7.4.0.4.9.7.', stab: '................', kit: 'bodhran',
    drums: { k: 'X..o..x.X..o..x.', s: '..o.x.o...o.x.oo', h: 'x.xxx.xxx.xxx.xx' },
    A: phrase([0, 0, 6, 0], '4 - 4 3 4 5 4 2 | 0 - 2 4 7 - 6 4 | 3 - 3 1 3 5 6 5 | 4 2 1 2 0 - - .'),
    B: phrase([3, 3, 0, 4], '7 - 9 7 5 7 9 10 | 10 - 11 9 7 5 3 5 | 7 - 8 7 4 5 7 4 | 6 5 4 3 1 2 4 .'),
    C: phrase([2, 6, 3, 0], '9 - - 8 7 - 6 - | 8 - - 7 6 - 3 - | 7 - - 5 3 - 5 7 | 7 - 4 - 0 - 4 .') }),
  /* the hunt: talking drums, wooden bars, one voice calling and the rest answering */
  guard1: battle(116, 57, 'dorian', { lead: 'chant', leadUp: 1, ostVoice: 'marimba', ostUp: 1, bass: '0.....0...7...0.', ost: '0..7..4.7..4..7.', stab: '................', kit: 'savanna',
    drums: { k: 'X..x..x...X..x..', s: '....x.......x..o', t: '..o.x..o.x..x.oo', h: 'x.xxx.xxx.xxx.xx' },
    A: phrase([0, 0, 0, 6], '7 - - - 4 - 6 7 | . . . . 4 4 6 4 | 7 - - - 9 - 8 7 | . . 6 4 3 - 1 -'),
    B: phrase([3, 3, 0, 0], '10 - - 9 7 - 5 - | 7 - 5 - 3 - - - | 9 - - 7 6 - 4 - | 6 - 4 - 0 - - .'),
    C: phrase([5, 6, 0, 0], '12 - 9 - 12 - 14 - | 13 - 10 - 13 - 15 - | 14 - - - 11 - 9 - | 7 - - - - - . .') }),
  /* something moves between the roots: plucked strings, low cello, wood on wood */
  guard2: battle(124, 52, 'harmonic', { lead: 'cello', leadUp: 1, ostVoice: 'pizz', ostUp: 1, bass: '0.....0.0...5...', ost: '0.2.4.2.0.2.5.4.', stab: '................', kit: 'forest', echo: true,
    drums: { k: 'X.......x.x.....', s: '........X.......', h: 'x..x..x.x..x..x.', t: '..............xx' },
    A: phrase([0, 0, 3, 4], '4 - - - 5 4 2 4 | 0 - - - . . 0 2 | 3 - - - 5 - 7 5 | 4 - - 6 - - 4 .'),
    B: phrase([5, 3, 0, 4], '7 - 9 - 7 - 5 - | 5 - 7 - 5 - 3 - | 4 - 7 - 9 - 7 4 | 8 - 6 - 4 - 1 .'),
    C: phrase([3, 0, 4, 0], '10 9 7 5 10 9 7 5 | 9 7 4 2 9 7 4 2 | 8 6 4 1 8 6 4 6 | 7 - - - . . . .') }),
  /* black ice: glass running in sixteenths over a slow, deep pulse */
  guard3: battle(136, 64, 'minor', { lead: 'glass', ostVoice: 'glass', ostLevel: .42, bass: '0.......0.....0.', ost: '0427042704270497', stab: '................', kit: 'ice', echo: true,
    drums: { k: 'X.....x.X.......', s: '....X.......X..o', h: 'x.x.x.x.x.x.x.xx' },
    A: phrase([0, 5, 2, 6], '7 - - - - - 9 - | 9 - - - 7 - 5 - | 6 - - - - - 9 - | 8 - 6 - 3 - - .'),
    B: phrase([3, 0, 4, 4], '10 - - 9 7 - - - | 9 - - 7 4 - - - | 8 - 9 - 11 - 13 - | 12 - 11 - 8 - - .'),
    C: phrase([5, 6, 0, 0], '14 - 12 - 9 - 12 - | 15 - 13 - 10 - 13 - | 16 - 14 - 11 - 9 - | 7 - - - - - - .') }),
  /* the coil: goblet drum in maqsum, plucked oud, a reed that winds */
  guard4: battle(120, 62, 'sand', { lead: 'ney', ostVoice: 'oud', ostUp: -1, bass: '0.......0...0...', ost: '0..01.0.4..31.0.', stab: '................', kit: 'desert',
    drums: { k: 'X.......X.......', s: '..X...X.....X.oo', h: 'x.ox.oxox.ox.oxo' },
    A: phrase([0, 0, 1, 0], '4 - 5 4 3 4 3 1 | 2 - 1 - 0 - - . | 5 - 7 5 4 5 4 3 | 4 3 1 2 0 - - .'),
    B: phrase([3, 3, 1, 0], '7 - 8 7 5 - 4 5 | 7 8 10 8 7 - 5 - | 8 - 7 5 4 - 3 1 | 2 - 4 - 7 - - .'),
    C: phrase([6, 6, 0, 0], '10 - 9 8 10 - 8 - | 6 - 8 - 10 - 13 - | 12 11 9 8 7 8 7 5 | 4 - 1 - 0 - - .') }),

  /* King Thistlefoot: a march far too grand for a rabbit */
  king0: battle(130, 60, 'harmonic', { lead: 'horn', ostVoice: 'pizz', bass: '0...5...0...5...', ost: '..4...4...4...4.', stab: 'x.......x...x...', kit: 'march',
    drums: { k: 'X...x...X...x...', s: 'X.xxX.x.X.xxXxxx', h: '....x.......x...' },
    A: phrase([0, 4, 0, 4], '0 . 0 0 4 - 2 . | 1 . 1 1 6 - 4 . | 7 . 7 6 7 - 4 2 | 4 - 3 - 1 - . .'),
    B: phrase([3, 0, 4, 0], '10 - 9 7 5 - 7 . | 9 - 7 4 2 - 4 . | 8 - 6 4 1 - 4 6 | 7 . 4 . 7 - . .'),
    C: phrase([5, 3, 4, 4], '12 - - 11 9 - 7 - | 10 - - 9 7 - 5 - | 8 - 9 - 11 - 8 - | 13 - 11 - 8 - 6 4') }),
  /* King Aurelion: slow, vast, brass and choir over war drums */
  king1: battle(102, 57, 'minor', { lead: 'horn', leadUp: 1, ostVoice: 'cello', ostLevel: .5, bass: '0..0..0...0.0.7.', ost: '0.00.00.0.00.0.0', stab: 'x...............', kit: 'war', choir: true,
    drums: { k: 'X..x..X.....x.x.', s: '........X.......', t: 'x.xxX.xxx.xxXxXx' },
    A: phrase([0, 5, 6, 0], '7 - - - 4 - 7 - | 9 - - 7 5 - - - | 8 - - 9 10 - 8 - | 7 - - - - - . .'),
    B: phrase([3, 6, 2, 5], '10 - - 9 10 - 12 - | 8 - - 7 8 - 10 - | 9 - - 8 9 - 11 - | 12 - 11 - 9 - 7 -'),
    C: phrase([5, 6, 0, 4], '14 - - - 12 - 11 - | 13 - - - 10 - 8 - | 11 - - - 9 - 7 - | 8 - - - 6 - 4 -') }),
  /* the Bear King: half speed, dragging chains, the floor humming */
  king2: battle(84, 52, 'dread', { lead: 'organ', leadUp: 1, ostVoice: 'growl', ostUp: -1, ostLevel: .8, bass: '0.......0...0...', ost: '0...0.0.1...0...', stab: '........x.......', kit: 'chains', choir: true, echo: true,
    drums: { k: 'X.....x.X.......', s: '........X.......', h: '....x.......x...', t: '............x.xx' },
    A: phrase([0, 0, 1, 0], '0 - - - - - 2 - | 3 - - - 2 - 0 - | 4 - - - 3 - 1 - | 0 - - - - - - .'),
    B: phrase([5, 4, 1, 0], '9 - - - 7 - 5 - | 8 - - - 6 - 4 - | 8 - - - 5 - 3 - | 4 - - - 0 - - .'),
    C: phrase([3, 3, 0, 0], '10 - 10 - 9 - 7 - | 10 - 12 - 10 - 9 - | 7 - - - 4 - - - | 3 - 2 - 0 - - .') }),
  /* Emperor Waddleton: a waltz on thin ice, three beats to the bar */
  king3: battle(174, 64, 'harmonic', { n8: 6, lead: 'glass', ostVoice: 'pizz', bass: '0...........', ost: '....4...4...', stab: '....x...x...', kit: 'ice', echo: true,
    drums: { k: 'X...........', s: '....x...x...', h: 'x.o.x.o.x.o.' },
    A: phrase([0, 0, 4, 0], '7 - 9 - 11 - | 14 - 11 - 9 - | 11 - 8 - 6 - | 7 - - - . .'),
    B: phrase([3, 0, 4, 0], '10 - 12 - 14 - | 9 - 11 - 14 - | 13 - 11 - 8 - | 7 - 4 - 0 -'),
    C: phrase([5, 3, 4, 4], '16 - - 14 12 - | 14 - - 12 10 - | 13 - - 11 8 - | 11 - 10 9 8 6') }),
  /* the Scorpion King: seven beats, so it never lands where you expect */
  king4: battle(148, 58, 'sand', { n8: 7, lead: 'ney', leadUp: 1, ostVoice: 'oud', bass: '0.....0...7...', ost: '0.1.0.4.1.0.1.', stab: 'x.....x.......', kit: 'desert',
    drums: { k: 'X.....X...X...', s: '..x.x...X...xo', h: 'xoxoxoxoxoxoxo', t: '............xx' },
    A: phrase([0, 0, 1, 0], '4 5 4 2 - 1 - | 2 4 2 1 - 0 - | 5 7 5 4 - 3 - | 4 2 1 0 - - .'),
    B: phrase([3, 3, 1, 0], '7 8 7 5 - 4 - | 7 10 8 7 - 5 - | 12 10 8 7 - 5 - | 4 5 4 2 - 1 -'),
    C: phrase([6, 6, 0, 0], '13 - 10 8 - 10 - | 13 - 15 13 - 10 - | 11 9 8 7 - 4 - | 7 - - 4 - 0 -') }),

  /* Umbra: the shell, the storm, and the heart, which is Orion's own tune in the dark */
  umbra1: battle(94, 50, 'dread', { lead: 'choir', leadUp: 1, ostVoice: 'growl', ostUp: -1, ostLevel: .8, bass: '0.........0.....', ost: '0.......1.......', stab: '................', kit: 'war', choir: true, echo: true,
    drums: { k: 'X.........x.....', t: '......o.....o.xx', s: '................' },
    A: phrase([0, 1, 0, 1], '7 - - - 6 - 7 - | 8 - - - 7 - 5 - | 7 - 10 - 8 - 6 - | 5 - - - 1 - - .'),
    B: phrase([5, 4, 1, 0], '12 - - 11 9 - - - | 11 - - 8 6 - - - | 8 - 10 - 12 - 15 - | 14 - - - - - . .'),
    C: phrase([0, 1, 0, 1], '0 - - 1 0 - - - | 1 - - 3 1 - - - | 4 - - 3 1 - 0 - | 1 - - - - - . .') }),
  umbra2: battle(164, 53, 'harmonic', { lead: 'saw', leadUp: 1, ostVoice: 'pluck', ostUp: 1, ostLevel: .5, bass: '0.0.0.0.0.0.7.5.', ost: '0704070507040706', stab: 'x.....x.........', kit: 'war',
    drums: { k: 'X..xX..xX..xX.x.', s: '....X.......X..x', h: 'xxxxxxxxxxxxxxxx' },
    A: phrase([0, 0, 5, 4], '7 11 7 12 7 14 7 12 | 11 7 9 7 8 7 6 7 | 12 9 12 14 12 9 7 9 | 11 8 6 4 6 8 11 13'),
    B: phrase([3, 4, 5, 4], '10 - 14 - 17 - 14 - | 11 - 15 - 18 - 15 - | 12 - 16 - 19 - 16 14 | 15 13 11 9 8 6 4 2'),
    C: phrase([0, 5, 3, 4], '14 - - - 11 - 9 - | 12 - - - 9 - 7 - | 10 - - - 14 - 12 - | 13 - 11 - 8 - 6 4') }),
  umbra3: battle(150, 60, 'minor', { lead: 'horn', ostVoice: 'fiddle', ostLevel: .55, bass: '0..0..0.0..0..7.', ost: '0.4.2.4.7.4.2.4.', stab: 'x...............', kit: 'march', choir: true, echo: true, form: 'AABC',
    drums: { k: 'X.....x.X...x...', s: '....X..o....X.xx', t: 'x..x..x.x..x..x.' },
    A: phrase([0, 6, 5, 4], '0 - 4 - 7 - 6 4 | 6 - 10 - 13 - 12 10 | 5 - 9 - 12 - 11 9 | 8 - - - 11 - - .'),
    B: phrase([5, 6, 2, 6], '12 - - 11 12 - 14 - | 13 - - 12 13 - 15 - | 16 - 14 - 11 - 14 - | 15 - - - 13 - 17 -'),
    C: phrase([3, 4, 5, 6], '10 - 12 - 14 - - - | 11 - 13 - 15 - - - | 12 - 14 - 16 - 14 - | 17 - - - 15 - 13 11') })
};
Object.assign(SONGS, BATTLES);

/* 0..2: how near the arena is. 2: the fight. 3: the boss is at half strength. */
function battleHeat() {
  const boss = G.boss, p = G.player; if (!boss || !p) return 0;
  if (boss.state === 'dazed' || boss.gone || SD && SD.free) return .35;
  if (boss.umbra) return boss.hp <= boss.maxHp / 2 ? 3 : 2;
  if (!SD || SD.boss !== boss || !SD.seen) return clamp(p.x / Math.max(1, arenaStart()), 0, 1) * 1.7;
  return SD.rage ? 3 : 2;
}

Object.assign(Sound, {
  /* one hall for everything that needs space: short noise that dies away */
  hallOf(key, seconds, out, level) {
    this.halls = this.halls || {}; const h = this.halls[key]; if (h && h.ac === this.ac) return h.node;
    const ac = this.ac, n = Math.ceil(ac.sampleRate * seconds), buf = ac.createBuffer(2, n, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); let low = 0; for (let i = 0; i < n; i++) { const k = i / n; low += ((Math.random() * 2 - 1) - low) * (.75 - k * .55); d[i] = low * Math.pow(1 - k, 2.6); } }
    const node = ac.createConvolver(), wet = ac.createGain(); node.buffer = buf; wet.gain.value = level; node.connect(wet); wet.connect(out); this.halls[key] = { ac, node }; return node;
  },
  side(out, pan) { const ac = this.ac; if (!ac.createStereoPanner || !pan) return out; const p = ac.createStereoPanner(); p.pan.value = pan; p.connect(out); return p; },
  /* noise through a filter, placed in time and in a bus */
  grit(kind, freq, dur, vol, t, out, q) { const ac = this.ac, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = this.noiseBuf; s.loop = true; f.type = kind; f.frequency.value = freq; f.Q.value = q || .8; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0006, t + dur); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * .8); s.stop(t + dur + .02); },
  thud(from, to, dur, vol, t, out, type) { const ac = this.ac, o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + dur * .6); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0006, t + dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .02); },
  hit(part, kit, v, t, out) { const h = (KITS[kit] || KITS.march)[part] || KITS.march[part]; if (h) h(this, v * ({ h: 2.1, s: 1.3, t: 1.1 }[part] || 1), t, out); },

  stepScore(s, step, t, bus) {
    const heat = battleHeat(), len = s.n8 * 2, i = step % len, barNo = Math.floor(step / len), bar = barNo % 4, near = heat < 2;
    const part = s[near ? 'A' : s.form[Math.floor(barNo / 4) % s.form.length]], chord = part.chords[bar], six = 15 / this.pace(s), P = (d, o) => this.pitch(s, d, o), say = (d, o, dur, v, lv, out) => this.voice(P(d, o), t, dur, VOICES[v], VOICES[v].level * lv, out);
    const beat = i % 4 === 0 ? 1 : i % 2 === 0 ? .86 : .74, feel = beat * (.94 + Math.random() * .12);
    if (i === 0 && (near || s.choir)) for (const n of near ? [0, 4] : [0, 2, 4]) this.voice(P(chord + n, -1), t, six * len * 1.02, near ? { wave: 'sawtooth', attack: .5, hold: 1, cut: 300 + heat * 260, twin: 9 } : VOICES.choir, near ? .055 : .024, bus.wide);
    /* the ostinato is the first thing you hear, and never stops */
    const o = s.ost[i]; if (o !== '.') { const lv = (s.ostLevel || .62) * (near ? .6 + heat * .36 : 1.2) * feel; say(chord + +o, s.ostUp || 0, six * 1.7, s.ostVoice, lv, i % 4 < 2 ? bus.left : bus.right); }
    const D = s.drums; if (near) {
      if (heat > .45 && (i === 0 || i === 3)) this.hit('k', s.kit, (i ? .5 : .75) * Math.min(1, heat), t, bus.dry);
      if (heat > .9 && D.h && D.h[i] !== '.') this.hit('h', s.kit, .5 * feel, t, bus.dry);
      if (heat > 1.25 && s.bass[i] !== '.') this.bassNote(s, chord, s.bass[i], six, t, bus, .7);
      if (heat > .7 && barNo % 8 > 3 && i % 2 === 0) this.tune(s, part, bar, i / 2, six, t, bus, .6);
      return;
    }
    for (const k in D) { const c = D[k][i]; if (c !== '.') this.hit(k, s.kit, (c === 'X' ? 1.12 : c === 'x' ? .8 : .36) * (.95 + Math.random() * .1), t, bus.dry); }
    if (heat >= 3 && i % 2 === 1) this.hit('h', s.kit, .5, t, bus.dry);
    if (barNo % 8 === 7 && i >= len - 6) this.hit('t', s.kit === 'ice' || s.kit === 'march' ? 'war' : s.kit, .6 + (i - len + 6) * .09, t, bus.dry);       // a roll into the next part
    if (barNo % 8 === 0 && i === 0) this.grit('highpass', 5200, 1.5, .07, t, bus.dry);
    if (s.bass[i] !== '.') this.bassNote(s, chord, s.bass[i], six, t, bus, 1);
    if (s.stab[i] === 'x') for (const n of [0, 2, 4]) this.voice(P(chord + n, 0), t, six * 1.6, VOICES.brass, .03, bus.wide);
    if (i % 2 === 0) this.tune(s, part, bar, i / 2, six, t, bus, 1, heat >= 3);
    if (s.quirk) quirky[s.quirk](this, { s, i, bar, barNo, t, bus, six, chord, heat });
  },
  bassNote(s, chord, c, six, t, bus, lv) { const f = this.pitch(s, chord + (c === '5' ? 4 : c === '7' ? 7 : c === '2' ? 1 : 0), -2); this.voice(f, t, six * 2.1, { wave: 'triangle', attack: .005, hold: .6 }, .2 * lv, bus.dry); this.voice(f * 2, t, six * 1.6, { wave: 'sawtooth', attack: .004, hold: .3, cut: 620 }, .05 * lv, bus.dry); },
  tune(s, part, bar, i, six, t, bus, lv, hot) {
    const notes = part.mel[bar], k = notes[i]; if (k === undefined || k === '.' || k === '-') return;
    let held = 1; while (i + held < notes.length && notes[i + held] === '-') held++;
    const v = VOICES[s.lead], up = s.leadUp || 0, dur = six * 2 * held * .96, f = this.pitch(s, +k, up); this.voice(f, t, dur, v, v.level * 1.3 * lv, bus.lead);
    if (v.low) this.voice(f / 2, t, dur, v, v.level * .45 * lv, bus.wide);
    if (hot) this.voice(f * 2, t, dur, VOICES.chip, .018, bus.right);
  },
  pace(s) { const h = battleHeat(); return s.bpm * (h < 2 ? .84 : h >= 3 ? 1.07 : 1); }
});

/* drums made of what each kingdom has to hand */
const KITS = {
  bodhran: { k: (s, v, t, o) => { s.thud(128, 58, .26, .42 * v, t, o); s.grit('lowpass', 900, .05, .10 * v, t, o); }, s: (s, v, t, o) => { s.thud(236, 150, .12, .17 * v, t, o, 'triangle'); s.grit('bandpass', 1500, .06, .13 * v, t, o); }, h: (s, v, t, o) => s.grit('highpass', 6800, .035, .045 * v, t, o), t: (s, v, t, o) => s.thud(180, 92, .2, .28 * v, t, o) },
  savanna: { k: (s, v, t, o) => { s.thud(104, 44, .36, .5 * v, t, o); s.grit('lowpass', 600, .05, .12 * v, t, o); }, s: (s, v, t, o) => { s.grit('bandpass', 1250, .10, .24 * v, t, o, 1.4); s.grit('bandpass', 1900, .05, .14 * v, t + .012, o); }, t: (s, v, t, o) => { const f = 250 + 110 * Math.random(); s.thud(f, f * .72, .16, .2 * v, t, o, 'triangle'); }, h: (s, v, t, o) => s.grit('highpass', 5200, .05, .05 * v, t, o) },
  forest:  { k: (s, v, t, o) => s.thud(92, 40, .4, .46 * v, t, o), s: (s, v, t, o) => { s.thud(150, 70, .3, .3 * v, t, o); s.grit('lowpass', 1500, .16, .15 * v, t, o); }, h: (s, v, t, o) => { s.thud(1150, 1050, .045, .07 * v, t, o, 'triangle'); s.thud(780, 740, .05, .05 * v, t, o); }, t: (s, v, t, o) => s.thud(620, 560, .07, .12 * v, t, o, 'triangle') },
  ice:     { k: (s, v, t, o) => s.thud(84, 36, .5, .5 * v, t, o), s: (s, v, t, o) => { s.grit('highpass', 2600, .16, .15 * v, t, o); s.thud(1660, 1640, .12, .035 * v, t, o); }, h: (s, v, t, o) => { s.grit('highpass', 8200, .045, .05 * v, t, o); s.thud(5200, 5100, .06, .012 * v, t, o); }, t: (s, v, t, o) => s.thud(170, 80, .28, .3 * v, t, o) },
  desert:  { k: (s, v, t, o) => { s.thud(118, 62, .3, .48 * v, t, o); s.thud(236, 124, .1, .1 * v, t, o, 'triangle'); }, s: (s, v, t, o) => { s.grit('bandpass', 2700, .055, .26 * v, t, o, 2.2); s.thud(520, 470, .05, .1 * v, t, o, 'triangle'); }, h: (s, v, t, o) => s.grit('bandpass', 6400, .04, .06 * v, t, o, 1.6), t: (s, v, t, o) => { s.grit('bandpass', 3400, .04, .2 * v, t, o, 2); s.thud(430, 380, .06, .12 * v, t, o, 'triangle'); } },
  march:   { k: (s, v, t, o) => { s.thud(110, 46, .3, .48 * v, t, o); s.grit('lowpass', 1200, .04, .12 * v, t, o); }, s: (s, v, t, o) => { s.grit('highpass', 1700, .10, .15 * v, t, o); s.thud(210, 170, .07, .1 * v, t, o, 'triangle'); }, h: (s, v, t, o) => s.grit('highpass', 6000, .3, .05 * v, t, o), t: (s, v, t, o) => s.thud(150, 82, .24, .3 * v, t, o) },
  war:     { k: (s, v, t, o) => { s.thud(96, 34, .55, .56 * v, t, o); s.grit('lowpass', 500, .08, .2 * v, t, o); }, s: (s, v, t, o) => { s.grit('lowpass', 3200, .22, .22 * v, t, o); s.thud(170, 90, .2, .24 * v, t, o); }, t: (s, v, t, o) => { const f = 118 + 60 * Math.random(); s.thud(f, f * .5, .3, .26 * v, t, o); }, h: (s, v, t, o) => s.grit('highpass', 7000, .04, .045 * v, t, o) },
  chains:  { k: (s, v, t, o) => { s.thud(80, 28, .8, .6 * v, t, o); s.grit('lowpass', 380, .16, .26 * v, t, o); }, s: (s, v, t, o) => { s.grit('lowpass', 2200, .34, .26 * v, t, o); s.thud(124, 60, .34, .3 * v, t, o); }, h: (s, v, t, o) => { for (const [f, d] of [[1870, 0], [2590, .03], [3140, .07], [2210, .1]]) s.thud(f, f * .98, .16, .02 * v, t + d, o, 'square'); s.grit('highpass', 4200, .2, .05 * v, t, o); }, t: (s, v, t, o) => s.thud(104, 46, .4, .36 * v, t, o) }
};
