/* ---------------------------------------------------------------------
   03  ART  -  hand-placed pixel art, 16x16, facing right
   Palette keys: a = body, b = shade, c = light, d = accent,
                 k = outline/dark, w = white, e = eye (glows when possessed)
   --------------------------------------------------------------------- */
const LEGS_QUAD = [
  ['...ab....ab.....', '...ab....ab.....', '...kk....kk.....'],
  ['..ab......ab....', '.ab........ab...', '.kk........kk...']
];

const LEGS_BIRD = [
  ['......d..d......', '......d..d......', '.....dd.dd......'],
  ['.....d....d.....', '....d......d....', '...dd.....dd....']
];

const LEGS_APE = [
  ['...aa....aa.....', '...aa....aa.....', '..kkk....kkk....'],
  ['..aa......aa....', '.aa........aa...', 'kkk........kkk..']
];

const LEGS_NONE = [
  ['................', '................', '................'],
  ['................', '................', '................']
];

const ART = {
  albatross: { legs: LEGS_BIRD, pal: ['#f4f6fa', '#3a4152', '#c3cfde', '#f0a45c'], body: [
    '................',
    '................',
    '.........aaaa...',
    '........aaaaaa..',
    '........aaakea..',
    '........aaaaaddd',
    '........aaaaaadd',
    '.b.....aaaaa...d',
    'bbbb..aaaaaa....',
    'bbbbbbbbaaaa....',
    '.bbbbbbbbaac....',
    '..bbbbbbaacc....',
    '....aaccccc.....'] },
  armadillo: { legs: LEGS_QUAD, pal: ['#bd8c60', '#7d5438', '#ecbfa2', '#e2bb90'], body: [
    '................',
    '................',
    '................',
    '................',
    '.....aaaaa......',
    '...aabdabdaa....',
    '..abdabdabdab...',
    '.aabdabdabdabcc.',
    '.abdabdabdabacc.',
    'aabdabdabdaccecc',
    'babdabdabdbccccc',
    'b.bdabdabdbbcc.c',
    'b..bbbbbbbbcc...'] },
  stag: { legs: LEGS_QUAD, pal: ['#b06c38', '#74401f', '#f1dcb4', '#f6e7bd'], body: [
    '.....d..d...d..d',
    '.....dd.d...d.dd',
    '......ddd...ddd.',
    '........dd.dd...',
    '........aaaaa...',
    '........aaeaea..',
    '........aaaaaac.',
    '.........aaacck.',
    '.c......baaccc..',
    '.aaaaaaaaaaac...',
    '.aaaaaaaaaaacc..',
    '.baaaaaaaaaacc..',
    '..baabbbbaab....'] },
  rhino: { legs: LEGS_APE, pal: ['#8d8f9e', '#5b5d6e', '#c6c8d4', '#f4ecd2'], body: [
    '................',
    '................',
    '................',
    '.........b..b...',
    '...aaa...aa.aa.d',
    '..aaaaaaaaaaa..d',
    '.aaaaaaaaaaaaadd',
    'aaaaaaaaaaaeaadd',
    'aaabaaaaaaaaaadc',
    'aaaabaaaaaaaaaac',
    'baaabaaaaaa.aaac',
    '.aaaabaaaaa.....',
    '.aacccccaaa.....'] },
  panther: { legs: LEGS_QUAD, pal: ['#5d5486', '#332c50', '#a79ddb', '#ffd23f'], body: [
    '................',
    '................',
    '..........a...a.',
    '..........aa.aa.',
    '.........aaaaaa.',
    '.........aaaeaea',
    '.........aaaaaaa',
    'aa.......bacccck',
    'a.a.......bcccc.',
    '..aaaaaaaaaacc..',
    '..aaacaaacaaac..',
    '...aaaaaaaaaaa..',
    '...baabbbbaab...'] },
  snowleopard: { legs: LEGS_QUAD, pal: ['#e2e8f0', '#93a1b8', '#ffffff', '#66738c'], body: [
    '................',
    '................',
    '..........a...a.',
    'dd........aaaaa.',
    'add......aadadaa',
    '.ad......aaaeaea',
    '.aad.....adaaaaa',
    '..ad.....aacccck',
    '..aaa.....acccc.',
    '...adaadaadaacc.',
    '...aadaadaadaac.',
    '...daadaadaaaa..',
    '...baacccccaab..'] },
  crocodile: { legs: LEGS_QUAD, pal: ['#6a9a42', '#3c6430', '#e0e0a0', '#2f5226'], body: [
    '................',
    '................',
    '................',
    '................',
    '................',
    '.........dd.....',
    '.........aea....',
    '..d.d.d.daaaaa..',
    '.dadadadaaaaaaaa',
    'aaaaaaaaaaaakwkw',
    'aaaaaaaaaaaacccc',
    '.aaabaabaaaacc..',
    '..aaccccccaa....'] },
  goldsheep: { legs: LEGS_QUAD, pal: ['#ffd23f', '#b87a10', '#fff3b0', '#4a2e08'], body: [
    '................', '................', '..........bbb...', '...cc.cc.bdddb..', '..caacaacbddaaa.', '.caaaaaaaacaaeaa', '.aaaacaaaaaaaaad',
    'caaaaaaaacaaaa..', 'aacaaaaaaaaaa...', '.aaaaacaaaaaa...', '.caaaaaaaacaa...', '..aacaacaaac....', '...ccaaccaa.....'] },
  fox: { legs: LEGS_QUAD, pal: ['#e8742a', '#a3461a', '#fff1dc', '#3a1c12'], body: [
    '................',
    '................',
    '.........d...d..',
    '.........aa.aa..',
    '.........aaaaa..',
    'cc......aaaeaea.',
    'ccb.....aaaacccd',
    'bbbb.....acccc..',
    '.abbbaaaaaacc...',
    '..aaaaaaaaaac...',
    '...aaaaaaaaac...',
    '...aaaaaaaaac...',
    '...bbacccccab...'] },
  hedgehog: { legs: LEGS_QUAD, pal: ['#8a6a4c', '#4a3424', '#f1d9b5', '#2a1a10'], body: [
    '................',
    '................',
    '................',
    '................',
    '.....b.b.b......',
    '....bbbbbbb.....',
    '..b.bababab.....',
    '...bababababcc..',
    '..bbbababacceec.',
    '.bababababcccccd',
    '..bbababacccccc.',
    '..babababccccc..',
    '...bbbbbccccc...'] },
  hyena: { legs: LEGS_QUAD, pal: ['#c8a26a', '#6b4a30', '#efdcb4', '#2e2018'], body: [
    '................',
    '.........dd..dd.',
    '.........dad.ad.',
    '........baaaaaa.',
    '.......bbaaeaea.',
    '......bbaaaaaaaa',
    '.....bbaaaaacddd',
    '...abaaaaaaaccc.',
    '..aaabaaabaacc..',
    '.baaaaaaaaaac...',
    '.baabaaabaaac...',
    'dbaaaaaaaaaa....',
    'd..baaccccab....'] },
  rabbit: { legs: LEGS_QUAD, pal: ['#e8e2ee', '#b9aec6', '#ffffff', '#f29db4'], body: [
    '.........aa.aa..',
    '.........ad.ad..',
    '.........ad.ad..',
    '.........ad.ad..',
    '.........aa.aa..',
    '........aaaaaaa.',
    '........aaaaeaa.',
    '........aaaaaaad',
    '.....aaaaaaaccc.',
    '...aaaaaaaaaac..',
    '.ccaaaaaaaaaa...',
    '.ccaaacccccaa...',
    '..baaccccccab...'] },
  bird: { legs: LEGS_BIRD, pal: ['#4aa3ff', '#2064b8', '#ffe9a8', '#ff9f1c'], body: [
    '................',
    '................',
    '................',
    '.......aaaa.....',
    '......aaaaaa....',
    '......aaaaeaa...',
    '......aaaaaaddd.',
    '..b...aaaaaadd..',
    '.bb..aaaaaaa....',
    '.bbbbbbbbaaa....',
    '..bbbbbbbbcc....',
    '...aabbbbccc....',
    '.....aacccc.....'] },
  squirrel: { legs: LEGS_QUAD, pal: ['#c9702e', '#8d4517', '#f6dcb2', '#5b2e0e'], body: [
    '..aaaa..........',
    '.aaaaaa.........',
    'aabbbaaa........',
    'aab..baa.a..a...',
    'aa....aa.aaaa...',
    'aab....aaaaaaa..',
    '.aab...aaaaeaa..',
    '.aab...aaaaaaak.',
    '..aab..aaaaccc..',
    '..aabaaaaaaccd..',
    '...aaaaaacccddd.',
    '...aaaaaacccdd..',
    '...baaaaaccab...'] },
  lynx: { legs: LEGS_QUAD, pal: ['#d8b07a', '#9a7040', '#fff2d6', '#3b2a1a'], body: [
    '................',
    '.........d....d.',
    '.........d....d.',
    '.........aa..aa.',
    '.........aaaaaa.',
    '........aaaeaaea',
    '........caaaaaac',
    '.d......ccaaakcc',
    '.aa......ccccccc',
    '..aaaaaaaaaaccc.',
    '...abaabaabaac..',
    '...aaaaaaaaaaa..',
    '...baacccccaab..'] },
  cheetah: { legs: LEGS_QUAD, pal: ['#f4bd3c', '#b97f10', '#fff3c4', '#2a1d08'], body: [
    '................',
    '................',
    '..........a...a.',
    '..........aaaaa.',
    '.........aaaeaea',
    '.........aaaaaaa',
    '.d.......aadccck',
    '.a........adcccc',
    '.d........aaacc.',
    '.aaaadaaadaaaa..',
    '..aadaaadaaaaa..',
    '...aaadaaadaaa..',
    '...baacccccaab..'] },
  lion: { legs: LEGS_QUAD, pal: ['#e8a33d', '#8a3f0c', '#ffe2a0', '#b35412'], body: [
    '................',
    '........ddddddd.',
    '.......ddddddddd',
    '.......ddaaaaadd',
    '.......daaeaaead',
    '.......daaaaaaad',
    '.b.....dacckkccd',
    'b......ddccccccd',
    'a......dddccccdd',
    'aaaaaaaadddddddd',
    '..aaaaaaaddddd..',
    '...aaaaaaaaaaa..',
    '...baacccccaab..'] },
  elephant: { legs: LEGS_APE, pal: ['#9aa3b5', '#636c80', '#c9d0de', '#f5efe0'], body: [
    '................',
    '................',
    '.......aaaaaaa..',
    '......baaaaaaaa.',
    '.....bbbaaaaeaa.',
    '..aaabbbbaaaaaaa',
    '.aaaabbbbaaaaaaa',
    'aaaaabbbbaaadaaa',
    'aaaaaabbaaaddaaa',
    'aaaaaaaaaadd..aa',
    'aaaaaaaaaaa...aa',
    '.aaaaaaaaaa..aa.',
    '.aacccccaaa..aa.'] },
  giraffe: { legs: LEGS_QUAD, pal: ['#f2c14e', '#9b5a14', '#fff0b8', '#7a3e06'], body: [
    '..........d.d...',
    '..........aaaa..',
    '..........aaeaa.',
    '..........aaaacc',
    '.........baa.cc.',
    '.........adb....',
    '.........baa....',
    '.........aad....',
    '.d.......daa....',
    '.aaaaaaaaaaa....',
    '.aadaadaadaa....',
    '..aaaaaaaaaa....',
    '..bdacccadab....'] },
  wolf: { legs: LEGS_QUAD, pal: ['#8d93a1', '#4e5362', '#e4e7ee', '#2b2e38'], body: [
    '................',
    '................',
    '.........a...a..',
    '.........ad.da..',
    '.........aaaaa..',
    '........aaaeaea.',
    '........aaaaaaaa',
    '.bb.....aacccccd',
    'bbbb.....ccccccc',
    '.bbbaaaaaaaacww.',
    '...aaaaaaaaaac..',
    '...aaaaaaaaaac..',
    '...baacccccaab..'] },
  owl: { legs: LEGS_BIRD, pal: ['#9b7350', '#5d3f26', '#f0dfc0', '#e8a020'], body: [
    '....a......a....',
    '....aa....aa....',
    '....aaaaaaaa....',
    '...awwwaawwwa...',
    '...awewaawewa...',
    '...awwwddwwwa...',
    '...aaaaddaaaa...',
    '..baccccccccab..',
    '.bbacbcbcbccabb.',
    '.bbaccccccccabb.',
    '.bbacbcbcbccabb.',
    '..baccccccccab..',
    '....aaccccaa....'] },
  bear: { legs: LEGS_APE, pal: ['#7b4a26', '#4a2810', '#c99b6d', '#1c0e05'], body: [
    '................',
    '................',
    '........aa...aa.',
    '........acaaaca.',
    '........aaaaaaa.',
    '.......aaaeaaea.',
    '.......aaaaaaaaa',
    '.......aaaccccdd',
    '..aaaaaaaaacccc.',
    '.aaaaaaaaaaaccc.',
    'aaaaaaaaaaaaaa..',
    'aaaaaaaaaaaaaa..',
    '.baaaabbbaaaab..'] },
  monkey: { legs: LEGS_APE, pal: ['#8a5a32', '#57341a', '#f1c9a0', '#3a1f0c'], body: [
    '................',
    '................',
    '.......aaaaaa...',
    '......aaaaaaaa..',
    '.....caccccccac.',
    '.....caceccecac.',
    '.aa...acccccca..',
    'a..a..accddcca..',
    'a.....aaccccaa..',
    'a....aaaaaaaa...',
    'a...aaaccccaaa..',
    '.a.aa.accccc.aa.',
    '..aaa.aaccaa.cc.'] },
  gorilla: { legs: LEGS_APE, pal: ['#44424f', '#24222c', '#9d9aaa', '#111016'], body: [
    '................',
    '......aaaaaa....',
    '.....aaaaaaaa...',
    '.....addddddda..',
    '.....acceccecc..',
    '.....acccccccc..',
    '...aaacckkkkcaa.',
    '..aaaaaccccccaaa',
    '.aaabaaccccaabaa',
    '.aabbaccccccabba',
    '.aab.accccccaaba',
    '.aab.aaccccaa.ba',
    '.ccc.baaaaaab.cc'] },
  hawk: { legs: LEGS_BIRD, pal: ['#a0522d', '#5a2a12', '#f3e3c3', '#f2c200'], body: [
    '................',
    '................',
    '........cccc....',
    '.......cccccc...',
    '.......ccccecc..',
    '.......ccccccddd',
    '.bb....aacccc.dd',
    'bbbb..aaaaac....',
    'bbbbbbbbaaaa....',
    '.bbbbbbbbacc....',
    '..bbbbbbbccc....',
    'bb.aabbbcccc....',
    'bbbb.aaccccc....'] },
  penguin: { legs: LEGS_BIRD, pal: ['#2b3350', '#141a30', '#ffffff', '#ff9f1c'], body: [
    '................',
    '.....aaaaaa.....',
    '....aaaaaaaa....',
    '....aaaaawea....',
    '....aaaaawwaddd.',
    '....aaaaaaaadd..',
    '....aadddcca....',
    '...baacccccca...',
    '..bbaccccccccb..',
    '..b.acccccccc.b.',
    '.bb.acccccccc.bb',
    '....acccccccc...',
    '.....acccccc....'] },
  seal: { legs: LEGS_NONE, pal: ['#8fa2b8', '#566678', '#dce6f0', '#1d2733'], body: [
    '................',
    '................',
    '................',
    '................',
    '.........aaaaa..',
    '........aaaaaaa.',
    '........aaaaeaa.',
    '.......aaaaaaaad',
    '......aaaaaaccw.',
    'b....aaaaaaaccc.',
    'bb.aaaaaaaaacc..',
    'bbaaaacccccccc..',
    '.aaacccccbbccc..'] },
  polarbear: { legs: LEGS_APE, pal: ['#f3f6fb', '#b8c6da', '#ffffff', '#22262e'], body: [
    '................',
    '................',
    '........aa...aa.',
    '........abaaaba.',
    '........aaaaaaa.',
    '.......aaaeaaea.',
    '.......aaaaaaaaa',
    '.......aaaccccdd',
    '..aaaaaaaaacccc.',
    '.aaaaaaaaaaaccc.',
    'aaaaaaaaaaaaaa..',
    'aaaaaaaaaaaaaa..',
    '.baaaabbbaaaab..'] },
  camel: { legs: LEGS_QUAD, pal: ['#cfa15f', '#8c6330', '#f0d6a6', '#47300f'], body: [
    '................',
    '...........aaaa.',
    '...........aaeaa',
    '...........aaaaa',
    '..........aaacck',
    '....aaa...aa.cc.',
    '...aaaaa..aa....',
    '..aaaaaaa.aa....',
    '.baaaaaaaaaa....',
    'baaaddddaaaa....',
    'b.aaddddaaaa....',
    '..aaaaaaaaaa....',
    '..bacccccaab....'] },
  scorpion: { legs: LEGS_QUAD, pal: ['#c0392b', '#7b1c13', '#ff8a65', '#2b0805'], body: [
    '................',
    '....aaaa........',
    '...aabbaa.......',
    '..aab..aad......',
    '..aa....dd......',
    '.aab.....d......',
    '.aa.........aa..',
    '.aab.......aa.a.',
    '..aa.......a....',
    '..aab..aaaaaa...',
    '...aabaaaaeaea..',
    '....aaaaaaaaaaaa',
    '...baccccccaaa.a'] },
  snake: { legs: LEGS_NONE, pal: ['#5cb338', '#2f6b17', '#e9f5a1', '#e63946'], body: [
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '..........aaaa..',
    '.........aaaaea.',
    '.........aaaaaad',
    '.........acccc.d',
    '..aaa....aac....',
    'b.abaa..aaac....',
    'bbac.aaaaacc....'] }
};

function shadeHex(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = v => clamp(Math.round(v + amt), 0, 255);
  return 'rgb(' + f(n >> 16) + ',' + f((n >> 8) & 255) + ',' + f(n & 255) + ')';
}

function rasterize(rows, colors) {
  const c = document.createElement('canvas');
  c.width = rows[0].length;
  c.height = rows.length;
  const g = c.getContext('2d');
  for (let y = 0; y < rows.length; y++) {
    for (let x = 0; x < rows[y].length; x++) {
      const col = colors[rows[y][x]];
      if (!col) continue;
      g.fillStyle = col;
      g.fillRect(x, y, 1, 1);
    }
  }
  return c;
}

const spriteCache = {};

function animalSprite(kind, frame, mode) {
  const key = kind + frame + mode;
  if (spriteCache[key]) return spriteCache[key];
  const a = ART[kind];
  const eye = { evil: '#ff2bd6', free: '#1a1020', orion: '#3df5ff', shadow: '#ff2bd6', spirit: '#ffffff', moon: '#ffffff', shade: '#b79bff' }[mode];
  let pal = a.pal.slice();
  if (mode === 'evil') pal = pal.map(c => shadeHex(c, -28));
  if (mode === 'shadow') pal = ['#2a1440', '#160822', '#4b2a70', '#7d2ea8'];
  if (mode === 'moon') pal = ['#9fc0ff', '#5a7fd0', '#e6f0ff', '#ffffff'];
  if (mode === 'spirit') pal = ['#ffc93a', '#a86410', '#fff3b8', '#fff8dc'];
  if (mode === 'shade') pal = ['#4b2f96', '#2c1a63', '#7657d0', '#b79bff'];
  const colors = { a: pal[0], b: pal[1], c: pal[2], d: pal[3], k: '#14101c', w: '#ffffff', e: eye };
  const spr = rasterize(a.body.concat(a.legs[frame]), colors);
  spriteCache[key] = spr;
  return spr;
}

/* ---------- Orion: 16x24, four poses ---------- */
const ORION_TOP = [
  '................',
  '.....yyyyyy.....',
  '....yyyyyyyy....',
  '...yyyyyyyyyy...',
  '...yyysssssyy...',
  '...yyssesses....',
  '...ysssesses....',
  '....sbsssssb....',
  '....ssssmmss....',
  '.....ssssss.....',
  '..rrrrrrrrrr....',
  '.rrrtttttttt....'
];

const ORION_POSES = {
  idle: [
    'rrrtttgttttts...', 'rr.ttgggttt.s...', 'rr.tttgtttt.....', 'r..tttttttt.....',
    'r..oooooooo.....', '...pppppppp.....', '...ppp..ppp.....', '...ppp..ppp.....',
    '...ppp..ppp.....', '...ppp..ppp.....', '...kkk..kkk.....', '...kkkk.kkkk....'],
  run1: [
    'rrrtttgtttttt...', 'rrrttgggttt.ss..', 'rr.tttgtttt.....', '...tttttttt.....',
    '...oooooooo.....', '...pppppppp.....', '..ppp...pppp....', '.ppp.....ppp....',
    '.pp.......ppp...', 'kpp........pp...', 'kk.........kk...', 'k..........kkk..'],
  run2: [
    'rr.tttgtttt.....', 'rrsttgggttts....', 'rrstttgttt.s....', 'r..tttttttt.....',
    '...oooooooo.....', '....pppppp......', '....pppppp......', '.....pppp.......',
    '.....pppp.......', '.....pp.pp......', '.....kk.kk......', '.....kkkkkk.....'],
  jump: [
    'rrrtttgtttttss..', 'rrrttgggttt.....', 'rrrtttgtttt.....', 'rr.tttttttt.....',
    'r..oooooooo.....', 'r..ppppppppp....', '...ppp...ppp....', '..ppp....ppp....',
    '..pp.....kkk....', '.kkk.....kkkk...', '.kkkk...........', '................'],
  ouch: [                                        // arms and legs thrown wide
    '.srrttgttrrrs...', 'ss.ttgggttt.ss..', 's..tttgtttt..s..', '...tttttttt.....',
    '..roooooooo.r...', '..pppppppppp....', '.ppp......ppp...', '.pp........pp...',
    'kpp........ppk..', 'kk..........kk..', 'kk..........kk..', '................']
};

const ORION_COLORS = {
  y: '#ffcf4d', s: '#f3b995', b: '#ef9d86', e: '#2b1b4a', w: '#ffffff', m: '#b5574e', r: '#e0364f',
  t: '#3a58c7', g: '#fff59a', o: '#6b3f1d', p: '#2c2f4a', k: '#7a4a21'
};

const orionSprites = {};

for (const pose in ORION_POSES) {
  orionSprites[pose] = rasterize(ORION_TOP.concat(ORION_POSES[pose]), ORION_COLORS); orionSprites[pose].hero = true;
}

/* ---------- cosmetics: outfits (coins) and masks ---------- */
const OUTFITS = [
  { id: 'classic', name: 'Spiritwalker', price: 0, colors: {} },
  { id: 'ranger', name: 'Forest Ranger', price: 300, colors: { r: '#c9a227', t: '#2f7d46', g: '#e9f7a8', p: '#4a3a28' } },
  { id: 'frost', name: 'Frost Walker', price: 450, colors: { r: '#e9f8ff', t: '#3fa6c9', g: '#ffffff', p: '#27506e', k: '#c9dbe8' } },
  { id: 'sunset', name: 'Sunset Rider', price: 550, colors: { r: '#7b2d8e', t: '#e8742a', g: '#ffe08a', p: '#5a2438' } },
  { id: 'midnight', name: 'Midnight', price: 700, colors: { r: '#8a5cff', t: '#1d1b3f', g: '#9ff3ff', p: '#14122b', k: '#3a3560' } },
  { id: 'royal', name: 'Golden Royal', price: 1500, colors: { r: '#b3122f', t: '#f0b323', g: '#ffffff', p: '#7a4a08', k: '#4a2a08' } },
  { id: 'safari', name: 'Safari Scout', price: 400, colors: { r: '#d9772b', t: '#b89a5a', g: '#fff4c8', p: '#6a5432', k: '#4a3218', 1: '#c9a96a', 2: '#6a4a26' },
    rows: { 0: '.....111111.....', 1: '....11111111....', 2: '....22222222....', 3: '.11111111111111.' } },
  { id: 'parka', name: 'Snow Parka', price: 600, colors: { r: '#2f86c9', t: '#e0364f', g: '#ffffff', p: '#2a3a66', k: '#e8f4ff', 1: '#c92c48', 2: '#f4fbff' },
    rows: { 0: '....11111111....', 1: '...1111111111...', 2: '..111111111111..', 3: '..122222222221..', 4: '..12........21..', 5: '..12........21..', 6: '..12........21..', 7: '..12........21..', 8: '..12........21..', 9: '..122222222221..' } },
  { id: 'ninja', name: 'Night Ninja', price: 650, colors: { r: '#c4243c', t: '#23243a', g: '#c4243c', p: '#1a1b2c', k: '#11121f', o: '#c4243c', 1: '#23243a', 2: '#c4243c' },
    rows: { 0: '................', 1: '.....111111.....', 2: '....11111111....', 3: '...2222222222...', 4: '.2211......11...', 5: '2..1............', 6: '...1............', 7: '....11111111....', 8: '....11111111....', 9: '.....111111.....' } },
  { id: 'pirate', name: 'Sea Captain', price: 800, colors: { r: '#1c1c2e', t: '#a8243a', g: '#ffd23f', p: '#2b2438', k: '#17121c', o: '#ffd23f', 1: '#211a2a', 2: '#ffd23f', 3: '#f4f0fa' },
    rows: { 0: '....11111111....', 1: '...1111331111...', 2: '..111113311111..', 3: '.11222222222211.' } },
  { id: 'wizard', name: 'Star Wizard', price: 900, colors: { r: '#5b2fb0', t: '#3a2478', g: '#ffe45c', p: '#2a1a58', k: '#1d1240', o: '#ffe45c', 1: '#9a6cff', 2: '#6a3fc4', 3: '#ffe45c' },
    rows: { 0: '.......11.......', 1: '......1111......', 2: '.....113111.....', 3: '..222222222222..' } },
  { id: 'astro', name: 'Astronaut', price: 1100, colors: { r: '#ff8a2b', t: '#e9eef8', g: '#3fa6ff', p: '#c3ccdc', k: '#7d879c', o: '#ff8a2b', 1: '#dfe8f8', 3: '#8fd8ff' },
    rows: { 0: '....11111111....', 1: '...11......11...', 2: '..113.......11..', 3: '..13.........1..', 4: '..1..........1..', 5: '..1..........1..', 6: '..1..........1..', 7: '..1..........1..', 8: '..1..........1..', 9: '..111111111111..' } }
];

/* prizes from the five side detours */
OUTFITS.push(
  { id: 'skylark', name: 'Skylark', price: null, prize: true, how: 'Prize: Sky Rings, in the Grasslands.', colors: { r: '#2f7fd0', t: '#46a6ff', g: '#ffe45c', p: '#1f4f8a', k: '#14345c', o: '#ffa42b', 1: '#46a6ff', 2: '#ffa42b', 3: '#ffffff' },
    rows: { 0: '.......131......', 1: '.....111111.....', 2: '....11111111....', 3: '...1122222211...' } },
  { id: 'cheetahcoat', name: 'Cheetah Coat', price: null, prize: true, how: 'Prize: Stampede Sprint, in the Savanna.', colors: { r: '#4a2f10', t: '#f0b23a', g: '#fff0d0', p: '#c98a24', k: '#4a2f10', o: '#4a2f10', 1: '#f7c354', 2: '#4a2f10' },
    rows: { 0: '...11......11...', 1: '...121....121...', 2: '....11211211....', 3: '...1121111211...' } },
  { id: 'salmon', name: 'Salmon Suit', price: null, prize: true, how: 'Prize: Salmon Run, in the Forest.', colors: { r: '#e2604e', t: '#ff8a70', g: '#ffd9cc', p: '#c94f48', k: '#7a2a30', o: '#ffc4b0', 1: '#ff8a70', 2: '#c94f48', 3: '#ffffff', 4: '#1a1020' },
    rows: { 0: '.......22.......', 1: '.....111111.....', 2: '....13411431....', 3: '...1111111111...' } },
  { id: 'tuxedo', name: 'Penguin Tux', price: null, prize: true, how: 'Prize: Ice Chute, in the Tundra.', colors: { r: '#ff9a2a', t: '#1c2440', g: '#ffffff', p: '#141a30', k: '#ff9a2a', o: '#ff9a2a', 1: '#1c2440', 2: '#ffffff', 3: '#ff9a2a' },
    rows: { 0: '.....111111.....', 1: '....11111111....', 2: '...1122112211...', 3: '...1111331111...' } },
  { id: 'serpent', name: 'Serpent Scales', price: null, prize: true, how: 'Prize: Serpent Feast, in the Desert.', colors: { r: '#d8c23a', t: '#5f9a24', g: '#f4ec9a', p: '#3f6a18', k: '#263f0e', o: '#ff3b5c', 1: '#7ab52c', 2: '#d8c23a', 3: '#ffffff' },
    rows: { 0: '.....111111.....', 1: '....12121212....', 2: '...1311111131...', 3: '...2121212121...' } }
);

/* the rarest outfit of all */
OUTFITS.push(
  { id: 'champion', name: 'Kings\u2019 Champion', price: null, prize: true, how: 'Prize: Trial of Kings, on the World Map.', colors: { r: '#7a1fa2', t: '#f3efe2', g: '#ffd23f', p: '#4a2a6a', k: '#ffd23f', o: '#ffd23f', 1: '#ffd23f', 2: '#ff5c74' },
    rows: { 0: '...1..1..1..1...', 1: '...1112112111...', 2: '...1111111111...' } },
  { id: 'sheep', name: 'Golden Sheep', price: null, prize: true, how: 'Coveted: join the rare Golden Sheep.',
    colors: { '1': '#ffd23f', '2': '#fff3b0', '3': '#b87a10', r: '#fff3b0', t: '#ffc21a', g: '#ffffff', p: '#b87a10', k: '#4a2e08', o: '#fff3b0' },
    rows: { 0: '....12.21.21....', 1: '..331111111133..', 2: '.3221111111122..', 3: '.3.121212121.3..', 4: '..321......123..', 5: '...1............', 9: '...111111111....' } }
);

/* masks repaint the upper part of Orion's face; '.' leaves it alone */
const MASKS = [
  { id: 'none', name: 'No mask', price: 0 },
  { id: 'owl', name: 'Owl Mask', price: null, how: 'Reward: cross a moon bridge in the forest.',
    colors: { '1': '#6b4327', '2': '#fff0d4', '3': '#ffb52e', '4': '#1a0c10', '5': '#e89a22' },
    rows: { 0: '..11........11..', 1: '..1111111111111.', 2: '..1111111111111.', 3: '..1122211122211.', 4: '..1223322233221.', 5: '..1234422244321.', 6: '..1223325233221.', 7: '...12222555221..', 8: '....111125111...' } },
  { id: 'fox', name: 'Fox Mask', price: 550,
    colors: { '1': '#e8742a', '2': '#fff1dc', '3': '#ffd23f', '4': '#2a120c' },
    rows: { 0: '....1......1....', 1: '....11....11....', 2: '....121111121...', 4: '...11111111111..', 5: '...11131111311..', 6: '...11141111411..', 7: '....222222222...', 8: '.......22244....' } },
  { id: 'bunny', name: 'Bunny Ears', price: 400,
    colors: { '1': '#f4f0fa', '2': '#f29db4' },
    rows: { 0: '....121..121....', 1: '....121..121....', 2: '....121111121...', 3: '...1111111111...' } }
];

const SKIN_POSES = ['idle', 'run1', 'run2', 'jump', 'ouch'];

function makeOrion(pose, outfit, mask) {
  const o = OUTFITS.find(x => x.id === outfit) || OUTFITS[0];
  const m = MASKS.find(x => x.id === mask) || MASKS[0];
  const rows = ORION_TOP.concat(ORION_POSES[pose]).map((row, i) => {
    for (const over of [o.rows && o.rows[i], m.rows && m.rows[i]])     // headgear first, then the mask
      if (over) row = [...row].map((ch, x) => over[x] && over[x] !== '.' ? over[x] : ch).join('');
    return row;
  });
  const cols = Object.assign({}, ORION_COLORS, o.colors, m.colors || {}); cols.P = shadeHex(cols.p, -12); cols.K = shadeHex(cols.k, -26);
  const c = rasterize(rows, cols); c.hero = true; return c;
}

let wornKey = 'classic|none';

function ensureSkin() {
  if (Save.mask === 'sheep') { Save.outfit = 'sheep'; Save.mask = 'none'; }   // it used to be a mask
  const key = Save.outfit + '|' + Save.mask;
  if (key === wornKey) return;
  wornKey = key;
  for (const pose of SKIN_POSES) orionSprites[pose] = makeOrion(pose, Save.outfit, Save.mask);
}

const previewCache = {};

function orionPreview(outfit, mask) {
  const k = outfit + '|' + mask;
  return previewCache[k] || (previewCache[k] = makeOrion('idle', outfit, mask));
}

function ownsSkin(item) { return item.price === 0 || !!Save.skins[item.id] || (item.id === 'serpent' && !!Save.skins.sandserpent); }   // early desert prizes used the old name

let wardrobeMsg = '', wardrobeTab = 0;

function pickSkin(slot, item, sure) {
  if (!ownsSkin(item)) {
    if (item.price === null) { wardrobeMsg = item.how; Sound.play('deny'); return; }
    if (Save.coins < item.price) { wardrobeMsg = 'You need ' + (item.price - Save.coins) + ' more coins.'; Sound.play('deny'); return; }
    if (!sure) { askToBuy({ name: item.name, say: 'You will put it on right away.', price: item.price, unit: 'coin', have: Save.coins, icon: (x, y) => drawSprite(slot === 'outfit' ? orionPreview(item.id, Save.mask) : orionPreview(Save.outfit, item.id), x, y + 22, 1.9, false), buy: () => pickSkin(slot, item, true) }); return; }
    Save.coins -= item.price;
    Save.skins[item.id] = true;
    Sound.play('buy');
    wardrobeMsg = item.name + ' is yours!';
  } else wardrobeMsg = 'Now wearing: ' + item.name;
  Save[slot] = item.id;
  writeSave();
  ensureSkin();
}

function drawWardrobe() {
  drawDressingRoom();
  text('Wardrobe', 12, 7, 18, '#ffcf4d');
  drawCoin(W - 70, 16, G.time);
  text(String(Save.coins), W - 60, 10, 11, '#ffd23f');
  panel(10, 34, 100, 196, 'rgba(25,18,50,.93)');
  drawSprite(orionSprites[walkPose(G.time * 15)], 60, 196, 4.6, false);
  text('Wearing', 60, 208, 8, '#bfe9ff', 'center');
  const card = (slot, item, x, y, w) => {
    const worn = Save[slot] === item.id, owned = ownsSkin(item);
    UI.button(x, y, w, 57, '', () => pickSkin(slot, item), { color: worn ? '#6a3fc4' : '#2b2347' });
    const spr = slot === 'outfit' ? orionPreview(item.id, Save.mask) : orionPreview(Save.outfit, item.id);
    ctx.globalAlpha = owned ? 1 : 0.5;
    drawSprite(spr, x + w / 2, y + 38, 1.5, false);
    ctx.globalAlpha = 1;
    text(item.name, x + w / 2, y + 39, 6.5, '#fff', 'center');
    text(worn ? 'Wearing' : owned ? 'Owned' : item.price === null ? 'Locked' : item.price + ' coins', x + w / 2, y + 48, 6.5, worn ? '#9dff8a' : owned ? '#bfe9ff' : '#ffd23f', 'center');
  };
  UI.button(196, 7, 80, 18, 'Outfits', () => { wardrobeTab = 0; wardrobeMsg = ''; }, { color: wardrobeTab ? '#2b2347' : '#6a3fc4' });
  UI.button(280, 7, 80, 18, 'Prizes', () => { wardrobeTab = 1; wardrobeMsg = ''; }, { color: wardrobeTab ? '#6a3fc4' : '#2b2347' });
  if (!wardrobeTab) {
    text('Outfits', 118, 27, 8, '#d8d0ee');
    OUTFITS.filter(it => !it.prize).forEach((it, i) => card('outfit', it, 118 + (i % 6) * 59, 37 + Math.floor(i / 6) * 61, 56));
    text('Masks', 118, 161, 8, '#d8d0ee');
    MASKS.filter(it => it.id !== 'owl').forEach((it, i) => card('mask', it, 118 + i * 71, 171, 68));   // the owl mask is under Prizes
  } else {
    text('Earned, never bought', 118, 29, 8, '#d8d0ee');
    const prizes = OUTFITS.filter(it => it.prize).map(it => ['outfit', it]).concat([['mask', MASKS.find(m => m.id === 'owl')]]);
    prizes.forEach(([slot, it], i) => {
      const x = 118 + (i % 5) * 71, y = 41 + Math.floor(i / 5) * 66;
      card(slot, it, x, y, 68);
      const from = it.keeper ? 'All 20 secret rooms' : it.vault ? 'A hidden door' : it.id === 'sheep' ? 'Rare encounter' : it.id === 'owl' ? 'Moon bridge' : it.how.replace('Prize: ', '').split(',')[0];
      text(from, x + 34, y + 58, 6, '#bfe9ff', 'center');
    });
  }
  text(wardrobeMsg, W / 2 + 54, wardrobeTab ? 242 : 234, 9, '#9dff8a', 'center');
  backButton();
}

function drawSprite(spr, x, y, scale, flip, squashX, squashY) {
  if (spr.hero && scale >= 1.3) { heroShown(spr, x, y, scale, flip, squashX, squashY); return; }
  const w = spr.width * scale * (squashX || 1);
  const h = spr.height * scale * (squashY || 1);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(x), Math.round(y));
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(spr, -w / 2, -h, w, h);
  if (spr.width === 16 && scale > 1.01) steadyEyes(spr, w, h, scale);
  ctx.restore();
}
/* enlarged by an odd amount, one eye would come out wider than the other: both are drawn again, alike, with a little light in them when there is room */
const eyeCells = new WeakMap();
function eyesOf(spr) {
  let e = eyeCells.get(spr); if (e) return e; const w = spr.width, n = Math.min(12, spr.height), d = spr.getContext('2d').getImageData(0, 0, w, n).data, dark = (x, y) => { const i = (y * w + x) * 4; return x >= 0 && x < w && y >= 0 && y < n && d[i] === 43 && d[i + 1] === 27 && d[i + 2] === 74 && d[i + 3] > 250; };
  e = []; for (let x = 0; x < w; x++) for (let y = 0; y < n; y++) if (dark(x, y) && dark(x, y + 1) && !dark(x, y - 1) && !dark(x, y + 2) && !dark(x - 1, y)) { const wide = dark(x + 1, y) ? 2 : 1, i = (y * w + x - 1) * 4; e.push([x, y, 'rgb(' + d[i] + ',' + d[i + 1] + ',' + d[i + 2] + ')', d[i + 3], wide]); }
  if (e.length !== 2 || e[0][1] !== e[1][1] || !e[0][3] || !e[1][3]) e = []; eyeCells.set(spr, e); return e;
}
function steadyEyes(spr, w, h, scale) {
  const kx = w / spr.width, ky = h / spr.height, eh = Math.max(2, Math.round(2 * ky)); 
  for (const [x, y, skin, , wide] of eyesOf(spr)) {
    const ew = Math.max(1, Math.round(kx * wide)), x0 = Math.floor(x * kx - w / 2), x1 = Math.ceil((x + wide) * kx - w / 2), top = Math.round(y * ky - h), ex = Math.round((x + wide / 2) * kx - w / 2 - ew / 2); ctx.fillStyle = skin; ctx.fillRect(x0, top, x1 - x0, eh); ctx.fillStyle = '#2b1b4a'; ctx.fillRect(ex, top, ew, eh);
    if (scale >= 2.5) { const g = Math.max(1, Math.round(kx * .38)), inset = ew > 3 ? 1 : 0; ctx.fillStyle = '#46367e'; ctx.fillRect(ex + inset, top + eh - g - inset, ew - inset * 2, g); ctx.fillStyle = '#ffffff'; ctx.fillRect(ex + inset, top + inset, g, g); }
  }
}

const batFrames = {};

function batSprite(frame, mode) {
  const key = frame + mode;
  if (batFrames[key]) return batFrames[key];
  const c = document.createElement('canvas'); c.width = 40; c.height = 26;
  const g = c.getContext('2d');
  const shadow = mode === 'shadow';
  const fur = shadow ? '#12061f' : '#5a4270', wing = shadow ? '#1d0c30' : '#3b2a52', bone = shadow ? '#2a1440' : '#8a6aa8';
  const eye = shadow || mode === 'evil' ? '#ff2bd6' : mode === 'orion' ? '#3df5ff' : '#ffd23f';
  const lift = [-8, -3, 4, -3][frame];
  for (const d of [-1, 1]) {
    poly(g, [[20, 12], [20 + d * 9, 8 + lift * .6], [20 + d * 19, 11 + lift], [20 + d * 15, 14 + lift * .7], [20 + d * 13, 18 + lift * .5], [20 + d * 9, 16 + lift * .2], [20 + d * 6, 20], [20, 18]], wing);
    g.strokeStyle = bone; g.lineWidth = 1; g.beginPath(); g.moveTo(20, 13); g.lineTo(20 + d * 9, 9 + lift * .6); g.lineTo(20 + d * 18, 11 + lift); g.stroke();
  }
  disc(g, 20, 17, 5, 7, fur); disc(g, 20, 11, 5.5, 5, fur);
  poly(g, [[15, 9], [15, 1], [20, 7]], fur); poly(g, [[25, 9], [25, 1], [20, 7]], fur);
  g.fillStyle = eye; g.fillRect(17, 10, 2, 2); g.fillRect(22, 10, 2, 2);
  g.fillStyle = '#fff'; g.fillRect(18, 14, 1, 2); g.fillRect(21, 14, 1, 2);
  g.fillStyle = bone; g.fillRect(17, 23, 2, 3); g.fillRect(22, 23, 2, 3);
  return (batFrames[key] = c);
}

function drawAnimal(kind, x, y, scale, flip, t, mode, moving, sx, sy) {
  if (kind === 'bat') {
    const f = moving ? Math.floor(t * 12) % 4 : Math.floor(t * 2) % 2;
    drawSprite(batSprite(f, mode || 'free'), x, y, scale * 0.68, flip, sx, sy);
    return;
  }
  if (kind === 'owl') {
    drawOwl(x, y, scale, flip, t, mode, moving ? 'flap' : 'perch', undefined, sx, sy);
    return;
  }
  const frame = moving ? Math.floor(t * 7) % 2 : 0;
  drawSprite(turned(animalSprite(kind, frame, mode || 'free'), kind, TURN), x, y, scale, flip, sx, sy);
}

function drawCrown(x, y, s, t) {
  const rows = ['y...y...y', 'yy.yyy.yy', 'yyyyyyyyy', 'yryybyyry', 'ooooooooo'];
  if (!spriteCache.crown) {
    spriteCache.crown = rasterize(rows, { y: '#ffd84a', r: '#ff3b5c', b: '#38b6ff', o: '#c98a00' });
  }
  drawSprite(spriteCache.crown, x, y + Math.sin(t * 3) * 1.5, s, false);
}

/* ---------- small procedural icons ---------- */
const COIN_FRAMES = [
  ['...kkkk...', '..kwwyyk..', '.kwyyyyok.', '.kwyoyyok.', 'kwyooooyok', 'kwyooooyok', 'kwyyooyyok', 'kyyoyyoyok', '.kyyyyyok.', '.kyyyyook.', '..kooook..', '...kkkk...'],
  ['....kk....', '...kwyk...', '..kwyyok..', '..kwyyok..', '..kwoook..', '..kwoook..', '..kwyoyk..', '..kyoyok..', '..kyyyok..', '..kyyook..', '...kook...', '....kk....'],
  ['....kk....', '....wo....', '...kwok...', '...kwok...', '...kwok...', '...kwok...', '...kwok...', '...kwok...', '...kwok...', '...kyok...', '....yo....', '....kk....']
];

function drawCoin(x, y, t) {
  const f = [0, 1, 2, 1][Math.floor(t * 6) % 4], key = 'coin' + f;
  if (!spriteCache[key]) spriteCache[key] = rasterize(COIN_FRAMES[f], { k: '#5a3200', y: '#ffd23f', o: '#d98e0e', w: '#fff6b0' });
  drawSprite(spriteCache[key], x, y + 6, 1, false);
}

const STAR_ROWS = ['.......k.......', '......kwk......', '......kwk......', '.....kwyok.....', 'kkkkkkwyokkkkkk', 'kwwwwwyyyyooook', '.kwwyyyyyyyook.', '..kwyyyyyyyok..', '...kyyyyyyok...', '...kyyyyyyok...', '..kyyyokyyook..', '..kyyok.kyook..', '.kyok.....kook.', '.kkk.......kkk.'];

function starSprite(color) {
  const key = 'star' + color;
  if (!spriteCache[key]) spriteCache[key] = rasterize(STAR_ROWS, { k: '#3d1f08', y: color, w: shadeHex(color, 60), o: shadeHex(color, -45) });
  return spriteCache[key];
}

function drawStar(x, y, r, t, color) {
  const s = r * 2 / 15;
  drawSprite(starSprite(color || '#ffd83c'), x, y + 7 * s, s, false);
}

/* a star relic: a gem-hearted star with little square glints circling it */
function drawRelic(x, y, t) {
  const px = (dx, dy, c, n) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x + dx), Math.round(y + dy), n || 1, n || 1); };
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + t * .5; if (i % 2 === 0) px(Math.cos(a) * 14, Math.sin(a) * 14, 'rgba(255,224,120,.55)', 2); }
  drawStar(x, y, 10.5, t);
  poly(ctx, [[x, y - 4], [x + 3, y], [x, y + 4], [x - 3, y]], '#38c8e8');
  poly(ctx, [[x, y - 4], [x - 3, y], [x, y]], '#b8f4ff');
  const k = Math.floor(t * 3) % 4, [gx, gy] = [[-10, -9], [9, -7], [10, 8], [-9, 7]][k];
  for (const [dx, dy] of [[0, 0], [-2, 0], [2, 0], [0, -2], [0, 2]]) px(gx + dx, gy + dy, '#ffffff', 2);
}

function drawHeart(x, y, full) {
  const rows = ['.kk...kk.', 'kwrk.krrk', 'krrrkrrrk', 'krrrrrrrk', '.krrrrrk.', '..krrrk..', '...krk...', '....k....'];
  const key = 'heart' + full;
  if (!spriteCache[key]) {
    spriteCache[key] = rasterize(rows, full
      ? { k: '#3a0611', r: '#ff3b5c', w: '#ffc2cc' }
      : { k: '#3a0611', r: '#4d3b45', w: '#6d5a64' });
  }
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(spriteCache[key], x, y);
}

function drawLock(x, y) {
  ctx.strokeStyle = '#cfcbe0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y - 4, 7, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#f5d67b';
  ctx.fillRect(x - 11, y - 4, 22, 18);
  ctx.fillStyle = '#4a3300';
  ctx.fillRect(x - 2, y + 1, 4, 8);
}

