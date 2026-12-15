const E=require('../roastery/engine.js');
function run(bean,h1,h2,h3,dd){const s=E.newRoast(bean);while(s.t<1500){s.heat=s.BT<150?h1:(s.fcAt===null?h2:h3);E.step(s,0.5);if(s.fcAt!==null&&s.devSec>=dd)break;if(s.BT>250)break;}return s;}
for(const bean of E.BEANS){let best=[];
 for(let h1=60;h1<=80;h1+=4)for(let h2=56;h2<=72;h2+=4)for(let h3=48;h3<=72;h3+=4)for(const dd of [45,70,100]){
  const s=run(bean,h1,h2,h3,dd);const p=E.profile(s);best.push([p.score,h1,h2,h3,dd,p.level]);}
 best.sort((a,b)=>b[0]-a[0]);
 const n=best.length,ok=best.filter(b=>b[0]>=80).length,ok85=best.filter(b=>b[0]>=85).length;
 console.log(bean.name,'top',best.slice(0,3).map(b=>b.join(',')).join(' | '),'| >=80:',ok+'/'+n,' >=85:',ok85);}
