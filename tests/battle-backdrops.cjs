const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root={innerHTML:'',addEventListener(){},querySelector(){return null}};
const context=vm.createContext({assert,document:{getElementById:()=>root},localStorage:{getItem:()=>null}});
for(const f of ['dungeon-data.js','loot-data.js','slot-keys.js','rta.js','save-slots-v56.js','battle-result-ui.js','game.js'])vm.runInContext(fs.readFileSync(f,'utf8'),context);
vm.runInContext(`
 progress=blankProgress();
 const view=fresh(0);
 assert.match(faceoff(view,foes[0]),/arena-faceoff"/);
 assert.match(faceoff({...view,e:2},foes[2]),/arena-faceoff arena-approach/);
 assert.match(faceoff({...view,e:5},foes[5]),/arena-faceoff arena-threshold.*boss-duelist.*foe-sprite/);
 assert.doesNotMatch(faceoff({...view,e:6,rift:true},foes[6]),/arena-faceoff|trail-faceoff/);
 assert.doesNotMatch(faceoff({...view,e:0,wild:true},wild[0]),/arena-faceoff|trail-faceoff/);
 for(const zone of ['forest','cave','underworld']){
  run={def:dungeonById[zone]};assert.match(faceoff({...view,run:true},trail[run.def.bosses[0]]),/trail-faceoff/);
 }
 assert.doesNotMatch(faceoff({...view,endless:{wins:1,foe:trail[9]}},trail[9]),/arena-faceoff|trail-faceoff/);
`,context);
console.log('PASS forest, cave, underworld, three arena distances and mode isolation');
