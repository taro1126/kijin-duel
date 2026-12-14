(() => {
 const TURN_MS=3000, FLIGHT_MS=280, RESULT_MS=520, SWIPE_MIN=24;
 const trialFoe={...foes[0],hp:24};
 const openingLine='「構えろ。盾を下ろす一瞬を見切れ」';
 const activePadHint='中央から矢印の方向へフリック。矢印キーも使えます。';
 const readyPadHint='中央に触れると最初の手が始まります。キーボードではEnterで開始。';
 const commands=[
  {id:'spell',dir:'up',arrow:'↑',label:'必殺',key:'ArrowUp'},
  {id:'guard',dir:'left',arrow:'←',label:'まもり',key:'ArrowLeft'},
  {id:'attack',dir:'right',arrow:'→',label:'こうげき',key:'ArrowRight'},
  {id:'charge',dir:'down',arrow:'↓',label:'ため',key:'ArrowDown'}
 ];
 const glyphs={
  attack:'<path fill="#3a2322" stroke="#f5a878" stroke-width="1.8" d="m10 28 5 5-7 8-5-5z"/><path fill="#fff3d2" stroke="#ec996e" stroke-width="1.8" d="m34 5 8-1-1 9-23 22-7-8z"/><path stroke="#bf6b57" stroke-width="2" d="M19 28 37 10"/><path d="m7 24 14 14" stroke="#ffcb7c" stroke-width="4" stroke-linecap="round"/>',
  guard:'<path fill="#225349" stroke="#a8edd3" stroke-width="2" d="M24 4c4 4 10 6 17 7v11c0 10-8 17-17 22-9-5-17-12-17-22V11c7-1 13-3 17-7Z"/><path fill="#5ca99b" d="M24 10c4 3 8 4 12 5v7c0 7-5 12-12 16Z"/><path fill="none" stroke="#d5ffee" stroke-width="1.7" d="M24 10c-4 3-8 4-12 5v7c0 7 5 12 12 16 7-4 12-9 12-16v-7c-4-1-8-2-12-5Z"/><path fill="#cefff0" d="m24 15 6 9-6 9-6-9Z"/>',
  charge:'<path fill="#486295" stroke="#adccff" stroke-width="1.8" d="M24 4 36 20l-4 10-8 7-8-7-4-10Z"/><path fill="#b5dbff" d="M24 5v31l-6-9-2-6Z"/><path fill="none" stroke="#93d7ff" stroke-width="2" stroke-linecap="round" d="M6 20v11m-3-8 3-3 3 3m33-3v11m-3-8 3-3 3 3M16 39l8 5 8-5"/><circle cx="10" cy="11" r="1.8" fill="#d8efff"/><circle cx="38" cy="11" r="1.8" fill="#d8efff"/>',
  spell:'<path fill="#773fc2" stroke="#d8a9ff" stroke-width="1.8" d="M23 3c1 12 3 17 17 20-13 2-16 5-17 20-2-14-5-17-19-20 14-3 17-7 19-20Z"/><path fill="#fff1ff" d="m24 11 3 10 11 3-11 3-3 10-3-10-11-3 11-3Z"/><path stroke="#efc3ff" stroke-width="2.2" stroke-linecap="round" d="m33 14 7-6m-1 5 4-1M14 33l-7 7m3-7-4 1"/>'
 };
 function commandIcon(id){return '<svg class="flick-icon" viewBox="0 0 48 48" width="36" height="36" aria-hidden="true" focusable="false">'+glyphs[id]+'</svg>'}
 const cues={
  wall:{hint:'盾を正面に構えた',svg:'<path d="M16 3 27 8v8c0 6-5 10-11 13C10 26 5 22 5 16V8Z"/><path d="M16 9v13M10 15h12"/>'},
  jab:{hint:'小さく踏み込んだ',svg:'<path d="m25 6-5 13-10 4 3-10 12-7ZM9 20l5 5M7 25l4 4M19 3l-5 4M5 14l-3 4"/>'},
  heavy:{hint:'武器を大きく振りかぶった',svg:'<path d="M4 21C6 9 17 4 27 7M8 24C11 15 18 12 25 12M16 25l5-5 4 4-5 5Z"/>'}
 };
 let match=null, frame=0, nextTimer=0, deadline=0, remaining=0, gesture=null;
 const ui=()=>root.querySelector('[data-flick-screen]');
 const pad=()=>root.querySelector('[data-flick-pad]');
 function clearGesture(){
  gesture=null;
  const surface=pad();if(!surface)return;
  delete surface.dataset.holding;
  delete surface.dataset.aim;
  surface.style.removeProperty('--drag-x');
  surface.style.removeProperty('--drag-y');
 }
 function clearClock(){cancelAnimationFrame(frame);clearTimeout(nextTimer);frame=nextTimer=0;clearGesture()}
 function swipeDirection(dx,dy){return Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down')}
 function cueSvg(key){return '<svg viewBox="0 0 32 32" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+cues[key].svg+'</svg>'}
 function cueSignal(cue){
  return '<span class="flick-signal cue-'+cue+'" role="img" aria-label="'+cues[cue].hint+'">'+cueSvg(cue)+'</span>';
 }
 function audioButton(){
  return '<button type="button" class="flick-audio-toggle" data-flick-audio aria-pressed="'+flickAudio.enabled+'">音 '+(flickAudio.enabled?'ON':'OFF')+'</button>';
 }
 function refreshAudioButton(){
  const b=root.querySelector('[data-flick-audio]');if(!b)return;
  b.setAttribute('aria-pressed',String(flickAudio.enabled));
  b.textContent=flickAudio.error?'音を再試行':flickAudio.enabled?'音 ON':'音 OFF';
 }
 function headline(){
  return '<div class="flick-head"><div><p class="kicker">闘技場 ・ 試遊</p><h2>フリック決闘</h2></div><button type="button" data-flick-exit>闘技場へ</button></div>'
 }
 function showIntro(){
  clearClock();match=null;
  root.innerHTML='<section class="card flick-duel" data-flick-screen>'+headline()+
   '<p>敵が動いたら、<strong>3秒以内</strong>に中央から矢印の方向へフリック。使える3手だけが光る。</p>'+
   '<p class="muted">時間切れは行動なし。気力が足りないと必殺は出ない。試遊の勝敗・報酬はセーブに反映されない。</p>'+
   '<div class="flick-guide" aria-label="敵の動きの見分け方">'+
    ['wall','jab','heavy'].map((key,i)=>'<div class="flick-cue cue-'+key+'">'+cueSvg(key)+'<span>'+['盾を構える','小さく踏み込む','大きく振りかぶる'][i]+'</span></div>').join('')+'</div>'+
   '<div class="flick-legend" aria-label="操作のアイコン">'+commands.map(c=>'<span class="flick-'+c.id+'">'+commandIcon(c.id)+'<small>'+c.arrow+' '+c.label+'</small></span>').join('')+'</div>'+
   '<p class="muted flick-tip">矢印キーでも選べる。音をONにするとBGMと効果音が鳴る。</p><div class="flick-intro-actions"><button type="button" data-flick-start>試遊を始める</button>'+audioButton()+'</div></section>';
  root.querySelector('[data-flick-start]')?.focus({preventScroll:true});
 }
 function dealt(s){return s.turnDamage?.dealt||0}
 function received(s){return s.turnDamage?.received||0}
 function choose(rng=Math.random){
  const s=match.state,last=match.previous;
  const basket=last==='heavy'?['wall','jab']:['wall','jab','heavy'];
  const move=basket[Math.floor(rng()*basket.length)];
  const usable=commands.filter(x=>x.id!=='spell'||s.mp>=spellCost(s));
  const omitted=usable.length===4?Math.floor(rng()*4):-1;
  const available=usable.filter((_,i)=>i!==omitted);
  match.previous=move;
  match.available=new Set(available.map(x=>x.id));
  match.state={...s,turnDamage:null,nextMove:move};
 }
 function show(){
  const {state:s,phase,result}=match, cue=phase==='choose'||phase==='paused'?s.nextMove:null;
  const enemy=art('figures',enemySprites[trialFoe.name]);
  const fillHp=(value,max)=>fill(value,max);
  const interactive=phase==='choose',ready=phase==='ready';
  const end=phase==='end';
  root.innerHTML='<section class="card flick-duel" data-flick-screen>'+headline()+
   '<div class="flick-meta"><strong>第 '+(s.turn+(cue||ready?1:0))+' 手</strong><span>気力 <b>'+s.mp+' / '+MP_MAX+'</b></span>'+audioButton()+'</div>'+
   '<div class="faceoff flick-stage"><figure class="duelist">'+art('figures',heroSprite(s.c))+damagePop(received(s),'received')+
    '<figcaption>自分 HP '+s.hp+' / '+s.max+'</figcaption>'+fillHp(s.hp,s.max)+'</figure>'+
    '<figure class="duelist foe '+(cue?'flick-pose pose-'+cue:'')+'">'+enemy+
     (cue?cueSignal(cue):'')+
     damagePop(dealt(s),'dealt')+'<figcaption>敵 HP '+s.foe+' / '+trialFoe.hp+'</figcaption>'+fillHp(s.foe,trialFoe.hp)+'</figure></div>'+
   (end?'<div class="flick-finish" role="status"><strong>'+(s.end==='win'?'勝利':'GAME OVER')+'</strong><p>'+s.turn+'手 ・ 時間切れ '+match.misses+'回</p><button type="button" data-flick-start>もう一戦</button></div>':
    '<div class="flick-timer" data-flick-timer aria-hidden="true"><div class="flick-time-track"><i></i></div><span>3.0秒</span></div>'+
    '<div class="flick-pad'+(ready?' is-ready':'')+'" data-flick-pad tabindex="'+(interactive||ready?'0':'-1')+'" role="group" aria-label="'+(ready?readyPadHint:activePadHint)+'">'+
     commands.map(c=>{
      const shown=match.available.has(c.id);
      const cost=c.id==='spell'?'・気力 '+spellCost(s)+' 消費':'';
      return '<button type="button" class="flick-command flick-'+c.id+' dir-'+c.dir+(shown?'':' is-out')+'" data-flick-command="'+c.id+'" aria-label="'+c.label+' '+c.arrow+cost+'"'+
       (interactive&&shown?'':' disabled')+'>'+
       (shown?commandIcon(c.id)+'<b aria-hidden="true">'+c.arrow+'</b>'+(c.id==='spell'?'<small aria-hidden="true">−'+spellCost(s)+'</small>':''):'')+'</button>';
     }).join('')+'<span class="flick-center" aria-hidden="true"><svg viewBox="0 0 40 40" focusable="false"><path class="flick-core-ring" d="M20 3 37 20 20 37 3 20Z"/><path class="flick-core-gem" d="M20 10 30 20 20 30 10 20Z"/><path class="flick-core-shine" d="M20 10 10 20 20 18 30 20Z"/></svg></span></div>'+
    (phase==='paused'?'<button type="button" data-flick-resume>再開</button>':''))+
   '<p class="flick-result muted" role="status">'+(ready?'<strong class="flick-opening">'+openingLine+'</strong><br><span class="flick-ready-hint">中央に触れて開始</span>':result||'中央からフリック')+'</p></section>';
  if(interactive||ready)pad()?.focus({preventScroll:true});
  else if(end)root.querySelector('[data-flick-start]')?.focus({preventScroll:true});
 }
 function updateClock(){
  const el=root.querySelector('[data-flick-timer]');if(!el)return;
  const value=match.phase==='choose'?Math.max(0,deadline-performance.now()):match.phase==='paused'?remaining:match.phase==='ready'?TURN_MS:0;
  el.querySelector('i').style.transform='scaleX('+value/TURN_MS+')';
  const label=(Math.ceil(value/100)/10).toFixed(1)+'秒';
  if(el.lastElementChild.textContent!==label)el.lastElementChild.textContent=label;
  el.classList.toggle('is-low',value<=1000);
 }
 function tick(){
  if(!ui()||match?.phase!=='choose'){clearClock();return}
  updateClock();
  if(performance.now()>=deadline)resolve('wait');
  else frame=requestAnimationFrame(tick);
 }
 function begin(){
  if(!ui()||!match)return;
  choose();remaining=TURN_MS;
  match.phase=document.hidden?'paused':'choose';
  if(document.hidden)flickAudio.battle(false);
  show();deadline=performance.now()+remaining;updateClock();
  if(match.phase==='choose')frame=requestAnimationFrame(tick);
 }
 function start(){
  clearClock();
  match={state:{...fresh(0),foe:trialFoe.hp,flickFoe:trialFoe},phase:'ready',previous:null,available:new Set(),misses:0,result:''};
  flickAudio.battle(false);flickAudio.wake().then(refreshAudioButton);
  choose();show();updateClock();
  ui()?.scrollIntoView({block:'start',behavior:'instant'});
 }
 function primeFirstTurn(){
  const surface=pad(),enemy=root.querySelector('.flick-stage .foe');
  if(match?.phase!=='ready'||!surface||!enemy)return false;
  match.phase='choose';deadline=performance.now()+TURN_MS;
  const cue=match.state.nextMove;
  enemy.classList.add('flick-pose','pose-'+cue);
  enemy.querySelector('img')?.insertAdjacentHTML('afterend',cueSignal(cue));
  surface.classList.remove('is-ready');surface.setAttribute('aria-label',activePadHint);
  surface.querySelectorAll('[data-flick-command]:not(.is-out)').forEach(b=>{b.disabled=false});
  const hint=root.querySelector('.flick-ready-hint');if(hint)hint.textContent='敵の動きを見てフリック';
  flickAudio.battle(true);
  updateClock();frame=requestAnimationFrame(tick);
  return true;
 }
 function resolve(id){
  if(match?.phase!=='choose'||!ui())return false;
  if(performance.now()>=deadline)id='wait';
  if(id!=='wait'&&!match.available.has(id))return false;
  updateClock();clearClock();flickAudio.effect(id);
  if(id==='wait'){finishAction(id);return true}
  const surface=pad(),selected=surface?.querySelector('[data-flick-command="'+id+'"]');
  if(!selected){finishAction(id);return true}
  match.phase='commit';
  surface.dataset.launch=id;surface.setAttribute('aria-busy','true');
  const clone=selected.cloneNode(true);
  clone.removeAttribute('data-flick-command');clone.removeAttribute('aria-label');
  clone.disabled=true;clone.setAttribute('aria-hidden','true');
  clone.classList.add('flick-flight');
  clone.style.left=selected.offsetLeft+'px';clone.style.top=selected.offsetTop+'px';
  clone.style.width=selected.offsetWidth+'px';clone.style.height=selected.offsetHeight+'px';
  selected.classList.add('has-launched');
  surface.append(clone);
  const active=match;
  nextTimer=setTimeout(()=>{if(match===active&&ui())finishAction(id)},FLIGHT_MS);
  return true;
 }
 function finishAction(id){
  if(id==='wait')match.misses++;
  const state=step(match.state,id), text=commands.find(c=>c.id===id)?.label||'時間切れ';
  match.state=state;match.result=text+(dealt(state)?' ・ 与ダメ '+dealt(state):'')+(received(state)?' ・ 被ダメ '+received(state):'');
  match.phase=state.end?'end':'result';show();updateClock();
  if(!state.end)nextTimer=setTimeout(begin,RESULT_MS);
  else{flickAudio.battle(false);flickAudio.effect(state.end)}
  return true;
 }
 root.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-flick-open'))showIntro();
  else if(b.hasAttribute('data-flick-start'))start();
  else if(b.dataset.flickCommand!==undefined&&e.detail===0&&!b.disabled)resolve(b.dataset.flickCommand);
  else if(b.hasAttribute('data-flick-audio')){
   (flickAudio.error?flickAudio.wake():flickAudio.toggle()).then(refreshAudioButton);refreshAudioButton();
  }
  else if(b.hasAttribute('data-flick-exit')){clearClock();flickAudio.battle(false);match=null;showArena()}
  else if(b.hasAttribute('data-flick-resume')&&match?.phase==='paused'){
   flickAudio.wake().then(refreshAudioButton);flickAudio.battle(true);
   match.phase='choose';show();deadline=performance.now()+remaining;tick();
  }
 });
 root.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||!e.target.closest('[data-flick-pad]'))return;
  if(match?.phase==='ready'&&(!e.target.closest('.flick-center')||!primeFirstTurn()))return;
  if(match?.phase!=='choose')return;
  const surface=pad();if(!surface)return;
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY};
  surface.dataset.holding='';surface.setPointerCapture(e.pointerId);
 });
 root.addEventListener('pointermove',e=>{
  if(gesture?.id!==e.pointerId)return;
  const surface=pad(),dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
  if(!surface)return;
  const limit=n=>Math.max(-10,Math.min(10,n*.23));
  surface.style.setProperty('--drag-x',limit(dx)+'px');
  surface.style.setProperty('--drag-y',limit(dy)+'px');
  if(Math.max(Math.abs(dx),Math.abs(dy))<9){delete surface.dataset.aim;return}
  const id=commands.find(x=>x.dir===swipeDirection(dx,dy)).id;
  if(match.available.has(id))surface.dataset.aim=id;else delete surface.dataset.aim;
 });
 root.addEventListener('pointerup',e=>{
  if(gesture?.id!==e.pointerId)return;
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
  clearGesture();
  if(Math.max(Math.abs(dx),Math.abs(dy))<SWIPE_MIN)return;
  resolve(commands.find(x=>x.dir===swipeDirection(dx,dy)).id);
 });
 for(const type of ['pointercancel','lostpointercapture']){
  root.addEventListener(type,e=>{if(gesture?.id===e.pointerId)clearGesture()});
 }
 root.addEventListener('keydown',e=>{
  if(e.repeat||!e.target.closest('[data-flick-pad]'))return;
  if(match?.phase==='ready'){
   if(e.key==='Enter'||e.key===' '){e.preventDefault();primeFirstTurn()}
   return;
  }
  const command=commands.find(x=>x.key===e.key);if(!command)return;
  e.preventDefault();resolve(command.id);
 });
 document.addEventListener('visibilitychange',()=>{
  if(!document.hidden||match?.phase!=='choose'||!ui())return;
  remaining=Math.max(0,deadline-performance.now());clearClock();flickAudio.battle(false);match.phase='paused';show();updateClock();
 });
})();