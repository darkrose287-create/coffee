// Can every buyer brief actually be satisfied by a real roast? Tries many simple roasts on every bean,
// tastes each one in its best-rest window (briefs that want a blend get real blends instead), and reports the best verdict per brief and the roast that got it.
// Run: node tools/test-buyers.js            (classic kit)
//      node tools/test-buyers.js starter    (the second-hand roaster a new game starts with)
//      node tools/test-buyers.js full       (every upgrade bought)
const E=require('../roastery/engine.js');
const which=process.argv[2]||'classic';
const KIT={classic:E.CLASSIC_KIT,starter:E.STARTER_KIT,full:E.FULL_KIT}[which];
console.log('kit:',which);
function roast(bean,h1,h2,dropDev){const s=E.newRoast(bean,KIT);s.bagStale=KIT.stale;while(s.t<1500){s.heat=s.BT<150?h1:h2;E.step(s,0.5);if(s.fcAt!==null&&s.devSec>=dropDev)break;if(s.BT>250)break;}return E.coast(s);}
const RANK={delighted:3,happy:2,meh:1,refused:0};
const roasts=[];
for(const bean of E.BEANS)for(const h1 of [60,66,72])for(const h2 of [56,60,64,68,72,76])for(const dev of [30,60,90,120,180,240]){
 const s=roast(bean,h1,h2,dev);const w=E.restWindow(s);const age=Math.round((w.from+w.to)/2);
 roasts.push({label:bean.name+' heat '+h1/10+'→'+h2/10+', drop '+dev+'s after crack',p:E.profile(s,age)});
}
// blends, for briefs that ask for one: every pair of a light/medium/dark roast of each bean, at 50/50 and 70/30, rested to the middle of their shared window
const blends=[];
const base=[];for(const bean of E.BEANS)for(const [st,h1,h2,dev] of [['light',66,66,60],['medium',66,70,120],['dark',70,74,200]]){const s=roast(bean,h1,h2,dev);base.push({s,label:bean.name+' '+st,W:E.restWindow(s)});}
for(let i=0;i<base.length;i++)for(let j=0;j<base.length;j++){if(base[i].s.bean===base[j].s.bean)continue;
 const from=Math.max(base[i].W.from,base[j].W.from),to=Math.min(base[i].W.to,base[j].W.to);if(from>to)continue;const age=Math.round((from+to)/2);
 for(const [a,b] of [[50,50],[70,30]]){if(a===b&&j<i)continue;
  blends.push({label:a+'% '+base[i].label+' + '+b+'% '+base[j].label,p:E.blendProfile([{s:base[i].s,w:a,age:age},{s:base[j].s,w:b,age:age}])});}}
let bad=0;
for(const b of E.BUYERS){
 console.log('== '+b.name+' ('+b.kind+')');
 b.briefs.forEach(br=>{
  const tally={delighted:0,happy:0,meh:0,refused:0};let best=null;
  const pool=br.blend?blends:roasts;
  pool.forEach(r=>{const j=E.judge(b,br,r.p);tally[j.verdict]++;if(!best||j.ratio>best.j.ratio)best={j,r};});
  const ok=tally.delighted+tally.happy>0;if(!ok)bad++;
  console.log((ok?'  ✓ ':'  ✗ ')+br.text.padEnd(56)+' best: '+best.j.verdict.padEnd(9)+' | of '+pool.length+(br.blend?' blends: ':' roasts: ')+tally.delighted+' delighted, '+tally.happy+' happy, '+tally.meh+' meh, '+tally.refused+' refused');
  console.log('      best roast: '+best.r.label+' (score '+best.r.p.score+')');
 });
}
console.log(bad?'\n'+bad+' brief(s) nobody can make happy. Loosen them.':'\nEvery brief can be made at least happy.');
