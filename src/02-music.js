/* ---------------------------------------------------------------------
   02  MUSIC  -  original tracks, synthesized note by note.
   A tune is written as bars of eight eighth-notes: a number is a step of
   the key (7 = an octave up), '-' holds the note, '.' is a rest.
   Chords are one scale step per bar.
   --------------------------------------------------------------------- */
const MODES = {
  major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], mixo: [0, 2, 4, 5, 7, 9, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11], harmonic: [0, 2, 3, 5, 7, 8, 11], sand: [0, 1, 4, 5, 7, 8, 10], dread: [0, 1, 3, 5, 6, 8, 10]
};
/* lead voices */
const VOICES = {
  flute:  { wave: 'triangle', attack: .03, hold: .9, vib: 5, level: .17 },
  chip:   { wave: 'square', attack: .005, hold: .7, cut: 2600, level: .075 },
  pluck:  { wave: 'sawtooth', attack: .004, hold: .25, cut: 2200, level: .09 },
  bell:   { wave: 'sine', attack: .004, hold: .2, shimmer: true, level: .14 },
  brass:  { wave: 'sawtooth', attack: .05, hold: .85, cut: 1700, twin: 9, level: .06 },
  reed:   { wave: 'square', attack: .025, hold: .85, cut: 1400, vib: 7, level: .07 },
  saw:    { wave: 'sawtooth', attack: .008, hold: .8, cut: 3000, twin: 12, level: .058 },
  organ:  { wave: 'square', attack: .04, hold: 1, cut: 1100, twin: 6, vib: 4, level: .06 }
};
/* drum bars: k kick, s snare, h hat, o soft tom, . nothing */
const BEATS = {
  none: '........', soft: 'h.h.h.h.', walk: 'k.h.s.h.', bounce: 'k.hks.h.', march: 'k.sks.ss', gallop: 'khhkshhk',
  drive: 'khshkksh', war: 'kokskoss', doom: 'k..ok.s.', blast: 'kskhkshs', tribal: 'koo.koos', sway: 'o..ho.h.', ice: '..h...h.', rush: 'kshhkshs'
};

function song(bpm, key, mode, voice, beat, a, b, extra) {
  const part = p => ({ chords: p[0], mel: p[1].split('|').map(bar => bar.trim().split(/\s+/)) });
  return Object.assign({ bpm, key, scale: MODES[mode], voice, beat, A: part(a), B: part(b), form: 'AABA', arp: true, pad: true }, extra);
}

const SONGS = {
  /* "Orion's Theme": the leap of a fifth then the octave comes back at the end of the story */
  title: song(112, 60, 'major', 'brass', 'walk',
    [[0, 4, 5, 3], '0 - 4 - 7 - 6 4 | 4 - - 6 4 - 1 - | 5 - 7 - 9 - 7 5 | 3 - 5 - 4 - - .'],
    [[3, 4, 2, 4], '10 - 9 7 10 - 12 - | 11 - 8 - 6 - 8 - | 9 - 11 - 9 7 4 - | 8 - 6 - 8 9 11 .']),
  map: song(96, 65, 'major', 'flute', 'soft',
    [[0, 5, 1, 4], '0 . 4 . 7 - 6 4 | 5 - 2 - 0 - 2 - | 3 - 5 - 8 - 5 3 | 4 - - - 1 - 4 -'],
    [[3, 0, 3, 4], '5 - 7 - 5 3 - . | 4 - 7 - 4 2 - . | 3 - 5 - 7 - 10 9 | 8 - - - 6 - 4 .']),
  shop: song(120, 67, 'mixo', 'reed', 'bounce',
    [[0, 3, 0, 4], '4 2 . 4 . 7 4 . | 5 3 . 5 . 7 5 . | 4 2 . 4 7 . 9 7 | 8 . 6 . 4 . 1 .'],
    [[5, 3, 1, 4], '7 . 5 . 9 - 7 5 | 7 . 5 . 3 - 5 7 | 8 - 5 3 5 - 8 - | 11 . 8 . 6 . 4 .'], { pad: false }),
  story: song(72, 57, 'minor', 'flute', 'none',
    [[0, 5, 2, 6], '0 - - - 4 - - - | 7 - - - 5 - 4 - | 2 - - - 6 - 4 - | 6 - - - 3 - - .'],
    [[3, 0, 5, 4], '3 - 5 - 7 - - - | 4 - 7 - 9 - 7 - | 5 - 7 - 9 - 12 - | 11 - - - 8 - - .'], { arp: true }),
  ending: song(84, 60, 'major', 'bell', 'soft',
    [[0, 4, 5, 3], '0 - 4 - 7 - - - | 8 - 6 - 4 - - - | 9 - 7 - 5 - 7 - | 10 - - 9 7 - - .'],
    [[3, 4, 2, 5], '10 - 12 - 14 - 12 10 | 11 - 8 - 11 - 13 - | 11 - 9 - 6 - 9 - | 12 - - - - - - .']),

  grass0: song(126, 60, 'major', 'chip', 'bounce',
    [[0, 0, 3, 4], '4 . 4 5 7 . 4 . | 2 . 4 . 0 - - . | 3 . 3 5 7 . 10 . | 8 - 6 4 1 - - .'],
    [[5, 3, 0, 4], '9 - 7 9 12 - 9 - | 10 - 7 - 5 - 7 - | 9 7 4 - 7 9 11 - | 8 . 8 . 6 4 1 .']),
  grass1: song(132, 62, 'major', 'flute', 'walk',
    [[0, 4, 0, 4], '0 2 4 2 7 - 4 - | 8 6 4 6 8 - . . | 7 4 2 4 9 - 7 - | 6 8 11 8 6 - 4 .'],
    [[3, 0, 1, 4], '5 - 3 - 7 - 5 - | 4 - 2 - 7 - 4 - | 3 - 5 - 8 - 10 - | 11 - 8 - 6 - - .']),
  grass2: song(116, 57, 'dorian', 'pluck', 'sway',
    [[0, 3, 0, 6], '0 . 4 . 2 4 . 0 | 3 . 5 . 7 5 . 3 | 4 . 7 . 9 7 . 4 | 6 . 8 . 10 8 6 .'],
    [[2, 6, 3, 0], '9 - - 7 6 - 4 - | 8 - - 6 3 - 6 - | 7 - 5 - 10 - 7 - | 4 - 2 - 0 - - .']),
  savanna0: song(118, 55, 'major', 'reed', 'tribal',
    [[0, 0, 3, 0], '0 . 0 2 4 - 2 . | 4 . 4 5 7 - 4 . | 5 . 7 . 8 7 5 3 | 4 - 2 - 0 - . .'],
    [[5, 3, 1, 4], '7 - 9 - 7 5 . 5 | 7 - 10 - 7 5 . 3 | 5 - 8 - 5 3 . 1 | 4 . 6 . 8 . 11 .']),
  savanna1: song(138, 57, 'mixo', 'brass', 'gallop',
    [[0, 6, 0, 6], '7 7 . 4 7 - 9 . | 8 8 . 6 8 - 10 . | 9 9 . 7 11 - 9 7 | 6 - 8 - 10 - - .'],
    [[3, 0, 3, 4], '10 - - 12 10 7 - . | 9 - - 11 9 7 - . | 10 - 12 - 14 - 12 10 | 11 - 8 - 6 - 4 .']),
  savanna2: song(104, 52, 'dorian', 'flute', 'sway',
    [[0, 3, 6, 0], '4 - - 2 4 - 7 - | 5 - - 3 5 - 7 - | 6 - 8 - 10 - 8 6 | 7 - - - 4 - - .'],
    [[2, 3, 0, 4], '9 - 6 - 4 - 6 - | 10 - 7 - 5 - 7 - | 11 - 9 - 7 - 4 - | 8 - - 6 4 - 1 .']),
  forest0: song(104, 52, 'dorian', 'bell', 'walk',
    [[0, 3, 6, 4], '4 . 2 . 0 2 3 . | 5 . 3 . 7 5 3 . | 6 . 3 . 8 6 3 . | 4 - 6 - 8 - - .'],
    [[5, 6, 0, 0], '9 - 7 - 5 - 9 - | 10 - 8 - 6 - 10 - | 11 9 7 - 9 7 4 - | 7 - - - 0 - - .'], { echo: true }),
  forest1: song(92, 50, 'minor', 'flute', 'sway',
    [[0, 5, 3, 4], '0 - - 4 - - 7 - | 9 - - 7 - - 5 - | 7 - - 5 - - 3 - | 4 - - - 1 - - .'],
    [[2, 6, 5, 4], '6 - 4 - 9 - - - | 8 - 6 - 10 - - - | 9 - 7 - 12 - 9 - | 11 - - - 8 - - .'], { echo: true }),
  forest2: song(124, 54, 'harmonic', 'pluck', 'drive',
    [[0, 0, 3, 4], '0 4 7 4 0 4 8 4 | 0 4 9 4 7 4 2 4 | 3 7 10 7 3 7 12 7 | 4 6 8 11 8 - 6 .'],
    [[5, 4, 5, 4], '7 - - 9 12 - 9 - | 8 - - 6 11 - 8 - | 9 - 12 - 14 - 12 9 | 11 - 8 - 6 - 4 .']),
  ice0: song(92, 64, 'lydian', 'bell', 'ice',
    [[0, 1, 0, 1], '7 . . 4 6 . . 2 | 8 . . 5 7 . . 3 | 9 . 7 . 11 . 9 7 | 8 - - - 5 - - .'],
    [[4, 5, 2, 1], '11 - 8 - 13 - 11 - | 12 - 9 - 14 - 12 - | 9 - 6 - 11 - 9 - | 10 - - 8 5 - - .'], { echo: true }),
  ice1: song(128, 62, 'major', 'chip', 'bounce',
    [[0, 5, 3, 4], '7 4 7 9 7 - 4 . | 7 5 7 9 12 - 9 . | 10 7 10 12 10 - 7 . | 8 6 8 11 8 - 4 .'],
    [[3, 4, 2, 5], '3 . 5 . 7 . 10 - | 4 . 6 . 8 . 11 - | 6 . 9 . 11 . 13 - | 12 - 9 - 5 - - .']),
  ice2: song(80, 57, 'minor', 'flute', 'none',
    [[0, 6, 5, 6], '4 - - - 7 - 9 - | 8 - - - 6 - - - | 7 - - - 5 - 9 - | 10 - - 8 6 - - .'],
    [[3, 0, 3, 4], '10 - - - 7 - 5 - | 9 - - - 7 - 4 - | 12 - - 10 7 - 5 - | 8 - - - - - - .'], { echo: true }),
  desert0: song(110, 50, 'sand', 'reed', 'tribal',
    [[0, 1, 3, 0], '0 1 2 - 4 2 1 - | 1 3 5 - 8 5 3 - | 3 5 7 - 10 9 7 - | 4 2 1 2 0 - - .'],
    [[0, 6, 1, 0], '7 - 8 7 9 8 7 4 | 6 - 8 6 10 8 6 . | 8 - 10 8 12 10 8 5 | 7 - 4 - 0 - - .']),
  desert1: song(134, 52, 'sand', 'pluck', 'gallop',
    [[0, 0, 1, 0], '7 . 4 . 7 8 7 . | 9 . 7 . 4 2 4 . | 8 . 5 . 8 10 8 . | 7 4 2 1 0 - . .'],
    [[3, 1, 6, 0], '10 - - 12 10 - 7 - | 8 - - 10 8 - 5 - | 6 - 8 - 10 - 13 - | 11 - 9 8 7 - - .']),
  desert2: song(88, 48, 'harmonic', 'flute', 'sway',
    [[0, 3, 4, 0], '4 - - 5 4 - 2 - | 3 - - 5 7 - 5 - | 8 - 6 - 4 - 6 - | 7 - - - - - 4 .'],
    [[5, 3, 4, 0], '9 - - 7 12 - 9 - | 10 - - 7 5 - 3 - | 4 - 6 - 8 - 11 - | 9 - 7 - 4 - - .'], { echo: true }),

  /* guardians guard levels 1-6, one theme per kingdom */
  guard0: song(146, 48, 'minor', 'chip', 'drive',
    [[0, 0, 3, 4], '0 . 0 2 4 . 2 . | 0 . 0 2 5 . 4 2 | 3 . 3 5 7 . 5 . | 4 - 6 - 8 6 4 .'],
    [[5, 6, 5, 4], '9 - 7 9 12 - 9 - | 10 - 8 10 13 - 10 - | 12 - 9 7 5 7 9 - | 11 . 11 . 8 6 4 -'], { drive: true }),
  guard1: song(150, 45, 'dorian', 'saw', 'war',
    [[0, 0, 6, 0], '7 . 7 6 4 . 7 . | 7 . 9 7 6 4 . . | 6 . 6 4 3 . 6 . | 4 6 7 - 4 - 0 .'],
    [[3, 4, 3, 4], '10 - - 9 7 . 10 . | 11 - - 9 8 . 11 . | 12 . 10 . 14 . 12 10 | 11 9 8 6 4 - 8 .'], { drive: true }),
  guard2: song(138, 42, 'harmonic', 'pluck', 'war',
    [[0, 3, 0, 4], '4 7 4 2 0 - 2 4 | 5 7 5 3 0 - 3 5 | 4 7 9 7 4 2 0 2 | 4 - 6 - 8 - . .'],
    [[5, 5, 3, 4], '12 . 9 . 7 9 12 - | 14 . 12 . 9 12 14 - | 10 - 7 - 12 - 10 - | 8 6 4 6 8 11 13 .'], { drive: true, echo: true }),
  guard3: song(154, 50, 'minor', 'bell', 'blast',
    [[0, 5, 6, 4], '7 4 9 4 11 4 9 4 | 7 5 9 5 12 5 9 5 | 8 6 10 6 13 6 10 6 | 11 - 8 - 6 - 4 -'],
    [[0, 3, 6, 4], '14 - - 11 9 - 11 - | 12 - - 10 7 - 10 - | 13 - - 10 8 - 10 - | 11 - 8 - 4 - . .'], { drive: true, echo: true }),
  guard4: song(142, 43, 'sand', 'reed', 'war',
    [[0, 1, 0, 1], '0 1 4 1 0 . 7 . | 1 3 5 3 1 . 8 . | 4 5 7 5 4 2 1 2 | 5 - 3 - 1 - . .'],
    [[3, 1, 6, 0], '10 . 10 8 7 . 10 . | 8 . 8 7 5 . 8 . | 13 . 12 10 13 . 15 . | 14 12 11 9 7 - - .'], { drive: true }),

  /* the five kings, each with a march of his own */
  king0: song(140, 46, 'harmonic', 'brass', 'march',            // the Rabbit King hops and struts
    [[0, 0, 4, 0], '0 . 4 . 7 . 4 . | 8 7 . 4 7 . 2 . | 8 . 6 . 4 . 8 . | 7 - 4 - 0 - . .'],
    [[3, 0, 4, 4], '10 . 10 12 14 - 10 . | 9 . 9 11 14 - 9 . | 11 . 8 . 13 . 11 . | 8 9 11 13 15 - . .'], { drive: true }),
  king1: song(128, 43, 'mixo', 'brass', 'war',                  // the Lion King
    [[0, 6, 3, 0], '7 - - 7 9 - 11 - | 10 - - 8 6 - - . | 10 - - 12 14 - 12 10 | 11 - 9 - 7 - - .'],
    [[5, 3, 1, 4], '12 - 9 - 14 - 12 - | 10 - 7 - 12 - 10 - | 8 - 10 - 12 - 15 - | 13 - - 11 8 - 6 4'], { drive: true }),
  king2: song(118, 38, 'minor', 'organ', 'doom',                // the Bear King, heavy and slow
    [[0, 0, 5, 4], '0 - - - 0 - 2 3 | 4 - - - 2 - - . | 5 - - - 5 - 7 9 | 8 - - - 4 - - .'],
    [[3, 6, 0, 4], '10 - 9 - 7 - 10 - | 13 - 12 - 10 - 8 - | 14 - - 11 9 - 7 - | 11 - - - 8 - 6 -'], { drive: true, echo: true }),
  king3: song(150, 47, 'dorian', 'bell', 'blast',               // the Penguin King
    [[0, 3, 0, 6], '7 . 11 . 14 - 11 . | 10 . 12 . 15 - 12 . | 14 . 11 . 9 . 7 . | 8 - 10 - 13 - . .'],
    [[5, 6, 3, 4], '12 9 12 14 16 - 14 12 | 13 10 13 15 17 - 15 13 | 10 7 10 12 14 - 12 10 | 11 - - 13 15 - . .'], { drive: true, echo: true }),
  king4: song(134, 40, 'dread', 'saw', 'war',                   // the Scorpion King stings in threes
    [[0, 0, 1, 0], '7 7 7 . 8 - 7 . | 4 4 4 . 5 - 4 . | 8 8 8 . 10 - 8 . | 7 - 3 - 0 - . .'],
    [[5, 4, 1, 0], '12 12 12 . 9 - 12 - | 11 11 11 . 8 - 11 - | 10 10 10 . 12 13 15 - | 14 - 10 - 7 - - .'], { drive: true }),

  /* Umbra has three themes: the shadow, the fury, and the girl inside */
  umbra1: song(108, 38, 'dread', 'organ', 'doom',
    [[0, 1, 0, 1], '7 - - - 6 - 7 - | 8 - - - 7 - 5 - | 7 - 10 - 8 - 6 - | 5 - - - 1 - - .'],
    [[5, 4, 1, 0], '12 - - 11 9 - - - | 11 - - 8 6 - - - | 8 - 10 - 12 - 15 - | 14 - - - - - . .'], { echo: true, drive: true }),
  umbra2: song(176, 41, 'harmonic', 'saw', 'blast',
    [[0, 0, 5, 4], '7 11 7 12 7 14 7 12 | 11 7 9 7 8 7 6 7 | 12 9 12 14 12 9 7 9 | 11 8 6 4 6 8 11 13'],
    [[3, 4, 5, 4], '10 - 14 - 17 - 14 - | 11 - 15 - 18 - 15 - | 12 - 16 - 19 - 16 14 | 15 13 11 9 8 6 4 2'], { drive: true }),
  umbra3: song(160, 48, 'minor', 'brass', 'war',                // Orion's own leap, now in a minor key, then breaking into hope
    [[0, 6, 5, 4], '0 - 4 - 7 - 6 4 | 6 - 10 - 13 - 12 10 | 5 - 9 - 12 - 11 9 | 8 - - - 11 - - .'],
    [[5, 6, 2, 6], '12 - - 11 12 - 14 - | 13 - - 12 13 - 15 - | 16 - 14 - 11 - 14 - | 15 - - - 13 - 17 -'], { drive: true, echo: true, form: 'AABB' })
};

/* Every kingdom has three tunes. Levels 1-3 play them as written, levels 4-6 play them remixed
   (new key, lead, rhythm and order), and the king's level turns the first into a slow court march. */
const BIOME_KEYS = ['grass', 'savanna', 'forest', 'ice', 'desert'];
const REMIX = [{ shift: 2, voice: 'pluck', beat: 'drive', speed: 6 }, { shift: -3, voice: 'bell', beat: 'walk', speed: -4 }, { shift: 3, voice: 'chip', beat: 'rush', speed: 8 }];
function levelSong(b, l) {
  const name = BIOME_KEYS[b] + (l === 6 ? '0' : l % 3) + ':' + l;
  if (!SONGS[name]) {
    const base = SONGS[BIOME_KEYS[b] + (l === 6 ? 0 : l % 3)];
    if (l < 3) SONGS[name] = base;
    else if (l === 6) SONGS[name] = Object.assign({}, base, { bpm: Math.round(base.bpm * .84), key: base.key - 5, voice: 'brass', beat: 'march', form: 'BABA' });
    else {
      const r = REMIX[(l - 3 + b) % 3];
      SONGS[name] = Object.assign({}, base, { bpm: base.bpm + r.speed, key: base.key + r.shift, voice: r.voice === base.voice ? 'flute' : r.voice, beat: r.beat === base.beat ? 'bounce' : r.beat, form: 'BAAB' });
    }
  }
  return name;
}
function miniSong(b) {
  const name = 'mini' + b;
  if (!SONGS[name]) SONGS[name] = Object.assign({}, SONGS[BIOME_KEYS[b] + '1'], { bpm: SONGS[BIOME_KEYS[b] + '1'].bpm + 18, key: SONGS[BIOME_KEYS[b] + '1'].key + 5, voice: 'chip', beat: 'rush', form: 'ABAB' });
  return name;
}

/* which tune belongs to what is on screen */
function wantedSong() {
  const s = G.screen;
  if (s === 'logo' || s === 'gameover') return null;
  if (s === 'play') {
    if (G.umbraFight) return 'umbra' + (G.boss ? Math.min(3, (G.boss.phase || 0) + 1) : 1);
    if (G.boss) return (G.boss.king ? 'king' : 'guard') + G.biomeIndex;
    return levelSong(G.tutorial ? 0 : G.biomeIndex, G.tutorial ? 0 : G.levelIndex);
  }
  if (s === 'mini') return miniSong(MINI.b);
  if (s === 'story') return 'story';
  if (s === 'ending' || s === 'credits' || s === 'stats') return 'ending';
  if (G.history.includes('play') && (s === 'settings' || s === 'howto')) return Sound.track;   // opened from the pause menu
  if (s === 'gallery' || s === 'map' || s === 'complete') return 'map';
  if (s === 'shop' || s === 'wardrobe') return 'shop';
  return 'title';
}

Object.assign(Sound, {
  bus: null,
  /* a fresh channel per tune, so changing tracks cross-fades instead of overlapping */
  openBus(echo) {
    const ac = this.ac, bus = ac.createGain();
    bus.gain.value = 1.35;
    bus.connect(this.musicGain);
    bus.lead = ac.createGain();
    bus.lead.connect(bus);
    const delay = ac.createDelay(1), back = ac.createGain(), wet = ac.createGain();
    delay.delayTime.value = .27; back.gain.value = .3; wet.gain.value = echo ? .4 : .16;
    bus.lead.connect(delay); delay.connect(back); back.connect(delay); delay.connect(wet); wet.connect(bus);
    return bus;
  },
  closeBus(bus) {
    const t = this.ac.currentTime;
    bus.gain.setValueAtTime(bus.gain.value, t);
    bus.gain.linearRampToValueAtTime(0.0001, t + .4);
    setTimeout(() => bus.disconnect(), 900);
  },
  voice(freq, t, dur, v, level, out) {
    const ac = this.ac, g = ac.createGain();
    let dest = g;
    if (v.cut) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = v.cut; f.connect(g); dest = f; }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(level, t + v.attack);
    g.gain.setValueAtTime(level, t + Math.max(v.attack, dur * v.hold * .6));
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur + .06);
    g.connect(out);
    const osc = (f, type, detune, into) => {
      const o = ac.createOscillator();
      o.type = type; o.frequency.value = f; o.detune.value = detune || 0;
      o.connect(into); o.start(t); o.stop(t + dur + .1);
      return o;
    };
    const main = osc(freq, v.wave, v.twin ? -v.twin : 0, dest);
    if (v.twin) osc(freq, v.wave, v.twin, dest);
    if (v.shimmer) { const s = ac.createGain(); s.gain.value = .3; s.connect(dest); osc(freq * 3, 'sine', 0, s); }
    if (v.vib && dur > .25) {
      const depth = ac.createGain(); depth.gain.value = 0;
      depth.gain.setValueAtTime(0, t + .12); depth.gain.linearRampToValueAtTime(freq * .008, t + .3);
      depth.connect(main.frequency); osc(v.vib, 'sine', 0, depth);
    }
  },
  drum(kind, t, out) {
    if (kind === 'k') this.tone(135, .16, 'sine', .3, -95, t, out);
    else if (kind === 's') { this.noise(.11, .1, 3800, t, out); this.tone(190, .07, 'triangle', .08, -60, t, out); }
    else if (kind === 'h') this.noise(.028, .055, 9000, t, out);
    else if (kind === 'o') this.tone(170, .14, 'triangle', .16, -70, t, out);
  },
  pitch(s, degree, octave) {
    const n = s.scale.length, o = Math.floor(degree / n);
    return 440 * Math.pow(2, (s.key + s.scale[((degree % n) + n) % n] + 12 * (o + octave) - 69) / 12);
  },
  /* one eighth-note of a tune */
  stepSong(s, step, t, bus) {
    const eighth = 30 / s.bpm, i = step % 8, barNo = Math.floor(step / 8);
    const section = Math.floor(barNo / 4) % s.form.length, part = s[s.form[section]], bar = barNo % 4;
    const chord = part.chords[bar], notes = part.mel[bar], token = notes[i];
    const low = s.key < 50 ? 1 : 0, lift = (s.octave || 0) + (s.key < 50 ? 1 : 0);
    if (token !== '.' && token !== '-') {
      let held = 1;
      while (i + held < 8 && notes[i + held] === '-') held++;
      const v = VOICES[s.voice];
      this.voice(this.pitch(s, +token, lift), t, eighth * held * .95, v, v.level, bus.lead);
      if (section === 3) this.voice(this.pitch(s, +token - 2, lift), t, eighth * held * .9, VOICES.flute, .05, bus);   // harmony on the last pass
    }
    if (i === 0 && s.pad) for (const n of [0, 2, 4]) this.voice(this.pitch(s, chord + n, low - 1), t, eighth * 7.6, { wave: 'triangle', attack: .25, hold: 1 }, .028, bus);
    const bass = (s.drive ? [0, 0, 7, 0, 0, 0, 7, 4] : [0, null, null, 0, 4, null, 0, 2])[i];   // battle themes pound eighth notes
    if (bass !== null) this.voice(this.pitch(s, chord + bass, low - 2), t, eighth * (i === 0 && !s.drive ? 2.6 : .9), { wave: 'triangle', attack: .006, hold: .7 }, s.drive ? .17 : .2, bus);
    if (s.drive && bass !== null && i % 2 === 0) this.voice(this.pitch(s, chord + bass, low - 1), t, eighth * .6, { wave: 'sawtooth', attack: .004, hold: .3, cut: 700 }, .045, bus);
    if (s.arp && section > 0 && i % 2 === 1) this.voice(this.pitch(s, chord + [0, 2, 4, 7][(i - 1) / 2], low), t, eighth * .7, { wave: 'square', attack: .004, hold: .2, cut: 1800 }, .03, bus);
    const hit = BEATS[s.beat][i];
    if (hit !== '.') this.drum(hit, t, bus);
    if (section === 1 && bar === 3 && i > 5 && s.beat !== 'none' && s.beat !== 'soft') this.drum('s', t, bus);   // fill into the next part
  },
  tickMusic() {
    if (!this.ac || this.ac.state !== 'running') return;
    const name = wantedSong(), now = this.ac.currentTime;
    if (name !== this.track) {
      if (this.bus) this.closeBus(this.bus);
      this.track = name; this.step = 0; this.nextTime = now + .12;
      this.bus = name ? this.openBus(SONGS[name].echo) : null;
      if (name && SONGS[name].drive && G.screen === 'play') {       // a hit and a rising rush as a fight begins
        this.zap(110, 32, .8, 'sine', .4); this.hiss('lowpass', 2500, 90, .7, .3); this.hiss('bandpass', 300, 5000, .6, .14, 0, { attack: .5 });
        this.nextTime = now + .65;
      }
    }
    if (!this.bus) return;
    const s = SONGS[this.track];
    if (this.nextTime < now) this.nextTime = now + .05;
    while (this.nextTime < now + .2) {
      this.stepSong(s, this.step, this.nextTime, this.bus);
      this.step++;
      this.nextTime += 30 / s.bpm;
    }
  }
});

/* ---------- the TL Studios intro, timed to what is on screen ---------- */
Sound.logoBus = null;
Sound.playLogo = function () {
  if (!this.ac) return;
  const t = this.ac.currentTime + .02, out = this.ac.createGain();
  out.connect(this.sfxGain);
  this.logoBus = out;
  const bell = VOICES.bell, hz = m => 440 * Math.pow(2, (m - 69) / 12);
  [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86].forEach((m, i) => this.voice(hz(m), t + .2 + i * .15, .5, bell, .1, out));   // one chime per star
  this.voice(hz(36), t, 2.4, { wave: 'triangle', attack: 1.2, hold: 1 }, .16, out);                                             // a low hush under the sky
  for (let i = 0; i < 16; i++) this.voice(hz(100 - i * 2), t + 1.8 + i * .05, .12, bell, .07, out);                             // the star falls
  this.noise(.8, .1, 5200, t + 1.8, out);
  this.tone(150, .7, 'sine', .42, -110, t + 2.6, out);                                                                          // it lands
  this.noise(.5, .22, 1400, t + 2.6, out);
  [48, 55, 60, 64, 67, 72].forEach(m => this.voice(hz(m), t + 2.6, 2.2, VOICES.brass, .05, out));
  for (let i = 0; i < 10; i++) this.tone(900 + i * 45, .05, 'square', .035, 0, t + 3 + i * .06, out);                           // letters drop in
  [[67, 3.8], [72, 3.96], [79, 4.12], [76, 4.4], [84, 4.56]].forEach(([m, at]) => this.voice(hz(m), t + at, .9, bell, .12, out));   // Orion's leap
};
Sound.stopLogo = function () {
  if (!this.logoBus) return;
  const bus = this.logoBus, t = this.ac.currentTime;
  this.logoBus = null;
  bus.gain.setValueAtTime(1, t);
  bus.gain.linearRampToValueAtTime(0.0001, t + .25);
};
