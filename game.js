
const blades=[{name:'火紋の剣',spell:9,need:0,pierce:true,tip:'盾構えには必殺が通る。'},{name:'霜の剣',spell:8,need:1,interrupt:true,interruptFx:'frost',tip:'敵の大技に合わせると強い。'},{name:'月喰いの剣',spell:8,need:2,heal:3,tip:'減ったHPを取り返せる。'}];
const ABSOLUTE_FROST_BLADE=16,GOD_BLADE=18,GOD_ARMOR=18,ODD_BLADE=22,ODD_ARMOR=21;
const STARTER_BLADE=21; // Appended so existing weapon IDs and upgrade flags stay intact.
const foes=[
{name:'灰盾の番兵',rank:'common',symbol:'盾',hp:12,quote:'「構えたらためる。盾を下ろしたら攻める。それだけだ」',script:['wall','jab','jab','wall','jab']},
{name:'白角の魔獣',rank:'uncommon',symbol:'角',hp:23,quote:'身を低くした。踏ん張った脚が床を削る。',script:['heavy','jab','jab','wall']},
{name:'鏡の剣士',rank:'uncommon',symbol:'鏡',hp:26,quote:'こちらの構えを、鏡写しに真似ている。',script:['wall','heavy','jab','wall','jab']},
 {name:'霜面の剣客',rank:'uncommon',symbol:'霜',hp:48,masked:true,reactive:true,jabBonus:2,heavyBonus:4,pressure:9,xp:12,repeatXp:5,script:['jab','wall','heavy','jab','wall']},
 {name:'蝕陽の闘王',rank:'boss',symbol:'蝕',hp:65,jabBonus:3,heavyBonus:6,pressure:7,xp:18,repeatXp:8,script:['heavy','wall','jab','heavy','wall','jab']},
 {name:'鬼神',rank:'legend',symbol:'鬼',hp:108,quote:'「気は刃に。迷いは隙になる。来い、これが気刃決闘だ」',reactive:true,jabBonus:5,heavyBonus:9,pressure:8,xp:28,repeatXp:10,script:['wall','heavy','jab','wall','heavy','jab']},
 {name:'奇人',rank:'legend',symbol:'奇',hp:126,quote:'「鬼神は倒したそうだね。では、奇人の一手は読めるかな？」',masked:true,randomMoves:true,reactive:true,jabBonus:6,heavyBonus:11,pressure:7,xp:36,repeatXp:14,script:['jab','wall','heavy']}];
const CORE_DUELS=3, FINAL_DUEL=5, ODD_DUEL=6;
const forestMoves={windup:{label:'踏ん張り',detail:'攻撃なし。次の手は強い突進。',damage:0},rush:{label:'猛突進',detail:'踏ん張りからの突進。',damage:11},roots:{label:'絡み根',detail:'攻撃なし。次の手だけ、まもり不可。',damage:0,base:'wall'},rootJab:{label:'枝払い',detail:'絡み根で、この手はまもり不可。',damage:4}};
const moves={...forestMoves,jab:{label:'牽制',detail:'軽い攻撃 · 3ダメージ',damage:3},wall:{label:'盾構え',detail:'普通の斬撃を軽減する。攻撃は来ない。',damage:0},heavy:{label:'大振り',detail:'強い攻撃 · 8ダメージ',damage:8}};
const armors=[
{name:'旅の服',level:1,mp:2,flat:0,charge:4,block:4,max:0},
{name:'革の胸当て',level:2,mp:1,flat:0,charge:2,block:4,max:2},
{name:'鉄の鎧',level:4,mp:1,flat:1,charge:4,block:4,max:4,gain:1}];
const wild=[
{name:'苔むす番人',rank:'common',symbol:'苔',hp:17,quote:'苔のついた盾の向こうから、丸い目がのぞく。',script:['wall','jab','jab','heavy'],xp:3},
{name:'風切りイタチ',rank:'common',symbol:'風',hp:19,quote:'足元を駆け回り、隙を探している。',script:['jab','jab','heavy','wall'],xp:3},
{name:'遠吠えの狼',rank:'uncommon',symbol:'狼',hp:22,quote:'鼻を鳴らし、少し離れて足を止めた。',script:['wall','heavy','jab','jab'],xp:4},
{name:'石の守護者',rank:'uncommon',symbol:'石',hp:25,quote:'石の腕がゆっくりと動く。',script:['wall','heavy','wall','jab','heavy'],xp:5},
{name:'金色の影',rank:'rare',symbol:'金',hp:29,quote:'森の奥から、金色の瞳がこちらを見ている。',script:['heavy','wall','jab','heavy','wall'],xp:8}];
const levels=[0,3,7,12,19,28,39,52,67,84,103,124];
// Preserve the original XP thresholds through Lv.12.
const LEVEL_MAX=60;
for(let lv=13;lv<=LEVEL_MAX;lv++)levels.push(levels.at(-1)+24+(lv-13)*3);
const MP_MAX=12, weaponCost=b=>b.cost||3, spellCost=g=>weaponCost(blades[g.b]);
const weaponAttack=b=>5+(b.attack||0);
// Historic Odd sword seals still count as spent, but the bonus is now built in.
const breakBonus=i=>i!==ODD_BLADE&&progress.breakthroughs[i]===true?1:0;
const BREAK_ATTACK=5,BREAK_SPELL=9,GOD_ENGRAVE_ATTACK=2,GOD_ENGRAVE_SPELL=4;
function effectiveWeapon(i){
 const blade=blades[i];
 if(breakBonus(i))return {...blade,attack:(blade.attack||0)+BREAK_ATTACK,spell:blade.spell+BREAK_SPELL,limitBroken:true};
 if(i===GOD_BLADE&&hasGodEngraving('b18'))return {...blade,attack:(blade.attack||0)+GOD_ENGRAVE_ATTACK,spell:blade.spell+GOD_ENGRAVE_SPELL,engravedBoost:true};
 return blade;
}
const armorGain=a=>a.gain??2;
const isLegend=f=>f.rank==='legend';
const isBoss=f=>f.rank==='boss'||isLegend(f), isRare=f=>f.rank==='rare';
const attackGrowth=lv=>Math.floor(Math.min(12,lv)/2)+Math.floor(Math.max(0,Math.min(lv,40)-12)/4)+Math.floor(Math.max(0,lv-40)/6);
const hpGrowth=lv=>2*(Math.min(20,lv)-1)+Math.max(0,lv-20);
const rageBoost=(f,turn)=>f.pressure&&turn>=f.pressure?2+2*Math.floor((turn-f.pressure)/3):0;
const foeDamage=(f,m,turn=0)=>Object.hasOwn(forestMoves,m)?forestMoves[m].damage:m==='wall'?0:moves[m].damage+(m==='jab'?(f.jabBonus||0):(f.heavyBonus||0))+rageBoost(f,turn);
const heroes=[
 {name:'旅の剣士',hint:'最初から',desc:'クセのない標準型。'},
 {name:'盾守',hint:'決闘で1勝',desc:'最大HP＋4。「まもり」で気力＋1。'},
 {name:'火術師',desc:'最大HP−4。戦闘開始時の気力＋1、必殺ダメージ＋3。連戦では開始時のみ気力が増える。'},
 {name:'剣鬼',desc:'最大HP−8。「ため」で気力がさらに＋1、ため中の被ダメージはさらに＋5。気力満タンからの必殺はダメージ＋8。'},
 {name:'冥灯の騎士',desc:'最大HP＋4。気力6以上なら盾構え以外への通常攻撃＋3。ターン開始時にHPが半分以下なら被ダメージ−1。'}
];
const role=g=>heroes[g.c]||heroes[0];
const chargeRisk=g=>Math.max(0,armors[g.a].charge+(g.c===3?5:0)-(g.perks?.risk||0));
function level(xp){return levels.filter(n=>n<=xp).length}
const ROAM_RARE_CHANCE=.15,ROAM_RARE_LIMIT=7,TRAIL_RARE_LIMIT=5;
function encounter(lv,rand=Math.random,force=false,perks={}){
 const n=lv>=2?4:3,rareChance=lv>=3?rareEncounterRate(ROAM_RARE_CHANCE,perks):0,roll=rand();
 if(lv>=3&&(force||roll<rareChance))return 4;
 return Math.min(n-1,Math.floor((roll-rareChance)/(1-rareChance)*n));
}
function roamEncounter(rand=Math.random){
 const lv=level(progress.xp),misses=progress.rareMisses.roam;
 const i=encounter(lv,rand,misses>=ROAM_RARE_LIMIT-1,cardBoost(loadoutCards()));
 if(lv>=3)progress.rareMisses.roam=isRare(wild[i])?0:misses+1;
 return i;
}
function foeOf(g){return g.flickFoe||(g.endless?g.endless.foe:g.targeted?allMonsters[g.huntIndex]:(g.run?trail:g.wild?wild:foes)[g.e])}
const combatFoe=g=>g.run&&(g.forestRules||g.depthZone)?trailCombatFoe(g.e,g.forestRules,g.depthZone):foeOf(g);
function rollDamage(base,rand){return base>0?Math.max(1,base+Math.floor(rand()*3)-1):0}
function fresh(e,b=0,a=0,lv=1,isWild=false,c=0,cards=[]){
 const armor=armors[a], foe=(isWild?wild:foes)[e];const perks=cardBoost(cards),max=23+hpGrowth(lv)+armor.max+([0,4,-4,-8,4][c]||0)+(perks.hp||0);
 return {e,b,a,lv,c,wild:isWild,turn:0,hp:max,max,foe:foe.hp,mp:Math.min(MP_MAX,armor.mp+(c===2?1:0)+(perks.start||0)),perks,cards,logs:[],end:null};
}
function reacting(g){return foeOf(g).reactive===true&&g.chargeStreak>=2}
function planIntent(g,rand=Math.random){
 const f=combatFoe(g);
 if(g.run&&g.forestRules){
  if(g.e===0)return g.forestLast==='wall'||rand()<.49?'jab':'wall';
  if(g.e===1)return g.forestLast==='windup'?'rush':g.turn%3===1?'windup':'jab';
  if(g.e===9){
   if(g.forestLast==='roots')return 'rootJab';
   if(g.foe*2<=f.hp&&!g.forestRootUsed)return 'roots';
   if(g.foe*2<=f.hp)return ['jab','heavy','wall','jab'][g.turn%4];
  }
 }
 if(reacting(g))return 'heavy';
 if(f.randomMoves){const x=rand();return x<.45?'jab':x<.75?'wall':'heavy'}
 if(isHidden(g))return ['jab','wall','heavy'][Math.floor(rand()*3)];
 return f.script[g.turn%f.script.length]
}
function intent(g){return g.nextMove||planIntent(g)}
const bladeProcMap=Object.freeze({
 0:{spellPierce:'flame'},2:{heal:'moon'},3:{surge:'thunder'},4:{heal:'mend'},
 5:{charged:'charge-leaf'},6:{chargeHit:'fang'},7:{riposte:'spear'},8:{chip:'chip-steel'},
 9:{guardKi:'guard-ghost'},10:{heal:'drain'},11:{chain:'chain'},12:{finish:'finish'},
 13:{guardKi:'guard-wood'},14:{spellPierce:'pierce-crystal'},15:{spellPierce:'pierce-bone'},
 17:{attackPierce:'pierce-rapier'},19:{charged:'charge-wind'},20:{chip:'chip-hammer'},22:{echo:'echo'}
});
function step(g,a,rand=Math.random){
 if(g.end||(!['attack','charge','guard','spell'].includes(a)&&!(a==='wait'&&g.flickFoe))||(a==='spell'&&g.mp<spellCost(g)))return g;
 const move=g.nextMove||planIntent(g,rand);
 if(a==='guard'&&move==='rootJab')return g;
 const n={...g,logs:[...g.logs],gearProc:null}, m=forestMoves[move]?.base||move, raw=foeDamage(combatFoe(g),move,g.turn), armor=armors[g.a];
 const d=rollDamage(raw,rand),atk=attackGrowth(g.lv),perks=g.perks||{},blade=effectiveWeapon(g.b);
 let msg=a==='wait'?'時間切れ。':'',hit=0,hurt=d;
 const markProc=kind=>{const spec=bladeProcMap[g.b]?.[kind];if(spec&&!n.gearProc)n.gearProc=spec;};
 const addKi=(amount)=>{const before=n.mp;n.mp=Math.min(MP_MAX,before+amount);return n.mp-before};
 const endurance=g.endless?endlessPressure(g.endless.wins+1):null;
 const healHp=(amount)=>{
  const before=n.hp;
  if(endurance&&amount>0&&before<g.max){
   const tenths=amount*endurance.heal+(n.healRemainder||0);
   amount=Math.floor(tenths/10);n.healRemainder=tenths%10;
  }
  n.hp=Math.min(g.max,before+amount);return n.hp-before
 };
 if(a==='attack'){
  const lanternPower=g.c===4&&g.mp>=6&&m!=='wall'?3:0;
  const chain=m!=='wall'&&g.attackStreak?(blade.attackChain||0):0;
  const finish=m!=='wall'&&g.foe*3<=foeOf(g).hp?(blade.finisher||0):0;
  const charged=m!=='wall'&&g.chargeStreak?(blade.afterCharge||0):0;
  const echo=m!=='wall'&&g.lastAction==='spell'?(blade.afterSpell||0):0;
  hit=m==='wall'&&!blade.attackPierce?1+(blade.chip||0):rollDamage(weaponAttack(blade)+atk+(perks.atk||0)+lanternPower+chain+finish+charged+echo,rand);
  msg='こうげき：'+hit+'ダメージ。'+(lanternPower?' 冥灯の加護！':'')+(chain?' 連撃！':'')+(finish?' 追い打ち！':'')+(charged?' ため斬り！':'')+(echo?' 残響斬り！':'');
  if(hit>0){
   if(m==='wall'){
    if(blade.attackPierce){markProc('attackPierce');msg+=' 盾を貫通！';}
    else if(blade.chip){markProc('chip');msg+=' 盾越しに打ち込んだ。';}
   }else if(echo)markProc('echo');
   else if(finish)markProc('finish');
   else if(chain)markProc('chain');
   else if(charged)markProc('charged');
  }
  if(blade.attackKi&&m!=='wall'){const gained=addKi(blade.attackKi);if(gained){markProc('chargeHit');msg+=' 気力＋'+gained+'。'}}
 }
 if(a==='charge'){
  const baseKi=chargeGain(g),gained=addKi(chargeGain(g,m==='wall'));hurt=d?d+chargeRisk(g):0;
  const heal=m==='wall'?healHp(armor.chargeWallHeal||0):0;
  msg='ため：気力＋'+gained+(gained>baseKi?'（霞の獣 ＋'+(gained-baseKi)+'）':'')+'。'+(d?' 無防備で被ダメージ＋'+chargeRisk(g)+'。':'')+(heal?' HP＋'+heal+'。':'');
 }
 if(a==='guard'){
  hurt=Math.ceil(d/armor.block)-(perks.guard||0);msg='まもり：被ダメージを抑えた。';
  const guardPower=guardGain(g,Boolean(d)),gained=addKi(guardPower);if(gained)msg+=' 気力＋'+gained+'。';
  if(d&&blade.guardKi&&gained>guardPower-blade.guardKi)markProc('guardKi');
  if(d){
   hit=(blade.riposte||0)+(armor.riposte||0);
   if(hit){if(blade.riposte)markProc('riposte');msg+=' 反撃：'+hit+'ダメージ。';}
  }
 }
 if(a==='spell'){
  n.mp-=spellCost(g);
  const boost=g.c===2?3:g.c===3&&g.mp===MP_MAX?8:0, surge=blade.surge&&g.mp>=blade.surge.at?blade.surge.bonus:0;
  hit=rollDamage(blade.spell+atk+boost+surge+(perks.spell||0),rand);
  if(m==='wall'&&!blade.pierce)hit=Math.ceil(hit/2);
  const stopped=Boolean(blade.interrupt&&d&&hit<g.foe);
  if(blade.interrupt)hurt=0;
  if(stopped&&blade.interruptFx)n.gearProc=blade.interruptFx;
  const weaponHeal=(blade.heal||0)+(blade.drain?Math.floor(Math.min(hit,g.foe)/2):0);
  const heal=healHp(weaponHeal+(perks.heal||0)),pierced=m==='wall'&&blade.pierce&&hit>0;
  if(pierced)markProc('spellPierce');
  if(surge&&hit>0)markProc('surge');
  if(weaponHeal>0&&heal>0)markProc('heal');
  msg='必殺・'+blade.name+'：'+hit+'ダメージ。'+(g.c===3&&boost?' 満タンの一撃！':'')+(surge?' 過充電！':'')+(pierced?' 盾を貫通！':'')+(stopped?' 敵の攻撃を止めた。':'')+(heal?' HP＋'+heal+'。':'');
 }
 const lastStand=g.hp*2<=g.max?(armor.lastStand||0):0;
 hurt=Math.max((a==='charge'&&d&&chargeRisk(g)>0)?1:0,hurt-armor.flat-lastStand-(perks.def||0)-(g.c===4&&g.hp*2<=g.max?1:0));
 n.foe=Math.max(0,g.foe-hit);
 const erosion=n.foe?(endurance?.damage||0):0;
 const received=n.foe?hurt+erosion:0;
 n.talismanSpent=false;
 if(received){n.hp=Math.max(0,n.hp-received);if(hurt)msg+=' '+hurt+'ダメージを受けた。';if(erosion)msg+=' 侵食でHP−'+erosion+'。'}
 if(!n.hp&&g.run&&!g.endless&&g.talismanReady){
  n.hp=1;n.talismanReady=false;n.talismanSpent=true;msg+=' 身代わり札でHP1で踏みとどまった！';
 }
 n.turnDamage={dealt:hit,received};
 if(a==='guard'&&m==='wall'&&armor.wallGuardHeal&&n.hp>0){const healed=healHp(armor.wallGuardHeal);if(healed)msg+=' '+armor.name+'でHP＋'+healed+'。'}
 if(a==='guard'&&d&&armor.guardHeal&&n.hp>0&&!n.talismanSpent){const healed=healHp(armor.guardHeal);if(healed)msg+=' '+armor.name+'でHP＋'+healed+'。'}
 if(armor.regen&&n.hp>0&&!n.talismanSpent){const healed=healHp(armor.regen);if(healed)msg+=' '+armor.name+'でHP＋'+healed+'。'}
 if(g.forestRules){
  n.forestLast=move;
  if(n.foe>0&&move==='windup')msg+=' 突進獣が踏ん張った。次は強い突進。';
  if(n.foe>0&&move==='roots'){n.forestRootUsed=true;msg+=' 足元に根が絡んだ。次の手だけ、まもり不可。';}
  if(n.foe>0&&move==='rootJab')msg+=' 絡み根がほどけた。';
  if(g.e===9&&n.foe>0&&g.foe*2>combatFoe(g).hp&&n.foe*2<=combatFoe(g).hp)msg+=' 巨樹が根を張り、動きが変わった。';
 }
 n.attackStreak=a==='attack'&&m!=='wall';n.turn++;n.chargeStreak=a==='charge'?(g.chargeStreak||0)+1:0;n.end=n.foe===0?'win':n.hp===0?'loss':null;n.nextMove=n.end?null:planIntent(n,rand);n.lastAction=a;n.logs.unshift(msg);return n;
}
function medal(g){return g.end==='win'?1+(g.turn<=7?1:0)+(g.hp>=Math.ceil(g.max*.4)?1:0):0}
function victories(p){return Object.values(p).filter(v=>Number(v)>0).length}

blades.push(
 {name:'雷鳴の剣',spell:15,cost:5,drop:true,tip:'敵の盾が下がった手を狙おう。'},
 {name:'宵月の剣',spell:8,heal:6,drop:true,tip:'必殺で連戦中の体力を立て直せる。'});
armors.push(
 {name:'毛皮の外套',drop:true,mp:1,flat:0,charge:1,block:5,max:1},
 {name:'黒曜の鎧',drop:true,mp:1,flat:2,charge:4,block:4,max:3,gain:1});
const trail=[
 {name:'沼地のスライム',rank:'common',symbol:'沼',hp:13,style:'守り多め',script:['wall','jab','wall','jab'],xp:2,tier:0,loot:'a3'},
 {name:'草原の突進獣',rank:'common',symbol:'牙',hp:15,style:'攻め多め',script:['jab','heavy','wall','jab'],xp:2,tier:0,loot:'a3'},
 {name:'森の古兵',rank:'uncommon',symbol:'森',hp:17,style:'最初に大振り',script:['heavy','wall','jab','wall'],xp:3,tier:0,loot:'b3'},
 {name:'洞窟の鎧虫',rank:'common',symbol:'甲',hp:20,style:'盾で粘る',script:['wall','jab','wall','heavy'],xp:3,tier:1,loot:'a3'},
 {name:'霞の獣',rank:'uncommon',symbol:'霞',hp:19,style:'ときどき予告不能',script:['wall','jab','wall','jab'],xp:4,tier:1,loot:'b3',masked:true},
 {name:'岩尾のサソリ',rank:'uncommon',symbol:'尾',hp:21,style:'毎ターン行動を抽選',randomMoves:true,script:['jab'],xp:4,tier:1,loot:'b3'},
 {name:'幻灯の狐',rank:'rare',symbol:'幻',hp:20,style:'レア・ときどき予告不能',script:['wall','jab','wall','jab'],xp:6,tier:1,loot:'b4',masked:true},
 {name:'鉱脈ゴーレム',rank:'boss',symbol:'鉱',hp:25,style:'ためを見て鉱石の腕で反撃',reactive:true,script:['wall','jab','wall','jab','heavy'],xp:6,tier:2,loot:'a4'},
 {name:'影喰いの王',rank:'boss',symbol:'王',hp:24,style:'ときどき予告不能',script:['wall','jab','wall','heavy'],xp:6,tier:2,loot:'b4',masked:true}
];
for(const [monster] of dungeonData.additions)trail.push(monster);
// Tuned after the starter forest: more HP and dangerous openings deeper down.
const trailTuning={
 3:{hp:24,heavyBonus:2},5:{hp:25,heavyBonus:2},10:{hp:22,jabBonus:1},11:{hp:25,heavyBonus:2},
 7:{hp:34,jabBonus:1,heavyBonus:3},12:{hp:38,jabBonus:1,heavyBonus:3},
 4:{hp:26,jabBonus:1,heavyBonus:3,script:['wall','jab','heavy','jab']},
 13:{hp:26,jabBonus:2,heavyBonus:3,script:['wall','jab','heavy','jab']},
 14:{hp:24,jabBonus:2,heavyBonus:3,script:['jab','wall','heavy','jab']},
 15:{hp:29,jabBonus:1,heavyBonus:3},16:{hp:29,jabBonus:1,heavyBonus:3},
 8:{hp:38,jabBonus:2,heavyBonus:4},17:{hp:44,jabBonus:2,heavyBonus:4},18:{hp:48,jabBonus:2,heavyBonus:4}
};
for(const [i,tuning] of Object.entries(trailTuning))Object.assign(trail[i],tuning,{pressure:[3,5,7,10,11,12].includes(Number(i))?10:8});
// Apply only to new encounters in Forest; keep existing battles, hunts and other zones intact.
const forestProfiles={0:{...trail[0],hp:15,jabBonus:0},1:{...trail[1],hp:17,jabBonus:1},9:{...trail[9],hp:25,jabBonus:0,heavyBonus:0}};
function forestTrailFoe(id,enabled){return enabled&&Object.hasOwn(forestProfiles,id)?forestProfiles[id]:trail[id]}
const depthProfiles=Object.fromEntries(['cave','underworld'].map(zone=>{
 const def=dungeonData.dungeons.find(d=>d.id===zone),deep=zone==='underworld';
 return [zone,Object.fromEntries([...def.normal,...def.rare,...def.bosses].map(i=>{
  const foe=trail[i],boss=def.bosses.includes(i);
  return [i,{...foe,hp:Math.round(foe.hp*(deep?(boss?1.18:1.12):(boss?1.11:1.10))),
   jabBonus:(foe.jabBonus||0)+(deep||boss?1:0),heavyBonus:(foe.heavyBonus||0)+(deep?(boss?3:2):1)}];
 }))];
}));
function trailCombatFoe(id,forestRules,zone){
 return (zone&&Object.hasOwn(depthProfiles,zone)?depthProfiles[zone][id]:null)||forestTrailFoe(id,forestRules);
}
function isHidden(g){return Boolean(foeOf(g).masked&&g.turn%3===1)}
function chargeGain(g,enemyGuards=false){return armorGain(armors[g.a])+(g.c===3?1:0)+(enemyGuards?(g.perks?.wallCharge||0):0)}
function guardGain(g,isAttack){
 const w=effectiveWeapon(g.b),a=armors[g.a];
 return (g.c===1?1:0)+(g.perks?.guardKi||0)+(isAttack?((w.guardKi||0)+(a.guardKi||0)):(a.wallGuardKi||0));
}
function armorHelp(x=armors[0]){
 const d=8,def=x.flat,guard=Math.ceil(d/x.block);
 return '<details class="game-explain armor-help"><summary>防具の数値を詳しく見る</summary><dl>'+
 '<dt>防御力 '+def+'</dt><dd>受けるダメージから引く固定値。たとえば8ダメージなら '+d+' → '+Math.max(0,d-def)+'。</dd>'+
 '<dt>まもり</dt><dd>先にダメージを約1/'+x.block+'（切り上げ）にしてから防御力を引く。この防具で8ダメージをまもると、8 → '+guard+' → '+Math.max(0,guard-def)+'。</dd>'+
 '<dt>ため</dt><dd>気力＋'+armorGain(x)+'。ため中に攻撃を受けたときだけ、軽減前のダメージに＋'+x.charge+'。敵が盾を構えた手なら攻撃は来ない。</dd>'+
 '<dt>最大HP ＋'+x.max+' ・ 開始気力 '+x.mp+'</dt><dd>HPはキャラの最大値に加算。開始気力は連戦の最初だけで、次の相手には残りを持ち越す。</dd>'+
 '</dl><small>表示は防具だけの例。キャラやカードの効果、特殊な敵・連戦の侵食は別に反映される。</small></details>';
}
const itemFor=id=>({b:blades,a:armors}[id[0]][Number(id.slice(1))]);
function gearStats(type,x){
 const weapon=type==='b',metrics=weapon?
  [['通常攻撃',weaponAttack(x)],['必殺攻撃',x.spell,'気力 '+weaponCost(x)]] :
  [['最大HP','＋'+x.max],['防御力',x.flat]];
 const effects=weapon?[
  x.attackPierce&&'通常攻撃が盾を貫通',x.pierce&&'必殺が盾を貫通',x.interrupt&&'必殺で敵の攻撃を止める',x.heal&&'必殺でHP＋'+x.heal,
  x.drain&&'必殺で与ダメの半分を吸収',x.surge&&'気力'+x.surge.at+'以上で必殺＋'+x.surge.bonus,
  x.attackKi&&'通常攻撃が盾に当たらなければ気力＋'+x.attackKi,
  x.afterCharge&&'ための直後の通常攻撃＋'+x.afterCharge,x.afterSpell&&'必殺の直後、盾を構えていない敵への通常攻撃＋'+x.afterSpell,
  x.attackChain&&'通常攻撃を連続で当てると＋'+x.attackChain,x.finisher&&'残りHPが1/3以下の敵に通常攻撃＋'+x.finisher,
  x.guardKi&&'攻撃をまもると気力＋'+x.guardKi,
  x.riposte&&'攻撃をまもると反撃 '+x.riposte,x.chip&&'盾にも通常攻撃 '+(1+x.chip)
 ]:[
  x.mp>1&&'開始気力 '+x.mp,x.block!==4&&'まもりで被ダメ約1/'+x.block,x.regen&&'毎ターン終了時 HP＋'+x.regen,
  x.guardKi&&'攻撃をまもると気力＋'+x.guardKi,x.wallGuardKi&&'敵の盾構えにまもりで気力＋'+x.wallGuardKi,
  x.chargeWallHeal&&'敵の盾構えにためを合わせるとHP＋'+x.chargeWallHeal,
  x.guardHeal&&'敵の攻撃をまもるとHP＋'+x.guardHeal,x.wallGuardHeal&&'敵の盾構えにまもりを合わせるとHP＋'+x.wallGuardHeal,
  x.lastStand&&'ターン開始時、HP半分以下で被ダメ−'+x.lastStand,x.riposte&&'攻撃をまもると反撃 '+x.riposte
 ];
 const chips=[...effects,x.cardRate&&'カードドロップ率 ×'+x.cardRate,x.limitBroken&&'限界突破済み',x.engravedBoost&&'鬼神の刻印で強化済み',x.completeBlade&&'限界突破不可'].filter(Boolean);
 return '<span class="gear-stats gear-stats-'+type+'"><span class="gear-metrics">'+metrics.map(([label,value,note])=>
  '<span class="gear-metric"><small>'+label+'</small><strong>'+value+'</strong>'+(note?'<small class="gear-cost">'+note+'</small>':'')+'</span>'
 ).join('')+'</span>'+
 (weapon?'':'<span class="gear-charge"><small>ため</small><span>気力 <b>＋'+armorGain(x)+'</b></span><span>被弾 <b>＋'+x.charge+'</b></span></span>')+
 '<span class="gear-effects"><small>特殊効果</small>'+(chips.length?chips.map(s=>'<span class="gear-effect">'+s+'</span>').join(''):'<span class="gear-effect is-none">なし</span>')+'</span></span>';
}


const spriteData={"figures":["assets/characters/traveler.webp","assets/characters/shield-warden.webp","assets/characters/fire-mage.webp","assets/characters/edgeblade.webp","assets/enemies/gate-golem.webp?v=24","assets/enemies/shadow-king.webp","assets/enemies/ghost-fox.webp","assets/enemies/golden-shadow.webp","assets/enemies/ash-guard.webp","assets/enemies/whitehorn.webp","assets/enemies/mirror-knight.webp","assets/enemies/moss-sentinel.webp","assets/enemies/wind-weasel.webp","assets/enemies/howling-wolf.webp","assets/enemies/stone-guardian.webp","assets/enemies/swamp-slime.webp","assets/enemies/grassland-charger.webp","assets/enemies/forest-veteran.webp","assets/enemies/armored-beetle.webp","assets/enemies/mist-beast.webp","assets/enemies/rocktail-scorpion.webp"],"gear":["assets/weapons/fire-rune-sword.webp","assets/weapons/frost-sword.webp","assets/weapons/moon-eater-sword.webp","assets/weapons/thunder-sword.webp","assets/weapons/twilight-sword.webp","assets/armor/traveler-clothes.webp","assets/armor/leather-breastplate.webp","assets/armor/iron-armor.webp","assets/armor/fur-mantle.webp","assets/armor/obsidian-armor.webp"]};
const enemySprites={'鉱脈ゴーレム':4,'影喰いの王':5,'幻灯の狐':6,'金色の影':7,'灰盾の番兵':8,'白角の魔獣':9,'鏡の剣士':10,'苔むす番人':11,'風切りイタチ':12,'遠吠えの狼':13,'石の守護者':14,'沼地のスライム':15,'草原の突進獣':16,'森の古兵':17,'洞窟の鎧虫':18,'霞の獣':19,'岩尾のサソリ':20};
for(const [monster,asset] of dungeonData.additions){enemySprites[monster.name]=spriteData.figures.length;spriteData.figures.push('assets/enemies/'+asset+'.webp');}
for(const [i,asset] of [[3,'frost-mask'],[4,'eclipse-champion'],[5,'kijin-god'],[6,'kijin-odd']]){
 enemySprites[foes[i].name]=spriteData.figures.push('assets/enemies/'+asset+'.webp')-1;
}
const lanternKnightSprite=spriteData.figures.push('assets/characters/lantern-knight.webp')-1;
const heroSprite=i=>i===4?lanternKnightSprite:i;
function art(set,i,extra='',suffix=''){
 const asset=spriteData[set][i];
 return asset?'<img alt="" class="'+extra+'" src="'+asset+suffix+'">':'';
}
function displayArt(set,i,label){return '<figure class="sprite-card">'+art(set,i,set==='gear'?'is-gear':'')+'<figcaption>'+label+'</figcaption></figure>'}
function damagePop(value,kind){
 return value>0?'<span class="damage-pop damage-'+kind+'">−'+value+'</span>':'';
}
function gearProcArt(proc){
 if(proc==='frost')return '<svg class="gear-proc gear-proc-frost" viewBox="0 0 150 44" aria-hidden="true" focusable="false">'+
 '<defs><linearGradient id="frost-ground" x2="0" y2="1"><stop stop-color="#307399" stop-opacity=".23"/><stop offset=".62" stop-color="#86d4f2" stop-opacity=".83"/><stop offset="1" stop-color="#367fa8" stop-opacity=".49"/></linearGradient>'+
 '<linearGradient id="frost-facet" x2=".9" y2="1"><stop stop-color="#f1fdff"/><stop offset=".38" stop-color="#a3eaff"/><stop offset="1" stop-color="#468eb9"/></linearGradient></defs>'+
 '<g class="frost-sheet"><path fill="url(#frost-ground)" stroke="#a2e5f5" stroke-opacity=".58" stroke-width=".68" d="M4 34 15 31 11 29l19-2 10-6 14 2 13-5 12 4 12-3 11 6 13-2 7 5 17 1-6 3 13 3-16 3-9 4-17-2-17 2-14-3-16 3-19-3-15 1-8-4Z"/> '+
 '<path fill="#d9f6ff" fill-opacity=".34" d="m14 33 21-3 18 1 11-7 11 5 14-4 12 5 22 2-17 3-9 3-17-2-12 3-17-3-13 2-13-2z"/>'+
 '<path fill="none" stroke="#e5faff" stroke-width=".9" stroke-linejoin="bevel" d="M7 34 33 32l12 3 15-4 11 3 15-4 10 3 15-2 18 4 13 1M45 35l-7 4-11-1m44-4-4 6m30-7 6 5 12-1m-30-7 10-5"/></g>'+
 '<g class="frost-crystals" stroke="#b8efff" stroke-width=".7" stroke-linejoin="round"><path fill="url(#frost-facet)" d="m17 31 5-8 5 1 2 8-8 2zm13 0 6-14 5 5 1 9-7 4zm13 2 7-18 5 7 1 10-6 4zm12-2 10-26 6 7-1 20-9 4zm12 2 4-15 5-5 7 20-8 5zm14 1 8-20 6 5-3 16-7 3zm16 0 3-16 6 6 3 11-7 3zm13-2 6-10 5 5 1 7-6 2zm12 4 4-8 7 5-3 4z"/>'+
 '<path fill="#55a5cf" stroke="none" d="m35 35 6-13 1 9zm15 1 5-14 1 10zm11 0 10-24-1 20zm14 2 1-25 7 20zm10 0 10-19-3 16zm17 0 4-14 3 11z"/>'+
 '<path fill="none" stroke="#f4fdff" stroke-width="1" d="m38 19-5 12m31-23-6 20m18-12-6 14m20-14-6 15m18-11-2 10"/></g>'+
 '<g class="frost-snow" fill="#e4faff"><path d="M21 17h2v2h-2zm24-6h2v2h-2zm39-6h2v2h-2zm25 7h2v2h-2zm25 10h2v2h-2z"/><path opacity=".7" d="M33 24h1v1h-1zm19-17h1v1h-1zm22 3h1v1h-1zm24 2h1v1h-1zm17 4h1v1h-1z"/></g></svg>';
 if(proc==='echo')return '<svg class="gear-proc gear-proc-echo" viewBox="0 0 130 95" aria-hidden="true" focusable="false"><path class="echo-cut" d="M18 77Q52 59 113 15 74 64 18 77Z"/><path class="echo-trail" d="M14 82Q53 66 110 25 68 69 14 82Z"/></svg>';
 return globalThis.kijinElementFx?.render(proc)||globalThis.kijinTraitFx?.render(proc)||'';
}
const heroWeaponProcs=new Set(['moon','mend','guard-wood','guard-ghost']);
function godEngravingArt(kind){
 if(!kind)return '';
 if(kind!=='special')return '<span class="god-engraving-flash '+kind+'"></span>';
 return '<svg class="god-engraving-special" viewBox="0 0 120 104" aria-hidden="true" focusable="false">'+
  '<g class="god-special-sigil"><circle cx="58" cy="55" r="33" fill="#8e1b23" fill-opacity=".19" stroke="#e36c4d" stroke-width="1.5"/>'+
  '<circle cx="58" cy="55" r="28" fill="none" stroke="#f8b465" stroke-width=".9" stroke-dasharray="2 3"/>'+
  '<path fill="none" stroke="#f8a265" stroke-width="1.3" d="m58 19 4 7-4 5-4-5zm0 62 4 5-4 7-4-7zM22 55l6-4 4 4-4 4zm62 0 4-4 6 4-6 4zM36 56l22-22 22 22-22 22Z"/></g>'+
  '<g class="god-special-edge"><path fill="#732027" stroke="#e35346" stroke-width="1.5" d="M7 93Q49 66 118 7C100 42 70 80 7 93Z"/>'+
  '<path fill="#ffc78c" d="M14 87Q55 63 113 14 92 54 14 87Z"/><path fill="#ffefcb" d="M24 83Q62 58 109 21 79 57 24 83Z"/>'+
  '<path fill="#e36f52" d="m83 30 4-9 5-2zm16 10 11-4-5 5zM36 85l-13 6 7-6z"/></g></svg>';
}
function faceoff(g,f,animateGear=false){
 const flash=g.turnDamage&&(g.lastAction==='guard'&&g.a===GOD_ARMOR&&hasGodEngraving('a18')?'ward':(g.lastAction==='attack'||g.lastAction==='spell')&&g.b===GOD_BLADE&&hasGodEngraving('b18')?(g.lastAction==='spell'?'special':'slash'):'');
 const arena=!g.run&&!g.wild&&!g.rift&&!g.endless&&!g.targeted&&!g.flickFoe;
 const backdrop=arena?' arena-faceoff'+(g.e===FINAL_DUEL?' arena-threshold':g.e>=2?' arena-approach':''):
  g.run&&['forest','cave','underworld'].includes(run?.def.id)?' trail-faceoff':'';
 const sprite=art('figures',enemySprites[f.name],'foe-sprite')||'<span class="badge" aria-hidden="true">'+f.symbol+'</span>';
 const proc=animateGear?g.gearProc:null,heroFx=heroWeaponProcs.has(proc)?gearProcArt(proc):'',foeFx=proc&&proc!=='frost'&&!heroFx?gearProcArt(proc):'';
 return '<div class="faceoff'+backdrop+'" aria-hidden="true"><figure class="duelist '+(g.end==='loss'?'is-defeated':'')+'">'+'<div class="duelist-portrait">'+art('figures',heroSprite(g.c??0))+heroFx+'</div>'+
 godEngravingArt(flash)+damagePop(g.turnDamage?.received,'received')+'<figcaption>'+role(g).name+'</figcaption></figure><figure class="duelist foe-duelist'+(isBoss(f)?' boss-duelist':'')+'"><div class="duelist-portrait">'+sprite+
 (proc==='frost'?gearProcArt('frost'):proc==='echo'?'':foeFx)+'</div>'+(proc==='echo'?foeFx:'')+
 damagePop(g.turnDamage?.dealt,'dealt')+'<figcaption>'+f.name+'</figcaption></figure></div>';
}
function defeatBanner(g){
 if(g.end!=='loss')return '';
 const detail=g.run?run.def.name+'の連戦はここまで。':g.wild?'遠征はここまで。':'決闘に敗れた。';
 return '<div class="defeat-banner" tabindex="-1" aria-labelledby="defeat-title"><h3 id="defeat-title">GAME OVER</h3><p>'+detail+'</p></div>';
}
const root=document.getElementById('screen');
let progress=blankProgress(),saved=true,g=null,run=null;
function pendingRecruits(state){
 return state?.end==='win'&&!state.recruitsSeen&&Array.isArray(state.unlocked)
  ? [...new Set(state.unlocked)].map(name=>heroes.findIndex(hero=>hero.name===name)).filter(i=>i>0):[];
}
function encodeCheckpoint(){
 const joins=pendingRecruits(g).length>0;
 const stage=run&&(!g||!g.end||(g.end==='win'&&(joins||run.round<run.def.rounds-1)));
 const combat=g&&(!g.end||(g.end==='win'&&(stage||joins||g.endless||Number.isInteger(g.intruder))));
 if(!stage&&!combat)return null;
 const player=combat?{...g,logs:g.logs.slice(0,24)}:null;
 if(player)delete player.gearProc;
 if(player?.endless){
  const {wins,previous,previousBoss}=g.endless;
  player.endless={wins,previous:allMonsters.indexOf(previous),previousBoss:allMonsters.indexOf(previousBoss)};
 }
 return {version:1,run:stage?{...run,def:run.def.id}:null,g:player};
}
function decodeCheckpoint(record){
 const integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
 if(record?.version!==1||(!record.run&&!record.g))return null;
 const clean=v=>{
  if(typeof v==='string')return v.replace(/[<>]/g,x=>x==='<'?'＜':'＞').slice(0,1000);
  if(Array.isArray(v))return v.slice(0,60).map(clean);
  if(v&&typeof v==='object')return Object.fromEntries(Object.entries(v).filter(([k])=>!['__proto__','constructor','prototype'].includes(k)).map(([k,x])=>[k,clean(x)]));
  return v;
 };
 const player=x=>x&&integer(x.b,0,blades.length-1)&&integer(x.a,0,armors.length-1)&&integer(x.c,0,heroes.length-1)&&integer(x.lv,1,60)&&
  integer(x.max,1,100000)&&integer(x.hp,1,x.max)&&integer(x.mp,0,MP_MAX)&&Array.isArray(x.cards)&&x.cards.length<=3&&x.cards.every(i=>integer(i,0,allMonsters.length-1));
 const stage=record.run?clean(record.run):null;
 if(stage){
  if(!Object.hasOwn(dungeonById,stage.def)||!player(stage))return null;
  stage.def=dungeonById[stage.def];
  const pool=stage.round===stage.def.rounds-1?stage.def.bosses:[...stage.def.normal,...stage.def.rare];
  if(!integer(stage.round,0,stage.def.rounds-1)||!Array.isArray(stage.history)||!Array.isArray(stage.options)||stage.options.length<1||stage.options.length>2||
    !stage.options.every(i=>pool.includes(i))||!stage.history.every(i=>integer(i,0,trail.length-1)))return null;
  stage.perks=cardBoost(stage.cards);
 }
 const battle=record.g?clean(record.g):null;
 if(battle){
  if(!player(battle)||!integer(battle.turn,0,100000)||!integer(battle.rng,0,0xffffffff)||!Array.isArray(battle.logs)||!battle.logs.every(x=>typeof x==='string')||
   (battle.end!==null&&battle.end!=='win')||(!battle.end&&!Object.hasOwn(moves,battle.nextMove))||
   !integer(battle.foe,battle.end?0:1,1000000)||Boolean(battle.run)!==Boolean(stage)||
   (battle.drops!==undefined&&(!Array.isArray(battle.drops)||battle.drops.some(x=>!x||typeof x.name!=='string')))||
   (battle.unlocked!==undefined&&(!Array.isArray(battle.unlocked)||battle.unlocked.some(x=>typeof x!=='string'))))return null;
  battle.perks=cardBoost(battle.cards);
  if(battle.endless){
   const x=battle.endless,base=allMonsters[x.previous];
   if(!integer(x.wins,0,10000)||!integer(x.previous,0,allMonsters.length-1)||!integer(x.previousBoss,-1,allMonsters.length-1))return null;
   battle.endless={wins:x.wins,previous:base,previousBoss:allMonsters[x.previousBoss],foe:endlessScaledFoe(base,x.wins+(battle.end?0:1))};
  }else if(battle.targeted?!integer(battle.huntIndex,0,allMonsters.length-1):!integer(battle.e,0,(stage?trail:battle.wild?wild:foes).length-1))return null;
  if(battle.forestRules===true&&(stage?.def.id!=='forest'||!Object.hasOwn(forestProfiles,battle.e)))return null;
  if(Object.hasOwn(forestMoves,battle.nextMove)&&battle.forestRules!==true)return null;
  if(battle.depthZone&&(stage?.depthRules!==true||stage.def.id!==battle.depthZone||!Object.hasOwn(depthProfiles,battle.depthZone)||!Object.hasOwn(depthProfiles[battle.depthZone],battle.e)))return null;
  if(battle.intruder!=null&&!integer(battle.intruder,0,allMonsters.length-1))return null;
 }
 return {run:stage,g:battle};
}
const battleSeed=()=>Math.floor(Math.random()*0x100000000);
function turnRandom(seed){
 let x=seed>>>0;
 const next=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/0x100000000};
 next.seed=()=>x;
 return next;
}
function startIntent(state){state.rng=battleSeed();if(state.forestRules){const rand=turnRandom(state.rng);state.nextMove=planIntent(state,rand);state.rng=rand.seed()}else state.nextMove=planIntent(state)}

const count=()=>victories(progress.best);
function eligibleHero(i){return Boolean(heroes[i])&&(i===0||i===1&&count()>=1||i>=2&&progress.heroUnlocks[i]===true)}
const recruitRumors=[{i:2,zone:"forest",hero:1,armor:5},{i:3,zone:"cave",hero:2,blade:13},{i:4,zone:"underworld",hero:3,blade:14}];
function unlockFromTrail(id,state){
 for(const r of recruitRumors){
  if(id===r.zone&&state.c===r.hero&&(r.armor===undefined||state.a===r.armor)&&(r.blade===undefined||state.b===r.blade)){
   progress.heroUnlocks[r.i]=true;
  }
 }
}
function visibleRecruitRumors(){
 return [{i:1},...recruitRumors.filter(r=>eligibleHero(r.i)||dungeonOpen(dungeonById[r.zone]))];
}
function recruitHints(venue=false){
 const story=globalThis.kijinStory;
 if(!story)return '';
 return '<details class="recruit-rumors'+(venue?' merchant-rumors':'')+'"><summary>仲間のうわさ</summary><ul>'+visibleRecruitRumors().map(({i})=>{
  const [line,hint]=story.rumors[i];
  return '<li><strong>No. '+String(i+1).padStart(3,'0')+' ／ '+heroes[i].name+'</strong><p>'+line+'</p><small class="muted">'+(eligibleHero(i)?'加入済み':hint)+'</small></li>';
 }).join('')+'</ul></details>';
}
function merchantWelcome(venue,ordinary){
 const story=globalThis.kijinStory, prior=progress.story;
 const next=story?.normalize(prior);
 const rumor=next&&visibleRecruitRumors().find(({i})=>!eligibleHero(i)&&!next.rumorsHeard.includes(i));
 if(rumor){
  next.rumorsHeard.push(rumor.i);
  progress.story=next;
  if(!save())progress.story=prior;
 }
 return merchantScene(venue,rumor?(venue==='shop'?'いらっしゃい！ ':'')+story.rumors[rumor.i][0]:ordinary)+recruitHints(true);
}
function clothMerchantStory(){
 if(!globalThis.kijinStory)return '';
 if(!dungeonClearCount('cave'))return '<details class="story-note cloth-merchant"><summary>軒先の布商人</summary><p>店の軒先で、布商人が包み布のほつれを縫っている。「子どもの上着にするはずだったんだ。向こうに帰れたら、仕立ててやらないとな」</p></details>';
 return '<details class="story-note cloth-merchant"'+(dungeonClearCount('underworld')?'':' open')+'><summary>軒先の布商人</summary><p>'+globalThis.kijinStory.merchantLine+'</p></details>';
}
function eligibleBlade(i){return Boolean(blades[i]&&(blades[i].godReward?progress.best[FINAL_DUEL]:blades[i].drop?progress.loot['b'+i]:i===STARTER_BLADE||i===0&&(progress.loot.b0||progress.best[0]||dungeonClearCount('forest')>0)||i===1&&dungeonClearCount('forest')>0||i===2&&dungeonClearCount('cave')>0))}
function eligibleArmor(i){const a=armors[i];return a&&(a.godReward?Boolean(progress.best[FINAL_DUEL]):a.drop?Boolean(progress.loot['a'+i]||i===17&&dungeonClearCount('cave')):a.level<=level(progress.xp)&&(i!==2||dungeonClearCount('forest')>0))}
const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
const equipmentGroups={
 hero:{name:'キャラクター',get items(){return heroes},eligible:eligibleHero,draw:i=>art('figures',heroSprite(i),'equip-art')},
 weapon:{name:'武器',get items(){return blades},eligible:eligibleBlade,draw:i=>gearArt('b',i,'equip-art')},
 armor:{name:'防具',get items(){return armors},eligible:eligibleArmor,draw:i=>gearArt('a',i,'equip-art')}
};
const equipSlotName=key=>equipmentGroups[key]?.name||'カード '+(Number(key.slice(1))+1);
const equipCurrent=key=>equipmentGroups[key]?progress[key]:progress.cardEquip[Number(key.slice(1))]??-1;
function equipEntry(key,i){
 const group=equipmentGroups[key], item=group?.items[i];
 if(item)return {name:item.name,desc:item.desc,lore:key==='hero'?globalThis.kijinStory?.heroLore[i]:'',stats:key==='weapon'?gearStats('b',effectiveWeapon(i)):key==='armor'?gearStats('a',item):'',image:group.draw(i)};
 return i<0?{name:'なし',desc:'この枠からカードを外す。',image:'<span class="equip-empty" aria-hidden="true">＋</span>'}:
  {name:cardName(i),desc:cardRows[i][3],image:sealedCardArt(i,'equip-art')};
}
function equipmentChoices(key){
 const group=equipmentGroups[key];
 if(group)return group.items.flatMap((_,i)=>group.eligible(i)?[i]:[]);
 if(!/^c[0-2]$/.test(key)||Number(key[1])>=cardSlots())return [];
 const slot=Number(key[1]);
 const owned=allMonsters.flatMap((f,i)=>canEquipCard(slot,i)?[i]:[]);
 owned.sort((a,b)=>cardEquipRanks.indexOf(allMonsters[a].rank)-cardEquipRanks.indexOf(allMonsters[b].rank)||a-b);
 return [...owned,-1];
}
function equipButton(key){
 const x=equipEntry(key,equipCurrent(key)),label=equipSlotName(key),broken=key==='weapon'&&breakBonus(equipCurrent(key));
 return '<button type="button" class="gear-dock dock-'+key+(broken?' has-breakthrough':'')+'" data-equip-open="'+key+'" aria-haspopup="dialog" aria-label="'+label+'を変更：'+x.name+(broken?'、限界突破済み':'')+'"><span class="dock-art">'+x.image+(broken?breakthroughMark():'')+'</span><span class="dock-caption gear-plaque"><small>'+(broken?'限界突破':key==='hero'?'キャラ':label)+'</small><strong>'+x.name+'</strong></span></button>';
}
function loadoutScene(){
 const slots=loadoutCards();
 return '<span class="loadout-scene'+(slots.length?' has-cards':'')+'" aria-hidden="true">'+
  '<span class="loadout-orbit"></span><span class="loadout-relic loadout-relic-weapon">'+gearArt('b',progress.weapon,'loadout-relic-art')+(breakBonus(progress.weapon)?breakthroughMark():'')+'</span>'+
  '<span class="loadout-hero">'+art('figures',heroSprite(progress.hero),'loadout-hero-art')+'</span>'+
  '<span class="loadout-relic loadout-relic-armor">'+gearArt('a',progress.armor,'loadout-relic-art')+'</span>'+
  (slots.length?'<span class="loadout-hand">'+slots.map(i=>sealedCardArt(i,'loadout-hand-card')).join('')+'</span>':'')+'</span>';
}
function loadoutDoor(){
 return '<button type="button" class="loadout-door" data-loadout-open>'+loadoutScene()+
 '<span class="room-caption"><strong>成長と装備</strong><small>Lv. '+level(progress.xp)+' ・ '+heroes[progress.hero].name+'</small><span class="loadout-chevron" aria-hidden="true">›</span></span></button>';
}
function showLoadout(){
 root.innerHTML='<section class="card loadout" id="loadout"><div class="catalog-top"><button type="button" data-loadout-back>← 拠点</button><h2>成長と装備</h2><button type="button" class="loadout-status-open" data-loadout-status aria-haspopup="dialog">ステータス</button></div>'+
 '<div id="loadout-content">'+loadoutContent()+'</div>'+
 '<p class="visually-hidden" id="equip-notice" role="status"></p><dialog class="equip-sheet" id="equip-picker" aria-labelledby="equip-picker-title"></dialog><dialog class="battle-panel loadout-status-panel" id="loadout-status" aria-labelledby="loadout-status-title"></dialog></section>';
 const back=root.querySelector('[data-loadout-back]');
 back.focus({preventScroll:true});
 back.closest('.card').scrollIntoView({block:'start',behavior:'instant'});
}
function showLoadoutStatus(){
 const box=root.querySelector('#loadout-status');if(!box||box.open)return;
 const state=fresh(0,progress.weapon,progress.armor,level(progress.xp),false,progress.hero,loadoutCards());
 const metrics=[['最大HP',state.max],['開始気力',state.mp+' / '+MP_MAX],['ための気力','＋'+chargeGain(state)],['ため中の被弾','＋'+chargeRisk(state)]];
 box.innerHTML='<div class="loadout-status-head"><div><p class="kicker">Lv. '+state.lv+' · '+heroes[state.c].name+'</p><h3 id="loadout-status-title">装備とステータス</h3></div><form method="dialog"><button type="submit" aria-label="閉じる" autofocus>✕</button></form></div>'+
  '<dl class="loadout-metrics">'+metrics.map(([key,value])=>'<div><dt>'+key+'</dt><dd>'+value+'</dd></div>').join('')+'</dl>'+battleGear(state,true)+armorHelp(armors[state.a]);
 box.showModal();box.scrollTop=0;
}
function loadoutContent(){
 const lv=level(progress.xp),next=levels[lv],start=levels[lv-1],c=loadoutCards();
 return '<div class="loadout-heading"><div><p class="kicker">レベル</p><h2>Lv. '+lv+' <small>/ '+LEVEL_MAX+'</small></h2></div><span class="loadout-stats"><span>HP <strong>'+fresh(0,progress.weapon,progress.armor,lv,false,progress.hero,c).max+'</strong></span><span>攻撃補正 <strong>＋'+(attackGrowth(lv)+(effectiveWeapon(progress.weapon).attack||0)+(cardBoost(c).atk||0))+'</strong></span></span></div>'+
 '<div class="loadout-xp"><span>'+(next===undefined?'最大レベル':'次のレベルまで '+(next-progress.xp)+' XP')+'</span>'+fill(next===undefined?1:progress.xp-start,next===undefined?1:next-start)+'</div>'+
 '<div class="gear-sanctum" aria-label="キャラと装備">'+['weapon','hero','armor'].map(equipButton).join('')+'</div>'+cardsHome();
}
function openEquip(key){
 const choices=equipmentChoices(key),dialog=root.querySelector('#equip-picker');
 if(!choices.length||!dialog)return;
 dialog.dataset.key=key;
 dialog.classList.toggle('card-picker',!equipmentGroups[key]);
 dialog.innerHTML='<div class="equip-sheet-head"><div><p class="kicker">装備</p><h2 id="equip-picker-title">'+equipSlotName(key)+'を選ぶ</h2></div><button type="button" data-equip-close aria-label="閉じる" autofocus>✕</button></div>'+
 '<p class="equip-instruction">画像をタップすると切り替わる。'+(key==='weapon'||key==='armor'?' 数値は装備の基礎値。':'')+'</p>'+(key==='armor'?armorHelp(armors[progress.armor]):'')+(key==='hero'?recruitHints():'')+'<div class="equip-grid">'+choices.map(i=>{
  const x=equipEntry(key,i),selected=i===equipCurrent(key),broken=key==='weapon'&&breakBonus(i);
  return '<button type="button" class="equip-choice'+(broken?' has-breakthrough':'')+'" data-equip-choice="'+i+'" aria-pressed="'+selected+'"><span class="equip-choice-image">'+x.image+(broken?breakthroughMark():'')+(selected?'<span class="equip-checked">'+(i<0?'選択中':key==='hero'?'✓ 選択中':'✓ 装備中')+'</span>':'')+'</span><strong>'+x.name+'</strong>'+(x.stats||'<small>'+x.desc+'</small>')+(x.lore?'<small class="hero-story-lore">'+x.lore+'</small>':'')+'</button>';
 }).join('')+'</div>';
 dialog.showModal();
 dialog.scrollTop=0;
}
function tapLoadout(b){
 if(b.dataset.equipOpen!==undefined){openEquip(b.dataset.equipOpen);return true}
 if(b.dataset.equipChoice===undefined&&!b.hasAttribute('data-equip-close'))return false;
 const dialog=root.querySelector('#equip-picker');if(!dialog?.open)return true;
 if(b.hasAttribute('data-equip-close')){dialog.close();return true}
 const key=dialog.dataset.key,i=Number(b.dataset.equipChoice);
 if(!equipmentChoices(key).includes(i))return true;
 if(equipmentGroups[key]){progress[key]=i;save()}else if(!setCard(Number(key[1]),i))return true;
 dialog.close();
 const zone=root.querySelector('#loadout-content');
 if(zone){
  zone.innerHTML=loadoutContent();
  zone.querySelector('[data-equip-open="'+key+'"]')?.focus({preventScroll:true});
  root.querySelector('#equip-notice').textContent=i<0?'カードを外した。':equipEntry(key,i).name+(key==='hero'?'を選択。':'を装備。');
 }
 return true;
}
function showCampaignStory(which){
 const s=globalThis.kijinStory?.scenes[which];
 if(!s||which==='ending'&&!progress.best[FINAL_DUEL])return;
 root.innerHTML='<section class="card campaign-story story-'+s.theme+'" aria-labelledby="campaign-story-title"><div class="story-gate" aria-hidden="true"><img src="assets/locations/arena.webp" alt=""><span class="story-light"></span></div>'+
  '<div class="story-leaf"><p class="kicker">'+globalThis.kijinStory.title+' ／ '+(which==='intro'?'序幕':'終幕')+'</p><h2 id="campaign-story-title" tabindex="-1">'+s.heading+'</h2>'+s.lines.map(line=>'<p>'+line+'</p>').join('')+
  '<button type="button" data-story-continue="'+which+'">'+s.action+'</button></div></section>';
 globalThis.scrollTo?.(0,0);root.querySelector('#campaign-story-title')?.focus({preventScroll:true});
}
function continueCampaignStory(which){
 if(!globalThis.kijinStory?.scenes[which]||which==='ending'&&!progress.best[FINAL_DUEL])return;
 const prior=progress.story, next=globalThis.kijinStory.normalize(prior);
 if(which==='intro')next.introPending=false;else next.ending='seen';
 progress.story=next;
 if(!save()){progress.story=prior;return}
 home();
}
function campaignStoryNote(heading,line){
 return line?'<aside class="story-note"><p class="kicker">'+heading+'</p><p>'+line+'</p></aside>':'';
}
function campaignEncounterLine(state,f){
 const story=globalThis.kijinStory;
 if(!story||state.run||state.wild||state.endless||state.targeted)return f.quote;
 if(state.rift)return story.oddLine;
 if(state.e===FINAL_DUEL&&!progress.best[FINAL_DUEL])return story.heroChallenge[state.c??0]+'　鬼神 '+story.godLine;
 return f.quote;
}
function home(){
 g=null;run=null;if(!eligibleHero(progress.hero))progress.hero=0;if(!eligibleBlade(progress.weapon))progress.weapon=STARTER_BLADE;
 if(!eligibleArmor(progress.armor))progress.armor=0;
 if(progress.story?.ending==='pending'&&progress.best[FINAL_DUEL]&&globalThis.kijinStory){showCampaignStory('ending');return}
 if(forestCardPending()){showForestCard();return}
 root.innerHTML=homeNavigation()+campaignHome()+(globalThis.kijinRTA?.guide(progress,duelOpen(FINAL_DUEL)&&!progress.best[FINAL_DUEL])||'')+loadoutDoor()+
 '<nav class="hub-tools" aria-label="冒険の支度">'+roomButton('shop','道具屋','回復・買い物')+roomButton('forge','工房','作成・カード枠')+'</nav>'+
 adventureHome()+catalogHome()+(globalThis.kijinStory&&progress.best[FINAL_DUEL]?'<button class="story-replay" type="button" data-story-ending>終幕「帰りの灯り」を読み返す</button>':'');
}
function forestCardPending(){return dungeonClearCount('forest')>0&&!ownedCardCount()}
function merchantScene(venue,quote,{gift=false}={}){
 const forge=venue==='forge',speaker=forge?'工房の店主':'道具屋の店員';
 const art=forge?'<img class="merchant-backdrop" src="assets/locations/'+(gift?'forge-card-handover':'forge-with-keeper')+'.webp" alt="" decoding="async">':roomArt(venue,'merchant-backdrop');
 return '<section class="merchant-scene merchant-scene-'+venue+(forge&&gift?' merchant-scene-handover':'')+'" aria-label="'+speaker+'の一言">'+art+
  '<div class="merchant-dialogue"><p class="merchant-speaker">'+speaker+'</p><blockquote>'+quote+'</blockquote></div></section>';
}
function showForestCard(){
 root.innerHTML=homeNavigation()+'<section class="card forest-card-event" aria-labelledby="forest-card-title"><p class="kicker forest-card-kicker">森からの帰還 ／ 工房</p>'+
 '<h2 id="forest-card-title">最初の一枚</h2>'+campaignStoryNote('姉の話を聞く','姉のことを尋ねると、店主は手を止めた。'+(globalThis.kijinStory?.forgeGift?.[0]?'「'+globalThis.kijinStory.forgeGift[0]+'」':''))+merchantScene('forge',globalThis.kijinStory?.forgeGift?.[1]||'無事に戻ったな。これを持っていきな。',{gift:true})+
 '<figure>'+sealedCardArt(0,'forest-card-art')+'<figcaption><strong>'+cardName(0)+'</strong><small>'+cardRows[0][3]+'</small></figcaption></figure>'+
 '<button type="button" data-forest-card>カードを受け取る</button></section>';
 root.querySelector('[data-forest-card]')?.focus({preventScroll:true});
 globalThis.window?.scrollTo(0,0);
}
function claimForestCard(){
 if(!forestCardPending())return false;
 progress.cards[0]=1;
 if(!save()){delete progress.cards[0];return false}
 return true;
}
function fill(cur,max){return '<div class="bar" aria-hidden="true"><span style="width:'+Math.round(cur/max*100)+'%"></span></div>'}
const firstDuel=g=>!g.endless&&!g.run&&!g.wild&&g.e===0;
function battleKiGauge(g){
 const cost=spellCost(g),needed=Math.max(0,cost-g.mp);
 return '<div class="battle-ki'+(needed?'':' is-ready')+'"><div class="battle-ki-head"><strong>気力 <b>'+g.mp+'</b><small> / '+MP_MAX+'</small></strong>'+
  '<span>'+(needed?'必殺まであと '+needed:'必殺 使用可')+'</span></div><div class="battle-ki-track" role="meter" aria-label="気力" aria-valuemin="0" aria-valuenow="'+g.mp+'" aria-valuemax="'+MP_MAX+'">'+
  Array.from({length:MP_MAX},(_,i)=>'<span aria-hidden="true" class="ki-pip'+(i<g.mp?' is-filled':'')+(i===cost-1?' is-threshold':'')+'"></span>').join('')+'</div></div>';
}
function battleOverview(g){
 const held=[gearArt('b',g.b,'battle-icon'),gearArt('a',g.a,'battle-icon'),...(g.cards||[]).map(i=>sealedCardArt(i,'battle-card-icon'))];
 return '<div class="battle-overview">'+battleKiGauge(g)+
  '<button type="button" class="battle-loadout" data-battle-panel="gear" aria-haspopup="dialog" aria-label="装備の詳細">'+held.join('')+'</button>'+
  (firstDuel(g)&&!g.end?'<button type="button" class="battle-help" data-battle-panel="tutorial" aria-haspopup="dialog">戦い方</button>':'')+'</div>';
}
function battleGear(g,expanded=false){
 const tile=(image,name,broken=false)=>'<figure class="'+(broken?'has-breakthrough':'')+'">'+image+(broken?breakthroughMark():'')+'<figcaption>'+name+'</figcaption></figure>';
 return '<div class="battle-gear-grid">'+tile(gearArt('b',g.b,'battle-detail-icon'),blades[g.b].name,breakBonus(g.b))+tile(gearArt('a',g.a,'battle-detail-icon'),armors[g.a].name)+
  (g.cards||[]).map(i=>tile(sealedCardArt(i,'battle-detail-card'),cardName(i))).join('')+'</div>'+
  '<details class="battle-gear-effects"'+(expanded?' open':'')+'><summary>'+(expanded?'装備の効果':'効果を見る')+'</summary>'+
  (expanded?'<h4>武器 · '+blades[g.b].name+'</h4>':'')+gearStats('b',effectiveWeapon(g.b))+
  (expanded?'<h4>防具 · '+armors[g.a].name+'</h4>':'')+gearStats('a',armors[g.a])+
   ((g.cards||[]).length?(expanded?'<h4>カード</h4>':'')+'<ul>'+[...new Set(g.cards)].map(i=>'<li>'+cardName(i)+(expanded?'':' ×'+g.cards.filter(id=>id===i).length)+'：'+cardRows[i][3]+'</li>').join('')+'</ul>':'')+'</details>';
}
function showBattlePanel(kind){
 const box=root.querySelector('#battle-panel');if(!box||!g||box.open)return false;
 const tutorial=kind==='tutorial';
 if(!tutorial&&kind!=='gear'&&kind!=='log')return false;
 box.innerHTML=(tutorial?
  '<p class="kicker">戦い方</p><h3 id="battle-panel-title">最初の決闘</h3><p>敵の予告を見て、一手を選ぼう。</p>'+
   '<dl class="battle-tutorial-steps"><div><dt>盾構え</dt><dd>攻撃が来ない。ためて気力を増やす。</dd></div>'+
   '<div><dt>盾を下ろしたら</dt><dd>こうげき。気力が足りれば必殺も使える。</dd></div>'+
   '<div><dt>大振り</dt><dd>まもりでしのぐ。ため中に食らうと大ダメージ。</dd></div></dl>':
  kind==='log'?battleLogPanel(g):'<h3 id="battle-panel-title">戦闘中の装備</h3>'+battleGear(g))+
  '<form method="dialog"><button type="submit" autofocus>'+(tutorial?'戦闘へ':'閉じる')+'</button></form>';
 box.showModal();return true;
}
function battleQuit(g){
 return '<button type="button" data-suspend>中断してタイトルへ</button><button type="button" data-abandon>戦いをやめる</button>';
}
function battleRisk(g){
 return '<p class="battle-risk">ため中の被弾 <strong>＋'+chargeRisk(g)+'</strong>'+(g.c===3&&g.mp===MP_MAX?' ・ 満タンの必殺 <strong>＋8</strong>':'')+'</p>';
}
function battleLogPanel(g){
 const f=foeOf(g),recent=g.logs.slice(0,18);
 return '<h3 id="battle-panel-title">戦闘ログ</h3>'+
  (f.quote?'<p class="muted">'+f.quote+'</p>':'')+
  (recent.length?'<ol class="log">'+recent.map(line=>'<li>'+line+'</li>').join('')+'</ol>':'<p class="muted">まだ行動していない。</p>')+
  battleRisk(g)+(g.endless?endlessPressureText(g.endless.wins+1):'')+'<div class="battle-log-leave">'+battleQuit(g)+'</div>';
}
function playGameSound(kind){globalThis.gameAudio?.effect(kind)}
 const battleGlyphs={
  attack:'<path fill="#3a2322" stroke="#f5a878" stroke-width="1.8" d="m10 28 5 5-7 8-5-5z"/><path fill="#fff3d2" stroke="#ec996e" stroke-width="1.8" d="m34 5 8-1-1 9-23 22-7-8z"/><path stroke="#bf6b57" stroke-width="2" d="M19 28 37 10"/><path d="m7 24 14 14" stroke="#ffcb7c" stroke-width="4" stroke-linecap="round"/>',
  guard:'<path fill="#225349" stroke="#a8edd3" stroke-width="2" d="M24 4c4 4 10 6 17 7v11c0 10-8 17-17 22-9-5-17-12-17-22V11c7-1 13-3 17-7Z"/><path fill="#5ca99b" d="M24 10c4 3 8 4 12 5v7c0 7-5 12-12 16Z"/><path fill="none" stroke="#d5ffee" stroke-width="1.7" d="M24 10c-4 3-8 4-12 5v7c0 7 5 12 12 16 7-4 12-9 12-16v-7c-4-1-8-2-12-5Z"/><path fill="#cefff0" d="m24 15 6 9-6 9-6-9Z"/>',
  charge:'<path fill="#486295" stroke="#adccff" stroke-width="1.8" d="M24 4 36 20l-4 10-8 7-8-7-4-10Z"/><path fill="#b5dbff" d="M24 5v31l-6-9-2-6Z"/><path fill="none" stroke="#93d7ff" stroke-width="2" stroke-linecap="round" d="M6 20v11m-3-8 3-3 3 3m33-3v11m-3-8 3-3 3 3M16 39l8 5 8-5"/><circle cx="10" cy="11" r="1.8" fill="#d8efff"/><circle cx="38" cy="11" r="1.8" fill="#d8efff"/>',
  spell:'<path fill="#773fc2" stroke="#d8a9ff" stroke-width="1.8" d="M23 3c1 12 3 17 17 20-13 2-16 5-17 20-2-14-5-17-19-20 14-3 17-7 19-20Z"/><path fill="#fff1ff" d="m24 11 3 10 11 3-11 3-3 10-3-10-11-3 11-3Z"/><path stroke="#efc3ff" stroke-width="2.2" stroke-linecap="round" d="m33 14 7-6m-1 5 4-1M14 33l-7 7m3-7-4 1"/>'
 };
 function battleCommandIcon(id){return '<svg class="flick-icon" viewBox="0 0 48 48" width="31" height="31" aria-hidden="true" focusable="false">'+battleGlyphs[id]+'</svg>'}

const flickCommands=[
 ['spell','up','↑','必殺'],['guard','left','←','まもり'],['attack','right','→','こうげき'],['charge','down','↓','ため']
];
function tutorialMove(state,base){
 if(!firstDuel(state)||progress.best[0]||state.end||state.turn>3)return null;
 if(base===0)return ['charge','盾を構えた。攻撃されない手で気力をためよう。'];
 if(state.lastAction==='charge'||state.mp<spellCost(state)&&state.lastAction!=='guard')return ['guard','敵が攻めてくる。まもりでダメージを減らそう。'];
 if(state.mp>=spellCost(state))return ['spell','気力が足りている。盾を下ろした今が必殺の好機。'];
 return ['attack','盾を下ろした。こうげきは気力を使わない。'];
}
function tutorialPrompt(state,base){
 const next=tutorialMove(state,base);
 return next?'<p class="battle-coach" role="status"><strong>指南</strong> '+next[1]+'</p>':'';
}
function turnControls(g,base,hidden){
 const room=Math.max(0,MP_MAX-g.mp),cap=x=>Math.min(room,x);
 const guards=hidden?[cap(guardGain(g,false)),cap(guardGain(g,true))]:[cap(guardGain(g,base>0))];
 const lo=Math.min(...guards),hi=Math.max(...guards),cost=spellCost(g);
 const locked=g.nextMove==='rootJab',move=g.nextMove;
 const chargeMin=cap(chargeGain(g,!hidden&&(move==='wall'||move==='roots'||!move&&base===0))),chargeMax=hidden?cap(chargeGain(g,true)):chargeMin;
 const detail={spell:'気力 −'+cost,guard:locked?'絡み根で使えない':'気力 ＋'+lo+(hi!==lo?'〜'+hi:''),charge:'気力 ＋'+chargeMin+(chargeMax!==chargeMin?'〜'+chargeMax:'')};
 return '<div class="turn-pad" data-turn-pad role="group" aria-label="4つの技：タップまたはフリック">'+flickCommands.map(([id,dir,arrow,label])=>{
  const disabled=id==='spell'&&g.mp<cost||id==='guard'&&locked, recommended=tutorialMove(g,base)?.[0]===id;
  return '<button type="button" class="turn-command turn-'+id+(recommended?' is-recommended':'')+'" data-act="'+id+'" data-turn-dir="'+dir+'" data-turn-label="'+label+'" '+(disabled?'disabled':'')+'><span class="turn-glyph">'+battleCommandIcon(id)+'</span><span class="turn-label">'+
   '<span class="turn-arrow" aria-hidden="true">'+arrow+'</span> '+label+'</span>'+(detail[id]?'<small>'+detail[id]+'</small>':'')+'</button>';
 }).join('')+'<span class="turn-center" data-turn-center aria-hidden="true"><span>◇</span></span><strong class="turn-confirm" data-turn-confirm role="status" hidden></strong></div>'+
 '<p class="turn-hint">中央からフリック、または技をタップ</p>';
}
function enemyOmen(g,move,base){
 const hidden=isHidden(g),name=hidden?'？？？ 予測不能':moves[move].label;
 const mark=hidden?'<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 1 39 20 20 39 1 20Z" fill="#38224f" stroke="#dfb6ff"/><path d="M8 24c4-8 20-10 24-3M8 18c6-6 20-9 24 0" fill="none" stroke="#b78beb" stroke-opacity=".56"/><path d="M15 15a5.5 5.5 0 1 1 8 5c-1.9 1.1-2.6 2-2.6 4" fill="none" stroke="#fff0fa" stroke-width="2.4" stroke-linecap="round"/><circle cx="20.4" cy="28.4" r="1.4" fill="#fff0fa"/></svg>':
 battleCommandIcon(move==='wall'||move==='roots'?'guard':move==='windup'?'charge':move==='heavy'||move==='rush'?'spell':'attack');
 const damage=hidden?'ダメージ予想：不明':base?'ダメージ予想：'+Math.max(1,base-1)+'〜'+(base+1)+(g.endless?'（軽減・侵食前）':'（軽減前）'):moves[move].detail.startsWith('攻撃なし')?moves[move].detail:'このターンは攻撃してこない。';
 return '<div class="intent turn-omen'+(hidden?' is-unknown':'')+'"><span class="turn-omen-art">'+mark+'</span><div><strong class="gold">敵の予告：'+name+'</strong><br><span>'+damage+'</span>'+
  (move==='rootJab'?'<p class="turn-enemy-message">この手だけ、まもり不可。次の手で戻る。</p>':'')+
  (reacting(g)?'<p class="turn-enemy-message">連続でためるのを見て、敵が大振りに切り替えた。</p>':'')+
  (rageBoost(foeOf(g),g.turn)?'<p class="turn-enemy-message">長期戦で敵の攻撃が激化。</p>':'')+'</div></div>';
}
function lastTurnLabel(g){
 const label=flickCommands.find(([id])=>id===g.lastAction)?.[3];
 return label?'<p class="turn-last-action"><small>選んだ技</small> '+label+'</p>':'';
}
function inlineBattleLog(g){
 if(!g.logs.length)return '';
 const older=g.logs.slice(1,4);
 return '<section class="battle-feed" aria-label="直近の戦闘ログ" tabindex="0">'+
  '<div class="battle-feed-current"><div class="battle-feed-meta"><span>第 '+g.turn+' 手</span>'+lastTurnLabel(g)+'</div>'+
  '<p id="result" role="status" class="battle-feed-message">'+g.logs[0]+'</p></div>'+
  (older.length?'<ol class="battle-feed-history">'+older.map((line,i)=>'<li><small>第 '+(g.turn-i-1)+' 手</small><span>'+line+'</span></li>').join('')+'</ol>':'')+'</section>';
}
function battleResultTablet(state,enemy){
 if(!state.end||state.endless)return '';
 const events=[],unlocks=[],won=state.end==='win';
 const loot=won?[{label:'ゴールド',value:(state.gold??0)+' G'},{label:'経験値',value:state.reward?'＋'+state.reward:progress.xp>=levels.at(-1)?'上限':'＋0'}]:[];
 if(state.modeUnlock)unlocks.push({kind:'mode',label:'行き先・機能',text:state.modeUnlock});
 if(state.shopUnlock)unlocks.push({kind:'shop',label:'道具屋の品ぞろえ',text:state.shopUnlock,art:state.shopUnlock.split('・').flatMap(name=>goods.filter(x=>!x.gear&&x.name===name).map(x=>'assets/items/'+x.id+'.svg'))});
 if(state.firstCard)unlocks.push({kind:'mode',label:'初カード',text:'工房のカード枠拡張・カード交換'});
 if(state.rtaFinish&&globalThis.kijinRTA?.displayVisible)events.push({kind:'rta',text:state.rtaFinish});
 if(state.breakRoll!==undefined)events.push({kind:'seal',text:'限界突破の印（'+percent.format(state.breakRoll)+'）：'+(state.breakAward?'獲得！':'今回は落ちなかった')});
 const openingWin=!state.run&&!state.wild&&state.e===0&&state.end==='win'&&state.gearReward&&state.modeUnlock;
 const forestReturn=state.run&&state.end==='win'&&run?.def.id==='forest'&&run.round===run.def.rounds-1&&forestCardPending();
 const story=globalThis.kijinStory;
 const clue=story?.firstClear[state.storyTrail];
 const clear=state.run&&won&&run.round===run.def.rounds-1;
 const cleared=clear?'<h3 class="gold trail-clear-title">'+run.def.name+'・'+run.def.rounds+'連戦クリア！</h3>':'';
 const dialogue=state.finale||(openingWin?'見事だ。森への道は開いた。次はその剣で、腕を試すといい。':forestReturn?'拠点で工房の職人が待っている。':'');
 return globalThis.kijinResultUI.render({won:state.end==='win',dialogue,speaker:openingWin?enemy.name:forestReturn?'森からの帰還':state.storySpeaker,events,loot,levelUp:state.levelUp,levelDeferred:state.run})+cleared+dropResult(state)+globalThis.kijinResultUI.render({events:unlocks,separated:true})+(clue?campaignStoryNote(clue[0],clue[1]):'');
}
let recruitSceneIndex=0;
function showRecruitScene(index=0){
 const queue=pendingRecruits(g),i=queue[index];
 if(i===undefined)return;
 recruitSceneIndex=index;
 const name=heroes[i].name;
 root.innerHTML=globalThis.kijinResultUI.recruit({name,art:spriteData.figures[heroSprite(i)],line:globalThis.kijinStory?.recruits[name],place:globalThis.kijinStory?.recruitPlaces[name],more:index+1<queue.length});
 globalThis.scrollTo?.(0,0);root.querySelector('#recruit-title')?.focus({preventScroll:true});
}
function nextRecruitScene(){
 if(!root.querySelector('.recruit-scene')||!pendingRecruits(g).length)return;
 const next=recruitSceneIndex+1;
 if(next<pendingRecruits(g).length){showRecruitScene(next);return}
 g.recruitsSeen=true;
 if(!save()){delete g.recruitsSeen;return}
 fight();const report=root.querySelector('.result-tablet');
 report?.scrollIntoView?.({block:'start'});report?.focus?.({preventScroll:true});
}
const resultAction=(target,label,primary=false,value)=>({target,label,primary,value});
function fight(focus,animateGear=false){
 const entering=!root.querySelector?.('.battle-screen');
 const f=combatFoe(g), move=intent(g), m=moves[move], base=foeDamage(f,move,g.turn);
 const title=g.end==='win'?'勝利'+(g.endless||g.run||g.wild?'':' '+stars(medal(g))):g.end==='loss'?'敗北':'第 '+(g.turn+1)+' 手';
 const encounterLine=g.turn===0?campaignEncounterLine(g,f):'';
 const soundtrack=g.end?'':(g.rift||g.endless||isBoss(f)||isLegend(f)?'boss':'battle');
 root.innerHTML='<section data-music="'+soundtrack+'" class="card battle-screen '+(g.end?'':'battle-live ')+(g.rift?'rift-battle':g.endless?'dungeon-pick theme-underworld':g.run?'dungeon-pick theme-'+run.def.id:'')+'">'+(g.end?'':'<div class="battle-stage">')+'<div class="encounter-top"><p class="kicker">'+(g.endless?'無限連戦 ・ 第'+(g.endless.wins+(g.end==='win'?0:1))+'戦 ・ ':g.run?run.def.name+' '+(run.round+1)+' / '+run.def.rounds+' ・ ':g.wild?(g.expedition==='boss'?'討伐遠征 / ':g.expedition==='invasion'?'レア乱入 / ':'遠征 / '):g.rift?'No. 000 ・ 空間の狭間 / ':'決闘 / ')+title+'</p><div class="encounter-tools">'+(g.end?'':'<button type="button" data-battle-panel="log" aria-haspopup="dialog" aria-label="戦闘ログ・中断">ログ</button>')+'<button type="button" class="encounter-audio" data-game-audio aria-label="ゲーム全体の音" aria-pressed="false">音 OFF</button></div></div><div class="encounter-name"><h2>'+f.name+'</h2>'+(isLegend(f)?'<span class="legend-badge">レジェンド</span>':'')+'</div>'+(encounterLine?'<p class="muted encounter-line">'+encounterLine+'</p>':'')+defeatBanner(g) +faceoff(g,f,animateGear)+'<div class="stats"><div><strong>自分のHP '+g.hp+' / '+g.max+'</strong>'+fill(g.hp,g.max)+'</div><div class="foe"><strong>敵 HP '+g.foe+' / '+f.hp+'</strong>'+fill(g.foe,f.hp)+'</div></div>'+battleOverview(g)+(g.talismanSpent?'<p class="gold" role="status">身代わり札でHP1で踏みとどまった！</p>':'')+(g.endless&&!g.end?endlessPressureText(g.endless.wins+1):'')+
 battleResultTablet(g,f)+
 (g.end?(g.endless?endlessResult(g):pendingRecruits(g).length?globalThis.kijinResultUI.actions([resultAction('data-recruit-open','仲間の加入を見る',true)]):g.run?trailResult():g.wild?expeditionResult(g):duelResultControls(g)):enemyOmen(g,move,base)+tutorialPrompt(g,base)+inlineBattleLog(g)+'</div><div class="battle-tray">'+turnControls(g,base,isHidden(g))+'</div>')+
 (g.end&&g.logs.length?'<details class="battle-result-log"><summary>戦闘ログ</summary>'+lastTurnLabel(g)+'<p id="result" class="muted">'+g.logs[0]+'</p>'+
  (g.logs.length>1?'<ol class="log">'+g.logs.slice(1,4).map(l=>'<li>'+l+'</li>').join('')+'</ol>':'')+'</details>':'')+
 '<dialog class="battle-panel" id="battle-panel" aria-labelledby="battle-panel-title"></dialog></section>';
 if(entering&&!g.end)globalThis.scrollTo?.(0,0);
 if(entering&&g.end)root.querySelector?.('.battle-screen')?.scrollIntoView?.({block:'start',behavior:'instant'});
 if(g.end==='loss'){
  const banner=root.querySelector('.defeat-banner');
  banner?.focus({preventScroll:true});
  banner?.scrollIntoView({block:'nearest'});
 }else if(focus)(root.querySelector('[data-act="'+focus+'"]:not([disabled])')||root.querySelector('[data-next], [data-endless-next], [data-start], [data-roam], [data-retry], [data-home], [data-recruit-open]')||root.querySelector('[data-act="attack"]'))?.focus({preventScroll:true})
}
function duelResultControls(state){
 const rows=[resultAction('data-retry','もう一戦'),state.rift?resultAction('data-rift-enter','狭間へ戻る'):resultAction('data-arena','闘技場へ')];
 if(state.end==='win'&&state.rift)rows.push(resultAction('data-forge-limit','限界突破へ'));
 else if(state.end==='win'&&state.e===FINAL_DUEL)rows.push(resultAction('data-endless','無限連戦へ'));
 rows.push(resultAction('data-home',progress.story?.ending==='pending'&&state.e===FINAL_DUEL&&!state.rift?'門を見届ける':'拠点へ',true));
 return globalThis.kijinResultUI.actions(rows);
}
function begin(i,roam=false,rift=false){if(!roam&&i===ODD_DUEL&&(!rift||!riftOpen()))return;run=null;g=fresh(i,progress.weapon,progress.armor,level(progress.xp),roam,progress.hero,loadoutCards());if(rift)g.rift=true;startIntent(g);if(roam)progress.seen[i]=true;else progress.duelSeen[i]=true;save();fight('attack');
 if(firstDuel(g)&&!progress.best[0]&&!progress.tutorialRead&&showBattlePanel('tutorial')){progress.tutorialRead=true;save()}
}
root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.hasAttribute('data-recruit-open')){showRecruitScene();return}
 if(b.hasAttribute('data-recruit-next')){nextRecruitScene();return}
 if(tapLoadout(b))return;
 if(b.dataset.storyContinue!==undefined){continueCampaignStory(b.dataset.storyContinue);return}
 if(b.hasAttribute('data-story-ending')){showCampaignStory('ending');return}
 if(b.hasAttribute('data-opening-start')){
  showTitle();window.scrollTo(0,0);root.querySelector('[data-save-slot]')?.focus({preventScroll:true});return;
 }
 if(b.hasAttribute('data-abandon')){const box=root.querySelector('#battle-panel');if(box){box.innerHTML='<h3 id="battle-panel-title">戦いをやめますか？</h3><p>この挑戦の中断記録は消えます。</p><div class="btnrow"><button data-home>やめて拠点へ</button><form method="dialog"><button autofocus>続ける</button></form></div>'}return}
 if(b.hasAttribute('data-loadout-open')){showLoadout();return}
 if(b.hasAttribute('data-loadout-status')){showLoadoutStatus();return}
 if(b.hasAttribute('data-loadout-back')){home();root.querySelector('[data-loadout-open]')?.focus();return}
 if(b.hasAttribute('data-loadout-forge')){forgeTab='slots';showForge(true);return}
 if(b.dataset.battlePanel!==undefined){showBattlePanel(b.dataset.battlePanel);return}
 if(b.hasAttribute('data-buy-boss-tickets')){if(buyBossTickets()){playGameSound('buy');refreshBossTicketPanel();transactionNotice('討伐券を'+BOSS_TICKET_PACK+'枚購入。')}return}
 if(b.dataset.bossTicketZone!==undefined){beginBossHunt(b.dataset.bossTicketZone);return}
 if(b.hasAttribute('data-invasion')){acceptInvasion();return}
 if(b.hasAttribute('data-arena')){showArena(b.dataset.arena);return}
 if(b.hasAttribute('data-endless')){showEndless();return}
 if(b.hasAttribute('data-endless-start')){startEndless();return}
 if(b.hasAttribute('data-endless-next')){nextEndless();return}
 if(b.hasAttribute('data-dungeons')){showDungeons(b.dataset.dungeons);return}
 if(b.hasAttribute('data-shop')){showShop();return}
 if(b.dataset.shopTab!==undefined){switchShop(b.dataset.shopTab);return}
 if(b.dataset.buy!==undefined){const item=buyFromShop(b.dataset.buy);if(item){playGameSound('buy');refreshShop();transactionNotice(item+'を購入。')}return}
 if(b.dataset.markMaterial!==undefined){if(markMaterial(Number(b.dataset.markMaterial))){playGameSound('item');refreshShop();transactionNotice('素材の目印を設定した。')}return}
 if(b.dataset.supply!==undefined){useSupply(b.dataset.supply);return}
 if(b.hasAttribute('data-forest-card')){
  if(claimForestCard()){playGameSound('item');forgeTab='slots';showForge();transactionNotice('カードを受け取った。150 Gで第1枠を開けると装備できる。')}
  return;
 }
 if(b.hasAttribute('data-forge-limit')){forgeTab='limit';showForge();return}
 if(b.hasAttribute('data-forge-slots')){forgeTab='slots';showForge();return}
 if(b.hasAttribute('data-forge')){showForge();return}
 if(b.hasAttribute('data-slot-expand')){if(openSlot()){playGameSound('craft');refreshForge();transactionNotice('カード装備の第'+cardSlots()+'枠が開いた！')}return}
 if(b.dataset.forgeTab!==undefined){switchForge(b.dataset.forgeTab);return}
 if(b.dataset.supplyRecipe!==undefined){showSupplyRecipe(b.dataset.supplyRecipe);return}
 if(b.dataset.craftSupply!==undefined){const id=b.dataset.craftSupply,i=Number(b.dataset.craftMaterial);if(craftSupply(id,i)){playGameSound('craft');refreshForge();showSupplyRecipe(id,'作成した！')}return}
 if(b.dataset.engravePreview!==undefined){showEngraving(b.dataset.engravePreview);return}
 if(b.dataset.engraveGear!==undefined){const id=b.dataset.engraveGear;if(engraveGodGear(id)){playGameSound('craft');refreshForge();showEngraving(id,'刻印を施した！')}return}
 if(b.dataset.cardExchangePreview!==undefined){showCardExchange(Number(b.dataset.cardExchangePreview));return}
 if(b.dataset.cardExchange!==undefined){const i=Number(b.dataset.cardExchange);if(exchangeCard(i)){playGameSound('craft');refreshForge();showCardExchange(i,'カードを交換した！')}return}
 if(b.dataset.breakPreview!==undefined){showBreakDetail(Number(b.dataset.breakPreview));return}
 if(b.dataset.breakWeapon!==undefined){const i=Number(b.dataset.breakWeapon);if(breakWeapon(i)){playGameSound('craft');refreshForge();showBreakDetail(i,'限界突破した！')}return}
 if(b.dataset.forgeDetail!==undefined){showForgeDetail(b.dataset.forgeDetail);return}
 if(b.hasAttribute('data-forge-close')){root.querySelector('#forge-detail')?.close();return}
 if(b.dataset.forgeCraft!==undefined){
  const id=b.dataset.forgeCraft;
  if(forge(id)){playGameSound('craft');refreshForge();showForgeDetail(id,'作成した！ 拠点で装備できる。')}
  return;
 }
 if(b.hasAttribute('data-rift-enter')){showRift(true);return}
 if(b.hasAttribute('data-rift-battle')){if(riftOpen())begin(ODD_DUEL,false,true);return}
 if(b.hasAttribute('data-catalog-open')){showCatalog();return}
 if(b.dataset.catalogTab!==undefined){showCatalog(b.dataset.catalogTab);return}
 if(b.dataset.catalogItem!==undefined){showCatalogDetail(Number(b.dataset.catalogItem));return}
 if(b.dataset.catalogStep!==undefined){moveCatalogDetail(Number(b.dataset.catalogStep));return}
 if(b.dataset.incenseStart!==undefined){startTrail(b.dataset.incenseStart,true);return}
 if(b.hasAttribute('data-start')){startTrail(b.dataset.start);return}
 if(b.dataset.trail!==undefined){beginTrail(Number(b.dataset.trail));return}
 if(b.hasAttribute('data-next')){if(!g||g.end!=='win'||!run||run.round>=run.def.rounds-1)return;run.round++;run.supplyUsed=false;run.options=trailOptionsFor(run);pickTrail();return}
 if(b.dataset.enemy!==undefined){const i=Number(b.dataset.enemy);if(!duelOpen(i))return;begin(i)}
 else if(b.hasAttribute('data-roam-open'))showRoam();
 else if(b.dataset.hunt!==undefined)beginHunt(Number(b.dataset.hunt));
 else if(b.hasAttribute('data-roam')&&count()>0)begin(roamEncounter(),true);
 else if(b.hasAttribute('data-home')){const abandoned=encodeCheckpoint();home();if(abandoned)save();root.querySelector('[data-loadout-open]')?.focus()}
 else if(b.hasAttribute('data-retry')&&g?.end)begin(g.e,false,g.rift);
 else if(b.dataset.act&&g){const rand=turnRandom(g.rng??battleSeed());const n=step(g,b.dataset.act,rand);if(n===g)return;g=n;g.lastAction=b.dataset.act;g.rng=rand.seed();
  playGameSound(b.dataset.act);
  if(g.end)playGameSound(g.end);
  else if(g.talismanSpent)playGameSound('item');
  else if(g.turnDamage.received>0&&b.dataset.act!=='guard')playGameSound('hit');
  if(g.talismanSpent){run.talismanUsed=true;progress.supplies.talisman--}
  if(g.endless){
   if(g.end==='win')g.endless.wins++;
   if(g.end==='loss')finishEndless(g);
   save();fight(b.dataset.act,true);return;
 }if(g.end==='win'){
   g.gold=earnGold(g);
   const before=heroes.map((_,i)=>eligibleHero(i));const beforeStep=campaignNext().key;let xp;if(g.run){xp=winTrail()}else if(g.targeted){xp=foeOf(g).xp||2}else if(g.wild){progress.wildWins[g.e]=(progress.wildWins[g.e]||0)+1;xp=wild[g.e].xp}
   else {
    const rematchWin=Boolean(progress.best[g.e]);xp=rematchWin?(foeOf(g).repeatXp||2):(foeOf(g).xp||3);
    progress.best[g.e]=Math.max(progress.best[g.e]||0,medal(g));
    if(!rematchWin&&(g.e===FINAL_DUEL||g.e===ODD_DUEL)){
     const elapsed=globalThis.kijinRTA?.finish(progress,g.e===FINAL_DUEL?'god':'odd');
     if(elapsed!=null)g.rtaFinish=(g.e===FINAL_DUEL?'鬼神':'奇人')+'RTA：'+globalThis.kijinRTA.format(elapsed);
    }
    if(!rematchWin&&g.e===0&&!progress.loot.b0){
     progress.loot.b0=true;g.gearReward=blades[0].name;
    }
    if(g.e===3&&!progress.loot.b16){
     progress.loot.b16=true;g.gearReward=blades[16].name;
    }
    if(!rematchWin&&g.e===3)g.modeUnlock='闘技場・第五試合';
    if(!rematchWin&&g.e===FINAL_DUEL-1){
     g.modeUnlock='闘技場・最終試合';
     if(globalThis.kijinStory?.beforeGod){g.finale=globalThis.kijinStory.beforeGod;g.storySpeaker='盾守';}
    }
    if(!rematchWin&&g.e===FINAL_DUEL){
     g.gearReward=blades[18].name+'・'+armors[18].name;
     if(globalThis.kijinStory){
      progress.story={...globalThis.kijinStory.normalize(progress.story),ending:'pending'};
      g.finale='こっちの灯を戻せ。向こうにまだ、帰りを待っている者がいる。';g.storySpeaker='鬼神';
     }else g.finale='図鑑が満ち、鬼神に三つ星を刻むとき、存在しない頁が開く。';
     g.modeUnlock='無限連戦';
    }
    if(g.rift)rollBreakSeal(g,rand);
    if(!rematchWin&&g.e===ODD_DUEL){g.finale=globalThis.kijinStory?.riftLine||'鬼神を越え、奇人の一手を読み切った。気刃決闘、完全制覇！';g.storySpeaker='奇人';g.modeUnlock='武器の限界突破';}
   }
   const next=campaignNext();if(next.key!==beforeStep)g.modeUnlock=next.title;
   const firstCard=ownedCardCount()===0;g.drops=collectMonsterDrops(foeOf(g),rand,g);g.firstCard=firstCard&&ownedCardCount()>0;
   const route=g.run?'trail':g.expedition==='boss'?'bossHunt':null;
   const key=route&&globalThis.kijinSlotKeys?.roll(progress,g.run?g.e:trail.indexOf(foeOf(g)),route,rand);
   if(key)g.drops.push({kind:'slotKey',keyId:key.id,name:key.name,salvage:0,qty:1});
   g.gold+=g.drops.reduce((n,item)=>n+item.salvage,0);
   progress.gold=Math.min(1000000000,progress.gold+g.gold);
   xp+=g.perks?.reward||0;
   g.intruder=rollInvasion(g,rand);
   const prev=progress.xp;progress.xp=Math.min(levels.at(-1),prev+xp);g.reward=progress.xp-prev;
   if(level(progress.xp)>level(prev))g.levelUp=level(progress.xp);g.unlocked=heroes.filter((_,i)=>!before[i]&&eligibleHero(i)).map(x=>x.name)
 }g.rng=rand.seed();save();fight(b.dataset.act,true)}
});


const catalogTabs={hero:'キャラ',weapon:'武器',armor:'防具',enemy:'モンスター',card:'カード'};
let catalogTab='hero',catalogTouch=null;
const catalogKeys=Object.keys(catalogTabs);
function adjacentCatalogTab(kind,dir){return catalogKeys[catalogKeys.indexOf(kind)+dir]}
function adjacentCatalogEntry(entries,i,dir){
 if(dir!==1&&dir!==-1)return -1;
 for(let j=i+dir;j>=0&&j<entries.length;j+=dir)if(entries[j].known)return j;
 return -1;
}
function catalogSwipeDirection(dx,dy){
 return Math.abs(dx)>=54&&Math.abs(dx)>1.45*Math.abs(dy)?(dx<0?1:-1):0;
}
function moveCatalogTab(dir){
 const next=adjacentCatalogTab(catalogTab,dir);
 if(!next)return;
 showCatalog(next,false);
 const tabs=root.querySelector('.catalog-tabs');
 if(tabs?.getBoundingClientRect().top<0)tabs.scrollIntoView({block:'start'});
}
function moveCatalogDetail(dir){
 const box=root.querySelector('#catalog-detail[open]');
 if(!box)return;
 const order=catalogDisplay(catalogTab).flatMap(s=>s.items),position=order.findIndex(x=>x.id===Number(box.dataset.entry));
 if(position<0)return;
 const next=adjacentCatalogEntry(order,position,dir);
 if(next>=0)showCatalogDetail(order[next].id);
}
let catalogIgnoreClick=false;
root.addEventListener('pointerdown',e=>{
 catalogIgnoreClick=false;
 const area=e.target.closest('.catalog');
 if(!area||!e.isPrimary||e.pointerType!=='touch'){catalogTouch=null;return}
 const box=e.target.closest('#catalog-detail[open]');
 if(area.querySelector('#catalog-detail[open]')&&!box){catalogTouch=null;return}
 catalogTouch={id:e.pointerId,x:e.clientX,y:e.clientY,area,box,button:e.target.closest("button")};
});
root.addEventListener('pointercancel',()=>{catalogTouch=null});
root.addEventListener('pointerup',e=>{
 const s=catalogTouch;catalogTouch=null;
 if(!s?.area.isConnected||s.id!==e.pointerId)return;
 const dx=e.clientX-s.x,dy=e.clientY-s.y,dir=catalogSwipeDirection(dx,dy);
 if(!dir){
  if(Math.hypot(dx,dy)<12&&s.button&&!s.button.disabled&&s.button===e.target.closest('button')){
   catalogIgnoreClick=true;s.button.click();
  }
  return;
 }
 catalogIgnoreClick=true;
 if(s.box?.open)moveCatalogDetail(dir);
 else if(!s.box)moveCatalogTab(dir);
});
root.addEventListener('click',e=>{
 if(!catalogIgnoreClick||!e.detail)return;
 catalogIgnoreClick=false;e.preventDefault();e.stopImmediatePropagation();
},true);
function catalogEntries(kind){
 const equip=(set,type,eligible)=>set.map((x,i)=>({...x,known:eligible(i),gear:type,sprite:i}));
 if(kind==='hero')return heroes.map((x,i)=>({...x,lore:globalThis.kijinStory?.heroLore[i],known:eligibleHero(i),set:'figures',sprite:heroSprite(i)}));
 if(kind==='weapon')return equip(blades,'b',eligibleBlade).filter(x=>x.sprite!==ODD_BLADE);
 if(kind==='armor')return equip(armors,'a',eligibleArmor).filter(x=>x.sprite!==ODD_ARMOR);
 if(kind==='card')return bookMonsters().map((f,i)=>({name:cardName(i),known:cardOwned(i),cardId:i,group:cardRankNames[f.rank],desc:cardRows[i][3]+(i===0?" ／ 入手：森の初クリア後、工房 ／ 闘技場":dungeonForEnemy(f)?" ／ 入手："+dungeonForEnemy(f).name:wild.includes(f)?" ／ 入手：遠征の探索":" ／ 入手：闘技場")}));
 const enemy=(f,known,group,record)=>({f,name:f.name,known,group:isLegend(f)?'レジェンド':isBoss(f)?'ボス':isRare(f)?'レア':group,
   lore:globalThis.kijinStory?.records[f.name],desc:(f.quote||((progress.trailWins[trail.indexOf(f)]||0)>0?f.style:'')||'')+' HP '+f.hp+' ・'+record+(dungeonForEnemy(f)?' ／ 出現：'+dungeonForEnemy(f).name:wild.includes(f)?' ／ 出現：遠征':''),set:'figures',sprite:enemySprites[f.name]});
 return bookMonsters().map(f=>{
  let i=foes.indexOf(f);
  if(i>=0)return enemy(f,duelKnown(i),'決闘',progress.best[i]?stars(progress.best[i]):'遭遇済み');
  i=wild.indexOf(f);
  if(i>=0)return enemy(f,Boolean(progress.seen[i]||progress.wildWins[i]),'遠征','勝利 '+(progress.wildWins[i]||0)+'回');
  i=trail.indexOf(f);
  return enemy(f,Boolean(progress.trailSeen[i]||progress.trailWins[i]),dungeonForEnemy(f)?.name||'連戦','勝利 '+(progress.trailWins[i]||0)+'回');
 });
}
const catalogNumber=i=>String(i+1).padStart(3,'0');
// These are display positions only. Saves, drops, gear and encounter IDs are unchanged.
const monsterSections=[
 ['闘技場',[0,1,2,27,28,31]],['遠征',[3,4,5,6,7]],['森',[8,9,10,14,17]],
 ['洞窟',[18,11,13,19,29,15,20]],['冥界',[22,21,12,23,24,30,16,25,26]]
];
const catalogSections={
 weapon:[['旅立ち・遠征',[STARTER_BLADE,0,5,6]],['森',[1,13]],
  ['洞窟',[3,17,8,9,14,2,12]],['冥界',[4,10,15]],['闘技場',[11,7,16,18]],['道具屋',[19,20]]],
 armor:[['旅立ち',[0,1,11,3]],['森',[5,6,2,16,13]],
  ['洞窟',[7,8,12,17,14]],['冥界',[4,9,10,15]],['闘技場',[18]],['道具屋',[19,20]]],
 enemy:monsterSections,card:monsterSections.map(([label,ids])=>[label==='遠征'?'遠征の探索（専用の敵）':label,ids])
};
function catalogDisplay(kind,entries=catalogEntries(kind)){
 const byId=new Map(entries.map((entry,i)=>[entry.gear?entry.sprite:i,entry]));
 const used=new Set(),result=[];let cursor=0;
 const add=(label,ids)=>{
  const items=ids.filter(id=>byId.has(id)&&!used.has(id)).map(id=>{
   used.add(id);return {...byId.get(id),id,number:catalogNumber(cursor++)};
  });
  if(items.length)result.push({label,items});
 };
 (catalogSections[kind]||[]).forEach(([label,ids])=>add(label,ids));
 add(catalogSections[kind]?'その他':'',[...byId.keys()]);
 return result;
}
function catalogGrids(kind,entries){
 return catalogDisplay(kind,entries).map(({label,items})=>
   (label?'<h3 class="catalog-section">'+label+'</h3>':'')+
   '<ul class="catalog-grid'+(kind==='card'?' is-cards':'')+'" aria-label="'+(label||catalogTabs[kind])+'">'+items.map(x=>
    '<li>'+(x.known?'<button type="button" class="catalog-tile is-known cat-'+kind+(kind==='weapon'&&breakBonus(x.sprite)?' has-breakthrough':'')+'" data-catalog-item="'+x.id+'"><span class="catalog-id">'+x.number+'</span>'+catalogArt(x,'catalog-art')+(kind==='weapon'&&breakBonus(x.sprite)?breakthroughMark():'')+'<span class="catalog-label">'+(kind==='card'?x.name.replace(/のカード$/,''):x.name)+'</span></button>':
      '<div class="catalog-tile is-locked" aria-label="番号 '+x.number+'、未登録">'+x.number+'</div>')+'</li>').join('')+'</ul>'
 ).join('');
}
function catalogComplete(){return catalogKeys.every(k=>catalogEntries(k).every(x=>x.known))}
function riftOpen(){return progress.best[FINAL_DUEL]===3&&(duelKnown(ODD_DUEL)||catalogComplete())}
function riftDoor(){
 return '<button type="button" class="rift-door" data-rift-enter><img src="assets/ui/rift-book.svg" width="800" height="248" alt="">'+
  '<span class="rift-door-label"><small>存在しない頁 · No. 000</small><strong>空間の狭間</strong><span>頁をめくる　›</span></span></button>';
}
function unknownRiftRelic(kind,label){
 return '<div class="rift-relic-hidden" role="img" aria-label="未入手の'+label+'"><div class="rift-relic-shadow"><span class="rift-shadow-ink rift-shadow-'+kind+'"></span></div></div>';
}
function oddCardRecord(seen){
 const owned=cardOwned(ODD_CATALOG_ID);
 if(!owned)return seen?unknownRiftRelic('card','カード'):'';
 return '<aside class="rift-relic"><div class="rift-relic-art">'+sealedCardArt(ODD_CATALOG_ID,'rift-card')+'</div>'+
  '<div><p class="kicker">図鑑外のカード</p><h3>奇人のカード</h3>'+
  '<span class="rift-legend">レジェンド</span><p>'+cardRows[ODD_CATALOG_ID][3]+'</p></div></aside>';
}
function oddGearRecords(){
 if(!progress.best[ODD_DUEL])return '';
 return [['b',ODD_BLADE,'武器'],['a',ODD_ARMOR,'防具']].map(([type,i,label])=>{
  const owned=type==='b'?eligibleBlade(i):eligibleArmor(i);
  if(!owned)return unknownRiftRelic(type,label);
  const item=type==='b'?effectiveWeapon(i):armors[i];
  return '<article class="rift-relic rift-gear-record" data-rift-gear="'+type+i+'"><div class="rift-relic-art">'+gearArt(type,i,'rift-gear-image')+'</div>'+
   '<div><p class="kicker">'+label+' ・ 入手済み</p><h3>'+item.name+'</h3>'+gearStats(type,item)+'<p>入手：工房で作成</p></div></article>';
 }).join('');
}
function riftArchive(seen){
 const records=oddCardRecord(seen)+oddGearRecords();
 return records?'<section class="rift-archive" aria-labelledby="rift-archive-title"><h3 id="rift-archive-title">図鑑外</h3><div class="rift-archive-items">'+records+'</div></section>':'';
}
function showRift(reveal=false){
 if(!riftOpen())return;
 g=null;run=null;
 const seen=duelKnown(ODD_DUEL),f=foes[ODD_DUEL];
 root.innerHTML='<section class="card rift-battle rift-chamber'+(reveal?' rift-arrival':'')+'"><div class="catalog-top"><button data-catalog-open>← 図鑑</button><h2>空間の狭間</h2><span></span></div>'+
 '<div class="rift-tableau"><img class="rift-landscape" src="assets/ui/rift-space.svg" width="900" height="510" alt="">'+
 '<strong class="rift-number">No. 000</strong>'+art('figures',enemySprites[f.name],'rift-figure'+(seen?'':' is-unknown'))+
 '<div class="rift-inscription"><p class="kicker">存在しない頁</p><h3>'+(seen?f.name:'登録なし')+'</h3></div></div>'+
 '<p class="rift-flavor">閉じたはずの図鑑に、まだ一頁だけ残っている。</p>'+
 (progress.best[ODD_DUEL]&&globalThis.kijinStory?campaignStoryNote('名のない通行札',globalThis.kijinStory.riftRecord):'')+
 (progress.oddWins?'<p class="rift-odds gold">次の勝利で限界突破の印：'+percent.format(breakSealRate(breakSealsEarned(progress)))+'</p>':'')+
 '<button type="button" class="rift-challenge" data-rift-battle>'+(seen?'奇人に挑む':'頁をめくる')+'</button>'+riftArchive(seen)+'</section>';
 const button=root.querySelector('[data-rift-battle]');
 if(reveal)button?.closest('.rift-chamber')?.scrollIntoView({block:'start',behavior:'instant'});
 button?.focus({preventScroll:true});
}
function catalogHome(){
 const counts=Object.keys(catalogTabs).map(k=>catalogEntries(k));
 const have=counts.reduce((n,items)=>n+items.filter(x=>x.known).length,0);
 const total=counts.reduce((n,items)=>n+items.length,0);
 return '<nav class="hub-tools catalog-door" aria-label="図鑑">'+roomButton('archive','図鑑',have+' / '+total+' 登録','catalog-open')+'</nav>';
}
function showCatalog(kind=catalogTab,focus=true){
 if(!Object.hasOwn(catalogTabs,kind))return;
 catalogTab=kind;
 const entries=catalogEntries(kind), known=entries.filter(x=>x.known).length;
 const entering=!root.querySelector('.catalog');
 root.innerHTML='<section class="card catalog"><div class="catalog-top"><button type="button" data-home>← 拠点</button><h2>図鑑</h2><span class="gold" role="status">'+known+' / '+entries.length+'</span></div>'+roomArt('archive','room-banner')+
  '<nav class="catalog-tabs" aria-label="図鑑カテゴリ">'+Object.entries(catalogTabs).map(([k,text])=>'<button type="button" data-catalog-tab="'+k+'" aria-pressed="'+(k===kind)+'">'+text+'</button>').join('')+'</nav>'+
  '<p class="catalog-swipe-hint">‹　左右にスワイプでカテゴリ切替　›</p>'+(riftOpen()?riftDoor():'')+catalogGrids(kind,entries)+
  '<dialog id="catalog-detail" class="catalog-detail" aria-labelledby="catalog-detail-title"></dialog></section>';
 if(focus)(root.querySelector(entering?'[data-home]':'[data-catalog-tab="'+kind+'"]'))?.focus();
}
function showCatalogDetail(i){
 const entries=catalogDisplay(catalogTab).flatMap(s=>s.items),position=entries.findIndex(x=>x.id===i),entry=entries[position],box=root.querySelector('#catalog-detail');
 if(!entry?.known||!box)return;
 box.dataset.entry=i;
 box.innerHTML='<p class="kicker">No. '+entry.number+(entry.group?' ・'+entry.group:'')+'</p>'+
 '<h2 id="catalog-detail-title">'+entry.name+'</h2>'+catalogArt(entry,'catalog-large-art')+(entry.gear==='b'&&breakBonus(entry.sprite)?'<p class="break-detail-tag">'+breakthroughMark()+'限界突破済み</p>':'')+(entry.gear?gearStats(entry.gear,entry.gear==='b'?effectiveWeapon(entry.sprite):armors[entry.sprite]):'<p>'+entry.desc+'</p>')+(entry.gear==='a'?armorHelp(armors[entry.sprite]):'')+(entry.gear?gearSources(entry.gear,entry.sprite):'')+dropDetails(entry.f)+campaignStoryNote('旅の記録',entry.lore)+
 '<div class="catalog-page-nav"><button type="button" data-catalog-step="-1" '+(adjacentCatalogEntry(entries,position,-1)<0?'disabled':'')+' aria-label="前の登録済み項目">← 前へ</button>'+
 '<form method="dialog"><button type="submit" autofocus>閉じる</button></form>'+
 '<button type="button" data-catalog-step="1" '+(adjacentCatalogEntry(entries,position,1)<0?'disabled':'')+' aria-label="次の登録済み項目">次へ →</button></div>';
 if(!box.open)box.showModal();
 else box.querySelector('form button')?.focus({preventScroll:true});
 box.scrollTop=0;
}


const duelLabels=['第一試合','第二試合','第三試合','第四試合','第五試合','最終試合'];
const duelKnown=i=>Boolean(progress.duelSeen[i]||progress.best[i]);
function duelRequirement(i){return ['','森クリアで解放','洞窟クリアで解放','冥界クリアで解放','第四試合の勝利で解放','第五試合の勝利で解放'][i]||''}
function duelOpen(i){
 if(!foes[i]||i>=ODD_DUEL)return false;
 if(i===0)return true;
 if(i===1)return Boolean(progress.best[0]&&dungeonClearCount('forest'));
 if(i===2)return Boolean(progress.best[1]&&dungeonClearCount('cave'));
 return Boolean(dungeonClearCount('underworld')&&(i===3||progress.best[i-1]));
}
function campaignNext(){
 if(!progress.best[0])return {key:'duel1',title:'決闘1',attr:'data-arena="0"',desc:'闘技場の第一試合。初勝利で火紋の剣を手に入れよう。'};
 if(!dungeonClearCount('forest'))return {key:'forest',title:'森・3連戦',attr:'data-dungeons="forest"',desc:'初クリア報酬は「巨樹の枝剣」。'};
 if(!progress.best[1])return {key:'duel2',title:'決闘2',attr:'data-arena="1"',desc:'森で手に入れた装備を試す。勝てば洞窟へ。★3は任意。'};
 if(!dungeonClearCount('cave'))return {key:'cave',title:'洞窟・5連戦',attr:'data-dungeons="cave"',desc:'森で装備を整えて挑戦。初クリア報酬は「晶洞の穿槍」と「晶鳴の胴鎧」。'};
 if(!progress.best[2])return {key:'duel3',title:'決闘3',attr:'data-arena="2"',desc:'洞窟で手に入れた装備を試す。勝てば冥界へ。★3は任意。'};
 if(!dungeonClearCount('underworld'))return {key:'underworld',title:'冥界・10連戦',attr:'data-dungeons="underworld"',desc:'布商人が聞いたうわさを確かめに、冥界の渡し場へ。洞窟で得た防具や回復できる装備が役立つ。'};
 return {key:'hunt',title:'指名遠征',attr:'data-roam-open',desc:'図鑑で見つけた敵と再戦して、素材やカードを狙える。'};
}
function campaignHome(){
 let n=campaignNext();
 if(n.key==='hunt'){
  const next=foes.findIndex((_,i)=>i>=3&&i<=FINAL_DUEL&&!progress.best[i]);
  if(next<0)return '';
  n={title:globalThis.kijinStory&&next===FINAL_DUEL?'鬼神への挑戦':'闘技場の続き',attr:'data-arena="'+next+'"',desc:globalThis.kijinStory?(next===FINAL_DUEL?'街の門に灯りを戻すため、最後の門番に挑む。':'冥界で拾った通行札を手に、闘技場の奥へ。'):'冥界を越えた先の試合へ。装備を整えて挑もう。'};
 }
 return '<section class="card campaign-next"><div><p class="kicker">次の目標</p><h2>'+n.title+'</h2><p>'+n.desc+'</p></div><button '+n.attr+'>進む</button></section>';
}
const BOSS_TICKET_PRICE=180,BOSS_TICKET_PACK=3,BOSS_TICKET_MAX=99,INVASION_RATE=.06;
function expeditionsUnlocked(){return dungeonClearCount('underworld')>0}
function huntSeen(f){
 const duel=foes.indexOf(f),roam=wild.indexOf(f),room=trail.indexOf(f);
 if(duel>=0)return duelKnown(duel);
 if(roam>=0)return Boolean(progress.seen[roam]||progress.wildWins[roam]);
 return room>=0&&Boolean(progress.trailSeen[room]||progress.trailWins[room]);
}
function canHunt(i){
 const f=Number.isInteger(i)?allMonsters[i]:null;
 return Boolean(expeditionsUnlocked()&&f&&!isBoss(f)&&!isRare(f)&&huntSeen(f));
}
function startSpecialRoam(i,mode,parent=null){
 const f=allMonsters[i],a=parent||{b:progress.weapon,a:progress.armor,c:progress.hero,lv:level(progress.xp),cards:loadoutCards()};
 run=null;g=fresh(0,a.b,a.a,a.lv,true,a.c,a.cards);
 Object.assign(g,{targeted:true,huntIndex:i,foe:f.hp,expedition:mode});
 if(parent)Object.assign(g,{hp:parent.hp,mp:parent.mp,max:parent.max});
 const wildIndex=wild.indexOf(f);if(wildIndex>=0)progress.seen[wildIndex]=true;
 startIntent(g);save();fight('attack');return true;
}
function beginHunt(i){
 if(!canHunt(i))return false;
 return startSpecialRoam(i,'direct');
}
function bossHuntPool(zone){
 if(!expeditionsUnlocked()||!Object.hasOwn(dungeonById,zone))return [];
 return dungeonById[zone].bosses.map(i=>trail[i]).filter(huntSeen).map(f=>allMonsters.indexOf(f));
}
function canBuyBossTickets(){
 return expeditionsUnlocked()&&progress.gold>=BOSS_TICKET_PRICE&&progress.bossTickets<=BOSS_TICKET_MAX-BOSS_TICKET_PACK;
}
function buyBossTickets(){
 if(!canBuyBossTickets())return false;
 progress.gold-=BOSS_TICKET_PRICE;progress.bossTickets+=BOSS_TICKET_PACK;save();return true;
}
function beginBossHunt(zone,rand=Math.random){
 const pool=bossHuntPool(zone);
 if(!pool.length||progress.bossTickets<=0)return false;
 const i=pool[Math.floor(rand()*pool.length)];
 progress.bossTickets--;
 return startSpecialRoam(i,'boss');
}
function rareEncounterRate(base,perks){return Math.min(.95,base+(perks?.rareFind||0)/100)}
function rollInvasion(state,rand=Math.random){
 if(!state.wild||state.run||state.targeted||state.end!=='win'||state.lv<3||isRare(foeOf(state))||rand()>=rareEncounterRate(INVASION_RATE,state.perks))return null;
 const pool=allMonsters.flatMap((f,i)=>isRare(f)&&(wild.includes(f)||huntSeen(f))?[i]:[]);
 return pool.length?pool[Math.floor(rand()*pool.length)]:null;
}
function acceptInvasion(){
 const i=g?.intruder;
 if(!Number.isInteger(i)||g.end!=='win'||!g.wild||g.targeted||!isRare(allMonsters[i]))return false;
 return startSpecialRoam(i,'invasion',g);
}
function expeditionResult(g){
 if(Number.isInteger(g.intruder)){
  const f=allMonsters[g.intruder];
  return '<section class="roam-panel invasion-panel"><h3>レア敵が乱入！</h3><p class="enemy-option">'+art('figures',enemySprites[f.name])+f.name+
    '</p><p>残りHPと気力を持ち越して戦う。帰っても今の報酬はそのまま。</p><div class="btnrow"><button data-invasion>戦う</button><button data-roam-open>帰る</button></div></section>';
 }
 const rows=[];
 if(g.expedition==='direct')rows.push(resultAction('data-hunt','同じ敵を狙う',false,g.huntIndex));
 else if(!g.expedition)rows.push(resultAction('data-roam','もう一度探索'));
 rows.push(resultAction('data-roam-open','遠征メニュー'),resultAction('data-home','拠点へ',true));
 return globalThis.kijinResultUI.actions(rows);
}
function bossTicketPanel(){
 if(!expeditionsUnlocked())return '';
 const zones=dungeonData.dungeons.map(def=>{
  const n=bossHuntPool(def.id).length;
  return '<button type="button" data-boss-ticket-zone="'+def.id+'" '+(n&&progress.bossTickets?'':'disabled')+'>'+def.name+' <small>'+(n?n+'体から抽選':'遭遇済みなし')+'</small></button>';
 }).join('');
 return '<div class="roam-panel boss-ticket-panel"><div class="boss-ticket-heading"><h3>討伐券</h3><strong class="gold">所持 '+progress.bossTickets+'枚</strong></div>'+
  '<p>1枚で、選んだ場所の遭遇済みボスからランダムに1戦。HPは満タンから。</p>'+
  '<div class="boss-ticket-zones">'+zones+'</div><p class="purse">'+goldText()+'</p>'+
  '<button type="button" data-buy-boss-tickets '+(canBuyBossTickets()?'':'disabled')+'>'+BOSS_TICKET_PRICE+' Gで'+BOSS_TICKET_PACK+'枚買う</button></div>';
}
function refreshBossTicketPanel(){
 const box=root.querySelector('#boss-ticket-panel');if(box)box.innerHTML=bossTicketPanel();
}

function adventureHome(){
 return '<section class="adventure-home" aria-labelledby="adventure-title"><h2 id="adventure-title">冒険に出る</h2><nav class="hub-tools adventure-places" aria-label="冒険の行き先">'+
  roomButton('arena','闘技場','決闘')+roomButton('roam','遠征','探索と素材集め','roam-open',!count())+roomButton('dungeons','連戦','森・洞窟・冥界','dungeons',!dungeonOpen(dungeonById.forest))+'</nav></section>';
}
function venueHeader(title,id){
 return '<div class="catalog-top"><button data-home>← 拠点</button><h2>'+title+'</h2><span></span></div>'+roomArt(id,'room-banner');
}
function showArena(goal){
 g=null;run=null;
 root.innerHTML='<section class="card venue arena">'+venueHeader('闘技場','arena')+'<p>初めての対戦相手は、試合が始まるまでわからない。</p><div class="stack">'+foes.slice(0,ODD_DUEL).map((f,i)=>{
  const opponent=duelKnown(i)?'<span class="enemy-option">'+art('figures',enemySprites[f.name])+'<span><small>'+duelLabels[i]+'</small><strong>'+f.name+'</strong></span></span>':'<strong>'+duelLabels[i]+'</strong>';
  return '<button data-enemy="'+i+'" class="challenge venue-choice" '+(duelOpen(i)?'':'disabled')+'>'+opponent+
  '<span class="gold">'+(duelOpen(i)?stars(progress.best[i]||0):duelRequirement(i))+'</span></button>';
 }).join('')+'</div><p class="muted">勝利・7手以内・HPを40%以上残すと★3。'+(!saved?' このブラウザでは記録を保存できません。':'')+'</p></section>';
 (root.querySelector('[data-enemy="'+(goal??'')+'"]:not(:disabled)')||root.querySelector('[data-home]'))?.focus();
}
function directedHuntGroups(){
 return monsterSections.flatMap(([label,ids])=>{
  const targets=ids.filter(canHunt);
  return targets.length?[{label,targets}]:[];
 });
}
function directedHuntList(){
 const groups=directedHuntGroups();
 if(!groups.length)return '<p class="muted">指名できる敵がいない。</p>';
 return groups.map(({label,targets})=>'<section data-hunt-group="'+label+'" aria-label="'+label+'"><h4 class="catalog-section">'+label+'</h4><div class="stack">'+targets.map(i=>{
  const f=allMonsters[i];
  return '<button class="challenge" data-hunt="'+i+'"><span class="enemy-option">'+art('figures',enemySprites[f.name])+'<span>'+f.name+'</span></span><small class="gold">'+monsterDropTable(f)[0].name+' ×'+(progress.materials[i]||0)+'所持</small></button>';
 }).join('')+'</div></section>').join('');
}
function showRoam(){
 const abandoned=encodeCheckpoint();if(abandoned){g=null;run=null;save()}
 g=null;run=null;
 const open=count()>0,directed=open&&dungeonClearCount('underworld')>0;
 root.innerHTML='<section class="card roam venue">'+venueHeader('遠征','roam')+
 '<p>探索を始めるときはHP満タン。素材やカードを集めよう。</p>'+
 '<div class="roam-panel"><h3>探索する</h3><p>相手はランダム。Lv.3から、勝利後にレア敵が乱入することも。</p><button data-roam '+(open?'':'disabled')+'>ランダム探索</button>'+(open?'':'<p class="muted">決闘の第一試合に勝つと解放。</p>')+'</div>'+
 '<div id="boss-ticket-panel">'+bossTicketPanel()+'</div>'+transactionStatus()+
 (directed?'<div class="roam-panel"><h3>敵を指名する</h3><p>発見済みのコモン・アンコモンを選んで素材を集められる。</p>'+
 directedHuntList()+'</div>':'')+
 '</section>';
 root.querySelector('[data-home]')?.focus();
}
const dungeonById=Object.fromEntries(dungeonData.dungeons.map(d=>[d.id,d]));
const dungeonRewards={forest:['b13'],cave:['b14','a17']};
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
function optionsFor(def,round,history=[],rand=Math.random,rareOffer=null){
 if(round===def.rounds-1)return [def.bosses.length===1?def.bosses[0]:def.bosses[Math.floor(rand()*def.bosses.length)]];
 const times=i=>history.filter(j=>i===j).length, last=history.at(-1);
 const pool=shuffleChoices(def.normal.filter(i=>i!==last),rand).sort((a,b)=>times(a)-times(b));
 const rares=def.rare.filter(i=>i!==last&&times(i)===0);
 if(round>0&&rares.length&&(rareOffer??rand()<def.rareRate))return [pool[0],rares[Math.floor(rand()*rares.length)]];
 return pool.slice(0,2);
}
function rareRoom(def,rand=Math.random){
 return def.rare.length?1+Math.floor(rand()*(def.rounds-2)):-1;
}
function trailOptionsFor(state,rand=Math.random){
 const {def,round,history}=state;
 if(def.id==='underworld'&&round===def.rounds-1){
  const weighted=def.bosses.map(i=>[i,progress.trailSeen[i]||progress.trailWins[i]?1:4]);
  let roll=rand()*weighted.reduce((n,[,weight])=>n+weight,0);
  for(const [i,weight] of weighted){if(roll<weight)return [i];roll-=weight}
  return [def.bosses.at(-1)];
 }
 if(round!==state.rareRoom||round===def.rounds-1)return optionsFor(def,round,history,rand,false);
 const misses=progress.rareMisses[def.id];
 const offered=misses>=TRAIL_RARE_LIMIT-1||rand()<rareEncounterRate(def.rareRate+(state.incense?INCENSE_BONUS:0),state.perks);
 const choices=optionsFor(def,round,history,rand,offered);
 progress.rareMisses[def.id]=choices.some(i=>def.rare.includes(i))?0:Math.min(TRAIL_RARE_LIMIT-1,misses+1);
 return choices;
}
function dungeonForEnemy(f){
 const i=trail.indexOf(f);
 return dungeonData.dungeons.find(d=>[...d.normal,...d.rare,...d.bosses].includes(i));
}
const stageRuneMarks=[
 'M57 12v9m0-8 5 2-5 3','M57 12l4 9m0-9-4 9','M57 12v9m0-7 5-2m-5 6 5-2','M57 12l5 4-5 5z',
 'M62 12h-5v9m0-4h4','M57 13l5 3-5 5m5-5v5','M57 12v9m0-4 5-4m-5 4 5 4','M57 12h5v9m-5-4h5'
];
function stageSealingArt(){
 const chains=[1,-1].map(side=>{
  const strand=Array.from({length:25},(_,i)=>{
   const x=(i-12)*28, slope=side*.385, bow=20*(1-(x/336)**2);
   const y=Math.round(120+slope*x+bow),angle=Math.atan(slope-40*x/336**2)*180/Math.PI;
   const edge=i%2===1;
   const d=edge?'M-18-1Q0-5 18-1Q20 0 18 1Q0 4-18 1Q-20 0-18-1Z':'M-9-7H9C16-7 21-4 21 0S16 7 9 7H-9C-16 7-21 4-21 0S-16-7-9-7Z';
   const glint=edge?'M-13-2Q0-4 11-2':'M-15-5Q-12-7-7-7H7M13-6l3 2';
   return '<g class="stage-chain-link '+(edge?'edge':'face')+'" transform="translate('+(320+x)+' '+y+') rotate('+angle.toFixed(1)+')">'+
    '<path class="chain-shadow" d="'+d+'"/><path class="chain-iron" d="'+d+'"/><path class="chain-glint" d="'+glint+'"/>'+
    (!edge&&i%4===0?'<path class="chain-wear" d="M-15 4l3 1m15 2 4-1"/>':'')+'</g>';
  });
  return strand.filter((_,i)=>i%2===0).join('')+strand.filter((_,i)=>i%2===1).join('');
 }).join('');
 const marks=stageRuneMarks.map((mark,i)=>'<path transform="rotate('+(i*45)+' 60 60)" d="'+mark+'"/>').join('');
 const corners=Array.from({length:4},(_,i)=>'<path transform="rotate('+(i*90)+' 60 60)" d="M56 5l4-4 4 4-4 5ZM55 31l5-4 5 4M60 33v6"/>').join('');
 return '<div class="stage-seal" aria-hidden="true"><svg class="stage-chain" viewBox="0 0 640 240" preserveAspectRatio="none" focusable="false">'+chains+'</svg>'+
  '<svg class="stage-rune" viewBox="0 0 120 120" focusable="false"><circle class="stage-rune-core" cx="60" cy="60" r="51"/>'+
   '<g class="stage-rune-trace" fill="none" stroke-linejoin="round" stroke-linecap="round"><circle cx="60" cy="60" r="51" stroke-width="1.5"/><circle cx="60" cy="60" r="34" stroke-width=".9" stroke-dasharray="18 3 1 3"/>'+
    '<path opacity=".58" d="M60 28 92 60 60 92 28 60Z M43 43h34v34H43Z"/>'+
    '<g stroke-width="1.5">'+marks+corners+'</g><path stroke-width="2.1" d="M60 38 76 60 60 82 44 60Z M60 38v44M44 60h32"/>'+
    '<path class="stage-rune-point" stroke-width="1" d="M60 53l6 7-6 7-6-7Z"/></g></svg></div>';
}
const sealedStageArt=stageSealingArt();
function stageArt(id,locked=false){
 const art='<img class="dungeon-stage-art'+(locked?' is-locked':'')+'" src="assets/stages/'+id+'.webp" alt="" width="640" height="240" loading="lazy" decoding="async">';
 return locked?'<div class="stage-locked-art">'+art+sealedStageArt+'</div>':art;
}
function showDungeons(goal){
 g=null;run=null;
 root.innerHTML='<section class="card dungeon-list venue">'+venueHeader('連戦','dungeons')+'<p>道中は2択。戦闘後に自動回復せず、残りHPと気力を次の戦闘に持ち越す。</p><div class="stack">'+dungeonData.dungeons.map(d=>{
 const opened=dungeonOpen(d), clear=dungeonClearCount(d.id);
 const prior={cave:['forest','森'],underworld:['cave','洞窟']}[d.id];
 const key=prior&&!dungeonClearCount(prior[0])?prior[1]+'をクリアすると解放':'決闘'+({forest:1,cave:2,underworld:3}[d.id])+'に勝つと解放';
 return '<article class="dungeon-tile theme-'+d.id+'"><div class="dungeon-heading"><h3>'+(!opened?lockGlyph():'')+d.title+'</h3><strong>'+d.rounds+'連戦</strong></div>'+stageArt(d.id,!opened)+'<p>'+d.text+'</p><small>'+(opened?'目安 Lv.'+d.level+' ・ クリア '+clear+'回':key)+'</small><button data-start="'+d.id+'" '+(opened?'':'disabled')+'>'+(opened?d.name+'へ':'未解放')+'</button>'+(opened&&progress.supplies.incense?'<button class="trail-incense" data-incense-start="'+d.id+'">誘い香を使って出発（'+progress.supplies.incense+'個）</button>':'')+'</article>';
 }).join('')+(endlessOpen()?endlessTile():'')+'</div></section>';
 (root.querySelector('[data-start="'+(goal??'')+'"]:not(:disabled)')||root.querySelector('[data-home]'))?.focus();
}
const INCENSE_BONUS=.15;
function startTrail(id='forest',incense=false){
 const def=dungeonById[id];
 if(!dungeonOpen(def)||incense&&!(progress.supplies.incense>0))return false;
 if(incense)progress.supplies.incense--;
 const start=fresh(0,progress.weapon,progress.armor,level(progress.xp),false,progress.hero,loadoutCards());
 run={def,depthRules:Object.hasOwn(depthProfiles,id),incense,talismanUsed:false,round:0,rareRoom:rareRoom(def),history:[],options:optionsFor(def,0,[],Math.random,false),hp:start.hp,max:start.max,mp:start.mp,b:start.b,a:start.a,c:start.c,lv:start.lv,cards:start.cards,perks:start.perks};pickTrail();return true
}
function pickTrail(notice='',persist=true){
 g=null;if(persist)save();
 const {def,round}=run,boss=round===def.rounds-1;
 root.innerHTML='<section class="card dungeon-pick theme-'+def.id+'"><p class="kicker">'+def.title+' ・ '+(round+1)+' / '+def.rounds+'</p><h2>'+(boss?'最奥のボスが現れた':'どっちと戦う？')+'</h2><p>'+role(run).name+' ・ 残りHP '+run.hp+' / '+run.max+' ・ 気力 '+run.mp+' / '+MP_MAX+'</p>'+(run.incense?'<p class="gold">誘い香：この連戦のレア遭遇率＋15ポイント</p>':'')+(!run.talismanUsed&&progress.supplies.talisman?'<p class="muted">身代わり札：この連戦で一度だけ自動で発動</p>':'')+supplyPanel(notice)+'<div class="trail-portraits'+(boss?' trail-boss':'')+'">'+run.options.map(i=>{
  const f=trailCombatFoe(i,def.id==='forest',run.depthRules?def.id:null),rank=isRare(f)?'レア':isBoss(f)?'ボス':'';
  return '<button type="button" class="trail-portrait" data-trail="'+i+'">'+art('figures',enemySprites[f.name],'trail-portrait-art')+
   '<strong class="trail-figure-name">'+f.name+'</strong><span class="trail-meta">'+(rank?'<span class="trail-rank">'+rank+'</span>':'')+'<span>HP '+f.hp+'</span></span></button>';
 }).join('')+'</div><div class="btnrow"><button data-suspend>中断してタイトルへ</button><button data-home>連戦をやめる</button></div></section>';
 if(!notice)root.querySelector('[data-trail]')?.focus()
}
function beginTrail(i){
 if(!run||g||!run.options.includes(i))return;
 const forestRules=run.def.id==='forest'&&Object.hasOwn(forestProfiles,i),depthZone=run.depthRules&&Object.hasOwn(depthProfiles,run.def.id)?run.def.id:null,f=trailCombatFoe(i,forestRules,depthZone);run.history.push(i);g={run:true,forestRules,depthZone,e:i,b:run.b,a:run.a,c:run.c,lv:run.lv,cards:run.cards,perks:run.perks,turn:0,hp:run.hp,max:run.max,mp:run.mp,foe:f.hp,logs:[],end:null};
 g.chargeStreak=0;g.talismanReady=!run.talismanUsed&&progress.supplies.talisman>0;startIntent(g);progress.trailSeen[i]=true;save();fight('attack')
}
function winTrail(){
 const f=trail[g.e];run.hp=g.hp;run.mp=g.mp;
 progress.trailWins[g.e]=(progress.trailWins[g.e]||0)+1;
 if(run.round===run.def.rounds-1){
  const id=run.def.id;
  if(!dungeonClearCount(id)){g.storyTrail=id;g.shopUnlock=goods.filter(item=>item.trailUnlock===id).map(item=>item.name).join('・')}
  progress.clears++;progress.dungeonClears[id]=dungeonClearCount(id)+1;
  unlockFromTrail(id,g);
  const rewards=(dungeonRewards[id]||[]).filter(key=>!progress.loot[key]&&(key!=='a17'||dungeonClearCount(id)===1));
  for(const key of rewards)progress.loot[key]=true;
  if(rewards.length)g.gearReward=rewards.map(key=>itemFor(key).name).join('・');
 }
 return f.xp
}
function trailResult(){
 const won=g.end==='win',clear=won&&run.round===run.def.rounds-1;
 const rows=won&&!clear?[resultAction('data-next','次の戦いへ',true),resultAction('data-suspend','中断してタイトルへ')]:[resultAction('data-start','もう一度挑む',false,run.def.id),resultAction('data-dungeons','連戦の入口へ')];
 rows.push(resultAction('data-home','拠点へ',!won||clear));
 const hint=g.end==='loss'&&run.def.id==='forest'&&!dungeonClearCount('forest')?'<p class="story-note">盾構えには火紋の剣の必殺が通る。拠点で盾守や革の胸当てを試すか、道具屋で傷薬を用意してみよう。</p>':'';
 const depthHint=g.end==='loss'&&run.depthRules?'<p class="story-note">'+(run.def.id==='cave'?'森で手に入れた巨樹の枝剣は、攻撃をまもると気力が多くたまる。鉄の鎧や傷薬も試してみよう。':'晶鳴の胴鎧で被ダメージを抑え、晶洞の穿槍の必殺で盾構えを貫ける。道中の補給も忘れずに。')+'</p>':'';
 return hint+depthHint+globalThis.kijinResultUI.actions(rows);
}

// Endless scores are isolated from campaign wins, drops, XP and inventory.
const endlessOpen=()=>Boolean(progress.best[FINAL_DUEL]);
function endlessTile(){
 const best=progress.endlessRecords[0]?.wins||0;
 return '<article class="dungeon-tile theme-endless"><div class="dungeon-heading"><h3>無限連戦</h3><strong>自己ベスト '+best+'体</strong></div>'+stageArt('endless')+'<p>倒れるまで終わらない、最後の腕試し。</p><button data-endless>無限連戦へ</button></article>';
}
function showEndless(){
 if(!endlessOpen())return;
 g=null;run=null;
 const records=progress.endlessRecords;
 const rankings=records.length?'<ol class="endless-ranks">'+records.map((x,i)=>'<li><span class="endless-rank" aria-label="'+(i+1)+'位">'+String(i+1).padStart(2,'0')+'</span><span>'+heroes[x.hero].name+'</span><strong>'+x.wins+' 体</strong></li>').join('')+'</ol>':'<p class="muted">まだ記録がない。最初の挑戦へ。</p>';
 root.innerHTML='<section class="card venue">'+venueHeader('無限連戦','dungeons')+'<p>HPと気力を引き継ぎ、戦闘不能まで戦う。5戦ごとにボスが現れ、先に進むほど敵が強くなる。</p><p class="muted">第11戦から「侵食」が始まる。深く進むほど回復効果が落ち、防げないダメージが増える。道具・戦利品・経験値はなし。途中で閉じても同じセーブ枠から再開できる。ランキングに載るのは敗北で終えた挑戦だけ。</p><div class="btnrow"><button data-endless-start>無限連戦に挑む</button><button data-dungeons>連戦の入口へ</button></div><h3>歴代ベスト 5</h3>'+rankings+'</section>';
 root.querySelector('[data-endless-start]')?.focus();
}
// Enemy HP keeps rising; eventually no loadout can one-shot a foe or heal through erosion.
const endlessPressure=round=>round<11?{heal:10,damage:0}:{heal:Math.max(0,9-Math.floor((round-11)*3/4)),damage:1+Math.floor((round-11)/4)};
function endlessPressureText(round){
 const rate=endlessPressure(round);
 return rate.damage?'<p class="endless-pressure">侵食：回復 <strong>'+rate.heal*10+'%</strong> ・ 非決着ターンにHP <strong>−'+rate.damage+'</strong></p>':'';
}
function endlessFoe(round,previous,previousBoss,rand=Math.random){
 const boss=round%5===0;
 const pool=allMonsters.filter(f=>f!==foes[ODD_DUEL]&&isBoss(f)===boss&&f!==(boss?previousBoss:previous));
 const f=pool[Math.floor(rand()*pool.length)];
 return {base:f,foe:endlessScaledFoe(f,round)};
}
function endlessScaledFoe(f,round){
 const boss=round%5===0;
 const hp=Math.max(f.hp,(boss?66+6*round:30+4*round));
 const jab=Math.max(f.jabBonus||0,3+Math.floor(round*.8)+(boss?2:0));
 const heavy=Math.max(f.heavyBonus||0,3+round+(boss?3:0));
 return {...f,hp,jabBonus:jab,heavyBonus:heavy,pressure:Math.min(f.pressure||8,8)};
}
function playEndless(player,state){
 const n=state.wins+1;
 const {base,foe}=endlessFoe(n,state.previous,state.previousBoss);
 state.previous=base;if(isBoss(base))state.previousBoss=base;state.foe=foe;
 g={...player,endless:state,e:-1,turn:0,foe:foe.hp,logs:[],end:null,turnDamage:null,chargeStreak:0,attackStreak:false,healRemainder:0,lastAction:null};
 startIntent(g);save();fight('attack');
}
function startEndless(){
 if(!endlessOpen())return;
 run=null;
 playEndless(fresh(0,progress.weapon,progress.armor,level(progress.xp),false,progress.hero,loadoutCards()),{wins:0});
}
function nextEndless(){
 if(g?.endless&&g.end==='win')playEndless(g,g.endless);
}
function finishEndless(state){
 const wins=state.endless.wins;
 if(!wins)return;
 state.newEndlessBest=wins>(progress.endlessRecords[0]?.wins||0);
 progress.endlessRecords=rankEndlessRecords([...progress.endlessRecords,{wins,hero:state.c}]);
}
function endlessResult(state){
 const wins=state.endless.wins,best=progress.endlessRecords[0]?.wins||0;
 return '<p class="gold" role="status">'+(state.newEndlessBest?'自己ベスト更新！ ・ ':'')+'撃破 '+wins+'体'+(state.end==='loss'?' ・ 自己ベスト '+best+'体':'')+'</p>'+
  '<div class="btnrow">'+(state.end==='win'?'<button data-endless-next>次の戦いへ</button><button data-suspend>中断してタイトルへ</button><button data-home>挑戦をやめる（記録なし）</button>':'<button data-endless>記録を見る</button><button data-endless-start>もう一度挑む</button>')+'</div>';
}

// Monsters/cards/materials use persistent IDs; append new rivals after existing records.
const PRE_RARE_TRAIL=19,PRE_RARE_ADDITIONS=10;
const allMonsters=[...foes.slice(0,CORE_DUELS),...wild,...trail.slice(0,PRE_RARE_TRAIL),...foes.slice(CORE_DUELS,5),...trail.slice(PRE_RARE_TRAIL),...foes.slice(5)];
const ODD_CATALOG_ID=32;
const bookMonsters=()=>allMonsters.slice(0,ODD_CATALOG_ID);
const cardSourceRows=[...lootData.rows,...dungeonData.additions.slice(0,PRE_RARE_ADDITIONS).map(row=>row[2]),
 ['霜面の欠片','start',2,'開始時の気力＋2'],
 ['蝕陽の徽章','def',2,'受けるダメージ−2'],
 ...dungeonData.additions.slice(PRE_RARE_ADDITIONS).map(row=>row[2]),
 ['鬼神の角片','spell'],
 ['奇人の仮面片','guardKi']
];
const cardRankNames={common:'コモン',uncommon:'アンコモン',rare:'レア',boss:'ボス',legend:'レジェンド'};
const cardEquipRanks=['legend','boss','rare','uncommon','common'];
const cardTierEffects={
 common:  {rareFind:10,atk:1,spell:1,hp:3,start:1,def:1,risk:1,guard:1,heal:1,reward:1,guardKi:1},
 uncommon:{rareFind:12,atk:2,spell:2,hp:4,start:1,def:1,risk:2,guard:2,heal:2,reward:1,guardKi:1},
 rare:    {rareFind:14,atk:3,spell:3,hp:5,start:2,def:1,risk:2,guard:2,heal:3,reward:2,guardKi:1},
 boss:    {rareFind:16,atk:4,spell:4,hp:6,start:3,def:2,risk:3,guard:3,heal:4,reward:3,guardKi:2},
 legend:  {rareFind:18,atk:5,spell:5,hp:8,start:4,def:3,risk:4,guard:4,heal:5,reward:4,guardKi:3}
};
const cardEffectsText={atk:'通常攻撃＋',spell:'必殺ダメージ＋',hp:'最大HP＋',start:'開始時の気力＋',def:'受けるダメージ−',
 risk:'ため中の追加ダメージ−',guard:'まもり時の被ダメージ−',heal:'必殺時のHP回復＋',reward:'勝利時の経験値＋',wallCharge:'敵の盾構えに「ため」を合わせると気力＋',guardKi:'まもりで気力＋',rareFind:'レア遭遇率＋'};
const customCardEffects=new Set([foes[3],trail[4]]);
const cardRows=cardSourceRows.map(([material,stat,sourceValue,, ...drops],i)=>{
 // Named card variants use their explicit source value rather than the rank default.
 const value=customCardEffects.has(allMonsters[i])?sourceValue:cardTierEffects[allMonsters[i].rank][stat];
 return [material,stat,value,cardEffectsText[stat]+value+(stat==='rareFind'?'ポイント（遠征・乱入・連戦）':''),...drops];
});
for(const i of [2,6])delete trail[i].loot;
trail[7].loot='b3';
trail[17].loot='a4';
const materialRate=.8;
const percent=new Intl.NumberFormat('ja-JP',{style:'percent',maximumFractionDigits:2});
function cardDropRate(f){
 if(isLegend(f))return .0075;
 if(isBoss(f))return .01;
 if(isRare(f))return .013;
 const zone=dungeonForEnemy(f)?.id||(wild.includes(f)||foes.indexOf(f)<2?'forest':'cave');
 const rates={common:{forest:.035,cave:.03,underworld:.025},uncommon:{forest:.023,cave:.02,underworld:.017}};
 return rates[f.rank][zone];
}

const forgeRecipes=[];
const forgePrices={b13:35,b14:65,b15:130,a5:18,a13:30,a14:60,a15:105};
const addedGear={b:[...lootData.b,...dungeonData.recipes.b],a:[...lootData.a,...dungeonData.recipes.a]};
Object.entries(addedGear).forEach(([type,rows])=>rows.forEach(([name,power,bonus,extra,recipe],j)=>{
 const i=j+5,id=type+i;
 if(type==='b')blades.push({name,attack:power,spell:bonus,cost:extra,drop:true,recipe,tip:'敵の盾が下がった手を狙おう。'});
 else armors.push({name,mp:1,flat:bonus,charge:extra,block:4,max:power,drop:true,recipe});
 if(recipe)forgeRecipes.push({id,recipe,price:forgePrices[id]??(type==='b'?12+power*9:12+power*6)});
}));
// A guaranteed first-win reward from the fourth duel; append without changing weapon IDs.
blades.push({name:'絶霜の剣',attack:5,spell:14,cost:3,interrupt:true,interruptFx:'frost',drop:true,tip:'必殺の気力消費は3。敵の大振りを止めよう。'});
// The rapier's damage is unchanged by a shield on normal attacks only.
blades.push({name:'穿盾の細剣',attack:2,spell:8,cost:3,attackPierce:true,drop:true,tip:'敵の盾構えにも、通常攻撃がそのまま通る。'});
forgeRecipes.push({id:'b17',recipe:[[11,3],[19,2]],price:48});
// Existing IDs are stable, so these effects apply to existing saves as well.
Object.assign(blades[3],{surge:{at:9,bonus:5},tip:'気力9以上からの必殺は過充電で＋5。消費は5のまま。'});
Object.assign(blades[5],{afterCharge:1,tip:'ための直後、盾を構えていない敵への通常攻撃＋1。'});
Object.assign(blades[13],{attack:3,spell:11,guardKi:1,tip:'敵の攻撃をまもると気力＋1。'});
Object.assign(armors[13],{chargeWallHeal:1});
Object.assign(blades[6],{attackKi:1,tip:'攻撃が盾に当たらなければ気力＋1。'});
Object.assign(blades[7],{riposte:3,tip:'敵の攻撃に「まもり」を合わせると3ダメージで反撃。'});
Object.assign(blades[8],{chip:4,tip:'敵の盾構えには通常攻撃で5ダメージ。'});
Object.assign(blades[9],{guardKi:2,tip:'敵の攻撃に「まもり」を合わせると気力＋2。'});
Object.assign(blades[10],{drain:true,tip:'必殺で敵から奪ったHPの半分を回復（端数切り捨て）。'});
Object.assign(blades[14],{attack:5,spell:14,pierce:true,tip:'盾構えにも必殺がそのまま通る。'});
Object.assign(blades[15],{cost:8,spell:23,pierce:true,tip:'気力8を消費する大技。盾構えにも必殺がそのまま通る。'});
Object.assign(armors[5],{regen:1});
Object.assign(armors[15],{regen:2,flat:0});
for(const [id,armor,recipe,price] of [
 ['a16',{name:'返し棘の外套',mp:1,flat:0,charge:3,block:4,max:3,riposte:2},[[10,2],[8,2]],28],
 ['a17',{name:'晶鳴の胴鎧',mp:1,flat:3,charge:3,block:4,max:5,guardKi:1},[[18,2],[11,2]],42]
]){
 armors.push({...armor,recipe,drop:true});
 forgeRecipes.push({id,recipe,price});
}
blades.push({name:'鬼神の封剣',attack:4,spell:12,cost:3,godReward:true,cardRate:4});
armors.push({name:'鬼神の封鎧',mp:2,flat:2,charge:2,block:4,max:5,godReward:true,cardRate:4});
// Light armor keeps its utility; heavy armor trades portability for mitigation.
for(const [i,flat] of [[4,3],[8,2],[10,4],[12,2],[14,3]])armors[i].flat=flat;
// Existing equipment keeps its IDs and original drop routes.
for(const [id,effect,recipe,price] of [
 ['b11',{attackChain:3},[[1,3],[2,2]],40],
 ['b12',{finisher:5},[[7,2],[29,2]],80],
 ['a4',{lastStand:2},[[21,4],[22,3],[30,1]],58],
 ['a12',{wallGuardKi:2},[[27,3],[28,2]],90]
]){
 Object.assign(itemFor(id),effect,{recipe});
 forgeRecipes.push({id,recipe,price});
}
// New shop equipment is appended so existing equipment IDs stay stable.
blades.push(
 {name:'風渡りの刃',attack:3,spell:10,cost:3,afterCharge:3,drop:true},
 {name:'晶砕きの槌',attack:3,spell:12,cost:4,chip:7,drop:true},
 {name:'旅人の剣',spell:7,cost:3,tip:'飾り気のない、旅立ちの剣。'}
);
armors.push(
 {name:'風旅の軽衣',mp:1,flat:1,charge:2,block:4,max:4,chargeWallHeal:3,drop:true},
 {name:'星鉄の胸甲',mp:1,flat:2,charge:4,block:4,max:5,guardHeal:2,drop:true}
);
// Give authored equipment one primary path. Keep stable IDs and all existing ownership.
const dedicatedRewardGear=new Set(Object.values(dungeonRewards).flat());
const dedicatedDropGear=new Set(['b9','b11','b12','a4','a12','a14']);
const dedicatedShopGear=new Set(['a3']);
for(let j=forgeRecipes.length-1;j>=0;j--){
 const id=forgeRecipes[j].id;
 if(dedicatedRewardGear.has(id)||dedicatedDropGear.has(id)||dedicatedShopGear.has(id)){
  delete itemFor(id).recipe;forgeRecipes.splice(j,1);
 }
}
blades.push({name:'奇人の残響刀',attack:9,spell:21,cost:4,afterSpell:4,drop:true,completeBlade:true,tip:'必殺の直後に通常攻撃を重ねると残響が走る。'});
armors.push({name:'奇人の面影衣',mp:2,flat:2,charge:2,block:4,max:6,wallGuardHeal:2,drop:true});
for(const [id,recipe,price] of [
 ['b22',[[ODD_CATALOG_ID,10],[31,3],[16,4]],1200],
 ['a21',[[ODD_CATALOG_ID,12],[31,3],[26,4]],1500]
]){
 itemFor(id).recipe=recipe;
 forgeRecipes.push({id,recipe,price,odd:true});
}
// The original Gatekeeper Armor sets the reference angle; all other portraits match it.
const LEFT_FACING_ARMOR=new Set([12]);
const REDRAWN_ARMOR=new Set([0,1,2,3,4,5,6,7,8,9,10,11,13,14,15,18]);
function breakthroughMark(){return '<span class="break-medal" role="img" aria-label="限界突破済み"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2 22 12 12 22 2 12Z" fill="#472827" stroke="#ffdb8c" stroke-width="1.6"/><path d="m12 4 2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#ffe2a0"/><path d="m12 8 4 4-4 4-4-4z" fill="#ff9c6b"/></svg></span>'}
function gearImagePath(type,i){
 const suffix=type==='a'&&REDRAWN_ARMOR.has(i)?'?v=31':'';
 if(type==='b'&&i===STARTER_BLADE)return 'assets/weapons/traveler-sword.webp';
 if(i<5)return spriteData.gear[i+(type==='a'?5:0)]+suffix;
 if(type==='a'&&(i===16||i===17))return 'assets/forge/a'+i+'-angled.webp';
 return 'assets/forge/'+type+i+'.webp'+suffix;
}
function gearArt(type,i,extra=''){
 const cls=(extra+(type==='a'&&LEFT_FACING_ARMOR.has(i)?' armor-face-right':'')+(type==='b'&&breakBonus(i)?' break-weapon-art':'')+(hasGodEngraving(type+i)?' god-engraved':'')).trim();
 return '<img alt="" class="'+cls+'" src="'+gearImagePath(type,i)+'">';
}
function gearFigure(type,i,name){return '<figure class="sprite-card">'+gearArt(type,i,'is-gear')+'<figcaption>'+name+'</figcaption></figure>'}
function cardName(i){return allMonsters[i].name+'のカード'}
function cardSlots(){return Number.isInteger(progress.openedCardSlots)?Math.min(3,Math.max(0,progress.openedCardSlots)):0}
function cardOwned(i){return Number.isInteger(i)&&Boolean(allMonsters[i])&&(progress.cards[i]||0)>0}
function loadoutCards(){return validCardEquipment(progress.cardEquip,cardSlots(),progress.cards).filter(i=>i>=0)}
function canEquipCard(slot,i){
 if(!cardOwned(i))return false;
 return !validCardEquipment(progress.cardEquip,cardSlots(),progress.cards).some((id,j)=>id===i&&slot!==j);
}
function cardBoost(ids=[]){const x={};for(const i of new Set(ids)){const [,stat,value]=cardRows[i];x[stat]=(x[stat]||0)+value}return x}
function setCard(slot,i){
 if(!Number.isInteger(slot)||slot<0||slot>=cardSlots()||(i!==-1&&!canEquipCard(slot,i)))return false;
 progress.cardEquip[slot]=i;save();return true;
}
function cardsHome(){
 if(!ownedCardCount())return '';
 const opened=cardSlots(),equipped=loadoutCards();
 return '<section class="card-slots"><div class="card-slots-head"><h3>カード装備 <small>'+equipped.length+' / '+opened+' 装備</small></h3>'+
  (opened<3?'<button type="button" data-loadout-forge>枠を増やす</button>':'')+'</div>'+
  '<div class="card-altar" aria-label="カード装備枠">'+Array.from({length:3},(_,i)=>{
   const key='c'+i,open=i<opened,id=open?equipCurrent(key):-1,name=!open?'未解放':id>=0?cardName(id):'空き';
   const inner='<span class="altar-art">'+(id>=0?sealedCardArt(id,'altar-card'):cardSlotSigil(open?'empty':'locked'))+
    '</span><span class="altar-name gear-plaque '+(id>=0?'seal-'+cardSealTone(allMonsters[id]):'')+'">'+(id>=0?name.replace(/のカード$/,''):name)+'</span>';
   return open?'<button type="button" data-equip-open="'+key+'" aria-haspopup="dialog" aria-label="カード '+(i+1)+' を変更：'+name+'" class="altar-tile '+(id>=0?'is-filled':'is-empty')+'">'+inner+'</button>':
    '<div class="altar-tile is-locked">'+inner+'</div>';
  }).join('')+'</div></section>';
}
function cardRateMultiplier(state){return (blades[state.b]?.cardRate||1)*(armors[state.a]?.cardRate||1)}
function monsterDropTable(f,multiplier=1){
 const i=allMonsters.indexOf(f),row=cardRows[i];
 return [
 {kind:'material',key:i,name:row[0],rate:materialRate},
 ...(f.loot&&!dedicatedShopGear.has(f.loot)?[{kind:'gear',key:f.loot,name:itemFor(f.loot).name,rate:f.lootRate??(isRare(f)?.7:isBoss(f)?.5:.25)}]:[]),
 ...(row[4]&&!dedicatedShopGear.has(row[4])?[{kind:'gear',key:row[4],name:itemFor(row[4]).name,rate:row[5],locked:row[4]==='b12'&&!dungeonClearCount('cave')}]:[]),
 {kind:'card',key:i,name:cardName(i),rate:Math.min(1,cardDropRate(f)*multiplier)}
 ];
}
function gearSalvage(id){
 const gear=itemFor(id);
 const value=forgeRecipes.find(e=>e.id===id)?.price??goods.find(e=>e.gear&&e.id===id)?.price??
  (id[0]==='b'?24+9*(gear.attack||0):24+6*gear.max+6*gear.flat);
 return Math.max(5,Math.floor(value/3));
}
function collectMonsterDrops(f,rand=Math.random,state={b:progress.weapon,a:progress.armor}){
 const items=[];
 for(const item of monsterDropTable(f,cardRateMultiplier(state))){
  const {kind,key}=item;
  const marked=kind==='material'&&progress.materialTarget===key&&!state.endless;
  if(kind==='card'&&!ownedCardCount())continue;
  if(item.locked||rand()>=(marked?1:item.rate))continue;
  const qty=marked?2:1;
  if(kind==='material')progress.materials[key]=Math.min(1000000000,(progress.materials[key]||0)+qty);
  if(marked)progress.materialTarget=null;
  const duplicate=kind==='gear'?Boolean(progress.loot[key]):kind==='card'&&cardOwned(key);
  const shards=kind==='card'&&duplicate?1:0;
  if(shards)progress.cardShards=Math.min(1000000000,progress.cardShards+shards);
  if(kind==='card')progress.cards[key]=1;
  if(kind==='gear')progress.loot[key]=true;
  const record=kind+':'+key;progress.dropSeen[record]=true;
  items.push({...item,qty,marked,duplicate,shards,salvage:duplicate&&kind==='gear'?gearSalvage(key):0});
 }
 return items;
}
function dropWasSeen(item){
 return Boolean(progress.dropSeen[item.kind+':'+item.key]||(item.kind==='card'&&cardOwned(item.key))||
 (item.kind==='gear'&&progress.loot[item.key]&&!itemFor(item.key).recipe));
}
function dropDetails(f){
 return f?'<div class="drop-panel"><h3>ドロップアイテム</h3><ul>' +monsterDropTable(f,cardRateMultiplier({b:progress.weapon,a:progress.armor})).map(item=>'<li><span>'+item.name+'</span> <small>'+({material:'素材',gear:'装備',card:'カード'}[item.kind])+' ・ '+(item.locked?'洞窟クリア後に解放':item.kind==='card'&&!ownedCardCount()?'森の初クリア後、工房で解放':percent.format(item.rate))+' ・ '+(dropWasSeen(item)?'入手済み':'未入手')+'</small></li>').join('')+'</ul></div>':'';
}
// The categories follow stable material/drop IDs, not display names.
const materialArtKinds=Object.freeze([
 'metal','bone','metal','plant','fur','bone','stone','dust','slime','fur','plant',
 'shell','fur','bone','fur','crystal','crystal','plant','crystal','metal','shell','bone',
 'bone','ember','bone','coin','bone','shell','coin','stone','ember','bone','shell'
]);
function materialRewardArt(key){
 const kind=materialArtKinds[key]||'stone';
 return '<img class="battle-loot-material" src="assets/materials/'+kind+'.svg" alt="" width="34" height="34">';
}
function dropResult(state=g){
 if(!state)return '';
 const gear=[...blades.map((entry,i)=>[entry.name,'b'+i]),...armors.map((entry,i)=>[entry.name,'a'+i])];
 const rewards=typeof state.gearReward==='string'?state.gearReward.split('・').map(name=>({kind:'gear',name,key:gear.find(x=>x[0]===name)?.[1],clearReward:true})):[];
 const items=[...rewards,...(state.drops||[])];
 if(!items.length)return '';
 return '<section class="drop-panel battle-loot" aria-label="戦利品"><h3>戦利品</h3><ul>'+items.map(x=>{
  if(x.kind==='slotKey')return keyDropResult(x);
  const image=x.kind==='card'&&allMonsters[x.key]?sealedCardArt(x.key,'battle-loot-card'):
   x.kind==='gear'&&typeof x.key==='string'&&/^[ab]\d+$/.test(x.key)&&itemFor(x.key)?gearArt(x.key[0],Number(x.key.slice(1)),'battle-loot-gear'):materialRewardArt(x.key);
  const note=x.clearReward?'攻略報酬':x.shards?'重複：カードの欠片 ＋'+x.shards:x.duplicate?'重複：'+x.salvage+' G に換金':x.kind==='gear'?'装備':x.kind==='card'?'カード':'素材'+(x.marked?' ・ 素材の目印':'');
  return '<li><span class="battle-loot-art" aria-hidden="true">'+image+'</span><span class="battle-loot-label"><strong>'+x.name+(x.kind==='material'?' ×'+(x.qty||1):'')+'</strong><small>'+note+'</small></span></li>';
 }).join('')+'</ul></section>';
}
function hasForgeMaterials(entry){return entry.recipe.every(([i,n])=>(progress.materials[i]||0)>=n)}
const forgeRecipeVisible=entry=>Boolean(entry&&(!entry.odd||progress.best[ODD_DUEL]||progress.loot[entry.id]));
function canForge(entry){return Boolean(forgeRecipeVisible(entry)&&!progress.loot[entry.id]&&progress.gold>=entry.price&&hasForgeMaterials(entry))}
function forge(id){
 const entry=forgeRecipes.find(x=>x.id===id);
 if(!canForge(entry))return false;
 for(const [i,n] of entry.recipe)progress.materials[i]-=n;
 progress.gold-=entry.price;
 progress.loot[id]=true;save();return true;
}
const slotUnlocks=[{price:150},{keySlot:2},{keySlot:3}];
function ownedCardCount(){return allMonsters.filter((_,i)=>cardOwned(i)).length}
function slotRequirements(cost){
 if(cost.price)return [['所持金（G）',progress.gold,cost.price]];
 const group=globalThis.kijinSlotKeys.config[cost.keySlot];
 return [[group.label,globalThis.kijinSlotKeys.count(progress,cost.keySlot),group.keys.length]];
}
function canOpenSlot(){
 const cost=slotUnlocks[cardSlots()];
 return Boolean(ownedCardCount()>0&&cost&&(cost.price?progress.gold>=cost.price:globalThis.kijinSlotKeys.ready(progress,cost.keySlot)));
}
function openSlot(){
 if(!canOpenSlot())return false;
 const cost=slotUnlocks[cardSlots()];
 if(cost.price)progress.gold-=cost.price;
 else if(!globalThis.kijinSlotKeys.consume(progress,cost.keySlot))return false;
 progress.openedCardSlots=cardSlots()+1;save();return true;
}
function keyDropResult(drop){
 const name=drop.name.replace('硝石','晶石');
 const id=drop.keyId??Object.values(globalThis.kijinSlotKeys.config).flatMap(g=>g.keys).find(k=>k.name===name)?.id;
 return '<li class="gold slot-key-drop">'+slotKeyIcon(id)+'<span><strong>'+name+'</strong><small>カード枠の鍵 ・ 工房 → カード枠</small></span></li>';
}
function extraSlotKeys(current){
 const state=globalThis.kijinSlotKeys.normalize(progress.slotKeys,cardSlots());
 const keys=Object.entries(globalThis.kijinSlotKeys.config).flatMap(([slot,group])=>Number(slot)===current?[]:group.keys.filter(key=>state.held[key.id]));
 return keys.length?'<section class="slot-key-stock"><h4>持っている鍵</h4><ul class="slot-forge-checks slot-key-list">'+keys.map(key=>'<li class="key-owned">'+slotKeyIcon(key.id)+'<span>'+key.name+'</span><strong>入手済み</strong></li>').join('')+'</ul></section>':'';
}
function slotKeyIcon(id){
 const known=[7,12,8,17,18].includes(id);
 return '<img alt="" class="slot-key-icon'+(known?'':' is-mystery')+'" width="44" height="44" src="assets/keys/'+(known?id:7)+'.webp">';
}
function slotForgeArt(){
 return '<ol class="slot-forge-grid" aria-label="カード装備枠">'+slotUnlocks.map((_,index)=>{
  const opened=index<cardSlots(),next=index===cardSlots(),state=opened?'解放済み':next?'次に解放':'未解放';
  return '<li class="slot-forge-tile '+(opened?'is-open':next?'is-next':'is-locked')+'"'+(next?' aria-current="step"':'')+'>'+
   '<div class="slot-forge-art">'+cardSlotSigil(opened?'open':'locked')+'</div><strong>第'+(index+1)+'枠</strong><small>'+state+'</small></li>';
 }).join('')+'</ol>';
}
function cardSlotSigil(state){
 return '<svg class="slot-sigil" viewBox="0 0 64 80" aria-hidden="true" focusable="false">'+
 '<rect x="7" y="4" width="50" height="72" rx="8" fill="none" stroke="currentColor" stroke-width="1.5"/>'+
 '<path d="M21 10h22l8 8v44l-8 8H21l-8-8V18Z" fill="currentColor" fill-opacity=".08" stroke="currentColor" stroke-opacity=".55"/>'+
 '<path d="M32 17 47 40 32 63 17 40Z" fill="none" stroke="currentColor" stroke-opacity=".48"/>'+
 '<circle cx="32" cy="40" r="12" fill="currentColor" fill-opacity=".18"/>'+
 (state==='open'?'<path d="m25 40 5 5 10-11" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3"/>':
 state==='locked'?'<rect x="25" y="38" width="14" height="10" rx="2" fill="currentColor"/><path d="M28 38v-4a4 4 0 0 1 8 0v4" fill="none" stroke="currentColor" stroke-width="2"/>':
 '<path d="M26 40h12m-6-6v12" stroke="currentColor" stroke-opacity=".84" stroke-linecap="round" stroke-width="1.6"/>')+'</svg>';
}
function slotsForge(){
 if(!ownedCardCount())return '';
 const i=cardSlots(),cost=slotUnlocks[i];
 const head='<section class="slot-forge"><h3>カード枠の拡張 <small>'+i+' / 3 枠解放</small></h3>'+slotForgeArt()+extraSlotKeys(cost?.keySlot);
 if(!cost)return head+'<p class="gold">すべての枠を解放済み。</p></section>';
 const [label,cur,need]=slotRequirements(cost)[0];
 const end='<button type="button" data-slot-expand '+(canOpenSlot()?'':'disabled')+'>'+(cost.price?'150 Gで解放':'鍵を使って解放')+'</button></div></section>';
 const intro=head+'<div class="slot-forge-terms"><h4>第'+(i+1)+'枠を開ける</h4>';
 if(cost.price)return intro+'<div class="slot-forge-price"><span>費用 <strong>'+need+' G</strong></span><small'+(cur<need?' class="gold"':'')+'>所持 '+goldText()+(cur<need?' ・ 資金不足':'')+'</small></div>'+end;
 const group=globalThis.kijinSlotKeys.config[cost.keySlot], state=globalThis.kijinSlotKeys.normalize(progress.slotKeys,cardSlots());
 return intro+'<p class="gold slot-key-count">'+label+' <strong>'+cur+' / '+need+'</strong></p>'+
 '<ul class="slot-forge-checks slot-key-list" aria-label="鍵の入手状況">'+group.keys.map(key=>{
  const got=state.held[key.id]===true,known=got||progress.trailSeen[key.id]||progress.trailWins[key.id];
  return '<li class="'+(got?'key-owned':'')+'">'+slotKeyIcon(known?key.id:undefined)+'<span>'+(known?key.name:'未遭遇のボスが持つ鍵')+'</span><strong>'+(got?'入手済み':'未入手')+'</strong></li>';
 }).join('')+'</ul><p class="muted">'+(cost.keySlot===2?'洞窟のボスがそれぞれ持つ。冥界クリア後は討伐遠征でも狙える。':'冥界の10連戦の最奥で、3体のボスがそれぞれ持つ。')+
 '</p><small>鍵だけを使用。お金・カード・素材は減らない。</small>'+end;
}
function roomArt(id,cls){
 return '<img class="'+cls+'" src="assets/locations/'+id+'.webp" alt="" width="720" height="230">';
}
function lockGlyph(){
 return '<svg class="lock-glyph" viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" focusable="false"><rect x="5" y="10" width="14" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="15.5" r="1.4" fill="currentColor"/></svg>';
}
function roomButton(id,title,detail,action=id,locked=false){
 return '<button type="button" data-'+action+(locked?' class="room-locked"':'')+'>'+roomArt(id,'room-thumb')+
  (locked?'<span class="room-lock">'+lockGlyph()+'</span>':'')+'<span class="room-caption"><strong>'+title+'</strong><small>'+(locked?'未開放':detail)+'</small></span></button>';
}
const forgeTabs={b:'武器',a:'防具',supplies:'道具作成',engrave:'鬼神の刻印',slots:'カード枠',exchange:'カード交換',limit:'限界突破'};
const forgeTabOpen=tab=>tab==='slots'?Boolean(ownedCardCount()):tab==='exchange'?Boolean(ownedCardCount()||progress.cardShards):tab==='limit'?Boolean(progress.best[ODD_DUEL]):tab==='engrave'?Boolean(progress.best[FINAL_DUEL]):true;
let forgeTab='b';
function forgeFlags(entry){
 if(progress.loot[entry.id])return '入手済み';
 const gold=progress.gold>=entry.price,materials=hasForgeMaterials(entry);
 return gold?(materials?'作成可':'素材不足'):(materials?'資金不足':'資金・素材不足');
}
// Each upgraded weapon has consumed exactly one seal, including in existing saves.
const breakSealsEarned=p=>p.breakSeals+Object.values(p.breakthroughs).filter(v=>v===true).length;
const breakSealRate=earned=>Math.max(.01,2**(-earned));
function rollBreakSeal(state,rand=Math.random){
 const rate=breakSealRate(breakSealsEarned(progress));
 progress.oddWins=Math.min(1000000000,progress.oddWins+1);
 state.breakRoll=rate;state.breakAward=rate===1||rand()<rate;
 if(state.breakAward)progress.breakSeals=Math.min(1000000000,progress.breakSeals+1);
}
function breakAllowed(i){return i!==GOD_BLADE&&i!==ODD_BLADE}
function breakWeapon(i){
 if(!forgeTabOpen('limit')||!Number.isInteger(i)||!eligibleBlade(i)||!breakAllowed(i)||breakBonus(i)||!progress.breakSeals)return false;
 progress.breakthroughs[i]=true;progress.breakSeals--;save();return true;
}
function breakTileContent(i){
 const done=breakBonus(i);
 return '<span class="forge-break-art">'+gearArt('b',i,'forge-icon')+(done?breakthroughMark():'')+'</span>'+
  '<span class="forge-tile-text"><strong>'+blades[i].name+'</strong><small class="forge-break-status">'+(done?(!breakAllowed(i)?'旧仕様で突破済み':'突破済み'):!breakAllowed(i)?'限界突破不可':progress.breakSeals?'強化可能':'印が必要')+'</small></span>';
}
function breakList(){
 return '<p class="muted">対象の所持武器を各1回だけ強化。通常攻撃＋'+BREAK_ATTACK+'、必殺攻撃＋'+BREAK_SPELL+'。1本につき限界突破の印を1個使う。</p><p class="gold" data-break-stock>限界突破の印 '+progress.breakSeals+' 個</p><div class="forge-list">'+
 blades.map((_,i)=>eligibleBlade(i)?'<button class="forge-tile forge-break-tile'+(breakBonus(i)?' is-broken':'')+'" data-break-preview="'+i+'" aria-haspopup="dialog">'+breakTileContent(i)+'</button>':'').join('')+'</div>';
}
function showBreakDetail(i,notice=''){
 const dialog=root.querySelector('#forge-detail');
 if(!dialog||!forgeTabOpen('limit')||!eligibleBlade(i))return;
 const weapon=effectiveWeapon(i),done=breakBonus(i);
 dialog.innerHTML='<button type="button" data-forge-close aria-label="閉じる" autofocus>✕</button>'+gearArt('b',i,'catalog-large-art')+
 '<h3 id="forge-detail-title">'+weapon.name+'</h3>'+gearStats('b',weapon)+
 '<p class="gold" role="status">'+notice+'</p>'+(done?'<p>'+(!breakAllowed(i)?'旧仕様の強化は維持されます。':'限界突破済み')+'</p>':!breakAllowed(i)?(i===ODD_BLADE?'<p>奇人の残響刀は作成時点で完成品です。限界突破できません。</p>':'<p>鬼神の封剣は限界突破できません。工房の「鬼神の刻印」で強化できます。</p>'):'<p>通常攻撃 '+weaponAttack(weapon)+' → '+(weaponAttack(weapon)+BREAK_ATTACK)+'<br>必殺攻撃 '+weapon.spell+' → '+(weapon.spell+BREAK_SPELL)+'</p><button data-break-weapon="'+i+'" '+(progress.breakSeals?'':'disabled')+'>'+(progress.breakSeals?'印を1個使って限界突破':'限界突破の印が必要')+'</button>');
 if(!dialog.open)dialog.showModal();else dialog.querySelector('[data-forge-close]')?.focus({preventScroll:true});
}
const cardShardCosts={common:5,uncommon:8,rare:12,boss:18,legend:25};
const exchangeCardVisible=i=>Number.isInteger(i)&&Boolean(allMonsters[i])&&huntSeen(allMonsters[i]);
const exchangeCost=i=>cardShardCosts[allMonsters[i].rank];
const canExchangeCard=i=>forgeTabOpen('exchange')&&exchangeCardVisible(i)&&!cardOwned(i)&&progress.cardShards>=exchangeCost(i);
function exchangeCard(i){
 if(!canExchangeCard(i))return false;
 progress.cardShards-=exchangeCost(i);
 progress.cards[i]=1;save();return true;
}
const exchangeLabel=i=>cardOwned(i)?'✓ 入手済み':'欠片 '+exchangeCost(i)+'個';
function cardExchangeList(){
 const groups=Object.entries(cardRankNames).map(([rank,label])=>{
  const ids=allMonsters.flatMap((f,i)=>f.rank===rank&&exchangeCardVisible(i)?[i]:[]);
  if(!ids.length)return '';
  return '<h3 class="catalog-section">'+label+' <small>欠片 '+cardShardCosts[rank]+'個</small></h3><div class="forge-list">'+ids.map(i=>
   '<button type="button" class="forge-tile'+(cardOwned(i)?' is-owned':'')+'" data-card-exchange-preview="'+i+'" aria-haspopup="dialog">'+sealedCardArt(i,'forge-icon')+
   '<span class="forge-tile-text"><strong>'+cardName(i)+'</strong><small data-exchange-state class="'+(canExchangeCard(i)?'ready':'')+'">'+exchangeLabel(i)+'</small></span></button>').join('')+'</div>';
 }).join('');
 return '<p class="muted">重複カード1枚が欠片1個になる。遭遇済みの敵の未所持カードと交換できる。</p><p class="gold" data-shard-stock>カードの欠片 '+progress.cardShards+' 個</p>'+
  (groups||'<p class="muted">まだ遭遇した敵がいない。</p>');
}
function showCardExchange(i,notice=''){
 const box=root.querySelector('#forge-detail');
 if(!box||!forgeTabOpen('exchange')||!exchangeCardVisible(i))return;
 const owned=cardOwned(i),cost=exchangeCost(i);
 box.innerHTML='<button type="button" data-forge-close aria-label="閉じる" autofocus>✕</button>'+
 sealedCardArt(i,'catalog-large-art')+'<p class="kicker">'+cardRankNames[allMonsters[i].rank]+'</p><h3 id="forge-detail-title">'+cardName(i)+'</h3><p>'+cardRows[i][3]+'</p>'+
 '<p>カードの欠片：所持 '+progress.cardShards+'個'+(owned?'':' ／ 必要 '+cost+'個')+'</p><p class="gold" role="status">'+notice+'</p>'+
 (owned?'<p>入手済み</p>':'<button type="button" data-card-exchange="'+i+'" '+(canExchangeCard(i)?'':'disabled')+'>'+(canExchangeCard(i)?'欠片 '+cost+'個で交換':'欠片が足りない')+'</button>');
 if(!box.open)box.showModal();else box.querySelector('[data-forge-close]')?.focus({preventScroll:true});
}
function forgeList(){
 if(forgeTab==='exchange')return cardExchangeList();
 if(forgeTab==='slots')return slotsForge();
 if(forgeTab==='limit')return breakList();
 if(forgeTab==='supplies')return craftSupplyList();
 if(forgeTab==='engrave')return engravingList();
 return '<div class="forge-list">'+forgeRecipes.filter(e=>e.id.startsWith(forgeTab)&&forgeRecipeVisible(e)).map(e=>{
  const item=itemFor(e.id),status=forgeFlags(e),owned=Boolean(progress.loot[e.id]);
  return '<button type="button" class="forge-tile'+(owned?' is-owned':'')+'" data-forge-detail="'+e.id+'" aria-haspopup="dialog">'+
    gearArt(e.id[0],Number(e.id.slice(1)),'forge-icon')+
    '<span class="forge-tile-text"><strong>'+item.name+'</strong><span><small data-forge-price '+(owned?'hidden':'')+'>'+e.price+' G</small> <small data-forge-state class="'+(status==='作成可'?'ready':'')+'">'+(owned?'✓ ':'')+status+'</small></span></span></button>';
 }).join('')+'</div>';
}
const supplyRecipes={
 heal:{ranks:['common','uncommon'],qty:3},ki:{ranks:['common','uncommon'],qty:4},
 mark:{ranks:['common','uncommon'],qty:4},incense:{ranks:['uncommon','rare'],qty:3},talisman:{ranks:['rare'],qty:4}
};
const supplyFor=id=>Object.hasOwn(supplyRecipes,id)?goods.find(x=>x.id===id):null;
const supplyMaterialFits=(id,i)=>Boolean(supplyFor(id)&&Number.isInteger(i)&&allMonsters[i]&&supplyRecipes[id].ranks.includes(allMonsters[i].rank));
const supplyUnlocked=id=>Boolean(supplyFor(id)&&(id==='heal'||id==='ki'?dungeonClearCount('forest'):shopVisible(supplyFor(id))));
function canCraftSupply(id,i){
 const item=supplyFor(id);
 return Boolean(supplyUnlocked(id)&&supplyMaterialFits(id,i)&&shopOwned(item)<item.max&&(progress.materials[i]||0)>=supplyRecipes[id].qty);
}
function craftSupply(id,i){
 if(!canCraftSupply(id,i))return false;
 progress.materials[i]-=supplyRecipes[id].qty;
 progress.supplies[id]++;save();return true;
}
function supplyArt(id){return '<img class="supply-icon '+id+'" src="assets/items/'+id+'.svg" alt="" width="48" height="48">'}
function craftSupplyList(){
 return '<p class="muted">使う素材を1種類選んで作る。お金は不要。所持上限は道具屋と共通。</p><div class="forge-list">'+Object.keys(supplyRecipes).map(id=>{
  const item=supplyFor(id);
  return '<button type="button" class="forge-tile" data-supply-recipe="'+id+'" '+(supplyUnlocked(id)?'':'disabled')+'>'+supplyArt(id)+'<span class="forge-tile-text"><strong>'+item.name+'</strong><small>'+(supplyUnlocked(id)?'所持 '+shopOwned(item)+' / '+item.max:({heal:'森',ki:'森',mark:'森',incense:'洞窟',talisman:'冥界'}[id])+'クリアで解放')+'</small></span></button>';
 }).join('')+'</div>';
}
function showSupplyRecipe(id,notice=''){
 const box=root.querySelector('#forge-detail'),item=supplyFor(id);
 if(!box||!supplyUnlocked(id))return false;
 const recipe=supplyRecipes[id],choices=allMonsters.flatMap((_,i)=>supplyMaterialFits(id,i)&&(progress.materials[i]>0||huntSeen(allMonsters[i]))?[i]:[]);
 box.innerHTML='<button data-forge-close aria-label="閉じる" autofocus>✕</button>'+supplyArt(id)+'<h3 id="forge-detail-title">'+item.name+'</h3><p>'+supplyDescription(item)+'</p>'+
 '<p>'+recipe.ranks.map(rank=>cardRankNames[rank]).join('・')+'の素材1種類 × '+recipe.qty+'。所持 '+shopOwned(item)+' / '+item.max+'</p><p class="gold" role="status">'+notice+'</p>'+
 (choices.length?'<div class="stack">'+choices.map(i=>'<button type="button" class="challenge" data-craft-supply="'+id+'" data-craft-material="'+i+'" '+(canCraftSupply(id,i)?'':'disabled')+'><span>'+cardRows[i][0]+' × '+recipe.qty+' で作る</span><small>残り '+(progress.materials[i]||0)+'個</small></button>').join('')+'</div>':'<p class="muted">対象の素材がまだ見つかっていない。</p>');
 if(!box.open)box.showModal();else box.querySelector('[data-forge-close]')?.focus({preventScroll:true});
 return true;
}
const godMaterialId=31;
const godEngravingGear=['b18','a18'];
function hasGodEngraving(id){return progress.godEngravings?.[id]===true&&godEngravingGear.includes(id)}
function canEngraveGodGear(id){return forgeTabOpen('engrave')&&godEngravingGear.includes(id)&&!hasGodEngraving(id)&&(progress.materials[godMaterialId]||0)>=3}
function engraveGodGear(id){
 if(!canEngraveGodGear(id))return false;
 progress.materials[godMaterialId]-=3;progress.godEngravings??={};progress.godEngravings[id]=true;save();return true;
}
function engravingList(){
 return '<p class="muted">鬼神の角片を装備1つにつき3個使用。戦闘で刻印が発光し、封剣は攻撃も強くなる。封鎧は見た目のみ。</p><div class="forge-list">'+godEngravingGear.map(id=>
  '<button type="button" class="forge-tile" data-engrave-preview="'+id+'">'+gearArt(id[0],18,'forge-icon')+'<span class="forge-tile-text"><strong>'+itemFor(id).name+'</strong><small>'+(hasGodEngraving(id)?'刻印済み':'鬼神の角片 × 3')+'</small></span></button>').join('')+'</div>';
}
function showEngraving(id,notice=''){
 const box=root.querySelector('#forge-detail');
 if(!box||!forgeTabOpen('engrave')||!godEngravingGear.includes(id))return false;
 const done=hasGodEngraving(id),isSword=id==='b18';
 const perk=!isSword?'性能は変わらない。':breakBonus(GOD_BLADE)?'旧仕様の限界突破済みのため、刻印による攻撃強化は重複しない。':'通常攻撃＋'+GOD_ENGRAVE_ATTACK+'、必殺攻撃＋'+GOD_ENGRAVE_SPELL+'。';
 box.innerHTML='<button data-forge-close aria-label="閉じる" autofocus>✕</button>'+gearArt(id[0],18,'catalog-large-art')+'<h3 id="forge-detail-title">'+itemFor(id).name+'：鬼神の刻印</h3>'+
 '<p>'+(id[0]==='b'?'こうげき・必殺':'まもり')+'のとき、鬼神の刻印が発光する。'+perk+'</p>'+(isSword?gearStats('b',effectiveWeapon(GOD_BLADE)):'')+'<p>鬼神の角片 '+(progress.materials[godMaterialId]||0)+' / 3</p><p class="gold" role="status">'+notice+'</p>'+
 '<button data-engrave-gear="'+id+'" '+(canEngraveGodGear(id)?'':'disabled')+'>'+(done?'刻印済み':'角片を3個使って刻印')+'</button>';
 if(!box.open)box.showModal();else box.querySelector('[data-forge-close]')?.focus({preventScroll:true});
 return true;
}
function dropLocation(f){
 const room=dungeonForEnemy(f);
 return room?room.name+'・'+(isBoss(f)?'最奥のボス':isRare(f)?'レア遭遇':'道中'):wild.includes(f)?'遠征・探索':'闘技場';
}
function sourceEnemy(f){return huntSeen(f)?f.name:'未遭遇の敵'}
function materialSource(i,n=null){
 const f=allMonsters[i],name=cardRows[i][0],qty=progress.materials[i]||0;
 return '<details class="game-explain material-source"><summary>'+name+(n===null?' ×'+qty:' '+qty+' / '+n)+'</summary>'+
 '<p>入手：'+dropLocation(f)+' ／ '+sourceEnemy(f)+'</p>'+
 (huntSeen(f)&&canHunt(i)?'<small>冥界クリア後の「指名遠征」で狙える。</small>':'')+'</details>';
}
function gearSources(type,i){
 const id=type+i,item=itemFor(id),rows=[];
 if(id==='b'+STARTER_BLADE||id==='a0')rows.push('初期装備');
 else if(id==='b0')rows.push('闘技場・第一試合の初勝利');
 else if(id==='b1'||id==='b2')rows.push((id==='b1'?'森':'洞窟')+'のクリアで解放');
 else if(id==='b16')rows.push('闘技場・第四試合の初勝利');
 else if(item.godReward)rows.push('闘技場・最終試合の初勝利');
 else if(type==='a'&&!item.drop&&item.level)rows.push('Lv.'+item.level+(i===2?' ＋ 森クリア':'')+'で解放');
 for(const [zone,keys] of Object.entries(dungeonRewards))if(keys.includes(id))rows.push(dungeonById[zone].name+'の初クリア');
 if(forgeRecipes.some(r=>r.id===id))rows.push('工房で作成');
 const shop=goods.find(q=>q.gear&&q.id===id);
 if(shop){const zone=shop.trailUnlock||(shop.cave?'cave':null);rows.push('道具屋で購入'+(zone?'（'+dungeonById[zone].name+'クリア後）':''));}
 for(const f of allMonsters){
  if(f===foes[ODD_DUEL]&&!huntSeen(f))continue;
  const route=monsterDropTable(f).find(x=>x.kind==='gear'&&x.key===id);
  if(route)rows.push('ドロップ：'+dropLocation(f)+' ／ '+sourceEnemy(f)+(route.locked?'（洞窟クリア後）':''));
 }
 return rows.length?'<details class="game-explain"><summary>入手先</summary><ul>'+[...new Set(rows)].map(row=>'<li>'+row+'</li>').join('')+'</ul></details>':'';
}
function materialList(){
 return cardRows.map(([name],i)=>{
  if(i===ODD_CATALOG_ID&&!progress.duelSeen[ODD_DUEL]&&!progress.best[ODD_DUEL])return '';
  const uses=forgeRecipes.filter(entry=>forgeRecipeVisible(entry)&&entry.recipe.some(([material])=>material===i)).map(entry=>itemFor(entry.id).name);
  const consumables=Object.keys(supplyRecipes).filter(id=>supplyUnlocked(id)&&supplyMaterialFits(id,i)).map(id=>supplyFor(id).name);
  if(i===godMaterialId&&forgeTabOpen('engrave'))uses.push('鬼神の刻印');
  return '<li>'+materialSource(i)+'<small class="material-use">'+([...uses,...consumables].join('・')||'現在使えるレシピなし')+'</small></li>';
 }).join('');
}
function showForge(fromLoadout=false){
 if(!forgeTabOpen(forgeTab))forgeTab='b';
 root.innerHTML='<section class="card forge"><div class="catalog-top">'+(fromLoadout?'<button data-loadout-open>← 装備</button>':'<button data-home>← 拠点</button>')+'<h2>工房</h2><span class="purse">'+goldText()+'</span></div>'+merchantWelcome('forge','素材があるなら見せてみな。何が作れるか、見てやる。')+
  '<nav class="forge-tabs" aria-label="工房のカテゴリ">'+Object.entries(forgeTabs).filter(([key])=>forgeTabOpen(key)).map(([key,label])=>
   '<button type="button" data-forge-tab="'+key+'" aria-pressed="'+(forgeTab===key)+'">'+label+'</button>'
  ).join('')+'</nav><details class="forge-materials" '+(forgeTab==='exchange'?'hidden':'')+'><summary>素材袋</summary><ul class="material-bag">'+materialList()+'</ul></details>'+
  '<div id="forge-pane">'+forgeList()+'</div>'+transactionStatus()+'<dialog id="forge-detail" class="catalog-detail forge-detail" aria-labelledby="forge-detail-title"></dialog></section>';
 root.querySelector('[data-home],[data-loadout-open]')?.focus({preventScroll:true});
 root.querySelector('.forge')?.scrollIntoView({block:'start'});
}
function switchForge(tab){
 if(!Object.hasOwn(forgeTabs,tab)||!forgeTabOpen(tab)||tab===forgeTab)return;
 const pane=root.querySelector('#forge-pane');if(!pane)return;
 forgeTab=tab;
 const bag=root.querySelector('.forge-materials');if(bag)bag.hidden=tab==='exchange';
 root.querySelectorAll('[data-forge-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.forgeTab===tab)));
 pane.innerHTML=forgeList();
}
function refreshForge(){
 const pane=root.querySelector('#forge-pane'),purse=root.querySelector('.forge .purse'),materials=root.querySelector('.forge .material-bag');
 if(purse)purse.innerHTML=goldText();
 if(materials)materials.innerHTML=materialList();
 if(!pane)return;
 if(forgeTab==='exchange'){
  pane.querySelector('[data-shard-stock]').textContent='カードの欠片 '+progress.cardShards+' 個';
  for(const b of pane.querySelectorAll('[data-card-exchange-preview]')){
   const i=Number(b.dataset.cardExchangePreview),label=b.querySelector('[data-exchange-state]');
   b.classList.toggle('is-owned',cardOwned(i));label.textContent=exchangeLabel(i);label.classList.toggle('ready',canExchangeCard(i));
  }
  return;
 }
 if(['supplies','engrave'].includes(forgeTab)){pane.innerHTML=forgeList();return}
 if(forgeTab==='slots'||forgeTab==='limit'){
  if(forgeTab==='limit'){
   pane.querySelector('[data-break-stock]').textContent='限界突破の印 '+progress.breakSeals+' 個';
   for(const b of pane.querySelectorAll('[data-break-preview]')){
    const i=Number(b.dataset.breakPreview);b.classList.toggle('is-broken',Boolean(breakBonus(i)));b.innerHTML=breakTileContent(i);
   }
  }
  else pane.innerHTML=forgeList();return
 }
 pane.querySelectorAll('[data-forge-detail]').forEach(button=>{
  const status=forgeFlags(forgeRecipes.find(e=>e.id===button.dataset.forgeDetail)),label=button.querySelector('[data-forge-state]');
  const owned=Boolean(progress.loot[button.dataset.forgeDetail]);
  button.classList.toggle('is-owned',owned);button.querySelector('[data-forge-price]').hidden=owned;
  label.textContent=(owned?'✓ ':'')+status;label.classList.toggle('ready',status==='作成可');
 });
}
function showForgeDetail(id,notice=''){
 const entry=forgeRecipes.find(x=>x.id===id),dialog=root.querySelector('#forge-detail');
 if(!forgeRecipeVisible(entry)||!dialog)return;
 const {recipe,price}=entry,item=itemFor(id),made=progress.loot[id];
 dialog.innerHTML='<button type="button" data-forge-close aria-label="閉じる" autofocus>✕</button>'+
 gearArt(id[0],Number(id.slice(1)),'catalog-large-art')+'<h3 id="forge-detail-title">'+item.name+'</h3>'+gearStats(id[0],id[0]==='b'?effectiveWeapon(Number(id.slice(1))):item)+(id[0]==='a'?armorHelp(item):'')+
 '<ul aria-label="必要素材">'+recipe.map(([i,n])=>'<li>'+materialSource(i,n)+'</li>').join('')+'</ul>'+
 '<p>'+price+' G ・ 所持 '+goldText()+'</p><p class="gold" role="status">'+notice+'</p>'+
 '<button type="button" data-forge-craft="'+id+'" '+(canForge(entry)?'':'disabled')+'>'+(made?'作成済み':price+' G で作る')+'</button>';
 if(!dialog.open)dialog.showModal();
 else dialog.querySelector('[data-forge-close]')?.focus({preventScroll:true});
}

const cardRankMarks={common:'●',uncommon:'■',rare:'◆',boss:'★',legend:'✦'};
// Focal point (x, y) and scale for each square enemy sprite; card framing never changes battle art.
const cardPortraits={"armored-beetle":[43,46,165],"ash-guard":[52,24,205],"bone-crown-dragon":[26,32,186],"bone-raven":[32,55,168],"crystal-bat":[39,60,160],"crystal-centipede":[37,55,170],"eclipse-champion":[54,29,226],"ferryman":[55,23,215],"forest-veteran":[50,30,195],"frost-mask":[53,24,216],"gate-golem":[50,36,187],"ghost-fox":[34,57,170],"golden-shadow":[35,50,175],"grassland-charger":[38,53,169],"grave-hound":[27,56,190],"hollow-lantern":[50,46,164],"howling-wolf":[24,34,190],"kijin-god":[53,26,212],"kijin-odd":[48,24,209],"mirror-knight":[57,22,210],"mist-beast":[33,57,168],"moss-sentinel":[43,38,185],"ore-mimic":[54,52,164],"prism-mole":[36,52,165],"rocktail-scorpion":[44,58,153],"shadow-king":[45,32,245],"skeletal-sentry":[44,22,218],"spectral-wheels":[30,45,155],"stone-guardian":[45,33,213],"swamp-slime":[48,57,183],"weeping-tree":[52,48,161],"whitehorn":[32,29,176],"wind-weasel":[32,58,174]};
const cardSealTone=f=>isLegend(f)?'legend':isBoss(f)?'royal':f.rank;
function sealedCardArt(i,extra){
 const f=allMonsters[i],tone=cardSealTone(f);
 const source=spriteData.figures[enemySprites[f.name]];
 const key=source?.split('/').at(-1).split('.')[0];
 const [x,y,zoom]=cardPortraits[key]||[50,48,155];
 const focus='--portrait-x:'+(-x)+'%;--portrait-y:'+(-y)+'%;--portrait-scale:'+zoom+'%';
 const emblem=tone==='legend'?'<span class="visually-hidden">✦</span><svg class="legend-glyph" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M10 .8 12.6 7.4 19.2 10 12.6 12.6 10 19.2 7.4 12.6 .8 10 7.4 7.4Z" fill="currentColor"/><path d="m10 5 1.5 3.5L15 10l-3.5 1.5L10 15l-1.5-3.5L5 10l3.5-1.5z" fill="#fff4df"/></svg>':tone==='royal'&&(extra==='battle-card-icon'||extra==='battle-detail-card')?'<svg class="battle-boss-glyph" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M10 1l2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L1 7.6l6.2-.9Z" fill="currentColor" stroke="currentColor" stroke-linejoin="round" stroke-width=".6"/></svg>':cardRankMarks[f.rank];
 // Detail art is a losslessly encoded upscale of the same battle sprite.
 // Keep lightweight battle sprites in compact lists and quick-access rows.
 const isLarge=extra==='catalog-large-art'||extra==='rift-card'||extra==='altar-card';
 const portrait=isLarge&&key
  ?'<picture><source srcset="assets/cards/sprites/'+key+'.webp"><img alt="" class="sealed-creature" src="'+source+'"></picture>'
  :art('figures',enemySprites[f.name],'sealed-creature');
 return '<span aria-hidden="true" class="sealed-card seal-'+tone+' '+extra+'" style="'+focus+'"><span class="sealed-window">'+
 portrait+'</span><span class="seal-trim"></span><img class="seal-filigree" src="assets/ui/grimoire-frame.svg" alt=""><span class="seal-emblem">'+emblem+'</span></span>';
}
function catalogArt(entry,extra){
 return entry.cardId!==undefined?sealedCardArt(entry.cardId,extra):entry.gear?gearArt(entry.gear,entry.sprite,extra):art(entry.set,entry.sprite,extra);
}

const goods=[
 {id:'heal',name:'傷薬',price:16,max:5,stat:'hp',amount:8},
 {id:'ki',name:'気力薬',price:22,max:5,stat:'mp',amount:3,desc:'連戦の戦闘間に気力を3回復。'},
 {id:'a3',name:'毛皮の外套',price:32,gear:true},
 {id:'b19',name:'風渡りの刃',price:75,gear:true,trailUnlock:'forest'},
 {id:'b20',name:'晶砕きの槌',price:135,gear:true,trailUnlock:'cave'},
 {id:'a19',name:'風旅の軽衣',price:80,gear:true,trailUnlock:'forest'},
 {id:'a20',name:'星鉄の胸甲',price:220,gear:true,trailUnlock:'underworld'},
 {id:'mark',name:'素材の目印',price:35,max:3,trailUnlock:'forest',desc:'遭遇済みの敵に目印を設定。次の勝利で素材が必ず2個落ちる。カード・装備の確率はそのまま。'},
 {id:'incense',name:'誘い香',price:55,max:3,trailUnlock:'cave',desc:'連戦の入口で使うと、その1周だけレア遭遇率＋15ポイント。カードと併用可。'},
 {id:'talisman',name:'身代わり札',price:110,max:2,trailUnlock:'underworld',desc:'通常の連戦で戦闘不能になると自動消費してHP1で耐える。1周に1回まで。無限連戦では使えない。'}
];
const goldText=()=>'<strong>'+progress.gold.toLocaleString('ja-JP')+' G</strong>';
function earnGold(state){
 const f=foeOf(state);
 if(!state.run&&!state.wild)return progress.best[state.e]?([4,4,4,12,20,24,32][state.e]||4):([16,24,36,70,110,160,220][state.e]||16);
 const zone=(state.run?run.def:dungeonForEnemy(f))?.id;
 if(!zone)return isRare(f)?18:6+(f.xp||0);
 const rates={forest:[8,20],cave:[13,35],underworld:[18,55]}[zone];
 return rates[isBoss(f)?1:0]+(isRare(f)?6:0)+(state.run&&isBoss(f)?{forest:10,cave:20,underworld:35}[zone]:0);
}
function shopVisible(item){const zone=item.trailUnlock||(item.cave?'cave':null);return !zone||dungeonClearCount(zone)>0}
function shopOwned(item){return item.gear?Number(Boolean(progress.loot[item.id])):(progress.supplies[item.id]||0)}
function canBuy(item){return Boolean(item&&shopVisible(item)&&shopOwned(item)<(item.max||1)&&progress.gold>=item.price)}
function buyFromShop(id){
 const item=goods.find(x=>x.id===id);
 if(!canBuy(item))return null;
 progress.gold-=item.price;
 if(item.gear)progress.loot[id]=true;else progress.supplies[id]=shopOwned(item)+1;
 save();return item.name;
}
function transactionStatus(){return '<p class="transaction-notice" role="status"></p>'}
let noticeTimer;
function transactionNotice(text){
 const region=root.querySelector('.transaction-notice');if(!region)return;
 clearTimeout(noticeTimer);region.textContent=text;
 noticeTimer=setTimeout(()=>{region.textContent=''},2000);
}
function shopLabel(item){
 return shopOwned(item)>=(item.max||1)?(item.gear?'入手済み':'所持上限'):(item.price+' G で買う');
}
function markMaterial(i){
 if(!Number.isInteger(i)||!allMonsters[i]||!huntSeen(allMonsters[i])||!(progress.supplies.mark>0)||
    !shopVisible(goods.find(item=>item.id==='mark'))||Number.isInteger(progress.materialTarget))return false;
 progress.supplies.mark--;progress.materialTarget=i;save();return true;
}
function materialMarkPanel(){
 if(!shopVisible(goods.find(item=>item.id==='mark')))return '';
 const marked=progress.materialTarget;
 if(Number.isInteger(marked)&&allMonsters[marked])return '<p class="gold">目印の対象：'+allMonsters[marked].name+'／'+cardRows[marked][0]+'。次に倒すと素材が2個手に入る。</p>';
 if(!progress.supplies.mark)return '';
 const targets=allMonsters.flatMap((f,i)=>huntSeen(f)?[{f,i}]:[]);
 return '<details><summary>素材の目印の対象を選ぶ（'+progress.supplies.mark+'個）</summary><p class="muted">選ぶと目印を1個使う。対象に勝つまで有効。</p>'+
  (targets.length?'<div class="stack">'+targets.map(({f,i})=>'<button type="button" class="challenge" data-mark-material="'+i+'"><span>'+f.name+'</span><small>'+cardRows[i][0]+'</small></button>').join('')+'</div>':'<p class="muted">先に敵に遭遇しよう。</p>')+'</details>';
}
function refreshShop(){
 const shop=root.querySelector('.shop');if(!shop)return;
 shop.querySelector('.purse').innerHTML=goldText();
 shop.querySelectorAll('[data-buy]').forEach(button=>{
  const item=goods.find(x=>x.id===button.dataset.buy),stock=shop.querySelector('[data-stock="'+item.id+'"]');
  if(stock)stock.textContent='所持 '+shopOwned(item)+' / '+item.max;
  button.textContent=shopLabel(item);
  button.disabled=!canBuy(item);
 });
 const marks=shop.querySelector('[data-mark-panel]');if(marks)marks.innerHTML=materialMarkPanel();
}
const shopTabs={item:'アイテム',b:'武器',a:'防具'};
let shopTab='item';
const belongsToShopTab=(item,tab)=>item.gear?item.id[0]===tab:tab==='item';
function shopControls(){
 const items=goods.filter(item=>shopVisible(item)&&belongsToShopTab(item,shopTab));
 return (items.length?'<div class="shop-list">'+items.map(x=>{
  const owned=shopOwned(x),label=shopLabel(x);
  return '<article class="shop-item">'+(x.gear?gearArt(x.id[0],Number(x.id.slice(1)),'forge-icon'):'<img class="supply-icon '+x.id+'" src="assets/items/'+x.id+'.svg" alt="" width="48" height="48">')+
   '<div><h3>'+x.name+'</h3>'+(x.gear?gearStats(x.id[0],x.id[0]==='b'?effectiveWeapon(Number(x.id.slice(1))):itemFor(x.id)):'<p>'+supplyDescription(x)+'</p>')+(x.max?'<small data-stock="'+x.id+'">所持 '+owned+' / '+x.max+'</small>':'')+
   '<button type="button" data-buy="'+x.id+'" '+(canBuy(x)?'':'disabled')+'>'+label+'</button></div></article>';
 }).join('')+'</div>':'<p class="muted">まだ商品がない。ダンジョンをクリアすると入荷する。</p>')+
 (shopTab==='item'?'<div class="shop-mark-panel" data-mark-panel>'+materialMarkPanel()+'</div>':'');
}
function switchShop(tab){
 if(!Object.hasOwn(shopTabs,tab)||shopTab===tab)return;
 const pane=root.querySelector('#shop-pane');if(!pane)return;
 shopTab=tab;
 root.querySelectorAll('[data-shop-tab]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.shopTab===tab)));
 pane.innerHTML=shopControls();
}
function showShop(){
 root.innerHTML='<section class="card shop"><div class="catalog-top"><button data-home>← 拠点</button><h2>道具屋</h2><span class="purse">'+goldText()+'</span></div>'+merchantWelcome('shop','いらっしゃい！ 薬の支度はできてる？')+clothMerchantStory()+'<p class="merchant-help">森・洞窟・冥界を初クリアすると品ぞろえが増える。</p>'+
  '<nav class="forge-tabs" aria-label="道具屋のカテゴリ">'+Object.entries(shopTabs).map(([key,label])=>'<button type="button" data-shop-tab="'+key+'" aria-pressed="'+(shopTab===key)+'">'+label+'</button>').join('')+'</nav>'+
  transactionStatus()+'<div id="shop-pane">'+shopControls()+'</div></section>';
 root.querySelector('[data-home]')?.focus();
}
function supplyAmount(item,lv=level(progress.xp)){
 return item.id==='heal'?item.amount+Math.floor(2*(lv-1)/3):item.amount;
}
function supplyDescription(item){
 return item.id==='heal'?'連戦の戦闘間にHPを'+supplyAmount(item)+'回復。レベルが上がると回復量も増える。':item.desc;
}
function supplyGain(item,stage){
 const cap=item.stat==='hp'?stage.max:MP_MAX;
 return Math.min(supplyAmount(item,stage.lv),Math.max(0,cap-stage[item.stat]));
}
function availableSupply(item){return Boolean(run&&run.round>0&&!g&&!run.supplyUsed&&item?.stat&&shopOwned(item)>0&&run[item.stat]<(item.stat==='hp'?run.max:MP_MAX))}
function useSupply(id){
 const item=goods.find(x=>x.id===id);
 if(!availableSupply(item))return false;
 const gained=supplyGain(item,run);
 run[item.stat]+=gained;run.supplyUsed=true;progress.supplies[id]--;playGameSound('item');
 pickTrail(item.name+'を使用。'+(item.stat==='hp'?'HP':'気力')+'が'+gained+'回復。');
 root.querySelector('[data-trail]')?.focus({preventScroll:true});
 return true;
}
function supplyPanel(notice){
 if(run.round===0)return '';
 if(run.supplyUsed)return '<p class="rest-supplies gold" role="status">'+notice+' 今回の補給は完了。</p>';
 return '<div class="rest-supplies"><strong>補給</strong><small>戦闘間にどちらか1つ。道具屋で購入できる。</small><div>'+
  goods.filter(x=>x.stat).map(x=>'<button type="button" data-supply="'+x.id+'" '+(availableSupply(x)?'':'disabled')+'>'+x.name+' ×'+shopOwned(x)+(x.id==='heal'?'（HP ＋'+supplyGain(x,run)+'）':'')+'</button>').join('')+'</div></div>';
}

function showOpening(){
 root.innerHTML='<section class="opening-screen title-screen" aria-labelledby="opening-title">'+
  '<button type="button" class="opening-audio" data-game-audio aria-label="ゲーム全体の音" aria-pressed="false">音 OFF</button>'+
  '<button type="button" class="opening-settings" data-settings>設定</button><div class="opening-content"><span class="opening-blades"><img class="opening-emblem opening-brand" src="assets/ui/title-brand.webp" width="750" height="500" alt=""></span>'+
  '<h1 id="opening-title" class="grimoire-wordmark"><span>気刃決闘</span></h1><p class="opening-reading" aria-hidden="true">きじんけっとう</p>'+
  '<div class="opening-rule" aria-hidden="true"></div><p class="opening-motto">ためるか、守るか、斬り込むか。</p>'+
  '<button type="button" class="opening-start" data-opening-start>冒険をはじめる <span class="arrow" aria-hidden="true">›</span></button></div></section>';
}
initSaveSlots();
showOpening();
