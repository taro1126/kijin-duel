/* Real elapsed time, started automatically for newly created save data. No pause. */
const kijinRTA=(()=>{
 const key='kijin-duel:rta-bests-v1', maxTime=8640000000000000;
 const time=n=>Number.isSafeInteger(n)&&n>=0&&n<=maxTime;
 const race=name=>name==='god'||name==='odd';
 const valid=e=>time(e)&&e>0;
 const bestShape=x=>({god:time(x?.god)?x.god:null,odd:time(x?.odd)?x.odd:null});
 function normalize(x){
  if(!x||x.version!==1||!valid(x.started)||!valid(x.lastAt)||x.lastAt<x.started)return null;
  let god=time(x.god)&&x.god<=x.lastAt-x.started?x.god:null;
  let odd=god!==null&&time(x.odd)&&x.odd>=god&&x.odd<=x.lastAt-x.started?x.odd:null;
  return {version:1,started:x.started,lastAt:x.lastAt,god,odd,invalid:x.invalid===true};
 }
 function start(p,now=Date.now()){
  if(!p||p.rta||!valid(now))return false;
  p.rta={version:1,started:now,lastAt:now,god:null,odd:null,invalid:false};return true;
 }
 function observe(p,now=Date.now()){
  const r=p?.rta;if(!r||r.invalid||r.odd!==null)return r;
  if(!valid(now)||now<r.lastAt){r.invalid=true;return r}
  r.lastAt=now;return r;
 }
 function finish(p,name,now=Date.now()){
  if(!race(name))return null;
  const r=observe(p,now);
  if(!r||r.invalid||r[name]!==null||name==='odd'&&r.god===null)return null;
  r[name]=now-r.started;return r[name];
 }
 function stored(){
  try{return bestShape(JSON.parse(localStorage.getItem(key)))}catch{return bestShape(null)}
 }
 function bests(list=[]){
  const out=stored();
  for(const p of list){
   const r=normalize(p?.rta);if(!r)continue;
   for(const name of ['god','odd'])if(r[name]!==null&&(out[name]===null||r[name]<out[name]))out[name]=r[name];
  }
  return out;
 }
 function commit(p){
  const r=p?.rta;if(!r||r.god===null)return;
  const a=stored(),b=bests([p]);
  if(a.god===b.god&&a.odd===b.odd)return;
  try{localStorage.setItem(key,JSON.stringify(b))}catch{/* scores are still in the saved slot */}
 }
 function format(ms){
  if(!time(ms))return '—';
  const seconds=Math.floor(ms/1000),part=n=>String(n).padStart(2,'0');
  return part(Math.floor(seconds/3600))+':'+part(Math.floor(seconds/60)%60)+':'+part(seconds%60);
 }
 function track(p,revealOdd=false,now=Date.now()){
  const r=p?.rta;if(!r)return '';
  return '<section class="card rta-track"><p class="kicker">リアルタイム計測</p><p>'+
    (r.invalid?'時刻が戻ったため、以後の計測は無効です。':r.odd!==null?'計測完了':'経過 <strong data-rta-clock="'+r.started+'">'+format(Math.max(0,now-r.started))+'</strong>')+
    '</p><p>鬼神RTA：<strong>'+format(r.god)+'</strong>'+
    (revealOdd||r.odd!==null?' ・ 奇人RTA：<strong>'+format(r.odd)+'</strong>':'')+
    '</p></section>';
 }
 function board(list=[],revealOdd=false){
  const b=bests(list);
  return '<details class="card rta-board"><summary>RTAの自己ベスト</summary><p>鬼神RTA：<strong>'+format(b.god)+'</strong>'+
    (revealOdd||b.odd!==null?' ・ 奇人RTA：<strong>'+format(b.odd)+'</strong>':'')+'</p>'+
    '<small>作成時刻が残っているセーブが対象。アプリを閉じている時間も含みます。自己ベストはこのブラウザに保存します。</small></details>';
 }
 // Rerender safely updates any current clocks, including after returning from background.
 const tick=()=>document.querySelectorAll('[data-rta-clock]').forEach(el=>{
  const next=format(Math.max(0,Date.now()-Number(el.dataset.rtaClock)));
  if(el.textContent!==next)el.textContent=next;
 });
 if(typeof document!=='undefined'&&typeof setInterval==='function'&&document.querySelectorAll){
  setInterval(()=>{if(!document.hidden)tick()},1000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
 }
 return {normalize,start,observe,finish,commit,bests,format,track,board};
})();
globalThis.kijinRTA=kijinRTA;

