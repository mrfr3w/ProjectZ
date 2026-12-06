(function(){
'use strict';
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const rand=(a,b)=>a+Math.random()*(b-a);
const randi=(a,b)=>Math.floor(rand(a,b+1));
const easeOut=t=>1-Math.pow(1-t,3);
const TAU=Math.PI*2;
const store={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

/* ================= SETTINGS ================= */
const DEF={renderScale:1,shadows:true,post:true,viewDist:65,volMaster:.8,volShots:1,volZ:1,
  sens:1,invertY:false,keys:{reload:'KeyR',jump:'Space',sprint:'ShiftLeft'},
  dmgNumbers:true,crosshair:true,hudScale:1,cheats:false,lang:'ru'};
let S=Object.assign({},DEF,store.get('mz_set_v16',null)||{});
S.keys=Object.assign({},DEF.keys,S.keys||{});
if(!store.get('mz_set_v16',null)){S.sens=store.get('mz_sens',1);S.volMaster=store.get('mz_vol',.8);}
S.lang=(S.lang==='en')?'en':'ru';
const saveS=()=>store.set('mz_set_v16',S);
let lang=S.lang;
let muted=store.get('mz_mute',false);
let best=store.get('mz_best',0);

/* ================= I18N ================= */
const T={
ru:{
 eyebrow:'НОЧЬ 13 · ЧЕТЫРЕ МЕСТА · ДЕВЯТЬ ВИДОВ',titleA:'Project',titleB:'Z',
 tagline:'Кладбище, пустая деревня, чёрный лес и <b>заброшенная лаборатория</b>. Военные с автоматами, чёрные бегуны с неоновыми глазами, <b>бензопилы вместо рук</b> и твари, плюющиеся ядом. Продержись <b>10 волн</b> — или включи <b>АД НА ЗЕМЛЕ</b>.',
 secMap:'ВЫБЕРИ МЕСТО НОЧИ',secDiff:'СЛОЖНОСТЬ',start:'В БОЙ',loading:'ЗАГРУЗКА…',best:'Лучший счёт: <b>{0}</b>',
 menuHint:'Клик по экрану захватит мышь · ESC — пауза · M — звук. Настройки справа применяются сразу и сохраняются. Телефон: слева джойстик, справа обзор.',
 tabHelp:'СПРАВКА',tabGfx:'ГРАФИКА',tabSnd:'ЗВУК',tabCtl:'УПРАВЛЕНИЕ',tabGp:'ГЕЙМПЛЕЙ',
 hControls:'УПРАВЛЕНИЕ',hBestiary:'БЕСТИАРИЙ · 9 ВИДОВ',hArsenal:'АРСЕНАЛ',
 kMove:'движение',kLook:'обзор',kFire:'огонь',kAim:'прицел',kReload:'перезарядка',kSprint:'бег',kJump:'прыжок',kWeapons:'оружие',kPause:'пауза',kMute:'звук',
 gFps:'КАДРЫ/С',gScale:'МАСШТАБ РЕНДЕРА',gScaleH:'Ниже 100% — картинка мыльнее, но FPS заметно выше. Главное лекарство для слабых ноутбуков.',
 gShadows:'ТЕНИ',gShadowsH:'Отключение снимает нагрузку с видеокарты. Силуэты зомби останутся на земле.',
 gPost:'ПОСТОБРАБОТКА',gPostH:'Зерно плёнки, виньетка и свечение (bloom). Выключи ради чистой картинки и лишних кадров.',
 gView:'ДАЛЬНОСТЬ ПРОРИСОВКИ',gViewH:'Плотность тумана. Меньше метров — меньше объектов в кадре и выше FPS.',
 presetLow:'СЛАБЫЙ ПК',presetLowS:'50% · без теней',presetBal:'БАЛАНС',presetBalS:'75% · тени',presetHigh:'КРАСИВО',presetHighS:'100% · всё',
 reset:'СБРОСИТЬ',resetAll:'СБРОСИТЬ ВСЁ',
 sMaster:'ОБЩАЯ ГРОМКОСТЬ',sMasterH:'Всё сразу: мир, оружие, орда и интерфейс.',
 sShots:'ГРОМКОСТЬ ВЫСТРЕЛОВ',sShotsH:'Твои стволы, перезарядка и взрывы.',
 sZ:'ГРОМКОСТЬ ЗОМБИ',sZH:'Рычание, крики, бензопилы, плевки и очереди военных.',
 sTest:'ПРОВЕРИТЬ ЗВУК',
 cSens:'ЧУВСТВИТЕЛЬНОСТЬ МЫШИ',cSensH:'Сохраняется между запусками и синхронизируется с паузой.',
 cInvert:'ИНВЕРТИРОВАТЬ МЫШЬ ПО Y',cInvertH:'Для тех, кто привык к полётам: тянешь вниз — смотришь вверх.',
 cBinds:'ПЕРЕНАЗНАЧЕНИЕ КЛАВИШ',cBindH:'Нажми на клавишу и введи новую. ESC отменяет ввод. Дубликаты меняются местами.',
 pressKey:'НАЖМИ…',keyReload:'Перезарядка',keyJump:'Прыжок',keySprint:'Бег',resetKeys:'СБРОСИТЬ КЛАВИШИ',
 gpDmg:'ПОКАЗЫВАТЬ УРОН ЦИФРАМИ',gpDmgH:'Числа над зомби при попадании. Жёлтые — в голову.',
 gpCross:'ВКЛЮЧИТЬ ПРИЦЕЛ',gpCrossH:'Выключи ради хардкора: остаётся только отметка попадания.',
 gpHud:'РАЗМЕР HUD',gpHudH:'Здоровье, патроны, счёт и радар. Увеличь на маленьком экране.',
 gpLang:'ЯЗЫК / LANGUAGE',gpAdv:'ДОПОЛНИТЕЛЬНО',
 gpCheats:'DEV-КОНСОЛЬ ПО КЛАВИШЕ Q',gpCheatsH:'Скрытые тестовые функции. Забеги с ней не идут в рекорды.',
 wave:'ВОЛНА',score:'СЧЁТ',health:'ЗДОРОВЬЕ',reload:'ПЕРЕЗАРЯДКА',poison:'☣ ОТРАВЛЕНИЕ',
 reloadHint:'{0} — ПЕРЕЗАРЯДКА',reloadHintTouch:'⟳ — ПЕРЕЗАРЯДКА',
 hellBadge:'АД НА ЗЕМЛЕ',cheatBadge:'⚠ DEV-РЕЖИМ',headshot:'В ГОЛОВУ',combo:'СЕРИЯ {0} ×{1}',
 pause:'ПАУЗА',resume:'ПРОДОЛЖИТЬ',restart:'ЗАНОВО',toMenu:'В МЕНЮ',sens:'ЧУВСТВИТЕЛЬНОСТЬ',volume:'ГРОМКОСТЬ',
 pauseStats:'{0} · {1} · Волна {2} · Счёт {3}',
 pauseKeys:'WASD — движение · ЛКМ — огонь · ПКМ — прицел · {0} — перезарядка · {1} — бег · {2} — прыжок · 1–3 / колесо — оружие · ESC — пауза · M — звук',
 died:'ТЫ ПОГИБ',dawn:'РАССВЕТ',diedSub:'Мёртвая зона забрала ещё одного. {0} · {1}, волна {2}.',
 dawnSub:'Все 10 волн зачищены. {0} затих… но ночь умеет длиться вечно.',
 stScore:'СЧЁТ',stWave:'ВОЛНА',stKills:'УБИЙСТВА',stHead:'В ГОЛОВУ',stAcc:'ТОЧНОСТЬ',stTime:'ВРЕМЯ',
 record:'★ НОВЫЙ РЕКОРД',cheatNote:'⚠ забег с DEV-режимом — рекорд не засчитан',endBest:'Рекорд: <b>{0}</b>',
 again:'ЕЩЁ РАЗ',endless:'БЕСКОНЕЧНАЯ НОЧЬ',
 waveN:'ВОЛНА {0}',getReady:'приготовься…',waveCleared:'ВОЛНА ЗАЧИЩЕНА',points:'+{0} очков',
 lastWave:'ПОСЛЕДНЯЯ ВОЛНА — ДЕРЖИСЬ!',hellSub:'красная луна не знает пощады',
 waveSubs:['они чуют кровь','земля дрожит','не дай им подойти','целься в голову','патроны на счету','тьма сгущается','держись за фонари','они помнят твоё имя'],
 tMed:'АПТЕЧКА +35 · ЯД НЕЙТРАЛИЗОВАН',tAmmo:'ПАТРОНЫ +8 / +30',tResupply:'ПОПОЛНЕНИЕ БОЕЗАПАСА',tNoAmmo:'НЕТ ПАТРОНОВ — СМЕНИ ОРУЖИЕ',
 tPoison:'ОТРАВЛЕНИЕ — НАЙДИ АПТЕЧКУ',tDev:'СЕКРЕТНОЕ ОРУЖИЕ: ДЕВОЙДЕР',tNoLock:'ОБЗОР БЕЗ ЗАХВАТА МЫШИ',
 cTitle:'DEV-КОНСОЛЬ',cSub:'Q — открыть/закрыть · мир на паузе · рекорды отключены',
 cFly:'ПОЛЁТ',cFlyH:'Space / C — вверх / вниз · бег — ускорение',cNoclip:'НОУКЛИП',cNoclipH:'сквозь стены и границы карты',
 cGod:'БЕССМЕРТИЕ',cGodH:'когти, пули и яд не страшны',cAmmo:'∞ ПАТРОНЫ',cAmmoH:'магазины не пустеют',
 cFreeze:'ЗАМОРОЗКА ЗОМБИ',cFreezeH:'орда замирает на месте',cGive:'ВЫДАТЬ «ДЕВОЙДЕР» ☢',cGiven:'«ДЕВОЙДЕР» ВЫДАН ✓',cKill:'УБИТЬ ВСЕХ НА КАРТЕ',
 logOn:'{0}: вкл',logOff:'{0}: выкл',logDev:'выдан ДЕВОЙДЕР · слот 4',logKill:'уничтожено целей: {0}',
 tFireL:'ОГОНЬ',tWpn:'СМЕНА<br>ОРУЖИЯ',sound:'ЗВУК',soundOff:'БЕЗ ЗВУКА',
 fatalTitle:'ТЬМА НЕ ОТВЕЧАЕТ',fatalMsg:'Не удалось загрузить 3D-движок. Проверь соединение и обнови страницу.',
 fatalWebGL:'WebGL недоступен на этом устройстве или браузере. Попробуй другой браузер.',fatalBtn:'ОБНОВИТЬ',
 keySpace:'ПРОБЕЛ',keyShift:'SHIFT',keyCtrl:'CTRL',keyAlt:'ALT',keyEnter:'ENTER',keyTab:'TAB',keyEsc:'ESC',
 keyUp:'↑',keyDown:'↓',keyLeft:'←',keyRight:'→',keyBack:'BACKSPACE',keyCaps:'CAPS',
 applied:'Применено',testSound:'Тест: выстрел + рык'
},
en:{
 eyebrow:'NIGHT 13 · FOUR PLACES · NINE BREEDS',titleA:'Project',titleB:'Z',
 tagline:'A cemetery, an empty village, a black forest and an <b>abandoned laboratory</b>. Soldiers with rifles, black sprinters with neon eyes, <b>chainsaws for hands</b> and acid-spitting horrors. Survive <b>10 waves</b> — or switch on <b>HELL ON EARTH</b>.',
 secMap:'CHOOSE THE PLACE',secDiff:'DIFFICULTY',start:'DEPLOY',loading:'LOADING…',best:'Best score: <b>{0}</b>',
 menuHint:'Click to capture the mouse · ESC — pause · M — sound. Settings on the right apply instantly and are saved. Phone: left stick, right look.',
 tabHelp:'BRIEFING',tabGfx:'GRAPHICS',tabSnd:'AUDIO',tabCtl:'CONTROLS',tabGp:'GAMEPLAY',
 hControls:'CONTROLS',hBestiary:'BESTIARY · 9 BREEDS',hArsenal:'ARSENAL',
 kMove:'move',kLook:'look',kFire:'fire',kAim:'aim',kReload:'reload',kSprint:'sprint',kJump:'jump',kWeapons:'weapons',kPause:'pause',kMute:'sound',
 gFps:'FPS',gScale:'RENDER SCALE',gScaleH:'Below 100% the image gets softer but FPS rises a lot. The main cure for weak laptops.',
 gShadows:'SHADOWS',gShadowsH:'Turning this off frees the GPU. Zombie ground silhouettes stay.',
 gPost:'POST-PROCESSING',gPostH:'Film grain, vignette and glow (bloom). Disable for a clean image and extra frames.',
 gView:'DRAW DISTANCE',gViewH:'Fog density. Fewer meters — fewer objects on screen and higher FPS.',
 presetLow:'LOW-END PC',presetLowS:'50% · no shadows',presetBal:'BALANCED',presetBalS:'75% · shadows',presetHigh:'BEAUTIFUL',presetHighS:'100% · all on',
 reset:'RESET',resetAll:'RESET EVERYTHING',
 sMaster:'MASTER VOLUME',sMasterH:'Everything at once: world, weapons, horde and interface.',
 sShots:'GUNSHOT VOLUME',sShotsH:'Your guns, reloads and explosions.',
 sZ:'ZOMBIE VOLUME',sZH:'Growls, screams, chainsaws, spit and soldier bursts.',
 sTest:'TEST SOUND',
 cSens:'MOUSE SENSITIVITY',cSensH:'Saved between sessions and synced with the pause menu.',
 cInvert:'INVERT MOUSE Y',cInvertH:'For pilots: pull down to look up.',
 cBinds:'KEY BINDINGS',cBindH:'Click a key and press a new one. ESC cancels. Duplicates are swapped.',
 pressKey:'PRESS…',keyReload:'Reload',keyJump:'Jump',keySprint:'Sprint',resetKeys:'RESET KEYS',
 gpDmg:'SHOW DAMAGE NUMBERS',gpDmgH:'Numbers pop over zombies on hit. Yellow means headshot.',
 gpCross:'ENABLE CROSSHAIR',gpCrossH:'Turn off for hardcore: only the hitmarker remains.',
 gpHud:'HUD SIZE',gpHudH:'Health, ammo, score and radar. Scale up on small screens.',
 gpLang:'LANGUAGE / ЯЗЫК',gpAdv:'ADVANCED',
 gpCheats:'DEV CONSOLE ON Q',gpCheatsH:'Hidden test features. Runs with it do not count for records.',
 wave:'WAVE',score:'SCORE',health:'HEALTH',reload:'RELOADING',poison:'☣ POISONED',
 reloadHint:'{0} — RELOAD',reloadHintTouch:'⟳ — RELOAD',
 hellBadge:'🔥 HELL ON EARTH',cheatBadge:'⚠ DEV MODE',headshot:'HEADSHOT',combo:'STREAK {0} ×{1}',
 pause:'PAUSED',resume:'RESUME',restart:'RESTART',toMenu:'MAIN MENU',sens:'SENSITIVITY',volume:'VOLUME',
 pauseStats:'{0} · {1} · Wave {2} · Score {3}',
 pauseKeys:'WASD — move · LMB — fire · RMB — aim · {0} — reload · {1} — sprint · {2} — jump · 1–3 / wheel — weapons · ESC — pause · M — sound',
 died:'YOU DIED',dawn:'DAWN',diedSub:'The dead zone took another one. {0} · {1}, wave {2}.',
 dawnSub:'All 10 waves cleared. {0} went quiet… but the night can last forever.',
 stScore:'SCORE',stWave:'WAVE',stKills:'KILLS',stHead:'HEADSHOTS',stAcc:'ACCURACY',stTime:'TIME',
 record:'★ NEW RECORD',cheatNote:'⚠ DEV mode run — record not counted',endBest:'Record: <b>{0}</b>',
 again:'ONCE MORE',endless:'ENDLESS NIGHT',
 waveN:'WAVE {0}',getReady:'get ready…',waveCleared:'WAVE CLEARED',points:'+{0} points',
 lastWave:'FINAL WAVE — HOLD THE LINE!',hellSub:'the red moon shows no mercy',
 waveSubs:['they smell blood','the ground is shaking','do not let them close','aim for the head','count your bullets','the dark thickens','stay near the lanterns','they remember your name'],
 tMed:'MEDKIT +35 · TOXIN NEUTRALIZED',tAmmo:'AMMO +8 / +30',tResupply:'AMMO RESUPPLY',tNoAmmo:'NO AMMO — SWITCH WEAPON',
 tPoison:'POISONED — FIND A MEDKIT',tDev:'SECRET WEAPON: DEVOIDER',tNoLock:'LOOK WITHOUT POINTER LOCK',
 cTitle:'DEV CONSOLE',cSub:'Q — toggle · world paused · records disabled',
 cFly:'FLY',cFlyH:'Space / C — up / down · sprint — boost',cNoclip:'NOCLIP',cNoclipH:'through walls and map borders',
 cGod:'GOD MODE',cGodH:'claws, bullets and acid are harmless',cAmmo:'∞ AMMO',cAmmoH:'magazines never empty',
 cFreeze:'FREEZE ZOMBIES',cFreezeH:'the horde stands still',cGive:'GIVE “DEVOIDER” ☢',cGiven:'“DEVOIDER” ISSUED ✓',cKill:'KILL EVERYTHING',
 logOn:'{0}: on',logOff:'{0}: off',logDev:'DEVOIDER issued · slot 4',logKill:'targets destroyed: {0}',
 tFireL:'FIRE',tWpn:'SWAP<br>WEAPON',sound:'SOUND',soundOff:'MUTED',
 fatalTitle:'THE DARK DOES NOT ANSWER',fatalMsg:'Failed to load the 3D engine. Check your connection and reload.',
 fatalWebGL:'WebGL is unavailable on this device or browser. Try another browser.',fatalBtn:'RELOAD',
 keySpace:'SPACE',keyShift:'SHIFT',keyCtrl:'CTRL',keyAlt:'ALT',keyEnter:'ENTER',keyTab:'TAB',keyEsc:'ESC',
 keyUp:'↑',keyDown:'↓',keyLeft:'←',keyRight:'→',keyBack:'BACKSPACE',keyCaps:'CAPS',
 applied:'Applied',testSound:'Test: shot + growl'
}};
function L(k,...a){let s=(T[lang]&&T[lang][k])||(T.ru[k])||k;if(typeof s!=='string')return s;
  return s.replace(/\{(\d)\}/g,(m,i)=>a[i]!==undefined?a[i]:m);}
const nm=o=>o.name[lang];

/* ================= CONFIG ================= */
const DIFFS={
 easy:{name:{ru:'ПРОГУЛКА',en:'STROLL'},desc:{ru:'Мертвецы вялые, живучесть прощает ошибки.',en:'Sluggish dead, forgiving health.'},mod:{ru:'урон ×0.6 · реген +8/с',en:'damage ×0.6 · regen +8/s'},hp:.75,dmg:.6,speed:.9,count:.8,regen:8},
 normal:{name:{ru:'ВЫЖИВШИЙ',en:'SURVIVOR'},desc:{ru:'Честный бой. Новые виды открываются по волнам.',en:'A fair fight. New breeds unlock by wave.'},mod:{ru:'урон ×1.0 · реген +5/с',en:'damage ×1.0 · regen +5/s'},hp:1,dmg:1,speed:1,count:1,regen:5},
 nightmare:{name:{ru:'КОШМАР',en:'NIGHTMARE'},desc:{ru:'Толпы больше, когти острее, стрелки злее.',en:'Bigger crowds, sharper claws, meaner shooters.'},mod:{ru:'урон ×1.5 · орда ×1.3',en:'damage ×1.5 · horde ×1.3'},hp:1.35,dmg:1.5,speed:1.12,count:1.3,regen:3},
 hell:{name:{ru:'🔥 АД НА ЗЕМЛЕ',en:'🔥 HELL ON EARTH'},desc:{ru:'Все виды сразу. Красная луна, красная ночь, красные глаза.',en:'Every breed at once. Red moon, red night, red eyes.'},mod:{ru:'HP ×2 · скорость ×1.35 · урон ×1.25',en:'HP ×2 · speed ×1.35 · damage ×1.25'},hp:2,dmg:1.25,speed:1.35,count:1.25,regen:2,hell:true}
};
const MAPS={
 cemetery:{name:{ru:'КЛАДБИЩЕ',en:'CEMETERY'},desc:{ru:'Часовня, плиты и кровавая луна',en:'Chapel, slabs and a blood moon'},fogMul:1,
   icon:'<path d="M8 30V14a6 6 0 0 1 12 0v16M4 30h26M14 12v8M11 15h6M25 30v-9M22 23h6"/>',
   fog:0x0c161a,hemiSky:0x26424d,hemiGround:0x0e1a12,hemiInt:.85,moon:0xffb0a0,ray:0xff6a50,start:{x:0,z:14},landmark:{x:0,z:-28},mist:.16,ash:.5},
 village:{name:{ru:'ДЕРЕВНЯ',en:'VILLAGE'},desc:{ru:'Пустые избы, колодец и пугало',en:'Empty huts, a well and a scarecrow'},fogMul:.92,
   icon:'<path d="M5 17 17 6l12 11M8 15v15h18V15M14 30v-8h6v8M24 9v-4h3v7M11 19h4v4h-4z"/>',
   fog:0x141610,hemiSky:0x2e3a44,hemiGround:0x141208,hemiInt:.82,moon:0xffc2a0,ray:0xffa060,start:{x:0,z:16},landmark:{x:0,z:-5},mist:.13,ash:.4},
 forest:{name:{ru:'ЧЁРНЫЙ ЛЕС',en:'BLACK FOREST'},desc:{ru:'Ели, туман и древний алтарь',en:'Firs, fog and an ancient altar'},fogMul:1.22,
   icon:'<path d="M17 3 9 14h4l-6 9h8v8M17 3l8 11h-4l6 9h-8v8M5 23l-3 5h6M29 23l3 5h-6"/>',
   fog:0x0a1410,hemiSky:0x1e3a30,hemiGround:0x0a140c,hemiInt:.78,moon:0xc8b0c0,ray:0x6aff9a,start:{x:0,z:10},landmark:{x:0,z:0},mist:.22,ash:.3},
 lab:{name:{ru:'ЛАБОРАТОРИЯ',en:'LABORATORY'},desc:{ru:'Капсулы, сирены и утечка штамма',en:'Pods, sirens and a leaked strain'},fogMul:1.05,
   icon:'<path d="M13 3h8M15 3v9l-7 13a4 4 0 0 0 3.5 6h11a4 4 0 0 0 3.5-6l-7-13V3M10 22h14M13 26h2M19 25h3"/>',
   fog:0x08161a,hemiSky:0x1e4450,hemiGround:0x0a1418,hemiInt:.9,moon:0xa8d8e8,ray:0x4dd8ff,start:{x:0,z:17},landmark:{x:0,z:0},mist:.2,ash:.35}
};
const WEAPONS=[
 {name:{ru:'СТРАЖ',en:'WARDEN'},short:{ru:'СТР',en:'WDN'},desc:{ru:'пистолет · запас ∞',en:'pistol · reserve ∞'},mag:12,rate:.22,dmg:34,pellets:1,spread:.011,adsSpread:.003,bloom:.006,reload:1.1,camKick:.014,kick:.07,kb:.4,infinite:true},
 {name:{ru:'ОТПЕВАНИЕ',en:'LAST RITES'},short:{ru:'ОТП',en:'LRT'},desc:{ru:'дробовик · 8 дробин в упор',en:'shotgun · 8 pellets up close'},mag:6,rate:.85,dmg:13,pellets:8,spread:.075,adsSpread:.05,bloom:.01,reload:2.4,camKick:.05,kick:.16,kb:1.1,infinite:false},
 {name:{ru:'ПСАЛОМ',en:'PSALM'},short:{ru:'ПСЛ',en:'PSL'},desc:{ru:'автомат · держи очередь',en:'rifle · hold the trigger'},mag:30,rate:.105,dmg:21,pellets:1,spread:.024,adsSpread:.008,bloom:.005,reload:1.7,camKick:.011,kick:.05,kb:.25,infinite:false},
 {name:{ru:'ДЕВОЙДЕР',en:'DEVOIDER'},short:{ru:'DEV',en:'DEV'},desc:{ru:'???',en:'???'},mag:Infinity,rate:.13,dmg:500,pellets:1,spread:.005,adsSpread:.001,bloom:0,reload:0,camKick:.02,kick:.09,kb:2,infinite:true,dev:true}
];
const ZTYPES={
 walker:{name:{ru:'Ходок',en:'Walker'},desc:{ru:'медленный, но их много',en:'slow, but there are many'},skin:0x6f8f5a,cloth:0x3a4a3a,eye:0x8cff5a,scale:1,hp:65,speed:1.9,dmg:12,range:1.65,score:100,r:.5,pose:'biped',radar:'#ff5340'},
 runner:{name:{ru:'Бегун',en:'Runner'},desc:{ru:'быстрый и хрупкий',en:'fast and fragile'},skin:0x9aa04b,cloth:0x4a4432,eye:0xffb347,scale:.92,hp:42,speed:4.3,dmg:8,range:1.5,score:150,r:.45,pose:'biped',radar:'#ffc24d'},
 brute:{name:{ru:'Громила',en:'Brute'},desc:{ru:'танк. дробовик и голова',en:'a tank. shotgun and head'},skin:0x5a7048,cloth:0x33272a,eye:0xff2e4d,scale:1.45,hp:240,speed:1.35,dmg:26,range:2.15,score:400,r:.75,pose:'biped',radar:'#ff2e4d'},
 soldier:{name:{ru:'Военный',en:'Soldier'},desc:{ru:'стреляет очередью издалека',en:'fires bursts from range'},skin:0x7a8a62,cloth:0x3d4433,eye:0xffb347,scale:1.03,hp:95,speed:2.3,dmg:7,range:1.7,score:220,r:.5,pose:'biped',gear:'rifle',radar:'#ff8c3d',ranged:{dist:17,keep:8,windup:.55,burst:3,interval:.15,cd:2.5}},
 black:{name:{ru:'Чёрный',en:'Black'},desc:{ru:'неоновые глаза, очень быстрый',en:'neon eyes, very fast'},skin:0x0c0c10,cloth:0x08080a,eye:0x00f0ff,scale:.96,hp:55,speed:4.9,dmg:11,range:1.55,score:180,r:.45,pose:'biped',neon:true,radar:'#00f0ff'},
 saw:{name:{ru:'Пила',en:'Saw'},desc:{ru:'бензопилы вместо рук',en:'chainsaws for hands'},skin:0x6a6a58,cloth:0x2e2a26,eye:0xff6a00,scale:1.18,hp:140,speed:2.5,dmg:30,range:2.05,score:320,r:.62,pose:'biped',gear:'saws',radar:'#ff6a00'},
 spitter:{name:{ru:'Плевун',en:'Spitter'},desc:{ru:'синяя рвота → отравление',en:'blue vomit → poison'},skin:0x5f7f8a,cloth:0x24343a,eye:0x4dd8ff,scale:1,hp:75,speed:1.7,dmg:4,range:2,score:200,r:.5,pose:'biped',gear:'sac',neon:true,radar:'#4dd8ff',ranged:{dist:16,keep:7,windup:.75,spit:true,cd:3.1}},
 crawler:{name:{ru:'Ползун',en:'Crawler'},desc:{ru:'низкий, цепляет ноги',en:'low profile, grabs legs'},skin:0x7d8a6a,cloth:0x3a3a2c,eye:0xc9a0ff,scale:1,hp:48,speed:1.55,dmg:10,range:1.45,score:90,r:.5,pose:'crawl',radar:'#9d7bff'},
 quad:{name:{ru:'Тварь',en:'Beast'},desc:{ru:'носится на четвереньках',en:'sprints on all fours'},skin:0x4a4038,cloth:0x241f1a,eye:0xff2e88,scale:.95,hp:55,speed:6.3,dmg:15,range:1.6,score:250,r:.48,pose:'quad',neon:true,radar:'#ff2e88'}
};

/* ================= STATE ================= */
let state='boot',touchMode=false,locked=false,fallbackLook=false,lockTimer=null;
let currentDiff='normal',currentMap='cemetery',endless=false;
const cheats={fly:false,noclip:false,god:false,ammo:false,freeze:false,dev:false};
let cheatOpen=false;
const player={pos:null,vel:null,yaw:0,pitch:0,vy:0,onGround:true,hp:100,stamina:100,lastHit:99,bobPhase:0,bobAmp:0,landT:0,deadT:0,stepAcc:0,
 sprinting:false,sprintActive:false,exhausted:false,sprintBlend:0,poisonT:0,poisonMax:1,coughT:0,hudT:0};
const stats={score:0,disp:0,kills:0,headshots:0,shots:0,hits:0,time:0,cheated:false};
const combo={count:0,timer:0};
const wave={num:0,queue:[],spawnT:0,interT:3.5,phase:'inter',combatAlive:0,clearedAt:-99};
const wState={idx:0,mags:[12,6,30,Infinity],reserves:[Infinity,18,60,Infinity],cooldown:0,reloadT:0,reloadDur:1,switchT:0,switchTo:-1,adsT:0,sprintT:0,recoilP:0,recoilZ:0,bloom:0,flashT:0,dryLatch:false,swayX:0,swayY:0,prevYaw:0,prevPitch:0};
const input={keys:{},trigger:false,ads:false,joyX:0,joyY:0,joyMag:0};
let shake=0,dmgFlash=0,healFlash=0,hmT=0,hmKill=false,growlT=2,hbT=0,bannerT=0,elapsed=0,endShown=false,victoryT=0;
let zombies=[],colliders=[],envHits=[],lanterns=[];
const zPools={};Object.keys(ZTYPES).forEach(k=>zPools[k]=[]);
const pickupPool=[],spitPool=[],puddlePool=[];
let fpsFrames=0,fpsTime=0,fpsNow=60;

/* ================= AUDIO ================= */
let actx=null,master=null,busShots=null,busZ=null,noiseBuf=null,sawGain=null,sawOsc=null;
function initAudio(){
 if(actx)return;
 try{
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  actx=new AC();master=actx.createGain();master.gain.value=muted?0:S.volMaster;
  const comp=actx.createDynamicsCompressor();master.connect(comp);comp.connect(actx.destination);
  busShots=actx.createGain();busShots.gain.value=S.volShots;busShots.connect(master);
  busZ=actx.createGain();busZ.gain.value=S.volZ;busZ.connect(master);
  noiseBuf=actx.createBuffer(1,actx.sampleRate,actx.sampleRate);
  const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  startAmbient();
 }catch(e){actx=null}
}
function resumeAudio(){if(actx&&actx.state==='suspended')actx.resume()}
function applyAudioSettings(){if(!actx)return;const t=actx.currentTime;
 master.gain.setTargetAtTime(muted?0:S.volMaster,t,.02);
 busShots.gain.setTargetAtTime(S.volShots,t,.02);busZ.gain.setTargetAtTime(S.volZ,t,.02);}
function startAmbient(){
 if(!actx)return;
 const wind=actx.createBufferSource();wind.buffer=noiseBuf;wind.loop=true;
 const wf=actx.createBiquadFilter();wf.type='lowpass';wf.frequency.value=380;
 const wg=actx.createGain();wg.gain.value=.045;
 const lfo=actx.createOscillator();lfo.frequency.value=.07;const lg=actx.createGain();lg.gain.value=.022;
 lfo.connect(lg);lg.connect(wg.gain);wind.connect(wf);wf.connect(wg);wg.connect(master);wind.start();lfo.start();
 [46,46.7].forEach(f=>{const o=actx.createOscillator();o.type='sine';o.frequency.value=f;const g=actx.createGain();g.gain.value=.016;o.connect(g);g.connect(master);o.start();});
 sawOsc=actx.createOscillator();sawOsc.type='sawtooth';sawOsc.frequency.value=88;
 const sl=actx.createOscillator();sl.frequency.value=13;const slg=actx.createGain();slg.gain.value=22;sl.connect(slg);slg.connect(sawOsc.frequency);
 const sf=actx.createBiquadFilter();sf.type='lowpass';sf.frequency.value=1100;
 sawGain=actx.createGain();sawGain.gain.value=0;sawOsc.connect(sf);sf.connect(sawGain);sawGain.connect(busZ);sawOsc.start();sl.start();
}
function noiseHit(t0,dur,freq,type,peak,pan,q,dest){
 if(!actx||muted)return;
 const s=actx.createBufferSource();s.buffer=noiseBuf;
 const f=actx.createBiquadFilter();f.type=type||'lowpass';f.frequency.value=freq;f.Q.value=q||1;
 const g=actx.createGain();const t=actx.currentTime+t0;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 s.connect(f);f.connect(g);let out=g;
 if(pan&&actx.createStereoPanner){const p=actx.createStereoPanner();p.pan.value=clamp(pan,-1,1);g.connect(p);out=p;}
 out.connect(dest||master);s.start(t,Math.random()*.5);s.stop(t+dur+.05);
}
function toneHit(t0,type,f0,f1,dur,peak,pan,lp,dest){
 if(!actx||muted)return;
 const o=actx.createOscillator();o.type=type;const t=actx.currentTime+t0;
 o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
 const g=actx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 o.connect(g);let chain=g;
 if(lp){const f=actx.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;g.connect(f);chain=f;}
 let out=chain;
 if(pan&&actx.createStereoPanner){const p=actx.createStereoPanner();p.pan.value=clamp(pan,-1,1);chain.connect(p);out=p;}
 out.connect(dest||master);o.start(t);o.stop(t+dur+.05);
}
const sfx={
 shoot(i){const B=()=>busShots;
  if(i===0){noiseHit(0,.13,1900,'bandpass',.5,0,1.2,B());toneHit(0,'square',160,70,.09,.28,0,0,B());toneHit(0,'sine',95,45,.12,.4,0,0,B());}
  else if(i===1){noiseHit(0,.3,750,'lowpass',.85,0,1,B());toneHit(0,'sine',65,32,.26,.6,0,0,B());noiseHit(0,.05,3200,'highpass',.22,0,1,B());}
  else{noiseHit(0,.09,2300,'bandpass',.42,0,1.4,B());toneHit(0,'square',150,80,.06,.2,0,0,B());}},
 devshot(){toneHit(0,'square',1400,900,.06,.2,0,0,busShots);toneHit(0,'sawtooth',700,300,.09,.15,0,1200,busShots);noiseHit(0,.07,2600,'bandpass',.3,0,2,busShots);},
 devblast(){noiseHit(0,.35,420,'lowpass',.7,0,1,busShots);toneHit(0,'sine',60,28,.35,.6,0,0,busShots);
  [880,660,440,220].forEach((f,i)=>toneHit(i*.04,'square',f,f*.9,.06,.13,0,0,busShots));toneHit(0,'triangle',1760,880,.12,.18,0,0,busShots);},
 rifle(p,v){noiseHit(0,.08,2400,'bandpass',.4*v,p,1.6,busZ);toneHit(0,'square',180,90,.06,.2*v,p,0,busZ);},
 spit(p,v){toneHit(0,'sawtooth',320,90,.3,.22*v,p,600,busZ);noiseHit(0,.25,900,'bandpass',.25*v,p,3,busZ);},
 spitHit(){noiseHit(0,.22,600,'lowpass',.35,0,1,busZ);toneHit(0,'sine',420,120,.2,.2,0,0,busZ);},
 sawHit(p,v){noiseHit(0,.2,2600,'bandpass',.35*v,p,3,busZ);toneHit(0,'sawtooth',260,120,.18,.2*v,p,900,busZ);},
 screech(p,v){toneHit(0,'sawtooth',rand(700,1000),260,.35,.2*v,p,1600,busZ);},
 poisonTick(){toneHit(0,'sine',180,70,.18,.16,0,400);noiseHit(0,.14,700,'lowpass',.12);},
 dry(){toneHit(0,'square',1200,900,.035,.12,0,0,busShots);noiseHit(0,.02,3000,'highpass',.1,0,1,busShots);},
 reload(d){noiseHit(0,.04,2600,'highpass',.16,0,1,busShots);toneHit(0,'square',700,500,.04,.1,0,0,busShots);
  noiseHit(d*.5,.04,2200,'highpass',.14,0,1,busShots);noiseHit(d*.86,.05,2800,'highpass',.18,0,1,busShots);toneHit(d*.86,'square',900,650,.05,.12,0,0,busShots);},
 switchW(){noiseHit(0,.04,1900,'highpass',.12,0,1,busShots);toneHit(.02,'square',520,420,.04,.09,0,0,busShots);},
 hit(hs){noiseHit(0,.08,480,'lowpass',.36);toneHit(0,'sine',130,70,.08,.3);if(hs)toneHit(0,'triangle',2300,1700,.07,.24);},
 zdeath(p,v){toneHit(0,'sawtooth',rand(120,150),42,.5,.24*v,p,420,busZ);noiseHit(.05,.28,320,'lowpass',.3*v,p,1,busZ);},
 growl(p,v){if(!actx||muted)return;const f0=rand(60,105);const o=actx.createOscillator();o.type='sawtooth';const t=actx.currentTime;
  o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f0*.68,t+.7);
  const lfo=actx.createOscillator();lfo.frequency.value=rand(7,11);const lg=actx.createGain();lg.gain.value=13;lfo.connect(lg);lg.connect(o.frequency);
  const f=actx.createBiquadFilter();f.type='lowpass';f.frequency.value=330;
  const g=actx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.4*v,t+.12);g.gain.exponentialRampToValueAtTime(.0001,t+.75);
  o.connect(f);f.connect(g);let out=g;
  if(actx.createStereoPanner){const pn=actx.createStereoPanner();pn.pan.value=clamp(p,-1,1);g.connect(pn);out=pn;}
  out.connect(busZ);o.start(t);lfo.start(t);o.stop(t+.8);lfo.stop(t+.8);},
 whoosh(p,v){noiseHit(0,.13,850,'bandpass',.22*v,p,2,busZ);},
 hurt(){toneHit(0,'sine',105,48,.22,.5);noiseHit(0,.16,600,'lowpass',.4);},
 heartbeat(){toneHit(0,'sine',58,38,.11,.5);toneHit(.17,'sine',52,36,.1,.38);},
 pickup(k){if(k==='med'){toneHit(0,'triangle',520,520,.1,.2);toneHit(.1,'triangle',780,780,.14,.2);}else{toneHit(0,'triangle',660,660,.08,.18);toneHit(.09,'triangle',990,990,.12,.18);}},
 horn(){[55,82.4,110].forEach((f,i)=>toneHit(i*.04,'sawtooth',f,f*.99,2.2,.16,0,700));toneHit(0,'sine',36,34,2.2,.3);},
 hellHorn(){[41,55,82].forEach((f,i)=>toneHit(i*.05,'sawtooth',f,f*.9,2.6,.2,0,500));toneHit(0,'sine',28,24,2.6,.4);noiseHit(0,1.2,300,'lowpass',.2);},
 clear(){toneHit(0,'triangle',392,392,.14,.2);toneHit(.14,'triangle',523,523,.22,.22);},
 win(){[262,330,392,523,659].forEach((f,i)=>toneHit(i*.13,'triangle',f,f,.6,.2));toneHit(0,'sine',131,131,2,.18);},
 lose(){toneHit(0,'sawtooth',110,50,1.8,.26,0,500);toneHit(.1,'sine',55,30,2,.3);},
 step(a){noiseHit(0,.05,a?340:290,'lowpass',.07);},
 land(){noiseHit(0,.09,260,'lowpass',.18);},jump(){noiseHit(0,.06,420,'lowpass',.08);},
 cheat(on){toneHit(0,'square',on?900:1300,on?1400:650,.06,.1);},
 ui(){toneHit(0,'square',900,700,.045,.09);}
};
function toggleMute(){muted=!muted;store.set('mz_mute',muted);applyAudioSettings();
 $('muteBtn').classList.toggle('muted',muted);$('muteLabel').textContent=L(muted?'soundOff':'sound');}

/* ================= THREE ================= */
let renderer,scene,camera,vmRoot,guns=[],muzzles=[],muzzleLight,flashSprite,fillLight,moonGlow,halo,starMat,godrays=[],hemi,moonL,explosionLight,skyMat,moonMat;
let mistPts,mistBase,ashPts,ashVel,flyPts,flyBase;
let envGroup=null,mapGeos=[],A={},groundMats={},devCore=null,devWire=null;
let _v1,_v2,_v3,_right,_fwd,_ray,_dummy,_col;
const glCanvas=$('gl');
function makeCircleTex(stops){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');
 const g=x.createRadialGradient(32,32,0,32,32,32);stops.forEach(s=>g.addColorStop(s[0],s[1]));x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);}
let texSoft,texGlow;
function makeGroundTex(kind){
 const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');
 if(kind==='lab'){x.fillStyle='#141c20';x.fillRect(0,0,512,512);x.strokeStyle='#0a1216';x.lineWidth=3;
  for(let i=0;i<=512;i+=64){x.beginPath();x.moveTo(i,0);x.lineTo(i,512);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(512,i);x.stroke();}
  for(let i=0;i<1400;i++){x.fillStyle=['#1a2428','#101a1e','#22303a'][randi(0,2)];x.globalAlpha=rand(.15,.5);x.fillRect(rand(0,512),rand(0,512),rand(1,3),rand(1,3));}
  x.globalAlpha=.55;x.fillStyle='#8cff5a';for(let i=0;i<512;i+=48){x.save();x.translate(i,250);x.rotate(-.6);x.fillRect(0,0,22,7);x.restore();}
  x.globalAlpha=.3;x.fillStyle='#1a6aff';for(let i=0;i<8;i++){x.beginPath();x.ellipse(rand(0,512),rand(0,512),rand(10,30),rand(6,18),rand(0,TAU),0,TAU);x.fill();}x.globalAlpha=1;
 }else if(kind==='village'){x.fillStyle='#221d13';x.fillRect(0,0,512,512);
  const cols=['#1b1710','#2a2416','#332b1a','#25200f','#1e1a12','#2e2614'];
  for(let i=0;i<2600;i++){x.fillStyle=cols[randi(0,5)];x.globalAlpha=rand(.2,.7);x.fillRect(rand(0,512),rand(0,512),rand(1,4),rand(1,4));}
  x.globalAlpha=.5;x.fillStyle='#3a3120';x.fillRect(226,0,60,512);x.fillRect(0,236,512,44);x.globalAlpha=1;
 }else if(kind==='forest'){x.fillStyle='#131f14';x.fillRect(0,0,512,512);
  const cols=['#0f1a10','#1a2a16','#20301a','#16241a','#243a1e','#101c12'];
  for(let i=0;i<2800;i++){x.fillStyle=cols[randi(0,5)];x.globalAlpha=rand(.2,.7);x.fillRect(rand(0,512),rand(0,512),rand(1,4),rand(1,4));}
  x.globalAlpha=.3;for(let i=0;i<30;i++){x.fillStyle=Math.random()<.6?'#1c3320':'#2a2416';x.beginPath();x.ellipse(rand(0,512),rand(0,512),rand(10,38),rand(6,22),rand(0,TAU),0,TAU);x.fill();}x.globalAlpha=1;
 }else{x.fillStyle='#1b241c';x.fillRect(0,0,512,512);
  const cols=['#151d15','#222d1e','#2a2418','#1e2a20','#252015','#141a12'];
  for(let i=0;i<2600;i++){x.fillStyle=cols[randi(0,5)];x.globalAlpha=rand(.2,.7);x.fillRect(rand(0,512),rand(0,512),rand(1,4),rand(1,4));}
  x.globalAlpha=.25;for(let i=0;i<26;i++){x.fillStyle=Math.random()<.5?'#242f1c':'#2b2317';x.beginPath();x.ellipse(rand(0,512),rand(0,512),rand(12,42),rand(8,26),rand(0,TAU),0,TAU);x.fill();}x.globalAlpha=1;}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(8,8);t.encoding=THREE.sRGBEncoding;
 t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t;
}
function makeWoodTex(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
 x.fillStyle='#3a2c1c';x.fillRect(0,0,256,256);
 for(let y=0;y<256;y+=22){x.fillStyle='rgb('+randi(48,66)+','+randi(36,48)+','+randi(22,30)+')';x.fillRect(0,y,256,20);
  x.fillStyle='rgba(10,8,4,.7)';x.fillRect(0,y+20,256,2);x.fillStyle='rgba(20,14,8,.35)';
  for(let i=0;i<14;i++)x.fillRect(rand(0,256),y+rand(2,18),rand(6,30),1);}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;return t;}
function makeSawTex(){const c=document.createElement('canvas');c.width=64;c.height=16;const x=c.getContext('2d');
 x.fillStyle='#8a9298';x.fillRect(0,0,64,16);x.fillStyle='#2a3036';
 for(let i=0;i<64;i+=8){x.beginPath();x.moveTo(i,0);x.lineTo(i+4,0);x.lineTo(i+2,5);x.fill();x.beginPath();x.moveTo(i,16);x.lineTo(i+4,16);x.lineTo(i+2,11);x.fill();}
 const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.repeat.set(3,1);return t;}
function buildAssets(){
 A.box=new THREE.BoxGeometry(1,1,1);A.cyl=new THREE.CylinderGeometry(1,1,1,8);A.cyl6=new THREE.CylinderGeometry(1,1,1,6);
 A.cone=new THREE.ConeGeometry(1,1,7);A.sph=new THREE.SphereGeometry(1,8,6);A.circle=new THREE.CircleGeometry(1,16);
 A.dodec=new THREE.DodecahedronGeometry(1,0);A.plane=new THREE.PlaneGeometry(120,120);
 A.stone=[new THREE.MeshLambertMaterial({color:0x566058}),new THREE.MeshLambertMaterial({color:0x4c564e}),new THREE.MeshLambertMaterial({color:0x5d665c})];
 A.bark=new THREE.MeshLambertMaterial({color:0x241c16});A.iron=new THREE.MeshLambertMaterial({color:0x1c2429});
 A.wall=new THREE.MeshLambertMaterial({color:0x2a2f33});A.wood=new THREE.MeshLambertMaterial({map:makeWoodTex(),color:0xb8a888});
 A.woodDark=new THREE.MeshLambertMaterial({color:0x33261a});A.roof=new THREE.MeshLambertMaterial({color:0x2e2018});
 A.hay=new THREE.MeshLambertMaterial({color:0x8a6f3a});
 A.pine=[new THREE.MeshLambertMaterial({color:0x14281a}),new THREE.MeshLambertMaterial({color:0x1a3320})];
 A.grass=new THREE.MeshLambertMaterial({color:0x1f3320});A.grassDark=new THREE.MeshLambertMaterial({color:0x16281a});
 A.shroom=new THREE.MeshBasicMaterial({color:0x8cff5a});
 A.winGlow=new THREE.MeshLambertMaterial({color:0x1a1408,emissive:0xff9a3d,emissiveIntensity:.7});
 A.winDark=new THREE.MeshBasicMaterial({color:0x05080a});A.dark=new THREE.MeshBasicMaterial({color:0x05080a});
 A.puddle=new THREE.MeshBasicMaterial({color:0x0a1620,transparent:true,opacity:.85});
 A.burlap=new THREE.MeshLambertMaterial({color:0xa08a5a});A.clothDark=new THREE.MeshLambertMaterial({color:0x2a2430});
 A.redEye=new THREE.MeshBasicMaterial({color:0xff2e4d});A.rune=new THREE.MeshBasicMaterial({color:0x8cff5a});
 A.labWall=new THREE.MeshLambertMaterial({color:0x28323a});A.labDark=new THREE.MeshLambertMaterial({color:0x161e24});
 A.labStrip=new THREE.MeshBasicMaterial({color:0x4dd8ff});A.labGreen=new THREE.MeshBasicMaterial({color:0x8cff5a});
 A.labRed=new THREE.MeshBasicMaterial({color:0xff2e4d});
 A.glass=new THREE.MeshLambertMaterial({color:0x1a4a3a,transparent:true,opacity:.32,emissive:0x0a2a1a});
 A.glassBroken=new THREE.MeshLambertMaterial({color:0x2a3a44,transparent:true,opacity:.22});
 A.screen=new THREE.MeshBasicMaterial({color:0x39d97f});A.screenBlue=new THREE.MeshBasicMaterial({color:0x4dd8ff});
 A.goo=new THREE.MeshBasicMaterial({color:0x1a6aff,transparent:true,opacity:.55});
 A.hazard=new THREE.MeshLambertMaterial({color:0x3a3418,emissive:0x2a2408});
 A.sawTex=makeSawTex();A.sawBlade=new THREE.MeshBasicMaterial({map:A.sawTex,color:0xc8d0d8});
 A.sawMotor=new THREE.MeshLambertMaterial({color:0xc45a1a,emissive:0x2a1004});
 A.helmet=new THREE.MeshLambertMaterial({color:0x3a4232});A.gun=new THREE.MeshLambertMaterial({color:0x22262a,emissive:0x0c0e10});
 A.sac=new THREE.MeshBasicMaterial({color:0x1a6aff,transparent:true,opacity:.85});
 ['cemetery','village','forest','lab'].forEach(k=>{groundMats[k]=new THREE.MeshLambertMaterial({map:makeGroundTex(k),color:0xffffff});});
}
function put(geo,mat,sx,sy,sz,x,y,z,o){const m=new THREE.Mesh(geo,mat);m.scale.set(sx,sy,sz);m.position.set(x,y,z);o=o||{};
 if(o.rx)m.rotation.x=o.rx;if(o.ry)m.rotation.y=o.ry;if(o.rz)m.rotation.z=o.rz;
 m.castShadow=!!o.cast;m.receiveShadow=true;(o.parent||envGroup).add(m);if(o.hit)envHits.push(m);return m;}
function col(x,z,r){colliders.push({x,z,r});}
function addLantern(x,z,color,base,height,withPole){
 if(withPole){put(A.cyl6,A.iron,.07,height,.07,x,height/2,z,{cast:true,hit:true});col(x,z,.3);}
 put(A.box,new THREE.MeshLambertMaterial({color:0x1c2429,emissive:color,emissiveIntensity:.55}),.24,.32,.24,x,height+.1,z);
 const l=new THREE.PointLight(color,base,15,2);l.position.set(x,height+.1,z);envGroup.add(l);
 const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:texGlow,color,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false}));
 glow.position.set(x,height+.1,z);glow.scale.set(1.6,1.6,1);envGroup.add(glow);
 lanterns.push({light:l,glow,seed:rand(0,9),base,glowBase:.35});
}
function bareTree(x,z,s){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rand(0,TAU);g.rotation.z=rand(-.09,.09);g.scale.setScalar(s||1);envGroup.add(g);
 const trunk=new THREE.Mesh(A.cyl6,A.bark);trunk.scale.set(.24,3.4,.24);trunk.position.y=1.7;trunk.castShadow=true;g.add(trunk);envHits.push(trunk);
 for(let b=0;b<4;b++){const br=new THREE.Mesh(A.cyl6,A.bark);br.scale.set(.06,1.7,.06);br.position.y=rand(2.4,3.2);br.rotation.z=rand(.6,1.3)*(b%2?1:-1);br.rotation.y=rand(0,TAU);br.castShadow=true;g.add(br);}
 col(x,z,.6*(s||1));}
function buildHouse(x,z,ry,w,d,h,lit){
 const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;envGroup.add(g);
 put(A.box,A.wood,w,h,d,0,h/2,0,{parent:g,cast:true,hit:true});
 put(A.box,A.roof,w*.62,.16,d+.6,-w*.26,h+.62,0,{parent:g,cast:true,rz:.62,hit:true});
 put(A.box,A.roof,w*.62,.16,d+.6,w*.26,h+.62,0,{parent:g,cast:true,rz:-.62,hit:true});
 put(A.box,A.woodDark,.5,1.1,.5,w*.24,h+.9,0,{parent:g,cast:true});
 put(A.box,A.dark,.95,1.7,.05,0,.85,d/2+.03,{parent:g});
 const wm=lit?A.winGlow:A.winDark;
 put(A.box,wm,.7,.7,.05,-w*.28,1.5,d/2+.03,{parent:g});put(A.box,wm,.7,.7,.05,w*.28,1.5,d/2+.03,{parent:g});
 put(A.box,A.winDark,.7,.7,.05,0,1.5,-d/2-.03,{parent:g});
 put(A.box,A.woodDark,w+.3,.18,.9,0,.09,d/2+.45,{parent:g});
 col(x,z,Math.max(w,d)*.62);
 if(lit){const l=new THREE.PointLight(0xff9a3d,.55,9,2);l.position.set(x+Math.sin(ry)*(d/2+1),1.6,z+Math.cos(ry)*(d/2+1));envGroup.add(l);
  lanterns.push({light:l,glow:null,seed:rand(0,9),base:.55,glowBase:0});}
}
function scatterRocks(n,rMin,rMax){const r=new THREE.InstancedMesh(A.dodec,new THREE.MeshLambertMaterial({color:0x3a423c}),n);r.castShadow=true;
 for(let i=0;i<n;i++){const a=rand(0,TAU),rr=rand(rMin,rMax);_dummy.position.set(Math.sin(a)*rr,rand(.05,.18),Math.cos(a)*rr);
  _dummy.rotation.set(rand(0,TAU),rand(0,TAU),rand(0,TAU));const s=rand(.2,.6);_dummy.scale.set(s,s*rand(.6,.9),s);_dummy.updateMatrix();r.setMatrixAt(i,_dummy.matrix);}
 r.instanceMatrix.needsUpdate=true;envGroup.add(r);envHits.push(r);}
function scatterGrass(n,mat){const g=new THREE.InstancedMesh(A.cone,mat,n);
 for(let i=0;i<n;i++){const a=rand(0,TAU),r=rand(4,44);_dummy.position.set(Math.sin(a)*r,.18,Math.cos(a)*r);
  _dummy.rotation.set(rand(-.2,.2),rand(0,TAU),rand(-.2,.2));const s=rand(.05,.12);_dummy.scale.set(s,rand(.25,.5),s);_dummy.updateMatrix();g.setMatrixAt(i,_dummy.matrix);}
 g.instanceMatrix.needsUpdate=true;envGroup.add(g);}
function buildCemetery(){
 const ground=put(A.plane,groundMats.cemetery,1,1,1,0,0,0,{rx:-Math.PI/2,hit:true});ground.receiveShadow=true;
 const chapel=new THREE.Group();chapel.position.set(0,0,-28);envGroup.add(chapel);
 function cb(sx,sy,sz,px,py,pz,rz){const m=new THREE.Mesh(A.box,A.wall);m.scale.set(sx,sy,sz);m.position.set(px,py,pz);if(rz)m.rotation.z=rz;m.castShadow=true;chapel.add(m);envHits.push(m);}
 cb(8,4.6,6,0,2.3,0);cb(3,1.4,6,-2.5,5.1,0,.1);cb(2.4,1,6,2.8,4.9,0,-.14);
 cb(2.4,8.5,2.4,0,4.25,-2.2);cb(.22,1.7,.22,0,9.2,-2.2,.14);cb(.9,.22,.22,0,9.45,-2.2,.14);
 cb(4.6,.3,6.6,-2,5.5,0,.5);cb(3.4,.3,6.6,2.4,5.2,0,-.62);
 const door=new THREE.Mesh(new THREE.PlaneGeometry(1.7,2.8),A.dark);door.position.set(0,1.4,3.02);chapel.add(door);
 const wm=new THREE.MeshLambertMaterial({color:0x0a1410,emissive:0x2f6b3f,emissiveIntensity:.9});
 const w1=new THREE.Mesh(new THREE.PlaneGeometry(1,1.9),wm);w1.position.set(0,3.4,3.02);chapel.add(w1);
 const w2=new THREE.Mesh(new THREE.PlaneGeometry(.7,1.3),wm);w2.position.set(0,6.4,-.98);chapel.add(w2);
 const cl=new THREE.PointLight(0x3aff7a,.7,14,2);cl.position.set(0,3,-24.5);envGroup.add(cl);
 const cg=new THREE.Sprite(new THREE.SpriteMaterial({map:texGlow,color:0x3aff7a,transparent:true,opacity:.2,blending:THREE.AdditiveBlending,depthWrite:false}));
 cg.position.set(0,3.4,-24.8);cg.scale.set(3,3,1);envGroup.add(cg);lanterns.push({light:cl,glow:cg,seed:2.2,base:.7,glowBase:.2});
 col(0,-28,5.6);
 for(let i=0;i<6;i++)put(A.box,A.wall,rand(.4,1),rand(.3,.7),rand(.4,1),rand(-5,5),.3,-28+rand(3.6,5.4),{ry:rand(0,TAU),cast:true,hit:true});
 const placed=[];let tries=0,count=0;
 while(count<26&&tries<400){tries++;const a=rand(0,TAU),r=rand(8,40),x=Math.sin(a)*r,z=Math.cos(a)*r;
  if(Math.abs(x)<7&&z<-19)continue;if((x-0)**2+(z-14)**2<36)continue;
  let ok=true;for(const p of placed)if((p.x-x)**2+(p.z-z)**2<6.8){ok=false;break;}if(!ok)continue;
  placed.push({x,z});count++;const mat=A.stone[randi(0,2)],type=randi(0,2);
  const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rand(0,TAU);g.rotation.z=rand(-.06,.06);envGroup.add(g);
  if(type===0){const b=new THREE.Mesh(A.box,mat);b.scale.set(.72,1,.18);b.position.y=.5;b.castShadow=true;g.add(b);envHits.push(b);
   const t=new THREE.Mesh(A.cyl,mat);t.scale.set(.36,.18,.36);t.rotation.x=Math.PI/2;t.position.y=1;t.castShadow=true;g.add(t);}
  else if(type===1){const v=new THREE.Mesh(A.box,mat);v.scale.set(.17,1.2,.17);v.position.y=.6;v.castShadow=true;g.add(v);envHits.push(v);
   const h=new THREE.Mesh(A.box,mat);h.scale.set(.62,.17,.17);h.position.y=.92;h.castShadow=true;g.add(h);}
  else{const s=new THREE.Mesh(A.box,mat);s.scale.set(.85,.75,.15);s.position.y=.36;s.rotation.z=rand(-.16,.16);s.castShadow=true;g.add(s);envHits.push(s);}
  if(Math.random()<.32){const c=new THREE.Mesh(A.cyl6,new THREE.MeshLambertMaterial({color:0xd8d0b8}));c.scale.set(.04,.14,.04);c.position.set(rand(-.4,.4),.07,.35);g.add(c);
   const f=new THREE.Mesh(A.sph,new THREE.MeshBasicMaterial({color:0xffc27d}));f.scale.setScalar(.035);f.position.copy(c.position);f.position.y=.18;g.add(f);}
  col(x,z,.55);}
 for(let i=0;i<12;i++){const a=i/12*TAU+rand(-.2,.2),r=rand(33,43);bareTree(Math.sin(a)*r,Math.cos(a)*r,1);}
 const fence=new THREE.InstancedMesh(A.box,A.iron,96);fence.castShadow=true;let fi=0;
 for(let i=0;i<96;i++){const a=i/96*TAU;if(Math.abs(a)<.13||Math.abs(a-TAU)<.13)continue;
  _dummy.position.set(Math.sin(a)*46,.72+rand(-.06,.06),Math.cos(a)*46);_dummy.rotation.set(rand(-.08,.08),a,rand(-.1,.1));
  _dummy.scale.set(.09,1.5*rand(.9,1.1),.09);_dummy.updateMatrix();fence.setMatrixAt(fi++,_dummy.matrix);}
 fence.count=fi;fence.instanceMatrix.needsUpdate=true;envGroup.add(fence);envHits.push(fence);
 [.5,1.12].forEach(y=>{const tg=new THREE.TorusGeometry(46,.035,5,140);mapGeos.push(tg);const r=new THREE.Mesh(tg,A.iron);r.rotation.x=Math.PI/2;r.position.y=y;envGroup.add(r);});
 [-6,6].forEach(o=>{put(A.box,A.iron,.3,2.6,.3,o,1.3,45.8,{cast:true,hit:true});col(o,45.8,.4);});
 put(A.box,A.iron,12.6,.28,.3,0,2.62,45.8,{cast:true});
 scatterRocks(26,7,43);scatterGrass(80,A.grass);
 addLantern(12,6,0xff9a3d,1.15,2.65,true);addLantern(-14,-8,0xff9a3d,1.15,2.65,true);addLantern(5,-17,0xff9a3d,1.15,2.65,true);
}
function buildVillage(){
 const ground=put(A.plane,groundMats.village,1,1,1,0,0,0,{rx:-Math.PI/2,hit:true});ground.receiveShadow=true;
 buildHouse(-13,-8,Math.PI/2,4.6,4,2.6,true);buildHouse(13,-11,-Math.PI/2,5,4.2,2.8,false);
 buildHouse(-15,7,Math.PI/2-.2,4.2,3.8,2.5,false);buildHouse(14,8,-Math.PI/2+.15,4.6,4,2.6,true);
 buildHouse(-8,-24,.3,5.2,4.4,2.9,false);buildHouse(9,-26,-.25,4.4,4,2.6,false);buildHouse(-23,-16,1.15,4,3.6,2.4,false);
 const well=new THREE.Group();well.position.set(0,0,-5);envGroup.add(well);
 const ring=new THREE.Mesh(A.cyl,A.stone[1]);ring.scale.set(1.05,.9,1.05);ring.position.y=.45;ring.castShadow=true;well.add(ring);envHits.push(ring);
 const inner=new THREE.Mesh(A.circle,A.dark);inner.scale.setScalar(.82);inner.rotation.x=-Math.PI/2;inner.position.y=.91;well.add(inner);
 [-.95,.95].forEach(px=>{const p=new THREE.Mesh(A.box,A.woodDark);p.scale.set(.13,1.7,.13);p.position.set(px,1.6,0);p.castShadow=true;well.add(p);});
 const bar=new THREE.Mesh(A.cyl6,A.woodDark);bar.scale.set(.05,1.9,.05);bar.rotation.z=Math.PI/2;bar.position.y=2.25;well.add(bar);
 put(A.box,A.roof,1.5,.1,1.4,-.55,2.62,0,{parent:well,rz:.6,cast:true});put(A.box,A.roof,1.5,.1,1.4,.55,2.62,0,{parent:well,rz:-.6,cast:true});
 col(0,-5,1.25);
 [[-19,2],[19,3],[-20,-26],[22,-8],[6,-33]].forEach(p=>{put(A.cone,A.hay,1.1,1.7,1.1,p[0],.85,p[1],{cast:true,hit:true});col(p[0],p[1],1);});
 const cart=new THREE.Group();cart.position.set(6,0,-2);cart.rotation.y=.5;cart.rotation.z=.08;envGroup.add(cart);
 put(A.box,A.woodDark,1.9,.35,1.1,0,.75,0,{parent:cart,cast:true,hit:true});
 [-.6,.6].forEach(pz=>{const w=new THREE.Mesh(A.cyl,A.woodDark);w.scale.set(.5,.1,.5);w.rotation.x=Math.PI/2;w.position.set(-.3,.5,pz);w.castShadow=true;cart.add(w);});
 col(6,-2,1.2);
 [[-11,-5],[11,-8],[-13,10],[12,11],[-6,-21],[7,-23]].forEach((p,i)=>{for(let k=0;k<2;k++){const bx=p[0]+rand(-.8,.8),bz=p[1]+rand(-.8,.8);
  if(i%2===0)put(A.cyl,A.woodDark,.32,.75,.32,bx,.38,bz,{cast:true,hit:true});else put(A.box,A.wood,rand(.5,.7),rand(.5,.7),rand(.5,.7),bx,.3,bz,{ry:rand(0,TAU),cast:true,hit:true});col(bx,bz,.4);}});
 const sc=new THREE.Group();sc.position.set(20,0,-19);sc.rotation.y=-.7;envGroup.add(sc);
 put(A.cyl6,A.woodDark,.06,2.3,.06,0,1.15,0,{parent:sc,cast:true});put(A.box,A.woodDark,1.5,.08,.08,0,1.78,0,{parent:sc});
 put(A.box,A.clothDark,.52,.72,.26,0,1.45,0,{parent:sc,cast:true});put(A.sph,A.burlap,.22,.24,.22,0,2.08,0,{parent:sc,cast:true});
 put(A.cone,A.woodDark,.32,.35,.32,0,2.35,0,{parent:sc});
 put(A.box,A.redEye,.04,.03,.02,-.07,2.1,.21,{parent:sc});put(A.box,A.redEye,.04,.03,.02,.07,2.1,.21,{parent:sc});col(20,-19,.35);
 const pal=new THREE.InstancedMesh(A.box,A.woodDark,130);pal.castShadow=true;let pi=0;
 for(let i=0;i<130;i++){const a=i/130*TAU;if(Math.abs(a)<.1||Math.abs(a-TAU)<.1)continue;if(Math.random()<.06)continue;
  _dummy.position.set(Math.sin(a)*46,.8+rand(-.08,.08),Math.cos(a)*46);_dummy.rotation.set(rand(-.1,.1),a+rand(-.1,.1),rand(-.14,.14));
  _dummy.scale.set(.24,1.7*rand(.85,1.1),.08);_dummy.updateMatrix();pal.setMatrixAt(pi++,_dummy.matrix);}
 pal.count=pi;pal.instanceMatrix.needsUpdate=true;envGroup.add(pal);envHits.push(pal);
 [-5,5].forEach(o=>{put(A.box,A.woodDark,.35,2.8,.35,o,1.4,45.8,{cast:true,hit:true});col(o,45.8,.45);});
 put(A.box,A.woodDark,10.6,.3,.3,0,2.85,45.8,{cast:true});
 [[-27,10],[27,14],[-25,-30],[25,-31],[2,-40]].forEach(p=>bareTree(p[0],p[1],rand(.9,1.2)));
 [[3,10,1.6],[-4,-20,2.1],[16,16,1.3]].forEach(p=>put(A.circle,A.puddle,p[2],p[2],1,p[0],.015,p[1],{rx:-Math.PI/2}));
 addLantern(4,4,0xff9a3d,1.1,2.6,true);addLantern(-5,-14,0xff9a3d,1.1,2.6,true);addLantern(3,-24,0xff9a3d,1.1,2.6,true);
 scatterRocks(18,8,42);scatterGrass(70,A.grass);
}
function buildForest(){
 const ground=put(A.plane,groundMats.forest,1,1,1,0,0,0,{rx:-Math.PI/2,hit:true});ground.receiveShadow=true;
 for(let i=0;i<5;i++){const a=i/5*TAU,x=Math.sin(a)*3.3,z=Math.cos(a)*3.3;
  put(A.box,A.stone[i%3],.7,rand(1.3,1.9),.5,x,.8,z,{ry:a,rz:rand(-.12,.12),cast:true,hit:true});col(x,z,.55);}
 put(A.box,A.stone[1],1.7,.5,1.7,0,.25,0,{cast:true,hit:true});
 put(A.box,A.rune,1.2,.02,.08,0,.51,0);put(A.box,A.rune,.08,.02,1.2,0,.51,0);col(0,0,1.15);
 const al=new THREE.PointLight(0x3aff7a,.85,13,2);al.position.set(0,1.6,0);envGroup.add(al);
 const ag=new THREE.Sprite(new THREE.SpriteMaterial({map:texGlow,color:0x3aff7a,transparent:true,opacity:.3,blending:THREE.AdditiveBlending,depthWrite:false}));
 ag.position.set(0,1.2,0);ag.scale.set(4,4,1);envGroup.add(ag);lanterns.push({light:al,glow:ag,seed:1.4,base:.85,glowBase:.3});
 const spots=[];let tries=0;
 while(spots.length<52&&tries<600){tries++;const a=rand(0,TAU),r=rand(7,43),x=Math.sin(a)*r,z=Math.cos(a)*r;
  if(x*x+z*z<36)continue;if(x*x+(z-10)**2<12)continue;
  let ok=true;for(const p of spots)if((p.x-x)**2+(p.z-z)**2<5.8){ok=false;break;}if(ok)spots.push({x,z,s:rand(.8,1.35)});}
 for(let i=0;i<22;i++){const a=i/22*TAU+rand(-.08,.08);spots.push({x:Math.sin(a)*45.5,z:Math.cos(a)*45.5,s:rand(1.1,1.5)});}
 const tIM=new THREE.InstancedMesh(A.cyl6,A.bark,spots.length);tIM.castShadow=true;
 const c1IM=new THREE.InstancedMesh(A.cone,A.pine[0],spots.length*2);c1IM.castShadow=true;
 const c2IM=new THREE.InstancedMesh(A.cone,A.pine[1],spots.length);c2IM.castShadow=true;
 let c1=0,c2=0;
 spots.forEach((p,i)=>{_dummy.position.set(p.x,1.1*p.s,p.z);_dummy.rotation.set(0,rand(0,TAU),rand(-.04,.04));_dummy.scale.set(.19*p.s,2.2*p.s,.19*p.s);_dummy.updateMatrix();tIM.setMatrixAt(i,_dummy.matrix);
  [[2.1,2.7,2.5],[1.6,2.3,3.9],[1.05,1.9,5.1]].forEach((L2,li)=>{_dummy.position.set(p.x,L2[2]*p.s,p.z);_dummy.rotation.set(0,rand(0,TAU),0);_dummy.scale.set(L2[0]*p.s,L2[1]*p.s,L2[0]*p.s);_dummy.updateMatrix();
   if(li===1)c2IM.setMatrixAt(c2++,_dummy.matrix);else c1IM.setMatrixAt(c1++,_dummy.matrix);});
  col(p.x,p.z,.5*p.s);});
 tIM.instanceMatrix.needsUpdate=true;c1IM.instanceMatrix.needsUpdate=true;c2IM.instanceMatrix.needsUpdate=true;
 envGroup.add(tIM);envGroup.add(c1IM);envGroup.add(c2IM);envHits.push(tIM);
 for(let i=0;i<6;i++){const a=rand(0,TAU),r=rand(10,38),x=Math.sin(a)*r,z=Math.cos(a)*r,ry=rand(0,TAU),len=rand(3,5);
  put(A.cyl6,A.bark,.28,len,.28,x,.28,z,{rz:Math.PI/2,ry,cast:true,hit:true});
  col(x-Math.sin(ry)*len*.3,z-Math.cos(ry)*len*.3,.45);col(x+Math.sin(ry)*len*.3,z+Math.cos(ry)*len*.3,.45);}
 const mIM=new THREE.InstancedMesh(A.cone,A.shroom,42);let mi=0;
 for(let c=0;c<14;c++){const b=spots[randi(0,51)],mx=b.x+rand(-1.4,1.4),mz=b.z+rand(-1.4,1.4);
  for(let k=0;k<3&&mi<42;k++){_dummy.position.set(mx+rand(-.3,.3),.09,mz+rand(-.3,.3));_dummy.rotation.set(rand(-.2,.2),rand(0,TAU),rand(-.2,.2));
   const s=rand(.06,.12);_dummy.scale.set(s,rand(.12,.22),s);_dummy.updateMatrix();mIM.setMatrixAt(mi++,_dummy.matrix);}
  if(c<5){const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:texGlow,color:0x8cff5a,transparent:true,opacity:.25,blending:THREE.AdditiveBlending,depthWrite:false}));
   gl.position.set(mx,.35,mz);gl.scale.set(1.4,1.4,1);envGroup.add(gl);
   if(c<2){const ml=new THREE.PointLight(0x8cff5a,.5,7,2);ml.position.set(mx,.6,mz);envGroup.add(ml);lanterns.push({light:ml,glow:gl,seed:rand(0,9),base:.5,glowBase:.25});}}}
 mIM.count=mi;mIM.instanceMatrix.needsUpdate=true;envGroup.add(mIM);
 [[8,-12,2.4],[-12,14,2.8],[18,20,2],[-18,-22,2.2]].forEach(p=>put(A.circle,A.puddle,p[2],p[2],1,p[0],.015,p[1],{rx:-Math.PI/2}));
 bareTree(-10,-8,1.1);bareTree(14,6,1);bareTree(-16,-30,1.2);
 scatterRocks(30,6,43);scatterGrass(90,A.grassDark);
}
function buildLab(){
 const ground=put(A.plane,groundMats.lab,1,1,1,0,0,0,{rx:-Math.PI/2,hit:true});ground.receiveShadow=true;
 const core=new THREE.Group();envGroup.add(core);
 put(A.cyl,A.labDark,3.4,.5,3.4,0,.25,0,{parent:core,cast:true,hit:true});
 const tube=new THREE.Mesh(A.cyl,A.glass);tube.scale.set(2.6,4.4,2.6);tube.position.y=2.6;core.add(tube);envHits.push(tube);
 put(A.cyl,A.labDark,2.9,.4,2.9,0,4.9,0,{parent:core,cast:true});
 for(let i=0;i<4;i++){const a=i/4*TAU;put(A.box,A.labStrip,.08,4.2,.08,Math.sin(a)*2.62,2.6,Math.cos(a)*2.62,{parent:core});}
 const sil=new THREE.Group();sil.position.set(0,.6,0);core.add(sil);
 const sm=new THREE.MeshLambertMaterial({color:0x0e2a1a});
 put(A.box,sm,.5,.7,.3,0,1,0,{parent:sil});put(A.box,sm,.3,.32,.3,0,1.55,0,{parent:sil});
 put(A.box,A.labGreen,.06,.05,.02,-.07,1.58,.16,{parent:sil});put(A.box,A.labGreen,.06,.05,.02,.07,1.58,.16,{parent:sil});
 const cl=new THREE.PointLight(0x39d97f,1.2,16,2);cl.position.set(0,2.6,0);envGroup.add(cl);
 const cg=new THREE.Sprite(new THREE.SpriteMaterial({map:texGlow,color:0x39d97f,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false}));
 cg.position.set(0,2.6,0);cg.scale.set(7,7,1);envGroup.add(cg);lanterns.push({light:cl,glow:cg,seed:.7,base:1.2,glowBase:.35});col(0,0,3.2);
 [[10,-6,false],[-10,-6,true],[12,8,true],[-12,8,false],[6,-18,false],[-6,-18,true],[18,-14,true],[-18,-14,false]].forEach(p=>{
  const g=new THREE.Group();g.position.set(p[0],0,p[1]);g.rotation.y=rand(0,TAU);envGroup.add(g);
  put(A.cyl,A.labDark,1.2,.35,1.2,0,.18,0,{parent:g,cast:true,hit:true});
  const gl=new THREE.Mesh(A.cyl,p[2]?A.glassBroken:A.glass);gl.scale.set(1,2.9,1);gl.position.y=1.7;g.add(gl);envHits.push(gl);
  put(A.cyl,A.labDark,1.15,.3,1.15,0,3.2,0,{parent:g,cast:true});
  if(!p[2]){put(A.box,A.labGreen,.05,.05,.02,-.1,1.9,.98,{parent:g});put(A.box,A.labGreen,.05,.05,.02,.1,1.9,.98,{parent:g});
   put(A.box,new THREE.MeshLambertMaterial({color:0x14301e}),.45,1.2,.3,0,1.3,0,{parent:g});}
  else put(A.circle,A.goo,1.6,1.6,1,0,.02,0,{parent:g,rx:-Math.PI/2});
  put(A.box,A.screenBlue,.5,.3,.05,0,.7,1.15,{parent:g});col(p[0],p[1],1.25);});
 [[16,2],[-16,2],[20,-4],[-20,-4],[8,16],[-8,16],[14,-24],[-14,-24],[0,-24]].forEach(p=>{
  const g=new THREE.Group();g.position.set(p[0],0,p[1]);g.rotation.y=Math.atan2(-p[0],-p[1]);envGroup.add(g);
  put(A.box,A.labDark,1.8,2.4,.9,0,1.2,0,{parent:g,cast:true,hit:true});
  for(let r=0;r<5;r++)put(A.box,r%2?A.screen:A.screenBlue,1.4,.12,.04,0,.5+r*.4,.47,{parent:g});
  put(A.box,A.labStrip,1.8,.05,.05,0,2.42,.45,{parent:g});col(p[0],p[1],1.1);});
 [[5,6],[-5,6],[7,-10],[-7,-10]].forEach(p=>{
  const g=new THREE.Group();g.position.set(p[0],0,p[1]);g.rotation.y=rand(0,TAU);envGroup.add(g);
  put(A.box,A.labWall,2.4,.12,1,0,.95,0,{parent:g,cast:true,hit:true});
  [[-1,-.4],[1,-.4],[-1,.4],[1,.4]].forEach(l=>put(A.box,A.labDark,.1,.9,.1,l[0],.45,l[1],{parent:g}));
  put(A.cyl,A.glass,.18,.4,.18,rand(-.6,.6),1.2,rand(-.2,.2),{parent:g});
  put(A.circle,A.goo,.5,.5,1,rand(-.5,.5),1.02,0,{parent:g,rx:-Math.PI/2});col(p[0],p[1],1.3);});
 [[11,13],[-11,13],[17,-20],[-17,-20],[3,-30],[-3,-30],[22,6],[-22,6]].forEach(p=>{
  put(A.box,A.hazard,1.1,1.1,1.1,p[0],.55,p[1],{ry:rand(0,TAU),cast:true,hit:true});
  put(A.box,A.labGreen,.5,.06,.02,p[0],.8,p[1]+.56);col(p[0],p[1],.75);});
 const wIM=new THREE.InstancedMesh(A.box,A.labWall,48);wIM.castShadow=true;
 for(let i=0;i<48;i++){const a=i/48*TAU;_dummy.position.set(Math.sin(a)*46,2.6,Math.cos(a)*46);_dummy.rotation.set(0,a,0);_dummy.scale.set(6.2,5.2,.6);_dummy.updateMatrix();wIM.setMatrixAt(i,_dummy.matrix);}
 wIM.instanceMatrix.needsUpdate=true;envGroup.add(wIM);envHits.push(wIM);
 const sIM=new THREE.InstancedMesh(A.box,A.labStrip,48);
 for(let i=0;i<48;i++){const a=i/48*TAU;_dummy.position.set(Math.sin(a)*45.6,3.9,Math.cos(a)*45.6);_dummy.rotation.set(0,a,0);_dummy.scale.set(6,.08,.06);_dummy.updateMatrix();sIM.setMatrixAt(i,_dummy.matrix);}
 sIM.instanceMatrix.needsUpdate=true;envGroup.add(sIM);
 for(let i=0;i<10;i++){const a=i/10*TAU,px=Math.sin(a)*44,pz=Math.cos(a)*44;
  put(A.cyl6,A.iron,.22,5,.22,px,2.5,pz,{cast:true});put(A.cyl6,A.iron,.16,6,.16,px,4.6,pz,{rz:Math.PI/2,ry:a});}
 [[14,18],[-14,18],[0,-34]].forEach(p=>{
  put(A.cyl6,A.iron,.08,3.4,.08,p[0],1.7,p[1],{cast:true});put(A.sph,A.labRed,.2,.2,.2,p[0],3.5,p[1]);
  const l=new THREE.PointLight(0xff2e4d,.9,12,2);l.position.set(p[0],3.5,p[1]);envGroup.add(l);
  const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:texGlow,color:0xff2e4d,transparent:true,opacity:.4,blending:THREE.AdditiveBlending,depthWrite:false}));
  gl.position.set(p[0],3.5,p[1]);gl.scale.set(2,2,1);envGroup.add(gl);
  lanterns.push({light:l,glow:gl,seed:rand(0,9),base:.9,glowBase:.4});col(p[0],p[1],.3);});
 [[6,2,2.2],[-6,-4,1.8],[15,-8,2],[-15,10,2.4],[0,10,1.6]].forEach(p=>put(A.circle,A.goo,p[2],p[2],1,p[0],.016,p[1],{rx:-Math.PI/2}));
 addLantern(8,-2,0x4dd8ff,.8,3,true);addLantern(-8,-2,0x4dd8ff,.8,3,true);
 scatterRocks(14,8,40);
}
function clearMap(){
 if(envGroup){scene.remove(envGroup);envGroup.traverse(o=>{if(o.isInstancedMesh&&o.dispose)o.dispose();});envGroup=null;}
 mapGeos.forEach(g=>g.dispose());mapGeos.length=0;colliders.length=0;envHits.length=0;lanterns.length=0;
}
function applyFog(){if(!scene)return;const cfg=MAPS[currentMap];
 scene.fog.density=(1.4/S.viewDist)*cfg.fogMul+(DIFFS[currentDiff].hell?.002:0);}
function applyHellVisuals(){
 const hell=!!DIFFS[currentDiff].hell,cfg=MAPS[currentMap];
 scene.fog.color.set(hell?0x1c0808:cfg.fog);applyFog();
 hemi.color.set(hell?0x5a1418:cfg.hemiSky);hemi.groundColor.set(hell?0x1c0606:cfg.hemiGround);hemi.intensity=cfg.hemiInt+(hell?.1:0);
 moonL.color.set(hell?0xff2a2a:cfg.moon);moonL.intensity=hell?.9:.6;
 godrays.forEach(g=>g.material.color.set(hell?0xff2020:cfg.ray));
 skyMat.color.set(hell?0xff8a8a:0xffffff);moonMat.color.set(hell?0xff3020:0xffffff);
 moonGlow.material.color.set(hell?0xff1020:0xff3b30);halo.material.color.set(hell?0xff1020:0xff5340);
 ashPts.material.color.set(hell?0xff6a4a:0x9fb4b8);flyPts.material.color.set(hell?0xff2e4d:0x8cff5a);
 $('hellBadge').classList.toggle('hidden',!hell);
}
function buildMap(key){
 currentMap=key;clearMap();envGroup=new THREE.Group();scene.add(envGroup);
 if(key==='cemetery')buildCemetery();else if(key==='village')buildVillage();else if(key==='forest')buildForest();else buildLab();
 mistPts.material.opacity=MAPS[key].mist;ashPts.material.opacity=MAPS[key].ash;
 applyHellVisuals();
 if(S.shadows)renderer.shadowMap.needsUpdate=true;
 $('mapLabel').textContent=nm(MAPS[key]);
}
function applyGraphics(recompile){
 const dpr=Math.min(window.devicePixelRatio||1,1.6)*S.renderScale;
 renderer.setPixelRatio(dpr);renderer.setSize(window.innerWidth,window.innerHeight);
 renderer.shadowMap.enabled=S.shadows;moonL.castShadow=S.shadows;
 if(S.shadows)renderer.shadowMap.needsUpdate=true;
 if(recompile)scene.traverse(o=>{if(o.material){const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>m.needsUpdate=true);}});
 document.body.classList.toggle('no-post',!S.post);
 godrays.forEach(g=>g.visible=S.post);
 moonGlow.visible=true;halo.visible=S.post;
 applyFog();
 $('resVal').textContent=Math.round(window.innerWidth*dpr)+'×'+Math.round(window.innerHeight*dpr);
}
function initThree(){
 renderer=new THREE.WebGLRenderer({canvas:glCanvas,antialias:true,powerPreference:'high-performance'});
 renderer.setSize(window.innerWidth,window.innerHeight);
 renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x0c161a,.022);
 camera=new THREE.PerspectiveCamera(75,window.innerWidth/window.innerHeight,.1,420);camera.rotation.order='YXZ';scene.add(camera);
 _v1=new THREE.Vector3();_v2=new THREE.Vector3();_v3=new THREE.Vector3();_right=new THREE.Vector3();_fwd=new THREE.Vector3();
 _ray=new THREE.Raycaster();_ray.far=150;_dummy=new THREE.Object3D();_col=new THREE.Color();
 player.pos=new THREE.Vector3(0,0,14);player.vel=new THREE.Vector3();
 texSoft=makeCircleTex([[0,'rgba(255,255,255,.95)'],[.5,'rgba(255,255,255,.4)'],[1,'rgba(255,255,255,0)']]);
 texGlow=makeCircleTex([[0,'rgba(255,255,255,1)'],[.22,'rgba(255,255,255,.85)'],[1,'rgba(255,255,255,0)']]);
 hemi=new THREE.HemisphereLight(0x26424d,0x0e1a12,.85);scene.add(hemi);
 moonL=new THREE.DirectionalLight(0xffb0a0,.6);moonL.position.set(-60,80,-90);moonL.castShadow=true;moonL.shadow.mapSize.set(1024,1024);
 const sc=moonL.shadow.camera;sc.left=-55;sc.right=55;sc.top=55;sc.bottom=-55;sc.near=10;sc.far=260;moonL.shadow.bias=-.0006;
 scene.add(moonL);scene.add(moonL.target);
 fillLight=new THREE.PointLight(0x7fa0b8,.3,2.4,2);fillLight.position.set(.2,-.1,-.3);camera.add(fillLight);
 muzzleLight=new THREE.PointLight(0xffc27d,0,9,2);muzzleLight.position.set(.25,-.15,-.9);camera.add(muzzleLight);
 explosionLight=new THREE.PointLight(0x8cff5a,0,16,2);scene.add(explosionLight);
 buildAssets();buildSky();buildAtmosphere();buildViewmodel();
}
function buildSky(){
 const c=document.createElement('canvas');c.width=2;c.height=256;const x=c.getContext('2d');
 const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#04060c');g.addColorStop(.45,'#0a1220');g.addColorStop(.78,'#122228');g.addColorStop(1,'#16282c');
 x.fillStyle=g;x.fillRect(0,0,2,256);
 skyMat=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),side:THREE.BackSide,fog:false});
 scene.add(new THREE.Mesh(new THREE.SphereGeometry(330,24,16),skyMat));
 const n=420,pos=new Float32Array(n*3);
 for(let i=0;i<n;i++){const a=rand(0,TAU),e=rand(.08,1.35),r=300;pos[i*3]=Math.cos(a)*Math.cos(e)*r;pos[i*3+1]=Math.sin(e)*r;pos[i*3+2]=Math.sin(a)*Math.cos(e)*r;}
 const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(pos,3));
 starMat=new THREE.PointsMaterial({color:0xcfe0ff,size:1.6,sizeAttenuation:false,transparent:true,opacity:.8,fog:false,depthWrite:false});
 const st=new THREE.Points(sg,starMat);st.frustumCulled=false;scene.add(st);
 const mc=document.createElement('canvas');mc.width=mc.height=128;const mx=mc.getContext('2d');
 const mg=mx.createRadialGradient(64,64,8,64,64,64);mg.addColorStop(0,'#ff8a6a');mg.addColorStop(.6,'#ff5340');mg.addColorStop(1,'#d92c2c');
 mx.fillStyle=mg;mx.beginPath();mx.arc(64,64,63,0,TAU);mx.fill();
 mx.fillStyle='rgba(150,30,30,.4)';[[40,50,12],[80,74,9],[62,34,7],[88,44,6],[48,86,8]].forEach(b=>{mx.beginPath();mx.arc(b[0],b[1],b[2],0,TAU);mx.fill();});
 moonMat=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(mc),fog:false,transparent:true});
 const moon=new THREE.Mesh(new THREE.CircleGeometry(17,40),moonMat);moon.position.set(-95,72,-170);moon.lookAt(0,0,0);scene.add(moon);
 moonGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:texGlow,color:0xff3b30,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,fog:false,depthWrite:false}));
 moonGlow.position.copy(moon.position);moonGlow.scale.set(95,95,1);scene.add(moonGlow);
 halo=new THREE.Sprite(new THREE.SpriteMaterial({map:texGlow,color:0xff5340,transparent:true,opacity:.16,blending:THREE.AdditiveBlending,fog:false,depthWrite:false}));
 halo.position.copy(moon.position);halo.scale.set(190,190,1);scene.add(halo);
 for(let i=0;i<3;i++){const cone=new THREE.Mesh(new THREE.ConeGeometry(9+i*5,120,10,1,true),
  new THREE.MeshBasicMaterial({color:0xff6a50,transparent:true,opacity:.035,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));
  cone.position.set(-40-i*12,42,-70-i*16);cone.rotation.z=.5;cone.rotation.x=.35;scene.add(cone);godrays.push(cone);}
}
function buildAtmosphere(){
 const mn=90;mistBase=new Float32Array(mn*3);const mp=new Float32Array(mn*3);
 for(let i=0;i<mn;i++){const a=rand(0,TAU),r=rand(3,45);mistBase[i*3]=Math.sin(a)*r;mistBase[i*3+1]=rand(.4,2.4);mistBase[i*3+2]=Math.cos(a)*r;}
 mp.set(mistBase);const mg=new THREE.BufferGeometry();mg.setAttribute('position',new THREE.BufferAttribute(mp,3));
 mistPts=new THREE.Points(mg,new THREE.PointsMaterial({map:texSoft,color:0x1d3a40,size:7,transparent:true,opacity:.16,blending:THREE.AdditiveBlending,depthWrite:false}));
 mistPts.frustumCulled=false;scene.add(mistPts);
 const an=140,ap=new Float32Array(an*3);ashVel=new Float32Array(an);
 for(let i=0;i<an;i++){ap[i*3]=rand(-46,46);ap[i*3+1]=rand(0,14);ap[i*3+2]=rand(-46,46);ashVel[i]=rand(.15,.45);}
 const ag=new THREE.BufferGeometry();ag.setAttribute('position',new THREE.BufferAttribute(ap,3));
 ashPts=new THREE.Points(ag,new THREE.PointsMaterial({map:texSoft,color:0x9fb4b8,size:.07,transparent:true,opacity:.5,depthWrite:false}));
 ashPts.frustumCulled=false;scene.add(ashPts);
 const fn=36;flyBase=new Float32Array(fn*3);const fp=new Float32Array(fn*3);
 for(let i=0;i<fn;i++){const a=rand(0,TAU),r=rand(6,40);flyBase[i*3]=Math.sin(a)*r;flyBase[i*3+1]=rand(.5,2.2);flyBase[i*3+2]=Math.cos(a)*r;}
 fp.set(flyBase);const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.BufferAttribute(fp,3));
 flyPts=new THREE.Points(fg,new THREE.PointsMaterial({map:texGlow,color:0x8cff5a,size:.16,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}));
 flyPts.frustumCulled=false;scene.add(flyPts);
}

/* ---------- VIEWMODEL ---------- */
function buildViewmodel(){
 vmRoot=new THREE.Group();camera.add(vmRoot);
 const metal=new THREE.MeshLambertMaterial({color:0x2b3138,emissive:0x14171c});
 const metal2=new THREE.MeshLambertMaterial({color:0x3a4148,emissive:0x101318});
 const wood=new THREE.MeshLambertMaterial({color:0x6b4a2f,emissive:0x1a1008});
 const sight=new THREE.MeshBasicMaterial({color:0x8cff5a});
 const devBody=new THREE.MeshLambertMaterial({color:0x101418,emissive:0x0a2410});
 const devRail=new THREE.MeshBasicMaterial({color:0x8cff5a});const devSight=new THREE.MeshBasicMaterial({color:0xff2e88});
 function part(g,mat,sx,sy,sz,px,py,pz,rx){const m=new THREE.Mesh(A.box,mat);m.scale.set(sx,sy,sz);m.position.set(px,py,pz);if(rx)m.rotation.x=rx;m.material.depthTest=false;m.renderOrder=990;g.add(m);return m;}
 const g0=new THREE.Group();part(g0,metal,.055,.075,.3,0,.02,-.05);part(g0,metal2,.05,.05,.22,0,-.03,-.02);part(g0,metal,.05,.15,.075,0,-.115,.06,.28);part(g0,sight,.014,.014,.014,0,.066,-.19);
 const m0=new THREE.Object3D();m0.position.set(0,.02,-.22);g0.add(m0);
 const g1=new THREE.Group();
 const b1=new THREE.Mesh(A.cyl,metal);b1.scale.set(.028,.56,.028);b1.rotation.x=Math.PI/2;b1.position.set(0,.03,-.2);b1.material.depthTest=false;b1.renderOrder=990;g1.add(b1);
 const t1=new THREE.Mesh(A.cyl,metal2);t1.scale.set(.024,.44,.024);t1.rotation.x=Math.PI/2;t1.position.set(0,-.022,-.16);t1.material.depthTest=false;t1.renderOrder=990;g1.add(t1);
 part(g1,wood,.07,.062,.15,0,-.022,-.28);part(g1,metal2,.07,.09,.17,0,0,.02);part(g1,wood,.06,.1,.22,0,-.06,.16,-.18);part(g1,sight,.014,.014,.014,0,.062,-.47);
 const m1=new THREE.Object3D();m1.position.set(0,.03,-.5);g1.add(m1);
 const g2=new THREE.Group();part(g2,metal,.06,.09,.42,0,0,-.05);
 const b2=new THREE.Mesh(A.cyl,metal2);b2.scale.set(.019,.3,.019);b2.rotation.x=Math.PI/2;b2.position.set(0,.02,-.38);b2.material.depthTest=false;b2.renderOrder=990;g2.add(b2);
 part(g2,metal2,.045,.17,.075,0,-.125,-.02,.3);part(g2,metal,.05,.08,.19,0,-.02,.2);part(g2,metal2,.05,.03,.2,0,.06,-.08);part(g2,sight,.014,.014,.014,0,.082,-.1);
 const m2=new THREE.Object3D();m2.position.set(0,.02,-.55);g2.add(m2);
 const g3=new THREE.Group();part(g3,devBody,.075,.1,.46,0,0,-.06);part(g3,devRail,.08,.014,.4,0,.055,-.08);
 part(g3,devRail,.014,.05,.36,-.042,0,-.1);part(g3,devRail,.014,.05,.36,.042,0,-.1);part(g3,devBody,.05,.16,.08,0,-.12,.02,.25);part(g3,devBody,.06,.08,.16,0,-.01,.2);
 const db=new THREE.Mesh(A.cyl,devBody);db.scale.set(.03,.26,.03);db.rotation.x=Math.PI/2;db.position.set(0,.01,-.42);db.material.depthTest=false;db.renderOrder=990;g3.add(db);
 devCore=new THREE.Mesh(A.sph,new THREE.MeshBasicMaterial({color:0xff2e88}));devCore.scale.setScalar(.035);devCore.position.set(0,.02,-.2);devCore.material.depthTest=false;devCore.renderOrder=991;g3.add(devCore);
 devWire=new THREE.Mesh(A.box,new THREE.MeshBasicMaterial({color:0xff2e88,wireframe:true,transparent:true,opacity:.4,depthTest:false}));devWire.scale.set(.1,.13,.52);devWire.position.set(0,0,-.08);devWire.renderOrder=991;g3.add(devWire);
 part(g3,devSight,.016,.016,.016,0,.075,-.12);
 const m3=new THREE.Object3D();m3.position.set(0,.01,-.58);g3.add(m3);
 guns=[g0,g1,g2,g3];muzzles=[m0,m1,m2,m3];
 guns.forEach((g,i)=>{g.visible=i===0;vmRoot.add(g);});
 flashSprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texGlow,color:0xffc27d,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthTest:false,depthWrite:false}));
 flashSprite.renderOrder=991;flashSprite.scale.set(.3,.3,1);camera.add(flashSprite);vmRoot.visible=false;
}
const HIP=[{x:.32,y:-.3,z:-.55},{x:.34,y:-.32,z:-.5},{x:.32,y:-.31,z:-.52},{x:.33,y:-.31,z:-.5}];
const ADS=[{x:0,y:-.072,z:-.4},{x:0,y:-.066,z:-.34},{x:0,y:-.086,z:-.36},{x:0,y:-.079,z:-.36}];

/* ---------- POOLS ---------- */
let debris,sparks,casings=[],tracers=[],decals=[],popups=[],shockPool=[],shockIdx=0;
function makeParticlePool(n,size,blending,tex){
 const pos=new Float32Array(n*3),col=new Float32Array(n*3);for(let i=0;i<n;i++)pos[i*3+1]=-999;
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
 const pts=new THREE.Points(g,new THREE.PointsMaterial({map:tex,size,transparent:true,vertexColors:true,blending,depthWrite:false}));
 pts.frustumCulled=false;scene.add(pts);
 const parts=[];for(let i=0;i<n;i++)parts.push({life:0,max:1,vx:0,vy:0,vz:0,r:1,g:1,b:1,grav:9,bounce:false});
 return{pts,pos,col,parts,n,idx:0,geo:g};
}
function spawnParticles(pool,x,y,z,count,spread,up,colors,life,grav,bounce,speed){
 for(let k=0;k<count;k++){const i=pool.idx;pool.idx=(pool.idx+1)%pool.n;const p=pool.parts[i];
  p.life=p.max=rand(life*.6,life);p.grav=grav;p.bounce=bounce;
  const a=rand(0,TAU),e=rand(-.4,1),s=rand(.3,1)*speed;
  p.vx=Math.cos(a)*s*spread+rand(-.3,.3);p.vy=e*s*up+rand(0,.8);p.vz=Math.sin(a)*s*spread+rand(-.3,.3);
  pool.pos[i*3]=x+rand(-.06,.06);pool.pos[i*3+1]=y+rand(-.06,.06);pool.pos[i*3+2]=z+rand(-.06,.06);
  _col.set(colors[randi(0,colors.length-1)]);p.r=_col.r;p.g=_col.g;p.b=_col.b;
  pool.col[i*3]=p.r;pool.col[i*3+1]=p.g;pool.col[i*3+2]=p.b;}
}
function updatePool(pool,dt,fade){let any=false;
 for(let i=0;i<pool.n;i++){const p=pool.parts[i];if(p.life<=0)continue;any=true;p.life-=dt;
  if(p.life<=0){pool.pos[i*3+1]=-999;continue;}
  p.vy-=p.grav*dt;pool.pos[i*3]+=p.vx*dt;pool.pos[i*3+1]+=p.vy*dt;pool.pos[i*3+2]+=p.vz*dt;
  if(p.bounce&&pool.pos[i*3+1]<.03){pool.pos[i*3+1]=.03;p.vy*=-.3;p.vx*=.6;p.vz*=.6;}
  if(fade){const k=p.life/p.max;pool.col[i*3]=p.r*k;pool.col[i*3+1]=p.g*k;pool.col[i*3+2]=p.b*k;}}
 if(any){pool.geo.attributes.position.needsUpdate=true;if(fade)pool.geo.attributes.color.needsUpdate=true;}
}
function initPools(){
 debris=makeParticlePool(340,.1,THREE.NormalBlending,texSoft);
 sparks=makeParticlePool(240,.15,THREE.AdditiveBlending,texGlow);
 const casM=new THREE.MeshBasicMaterial({color:0xd8a54a});
 for(let i=0;i<14;i++){const m=new THREE.Mesh(A.box,casM);m.scale.set(.02,.02,.05);m.visible=false;scene.add(m);casings.push({m,life:0,vx:0,vy:0,vz:0,rx:0,ry:0});}
 for(let i=0;i<18;i++){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3));
  const l=new THREE.Line(g,new THREE.LineBasicMaterial({color:0xffd27d,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));
  l.frustumCulled=false;scene.add(l);tracers.push({l,life:0});}
 for(let i=0;i<26;i++){const m=new THREE.Mesh(A.circle,new THREE.MeshBasicMaterial({color:0x4a0d12,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));
  m.rotation.x=-Math.PI/2;m.visible=false;m.renderOrder=1;scene.add(m);decals.push({m,life:0});}
 const layer=$('popups');
 for(let i=0;i<16;i++){const d=document.createElement('div');d.className='pop';d.style.display='none';layer.appendChild(d);popups.push({el:d,life:0,world:new THREE.Vector3(),rise:0});}
 const ringG=new THREE.RingGeometry(.45,.55,32);
 for(let i=0;i<4;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:texGlow,color:0x8cff5a,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));
  s.visible=false;scene.add(s);
  const r=new THREE.Mesh(ringG,new THREE.MeshBasicMaterial({color:0x8cff5a,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
  r.rotation.x=-Math.PI/2;r.visible=false;scene.add(r);shockPool.push({sprite:s,ring:r,life:0});}
 for(let i=0;i<14;i++){const m=new THREE.Mesh(A.sph,new THREE.MeshBasicMaterial({color:0x1a6aff}));m.scale.setScalar(.16);m.visible=false;scene.add(m);
  const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:texGlow,color:0x4dd8ff,transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false}));
  gl.scale.set(.9,.9,1);m.add(gl);spitPool.push({m,life:0,vx:0,vy:0,vz:0,trail:0});}
 for(let i=0;i<10;i++){const m=new THREE.Mesh(A.circle,A.goo.clone());m.rotation.x=-Math.PI/2;m.visible=false;m.renderOrder=1;scene.add(m);
  const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:texGlow,color:0x1a6aff,transparent:true,opacity:.3,blending:THREE.AdditiveBlending,depthWrite:false}));
  gl.scale.set(2.4,2.4,1);gl.position.y=.3;m.add(gl);puddlePool.push({m,life:0,x:0,z:0,r:1.5});}
}
let decIdx=0,casIdx=0,trIdx=0,popIdx=0;
function spawnDecal(x,z){const d=decals[decIdx];decIdx=(decIdx+1)%decals.length;d.life=24;d.m.visible=true;
 d.m.position.set(x,.02+decIdx*.0006,z);d.m.rotation.z=rand(0,TAU);const s=rand(.5,.95);d.m.scale.set(s,s,1);d.m.material.opacity=.55;}
function spawnCasing(){const c=casings[casIdx];casIdx=(casIdx+1)%casings.length;
 _v1.set(.28,-.16,-.45);camera.localToWorld(_v1);c.m.position.copy(_v1);c.m.visible=true;c.life=1.1;
 _right.set(1,0,0).applyQuaternion(camera.quaternion);_v2.set(0,1,0).applyQuaternion(camera.quaternion);
 c.vx=_right.x*rand(1.5,2.5)+_v2.x*rand(1.5,2.5);c.vy=_right.y*2+_v2.y*rand(2,3)+1;c.vz=_right.z*rand(1.5,2.5)+_v2.z*rand(1.5,2.5);c.rx=rand(-12,12);c.ry=rand(-12,12);}
function spawnTracer(from,to,color){const t=tracers[trIdx];trIdx=(trIdx+1)%tracers.length;
 const a=t.l.geometry.attributes.position.array;a[0]=from.x;a[1]=from.y;a[2]=from.z;a[3]=to.x;a[4]=to.y;a[5]=to.z;
 t.l.geometry.attributes.position.needsUpdate=true;t.l.material.color.set(color||0xffd27d);t.life=.06;t.l.material.opacity=.8;}
function popup(world,text,cls){const p=popups[popIdx];popIdx=(popIdx+1)%popups.length;p.life=.75;p.rise=0;p.world.copy(world);
 p.el.textContent=text;p.el.className='pop'+(cls?' '+cls:'');p.el.style.display='block';p.el.style.opacity=1;}

/* ---------- ZOMBIES ---------- */
const zGeo={torso:new THREE.BoxGeometry(.42,.6,.24),head:new THREE.BoxGeometry(.26,.28,.26),limb:new THREE.BoxGeometry(.13,.55,.13),
 leg:new THREE.BoxGeometry(.16,.62,.16),eye:new THREE.BoxGeometry(.055,.045,.02),stain:new THREE.BoxGeometry(.2,.24,.02),blob:new THREE.CircleGeometry(.48,14)};
function buildZombie(type){
 const Tt=ZTYPES[type];
 const skin=new THREE.MeshLambertMaterial({color:Tt.skin}),cloth=new THREE.MeshLambertMaterial({color:Tt.cloth});
 const eyeM=new THREE.MeshBasicMaterial({color:Tt.eye}),stainM=new THREE.MeshLambertMaterial({color:0x4a1018});
 const g=new THREE.Group();
 const torso=new THREE.Mesh(zGeo.torso,cloth);g.add(torso);
 const stain=new THREE.Mesh(zGeo.stain,stainM);g.add(stain);
 const headP=new THREE.Group();g.add(headP);
 const head=new THREE.Mesh(zGeo.head,skin);headP.add(head);
 const eL=new THREE.Mesh(zGeo.eye,eyeM);eL.position.set(-.06,.03,.135);headP.add(eL);
 const eR=new THREE.Mesh(zGeo.eye,eyeM);eR.position.set(.06,.03,.135);headP.add(eR);
 const mouth=new THREE.Mesh(new THREE.BoxGeometry(.12,.03,.02),Tt.gear==='sac'?A.sac:stainM);mouth.position.set(0,-.07,.135);headP.add(mouth);
 const armLP=new THREE.Group(),armRP=new THREE.Group();g.add(armLP);g.add(armRP);
 const armL=new THREE.Mesh(zGeo.limb,skin);armL.position.y=-.26;armLP.add(armL);
 const armR=new THREE.Mesh(zGeo.limb,skin);armR.position.y=-.26;armRP.add(armR);
 const legLP=new THREE.Group(),legRP=new THREE.Group();g.add(legLP);g.add(legRP);
 const legL=new THREE.Mesh(zGeo.leg,cloth);legL.position.y=-.31;legLP.add(legL);
 const legR=new THREE.Mesh(zGeo.leg,cloth);legR.position.y=-.31;legRP.add(legR);
 const eyeGlows=[];
 [-.06,.06].forEach(ex=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:texGlow,color:Tt.eye,transparent:true,opacity:Tt.neon?.85:.3,blending:THREE.AdditiveBlending,depthWrite:false}));
  s.position.set(ex,.03,.15);s.scale.set(.22,.22,1);headP.add(s);eyeGlows.push(s);});
 let muzzle=null,sacMesh=null;
 if(Tt.pose==='quad'){torso.position.set(0,.62,.02);torso.rotation.x=Math.PI/2;stain.position.set(.05,.62,.3);stain.rotation.x=Math.PI/2;
  headP.position.set(0,.6,.48);armLP.position.set(-.24,.6,.3);armRP.position.set(.24,.6,.3);legLP.position.set(-.16,.6,-.3);legRP.position.set(.16,.6,-.3);}
 else if(Tt.pose==='crawl'){torso.position.set(0,.3,.06);torso.rotation.x=Math.PI/2*.92;stain.position.set(.05,.32,.32);stain.rotation.x=Math.PI/2;
  headP.position.set(0,.34,.5);armLP.position.set(-.28,.3,.34);armRP.position.set(.28,.3,.34);armLP.rotation.x=-1.5;armRP.rotation.x=-1.5;
  legLP.position.set(-.13,.22,-.34);legRP.position.set(.13,.22,-.34);legLP.rotation.x=1.3;legRP.rotation.x=1.3;legL.scale.y=.7;legR.scale.y=.7;}
 else{torso.position.y=.98;stain.position.set(.06,1.02,.125);headP.position.y=1.45;
  armLP.position.set(-.27,1.24,0);armRP.position.set(.27,1.24,0);legLP.position.set(-.11,.66,0);legRP.position.set(.11,.66,0);}
 if(Tt.gear==='rifle'){
  put(A.box,A.helmet,.32,.14,.32,0,.17,0,{parent:headP});put(A.box,A.helmet,.36,.05,.1,0,.12,.14,{parent:headP});
  const rifle=new THREE.Group();rifle.position.set(0,-.5,.1);armRP.add(rifle);
  put(A.box,A.gun,.07,.09,.42,0,0,-.1,{parent:rifle});
  const rb=new THREE.Mesh(A.cyl,A.gun);rb.scale.set(.02,.26,.02);rb.rotation.x=Math.PI/2;rb.position.set(0,.02,-.4);rifle.add(rb);
  put(A.box,A.gun,.05,.14,.07,0,-.1,-.05,{parent:rifle,rx:.25});put(A.box,A.gun,.05,.07,.16,0,-.01,.16,{parent:rifle});
  muzzle=new THREE.Object3D();muzzle.position.set(0,.02,-.55);rifle.add(muzzle);armRP.rotation.x=-1.35;
 }
 if(Tt.gear==='saws'){
  armL.scale.y=.55;armR.scale.y=.55;armL.position.y=-.14;armR.position.y=-.14;
  [armLP,armRP].forEach((piv,side)=>{const saw=new THREE.Group();saw.position.set(0,-.42,.06);piv.add(saw);
   put(A.box,A.sawMotor,.16,.16,.24,0,0,0,{parent:saw});put(A.box,A.sawBlade,.05,.1,.62,0,0,-.4,{parent:saw});
   put(A.box,A.gun,.14,.04,.1,0,.1,.06,{parent:saw});put(A.box,A.sawMotor,.05,.05,.1,side?.09:-.09,0,.1,{parent:saw});});
 }
 if(Tt.gear==='sac'){sacMesh=new THREE.Mesh(A.sph,A.sac.clone());sacMesh.scale.set(.24,.28,.16);sacMesh.position.set(0,.86,.16);g.add(sacMesh);
  const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:texGlow,color:0x1a6aff,transparent:true,opacity:.4,blending:THREE.AdditiveBlending,depthWrite:false}));
  gl.scale.set(.9,.9,1);sacMesh.add(gl);}
 const blob=new THREE.Mesh(zGeo.blob,new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.35,depthWrite:false}));
 blob.rotation.x=-Math.PI/2;blob.position.y=.02;blob.renderOrder=1;scene.add(blob);
 g.scale.setScalar(Tt.scale);
 const hit=[torso,head,armL,armR,legL,legR];
 const z={type,T:Tt,group:g,blob,headP,armLP,armRP,legLP,legRP,torso,skinM:skin,clothM:cloth,eyeM,eyeGlows,muzzle,sacMesh,hit,
  hp:1,maxHp:1,speed:1,dmg:1,state:'rise',t:0,walkT:rand(0,9),attackT:0,struck:false,cooldown:0,burstLeft:0,burstT:0,
  kbx:0,kbz:0,stagger:0,flashT:0,fallDir:1,mode:'combat',wx:0,wz:0,idleT:0,dirtT:0,losT:0,los:true,strafeDir:1,strafeT:0};
 hit.forEach(m=>{m.userData.z=z;});
 torso.userData.part='body';head.userData.part='head';
 armL.userData.part=armR.userData.part=legL.userData.part=legR.userData.part='limb';
 scene.add(g);return z;
}
function spawnZombie(type,x,z,mode){
 const pool=zPools[type],zb=pool.length?pool.pop():buildZombie(type);
 const diff=DIFFS[currentDiff],hell=!!diff.hell,wScale=1+Math.max(0,wave.num-1)*.1;
 zb.mode=mode||'combat';
 zb.hp=zb.maxHp=zb.T.hp*diff.hp*(zb.mode==='combat'?wScale:1);
 zb.speed=zb.T.speed*diff.speed*(1+Math.min(.5,Math.max(0,wave.num-1)*.03))*rand(.88,1.12);
 zb.dmg=zb.T.dmg*diff.dmg;
 zb.state=zb.mode==='combat'?'rise':'chase';zb.t=0;zb.attackT=0;zb.cooldown=rand(.3,1.2);zb.burstLeft=0;zb.burstT=0;
 zb.kbx=zb.kbz=0;zb.stagger=0;zb.flashT=0;zb.fallDir=Math.random()<.5?-1:1;zb.dirtT=0;zb.losT=0;zb.los=true;zb.strafeDir=Math.random()<.5?-1:1;zb.strafeT=rand(1,2.5);
 const ec=hell?0xff2030:zb.T.eye;zb.eyeM.color.set(ec);
 zb.eyeGlows.forEach(s=>{s.material.color.set(ec);s.material.opacity=hell?.9:(zb.T.neon?.85:.3);});
 zb.group.position.set(x,zb.mode==='combat'?-1.75:0,z);zb.group.rotation.set(0,rand(0,TAU),0);
 zb.group.visible=true;zb.blob.visible=S.shadows;zb.blob.material.opacity=zb.mode==='combat'?0:.35;
 zb.blob.scale.setScalar(zb.T.scale*(zb.T.pose==='biped'?1:1.2));
 zb.skinM.emissive.setRGB(0,0,0);zb.clothM.emissive.setRGB(0,0,0);
 zb.wx=x;zb.wz=z;zb.idleT=0;zombies.push(zb);
 if(zb.mode==='combat'){wave.combatAlive++;setWaveHUD();}
 return zb;
}
function releaseZombie(i){const zb=zombies[i];zb.group.visible=false;zb.blob.visible=false;zPools[zb.type].push(zb);
 zombies[i]=zombies[zombies.length-1];zombies.pop();}
function spawnPoint(){let p=null;
 for(let t=0;t<28;t++){const a=rand(0,TAU),r=rand(26,42),x=Math.sin(a)*r,z=Math.cos(a)*r;
  if((x-player.pos.x)**2+(z-player.pos.z)**2<196)continue;
  let ok=true;for(const c of colliders)if((x-c.x)**2+(z-c.z)**2<(c.r+1)**2){ok=false;break;}
  if(ok){p={x,z};break;}}
 if(!p){const a=rand(0,TAU);p={x:Math.sin(a)*38,z:Math.cos(a)*38};}
 for(const c of colliders){const dx=p.x-c.x,dz=p.z-c.z,rr=c.r+1,d2=dx*dx+dz*dz;
  if(d2<rr*rr&&d2>.0001){const d=Math.sqrt(d2);p.x=c.x+dx/d*rr;p.z=c.z+dz/d*rr;}}
 return p;}
function zombiePanVol(zb){const dx=zb.group.position.x-player.pos.x,dz=zb.group.position.z-player.pos.z,dist=Math.sqrt(dx*dx+dz*dz)||1;
 return{pan:(dx*Math.cos(player.yaw)-dz*Math.sin(player.yaw))/dist*.8,vol:Math.pow(clamp(1-dist/34,0,1),1.4),dist};}
function hasLOS(zb,dist){zb.headP.getWorldPosition(_v1);_v2.copy(player.pos);_v2.y+=1.4;_v3.copy(_v2).sub(_v1).normalize();
 const far=_ray.far;_ray.set(_v1,_v3);_ray.far=dist-.4;const h=_ray.intersectObjects(envHits,false);_ray.far=far;return h.length===0;}
function soldierFire(zb){
 if(!zb.muzzle)return;zb.muzzle.getWorldPosition(_v1);
 const pv=zombiePanVol(zb);sfx.rifle(pv.pan,Math.max(.2,pv.vol));
 spawnParticles(sparks,_v1.x,_v1.y,_v1.z,3,.6,.6,[0xffd27d,0xff9a3d],.15,2,false,2);
 const moving=Math.sqrt(player.vel.x**2+player.vel.z**2);
 let ch=.62-moving*.035-pv.dist*.012;if(cheats.fly)ch-=.15;
 const hit=Math.random()<clamp(ch,.12,.8);
 _v2.copy(player.pos);_v2.y+=1.4;
 if(!hit){_v2.x+=rand(-1.7,1.7);_v2.y+=rand(-.8,1.2);_v2.z+=rand(-1.7,1.7);}
 spawnTracer(_v1,_v2,0xff8c3d);if(hit)damagePlayer(zb.dmg);
}
function spitProjectile(zb){
 const p=spitPool.find(q=>q.life<=0);if(!p)return;
 zb.headP.getWorldPosition(_v1);_v2.copy(player.pos);_v2.y+=1.2;_v3.copy(_v2).sub(_v1);
 const d=_v3.length();_v3.normalize();const spd=11+d*.25;
 p.m.position.copy(_v1);p.m.visible=true;p.life=3.5;p.trail=0;
 p.vx=_v3.x*spd;p.vy=_v3.y*spd+3.2+d*.12;p.vz=_v3.z*spd;
 const pv=zombiePanVol(zb);sfx.spit(pv.pan,Math.max(.25,pv.vol));
}
function spawnPuddle(x,z,r){const p=puddlePool.find(q=>q.life<=0)||puddlePool[0];
 p.life=7;p.x=x;p.z=z;p.r=r||1.6;p.m.visible=true;p.m.position.set(x,.03,z);p.m.scale.set(p.r,p.r,1);p.m.material.opacity=.55;}
function spitSplash(x,y,z,direct){
 spawnParticles(sparks,x,y,z,18,1.6,1.6,[0x1a6aff,0x4dd8ff,0x00f0ff],.5,6,false,4);
 spawnParticles(debris,x,y,z,8,1.2,1.2,['#12305a','#1a4a7a'],.5,9,true,2.5);
 spawnPuddle(x,z,1.7);sfx.spitHit();
 const dx=x-player.pos.x,dz=z-player.pos.z;
 if(direct||dx*dx+dz*dz<3.2)applyPoison(6);
}
function applyPoison(dur){
 if(state!=='playing'||cheats.god)return;
 const was=player.poisonT>0;
 player.poisonT=Math.max(player.poisonT,dur);player.poisonMax=Math.max(player.poisonMax,player.poisonT);
 if(!was){toast(L('tPoison'),'poison');sfx.poisonTick();player.coughT=.4;}
 $('poisonRow').classList.add('on');
}
function updateProjectiles(dt){
 for(const p of spitPool){if(p.life<=0)continue;p.life-=dt;if(p.life<=0){p.m.visible=false;continue;}
  p.vy-=9*dt;p.m.position.x+=p.vx*dt;p.m.position.y+=p.vy*dt;p.m.position.z+=p.vz*dt;
  p.trail-=dt;if(p.trail<=0){p.trail=.045;spawnParticles(sparks,p.m.position.x,p.m.position.y,p.m.position.z,2,.3,.3,[0x1a6aff,0x4dd8ff],.25,1,false,.8);}
  const dx=p.m.position.x-player.pos.x,dz=p.m.position.z-player.pos.z,dy=p.m.position.y-(player.pos.y+1.2);
  if(dx*dx+dz*dz+dy*dy<.85){spitSplash(p.m.position.x,p.m.position.y,p.m.position.z,true);p.life=0;p.m.visible=false;continue;}
  if(p.m.position.y<.06){spitSplash(p.m.position.x,.1,p.m.position.z,false);p.life=0;p.m.visible=false;}}
 for(const p of puddlePool){if(p.life<=0)continue;p.life-=dt;if(p.life<=0){p.m.visible=false;continue;}
  if(p.life<2)p.m.material.opacity=.55*p.life/2;
  const dx=p.x-player.pos.x,dz=p.z-player.pos.z;
  if(dx*dx+dz*dz<p.r*p.r&&player.pos.y<.6)applyPoison(2.5);}
}
function animateZombie(zb,dt,spd){
 const Tt=zb.T;zb.walkT+=dt*spd*(Tt.pose==='quad'?3.4:Tt.pose==='crawl'?1.7:2.3);
 const s=Math.sin(zb.walkT);
 if(Tt.pose==='quad'){zb.armLP.rotation.x=s*.95;zb.armRP.rotation.x=-s*.95;zb.legLP.rotation.x=-s*.95;zb.legRP.rotation.x=s*.95;
  zb.group.position.y=Math.abs(Math.sin(zb.walkT*2))*.09;zb.headP.rotation.x=Math.sin(zb.walkT*2)*.12;zb.torso.rotation.z=s*.06;}
 else if(Tt.pose==='crawl'){zb.armLP.rotation.x=-1.5+Math.max(0,s)*.6;zb.armRP.rotation.x=-1.5+Math.max(0,-s)*.6;
  zb.legLP.rotation.x=1.3+s*.12;zb.legRP.rotation.x=1.3-s*.12;zb.group.position.y=Math.abs(s)*.03;zb.torso.rotation.z=s*.08;zb.headP.rotation.z=s*.1;}
 else{zb.legLP.rotation.x=s*.55;zb.legRP.rotation.x=-s*.55;
  if(Tt.gear==='rifle'){zb.armRP.rotation.x=-1.35+s*.05;zb.armLP.rotation.x=-1.2+Math.sin(zb.walkT+Math.PI)*.1;}
  else if(Tt.gear==='saws'){zb.armLP.rotation.x=-1.1+s*.14;zb.armRP.rotation.x=-1.1-s*.14;}
  else{zb.armLP.rotation.x=-1.28+Math.sin(zb.walkT+Math.PI)*.16;zb.armRP.rotation.x=-1.28+Math.sin(zb.walkT)*.16;}
  zb.torso.rotation.z=Math.sin(zb.walkT*.5)*.06;zb.headP.rotation.z=Math.sin(zb.walkT*.35+1)*.14;
  zb.group.position.y=Math.abs(Math.sin(zb.walkT))*.045;}
 if(zb.sacMesh){const k=1+Math.sin(elapsed*4+zb.walkT)*.12;zb.sacMesh.scale.set(.24*k,.28*k,.16*k);}
}
function updateZombie(zb,dt){
 const g=zb.group,Tt=zb.T;
 zb.blob.visible=S.shadows&&g.visible;
 if(zb.flashT>0){zb.flashT-=dt;const f=Math.max(0,zb.flashT/.12)*.85;
  zb.skinM.emissive.setRGB(f,f*.18,f*.18);zb.clothM.emissive.setRGB(f,f*.18,f*.18);
  if(zb.flashT<=0){zb.skinM.emissive.setRGB(0,0,0);zb.clothM.emissive.setRGB(0,0,0);}}
 if(cheats.freeze&&zb.mode==='combat'&&zb.state!=='dying'){zb.blob.position.set(g.position.x,.02,g.position.z);return false;}
 if(zb.state==='rise'){zb.t+=dt;const k=easeOut(Math.min(1,zb.t/.9));g.position.y=-1.75*(1-k);zb.blob.material.opacity=k*.35;
  zb.armLP.rotation.x=-2.4+k*1.1;zb.armRP.rotation.x=-2.4+k*1.1;zb.dirtT-=dt;
  if(zb.dirtT<=0){zb.dirtT=.13;spawnParticles(debris,g.position.x,.15,g.position.z,5,1.4,1.6,['#3a2f22','#2c241a','#4a3b28'],.6,9,true,2.2);}
  zb.blob.position.set(g.position.x,.02,g.position.z);if(k>=1){zb.state='chase';g.position.y=0;}return false;}
 if(zb.state==='dying'){zb.t+=dt;const k=Math.min(1,zb.t/.45);g.rotation.z=zb.fallDir*easeOut(k)*Math.PI/2*.97;
  if(zb.t>1.5){const k2=Math.min(1,(zb.t-1.5)/1.1);g.position.y=-1.9*k2;zb.blob.material.opacity=.35*(1-k2);}
  return zb.t>2.7;}
 let tx,tz;
 if(zb.mode==='wander'){
  if(zb.idleT>0){zb.idleT-=dt;zb.walkT+=dt*.8;zb.headP.rotation.z=Math.sin(zb.walkT)*.2;zb.blob.position.set(g.position.x,.02,g.position.z);return false;}
  if((zb.wx-g.position.x)**2+(zb.wz-g.position.z)**2<2){const a=rand(0,TAU),r=rand(8,30);zb.wx=Math.sin(a)*r;zb.wz=Math.cos(a)*r;zb.idleT=rand(1,3);}
  tx=zb.wx;tz=zb.wz;
 }else{tx=player.pos.x;tz=player.pos.z;}
 const dx=tx-g.position.x,dz=tz-g.position.z,dist=Math.sqrt(dx*dx+dz*dz)||.001;
 let moveScale=1,retreat=false;
 if(zb.mode==='combat'){
  const R=Tt.ranged;
  if(R){
   zb.losT-=dt;if(zb.losT<=0){zb.losT=.3;zb.los=hasLOS(zb,dist);}
   if(zb.attackT>0){
    zb.attackT-=dt;g.rotation.y=Math.atan2(dx,dz);
    if(R.spit){zb.headP.rotation.x=-.3*Math.sin((1-zb.attackT/R.windup)*Math.PI);
     if(!zb.struck&&zb.attackT<=R.windup*.3){zb.struck=true;spitProjectile(zb);}}
    else{zb.armRP.rotation.x=-1.45;zb.armLP.rotation.x=-1.3;zb.burstT-=dt;
     if(zb.burstLeft>0&&zb.burstT<=0){soldierFire(zb);zb.burstLeft--;zb.burstT=R.interval;}}
    if(zb.attackT<=0)zb.cooldown=R.cd*rand(.85,1.2);
    zb.blob.position.set(g.position.x,.02,g.position.z);return false;}
   zb.cooldown-=dt;
   if(dist<R.dist&&dist>R.keep*.55&&zb.los&&zb.cooldown<=0){
    zb.attackT=R.windup+(R.burst?R.burst*R.interval+.1:.15);zb.struck=false;zb.burstLeft=R.burst||0;zb.burstT=R.windup;
    if(!R.spit){const pv=zombiePanVol(zb);sfx.whoosh(pv.pan,Math.max(.2,pv.vol));}
    zb.blob.position.set(g.position.x,.02,g.position.z);return false;}
   if(dist<R.keep){retreat=true;moveScale=.7;}
   else if(dist<R.dist&&zb.los){zb.strafeT-=dt;if(zb.strafeT<=0){zb.strafeT=rand(1.2,2.6);zb.strafeDir*=-1;}moveScale=.45;}
  }else{
   if(zb.attackT>0){
    zb.attackT-=dt;const p=1-zb.attackT/.55,sw=-1.3-Math.sin(p*Math.PI)*1.15;
    zb.armLP.rotation.x=sw;zb.armRP.rotation.x=sw;
    if(Tt.pose==='quad')zb.group.position.y=Math.sin(p*Math.PI)*.35;
    g.rotation.y=Math.atan2(dx,dz);
    if(!zb.struck&&p>=.5){zb.struck=true;
     const px=player.pos.x-g.position.x,pz=player.pos.z-g.position.z;
     if(px*px+pz*pz<(Tt.range+.7)**2&&player.pos.y<1.35){
      damagePlayer(zb.dmg);const pv=zombiePanVol(zb);
      if(Tt.gear==='saws'){sfx.sawHit(pv.pan,Math.max(.35,pv.vol));
       spawnParticles(sparks,player.pos.x,player.pos.y+1,player.pos.z,10,1.4,1.4,[0xffd27d,0xff9a3d,0xffffff],.3,5,false,3);shake=Math.max(shake,.4);}
      else sfx.whoosh(pv.pan,Math.max(.3,pv.vol));}}
    if(zb.attackT<=0)zb.cooldown=Tt.gear==='saws'?.85:1.1;
    zb.blob.position.set(g.position.x,.02,g.position.z);return false;}
   zb.cooldown-=dt;
   if(dist<Tt.range&&zb.cooldown<=0&&player.pos.y<1.35){
    zb.attackT=.55;zb.struck=false;const pv=zombiePanVol(zb);
    if(Tt.pose==='quad')sfx.screech(pv.pan,Math.max(.25,pv.vol));else sfx.growl(pv.pan,Math.max(.25,pv.vol));
    zb.blob.position.set(g.position.x,.02,g.position.z);return false;}
  }
 }
 if(zb.stagger>0)zb.stagger-=dt;
 const spd=zb.speed*(zb.stagger>0?.25:1)*(zb.mode==='wander'?.5:1)*moveScale;
 let nx=dx/dist,nz=dz/dist;
 if(retreat){nx=-nx;nz=-nz;}
 else if(moveScale<.6&&zb.mode==='combat'&&Tt.ranged){const px=-nz*zb.strafeDir,pz=nx*zb.strafeDir;nx=px;nz=pz;}
 const mx=nx*spd+zb.kbx,mz=nz*spd+zb.kbz,kbD=Math.exp(-8*dt);
 zb.kbx*=kbD;zb.kbz*=kbD;g.position.x+=mx*dt;g.position.z+=mz*dt;
 for(const o of zombies){if(o===zb||o.state==='dying'||o.state==='rise')continue;
  const sx=g.position.x-o.group.position.x,sz=g.position.z-o.group.position.z,d2=sx*sx+sz*sz,min=(Tt.r+o.T.r)*.9;
  if(d2<min*min&&d2>.0001){const d=Math.sqrt(d2),push=(min-d)*.5;g.position.x+=sx/d*push;g.position.z+=sz/d*push;}}
 for(const c of colliders){const sx=g.position.x-c.x,sz=g.position.z-c.z,rr=c.r+Tt.r*.7,d2=sx*sx+sz*sz;
  if(d2<rr*rr&&d2>.0001){const d=Math.sqrt(d2);g.position.x=c.x+sx/d*rr;g.position.z=c.z+sz/d*rr;}}
 const br=Math.sqrt(g.position.x**2+g.position.z**2);if(br>45){g.position.x*=45/br;g.position.z*=45/br;}
 const target=Math.atan2(dx,dz);let dy=target-g.rotation.y;while(dy>Math.PI)dy-=TAU;while(dy<-Math.PI)dy+=TAU;
 g.rotation.y+=dy*Math.min(1,dt*(Tt.pose==='quad'?9:6));
 animateZombie(zb,dt,spd);zb.blob.position.set(g.position.x,.02,g.position.z);
 return false;
}
function damageZombie(zb,dmg,part,point,dirX,dirZ,kb){
 if(zb.state==='dying')return false;
 const hs=part==='head',final=dmg*(hs?2.2:part==='limb'?.85:1);
 zb.hp-=final;zb.flashT=.12;zb.stagger=.22;
 const kbm=(zb.type==='brute'||zb.type==='saw')?.3:1;
 zb.kbx+=dirX*kb*kbm*4;zb.kbz+=dirZ*kb*kbm*4;
 const cols=zb.type==='spitter'?['#12305a','#1a4a7a','#0e2444']:zb.type==='black'?['#1a0a2a','#2a0a3a','#120618']:['#7a1220','#8f1626','#5c0d16'];
 spawnParticles(debris,point.x,point.y,point.z,hs?16:9,1.2,1.4,cols,.6,9,true,2.6);
 if(S.dmgNumbers)popup(point,String(Math.round(final)),hs?'hs':'');
 sfx.hit(hs);
 if(zb.hp<=0){killZombie(zb,hs);return true;}return false;
}
function killZombie(zb,hs){
 zb.state='dying';zb.t=0;wave.combatAlive--;stats.kills++;if(hs)stats.headshots++;
 combo.count++;combo.timer=3;
 const mult=1+Math.min(combo.count-1,15)*.1,gain=Math.round(zb.T.score*(hs?1.5:1)*mult);
 stats.score+=gain;
 const hp=_v1.copy(zb.group.position);hp.y+=(zb.T.pose==='biped'?1.5:.8)*zb.T.scale;
 popup(hp,'+'+gain,'score');
 const cols=zb.type==='spitter'?['#12305a','#1a4a7a']:zb.type==='black'?['#1a0a2a','#2a0a3a']:['#7a1220','#8f1626','#5c0d16'];
 spawnParticles(debris,zb.group.position.x,.8,zb.group.position.z,22,1.6,2,cols,.8,9,true,3);
 spawnDecal(zb.group.position.x,zb.group.position.z);
 const pv=zombiePanVol(zb);sfx.zdeath(pv.pan,Math.max(.35,pv.vol));
 killfeed(nm(zb.T),gain,hs);hmT=.2;hmKill=true;
 const roll=Math.random();
 if(zb.type==='brute'||zb.type==='saw'){spawnPickup('ammo',zb.group.position.x,zb.group.position.z);if(roll<.5)spawnPickup('med',zb.group.position.x+1,zb.group.position.z);}
 else if(zb.type==='soldier'){spawnPickup('ammo',zb.group.position.x,zb.group.position.z);if(roll<.2)spawnPickup('med',zb.group.position.x+1,zb.group.position.z);}
 else if(roll<.1&&player.hp<85)spawnPickup('med',zb.group.position.x,zb.group.position.z);
 else if(roll<.32)spawnPickup('ammo',zb.group.position.x,zb.group.position.z);
 setWaveHUD();
}

/* ---------- PICKUPS ---------- */
function buildPickupMesh(kind){
 const g=new THREE.Group();
 if(kind==='med'){const b=new THREE.Mesh(A.box,new THREE.MeshLambertMaterial({color:0xdfe8e2,emissive:0x1a3326}));b.scale.set(.34,.24,.34);g.add(b);
  const cm=new THREE.MeshBasicMaterial({color:0x39d97f});
  const c1=new THREE.Mesh(A.box,cm);c1.scale.set(.2,.06,.07);c1.position.y=.125;g.add(c1);
  const c2=new THREE.Mesh(A.box,cm);c2.scale.set(.07,.06,.2);c2.position.y=.125;g.add(c2);}
 else{const b=new THREE.Mesh(A.box,new THREE.MeshLambertMaterial({color:0x4a3b22,emissive:0x33230a}));b.scale.set(.36,.22,.26);g.add(b);
  const bm=new THREE.MeshBasicMaterial({color:0xffd27d});
  for(let i=-1;i<=1;i++){const bl=new THREE.Mesh(A.cyl6,bm);bl.scale.set(.03,.14,.03);bl.position.set(i*.09,.15,0);g.add(bl);}}
 const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:texGlow,color:kind==='med'?0x39d97f:0xffb347,transparent:true,opacity:.4,blending:THREE.AdditiveBlending,depthWrite:false}));
 gl.scale.set(1.2,1.2,1);g.add(gl);g.visible=false;scene.add(g);
 return{g,kind,life:0,x:0,z:0,seed:rand(0,9)};
}
function spawnPickup(kind,x,z){let p=pickupPool.find(q=>q.kind===kind&&q.life<=0);
 if(!p){if(pickupPool.length>=14)return;p=buildPickupMesh(kind);pickupPool.push(p);}
 p.life=25;p.x=x;p.z=z;p.g.visible=true;p.g.position.set(x,.4,z);}
function updatePickups(dt){
 for(const p of pickupPool){if(p.life<=0)continue;p.life-=dt;if(p.life<=0){p.g.visible=false;continue;}
  p.g.rotation.y+=dt*1.6;p.g.position.y=.4+Math.sin(elapsed*2.4+p.seed)*.09;
  p.g.visible=p.life>5||Math.sin(elapsed*10)>-.2;
  const dx=p.x-player.pos.x,dz=p.z-player.pos.z;
  if(dx*dx+dz*dz<2.1&&player.pos.y<1.4){p.life=0;p.g.visible=false;
   if(p.kind==='med'){player.hp=Math.min(100,player.hp+35);player.poisonT=0;$('poisonRow').classList.remove('on');
    healFlash=1;toast(L('tMed'),'');sfx.pickup('med');setHealthHUD();}
   else{wState.reserves[1]=Math.min(48,wState.reserves[1]+8);wState.reserves[2]=Math.min(180,wState.reserves[2]+30);
    toast(L('tAmmo'),'ammo');sfx.pickup('ammo');setAmmoHUD();}}}
}

/* ---------- COMBAT ---------- */
const _shotDir=new THREE.Vector3(),_shotOrigin=new THREE.Vector3(),_hitPoint=new THREE.Vector3(),_muzzleWorld=new THREE.Vector3();
let rayTargets=[];
function tryFire(){
 if(state!=='playing'||cheatOpen||wState.switchT>0||wState.reloadT>0||wState.cooldown>0)return;
 const w=WEAPONS[wState.idx];
 if(wState.mags[wState.idx]<=0){
  if(!wState.dryLatch){wState.dryLatch=true;sfx.dry();
   if(wState.reserves[wState.idx]>0||cheats.ammo)startReload();else toast(L('tNoAmmo'),'bad');}
  wState.cooldown=.25;return;}
 fire(w);
}
function explode(p){
 spawnParticles(sparks,p.x,p.y,p.z,34,2,2,[0x8cff5a,0xff2e88,0xeaffea],.55,4,false,6);
 spawnParticles(debris,p.x,p.y,p.z,12,1.5,1.5,['#2a3a2a','#1a2a1a'],.6,9,true,3);
 const s=shockPool[shockIdx];shockIdx=(shockIdx+1)%shockPool.length;
 s.life=.38;s.sprite.visible=true;s.ring.visible=true;s.sprite.position.copy(p);s.ring.position.set(p.x,.06,p.z);
 explosionLight.position.copy(p);explosionLight.intensity=7;shake=Math.max(shake,.5);sfx.devblast();
 let anyHit=false,anyKill=false;
 for(const zb of zombies){if(zb.mode!=='combat'||zb.state==='dying'||zb.state==='rise')continue;
  const dx=zb.group.position.x-p.x,dz=zb.group.position.z-p.z,dy=1-p.y,d=Math.sqrt(dx*dx+dz*dz+dy*dy);
  if(d<4.2){anyHit=true;_v3.set(zb.group.position.x,zb.T.pose==='biped'?1.1:.5,zb.group.position.z);
   if(damageZombie(zb,520*(1-d/4.8),'body',_v3,d>.01?dx/d:0,d>.01?dz/d:0,2))anyKill=true;}}
 return{hit:anyHit,killed:anyKill};
}
function fire(w){
 const i=wState.idx;
 if(!cheats.ammo&&isFinite(wState.mags[i]))wState.mags[i]--;
 wState.cooldown=w.rate;stats.shots++;wState.dryLatch=false;
 wState.recoilP+=w.camKick;wState.recoilZ=Math.min(.2,wState.recoilZ+w.kick);wState.bloom=Math.min(.05,wState.bloom+w.bloom);
 wState.flashT=.045;muzzleLight.intensity=3.2;
 const fc=w.dev?0x8cff5a:0xffc27d;muzzleLight.color.set(fc);flashSprite.material.color.set(fc);
 muzzles[i].getWorldPosition(_muzzleWorld);
 flashSprite.position.copy(camera.worldToLocal(_v1.copy(_muzzleWorld)));
 flashSprite.material.opacity=.95;flashSprite.material.rotation=rand(0,TAU);
 const fs=rand(.22,.4)*(i===1?1.5:1);flashSprite.scale.set(fs,fs,1);
 if(w.dev)sfx.devshot();else sfx.shoot(i);
 if(!w.dev)spawnCasing();
 shake=Math.max(shake,i===1?.35:.12);
 camera.getWorldPosition(_shotOrigin);
 rayTargets.length=0;
 for(const zb of zombies)if(zb.state!=='dying'&&zb.state!=='rise'&&zb.mode==='combat')for(const m of zb.hit)rayTargets.push(m);
 for(const m of envHits)rayTargets.push(m);
 const sb=lerp(w.spread,w.adsSpread,wState.adsT)+wState.bloom+(player.sprinting?.02:0)+(player.onGround||cheats.fly?0:.015);
 let anyHit=false,anyKill=false;
 if(w.dev){
  const a=rand(0,TAU),r=Math.sqrt(Math.random())*sb;
  _shotDir.set(Math.cos(a)*r,Math.sin(a)*r,-1).normalize().applyQuaternion(camera.quaternion);
  _ray.set(_shotOrigin,_shotDir);const h=_ray.intersectObjects(rayTargets,false);
  const end=h.length?h[0].point:_v2.copy(_shotOrigin).addScaledVector(_shotDir,70);
  const res=explode(end);anyHit=res.hit;anyKill=res.killed;spawnTracer(_muzzleWorld,end,0x8cff5a);
 }else{
  for(let p=0;p<w.pellets;p++){
   const a=rand(0,TAU),r=Math.sqrt(Math.random())*sb;
   _shotDir.set(Math.cos(a)*r,Math.sin(a)*r,-1).normalize().applyQuaternion(camera.quaternion);
   _ray.set(_shotOrigin,_shotDir);const h=_ray.intersectObjects(rayTargets,false);
   let end=null;
   if(h.length){const hh=h[0];end=hh.point;const zb=hh.object.userData.z;
    if(zb){anyHit=true;_hitPoint.copy(hh.point);
     if(damageZombie(zb,w.dmg,hh.object.userData.part,_hitPoint,_shotDir.x,_shotDir.z,w.kb))anyKill=true;}
    else spawnParticles(sparks,hh.point.x,hh.point.y,hh.point.z,5,1,1.2,['#9aa8a0','#ffd27d','#c8d0c0'],.3,5,false,2);}
   if(!end)end=_v2.copy(_shotOrigin).addScaledVector(_shotDir,70);
   if(p===0||(w.pellets>1&&p%3===0))spawnTracer(_muzzleWorld,end,0xffd27d);}
 }
 if(anyHit){stats.hits++;if(!anyKill){hmT=Math.max(hmT,.12);hmKill=false;}}
 setAmmoHUD();
}
function startReload(){const i=wState.idx,w=WEAPONS[i];
 if(wState.reloadT>0||wState.switchT>0||w.dev)return;
 if(wState.mags[i]>=w.mag)return;
 if(wState.reserves[i]<=0&&!cheats.ammo)return;
 wState.reloadT=wState.reloadDur=w.reload;sfx.reload(w.reload);$('reloadWrap').classList.add('on');}
function finishReload(){const i=wState.idx,w=WEAPONS[i],need=w.mag-wState.mags[i];
 const take=cheats.ammo?need:Math.min(need,wState.reserves[i]);wState.mags[i]+=take;
 if(!w.infinite&&!cheats.ammo)wState.reserves[i]-=take;
 $('reloadWrap').classList.remove('on');setAmmoHUD();}
function switchWeapon(idx){if(idx===wState.idx||wState.switchT>0||state!=='playing')return;
 if(idx===3&&!cheats.dev)return;
 wState.switchT=.32;wState.switchTo=idx;
 if(wState.reloadT>0){wState.reloadT=0;$('reloadWrap').classList.remove('on');}sfx.switchW();}
function damagePlayer(dmg){
 if(state!=='playing')return;
 if(cheats.god){healFlash=Math.max(healFlash,.2);return;}
 player.hp-=dmg;player.lastHit=0;dmgFlash=Math.min(1,dmgFlash+.5);shake=Math.max(shake,.45);
 sfx.hurt();setHealthHUD();
 if(player.hp<=0){player.hp=0;gameOver();}
}

/* ---------- WAVES ---------- */
function buildWave(n){
 const diff=DIFFS[currentDiff],hell=!!diff.hell;
 const total=Math.min(64,Math.round((5+n*2.7)*diff.count));
 const unlock=hell?{walker:1,runner:1,crawler:1,brute:1,soldier:1,black:1,spitter:1,saw:1,quad:1}
  :{walker:1,runner:2,crawler:3,brute:4,soldier:4,black:5,spitter:6,saw:7,quad:8};
 const w={walker:5,runner:3,crawler:2,brute:.9,soldier:1.8,black:2.2,spitter:1.5,saw:1.1,quad:1.3};
 if(hell){w.runner=4;w.black=3.5;w.quad=3;w.saw=2;w.soldier=2.5;w.walker=3;}
 if(currentMap==='lab'){w.soldier*=1.8;w.spitter*=1.7;}
 if(currentMap==='forest'){w.quad*=1.7;w.black*=1.5;}
 if(currentMap==='village'){w.saw*=1.6;w.crawler*=1.6;}
 const types=Object.keys(w).filter(t=>n>=unlock[t]);
 const q=[];let sol=0,spi=0,bru=0;
 const maxSol=hell?6:4,maxSpi=hell?5:3,maxBru=Math.max(1,Math.floor(n/2));
 for(let i=0;i<total;i++){
  let sum=0;types.forEach(t=>sum+=w[t]);
  let r=Math.random()*sum,pick=types[0];
  for(const t of types){r-=w[t];if(r<=0){pick=t;break;}}
  if(pick==='soldier'&&sol>=maxSol)pick='walker';
  if(pick==='spitter'&&spi>=maxSpi)pick='runner';
  if(pick==='brute'&&bru>=maxBru)pick='walker';
  if(pick==='soldier')sol++;if(pick==='spitter')spi++;if(pick==='brute')bru++;
  q.push(pick);}
 for(let i=q.length-1;i>0;i--){const j=randi(0,i),t=q[i];q[i]=q[j];q[j]=t;}
 return q;
}
function aliveCount(type){let n=0;for(const z of zombies)if(z.mode==='combat'&&z.state!=='dying'&&z.type===type)n++;return n;}
function startWave(n){
 wave.num=n;wave.queue=buildWave(n);wave.phase='combat';wave.spawnT=.4;
 if(DIFFS[currentDiff].hell)sfx.hellHorn();else sfx.horn();
 const subs=T[lang].waveSubs;
 const sub=n===10&&!endless?L('lastWave'):DIFFS[currentDiff].hell?L('hellSub'):subs[n%subs.length];
 showBanner(L('waveN',n),sub,2.2,false);setWaveHUD();
}
function onWaveClear(){
 const bonus=100*wave.num;stats.score+=bonus;
 player.hp=Math.min(100,player.hp+8);setHealthHUD();
 wState.reserves[1]=Math.min(48,wState.reserves[1]+6);wState.reserves[2]=Math.min(180,wState.reserves[2]+20);setAmmoHUD();
 toast(L('tResupply'),'ammo');sfx.clear();
 if(wave.num>=10&&!endless){victory();return;}
 wave.phase='inter';wave.interT=6;wave.clearedAt=elapsed;
}
function updateWave(dt){
 if(wave.phase==='inter'){
  wave.interT-=dt;const since=elapsed-wave.clearedAt;
  if(wave.num>0&&since<1.7)setBanner(L('waveCleared'),L('points',100*wave.num),'',true);
  else setBanner(L('waveN',wave.num+1),L('getReady'),String(Math.max(1,Math.ceil(wave.interT))),false);
  $('banner').classList.add('on');bannerT=99;
  if(wave.interT<=0){$('banner').classList.remove('on');startWave(wave.num+1);}
 }else{
  if(wave.queue.length&&wave.combatAlive<22){
   wave.spawnT-=dt;
   if(wave.spawnT<=0){
    wave.spawnT=Math.max(.32,1.4-wave.num*.09);
    let idx=wave.queue.length-1;
    if(wave.queue[idx]==='soldier'&&aliveCount('soldier')>=4)idx=wave.queue.findIndex(t=>t!=='soldier');
    if(idx>=0&&wave.queue[idx]==='spitter'&&aliveCount('spitter')>=3)idx=wave.queue.findIndex(t=>t!=='spitter');
    if(idx<0)idx=wave.queue.length-1;
    const type=wave.queue.splice(idx,1)[0],p=spawnPoint();spawnZombie(type,p.x,p.z,'combat');}}
  if(!wave.queue.length&&wave.combatAlive<=0)onWaveClear();
 }
}
function showBanner(title,sub,dur,green){$('bannerTitle').textContent=title;$('bannerTitle').classList.toggle('green',!!green);
 $('bannerSub').textContent=sub;$('bannerCount').textContent='';$('banner').classList.add('on');bannerT=dur;}
function setBanner(title,sub,count,green){$('bannerTitle').textContent=title;$('bannerTitle').classList.toggle('green',!!green);
 $('bannerSub').textContent=sub;$('bannerCount').textContent=count;}

/* ---------- HUD ---------- */
function setAmmoHUD(){const i=wState.idx,w=WEAPONS[i],mag=wState.mags[i];
 $('ammoMag').textContent=isFinite(mag)?mag:'∞';
 $('ammoMag').className=!isFinite(mag)?'':mag===0?'empty':mag<=w.mag*.25?'warn':'';
 $('ammoRes').textContent=' / '+(w.infinite?'∞':wState.reserves[i]);
 $('weaponName').textContent=nm(w);$('weaponName').classList.toggle('dev',!!w.dev);
 for(let k=0;k<4;k++){$('slot'+k).classList.toggle('active',k===i);$('slot'+k).querySelector('i').textContent=WEAPONS[k].short[lang];}}
function setHealthHUD(){const hp=Math.max(0,Math.round(player.hp)),ps=player.poisonT>0;
 $('hpNum').textContent=hp;$('hpNum').classList.toggle('low',hp<30&&!ps);$('hpNum').classList.toggle('poisoned',ps);
 $('hpFill').style.width=hp+'%';$('hpFill').classList.toggle('low',hp<30&&!ps);$('hpFill').classList.toggle('poisoned',ps);}
function setWaveHUD(){$('waveNum').textContent=Math.max(1,wave.num);$('zLeft').textContent=wave.queue.length+wave.combatAlive;}
function toast(text,cls){const w=$('toasts'),d=document.createElement('div');d.className='toast'+(cls?' '+cls:'');d.textContent=text;
 w.appendChild(d);while(w.children.length>4)w.removeChild(w.firstChild);
 setTimeout(()=>{if(d.parentNode)d.parentNode.removeChild(d)},2400);}
function killfeed(name,gain,hs){const w=$('killfeed'),d=document.createElement('div');d.className='kf';
 d.innerHTML='<svg class="skull"><use href="#skull"/></svg> '+name+(hs?' <span class="hs">'+L('headshot')+'</span>':'')+' <b>+'+gain+'</b>';
 w.insertBefore(d,w.firstChild);while(w.children.length>5)w.removeChild(w.lastChild);
 setTimeout(()=>{if(d.parentNode)d.parentNode.removeChild(d)},3100);}
const radarCtx=$('radar').getContext('2d');
function drawRadar(){
 const c=radarCtx,S2=132,R=S2/2;c.clearRect(0,0,S2,S2);
 c.fillStyle='rgba(7,12,15,.88)';c.beginPath();c.arc(R,R,R,0,TAU);c.fill();
 c.strokeStyle='rgba(57,217,127,.25)';c.lineWidth=1;
 [R*.33,R*.66,R-2].forEach(r=>{c.beginPath();c.arc(R,R,r,0,TAU);c.stroke();});
 c.beginPath();c.moveTo(R,4);c.lineTo(R,S2-4);c.moveTo(4,R);c.lineTo(S2-4,R);c.strokeStyle='rgba(57,217,127,.12)';c.stroke();
 const sw=elapsed*1.4,gr=c.createLinearGradient(R,R,R+Math.cos(sw)*R,R+Math.sin(sw)*R);
 gr.addColorStop(0,'rgba(140,255,90,0)');gr.addColorStop(1,'rgba(140,255,90,.35)');
 c.strokeStyle=gr;c.lineWidth=2;c.beginPath();c.moveTo(R,R);c.lineTo(R+Math.cos(sw)*(R-3),R+Math.sin(sw)*(R-3));c.stroke();
 const cy=Math.cos(player.yaw),sy=Math.sin(player.yaw),sc=(R-6)/45;
 function plot(x,z){const dx=x-player.pos.x,dz=z-player.pos.z;let rx=(dx*cy-dz*sy)*sc,ry=(dx*sy+dz*cy)*sc;
  const l=Math.sqrt(rx*rx+ry*ry);if(l>R-6){rx*=(R-6)/l;ry*=(R-6)/l;}return[R+rx,R+ry];}
 const lm=MAPS[currentMap].landmark,cp=plot(lm.x,lm.z);
 c.fillStyle='rgba(143,163,155,.5)';c.fillRect(cp[0]-3,cp[1]-3,6,6);
 for(const p of pickupPool){if(p.life<=0)continue;const q=plot(p.x,p.z);c.fillStyle=p.kind==='med'?'#39d97f':'#ffd27d';c.fillRect(q[0]-2,q[1]-2,4,4);}
 for(const p of puddlePool){if(p.life<=0)continue;const q=plot(p.x,p.z);c.fillStyle='rgba(26,106,255,.6)';c.beginPath();c.arc(q[0],q[1],3,0,TAU);c.fill();}
 for(const zb of zombies){if(zb.state==='dying'||zb.mode!=='combat')continue;
  const q=plot(zb.group.position.x,zb.group.position.z),cr=zb.T.radar;
  c.fillStyle=cr;c.beginPath();c.arc(q[0],q[1],zb.type==='brute'||zb.type==='saw'?4:2.6,0,TAU);c.fill();
  if(zb.T.ranged){c.strokeStyle=cr;c.lineWidth=1;c.beginPath();c.arc(q[0],q[1],6,0,TAU);c.stroke();}}
 c.fillStyle='#8cff5a';c.beginPath();c.moveTo(R,R-6);c.lineTo(R-4.5,R+4);c.lineTo(R+4.5,R+4);c.closePath();c.fill();
}

/* ---------- CHEATS ---------- */
function clog(t){const w=$('cheatLog'),d=document.createElement('div');d.textContent=t;
 w.insertBefore(d,w.firstChild);while(w.children.length>5)w.removeChild(w.lastChild);}
function cheatUsed(){if(!stats.cheated){stats.cheated=true;$('cheatBadge').classList.remove('hidden');}}
function refreshTouchCheats(){const show=touchMode&&state==='playing'&&cheats.fly&&!cheatOpen;
 $('btnUp').classList.toggle('hidden',!show);$('btnDown').classList.toggle('hidden',!show);}
function setCheats(open){
 if(state!=='playing'||!S.cheats)return;
 cheatOpen=open;$('cheats').classList.toggle('hidden',!open);
 $('crosshair').style.display=(!open&&S.crosshair)?'block':'none';
 if(open){exitLock();input.trigger=false;input.ads=false;input.keys={};shake=0;}else requestLock();
 refreshTouchCheats();sfx.ui();}
function resetCheats(){
 cheats.fly=cheats.noclip=cheats.god=cheats.ammo=cheats.freeze=cheats.dev=false;cheatOpen=false;
 $('cheats').classList.add('hidden');
 ['chFly','chNoclip','chGod','chAmmo','chFreeze'].forEach(id=>{$(id).checked=false;});
 $('chDev').disabled=false;$('chDev').textContent=L('cGive');
 $('slot3').classList.add('hidden');$('cheatBadge').classList.add('hidden');$('cheatLog').innerHTML='';
 stats.cheated=false;player.vel.y=0;refreshTouchCheats();
}
function initCheatUI(){
 $('cheatBtn').addEventListener('click',()=>{if(state==='playing'&&S.cheats)setCheats(!cheatOpen);});
 $('cheatClose').addEventListener('click',()=>setCheats(false));
 [['chFly','fly','cFly'],['chNoclip','noclip','cNoclip'],['chGod','god','cGod'],['chAmmo','ammo','cAmmo'],['chFreeze','freeze','cFreeze']].forEach(([id,key,lk])=>{
  $(id).addEventListener('change',e=>{cheats[key]=e.target.checked;if(cheats[key])cheatUsed();
   if(key==='fly'&&!cheats.fly)player.vel.y=0;
   if(key==='god'&&cheats.god){player.poisonT=0;$('poisonRow').classList.remove('on');}
   clog(L(cheats[key]?'logOn':'logOff',L(lk)));sfx.cheat(cheats[key]);refreshTouchCheats();});});
 $('chDev').addEventListener('click',()=>{if(cheats.dev)return;cheats.dev=true;cheatUsed();
  $('slot3').classList.remove('hidden');$('chDev').disabled=true;$('chDev').textContent=L('cGiven');
  guns.forEach((g,i)=>g.visible=i===3);wState.idx=3;wState.switchT=0;wState.switchTo=-1;wState.reloadT=0;
  $('reloadWrap').classList.remove('on');setAmmoHUD();clog(L('logDev'));toast(L('tDev'),'dev');sfx.pickup('ammo');sfx.cheat(true);});
 $('chKill').addEventListener('click',()=>{cheatUsed();let n=0;
  for(const zb of zombies){if(zb.mode!=='combat'||zb.state==='dying')continue;
   if(zb.state==='rise'){zb.state='chase';zb.group.position.y=0;}
   _v3.set(zb.group.position.x,zb.T.pose==='biped'?1.1:.5,zb.group.position.z);
   damageZombie(zb,99999,'body',_v3,0,0,0);n++;}
  clog(L('logKill',n));sfx.devblast();});
}

/* ---------- FLOW ---------- */
function resetWorld(){
 for(let i=zombies.length-1;i>=0;i--)releaseZombie(i);
 wave.combatAlive=0;wave.queue.length=0;wave.num=0;wave.phase='inter';wave.interT=3.5;wave.clearedAt=-99;
 for(const p of pickupPool){p.life=0;p.g.visible=false;}
 for(const p of spitPool){p.life=0;p.m.visible=false;}
 for(const p of puddlePool){p.life=0;p.m.visible=false;}
 for(const d of decals){d.life=0;d.m.visible=false;}
 for(const t of tracers){t.life=0;t.l.material.opacity=0;}
 for(const c of casings){c.life=0;c.m.visible=false;}
 for(const p of popups){p.life=0;p.el.style.display='none';}
 for(const s of shockPool){s.life=0;s.sprite.visible=false;s.ring.visible=false;}
 explosionLight.intensity=0;
 for(const pool of[debris,sparks])for(let i=0;i<pool.n;i++){pool.parts[i].life=0;pool.pos[i*3+1]=-999;}
 debris.geo.attributes.position.needsUpdate=true;sparks.geo.attributes.position.needsUpdate=true;
 $('toasts').innerHTML='';$('killfeed').innerHTML='';
 $('banner').classList.remove('on');$('reloadWrap').classList.remove('on');$('poisonRow').classList.remove('on');
 stats.score=0;stats.disp=0;stats.kills=0;stats.headshots=0;stats.shots=0;stats.hits=0;stats.time=0;
 combo.count=0;combo.timer=0;
 const st=MAPS[currentMap].start;
 player.pos.set(st.x,0,st.z);player.vel.set(0,0,0);player.yaw=0;player.pitch=0;player.vy=0;player.onGround=true;
 player.hp=100;player.stamina=100;player.lastHit=99;player.bobPhase=0;player.bobAmp=0;player.landT=0;player.deadT=0;
 player.sprintActive=false;player.exhausted=false;player.sprintBlend=0;player.sprinting=false;
 player.poisonT=0;player.poisonMax=1;player.coughT=0;player.hudT=0;
 resetCheats();
 wState.idx=0;wState.mags=[12,6,30,Infinity];wState.reserves=[Infinity,18,60,Infinity];
 wState.cooldown=0;wState.reloadT=0;wState.switchT=0;wState.switchTo=-1;wState.adsT=0;wState.sprintT=0;
 wState.recoilP=0;wState.recoilZ=0;wState.bloom=0;wState.dryLatch=false;
 guns.forEach((g,i)=>g.visible=i===0);
 shake=0;dmgFlash=0;healFlash=0;hmT=0;growlT=2;hbT=0;endShown=false;victoryT=0;
 input.trigger=false;input.ads=false;input.keys={};input.joyX=0;input.joyY=0;input.joyMag=0;
 setAmmoHUD();setHealthHUD();setWaveHUD();
 $('scoreVal').textContent='0';$('comboBox').classList.remove('on');
 $('stamFill').style.width='100%';$('stamFill').classList.remove('tired');
 $('fxDamage').style.opacity=0;$('fxHeal').style.opacity=0;$('fxLow').style.opacity=0;$('fxPoison').style.opacity=0;
 applyHellVisuals();
}
function spawnDecor(){
 const types=['walker','runner','crawler','black','quad','soldier'];
 for(let i=0;i<6;i++){const a=rand(0,TAU),r=rand(9,28);let x=Math.sin(a)*r,z=Math.cos(a)*r;
  for(const c of colliders){const dx=x-c.x,dz=z-c.z,rr=c.r+1,d2=dx*dx+dz*dz;
   if(d2<rr*rr&&d2>.0001){const d=Math.sqrt(d2);x=c.x+dx/d*rr;z=c.z+dz/d*rr;}}
  const zb=spawnZombie(types[i],x,z,'wander');zb.state='chase';}
}
function setState(s){
 state=s;document.body.classList.toggle('playing',s==='playing');
 $('hud').classList.toggle('hidden',s==='menu'||s==='boot');
 $('menu').classList.toggle('hidden',s!=='menu');
 $('pause').classList.toggle('hidden',s!=='paused');
 $('end').classList.toggle('hidden',!(s==='gameover'&&endShown)&&!(s==='victory'&&endShown));
 $('touchUI').classList.toggle('hidden',!(s==='playing'&&touchMode));
 $('pauseBtn').classList.toggle('hidden',s!=='playing');
 $('cheatBtn').classList.toggle('hidden',!(s==='playing'&&S.cheats));
 $('crosshair').style.display=(s==='playing'&&!cheatOpen&&S.crosshair)?'block':'none';
 if(vmRoot)vmRoot.visible=(s==='playing'||s==='paused');
 refreshTouchCheats();
}
function requestLock(){if(touchMode)return;
 try{const p=glCanvas.requestPointerLock&&glCanvas.requestPointerLock();if(p&&p.catch)p.catch(()=>enableFallback());}catch(e){enableFallback();}
 clearTimeout(lockTimer);
 lockTimer=setTimeout(()=>{if(state==='playing'&&!locked&&!touchMode&&!fallbackLook&&!cheatOpen)enableFallback();},700);}
function enableFallback(){if(fallbackLook)return;fallbackLook=true;toast(L('tNoLock'),'ammo');}
function exitLock(){if(document.pointerLockElement){try{document.exitPointerLock()}catch(e){}}}
function startGame(d){initAudio();resumeAudio();currentDiff=d;store.set('mz_diff',d);store.set('mz_map',currentMap);
 endless=false;resetWorld();setState('playing');requestLock();sfx.ui();}
function pauseGame(){if(state!=='playing')return;
 if(cheatOpen){cheatOpen=false;$('cheats').classList.add('hidden');}
 input.trigger=false;input.ads=false;input.keys={};input.joyX=0;input.joyY=0;input.joyMag=0;exitLock();
 $('pauseStats').textContent=L('pauseStats',nm(MAPS[currentMap]),nm(DIFFS[currentDiff]),Math.max(1,wave.num),stats.score);
 setState('paused');sfx.ui();}
function resumeGame(){if(state!=='paused')return;setState('playing');requestLock();resumeAudio();sfx.ui();}
function toMenu(){exitLock();resetWorld();spawnDecor();endShown=false;setState('menu');applyI18n();sfx.ui();}
function fmtTime(t){const m=Math.floor(t/60),s=Math.floor(t%60);return m+':'+String(s).padStart(2,'0');}
function fillEndStats(){
 $('stScore').textContent=stats.score;$('stWave').textContent=Math.max(1,wave.num);
 $('stKills').textContent=stats.kills;$('stHead').textContent=stats.headshots;
 $('stAcc').textContent=(stats.shots?Math.round(stats.hits/stats.shots*100):0)+'%';$('stTime').textContent=fmtTime(stats.time);
 const rec=stats.score>best&&!stats.cheated;
 if(rec){best=stats.score;store.set('mz_best',best);}
 $('recordBadge').classList.toggle('hidden',!rec);$('cheatNote').classList.toggle('hidden',!stats.cheated);
 $('endBest').innerHTML=L('endBest',best);
}
function gameOver(){if(state!=='playing')return;
 input.trigger=false;input.ads=false;
 if(cheatOpen){cheatOpen=false;$('cheats').classList.add('hidden');}
 player.deadT=0;endShown=false;exitLock();sfx.lose();
 $('endTitle').textContent=L('died');$('endTitle').className='red';
 $('endSub').textContent=L('diedSub',nm(MAPS[currentMap]),nm(DIFFS[currentDiff]),Math.max(1,wave.num));
 $('endlessBtn').classList.add('hidden');fillEndStats();setState('gameover');}
function victory(){input.trigger=false;input.ads=false;endShown=false;victoryT=0;exitLock();sfx.win();
 $('endTitle').textContent=L('dawn');$('endTitle').className='green';
 $('endSub').textContent=L('dawnSub',nm(MAPS[currentMap]));
 $('endlessBtn').classList.remove('hidden');fillEndStats();setState('victory');}
function continueEndless(){endless=true;endShown=false;wave.phase='inter';wave.interT=5;wave.clearedAt=elapsed;setState('playing');requestLock();sfx.ui();}

/* ---------- KEYS ---------- */
function keyName(code){
 if(!code)return '—';
 const m={Space:'keySpace',ShiftLeft:'keyShift',ShiftRight:'keyShift',ControlLeft:'keyCtrl',ControlRight:'keyCtrl',
  AltLeft:'keyAlt',AltRight:'keyAlt',Enter:'keyEnter',Tab:'keyTab',Escape:'keyEsc',ArrowUp:'keyUp',ArrowDown:'keyDown',
  ArrowLeft:'keyLeft',ArrowRight:'keyRight',Backspace:'keyBack',CapsLock:'keyCaps'};
 if(m[code])return L(m[code]);
 if(code.startsWith('Key'))return code.slice(3);
 if(code.startsWith('Digit'))return code.slice(5);
 if(code.startsWith('Numpad'))return 'NUM'+code.slice(6);
 return code.toUpperCase();
}
function matchKey(action,code){
 const b=S.keys[action];if(code===b)return true;
 const pairs={ShiftLeft:'ShiftRight',ShiftRight:'ShiftLeft',ControlLeft:'ControlRight',ControlRight:'ControlLeft',AltLeft:'AltRight',AltRight:'AltLeft'};
 return pairs[b]===code;
}
function held(action){for(const k in input.keys)if(input.keys[k]&&matchKey(action,k))return true;return false;}
let captureAction=null;
function beginCapture(action){captureAction=action;refreshKeyRows();}
function finishCapture(code){
 if(!captureAction)return;
 if(code&&code!=='Escape'){
  for(const a in S.keys)if(a!==captureAction&&S.keys[a]===code)S.keys[a]=S.keys[captureAction];
  S.keys[captureAction]=code;saveS();sfx.ui();
 }
 captureAction=null;refreshKeyRows();applyI18n();
}

/* ---------- INPUT ---------- */
function initInput(){
 document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===glCanvas;
  if(!locked&&state==='playing'&&!touchMode&&!fallbackLook&&!cheatOpen)pauseGame();});
 document.addEventListener('pointerlockerror',()=>enableFallback());
 document.addEventListener('mousemove',e=>{
  if(state!=='playing'||touchMode||cheatOpen)return;if(!locked&&!fallbackLook)return;
  const s=.0023*S.sens*(1-wState.adsT*.45);
  player.yaw-=(e.movementX||0)*s;
  const dy=(e.movementY||0)*s*(S.invertY?-1:1);
  player.pitch=clamp(player.pitch-dy,-1.45,1.45);});
 document.addEventListener('mousedown',e=>{initAudio();resumeAudio();
  if(state!=='playing'||touchMode||cheatOpen)return;
  if(e.target.closest&&e.target.closest('.tbtn'))return;
  if(!locked&&!fallbackLook){requestLock();return;}
  if(e.button===0)input.trigger=true;if(e.button===2)input.ads=true;});
 document.addEventListener('mouseup',e=>{if(e.button===0){input.trigger=false;wState.dryLatch=false;}if(e.button===2)input.ads=false;});
 document.addEventListener('contextmenu',e=>e.preventDefault());
 document.addEventListener('keydown',e=>{
  if(captureAction){e.preventDefault();e.stopPropagation();finishCapture(e.code);return;}
  if(e.code==='KeyM'&&!e.repeat){toggleMute();return;}
  if(state==='menu'&&e.code==='Enter'&&!$('startBtn').disabled){$('startBtn').click();return;}
  if(state==='playing'){
   if(e.code==='KeyQ'&&!e.repeat){if(S.cheats)setCheats(!cheatOpen);return;}
   if(cheatOpen){if(e.code==='Escape')setCheats(false);return;}
   if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(e.code))e.preventDefault();
   input.keys[e.code]=true;
   if(matchKey('reload',e.code)&&!e.repeat)startReload();
   if(e.code==='Digit1')switchWeapon(0);if(e.code==='Digit2')switchWeapon(1);
   if(e.code==='Digit3')switchWeapon(2);if(e.code==='Digit4'&&cheats.dev)switchWeapon(3);
   if(e.code==='KeyP')pauseGame();
   if(e.code==='Escape'&&(fallbackLook||touchMode))pauseGame();
  }else if(state==='paused'&&e.code==='Escape')resumeGame();
 },true);
 document.addEventListener('keyup',e=>{input.keys[e.code]=false;});
 window.addEventListener('wheel',e=>{if(state==='playing'&&!touchMode&&!cheatOpen){e.preventDefault();
  const dir=e.deltaY>0?1:-1,count=cheats.dev?4:3;switchWeapon((wState.idx+dir+count)%count);}},{passive:false});
 window.addEventListener('blur',()=>{input.trigger=false;input.ads=false;input.keys={};
  if(state==='playing'&&!touchMode&&!cheatOpen)pauseGame();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='playing'&&!cheatOpen)pauseGame();});
 const jm=$('zoneMove'),jl=$('zoneLook'),jb=$('joyBase'),jn=$('joyNub');
 let moveId=null,lookId=null,ox=0,oy=0,lx=0,ly=0;
 jm.addEventListener('touchstart',e=>{e.preventDefault();initAudio();resumeAudio();if(moveId!==null)return;
  const t=e.changedTouches[0];moveId=t.identifier;ox=t.clientX;oy=t.clientY;
  jb.style.display='block';jn.style.display='block';
  jb.style.left=(ox-56)+'px';jb.style.top=(oy-56)+'px';jn.style.left=(ox-26)+'px';jn.style.top=(oy-26)+'px';},{passive:false});
 jm.addEventListener('touchmove',e=>{e.preventDefault();
  for(const t of e.changedTouches){if(t.identifier!==moveId)continue;
   let dx=t.clientX-ox,dy=t.clientY-oy;const l=Math.sqrt(dx*dx+dy*dy);
   if(l>56){dx*=56/l;dy*=56/l;}
   input.joyX=dx/56;input.joyY=-dy/56;input.joyMag=Math.min(1,l/56);
   jn.style.left=(ox+dx-26)+'px';jn.style.top=(oy+dy-26)+'px';}},{passive:false});
 function em(e){for(const t of e.changedTouches)if(t.identifier===moveId){moveId=null;input.joyX=0;input.joyY=0;input.joyMag=0;jb.style.display='none';jn.style.display='none';}}
 jm.addEventListener('touchend',em);jm.addEventListener('touchcancel',em);
 jl.addEventListener('touchstart',e=>{e.preventDefault();initAudio();resumeAudio();if(lookId!==null)return;
  const t=e.changedTouches[0];lookId=t.identifier;lx=t.clientX;ly=t.clientY;},{passive:false});
 jl.addEventListener('touchmove',e=>{e.preventDefault();
  for(const t of e.changedTouches){if(t.identifier!==lookId)continue;
   const s=.0042*S.sens*(1-wState.adsT*.45);
   player.yaw-=(t.clientX-lx)*s;
   player.pitch=clamp(player.pitch-(t.clientY-ly)*s*(S.invertY?-1:1),-1.45,1.45);
   lx=t.clientX;ly=t.clientY;}},{passive:false});
 function el(e){for(const t of e.changedTouches)if(t.identifier===lookId)lookId=null;}
 jl.addEventListener('touchend',el);jl.addEventListener('touchcancel',el);
 function bind(id,down,up){const el2=$(id);
  el2.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();initAudio();resumeAudio();down();},{passive:false});
  el2.addEventListener('touchend',e=>{e.preventDefault();if(up)up();},{passive:false});
  el2.addEventListener('touchcancel',()=>{if(up)up();});}
 bind('btnFire',()=>{input.trigger=true;},()=>{input.trigger=false;wState.dryLatch=false;});
 bind('btnReload',()=>startReload());
 bind('btnJump',()=>{input.keys[S.keys.jump]=true;setTimeout(()=>input.keys[S.keys.jump]=false,120);});
 bind('btnWpn',()=>switchWeapon((wState.idx+1)%(cheats.dev?4:3)));
 bind('btnUp',()=>{input.keys['Space']=true;},()=>{input.keys['Space']=false;});
 bind('btnDown',()=>{input.keys['KeyC']=true;},()=>{input.keys['KeyC']=false;});
}

/* ---------- UPDATE ---------- */
function updatePoison(dt){
 if(player.poisonT<=0)return;
 player.poisonT-=dt;
 if(!cheats.god){
  player.hp-=4*DIFFS[currentDiff].dmg*dt;player.lastHit=0;player.coughT-=dt;
  if(player.coughT<=0){player.coughT=1.2;sfx.poisonTick();
   _v1.copy(player.pos);_v1.y+=1.3;popup(_v1,'☣','poison');
   spawnParticles(sparks,player.pos.x,player.pos.y+1.2,player.pos.z,3,.6,.6,[0x1a6aff,0x4dd8ff],.3,2,false,1);}
  player.hudT-=dt;if(player.hudT<=0){player.hudT=.2;setHealthHUD();}
  if(player.hp<=0){player.hp=0;gameOver();return;}}
 $('poisonFill').style.width=clamp(player.poisonT/player.poisonMax*100,0,100)+'%';
 if(player.poisonT<=0){player.poisonT=0;$('poisonRow').classList.remove('on');setHealthHUD();}
}
function updatePlayer(dt){
 let ix=(input.keys['KeyD']||input.keys['ArrowRight']?1:0)-(input.keys['KeyA']||input.keys['ArrowLeft']?1:0)+input.joyX;
 let iy=(input.keys['KeyW']||input.keys['ArrowUp']?1:0)-(input.keys['KeyS']||input.keys['ArrowDown']?1:0)+input.joyY;
 const il=Math.sqrt(ix*ix+iy*iy);if(il>1){ix/=il;iy/=il;}
 const moving=il>.1;
 const shiftHeld=held('sprint')||input.joyMag>.92;
 const want=shiftHeld&&(cheats.fly||iy>.3)&&!input.ads;
 if(player.exhausted&&player.stamina>=30)player.exhausted=false;
 player.sprintActive=want&&!player.exhausted&&(player.sprintActive||player.stamina>12);
 if(player.sprintActive&&(moving||cheats.fly)){player.stamina-=(cheats.fly?10:20)*dt;
  if(player.stamina<=0){player.stamina=0;player.exhausted=true;player.sprintActive=false;}}
 else player.stamina=Math.min(100,player.stamina+16*dt);
 player.sprintBlend=lerp(player.sprintBlend,player.sprintActive?1:0,1-Math.exp(-6*dt));
 player.sprinting=player.sprintBlend>.5;
 $('stamFill').style.width=player.stamina+'%';$('stamFill').classList.toggle('tired',player.exhausted);
 if(cheats.fly){
  const spd=lerp(9,18,player.sprintBlend);
  camera.getWorldDirection(_fwd);_right.set(1,0,0).applyQuaternion(camera.quaternion);
  const up=(input.keys['Space']?1:0)-(input.keys['KeyC']?1:0),sm=1-Math.exp(-10*dt);
  player.vel.x=lerp(player.vel.x,(_fwd.x*iy+_right.x*ix)*spd,sm);
  player.vel.y=lerp(player.vel.y,(_fwd.y*iy+up)*spd,sm);
  player.vel.z=lerp(player.vel.z,(_fwd.z*iy+_right.z*ix)*spd,sm);
  player.pos.x+=player.vel.x*dt;player.pos.y+=player.vel.y*dt;player.pos.z+=player.vel.z*dt;
  player.pos.y=clamp(player.pos.y,0,60);player.pos.x=clamp(player.pos.x,-120,120);player.pos.z=clamp(player.pos.z,-120,120);
  player.onGround=false;player.vy=0;player.bobAmp=lerp(player.bobAmp,0,Math.min(1,dt*8));
  if(!cheats.noclip&&player.pos.y<2.5){
   for(const c of colliders){const dx=player.pos.x-c.x,dz=player.pos.z-c.z,rr=c.r+.45,d2=dx*dx+dz*dz;
    if(d2<rr*rr&&d2>.0001){const d=Math.sqrt(d2);player.pos.x=c.x+dx/d*rr;player.pos.z=c.z+dz/d*rr;}}
   const br=Math.sqrt(player.pos.x**2+player.pos.z**2);if(br>44){player.pos.x*=44/br;player.pos.z*=44/br;}}
 }else{
  const speed=lerp(lerp(4.9,3.2,wState.adsT),7.6,player.sprintBlend);
  const sy=Math.sin(player.yaw),cy=Math.cos(player.yaw);
  const tx=(-sy*iy+cy*ix)*speed,tz=(-cy*iy-sy*ix)*speed,sm=1-Math.exp(-12*dt);
  player.vel.x=lerp(player.vel.x,tx,sm);player.vel.z=lerp(player.vel.z,tz,sm);player.vel.y=0;
  player.pos.x+=player.vel.x*dt;player.pos.z+=player.vel.z*dt;
  if(held('jump')&&player.onGround){player.vy=5.4;player.onGround=false;sfx.jump();}
  if(!player.onGround){player.vy-=14*dt;player.pos.y+=player.vy*dt;
   if(player.pos.y<=0){player.pos.y=0;player.vy=0;player.onGround=true;player.landT=1;sfx.land();shake=Math.max(shake,.12);}}
  if(!cheats.noclip){
   const br=Math.sqrt(player.pos.x**2+player.pos.z**2);if(br>44){player.pos.x*=44/br;player.pos.z*=44/br;}
   for(const c of colliders){const dx=player.pos.x-c.x,dz=player.pos.z-c.z,rr=c.r+.45,d2=dx*dx+dz*dz;
    if(d2<rr*rr&&d2>.0001){const d=Math.sqrt(d2);player.pos.x=c.x+dx/d*rr;player.pos.z=c.z+dz/d*rr;}}
   for(const zb of zombies){if(zb.state==='dying'||zb.state==='rise'||zb.mode!=='combat')continue;
    const dx=player.pos.x-zb.group.position.x,dz=player.pos.z-zb.group.position.z,rr=zb.T.r+.4,d2=dx*dx+dz*dz;
    if(d2<rr*rr&&d2>.0001){const d=Math.sqrt(d2);player.pos.x=zb.group.position.x+dx/d*rr;player.pos.z=zb.group.position.z+dz/d*rr;}}}
  const spd=Math.sqrt(player.vel.x**2+player.vel.z**2);
  const ta=moving&&player.onGround?clamp(spd/7.6,0,1)*(1-player.sprintBlend*.2):0;
  player.bobAmp=lerp(player.bobAmp,ta,Math.min(1,dt*8));
  if(moving&&player.onGround){const prev=player.bobPhase;player.bobPhase+=dt*lerp(7.5,9.5,player.sprintBlend);
   if(Math.floor(prev/Math.PI)!==Math.floor(player.bobPhase/Math.PI)){player.stepAcc++;sfx.step(player.stepAcc%2===0);}}
 }
 player.landT=Math.max(0,player.landT-dt*5);player.lastHit+=dt;
 if(player.lastHit>6&&player.hp<100&&player.poisonT<=0){player.hp=Math.min(100,player.hp+DIFFS[currentDiff].regen*dt);setHealthHUD();}
 updatePoison(dt);
 if(player.hp<30&&!cheats.god){hbT-=dt;if(hbT<=0){hbT=.85+player.hp/60;sfx.heartbeat();}}
 growlT-=dt;
 if(growlT<=0){growlT=rand(1.4,3.2);
  const alive=zombies.filter(z=>z.mode==='combat'&&z.state==='chase');
  if(alive.length){const zb=alive[randi(0,alive.length-1)],pv=zombiePanVol(zb);if(pv.vol>.03)sfx.growl(pv.pan,pv.vol);}}
 if(sawGain&&actx){
  let near=99;for(const zb of zombies)if(zb.type==='saw'&&zb.state!=='dying'&&zb.mode==='combat'){const d=zombiePanVol(zb).dist;if(d<near)near=d;}
  sawGain.gain.setTargetAtTime(muted?0:clamp(1-near/15,0,1)*.1,actx.currentTime,.15);
  if(sawOsc)sawOsc.frequency.setTargetAtTime(82+Math.sin(elapsed*7)*10,actx.currentTime,.1);}
 if(A.sawTex)A.sawTex.offset.x=(A.sawTex.offset.x+dt*5)%1;
}
function composeCamera(dt){
 const bobY=Math.sin(player.bobPhase*2)*.035*player.bobAmp*(1-wState.adsT*.8);
 shake=Math.max(0,shake-dt*2.6);
 const shx=(Math.random()-.5)*shake*.09,shy=(Math.random()-.5)*shake*.09;
 const pw=player.poisonT>0?Math.sin(elapsed*3.2)*.012:0;
 camera.position.set(player.pos.x+shx,player.pos.y+1.62+bobY-player.landT*.13+shy+pw,player.pos.z);
 camera.rotation.y=player.yaw;camera.rotation.x=player.pitch+wState.recoilP;
 const st=player.vel.x*Math.cos(player.yaw)-player.vel.z*Math.sin(player.yaw);
 camera.rotation.z=(Math.random()-.5)*shake*.05-clamp(st,-8,8)*-.0025+pw*.8;
 const fov=lerp(75,50,wState.adsT)+player.sprintBlend*4;
 if(Math.abs(camera.fov-fov)>.02){camera.fov=fov;camera.updateProjectionMatrix();}
}
function updateWeapons(dt){
 const w=WEAPONS[wState.idx];
 wState.cooldown-=dt;
 wState.recoilP=lerp(wState.recoilP,0,1-Math.exp(-11*dt));
 wState.recoilZ=lerp(wState.recoilZ,0,1-Math.exp(-10*dt));
 wState.bloom=Math.max(0,wState.bloom-dt*.06);
 if(wState.reloadT>0){wState.reloadT-=dt;$('reloadFill').style.width=(100*(1-wState.reloadT/wState.reloadDur))+'%';if(wState.reloadT<=0)finishReload();}
 if(wState.switchT>0){wState.switchT-=dt;
  if(wState.switchTo>=0&&wState.switchT<=.16){guns[wState.idx].visible=false;wState.idx=wState.switchTo;wState.switchTo=-1;guns[wState.idx].visible=true;setAmmoHUD();}}
 wState.adsT=lerp(wState.adsT,input.ads&&wState.reloadT<=0&&!player.sprinting?1:0,Math.min(1,dt*10));
 wState.sprintT=lerp(wState.sprintT,input.trigger||wState.reloadT>0?0:player.sprintBlend,Math.min(1,dt*8));
 if(input.trigger)tryFire();
 if(wState.flashT>0){wState.flashT-=dt;if(wState.flashT<=0)flashSprite.material.opacity=0;}
 muzzleLight.intensity=Math.max(0,muzzleLight.intensity-dt*40);
 const i=wState.idx,hip=HIP[i],ads=ADS[i],a=wState.adsT;
 const dyaw=player.yaw-wState.prevYaw,dp=player.pitch-wState.prevPitch;
 wState.prevYaw=player.yaw;wState.prevPitch=player.pitch;
 wState.swayX=lerp(wState.swayX,clamp(dyaw*.5,-.03,.03),Math.min(1,dt*8));
 wState.swayY=lerp(wState.swayY,clamp(dp*.5,-.03,.03),Math.min(1,dt*8));
 const bx=Math.cos(player.bobPhase)*.014*player.bobAmp*(1-a*.85),by=Math.sin(player.bobPhase*2)*.012*player.bobAmp*(1-a*.85);
 let dip=0,sw=0;
 if(wState.reloadT>0){const p=1-wState.reloadT/wState.reloadDur;dip=Math.sin(p*Math.PI)*.14;}
 if(wState.switchT>0){const p=wState.switchT/.32;sw=Math.sin(p*Math.PI)*.22;}
 vmRoot.position.set(lerp(hip.x,ads.x,a)+bx+wState.swayX,lerp(hip.y,ads.y,a)+by+wState.swayY-dip-sw-wState.sprintT*.05,lerp(hip.z,ads.z,a)+wState.recoilZ);
 vmRoot.rotation.set(wState.recoilZ*2.2-dip*2.4-sw*1.6-wState.sprintT*.12,wState.sprintT*.35+wState.swayX*2,wState.sprintT*.3);
 if(i===3&&devCore){devCore.material.color.setHSL((elapsed*.6)%1,1,.6);devWire.material.opacity=.3+.2*Math.sin(elapsed*20);
  vmRoot.position.x+=(Math.random()-.5)*.005;vmRoot.position.y+=(Math.random()-.5)*.004;}
 const sp=(lerp(w.spread,w.adsSpread,a)+wState.bloom+(player.sprinting?.02:0))*900+5;
 $('crosshair').style.setProperty('--sp',sp.toFixed(1)+'px');
 if(hmT>0){hmT-=dt;$('hitmarker').style.opacity=clamp(hmT/.12,0,1);$('hitmarker').classList.toggle('kill',hmKill);}else $('hitmarker').style.opacity=0;
 setAmmoHint();
}
let lastHint=null;
function setAmmoHint(){
 const show=wState.mags[wState.idx]===0&&(wState.reserves[wState.idx]>0||cheats.ammo)&&wState.reloadT<=0&&state==='playing'&&!cheatOpen;
 if(show!==lastHint){lastHint=show;$('hintR').classList.toggle('on',show);}
 if(show)$('hintR').textContent=touchMode?L('reloadHintTouch'):L('reloadHint',keyName(S.keys.reload));
}
function updateFX(dt){
 dmgFlash=Math.max(0,dmgFlash-dt*1.6);healFlash=Math.max(0,healFlash-dt*1.8);
 $('fxDamage').style.opacity=dmgFlash;$('fxHeal').style.opacity=healFlash*.8;
 $('fxLow').style.opacity=player.hp<35&&state==='playing'&&!cheats.god?(.22+.14*Math.sin(elapsed*5))*(1-player.hp/35):0;
 $('fxPoison').style.opacity=player.poisonT>0?.3+.12*Math.sin(elapsed*4):0;
 if(bannerT>0&&bannerT<90){bannerT-=dt;if(bannerT<=0)$('banner').classList.remove('on');}
 stats.disp=lerp(stats.disp,stats.score,Math.min(1,dt*8));
 const sd=Math.round(stats.disp);if($('scoreVal').textContent!=String(sd))$('scoreVal').textContent=sd;
 if(combo.timer>0){combo.timer-=dt;if(combo.timer<=0)combo.count=0;}
 const cb=$('comboBox');
 if(combo.count>=2){cb.classList.add('on');$('comboMult').textContent=L('combo',combo.count,(1+Math.min(combo.count-1,15)*.1).toFixed(1));
  $('comboBar').style.width=(combo.timer/3*100)+'%';}else cb.classList.remove('on');
 camera.updateMatrixWorld();
 const W=window.innerWidth,H=window.innerHeight;
 for(const p of popups){if(p.life<=0)continue;p.life-=dt;p.rise+=dt*55;
  if(p.life<=0){p.el.style.display='none';continue;}
  _v1.copy(p.world).project(camera);
  if(_v1.z>1){p.el.style.display='none';p.life=0;continue;}
  const x=(_v1.x*.5+.5)*W,y=(-_v1.y*.5+.5)*H-p.rise;
  p.el.style.transform='translate(-50%,-100%) translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)';
  p.el.style.opacity=clamp(p.life/.3,0,1);}
 for(const t of tracers){if(t.life>0){t.life-=dt;t.l.material.opacity=Math.max(0,t.life/.06)*.8;}}
 for(const c of casings){if(c.life<=0)continue;c.life-=dt;if(c.life<=0){c.m.visible=false;continue;}
  c.vy-=12*dt;c.m.position.x+=c.vx*dt;c.m.position.y+=c.vy*dt;c.m.position.z+=c.vz*dt;
  if(c.m.position.y<.025){c.m.position.y=.025;c.vy*=-.35;c.vx*=.6;c.vz*=.6;}
  c.m.rotation.x+=c.rx*dt;c.m.rotation.y+=c.ry*dt;}
 for(const d of decals){if(d.life<=0)continue;d.life-=dt;if(d.life<=0){d.m.visible=false;continue;}if(d.life<5)d.m.material.opacity=.55*d.life/5;}
 for(const s of shockPool){if(s.life<=0)continue;s.life-=dt;if(s.life<=0){s.sprite.visible=false;s.ring.visible=false;continue;}
  const k=1-s.life/.38,sc=2+k*9;s.sprite.scale.set(sc,sc,1);s.sprite.material.opacity=(1-k)*.9;
  const rs=1+k*8;s.ring.scale.set(rs,rs,1);s.ring.material.opacity=(1-k)*.6;}
 explosionLight.intensity=Math.max(0,explosionLight.intensity-dt*30);
}
function updateAmbient(dt){
 const t=elapsed,hell=!!DIFFS[currentDiff].hell,pm=S.post?1:.25;
 const mp=mistPts.geometry.attributes.position.array;
 for(let i=0;i<90;i++){mp[i*3]=mistBase[i*3]+Math.sin(t*.07+i*1.7)*2.2;mp[i*3+1]=mistBase[i*3+1]+Math.sin(t*.11+i)*.3;mp[i*3+2]=mistBase[i*3+2]+Math.cos(t*.05+i*2.3)*2.2;}
 mistPts.geometry.attributes.position.needsUpdate=true;
 const ap=ashPts.geometry.attributes.position.array;
 for(let i=0;i<140;i++){ap[i*3+1]-=ashVel[i]*dt*(hell?1.6:1);ap[i*3]+=Math.sin(t*.6+i)*.12*dt;if(ap[i*3+1]<0)ap[i*3+1]=14;}
 ashPts.geometry.attributes.position.needsUpdate=true;
 const fp=flyPts.geometry.attributes.position.array;
 for(let i=0;i<36;i++){fp[i*3]=flyBase[i*3]+Math.sin(t*.5+i*2.1)*1.4;fp[i*3+1]=flyBase[i*3+1]+Math.sin(t*.9+i)*.5;fp[i*3+2]=flyBase[i*3+2]+Math.cos(t*.4+i*1.3)*1.4;}
 flyPts.geometry.attributes.position.needsUpdate=true;
 flyPts.material.opacity=(.55+.35*Math.sin(t*2.2))*pm;
 starMat.opacity=(hell?.4:.65)+.2*Math.sin(t*.8);
 moonGlow.material.opacity=((hell?.62:.45)+(hell?.12:.08)*Math.sin(t*.5))*pm;
 halo.material.opacity=.16*pm;
 for(const l of lanterns){const f=1+Math.sin(t*13+l.seed)*.13+Math.sin(t*31+l.seed*2)*.07;
  l.light.intensity=l.base*f;if(l.glow)l.glow.material.opacity=l.glowBase*(.85+.25*f)*pm;}
 for(let i=0;i<godrays.length;i++)godrays[i].material.opacity=(hell?.05:.03)+.012*Math.sin(t*.3+i*2);
}
function updateMenuCam(){const a=.35+elapsed*.055;
 camera.position.set(Math.sin(a)*26,6+Math.sin(elapsed*.23)*1.4,Math.cos(a)*26);camera.lookAt(0,2.6,-14);
 if(Math.abs(camera.fov-68)>.02){camera.fov=68;camera.updateProjectionMatrix();}}
function updateDeathCam(dt){player.deadT+=dt;const k=easeOut(Math.min(1,player.deadT/1.2));
 camera.position.set(player.pos.x,lerp(player.pos.y+1.62,.42,k),player.pos.z);
 camera.rotation.y=player.yaw;camera.rotation.x=lerp(player.pitch,.06,k);camera.rotation.z=k*.55;
 $('fxDamage').style.opacity=Math.min(.85,.4+k*.45);$('fxPoison').style.opacity=0;
 if(player.deadT>1.25&&!endShown){endShown=true;$('end').classList.remove('hidden');}}
function updateVictoryCam(dt){victoryT+=dt;const k=Math.min(1,victoryT/2);
 const ty=Math.atan2(-(-95-player.pos.x),-(-170-player.pos.z));
 let dy=ty-player.yaw;while(dy>Math.PI)dy-=TAU;while(dy<-Math.PI)dy+=TAU;
 player.yaw+=dy*dt*1.2;player.pitch=lerp(player.pitch,.48,dt*1.2);
 camera.position.set(player.pos.x,player.pos.y+1.62+k*.3,player.pos.z);
 camera.rotation.y=player.yaw;camera.rotation.x=player.pitch;camera.rotation.z=0;
 if(victoryT>1.35&&!endShown){endShown=true;$('end').classList.remove('hidden');}}

/* ---------- LOOP ---------- */
let lastT=performance.now();
function loop(now){
 requestAnimationFrame(loop);
 let dt=(now-lastT)/1000;lastT=now;if(dt>0.05)dt=0.05;elapsed+=dt;
 fpsFrames++;fpsTime+=dt;
 if(fpsTime>=.5){fpsNow=Math.round(fpsFrames/fpsTime);fpsFrames=0;fpsTime=0;
  const f=$('fpsVal');f.textContent=fpsNow;f.className=fpsNow>=50?'':fpsNow>=30?'mid':'bad';}
 updateAmbient(dt);
 if(state==='menu'||state==='boot'){
  updateMenuCam();
  for(let i=zombies.length-1;i>=0;i--)if(updateZombie(zombies[i],dt))releaseZombie(i);
  updatePool(debris,dt,false);updatePool(sparks,dt,true);
  if(sawGain&&actx)sawGain.gain.setTargetAtTime(0,actx.currentTime,.2);
 }else if(state==='playing'){
  if(!cheatOpen){
   stats.time+=dt;updatePlayer(dt);updateWave(dt);
   for(let i=zombies.length-1;i>=0;i--)if(updateZombie(zombies[i],dt))releaseZombie(i);
   updateProjectiles(dt);updatePickups(dt);updateWeapons(dt);composeCamera(dt);
   updatePool(debris,dt,false);updatePool(sparks,dt,true);updateFX(dt);drawRadar();
  }else composeCamera(0);
 }else if(state==='paused'){composeCamera(0);if(sawGain&&actx)sawGain.gain.setTargetAtTime(0,actx.currentTime,.2);}
 else if(state==='gameover'){
  for(let i=zombies.length-1;i>=0;i--){const zb=zombies[i];
   if(zb.state!=='dying'&&zb.mode==='combat'){zb.mode='wander';zb.wx=zb.group.position.x+rand(-6,6);zb.wz=zb.group.position.z+rand(-6,6);}
   if(updateZombie(zb,dt))releaseZombie(i);}
  updateDeathCam(dt);updatePool(debris,dt,false);updatePool(sparks,dt,true);dmgFlash=0;healFlash=0;
  for(const t of tracers){if(t.life>0){t.life-=dt;t.l.material.opacity=Math.max(0,t.life/.06)*.8;}}
  for(const s of shockPool){if(s.life>0){s.life-=dt;if(s.life<=0){s.sprite.visible=false;s.ring.visible=false;}}}
  explosionLight.intensity=Math.max(0,explosionLight.intensity-dt*30);
  if(sawGain&&actx)sawGain.gain.setTargetAtTime(0,actx.currentTime,.2);
 }else if(state==='victory'){
  updateVictoryCam(dt);updatePool(debris,dt,false);updatePool(sparks,dt,true);
  if(sawGain&&actx)sawGain.gain.setTargetAtTime(0,actx.currentTime,.2);}
 renderer.render(scene,camera);
}

/* ---------- I18N APPLY ---------- */
function txt(id,key,...a){const e=$(id);if(e)e.textContent=L(key,...a);}
function html(id,key,...a){const e=$(id);if(e)e.innerHTML=L(key,...a);}
function refreshKeyRows(){
 const wrap=$('keyRows');wrap.innerHTML='';
 [['reload','keyReload'],['jump','keyJump'],['sprint','keySprint']].forEach(([a,lk])=>{
  const row=document.createElement('div');row.className='keyRow';
  const n=document.createElement('span');n.className='kName';n.textContent=L(lk);
  const b=document.createElement('button');b.className='keyBtn'+(captureAction===a?' listening':'');
  b.textContent=captureAction===a?L('pressKey'):keyName(S.keys[a]);
  b.addEventListener('click',()=>{initAudio();resumeAudio();beginCapture(a);});
  row.appendChild(n);row.appendChild(b);wrap.appendChild(row);});
}
function refreshHelpKeys(){
 const w=$('helpKeys');w.innerHTML='';
 const rows=[['W A S D','kMove'],['MOUSE','kLook'],['LMB','kFire'],['RMB','kAim'],
  [keyName(S.keys.reload),'kReload'],[keyName(S.keys.sprint),'kSprint'],[keyName(S.keys.jump),'kJump'],['1–3','kWeapons'],['ESC','kPause'],['M','kMute']];
 rows.forEach(([k,lk])=>{const d=document.createElement('div');d.className='krow';
  const kb=document.createElement('kbd');kb.textContent=k==='MOUSE'?(lang==='ru'?'МЫШЬ':'MOUSE'):k==='LMB'?(lang==='ru'?'ЛКМ':'LMB'):k==='RMB'?(lang==='ru'?'ПКМ':'RMB'):k;
  const s=document.createElement('span');s.textContent=L(lk);d.appendChild(kb);d.appendChild(s);w.appendChild(d);});
}
function applyI18n(){
 document.documentElement.lang=lang;
 document.title=lang==='ru'?'ProjectZ':'ProjectZ';
 txt('mEyebrow','eyebrow');txt('mTitleA','titleA');txt('mTitleB','titleB');html('mTagline','tagline');
 txt('mSecMap','secMap');txt('mSecDiff','secDiff');html('bestLine','best',best);txt('mHint','menuHint');
 $('startBtn').textContent=$('startBtn').disabled?L('loading'):L('start');
 const tabs=document.querySelectorAll('#tabBar .tab');
 ['tabHelp','tabGfx','tabSnd','tabCtl','tabGp'].forEach((k,i)=>{tabs[i].querySelector('span').textContent=L(k);});
 txt('hControls','hControls');txt('hBestiary','hBestiary');txt('hArsenal','hArsenal');
 refreshHelpKeys();
 const bst=$('bestiary');bst.innerHTML='';
 Object.keys(ZTYPES).forEach(k=>{const z=ZTYPES[k];const d=document.createElement('div');d.className='brow';
  d.innerHTML='<span class="bdot" style="color:'+z.radar+';background:'+z.radar+'"></span><span class="bname">'+nm(z).toUpperCase()+'</span><span class="bdesc">'+z.desc[lang]+'</span>';
  bst.appendChild(d);});
 const ars=$('arsenal');ars.innerHTML='';
 WEAPONS.slice(0,3).forEach((w,i)=>{const d=document.createElement('div');d.className='arow';
  d.innerHTML='<span class="bname">'+nm(w)+'</span><span class="bdesc">'+w.desc[lang]+'</span><kbd>'+(i+1)+'</kbd>';ars.appendChild(d);});
 txt('gFpsLabel','gFps');txt('gScaleL','gScale');txt('gScaleH','gScaleH');
 txt('gShadowsL','gShadows');txt('gShadowsH','gShadowsH');txt('gPostL','gPost');txt('gPostH','gPostH');
 txt('gViewL','gView');txt('gViewH','gViewH');txt('gReset','reset');
 const pr=$('presets');pr.innerHTML='';
 [['presetLow','presetLowS',{renderScale:.5,shadows:false,post:false,viewDist:40}],
  ['presetBal','presetBalS',{renderScale:.75,shadows:true,post:true,viewDist:60}],
  ['presetHigh','presetHighS',{renderScale:1,shadows:true,post:true,viewDist:85}]].forEach(([a,b,vals])=>{
  const btn=document.createElement('button');btn.className='presetBtn';btn.innerHTML=L(a)+'<small>'+L(b)+'</small>';
  btn.addEventListener('click',()=>{Object.assign(S,vals);saveS();syncSettingsUI();applyGraphics(true);sfx.ui();});
  pr.appendChild(btn);});
 txt('sMasterL','sMaster');txt('sMasterH','sMasterH');txt('sShotsL','sShots');txt('sShotsH','sShotsH');
 txt('sZL','sZ');txt('sZH','sZH');txt('sTest','sTest');txt('sReset','reset');
 txt('cSensL','cSens');txt('cSensH','cSensH');txt('cInvertL','cInvert');txt('cInvertH','cInvertH');
 txt('cBindsTitle','cBinds');txt('cBindH','cBindH');txt('cKeysReset','resetKeys');txt('cReset','reset');
 refreshKeyRows();
 txt('gpDmgL','gpDmg');txt('gpDmgH','gpDmgH');txt('gpCrossL','gpCross');txt('gpCrossH','gpCrossH');
 txt('gpHudL','gpHud');txt('gpHudH','gpHudH');txt('gpLangL','gpLang');txt('gpAdv','gpAdv');
 txt('gpCheatsL','gpCheats');txt('gpCheatsH','gpCheatsH');txt('gpReset','reset');txt('allReset','resetAll');
 document.querySelectorAll('#langSeg button').forEach(b=>b.classList.toggle('on',b.dataset.lang===lang));
 $('langBtn').textContent=lang.toUpperCase();
 txt('lblWave','wave');txt('lblScore','score');txt('lblHealth','health');txt('lblReload','reload');txt('lblPoison','poison');
 txt('hellBadge','hellBadge');txt('cheatBadge','cheatBadge');
 txt('tPause','pause');txt('tFire','tFireL');html('tWpn','tWpn');
 $('muteLabel').textContent=L(muted?'soundOff':'sound');
 txt('pTitle','pause');txt('pSensL','sens');txt('pVolL','volume');
 txt('resumeBtn','resume');txt('restartBtnP','restart');txt('menuBtnP','toMenu');
 $('pauseKeys').textContent=L('pauseKeys',keyName(S.keys.reload),keyName(S.keys.sprint),keyName(S.keys.jump));
 if(state==='paused')$('pauseStats').textContent=L('pauseStats',nm(MAPS[currentMap]),nm(DIFFS[currentDiff]),Math.max(1,wave.num),stats.score);
 txt('stScoreL','stScore');txt('stWaveL','stWave');txt('stKillsL','stKills');txt('stHeadL','stHead');txt('stAccL','stAcc');txt('stTimeL','stTime');
 txt('recordBadge','record');txt('cheatNote','cheatNote');html('endBest','endBest',best);
 txt('againBtn','again');txt('endlessBtn','endless');txt('menuBtnE','toMenu');
 if(state==='gameover'){$('endTitle').textContent=L('died');$('endSub').textContent=L('diedSub',nm(MAPS[currentMap]),nm(DIFFS[currentDiff]),Math.max(1,wave.num));}
 if(state==='victory'){$('endTitle').textContent=L('dawn');$('endSub').textContent=L('dawnSub',nm(MAPS[currentMap]));}
 txt('cTitle','cTitle');txt('cSub','cSub');
 txt('cFly','cFly');txt('cFlyH','cFlyH');txt('cNoclip','cNoclip');txt('cNoclipH','cNoclipH');
 txt('cGod','cGod');txt('cGodH','cGodH');txt('cAmmo','cAmmo');txt('cAmmoH','cAmmoH');txt('cFreeze','cFreeze');txt('cFreezeH','cFreezeH');
 $('chDev').textContent=cheats.dev?L('cGiven'):L('cGive');txt('chKill','cKill');
 txt('fatalTitle','fatalTitle');txt('fatalBtn','fatalBtn');
 if($('fatalMsg').textContent==='')$('fatalMsg').textContent=L('fatalMsg');
 $('mapLabel').textContent=nm(MAPS[currentMap]);
 buildMapCards();buildDiffCards();setAmmoHUD();lastHint=null;setAmmoHint();
}
function buildMapCards(){
 const w=$('mapCards');w.innerHTML='';
 Object.keys(MAPS).forEach(k=>{const m=MAPS[k];
  const b=document.createElement('button');b.className='mapCard'+(k===currentMap?' sel':'');b.dataset.map=k;
  b.innerHTML='<svg viewBox="0 0 34 34">'+m.icon+'</svg><div><div class="mname">'+nm(m)+'</div><div class="mdesc">'+m.desc[lang]+'</div></div>';
  b.addEventListener('click',()=>{initAudio();resumeAudio();
   if(k===currentMap&&envGroup)return;
   for(let i=zombies.length-1;i>=0;i--)releaseZombie(i);
   buildMap(k);store.set('mz_map',currentMap);buildMapCards();
   if(state==='menu')spawnDecor();sfx.ui();});
  w.appendChild(b);});
}
function buildDiffCards(){
 const w=$('diffCards');w.innerHTML='';
 Object.keys(DIFFS).forEach(k=>{const d=DIFFS[k];
  const b=document.createElement('button');b.className='diff'+(d.hell?' hell':'')+(k===currentDiff?' sel':'');
  b.innerHTML='<div class="dname">'+nm(d)+'</div><div class="ddesc">'+d.desc[lang]+'</div><div class="dmod">'+d.mod[lang]+'</div>';
  b.addEventListener('click',()=>{initAudio();resumeAudio();currentDiff=k;store.set('mz_diff',k);
   buildDiffCards();applyHellVisuals();
   if(state==='menu'){for(let i=zombies.length-1;i>=0;i--)releaseZombie(i);spawnDecor();}
   sfx.ui();});
  w.appendChild(b);});
}

/* ---------- SETTINGS UI ---------- */
function syncSettingsUI(){
 $('gScale').value=Math.round(S.renderScale*100);$('gScaleO').textContent=Math.round(S.renderScale*100)+'%';
 $('gShadows').checked=S.shadows;$('gPost').checked=S.post;
 $('gView').value=S.viewDist;$('gViewO').textContent=S.viewDist+(lang==='ru'?' м':' m');
 $('sMaster').value=Math.round(S.volMaster*100);$('sMasterO').textContent=Math.round(S.volMaster*100)+'%';
 $('sShots').value=Math.round(S.volShots*100);$('sShotsO').textContent=Math.round(S.volShots*100)+'%';
 $('sZ').value=Math.round(S.volZ*100);$('sZO').textContent=Math.round(S.volZ*100)+'%';
 $('cSens').value=S.sens;$('cSensO').textContent=S.sens.toFixed(2);$('cInvert').checked=S.invertY;
 $('gpDmg').checked=S.dmgNumbers;$('gpCross').checked=S.crosshair;
 $('gpHud').value=Math.round(S.hudScale*100);$('gpHudO').textContent=Math.round(S.hudScale*100)+'%';
 $('gpCheats').checked=S.cheats;
 $('sensRange').value=S.sens;$('sensVal').textContent=S.sens.toFixed(2);
 $('volRange').value=Math.round(S.volMaster*100);$('volVal').textContent=Math.round(S.volMaster*100)+'%';
 document.documentElement.style.setProperty('--hud',S.hudScale);
}
function applyHudSettings(){
 document.documentElement.style.setProperty('--hud',S.hudScale);
 $('crosshair').style.display=(state==='playing'&&!cheatOpen&&S.crosshair)?'block':'none';
 $('cheatBtn').classList.toggle('hidden',!(state==='playing'&&S.cheats));
}
function initSettingsUI(){
 document.querySelectorAll('#tabBar .tab').forEach(t=>{
  t.addEventListener('click',()=>{
   document.querySelectorAll('#tabBar .tab').forEach(x=>x.classList.remove('active'));
   document.querySelectorAll('.tabPane').forEach(x=>x.classList.remove('active'));
   t.classList.add('active');$('tab-'+t.dataset.tab).classList.add('active');
   initAudio();resumeAudio();sfx.ui();});});
 $('gScale').addEventListener('input',e=>{S.renderScale=parseInt(e.target.value)/100;$('gScaleO').textContent=e.target.value+'%';saveS();applyGraphics(false);});
 $('gShadows').addEventListener('change',e=>{S.shadows=e.target.checked;saveS();applyGraphics(true);sfx.ui();});
 $('gPost').addEventListener('change',e=>{S.post=e.target.checked;saveS();applyGraphics(false);sfx.ui();});
 $('gView').addEventListener('input',e=>{S.viewDist=parseInt(e.target.value);$('gViewO').textContent=S.viewDist+(lang==='ru'?' м':' m');saveS();applyFog();});
 $('gReset').addEventListener('click',()=>{S.renderScale=DEF.renderScale;S.shadows=DEF.shadows;S.post=DEF.post;S.viewDist=DEF.viewDist;
  saveS();syncSettingsUI();applyGraphics(true);sfx.ui();});
 $('sMaster').addEventListener('input',e=>{S.volMaster=parseInt(e.target.value)/100;$('sMasterO').textContent=e.target.value+'%';
  $('volRange').value=e.target.value;$('volVal').textContent=e.target.value+'%';saveS();applyAudioSettings();});
 $('sShots').addEventListener('input',e=>{S.volShots=parseInt(e.target.value)/100;$('sShotsO').textContent=e.target.value+'%';saveS();applyAudioSettings();});
 $('sZ').addEventListener('input',e=>{S.volZ=parseInt(e.target.value)/100;$('sZO').textContent=e.target.value+'%';saveS();applyAudioSettings();});
 $('sTest').addEventListener('click',()=>{initAudio();resumeAudio();sfx.shoot(0);setTimeout(()=>sfx.growl(0,1),260);toast(L('testSound'),'');});
 $('sReset').addEventListener('click',()=>{S.volMaster=DEF.volMaster;S.volShots=DEF.volShots;S.volZ=DEF.volZ;saveS();syncSettingsUI();applyAudioSettings();sfx.ui();});
 $('cSens').addEventListener('input',e=>{S.sens=parseFloat(e.target.value);$('cSensO').textContent=S.sens.toFixed(2);
  $('sensRange').value=S.sens;$('sensVal').textContent=S.sens.toFixed(2);saveS();});
 $('cInvert').addEventListener('change',e=>{S.invertY=e.target.checked;saveS();sfx.ui();});
 $('cKeysReset').addEventListener('click',()=>{S.keys=Object.assign({},DEF.keys);saveS();refreshKeyRows();applyI18n();sfx.ui();});
 $('cReset').addEventListener('click',()=>{S.sens=DEF.sens;S.invertY=DEF.invertY;S.keys=Object.assign({},DEF.keys);saveS();syncSettingsUI();applyI18n();sfx.ui();});
 $('gpDmg').addEventListener('change',e=>{S.dmgNumbers=e.target.checked;saveS();sfx.ui();});
 $('gpCross').addEventListener('change',e=>{S.crosshair=e.target.checked;saveS();applyHudSettings();sfx.ui();});
 $('gpHud').addEventListener('input',e=>{S.hudScale=parseInt(e.target.value)/100;$('gpHudO').textContent=e.target.value+'%';saveS();applyHudSettings();});
 $('gpCheats').addEventListener('change',e=>{S.cheats=e.target.checked;saveS();
  if(!S.cheats&&cheatOpen)setCheats(false);
  if(!S.cheats){cheatOpen=false;$('cheats').classList.add('hidden');}
  applyHudSettings();sfx.cheat(S.cheats);});
 $('gpReset').addEventListener('click',()=>{S.dmgNumbers=DEF.dmgNumbers;S.crosshair=DEF.crosshair;S.hudScale=DEF.hudScale;S.cheats=DEF.cheats;
  saveS();syncSettingsUI();applyHudSettings();sfx.ui();});
 $('allReset').addEventListener('click',()=>{const l=S.lang;S=Object.assign({},DEF,{lang:l});S.keys=Object.assign({},DEF.keys);
  saveS();syncSettingsUI();applyGraphics(true);applyAudioSettings();applyHudSettings();applyI18n();sfx.ui();});
 document.querySelectorAll('#langSeg button').forEach(b=>b.addEventListener('click',()=>setLang(b.dataset.lang)));
 $('langBtn').addEventListener('click',()=>setLang(lang==='ru'?'en':'ru'));
 $('sensRange').addEventListener('input',e=>{S.sens=parseFloat(e.target.value);$('sensVal').textContent=S.sens.toFixed(2);
  $('cSens').value=S.sens;$('cSensO').textContent=S.sens.toFixed(2);saveS();});
 $('volRange').addEventListener('input',e=>{S.volMaster=parseInt(e.target.value)/100;$('volVal').textContent=e.target.value+'%';
  $('sMaster').value=e.target.value;$('sMasterO').textContent=e.target.value+'%';saveS();applyAudioSettings();});
}
function setLang(l){
 if(l===lang)return;lang=l;S.lang=l;saveS();
 captureAction=null;applyI18n();syncSettingsUI();
 if(state==='menu'){buildMapCards();buildDiffCards();}
 sfx.ui();
}

/* ---------- UI ---------- */
function initUI(){
 touchMode=(navigator.maxTouchPoints>0)&&window.matchMedia('(pointer:coarse)').matches;
 document.body.classList.toggle('touch',touchMode);
 $('startBtn').addEventListener('click',()=>startGame(currentDiff));
 $('resumeBtn').addEventListener('click',resumeGame);
 $('restartBtnP').addEventListener('click',()=>startGame(currentDiff));
 $('menuBtnP').addEventListener('click',toMenu);
 $('againBtn').addEventListener('click',()=>startGame(currentDiff));
 $('menuBtnE').addEventListener('click',toMenu);
 $('endlessBtn').addEventListener('click',continueEndless);
 $('pauseBtn').addEventListener('click',()=>{if(state==='playing')pauseGame();});
 $('muteBtn').addEventListener('click',()=>{initAudio();resumeAudio();toggleMute();});
 $('muteBtn').classList.toggle('muted',muted);
 document.addEventListener('pointerdown',()=>{initAudio();resumeAudio();});
 window.addEventListener('resize',()=>{camera.aspect=window.innerWidth/window.innerHeight;camera.updateProjectionMatrix();applyGraphics(false);});
 initCheatUI();initSettingsUI();syncSettingsUI();
}

/* ---------- BOOT ---------- */
let bootTries=0;
function boot(){
 if(!window.THREE){if(++bootTries<60){setTimeout(boot,100);return;}
  $('fatalMsg').textContent=L('fatalMsg');$('fatal').classList.remove('hidden');return;}
 try{
  initThree();
  currentMap=store.get('mz_map','cemetery');if(!MAPS[currentMap])currentMap='cemetery';
  currentDiff=store.get('mz_diff','normal');if(!DIFFS[currentDiff])currentDiff='normal';
  buildMap(currentMap);
 }catch(e){$('fatalMsg').textContent=L('fatalWebGL');$('fatal').classList.remove('hidden');return;}
 initPools();initInput();initUI();
 applyGraphics(true);applyHudSettings();applyI18n();
 spawnDecor();setState('menu');
 $('startBtn').disabled=false;$('startBtn').textContent=L('start');
 lastT=performance.now();requestAnimationFrame(loop);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();