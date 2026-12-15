const flickAudio=(()=>{
 const storageKey='tame-no-itte:flick-audio';
 let enabled=true,playing=null,ctx=null,master,music,fx,noise=null,loop=0,next=0,cursor=0,error=false,pending=null;
 const prefsKey='kijin-duel:settings';
 let prefs={bgm:100,sfx:100,quiet:false};
 try{
  const raw=JSON.parse(localStorage.getItem(prefsKey));
  for(const k of ['bgm','sfx'])if(Number.isInteger(raw?.[k])&&raw[k]>=0&&raw[k]<=100)prefs[k]=raw[k];
  prefs.quiet=raw?.quiet===true;
 }catch{}
 // Default to ON, but respect an explicit OFF in this browser.
 try{enabled=localStorage.getItem(storageKey)!=='off'}catch{}
 function setup(){
  if(ctx)return true;
  const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
  if(!Audio)return false;
  ctx=new Audio();master=ctx.createGain();music=ctx.createGain();fx=ctx.createGain();
  master.gain.value=0;music.gain.value=0;fx.gain.value=.55*prefs.sfx/100;
  music.connect(master);fx.connect(master);master.connect(ctx.destination);
  noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.32),ctx.sampleRate);
  const values=noise.getChannelData(0);
  let seed=117;
  for(let i=0;i<values.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;values[i]=seed/2147483648-1}
  return true;
 }
 function ramp(node,value){
  const now=ctx.currentTime;
  node.gain.cancelScheduledValues(now);node.gain.setTargetAtTime(value,now,.018);
 }
 function wake(){
  if(!enabled)return Promise.resolve(false);
  if(pending)return pending;
  pending=resume().finally(()=>{pending=null;refreshToggle()});
  return pending;
 }
 async function resume(){
  if(!enabled)return false;
  try{
   if(!setup())throw Error('no audio');
   if(ctx.state!=='running')await ctx.resume();
   error=ctx.state!=='running';
   sync();return !error;
  }catch{error=true;return false}
 }
 function toggle(){
  enabled=!enabled;error=false;
  try{localStorage.setItem(storageKey,enabled?'on':'off')}catch{}
  if(enabled)return wake();
  sync();return Promise.resolve(false);
 }
 const hz=n=>440*Math.pow(2,(n-69)/12);
 function tone(out,time,n,dur,amp,type='triangle',glide=null,cut=3800){
  const osc=ctx.createOscillator(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();
  osc.type=type;osc.frequency.setValueAtTime(hz(n),time);
  if(glide!==null)osc.frequency.exponentialRampToValueAtTime(hz(glide),time+dur);
  filter.type='lowpass';filter.frequency.value=cut;
  gain.gain.setValueAtTime(.0001,time);
  gain.gain.linearRampToValueAtTime(amp,time+Math.min(.016,dur/4));
  gain.gain.exponentialRampToValueAtTime(.0001,time+dur);
  osc.connect(filter);filter.connect(gain);gain.connect(out);
  osc.onended=()=>{osc.disconnect();filter.disconnect();gain.disconnect()};
  osc.start(time);osc.stop(time+dur+.01);
 }
 function brush(out,time,dur,amp,high,low){
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
  src.buffer=noise;filter.type='bandpass';filter.Q.value=.82;
  filter.frequency.setValueAtTime(high,time);filter.frequency.exponentialRampToValueAtTime(low,time+dur);
  gain.gain.setValueAtTime(amp,time);gain.gain.exponentialRampToValueAtTime(.0001,time+dur);
  src.connect(filter);filter.connect(gain);gain.connect(out);
  src.onended=()=>{src.disconnect();filter.disconnect();gain.disconnect()};
  src.start(time);src.stop(time+dur+.01);
 }
 const tracks={
  battle:{
   tempo:126,combat:true,volume:.31,
   chords:[[38],[38],[39],[36],[38],[34],[39],[33]],
   melody:[[65,null,64,62],[65,69,67,null],[66,65,null,63],[67,null,61,null],
           [65,null,64,62],[70,69,null,65],[66,65,63,null],[64,61,58,61]]
  },
  boss:{
   tempo:144,combat:true,heavy:true,volume:.30,
   chords:[[33],[34],[33],[31],[33],[37],[34],[28]],
   melody:[[57,null,58,64],[65,64,null,58],[61,null,64,67],[65,62,58,null],
           [57,58,64,69],[68,null,70,64],[65,64,58,null],[61,58,56,60]]
  },
  title:{tempo:76,chords:[[38,50,57,62,65],[34,46,53,58,62],[41,53,60,65,69],[36,48,55,60,64]],melody:[[74,null,77,81],[77,74,null,72],[69,null,72,77],[76,72,69,null]],slow:true},
  hub:{tempo:94,chords:[[41,53,60,65,69],[36,48,55,60,64],[38,50,57,62,65],[34,46,53,58,62]],melody:[[69,72,77,76],[72,null,67,69],[74,72,69,65],[70,74,72,null]]},
  shop:{tempo:102,chords:[[43,55,62,67,71],[40,52,59,64,67],[36,48,55,60,64],[38,50,57,62,66]],melody:[[71,74,79,74],[76,74,71,67],[72,76,79,null],[78,76,74,69]]},
  forest:{tempo:88,chords:[[43,55,62,67,71],[45,57,64,69,72],[40,52,59,64,67],[36,48,55,60,64]],melody:[[79,81,83,79],[76,81,84,null],[83,79,76,74],[76,79,74,null]],slow:true},
  cave:{tempo:70,chords:[[40,52,59,64,67],[36,48,55,60,64],[38,50,57,62,65],[35,47,54,59,62]],melody:[[76,null,83,null],[79,null,76,null],[77,81,null,74],[78,null,74,null]],slow:true},
  underworld:{tempo:81,chords:[[35,47,54,59,62],[31,43,50,55,58],[33,45,52,57,60],[30,42,49,54,58]],melody:[[62,null,66,71],[70,null,67,62],[69,72,76,null],[70,66,61,null]],slow:true}
 };
 // A short, dry ostinato leaves space for sword and shield effects.
 function combatBeat(track,time,beat,bar,step,root){
  const heavy=track.heavy,unit=beat/2;
  const accent=step===0||step===(heavy?3:4);
  const offset=heavy?[0,0,0,6,0,0,1,0]:[0,0,7,0,0,0,7,1];
  tone(music,time,root+offset[step],unit*(accent?.88:.56),accent?.145:.086,'sawtooth',null,heavy?460:540);
  if(step===0||step===4||(heavy&&step===7)){
   tone(music,time,38,heavy?.17:.13,heavy?.18:.14,'sine',23,300);
   brush(music,time,.075,heavy?.065:.043,720,235);
  }
  if(step===2||step===6)brush(music,time,.083,.054,2300,800);
  if(step===3||step===7){
   const t=time+unit*.51;
   tone(music,t,root,unit*.33,heavy?.105:.063,'triangle',null,660);
   if(heavy)brush(music,t,.042,.028,3600,2100);
  }
  const n=step%2===0?track.melody[bar][step/2]:null;
  if(n!==null){
   tone(music,time,n,unit*1.6,.073,'triangle',null,1600);
   if(heavy&&accent)tone(music,time+.012,n+6,unit*1.1,.028,'triangle',null,1300);
  }
 }
 function schedule(){
  if(!ctx||ctx.state!=='running'||!playing||!enabled||document.hidden)return;
  const track=tracks[playing],beat=60/track.tempo,now=ctx.currentTime;if(next<now-.13)next=now+.035;
  while(next<now+.16){
   const bar=Math.floor(cursor/8)%track.chords.length,p=cursor%8,ch=track.chords[bar];
   if(track.combat){combatBeat(track,next,beat,bar,p,ch[0]);next+=beat/2;cursor++;continue}
   if(p===0||p===4)tone(music,next,ch[0]+(p?7:0),.62,.11,'triangle',null,540);
   if(!track.slow||p%2===0)tone(music,next,ch[[1,2,3,2,4,2,3,1][p]],track.slow?.54:.34,.063,'triangle',null,1400);
   if(p%2===0){
    const n=track.melody[bar][p/2];
    if(n!==null){tone(music,next,n,.55,.066,'sine');tone(music,next+.018,n+12,.23,.016,'sine')}
   }

   next+=beat/2;cursor++;
  }
 }
 function sync(){
  if(!ctx)return;
  const audible=enabled&&!document.hidden&&ctx.state==='running';
  const run=audible&&playing;
  ramp(master,audible ? .8 : 0);ramp(music,run ? (tracks[playing].volume??.36)*prefs.bgm/100 : 0);ramp(fx,.55*prefs.sfx/100);
  if(run&&!loop){next=ctx.currentTime+.044;schedule();loop=setInterval(schedule,45)}
  else if(!run&&loop){clearInterval(loop);loop=0}
 }
 function scene(name){
  if(name===playing)return;
  if(name!==null&&!Object.hasOwn(tracks,name))return;
  playing=name;cursor=0;
  if(loop){clearInterval(loop);loop=0}
  if(ctx){
   const tail=music;ramp(tail,0);setTimeout(()=>tail.disconnect(),620);
   music=ctx.createGain();music.gain.value=0;music.connect(master);
  }
  sync();
 }
 function battle(on){scene(on?'battle':null)}
 function effect(kind){
  if(!enabled||!ctx||ctx.state!=='running'||document.hidden)return;
  const t=ctx.currentTime+.004;
  if(kind==='attack'){
   brush(fx,t,.14,.26,4900,430);tone(fx,t+.048,46,.115,.19,'triangle',30);
  }else if(kind==='guard'){
   brush(fx,t,.09,.14,3300,1600);[78,83,94].forEach((n,i)=>tone(fx,t,n,.23,.095/(i+1),'sine'));
  }else if(kind==='charge'){
   [57,62,69].forEach((n,i)=>tone(fx,t+i*.055,n,.24,.14,'sine'));
  }else if(kind==='spell'){
   brush(fx,t,.26,.20,700,4100);[62,69,74,81].forEach((n,i)=>tone(fx,t+i*.048,n,.32,.12,'triangle'));
   tone(fx,t+.115,55,.26,.12,'sine',80);
  }else if(kind==='tap'){
   tone(fx,t,70,.048,.045,'sine',62);
  }else if(kind==='buy'){
   [78,86,90].forEach((n,i)=>tone(fx,t+i*.036,n,.18,.075,'sine'));
  }else if(kind==='craft'){
   brush(fx,t,.12,.105,2800,900);[64,76,83].forEach((n,i)=>tone(fx,t+i*.048,n,.18,.075,'triangle'));
  }else if(kind==='item'){
   [60,65,69,77].forEach((n,i)=>tone(fx,t+i*.05,n,.21,.074,'sine'));
  }else if(kind==='hit'){
   brush(fx,t,.11,.145,1150,310);tone(fx,t,43,.13,.12,'triangle',33);
  }else if(kind==='encounter'){
   [54,61,66].forEach((n,i)=>tone(fx,t+i*.037,n,.21,.075,'triangle'));
  }else if(kind==='wait'){
   tone(fx,t,49,.09,.09,'sine',43);
  }else if(kind==='win'||kind==='loss'){
   (kind==='win'?[62,65,69,74]:[64,60,57]).forEach((n,i)=>tone(fx,t+i*.12,n,.37,.105,'triangle'));
  }
 }
 const controls='[data-game-audio],[data-flick-audio]';
 function refreshToggle(){
  document.querySelectorAll(controls).forEach(b=>{
   b.setAttribute('aria-pressed',String(enabled));
   b.textContent=error?'音を再試行':enabled?'音 ON':'音 OFF';
  });
 }
 function selectPageMusic(screen){
  const page=screen.firstElementChild;if(!page||page.matches('.flick-duel'))return;
  if(page.hasAttribute('data-music'))scene(page.dataset.music||null);
  else if(page.matches('.title-screen'))scene('title');
  else if(page.matches('.shop,.forge'))scene('shop');
  else if(page.matches('.rift-battle'))scene('underworld');
  else if(page.matches('.dungeon-pick.theme-cave'))scene('cave');
  else if(page.matches('.dungeon-pick.theme-underworld'))scene('underworld');
  else if(page.matches('.roam,.dungeon-list,.dungeon-pick.theme-forest'))scene('forest');
  else scene('hub');
 }
 function renderSettings(){
  const box=document.getElementById('game-settings');if(!box)return;
  for(const k of ['bgm','sfx']){
   box.querySelector('[data-volume="'+k+'"]').value=prefs[k];
   box.querySelector('[data-volume-value="'+k+'"]').textContent=prefs[k]+'%';
  }
  box.querySelector('[data-reduced-effects]').checked=prefs.quiet;
  document.documentElement.classList.toggle('reduce-effects',prefs.quiet);
 }
 function init(){
  renderSettings();
  const box=document.getElementById('game-settings');
  box?.addEventListener('input',e=>{
   const {volume}=e.target.dataset;
   if(volume==='bgm'||volume==='sfx')prefs[volume]=Number(e.target.value);
   else if(e.target.hasAttribute('data-reduced-effects'))prefs.quiet=e.target.checked;
   else return;
   const status=box.querySelector('[data-settings-status]');
   try{localStorage.setItem(prefsKey,JSON.stringify(prefs));status.textContent=''}catch{status.textContent='設定を保存できませんでした。'}
   renderSettings();sync();
  });
  box?.addEventListener('change',e=>{if(e.target.dataset.volume==='sfx')effect('tap')});

  const screen=document.getElementById('screen');
  if(screen){new MutationObserver(()=>{selectPageMusic(screen);refreshToggle()}).observe(screen,{childList:true});selectPageMusic(screen)}
  refreshToggle();
 }
 document.addEventListener('DOMContentLoaded',init,{once:true});
 document.addEventListener('visibilitychange',sync);
 document.addEventListener('click',e=>{
  const target=e.target.closest('button,summary');if(!target||target.disabled)return;
  if(target.hasAttribute('data-settings')){const box=document.getElementById('game-settings');if(box&&!box.open){renderSettings();box.showModal()}return}
  if(target.matches(controls)){
   if(error&&enabled){wake()}else{toggle().then(refreshToggle)}
   refreshToggle();return;
  }
  if(!target.closest('main'))return;
  if(enabled&&ctx?.state!=='running'&&e.isTrusted)wake();
  if(target.matches('[data-act],[data-flick-command],[data-buy],[data-supply],[data-buy-boss-tickets],[data-forge-craft],[data-break-weapon],[data-card-exchange],[data-slot-expand],[data-mark-material]'))return;
  if(target.closest('.flick-duel'))return;
  effect('tap');
 },true);
 return {wake,toggle,battle,scene,effect,get currentScene(){return playing},get enabled(){return enabled},get error(){return error}};
})();
globalThis.gameAudio=flickAudio;