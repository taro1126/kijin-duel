
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
process.chdir(require('node:path').resolve(__dirname,'..'));
const root={innerHTML:'',listeners:{},querySelector(){return null},addEventListener(k,f){const previous=this.listeners[k];this.listeners[k]=e=>{previous?.(e);f(e)}}};
const mem={'tame-no-itte-slot-1':JSON.stringify({progress:{xp:9,best:{0:2},loot:{a3:true}},at:'2026-12-13T05:00:00Z'})};
const context=vm.createContext({rootMock:root,document:{getElementById:()=>root},localStorage:{getItem:k=>mem[k]??null,setItem:(k,v)=>mem[k]=v,removeItem:k=>{delete mem[k]}},assert,console});
const tests=String.raw`
const check=(assertion)=>{assertion();passed++};let passed=0;
assert.equal(activeSlot,null);assert.ok(rootMock.innerHTML.includes('data-opening-start'));assert.ok(rootMock.innerHTML.includes('title-brand.webp'));showTitle();assert.ok(rootMock.innerHTML.includes('セーブデータを選ぶ'));assert.equal(openSlotAtTitle(0),true);
check(()=>{assert.equal(blades.length,23);assert.equal(armors.length,22);assert.equal(forgeRecipes.length,18)});
check(()=>{assert.equal(blankProgress().weapon,STARTER_BLADE);assert.ok(!blades[STARTER_BLADE].pierce&&!blades[STARTER_BLADE].attackPierce);const onShield=step({...fresh(0,STARTER_BLADE),mp:3,nextMove:'wall'},'spell',()=>.5);assert.equal(onShield.turnDamage.dealt,4);const legacy=normalProgress({xp:4,weapon:0});assert.equal(legacy.weapon,0);assert.ok(legacy.loot.b0);assert.equal(normalProgress({xp:0}).weapon,STARTER_BLADE);assert.equal(catalogDisplay('weapon')[0].items[0].id,STARTER_BLADE)});
check(()=>{assert.equal(allMonsters.length,33);for(const f of allMonsters){const ds=monsterDropTable(f);assert.equal(ds.filter(x=>x.kind==='card'&&x.rate===cardDropRate(f)).length,1);assert.equal(ds.filter(x=>x.kind==='material').length,1)}});
check(()=>{assert.equal(progress.xp,9);assert.equal(progress.best[0],2);assert.ok(eligibleArmor(3));assert.equal(cardSlots(),0);assert.equal(canOpenSlot(),false);assert.equal(setCard(0,0),false)});
check(()=>{assert.equal(collectMonsterDrops(foes[0],()=>.99).length,0);assert.equal(collectMonsterDrops(foes[0],()=>.035).some(x=>x.kind==='card'),false);assert.equal(progress.materials[0],1)});
check(()=>{const drops=collectMonsterDrops(foes[0],()=>0);assert.equal(drops.length,2);assert.ok(!cardOwned(0));progress.dungeonClears.forest=1;assert.ok(claimForestCard());progress.dungeonClears.forest=0;assert.ok(cardOwned(0));assert.ok(eligibleArmor(11));assert.ok(dropDetails(foes[0]).includes('3.5%'));assert.ok(dropDetails(foes[0]).includes('入手済み'));assert.equal(cardSlots(),0)});
check(()=>{assert.equal(openSlot(),false);progress.gold=149;assert.equal(openSlot(),false);assert.deepEqual(slotRequirements(slotUnlocks[0]),[['所持金（G）',149,150]]);assert.equal((slotsForge().match(/slot-forge-art/g)||[]).length,3);progress.gold=150;assert.equal(openSlot(),true);assert.equal(progress.gold,0);assert.equal(cardSlots(),1);assert.equal(progress.materials[0],2);progress.gold=1100;assert.ok(cardOwned(0));assert.ok(setCard(0,0));assert.equal(setCard(1,0),false)});
check(()=>{assert.equal(forge('b5'),false);progress.materials[3]=2;assert.equal(forge('b5'),true);assert.equal(progress.materials[3],0);assert.ok(eligibleBlade(5));assert.equal(forge('b5'),false);assert.ok(cardsHome().includes('カード'))});
check(()=>{const lo=step({...fresh(0,0,0,1,false,0,[]),nextMove:'jab'},'attack',()=>.5);const hi=step({...fresh(0,5,0,1,false,0,[1]),nextMove:'jab'},'attack',()=>.5);assert.equal(lo.foe-hi.foe,3);const wall=step({...fresh(0,0,0,1,false,0,[15]),nextMove:'wall'},'guard',()=>.5);assert.equal(wall.mp,4)});
check(()=>{
 progress.cards[1]=1;progress.cards[2]=1;progress.materials[17]=5;progress.materials[10]=5;
 progress.dungeonClears.cave=1;progress.clears=30;
 assert.deepEqual(kijinSlotKeys.config[2].keys.map(k=>k.id),dungeonById.cave.bosses);
 assert.equal(openSlot(),false);
 const keys=dungeonById.cave.bosses;
 assert.ok(kijinSlotKeys.roll(progress,keys[0],'trail',()=>0));assert.equal(openSlot(),false);
 assert.ok(slotsForge().includes('晶石の鍵')&&slotsForge().includes('1 / 2'));
 assert.ok(kijinSlotKeys.roll(progress,keys[1],'trail',()=>0));
 const gold=progress.gold;assert.equal(openSlot(),true);assert.equal(cardSlots(),2);assert.equal(progress.gold,gold);
 assert.equal(progress.materials[17],5);assert.equal(progress.materials[10],5);
 assert.equal(setCard(1,0),false);assert.equal(setCard(1,1),true);assert.equal(openSlot(),false);
});
check(()=>{
 progress.cards[3]=progress.cards[4]=1;progress.materials[3]=98;progress.clears=1;
 assert.deepEqual(kijinSlotKeys.config[3].keys.map(k=>k.id),dungeonById.underworld.bosses);
 for(const id of dungeonById.underworld.bosses.slice(0,2))assert.ok(kijinSlotKeys.roll(progress,id,'trail',()=>0));
 assert.equal(openSlot(),false);
 assert.ok(slotsForge().includes('2 / 3')&&slotsForge().includes('未遭遇のボスが持つ鍵'));
 assert.ok(kijinSlotKeys.roll(progress,dungeonById.underworld.bosses[2],'trail',()=>0));
 assert.equal(openSlot(),true);assert.equal(cardSlots(),3);assert.equal(progress.materials[3],98);
 assert.ok(setCard(2,2));assert.equal(openSlot(),false);
 assert.ok(slotsForge().includes('すべての枠を解放済み'));
 assert.equal(normalProgress({xp:0,openedCardSlots:3}).openedCardSlots,3);
});
check(()=>{progress.wildWins[0]=1;startTrail();beginTrail(run.options[0]);assert.equal(g.cards.length,3);assert.equal(g.perks.guard,1);assert.equal(g.perks.spell,2);assert.ok(rootMock.innerHTML.includes('data-act="spell"'))});
check(()=>{assert.equal(catalogEntries('card').filter(x=>x.known).length,5);assert.equal(catalogEntries('enemy').length,32);assert.ok(catalogArt(catalogEntries('weapon')[5],'x').includes('assets/forge/b5.webp'));assert.ok(catalogArt(catalogEntries('armor')[0],'x').includes('traveler-clothes.webp'))});
check(()=>{progress.hero=0;progress.weapon=5;progress.armor=3;begin(0);g.foe=1;g.nextMove='jab';rootMock.listeners.click({target:{closest:()=>({dataset:{act:'attack'},hasAttribute:()=>false})}});assert.equal(g.end,'win');assert.ok(Array.isArray(g.drops));assert.ok(rootMock.innerHTML.includes('勝利'));assert.equal(g.reward,2)});

const click=(dataset={},...attrs)=>rootMock.listeners.click({target:{closest:()=>({dataset,hasAttribute:k=>attrs.includes(k)})}});
const startNew=()=>{progress={...progress,xp:0,gold:0,bossTickets:0,rareMisses:{forest:0,cave:0,underworld:0,roam:0},supplies:{heal:0,ki:0,mark:0,incense:0,talisman:0},materialTarget:null,best:{},wildWins:{},seen:{},weapon:0,armor:0,hero:0,heroUnlocks:{},loot:{},breakthroughs:{},breakSeals:0,oddWins:0,trailSeen:{},trailWins:{},duelSeen:{},clears:0,dungeonClears:{forest:0,cave:0,underworld:0},materials:{},cards:{},cardShards:0,cardEquip:[],openedCardSlots:0,slotKeys:{held:{},misses:{}},dropSeen:{}};home()};
const finish=()=>{g.foe=1;g.nextMove='jab';click({act:'attack'});assert.equal(g.end,'win')};
check(()=>{startNew();assert.equal(dungeonOpen(dungeonById.forest),false);assert.equal(dungeonOpen(dungeonById.cave),false);assert.equal(dungeonOpen(dungeonById.underworld),false);click({},'data-roam');assert.equal(g,null);click({start:'forest'},'data-start');assert.equal(run,null);begin(0);finish();assert.equal(g.modeUnlock,'森・3連戦');assert.equal(campaignNext().key,'forest');click({},'data-roam');assert.equal(g.wild,true);finish();assert.equal(g.modeUnlock,undefined);assert.equal(dungeonOpen(dungeonById.forest),true)});
check(()=>{for(const def of dungeonData.dungeons){const bossRound=def.rounds-1,pool=new Set();for(let j=0;j<300;j++){const opts=optionsFor(def,bossRound,[],()=>j/300);assert.equal(opts.length,1);pool.add(opts[0]);const regular=optionsFor(def,0,[],()=>j/300);assert.equal(regular.length,2);assert.notEqual(regular[0],regular[1]);assert.ok(regular.every(id=>def.normal.includes(id)));}assert.equal(pool.size,def.bosses.length);assert.ok([...pool].every(i=>isBoss(trail[i])&&dungeonForEnemy(trail[i])===def))}});
check(()=>{assert.deepEqual(optionsFor(dungeonById.forest,2,[],()=>.9),[9]);assert.ok(optionsFor(dungeonById.forest,1,[0],()=>0).includes(6));assert.ok(!optionsFor(dungeonById.cave,1,[3],()=>.2).includes(3));assert.ok(!optionsFor(dungeonById.underworld,5,[4,13,14,15,16],()=>.2).includes(16))});
check(()=>{
 for(const [id,after] of [['forest','決闘2'],['cave','決闘3'],['underworld','指名遠征']]){
  const def=dungeonById[id]; click({start:id},'data-start');assert.equal(run.def,def);assert.equal(run.round,0);
  click({},'data-next');assert.equal(run.round,0);
  let last;
  for(let r=0;r<def.rounds;r++){
   assert.equal(run.round,r);assert.equal(run.options.length,r===def.rounds-1?1:2);
   beginTrail(run.options[0]);if(last){assert.equal(g.hp,last.hp);assert.equal(g.mp,last.mp)}
   if(r===0){g.hp-=3;g.mp=4}
   const before=progress.clears;finish();last={hp:g.hp,mp:g.mp};
   if(r<def.rounds-1){assert.equal(progress.clears,before);click({},'data-next')}
   else{assert.equal(progress.clears,before+1);assert.equal(g.modeUnlock,after);assert.equal(dungeonClearCount(id),1);assert.equal(run.history.length,def.rounds);assert.ok(rootMock.innerHTML.includes(def.rounds+'連戦クリア'));click({act:'attack'});assert.equal(dungeonClearCount(id),1)}
  }
  if(id!=='underworld'){const i=id==='forest'?1:2;assert.ok(duelOpen(i));assert.equal(g.gearReward,dungeonRewards[id].map(key=>itemFor(key).name).join('・'));if(id==='forest')assert.ok(eligibleBlade(0)&&progress.loot.b0);progress.best[i]=1;}
 }
});
check(()=>{assert.equal(cardRows[26][0],'骸冠竜の角');assert.equal(allMonsters[15].name,'鉱脈ゴーレム');assert.equal(allMonsters[16].name,'影喰いの王');for(const [f] of dungeonData.additions){assert.ok(art('figures',enemySprites[f.name]).endsWith('.webp">'));assert.equal(monsterDropTable(f).at(-1).rate,cardDropRate(f))}});
check(()=>{progress.materials[17]=2;progress.materials[8]=2;progress.gold=35;assert.ok(!forge('b13'));assert.equal(progress.materials[17],2);assert.equal(progress.gold,35);assert.ok(gearSources('b',13).includes('初クリア'));assert.ok(!gearSources('b',13).includes('工房で作成'));});

check(()=>{const forest=trail[0],cave=trail[10],underworld=trail[14],boss=trail[9],rare=trail[6];progress.cards[0]=1;
 assert.equal(cardDropRate(forest),.035);assert.equal(cardDropRate(cave),.03);assert.equal(cardDropRate(underworld),.025);
 assert.equal(cardDropRate(boss),.01);assert.equal(cardDropRate(rare),.013);assert.equal(cardDropRate(foes[0]),.035);assert.equal(cardDropRate(foes[2]),.02);
 assert.ok(dropDetails(cave).includes('3%'));assert.ok(dropDetails(forest).includes('3.5%'));assert.ok(dropDetails(underworld).includes('2.5%'));
 for(const f of [forest,cave,underworld,boss,rare]){const p=cardDropRate(f);assert.ok(collectMonsterDrops(f,()=>p-1e-6).some(x=>x.kind==='card'));assert.ok(!collectMonsterDrops(f,()=>p).some(x=>x.kind==='card'));assert.equal(monsterDropTable(f)[0].rate,.8);}
});

check(()=>{click({},'data-title');assert.equal(activeSlot,null);assert.equal(slotRead(1),null);assert.equal(slotRead(2),null);const before=slotRead(0);click({saveSlot:'1'});assert.equal(activeSlot,1);assert.equal(progress.xp,0);progress.xp=12;save();click({},'data-title');click({saveSlot:'2'});assert.equal(progress.xp,0);click({},'data-title');click({saveSlot:'1'});assert.equal(progress.xp,12);assert.equal(slotRead(0).progress.xp,before.progress.xp);assert.equal(slotRead(2).progress.xp,0);assert.equal(openSlotAtTitle(3),false);});
check(()=>{assert.equal(importedProgress('invalid'),null);assert.equal(importedProgress(JSON.stringify({format:slotFormat,version:2,progress:{xp:16}})),null);const p=importedProgress(JSON.stringify({format:slotFormat,version:1,progress:{xp:140,best:{0:5},cards:{2:3},cardEquip:[2,2,9],openedCardSlots:3,dungeonClears:{forest:2}}}));assert.equal(p.xp,140);assert.equal(p.gold,0);assert.equal(p.supplies.heal,0);assert.equal(p.best[0],3);assert.equal(p.cards[2],1);assert.equal(p.cardShards,2);assert.equal(p.cardEquip.join(','),'2,-1,-1');assert.equal(p.dungeonClears.forest,2)});

check(()=>{startNew();home();const html=rootMock.innerHTML;assert.ok(!html.includes('<select'));assert.ok(html.includes('data-loadout-open'));assert.ok(!html.includes('data-equip-open'));assert.ok(html.includes('assets/characters/traveler.webp'));assert.ok(!html.includes('loadout-hand'));const pane=loadoutContent();for(const kind of ['hero','weapon','armor']){assert.deepEqual(equipmentChoices(kind),[kind==='weapon'?STARTER_BLADE:0]);assert.ok(pane.includes('data-equip-open="'+kind+'"'));}assert.ok(!pane.includes('card-slots'));assert.equal(slotsForge(),'');assert.equal(cardsHome(),'');progress.cards[3]=1;assert.ok(cardsHome().includes('カード装備'));assert.equal((cardsHome().match(/class="altar-tile is-locked"/g)||[]).length,3);assert.ok(slotsForge().includes('第1枠'));progress.openedCardSlots=2;progress.cardEquip=[3,-1];assert.ok(loadoutDoor().includes('loadout-hand-card'));assert.ok(cardsHome().includes('altar-tile is-filled'));assert.ok(cardsHome().includes('altar-tile is-empty'));assert.ok(cardsHome().includes('altar-tile is-locked'));progress.xp=12;progress.best[0]=1;assert.deepEqual(equipmentChoices('hero'),[0,1]);assert.ok(!equipmentChoices('hero').includes(2));});
check(()=>{assert.equal(level(124),12);assert.equal(level(148),13);assert.equal(level(levels.at(-1)),60);assert.equal(attackGrowth(12),6);assert.equal(attackGrowth(40),13);assert.equal(MP_MAX,12);const start=fresh(0);const charged=step({...start,mp:11,nextMove:'wall'},'charge',()=>.5);assert.equal(charged.mp,12);assert.equal(spellCost(fresh(0,15)),8);assert.ok(trail[0].hp===13&&foeDamage(trail[0],'heavy')===8);assert.equal(foeDamage(trail[12],'heavy'),11);assert.equal(foeDamage(trail[18],'heavy'),12);});
check(()=>{const S=(b,a,action,opts={})=>step({...fresh(0,b,a),foe:50,nextMove:'jab',...opts},action,()=>.5);
 assert.equal(S(6,0,'attack').mp,3);assert.equal(S(6,0,'attack',{nextMove:'wall'}).mp,2);assert.equal(S(7,0,'guard').foe,47);assert.equal(S(8,0,'attack',{nextMove:'wall'}).foe,45);assert.equal(S(9,0,'guard').mp,4);assert.equal(S(9,0,'guard',{nextMove:'wall'}).mp,2);
 assert.equal(S(3,0,'spell',{mp:9}).foe,30);assert.equal(S(3,0,'spell',{mp:8}).foe,35);
 assert.equal(S(14,0,'spell',{mp:4,nextMove:'wall'}).foe,36);assert.equal(S(15,0,'spell',{mp:8,nextMove:'wall'}).foe,27);
 assert.equal(S(10,0,'spell',{mp:5,hp:9,nextMove:'wall',foe:3}).hp,10);
 assert.equal(S(0,5,'guard',{hp:12,nextMove:'wall'}).hp,13);assert.equal(S(0,15,'guard',{hp:12,nextMove:'wall'}).hp,14);
 assert.equal(S(0,5,'attack',{hp:1}).end,'loss');assert.equal(S(0,5,'attack',{hp:1,foe:1}).hp,2);
});
check(()=>{
 startNew();const heal=goods.find(x=>x.id==='heal'),ki=goods.find(x=>x.id==='ki');
 assert.deepEqual([1,2,8,20,60].map(lv=>supplyAmount(heal,lv)),[8,8,12,20,47]);
 progress.xp=levels[19];assert.match(supplyDescription(heal),/HPを20回復/);
 progress.best[0]=1;progress.supplies.heal=2;startTrail('forest');run.round=1;run.hp=run.max-4;pickTrail();
 assert.match(rootMock.innerHTML,/傷薬 ×2（HP ＋4）/);assert.ok(useSupply('heal'));assert.equal(run.hp,run.max);
 assert.equal(useSupply('heal'),false);assert.equal(supplyAmount(ki,60),3);
});
check(()=>{startNew();assert.equal(buyFromShop('heal'),null);begin(0);finish();assert.equal(progress.gold,16);assert.ok(rootMock.innerHTML.includes('<dd>16 G</dd>')&&rootMock.innerHTML.includes('result-amount-coin'));assert.equal(buyFromShop('heal'),'傷薬');assert.equal(progress.gold,0);assert.equal(progress.supplies.heal,1);
 progress.gold=110;assert.equal(buyFromShop('b12'),null);progress.dungeonClears.cave=1;assert.equal(buyFromShop('b12'),null);assert.equal(progress.gold,110);assert.ok(!eligibleBlade(12));assert.ok(monsterDropTable(wild[4]).some(x=>x.key==='b12'&&!x.locked));
 progress.supplies.ki=1;startTrail('forest');assert.equal(useSupply('heal'),false);beginTrail(run.options[0]);g.hp=12;finish();click({},'data-next');assert.equal(run.hp,12);assert.equal(useSupply('heal'),true);assert.equal(run.hp,20);assert.equal(progress.supplies.heal,0);assert.equal(useSupply('ki'),false);
 beginTrail(run.options[0]);assert.equal(g.hp,20);g.mp=11;finish();click({},'data-next');assert.equal(useSupply('ki'),true);assert.equal(run.mp,12);assert.equal(progress.supplies.ki,0);
 const loaded=slotRead(activeSlot).progress;assert.equal(loaded.gold,progress.gold);assert.equal(loaded.supplies.ki,0);assert.equal(normalProgress({xp:0,gold:-1,supplies:{heal:99,ki:-3}}).supplies.heal,5);
});

check(()=>{startNew();assert.ok(!canHunt(0));beginHunt(0);assert.equal(g,null);progress.best[0]=1;showRoam();assert.ok(!rootMock.innerHTML.includes('data-hunt'));assert.ok(rootMock.innerHTML.includes('ランダム探索'));begin(0,true);assert.ok(!canHunt(CORE_DUELS));progress.seen[4]=true;showRoam();assert.ok(!rootMock.innerHTML.includes('data-hunt'));progress.dungeonClears.underworld=1;progress.trailSeen[9]=true;showRoam();assert.ok(rootMock.innerHTML.includes('苔むす番人'));assert.ok(rootMock.innerHTML.includes('古苔の繊維'));assert.ok(!canHunt(CORE_DUELS+4));assert.ok(!canHunt(CORE_DUELS+wild.length+9));click({hunt:String(CORE_DUELS)});assert.equal(g.wild,true);assert.equal(g.targeted,true);assert.equal(g.hp,g.max);assert.equal(foeOf(g).name,'苔むす番人');finish();assert.ok(rootMock.innerHTML.includes('同じ敵を狙う'));assert.ok(rootMock.innerHTML.includes('遠征メニュー'));g.hp=1;click({hunt:String(CORE_DUELS)});assert.equal(g.hp,g.max);assert.equal(foeOf(g).name,'苔むす番人');assert.ok(catalogEntries('enemy')[3].desc.includes('出現：遠征'))});
check(()=>{
 startNew();progress.best[0]=1;progress.best[1]=1;progress.dungeonClears.forest=1;
 assert.ok(!eligibleArmor(17)&&!forgeRecipes.some(r=>r.id==='a17'));
 startTrail('cave');assert.ok(run.depthRules);run.round=4;run.options=[7];pickTrail();
 assert.match(rootMock.innerHTML,/HP 38/);beginTrail(7);assert.equal(g.foe,38);assert.equal(foeOf(g).hp,34);
 assert.equal(foeDamage(combatFoe(g),'heavy'),12);assert.equal(decodeCheckpoint(encodeCheckpoint()).g.depthZone,'cave');
 const legacy={...g,depthZone:null,foe:34};assert.equal(combatFoe(legacy).hp,34);
 finish();assert.ok(eligibleArmor(17));assert.match(dropResult(),/晶洞の穿槍.*晶鳴の胴鎧/);
 progress.best[2]=1;startTrail('underworld');run.round=9;run.options=[18];pickTrail();beginTrail(18);
 assert.equal(g.foe,57);assert.equal(foeDamage(combatFoe(g),'heavy'),15);assert.equal(foeOf(g).hp,48);
 assert.ok(decodeCheckpoint(encodeCheckpoint()));progress.loot.a17=false;assert.ok(eligibleArmor(17));
});
check(()=>{startNew();progress.best[0]=1;assert.ok(!duelOpen(1)&&!dungeonOpen(dungeonById.cave));progress.dungeonClears.forest=1;assert.ok(duelOpen(1)&&!dungeonOpen(dungeonById.cave));progress.best[1]=1;assert.ok(dungeonOpen(dungeonById.cave)&&!duelOpen(2));progress.dungeonClears.cave=1;assert.ok(duelOpen(2)&&!dungeonOpen(dungeonById.underworld));progress.best[2]=1;assert.ok(dungeonOpen(dungeonById.underworld));assert.equal(campaignNext().key,'underworld')});
check(()=>{
 startNew();begin(0);const start={...g,nextMove:'jab'};
 const exchange=step(start,'attack',()=>.5);
 assert.equal(exchange.turnDamage.dealt,5);assert.equal(exchange.turnDamage.received,3);
 const html=faceoff(exchange,foeOf(exchange));assert.ok(html.includes('damage-received">−3'));assert.ok(html.includes('damage-dealt">−5'));
 assert.ok(!faceoff(start,foeOf(start)).includes('damage-pop'));
 const heal=step({...fresh(0,0,5),hp:15,nextMove:'jab'},'attack',()=>.5);assert.equal(heal.hp,13);assert.equal(heal.turnDamage.received,3);
 const finish=step({...start,foe:1,nextMove:'heavy'},'attack',()=>.5);assert.equal(finish.turnDamage.received,0);
 assert.equal(step({...start,nextMove:'wall'},'charge',()=>.5).turnDamage.received,0);
 g=step({...start,hp:1},'charge',()=>.5);assert.equal(g.end,'loss');fight();
 assert.ok(rootMock.innerHTML.includes('GAME OVER'));assert.ok(rootMock.innerHTML.includes('data-retry'));assert.ok(!rootMock.innerHTML.includes('𝒈'));
 progress.best[0]=1;startTrail();beginTrail(run.options[0]);g=step({...g,hp:1,nextMove:'heavy'},'charge',()=>.5);fight();
 assert.ok(rootMock.innerHTML.includes('森の連戦はここまで'));assert.ok(rootMock.innerHTML.includes('data-start="forest"'));
});
check(()=>{
 startNew();showShop();assert.match(rootMock.innerHTML,/大きな盾.*merchant-rumors.*No. 002/);
 showForge();assert.match(rootMock.innerHTML,/盾の修理.*merchant-rumors.*No. 002/);
 progress.best[0]=1;showShop();assert.match(rootMock.innerHTML,/森の奥で火.*merchant-rumors.*No. 003/);
 progress.heroUnlocks[2]=true;showForge();assert.doesNotMatch(rootMock.innerHTML,/merchant-rumors/);
 progress.best[1]=1;progress.dungeonClears.forest=1;showForge();assert.match(rootMock.innerHTML,/剣の音がした.*merchant-rumors.*No. 004/);
 progress.heroUnlocks[3]=true;progress.heroUnlocks[4]=true;showShop();assert.doesNotMatch(rootMock.innerHTML,/merchant-rumors/);
 const state=fresh(4);assert.match(faceoff(state,foes[4]),/arena-faceoff.*boss-duelist.*foe-sprite/);
 assert.match(faceoff({...state,e:2},foes[2]),/arena-faceoff arena-approach/);
 assert.match(faceoff({...state,e:5},foes[5]),/arena-faceoff arena-threshold/);
 assert.doesNotMatch(faceoff({...state,rift:true},foes[6]),/arena-faceoff/);
 assert.doesNotMatch(faceoff({...state,wild:true},wild[0]),/arena-faceoff/);
 assert.doesNotMatch(faceoff({...state,run:true},trail[9]),/arena-faceoff/);
});
check(()=>{
 startNew();assert.ok(rootMock.innerHTML.includes('assets/locations/shop.webp'));assert.ok(rootMock.innerHTML.includes('assets/locations/forge.webp'));
 showShop();assert.ok(rootMock.innerHTML.includes('class="merchant-backdrop" src="assets/locations/shop.webp"'));assert.ok(rootMock.innerHTML.includes('data-buy="heal"'));
 showForge();assert.ok(rootMock.innerHTML.includes('class="merchant-backdrop" src="assets/locations/forge-with-keeper.webp"'));assert.ok(rootMock.innerHTML.includes('素材袋'));assert.ok(!rootMock.innerHTML.includes('merchant-character'));
 showForestCard();assert.ok(rootMock.innerHTML.includes('merchant-scene-handover'));assert.ok(rootMock.innerHTML.includes('assets/locations/forge-card-handover.webp'));assert.ok(!rootMock.innerHTML.includes('merchant-character'));assert.ok(rootMock.innerHTML.includes('data-forest-card'));
 progress.best[0]=1;progress.best[1]=1;progress.dungeonClears.forest=1;startTrail('cave');
 run.options=[3,5];pickTrail();for(const i of run.options){assert.ok(rootMock.innerHTML.includes(trail[i].name));assert.ok(!rootMock.innerHTML.includes(trail[i].style))}
 beginTrail(5);assert.ok(rootMock.innerHTML.includes('敵の予告'));assert.ok(!rootMock.innerHTML.includes(trail[5].style));
 let entry=catalogEntries('enemy').find(x=>x.f===trail[5]);assert.ok(entry.known);assert.ok(!entry.desc.includes(trail[5].style));
 finish();entry=catalogEntries('enemy').find(x=>x.f===trail[5]);assert.ok(entry.desc.includes(trail[5].style));
});
check(()=>{
 startNew();assert.ok(rootMock.innerHTML.includes('data-arena'));assert.ok(rootMock.innerHTML.includes('data-roam-open'));assert.ok(rootMock.innerHTML.includes('data-dungeons'));assert.ok(!rootMock.innerHTML.includes('data-enemy'));assert.ok(!rootMock.innerHTML.includes('data-start'));assert.ok(!rootMock.innerHTML.includes(foes[0].name));
 click({},'data-arena');assert.ok(rootMock.innerHTML.includes('第一試合'));assert.ok(rootMock.innerHTML.includes('assets/locations/arena.webp'));assert.ok(!rootMock.innerHTML.includes(foes[0].name));assert.ok(rootMock.innerHTML.includes('data-enemy="1" class="challenge venue-choice" disabled'));
 click({enemy:'0'});assert.ok(rootMock.innerHTML.includes(foes[0].name));finish();
 globalThis.kijinStory={recruits:{盾守:'「門を閉めたのは俺だ」'},firstClear:{},normalize:(p)=>p};
 const report=rootMock.innerHTML;
 assert.match(report,/result-amounts.*ゴールド.*経験値.*result-level-up.*戦利品.*火紋の剣.*攻略報酬.*result-unlocks.*森・3連戦.*data-recruit-open/);
 assert.ok(!report.includes(kijinStory.recruits['盾守'])&&!report.includes('data-retry'));
 const win=slotRead(activeSlot).checkpoint;assert.deepEqual(win.g.unlocked,['盾守']);
 const gold=progress.gold,xp=progress.xp;
 click({},'data-recruit-open');assert.match(rootMock.innerHTML,/recruit-scene.*仲間になった.*盾守.*戦果に戻る/);
 assert.ok(rootMock.innerHTML.includes(kijinStory.recruits['盾守']));
 const query=rootMock.querySelector;rootMock.querySelector=sel=>sel==='.recruit-scene'?{}:null;
 try{click({},'data-recruit-next')}finally{rootMock.querySelector=query}
 assert.ok(rootMock.innerHTML.includes('闘技場へ')&&!rootMock.innerHTML.includes('data-recruit-open'));assert.equal(slotRead(activeSlot).checkpoint,null);
 assert.equal(progress.gold,gold);assert.equal(progress.xp,xp);delete globalThis.kijinStory;
 click({},'data-roam-open');assert.ok(rootMock.innerHTML.includes('assets/locations/roam.webp'));assert.ok(rootMock.innerHTML.includes('ランダム探索'));
 click({},'data-dungeons');assert.ok(rootMock.innerHTML.includes('assets/locations/dungeons.webp'));assert.ok(rootMock.innerHTML.includes('晶石の洞窟'));assert.ok(!rootMock.innerHTML.includes(trail[0].name));
 click({start:'forest'},'data-start');assert.equal(run.def.id,'forest');assert.ok(rootMock.innerHTML.includes('どっちと戦う？'));
});
check(()=>{
 startNew();assert.equal(heroes.length,5);assert.deepEqual(equipmentChoices('hero'),[0]);assert.ok(recruitHints().includes('No. 002'));assert.ok(!recruitHints().includes('No. 003'));
 progress.best[0]=3;assert.deepEqual(equipmentChoices('hero'),[0,1]);assert.ok(recruitHints().includes('苔をまとった'));assert.ok(!recruitHints().includes('No. 002'));progress.clears=99;assert.equal(eligibleHero(2),false);
 const boss=(id,c,b,a)=>{startTrail(id);run.c=c;run.b=b;run.a=a;run.round=run.def.rounds-1;run.options=optionsFor(run.def,run.round,[]);beginTrail(run.options[0]);finish();};
 boss('forest',1,0,0);assert.equal(eligibleHero(2),false);
 boss('forest',1,0,5);assert.ok(eligibleHero(2));click({},'data-recruit-open');assert.ok(rootMock.innerHTML.includes('仲間になった')&&rootMock.innerHTML.includes('火術師')&&rootMock.innerHTML.includes('assets/characters/fire-mage.webp'));
 progress.best[1]=3;
 boss('cave',2,0,5);assert.ok(!eligibleHero(3));boss('cave',2,13,5);assert.ok(eligibleHero(3));
 progress.best[2]=3;
 boss('underworld',3,0,5);assert.ok(!eligibleHero(4));boss('underworld',3,14,5);assert.ok(eligibleHero(4));click({},'data-recruit-open');assert.ok(rootMock.innerHTML.includes(heroes[4].name));
 assert.equal(slotRead(activeSlot).progress.heroUnlocks[4],true);assert.ok(!recruitHints().includes('冥界の灯'));
 assert.equal(normalProgress({xp:0,clears:3}).heroUnlocks[3],true);assert.equal(normalProgress({xp:0,clears:100,heroUnlocks:{}}).heroUnlocks[3],undefined);
 assert.ok(catalogArt(catalogEntries('hero')[4],'x').includes('lantern-knight.webp'));
 const knight={...fresh(0,0,0,1,false,4),nextMove:'jab',foe:50,mp:6,hp:12};
 const powered=step(knight,'attack',()=>.5),plain=step({...knight,mp:5},'attack',()=>.5);
 assert.equal(knight.max,27);assert.equal(powered.turnDamage.dealt-plain.turnDamage.dealt,3);assert.equal(powered.turnDamage.received,2);
 assert.equal(step({...knight,hp:14},'attack',()=>.5).turnDamage.received,3);
 assert.equal(step({...knight,nextMove:'wall'},'attack',()=>.5).turnDamage.dealt,1);
});
check(()=>{
 const old=normalProgress({xp:3,weapon:STARTER_BLADE,best:{0:1},loot:{}});progress=old;assert.ok(eligibleBlade(0));assert.equal(progress.weapon,STARTER_BLADE);
 startNew();assert.ok(!eligibleBlade(0));assert.ok(campaignNext().desc.includes('火紋の剣'));
 begin(0);finish();assert.equal(g.gearReward,'火紋の剣');assert.ok(rootMock.innerHTML.includes('攻略報酬')&&rootMock.innerHTML.includes('火紋の剣')&&rootMock.innerHTML.includes('assets/weapons/fire-rune-sword.webp'));assert.ok(progress.loot.b0&&eligibleBlade(0));assert.equal(progress.weapon,STARTER_BLADE);
 assert.ok(slotRead(activeSlot).progress.loot.b0);assert.ok(!campaignNext().desc.includes('火紋の剣'));
 begin(0);finish();assert.equal(g.gearReward,undefined);assert.ok(progress.loot.b0);
});
check(()=>{
 startNew();showArena();assert.ok(rootMock.innerHTML.includes('第五試合'));assert.ok(!rootMock.innerHTML.includes(foes[0].name));assert.ok(!duelOpen(3));
 begin(0);g.hp=1;g.nextMove='jab';click({act:'charge'});assert.equal(g.end,'loss');showArena();assert.ok(rootMock.innerHTML.includes(foes[0].name));assert.ok(rootMock.innerHTML.includes('ash-guard.webp'));assert.ok(!rootMock.innerHTML.includes(foes[1].name));
 progress.dungeonClears.underworld=1;assert.ok(duelOpen(3));assert.ok(!duelOpen(4));begin(3);assert.equal(foeOf(g).hp,48);finish();assert.equal(g.gold,70);assert.equal(g.gearReward,'絶霜の剣');assert.ok(eligibleBlade(16));assert.ok(duelOpen(4));assert.ok(canHunt(27));assert.ok(!canHunt(28));assert.ok(slotRead(activeSlot).progress.duelSeen[3]);
 begin(4);assert.ok(rootMock.innerHTML.includes('eclipse-champion.webp'));assert.equal(foeOf(g).hp,65);assert.equal(allMonsters[27],foes[3]);assert.equal(allMonsters[28],foes[4]);
 assert.deepEqual(catalogEntries('enemy').slice(27,29).map(x=>x.name),foes.slice(3,5).map(f=>f.name));assert.equal(monsterDropTable(foes[4]).at(-1).key,28);
 assert.equal(cardRows[15][0],'ゴーレムの核');assert.equal(cardRows[26][0],'骸冠竜の角');
 progress.cards[15]=1;progress.openedCardSlots=1;progress.cardEquip=[15];showCatalog('card');
 assert.ok(rootMock.innerHTML.includes('assets/locations/archive.webp'));assert.ok(rootMock.innerHTML.includes('sealed-card'));assert.ok(rootMock.innerHTML.includes('gate-golem.webp'));
 assert.ok(catalogArt(catalogEntries('card')[15],'catalog-large-art').includes('sealed-window'));assert.ok(equipEntry('c0',15).image.includes('seal-emblem'));
 assert.ok(allMonsters.every((f,i)=>{const key=spriteData.figures[enemySprites[f.name]].split('/').at(-1).split('.')[0];return cardPortraits[key]&&sealedCardArt(i,'sample').includes('seal-filigree')}));
 progress.dungeonClears={forest:1,cave:1,underworld:1};shopTab='item';assert.ok(['heal','ki','mark','incense','talisman'].every(id=>shopControls().includes('assets/items/'+id+'.svg')));

});
check(()=>{
 startNew();showForge();assert.ok(rootMock.innerHTML.includes('data-forge-tab="b"'));assert.ok(rootMock.innerHTML.includes('data-forge-tab="a"'));
 assert.equal((rootMock.innerHTML.match(/data-forge-detail="/g)||[]).length,forgeRecipes.filter(e=>e.id.startsWith('b')&&forgeRecipeVisible(e)).length);
 assert.ok(!forgeList().includes('通常攻撃'));assert.ok(!rootMock.innerHTML.includes('data-forge-craft='));
 forgeTab='a';showForge();assert.ok(rootMock.innerHTML.includes('data-forge-detail="a5"'));assert.ok(!rootMock.innerHTML.includes('data-forge-detail="b5"'));
 forgeTab='b';showShop();assert.ok(rootMock.innerHTML.includes('data-stock="heal"'));assert.ok(rootMock.innerHTML.includes('transaction-notice'));
});
check(()=>{
 startNew();assert.ok(!eligibleBlade(16));
 const start={...fresh(0,16),foe:99,nextMove:'heavy',mp:3};
 const frozen=step(start,'spell',()=>.5),old=step({...start,b:1},'spell',()=>.5);
 assert.equal(spellCost(start),3);assert.equal(frozen.turnDamage.received,0);assert.equal(old.turnDamage.received,0);
 assert.equal(frozen.turnDamage.dealt,14);assert.equal(old.turnDamage.dealt,8);assert.equal(frozen.mp,0);assert.ok(frozen.logs[0].includes('敵の攻撃を止めた'));
 assert.equal(step({...start,nextMove:'wall'},'spell',()=>.5).turnDamage.dealt,7);
 assert.equal(step(start,'attack',()=>.5).turnDamage.dealt,10);
});
check(()=>{
 startNew();
 for(const [id,rate,ix,last] of [['forest',.25,6,1],['cave',.22,19,3],['underworld',.18,20,8]]){
  const def=dungeonById[id];assert.equal(def.rareRate,rate);assert.equal(rareRoom(def,()=>0),1);assert.equal(rareRoom(def,()=>.9999),last);
  const state={def,round:1,rareRoom:1,history:[def.normal[0]]},pick=roll=>trailOptionsFor(state,()=>roll);
  assert.ok(pick(rate-1e-5).includes(ix));
  for(let n=1;n<5;n++){const choices=pick(rate);assert.ok(!choices.includes(ix));assert.equal(progress.rareMisses[id],n)}
  assert.ok(pick(.99).includes(ix));assert.equal(progress.rareMisses[id],0);
  assert.ok(!trailOptionsFor({...state,round:0},()=>0).includes(ix));
  assert.ok(def.bosses.includes(trailOptionsFor({...state,round:def.rounds-1},()=>.99)[0]));
  assert.equal(slotRead(activeSlot).progress.rareMisses[id],0);
 }
 progress.xp=0;for(let i=0;i<10;i++)assert.notEqual(roamEncounter(()=>0),4);assert.equal(progress.rareMisses.roam,0);
 progress.xp=8;for(let i=0;i<6;i++)assert.notEqual(roamEncounter(()=>.9),4);assert.equal(roamEncounter(()=>.9),4);assert.equal(progress.rareMisses.roam,0);
 const cases=[[27,foes[3]],[28,foes[4]],[29,trail[19]],[30,trail[20]]];
 for(const [id,f] of cases){assert.equal(allMonsters[id],f);assert.equal(monsterDropTable(f).at(-1).key,id)}
 assert.equal(cardDropRate(trail[19]),.013);assert.equal(cardDropRate(trail[20]),.013);
 assert.equal(normalProgress({xp:0}).rareMisses.forest,0);
});
check(()=>{
 startNew();const ranks=['legend','boss','rare','uncommon','common'];
 assert.ok(allMonsters.every(f=>ranks.includes(f.rank)&&!Object.hasOwn(f,'boss')&&!Object.hasOwn(f,'rare')));
 assert.ok(ranks.every(rank=>allMonsters.some(f=>f.rank===rank)));
 assert.equal(foes[4].rank,'boss');assert.equal(foes[5].rank,'legend');assert.equal(foes[6].rank,'legend');assert.ok(sealedCardArt(31,'').includes('seal-legend'));assert.equal(wild[4].rank,'rare');assert.equal(trail[19].rank,'rare');assert.equal(trail[20].rank,'rare');
 for(const d of dungeonData.dungeons){assert.ok(d.bosses.every(i=>trail[i].rank==='boss'));assert.ok(d.rare.every(i=>trail[i].rank==='rare'))}
 assert.ok(eligibleBlade(STARTER_BLADE));const b=gearStats('b',blades[16]);assert.ok(b.includes('通常攻撃')&&b.includes('>10<')&&b.includes('必殺攻撃')&&b.includes('>14<')&&b.includes('気力 3')&&b.includes('敵の攻撃を止める'));assert.ok(!b.includes('半減'));
 const a=gearStats('a',armors[5]);assert.ok(a.includes('最大HP')&&a.includes('防御力')&&a.includes('被弾')&&a.includes('毎ターン終了時 HP＋1'));
 assert.ok(gearStats('a',armors[2]).includes('気力 <b>＋1'));
 assert.ok(gearStats('b',blades[0]).includes('盾を貫通'));assert.ok(gearStats('b',blades[2]).includes('必殺でHP＋3'));
 shopTab='a';showShop();assert.ok(rootMock.innerHTML.includes('gear-stats-a'));shopTab='item';
});
check(()=>{
 assert.equal(catalogNumber(25),'026');assert.equal(catalogEntries('enemy')[25].name,'冥府の渡し守');
 assert.equal(adjacentCatalogTab('weapon',1),'armor');assert.equal(adjacentCatalogTab('hero',-1),undefined);assert.equal(adjacentCatalogTab('card',1),undefined);
 const entries=[{known:true},{known:false},{known:true},{known:false}];
 assert.equal(adjacentCatalogEntry(entries,0,1),2);assert.equal(adjacentCatalogEntry(entries,2,-1),0);assert.equal(adjacentCatalogEntry(entries,2,1),-1);
 assert.equal(catalogSwipeDirection(-85,12),1);assert.equal(catalogSwipeDirection(85,-14),-1);
 assert.equal(catalogSwipeDirection(20,3),0);assert.equal(catalogSwipeDirection(65,75),0);assert.equal(catalogSwipeDirection(60,44),0);
});
check(()=>{
 startNew();assert.equal(heroes[3].name,'剣鬼');
 for(const kind of ['hero','weapon','armor','enemy','card']){
  const flat=catalogDisplay(kind).flatMap(s=>s.items);
  assert.equal(flat.length,catalogEntries(kind).length);assert.equal(new Set(flat.map(x=>x.id)).size,flat.length);
  assert.ok(flat.every((x,i)=>x.number===catalogNumber(i)));
 }
 const by=(kind,id)=>catalogDisplay(kind).flatMap(s=>s.items).find(e=>e.id===id);
 assert.equal(by('weapon',0).number,'002');assert.equal(by('weapon',5).number,'003');assert.equal(by('weapon',16).number,'019');
 assert.equal(by('enemy',25).number,by('card',25).number);assert.equal(by('enemy',25).name,'冥府の渡し守');
 assert.equal(catalogDisplay('enemy').find(s=>s.label==='洞窟').items.at(-1).id,20);
 assert.ok(!showLockedEnemy());
 assert.ok(campaignHome().includes('次の目標'));progress.best={0:1,1:1,2:1};progress.dungeonClears={forest:1,cave:1,underworld:1};assert.ok(campaignHome().includes('闘技場の続き'));assert.equal(campaignNext().key,'hunt');
 function showLockedEnemy(){showCatalog('enemy',false);return rootMock.innerHTML.includes('冥府の渡し守')}
});
check(()=>{
 startNew();const fightGuard=(a,b=0,mode='jab',mp=1)=>step({...fresh(0,b,a),nextMove:mode,foe:40,mp},'guard',()=>.5);
 assert.equal(fightGuard(16).turnDamage.dealt,2);assert.equal(fightGuard(16,7).turnDamage.dealt,5);
 assert.equal(fightGuard(16,0,'wall').turnDamage.dealt,0);assert.equal(fightGuard(17).mp,2);
 assert.equal(fightGuard(17,0,'wall').mp,1);assert.equal(fightGuard(17,9,'jab',11).mp,12);
 assert.ok(gearStats('a',armors[16]).includes('反撃 2'));assert.ok(gearStats('a',armors[17]).includes('気力＋1'));
 progress.materials[10]=2;progress.materials[8]=2;progress.gold=28;assert.ok(forge('a16'));assert.ok(eligibleArmor(16));
});
check(()=>{
 assert.deepEqual(dungeonById.cave.bosses.map(i=>trail[i].name),['鉱脈ゴーレム','晶洞の大百足']);
 assert.deepEqual(dungeonById.underworld.bosses.map(i=>trail[i].name),['影喰いの王','冥府の渡し守','骸冠の竜']);
 assert.ok(!dungeonById.cave.bosses.some(i=>dungeonById.underworld.bosses.includes(i)));
 assert.equal(allMonsters[15].name,'鉱脈ゴーレム');assert.equal(cardRows[15][0],'ゴーレムの核');
});
check(()=>{
 startNew();const rapier={...fresh(0,17),foe:40,mp:3};
 const hit=m=>step({...rapier,nextMove:m},'attack',()=>.5).turnDamage.dealt;
 assert.equal(hit('wall'),7);assert.equal(hit('jab'),7);
 assert.equal(step({...rapier,nextMove:'wall'},'spell',()=>.5).turnDamage.dealt,4);
 assert.equal(step({...rapier,nextMove:'jab'},'spell',()=>.5).turnDamage.dealt,8);
 assert.ok(gearStats('b',blades[17]).includes('通常攻撃が盾を貫通'));
 assert.equal(forge('b17'),false);progress.gold=48;progress.materials[11]=3;progress.materials[19]=2;
 assert.ok(forge('b17'));assert.ok(eligibleBlade(17));assert.ok(slotRead(activeSlot).progress.loot.b17);
 assert.ok(catalogDisplay('weapon').find(g=>g.label==='洞窟').items.some(x=>x.id===17));
});
check(()=>{
 startNew();progress.cards[0]=1;progress.openedCardSlots=3;
 assert.ok(setCard(0,0));assert.ok(!setCard(1,0));assert.ok(!setCard(2,0));
 assert.deepEqual(loadoutCards(),[0]);assert.equal(cardBoost([0,0]).guard,1);
 assert.ok(equipmentChoices('c0').includes(0));assert.ok(!equipmentChoices('c2').includes(0));
 for(const id of [0,1,2,7,14,17,31,32])progress.cards[id]=1;
 progress.cardEquip=[0,-1,17];
 assert.deepEqual(equipmentChoices('c0'),[31,32,7,14,1,2,0,-1]);
 assert.deepEqual(equipmentChoices('c2'),[31,32,17,7,14,1,2,-1]);
 assert.ok(setCard(0,-1));assert.ok(setCard(2,0));assert.deepEqual(slotRead(activeSlot).progress.cardEquip,[-1,-1,0]);
 const old=normalProgress({xp:0,cards:{0:3,31:2},cardShards:4,openedCardSlots:3,cardEquip:[0,0,31]});
 assert.deepEqual(old.cardEquip,[0,-1,31]);assert.equal(old.cards[0],1);assert.equal(old.cards[31],1);assert.equal(old.cardShards,7);
 assert.equal(normalProgress(old).cardShards,7);
 const all=catalogDisplay('enemy');assert.deepEqual(all[0].items.map(x=>x.id),[0,1,2,27,28,31]);assert.ok(!all.some(x=>x.label==='闘技場・追加試合'));
 assert.equal(all.flatMap(s=>s.items).find(x=>x.id===25).number,'031');
});
check(()=>{
 startNew();progress.cards[0]=1;progress.loot.a11=true;begin(0);g.foe=1;g.nextMove='wall';
 const rates=monsterDropTable(foes[0]).map(x=>x.rate);
 for(let seed=0;seed<100000;seed++){
  const rand=turnRandom(seed);step({...g,nextMove:'jab'},'attack',rand);
  if(rates.every(rate=>rand()<rate)){g.rng=seed;break}
 }
 finish();
 const sale=g.drops.find(x=>x.kind==='gear');assert.ok(sale.duplicate&&sale.salvage>0);
 assert.equal(g.gold,16+sale.salvage);assert.equal(progress.gold,g.gold);assert.equal(g.reward,3);
 assert.equal(progress.cards[0],1);assert.equal(progress.cardShards,1);assert.ok(progress.loot.a11);assert.ok(rootMock.innerHTML.includes('カードの欠片 ＋1'));
 assert.ok(rootMock.innerHTML.includes(sale.salvage+' G に換金'));
});
check(()=>{
 startNew();const def=dungeonById.underworld,state={def,round:9,rareRoom:3,history:[]};
 progress.trailSeen[8]=true;progress.trailWins[18]=1;
 assert.deepEqual([0,.4,.8,.999].map(u=>trailOptionsFor(state,()=>u)[0]),[8,17,17,18]);
 const bins=[0,0,0];for(let i=0;i<600;i++)bins[[8,17,18].indexOf(trailOptionsFor(state,()=>((i+.5)/600))[0])]++;
 assert.deepEqual(bins,[100,400,100]);
 progress.trailSeen[17]=true;
 assert.deepEqual([0,.4,.8].map(u=>trailOptionsFor(state,()=>u)[0]),[8,17,18]);
});
check(()=>{
 startNew();assert.equal(levels[39],1930);assert.equal(levels[40],2038);assert.equal(levels[59],4660);
 assert.equal(attackGrowth(40),13);assert.equal(attackGrowth(45),13);assert.equal(attackGrowth(46),14);assert.equal(attackGrowth(60),16);
 assert.equal(fresh(0,0,0,60).max-fresh(0,0,0,40).max,20);
 for(let lv=1;lv<=40;lv++)assert.equal(attackGrowth(lv),Math.floor(Math.min(12,lv)/2)+Math.floor(Math.max(0,lv-12)/4));
 progress.xp=1930;save();assert.equal(slotRead(activeSlot).progress.xp,1930);assert.ok(loadoutContent().includes('次のレベルまで 108 XP'));
 progress.xp=levels[40]-3;begin(0);finish();assert.equal(g.levelUp,41);assert.equal(slotRead(activeSlot).progress.xp,2038);
 assert.equal(normalProgress({xp:99999}).xp,4660);
});
check(()=>{
 const list=catalogDisplay('weapon');
 const arena=list.filter(s=>s.label.includes('闘技場'));assert.equal(arena.length,1);assert.equal(arena[0].label,'闘技場');assert.deepEqual(arena[0].items.map(x=>x.id),[11,7,16,18]);
 assert.ok([...LEFT_FACING_ARMOR].every(i=>gearArt('a',i,'x').includes('armor-face-right')));
 assert.ok(!gearArt('a',11,'x').includes('armor-face-right'));assert.ok(!gearArt('b',7,'x').includes('armor-face-right'));
});
check(()=>{
 assert.equal(REDRAWN_ARMOR.size,16);assert.ok(!REDRAWN_ARMOR.has(12));assert.deepEqual([...LEFT_FACING_ARMOR],[12]);
 for(const i of REDRAWN_ARMOR){assert.ok(gearArt('a',i,'x').includes('.webp?v=31'));assert.ok(!gearArt('a',i,'x').includes('armor-face-right'))}
 for(const id of [16,17]){const src=gearArt('a',id,'x');assert.ok(src.includes('a'+id+'-angled.webp'));assert.ok(!src.includes('armor-face-right'))}
 assert.ok(!gearArt('a',12,'x').includes('?v=31'));assert.ok(!gearArt('b',16,'x').includes('?v=31'));
});
check(()=>{
 startNew();progress.cards[0]=1;progress.openedCardSlots=1;setCard(0,0);
 begin(0);
 const html=rootMock.innerHTML;
 assert.ok(html.includes('data-battle-panel="gear"')&&html.includes('data-battle-panel="tutorial"')&&html.includes('id="battle-panel"'));
 assert.ok(!html.includes('｜旅の剣士')&&!html.includes('<p class="tutorial"')&&!html.includes(cardName(0)));
 const detail=battleGear(g);assert.ok(detail.includes(blades[STARTER_BLADE].name)&&detail.includes(armors[0].name)&&detail.includes(cardName(0)));
 assert.equal(normalProgress({xp:0,tutorialRead:true}).tutorialRead,true);
 assert.equal(normalProgress({xp:0}).tutorialRead,false);
});
check(()=>{
 startNew();progress.gold=180;assert.ok(!buyBossTickets());progress.dungeonClears.underworld=1;progress.best[0]=1;
 assert.ok(buyBossTickets());assert.equal(progress.gold,0);assert.equal(progress.bossTickets,3);assert.equal(slotRead(activeSlot).progress.bossTickets,3);
 assert.equal(beginBossHunt('cave'),false);assert.equal(progress.bossTickets,3);
 progress.trailSeen[7]=progress.trailSeen[12]=true;assert.deepEqual(bossHuntPool('cave'),[15,20]);
 assert.ok(!canHunt(15));assert.ok(beginBossHunt('cave',()=>.9));assert.equal(foeOf(g).name,'晶洞の大百足');
 assert.equal(g.expedition,'boss');assert.equal(g.hp,g.max);assert.equal(progress.bossTickets,2);finish();
 assert.ok(!rootMock.innerHTML.includes('data-hunt')&&!rootMock.innerHTML.includes('data-roam>もう一度探索'));
 assert.ok(rootMock.innerHTML.includes('遠征メニュー'));assert.equal(normalProgress({xp:0,bossTickets:500}).bossTickets,99);
});
check(()=>{
 startNew();progress.xp=8;progress.best[0]=1;begin(0,true);
 const earlier={...g,end:'win',mp:4,hp:12};
 assert.equal(rollInvasion(earlier,()=>.06),null);assert.equal(rollInvasion(earlier,()=>0),7);
 assert.equal(rollInvasion({...earlier,wild:false},()=>0),null);
 g={...earlier,intruder:7};assert.ok(acceptInvasion());assert.equal(g.expedition,'invasion');assert.equal(g.hp,12);assert.equal(g.mp,4);assert.equal(foeOf(g).name,'金色の影');
 assert.equal(rollInvasion({...g,end:'win'},()=>0),null);assert.equal(acceptInvasion(),false);
});
check(()=>{
 const tier=['common','uncommon','rare','boss','legend'];
 for(const stat of Object.keys(cardTierEffects.common)){
  for(let n=1;n<tier.length;n++)assert.ok(cardTierEffects[tier[n]][stat]>=cardTierEffects[tier[n-1]][stat]);
 }
 assert.ok(cardRows.every((x,i)=>x[2]===(customCardEffects.has(allMonsters[i])?cardSourceRows[i][2]:cardTierEffects[allMonsters[i].rank][x[1]])&&x[3].includes(String(x[2]))));
 const ranks=Object.fromEntries(tier.map(r=>[r,allMonsters.filter(f=>f.rank===r).map(cardDropRate)]));
 for(let n=1;n<tier.length;n++)assert.ok(Math.min(...ranks[tier[n-1]])>Math.max(...ranks[tier[n]]));
 assert.ok(sealedCardArt(0,'').includes('seal-common'));assert.ok(sealedCardArt(1,'').includes('seal-uncommon'));
 assert.ok(sealedCardArt(7,'').includes('seal-rare'));assert.ok(sealedCardArt(28,'').includes('seal-royal'));
});
check(()=>{
 startNew();
 assert.equal(cardName(4),'風切りイタチのカード');
 assert.equal(cardDropRate(allMonsters[4]),.035);
 assert.equal(cardBoost([4]).rareFind,10);
 assert.notEqual(encounter(3,()=>.24),4);
 assert.equal(encounter(3,()=>.24,false,cardBoost([4])),4);
 assert.notEqual(encounter(2,()=>.01,false,cardBoost([4])),4);
 progress.xp=8;progress.cards[4]=1;progress.openedCardSlots=1;progress.cardEquip=[4];
 assert.equal(roamEncounter(()=>.24),4);
 begin(0,true);let state={...g,end:'win'};
 assert.equal(rollInvasion(state,()=>.15),7);assert.equal(rollInvasion({...state,perks:{}},()=>.15),null);
 for(const def of dungeonData.dungeons){
  const room={def,round:1,rareRoom:1,history:[def.normal[0]]};
  assert.ok(!trailOptionsFor(room,()=>def.rareRate+.05).some(i=>def.rare.includes(i)));
  assert.ok(trailOptionsFor({...room,perks:cardBoost([4])},()=>def.rareRate+.05).some(i=>def.rare.includes(i)));
 }
 const groups=catalogDisplay('card');
 assert.deepEqual(groups.find(x=>x.label.startsWith('遠征')).items.map(x=>x.id),[3,4,5,6,7]);
 assert.ok(groups.find(x=>x.label==='森').items.some(x=>x.id===14));
 assert.ok(catalogEntries('card')[4].desc.includes('入手：遠征の探索'));
 progress.dungeonClears.underworld=1;showRoam();
 assert.ok(rootMock.innerHTML.includes('boss-ticket-panel'));assert.ok(rootMock.innerHTML.includes('180 Gで3枚買う'));
});
check(()=>{
 startNew();const entry=forgeRecipes.find(x=>x.id==='a15');assert.equal(entry.price,105);
 assert.equal(forgeFlags(entry),'資金・素材不足');
 progress.gold=105;assert.equal(forgeFlags(entry),'素材不足');
 assert.ok(!canForge(entry));
 progress.materials[25]=2;progress.materials[24]=3;progress.gold=104;assert.equal(forgeFlags(entry),'資金不足');
 progress.gold=105;assert.equal(forgeFlags(entry),'作成可');assert.ok(forge('a15'));assert.equal(forgeFlags(entry),'入手済み');
});

check(()=>{
 startNew(); progress.dungeonClears.underworld=1;progress.best[3]=3; showArena();
 assert.ok(duelOpen(4));assert.ok(!duelOpen(5)&&!duelOpen(6));
 assert.ok(rootMock.innerHTML.includes('第五試合の勝利で解放')&&!rootMock.innerHTML.includes('data-enemy="6"'));
 progress.best[4]=1;showArena();assert.ok(duelOpen(5)&&!duelOpen(6));
 click({enemy:'6'});assert.equal(g,null);
 click({enemy:'5'});assert.equal(foeOf(g).name,'鬼神');assert.equal(g.nextMove,'wall');
 assert.ok(rootMock.innerHTML.includes('kijin-god.webp')&&rootMock.innerHTML.includes('気刃決闘'));
 finish();assert.ok(rootMock.innerHTML.includes('鬼神の封剣'));assert.ok(rootMock.innerHTML.includes('鬼神の封鎧'));
 assert.ok(eligibleBlade(18)&&eligibleArmor(18)&&endlessOpen());assert.equal(g.modeUnlock,'無限連戦');
 showArena();assert.ok(!rootMock.innerHTML.includes('data-enemy="6"')&&!rootMock.innerHTML.includes('奇人'));
 click({enemy:'6'});click({},'data-rift-battle');assert.equal(g,null);
 assert.equal(monsterDropTable(foes[5],1).at(-1).rate,.0075);
 assert.equal(monsterDropTable(foes[5],cardRateMultiplier({b:18,a:0})).at(-1).rate,.03);
 assert.equal(monsterDropTable(foes[5],cardRateMultiplier({b:0,a:18})).at(-1).rate,.03);
 assert.equal(monsterDropTable(foes[5],cardRateMultiplier({b:18,a:18})).at(-1).rate,.12);
 progress.cards[0]=1;
 assert.ok(!collectMonsterDrops(foes[0],()=>.3,{b:0,a:0}).some(x=>x.kind==='card'));
 assert.ok(collectMonsterDrops(foes[0],()=>.3,{b:18,a:18}).some(x=>x.kind==='card'));
 assert.ok(!forgeTabOpen('limit'));assert.ok(!breakWeapon(0));
 for(let i=0;i<foes.length-1;i++)progress.best[i]=3;
 for(let i=0;i<wild.length;i++)progress.seen[i]=true;
 for(let i=0;i<trail.length;i++)progress.trailSeen[i]=true;
 Object.assign(progress.dungeonClears,{forest:1,cave:1,underworld:1});progress.xp=levels.at(-1);
 for(const i of [2,3,4])progress.heroUnlocks[i]=true;
 for(const [set,type] of [[blades,'b'],[armors,'a']])for(let i=0;i<set.length;i++)if(set[i].drop&&type+i!=='b22'&&type+i!=='a21')progress.loot[type+i]=true;
 assert.ok(!eligibleBlade(ODD_BLADE)&&!eligibleArmor(ODD_ARMOR));
 assert.ok(!forgeRecipeVisible(forgeRecipes.find(x=>x.id==='b22'))&&!forgeRecipeVisible(forgeRecipes.find(x=>x.id==='a21')));
 for(let i=0;i<ODD_CATALOG_ID;i++)progress.cards[i]=1;
 assert.ok(catalogComplete());assert.equal(progress.cards[ODD_CATALOG_ID],undefined);
 progress.best[FINAL_DUEL]=2;assert.ok(!riftOpen());assert.ok(endlessOpen());
 progress.best[FINAL_DUEL]=3;
 delete progress.cards[31];assert.ok(!riftOpen());progress.cards[31]=1;assert.ok(riftOpen());
 showCatalog('enemy');assert.ok(rootMock.innerHTML.includes('data-rift-enter'));assert.ok(!rootMock.innerHTML.includes('奇人'));
 click({},'data-rift-enter');assert.ok(rootMock.innerHTML.includes('No. 000'));assert.ok(!rootMock.innerHTML.includes('奇人'));assert.ok(!rootMock.innerHTML.includes('data-rift-gear'));
 click({},'data-rift-battle');assert.equal(foeOf(g).name,'奇人');assert.ok(rootMock.innerHTML.includes('kijin-odd.webp'));
 assert.equal(planIntent({...g,chargeStreak:0},()=>.8),'heavy');
 assert.equal(isHidden({...g,turn:1}),true);
 finish();assert.ok(rootMock.innerHTML.includes('気刃決闘、完全制覇')&&rootMock.innerHTML.includes('限界突破の印'));assert.ok(normalProgress(progress).best[6]);
 assert.ok(forgeTabOpen('limit'));const base=fresh(0);const oldHit=step({...base,nextMove:'wall',foe:99,mp:5},'spell',()=>.5).turnDamage.dealt;
 assert.ok(breakWeapon(0));assert.ok(!breakWeapon(0));assert.ok(normalProgress(progress).breakthroughs[0]);
 assert.equal(weaponAttack(effectiveWeapon(0)),weaponAttack(blades[0])+5);
 assert.equal(effectiveWeapon(0).spell,blades[0].spell+9);
 assert.equal(step({...base,nextMove:'wall',foe:99,mp:5},'spell',()=>.5).turnDamage.dealt,oldHit+9);
 assert.equal(step({...base,nextMove:'jab',foe:99},'attack',()=>.5).turnDamage.dealt,weaponAttack(blades[0])+5);
 assert.equal(spellCost(base),3);
 assert.equal(progress.breakSeals,0);assert.equal(progress.oddWins,1);
 assert.ok(!breakWeapon(18));assert.ok(!breakWeapon(100));assert.equal(effectiveWeapon(18).cardRate,4);
 const rates=Array.from({length:10},(_,i)=>breakSealRate(i));assert.equal(rates.join(','),'1,0.5,0.25,0.125,0.0625,0.03125,0.015625,0.01,0.01,0.01');
 const second={};rollBreakSeal(second,()=>.5);assert.equal(second.breakRoll,.5);assert.ok(!second.breakAward);assert.equal(progress.oddWins,2);
 assert.equal(breakSealsEarned(progress),1);
 showRift();assert.ok(rootMock.innerHTML.includes('限界突破の印：50%'));
 const third={};rollBreakSeal(third,()=>.49);assert.equal(third.breakRoll,.5);assert.ok(third.breakAward);
 const miss={};rollBreakSeal(miss,()=>.25);assert.equal(miss.breakRoll,.25);assert.ok(!miss.breakAward);
 assert.equal(breakSealRate(breakSealsEarned(progress)),.25);
 assert.ok(!breakWeapon(18));assert.ok(breakWeapon(STARTER_BLADE));assert.equal(progress.breakSeals,0);assert.equal(normalProgress(progress).oddWins,4);assert.equal(breakSealsEarned(normalProgress(progress)),2);assert.equal(breakSealRate(breakSealsEarned(normalProgress(progress))),.25);
 const legacy=normalProgress({xp:50,best:{5:3,6:2}});assert.equal(legacy.oddWins,1);assert.equal(legacy.breakSeals,1);assert.equal(breakSealRate(breakSealsEarned(legacy)),.5);const oldGrind=normalProgress({xp:50,best:{5:3,6:2},oddWins:30,breakSeals:0,breakthroughs:{0:true}});assert.equal(breakSealRate(breakSealsEarned(oldGrind)),.5);
 showArena();assert.ok(!rootMock.innerHTML.includes('奇人'));
 assert.ok(!catalogEntries('card').some(x=>x.name.includes('奇人')));
 assert.ok(!catalogEntries('weapon').some(x=>x.sprite===ODD_BLADE));assert.ok(!catalogEntries('armor').some(x=>x.sprite===ODD_ARMOR));
 assert.ok(!catalogDisplay('weapon').some(x=>x.label==='その他'));assert.ok(!catalogDisplay('armor').some(x=>x.label==='その他'));
 const sources=new Set([...forgeRecipes.map(e=>e.id),...goods.filter(x=>x.gear).map(x=>x.id),...Object.values(dungeonRewards).flat(),'b16',...bookMonsters().flatMap(f=>monsterDropTable(f).filter(x=>x.kind==='gear').map(x=>x.key))]);
 for(const [type,items] of [['b',blades],['a',armors]])items.forEach((x,i)=>{if(x.drop&&!x.godReward)assert.ok(sources.has(type+i),x.name)});

 assert.equal(monsterDropTable(foes[5]).at(-1).key,31);assert.equal(monsterDropTable(foes[6]).at(-1).key,32);
 for(const id of [29,30]) assert.ok(trail.slice(19).includes(allMonsters[id]));
});

check(()=>{
 startNew();progress.endlessRecords=[];showDungeons();assert.ok(!rootMock.innerHTML.includes('無限連戦'));
 click({},'data-endless-start');assert.equal(g,null);
 Object.assign(progress.best,{4:1,5:1,6:1});progress.dungeonClears.underworld=1;
 showDungeons();assert.ok(rootMock.innerHTML.includes('無限連戦'));
 click({},'data-endless');assert.ok(rootMock.innerHTML.includes('歴代ベスト 5'));
 const before=JSON.stringify(progress);click({},'data-endless-start');
 assert.ok(g.endless&&!g.run);assert.ok(!isBoss(foeOf(g)));
 let boss;
 for(let i=1;i<=5;i++){
  assert.equal(isBoss(foeOf(g)),i===5);
  assert.ok(rootMock.innerHTML.includes('第'+i+'戦'));
  g.hp=11;g.mp=7;finish();assert.equal(g.endless.wins,i);
  click({act:'attack'});assert.equal(g.endless.wins,i);
  if(i===5)boss=g.endless.previousBoss;
  click({},'data-endless-next');assert.equal(g.hp,11);assert.equal(g.mp,7);assert.equal(g.turn,0);
 }
 assert.equal(JSON.stringify(progress),before);
 assert.ok(!isBoss(foeOf(g)));
 assert.notEqual(endlessFoe(10,null,boss,()=>0).base,boss);
 const low=endlessFoe(1,null,null,()=>0).foe,high=endlessFoe(21,null,null,()=>0).foe;
 assert.equal(endlessPressure(10).heal,10);assert.equal(endlessPressure(10).damage,0);
 assert.equal(endlessPressure(11).heal,9);assert.equal(endlessPressure(11).damage,1);assert.equal(endlessPressure(15).heal,6);assert.equal(endlessPressure(20).heal,3);assert.equal(endlessPressure(20).damage,3);assert.equal(endlessPressure(23).heal,0);assert.equal(endlessPressure(25).damage,4);assert.ok(endlessPressure(50).damage>endlessPressure(25).damage);
 const regen=armors.findIndex(a=>a.regen),healB=blades.findIndex(b=>b.heal);
 assert.ok(regen>=0&&healB>=0);
 const kit=fresh(0,healB,regen,60,false,1,[7,7,7]);
 const pressure=(wins)=>({...kit,hp:20,mp:12,foe:999,nextMove:'wall',endless:{wins,foe:high}});
 const shallow=step(pressure(9),'spell',()=>.5),deep=step(pressure(24),'spell',()=>.5);
 assert.ok(shallow.hp>20);assert.equal(deep.hp,20-endlessPressure(25).damage);
 assert.equal(step(pressure(24),'guard',()=>.5).turnDamage.received,endlessPressure(25).damage);
 assert.equal(step({...pressure(499),hp:kit.max},'guard',()=>.5).end,'loss');
 assert.ok(high.hp>low.hp&&foeDamage(high,'jab')>foeDamage(low,'jab'));
 g.hp=1;g.nextMove='heavy';click({act:'charge'});assert.equal(g.end,'loss');
 assert.ok(rootMock.innerHTML.includes('自己ベスト更新！'));assert.equal(progress.endlessRecords[0].wins,5);
 assert.equal(normalProgress(progress).endlessRecords[0].wins,5);
 click({act:'attack'});assert.equal(progress.endlessRecords.length,1);
 click({},'data-endless');assert.ok(rootMock.innerHTML.includes('5 体'));
 click({},'data-endless-start');finish();click({},'data-endless');assert.equal(progress.endlessRecords.length,1);
 click({},'data-endless-start');g.hp=1;g.nextMove='heavy';click({act:'charge'});assert.equal(g.end,'loss');assert.equal(progress.endlessRecords.length,1);
 assert.ok(!rootMock.innerHTML.includes('自己ベスト更新！'));
 const normal=normalProgress({xp:0,endlessRecords:[null,{wins:-2,hero:0},{wins:90,hero:99},...[2,7,4,5,3,1].map(wins=>({wins,hero:1}))]});
 assert.equal(normal.endlessRecords.map(x=>x.wins).join(','),'7,5,4,3,2');
 assert.equal(normalProgress({xp:7}).endlessRecords.length,0);
});
check(()=>{
 startNew();assert.ok(!forgeTabOpen('exchange'));
 progress.cards[0]=1;assert.ok(forgeTabOpen('exchange'));
 const costs=Object.values(cardShardCosts);assert.equal(costs.join(','),'5,8,12,18,25');
 progress.cardShards=8;assert.ok(!exchangeCard(1));assert.ok(!cardExchangeList().includes('白角の魔獣'));progress.duelSeen[1]=true;progress.cardShards=7;assert.ok(!exchangeCard(1));assert.equal(progress.cardShards,7);
 progress.cardShards=8;assert.ok(exchangeCard(1));assert.equal(progress.cards[1],1);assert.equal(progress.cardShards,0);
 assert.ok(!exchangeCard(1));assert.ok(catalogEntries('card')[1].known);
 progress.cardShards=26;assert.ok(!exchangeCard(31));progress.duelSeen[5]=true;assert.ok(exchangeCard(31));assert.ok(!exchangeCard(ODD_CATALOG_ID));assert.equal(progress.cardShards,1);
 assert.ok(!cardExchangeList().includes('奇人'));progress.duelSeen[ODD_DUEL]=true;
 assert.ok(cardExchangeList().includes('奇人'));
 assert.equal(slotRead(activeSlot).progress.cardShards,1);
});

check(()=>{
 startNew();
 const hit=(state,action='attack')=>step(state,action,()=>.5);
 const target={...fresh(1,11),foe:99,hp:18,nextMove:'jab'};
 const first=hit(target);assert.equal(hit({...first,foe:99,nextMove:'jab'}).turnDamage.dealt,first.turnDamage.dealt+3);
 const blocked=hit({...first,foe:99,nextMove:'wall'});assert.equal(hit({...blocked,foe:99,nextMove:'jab'}).turnDamage.dealt,first.turnDamage.dealt);
 const heavy={...fresh(1,12),nextMove:'jab'};
 assert.equal(hit({...heavy,foe:7}).turnDamage.dealt,hit({...heavy,foe:8}).turnDamage.dealt+5);
 assert.equal(hit({...heavy,foe:7,nextMove:'wall'}).turnDamage.dealt,1);
 const obsidian={...fresh(1,0,4),foe:99,nextMove:'heavy'};
 assert.equal(hit({...obsidian,hp:Math.floor(obsidian.max/2)}).turnDamage.received,hit(obsidian).turnDamage.received-2);
 const gate={...fresh(1,0,12),foe:99,mp:1};
 assert.equal(hit({...gate,nextMove:'wall'},'guard').mp,3);assert.equal(hit({...gate,nextMove:'jab'},'guard').mp,1);
 for(const id of ['b9','b11','b12','a4','a12','a14']){
  assert.ok(!forgeRecipes.some(x=>x.id===id));assert.ok(!forge(id));
  assert.ok(allMonsters.some(f=>monsterDropTable(f).some(x=>x.kind==='gear'&&x.key===id)));
 }
 assert.ok(!materialList().includes('奇人の仮面片'));
});
check(()=>{
 startNew();
 assert.deepEqual([...new Set(armors.map(a=>a.flat))].sort((a,b)=>a-b),[0,1,2,3,4]);
 assert.deepEqual([4,8,10,12,14,15,18].map(i=>armors[i].flat),[3,2,4,2,3,0,2]);
 const f=foes[1],hurt=(a)=>step({...fresh(1,0,a),nextMove:'heavy'},'attack',()=>.5).turnDamage.received;
 assert.deepEqual([0,8,14,10,15].map(hurt),[8,6,5,4,8]);
 assert.equal(armors[15].regen,2);assert.equal(armors[17].guardKi,1);
 const foe={...f,hp:999,heavyBonus:3},kit=fresh(1,0,10);
 const state={...kit,foe:999,nextMove:'wall',endless:{wins:19,foe}};
 assert.equal(step(state,'guard',()=>.5).turnDamage.received,endlessPressure(20).damage);
});check(()=>{
 startNew();progress.best[0]=3;assert.deepEqual(directedHuntGroups(),[]);
 progress.dungeonClears.underworld=1;
 for(let i=0;i<foes.length;i++)progress.duelSeen[i]=true;
 for(let i=0;i<wild.length;i++)progress.seen[i]=true;
 for(let i=0;i<trail.length;i++)progress.trailSeen[i]=true;
 const groups=directedHuntGroups();
 assert.deepEqual(groups.map(x=>x.label),['闘技場','遠征','森','洞窟','冥界']);
 assert.deepEqual(groups[0].targets,[0,1,2,27]);
 assert.deepEqual(groups.flatMap(x=>x.targets).sort((a,b)=>a-b),allMonsters.flatMap((_,i)=>canHunt(i)?[i]:[]));
 assert.ok(directedHuntList().includes('霜面の剣客'));
 assert.ok(!directedHuntList().includes('蝕陽の闘王'));
});
check(()=>{
 startNew();progress.gold=600;
 const by=id=>goods.find(x=>x.id===id);
 for(const id of ['mark','incense','talisman']){assert.ok(!shopVisible(by(id)));assert.equal(buyFromShop(id),null)}
 progress.dungeonClears.forest=1;assert.ok(shopVisible(by('mark'))&&!shopVisible(by('incense')));
 assert.equal(buyFromShop('mark'),'素材の目印');assert.ok(!markMaterial(0));progress.duelSeen[0]=true;
 assert.ok(markMaterial(0));assert.equal(progress.supplies.mark,0);assert.equal(slotRead(activeSlot).progress.materialTarget,0);
 const other=collectMonsterDrops(wild[0],()=>.99);assert.equal(other.length,0);assert.equal(progress.materialTarget,0);
 const drops=collectMonsterDrops(foes[0],()=>.99);assert.equal(drops.length,1);assert.equal(drops[0].qty,2);assert.equal(progress.materials[0],2);assert.equal(progress.materialTarget,null);
 assert.equal(collectMonsterDrops(foes[0],()=>.99).length,0);
 progress.dungeonClears.cave=1;assert.ok(shopVisible(by('incense'))&&!shopVisible(by('talisman')));
 progress.best[0]=1;assert.equal(buyFromShop('incense'),'誘い香');
 assert.ok(startTrail('forest'));assert.equal(progress.supplies.incense,1);
 assert.ok(startTrail('forest',true));assert.equal(progress.supplies.incense,0);assert.equal(slotRead(activeSlot).progress.supplies.incense,0);
 const def=dungeonById.forest,room={...run,def,round:1,rareRoom:1,history:[def.normal[0]],perks:{rareFind:10}};
 progress.rareMisses.forest=0;assert.ok(!trailOptionsFor({...room,incense:false},()=>.42).some(i=>def.rare.includes(i)));
 assert.ok(trailOptionsFor(room,()=>.42).some(i=>def.rare.includes(i)));
 progress.dungeonClears.underworld=1;assert.equal(buyFromShop('talisman'),'身代わり札');assert.equal(buyFromShop('talisman'),'身代わり札');assert.equal(buyFromShop('talisman'),null);
 assert.ok(startTrail('forest'));beginTrail(run.options[0]);g.hp=1;g.nextMove='heavy';click({act:'charge'});
 assert.equal(g.hp,1);assert.equal(g.end,null);assert.ok(g.talismanSpent);assert.equal(progress.supplies.talisman,1);assert.equal(slotRead(activeSlot).progress.supplies.talisman,1);
 assert.ok(rootMock.innerHTML.includes('身代わり札でHP1'));
 finish();click({},'data-next');beginTrail(run.options[0]);assert.equal(g.talismanReady,false);
 g.hp=1;g.nextMove='heavy';click({act:'charge'});assert.equal(g.end,'loss');assert.equal(progress.supplies.talisman,1);
 progress.best[FINAL_DUEL]=1;startEndless();g.hp=1;g.nextMove='heavy';click({act:'charge'});
 assert.equal(g.end,'loss');assert.equal(progress.supplies.talisman,1);
 assert.equal(normalProgress({xp:0,materialTarget:999,supplies:{mark:100,incense:100,talisman:100}}).materialTarget,null);
 assert.deepEqual(Object.values(normalProgress({xp:0,supplies:{mark:100,incense:100,talisman:100}}).supplies),[0,0,3,3,2]);
});

check(()=>{
 startNew();assert.equal((adventureHome().match(/lock-glyph/g)||[]).length,2);
 showDungeons();assert.equal((rootMock.innerHTML.match(/lock-glyph/g)||[]).length,3);
 assert.ok(rootMock.innerHTML.includes('森をクリアすると解放'));
 progress.best[0]=1;assert.ok(!adventureHome().includes('lock-glyph'));
 showDungeons();assert.equal((rootMock.innerHTML.match(/lock-glyph/g)||[]).length,2);
 for(const i of [2,3,4]){
  if(i>2){progress.best[i-2]=1;progress.dungeonClears[i===3?'forest':'cave']=1;}
  const hint=recruitHints();assert.ok(hint.includes('No. 00'+(i+1)));assert.equal((hint.match(/No\. /g)||[]).length,1);
  progress.heroUnlocks[i]=true;
 }
 assert.equal(recruitHints(),'');
});

check(()=>{
 startNew();progress.gold=999;
 const by=id=>goods.find(item=>item.id===id);
 showShop();
 shopTab='b';assert.ok(!shopControls().includes('傷薬')&&!shopControls().includes('風渡りの刃'));assert.equal(buyFromShop('b19'),null);
 progress.dungeonClears.forest=1;
 assert.ok(shopControls().includes('風渡りの刃')&&!shopControls().includes('風旅の軽衣')&&!shopControls().includes('晶砕きの槌'));
 assert.equal(buyFromShop('b19'),'風渡りの刃');assert.ok(eligibleBlade(19));assert.equal(buyFromShop('b19'),null);
 progress.dungeonClears.cave=1;assert.ok(shopVisible(by('b20'))&&!shopVisible(by('a20')));
 shopTab='a';assert.ok(shopControls().includes('風旅の軽衣')&&!shopControls().includes('風渡りの刃'));
 progress.dungeonClears.underworld=1;assert.equal(buyFromShop('a20'),'星鉄の胸甲');assert.ok(eligibleArmor(20));
 shopTab='item';assert.ok(shopControls().includes('誘い香')&&!shopControls().includes('星鉄の胸甲'));
 const a={...fresh(1,19),nextMove:'jab',foe:99};
 assert.equal(step({...a,chargeStreak:1},'attack',()=>.5).turnDamage.dealt,step(a,'attack',()=>.5).turnDamage.dealt+3);
 assert.equal(step({...fresh(1,20),nextMove:'wall',foe:99},'attack',()=>.5).turnDamage.dealt,8);
 const light={...fresh(1,0,19),hp:10,foe:99,nextMove:'wall'};
 assert.equal(step(light,'charge',()=>.5).hp,13);
 assert.equal(step({...light,nextMove:'jab'},'charge',()=>.5).hp<10,true);
 const heavy={...fresh(1,0,20),hp:10,foe:99,nextMove:'jab'};
 assert.equal(step(heavy,'guard',()=>.5).hp,12);assert.equal(step({...heavy,nextMove:'wall'},'guard',()=>.5).hp,10);
 assert.ok(slotRead(activeSlot).progress.loot.a20);
});
check(()=>{
 showTitle();
 const other=slotRead(0)?.progress?.xp;
 for(const [i,xp] of [[1,17],[2,20]])localStorage.setItem(slotStorageKeys[i],JSON.stringify({progress:{...blankProgress(),xp}}));
 showTitle();
 const click=data=>rootMock.listeners.click({target:{closest:()=>({dataset:data,hasAttribute:k=>k==='data-save-cancel'&&data.saveCancel!==undefined})}});
 assert.ok(rootMock.innerHTML.includes('data-save-delete="1"'));
 click({saveConfirm:'1'});assert.equal(slotRead(1).progress.xp,17);
 click({saveDelete:'1'});assert.ok(rootMock.innerHTML.includes('セーブ 2 を削除しますか？'));
 click({saveCancel:''});assert.equal(slotRead(1).progress.xp,17);
 click({saveDelete:'1'});click({saveConfirm:'2'});assert.equal(slotRead(2).progress.xp,20);
 localStorage.setItem(slotStorageKeys[1],JSON.stringify({progress:{xp:18}}));
 click({saveConfirm:'1'});assert.equal(slotRead(1).progress.xp,18);assert.ok(rootMock.innerHTML.includes('更新されたため'));
 click({saveDelete:'1'});
 const remove=localStorage.removeItem;
 localStorage.removeItem=()=>{throw Error('storage unavailable')};
 click({saveConfirm:'1'});assert.equal(slotRead(1).progress.xp,18);assert.ok(rootMock.innerHTML.includes('削除できなかった'));
 localStorage.removeItem=remove;
 click({saveDelete:'1'});click({saveConfirm:'1'});
 assert.equal(localStorage.getItem(slotStorageKeys[1]),null);assert.equal(slotRead(1),null);
 assert.equal(slotRead(0)?.progress?.xp,other);assert.equal(slotRead(2).progress.xp,20);
 assert.ok(rootMock.innerHTML.includes('セーブ 2 を削除した。'));assert.ok(!rootMock.innerHTML.includes('data-save-delete="1"'));
 assert.equal(openSlotAtTitle(1),true);assert.equal(progress.xp,0);assert.equal(slotRead(2).progress.xp,20);
});
check(()=>{
 const normal={...fresh(0),nextMove:'heavy'};
 assert.equal(step(normal,'wait',()=>.5),normal);
 const trial={...normal,flickFoe:{...foes[0],hp:24},foe:24};
 const elapsed=step(trial,'wait',()=>.5),blocked=step(trial,'guard',()=>.5);
 assert.equal(elapsed.mp,trial.mp);assert.equal(elapsed.foe,trial.foe);
 assert.equal(elapsed.turn,1);assert.ok(elapsed.hp<blocked.hp);
 assert.ok(elapsed.logs[0].includes('時間切れ'));
});

check(()=>{
 showTitle();const key=slotStorageKeys[1],orig=localStorage.getItem(key),broken='{"progress":';
 localStorage.setItem(key,broken);showTitle();
 assert.equal(slotState(1).kind,'damaged');assert.ok(rootMock.innerHTML.includes('読み込めない枠'));
 assert.ok(!rootMock.innerHTML.includes('data-save-slot="1"')&&!rootMock.innerHTML.includes('data-save-import="1"'));
 assert.equal(openSlotAtTitle(1),false);let rescued;
 const old=downloadSave;downloadSave=(raw,name)=>rescued={raw,name};try{exportSlot(1)}finally{downloadSave=old}
 assert.equal(rescued.raw,broken);assert.ok(rescued.name.includes('recovery'));
 assert.equal(localStorage.getItem(key),broken);localStorage.setItem(key,orig);
});
check(()=>{
 showTitle();openSlotAtTitle(0);startNew();progress.best[0]=1;progress.supplies.heal=1;startTrail('forest');
 const resume=()=>{showTitle();assert.equal(openSlotAtTitle(0),true)};
 const choices=run.options.join();resume();assert.equal(run.options.join(),choices);assert.equal(g,null);
 beginTrail(run.options[0]);click({act:'guard'});
 const turn=JSON.stringify([g.e,g.turn,g.hp,g.mp,g.foe,g.nextMove,g.rng,g.logs]);
 resume();assert.equal(JSON.stringify([g.e,g.turn,g.hp,g.mp,g.foe,g.nextMove,g.rng,g.logs]),turn);
 finish();const wonGold=progress.gold,wonXp=progress.xp;
 resume();assert.equal(g.end,'win');click({act:'attack'});assert.equal(progress.gold,wonGold);assert.equal(progress.xp,wonXp);
 click({},'data-next');run.hp=10;assert.equal(useSupply('heal'),true);
 resume();assert.equal(run.hp,18);assert.equal(progress.supplies.heal,0);assert.equal(useSupply('heal'),false);
 click({},'data-home');resume();assert.equal(run,null);assert.equal(g,null);
});
check(()=>{
 startNew();progress.best[FINAL_DUEL]=1;startEndless();finish();click({},'data-endless-next');
 const state=JSON.stringify([g.endless.wins,g.endless.foe,g.hp,g.mp,g.rng,g.nextMove]);
 showTitle();assert.equal(openSlotAtTitle(0),true);assert.equal(JSON.stringify([g.endless.wins,g.endless.foe,g.hp,g.mp,g.rng,g.nextMove]),state);
 assert.equal(g.endless.previous,allMonsters.find(f=>f.name===g.endless.foe.name));
 g.hp=1;g.nextMove='heavy';click({act:'charge'});assert.equal(g.end,'loss');assert.equal(progress.endlessRecords.length,1);
 showTitle();openSlotAtTitle(0);assert.equal(g,null);assert.equal(progress.endlessRecords.length,1);
});
check(()=>{
 const key=slotStorageKeys[0],before=localStorage.getItem(key),write=localStorage.setItem;
 localStorage.setItem=()=>{throw Error('quota')};
 try{progress.gold=80;assert.equal(save(),false);assert.equal(saveFailure,'storage');assert.equal(localStorage.getItem(key),before)}finally{localStorage.setItem=write}
 assert.equal(save(),true);assert.equal(saveFailure,null);
 const other=JSON.stringify({progress:{xp:45}});localStorage.setItem(key,other);
 assert.equal(save(),false);assert.equal(saveFailure,'changed');assert.equal(localStorage.getItem(key),other);
 showTitle();openSlotAtTitle(0);assert.equal(progress.xp,45);
});
check(()=>{
 assert.ok(armorHelp({flat:2,block:4,charge:2,mp:1,max:2,gain:2}).includes('8 → 2 → 0'));
 startNew();const first=fresh(0,STARTER_BLADE);assert.equal(tutorialMove(first,0)[0],'charge');
 const charged=step({...first,nextMove:'wall'},'charge',()=>.5);charged.lastAction='charge';
 assert.equal(tutorialMove(charged,3)[0],'guard');
 const guarded=step({...charged,nextMove:'jab'},'guard',()=>.5);guarded.lastAction='guard';
 assert.equal(tutorialMove(guarded,3)[0],'spell');
 assert.ok(materialSource(0,2).includes('未遭遇の敵'));progress.duelSeen[0]=true;
 assert.ok(materialSource(0,2).includes('灰盾の番兵'));
 assert.ok(gearSources('b',0).includes('第一試合の初勝利'));
});


check(()=>{
 startNew();const fake={b:STARTER_BLADE,a:0,e:0};
 assert.ok(!collectMonsterDrops(foes[0],()=>0,fake).some(x=>x.kind==='card'));
 assert.ok(!collectMonsterDrops(trail[0],()=>0,fake).some(x=>x.kind==='card'));
 assert.equal(forestCardPending(),false);assert.equal(claimForestCard(),false);
 progress.dungeonClears.forest=1;save();
 assert.ok(!collectMonsterDrops(trail[3],()=>0,fake).some(x=>x.kind==='card'));
 showTitle();assert.equal(openSlotAtTitle(0),true);assert.ok(rootMock.innerHTML.includes('最初の一枚')&&rootMock.innerHTML.includes('assets/locations/forge-card-handover.webp')&&rootMock.innerHTML.includes('森を抜けたか'));
 assert.ok(forestCardPending());click({},'data-forest-card');
 assert.equal(cardRows[0][3],'まもり時の被ダメージ−1');
 assert.equal(cardRows[1][3],'通常攻撃＋2');
 assert.ok(cardOwned(0));assert.equal(slotRead(0).progress.cards[0],1);assert.equal(cardSlots(),0);
 assert.ok(rootMock.innerHTML.includes('150 Gで解放'));
 assert.equal(claimForestCard(),false);assert.equal(progress.cardShards,0);
 assert.equal(collectMonsterDrops(foes[0],()=>0,fake).find(x=>x.kind==='card').shards,1);
 home();assert.ok(!rootMock.innerHTML.includes('data-forest-card'));
 startNew();progress.dungeonClears.forest=1;progress.cards[2]=1;
 assert.equal(claimForestCard(),false);assert.ok(cardOwned(2));
});
check(()=>{
 const base=(b,a)=>({...fresh(0,b,a,5),hp:10,nextMove:'jab',mp:0});
 const phase=(b,chargeStreak)=>step({...base(b,0),chargeStreak},'attack',()=>.5).turnDamage.dealt;
 assert.equal(phase(5,1)-phase(5,0),1);
 assert.equal(phase(19,1)-phase(19,0),3);
 assert.equal(step(base(13,0),'guard',()=>.5).mp,1);
 assert.equal(step(base(9,0),'guard',()=>.5).mp,2);
 assert.equal(step({...base(13,0),nextMove:'wall'},'guard',()=>.5).mp,0);
 assert.equal(step({...base(STARTER_BLADE,13),nextMove:'wall'},'charge',()=>.5).hp,11);
 assert.equal(step({...base(STARTER_BLADE,19),nextMove:'wall'},'charge',()=>.5).hp,13);
 assert.ok(step(base(STARTER_BLADE,13),'charge',()=>.5).hp<10);
});

check(()=>{
 startNew();progress.best[FINAL_DUEL]=3;progress.best[ODD_DUEL]=1;progress.breakSeals=2;progress.materials[31]=6;
 const before=effectiveWeapon(GOD_BLADE),armorBefore={...armors[GOD_ARMOR]};
 const plainBattle={...fresh(0,GOD_BLADE),mp:12,foe:999,nextMove:'jab'};
 const plainAtk=step(plainBattle,'attack',()=>.5).turnDamage.dealt,plainSpell=step(plainBattle,'spell',()=>.5).turnDamage.dealt;
 assert.equal(breakWeapon(GOD_BLADE),false);assert.equal(progress.breakSeals,2);
 assert.ok(engraveGodGear('b18'));assert.equal(progress.materials[31],3);assert.equal(engraveGodGear('b18'),false);
 assert.ok(engraveGodGear('a18'));assert.equal(progress.materials[31],0);
 assert.equal(effectiveWeapon(GOD_BLADE).attack,before.attack+2);assert.equal(effectiveWeapon(GOD_BLADE).spell,before.spell+4);
 assert.deepEqual(armors[GOD_ARMOR],armorBefore);
 assert.equal(step(plainBattle,'attack',()=>.5).turnDamage.dealt,plainAtk+2);assert.equal(step(plainBattle,'spell',()=>.5).turnDamage.dealt,plainSpell+4);
 assert.ok(gearStats('b',effectiveWeapon(GOD_BLADE)).includes('鬼神の刻印で強化済み'));
 progress=normalProgress(progress);assert.equal(effectiveWeapon(GOD_BLADE).attack,before.attack+2);
 assert.ok(gearArt('b',18).includes('god-engraved'));
 const godAttack=faceoff(step({...fresh(0,GOD_BLADE),nextMove:'jab'},'attack',()=>.5),foes[0]);
 const godSpecial=faceoff(step({...fresh(0,GOD_BLADE),nextMove:'jab',mp:12},'spell',()=>.5),foes[0]);
 assert.ok(godAttack.includes('god-engraving-flash slash')&&!godAttack.includes('god-engraving-special'));
 assert.ok(godSpecial.includes('god-engraving-special')&&godSpecial.includes('god-special-sigil')&&!godSpecial.includes('god-engraving-flash slash'));
 assert.ok(!faceoff(step({...fresh(0,GOD_BLADE),nextMove:'jab'},'charge',()=>.5),foes[0]).includes('god-engraving-special'));
 assert.deepEqual(normalProgress(progress).godEngravings,{b18:true,a18:true});
 progress.breakthroughs[GOD_BLADE]=true;
 assert.equal(normalProgress(progress).breakthroughs[GOD_BLADE],true);assert.equal(effectiveWeapon(GOD_BLADE).spell,before.spell+9);assert.equal(effectiveWeapon(GOD_BLADE).attack,before.attack+5);
});
check(()=>{
 startNew();const odd=forgeRecipes.find(x=>x.id==='b22');assert.equal(forgeRecipeVisible(odd),false);assert.equal(forge('b22'),false);
 progress.best[ODD_DUEL]=1;assert.ok(forgeRecipeVisible(odd));progress.gold=1500;
 for(const [id,n] of odd.recipe)progress.materials[id]=n;
 assert.ok(forge('b22'));assert.equal(progress.gold,300);assert.equal(progress.materials[32],0);assert.ok(eligibleBlade(22));assert.ok(gearArt('b',22).includes('b22.webp'));
 const a=forgeRecipes.find(x=>x.id==='a21');progress.gold=1500;for(const [id,n] of a.recipe)progress.materials[id]=n;
 assert.ok(forge('a21'));assert.ok(eligibleArmor(21));assert.ok(gearArt('a',21).includes('a21.webp'));
 const state={...fresh(0,22,21),foe:80,hp:15,nextMove:'jab'};
 assert.equal(step({...state,lastAction:'spell'},'attack',()=>.5).turnDamage.dealt-step(state,'attack',()=>.5).turnDamage.dealt,4);
 assert.equal(step({...state,nextMove:'wall',lastAction:'spell'},'attack',()=>.5).turnDamage.dealt,1);
 assert.equal(step({...state,nextMove:'wall'},'guard',()=>.5).hp,17);
});
check(()=>{
 startNew();progress.materials[0]=12;progress.materials[31]=10;progress.gold=100;
 assert.equal(craftSupply('heal',0),false);progress.dungeonClears.forest=1;
 assert.equal(craftSupply('heal',31),false);assert.equal(craftSupply('heal',0),true);
 assert.equal(progress.gold,100);assert.equal(progress.materials[0],9);assert.equal(progress.supplies.heal,1);
 progress.supplies.heal=5;assert.equal(craftSupply('heal',0),false);assert.equal(progress.materials[0],9);
 assert.equal(craftSupply('talisman',7),false);
 progress.dungeonClears.underworld=1;progress.materials[7]=4;assert.equal(craftSupply('talisman',7),true);
 assert.equal(progress.materials[7],0);assert.equal(progress.supplies.talisman,1);
});
check(()=>{
 startNew();
 for(const [type,list] of [['b',blades],['a',armors]])for(const [i,item] of list.entries()){
  const id=type+i;
  const fixed=id===('b'+STARTER_BLADE)||type==='a'&&!item.drop&&!item.godReward||['b0','b1','b2','b13','b14','b16','b18','a17','a18'].includes(id);
  const drop=allMonsters.some(f=>monsterDropTable(f).some(x=>x.kind==='gear'&&x.key===id));
  assert.equal(Number(fixed)+Number(drop)+Number(goods.some(x=>x.gear&&x.id===id))+Number(forgeRecipes.some(x=>x.id===id)),1,id+' '+item.name);
 }
});
check(()=>{
 assert.equal(typeof globalThis.kijinRTA.start,'function');
 showTitle();const k=slotStorageKeys[1],original=localStorage.getItem(k);localStorage.removeItem(k);
 assert.ok(!rootMock.innerHTML.includes('data-save-rta'));
 assert.equal(openSlotAtTitle(1),true);const started=progress.rta.started;
 assert.equal(slotRead(1).progress.rta.started,started);
 assert.equal(importedProgress(JSON.stringify({format:slotFormat,version:1,progress})).rta.started,started);
 assert.equal(importedProgress(JSON.stringify({format:slotFormat,version:1,progress:{xp:0}})).rta,undefined);
 showTitle();
 assert.equal(openSlotAtTitle(1),true);assert.equal(progress.rta.started,started);
 assert.ok(!rootMock.innerHTML.includes('data-rta-guide'));
 progress.cards[0]=1;progress.dungeonClears.forest=1;home();assert.ok(!rootMock.innerHTML.includes('data-rta-guide'));
 progress.dungeonClears.cave=1;home();assert.ok(!rootMock.innerHTML.includes('data-rta-guide'));
 progress.dungeonClears.underworld=1;progress.best[3]=1;progress.best[4]=1;home();assert.ok(rootMock.innerHTML.includes('data-rta-guide'));
 const now=Date.now;try{
  Date.now=()=>started+45*60*1000;
  begin(FINAL_DUEL);finish();assert.equal(progress.rta.god,45*60*1000);assert.ok(!rootMock.innerHTML.includes('鬼神RTA：00:45:00'));
  globalThis.kijinRTA.setDisplay('seconds');fight();assert.ok(rootMock.innerHTML.includes('鬼神RTA：00:45:00'));globalThis.kijinRTA.setDisplay('off');
  Date.now=()=>started+46*60*1000;
  begin(FINAL_DUEL);finish();assert.equal(progress.rta.god,45*60*1000);
 }finally{Date.now=now}
 showTitle();assert.equal(slotRead(1).progress.rta.god,45*60*1000);assert.equal(globalThis.kijinRTA.bests().god,45*60*1000);
 if(original===null)localStorage.removeItem(k);else localStorage.setItem(k,original);
});


check(()=>{
 showTitle();assert.equal(openSlotAtTitle(0),true);startNew();progress.best[0]=1;progress.best[1]=1;progress.dungeonClears.forest=1;progress.cards[0]=1;progress.openedCardSlots=1;
 assert.ok(startTrail('cave'));run.round=run.def.rounds-1;run.options=[run.def.bosses[0]];
 const id=run.options[0];progress.slotKeys={held:{},misses:{[id]:4}};beginTrail(id);finish();
 assert.ok(g.drops.some(x=>x.kind==='slotKey'));assert.equal(kijinSlotKeys.count(progress,2),1);
 assert.ok(dropResult().includes('工房 → カード枠'));
 assert.ok(dropResult().includes('slot-key-icon')&&dropResult().includes('assets/keys/'+id+'.webp'));
 for(const i of [7,12,8,17,18])assert.ok(slotKeyIcon(i).includes('assets/keys/'+i+'.webp'));
 assert.ok(slotKeyIcon().includes('is-mystery'));
 assert.ok(slotsForge().includes('晶石の鍵'));
 progress.openedCardSlots=0;assert.ok(slotsForge().includes('持っている鍵'));progress.openedCardSlots=1;
 assert.ok(slotRead(activeSlot).progress.slotKeys.held[id]);
 assert.equal(kijinSlotKeys.roll(progress,run.def.bosses[1],'bossHunt',()=>0),null);
});
check(()=>{
 const [bat,frost,mist]=['晶翼コウモリ','霜面の剣客','霞の獣'].map(name=>allMonsters.findIndex(x=>x.name===name));
 const base=fresh(0,STARTER_BLADE),b=fresh(0,STARTER_BLADE,0,1,false,0,[bat]),f=fresh(0,STARTER_BLADE,0,1,false,0,[frost]),m=fresh(0,STARTER_BLADE,0,1,false,0,[mist]);
 assert.equal(b.mp,base.mp+1);assert.equal(f.mp,base.mp+2);assert.equal(m.mp,base.mp);
 assert.equal(cardRows[mist][2],1);assert.equal(cardRows[frost][3],'開始時の気力＋2');
 const shield={...m,nextMove:'wall'},jab={...m,nextMove:'jab'};
 const gain=chargeGain(base);assert.equal(step(shield,'charge',()=>.5).mp,m.mp+gain+1);
 assert.equal(step(jab,'charge',()=>.5).mp,m.mp+gain);
 assert.ok(step(shield,'charge',()=>.5).logs[0].includes('霞の獣'));
 assert.equal(step({...shield,mp:11},'charge',()=>.5).mp,12);
 assert.ok(!step({...shield,mp:11},'charge',()=>.5).logs[0].includes('霞の獣'));
 assert.ok(turnControls(shield,0,false).includes('気力 ＋'+(gain+1)));
 assert.ok(turnControls(shield,0,true).includes('気力 ＋'+gain+'〜'+(gain+1)));
});
check(()=>{
 startNew();progress.best[ODD_DUEL]=3;progress.loot.b22=true;progress.breakSeals=1;
 assert.equal(breakAllowed(ODD_BLADE),false);assert.equal(breakWeapon(ODD_BLADE),false);assert.equal(progress.breakSeals,1);
 assert.equal(weaponAttack(effectiveWeapon(ODD_BLADE)),14);assert.equal(effectiveWeapon(ODD_BLADE).spell,21);assert.equal(effectiveWeapon(ODD_BLADE).afterSpell,4);
 progress.breakthroughs[ODD_BLADE]=true;assert.equal(breakSealsEarned(progress),2);
 assert.equal(weaponAttack(effectiveWeapon(ODD_BLADE)),14);assert.equal(effectiveWeapon(ODD_BLADE).spell,21);
 assert.ok(breakTileContent(ODD_BLADE).includes('限界突破不可'));
 const g={...fresh(0,ODD_BLADE),mp:12,nextMove:'jab'};
 assert.equal(step(g,'attack',()=>.5).turnDamage.dealt,14);
 assert.equal(step(g,'spell',()=>.5).turnDamage.dealt,21);
 assert.equal(step({...g,lastAction:'spell'},'attack',()=>.5).turnDamage.dealt,18);
});
check(()=>{
 startNew();assert.equal(riftArchive(false),'');
 progress.duelSeen[ODD_DUEL]=true;assert.ok(riftArchive(true).includes('rift-shadow-card'));assert.ok(!riftArchive(true).includes('奇人のカード'));assert.ok(!riftArchive(true).includes('rift-shadow-b'));
 progress.best[ODD_DUEL]=1;progress.loot.b22=true;
 assert.ok(riftArchive(true).includes('奇人の残響刀')&&!riftArchive(true).includes('奇人の面影衣'));
 assert.ok(riftArchive(true).includes('b22.webp')&&!riftArchive(true).includes('a21.webp'));
 assert.ok(riftArchive(true).includes('武器 ・ 入手済み')&&riftArchive(true).includes('aria-label="未入手の防具"'));
 delete progress.loot.b22;
 const hidden=riftArchive(true);assert.equal((hidden.match(/role="img" aria-label="未入手の/g)||[]).length,3);
 assert.ok(!hidden.includes('奇人')&&!hidden.includes('gear-stats')&&!hidden.includes('レジェンド'));
 progress.cards[ODD_CATALOG_ID]=1;progress.loot.b22=true;progress.loot.a21=true;
 const revealed=riftArchive(true);assert.ok(revealed.includes('奇人のカード')&&revealed.includes('奇人の残響刀')&&revealed.includes('奇人の面影衣'));
 assert.ok(!revealed.includes('rift-shadow-ink'));
 showCatalog('weapon');assert.ok(!rootMock.innerHTML.includes('奇人の残響刀'));
 showCatalog('armor');assert.ok(!rootMock.innerHTML.includes('奇人の面影衣'));
});
check(()=>{
 startNew();const ice={...fresh(0,ABSOLUTE_FROST_BLADE),foe:99,mp:12,nextMove:'heavy'};
 const stopped=step(ice,'spell',()=>.5);assert.equal(stopped.gearProc,'frost');assert.equal(stopped.turnDamage.received,0);
 assert.ok(faceoff(stopped,foes[0],true).includes('gear-proc-frost'));assert.ok(faceoff(stopped,foes[0],true).includes('frost-crystals'));assert.ok(!faceoff(stopped,foes[0]).includes('gear-proc-frost'));
 assert.equal(step({...ice,nextMove:'wall'},'spell',()=>.5).gearProc,null);
 assert.equal(step({...ice,foe:1},'spell',()=>.5).gearProc,null);
 assert.equal(step({...ice,b:1},'spell',()=>.5).gearProc,'frost');
 assert.equal(step({...ice,b:1,nextMove:'wall'},'spell',()=>.5).gearProc,null);
 assert.equal(step({...ice,b:STARTER_BLADE},'spell',()=>.5).gearProc,null);
 assert.equal(step(stopped,'guard',()=>.5).gearProc,null);
 const echo={...fresh(0,ODD_BLADE),foe:99,mp:12,nextMove:'jab',lastAction:'spell'};
 const echoed=step(echo,'attack',()=>.5);assert.equal(echoed.gearProc,'echo');
 assert.ok(faceoff(echoed,foes[0],true).includes('gear-proc-echo'));
 assert.equal(step({...echo,nextMove:'wall'},'attack',()=>.5).gearProc,null);
 assert.equal(step({...echo,lastAction:'guard'},'attack',()=>.5).gearProc,null);
 assert.equal(step(echo,'spell',()=>.5).gearProc,null);
});
check(()=>{
 startNew();
 const st=(b,over={})=>({...fresh(0,b),mp:10,foe:999,nextMove:'jab',...over}),
  run=(b,act,over={})=>step(st(b,over),act,()=>.5).gearProc;
 const cases=[[0,'spell',{nextMove:'wall'},'flame'],[3,'spell',{mp:9},'thunder'],
  [2,'spell',{hp:8},'moon'],[4,'spell',{hp:8},'mend'],[5,'attack',{chargeStreak:1},'charge-leaf'],
  [6,'attack',{mp:0},'fang'],[7,'guard',{},'spear'],[8,'attack',{nextMove:'wall'},'chip-steel'],
  [9,'guard',{mp:0},'guard-ghost'],[10,'spell',{hp:8},'drain'],[11,'attack',{attackStreak:true},'chain'],
  [12,'attack',{foe:4},'finish'],[13,'guard',{mp:0},'guard-wood'],[14,'spell',{nextMove:'wall'},'pierce-crystal'],
  [15,'spell',{nextMove:'wall'},'pierce-bone'],[17,'attack',{nextMove:'wall'},'pierce-rapier'],[19,'attack',{chargeStreak:1},'charge-wind'],[20,'attack',{nextMove:'wall'},'chip-hammer'],[22,'attack',{lastAction:'spell'},'echo']];
 for(const [b,act,state,expected] of cases)assert.equal(run(b,act,state),expected,blades[b].name);
 const noFx=[[0,'spell',{}],[0,'attack',{nextMove:'wall'}],[3,'spell',{mp:8}],[3,'attack',{mp:12}],
  [2,'spell',{}],[4,'spell',{}],[5,'attack',{}],[5,'attack',{chargeStreak:1,nextMove:'wall'}],[6,'attack',{mp:12}],
  [7,'guard',{nextMove:'wall'}],[8,'attack',{}],[9,'guard',{mp:12}],[10,'spell',{}],[11,'attack',{}],
  [12,'attack',{foe:5}],[13,'guard',{nextMove:'wall'}],[14,'spell',{}],[15,'spell',{}],
  [17,'spell',{nextMove:'wall'}],[19,'attack',{}],[20,'attack',{}],[22,'attack',{lastAction:'guard'}],[STARTER_BLADE,'attack',{}]];
 for(const [b,act,state] of noFx)assert.equal(run(b,act,state),null,blades[b].name);
 assert.equal(run(STARTER_BLADE,'spell',{hp:8,perks:{heal:2}}),null);
 assert.equal(run(STARTER_BLADE,'guard',{a:16}),null);
});
check(()=>{
 startNew();showForge();assert.ok(rootMock.innerHTML.includes('工房の店主')&&rootMock.innerHTML.includes('assets/locations/forge-with-keeper.webp'));
 showShop();assert.ok(rootMock.innerHTML.includes('道具屋の店員')&&rootMock.innerHTML.includes('いらっしゃい！'));
 assert.ok(!rootMock.innerHTML.includes('forgekeeper.webp'));
});
check(()=>{
 assert.equal(materialArtKinds.length,cardRows.length);
 assert.equal(new Set(materialArtKinds).size,11);
 for(const [key,[name]] of cardRows.entries()){
  g={drops:[{kind:'material',key,name,qty:2}]};
  assert.ok(dropResult().includes('assets/materials/'+materialArtKinds[key]+'.svg'));
  assert.ok(dropResult().includes(name+' ×2'));
 }
 assert.match(materialRewardArt(-1), /materials\/stone\.svg/);
});
console.log('PASS '+passed);


`;
vm.runInContext(fs.readFileSync('slot-keys.js','utf8')+'\n'+fs.readFileSync('rta.js','utf8')+'\n'+fs.readFileSync('loot-data.js','utf8')+'\n'+fs.readFileSync('dungeon-data.js','utf8')+'\n'+fs.readFileSync('save-slots-v56.js','utf8')+'\n' +fs.readFileSync('battle-result-ui.js','utf8')+'\n'+fs.readFileSync('game.js','utf8')+'\n'+tests,context);


const old=vm.createContext({document:{getElementById:()=>root},localStorage:{getItem:key=>key==='tame-no-itte-v5'?JSON.stringify({xp:50,clears:4,trailSeen:{8:true},cards:{16:1},loot:{a4:true}}):null,setItem(){}},assert});
vm.runInContext(fs.readFileSync('loot-data.js','utf8')+'\n'+fs.readFileSync('dungeon-data.js','utf8')+'\n'+fs.readFileSync('save-slots-v56.js','utf8')+'\n'+fs.readFileSync('game.js','utf8')+"\nassert.equal(slotRead(0),null);assert.equal(importedProgress(JSON.stringify({xp:50})),null);openSlotAtTitle(0);assert.equal(progress.xp,0);",old);
console.log('PASS old temporary saves ignored');
