
const blades=[{name:'火紋の剣',desc:'必殺：9ダメージ。盾を貫く。',spell:9,need:0,tip:'盾構えには必殺が通る。'},{name:'霜の剣',desc:'必殺：8ダメージ。このターンの敵の攻撃を止める。',spell:8,need:1,tip:'敵の大技に合わせると強い。'},{name:'月喰いの剣',desc:'必殺：8ダメージ＋HPを4回復。盾には弱い。',spell:8,need:2,tip:'減ったHPを取り返せる。'}];
const foes=[
{name:'灰盾の番兵',symbol:'盾',hp:12,quote:'「構えたらためる。盾を下ろしたら攻める。それだけだ」',script:['wall','jab','jab','wall','jab']},
{name:'白角の魔獣',symbol:'角',hp:23,quote:'身を低くした。踏ん張った脚が床を削る。',script:['heavy','jab','jab','wall']},
{name:'鏡の剣士',symbol:'鏡',hp:26,quote:'こちらの構えを、鏡写しに真似ている。',script:['wall','heavy','jab','wall','jab']}];
const moves={jab:{label:'牽制',detail:'軽い攻撃 · 3ダメージ',damage:3},wall:{label:'盾構え',detail:'普通の斬撃を軽減する。攻撃は来ない。',damage:0},heavy:{label:'大振り',detail:'強い攻撃 · 8ダメージ',damage:8}};
const armors=[
{name:'旅の服',desc:'気力2から開始。初手から必殺を狙いやすい。',level:1,mp:2,flat:0,charge:4,block:4,max:0},
{name:'革の胸当て',desc:'ため中の追加ダメージを＋4から＋2に。',level:2,mp:1,flat:0,charge:2,block:4,max:2},
{name:'鉄の鎧',desc:'受ける攻撃を1軽減。ただし「ため」は気力＋1。',level:4,mp:1,flat:1,charge:4,block:4,max:4}];
const wild=[
{name:'苔むす番人',symbol:'苔',hp:17,quote:'苔のついた盾の向こうから、丸い目がのぞく。',script:['wall','jab','jab','heavy'],xp:3},
{name:'風切りイタチ',symbol:'風',hp:19,quote:'足元を駆け回り、隙を探している。',script:['jab','jab','heavy','wall'],xp:3},
{name:'遠吠えの狼',symbol:'狼',hp:22,quote:'鼻を鳴らし、少し離れて足を止めた。',script:['wall','heavy','jab','jab'],xp:4},
{name:'石の守護者',symbol:'石',hp:25,quote:'石の腕がゆっくりと動く。',script:['wall','heavy','wall','jab','heavy'],xp:5},
{name:'金色の影',symbol:'金',hp:29,quote:'森の奥から、金色の瞳がこちらを見ている。',script:['heavy','wall','jab','heavy','wall'],xp:8,rare:true}];
const levels=[0,3,7,12,19,28,39,52,67,84,103,124];
const MP_MAX=7, spellCost=g=>blades[g.b].cost||3;
const heroes=[
 {name:'旅の剣士',hint:'最初から',desc:'クセのない標準型。'},
 {name:'盾守',hint:'決闘で1勝',desc:'最大HP＋4。「まもり」で気力＋1。'},
 {name:'火術師',hint:'連戦を1回クリア',desc:'最大HP−4。戦闘開始時の気力＋1、必殺ダメージ＋3。連戦では開始時のみ気力が増える。'},
 {name:'崖っぷちの剣鬼',hint:'連戦を3回クリア',desc:'最大HP−8。「ため」で気力がさらに＋1、ため中の被ダメージはさらに＋5。気力満タンからの必殺はダメージ＋8。'}
];
const role=g=>heroes[g.c]||heroes[0];
const chargeRisk=g=>Math.max(0,armors[g.a].charge+(g.c===3?5:0)-(g.perks?.risk||0));
function level(xp){return levels.filter(n=>n<=xp).length}
function encounter(lv,rand=Math.random){const rareChance=lv>=3?.15:0;const roll=rand();if(roll<rareChance)return 4;const count=lv>=2?4:3;return Math.min(count-1,Math.floor((roll-rareChance)/(1-rareChance)*count))}
function foeOf(g){return g.targeted?allMonsters[g.huntIndex]:(g.run?trail:g.wild?wild:foes)[g.e]}
function rollDamage(base,rand){return base>0?Math.max(1,base+Math.floor(rand()*3)-1):0}
function fresh(e,b=0,a=0,lv=1,isWild=false,c=0,cards=[]){
 const armor=armors[a], foe=(isWild?wild:foes)[e];const perks=cardBoost(cards),max=23+(lv-1)*2+armor.max+([0,4,-4,-8][c]||0)+(perks.hp||0);
 return {e,b,a,lv,c,wild:isWild,turn:0,hp:max,max,foe:foe.hp,mp:Math.min(MP_MAX,armor.mp+(c===2?1:0)+(perks.start||0)),perks,cards,logs:[],end:null};
}
function reacting(g){return foeOf(g).reactive===true&&g.chargeStreak>=2}
function planIntent(g,rand=Math.random){
 const f=foeOf(g);
 if(reacting(g))return 'heavy';
 if(f.randomMoves){const x=rand();return x<.45?'jab':x<.75?'wall':'heavy'}
 if(isHidden(g))return ['jab','wall','heavy'][Math.floor(rand()*3)];
 return f.script[g.turn%f.script.length]
}
function intent(g){return g.nextMove||planIntent(g)}
function step(g,a,rand=Math.random){
 if(g.end||!['attack','charge','guard','spell'].includes(a)||(a==='spell'&&g.mp<spellCost(g)))return g;
 const n={...g,logs:[...g.logs]}, m=g.nextMove||planIntent(g,rand), raw=moves[m].damage, armor=armors[g.a];
 const d=rollDamage(raw,rand),atk=Math.floor(g.lv/2),perks=g.perks||{},blade=blades[g.b];
 let msg='',hit=0,hurt=d;
 if(a==='attack'){hit=m==='wall'?1:rollDamage(5+atk+(blade.attack||0)+(perks.atk||0),rand);msg='こうげき：'+hit+'ダメージ。'}
 if(a==='charge'){n.mp=Math.min(MP_MAX,n.mp+chargeGain(g));hurt=d?d+chargeRisk(g):0;msg='ため：気力＋'+(n.mp-g.mp)+'。'+(d?' 無防備で被ダメージ＋'+chargeRisk(g)+'。':'')}
 if(a==='guard'){hurt=Math.ceil(d/armor.block)-(perks.guard||0);msg='まもり：被ダメージを抑えた。';n.mp=Math.min(MP_MAX,g.mp+(g.c===1?1:0)+(perks.guardKi||0));if(n.mp>g.mp)msg+=' 気力＋'+(n.mp-g.mp)+'。'}
 if(a==='spell'){n.mp-=spellCost(g);const boost=g.c===2?3:g.c===3&&g.mp===MP_MAX?8:0;hit=rollDamage(blade.spell+atk+boost+(perks.spell||0),rand);if(m==='wall'&&g.b!==0)hit=Math.ceil(hit/2);if(g.b===1)hurt=0;const heal=(blade.heal||(g.b===2?4:0))+(perks.heal||0);if(heal)n.hp=Math.min(g.max,n.hp+heal);msg='必殺・'+blades[g.b].name+'：'+hit+'ダメージ。'+(g.c===3&&boost?' 満タンの一撃！':'')+(g.b===1&&d?' 敵の攻撃を止めた。':heal?' HPを回復。':'')}
 hurt=Math.max((a==='charge'&&d&&chargeRisk(g)>0)?1:0,hurt-armor.flat-(perks.def||0));
 n.foe=Math.max(0,g.foe-hit);if(n.foe&&hurt){n.hp=Math.max(0,n.hp-hurt);msg+=' '+hurt+'ダメージを受けた。'}
 n.turn++;n.chargeStreak=a==='charge'?(g.chargeStreak||0)+1:0;n.end=n.foe===0?'win':n.hp===0?'loss':null;n.nextMove=n.end?null:planIntent(n,rand);n.logs.unshift(msg);return n;
}
function medal(g){return g.end==='win'?1+(g.turn<=7?1:0)+(g.hp>=Math.ceil(g.max*.4)?1:0):0}
function victories(p){return Object.values(p).filter(v=>Number(v)>0).length}

blades.push(
 {name:'雷鳴の剣',desc:'必殺（気力5）：15ダメージ。盾には半減。',spell:15,cost:5,drop:true,tip:'敵の盾が下がった手を狙おう。'},
 {name:'宵月の剣',desc:'必殺：8ダメージ＋HPを6回復。盾には半減。',spell:8,heal:6,drop:true,tip:'必殺で連戦中の体力を立て直せる。'});
armors.push(
 {name:'毛皮の外套',desc:'まもりが強く、ため中の追加ダメージは＋1。',drop:true,mp:1,flat:0,charge:1,block:5,max:1},
 {name:'黒曜の鎧',desc:'HP＋3、受ける攻撃を2軽減。ただし「ため」は気力＋1。',drop:true,mp:1,flat:2,charge:4,block:4,max:3,gain:1});
const trail=[
 {name:'沼地のスライム',symbol:'沼',hp:13,style:'守り多め',script:['wall','jab','wall','jab'],xp:2,tier:0,loot:'a3'},
 {name:'草原の突進獣',symbol:'牙',hp:15,style:'攻め多め',script:['jab','heavy','wall','jab'],xp:2,tier:0,loot:'a3'},
 {name:'森の古兵',symbol:'森',hp:17,style:'最初に大振り',script:['heavy','wall','jab','wall'],xp:3,tier:0,loot:'b3'},
 {name:'洞窟の鎧虫',symbol:'甲',hp:20,style:'盾で粘る',script:['wall','jab','wall','heavy'],xp:3,tier:1,loot:'a3'},
 {name:'霞の獣',symbol:'霞',hp:19,style:'ときどき予告不能',script:['wall','jab','wall','jab'],xp:4,tier:1,loot:'b3',masked:true},
 {name:'岩尾のサソリ',symbol:'尾',hp:21,style:'毎ターン行動を抽選',randomMoves:true,script:['jab'],xp:4,tier:1,loot:'b3'},
 {name:'幻灯の狐',symbol:'幻',hp:20,style:'レア・ときどき予告不能',script:['wall','jab','wall','jab'],xp:6,tier:1,loot:'b4',masked:true,rare:true},
 {name:'門番ゴーレム',symbol:'門',hp:25,style:'ためを連続すると反撃',reactive:true,script:['wall','jab','wall','jab','heavy'],xp:6,tier:2,loot:'a4',boss:true},
 {name:'影喰いの王',symbol:'王',hp:24,style:'ときどき予告不能',script:['wall','jab','wall','heavy'],xp:6,tier:2,loot:'b4',boss:true,masked:true}
];
for(const [monster] of dungeonData.additions)trail.push(monster);
function isHidden(g){return Boolean(foeOf(g).masked&&g.turn%3===1)}
function chargeGain(g){return (armors[g.a].gain||(g.a===2?1:2))+(g.c===3?1:0)}
const itemFor=id=>({b:blades,a:armors}[id[0]][Number(id.slice(1))]);


const spriteData={"figures":["assets/characters/traveler.webp","assets/characters/shield-warden.webp","assets/characters/fire-mage.webp","assets/characters/edgeblade.webp","assets/enemies/gate-golem.webp","assets/enemies/shadow-king.webp","assets/enemies/ghost-fox.webp","assets/enemies/golden-shadow.webp","assets/enemies/ash-guard.webp","assets/enemies/whitehorn.webp","assets/enemies/mirror-knight.webp","assets/enemies/moss-sentinel.webp","assets/enemies/wind-weasel.webp","assets/enemies/howling-wolf.webp","assets/enemies/stone-guardian.webp","assets/enemies/swamp-slime.webp","assets/enemies/grassland-charger.webp","assets/enemies/forest-veteran.webp","assets/enemies/armored-beetle.webp","assets/enemies/mist-beast.webp","assets/enemies/rocktail-scorpion.webp"],"gear":["assets/weapons/fire-rune-sword.webp","assets/weapons/frost-sword.webp","assets/weapons/moon-eater-sword.webp","assets/weapons/thunder-sword.webp","assets/weapons/twilight-sword.webp","assets/armor/traveler-clothes.webp","assets/armor/leather-breastplate.webp","assets/armor/iron-armor.webp","assets/armor/fur-mantle.webp","assets/armor/obsidian-armor.webp"]};
const enemySprites={'門番ゴーレム':4,'影喰いの王':5,'幻灯の狐':6,'金色の影':7,'灰盾の番兵':8,'白角の魔獣':9,'鏡の剣士':10,'苔むす番人':11,'風切りイタチ':12,'遠吠えの狼':13,'石の守護者':14,'沼地のスライム':15,'草原の突進獣':16,'森の古兵':17,'洞窟の鎧虫':18,'霞の獣':19,'岩尾のサソリ':20};
for(const [monster,asset] of dungeonData.additions){enemySprites[monster.name]=spriteData.figures.length;spriteData.figures.push('assets/enemies/'+asset+'.webp');}
function art(set,i,extra=''){
 const asset=spriteData[set][i];
 return asset?'<img alt="" class="'+extra+'" src="'+asset+'">':'';
}
function displayArt(set,i,label){return '<figure class="sprite-card">'+art(set,i,set==='gear'?'is-gear':'')+'<figcaption>'+label+'</figcaption></figure>'}
function faceoff(g,f){
 const sprite=art('figures',enemySprites[f.name])||'<span class="badge" aria-hidden="true">'+f.symbol+'</span>';
 return '<div class="faceoff" aria-hidden="true"><figure>'+art('figures',g.c??0)+'<figcaption>'+role(g).name+'</figcaption></figure><figure>'+sprite+'<figcaption>'+f.name+'</figcaption></figure></div>';
}
const root=document.getElementById('screen');
let progress=blankProgress(),saved=true,g=null,run=null;
const count=()=>victories(progress.best);
function eligibleHero(i){return Boolean(heroes[i])&&(i===0||i===1&&count()>=1||i===2&&progress.clears>=1||i===3&&progress.clears>=3)}
function eligibleBlade(i){return Boolean(blades[i]&&(blades[i].drop?progress.loot['b'+i]:i===0||i===1&&dungeonClearCount('forest')>0||i===2&&dungeonClearCount('cave')>0))}
function eligibleArmor(i){const a=armors[i];return a&&(a.drop?Boolean(progress.loot['a'+i]):a.level<=level(progress.xp)&&(i!==2||dungeonClearCount('forest')>0))}
const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
function option(i,x,selected,allowed,hint){return '<option value="'+i+'" '+(selected===i?'selected ':'')+(allowed?'':'disabled')+'>'+x.name+(allowed?'':'（'+hint+'）')+'</option>'}
function equipmentOptions(items,selected,eligible){return items.map((x,i)=>eligible(i)?option(i,x,selected,true,''):'').join('')}
function home(){
 g=null;run=null;const lv=level(progress.xp);if(!eligibleHero(progress.hero))progress.hero=0;if(!eligibleBlade(progress.weapon))progress.weapon=0;
 if(!eligibleArmor(progress.armor))progress.armor=0;
 const next=levels[lv];
 root.innerHTML=homeNavigation()+campaignHome()+'<section class="card"><p class="kicker">成長と装備</p><h2>レベル '+lv+'</h2><p>経験値 '+progress.xp+(next!==undefined?' / 次のレベル '+next:'（最大レベル）')+' ・装備込みHP '+fresh(0,progress.weapon,progress.armor,lv,false,progress.hero,loadoutCards()).max+' ・攻撃補正 ＋'+(Math.floor(lv/2)+(blades[progress.weapon].attack||0)+(cardBoost(loadoutCards()).atk||0))+'</p><div class="loadout-art">'+displayArt('figures',progress.hero,heroes[progress.hero].name)+gearFigure('b',progress.weapon,blades[progress.weapon].name)+gearFigure('a',progress.armor,armors[progress.armor].name)+'</div><div class="hero"><label for="hero">プレイキャラクター</label><select id="hero">'+equipmentOptions(heroes,progress.hero,eligibleHero)+'</select><small>'+heroes[progress.hero].desc+'</small></div><div class="gear"><div><label for="weapon">武器</label><select id="weapon">'+equipmentOptions(blades,progress.weapon,eligibleBlade)+'</select><small>'+blades[progress.weapon].desc+'</small></div><div><label for="armor">防具</label><select id="armor">'+equipmentOptions(armors,progress.armor,eligibleArmor)+'</select><small>'+armors[progress.armor].desc+'</small></div></div>'+cardsHome()+'</section>'+
 '<section class="card"><h2>決闘</h2><div class="stack">'+foes.map((f,i)=>'<button data-enemy="'+i+'" class="challenge" '+(duelOpen(i)?'':'disabled')+'><span class="enemy-option">'+art('figures',enemySprites[f.name])+'<span>'+f.name+'</span></span><span class="gold">'+(duelOpen(i)?stars(progress.best[i]||0):duelRequirement(i))+'</span></button>').join('')+'</div><p class="muted">勝利・7手以内・HPを40%以上残すと★3。'+(!saved?' このブラウザでは記録を保存できません。':'')+'</p></section>'+
 roamHome()+trailHome()+catalogHome()+'<section class="card catalog-entry"><div><p class="kicker">CRAFT</p><h2>工房</h2><p>素材で武器・防具と交換</p></div><button data-forge>工房へ</button></section>';
}
function fill(cur,max){return '<div class="bar" aria-hidden="true"><span style="width:'+Math.round(cur/max*100)+'%"></span></div>'}
function fight(focus){
 const f=foeOf(g), m=moves[intent(g)], armor=armors[g.a],charge=chargeGain(g),cost=spellCost(g);
 const title=g.end==='win'?'勝利'+(g.run||g.wild?'':' '+stars(medal(g))):g.end==='loss'?'敗北':'第 '+(g.turn+1)+' 手';
 const forecast=(reacting(g)?'連続でためるのを見て、大振りに切り替えた。 ':'')+(isHidden(g)?'攻撃か守りか、予告ではわからない。':m.damage?'基本 '+(m.damage-1)+'〜'+(m.damage+1)+' ダメージ':'このターンは攻撃してこない。');
 const reward=g.reward===undefined?'':(g.reward?'経験値 ＋'+g.reward:'レベル上限')+(g.levelUp?'。レベル '+g.levelUp+' に上がった！'+(g.run?'（能力は次の連戦から反映）':''):'');
 root.innerHTML='<section class="card '+(g.run?'dungeon-pick theme-'+run.def.id:'')+'"><p class="kicker">'+(g.run?run.def.name+' '+(run.round+1)+' / '+run.def.rounds+' ・ ':g.wild?'遠征 / ':'決闘 / ')+title+'</p><h2>'+f.name+'</h2><p class="muted">'+(f.quote||f.style||'')+'</p>'+faceoff(g,f)+'<div class="stats"><div><strong>自分のHP '+g.hp+' / '+g.max+'</strong>'+fill(g.hp,g.max)+'</div><div class="foe"><strong>敵 HP '+g.foe+' / '+f.hp+'</strong>'+fill(g.foe,f.hp)+'</div></div><p class="meter">気力 '+g.mp+' / '+MP_MAX+' <span class="muted">｜'+role(g).name+'・'+blades[g.b].name+'・'+armor.name+(g.cards?.length?'・'+g.cards.map(cardName).join('・'):'')+'</span></p>'+
 (g.modeUnlock?'<p class="gold" role="status">「'+g.modeUnlock+'」が解放された！</p>':'')+
 (g.gearReward?'<p class="gold" role="status">攻略報酬：'+g.gearReward+'。拠点で装備できる！</p>':'')+
 (!g.end&&!g.run&&!g.wild&&g.e===0&&!progress.best[0]?'<p class="tutorial">最初の決闘：敵が盾を構えている間は「ため」、盾を下ろしたら「こうげき」か「必殺」。大きな攻撃は「まもり」でしのごう。</p>':'')+
 (g.unlocked?.length?'<p class="gold">仲間になった：'+g.unlocked.join('、')+'！</p>':'')+
 (g.end&&g.run?trailResult(reward):g.end?'<p class="gold">'+reward+'</p>'+dropResult()+'<div class="btnrow"><button '+(g.wild?(g.targeted?'data-hunt="'+g.huntIndex+'"':'data-roam'):'data-retry')+'>'+(g.wild?(g.targeted?'同じ敵を狙う':'もう一度探索'):'もう一戦')+'</button>'+(g.wild?'<button data-roam-open>遠征メニュー</button>':'')+'<button data-home>拠点へ</button></div>':'<div class="intent"><strong class="gold">敵の予告：'+(isHidden(g)?'？？？':m.label)+'</strong><br>'+forecast+'</div><div class="choices"><button data-act="attack">こうげき</button><button data-act="charge">ため <small>＋'+charge+'</small></button><button data-act="guard">まもり'+(g.c===1?' <small>＋1</small>':'')+'</button><button data-act="spell" '+(g.mp<cost?'disabled':'')+'>必殺 <small>−'+cost+'</small></button></div><p class="muted">ため中に攻撃されると追加で'+chargeRisk(g)+'ダメージ。'+(g.c===3&&g.mp===MP_MAX?' 今の必殺はダメージ＋8。':blades[g.b].tip)+'</p>')+
 '<p id="result" aria-live="polite" class="muted">'+(g.logs[0]||'')+'</p>'+(g.logs.length>1?'<ol class="log">'+g.logs.slice(1,4).map(l=>'<li>'+l+'</li>').join('')+'</ol>':'')+(!g.end?'<div class="btnrow"><button data-home>拠点へ戻る</button></div>':'')+'</section>';
 if(focus)(root.querySelector('[data-act="'+focus+'"]:not([disabled])')||root.querySelector('[data-next], [data-start], [data-roam], [data-retry], [data-home]')||root.querySelector('[data-act="attack"]'))?.focus()
}
function begin(i,roam=false){run=null;g=fresh(i,progress.weapon,progress.armor,level(progress.xp),roam,progress.hero,loadoutCards());if(roam)progress.seen[i]=true;else progress.duelSeen[i]=true;save();fight('attack')}
root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.hasAttribute('data-forge')){showForge();return}
 if(b.hasAttribute('data-slot-expand')){if(openSlot())showForge('カード装備の第'+cardSlots()+'枠が開いた！');return}
 if(b.dataset.forgeCraft!==undefined){const id=b.dataset.forgeCraft;if(forge(id))showForge(itemFor(id).name+'を入手！ 拠点で装備できる。');return}
 if(b.hasAttribute('data-catalog-open')){showCatalog();return}
 if(b.dataset.catalogTab!==undefined){showCatalog(b.dataset.catalogTab);return}
 if(b.dataset.catalogItem!==undefined){showCatalogDetail(Number(b.dataset.catalogItem));return}
 if(b.hasAttribute('data-start')){startTrail(b.dataset.start);return}
 if(b.dataset.trail!==undefined){beginTrail(Number(b.dataset.trail));return}
 if(b.hasAttribute('data-next')){if(!g||g.end!=='win'||!run||run.round>=run.def.rounds-1)return;run.round++;run.options=optionsFor(run.def,run.round,run.history);pickTrail();return}
 if(b.dataset.enemy!==undefined){const i=Number(b.dataset.enemy);if(!duelOpen(i))return;begin(i)}
 else if(b.hasAttribute('data-roam-open')&&count()>0)showRoam();
 else if(b.dataset.hunt!==undefined)beginHunt(Number(b.dataset.hunt));
 else if(b.hasAttribute('data-roam')&&count()>0)begin(encounter(level(progress.xp)),true);
 else if(b.hasAttribute('data-home')){home();root.querySelector('select')?.focus()}
 else if(b.hasAttribute('data-retry'))begin(g.e);
 else if(b.dataset.act){const n=step(g,b.dataset.act);if(n===g)return;g=n;if(g.end==='win'){
   const before=heroes.map((_,i)=>eligibleHero(i));const beforeStep=campaignNext().key;let xp;if(g.run){xp=winTrail()}else if(g.targeted){xp=foeOf(g).xp||2}else if(g.wild){progress.wildWins[g.e]=(progress.wildWins[g.e]||0)+1;xp=wild[g.e].xp}
   else {xp=progress.best[g.e]?2:3;progress.best[g.e]=Math.max(progress.best[g.e]||0,medal(g))}
   const next=campaignNext();if(next.key!==beforeStep)g.modeUnlock=next.title;
   const firstCard=ownedCardCount()===0;g.drops=collectMonsterDrops(foeOf(g));g.firstCard=firstCard&&ownedCardCount()>0;xp+=2*g.drops.filter(x=>x.duplicate).length+(g.perks?.reward||0);
   const prev=progress.xp;progress.xp=Math.min(levels.at(-1),prev+xp);g.reward=progress.xp-prev;
   if(level(progress.xp)>level(prev))g.levelUp=level(progress.xp);g.unlocked=heroes.filter((_,i)=>!before[i]&&eligibleHero(i)).map(x=>x.name);save()
 }fight(b.dataset.act)}
});
root.addEventListener('change',e=>{const i=Number(e.target.value);
 if(e.target.id==='hero'&&eligibleHero(i))progress.hero=i;
 else if(e.target.id==='weapon'&&eligibleBlade(i))progress.weapon=i;
 else if(e.target.dataset.cardSlot!==undefined){if(!setCard(Number(e.target.dataset.cardSlot),i))return;}
 else if(e.target.id==='armor'&&eligibleArmor(i))progress.armor=i;else return;
 save();home();root.querySelector('#'+e.target.id)?.focus()
});

const catalogTabs={hero:'キャラ',weapon:'武器',armor:'防具',enemy:'モンスター',card:'カード'};
let catalogTab='hero';
function catalogEntries(kind){
 const equip=(set,type,eligible)=>set.map((x,i)=>({...x,known:eligible(i),gear:type,sprite:i}));
 if(kind==='hero')return heroes.map((x,i)=>({...x,known:eligibleHero(i),set:'figures',sprite:i}));
 if(kind==='weapon')return equip(blades,'b',eligibleBlade);
 if(kind==='armor')return equip(armors,'a',eligibleArmor);
 if(kind==='card')return allMonsters.map((f,i)=>({name:cardName(i),known:cardOwned(i),set:'figures',sprite:enemySprites[f.name],group:'カード',desc:cardRows[i][3]+'。所持 '+(progress.cards[i]||0)+' 枚'}));
 const enemy=(f,known,group,record)=>({f,name:f.name,known,group:f.boss?'ボス':f.rare?'レア':group,
   desc:(f.quote||f.style||'')+' HP '+f.hp+' ・'+record+(dungeonForEnemy(f)?' ／ 出現：'+dungeonForEnemy(f).name:wild.includes(f)?' ／ 出現：遠征':''),set:'figures',sprite:enemySprites[f.name]});
 return [
   ...foes.map((f,i)=>enemy(f,Boolean(progress.duelSeen[i]||progress.best[i]),'決闘',progress.best[i]?stars(progress.best[i]):'遭遇済み')),
   ...wild.map((f,i)=>enemy(f,Boolean(progress.seen[i]||progress.wildWins[i]),'遠征','勝利 '+(progress.wildWins[i]||0)+'回')),
   ...trail.map((f,i)=>enemy(f,Boolean(progress.trailSeen[i]||progress.trailWins[i]),dungeonForEnemy(f)?.name||'連戦','勝利 '+(progress.trailWins[i]||0)+'回'))
 ];
}
const catalogNumber=i=>String(i+1).padStart(3,'0');
function catalogHome(){
 const counts=Object.keys(catalogTabs).map(k=>catalogEntries(k));
 const have=counts.reduce((n,items)=>n+items.filter(x=>x.known).length,0);
 const total=counts.reduce((n,items)=>n+items.length,0);
 return '<section class="card catalog-entry"><div><p class="kicker">COLLECTION</p><h2>図鑑 <small>'+have+' / '+total+'</small></h2></div><button type="button" data-catalog-open>図鑑を開く</button></section>';
}
function showCatalog(kind=catalogTab,focus=true){
 if(!Object.hasOwn(catalogTabs,kind))return;
 catalogTab=kind;
 const entries=catalogEntries(kind), known=entries.filter(x=>x.known).length;
 root.innerHTML='<section class="card catalog"><div class="catalog-top"><button type="button" data-home>← 拠点</button><h2>図鑑</h2><span class="gold" role="status">'+known+' / '+entries.length+'</span></div>'+
  '<nav class="catalog-tabs" aria-label="図鑑カテゴリ">'+Object.entries(catalogTabs).map(([k,text])=>'<button type="button" data-catalog-tab="'+k+'" aria-pressed="'+(k===kind)+'">'+text+'</button>').join('')+'</nav>'+
  '<ul class="catalog-grid" aria-label="'+catalogTabs[kind]+'図鑑">'+entries.map((x,i)=>{
    const n=catalogNumber(i);
    return '<li>'+(x.known?'<button type="button" class="catalog-tile is-known cat-'+kind+'" data-catalog-item="'+i+'"><span class="catalog-id">'+n+'</span>'+catalogArt(x,'catalog-art')+'<span class="catalog-label">'+x.name+'</span></button>'
       :'<div class="catalog-tile is-locked" aria-label="番号 '+n+'、未登録">'+n+'</div>')+'</li>';
  }).join('')+'</ul><dialog id="catalog-detail" class="catalog-detail" aria-labelledby="catalog-detail-title"></dialog></section>';
 if(focus)root.querySelector('[data-catalog-tab="'+kind+'"]')?.focus();
}
function showCatalogDetail(i){
 const entry=catalogEntries(catalogTab)[i], box=root.querySelector('#catalog-detail');
 if(!entry?.known||!box)return;
 box.innerHTML='<p class="kicker">No. '+catalogNumber(i)+(entry.group?' ・'+entry.group:'')+'</p>'+
 '<h2 id="catalog-detail-title">'+entry.name+'</h2>'+catalogArt(entry,'catalog-large-art')+'<p>'+entry.desc+'</p>'+dropDetails(entry.f)+
 '<form method="dialog"><button type="submit" autofocus>閉じる</button></form>';
 box.showModal();
}


function duelRequirement(i){return i===1?'森クリアで解放':i===2?'洞窟クリアで解放':''}
function duelOpen(i){
 return Boolean(foes[i]&&(i===0||i===1&&progress.best[0]&&dungeonClearCount('forest')||i===2&&progress.best[1]&&dungeonClearCount('cave')));
}
function campaignNext(){
 if(!progress.best[0])return {key:'duel1',title:'決闘1',attr:'data-enemy="0"',desc:'灰盾の番兵に勝って、基本を覚える。'};
 if(!dungeonClearCount('forest'))return {key:'forest',title:'森・3連戦',attr:'data-start="forest"',desc:'初クリア報酬は「巨樹の枝剣」。'};
 if(!progress.best[1])return {key:'duel2',title:'決闘2',attr:'data-enemy="1"',desc:'森で手に入れた装備を試す。勝てば洞窟へ。★3は任意。'};
 if(!dungeonClearCount('cave'))return {key:'cave',title:'洞窟・5連戦',attr:'data-start="cave"',desc:'初クリア報酬は「晶洞の穿槍」。'};
 if(!progress.best[2])return {key:'duel3',title:'決闘3',attr:'data-enemy="2"',desc:'洞窟で手に入れた装備を試す。勝てば冥界へ。★3は任意。'};
 if(!dungeonClearCount('underworld'))return {key:'underworld',title:'冥界・10連戦',attr:'data-start="underworld"',desc:'最奥のボスを倒すと、遠征で敵を指名できる。'};
 return {key:'hunt',title:'指名遠征',attr:'data-roam-open',desc:'図鑑で見つけた敵と再戦して、素材やカードを狙える。'};
}
function campaignHome(){
 const n=campaignNext();
 return '<section class="card campaign-next"><div><p class="kicker">次の目標</p><h2>'+n.title+'</h2><p>'+n.desc+'</p></div><button '+n.attr+'>進む</button></section>';
}
function canHunt(i){
 if(!dungeonClearCount('underworld')||!Number.isInteger(i)||!allMonsters[i])return false;
 if(i<foes.length)return Boolean(progress.duelSeen[i]||progress.best[i]);
 i-=foes.length;
 if(i<wild.length)return Boolean(progress.seen[i]||progress.wildWins[i]);
 i-=wild.length;
 return Boolean(progress.trailSeen[i]||progress.trailWins[i]);
}
function beginHunt(i){
 if(!canHunt(i))return;
 run=null;g=fresh(0,progress.weapon,progress.armor,level(progress.xp),true,progress.hero,loadoutCards());
 g.targeted=true;g.huntIndex=i;g.foe=foeOf(g).hp;g.nextMove=planIntent(g);fight('attack');
}
function roamHome(){
 const open=count()>0,directed=dungeonClearCount('underworld')>0;
 return '<section class="card roam"><p class="kicker">1戦の素材集め</p><h2>遠征</h2><p>'+(directed?'見つけた敵を指名して1戦。素材やカードを狙える。':'毎回HP満タンで1戦。工房の素材集めに。敵の指名は冥界クリア後に解放。')+'</p><button data-roam-open '+(open?'':'disabled')+'>'+(open?'遠征メニュー':'未解放')+'</button>'+(open?'':'<p class="muted">決闘1に勝つと解放。</p>')+'</section>';
}
function showRoam(){
 g=null;run=null;
 const directed=dungeonClearCount('underworld')>0;
 const targets=allMonsters.flatMap((f,i)=>canHunt(i)?[{f,i}]:[]);
 root.innerHTML='<section class="card roam"><div class="catalog-top"><button data-home>← 拠点</button><h2>遠征</h2><span></span></div>'+
 '<p>1戦ごとにHPは満タンから。素材やカードを集めよう。</p>'+
 '<div class="roam-panel"><h3>探索する</h3><p>相手はランダム。Lv.3からレアな敵も現れる。</p><button data-roam>ランダム探索</button></div>'+
 (directed?'<div class="roam-panel"><h3>敵を指名する</h3><p>図鑑で発見済みなら、ボスやレア敵も選べる。</p>'+
 (targets.length?'<div class="stack">'+targets.map(({f,i})=>'<button class="challenge" data-hunt="'+i+'"><span class="enemy-option">'+art('figures',enemySprites[f.name])+'<span>'+f.name+'</span></span><small class="gold">'+monsterDropTable(f)[0].name+' ×'+(progress.materials[i]||0)+'所持</small></button>').join('')+'</div>':'<p class="muted">指名できる敵がいない。</p>')+'</div>':'')+
 '</section>';
 root.querySelector('[data-roam]')?.focus();
}
const dungeonById=Object.fromEntries(dungeonData.dungeons.map(d=>[d.id,d]));
const dungeonRewards={forest:'b13',cave:'b14'};
function dungeonClearCount(id){return progress.dungeonClears[id]||0}
function dungeonOpen(def){
 if(!def)return false;
 if(def.id==='forest')return Boolean(progress.best[0]);
 if(def.id==='cave')return Boolean(progress.best[1]&&dungeonClearCount('forest'));
 if(def.id==='underworld')return Boolean(progress.best[2]&&dungeonClearCount('cave'));
 return false;
}
function shuffleChoices(list,rand){
 const bag=[...list];
 for(let j=bag.length-1;j>0;j--){const k=Math.floor(rand()*(j+1));[bag[j],bag[k]]=[bag[k],bag[j]]}
 return bag;
}
function optionsFor(def,round,history=[],rand=Math.random){
 if(round===def.rounds-1)return [def.bosses.length===1?def.bosses[0]:def.bosses[Math.floor(rand()*def.bosses.length)]];
 const times=i=>history.filter(j=>i===j).length, last=history.at(-1);
 const pool=shuffleChoices(def.normal.filter(i=>i!==last),rand).sort((a,b)=>times(a)-times(b));
 const rares=def.rare.filter(i=>i!==last&&times(i)===0);
 if(round>0&&rares.length&&rand()<.18)return [pool[0],rares[Math.floor(rand()*rares.length)]];
 return pool.slice(0,2);
}
function dungeonForEnemy(f){
 const i=trail.indexOf(f);
 return dungeonData.dungeons.find(d=>[...d.normal,...d.rare,...d.bosses].includes(i));
}
function trailHome(){
 return '<section class="card dungeon-list"><p class="kicker">DUNGEONS</p><h2>連戦</h2><p>道中は2択。HPと気力は回復せず持ち越し、最後にボス1体と戦う。</p><div class="stack">'+dungeonData.dungeons.map(d=>{
 const opened=dungeonOpen(d), clear=dungeonClearCount(d.id);
 const key='決闘'+({forest:1,cave:2,underworld:3}[d.id])+'に勝つと解放';
 return '<article class="dungeon-tile theme-'+d.id+'"><div class="dungeon-heading"><h3>'+d.title+'</h3><strong>'+d.rounds+'連戦</strong></div><p>'+d.text+'</p><small>'+(opened?'目安 Lv.'+d.level+' ・ クリア '+clear+'回':key)+'</small><button data-start="'+d.id+'" '+(opened?'':'disabled')+'>'+(opened?d.name+'へ':'未解放')+'</button></article>';
 }).join('')+'</div></section>';
}
function startTrail(id='forest'){
 const def=dungeonById[id];
 if(!dungeonOpen(def))return;
 const start=fresh(0,progress.weapon,progress.armor,level(progress.xp),false,progress.hero,loadoutCards());
 run={def,round:0,history:[],options:optionsFor(def,0),hp:start.hp,max:start.max,mp:start.mp,b:start.b,a:start.a,c:start.c,lv:start.lv,cards:start.cards,perks:start.perks};pickTrail()
}
function pickTrail(){
 g=null;
 const {def,round}=run,boss=round===def.rounds-1;
 root.innerHTML='<section class="card dungeon-pick theme-'+def.id+'"><p class="kicker">'+def.title+' ・ '+(round+1)+' / '+def.rounds+'</p><h2>'+(boss?'最奥のボスが現れた':'どっちと戦う？')+'</h2><p>'+role(run).name+' ・ 残りHP '+run.hp+' / '+run.max+' ・ 気力 '+run.mp+' / '+MP_MAX+'</p><div class="stack">'+run.options.map(i=>{
  const f=trail[i];return '<button class="challenge" data-trail="'+i+'"><span class="enemy-option">'+art('figures',enemySprites[f.name])+'<span>'+f.name+(f.rare?'【レア】':f.boss?'【ボス】':'')+'</span></span><span class="gold">HP '+f.hp+' ・ '+f.style+'</span></button>'
 }).join('')+'</div><div class="btnrow"><button data-home>拠点へ戻る</button></div></section>';
 root.querySelector('[data-trail]')?.focus()
}
function beginTrail(i){
 if(!run||g||!run.options.includes(i))return;
 const f=trail[i];run.history.push(i);g={run:true,e:i,b:run.b,a:run.a,c:run.c,lv:run.lv,cards:run.cards,perks:run.perks,turn:0,hp:run.hp,max:run.max,mp:run.mp,foe:f.hp,logs:[],end:null};
 g.chargeStreak=0;g.nextMove=planIntent(g);progress.trailSeen[i]=true;save();fight('attack')
}
function winTrail(){
 const f=trail[g.e];run.hp=g.hp;run.mp=g.mp;
 progress.trailWins[g.e]=(progress.trailWins[g.e]||0)+1;
 if(run.round===run.def.rounds-1){
  const id=run.def.id;
  progress.clears++;progress.dungeonClears[id]=dungeonClearCount(id)+1;
  const reward=dungeonRewards[id];
  if(reward&&!progress.loot[reward]){progress.loot[reward]=true;g.gearReward=itemFor(reward).name}
 }
 return f.xp
}
function trailResult(reward){
 const won=g.end==='win',clear=won&&run.round===run.def.rounds-1;
 return (clear?'<h3 class="gold">'+run.def.name+'・'+run.def.rounds+'連戦クリア！</h3>':'')+
 (won?'<p class="gold">'+reward+'</p>':'')+
 dropResult()+
 '<div class="btnrow">'+(won&&!clear?'<button data-next>次の戦いへ</button>':'<button data-start="'+run.def.id+'">もう一度挑む</button>')+'<button data-home>拠点へ</button></div>';
}

const allMonsters=[...foes,...wild,...trail];
const cardRows=[...lootData.rows,...dungeonData.additions.map(row=>row[2])];
for(const i of [2,6])delete trail[i].loot;
trail[7].loot='b3';
trail[17].loot='a4';
const materialRate=.8;
const percent=new Intl.NumberFormat('ja-JP',{style:'percent',maximumFractionDigits:1});
function cardDropRate(f){
 if(f.boss||f.rare)return .01;
 const zone=dungeonForEnemy(f)?.id;
 if(zone==='forest'||f===foes[0]||f===wild[0]||f===wild[1])return .02;
 if(zone==='cave')return .015;
 return .01;
}

const forgeRecipes=[];
const addedGear={b:[...lootData.b,...dungeonData.recipes.b],a:[...lootData.a,...dungeonData.recipes.a]};
Object.entries(addedGear).forEach(([type,rows])=>rows.forEach(([name,power,bonus,extra,recipe],j)=>{
 const i=j+5,id=type+i;
 if(type==='b')blades.push({name,desc:'通常攻撃＋'+power+'。必殺（気力'+extra+'）：'+bonus+'ダメージ。盾には半減。',attack:power,spell:bonus,cost:extra,drop:true,recipe,tip:'敵の盾が下がった手を狙おう。'});
 else armors.push({name,desc:'最大HP＋'+power+'。被ダメージ−'+bonus+'。ため中の追加ダメージ＋'+extra+'。',mp:1,flat:bonus,charge:extra,block:4,max:power,drop:true,recipe});
 if(recipe)forgeRecipes.push({id,recipe});
}));
function gearArt(type,i,extra=''){
 if(i<5)return art('gear',i+(type==='a'?5:0),extra);
 return '<img alt="" class="'+extra+'" src="assets/forge/'+type+i+'.webp">';
}
function gearFigure(type,i,name){return '<figure class="sprite-card">'+gearArt(type,i,'is-gear')+'<figcaption>'+name+'</figcaption></figure>'}
function cardName(i){return allMonsters[i].name+'のカード'}
function cardSlots(){return Number.isInteger(progress.openedCardSlots)?Math.min(3,Math.max(0,progress.openedCardSlots)):0}
function cardOwned(i){return Number.isInteger(i)&&Boolean(allMonsters[i])&&(progress.cards[i]||0)>0}
function loadoutCards(){return [...new Set(progress.cardEquip.slice(0,cardSlots()).filter(cardOwned))]}
function cardBoost(ids=[]){const x={};for(const i of ids){const [,stat,value]=cardRows[i];x[stat]=(x[stat]||0)+value}return x}
function setCard(slot,i){
 if(!Number.isInteger(slot)||slot<0||slot>=cardSlots()||(i!==-1&&!cardOwned(i)))return false;
 if(i!==-1&&progress.cardEquip.some((v,j)=>j!==slot&&j<cardSlots()&&v===i))return false;
 progress.cardEquip[slot]=i;save();return true;
}
function cardsHome(){
 if(!ownedCardCount())return '';
 const equipped=loadoutCards();
 if(!cardSlots())return '<div class="card-slots"><h3>カード装備 <small>0 / 3 枠解放</small></h3><p class="muted">'+'工房でカード装備枠を拡張できる。</p><button data-forge>工房へ</button>'+'</div>';

 return '<div class="card-slots"><h3>カード装備 <small>'+equipped.length+' / '+cardSlots()+' 枠装備</small></h3>'+
 Array.from({length:cardSlots()},(_,i)=>{
  const current=progress.cardEquip[i]??-1;
  const opts=allMonsters.map((f,j)=>cardOwned(j)?option(j,{name:cardName(j)},current,!equipped.includes(j)||current===j,'別枠に装備中'):'').join('');
  return '<div><label for="card-'+i+'">カード '+(i+1)+'</label><select data-card-slot="'+i+'" id="card-'+i+'"><option value="-1">なし</option>'+opts+'</select><small>'+(cardOwned(current)?cardRows[current][3]:'')+'</small></div>';
 }).join('')+(cardSlots()<3?'<p class="muted">次の枠は工房で拡張できる。</p>':'')+'</div>';
}
function monsterDropTable(f){
 const i=allMonsters.indexOf(f),row=cardRows[i];
 return [
 {kind:'material',key:i,name:row[0],rate:materialRate},
 ...(f.loot?[{kind:'gear',key:f.loot,name:itemFor(f.loot).name,rate:f.rare?.7:f.boss?.5:.25}]:[]),
 ...(row[4]?[{kind:'gear',key:row[4],name:itemFor(row[4]).name,rate:row[5],locked:row[4]==='b12'&&!dungeonClearCount('cave')}]:[]),
 {kind:'card',key:i,name:cardName(i),rate:cardDropRate(f)}
 ];
}
function collectMonsterDrops(f,rand=Math.random){
 const items=[];
 for(const item of monsterDropTable(f)){
  if(item.locked||rand()>=item.rate)continue;
  const {kind,key}=item;
  if(kind==='material')progress.materials[key]=(progress.materials[key]||0)+1;
  if(kind==='card')progress.cards[key]=(progress.cards[key]||0)+1;
  const duplicate=kind==='gear'&&Boolean(progress.loot[key]);
  if(kind==='gear')progress.loot[key]=true;
  const record=kind+':'+key;progress.dropSeen[record]=true;
  items.push({...item,duplicate});
 }
 return items;
}
function dropWasSeen(item){
 return Boolean(progress.dropSeen[item.kind+':'+item.key]||
 (item.kind==='gear'&&progress.loot[item.key]&&!itemFor(item.key).recipe));
}
function dropDetails(f){
 return f?'<div class="drop-panel"><h3>ドロップアイテム</h3><ul>'+monsterDropTable(f).map(item=>'<li><span>'+item.name+'</span> <small>'+({material:'素材',gear:'装備',card:'カード'}[item.kind])+' ・ '+(item.locked?'洞窟クリア後に解放':percent.format(item.rate))+' ・ '+(dropWasSeen(item)?'入手済み':'未入手')+'</small></li>').join('')+'</ul></div>':'';
}
function dropResult(){
 return g.drops?.length?'<div class="drop-panel" role="status"><h3>ドロップ</h3><ul>'+g.drops.map(x=>'<li'+(x.kind==='card'?' class="gold"':'')+'>'+x.name+(x.duplicate?'（入手済み・経験値＋2）':x.kind==='gear'?'（装備）':' ×1')+'</li>').join('')+'</ul>'+(g.firstCard?'<p class="gold">初カード！ 工房に「カード枠の拡張」が解放された。</p>':'')+'</div>':'';
}
function canForge(entry){return Boolean(entry&&!progress.loot[entry.id]&&entry.recipe.every(([i,n])=>(progress.materials[i]||0)>=n))}
function forge(id){
 const entry=forgeRecipes.find(x=>x.id===id);
 if(!canForge(entry))return false;
 for(const [i,n] of entry.recipe)progress.materials[i]-=n;
 progress.loot[id]=true;save();return true;
}
const slotUnlocks=[
 {types:1,clears:0,any:1,fixed:[]},
 {types:2,clears:3,any:30,fixed:[]},
 {types:5,clears:15,any:100,fixed:[[15,3],[16,3]]}
];
function ownedCardCount(){return allMonsters.filter((_,i)=>cardOwned(i)).length}
function slotRequirements(cost){
 const total=cardRows.reduce((n,_,i)=>n+(progress.materials[i]||0),0);
 const fixed=cost.fixed.reduce((n,[,qty])=>n+qty,0);
 return [
  ['所有カードの種類',ownedCardCount(),cost.types],
  ...(cost.clears?[['連戦クリア',progress.clears,cost.clears]]:[]),
  ...(cost.fixed.map(([i,qty])=>[cardRows[i][0],progress.materials[i]||0,qty])),
  [fixed?'上記ボス素材とは別に、好きな素材':'どれでも素材',Math.max(0,total-fixed),cost.any]
 ];
}
function canOpenSlot(){const cost=slotUnlocks[cardSlots()];return Boolean(cost&&slotRequirements(cost).every(([,n,need])=>n>=need))}
function openSlot(){
 if(!canOpenSlot())return false;
 const cost=slotUnlocks[cardSlots()];
 for(const [i,n] of cost.fixed)progress.materials[i]-=n;
 // Generic material requirements consume the largest stacks first.
 const ids=cardRows.map((_,i)=>i).sort((a,b)=>(progress.materials[b]||0)-(progress.materials[a]||0));
 let remaining=cost.any;
 for(const i of ids){if(!remaining)break;const n=Math.min(remaining,progress.materials[i]||0);if(n)progress.materials[i]-=n;remaining-=n}
 progress.openedCardSlots=cardSlots()+1;save();return true;
}
function slotsForge(){
 if(!ownedCardCount())return '';
 const i=cardSlots(),cost=slotUnlocks[i];
 if(!cost)return '<div class="drop-panel"><h3>カード枠の拡張</h3><p>3 / 3 枠解放済み。</p></div>';
 return '<div class="drop-panel"><h3>カード枠の拡張 ・ '+i+' / 3 解放</h3><p>第'+(i+1)+'枠の条件</p><ul>'+
 slotRequirements(cost).map(([name,cur,need])=>'<li>'+name+'：<strong>'+cur+' / '+need+'</strong></li>').join('')+
 '</ul><p class="muted">カードは消費しない。指定分の素材を使ったあと、残りは在庫の多い素材から使う。</p>'+
 '<button data-slot-expand '+(canOpenSlot()?'':'disabled')+'>第'+(i+1)+'枠を開ける</button></div>';
}
function showForge(notice=''){
 root.innerHTML='<section class="card"><div class="catalog-top"><button data-home>← 拠点</button><h2>工房</h2><span></span></div><p>モンスターの素材を集めて、武器や防具と交換できる。</p>'+
 (notice?'<p class="gold" role="status">'+notice+'</p>':'')+slotsForge()+
 '<details><summary>素材袋</summary><ul class="material-bag">'+cardRows.map(([name],i)=>'<li>'+name+' ×'+(progress.materials[i]||0)+'</li>').join('')+'</ul></details>'+
 '<div class="forge-list">'+forgeRecipes.map(({id,recipe})=>{
 const item=itemFor(id),made=progress.loot[id];
 return '<article class="forge-item">'+gearArt(id[0],Number(id.slice(1)),'forge-icon')+'<div><h3>'+item.name+'</h3><p>'+item.desc+'</p>'+
 '<ul>'+recipe.map(([i,n])=>'<li>'+cardRows[i][0]+' <strong>'+String(progress.materials[i]||0)+' / '+n+'</strong> <small>（'+allMonsters[i].name+'）</small></li>').join('')+
 '</ul><button type="button" data-forge-craft="'+id+'" '+(made||!canForge({id,recipe})?'disabled':'')+'>'+(made?'入手済み':'交換する')+'</button></div></article>';
 }).join('')+'</div></section>';
 if(notice)root.querySelector('[role="status"]')?.scrollIntoView({block:'nearest'});
}

function catalogArt(entry,extra){return entry.gear?gearArt(entry.gear,entry.sprite,extra):art(entry.set,entry.sprite,extra)}

initSaveSlots();
