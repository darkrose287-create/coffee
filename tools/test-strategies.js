// Balance check: simple heat strategies on every bean.
// Run: node tools/test-strategies.js            (classic kit: the reference the balance notes use)
//      node tools/test-strategies.js starter    (the second-hand roaster a new game starts with)
//      node tools/test-strategies.js full       (every upgrade bought)
const E=require('../roastery/engine.js');
const which=process.argv[2]||'classic';
const KIT={classic:E.CLASSIC_KIT,starter:E.STARTER_KIT,full:E.FULL_KIT}[which];
console.log('kit:',which,JSON.stringify(KIT));
function run(bean,strat,dropDev){const s=E.newRoast(bean,KIT);while(s.t<1500){s.heat=strat(s);E.step(s,0.5);if(s.fcAt!==null&&s.devSec>=dropDev)break;if(s.BT>250)break;}return E.coast(s);}
const strats={
 steady66:s=>66, steady62:s=>62, hot85:s=>85, cold48:s=>48,
 good:s=>s.BT<150?72:(s.fcAt===null?62:56),
 gentle:s=>s.BT<150?66:(s.fcAt===null?58:50),
 firm:s=>s.BT<150?68:(s.fcAt===null?64:60),
};
const N=12;
for(const bean of E.BEANS){
 console.log('--',bean.name,'diff',bean.diff);
 for(const [n,st] of Object.entries(strats)){
  let sc=[],fl={},lv={};
  for(let i=0;i<N;i++){const s=run(bean,st,60);const p=E.profile(s);sc.push(p.score);
   for(const [k,v] of Object.entries(p.flaws))if(v>=2)fl[k]=(fl[k]||0)+1;lv[p.level]=(lv[p.level]||0)+1;}
  sc.sort((a,b)=>a-b);
  console.log(n.padEnd(9),'score min/med/max',sc[0],sc[N>>1],sc[N-1],'| flaws(of '+N+')',JSON.stringify(fl),JSON.stringify(lv));
 }
}
