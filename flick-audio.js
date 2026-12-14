const flickAudio=(()=>{
 const storageKey='tame-no-itte:flick-audio';
 let enabled=false,playing=false,ctx=null,master,music,fx,noise=null,loop=0,next=0,cursor=0,error=false;
 try{enabled=localStorage.getItem(storageKey)==='on'}catch{}
 function setup(){
  if(ctx)return true;
  const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
  if(!Audio)return false;
  ctx=new Audio();master=ctx.createGain();music=ctx.createGain();fx=ctx.createGain();
  master.gain.value=0;music.gain.value=0;fx.gain.value=.55;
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
 async function wake(){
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
 // Original 8-bar D-minor loop. Short low strings and a spare bell melody.
 const chords=[[38,50,57,62,65],[38,50,57,60,65],[34,46,53,58,62],[36,48,55,60,64],
               [38,50,57,62,65],[41,53,60,65,69],[34,46,53,58,62],[33,45,52,57,61]];
 const melody=[[74,77,76,72],[69,null,72,74],[70,74,77,74],[72,76,74,null],
               [74,77,81,79],[77,null,74,72],[70,74,77,76],[73,76,69,null]];
 const beat=60/108;
 function schedule(){
  if(!ctx||ctx.state!=='running'||!playing||!enabled||document.hidden)return;
  const now=ctx.currentTime;if(next<now-.13)next=now+.035;
  while(next<now+.16){
   const bar=Math.floor(cursor/8)%8,p=cursor%8,ch=chords[bar];
   if(p===0||p===4)tone(music,next,ch[0]+(p?7:0),.62,.11,'triangle',null,540);
   tone(music,next,ch[[1,2,3,2,4,2,3,1][p]],.34,.063,'triangle',null,1400);
   if(p%2===0){
    const n=melody[bar][p/2];
    if(n!==null){tone(music,next,n,.55,.066,'sine');tone(music,next+.018,n+12,.23,.016,'sine')}
   }
   if(p===0||p===4)brush(music,next,.09,.038,220,110);
   next+=beat/2;cursor++;
  }
 }
 function sync(){
  if(!ctx)return;
  const audible=enabled&&!document.hidden&&ctx.state==='running';
  const run=audible&&playing;
  ramp(master,audible ? .8 : 0);ramp(music,run ? .36 : 0);
  if(run&&!loop){next=ctx.currentTime+.044;schedule();loop=setInterval(schedule,45)}
  else if(!run&&loop){clearInterval(loop);loop=0}
 }
 function battle(on){
  if(on===false)cursor=0;
  playing=on;sync();
 }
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
  }else if(kind==='wait'){
   tone(fx,t,49,.09,.09,'sine',43);
  }else if(kind==='win'||kind==='loss'){
   (kind==='win'?[62,65,69,74]:[64,60,57]).forEach((n,i)=>tone(fx,t+i*.12,n,.37,.105,'triangle'));
  }
 }
 document.addEventListener('visibilitychange',sync);
 return {wake,toggle,battle,effect,get enabled(){return enabled},get error(){return error}};
})();