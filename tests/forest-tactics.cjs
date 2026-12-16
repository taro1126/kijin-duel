const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root={innerHTML:'',addEventListener(){},querySelector(){return null}};
const db=new Map();
const c=vm.createContext({assert,console,document:{getElementById:()=>root},localStorage:{getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)}});
for(const f of ['dungeon-data.js','loot-data.js','slot-keys.js','rta.js','save-slots-v56.js','battle-result-ui.js','game.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
vm.runInContext(String.raw`
progress=normalProgress({xp:3,best:{0:1},loot:{b0:true}});
const testFight=(i,over={})=>({...fresh(0,STARTER_BLADE,0,2),rng:123,e:i,run:true,forestRules:true,foe:forestProfiles[i].hp,...over});
const slime=testFight(0);assert.equal(planIntent(slime,()=>.1),'jab');assert.equal(planIntent(slime,()=>.9),'wall');assert.equal(planIntent({...slime,forestLast:'wall'},()=>.99),'jab');
const beast=testFight(1,{turn:1,nextMove:'windup'});
const prepared=step(beast,'attack',()=>.5);assert.equal(prepared.nextMove,'rush');assert.equal(prepared.turnDamage.received,0);
assert.equal(step(prepared,'guard',()=>.5).turnDamage.received,3);assert.equal(step(prepared,'attack',()=>.5).turnDamage.received,11);
let tree=testFight(9,{foe:18,nextMove:'wall',mp:6,b:0});
tree=step(tree,'spell',()=>.5);assert.equal(tree.nextMove,'roots');assert.match(tree.logs[0],/動きが変わった/);
tree=step(tree,'charge',()=>.5);assert.equal(tree.nextMove,'rootJab');assert.equal(tree.turnDamage.received,0);
assert.equal(step(tree,'guard',()=>.5),tree);assert.match(turnControls(tree,4,false),/data-act="guard"[^>]* disabled/);assert.match(enemyOmen(tree,'rootJab',4),/まもり不可/);
run={def:dungeonById.forest,round:2,history:[0,1,9],options:[9],b:tree.b,a:tree.a,c:tree.c,lv:tree.lv,hp:tree.hp,max:tree.max,mp:tree.mp,cards:[]};g=tree;
const restored=decodeCheckpoint(encodeCheckpoint()).g;assert.equal(restored.nextMove,'rootJab');
tree=step(restored,'charge',()=>.5);assert.notEqual(tree.nextMove,'roots');assert.doesNotMatch(turnControls(tree,5,false),/data-act="guard"[^>]* disabled/);
assert.equal(foeOf(testFight(9)),trail[9]);assert.equal(combatFoe({...slime,forestRules:false}).hp,13);
console.log('PASS 3 forest patterns, rollback-safe forecast, one-turn lock, legacy/non-Forest isolation');

function play(seed,kit,policy,prototype){
 const rng=turnRandom(seed),conf=dungeonById.forest;
 const base=fresh(0,kit[0],kit[1],2,false,kit[2],[]);
 const history=[];let hp=base.hp,mp=base.mp,turns=0,heals=kit[3];
 for(let round=0;round<3;round++){
  if(round&&heals&&hp<=base.max-8){hp+=8;heals--}
  const i=optionsFor(conf,round,history,rng,false)[0];history.push(i);
  const forestRules=prototype&&Object.hasOwn(forestProfiles,i);let st={...base,e:i,run:true,forestRules,foe:forestTrailFoe(i,forestRules).hp,hp,mp};
  st.nextMove=planIntent(st,rng);
  for(let j=0;j<60&&!st.end;j++){
   const m=intent(st),wall=m==='wall'||m==='roots',cost=spellCost(st);
   let action;
   if(policy==='quick'){
    action=m==='rush'?'guard':wall&&st.mp<cost?'charge':st.mp>=cost&&(!wall||st.b===0)?'spell':'attack';
   }else{
    const hpRisk=foeDamage(combatFoe(st),m,st.turn),minHit=weaponAttack(blades[st.b])+attackGrowth(st.lv)-1,canFinish=st.foe<=minHit||st.mp>=cost&&st.foe<=blades[st.b].spell+attackGrowth(st.lv)-1;
    action=wall?(st.b===0&&st.mp>=cost?'spell':st.mp<cost+2?'charge':'attack'):
     m==='windup'?(st.mp<cost?'charge':'attack'):
     m==='rush'||m==='heavy'?(st.foe<=minHit?'attack':canFinish?'spell':'guard'):
     st.mp>=cost?'spell':st.foe<=weaponAttack(blades[st.b])+attackGrowth(st.lv)-1?'attack':
     m==='rootJab'?'attack':st.c===1&&hpRisk>0&&st.hp<10&&st.mp<cost?'guard':'attack';
   }
   st=step(st,action,rng);turns++;
  }
  if(st.end!=='win')return {win:false,turns,hp:0};
  hp=st.hp;mp=st.mp;
 }
 return {win:true,turns,hp};
}
for(const [name,kit,policy,prototype] of [
 ['before-unprepared',[STARTER_BLADE,0,0,0],'quick',false],
 ['before-read-tells',[STARTER_BLADE,0,0,0],'aware',false],
 ['after-unprepared',[STARTER_BLADE,0,0,0],'quick',true],
 ['after-read-tells',[STARTER_BLADE,0,0,0],'aware',true],
 ['after-fire-only',[0,0,0,0],'aware',true],
 ['after-prepared',[0,1,1,0],'aware',true],
 ['after-prepared-medicine',[0,1,1,1],'aware',true]
]){
 const sims=Array.from({length:600},(_,i)=>play((i+1)*29311,kit,policy,prototype)), wins=sims.filter(x=>x.win);
 const median=(key)=>wins.map(x=>x[key]).sort((a,b)=>a-b)[Math.floor(wins.length/2)];
 console.log(JSON.stringify({name,n:sims.length,wins:wins.length,medianHp:median('hp'),medianTurns:median('turns')}));
}
`,c);