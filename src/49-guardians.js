/* =====================================================================
   GUARDIANS AND KINGS  -  who they are, and why each let the shadow in.
   Umbra never breaks a door down. It finds the thing you are most afraid of
   losing, or most tired of carrying, and offers to take it away.
   hello / dark / vow: before the fight (Orion, the shadow in them, Orion)
   why: what happened, in their own words.  bye: the last thing they say.
   past: what their memory shows (net, cage, fence, stump, fire, crowd, alone)
   ===================================================================== */
const WHO_GUARDS = [
  [ { name: 'Clover', past: 'alone', hello: 'That\u2019s Clover. She greets everyone who comes through this gate.', dark: 'No one comes in. No one goes out.', vow: 'You never turned anyone away in your life. Hold still, I\u2019ll help.', why: 'Something was crying outside the gate, so I let it in. I always let them in.', bye: 'I\u2019d still open it. But next time I\u2019ll ask its name first.' },
    { name: 'Pip', past: 'net', hello: 'Pip sings the sun up. Nobody has heard her for days.', dark: 'Hush. If you sing, they find you.', vow: 'Nobody will catch you while I\u2019m here. Come down.', why: 'My song led the hunters to our hedge. The shadow said: then never sing again.', bye: 'Now listen to this one. I\u2019ve been saving it up all week.' },
    { name: 'Hazel', past: 'stump', hello: 'Hazel counts every acorn twice. And not one of these is buried.', dark: 'Mine. All mine. They took the rest.', vow: 'Nobody is here to steal, Hazel. Let me help you remember.', why: 'They cut down the oak with our whole winter inside it. I was so angry that I said yes.', bye: 'Here, take one acorn. Only one. I counted them, so I\u2019ll know.' },
    { name: 'Ash', past: 'alone', hello: 'Juniper? ...No. Your ears are darker. You\u2019re Ash, from the ridge.', dark: 'Go home, boy. Cats don\u2019t need people.', vow: 'Maybe you saw her. First I have to wake you.', why: 'I told everyone I needed no one. So when it came for me, there was no one to call.', bye: 'Your lynx did call for someone, the whole way past. She called for you.' },
    { name: 'Burdock', past: 'alone', hello: 'Clover\u2019s brother, Burdock. He told the warren he\u2019d be back by supper.', dark: 'I can hold it. I can hold it by myself.', vow: 'You don\u2019t have to. That\u2019s why I came.', why: 'I went in to fight it alone, to keep my sister safe. It likes it when you\u2019re alone.', bye: 'Did she see me lose? ...Tell her I tripped.' },
    { name: 'Fennel', past: 'stump', hello: 'The windmill has stopped. Old Fennel never lets it stop.', dark: 'If nothing moves, nothing can be lost.', vow: 'Nothing can be found, either. Stay with me, Fennel.', why: 'I lost my nest to the new road. It offered to stop every wheel in the world.', bye: 'The wind\u2019s up. Off you go, before I start on the story of my youth.' } ],
  [ { name: 'Zuri', past: 'fence', hello: 'Zuri outran the sunset once. She\u2019ll tell you so herself.', dark: 'Keep running. Stop, and they fence you in.', vow: 'You can stop now. I\u2019ll be patient.', why: 'One morning there was a fence across my plain. I hit it at full speed. It said: then never stop again.', bye: 'Race you to the trees? I\u2019ll give you until yesterday.' },
    { name: 'Tau', past: 'crowd', hello: 'Tau, the King\u2019s nephew. Best mane on the plain, and he knows it.', dark: 'A lion is never afraid. Never. Never.', vow: 'Roar all you like. I\u2019m not leaving you like this.', why: 'When the hunters came, I hid. I told no one. It already knew.', bye: 'Being scared is allowed? Even with this mane? ...Huh.' },
    { name: 'Marula', past: 'cage', hello: 'Marula never forgets a face. She\u2019s looking straight through mine.', dark: 'I remember every one they took. Every one.', vow: 'Your herd is calling you. Remember them, too.', why: 'I carry everyone we\u2019ve lost, by name. It offered to carry them for me. I was tired.', bye: 'Now I have your name as well, Orion. I\u2019ll keep it somewhere sunny.' },
    { name: 'Wema', past: 'fire', hello: 'Wema sees a storm a whole day early. She didn\u2019t see this one.', dark: 'I saw it coming. I saw it, and nobody listened.', vow: 'I\u2019m listening now, Wema.', why: 'I warned them about the smoke, and they laughed. The shadow didn\u2019t laugh.', bye: 'There\u2019s weather ahead of you. And past it, one very small lynx, walking east.' },
    { name: 'Kito', past: 'crowd', hello: 'Zuri\u2019s little brother, Kito. He limps, so he watches the canyon.', dark: 'Too slow. Too slow to save them.', vow: 'You held this canyon alone for three days. That isn\u2019t slow.', why: 'Everyone ran, and I couldn\u2019t. It said I\u2019d never be left behind again.', bye: 'Tell my sister I kept up with a Spiritwalker. She\u2019ll be unbearable about it.' },
    { name: 'Kesi', past: 'fire', hello: 'Lightning, and old Kesi didn\u2019t even flinch. She hates storms.', dark: 'Let it burn. I\u2019ve stopped feeling it.', vow: 'That\u2019s the shadow. You\u2019re scared of storms. So am I.', why: 'I was tired of being afraid of thunder. It took the fear, and everything else went with it.', bye: 'Stand by me until it passes? ...For your sake, of course.' } ],
  [ { name: 'Rune', past: 'net', hello: 'The pack is howling, and one voice is missing. Rune\u2019s.', dark: 'Packs break. Better never to have one.', vow: 'They\u2019re still howling for you. Listen.', why: 'A trap had my paw, so I sent the pack on. Then I hated them for going.', bye: 'Hear that? Third from the left is my brother. Always flat.' },
    { name: 'Hob', past: 'stump', hello: 'Hob walked right past a tree full of honey. Something is very wrong.', dark: 'Not hungry. Not anything.', vow: 'You once cried over an empty hive. Come back, Hob.', why: 'They cleared my valley while I slept. I woke up to stumps. I didn\u2019t want to be awake.', bye: 'Is that honey? Was that honey there the whole time?' },
    { name: 'Tamsin', past: 'alone', hello: 'No pranks. No bananas. Tamsin hasn\u2019t laughed in a week.', dark: 'Nothing is funny. It was never funny.', vow: 'You were the last to see Juniper. Wake up and tell me.', why: 'I teased it. I thought it was a game. It asked me why I always laugh alone.', bye: 'Your lynx came through with a barefoot girl. I threw them a banana. They shared it.' },
    { name: 'Moss', past: 'stump', hello: 'Moss plants a tree for every one that falls. His hands are empty.', dark: 'Why plant? They only cut.', vow: 'Because you told me someone has to. Hold on, Moss.', why: 'I planted a thousand. One morning they had cut them all. It asked me why I bother.', bye: 'Here, a seed. It isn\u2019t much. None of them are, at first.' },
    { name: 'Sable', past: 'cage', hello: 'Nothing on the ground is safe from Sable\u2019s eyes.', dark: 'I see you. I see everything you\u2019ll do.', vow: 'Good thing I jump.', why: 'I saw the cages from the sky, and I did nothing. It said: then close your eyes.', bye: 'I\u2019ll fly ahead and look. Properly, this time.' },
    { name: 'Rowan', past: 'alone', hello: 'Rowan. He came down under the roots to look for his brother.', dark: 'Lost. We\u2019re all lost. Stay lost.', vow: 'Rune is home, and he\u2019s asking for you. He says you sing flat.', why: 'I followed Rune\u2019s voice down here in the dark. It wasn\u2019t Rune\u2019s voice.', bye: 'Flat? I have perfect pitch. I\u2019ll tell him so myself.' } ],
  [ { name: 'Pemberton', past: 'crowd', hello: 'Pemberton. Formal at all times. Even now, apparently.', dark: 'One must stand guard. One must never sit.', vow: 'You\u2019re guarding an empty rookery. Your family is waiting. At ease.', why: 'They left me in charge. I was so afraid of a mistake that I let it make every choice.', bye: 'Forgive my appearance. And my falling over. And that, just now.' },
    { name: 'Lull', past: 'crowd', hello: 'No song tonight, Lull? The sky is waiting for you.', dark: 'I sang, and only the ice answered.', vow: 'Then I\u2019ll answer. Badly. Come on.', why: 'When the ships came, the others swam away. I sang so they\u2019d find me. Something else did.', bye: 'That was the worst harmony I\u2019ve ever heard. Please do it again some time.' },
    { name: 'Berg', past: 'alone', hello: 'Berg can sit out a whole winter. But he\u2019s shivering.', dark: 'The ice goes. Every year, more of it goes.', vow: 'Polar bears don\u2019t shiver. That cold is Umbra.', why: 'My floe was melting under me. It said it could give me somewhere to stand.', bye: 'Sit. Watch the ice with me for a day or two. ...No? Young people.' },
    { name: 'Tuppence', past: 'crowd', hello: 'Tuppence dances with the lights. But she hasn\u2019t come down in days.', dark: 'Round. And round. Don\u2019t think. Don\u2019t land.', vow: 'You watched Juniper go by, didn\u2019t you? Wake up and tell me.', why: 'I landed on my face, and everyone laughed. It said I would never have to land again. It was awful.', bye: 'The lynx? She stopped to see me dance. The girl with her almost smiled.' },
    { name: 'Brine', past: 'net', hello: 'Deep water, and Brine won\u2019t come up for air.', dark: 'It\u2019s quiet down here. Leave me.', vow: 'Quiet isn\u2019t the same as safe. Up you come.', why: 'There were nets right across the bay. I dived under them, and under, and forgot the way up.', bye: 'Breathe in. There. Best thing in the world, and nobody charges for it.' },
    { name: 'Hoarfrost', past: 'alone', hello: 'Hoarfrost, the Emperor\u2019s last guard. He\u2019d never leave his post.', dark: 'None pass. That is all I am.', vow: 'You\u2019re his friend, too. Let me through, please.', why: 'I saw the shadow take him, and I stayed at my post. Orders. What good are orders?', bye: 'Go in. If he asks, I was never asleep. ...I may have been asleep.' } ],
  [ { name: 'Bashir', past: 'crowd', hello: 'Bashir. Caravans used to cross the desert just to argue with him.', dark: 'Everything has a price. Everyone gets sold.', vow: 'Keep your water. I just want you back.', why: 'They sold my brothers at the market, one by one. It said no one would ever own me again.', bye: 'You saved my life. For that, a discount. A small one. Let\u2019s not get emotional.' },
    { name: 'Quill', past: 'crowd', hello: 'Quill writes poems in the sand. This one stops halfway.', dark: 'Everyone flinches. So flinch.', vow: 'I\u2019m not flinching. Let\u2019s finish it.', why: 'I read a poem to a traveller. He raised his boot. The shadow said it was a good poem.', bye: 'It ends: and somebody stayed to hear it. ...Too much? Too much.' },
    { name: 'Sella', past: 'fence', hello: 'Her tracks go straight into your tunnel, Sella.', dark: 'No one comes down. No one is dug up.', vow: 'I have to get by. I\u2019m sorry. I\u2019ll be careful with you.', why: 'Diggers came for gold and broke open our homes. I begged for someone to seal the tunnels.', bye: 'Left, left, then down. Mind the third step. Nobody ever minds the third step.' },
    { name: 'Amira', past: 'alone', hello: 'Amira pulls travellers out of the quicksand. Now she\u2019s the one sinking.', dark: 'Let go. It\u2019s easier if you let go.', vow: 'Then take my hand. So to speak.', why: 'Someone was calling from the sand. I reached and reached. There was never anyone there.', bye: 'Never stand still, child. That\u2019s all the wisdom I have. It\u2019s good, though.' },
    { name: 'Razi', past: 'cage', hello: 'These traps were built to catch your kind, Razi.', dark: 'Then let them catch everyone.', vow: 'People did that. I know. Let me do something better.', why: 'I broke their traps for years. Every morning there were more. I got tired of being kind.', bye: 'A human who fixes things. Now I\u2019ll have to rewrite my whole speech.' },
    { name: 'Wadi', past: 'alone', hello: 'The last well before the tomb. Wadi never let anyone go thirsty.', dark: 'There isn\u2019t enough. There\u2019s never enough.', vow: 'There was always enough when you shared it.', why: 'The well ran low, and I was afraid. It told me to guard the water. Even from the thirsty.', bye: 'Drink. You have a long walk left. It isn\u2019t as long as it was.' } ]
];

const THE_KINGS = {
  rabbit:   { name: 'Thistlefoot', past: 'cage', hello: 'Your Majesty? You used to open the spring festival.', dark: 'No more festivals. They hear the music, and they come.', vow: 'You\u2019ll open it again. I promise.',
    why: ['They came to my festival, and I made them welcome. I thought they had come to dance.', 'They had brought cages. After that I only wanted walls. It gave me walls.'], ask: 'Would you ever open the doors again?', bye: 'As wide as they go. And you, dear boy, are judging the pies.' },
  lion:     { name: 'Aurelion', past: 'fence', hello: 'The King who settled every quarrel on the plain.', dark: 'I have heard enough. All of them are guilty.', vow: 'You always hear both sides. So hear mine.',
    why: ['Every quarrel has two sides. I went looking for theirs, and found only fences.', 'It told me to stop looking. That is the one unjust thing I have ever done.'], ask: 'There\u2019s one human who\u2019s sorry. He\u2019s right here.', bye: 'Then the case is open again. Go on, Orion. Bring me the rest of it.' },
  bear:     { name: 'Oakenpaw', past: 'stump', hello: 'Asleep on the throne? No. Your eyes are open.', dark: 'I slept. I slept, and they cut it all down.', vow: 'Nobody blames you. Wake up properly, and then take that nap.',
    why: ['I heard the axes. I thought: five more minutes. When I looked, half my forest was gone.', 'It promised I would never sleep again. That is not a gift, you know. Not a gift at all.'], ask: 'I\u2019ll keep watch now. Go to sleep, Your Majesty.', bye: 'Five minutes. Wake me when the trees are back.' },
  penguin:  { name: 'Waddleton', past: 'crowd', hello: 'Emperor. The whole rookery is waiting for your call.', dark: 'In line. If no one moves, no one is missing.', vow: 'They can wait a little longer. Not much.',
    why: ['I count them every night. One night the ships had come, and the count was short.', 'It said they could all stand still for ever, and I would never lose another. I shook on it.'], ask: 'Count them now.', bye: '...Every one. And one extra. That\u2019s you, boy. Stand up straight.' },
  scorpion: { name: 'Sandsting', past: 'crowd', hello: 'The last King. She passed you to reach it, didn\u2019t she?', dark: 'They all fear the sting. Very well. Fear it.', vow: 'Five kingdoms. Yours is the last one still in the dark.',
    why: ['All my life they crossed the road when they saw me. I kept my tail low. I was careful.', 'It said: why be careful, for people who never look? And I was so tired of being careful.'], ask: 'You let Juniper through. You could have stopped her.', bye: 'I could not stop much. I stopped myself from that. Go. It is lonelier than you think.' }
};
const guardOf = (b, l) => l === 6 ? THE_KINGS[BIOMES[b].king] : WHO_GUARDS[b][l];

/* ---------- before the fight ---------- */
/* Orion comes on somebody he knows, standing where they always stood. They do not turn round until the shadow does it for them. */
function guardianFilm(b, l) {
  const kind = guardKind(b, l), a = ANIMALS[kind], g = WHO_GUARDS[b][l], size = 4.2, flies = a.ai === 'flyer', perch = flies ? 46 : 0, still = levelSet(b, l), dark = levelSet(b, l, 'rgba(30,6,56,.36)');
  dark.grade = b === 3 ? '#8d95c8' : '#b08ad8'; dark.gradeCast = 'rgba(56,16,96,.26)'; dark.motes = '#c48aff';
  /* how it closes the distance is its own: it dives, it bounds, it charges, it slides, it stamps */
  const rush = { flyer: { to: [262, GROUND - 26], in: .5, slide: true, pose: 'flap' }, hopper: { to: [262, GROUND], in: .5, hop: 78 }, charger: { to: [252, GROUND], in: .42 }, slider: { to: [252, GROUND], in: .5, slide: true }, shooter: { to: [286, GROUND], in: .42, hop: 40 }, walker: { to: [262, GROUND], in: .75 } }[a.ai] || { to: [262, GROUND], in: .6 };
  const back = flies ? { to: [346, GROUND], in: .7, slide: true, face: false, flip: true } : { to: [346, GROUND], in: .6, hop: 16, face: false, flip: true };
  return {
    set: still, voice: { name: g.name, kind, id: 'g' },
    cast: [A('sm', 'smoke', 346, { a: 0, s: 1.4, thin: true, back: true, y: GROUND - 1 - perch * .85 }), A('g', kind, 346, { s: size, flip: false, mode: 'free', y: GROUND - perch, pose: flies ? 'flap' : 'idle' }), A('o', 'orion', -30)],
    beats: [
      { cam: { x: 250, y: 148, z: 1.02 }, camIn: .01, do: { o: { to: [132, GROUND], in: 1.7 }, sm: { tween: { a: [.75, 1.6, .6] } } }, d: 1.9 },
      { say: ['Orion', g.hello], cam: { x: 226, y: 154, z: 1.28 }, camIn: 3, do: { o: { pose: 'idle' }, sm: { tween: { s: [2, 2.6] } } } },
      { set: dark, cam: { x: 342, y: 156 - perch * .55, z: 1.95 }, camIn: .01, do: { sm: { tween: { s: [size > 4 ? 4.2 : 3.6, 1.1] } }, g: { fight: .35, cues: [[.55, { flip: true }], [1.1, { mode: 'evil', beast: true, fight: 0 }, 'possess']] } }, sfx: 'dread', d: 1.9 },
      { say: [g.name, g.dark], cam: { x: 340, y: 156 - perch * .6, z: 2.25 }, camIn: 2.6, sfx: 'cry:' + kind },
      { cam: { x: 236, y: 152, z: 1.18 }, camIn: .01, do: { sm: { tween: { a: [0, .4] } }, g: Object.assign({ flip: true }, rush), o: { mood: 'wide', cues: [[.16, { tilt: -.12 }]], to: [92, GROUND], in: .34, wait: .16, slide: true, face: false } }, sfx: flies ? 'flap' : 'whoosh', shake: flies ? 3 : 9, d: .95 },
      { title: [g.name.toUpperCase(), a.name + ', guardian of ' + BIOMES[b].levels[l]], cam: { x: 268, y: 150, z: 1.1 }, camIn: .9, do: { g: back, o: { tilt: 0 } }, sfx: 'reveal', d: 2.2 },
      { say: ['Orion', g.vow], cam: { x: 104, y: 152, z: 2 }, camIn: .01, do: { o: { mood: 'firm', pose: 'idle' } } }
    ]
  };
}

function kingFilm(kind) {
  const b = BIOMES.findIndex(x => x.king === kind), k = THE_KINGS[kind], hall = levelSet(b, 6, 'rgba(24,4,46,.44)'), size = 5.4;
  hall.grade = b === 3 ? '#9094cc' : '#b48ae0'; hall.gradeCast = 'rgba(50,12,90,.3)'; hall.motes = '#c48aff';
  return {
    set: hall, voice: { name: k.name, kind, id: 'g' },
    cast: [A('sm', 'smoke', 352, { s: 4, a: .9, back: true, y: GROUND - 1 }), A('g', kind, 352, { s: size, flip: false, a: 1, sy: .84, mode: 'evil', crown: true }), A('o', 'orion', -30)],
    beats: [
      { cam: { x: 350, y: 150, z: 2.1 }, camIn: .01, do: { g: { tween: { sy: [.88, 1.4] } } }, sfx: 'dreadshort', d: 1.5 },
      { cam: { x: 240, y: 146, z: 1.02 }, camIn: .01, do: { o: { to: [112, GROUND], in: 1.6 } }, d: 1.8 },
      { say: ['Orion', k.hello], cam: { x: 140, y: 156, z: 1.55 }, camIn: .01, do: { o: { pose: 'idle', mood: 'worry' } } },
      { cam: { x: 344, y: 138, z: 1.7 }, camIn: .01, do: { sm: { tween: { s: [7, 1.4] } }, g: { tween: { sy: [1, .9, .3] }, cues: [[.9, { flip: true }, 'thump']] } }, shake: 6, d: 1.9 },
      { say: [k.name, k.dark], cam: { x: 336, y: 136, z: 1.95 }, camIn: 2.6, sfx: 'cry:' + kind, shake: 7 },
      { cam: { x: 240, y: 146, z: 1.04 }, camIn: .01, do: { sm: { tween: { a: [0, .5] } }, g: { to: [322, GROUND], in: .5, hop: 44, face: false }, o: { mood: 'wide', tilt: -.1, to: [84, GROUND], in: .45, wait: .5, slide: true, face: false } }, sfx: 'whoosh', d: .62 },
      { title: [BIOMES[b].kingName.toUpperCase(), 'King of ' + (b === 3 ? '' : 'the ') + BIOMES[b].name], cam: { x: 252, y: 144, z: 1.1 }, camIn: 1.6, do: { o: { tilt: 0 } }, sfx: 'reveal', shake: 12, d: 2.4 },
      { say: ['Orion', k.vow], cam: { x: 96, y: 152, z: 2 }, camIn: .01, do: { o: { mood: 'firm' } } }
    ]
  };
}

/* ---------- after it: the shadow lifts, and they tell him why ---------- */
const DUSKS = [['#6a4a6a', '#f0a878', '#5a8a48', '#5b3c28'], ['#7a3f3a', '#f2b070', '#a88440', '#7a4a28'], ['#26384a', '#7a9a80', '#38684a', '#33261a'], ['#2f3f78', '#a8b8e0', '#dcecf8', '#5f84ac'], ['#8a4a48', '#f6c080', '#d8a860', '#94683a']];
function pastBeat(b, g, kind, size, king, extra) {             // the memory: who they were, what was done, and what came to them afterwards
  const small = size * .74, tall = kind === 'giraffe' || kind === 'elephant', px = 300, flies = ANIMALS[kind].ai === 'flyer', off = GROUND + 9;
  const come = (from, to, sec, more) => Object.assign({ a: 1, bare: false, at: [from, GROUND], to: [to, GROUND], in: sec, flip: from > to, pose: 'idle' }, more), free = { rabbit: 'bird', bird: 'rabbit' }[kind] || 'rabbit';
  const DUSK = DUSKS[b], pieces = { net: [['tent', 440, 0, .95]], cage: [['tent', 440, 0, .95]], fence: [[b === 0 ? 'cottage' : 'tent', 426, 0, .9]], stump: [['logs', 430, 0, 1.1], ['pine', 40, 0, .95]], fire: [['pine', 60, 2, .95], ['pine', 24, 4, .8]], crowd: b === 3 ? [['ship', 400, 4, 1.05]] : [['tent', 410, 0, .9]], alone: b === 0 ? [['oak', 420, 4, .95]] : [] }[g.past];
  /* each of them is caught, shut in, fenced off, cut down, burnt out, passed by or left, and you see it happen */
  const what = {
    net:   { g: { at: [px, GROUND], cues: [[2.1, { fight: 1 }, 'hurt'], [4.2, { fight: .4, sy: .84 }]] }, v1: come(520, 420, 1.2, { cues: [[1.3, { pose: 'heave' }], [1.75, { pose: 'throw' }, 'whoosh']] }), v2: come(560, 462, 1.4, { at: [560, off], to: [462, off], cues: [[2, { pose: 'point' }]] }), nt: { a: 0, on: 'g', fly: 0, thrown: [392, 118], tween: { fly: [1, 1.35, 1.7], a: [1, .1, 1.72] } } },
    cage:  { g: { at: [px, GROUND], cues: [[2.4, { fight: .8 }, 'hurt'], [4, { fight: 0, sy: .84 }]] }, cr: { a: 1, on: 'g', at: [px, GROUND], door: 0, tween: { door: [1, .6, 2] } }, v1: come(500, px + (tall ? 104 : 84), 1.7, { bare: true, cues: [[1.8, { pose: 'push' }], [2.6, { pose: 'idle' }, 'thump']] }), v2: come(560, px + (tall ? 152 : 138), 2, { at: [560, off], to: [px + (tall ? 152 : 138), off] }) },
    fence: { g: { at: [214, GROUND], cues: [[2.6, { sy: .9 }]] }, q: { kind: 'fence', a: 1, s: 3, at: [px - 6, GROUND + 5] }, v1: come(500, px + 88, 1.5, { cues: [[1.6, { pose: 'work', flip: true }]] }), v2: come(560, px + 152, 1.8, { bare: true, cues: [[2.2, { pose: 'point' }]] }) },
    stump: { g: { at: [190, GROUND], cues: [[2.4, { sy: .88 }]] }, q: { kind: 'stump', a: 1, s: 4.4, at: [px - 24, GROUND + 12] }, q2: { kind: 'stump', a: 1, s: 4, at: [px + 40, GROUND - 1] }, q3: { kind: 'stump', a: 1, s: 4.6, at: [px + 100, GROUND + 10] }, v1: { a: 1, bare: false, look: 'cutter', at: [px + 66, GROUND + 9], flip: false, pose: 'work' }, v2: come(540, px + 128, 2, {}) },
    fire:  { g: { at: [250, GROUND], flip: true, cues: [[1.4, { flip: false }], [2.2, { flip: true, sy: .9 }]] }, q: { kind: 'fire', a: 1, s: 5, at: [px + 34, GROUND] }, q2: { kind: 'fire', a: 1, s: 6.4, at: [px + 84, GROUND + 6] }, q3: { kind: 'fire', a: 1, s: 5.4, at: [px + 140, GROUND - 1] }, x1: { kind: free, a: 1, s: 2.4, at: [px + 20, GROUND + 8], flip: true, to: [-60, GROUND + 8], in: 2.8, mode: 'free' } },
    crowd: { g: { at: [206, GROUND] }, v1: come(b === 3 ? 470 : 60, b === 3 ? 290 : 330, 3.4, { bare: b !== 3 }), v2: come(b === 3 ? 520 : 10, b === 3 ? 346 : 276, 3.8, { bare: b !== 3, at: [b === 3 ? 520 : 10, off], to: [b === 3 ? 346 : 376, off] }), v3: come(b === 3 ? 560 : -40, b === 3 ? 396 : 424, 4, { bare: true }) },
    alone: { g: { at: [214, GROUND], cues: [[2.6, { sy: .86 }]] }, x1: { kind, a: 1, s: small * .92, at: [282, GROUND], flip: false, to: [560, GROUND], in: 4.4, mode: 'free' }, x2: { kind, a: 1, s: small * .8, at: [330, GROUND + 7], flip: false, to: [600, GROUND + 7], in: 4.2, mode: 'free' } }
  }[g.past], own = king ? null : MEMORY[g.name], mine = own && !own.shared ? own.what || {} : what, me = Object.assign({ a: 1, s: small, at: [190, GROUND], flip: false, mode: 'free', sy: 1, pose: 'idle', fight: 0 }, own && !own.shared ? null : what.g, own && own.me); delete what.g; if (g.past === 'crowd' && b === 3 && !own) { me.at = [170, GROUND]; }
  for (const id in (own && own.add) || {}) mine[id] = own.add[id]; for (const id in mine) if (!mine[id]) delete mine[id]; else mine[id] = Object.assign({}, mine[id], mine[id].cues ? { cues: mine[id].cues.slice() } : null); if (me.cues) me.cues = me.cues.slice();
  const sky = (own && own.night) || DUSK, gather = own && own.at !== undefined ? own.at : me.at[0] - 78;
  const look = paintedSet(sky[0], sky[1], DUSK[2], DUSK[3], { land: b, stars: b === 3 || g.past === 'alone', empty: true, grade: mixHex(sky[1], '#ffffff', .35), gradeCast: own && own.night ? 'rgba(24,26,80,.3)' : 'rgba(80,40,80,.16)', pieces: own && !own.shared ? own.pieces || [] : pieces });
  return Object.assign({ set: look, memory: 2, flash: true, cam: { x: 270, y: 155, z: 1.14 }, camIn: .01,
    do: Object.assign({ o: { a: 0 }, g: me, sm: Object.assign({ a: 0, eyes: true, s: 1.6, at: [gather, GROUND], tween: own && own.at !== undefined && !own.shared ? { a: [1, .9, .3], s: [tall ? 5 : 4, 3.4, 1.2] } : { a: [1, 1, 2.6], s: [tall ? 5 : 3.8, 2.6, 2.6] } }, own && own.sm) }, mine) }, extra);
}
const PAST_CAST = ['q', 'q2', 'q3', 'v1', 'v2', 'v3', 'x1', 'x2', 'nt', 'cr'];
const clearPast = Object.fromEntries(['sm', ...PAST_CAST].map(id => [id, { a: 0, tween: {} }]));
const pastCast = () => [...['q', 'q2', 'q3'].map(id => A(id, 'stump', 0, { a: 0 })), ...['v1', 'v2', 'v3'].map(id => A(id, 'folk', 0, { a: 0, s: 2.6 })), A('x1', 'rabbit', 0, { a: 0 }), A('x2', 'rabbit', 0, { a: 0 }), A('nt', 'snare', 0, { a: 0, on: 'g', fly: 0 }), A('cr', 'crate', 0, { a: 0, on: 'g', door: 0 })];

function freedFilm(b, l) {
  const king = l === 6, g = guardOf(b, l), kind = guardKind(b, l), size = king ? 4.6 : kind === 'giraffe' ? 3.6 : 4, ai = ANIMALS[kind].ai, now = levelSet(b, l);
  const lifts = { do: { g: { mode: 'free', fight: 0, beast: false, to: [330, GROUND], in: .6, hop: king ? 14 : 26, face: false, tween: { sy: [1, .4] } }, sm: { tween: { a: [0, .9], s: [6, .9] } }, o: { emote: '!' } }, flash: true, sfx: 'heart', shake: 5, d: 1.5 };
  const back = say => ({ set: now, flash: true, say, cam: { x: 250, y: 158, z: 1.2 }, camIn: .01, do: Object.assign({}, clearPast, { g: { a: 1, s: size, at: [330, GROUND], flip: true, mode: 'free', sy: 1, fight: 0, tilt: 0, pose: 'idle' }, o: { a: 1, at: [205, GROUND], flip: false, pose: 'idle' } }) });
  const beats = [
    { cam: { x: 300, y: 158, z: 1.4 }, camIn: .01, do: { sm: { a: .9, at: [330, GROUND], s: 3.4 }, g: { fight: .5 }, o: { to: [205, GROUND], in: 1.1 } }, sfx: 'possess', d: 1.3 }, lifts,
    pastBeat(b, g, kind, size, king, { say: [g.name, king ? g.why[0] : g.why] })
  ];
  if (king) beats.push({ say: [g.name, g.why[1]], memory: 2, cam: { x: 230, y: 160, z: 1.45 }, camIn: 2.2, do: { sm: { a: 1, to: [{ net: 296, cage: 296, fence: 210, stump: 186, fire: 246, crowd: b === 3 ? 166 : 202, alone: 210 }[g.past], GROUND], in: 1.6, slide: true, tween: { s: [5, 1.6] } }, g: { fight: .5, cues: [[2, { mode: 'evil', fight: 0 }, 'possess']] } }, sfx: 'whoosh' }, back(['Orion', g.ask]), { say: [g.name, g.bye], cam: { x: 290, y: 150, z: 1.3 }, do: { g: { emote: '\u2665' } }, sfx: 'cry:' + kind });
  else { const last = back([g.name, g.bye]); last.sfx = 'cry:' + kind; beats.push(last); }
  beats.push({ d: 1.7, cam: { x: 250, y: 150, z: 1.05 }, sfx: king ? 'win' : 'jump', do: king ? { g: { sy: kind === 'bear' ? .74 : 1, emote: kind === 'bear' ? 'zzz' : '\u2665', to: [330, GROUND], in: .7, hop: kind === 'bear' ? 0 : 18, face: false }, o: { to: [205, GROUND], in: .5, wait: .3, hop: 24, emote: '!' } }
    : { g: ai === 'flyer' ? { to: [470, 20], in: 1.4, slide: true, flip: false } : ai === 'slider' ? { to: [560, GROUND], in: 1.1, slide: true, flip: false } : { to: [560, GROUND], in: 1.4, hop: ai === 'hopper' ? 46 : 0, flip: false }, o: { emote: '\u2665' } } });
  return { set: now, voice: { name: g.name, kind, id: 'g' }, cast: [...pastCast(), A('sm', 'smoke', 330, { a: 0, s: 3 }), A('g', kind, 330, { s: size, flip: true, mode: 'evil', sy: .86, crown: king, beast: !king }), A('o', 'orion', 120)], beats };
}

/* the level is won, but before the tally they get to say it */
function tellWhy() {
  const b = G.biomeIndex, l = G.levelIndex; if (G.tutorial || G.umbraFight || !G.level || !(G.level.guardian || G.level.king) || !guardOf(b, l)) return false;
  return playFilm('freed:' + b + ':' + l, Object.assign(freedFilm(b, l), { onDone: () => jumpTo('complete', ['title', 'gallery']) }));
}

/* ---------- the kings' halls: what each of them loved, left as it was when the shadow came ---------- */
function drawKingHall(t) {
  const L = G.level; if (!L || !L.king || G.umbraFight) return;
  const x0 = (L.w - 32) * T, y = SURFACE * T, k = G.biome.king; if (G.cam.x + W < x0 - 60) return;
  const dim = c => shadeHex(c, -34), box = (x, yy, w, h, c) => inkBox(x0 + x, y + yy, w, h, dim(c)), X = v => x0 + v;
  if (k === 'rabbit') {                                    // festival tables still laid, bunting still up
    for (let i = 0; i < 4; i++) { const a = X(20 + i * 122), w = 118; ctx.strokeStyle = dim('#c9b48a'); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a, y - 132); ctx.quadraticCurveTo(a + w / 2, y - 104, a + w, y - 132); ctx.stroke(); for (let j = 1; j < 9; j++) { const u = j / 9, fy = y - 132 + 56 * u * (1 - u), s = Math.sin(t * 1.6 + j + i) * 1.2; poly(ctx, [[a + u * w - 4, fy], [a + u * w + 4, fy], [a + u * w + s, fy + 9]], dim(['#e0564a', '#f0b83c', '#5fae5a', '#5a8ed0'][j % 4])); } }
    for (const a of [96, 330]) { box(a, -20, 92, 4, '#a8773f'); box(a + 6, -16, 4, 16, '#7d5528'); box(a + 82, -16, 4, 16, '#7d5528'); for (let i = 0; i < 5; i++) poly(ctx, [[X(a + i * 19), y - 20], [X(a + 16 + i * 19), y - 20], [X(a + 8 + i * 19), y - 11]], dim('#e8dcc0')); for (let i = 0; i < 3; i++) { disc(ctx, X(a + 18 + i * 28), y - 22, 9, 2, dim('#d8d2c8')); disc(ctx, X(a + 18 + i * 28), y - 24.5, 7, 3.4, dim('#cf8f45')); disc(ctx, X(a + 18 + i * 28), y - 26, 4.6, 1.5, dim('#e8b868')); } }
  } else if (k === 'lion') {                               // the scales, tipped all one way
    box(244, -96, 7, 96, '#b8873c'); box(230, -6, 36, 6, '#96692c'); disc(ctx, X(247.5), y - 100, 6, 6, dim('#e8bc58')); const tilt = .2 + Math.sin(t * .8) * .02; ctx.save(); ctx.translate(X(247.5), y - 92); ctx.rotate(tilt); inkBox(-64, -2, 128, 4, dim('#d8a648')); ctx.restore();
    for (const s of [-1, 1]) { const px = X(247.5) + s * 62 * Math.cos(tilt), py = y - 92 + s * 62 * Math.sin(tilt); inkLine([[px, py], [px - 15, py + 34]], 1, dim('#c9a45a')); inkLine([[px, py], [px + 15, py + 34]], 1, dim('#c9a45a')); poly(ctx, [[px - 19, py + 34], [px + 19, py + 34], [px + 11, py + 42], [px - 11, py + 42]], dim('#d8a648')); }
    for (let i = 0; i < 3; i++) { box(40 + i * 18, -8 - i * 8, 70 - i * 18, 8 + i * 8, i % 2 ? '#a87a4a' : '#956a3e'); box(402, -8 - i * 8, 70 - i * 18, 8 + i * 8, i % 2 ? '#a87a4a' : '#956a3e'); }
  } else if (k === 'bear') {                               // the bed he should be in
    box(170, -30, 176, 30, '#5b3f26'); box(160, -62, 14, 62, '#6b4a2c'); box(342, -46, 14, 46, '#6b4a2c'); for (const [a, h] of [[167, -64], [349, -48]]) disc(ctx, X(a), y + h, 10, 5, dim('#8a6238')); disc(ctx, X(202), y - 38, 28, 12, dim('#e2d8c4')); disc(ctx, X(200), y - 41, 22, 7, dim('#f6efdf'));
    for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) box(224 + i * 17, -42 + j * 14, 17, 14, ['#8e4a3c', '#c9a04a', '#4f7a5a'][(i + j * 2) % 3]); for (let i = 0; i < 7; i++) disc(ctx, X(232 + i * 17), y - 13, 9, 4, dim(['#8e4a3c', '#c9a04a', '#4f7a5a'][(i + 1) % 3]));
    box(120, -26, 26, 26, '#6b4a2c'); disc(ctx, X(133), y - 28, 14, 3, dim('#8a6238')); box(129, -38, 8, 10, '#e6dcc4'); if (Math.sin(t * 1.3) > -.9) softGlow(X(133), y - 42, 18, '#ffcf7a', .4); poly(ctx, [[X(131), y - 38], [X(133), y - 45], [X(135), y - 38]], '#ffc65a');
  } else if (k === 'penguin') {                            // the nightly count, scratched into slabs of ice
    for (const [a, h] of [[92, 96], [212, 112], [332, 90]]) { poly(ctx, [[X(a), y], [X(a + 3), y - h + 8], [X(a + 20), y - h], [X(a + 62), y - h + 4], [X(a + 80), y - h + 12], [X(a + 84), y]], dim('#a9cdea')); poly(ctx, [[X(a), y], [X(a + 3), y - h + 8], [X(a + 20), y - h], [X(a + 16), y]], dim('#d6ecfa')); disc(ctx, X(a + 40), y - h + 5, 38, 4, '#e6f3fc'); for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) { const q = a + 22 + i * 19, c = y - h + 18 + r * 17; for (let j = 0; j < 4; j++) inkLine([[X(q + j * 3.2), c], [X(q + j * 3.2 + .6), c + 10]], 1.2, '#4c6aa8'); inkLine([[X(q - 2), c + 9], [X(q + 12), c + 2]], 1.2, '#4c6aa8'); } }
    for (const a of [44, 452]) { box(a, -88, 4, 88, '#b9c4e4'); const s = Math.sin(t * 2 + a) * 2; poly(ctx, [[X(a + 4), y - 86], [X(a + 32), y - 82 + s], [X(a + 26), y - 72 + s], [X(a + 32), y - 60 + s], [X(a + 4), y - 62]], dim('#5a78c8')); disc(ctx, X(a + 14), y - 74 + s * .5, 5, 5, dim('#f0c04c')); }
  } else {                                                 // a long table set for guests who never came
    for (const a of [52, 440]) { box(a, -110, 20, 110, '#b98a50'); box(a, -110, 6, 110, '#d8ac6c'); box(a - 5, -116, 30, 8, '#e0b878'); box(a - 5, -8, 30, 8, '#a27440'); for (let i = 0; i < 4; i++) disc(ctx, X(a + 10), y - 92 + i * 22, 4, 4, dim('#7d5128')); }
    box(150, -26, 212, 6, '#a3713a'); for (const a of [158, 252, 346]) box(a, -20, 8, 20, '#7d5128'); for (let i = 0; i < 7; i++) { const a = 164 + i * 29; disc(ctx, X(a), y - 28, 8, 2, dim('#e8c888')); box(a + 9, -37, 4, 9, '#c79a40'); box(a + 7, -39, 8, 2.6, '#e8c45c'); }
    for (let i = 0; i < 6; i++) { box(166 + i * 34, -14, 16, 3, '#96683a'); box(168 + i * 34, -11, 3, 11, '#7d5128'); box(177 + i * 34, -11, 3, 11, '#7d5128'); }
  }
  if (G.boss && !G.boss.gone) for (let i = 0; i < 7; i++) { const a = X(40 + i * 70 + hash2(i, 3) * 30), h = 40 + hash2(i, 5) * 70; ctx.strokeStyle = 'rgba(92,26,132,.34)'; ctx.lineWidth = 3 + hash2(i, 8) * 3; ctx.beginPath(); ctx.moveTo(a, y); ctx.bezierCurveTo(a + Math.sin(t + i) * 14, y - h * .4, a - 14, y - h * .7, a + Math.sin(t * .8 + i) * 18, y - h); ctx.stroke(); }      // the shadow has a hold of all of it
}
