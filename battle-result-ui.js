/* Render battle recaps and navigation without coupling to state transitions. */
(() => {
 const escape = value => String(value ?? '').replace(/[&<>"']/g, ch =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
 const glyphs={
  laurel:'<path d="M11 21C5 19 2 14 4 8m9 13c6-2 9-7 7-13M5 13l3 2m-1 3 3 1m9-6-3 2m1 3-3 1M12 5l1.3 2.5 2.7.4-2 1.9.5 2.7-2.5-1.3-2.5 1.3.5-2.7-2-1.9 2.7-.4L12 5Z"/>',
  gate:'<path d="M4 20V7h3V4l3 2 2-2 2 2 3-2v3h3v13M3 21h18M8 20v-8l4-3 4 3v8m-4-11v11M4 10h3m10 0h3"/>',
  sword:'<path d="M19 4l2-1-1 4-9 10-4-4L19 4ZM5 14l5 5m-4-2-3 4m11-10 5-5"/>',
  ally:'<path d="M12 14c-3 0-5-3-5-6s1-4 5-4 5 1 5 4-2 6-5 6Zm-7 7v-2c0-2 2-3 5-4l2 1 2-1c3 1 5 2 5 4v2M4 7h2M5 6v2m13-1h2m-1-1v2"/>',
  shop:'<path d="M4 21h16M6 21V11m12 10V11M4 7l2-3h12l2 3v4c-2 2-4 2-6 0-1 2-3 2-4 0-2 2-4 2-6 0V7Zm0 0h16M9 20v-5h6v5"/>',
  clock:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2m-5-12h4m-2 0v2m6 1 2-2"/>',
  seal:'<path d="m12 2 8 5v10l-8 5-8-5V7l8-5Zm0 4 4 6-4 6-4-6 4-6ZM8 12h8"/>',
  flare:'<path d="M12 2c1 6 3 8 9 10-6 1-8 3-9 10-1-7-3-9-9-10 6-2 8-4 9-10Zm0 6v8m-4-4h8"/>',
  coin:'<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v10c0 1.8 3.1 3 7 3s7-1.2 7-3V7M5 12c0 1.6 3.1 3 7 3s7-1.4 7-3"/>',
  experience:'<path d="M4 9l8-6 8 6-8 6-8-6Zm0 5 8 6 8-6m-8-7v4m-2-2h4"/>',
  level:'<path d="m6 15 6-6 6 6M6 9l6-6 6 6M12 15v6m-4 0h8"/>',
  replay:'<path d="M4 5v5h5"/><path d="M4 10l2.2-2.7A8 8 0 1 1 4.9 17"/>',
  hub:'<path d="M4 11 12 4l8 7M6 10v10h12V10M10 20v-6h4v6M9 7V4h2"/>',
  rift:'<path d="m13 2-4 7 4 2-3 4 2 7m5-17 2 2 2 5-2 5-3 2M7 6 4 9l-1 4 2 5 3 2"/>',
  infinity:'<path d="M4 15c-2-2-2-6 1-7 3-1 6 1 8 4 2 3 4 5 7 4 3-2 3-6 0-8-3-1-5 1-8 4s-5 5-8 3Z"/>',
  forge:'<path d="M3 8h17l1 3-7 2-2 3v2h5v2H6v-2h4v-2L8 13l-3-1-2-4Z"/>',
  arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
  scroll:'<path d="M5 5h15l-2 3H7l-2-3Zm2 3v11l4 2 6-2V8m-7 4h4m-4 3h4"/>'
 };
 const icon=name=>'<svg class="result-glyph" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">'+(Object.hasOwn(glyphs,name)?glyphs[name]:glyphs.scroll)+'</svg>';
 const eventStyles={
  mode:['解放','gate'],reward:['攻略報酬','sword'],ally:['仲間','ally'],shop:['入荷','shop'],
  rta:['記録','clock'],seal:['限界突破','seal'],finale:['決着','flare'],notice:['お知らせ','scroll'],
  level:['成長','level'],quest:['次の目標','gate'],survival:['しのいだ','seal']
 };
 const targets={
  'data-retry':'replay','data-arena':'gate','data-home':'hub','data-rift-enter':'rift',
  'data-endless':'infinity','data-forge-limit':'forge','data-forge-slots':'forge',
  'data-next':'arrow','data-endless-next':'arrow','data-start':'replay',
  'data-dungeons':'gate','data-roam':'replay','data-roam-open':'gate','data-hunt':'gate',
  'data-recruit-open':'ally','data-recruit-next':'arrow','data-title':'scroll','data-suspend':'scroll','data-hunt-menu':'gate','data-invasion':'flare'
 };
 function button(row){
  if(!row||typeof row.target!=='string'||!row.label)return '';
  const match=/^(data-[a-z-]+)(?:=(?:"([a-zA-Z0-9_-]+)"|'([a-zA-Z0-9_-]+)'|([a-zA-Z0-9_-]+)))?$/.exec(row.target);
  if(!match||!Object.hasOwn(targets,match[1]))return '';
  const attr=match[1],value=row.value??match[2]??match[3]??match[4];
  if(value!==undefined&&!/^[a-zA-Z0-9_-]+$/.test(String(value)))return '';
  return '<button type="button" class="result-action'+(row.primary?' result-action-primary':'')+'" '+attr+
   (value===undefined?'':'="'+escape(value)+'"')+'>'+icon(row.icon||targets[attr])+'<span>'+escape(row.label)+'</span></button>';
 }
 function actions(rows){
  if(!Array.isArray(rows))return '';
  const buttons=rows.map(button).filter(Boolean);
  return buttons.length?'<nav class="result-actions count-'+Math.min(buttons.length,4)+'" aria-label="戦闘後の操作">'+buttons.join('')+'</nav>':'';
 }

 function images(input){
  const urls=(Array.isArray(input)?input:[input]).filter(x=>typeof x==='string'&&/^assets\/[a-zA-Z0-9_.\/-]+\.(?:png|webp|svg|jpe?g)(?:\?v=\d+)?$/i.test(x)&&!x.includes('..')).slice(0,3);
  if(!urls.length)return {markup:'',count:0};
  return {count:urls.length,markup:'<span class="result-event-gallery" aria-hidden="true">'+urls.map(src=>'<span class="result-event-frame"><img src="'+escape(src)+'" alt="" decoding="async" width="52" height="52"></span>').join('')+'</span>'};
 }
 function render({dialogue, speaker, events, loot, levelUp, levelDeferred, separated=false, actions:rows, won=true}={}){
  const line=typeof dialogue==='string'&&dialogue.trim()?'<div class="result-dialogue"><span class="result-dialogue-speaker">'+escape(speaker||'戦の余韻')+'</span><blockquote>'+escape(dialogue)+'</blockquote></div>':'';
  const records=(Array.isArray(events)?events:[]).map(event=>{
   if(!event||!String(event.text??'').trim())return '';
   const kind=Object.hasOwn(eventStyles,event.kind)?event.kind:'notice',[label,glyph]=eventStyles[kind];
   const art=images(event.art??event.imageSrc);
   return '<li class="result-event result-event-'+kind+(art.count?' result-event-has-art':'')+(art.count>1?' result-event-multi-art':'')+'">'+(art.markup||'<span class="result-event-glyph">'+icon(glyph)+'</span>')+'<div><small>'+escape(event.label||label)+'</small><strong>'+escape(event.text)+'</strong></div></li>';
  }).filter(Boolean);
  const rewards=(Array.isArray(loot)?loot:[]).map(reward=>{
   if(!reward||!reward.label||reward.value===undefined||reward.value===null)return '';
   const label=String(reward.label);
   const glyph=/経験|XP/i.test(label)?'experience':/レベル|Lv/i.test(label)?'level':/ゴールド|所持金|金貨|^G$/i.test(label)?'coin':'seal';
   return '<div class="result-amount result-amount-'+glyph+'"><dt>'+icon(glyph)+'<span>'+escape(label)+'</span></dt><dd>'+escape(reward.value)+'</dd></div>';
  }).filter(Boolean);
  if(separated)return records.length?'<section class="result-unlocks" aria-labelledby="result-unlocks-title"><h3 id="result-unlocks-title">解放</h3><ul class="result-events">'+records.join('')+'</ul></section>':'';
  if(!(line||records.length||rewards.length))return actions(rows);
  const outcome=won?'<span class="result-crest">'+icon('laurel')+'</span><h3>戦果</h3>':'<span class="result-crest">'+icon('scroll')+'</span><h3>戦いの記録</h3>';
  return '<section class="result-tablet'+(won?' result-victory':' result-defeat')+'" tabindex="-1" aria-label="'+(won?'戦果':'戦いの記録')+'">'+
   '<header class="result-title-rail">'+outcome+'</header>'+
   (rewards.length?'<dl class="result-amounts">'+rewards.join('')+'</dl>':'')+
   (levelUp?'<div class="result-level-up">'+icon('level')+'<div><strong>レベルアップ <span>Lv. '+escape(levelUp)+'</span></strong>'+(levelDeferred?'<small>能力は次の連戦から反映される。</small>':'')+'</div></div>':'')+line+
   (records.length?'<ul class="result-events">'+records.join('')+'</ul>':'')+
   '</section>'+actions(rows);
 }
 function recruit({name,art,line,place,more}){
  return '<section data-music="" class="card recruit-scene" aria-labelledby="recruit-title"><header><p class="kicker">仲間になった'+(place?' ／ '+escape(place):'')+'</p><h2 id="recruit-title" tabindex="-1">'+escape(name)+'</h2></header>'+
   '<div class="recruit-portrait">'+images(art).markup+'</div>'+
   (line?'<div class="result-dialogue"><span class="result-dialogue-speaker">'+escape(name)+'</span><blockquote>'+escape(line)+'</blockquote></div>':'')+
   actions([{target:'data-recruit-next',label:more?'次の仲間へ':'戦果に戻る',primary:true}])+'</section>';
 }
 globalThis.kijinResultUI=Object.freeze({render,actions,recruit});
})();

