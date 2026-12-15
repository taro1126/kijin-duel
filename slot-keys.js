/* Each late card slot needs a distinct key from every boss in that region. */
const kijinSlotKeys=(()=>{
 const config=Object.freeze({
  2:{rate:.35,guarantee:5,region:'洞窟',label:'晶石の鍵',keys:[{id:7,name:'晶石の鍵・鉱脈'},{id:12,name:'晶石の鍵・晶洞'}]},
  3:{rate:.20,guarantee:6,region:'冥界',label:'冥界の鍵',keys:[{id:8,name:'冥界の鍵・影王'},{id:17,name:'冥界の鍵・渡し守'},{id:18,name:'冥界の鍵・骸冠'}]}
 });
 const slotFor=new Map();
 for(const [slot,{keys}] of Object.entries(config))for(const key of keys)slotFor.set(key.id,Number(slot));
 function normalize(value,opened=0){
  const held={},misses={};
  for(const [id,slot] of slotFor){
   if(slot<=opened)continue;
   if(value?.held?.[id]===true)held[id]=true;
   else if(Number.isSafeInteger(value?.misses?.[id])&&value.misses[id]>0)misses[id]=Math.min(config[slot].guarantee-1,value.misses[id]);
  }
  return {held,misses};
 }
 function roll(progress,trailIndex,route,rand=Math.random){
  const slot=slotFor.get(trailIndex);
  if(!slot||Number(progress?.openedCardSlots||0)>=slot)return null;
  if(route!=='trail'&&(route!=='bossHunt'||slot!==2||!(progress.dungeonClears?.underworld>0)))return null;
  const state=progress.slotKeys=normalize(progress.slotKeys,progress.openedCardSlots);
  if(state.held[trailIndex])return null;
  const rule=config[slot],wins=(state.misses[trailIndex]||0)+1;
  if(wins>=rule.guarantee||rand()<rule.rate){
   state.held[trailIndex]=true;delete state.misses[trailIndex];
   return rule.keys.find(key=>key.id===trailIndex);
  }
  state.misses[trailIndex]=wins;
  return null;
 }
 function has(progress,id){
  const slot=slotFor.get(id);
  return Boolean(slot&&(Number(progress?.openedCardSlots||0)>=slot||progress?.slotKeys?.held?.[id]===true));
 }
 function count(progress,slot){return config[slot]?.keys.filter(({id})=>has(progress,id)).length??0}
 function ready(progress,slot){
  return Boolean(config[slot]&&Number(progress?.openedCardSlots||0)<slot&&count(progress,slot)===config[slot].keys.length);
 }
 function consume(progress,slot){
  if(!ready(progress,slot))return false;
  const state=progress.slotKeys=normalize(progress.slotKeys,progress.openedCardSlots);
  for(const {id} of config[slot].keys){delete state.held[id];delete state.misses[id]}
  return true;
 }
 return {config,normalize,roll,has,count,ready,consume};
})();
globalThis.kijinSlotKeys=kijinSlotKeys;
