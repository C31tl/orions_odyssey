/* ---------------------------------------------------------------------
   04  WORLD DATA
   --------------------------------------------------------------------- */

/* Every possessable animal: stats used both as an enemy and as a form. */
const ANIMALS = {
  goldsheep: { name: 'Golden Sheep', rare: true, biome: 0, ai: 'hopper', speed: 170, jump: 440, attack: 'melee', reach: 36, breaker: true, heavy: true, flaps: 3, glide: true, swim: true, climb: true, warm: true, ability: 'Everything: triple air jump, glide, swim, climb, smash, tuck under low gaps, golden fleece shield', z: 'Golden headbutt', lore: 'Coveted by every traveler. Most only ever hear the bell.' },
  stag:      { name: 'Great Stag',  rare: true, biome: 0, ai: 'charger', speed: 172, jump: 480, attack: 'herd', heavy: true, ability: 'Calls a herd of spirit deer that tramples foes, breaks cracked stone, and can be ridden across gaps', z: 'Call the herd', lore: 'The meadow goes quiet when it walks through. Even the squirrels stop counting.' },
  rhino:     { name: 'Rhino',       rare: true, biome: 1, ai: 'charger', speed: 150, jump: 380, attack: 'juggernaut', breaker: true, heavy: true, ability: 'Charges until it runs out of breath: foes, thorns, shots and cracked stone all give way', z: 'Horn charge', lore: 'Has never once gone around anything.' },
  panther:   { name: 'Black Panther', rare: true, biome: 2, ai: 'charger', speed: 178, jump: 470, attack: 'blink', climb: true, heavy: true, ability: 'Steps through shadow to the nearest foe. Every strike lets it step again, even in mid-air', z: 'Shadow step', lore: 'If you have seen it, it decided that you could.' },
  snowleopard: { name: 'Snow Leopard', rare: true, biome: 3, ai: 'walker', speed: 172, jump: 490, attack: 'frost', breaker: true, heavy: true, warm: true, ability: 'Its breath freezes foes solid and grows a bridge of ice over gaps, water and thorns. Never cold, never slips', z: 'Frost breath', lore: 'Leaves one footprint, looks at you, and leaves no more.' },
  crocodile: { name: 'Crocodile',   rare: true, biome: 4, ai: 'walker', speed: 145, jump: 375, attack: 'roll', breaker: true, heavy: true, sand: true, swim: true, ability: 'Grabs every foe it touches, spins, and throws them. A torpedo in water. Walks on quicksand', z: 'Death roll', lore: 'Older than the pyramids and in no hurry about it.' },
  rabbit:    { name: 'Rabbit',     biome: 0, ai: 'hopper',  speed: 125, jump: 468, attack: 'kick',  ability: 'High hops. Hold Z for a short burrow under thin walls', z: 'Tap: back kick. Hold: burrow', lore: 'Messengers of the meadow. They know every burrow from here to the sea.' },
  bird:      { name: 'Songbird',   biome: 0, ai: 'flyer',   speed: 118, jump: 310, attack: 'dive',  flaps: 2, ability: '3 jumps: one hop, two flaps. Z in air: dive', z: 'Song (dazes foes)', lore: 'Their morning song is said to keep nightmares away.' },
  squirrel:  { name: 'Squirrel',   biome: 0, ai: 'shooter', speed: 128, jump: 345, attack: 'shot',  shot: 'acorn', ability: 'Its acorns bounce off walls and floors. Hold jump to float on its tail', z: 'Bouncing acorn', lore: 'Has hidden nine thousand acorns and remembers the location of four.' },
  lynx:      { name: 'Lynx',       biome: 0, ai: 'walker',  speed: 138, jump: 525, attack: 'melee', ability: 'The highest jump of all. Stand still to vanish from sight, then ambush', z: 'Claw swipe, or ambush', lore: 'A silent guardian who can clear a cottage roof in one leap.' },
  cheetah:   { name: 'Cheetah',    biome: 1, ai: 'charger', speed: 165, jump: 345, attack: 'dash',  ability: 'Its dash hits top speed: keep running to bowl foes over and cross water and quicksand', z: 'Blazing dash', lore: 'Races the sunset every evening. Current record: a tie.' },
  lion:      { name: 'Lion',       biome: 1, ai: 'walker',  speed: 140, jump: 370, attack: 'roar',  ability: 'Roar dazes everything nearby. Roar again and they charge the next foe for you', z: 'Roar', lore: 'Brave, proud, and extremely particular about his mane.' },
  elephant:  { name: 'Elephant',   biome: 1, ai: 'walker',  speed: 100, jump: 330, attack: 'melee', breaker: true, ability: 'Every landing is a ground pound: opens crates, cracks stone, flattens a tired boss', z: 'Trunk smash', lore: 'Keeper of the savanna\u2019s history. Forgets nothing, forgives most.' },
  giraffe:   { name: 'Giraffe',    biome: 1, ai: 'walker',  speed: 122, jump: 340, attack: 'melee', reach: 34, ability: 'Stretches its neck up to climb ledges', z: 'Tap swing, hold reach', lore: 'Sees storms a full day before they arrive.' },
  wolf:      { name: 'Wolf',       biome: 2, ai: 'charger', speed: 165, jump: 365, attack: 'lunge', ability: 'Hunts with a pack: land a pounce and two more wolves leap at the next foes', z: 'Pack pounce', lore: 'Never travels alone for long. The pack is always listening.' },
  owl:       { name: 'Owl',        biome: 2, night: true, ai: 'flyer',   speed: 115, jump: 300, attack: 'moonbeam', ability: 'Hold jump in air: wingbeat flight. Z in air: talon drop', z: 'Moonbeam (dazes; wakes moon bridges)', lore: 'Librarian of the deep forest. Asks \u201cwho\u201d but already knows.' },
  bear:      { name: 'Bear',       biome: 2, ai: 'walker',  speed: 115, jump: 345, attack: 'melee', breaker: true, ability: 'Swipes knock thrown shots back. Every third swipe shakes the ground', z: 'Heavy swipe', lore: 'Would really like to go back to his nap.' },
  monkey:    { name: 'Monkey',     biome: 2, ai: 'shooter', speed: 140, jump: 365, attack: 'shot',  shot: 'banana', climb: true, ability: 'Its banana comes back. Catch it to throw again: run to meet it and you throw sooner. Climbs walls', z: 'Banana boomerang', lore: 'Considers gravity to be more of a suggestion.' },
  gorilla:   { name: 'Gorilla',    biome: 2, ai: 'charger', speed: 125, jump: 355, attack: 'melee', breaker: true, heavy: true, ability: 'Its punch sends a foe flying into the others. Punch in the air for a ground pound', z: 'Power punch', lore: 'Gentle gardener of the canopy, until someone threatens a friend.' },
  hawk:      { name: 'Hawk',       biome: 2, ai: 'flyer',   speed: 135, jump: 330, attack: 'dive',  flaps: 6, glide: true, ability: 'Fly (6 flaps) and glide. Z in air: dive', z: 'Gust dash', lore: 'Can read a mouse\u2019s name tag from a mile up.' },
  penguin:   { name: 'Penguin',    biome: 3, ai: 'slider',  speed: 112, jump: 340, attack: 'slide', ability: 'Belly-slides under low gaps. Every foe it bowls over keeps it sliding', z: 'Belly slide', lore: 'Formal at all times. Falls over at most of them.' },
  seal:      { name: 'Seal',       biome: 3, ai: 'hopper',  speed: 108, jump: 340, attack: 'shot',  shot: 'bubble', swim: true, ability: 'Its bubbles lift foes into the air, and you can bounce on them. Swims freely', z: 'Bubble trap', lore: 'Sings to the aurora, and on good nights it answers.' },
  polarbear: { name: 'Polar Bear', biome: 3, ai: 'charger', speed: 130, jump: 355, attack: 'melee', breaker: true, warm: true, ability: 'Rolls a snowball that grows, scoops up foes and smashes stone. Never slips or freezes', z: 'Snowball', lore: 'Patient as a glacier, and about as easy to move.' },
  albatross: { name: 'Albatross',  biome: 3, ai: 'flyer',   speed: 140, jump: 335, attack: 'dive',  flaps: 3, glide: true, warm: true, ability: 'Soars farther than any other bird. Its gust hurls foes away, and lifts it higher in the air. Slow on land', z: 'Wing gust', lore: 'Flew round the world once to avoid an awkward goodbye.' },
  camel:     { name: 'Camel',      biome: 4, ai: 'shooter', speed: 125, jump: 370, attack: 'shot',  shot: 'spit', sand: true, ability: 'Spits three ways at once. Walks on quicksand', z: 'Triple spit', lore: 'Knows which oases are real. Charges a modest fee for the information.' },
  scorpion:  { name: 'Scorpion',   biome: 4, ai: 'shooter', speed: 132, jump: 360, attack: 'shot',  shot: 'sting', ability: 'Its stinger goes straight through a whole line of foes', z: 'Piercing sting', lore: 'Terribly misunderstood. Writes poetry.' },
  snake:     { name: 'Snake',      biome: 4, ai: 'walker',  speed: 130, jump: 335, attack: 'melee', small: true, ability: 'Strikes straight through a row of foes; its bite puts them to sleep for longer. Slithers through narrow tunnels', z: 'Fang strike', lore: 'Keeper of the passages beneath the dunes.' },
  armadillo: { name: 'Armadillo',  biome: 4, ai: 'charger', speed: 122, jump: 350, attack: 'dash',  ability: 'Curls up and rolls: rebounds off walls, slips through low gaps, sends shots back', z: 'Cannonball', lore: 'Has solved every problem so far by becoming round.' },
  fox:       { name: 'Fox',        biome: 0, night: true, ai: 'charger', speed: 170, jump: 350, attack: 'lunge', ability: 'Leaves a decoy behind: foes attack it, and it bursts in their faces', z: 'Trick pounce', lore: 'Night shift only. Claims the hens were like that when it arrived.' },
  hedgehog:  { name: 'Hedgehog',   biome: 0, night: true, ai: 'walker',  speed: 120, jump: 345, attack: 'dash',  small: true, ability: 'Rolls, then throws off a ring of quills. Fits narrow gaps', z: 'Quill roll', lore: 'Five thousand spines and not one of them sorry.' },
  bat:       { name: 'Bat',        biome: 2, night: true, ai: 'flyer',   speed: 135, jump: 305, attack: 'dive',  flaps: 4, glide: true, small: true, ability: 'Flap 4 times and glide. Z in air: sonic beam straight down (slow to recharge)', z: 'Echo (dazes foes)', lore: 'Navigates by shouting and listening. Surprisingly effective.' },
  hyena:     { name: 'Hyena',      biome: 1, night: true, ai: 'walker',  speed: 150, jump: 380, attack: 'roar',  ability: 'Its laugh is catching: it hops from foe to foe, up to six in a row', z: 'Catching laugh', lore: 'Nobody has ever heard the joke. It must be very good.' }
};

/* who guards a level: its story belongs to that animal, whoever else moves in */
const guardKind = (b, l) => l === 6 ? BIOMES[b].king : BIOMES[b].guards ? BIOMES[b].guards[l] : BIOMES[b].animals[l % BIOMES[b].animals.length];
const ANIMAL_ORDER = Object.keys(ANIMALS).sort((a, b) => !!ANIMALS[a].rare - !!ANIMALS[b].rare || !!ANIMALS[a].night - !!ANIMALS[b].night);   // the golden sheep comes last

const BIOMES = [
  { key: 'grass', name: 'Grasslands', music: 'grass', king: 'rabbit', kingName: 'King Thistlefoot',
    sky: ['#6ec6ff', '#d9f3ff'], far: '#9fdc9a', mid: '#5fb865', near: '#3f9448',
    ground: '#8a5a33', groundDark: '#6b4224', top: '#58c04a', topDark: '#3c8f31',
    animals: ['rabbit', 'bird', 'squirrel', 'lynx'], particle: 'petal', map: [78, 188], color: '#58c04a',
    gates: [['wall', 'lynx'], ['switch', 'squirrel'], ['wall', 'rabbit'], ['burrow', 'rabbit'], ['sky', 'bird']],
    levels: ['Meadow Awakening', 'Buttercup Run', 'Acorn Hollow', 'Whisker Ridge', 'Bramble Path', 'Windmill Heights', 'The Burrow Throne'] },
  { key: 'savanna', name: 'Savanna', music: 'savanna', king: 'lion', kingName: 'King Aurelion',
    sky: ['#ff9e5e', '#ffe3a3'], far: '#e5a85b', mid: '#c77f35', near: '#8f541d',
    ground: '#b97836', groundDark: '#8d5521', top: '#e8c45a', topDark: '#b89230',
    animals: ['cheetah', 'lion', 'elephant', 'giraffe'], particle: 'dust', map: [166, 116], color: '#e8a33d',
    gates: [['dash', 'cheetah'], ['break', 'elephant'], ['wall', 'giraffe']],
    levels: ['Golden Plains', 'Acacia Trail', 'Stampede Valley', 'Dust Devil Flats', 'Tusk Canyon', 'Stormline', 'Pride Citadel'] },
  { key: 'forest', name: 'Forest', music: 'forest', king: 'bear', kingName: 'King Oakenpaw',
    sky: ['#1f4b4a', '#6fae8c'], far: '#2f6b52', mid: '#1e4f37', near: '#123524',
    ground: '#5b432c', groundDark: '#3f2d1b', top: '#3f9a4c', topDark: '#25672f',
    animals: ['wolf', 'bear', 'monkey', 'gorilla', 'hawk'], particle: 'firefly', map: [250, 190], color: '#2f9e57',
    gates: [['climb', 'monkey'], ['break', 'gorilla'], ['fly', 'hawk']],
    levels: ['Whispering Pines', 'Vine Labyrinth', 'Howling Glade', 'Owlwatch', 'Canopy Climb', 'The Rootworks', 'Heartwood Hall'] },
  { key: 'ice', name: 'Antarctica', music: 'ice', king: 'penguin', kingName: 'Emperor Waddleton',
    sky: ['#2b3a78', '#a8d8f0'], far: '#b9d9ee', mid: '#89b5d6', near: '#5d8ab3',
    ground: '#7fa8c9', groundDark: '#5a7fa3', top: '#f4fbff', topDark: '#c4e2f3',
    animals: ['penguin', 'seal', 'polarbear', 'albatross'], guards: ['penguin', 'seal', 'polarbear', 'albatross', 'seal', 'polarbear'], particle: 'snow', map: [330, 92], color: '#8fd6f5',
    gates: [['tunnel', 'penguin'], ['swim', 'seal'], ['break', 'polarbear']],
    levels: ['First Frost', 'Slipstream Shelf', 'Under the Floe', 'Aurora Steps', 'Blizzard Pass', 'The Deep Blue', 'Palace of Ice'] },
  { key: 'desert', name: 'Desert', music: 'desert', king: 'scorpion', kingName: 'King Sandsting',
    sky: ['#f06c4f', '#ffd29a'], far: '#e9a35f', mid: '#d88445', near: '#a95c2a',
    ground: '#d9a35b', groundDark: '#b07c3a', top: '#f4d28c', topDark: '#d3a858',
    animals: ['camel', 'scorpion', 'snake', 'armadillo'], guards: ['camel', 'scorpion', 'snake', 'camel', 'scorpion', 'armadillo'], particle: 'sand', map: [408, 180], color: '#e76f51',
    gates: [['tunnel', 'snake'], ['switch', 'scorpion'], ['sand', 'camel'], ['switch', 'camel']],
    levels: ['Shimmering Dunes', 'Mirage Road', 'Serpent Tunnels', 'Quicksand Basin', 'Stinger Ruins', 'The Long Thirst', 'Tomb of the Sting'] }
];

/* ---------------------------------------------------------------------
   LEVEL CHUNKS
   Each chunk is drawn bottom-aligned into a 17-row stage.
   Legend
     #  solid ground        =  one-way platform     ^  spikes
     B  cracked block       ~  water                v  vine (climbable)
     i  ice                 q  quicksand            m  mirage platform
     %  crumbling platform  j  spring               f  campfire
     M  moving platform (horizontal)                V  moving platform (vertical)
     S  switch              D  door opened by switch
     c  coin    *  star relic    h  heart
     e  random biome animal      R  required-animal shrine
     P  player start    O  portal    X  guardian spawn
   --------------------------------------------------------------------- */

const CHUNK_END = [
  '                      ',
  '          ccccc       ',
  '         =======      ',
  '                      ',
  '                      ',
  '                      ',
  '     e          O     ',
  '######################',
  '######################',
  '######################',
  '######################'
];

const CHUNK_ARENA = [
  '                                ',
  '              ccccc             ',
  '             =======            ',
  '                                ',
  '                                ',
  '      =====           =====     ',
  '                                ',
  '                                ',
  '  h                             ',
  '                                ',
  '                       X        ',
  '################################',
  '################################',
  '################################',
  '################################'
];

/* Gate chunks: each one is built around a particular animal ability. */
const GATES = {
  wall: { hint: 'Too high! Borrow the legs of a great jumper.', rows: [
    '                ##                ',
    '                ##                ',
    '                ##       cc       ',
    '                ##                ',
    '                ##                ',
    '                ##                ',
    '     R          ##            e   ',
    '##################################',
    '##################################',
    '##################################',
    '##################################'] },
  climb: { hint: 'A sheer cliff. Hold Up against it as a climber.', rows: [
    '                ####              ',
    '                ####              ',
    '                ####              ',
    '                ####              ',
    '                ####              ',
    '                ####              ',
    '                ####              ',
    '                ####      cc      ',
    '                ####              ',
    '                ####              ',
    '     R          ####          e   ',
    '##################################',
    '##################################',
    '##################################',
    '##################################'] },
  fly: { hint: 'Only wings can cross this chasm.', rows: [
    '                                      ',
    '                                      ',
    '              c   c   c               ',
    '                                      ',
    '                                      ',
    '                                      ',
    '     R                            e   ',
    '###########               ############',
    '###########               ############',
    '###########^^^^^^^^^^^^^^^############',
    '######################################'] },
  dash: { hint: DeviceInfo.mobile ? 'Jump, then tap the animal ability button in mid-air to dash across.' : 'Jump, then press [Z] in mid-air to dash across.', rows: [
    '                                    ',
    '                                    ',
    '             c  c  c                ',
    '                                    ',
    '                                    ',
    '                                    ',
    '     R                          e   ',
    '###########            #############',
    '###########            #############',
    '###########^^^^^^^^^^^^#############',
    '####################################'] },
  break: { ceiling: true, hint: 'Cracked stone. A strong animal could smash it (Z).', rows: [
    '                ###               ',
    '                ###               ',
    '                ###               ',
    '                ###               ',
    '                ###               ',
    '                ###               ',
    '                ###               ',
    '                ###               ',
    '                ###               ',
    '                ###               ',
    '                ###               ',
    '                ###               ',
    '                BBB      cc       ',
    '                BBB               ',
    '     R          BBB           e   ',
    '##################################',
    '##################################',
    '##################################',
    '##################################'] },
  switch: { ceiling: true, hint: 'Hit the crystal from afar with a throw (Z).', rows: [
    '                        ##        ',
    '                        ##        ',
    '                        ##        ',
    '                        ##        ',
    '                        ##        ',
    '                        ##        ',
    '                        ##        ',
    '                        ##        ',
    '                        ##        ',
    '              S         ##        ',
    '             ###        ##        ',
    '                        ##        ',
    '                        DD   cc   ',
    '                        DD        ',
    '     R                  DD    e   ',
    '##################################',
    '##################################',
    '##################################',
    '##################################'] },
  tunnel: { ceiling: true, hint: 'A very narrow gap. A small animal can fit through.', rows: [
    '              ##########            ',
    '              ##########            ',
    '              ##########            ',
    '              ##########            ',
    '              ##########            ',
    '              ##########            ',
    '              ##########            ',
    '              ##########            ',
    '              ##########            ',
    '              ##########            ',
    '              ##########            ',
    '              ##########            ',
    '              ##########            ',
    '              ##########   ccc      ',
    '     R          c  c  c        e    ',
    '####################################',
    '####################################',
    '####################################',
    '####################################'] },
  swim: { ceiling: true, depth: 10, hint: 'The path continues underwater. Only a swimmer can dive (Down).', rows: [
    '                ######                ',
    '                ######                ',
    '                ######                ',
    '                ######                ',
    '                ######                ',
    '                ######                ',
    '                ######                ',
    '                ######                ',
    '                ######                ',
    '                ######                ',
    '  f  R          ######        f   e   ',
    '###########~~~~~######~~~~~###########',
    '###########~~~~~######~~~~~###########',
    '###########~~~~~######~~~~~###########',
    '###########~~~~~######~~~~~###########',
    '###########~~~~~######~~~~~###########',
    '###########~~~~~######~~~~~###########',
    '###########~~~~~######~~~~~###########',
    '###########~~~~~~~~~~~~~~~~###########',
    '###########~~~~~~~~~~~~~~~~###########',
    '######################################'] }
};

/* The tutorial is one hand-built stage. */
const TUTORIAL_ROWS = [
  '                                                                                                                  ##                          ',
  '                                                                                                                  ##                          ',
  '                                                                                                                  ##                          ',
  '                                                                                                                  ##                          ',
  '                                                                                                                  ##                          ',
  '                                                                                                                  ##                          ',
  '                        ccc                                                                                       ##          ccc             ',
  '                       =====                                                                                      ##         =====            ',
  '                                                                                                                  ##                          ',
  '                 ##                                                      *                  e                     ##                          ',
  '   P             ##                  e                  R                                                R        ##                     O    ',
  '##############################################################################################################################################',
  '##############################################################################################################################################',
  '##############################################################################################################################################',
  '##############################################################################################################################################'
];

const TUTORIAL_SIGNS = [
  { x: 1, text: DeviceInfo.mobile ? 'Use the left and right touchscreen buttons to move.' : 'Move with A / D or the Arrow Keys.' },
  { x: 12, text: DeviceInfo.mobile ? 'Tap the jump button. Hold it to jump higher.' : 'Press SPACE to jump. Hold it to jump higher.' },
  { x: 30, text: DeviceInfo.mobile ? 'Jump ON the rabbit to daze it and earn 1 coin! Stand close and tap Possess.' : 'Jump ON the rabbit to daze it and earn 1 coin! Stand close and press [E].' },
  { x: 50, text: DeviceInfo.mobile ? 'Possessing gives you its power. Tap the animal ability button to use it.' : 'Possessing frees the animal and lends you its power. Press [Z] to use its ability.' },
  { x: 68, text: DeviceInfo.mobile ? 'Tap the Orion button to change back. Tap the top-right icons for power-ups or pause.' : 'Press [Q] to return to Orion\u2019s own form. [P] opens the pause menu.' },
  { x: 77, text: 'Coins buy skins. Star relics buy power-ups and gear at the Shop.' },
  { x: 84, text: DeviceInfo.mobile ? 'Attacks daze animals too. Try the animal ability button on that one!' : 'Attacks daze animals too. Try [Z] on that one!' },
  { x: 101, text: 'That wall is too tall for you. Possess the lynx and leap!' },
  { x: 122, text: 'Portals lead to the next stage. Good luck, Orion!' }
];

const TUTORIAL_SHRINES = ['squirrel', 'lynx'];

/* ---------- stage builder ---------- */
const ROWS = 30;

const SURFACE = 20;

function emptyStage() {
  return { w: 0, grid: Array.from({ length: ROWS }, () => []), hints: [] };
}

function appendChunk(st, rows, hint, ceiling, depth) {
  /* line every chunk's ground up on the same row; extra depth is filled below */
  const pad = ROWS - SURFACE - (depth || 4);
  if (pad > 0) rows = rows.concat(Array(pad).fill(rows[rows.length - 1]));
  const cw = Math.max(...rows.map(r => r.length));
  const top = ROWS - rows.length;
  for (let y = 0; y < ROWS; y++) {
    const src = y >= top ? rows[y - top] : '';
    for (let x = 0; x < cw; x++) {
      let ch = src[x] || ' ';
      /* walls inside a chunk continue up to the top of the stage */
      if (y < top) {
        const first = rows[0][x];
        const tall = ceiling && first === '#';

        ch = tall ? '#' : ' ';
      }
      st.grid[y].push(ch);
    }
  }
  if (hint) st.hints.push({ x: st.w, w: cw, text: hint });
  st.w += cw;
}

function buildTutorial() {
  const st = emptyStage();
  appendChunk(st, TUTORIAL_ROWS);
  /* trim the final wall to a height a lynx can clear */
  for (let y = 0; y < SURFACE - 6; y++) {
    for (let x = 100; x < st.w; x++) if (st.grid[y][x] === '#') st.grid[y][x] = ' ';
  }
  st.shrines = TUTORIAL_SHRINES.slice();
  st.tutorial = true;
  return st;
}

function buildUmbraStage() {
  const st = emptyStage();
  appendChunk(st, [
    '                                        ',
    '                 cccccc                 ',
    '                ========                ',
    '                                        ',
    '                                        ',
    '       ======              ======       ',
    '                                        ',
    '                                        ',
    '======                            ======',
    '                                        ',
    '                                        ',
    '   P R    R                  R    R  X  ',
    '########################################',
    '########################################',
    '########################################',
    '########################################'
  ]);
  st.shrines = ['gorilla', 'squirrel', 'scorpion', 'hawk'];
  st.umbra = true;
  return st;
}
