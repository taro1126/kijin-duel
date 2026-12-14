(() => {
 const TURN_MS=3000, RESULT_MS=650, SWIPE_MIN=24;
 const trialFoe={...foes[0],hp:24};
 const commands=[
  {id:'spell',dir:'up',arrow:'↑',label:'必殺',key:'ArrowUp'},
  {id:'guard',dir:'left',arrow:'←',label:'まもり',key:'ArrowLeft'},
  {id:'attack',dir:'right',arrow:'→',label:'こうげき',key:'ArrowRight'},
  {id:'charge',dir:'down',arrow:'↓',label:'ため',key:'ArrowDown'}
 ];
 const cues={
  wall:{hint:'盾を正面に構えた',svg:'<path d="M16 3 27 8v8c0 6-5 10-11 13C10 26 5 22 5 16V8Z"/><path d="M16 9v13M10 15h12"/>'},
  jab:{hint:'小さく踏み込んだ',svg:'<path d="m25 6-5 13-10 4 3-10 12-7ZM9 20l5 5M7 25l4 4M19 3l-5 4M5 14l-3 4"/>'},
  heavy:{hint:'武器を大きく振りかぶった',svg:'<path d="M4 21C6 9 17 4 27 7M8 24C11 15 18 12 25 12M16 25l5-5 4 4-5 5Z"/>'}
 };
 let match=null, frame=0, nextTimer=0, deadline=0, remaining=0, gesture=null;
 const ui=()=>root.querySelector('[data-flick-screen]');
 const pad=()=>root.querySelector('[data-flick-pad]');
 function clearClock(){cancelAnimationFrame(frame);clearTimeout(nextTimer);frame=nextTimer=0;gesture=null}
 function cueSvg(key){return '<svg viewBox="0 0 32 32" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+cues[key].svg+'</svg>'}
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
   '<p class="muted flick-tip">矢印キーでも選べる。</p><button type="button" data-flick-start>試遊を始める</button></section>';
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
  const interactive=phase==='choose';
  const end=phase==='end';
  root.innerHTML='<section class="card flick-duel" data-flick-screen>'+headline()+
   '<div class="flick-meta"><strong>第 '+(s.turn+(cue?1:0))+' 手</strong><span>気力 <b>'+s.mp+' / '+MP_MAX+'</b></span></div>'+
   '<div class="faceoff flick-stage"><figure class="duelist">'+art('figures',heroSprite(s.c))+damagePop(received(s),'received')+
    '<figcaption>自分 HP '+s.hp+' / '+s.max+'</figcaption>'+fillHp(s.hp,s.max)+'</figure>'+
    '<figure class="duelist foe '+(cue?'flick-pose pose-'+cue:'')+'">'+enemy+
     (cue?'<span class="flick-signal cue-'+cue+'" role="img" aria-label="'+cues[cue].hint+'">'+cueSvg(cue)+'</span>':'')+
     damagePop(dealt(s),'dealt')+'<figcaption>敵 HP '+s.foe+' / '+trialFoe.hp+'</figcaption>'+fillHp(s.foe,trialFoe.hp)+'</figure></div>'+
   (end?'<div class="flick-finish" role="status"><strong>'+(s.end==='win'?'勝利':'GAME OVER')+'</strong><p>'+s.turn+'手 ・ 時間切れ '+match.misses+'回</p><button type="button" data-flick-start>もう一戦</button></div>':
    '<div class="flick-timer" data-flick-timer aria-hidden="true"><div class="flick-time-track"><i></i></div><span>3.0秒</span></div>'+
    '<div class="flick-pad" data-flick-pad tabindex="'+(interactive?'0':'-1')+'" role="group" aria-label="中央から矢印の方向へフリック。矢印キーも使えます。">'+
     commands.map(c=>{
      const shown=match.available.has(c.id);
      return '<span class="flick-command dir-'+c.dir+(shown?'':' is-out')+'" data-flick-command="'+c.id+'"'+(shown?'':' aria-hidden="true"')+'>'+
       (shown?'<b>'+c.arrow+'</b>'+c.label+(c.id==='spell'?'<small>−'+spellCost(s)+'</small>':''):'')+'</span>';
     }).join('')+'<span class="flick-center" aria-hidden="true">◈</span></div>'+
    (phase==='paused'?'<button type="button" data-flick-resume>再開</button>':''))+
   '<p class="flick-result muted" role="status">'+(result||'中央からフリック')+'</p></section>';
  if(interactive)pad()?.focus({preventScroll:true});
  else if(end)root.querySelector('[data-flick-start]')?.focus({preventScroll:true});
 }
 function updateClock(){
  const el=root.querySelector('[data-flick-timer]');if(!el)return;
  const value=match.phase==='choose'?Math.max(0,deadline-performance.now()):match.phase==='paused'?remaining:0;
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
  show();deadline=performance.now()+remaining;updateClock();
  if(match.phase==='choose')frame=requestAnimationFrame(tick);
 }
 function start(){
  clearClock();
  match={state:{...fresh(0),foe:trialFoe.hp,flickFoe:trialFoe},phase:'ready',previous:null,available:new Set(),misses:0,result:''};
  begin();
  ui()?.scrollIntoView({block:'start',behavior:'instant'});
 }
 function resolve(id){
  if(match?.phase!=='choose'||!ui())return false;
  if(performance.now()>=deadline)id='wait';
  if(id!=='wait'&&!match.available.has(id))return false;
  clearClock();
  if(id==='wait')match.misses++;
  const state=step(match.state,id), text=commands.find(c=>c.id===id)?.label||'時間切れ';
  match.state=state;match.result=text+(dealt(state)?' ・ 与ダメ '+dealt(state):'')+(received(state)?' ・ 被ダメ '+received(state):'');
  match.phase=state.end?'end':'result';show();updateClock();
  if(!state.end)nextTimer=setTimeout(begin,RESULT_MS);
  return true;
 }
 root.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-flick-open'))showIntro();
  else if(b.hasAttribute('data-flick-start'))start();
  else if(b.hasAttribute('data-flick-exit')){clearClock();match=null;showArena()}
  else if(b.hasAttribute('data-flick-resume')&&match?.phase==='paused'){
   match.phase='choose';show();deadline=performance.now()+remaining;tick();
  }
 });
 root.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||match?.phase!=='choose'||!e.target.closest('[data-flick-pad]'))return;
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY};pad()?.setPointerCapture(e.pointerId);
 });
 root.addEventListener('pointerup',e=>{
  if(gesture?.id!==e.pointerId)return;
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;gesture=null;
  if(Math.max(Math.abs(dx),Math.abs(dy))<SWIPE_MIN)return;
  const dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');
  resolve(commands.find(x=>x.dir===dir).id);
 });
 root.addEventListener('pointercancel',e=>{if(gesture?.id===e.pointerId)gesture=null});
 root.addEventListener('keydown',e=>{
  if(e.repeat||!e.target.closest('[data-flick-pad]'))return;
  const command=commands.find(x=>x.key===e.key);if(!command)return;
  e.preventDefault();resolve(command.id);
 });
 document.addEventListener('visibilitychange',()=>{
  if(!document.hidden||match?.phase!=='choose'||!ui())return;
  remaining=Math.max(0,deadline-performance.now());clearClock();match.phase='paused';show();updateClock();
 });
})();