// Degassing and staleness check: how a roast's cup score changes with days on the shelf.
// Run: node tools/test-resting.js
const E=require('../roastery/engine.js');
function roast(bean,heat,dropDev){const s=E.newRoast(bean);while(s.t<1500){s.heat=heat;E.step(s,0.5);if(s.fcAt!==null&&s.devSec>=dropDev)break;if(s.BT>250)break;}return s;}
const DAYS=[0,1,2,3,4,5,7,10,14,18,24,30];
console.log('day'.padEnd(34)+DAYS.map(d=>String(d).padStart(4)).join(''));
for(const bean of E.BEANS){
 for(const [name,heat,dev] of [['light 6.6',66,60],['dark 7.4',74,200]]){
  const s=roast(bean,heat,dev),p=E.profile(s),w=p.window;
  const row=DAYS.map(d=>{const q=E.profile(s,d);return String(q.score).padStart(4);}).join('');
  console.log((bean.name+' '+name).padEnd(22)+(p.level+' '+w.from+'-'+w.to).padEnd(12)+row);
 }
}
