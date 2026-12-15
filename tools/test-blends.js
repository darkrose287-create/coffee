// Do blends earn their place? Roasts every bean a few ways, tastes each at its best, then tries every pair
// (and a few robusta blends) at several shares. Reports how often a blend beats BOTH of its parts, the best blends,
// and what robusta does to body and bitterness.
// Run: node tools/test-blends.js            (classic kit)
//      node tools/test-blends.js starter    (the second-hand roaster a new game starts with)
const E=require('../roastery/engine.js');
const which=process.argv[2]||'classic';
const KIT={classic:E.CLASSIC_KIT,starter:E.STARTER_KIT,full:E.FULL_KIT}[which];
console.log('kit:',which);
function roast(bean,h1,h2,dropDev){const s=E.newRoast(bean,KIT);s.bagStale=KIT.stale;while(s.t<1500){s.heat=s.BT<150?h1:h2;E.step(s,0.5);if(s.fcAt!==null&&s.devSec>=dropDev)break;if(s.BT>250)break;}return E.coast(s);}
const STYLES=[['light',66,66,60],['medium',66,70,120],['dark',70,74,200]];
const R=[];
for(const bean of E.BEANS)for(const [st,h1,h2,dev] of STYLES){const s=roast(bean,h1,h2,dev);R.push({s,label:bean.name+' '+st,bean,p:E.profile(s,null)});}
const SHARES=[[50,50],[60,40],[70,30],[80,20]];
let tries=0,beats=0;const best=[];
for(let i=0;i<R.length;i++)for(let j=0;j<R.length;j++){
 if(R[i].bean===R[j].bean)continue;
 for(const [a,b] of SHARES){if(a===b&&j<i)continue;
  const p=E.blendProfile([{s:R[i].s,w:a,age:null},{s:R[j].s,w:b,age:null}]);tries++;
  const top=Math.max(R[i].p.score,R[j].p.score);if(p.score>top)beats++;
  best.push({score:p.score,gain:p.score-top,label:a+'% '+R[i].label+' + '+b+'% '+R[j].label,p});}
}
console.log('pairs tried: '+tries+' | blend beats both parts: '+beats+' ('+Math.round(100*beats/tries)+'%)');
console.log('\nBest blends by score:');
best.sort((x,y)=>y.score-x.score).slice(0,8).forEach(x=>console.log('  '+x.score+'  ('+(x.gain>=0?'+':'')+x.gain+' on the better part)  '+x.label));
console.log('\nBiggest lift over the better part:');
best.sort((x,y)=>y.gain-x.gain).slice(0,6).forEach(x=>console.log('  +'+x.gain+' → '+x.score+'  '+x.label));
const rob=R.filter(r=>r.bean.robusta);
if(rob.length){
 console.log('\nRobusta: what 0/10/20/30/50% does to a light Brazil (score · body · bitterness · rubbery)');
 const bra=R.find(r=>r.bean.id==='bra'&&r.label.endsWith('light'))||R[0];
 for(const w of [0,10,20,30,50]){const p=w?E.blendProfile([{s:bra.s,w:100-w,age:null},{s:rob[0].s,w:w,age:null}]):bra.p;
  console.log('  '+String(w).padStart(2)+'%  '+p.score+' · '+p.bars.body.toFixed(1)+' · '+p.bars.bitterness.toFixed(1)+' · '+(p.flaws.rubbery||0).toFixed(1)+(p.crimes.length?'  crimes: '+p.crimes.map(c=>c.k).join(', '):''));}
 console.log('  alone: '+rob.map(r=>r.label.split(' ').pop()+' '+r.p.score).join(', '));
}
// a never-cracked part: does the crime come along?
const raw=(()=>{const s=E.newRoast(E.BEANS[0],KIT);while(s.t<400){s.heat=48;E.step(s,0.5);}return E.coast(s);})();
for(const w of [10,25]){const p=E.blendProfile([{s:R[0].s,w:100-w,age:null},{s:raw,w:w,age:null}]);
 console.log('\n'+w+'% never-cracked beans hidden in a blend: score '+p.score+', crimes: '+p.crimes.map(c=>(c.sev===2?'FELONY ':'')+c.msg).join(' | '));}
