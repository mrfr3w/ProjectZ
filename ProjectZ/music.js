/* МЁРТВАЯ ЗОНА — фоновая музыка.
   Треки: assets/menu.mp3 и assets/combat.mp3
   (папка Assets с большой буквы тоже подойдёт) */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const store={
  get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
};
const S=Object.assign({on:true,vol:.6,duck:true},store.get('mz_music_simple',{}));
const save=()=>store.set('mz_music_simple',S);
const ru=()=>document.documentElement.lang!=='en';
const L=(a,b)=>ru()?a:b;

/* ---------- два трека ---------- */
const SOURCES={
  menu:['assets/menu.mp3','Assets/menu.mp3','assets/menu.ogg','Assets/menu.ogg','assets/menu.wav','Assets/menu.wav'],
  combat:['assets/combat.mp3','Assets/combat.mp3','assets/combat.ogg','Assets/combat.ogg','assets/combat.wav','Assets/combat.wav']
};
function makeDeck(kind){
  const d={kind,a:new Audio(),ready:false,failed:false,level:0,src:''};
  d.a.loop=true;d.a.preload='auto';d.a.volume=0;
  const list=SOURCES[kind];let i=0;
  function tryNext(){
    if(i>=list.length){d.failed=true;d.ready=false;return}
    d.src=list[i++];d.a.src=d.src;d.a.load();
  }
  d.a.addEventListener('error',()=>{if(d.a.getAttribute('src'))tryNext()});
  d.a.addEventListener('canplay',()=>{d.ready=true;d.failed=false;if(unlocked&&kind===active)play(d)});
  tryNext();
  return d;
}
const decks={menu:makeDeck('menu'),combat:makeDeck('combat')};
let active='menu',unlocked=false;

function play(d){
  if(!d.ready)return;
  const p=d.a.play();
  if(p&&p.catch)p.catch(()=>{});
}
function unlock(){
  if(unlocked)return;
  unlocked=true;
  play(decks[active]);
  refresh();
}

/* ---------- состояние игры ---------- */
const vis=id=>{const e=$(id);return !!e&&!e.classList.contains('hidden')};
function sync(){
  const keep=vis('pause')||vis('end')||vis('cheats');
  const m=keep?active:(document.body.classList.contains('playing')?'combat':'menu');
  if(m!==active){active=m;if(unlocked)play(decks[active])}
  refresh();
}

/* ---------- интерфейс ---------- */
const style=document.createElement('style');
style.textContent=`
#musBtn.off{color:var(--muted);border-color:#2a3a44}
#musBtn.on{color:var(--toxic);border-color:#2f6b4f}
#musPanel{position:fixed;top:calc(62px + env(safe-area-inset-top));right:calc(14px + env(safe-area-inset-right));z-index:79;
 width:min(300px,calc(100vw - 28px));pointer-events:auto;color:var(--bone);
 background:linear-gradient(170deg,rgba(11,20,27,.97),rgba(8,12,16,.97));border:1px solid #2f6b4f;
 box-shadow:0 0 30px rgba(57,217,127,.16),0 14px 40px rgba(0,0,0,.6);
 clip-path:polygon(14px 0,100% 0,100% calc(100% - 14px),calc(100% - 14px) 100%,0 100%,0 14px);
 padding:15px 17px;font-family:var(--mono);animation:musIn .2s ease-out both}
@keyframes musIn{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}
#musPanel .h{display:flex;align-items:center;gap:8px;font-family:var(--disp);font-size:12px;letter-spacing:.14em;color:var(--toxic);margin-bottom:10px}
#musPanel .h .dot{width:8px;height:8px;border-radius:50%;background:var(--toxic);box-shadow:0 0 9px var(--toxic)}
#musPanel .h .dot.off{background:#4a5a58;box-shadow:none}
#musPanel .x{margin-left:auto;background:none;border:1px solid #2f6b4f;color:var(--muted);width:22px;height:22px;cursor:pointer}
#musPanel .x:hover{color:var(--blood);border-color:var(--blood)}
#musPanel .now{background:rgba(10,17,24,.85);border:1px solid #1d3340;border-left:2px solid var(--toxic2);padding:9px 11px;margin-bottom:12px}
#musPanel .now .l{font-family:var(--disp);font-size:8.5px;letter-spacing:.22em;color:var(--muted)}
#musPanel .now .n{font-size:12px;margin-top:3px}
#musPanel .now .s{font-size:9.5px;color:var(--toxic2);margin-top:4px}
#musPanel .row{margin-bottom:12px}
#musPanel .row .t{display:flex;gap:8px;margin-bottom:5px}
#musPanel .row label{font-family:var(--disp);font-size:10px;letter-spacing:.12em;flex:1}
#musPanel .row output{font-size:11px;color:var(--amber)}
#musPanel input[type=range]{width:100%;appearance:none;-webkit-appearance:none;height:6px;background:linear-gradient(90deg,#123024,#12212b);border:1px solid #24404d;cursor:pointer}
#musPanel input[type=range]::-webkit-slider-thumb{appearance:none;-webkit-appearance:none;width:17px;height:17px;background:var(--toxic);border:2px solid #0a1116;border-radius:3px;box-shadow:0 0 9px rgba(140,255,90,.5)}
#musPanel input[type=range]::-moz-range-thumb{width:15px;height:15px;background:var(--toxic);border:2px solid #0a1116;border-radius:3px}
#musPanel .sw{display:flex;align-items:center;gap:11px;padding:8px 0;cursor:pointer;border-bottom:1px dashed #16262f}
#musPanel .sw input{display:none}
#musPanel .sw .tr{width:36px;height:19px;flex:none;background:#0c151c;border:1px solid #24404d;border-radius:10px;position:relative;transition:.18s}
#musPanel .sw .tr::after{content:'';position:absolute;left:2px;top:2px;width:13px;height:13px;border-radius:50%;background:#4a5a58;transition:.18s}
#musPanel .sw input:checked+.tr{background:rgba(57,217,127,.25);border-color:var(--toxic2)}
#musPanel .sw input:checked+.tr::after{left:19px;background:var(--toxic);box-shadow:0 0 8px var(--toxic)}
#musPanel .sw .t{font-family:var(--disp);font-size:10.5px;letter-spacing:.1em;flex:1}
#musPanel .sw input:checked~.t{color:var(--toxic)}
#musPanel .hint{font-size:9.5px;color:#6d8880;line-height:1.5;margin-top:10px;border-top:1px dashed #1d3340;padding-top:9px}
#musPanel .hint code{color:var(--amber)}
#musToast{position:fixed;left:50%;bottom:calc(70px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:210;pointer-events:none;
 font-family:var(--disp);font-size:12px;letter-spacing:.12em;color:var(--toxic);background:rgba(11,19,27,.92);border:1px solid #2f6b4f;padding:8px 18px;
 clip-path:polygon(10px 0,100% 0,calc(100% - 10px) 100%,0 100%);opacity:0;transition:opacity .25s}
#musToast.on{opacity:1}`;
document.head.appendChild(style);

const btn=document.createElement('button');
btn.id='musBtn';btn.className='tbtn on';
btn.innerHTML='♪ <span id="musLbl"></span>';
const panel=document.createElement('div');
panel.id='musPanel';panel.className='hidden';
panel.innerHTML=`
<div class="h"><span class="dot" id="musDot"></span><span id="musTitle"></span><button class="x" id="musX">✕</button></div>
<div class="now"><div class="l" id="musNowL"></div><div class="n" id="musName">—</div><div class="s" id="musStatus"></div></div>
<div class="row"><div class="t"><label id="musVolL"></label><output id="musVolO">60%</output></div>
<input type="range" id="musVol" min="0" max="100" step="5" value="60"></div>
<label class="sw"><input type="checkbox" id="musOn" checked><span class="tr"></span><span class="t" id="musOnL"></span></label>
<label class="sw"><input type="checkbox" id="musDuck" checked><span class="tr"></span><span class="t" id="musDuckL"></span></label>
<div class="hint" id="musHint"></div>`;
const toastEl=document.createElement('div');toastEl.id='musToast';

function mount(){
  const bar=$('topBtns');
  if(bar)bar.insertBefore(btn,bar.firstChild);
  else{btn.style.cssText='position:fixed;top:12px;right:12px;z-index:80';document.body.appendChild(btn)}
  document.body.appendChild(panel);document.body.appendChild(toastEl);
}
let toastT=null;
function toast(m){toastEl.textContent=m;toastEl.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>toastEl.classList.remove('on'),2400)}

function texts(){
  $('musLbl').textContent=L('МУЗЫКА','MUSIC');
  $('musTitle').textContent=L('ФОНОВАЯ МУЗЫКА','BACKGROUND MUSIC');
  $('musNowL').textContent=L('СЕЙЧАС ИГРАЕТ','NOW PLAYING');
  $('musVolL').textContent=L('ГРОМКОСТЬ','VOLUME');
  $('musOnL').textContent=L('МУЗЫКА ВКЛЮЧЕНА','MUSIC ON');
  $('musDuckL').textContent=L('ПРИГЛУШАТЬ В ПАУЗЕ','DUCK IN PAUSE');
  $('musHint').innerHTML=L(
    'Файлы: <code>assets/menu.mp3</code> и <code>assets/combat.mp3</code><br><b>B</b> — вкл/выкл музыки',
    'Files: <code>assets/menu.mp3</code> and <code>assets/combat.mp3</code><br><b>B</b> — toggle music');
}
function refresh(){
  const d=decks[active];
  $('musName').textContent=active==='menu'?'menu.mp3':'combat.mp3';
  let s;
  if(!S.on)s=L('выключено','off');
  else if(d.failed)s=L('файл не найден','file not found');
  else if(!unlocked)s=L('кликни по экрану — включится','click anywhere to start');
  else if(vis('pause')||vis('cheats'))s=L('пауза · приглушено','paused · ducked');
  else if(vis('end'))s=L('финал · приглушено','ending · ducked');
  else s=active==='combat'?L('бой · волна '+((parseInt(($('waveNum')||{}).textContent,10)||1)),'combat · wave '+((parseInt(($('waveNum')||{}).textContent,10)||1))):L('меню · атмосфера','menu · ambience');
  $('musStatus').textContent=s;
  $('musDot').classList.toggle('off',!S.on||d.failed);
  btn.classList.toggle('off',!S.on||d.failed);
  btn.classList.toggle('on',S.on&&!d.failed);
  $('musVolO').textContent=Math.round(S.vol*100)+'%';
  $('musVol').value=Math.round(S.vol*100);
  $('musOn').checked=S.on;
  $('musDuck').checked=S.duck;
}

/* ---------- события ---------- */
function bind(){
  btn.addEventListener('click',e=>{e.stopPropagation();unlock();panel.classList.toggle('hidden');texts();refresh()});
  panel.addEventListener('mousedown',e=>e.stopPropagation());
  panel.addEventListener('pointerdown',e=>e.stopPropagation());
  $('musX').addEventListener('click',()=>panel.classList.add('hidden'));
  $('musVol').addEventListener('input',e=>{S.vol=parseInt(e.target.value,10)/100;save();refresh()});
  $('musOn').addEventListener('change',e=>{S.on=e.target.checked;save();if(S.on)unlock();refresh()});
  $('musDuck').addEventListener('change',e=>{S.duck=e.target.checked;save()});
  document.addEventListener('pointerdown',unlock);
  document.addEventListener('keydown',e=>{
    if(e.code==='KeyB'&&!e.repeat){
      const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))return;
      S.on=!S.on;save();if(S.on)unlock();
      toast(S.on?L('Музыка включена','Music on'):L('Музыка выключена','Music off'));
      refresh();
    }
  });
  const mo=new MutationObserver(()=>sync());
  mo.observe(document.body,{attributes:true,attributeFilter:['class']});
  ['menu','pause','end','cheats','muteBtn'].forEach(id=>{const el=$(id);if(el)mo.observe(el,{attributes:true,attributeFilter:['class']})});
}

/* ---------- плавная громкость ---------- */
let last=performance.now(),uiT=0;
function tick(now){
  requestAnimationFrame(tick);
  let dt=(now-last)/1000;last=now;if(dt>.1)dt=.1;
  const gameMuted=!!($('muteBtn')&&$('muteBtn').classList.contains('muted'));
  let mul=(!S.on||gameMuted)?0:1;
  if(S.duck&&mul>0){
    if(vis('pause')||vis('cheats'))mul*=.3;
    if(vis('end'))mul*=($('endTitle')&&$('endTitle').classList.contains('red'))?.15:.4;
    const hp=parseInt(($('hpNum')||{}).textContent,10);
    if(document.body.classList.contains('playing')&&!isNaN(hp)&&hp<30)mul*=.85;
  }
  const base=clamp(S.vol*mul,0,1);
  for(const k of ['menu','combat']){
    const d=decks[k];
    const target=k===active?base:0;
    d.level=lerp(d.level,target,1-Math.exp(-3.5*dt));
    if(d.level<.001&&target===0)d.level=0;
    if(d.ready&&Math.abs(d.a.volume-d.level)>.004)d.a.volume=clamp(d.level,0,1);
    if(d.ready&&unlocked&&d.level>.01&&d.a.paused)play(d);
  }
  uiT+=dt;
  if(uiT>.35){uiT=0;if(!panel.classList.contains('hidden'))refresh()}
}

function boot(){
  mount();texts();bind();refresh();
  requestAnimationFrame(tick);
  setTimeout(()=>{if(!unlocked&&S.on)toast(L('Кликни по экрану — включится музыка','Click anywhere to start music'))},1800);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();