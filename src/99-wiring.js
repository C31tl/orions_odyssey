/* =====================================================================
   WIRING  -  some functions are built up in layers. This is the one place
   that says which layers each has, in the order they're added. A layer is
   given the version before it as `previous`.
   ===================================================================== */
function layered(base, ...layers) {
  return layers.reduce((previous, layer) => function (...args) { return layer.call(this, previous, ...args); }, base);
}

startLevel = layered(startLevel,
  startLevel__startLevelExpanded,
  startLevel__levelIdentity,
  startLevel__saidOnce,
  startLevel__mechanics,
  startLevel__daylight,
  startLevel__iris);
startTutorial = layered(startTutorial,
  startTutorial__startTutorialExpanded,
  startTutorial__levelIdentity);
completeLevel = layered(completeLevel,
  completeLevel__overworld);
usePortal = layered(usePortal,
  usePortal__usePortalExpanded,
  usePortal__gateway);
drawTitle = layered(drawTitle,
  drawTitle__drawTitleExpanded,
  drawTitle__download);
frameDraw = layered(frameDraw,
  frameDraw__saveSlots,
  frameDraw__adminPanel,
  frameDraw__download,
  frameDraw__pixelLook,
  frameDraw__statsPage,
  frameDraw__tester);
Player.prototype.update = layered(Player.prototype.update,
  Player_update__orion,
  Player_update__giraffeNeck);
Boss.prototype.update = layered(Boss.prototype.update,
  Boss_update__orion,
  Boss_update__bossOpenings);
drawPlay = layered(drawPlay,
  drawPlay__orion,
  drawPlay__gateway);
updatePlay = layered(updatePlay,
  updatePlay__orion,
  updatePlay__finale,
  updatePlay__levelIdentity,
  updatePlay__parleyReplies,
  updatePlay__mechanics,
  updatePlay__story,
  updatePlay__fairness,
  updatePlay__goldenSheep,
  updatePlay__kingdomGuardians,
  updatePlay__journeyClock,
  updatePlay__tester,
  updatePlay__showdown,
  updatePlay__gateway);
Umbra.prototype.draw = layered(Umbra.prototype.draw,
  Umbra_draw__bossOpenings);
drawBackground = layered(drawBackground,
  drawBackground__finale,
  drawBackground__scenery,
  drawBackground__places,
  drawBackground__painted,
  drawBackground__sharpScenery);
Umbra.prototype.takeHit = layered(Umbra.prototype.takeHit,
  Umbra_takeHit__umbraHits,
  Umbra_takeHit__lastBattle,
  Umbra_takeHit__showdown);
Umbra.prototype.possess = layered(Umbra.prototype.possess,
  Umbra_possess__umbraHits);
drawEffects = layered(drawEffects,
  drawEffects__finale,
  drawEffects__levelIdentity,
  drawEffects__attackArt,
  drawEffects__mechanics,
  drawEffects__skyClouds,
  drawEffects__kingdomGuardians,
  drawEffects__rare,
  drawEffects__showdown);
drawHUD = layered(drawHUD,
  drawHUD__finale,
  drawHUD__levelIdentity,
  drawHUD__parleyReplies,
  drawHUD__saidOnce,
  drawHUD__mechanics,
  drawHUD__tester,
  drawHUD__showdown);
startUmbra = layered(startUmbra,
  startUmbra__finale,
  startUmbra__levelIdentity,
  startUmbra__parley,
  startUmbra__lastBattle);
drawCredits = layered(drawCredits,
  drawCredits__finale);
drawComplete = layered(drawComplete,
  drawComplete__levelIdentity);
drawCheckpoints = layered(drawCheckpoints,
  drawCheckpoints__clues,
  drawCheckpoints__junipersTrail);
Player.prototype.attack = layered(Player.prototype.attack,
  Player_attack__giraffeNeck,
  Player_attack__lastBattle);
Player.prototype.draw = layered(Player.prototype.draw,
  Player_draw__giraffeNeck,
  Player_draw__pixelLook,
  Player_draw__rideHero,
  Player_draw__gateway,
  Player_draw__smooth);
Player.prototype.setForm = layered(Player.prototype.setForm,
  Player_setForm__smooth);
Player.prototype.tryPossess = layered(Player.prototype.tryPossess,
  Player_tryPossess__smooth);
respawnPlayer = layered(respawnPlayer,
  respawnPlayer__iris);
Boss.prototype.rest = layered(Boss.prototype.rest,
  Boss_rest__bossOpenings);
Boss.prototype.draw = layered(Boss.prototype.draw,
  Boss_draw__bossOpenings,
  Boss_draw__showdown);
Boss.prototype.takeHit = layered(Boss.prototype.takeHit,
  Boss_takeHit__showdown);
Boss.prototype.possess = layered(Boss.prototype.possess,
  Boss_possess__showdown);
Shot.prototype.draw = layered(Shot.prototype.draw,
  Shot_draw__attackArt,
  Shot_draw__pixelLook);
Shot.prototype.update = layered(Shot.prototype.update,
  Shot_update__attackArt);
STORY[1].draw = layered(STORY[1].draw,
  STORY1_draw__memory);
updateScene = layered(updateScene,
  updateScene__parley,
  updateScene__films);
drawScene = layered(drawScene,
  drawScene__parley,
  drawScene__films);
drawDesertCycle = layered(drawDesertCycle,
  drawDesertCycle__scenery);
drawDarkness = layered(drawDarkness,
  drawDarkness__caveDark,
  drawDarkness__mechanics,
  drawDarkness__zoom);
floatText = layered(floatText,
  floatText__saidOnce);
loadStage = layered(loadStage,
  loadStage__saidOnce,
  loadStage__mechanics,
  loadStage__fighterState,
  loadStage__lastBattle,
  loadStage__rare,
  loadStage__goldenSheep,
  loadStage__showdown);
Plat.prototype.update = layered(Plat.prototype.update,
  Plat_update__mechanics);
drawMechanisms = layered(drawMechanisms,
  drawMechanisms__mechanics);
startEnding = layered(startEnding,
  startEnding__films);
useItem = layered(useItem,
  useItem__fairness);
drawStar = layered(drawStar,
  drawStar__pixelLook);
maxHealth = layered(maxHealth,
  maxHealth__lastBattle);
Shrine.prototype.update = layered(Shrine.prototype.update,
  Shrine_update__lastBattle);
Player.prototype.tryPossess = layered(Player.prototype.tryPossess,
  Player_tryPossess__goldenSheep);
Player.prototype.update = layered(Player.prototype.update,
  Player_update__tricks,
  Player_update__rare);
Player.prototype.attack = layered(Player.prototype.attack,
  Player_attack__tricks,
  Player_attack__rare);
Player.prototype.draw = layered(Player.prototype.draw,
  Player_draw__rare,
  Player_draw__feel);
Enemy.prototype.draw = layered(Enemy.prototype.draw,
  Enemy_draw__warning,
  Enemy_draw__rare,
  Enemy_draw__strikes);
Enemy.prototype.takeHit = layered(Enemy.prototype.takeHit,
  Enemy_takeHit__rare);
Enemy.prototype.update = layered(Enemy.prototype.update,
  Enemy_update__strikes);
updatePlay = layered(updatePlay,
  updatePlay__rare,
  updatePlay__rarePowers,
  updatePlay__fallen);
drawHUD = layered(drawHUD,
  drawHUD__fallen);
useItem = layered(useItem,
  useItem__slots);
loop = layered(loop,
  loop__pace);
startLevel = layered(startLevel,
  startLevel__task);
completeLevel = layered(completeLevel,
  completeLevel__task);
updatePlay = layered(updatePlay,
  updatePlay__task);
drawHUD = layered(drawHUD,
  drawHUD__task);
drawComplete = layered(drawComplete,
  drawComplete__task);
drawEffects = layered(drawEffects,
  drawEffects__places);
drawAmbient = layered(drawAmbient,
  drawAmbient__places);
useItem = layered(useItem,
  useItem__pop);

drawTiles = layered(drawTiles,
  drawTiles__props,
  drawTiles__hollows);
updatePlay = layered(updatePlay,
  updatePlay__hollows);
drawEffects = layered(drawEffects,
  drawEffects__blueStar);

Player.prototype.hurt = layered(Player.prototype.hurt,
  Player_hurt__dev);
loseLife = layered(loseLife,
  loseLife__dev);
Boss.prototype.takeHit = layered(Boss.prototype.takeHit,
  Boss_takeHit__dev);
dayPhase = layered(dayPhase,
  dayPhase__dev);
updatePlay = layered(updatePlay,
  updatePlay__dev);
frameUpdate = layered(frameUpdate,
  frameUpdate__dev);
drawEffects = layered(drawEffects,
  drawEffects__dev);

Player.prototype.attack = layered(Player.prototype.attack,
  Player_attack__own);
Player.prototype.update = layered(Player.prototype.update,
  Player_update__own);
Player.prototype.hurt = layered(Player.prototype.hurt,
  Player_hurt__fooled);
Player.prototype.draw = layered(Player.prototype.draw,
  Player_draw__own);
Enemy.prototype.update = layered(Enemy.prototype.update,
  Enemy_update__fooled);
Enemy.prototype.draw = layered(Enemy.prototype.draw,
  Enemy_draw__own);
Boss.prototype.draw = layered(Boss.prototype.draw,
  Boss_draw__own);
updatePlay = layered(updatePlay,
  updatePlay__own);
drawEffects = layered(drawEffects,
  drawEffects__own);
Shot.prototype.update = layered(Shot.prototype.update,
  Shot_update__own);
Shot.prototype.draw = layered(Shot.prototype.draw,
  Shot_draw__quill);
startLevel = layered(startLevel,
  startLevel__trial);
completeLevel = layered(completeLevel,
  completeLevel__trial);
jumpTo = layered(jumpTo,
  jumpTo__trial);
updatePlay = layered(updatePlay,
  updatePlay__trial);
drawHUD = layered(drawHUD,
  drawHUD__trial);
frameDraw = layered(frameDraw,
  frameDraw__trial);
loadStage = layered(loadStage,
  loadStage__lastStand);
Umbra.prototype.takeHit = layered(Umbra.prototype.takeHit,
  Umbra_takeHit__lastStand);
Umbra.prototype.draw = layered(Umbra.prototype.draw,
  Umbra_draw__lastStand);
updatePlay = layered(updatePlay,
  updatePlay__lastStand);
drawEffects = layered(drawEffects,
  drawEffects__lastStand);
frameUpdate = layered(frameUpdate,
  frameUpdate__deeds);
loadStage = layered(loadStage,
  loadStage__deeds);
Player.prototype.hurt = layered(Player.prototype.hurt,
  Player_hurt__deeds);
Boss.prototype.possess = layered(Boss.prototype.possess,
  Boss_possess__deeds);
frameDraw = layered(frameDraw,
  frameDraw__deeds);
startLevel = layered(startLevel,
  startLevel__daily);
loadStage = layered(loadStage,
  loadStage__daily);
jumpTo = layered(jumpTo,
  jumpTo__daily);
maxHealth = layered(maxHealth,
  maxHealth__daily);
dayPhase = layered(dayPhase,
  dayPhase__daily);
completeLevel = layered(completeLevel,
  completeLevel__daily);
frameDraw = layered(frameDraw,
  frameDraw__daily);
drawChecklist = layered(drawChecklist,
  drawChecklist__fact);
updatePlay = layered(updatePlay,
  updatePlay__daily);
drawHUD = layered(drawHUD,
  drawHUD__daily);
Boss.prototype.update = layered(Boss.prototype.update,
  Boss_update__arena);
Boss.prototype.rest = layered(Boss.prototype.rest,
  Boss_rest__arena);
Boss.prototype.draw = layered(Boss.prototype.draw,
  Boss_draw__arena);
updatePlay = layered(updatePlay,
  updatePlay__arena);
drawEffects = layered(drawEffects,
  drawEffects__arena);
updatePlay = layered(updatePlay,
  updatePlay__twists);
loadStage = layered(loadStage,
  loadStage__twists);
drawEffects = layered(drawEffects,
  drawEffects__twists);
frameDraw = layered(frameDraw,
  frameDraw__fresh);
Boss.prototype.update = layered(Boss.prototype.update,
  Boss_update__royal);
Boss.prototype.draw = layered(Boss.prototype.draw,
  Boss_draw__royal);
drawEffects = layered(drawEffects,
  drawEffects__royal);
completeLevel = layered(completeLevel,
  completeLevel__opensDaily);
updateEffects = layered(updateEffects,
  updateEffects__feel);
loadStage = layered(loadStage,
  loadStage__feel);
drawEffects = layered(drawEffects,
  drawEffects__feel);
updatePlay = layered(updatePlay,
  updatePlay__feel);
dressScenery = layered(dressScenery,
  dressScenery__vistas);
drawLand = layered(drawLand,
  drawLand__vistas);
drawNet = layered(drawNet,
  drawNet__pixels);
drawFence = layered(drawFence,
  drawFence__pixels);
drawCage = layered(drawCage,
  drawCage__pixels);
drawStump = layered(drawStump,
  drawStump__pixels);
drawNetHeap = layered(drawNetHeap,
  drawNetHeap__pixels);
drawHarpoons = layered(drawHarpoons,
  drawHarpoons__pixels);
drawDiggings = layered(drawDiggings,
  drawDiggings__pixels);
drawCrate = layered(drawCrate,
  drawCrate__pixels);
drawSnare = layered(drawSnare,
  drawSnare__pixels);
drawProp = layered(drawProp,
  drawProp__pixels);
bigHero = layered(bigHero,
  bigHero__emblem);
finePerson = layered(finePerson,
  finePerson__emblem);
Shrine.prototype.update = layered(Shrine.prototype.update,
  Shrine_update__relay);
Player.prototype.tryPossess = layered(Player.prototype.tryPossess,
  Player_tryPossess__relay);
drawTiles = layered(drawTiles,
  drawTiles__herd);
updatePlay = layered(updatePlay,
  updatePlay__free);
completeLevel = layered(completeLevel,
  completeLevel__here);
Player.prototype.draw = layered(Player.prototype.draw,
  Player_draw__sag);
Enemy.prototype.update = layered(Enemy.prototype.update,
  Enemy_update__roam,
  Enemy_update__tally,
  Enemy_update__outOfRock);
Enemy.prototype.draw = layered(Enemy.prototype.draw,
  Enemy_draw__roam);
Enemy.prototype.takeHit = layered(Enemy.prototype.takeHit,
  Enemy_takeHit__tally);
Boss.prototype.update = layered(Boss.prototype.update,
  Boss_update__tally);
Umbra.prototype.update = layered(Umbra.prototype.update,
  Boss_update__tally);
Shot.prototype.update = layered(Shot.prototype.update,
  Shot_update__tally);
Player.prototype.hurt = layered(Player.prototype.hurt,
  Player_hurt__tally);
updatePlay = layered(updatePlay,
  updatePlay__tally);
frameUpdate = layered(frameUpdate,
  frameUpdate__tally);
updatePlay = layered(updatePlay,
  updatePlay__bodies);

drawStilt = layered(drawStilt, drawStilt__void);
drawDeck = layered(drawDeck, drawDeck__void);
floatText = layered(floatText, floatText__refusal);
Player.prototype.attack = layered(Player.prototype.attack, Player_attack__saysWhy);
Player.prototype.tryPossess = layered(Player.prototype.tryPossess, Player_tryPossess__saysWhy);
Player.prototype.update = layered(Player.prototype.update, Player_update__saysWhy);
Player.prototype.update = layered(Player.prototype.update, Player_update__fly);
Player.prototype.hurt = layered(Player.prototype.hurt, Player_hurt__fly);
Player.prototype.fallOut = layered(Player.prototype.fallOut, Player_fallOut__fly);
Player.prototype.draw = layered(Player.prototype.draw, Player_draw__fly);
playFilm = layered(playFilm, playFilm__fly);
drawHUD = layered(drawHUD, drawHUD__fly);
updatePlay = layered(updatePlay, updatePlay__fly);
animalSprite = layered(animalSprite, animalSprite__moods);
drawFineAnimal = layered(drawFineAnimal, drawFineAnimal__poses);
drawBeast = layered(drawBeast, drawBeast__nap);
guardianFilm = layered(guardianFilm, guardianFilm__entrance);
freedFilm = layered(freedFilm, freedFilm__heist);
stepFilm = layered(stepFilm, stepFilm__plays);
drawProp = layered(drawProp, drawProp__funny);
drawCast = layered(drawCast, drawCast__flurry);
loseLife = layered(loseLife, loseLife__nap);
loadStage = layered(loadStage, loadStage__nap);
Boss.prototype.draw = layered(Boss.prototype.draw, Boss_draw__nap);
Boss.prototype.takeHit = layered(Boss.prototype.takeHit, Boss_takeHit__noFair);
Enemy.prototype.takeHit = layered(Enemy.prototype.takeHit, Enemy_takeHit__gaveUp);
Enemy.prototype.draw = layered(Enemy.prototype.draw, Enemy_draw__funny);
Player.prototype.draw = layered(Player.prototype.draw, Player_draw__nodsOff);
Player.prototype.fallOut = layered(Player.prototype.fallOut, Player_fallOut__iKnow);
Player.prototype.tryPossess = layered(Player.prototype.tryPossess, Player_tryPossess__arms);
updatePlay = layered(updatePlay, updatePlay__funny);
drawMechanisms = layered(drawMechanisms, drawMechanisms__funny);
drawEffects = layered(drawEffects, drawEffects__funny);
drawMechanisms = layered(drawMechanisms, drawMechanisms__moon);
updatePlay = layered(updatePlay, updatePlay__moon);
loadStage = layered(loadStage, loadStage__secretRoom);
drawTiles = layered(drawTiles, drawTiles__secretRoom);
updatePlay = layered(updatePlay, updatePlay__secretRoom);
Player.prototype.tryPossess = layered(Player.prototype.tryPossess, Player_tryPossess__room);
handleSecretAnimalPointer = layered(handleSecretAnimalPointer, handleSecretAnimalPointer__poke);
drawMill = layered(drawMill, drawMill__poked);
drawSprite = layered(drawSprite, drawSprite__title);
drawTitleScene = layered(drawTitleScene, drawTitleScene__day);
frameUpdate = layered(frameUpdate, frameUpdate__keepsCheats);
buildStage = layered(buildStage, buildStage__vault);
usePortal = layered(usePortal, usePortal__vault);
loseLife = layered(loseLife, loseLife__vault);
loadStage = layered(loadStage, loadStage__vault);
startLevel = layered(startLevel, startLevel__vault);
startUmbra = layered(startUmbra, startUmbra__vault);
startTutorial = layered(startTutorial, startTutorial__vault);
updatePlay = layered(updatePlay, updatePlay__vault);
drawTiles = layered(drawTiles, drawTiles__vault);
drawEffects = layered(drawEffects, drawEffects__vault);
drawDarkness = layered(drawDarkness, drawDarkness__vault);
Player.prototype.draw = layered(Player.prototype.draw, Player_draw__firefly);
drawBackground = layered(drawBackground, drawBackground__vault);
updatePlay = layered(updatePlay, updatePlay__arcade);
drawHUD = layered(drawHUD, drawHUD__cheats);
drawHUD = layered(drawHUD, drawHUD__arcade);
text = layered(text, text__arcade);
frameDraw = layered(frameDraw, frameDraw__arcade);
drawShop = layered(drawShop, drawWithBuying);
drawWardrobe = layered(drawWardrobe, drawWithBuying);
back = layered(back, back__buying);
Boss.prototype.nextMove = layered(Boss.prototype.nextMove, Boss_nextMove__watching);
Boss.prototype.takeHit = layered(Boss.prototype.takeHit, Boss_takeHit__watching);
Player.prototype.update = layered(Player.prototype.update, Player_update__chute);
Player.prototype.draw = layered(Player.prototype.draw, Player_draw__chute);
loadStage = layered(loadStage, loadStage__shortcut);
