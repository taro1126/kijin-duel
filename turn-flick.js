
(() => {
 const root=document.getElementById('screen');
 let gesture=null;
 const min=24,flight=245;
 const direction=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down';
 const activeButton=(p,d)=>p.querySelector('[data-turn-dir="'+d+'"]:not(:disabled)');
 function tick(){
  try{navigator.vibrate?.(12)}catch{}
 }
 function clean(){
  if(!gesture)return;
  const {pad}=gesture;gesture=null;
  delete pad.dataset.holding;delete pad.dataset.aim;delete pad.dataset.contact;
  pad.style.removeProperty('--drag-x');
  pad.style.removeProperty('--drag-y');
 }
 root.addEventListener('pointerdown',e=>{
  const center=e.target.closest('[data-turn-center]');
  if(!center||e.button!==0||!e.isPrimary||gesture)return;
  const pad=center.closest('[data-turn-pad]');if(pad.dataset.flight)return;
  const bounds=pad.getBoundingClientRect(),r=center.getBoundingClientRect();
  const buttons=Object.fromEntries([...pad.querySelectorAll('[data-turn-dir]:not(:disabled)')].map(b=>[b.dataset.turnDir,b.getBoundingClientRect()]));
  gesture={pad,id:e.pointerId,x:e.clientX,y:e.clientY,rx:Math.min(58,bounds.width*.185),ry:Math.min(46,bounds.height*.285),cx:(r.left+r.right)/2,cy:(r.top+r.bottom)/2,r:r.width*.46,buttons,buzzed:false};
  pad.dataset.holding='1';center.setPointerCapture(e.pointerId);
 });
 root.addEventListener('pointermove',e=>{
  if(gesture?.id!==e.pointerId)return;
  const {pad,x,y,rx,ry,cx,cy,r,buttons}=gesture,dx=e.clientX-x,dy=e.clientY-y,d=direction(dx,dy);
  const distance=Math.hypot(dx,dy),normal=Math.hypot(dx/rx,dy/ry);
  const edge=distance/(normal||1),follow=Math.min(edge*.9,distance*.73);
  const spring=normal>.72?Math.min(edge,follow+(edge-follow)*(1-Math.exp(-(normal-.72)*1.2))):follow;
  const scale=spring/(distance||1),xx=dx*scale,yy=dy*scale;
  pad.style.setProperty('--drag-x',xx.toFixed(2)+'px');pad.style.setProperty('--drag-y',yy.toFixed(2)+'px');
  const b=buttons[d];
  if(distance>12&&b)pad.dataset.aim=d;else delete pad.dataset.aim;
  const gapX=b?Math.max(0,b.left-(cx+xx),cx+xx-b.right):Infinity;
  const gapY=b?Math.max(0,b.top-(cy+yy),cy+yy-b.bottom):Infinity;
  const fingerInside=b&&e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom;
  if(distance>=min&&(fingerInside||Math.hypot(gapX,gapY)<=r)){
   if(pad.dataset.contact!==d){pad.dataset.contact=d;if(!gesture.buzzed){tick();gesture.buzzed=true}}
  }else delete pad.dataset.contact;
 });
 root.addEventListener('pointerup',e=>{
  if(gesture?.id!==e.pointerId)return;
  const {pad,x,y,buzzed}=gesture,dx=e.clientX-x,dy=e.clientY-y;clean();
  if(Math.hypot(dx,dy)<min)return;
  const d=direction(dx,dy),button=activeButton(pad,d);if(!button)return;
  if(!buzzed)tick();
  const receipt=pad.querySelector('[data-turn-confirm]');
  receipt.textContent=button.dataset.turnLabel+'！';receipt.hidden=false;pad.dataset.flight=d;
  setTimeout(()=>{if(!pad.isConnected)return;delete pad.dataset.flight;button.click()},matchMedia('(prefers-reduced-motion: reduce)').matches?180:flight);
 });
 for(const type of ['pointercancel','lostpointercapture'])root.addEventListener(type,e=>{if(gesture?.id===e.pointerId)clean()});
 root.addEventListener('click',e=>{if(e.target.closest('[data-turn-pad][data-flight]')){e.preventDefault();e.stopImmediatePropagation()}},true);
})();
