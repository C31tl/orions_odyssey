/* =====================================================================
   THEMES  -  every guardian has a tune of their own, made out of who they
   are: a lock, a limp, a windmill, a poem that stops half-way. Written the
   same way as the kings' (44-score.js). A quirk is the one sound that could
   only be theirs; it is played over the top.
   ===================================================================== */
Object.assign(MODES, { phrygian: [0, 1, 3, 5, 7, 8, 10], gypsy: [0, 2, 3, 6, 7, 8, 11] });
Object.assign(VOICES, {
  musicbox:  { wave: 'sine', attack: .002, hold: .22, shimmer: true, level: .17 },
  whistle:   { wave: 'sine', attack: .03, hold: .9, vib: 7, level: .17 },
  clarinet:  { wave: 'square', attack: .03, hold: .8, cut: 950, vib: 4, level: .10 },
  accordion: { wave: 'sawtooth', attack: .035, hold: .95, cut: 2000, twin: 13, level: .055 },
  kalimba:   { wave: 'triangle', attack: .002, hold: .18, shimmer: true, level: .17 },
  bassoon:   { wave: 'sawtooth', attack: .03, hold: .8, cut: 620, vib: 4.5, low: true, level: .13 },
  calliope:  { wave: 'square', attack: .008, hold: .75, cut: 2300, twin: 17, level: .05 },
  siren:     { wave: 'sine', attack: .12, hold: 1, vib: 5.2, twin: 5, level: .13 },
  harp:      { wave: 'triangle', attack: .002, hold: .3, level: .15 },
  strings:   { wave: 'sawtooth', attack: .07, hold: .95, cut: 2300, twin: 10, vib: 5.5, level: .055 }
});
Object.assign(KITS, {
  clock:  { k: (s, v, t, o) => s.thud(98, 48, .24, .42 * v, t, o), s: (s, v, t, o) => { s.thud(1900, 1700, .035, .10 * v, t, o, 'triangle'); s.grit('highpass', 5200, .03, .10 * v, t, o); }, h: (s, v, t, o) => s.thud(1250, 1180, .03, .05 * v, t, o, 'triangle'), t: (s, v, t, o) => { s.thud(410, 380, .12, .13 * v, t, o, 'square'); s.grit('bandpass', 2300, .09, .16 * v, t, o, 3); } },
  brush:  { k: (s, v, t, o) => s.thud(86, 46, .26, .40 * v, t, o), s: (s, v, t, o) => s.grit('bandpass', 3400, .19, .13 * v, t, o, .6), h: (s, v, t, o) => s.grit('highpass', 7600, .07, .05 * v, t, o), t: (s, v, t, o) => s.thud(170, 112, .22, .24 * v, t, o) },
  hooves: { k: (s, v, t, o) => { s.thud(112, 52, .22, .42 * v, t, o); s.thud(640, 520, .04, .08 * v, t, o, 'triangle'); }, s: (s, v, t, o) => { s.thud(980, 800, .05, .16 * v, t, o, 'triangle'); s.grit('bandpass', 1800, .05, .12 * v, t, o, 2); }, h: (s, v, t, o) => s.thud(1320, 1100, .035, .05 * v, t, o, 'triangle'), t: (s, v, t, o) => s.thud(700, 560, .06, .13 * v, t, o, 'triangle') },
  water:  { k: (s, v, t, o) => s.thud(74, 34, .5, .52 * v, t, o), s: (s, v, t, o) => { s.thud(330, 760, .11, .12 * v, t, o); s.grit('lowpass', 1100, .2, .13 * v, t, o); }, h: (s, v, t, o) => { const f = 900 + Math.random() * 700; s.thud(f, f * 1.6, .05, .045 * v, t, o); }, t: (s, v, t, o) => s.thud(150, 260, .16, .2 * v, t, o) }
});

/* the one-off sounds. m: { i sixteenth, bar, barNo, t, bus, six, chord, heat } */
const quirky = {
  knock:   (S, m) => { if (m.barNo % 2 === 1 && [6, 7, 8].includes(m.i)) { S.thud(210, 120, .1, .34, m.t, m.bus.wide, 'triangle'); S.grit('lowpass', 1500, .06, .2, m.t, m.bus.dry); } },
  chirp:   (S, m) => { if (m.bar === 3 && m.i > 7 && m.i < 14) S.thud(2300 + (m.i * 37 % 5) * 170, 3300, .05, .05, m.t, m.i % 2 ? m.bus.left : m.bus.right); },
  count:   (S, m) => { if (m.i % 2 === 0) S.thud(900 + m.i * 60 + m.bar * 120, 860 + m.i * 60 + m.bar * 120, .03, .04, m.t, m.bus.right, 'square'); },
  creak:   (S, m) => { if (m.i === 0) { S.thud(230, 330, .34, .035, m.t, m.bus.left, 'sawtooth'); S.grit('bandpass', 480, .3, .07, m.t, m.bus.wide, 6); } if (m.i === 6) S.thud(300, 210, .3, .03, m.t, m.bus.right, 'sawtooth'); },
  rush:    (S, m) => { if (m.i === 0 && m.barNo % 2 === 0) S.grit('bandpass', 1500, 1.1, .10, m.t, m.bar ? m.bus.left : m.bus.right, 1.4); },
  tread:   (S, m) => { if (m.i === 0 || m.i === 8) { S.thud(64, 24, .8, .5, m.t, m.bus.wide); S.grit('lowpass', 340, .3, .22, m.t, m.bus.dry); } },
  far:     (S, m) => { if (m.barNo % 4 === 2 && m.i === 0) { S.grit('lowpass', 260, 2, .42, m.t, m.bus.wide); S.thud(60, 26, 1.4, .24, m.t + .1, m.bus.wide); } if (m.i % 2) S.grit('highpass', 6400, .025, .03, m.t + Math.random() * .04, Math.random() < .5 ? m.bus.left : m.bus.right); },
  strike:  (S, m) => { if (m.barNo % 2 === 0 && m.i === 0) { S.grit('highpass', 2200, .16, .20, m.t, m.bus.dry); S.grit('lowpass', 700, 1.5, .5, m.t + .03, m.bus.wide); S.thud(84, 24, 1.1, .4, m.t + .03, m.bus.wide); } },
  howl:    (S, m) => { if (m.barNo % 4 === 3 && m.i === 0) { const f = S.pitch(m.s, m.chord, 1); S.thud(f * .75, f, 1.5, .07, m.t, m.bus.wide, 'triangle'); } },
  snore:   (S, m) => { if (m.barNo % 2 === 0 && m.i === 4) S.grit('bandpass', 210, .9, .30, m.t, m.bus.wide, 4); if (m.barNo % 2 === 1 && m.i === 4) S.thud(1500, 700, .6, .018, m.t, m.bus.right); },
  jeer:    (S, m) => { if (m.bar === 3 && m.i > 9 && m.i % 2 === 0) S.thud(700 - m.i * 18, 420, .10, .06, m.t, m.bus.left, 'sawtooth'); },
  chest:   (S, m) => { if (m.bar === 1 && m.i > 7) S.thud(150 - (m.i % 2) * 26, 70, .13, .30, m.t, m.i % 2 ? m.bus.left : m.bus.right); },
  dive:    (S, m) => { if (m.bar === 3 && m.i === 8) { S.thud(3000, 700, .7, .035, m.t, m.bus.wide, 'sawtooth'); S.grit('bandpass', 2600, .6, .10, m.t, m.bus.right, 1.2); } },
  heel:    (S, m) => { if (m.i === 0 || m.i === 8) S.thud(170, 90, .07, .22, m.t, m.bus.left, 'square'); if (m.bar === 3 && m.i === 12) for (const d of [0, .05]) S.grit('lowpass', 1800, .06, .24, m.t + d, m.bus.dry); },
  deep:    (S, m) => { if (m.bar === 2 && m.i === 0) { const f = S.pitch(m.s, m.chord, -1); S.thud(f, f * 1.5, 2, .11, m.t, m.bus.wide); } },
  crack:   (S, m) => { if (m.barNo % 2 === 1 && m.i === 10) { S.grit('highpass', 1800, .09, .30, m.t, m.bus.wide); for (let n = 0; n < 5; n++) S.thud(1600 + hash2(n, m.barNo) * 2400, 1500, .16, .03, m.t + .05 + n * .045, n % 2 ? m.bus.left : m.bus.right); } },
  ping:    (S, m) => { if (m.barNo % 2 === 0 && m.i === 0) S.voice(S.pitch(m.s, 14, 0), m.t, 1.5, VOICES.bell, .10, m.bus.wide); if (m.i % 5 === 3) { const f = 260 + hash2(m.i, m.barNo) * 500; S.thud(f, f * 2.2, .1, .05, m.t, m.i % 2 ? m.bus.left : m.bus.right); } },
  jingle:  (S, m) => { if (m.i % 4 === 2) for (const f of [3900, 4700]) S.thud(f, f * .99, .13, .018, m.t, m.bus.right); },
  page:    (S, m) => { if (m.bar === 3 && m.i === 10) S.grit('highpass', 3600, .35, .10, m.t, m.bus.right); },
  sink:    (S, m) => { if (m.i === 0 && m.bar % 2 === 1) { const f = S.pitch(m.s, m.chord + 4, 0); S.thud(f, f * .5, 1.7, .08, m.t, m.bus.wide, 'triangle'); S.grit('bandpass', 900, 1.5, .08, m.t, m.bus.left, 1); } },
  snap:    (S, m) => { if (m.bar % 2 === 1 && m.i === 10) { S.grit('bandpass', 2700, .1, .34, m.t, m.bus.dry, 3); S.thud(880, 860, .4, .05, m.t, m.bus.wide, 'square'); S.thud(1310, 1290, .3, .04, m.t, m.bus.wide, 'square'); } },
  drip:    (S, m) => { if ((m.i + m.bar * 5) % 11 === 0) { S.thud(1100, 1900, .06, .10, m.t, m.bus.wide); S.thud(1100, 1900, .06, .045, m.t + .24, m.bus.wide); } }
};

const THEMES = {
  /* Clover: a lullaby behind a locked gate, and somebody knocking */
  foe00: battle(138, 64, 'minor', { n8: 6, lead: 'musicbox', ostVoice: 'pizz', bass: '0.....5.....', ost: '0.4.7.4.2.4.', stab: '............', kit: 'clock', echo: true, quirk: 'knock', drums: { k: 'X.....x.....', s: 'x...x...x...', h: '..o...o...o.' },
    A: phrase([0, 5, 3, 4], '7 - 9 11 - 9 | 9 - 7 5 - - | 7 - 5 3 - 5 | 6 - 4 - - .'), B: phrase([2, 6, 5, 4], '11 - 9 13 - 11 | 10 - 8 13 - 10 | 12 - 9 7 - 9 | 8 - 11 - - .'), C: phrase([3, 3, 0, 0], '14 - - 12 - 10 | 12 - - 10 - 7 | 11 - 9 7 4 2 | 0 - - . . .') }),
  /* Pip: birdsong that keeps stopping itself */
  foe01: battle(150, 69, 'harmonic', { lead: 'whistle', ostVoice: 'harp', bass: '0.....0...7.....', ost: '0.2.4.7.9.7.4.2.', stab: '................', kit: 'bodhran', echo: true, quirk: 'chirp', drums: { k: 'X.....x.X.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.xx' },
    A: phrase([0, 0, 3, 4], '7 9 7 11 - 9 7 - | 4 7 9 7 - - . . | 10 12 10 14 - 12 10 - | 8 . 8 . . . . .'), B: phrase([5, 3, 0, 4], '12 - 14 12 9 - 12 - | 10 - 12 10 7 - 10 - | 11 9 7 9 11 - 14 - | 13 . 11 . . . . .'), C: phrase([3, 0, 4, 0], '14 - - - 12 10 - - | 11 - - - 9 7 - - | 8 - 11 - 13 - 11 8 | 7 - - . . . . .') }),
  /* Hazel: counting, faster and faster, and it never comes out right */
  foe02: battle(166, 62, 'gypsy', { lead: 'marimba', leadUp: 1, ostVoice: 'pizz', ostUp: 1, bass: '0.0.5.0.0.0.5.7.', ost: '0204020502040207', stab: '................', kit: 'clock', quirk: 'count', drums: { k: 'X...X...X...X.x.', s: 'x.xxx.xxx.xxx.xx', t: '..............x.' },
    A: phrase([0, 0, 4, 0], '0 1 2 3 4 3 2 1 | 0 1 2 3 4 5 6 7 | 8 6 4 6 8 6 4 6 | 7 . 4 . 2 . 0 .'), B: phrase([3, 0, 3, 4], '3 4 5 6 7 6 5 3 | 2 3 4 5 7 5 4 2 | 7 8 9 10 12 10 9 7 | 8 . 8 . 11 . 8 .'), C: phrase([5, 4, 5, 4], '9 . 9 9 7 . 5 . | 8 . 8 8 6 . 4 . | 12 . 12 12 9 . 7 . | 11 10 9 8 6 5 4 3') }),
  /* Ash: a cat on a wall at night. She isn't hurrying */
  foe03: battle(112, 57, 'dorian', { lead: 'clarinet', leadUp: 1, ostVoice: 'pizz', bass: '0...2...5...2...', ost: '......7.....4...', stab: '......x.........', kit: 'brush', drums: { k: 'x.......x.....o.', s: '....X.......X...', h: 'x..xx..xx..xx..x' },
    A: phrase([0, 0, 3, 0], '. 4 5 4 2 - 0 - | . 4 5 7 6 - 4 - | . 7 9 7 5 - 3 - | . 4 3 2 0 - - .'), B: phrase([4, 3, 0, 4], '8 - - 9 8 6 4 - | 7 - - 9 7 5 3 - | . 9 11 9 7 - 4 - | . 6 8 6 4 - - .'), C: phrase([5, 4, 3, 4], '12 - 9 - 7 - 5 - | 11 - 8 - 6 - 4 - | 10 - 7 - 5 - 3 - | 4 . 6 . 8 . . .') }),
  foe04: BATTLES.guard0,
  /* Fennel: a waltz that turns like a mill, and creaks */
  foe05: battle(156, 65, 'dorian', { loud: 1.5, n8: 6, lead: 'accordion', leadUp: 0, ostVoice: 'accordion', ostLevel: .4, bass: '0...........', ost: '....4...4...', stab: '............', kit: 'brush', quirk: 'creak', drums: { k: 'X...........', s: '....x...x...', h: 'x...o...o.o.' },
    A: phrase([0, 6, 0, 4], '4 - 7 9 - 7 | 8 - 6 3 - - | 4 - 7 11 - 9 | 8 - 6 4 - -'), B: phrase([3, 0, 6, 4], '10 - 12 14 - 12 | 11 - 9 7 - 4 | 10 - 8 6 - 8 | 11 - - 8 - -'), C: phrase([5, 3, 6, 0], '14 12 9 14 12 9 | 12 10 7 12 10 7 | 13 10 8 13 10 8 | 11 9 7 4 2 0') }),

  /* Zuri: flat out, and afraid of the bar line */
  foe10: battle(184, 62, 'dorian', { lead: 'fiddle', ostVoice: 'kalimba', ostUp: 1, bass: '0.00.00.0.00.07.', ost: '0474047404740974', stab: '................', kit: 'savanna', quirk: 'rush', drums: { k: 'X..xX..xX..xX..x', s: '....x.......x..o', h: 'xxxxxxxxxxxxxxxx' },
    A: phrase([0, 0, 6, 6], '7 - - 6 7 - 9 - | 11 - - 9 7 - 4 - | 6 - - 5 6 - 8 - | 10 - - 8 6 - 3 -'), B: phrase([3, 6, 0, 0], '10 11 12 - 10 - 7 - | 8 9 10 - 8 - 6 - | 11 12 13 14 - - 11 - | 9 8 7 - - - 4 6'), C: phrase([5, 6, 0, 0], '14 - 12 - 9 - 12 - | 15 - 13 - 10 - 13 - | 16 - - - 14 - - - | 14 13 11 9 7 6 4 2') }),
  foe11: BATTLES.guard1,
  /* Marula: a long slow walk, with a name for every step */
  foe12: battle(76, 53, 'minor', { lead: 'horn', leadUp: 1, ostVoice: 'cello', ostUp: 1, ostLevel: .55, bass: '0.......0.....5.', ost: '0...4...7...4...', stab: '................', kit: 'war', choir: true, echo: true, quirk: 'tread', drums: { k: 'X.......x.......', t: '......x.....x.xx' },
    A: phrase([0, 5, 2, 6], '4 - - - 2 - 4 - | 5 - - - 4 - 2 - | 6 - - - 4 - 6 - | 8 - 6 - 3 - - .'), B: phrase([3, 0, 5, 4], '7 - - - 5 - 7 - | 9 - - - 7 - 4 - | 9 - - 7 5 - 7 - | 8 - - - - - 6 4'), C: phrase([5, 6, 0, 0], '12 - - - 9 - - - | 13 - - - 10 - - - | 11 - 9 - 7 - 4 - | 7 - - - - - . .') }),
  /* Wema: five beats, and weather that nobody else can hear yet */
  foe13: battle(132, 59, 'phrygian', { n8: 5, lead: 'strings', leadUp: 1, ostVoice: 'kalimba', ostUp: 1, bass: '0.....0...', ost: '0.4.7.1.4.', stab: '..........', kit: 'savanna', quirk: 'far', echo: true, drums: { k: 'X.....x...', s: '....x.....', t: '........xx', h: 'x.xxx.x.xx' },
    A: phrase([0, 1, 0, 6], '4 - - 5 4 | 5 - - 3 1 | 7 - - 4 2 | 3 - 1 - .'), B: phrase([5, 6, 3, 1], '9 - - 7 5 | 10 - - 8 6 | 10 - 12 - 10 | 8 - 5 - 3'), C: phrase([1, 0, 1, 0], '12 - 10 - 8 | 11 - 9 - 7 | 8 - - 5 3 | 4 - - - .') }),
  /* Kito: seven beats, because one leg is slower than the rest */
  foe14: battle(142, 60, 'dorian', { n8: 7, lead: 'kalimba', leadUp: 1, ostVoice: 'marimba', bass: '0.....0...5...', ost: '0.4.7.0.4.0.4.', stab: '..............', kit: 'savanna', drums: { k: 'X.....X...x...', s: '....x.......xo', h: 'x.x.x.x.x.x.x.' },
    A: phrase([0, 3, 0, 6], '4 - 7 6 - 4 - | 5 - 7 10 - 7 - | 4 - 7 9 - 7 - | 6 - 3 1 - - .'), B: phrase([5, 3, 6, 0], '9 - 7 5 - 7 - | 10 - 7 5 - 3 - | 8 - 6 10 - 8 - | 7 - 4 2 - 0 -'), C: phrase([3, 6, 0, 0], '12 - - 10 - 7 - | 13 - - 10 - 8 - | 14 - - 11 - 9 - | 7 9 7 4 - - .') }),
  /* Kesi: the thunder itself */
  foe15: battle(92, 50, 'phrygian', { lead: 'brass', leadUp: 1, ostVoice: 'growl', ostLevel: .9, bass: '0.0...0.0...1...'.replace('1', '2'), ost: '0.0.1.0.0.0.3.1.', stab: 'x.......x.......', kit: 'war', quirk: 'strike', drums: { k: 'X...x.x.X...x...', s: '........X.......', t: '..xx..xx..xxxxxx' },
    A: phrase([0, 0, 1, 0], '7 - - - 7 - 8 7 | 4 - - - - - . . | 8 - - - 8 - 10 8 | 7 - 4 - 0 - - .'), B: phrase([5, 1, 5, 6], '9 - - 7 5 - - - | 8 - - 5 3 - - - | 12 - - 9 7 - - - | 10 - 8 - 6 - 8 -'), C: phrase([1, 0, 1, 0], '12 - - - - - 10 8 | 11 - - - - - 9 7 | 8 - 10 - 12 - 15 - | 14 - - - - - . .') }),

  /* Rune: the pack a long way off, and one low string left behind */
  foe20: battle(132, 57, 'minor', { lead: 'siren', leadUp: 1, ostVoice: 'cello', ostUp: 1, bass: '0..0..0.0..0..5.', ost: '0..2..4.0..2..5.', stab: '................', kit: 'forest', echo: true, quirk: 'howl', drums: { k: 'X..x..x.X..x..x.', s: '....X.......X...', h: 'x.x.x.x.x.x.x.x.' },
    A: phrase([0, 5, 6, 0], '4 - 7 - - - - - | 9 - 7 - 5 - - - | 6 - 10 - - - 8 - | 7 - - - 4 - - .'), B: phrase([3, 0, 6, 4], '10 - 12 - - - 10 - | 9 - 11 - - - 7 - | 8 - 10 - - - 6 - | 8 - 6 - 4 - - .'), C: phrase([5, 6, 0, 0], '12 - - - 14 - - - | 13 - - - 15 - - - | 16 - - - 14 - 11 - | 14 - - - - - . .') }),
  /* Hob: half asleep, very large, and cross about it */
  foe21: battle(90, 53, 'harmonic', { loud: 1.25, lead: 'bassoon', leadUp: 1, ostVoice: 'pizz', ostUp: 1, bass: '0.......5.......', ost: '....4.......4...', stab: '................', kit: 'forest', quirk: 'snore', drums: { k: 'X.......x.......', s: '....o.......x...', t: '..............xo' },
    A: phrase([0, 4, 0, 0], '0 . 2 . 4 - 2 0 | 1 . 4 . 6 - 4 . | 7 - 6 5 4 - 2 - | 0 - - . . . . .'), B: phrase([3, 0, 4, 4], '5 . 7 . 10 - 7 5 | 4 . 7 . 9 - 7 4 | 6 . 8 . 11 - 8 6 | 4 - - - - . . .'), C: phrase([5, 3, 4, 0], '9 - - 7 5 - - . | 7 - - 5 3 - - . | 8 6 4 1 4 6 8 11 | 7 . . . 0 . . .') }),
  /* Tamsin: a fairground, with nobody on the rides */
  foe22: battle(158, 60, 'gypsy', { lead: 'calliope', leadUp: 1, ostVoice: 'pizz', bass: '0...5...0...5...', ost: '..4...4...4...4.', stab: '................', kit: 'march', quirk: 'jeer', drums: { k: 'X...x...X...x...', s: '..x...x...x...xx', h: '........X.......' },
    A: phrase([0, 0, 4, 0], '7 8 7 6 7 - 4 - | 2 3 4 3 2 - 0 - | 8 9 8 6 4 - 6 8 | 7 . 0 . 7 . . .'), B: phrase([3, 0, 3, 4], '10 11 10 9 7 - 5 - | 9 11 9 7 4 - 2 - | 12 10 7 10 12 - 14 - | 13 11 8 6 4 . 4 .'), C: phrase([5, 5, 4, 4], '12 . 9 . 12 . 14 . | 9 . 7 . 5 . 7 . | 11 . 8 . 11 . 13 . | 15 13 11 9 8 6 4 2') }),
  /* Moss: hands on the earth, and a voice from under it */
  foe23: battle(106, 55, 'dorian', { lead: 'chant', leadUp: 1, ostVoice: 'marimba', ostUp: 1, bass: '0..0....0..0..7.', ost: '0..4..0.7..4..0.', stab: '................', kit: 'war', choir: true, quirk: 'chest', drums: { k: 'X..X....X..X..x.', s: '........x.......', t: '......xx......xx', h: 'x...x...x...x...' },
    A: phrase([0, 6, 3, 0], '4 - - 2 4 - 6 - | 6 - - 5 3 - 1 - | 5 - - 3 5 - 7 - | 4 - - - 0 - - .'), B: phrase([3, 0, 6, 6], '7 - 7 5 7 - 10 - | 9 - 9 7 4 - 7 - | 8 - 8 6 8 - 10 - | 13 - 10 - 8 - 6 -'), C: phrase([0, 0, 3, 0], '11 - - - 9 - - - | 7 - - - 4 - - - | 10 - - - 12 - 10 - | 9 - 7 - - - . .') }),
  /* Sable: very high up, and looking straight at you */
  foe24: battle(148, 64, 'phrygian', { lead: 'strings', leadUp: 1, ostVoice: 'pluck', ostLevel: .5, bass: '0.......0.0.....', ost: '0474147404742474', stab: 'x...............', kit: 'forest', echo: true, quirk: 'dive', drums: { k: 'X.....x.X.x.....', s: '....X.......X...', h: 'x.xxx.xxx.xxx.xx' },
    A: phrase([0, 1, 0, 6], '7 - - - - - 8 7 | 5 - - - - - 7 8 | 9 - - - 7 - 4 - | 6 - 3 - 1 - - .'), B: phrase([5, 6, 0, 1], '9 - - 10 12 - - - | 10 - - 12 13 - - - | 14 - - 12 11 - 9 - | 8 - 10 - 12 - 8 -'), C: phrase([1, 1, 0, 0], '15 - - - 12 - - - | 10 - - - 8 - - - | 14 11 9 7 11 9 7 4 | 9 7 4 2 0 - - .') }),
  foe25: BATTLES.guard2,

  /* Pemberton: a parade of one */
  foe30: battle(116, 67, 'harmonic', { lead: 'whistle', leadUp: 0, ostVoice: 'pizz', bass: '0...5...0...5...', ost: '..4...4...4...4.', stab: '................', kit: 'march', quirk: 'heel', drums: { k: 'X.......X.......', s: 'x.xxx.x.x.xxxxxx' },
    A: phrase([0, 4, 0, 4], '7 . 7 9 11 . 9 . | 8 . 8 6 4 . 4 . | 7 . 9 11 14 . 11 . | 13 . 11 . 8 . . .'), B: phrase([3, 0, 4, 0], '10 . 12 14 12 . 10 . | 9 . 11 14 11 . 9 . | 8 . 11 13 11 . 8 . | 7 9 11 9 7 . . .'), C: phrase([5, 3, 4, 4], '12 - 9 . 12 - 14 . | 10 - 7 . 10 - 12 . | 11 - 8 . 11 - 13 . | 15 . 13 . 11 . 8 .') }),
  /* Lull: she sings, and waits for somebody to sing back */
  foe31: battle(112, 62, 'minor', { n8: 6, lead: 'siren', leadUp: 1, ostVoice: 'glass', ostLevel: .4, bass: '0.....0.....', ost: '0.4.7.9.7.4.', stab: '............', kit: 'ice', choir: true, echo: true, quirk: 'deep', drums: { k: 'X.......x...', s: '......x.....', h: 'o.o.o.o.o.o.' },
    A: phrase([0, 5, 2, 6], '4 - - 7 - - | 9 - - 7 - 5 | 6 - - 9 - - | 8 - - - . .'), B: phrase([3, 0, 5, 4], '10 - - 12 - 10 | 11 - - 9 - 7 | 9 - - 12 - 14 | 13 - - - . .'), C: phrase([5, 6, 0, 0], '14 - - - 12 - | 13 - - - 15 - | 14 - - 11 - 9 | 7 - - - . .') }),
  /* Berg: ice moving, a very little at a time */
  foe32: battle(80, 52, 'minor', { lead: 'organ', leadUp: 1, ostVoice: 'glass', ostUp: 1, ostLevel: .35, bass: '0.......0.......', ost: '0...4...2...4...', stab: 'x...............', kit: 'ice', choir: true, echo: true, quirk: 'crack', drums: { k: 'X.........x.....', s: '........X.......', t: '............x.x.' },
    A: phrase([0, 0, 5, 4], '0 - - - 4 - - - | 7 - - - 4 - 2 - | 5 - - - 9 - - - | 8 - - - 6 - 4 -'), B: phrase([3, 6, 2, 5], '7 - - - 10 - - - | 8 - - - 10 - - - | 9 - - - 11 - - - | 12 - - - 9 - 7 -'), C: phrase([3, 4, 0, 0], '12 - - - 14 - - - | 13 - - - 11 - - - | 9 - 7 - 4 - 2 - | 0 - - - - - . .') }),
  /* Tuppence: round and round, and never the ground */
  foe33: battle(178, 66, 'lydian', { n8: 6, lead: 'glass', leadUp: 0, ostVoice: 'harp', ostUp: 1, bass: '0.....4.....'.replace('4', '5'), ost: '024742024742', stab: '............', kit: 'ice', echo: true, drums: { k: 'X.....o.....', s: '....x...x...', h: 'xoxoxoxoxoxo' },
    A: phrase([0, 1, 0, 1], '7 9 11 14 11 9 | 8 10 12 15 12 10 | 7 9 11 13 11 9 | 10 - 8 5 - -'), B: phrase([5, 4, 5, 1], '12 - 9 14 - 12 | 11 - 8 13 - 11 | 9 - 12 16 - 14 | 15 - 12 10 - 8'), C: phrase([1, 1, 0, 0], '15 - - - 12 - | 10 - - - 8 - | 14 13 11 9 7 6 | 4 6 7 9 11 13') }),
  /* Brine: no light down here, and no hurry */
  foe34: battle(100, 50, 'dread', { lead: 'clarinet', leadUp: 1, ostVoice: 'kalimba', ostUp: 1, ostLevel: .5, bass: '0.........0.....', ost: '0..4..1...0..3..', stab: '................', kit: 'water', echo: true, quirk: 'ping', drums: { k: 'X.........x.....', s: '........x.......', h: '..x...x..x..x..x', t: '..............x.' },
    A: phrase([0, 0, 1, 0], '7 - - - 4 - - - | 2 - - 3 4 - - - | 8 - - - 5 - 3 - | 4 - 2 - 0 - - .'), B: phrase([5, 3, 1, 0], '9 - - - 7 - 5 - | 10 - - - 7 - 5 - | 8 - - 10 12 - - - | 11 - 9 - 7 - - .'), C: phrase([3, 1, 0, 0], '12 - - - - - 10 - | 12 - - - - - 8 - | 11 - - - 7 - - - | 4 - - - - - . .') }),
  foe35: BATTLES.guard3,

  /* Bashir: a camel's walk through a market where everything costs too much */
  foe40: battle(108, 57, 'sand', { loud: 1.2, lead: 'oud', leadUp: 1, ostVoice: 'accordion', ostLevel: .35, bass: '0..0..5.0..0..7.', ost: '....4.......4...', stab: '................', kit: 'hooves', quirk: 'jingle', drums: { k: 'X.....x.X.....x.', s: '..x.x.....x.x...', h: 'x.x.x.x.x.x.x.x.' },
    A: phrase([0, 0, 1, 0], '7 7 8 7 5 - 4 - | 4 5 4 3 4 - 0 - | 8 8 10 8 7 - 5 - | 4 3 1 3 4 - - .'), B: phrase([3, 3, 1, 0], '10 - 12 10 8 7 5 - | 7 - 8 7 5 4 3 - | 8 10 12 10 8 - 5 - | 7 . 4 . 7 . . .'), C: phrase([6, 6, 0, 0], '13 13 12 10 8 - 6 - | 10 10 8 6 8 - 10 - | 11 - 9 8 7 - 4 - | 9 8 7 5 4 3 1 0') }),
  /* Quill: each verse breaks off before the rhyme */
  foe41: battle(88, 55, 'harmonic', { loud: 1.45, lead: 'cello', leadUp: 2, ostVoice: 'harp', ostUp: 1, bass: '0.......0.......', ost: '0.2.4.7.9.7.4.2.', stab: '................', kit: 'brush', echo: true, quirk: 'page', drums: { k: 'X.......x.......', s: '........x.......', h: '....x.......x.x.' },
    A: phrase([0, 3, 4, 4], '4 - - 5 4 - 2 - | 3 - - 5 7 - - - | 6 - - 7 8 - 6 - | 4 - . . . . . .'), B: phrase([5, 0, 3, 4], '9 - - 8 7 - 5 - | 7 - - 9 11 - 9 - | 10 - - 9 7 - 5 - | 6 - 8 - . . . .'), C: phrase([3, 0, 4, 0], '12 - - - 10 - 7 - | 11 - - - 9 - 7 - | 8 - 6 - 4 - 6 - | 7 . . . . . . .') }),
  foe42: BATTLES.guard4,
  /* Amira: every phrase goes down, and does not quite come up again */
  foe43: battle(94, 60, 'phrygian', { lead: 'ney', leadUp: 1, ostVoice: 'oud', ostUp: 1, bass: '0.....0.....0...', ost: '7..5..4.3..1..0.', stab: '................', kit: 'desert', choir: true, echo: true, quirk: 'sink', drums: { k: 'X.....x...X.....', s: '....o.......x...', h: 'o.x.o.x.o.x.o.xo' },
    A: phrase([0, 6, 5, 0], '9 - 8 7 5 - 4 - | 8 - 6 5 3 - 1 - | 7 - 5 4 2 - 0 - | 4 - 2 1 0 - - .'), B: phrase([5, 1, 6, 0], '12 - - 11 9 - 7 - | 10 - - 9 8 - 5 - | 10 - - 8 6 - 3 - | 4 - 7 - 4 - 0 -'), C: phrase([3, 1, 3, 0], '14 - 12 - 10 - 7 - | 12 - 10 - 8 - 5 - | 10 - 7 - 5 - 3 - | 2 - 1 - 0 - - .') }),
  /* Razi: a machine built to catch him, still running */
  foe44: battle(146, 58, 'gypsy', { n8: 7, lead: 'pluck', leadUp: 1, ostVoice: 'chip', ostLevel: .32, bass: '0...0...0.0...', ost: '07.04.07.04.0.', stab: '........x.....', kit: 'clock', quirk: 'snap', drums: { k: 'X...X...X.X...', s: 'x.x.x.x.x.x.x.', t: '......x.....x.' },
    A: phrase([0, 0, 3, 0], '7 - 4 7 - 9 7 | 4 - 2 4 - 7 4 | 10 - 7 10 - 12 10 | 7 . 4 . 2 0 .'), B: phrase([5, 4, 3, 4], '12 - 9 12 - 14 12 | 11 - 8 11 - 13 11 | 10 - 7 10 - 12 10 | 8 . 11 . 13 15 .'), C: phrase([0, 5, 0, 4], '14 - - 11 - 9 - | 12 - - 9 - 7 - | 11 - - 9 - 7 - | 13 11 8 6 4 6 8') }),
  /* Wadi: something rolling about at the bottom of a dry well */
  foe45: battle(124, 54, 'gypsy', { lead: 'horn', leadUp: 1, ostVoice: 'marimba', ostUp: 1, bass: '0...0.0...0.5...', ost: '0.4...2.0.5.4...', stab: '................', kit: 'savanna', echo: true, quirk: 'drip', drums: { k: 'X.....X...X.....', t: 'xxx.xxx.xxx.xxxx', s: '....x.......x...' },
    A: phrase([0, 0, 4, 0], '0 - 2 - 4 - - - | 7 - 6 5 4 - 2 - | 6 - 8 - 11 - 8 - | 7 - 4 - 0 - - .'), B: phrase([5, 3, 0, 4], '9 - 7 - 12 - - - | 7 - 5 - 10 - - - | 9 - 7 - 11 - 9 - | 8 - 6 - 4 - - .'), C: phrase([3, 5, 4, 0], '10 - 12 - 14 - 12 - | 9 - 12 - 14 - 16 - | 15 - 13 - 11 - 8 - | 7 - - - - - . .') })
};
Object.assign(SONGS, THEMES);
const bossSong = boss => boss.umbra ? 'umbra1' : boss.king ? 'king' + G.biomeIndex : 'foe' + G.biomeIndex + G.levelIndex;

/* ---------- before you see it ----------
   A held breath: a drone that leans upward, a heartbeat that quickens, the first
   notes of its own tune from somewhere far off, and whatever it is walking on.
   It swells, and then for a moment there is nothing at all. */
const HEAVY = (S, n, dur, t, out, hall) => { for (let i = 0; i < n; i++) { const at = t + dur * (i + .4) / n, v = .16 + i / n * .4; S.thud(88, 28, .5, v, at, out); S.thud(88, 28, .5, v * .6, at, hall); S.grit('lowpass', 520, .16, v * .5, at, out); } };
const PATTER = (S, n, dur, t, out, freq) => { for (let i = 0; i < n; i++) { const at = t + dur * Math.pow(i / n, .8), v = .05 + i / n * .12; S.grit('bandpass', freq + (i % 3) * 180, .05, v * 1.6, at, S.side(out, i % 2 ? .5 : -.5), 2.4); S.thud(190, 110, .05, v, at, out, 'triangle'); } };
const APPROACH = {
  walks: (S, d, t, o, h) => HEAVY(S, d > 1.2 ? 4 : 2, d, t, o, h),
  runs: (S, d, t, o) => { PATTER(S, d > 1.2 ? 16 : 7, d, t, o, 700); },
  flies: (S, d, t, o, h) => { const n = d > 1.2 ? 5 : 2; for (let i = 0; i < n; i++) { const at = t + d * (i + .3) / n, side = S.side(o, (i / n - .5) * 1.6); S.grit('lowpass', 480 + i * 60, .3, .14 + i * .07, at, side); S.grit('bandpass', 900, .16, .06 + i * .03, at + .1, h, 1); } },
  scuttles: (S, d, t, o) => { PATTER(S, d > 1.2 ? 26 : 11, d, t, o, 3100); for (let i = 0; i < 14; i++) S.grit('highpass', 6200, .03, .03 + i * .004, t + d * .45 + i * d * .035, o); },
  slithers: (S, d, t, o) => { for (let i = 0; i < 3; i++) S.hiss('bandpass', 5200, 2600, d * .4, .05 + i * .03, d * i / 3.2, { attack: d * .2, q: 1.2 }); for (let i = 0; i < 24; i++) S.grit('highpass', 7000, .02, .02 + i * .003, t + d * .4 + i * d * .022, o); },
  swims: (S, d, t, o, h) => { for (let i = 0; i < 11; i++) { const f = 170 + hash2(i, 5) * 420; S.thud(f, f * 2.3, .13, .05 + i * .012, t + d * i / 12, i % 2 ? o : h); } S.hiss('lowpass', 260, 900, d, .14, 0, { attack: d * .8 }); },
  climbs: (S, d, t, o, h) => { for (let i = 0; i < 4; i++) { const at = t + d * (i + .2) / 4.4; S.thud(260 + i * 40, 180, .22, .05, at, h, 'sawtooth'); S.grit('bandpass', 620, .16, .14 + i * .04, at, S.side(o, i % 2 ? .6 : -.6), 5); } },
  rolls: (S, d, t, o) => { S.hiss('lowpass', 120, 520, d, .5, 0, { attack: d * .85 }); for (let i = 0; i < 18; i++) S.thud(70 + i * 2, 44, .12, .06 + i * .013, t + d * Math.pow(i / 18, .75), o); }
};
const GAIT = { bird: 'flies', hawk: 'flies', owl: 'flies', bat: 'flies', albatross: 'flies', cheetah: 'runs', wolf: 'runs', lynx: 'runs', fox: 'runs', rabbit: 'runs', hyena: 'runs', squirrel: 'scuttles', scorpion: 'scuttles', snake: 'slithers', seal: 'swims', monkey: 'climbs', armadillo: 'rolls' };

Sound.dread = function (kind, name, dur, delay) {
  if (!this.ac || this.ac.state !== 'running') return;
  const ac = this.ac, t = ac.currentTime + .02 + (delay || 0), end = t + dur, s = SONGS[name] || SONGS.king0, hall = this.hallOf('world', 2.6, this.sfxGain, 1), out = ac.createGain(), root = 440 * Math.pow(2, (s.key % 12 + 36 - 69) / 12), long = dur > 1.2;
  out.connect(this.sfxGain); out.gain.setValueAtTime(1, t); out.gain.setValueAtTime(1, end - .03); out.gain.linearRampToValueAtTime(.0001, end);      // cut off, not faded
  const line = (type, from, to, vol, cut, trem) => { const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, end); f.type = 'lowpass'; f.frequency.setValueAtTime(cut[0], t); f.frequency.exponentialRampToValueAtTime(cut[1], end); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, end - .05); o.connect(f); f.connect(g); let last = g;
    if (trem) { const q = ac.createGain(), l = ac.createOscillator(), d = ac.createGain(); q.gain.value = .6; l.frequency.setValueAtTime(trem, t); l.frequency.linearRampToValueAtTime(trem * 1.7, end); d.gain.value = .4; l.connect(d); d.connect(q.gain); g.connect(q); last = q; l.start(t); l.stop(end + .02); } last.connect(out); o.start(t); o.stop(end + .02); };
  line('sawtooth', root, root * 1.06, .20, [90, 520]); line('sawtooth', root * 1.012, root * 1.09, .16, [90, 620]);                       // the floor, leaning
  for (const [k, v] of [[8, .030], [8 * 1.0595, .028], [8 * 1.4142, .024]]) line('sawtooth', root * k, root * k * 1.12, v, [700, 3800], 9);    // strings, too close together
  let at = 0, gap = long ? .62 : .4; while (at < dur - .16) { const v = .26 + at / dur * .4; this.thud(74, 36, .16, v, t + at, out); this.thud(62, 32, .2, v * .75, t + at + Math.min(.15, gap * .34), out); at += gap; gap *= .84; }      // a heart, and not yours alone
  if (long && s.A) { const notes = s.A.mel[0].concat(s.A.mel[1]).filter(q => q !== '.' && q !== '-').slice(0, 4), v = VOICES[s.lead]; notes.forEach((d, i) => this.voice(this.pitch(s, +d, s.leadUp || 0), t + .18 + i * (dur - .5) / 4, (dur - .5) / 4.4, v, v.level * .55, hall)); }
  APPROACH[GAIT[kind] || 'walks'](this, dur - .12, t, out, hall);
  const swell = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); swell.buffer = this.noiseBuf; swell.loop = true; f.type = 'bandpass'; f.Q.value = .9; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(5200, end); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.006, t + dur * .55); g.gain.exponentialRampToValueAtTime(.24, end - .02); swell.connect(f); f.connect(g); g.connect(out); swell.start(t); swell.stop(end + .02);
};
/* the name goes up: its own chord, low brass and voices, and the ground */
Sound.reveal = function (kind, name, king) {
  if (!this.ac || this.ac.state !== 'running') return;
  const t = this.ac.currentTime + .02, out = this.sfxGain, hall = this.hallOf('world', 2.6, out, 1), s = SONGS[name] || SONGS.king0, v = king ? 1.2 : .9;
  this.thud(120, 24, .9, .55 * v, t, out); this.thud(120, 24, .7, .34 * v, t, hall); this.grit('lowpass', 900, .4, .34 * v, t, out);
  (king ? [[0, 0], [4, .16], [7, .32]] : [[0, 0], [1, .0], [4, .0]]).forEach(([d, w]) => { this.voice(this.pitch(s, d, -1), t + w, 1.3 - w, VOICES.horn, .11 * v, out); this.voice(this.pitch(s, d, 0), t + w, 1.5 - w, VOICES.choir, .06 * v, hall); });
  const V = VOICES[s.lead], own = s.A.mel[0].filter(q => q !== '.' && q !== '-').slice(0, 3); own.forEach((d, i) => this.voice(this.pitch(s, +d, s.leadUp || 0), t + .5 + i * .2, i === 2 ? .7 : .19, V, V.level * .9, hall));      // signed, in its own voice
};
function filmFoe() { const b = G.biomeIndex, l = G.levelIndex, king = l === 6; return [guardKind(b, l), king ? 'king' + b : 'foe' + b + l, king]; }
Object.assign(SFX, {
  dread: S => { const [k, n] = filmFoe(); S.dread(k, n, 1.72); }, dreadshort: S => { const [k, n] = filmFoe(); S.dread(k, n, 1.3); },
  reveal: S => { const [k, n, king] = filmFoe(); S.reveal(k, n, king); }
});
