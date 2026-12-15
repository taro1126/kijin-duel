/* Small SVG motifs for weapon trait procs. Shared poses, distinct silhouettes. */
(() => {
 const path=(d,kind='line')=>'<path class="trait-'+kind+'" d="'+d+'"/>';
 const bits=(coords)=>coords.map(([x,y,r=2])=>path('M'+x+' '+(y-r)+'l'+r+' '+r+'-'+r+' '+r+'-'+r+'-'+r+'Z','glint')).join('');
 const group=(kind,body)=>'<g class="trait-'+kind+'">'+body+'</g>';
 const slash=(extra)=>group('cut',
  path('M15 75Q58 59 111 25 90 60 15 75Z','shade')+
  path('M18 74Q60 58 106 29 79 55 18 74Z','edge')+
  path('M30 78Q76 65 102 46','fine')+extra);
 const shards=(extra)=>group('impact',
  path('M72 38 75 31 77 39 85 36 81 43 83 50 76 48 71 54 71 47 63 46Z','shade')+
  path('M65 43 75 44 80 37M76 45l5 6M75 44 71 49','fine')+extra);
 const wreath=(extra)=>group('ward',
  path('M25 64C23 45 38 26 60 24c20-1 35 11 39 27M27 66c3 10 14 17 27 18m12 0c12-1 23-7 29-16','shade')+
  path('M27 65C25 49 40 30 60 29c16-1 29 7 34 21M31 70c5 7 12 11 22 13m14 0c11-2 17-5 23-11','fine')+extra);
 const colors={
  moon:['#ae91d1','#f3ebff'],mend:['#b984d9','#ffecf7'],
  'charge-leaf':['#7d9854','#e9edaa'],'charge-wind':['#4aabac','#bff6e8'],
  fang:['#ae9a70','#fff3d5'],spear:['#819db4','#eefaff'],
  'chip-steel':['#b44f59','#ffd4ba'],'guard-wood':['#9c9d52','#e3efb1'],
  'guard-ghost':['#5c8dc9','#d6f0ff'],drain:['#815bad','#fad4f1'],
  'pierce-crystal':['#559ac7','#d9f7ff'],'pierce-bone':['#a69b86','#fcf3cd'],
  'pierce-rapier':['#856f9d','#faf1ff'],chain:['#c16650','#ffd4ae'],
  finish:['#c6954c','#fff0ae'],'chip-hammer':['#8966a8','#ebddff']
 };
 const fx={
  moon:group('rise',
   path('M87 24a26 26 0 1 0 4 43 25 25 0 0 1-4-43Z','shade')+
   path('M86 25c-14 8-16 29-4 39 3 3 6 4 10 4M58 58c5 11 15 17 28 15','fine')+
   bits([[52,35],[69,19],[92,52],[44,56,1],[67,75,1]])),
  mend:group('rise',
   path('M35 71c-8-8-4-17 2-21-2 9 2 15 7 18m25 11c10-10 10-17 4-28 8 5 12 16 3 22','shade')+
   path('M49 76C61 61 61 49 57 39m29 29c6-8 6-19 1-25','fine')+
   bits([[42,42],[57,38,2.8],[72,27,1.8],[88,42,1.6],[97,57,1.2],[27,58,1.6]])),
  'charge-leaf':slash(
   path('M32 54q12-5 18-17-11 1-18 17m34-14q16-6 20-17-12 3-20 17M51 72q-6 12-19 13 7-9 19-13','shade')+
   path('m34 52 12-11m22-3 14-11m-4 39 14-7','fine')+bits([[98,24,1.4],[26,59,1.4]])),
  'charge-wind':slash(path('M23 65c16-12 29-7 38-17 4-4 2-7-2-6M49 75q27-1 49-25c4-5 3-9-2-10M68 39q15-7 31-12','fine')),
  fang:group('cut',
   path('M32 68q30-6 64-32c-2 16-10 29-25 36 4-7 4-11 0-12-14 8-28 10-39 8Z','edge')+
   path('M28 75q25 0 40-8m22-25 11-9','fine')+bits([[70,43],[79,36,1.5],[104,27,2.5]])),
  spear:group('cut',
   path('M14 72 83 34 105 25 91 45 78 47 18 76Zm39-16 12 1 4 8-5-2-5-4Z','edge')+
   path('m75 45 19-11-11 13m-61 19 29-13','fine')+
   path('m64 46-6-4 9-6 3 7zm33 6 10-2-1 4-10 2z','shade')),
  'chip-steel':shards(path('m50 53 6 3-4 6-8-3 2-5zm-4-15 8-5 7 4-4 7-11-3zm42-4 4-7 10 1-4 10-7 1zm-1 19 9 1 3 8-10-2z','shade')+
   path('m21 65 47-21 21-12-13 14-6 2-46 21m24-30 6-3m37 21 5 3','edge')+bits([[97,40],[42,42,1.5],[83,59,1.2]])),
  'guard-wood':wreath(path('M28 67q12-8 22-9m-7-22 6 10m20-14-5 11m17 23-9 9M32 72l14-2','fine')+
   path('M42 55q8-12 20-12-4 11-20 12m23 12q10-11 21-10-6 12-21 10m-23 3q10-1 16 5-8 5-16-5','edge')),
  'guard-ghost':wreath(path('M39 61c-3-7 4-8 6-17 6 9 9 11 2 19m36 1c-4-7-9-8-3-18-1 7 7 7 8 12m-34 9c7 11 16 11 23 4','edge')+
   path('M30 59q12-25 34-25c8 0 14 4 19 8m-59 9 1-6','fine')+bits([[64,45],[60,60,1.2],[46,73,1.5]])),
  drain:group('draw',
   path('M98 33C77 32 73 45 70 56S42 70 25 62q25 12 45 3c15-7 14-20 28-32Z','shade')+
   path('M95 36C78 34 75 54 66 60s-23 9-39 4m63-19c-4 17-16 27-33 28','fine')+
   bits([[86,47,2.4],[74,56],[61,65,2.8],[47,65,1.5],[32,63,1.7]])),
  'pierce-crystal':shards(path('m34 66 41-23 7-10 25-8-19 16-11 2-38 26z','edge')+
   path('m79 31 6-8 7-1-3 7zm18 10 13-2-3 5-8 2zm-21 12 10-3-4 10z','shade')+
   path('m38 65 39-23 23-14m-20 6 8-7','fine')),
  'pierce-bone':shards(path('m35 66 33-21q11-6 14-16l9 3q-2 11-8 14l-4-1-9 5-4 2-27 19Z','edge')+
   path('M63 41q8-10 13-10 2 5-4 10m14 10q12 0 15-10-10 3-15 10m-13 1q6 8 18 8-5-7-18-8','shade')+
   path('m70 44 12-9m1 20 6 3','fine')),
  'pierce-rapier':shards(path('M22 71 105 29 76 48Z','edge')+
   path('m62 45 9 12m-11-9 6-5m37-17 11-5m-10 9 10 4','fine')+bits([[104,27],[91,40,1.4],[83,51,1.7]])),
  chain:group('cut',
   path('M22 69q46-13 75-46-9 21-32 33Q37 68 22 69Zm19 11q35-11 65-42-10 21-30 31-20 8-35 11Z','edge')+
   path('M19 71q27-4 43-12m9 15 20-11','fine')+bits([[98,25],[104,42,1.6],[90,62,1.1]])),
  finish:group('impact',
   path('M16 75Q63 52 110 18 79 59 16 75Z','edge')+
   path('m78 31 5 13 15 2-14 5-3 15-5-14-15-3 14-5Z','shade')+
   path('M26 72q40-18 78-49M75 39l14 17m-13 0 11-15','fine')+
   bits([[89,30],[100,40,1.7],[64,59],[51,59,1.5]])),
  'chip-hammer':shards(path('M30 65q19 9 39-5m-34-6q17 7 32-4m18-9q18-2 25-18m-18 21q11-1 15-7','fine')+
   path('m50 36 9-5 8 6-3 9-8 2-6-6zm34 19 8-3 6 4-2 7-8-1zm10-28 7-3 3 5-5 5z','shade')+
   path('m54 39 5-5 6 3m25 17 4 3','edge'))
 };
 function render(kind){
  if(typeof kind!=='string'||!Object.hasOwn(fx,kind))return '';
  const [shadow,light]=colors[kind];
  return '<svg class="gear-proc weapon-fx weapon-fx-'+kind+'" viewBox="0 0 120 100" aria-hidden="true" focusable="false" style="--trait-ink:'+shadow+';--trait-light:'+light+'">'+fx[kind]+'</svg>';
 }
 globalThis.kijinTraitFx=Object.freeze({render});
})();

