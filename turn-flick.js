
(() => {
 const root=document.getElementById('screen');
 let gesture=null;
 const min=24, flight=175;
 const direction=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down';
 function clean(){
  if(!gesture)return;
  const {pad}=gesture;gesture=null;
  delete pad.dataset.holding;delete pad.dataset.aim;
  pad.style.removeProperty('--drag-x');pad.style.removeProperty('--drag-y');
 }
 root.addEventListener('pointerdown',e=>{
  const center=e.target.closest('[data-turn-center]');
  if(!center||e.button!==0||!e.isPrimary||gesture)return;
  const pad=center.closest('[data-turn-pad]');if(pad.dataset.flight)return;
  const bounds=pad.getBoundingClientRect();
  gesture={pad,id:e.pointerId,x:e.clientX,y:e.clientY,rx:Math.min(79,bounds.width*.245),ry:Math.min(62,bounds.height*.34)};
  pad.dataset.holding='1';center.setPointerCapture(e.pointerId);
 });
 root.addEventListener('pointermove',e=>{
  if(gesture?.id!==e.pointerId)return;
  const {pad,x,y,rx,ry}=gesture,dx=e.clientX-x,dy=e.clientY-y,d=direction(dx,dy);
  const distance=Math.hypot(dx,dy),normal=Math.hypot(dx/rx,dy/ry);
  const edge=distance/(normal||1);
  const follow=Math.min(edge*.91, distance*.89);
  const spring=normal>.68?Math.min(edge, follow+(edge-follow)*(1-Math.exp(-(normal-.68)*1.45))):follow;
  const scale=spring/(distance||1);
  pad.style.setProperty('--drag-x',(dx*scale).toFixed(2)+'px');
  pad.style.setProperty('--drag-y',(dy*scale).toFixed(2)+'px');
  if(Math.hypot(dx,dy)>10&&pad.querySelector('[data-turn-dir="'+d+'"]:not(:disabled)'))pad.dataset.aim=d;
  else delete pad.dataset.aim;
 });
 root.addEventListener('pointerup',e=>{
  if(gesture?.id!==e.pointerId)return;
  const {pad,x,y}=gesture,dx=e.clientX-x,dy=e.clientY-y;clean();
  if(Math.hypot(dx,dy)<min)return;
  const d=direction(dx,dy),button=pad.querySelector('[data-turn-dir="'+d+'"]:not(:disabled)');
  if(!button)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){button.click();return}
  pad.dataset.flight=d;
  setTimeout(()=>{if(!pad.isConnected)return;delete pad.dataset.flight;button.click()},flight);
 });
 for(const type of ['pointercancel','lostpointercapture'])root.addEventListener(type,e=>{if(gesture?.id===e.pointerId)clean()});
 root.addEventListener('click',e=>{if(e.target.closest('[data-turn-pad][data-flight]')){e.preventDefault();e.stopImmediatePropagation()}},true);
})();
