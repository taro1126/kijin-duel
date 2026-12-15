'use strict';
(() => {
 const html=document.documentElement,splash=document.getElementById('launch-splash');
 if(!splash||!html.classList.contains('app-cold-start'))return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,started=Number(html.dataset.launchStart);
 const delay=reduced?0:Math.max(0,270-(performance.now()-started));
 setTimeout(()=>{
  splash.classList.add('is-ready');
  setTimeout(()=>html.classList.remove('app-cold-start'),reduced?0:160);
 },delay);
})();
