/* ===== ROAST ENGINE v0 =====
   Beans carry hidden precursors (sugar, acid, esters, florals, amino, ferment).
   Heat + time turn them into products (caramel, maillard, bitter, smoke).
   Flavour tags EMERGE from what's left at drop. Nothing is hand-assigned per roast. */
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const rnd=(a,b)=>a+Math.random()*(b-a);

/* ===== BEANS come from data/beans.js (a JSON list anyone can edit) =====
   The browser loads that file before this one. Node tools read it straight off disk.
   Every bean is checked; a broken one is skipped and the problem is reported, never silently guessed at. */
const BEAN_SPEC={
 id:'text',name:'text',proc:'text',blurb:'text',price:[0,1000],starter:'yesno',robusta:'yesno?',country:'text?',diff:[1,3],density:[0,1],fcTemp:[185,205],
 sugar:[0,1],acid:[0,1],ester:[0,1],floral:[0,1],amino:[0,1],lipid:[0,1],ferm:[0,1],citrusW:[0,1],
 fruit:{berry:[0,1],stone:[0,1],tropical:[0,1]},mail:{nutty:[0,1],choc:[0,1],spice:[0,1]}};
function checkBeans(list){
 const ok=[],problems=[],warnings=[],ids={};
 if(!Array.isArray(list)){problems.push('The browser could not read the bean file at all. Most likely a missing comma, bracket or quote somewhere. The checker (node tools/check-data.js) finds the exact line.');return{ok,problems,warnings};}
 list.forEach((b,i)=>{
  const who='Bean '+(i+1)+(b&&typeof b.name==='string'?' ('+b.name+')':'');
  const bad=[];
  if(!b||typeof b!=='object'||Array.isArray(b)){problems.push(who+': is not a { ... } block.');return;}
  const field=(spec,val,label)=>{
   if(typeof spec==='string'&&spec.slice(-1)==='?'){if(val===undefined)return;spec=spec.slice(0,-1);} // optional field
   if(spec==='text'){if(typeof val!=='string'||!val.trim())bad.push(label+' should be some words in "quotes"');return;}
   if(spec==='yesno'){if(typeof val!=='boolean')bad.push(label+' should be true or false (no quotes)');return;}
   if(Array.isArray(spec)){if(typeof val!=='number'||!isFinite(val))bad.push(label+' should be a number'+(typeof val==='string'?' (no quotes round numbers)':''));
    else if(val<spec[0]||val>spec[1])bad.push(label+' is '+val+', should be between '+spec[0]+' and '+spec[1]);return;}
   if(!val||typeof val!=='object'){bad.push(label+' should be a { ... } group');return;}
   let sum=0;for(const k in spec){field(spec[k],val[k],label+'.'+k);if(typeof val[k]==='number')sum+=val[k];}
   for(const k in val)if(!(k in spec))warnings.push(who+': '+label+' has "'+k+'", which the game doesn\'t use. Typo?');
   if(Math.abs(sum-1)>0.05)warnings.push(who+': '+label+' adds up to '+(+sum.toFixed(2))+'. It should add up to 1.');
  };
  for(const k in BEAN_SPEC)field(BEAN_SPEC[k],b[k],k);
  for(const k in b)if(!(k in BEAN_SPEC))warnings.push(who+': has "'+k+'", which the game doesn\'t use. Typo?');
  if(b.diff!==undefined&&Math.round(b.diff)!==b.diff)bad.push('diff should be a whole number (1, 2 or 3)');
  if(typeof b.id==='string'){if(ids[b.id])bad.push('id "'+b.id+'" is already used by '+ids[b.id]);else ids[b.id]=b.name||('bean '+(i+1));}
  if(bad.length)problems.push(who+': '+bad.join('; ')+'. Skipped this bean.');else ok.push(b);
 });
 if(!ok.length&&!problems.length)problems.push('The bean list is empty.');
 return{ok,problems,warnings};
}
// Read a data file ("ROASTERY_DATA.<name> = [ ...JSON... ];") from disk, for Node tools.
function readDataFile(file,name){
 const txt=require('fs').readFileSync(file,'utf8');
 const mark='ROASTERY_DATA.'+name+' =';const at=txt.indexOf(mark);
 if(at<0)throw new Error(file+': could not find the line "'+mark+'"');
 const body=txt.slice(at+mark.length,txt.lastIndexOf(';'));
 try{return JSON.parse(body);}catch(e){
  const m=/position (\d+)/.exec(e.message);let where='';
  if(m){const pos=at+mark.length+(+m[1]);where=' (around line '+txt.slice(0,pos).split('\n').length+')';}
  throw new Error(require('path').basename(file)+' can\'t be read'+where+': '+e.message.replace(/ in JSON at position.*$/,'').replace(/^Unexpected token.*$/,'something unexpected there')+'. Usually a missing comma or quote at the end of the line before, or an extra comma after the last item.');}
}
const IN_NODE=typeof module!=='undefined'&&typeof require==='function';
function dataList(name){
 if(IN_NODE)return readDataFile(require('path').join(__dirname,'data',name+'.js'),name);
 return typeof ROASTERY_DATA!=='undefined'?ROASTERY_DATA[name]:undefined;
}
const BEAN_CHECK=checkBeans(dataList('beans'));
const BEANS=BEAN_CHECK.ok;

/* ===== THE KIT: how good your roaster is =====
   wobble   how much the gas pressure breathes in and out (multiplies the wobble)
   lag      how slowly the drum follows the heat slider (multiplies the drum's response time)
   probe    how noisy the temperature readout is, in C (0 = honest). Only the display is noisy; the beans don't care.
   cooling  how fast the cooling tray takes heat out after you drop, in C per second. Until the beans are
            below about 150 C they keep roasting on the tray. 0 means instant (a reference for the balance tools only).
   stale    how fast bagged coffee goes stale (multiplies oxidation on the shelf)
   batches  how many roasts you can do in one day before the gas runs out
   STARTER_KIT is the second-hand roaster everyone starts with. Upgrades (data/upgrades.js) replace values.
   CLASSIC_KIT reproduces the game before kit existed; the balance tools use it unless told otherwise. */
const KIT_KNOBS={wobble:[0.3,3],lag:[0.5,3],probe:[0,10],cooling:[0,20],stale:[0.3,2],batches:[1,10]};
const STARTER_KIT={wobble:1.6,lag:1.5,probe:4,cooling:0.6,stale:1,batches:3};
const CLASSIC_KIT={wobble:1,lag:1,probe:0,cooling:0,stale:1,batches:3};
function newRoast(bean,kit){
 kit=kit||CLASSIC_KIT;
 return {bean,kit,t:0,BT:90,Tair:215,heat:62,heatEff:62,drift:0,driftV:0,
  sugar:bean.sugar,acid:bean.acid,ester:bean.ester,floral:bean.floral,amino:bean.amino,ferm:bean.ferm,
  C:0,M:0,B:0,S:0,bake:0,scorch:0,maxBT:90,
  fcAt:null,scAt:null,devSec:0,fcT:bean.fcTemp+rnd(-1.5,1.5),scT:224+rnd(-2,2),
  ror:0,rorSm:0,events:[],
  amp:(0.7+0.3*bean.diff)*kit.wobble,   // gas wobble grows with temperament, and with a cheap regulator
  scorchT:215+30*bean.density,           // drum air above this scorches wet beans
  bakeT:2.6+1.0*bean.diff};                // hard beans need more momentum
}

function step(s,dt){
 const b=s.bean,BT=s.BT;
 // burner: slow lag + gas-pressure wobble (this is the "hold a temperature" tension)
 s.driftV+=(-s.drift*0.02+(Math.random()-0.5)*0.6*s.amp)*dt; s.driftV*=Math.exp(-0.2*dt);
 s.drift=clamp(s.drift+s.driftV*dt,-12*s.amp,12*s.amp);
 s.heatEff+=(s.heat-s.heatEff)*(1-Math.exp(-dt/6));
 const target=33+s.heatEff*3.0+s.drift;
 s.Tair+=(target-s.Tair)*(1-Math.exp(-dt/(18*(s.kit?s.kit.lag:1))));
 // bean temperature: Newtonian, with moisture and first-crack endotherm
 const k=0.0025*(1.45-0.55*b.density);
 const dryF=0.82+0.18*smooth(110,165,BT);
 const fcF=(s.fcAt!==null&&s.t-s.fcAt<18)?0.55:1;
 const rate=k*(s.Tair-BT)*dryF*fcF;
 s.BT+=rate*dt; s.ror=rate*60; if(s.BT>s.maxBT)s.maxBT=s.BT;
 s.rorSm+=(s.ror-s.rorSm)*(1-Math.exp(-dt/20));
 s.t+=dt;
 const T=s.BT;
 if(s.fcAt===null&&T>=s.fcT){s.fcAt=s.t;s.events.push({k:'fc',t:s.t,BT:T});}
 if(s.fcAt!==null&&s.scAt===null&&T>=s.scT){s.scAt=s.t;s.events.push({k:'sc',t:s.t,BT:T});}
 if(s.fcAt!==null)s.devSec=s.t-s.fcAt;
 chem(s,dt);
 if(T<145&&s.Tair>s.scorchT)s.scorch+=clamp((s.Tair-s.scorchT)/50)*0.014*(1.6-b.density)*dt;
 if(T>150&&s.rorSm<s.bakeT)s.bake+=0.012*clamp((s.bakeT-s.rorSm)/s.bakeT)*dt;
}
// The reactions themselves: they only care about bean temperature, so they keep going on the cooling tray.
function chem(s,dt){
 const T=s.BT;
 const wM=smooth(140,165,T)*(1-smooth(205,225,T));
 const dM=0.0016*wM*(0.5+s.amino)*dt; s.M+=dM; s.amino=Math.max(0,s.amino-dM*0.5); s.sugar=Math.max(0,s.sugar-dM*0.15);
 const wC=smooth(170,185,T)*(1-smooth(215,235,T));
 const dC=0.0032*wC*s.sugar*dt; s.C+=dC; s.sugar=Math.max(0,s.sugar-dC*0.7);
 const wB=smooth(210,240,T);
 const dBs=0.002*wB*(0.5+s.sugar+s.C)*dt; s.B+=dBs; s.sugar=Math.max(0,s.sugar-dBs*0.3);
 const la=0.008*smooth(180,225,T)*s.acid*dt; s.acid-=la; s.B+=0.6*la;
 s.ester*=1-(0.004*smooth(185,225,T)+0.00025*smooth(140,200,T))*dt;
 s.floral*=1-(0.0065*smooth(170,215,T)+0.0004*smooth(140,200,T))*dt;
 s.ferm*=1-0.003*smooth(190,230,T)*dt;
 s.S+=0.008*smooth(218,245,T)*dt;
}
// After the drop: beans cool on the tray, and keep roasting until they're cool enough. A slow tray = extra development.
function coast(s){
 const c=s.kit?s.kit.cooling:0;s.dropBT=s.BT;s.coastHot=0;
 if(!(c>0))return s;
 const dt=0.5;let n=0;
 while(s.BT>150&&n<2000){s.BT-=c*dt;if(s.BT>=185)s.coastHot+=dt;chem(s,dt);n++;}
 return s;
}

const TAGS={
 floral:'floral',citrus:'citrus',berry:'berry',stone:'stone fruit',tropical:'tropical',winey:'winey',
 honey:'honey',caramel:'caramel',chocolate:'chocolate',nutty:'nutty',spice:'spice',smoke:'smoky',bitter:'bitter'};
const FLAWS={grassy:'grassy',cereal:'cereal',sour:'sour',baked:'baked',scorched:'scorched',ashy:'ashy',rubbery:'rubbery',gassy:'gassy',stale:'stale'};

/* ===== RESTING: degassing and staleness =====
   A fresh roast is full of CO2. The gas masks flavour and makes the cup sharp, fizzy and hollow ("gassy").
   As the gas leaves, it stops shielding the beans and oxygen gets in. Oxidation builds up day by day and
   stales the aromatics, fragile ones first: florals, then fruit and acids, then sweetness. At the end it tastes of the bag.
   Darker roasts are more cracked and oilier: they degas faster AND stale sooner. Nothing here is per-bean. */
function rest(s,days){
 const R=clamp((s.maxBT-190)/50);
 const tauG=3.2-1.6*R,k=(0.06+0.06*R)*(s.bagStale||1);      // gas half-life-ish (days), oxidation per unshielded day
 let ox=0;for(let d=1;d<=days;d++)ox+=(1-Math.exp(-d/tauG))*k;
 const gas=Math.exp(-days/tauG);
 return{days:days,gas:gas,ox:ox,gasEx:clamp((gas-0.25)/0.75),staleEx:clamp((ox-0.7)/1.2,0,1.2)};
}
// Best-between window, read off the model: first day the gas stops masking, last day before oxidation shows.
function restWindow(s){
 let a=0;while(a<60&&rest(s,a).gasEx>0)a++;
 let b=a;while(b<120&&rest(s,b+1).staleEx<=0)b++;
 return{from:a,to:b};
}
function restState(r){
 if(r.gasEx>0)return{k:'gassy',label:'Still degassing'};
 if(r.staleEx<=0)return{k:'peak',label:'At its best'};
 if(r.staleEx<0.45)return{k:'fading',label:'Fading'};
 if(r.staleEx<0.88)return{k:'stale',label:'Stale'};
 return{k:'cardboard',label:'Cardboard'};
}

function levelName(BT,cracked){
 if(BT<196)return cracked?'Light':'Pre-crack';
 if(BT<205)return 'Light';
 if(BT<212)return 'Medium-light';
 if(BT<220)return 'Medium';
 if(BT<228)return 'Medium-dark';
 if(BT<238)return 'Dark';
 return 'Charcoal';
}

// age (days on the shelf) is optional: leave it out to taste the roast at its best.
function profile(s,age){
 const b=s.bean,BT=s.maxBT,dev=s.devSec;
 const R=clamp((BT-190)/50);
 const bakeN=clamp(s.bake),scN=clamp(s.scorch);
 const flat=1-0.55*bakeN;
 const acidR=s.acid*flat;
 const dull=1-0.45*bakeN;
 // robusta: twice the caffeine and harsh chlorogenic acids. Big body and crema, blunt bitterness, a rubbery edge that roasting darker only partly hides
 const rob=b.robusta?1:0;
 const tags={
  floral:s.floral*14*flat,
  citrus:acidR*10*b.citrusW,
  berry:s.ester*12*b.fruit.berry*flat,
  stone:s.ester*12*b.fruit.stone*flat,
  tropical:s.ester*12*b.fruit.tropical*flat,
  winey:s.ferm*11,
  honey:s.sugar*8*(1-smooth(0.1,0.6,s.C)),
  caramel:s.C*14*dull,
  chocolate:(s.M*15*b.mail.choc+s.B*2)*dull,
  nutty:s.M*15*b.mail.nutty*dull,
  spice:s.M*15*b.mail.spice*dull,
  smoke:s.S*10,
  bitter:s.B*9+2.5*rob};
 // aromatics only exist once heat has built them: raw beans taste of almost nothing nice
 const ripe=0.08+0.92*smooth(130,197,s.maxBT);
 for(const k in tags)if(k!=='smoke'&&k!=='bitter')tags[k]*=ripe;
 // resting: gas hides everything a bit; oxygen eats the fragile stuff first
 const aged=age==null?null:rest(s,age);
 const gEx=aged?aged.gasEx:0,xEx=aged?aged.staleEx:0;
 const FADE={floral:.9,citrus:.7,berry:.7,stone:.7,tropical:.7,winey:.5,honey:.6,caramel:.35,chocolate:.25,nutty:.35,spice:.3};
 for(const k in FADE)tags[k]*=(1-0.5*gEx)*Math.max(0,1-FADE[k]*xEx);
 for(const k in tags)tags[k]=clamp(tags[k],0,10);
 const flaws={
  grassy:clamp(1-dev/15)*9,
  cereal:clamp(1-dev/45)*5.5,
  sour:clamp(1-dev/35)*s.acid*7,
  baked:bakeN*9,
  scorched:scN*9,
  ashy:clamp((s.S-0.3)*12),
  rubbery:rob*4.6*(1-0.5*R),
  gassy:gEx*7,
  stale:xEx*8.5};
 for(const k in flaws)flaws[k]=clamp(flaws[k],0,10);
 const bars={
  acidity:clamp(acidR*10*(1-0.5*xEx)+flaws.sour*0.3+flaws.gassy*0.3,0,10),
  sweetness:clamp((s.sugar*0.7+s.C*0.9+s.M*0.3)*10*(1-0.3*xEx)*(1-0.25*rob),0,10),
  body:clamp(b.lipid*10*(0.5+0.9*R)+4*rob,0,10),
  bitterness:clamp(s.B*10+s.S*5+3.5*rob,0,10)};
 const crimesX=[];
 if(s.fcAt===null)crimesX.push({k:'nocrack',sev:2,msg:'First crack never came. These are warm green beans.'});
 if(s.maxBT<115)crimesX.push({k:'cold',sev:2,msg:'You did not roast these. You warmed them up a bit.'});
 if(s.maxBT>=246)crimesX.push({k:'fuel',sev:2,msg:'This is fuel, not coffee.'});
 else if(s.maxBT>=238)crimesX.push({k:'char',sev:1,msg:'Charcoal. The beans did not consent.'});
 const dtr=s.t>0?dev/s.t:0;
 const sc=scoreCup(tags,flaws,bars,{acid:b.acid,dtrOK:(dtr>=0.13&&dtr<=0.24)?1:0,diff:b.diff,extra:crimesX});
 const crimes=sc.crimes,crimePenalty=sc.crimePenalty,score=sc.score;
 const ret={floral:b.floral?s.floral/b.floral:0,ester:b.ester?s.ester/b.ester:0,acid:b.acid?s.acid/b.acid:0,ferm:b.ferm?s.ferm/b.ferm:0,sugar:b.sugar?s.sugar/b.sugar:0};
 return{age:aged?age:null,rest:aged,window:restWindow(s),maxBT:s.maxBT,ret,crimes,crimePenalty,tags,flaws,bars,score,R,level:levelName(BT,s.fcAt!==null),DTR:s.t>0?dev/s.t:0,dev,total:s.t,dropBT:s.dropBT!=null?s.dropBT:s.BT,coastHot:s.coastHot||0};
}

/* The cup score and the coffee crimes, worked out from what the cup tastes of. Shared by single roasts and blends.
   ctx: acid = how bright the beans are by nature (for "balanced"), dtrOK = 0 to 1 share with a sensible
   development ratio, diff = how fussy the beans are (higher ceiling), extra = crimes that aren't flaws (never cracked etc). */
function scoreCup(tags,flaws,bars,ctx){
 const strong=Object.entries(tags).filter(([k,v])=>v>=3&&k!=='bitter'&&k!=='smoke').length;
 let fl=0,worst=0;for(const k in flaws){fl+=flaws[k];worst=Math.max(worst,flaws[k]);}
 const fam=[(tags.floral+tags.citrus+tags.berry+tags.stone+tags.tropical)>=3.5,(tags.honey+tags.caramel)>=4,(tags.chocolate+tags.nutty+tags.spice)>=4,bars.body>=4.5].filter(Boolean).length;
 const balanced=bars.acidity>=Math.min(3.5,ctx.acid*6)&&bars.sweetness>=4.5&&bars.bitterness<=3.5;
 const clean=worst<1.5;
 let score=60+1.6*Math.min(5,strong)+(balanced?4:0)+(clean?4:0)+3*ctx.dtrOK+(fam>=4?4:fam===3?3:fam===2?1.5:0)+(ctx.diff-1)*1.5*(clean?1:0);
 score-=1.5*Math.min(fl,30)*0.8+Math.max(0,tags.smoke-2)*1.4+Math.max(0,tags.bitter-4)*1.2;
 // --- coffee crimes: flaws past 50% / 75% of their bar, plus extreme roast levels ---
 const CR={grassy:['Technically still a plant.','You have roasted a lawn.'],cereal:['Breakfast, but make it a crime.','Uncooked porridge in a bag.'],sour:['Lemon pith wearing a coffee label.','Battery acid, lightly seasoned.'],baked:['A biscuit that gave up halfway.','Cardboard with ambitions.'],scorched:['Singed round the edges.','Burnt rubber with a price tag.'],ashy:['A cold fireplace in a hot cup.','You are selling ash.'],gassy:['Fizzy. Coffee should not fizz.','A shaken can of cola pretending to be coffee.'],stale:['It has been sitting in the cupboard, thinking.','Cardboard, lightly brewed.'],rubbery:['Hot tyre, lightly brewed.','A bicycle inner tube, steeped.']};
 const crimes=[];
 for(const k in flaws){const v=flaws[k];if(v>=7.5)crimes.push({k:k,sev:2,msg:CR[k][1]});else if(v>=5)crimes.push({k:k,sev:1,msg:CR[k][0]});}
 ctx.extra.forEach(c=>crimes.push(Object.assign({},c)));
 let crimePenalty=0;crimes.forEach(c=>{c.pts=c.sev===2?9:4;crimePenalty+=c.pts;});
 score-=crimePenalty;
 score=clamp(Math.round(score),5,96);
 return{score,crimes,crimePenalty};
}

/* ===== BLENDS: 2 or 3 roasted batches mixed by share =====
   Nothing new is invented: each part is tasted at its own age with profile(), then the flavours, flaws and bars are mixed
   by share, and the mix is scored with the same rules as a single roast (scoreCup). So a blend can beat its parts
   (a bright coffee plus a chocolatey one can reach balance and more flavour families than either alone), and a small
   flaw can hide in a big blend. Big crimes don't hide: a never-cracked or charcoal part at BLEND.hide share or more
   brings its crime with it; below that it is "smuggled in" as a misdemeanour.
   parts: [{s: roast state (with bean), w: share (any scale, normalised here), age: days on the shelf or null for at its best}] */
const BLEND={maxParts:3,minShare:0.1,hide:0.2};
function blendProfile(parts){
 const tot=parts.reduce((a,x)=>a+x.w,0)||1;
 const P=parts.map(x=>({w:x.w/tot,s:x.s,bean:x.s.bean,age:x.age==null?null:x.age,p:profile(x.s,x.age)}));
 const mix=key=>{const o={};for(const k in P[0].p[key])o[k]=P.reduce((a,x)=>a+x.w*x.p[key][k],0);return o;};
 const tags=mix('tags'),flaws=mix('flaws'),bars=mix('bars'),ret=mix('ret');
 const avg=f=>P.reduce((a,x)=>a+x.w*f(x),0);
 const extra=[],STRUCT={nocrack:1,cold:1,fuel:1,char:1};
 P.forEach(x=>x.p.crimes.filter(c=>STRUCT[c.k]).forEach(c=>{
  const name=x.bean.name+' ('+Math.round(x.w*100)+'%)';
  const cr=x.w>=BLEND.hide?{k:c.k,sev:c.sev,msg:c.msg+' That\'s the '+name+'.'}:{k:c.k,sev:1,msg:'Smuggled in: '+c.msg.charAt(0).toLowerCase()+c.msg.slice(1)+' Only the '+name+', but we noticed.'};
  const old=extra.find(e=>e.k===cr.k);if(!old)extra.push(cr);else if(cr.sev>old.sev)extra[extra.indexOf(old)]=cr;}));
 const sc=scoreCup(tags,flaws,bars,{acid:avg(x=>x.bean.acid),dtrOK:avg(x=>(x.p.DTR>=0.13&&x.p.DTR<=0.24)?1:0),diff:avg(x=>x.bean.diff),extra:extra});
 const aged=P.every(x=>x.p.rest)?{gasEx:avg(x=>x.p.rest.gasEx),staleEx:avg(x=>x.p.rest.staleEx),gas:avg(x=>x.p.rest.gas),ox:avg(x=>x.p.rest.ox)}:null;
 const maxBT=avg(x=>x.p.maxBT);
 return{blend:true,parts:P.map(x=>({bean:x.bean,w:x.w,age:x.age,p:x.p})),age:null,rest:aged,window:null,maxBT,ret,crimes:sc.crimes,crimePenalty:sc.crimePenalty,
  tags,flaws,bars,score:sc.score,R:clamp((maxBT-190)/50),level:'Blend',DTR:avg(x=>x.p.DTR),dev:avg(x=>x.p.dev),total:avg(x=>x.p.total),dropBT:avg(x=>x.p.dropBT),coastHot:0};
}
// When is a blend at its best? Only while every part is: from the last part to finish degassing to the first part to go stale.
// parts: [{s, roastDay}] -> {from, to} as day numbers (from > to means the parts are never at their best together).
function blendWindow(parts){
 let from=-Infinity,to=Infinity;parts.forEach(x=>{const W=restWindow(x.s);from=Math.max(from,x.roastDay+W.from);to=Math.min(to,x.roastDay+W.to);});
 return{from,to};
}

/* ===== BUYERS come from data/buyers.js =====
   A buyer judges a bag by tasting it at its current age (profile(s, age)) against one of their briefs.
   Every check reads straight off the flavour engine: tags, the four cup bars, the cup score, flaws and crimes. */
const TAG_FAMILIES={fruity:['berry','stone','tropical'],sweet:['honey','caramel'],roasty:['chocolate','nutty','spice']};
const TAG_WORDS={floral:'florals',citrus:'citrus',berry:'berry',stone:'stone fruit',tropical:'tropical fruit',winey:'winey ferment',honey:'honey',caramel:'caramel',chocolate:'chocolate',nutty:'nuttiness',spice:'spice',smoke:'smoke',bitter:'bitterness',fruity:'fruit',sweet:'sweetness (honey or caramel)',roasty:'chocolate, nuts or spice'};
const BAR_KEYS=['acidity','sweetness','body','bitterness'];
const MOODS=['delighted','happy','meh','refused','expired'];
// optional moods: what they say when re-ordering a blend they loved, and when it stops coming. {blend} = the blend's name, {since} = the day they first loved it
const MOODS_OPT=['repeat','discontinued'];
function tagValue(p,k){return TAG_FAMILIES[k]?Math.min(10,TAG_FAMILIES[k].reduce((a,x)=>a+(p.tags[x]||0),0)):(p.tags[k]||0);}

function checkBuyers(list){
 const ok=[],problems=[],warnings=[],ids={};
 if(!Array.isArray(list)){problems.push('The browser could not read the buyer file at all. Most likely a missing comma, bracket or quote somewhere. The checker (node tools/check-data.js) finds the exact line.');return{ok,problems,warnings};}
 const isText=v=>typeof v==='string'&&v.trim().length>0;
 const num=(v,a,b,label,bad)=>{if(typeof v!=='number'||!isFinite(v))bad.push(label+' should be a number'+(typeof v==='string'?' (no quotes round numbers)':''));else if(v<a||v>b)bad.push(label+' is '+v+', should be between '+a+' and '+b);};
 const KNOWN=['id','name','kind','blurb','tier','unlockAfter','pays','patience','crimes','tolerance','lines','briefs'];
 list.forEach((b,i)=>{
  const who='Buyer '+(i+1)+(b&&isText(b.name)?' ('+b.name+')':'');const bad=[];
  if(!b||typeof b!=='object'||Array.isArray(b)){problems.push(who+': is not a { ... } block.');return;}
  ['id','name','kind','blurb'].forEach(k=>{if(!isText(b[k]))bad.push(k+' should be some words in "quotes"');});
  num(b.tier,1,5,'tier',bad);if(typeof b.tier==='number'&&Math.round(b.tier)!==b.tier)bad.push('tier should be a whole number');
  num(b.unlockAfter,0,100,'unlockAfter',bad);
  num(b.pays,1,500,'pays',bad);num(b.patience,1,30,'patience',bad);num(b.crimes,0,2,'crimes',bad);
  if(typeof b.crimes==='number'&&Math.round(b.crimes)!==b.crimes)bad.push('crimes should be 0, 1 or 2');
  if(!b.tolerance||typeof b.tolerance!=='object')bad.push('tolerance should be a { ... } group with "gassy" and "stale"');
  else{num(b.tolerance.gassy,0,10,'tolerance.gassy',bad);num(b.tolerance.stale,0,10,'tolerance.stale',bad);}
  if(!b.lines||typeof b.lines!=='object')bad.push('lines should be a { ... } group of moods');
  else{MOODS.forEach(m=>{const l=b.lines[m];if(!Array.isArray(l)||!l.length||!l.every(isText))bad.push('lines.'+m+' should be a list of sayings in [ "quotes" ]');});
   MOODS_OPT.forEach(m=>{const l=b.lines[m];if(l!==undefined&&(!Array.isArray(l)||!l.length||!l.every(isText)))bad.push('lines.'+m+' should be a list of sayings in [ "quotes" ] (or leave it out)');});
   for(const m in b.lines)if(MOODS.indexOf(m)<0&&MOODS_OPT.indexOf(m)<0)warnings.push(who+': lines has a mood "'+m+'", which the game doesn\'t use. Moods are '+MOODS.concat(MOODS_OPT).join(', ')+'.');}
  if(!Array.isArray(b.briefs)||!b.briefs.length)bad.push('briefs should be a list with at least one order in it');
  else b.briefs.forEach((r,j)=>{
   const w='brief '+(j+1);
   if(!r||typeof r!=='object'){bad.push(w+' is not a { ... } block');return;}
   if(!isText(r.text))bad.push(w+' needs a "text"');
   num(r.minScore,0,100,w+' minScore',bad);
   if(r.blend!==undefined&&typeof r.blend!=='boolean')bad.push(w+' blend should be true or false (no quotes)');
   if(r.want!==undefined){if(!r.want||typeof r.want!=='object')bad.push(w+' want should be a { ... } group');
    else for(const k in r.want){if(!(k in TAG_WORDS))bad.push(w+' wants "'+k+'", which isn\'t a flavour the game knows');else num(r.want[k],0,10,w+' want.'+k,bad);}}
   ['min','max'].forEach(mm=>{if(r[mm]===undefined)return;if(!r[mm]||typeof r[mm]!=='object'){bad.push(w+' '+mm+' should be a { ... } group');return;}
    for(const k in r[mm]){if(BAR_KEYS.indexOf(k)<0)bad.push(w+' '+mm+' has "'+k+'", which isn\'t a cup bar ('+BAR_KEYS.join(', ')+')');else num(r[mm][k],0,10,w+' '+mm+'.'+k,bad);}});
   for(const k in r)if(['text','want','min','max','minScore','blend'].indexOf(k)<0)warnings.push(who+': '+w+' has "'+k+'", which the game doesn\'t use. Typo?');
  });
  for(const k in b)if(KNOWN.indexOf(k)<0)warnings.push(who+': has "'+k+'", which the game doesn\'t use. Typo?');
  if(isText(b.id)){if(ids[b.id])bad.push('id "'+b.id+'" is already used by '+ids[b.id]);else ids[b.id]=b.name||('buyer '+(i+1));}
  if(bad.length)problems.push(who+': '+bad.join('; ')+'. Skipped this buyer.');else ok.push(b);
 });
 if(!ok.length&&!problems.length)problems.push('The buyer list is empty.');
 if(ok.length&&!ok.some(b=>b.tier===1||b.unlockAfter===0))warnings.push('No buyer is open from the start (tier 1, or unlockAfter 0), so nobody will ever order. The lowest tier is opened anyway.');
 return{ok,problems,warnings};
}
let BUYER_CHECK;try{BUYER_CHECK=checkBuyers(dataList('buyers'));}catch(e){if(!IN_NODE)throw e;BUYER_CHECK={ok:[],problems:[e.message],warnings:[]};}
const BUYERS=BUYER_CHECK.ok;

// Judge one bag (p = profile at its current age) against one brief. Returns the verdict and every check, in words.
/* What a buyer remembers about a blend they loved: its name, its strongest flavours, its bars and score.
   A repeat order is judged on tasting like that again (brief.like), and on the label (opts.label). */
function blendMemory(p,name){
 const tags={};for(const k in p.tags)tags[k]=Math.round(p.tags[k]*10)/10;
 const bars={};BAR_KEYS.forEach(k=>bars[k]=Math.round(p.bars[k]*10)/10);
 return{name:name,tags:tags,bars:bars,score:p.score};
}
function repeatBrief(mem,text){return{text:text,like:mem,minScore:Math.max(35,mem.score-6)};}
function judge(buyer,brief,p,opts){
 const checks=[];let pts=0,max=0;
 const add=(ok,text,gain,loss,weight)=>{checks.push({ok:ok,text:text});max+=weight;pts+=ok===true?gain:ok==='half'?gain/2:-loss;};
 // crimes: refused outright if worse than they tolerate; tolerated ones still cost a little
 const worst=p.crimes.reduce((m,c)=>Math.max(m,c.sev),0);
 if(worst>buyer.crimes){
  const c=p.crimes.filter(x=>x.sev>buyer.crimes)[0];
  checks.push({ok:false,text:'Coffee '+(c.sev===2?'felony':'crime')+': "'+c.msg+'" They don\'t accept '+(buyer.crimes===0?'any coffee crimes':'felonies')+'.'});
  return{verdict:'refused',checks:checks,pay:0,rep:-1,ratio:-1};
 }
 p.crimes.forEach(c=>{checks.push({ok:false,text:'They let a misdemeanour slide: "'+c.msg+'"'});pts-=1;});
 if(brief.blend)add(!!p.blend,'Wanted a blend: '+(p.blend?'and got one':'this is a single origin'),2,2,2);
 if(brief.like){const L=brief.like;
  for(const k in L.tags){if(L.tags[k]<1.5)continue;const v=p.tags[k]||0,d=Math.abs(v-L.tags[k]),ok=d<=0.9?true:d<=1.6?'half':false;
   add(ok,'The '+TAG_WORDS[k]+' they remember: '+(ok===true?'spot on':ok==='half'?'close, not quite':v<L.tags[k]?'where did it go?':'far too much of it now'),2,3,2);}
  for(const k in p.tags){const was=L.tags[k]||0;if(was<1.5&&p.tags[k]>=2.5&&p.tags[k]-was>=1.5)add(false,'Something new crept in: '+TAG_WORDS[k]+'. Not what they ordered.',0,3,1);}
  BAR_KEYS.forEach(k=>{const v=p.bars[k],d=Math.abs(v-L.bars[k]),ok=d<=1?true:d<=2?'half':false;
   add(ok,k.charAt(0).toUpperCase()+k.slice(1)+' like last time: '+(ok===true?'yes':ok==='half'?'nearly':v<L.bars[k]?'less than before':'more than before'),1,2,1);});
  if(opts&&typeof opts.label==='string'){if(opts.label===L.name)checks.push({ok:true,text:'Same name on the bag. A familiar label goes a long way.'});
   else{checks.push({ok:false,text:'The bag says "'+opts.label+'", not '+L.name+'. They noticed.'});pts-=1;}}
 }
 const want=brief.want||{};
 for(const k in want){const v=tagValue(p,k),need=want[k];
  const ok=v>=need?true:v>=need*0.5?'half':false;
  add(ok,'Wanted '+TAG_WORDS[k]+': '+(ok===true?(v>=need+3?'loads of it':'there it is'):ok==='half'?'a hint of it, not enough':'barely any'),2,2,2);}
 const mn=brief.min||{},mx=brief.max||{};
 for(const k in mn){const v=p.bars[k],ok=v>=mn[k];add(ok,'Needed '+(k==='body'?'some body':'enough '+k)+': '+(ok?'yes':'came up short'),1,1+Math.floor((mn[k]-v)/2),1);}
 for(const k in mx){const v=p.bars[k],ok=v<=mx[k];add(ok,(k==='acidity'?'Acidity had to stay gentle':k==='bitterness'?'Bitterness had to stay low':k==='body'?'Body had to stay light':'Sweetness had to stay restrained')+': '+(ok?'it did':k==='acidity'?'too sharp':k==='bitterness'?'too bitter':'too much'),1,1+Math.floor((v-mx[k])/2),1);}
 const sc=p.score,need=brief.minScore;
 if(sc>=need){checks.push({ok:true,text:'Cup quality: '+(sc>=need+8?'well above what they hoped for':'good enough for them')});pts+=sc>=need+8?3:2;}
 else{checks.push({ok:false,text:'Cup quality: below their bar'+(need-sc>=10?', by a lot':'')});pts-=2+Math.floor((need-sc)/5);}
 max+=3;
 const g=p.flaws.gassy||0,st=p.flaws.stale||0;
 if(g>buyer.tolerance.gassy){checks.push({ok:false,text:'Too fresh: it was still gassy when they brewed it'});pts-=3;}
 if(st>buyer.tolerance.stale){checks.push({ok:false,text:'Too old: '+(st>=7.5?'it tastes of the bag':'it had gone stale')});pts-=3;}
 if(g<=buyer.tolerance.gassy&&st<=buyer.tolerance.stale&&(g>0.5||st>0.5))checks.push({ok:true,text:'Freshness: not perfect, but they\'ll live with it'});
 else if(g<=0.5&&st<=0.5)checks.push({ok:true,text:'Freshness: rested and at its best'});
 const ratio=max>0?pts/max:0;
 const verdict=ratio>=0.9?'delighted':ratio>=0.65?'happy':ratio>=0.25?'meh':'refused';
 const PAY={delighted:1.4,happy:1,meh:0.5,refused:0},REP={delighted:2,happy:1,meh:0,refused:-1};
 return{verdict:verdict,checks:checks,pay:Math.round(buyer.pays*PAY[verdict]),rep:REP[verdict],ratio:ratio};
}

/* ===== UPGRADES come from data/upgrades.js: each one sets some kit knobs ===== */
function checkUpgrades(list){
 const ok=[],problems=[],warnings=[],ids={};
 if(!Array.isArray(list)){problems.push('The browser could not read the upgrades file at all. Most likely a missing comma, bracket or quote somewhere. The checker (node tools/check-data.js) finds the exact line.');return{ok,problems,warnings};}
 list.forEach((u,i)=>{
  const who='Upgrade '+(i+1)+(u&&typeof u.name==='string'?' ('+u.name+')':'');const bad=[];
  if(!u||typeof u!=='object'||Array.isArray(u)){problems.push(who+': is not a { ... } block.');return;}
  ['id','name','blurb'].forEach(k=>{if(typeof u[k]!=='string'||!u[k].trim())bad.push(k+' should be some words in "quotes"');});
  if(typeof u.price!=='number'||!(u.price>=0&&u.price<=10000))bad.push('price should be a number from 0 up'+(typeof u.price==='string'?' (no quotes round numbers)':''));
  if(!u.effect||typeof u.effect!=='object'||!Object.keys(u.effect).length)bad.push('effect should be a { ... } group with at least one of: '+Object.keys(KIT_KNOBS).join(', '));
  else for(const k in u.effect){const r=KIT_KNOBS[k],v=u.effect[k];
   if(!r)bad.push('effect has "'+k+'", which isn\'t a kit setting ('+Object.keys(KIT_KNOBS).join(', ')+')');
   else if(typeof v!=='number'||!isFinite(v))bad.push('effect.'+k+' should be a number');
   else if(v<r[0]||v>r[1])bad.push('effect.'+k+' is '+v+', should be between '+r[0]+' and '+r[1]);}
  for(const k in u)if(['id','name','blurb','price','effect'].indexOf(k)<0)warnings.push(who+': has "'+k+'", which the game doesn\'t use. Typo?');
  if(typeof u.id==='string'){if(ids[u.id])bad.push('id "'+u.id+'" is already used by '+ids[u.id]);else ids[u.id]=u.name||('upgrade '+(i+1));}
  if(bad.length)problems.push(who+': '+bad.join('; ')+'. Skipped this upgrade.');else ok.push(u);
 });
 return{ok,problems,warnings};
}
let UPGRADE_CHECK;try{UPGRADE_CHECK=checkUpgrades(dataList('upgrades'));}catch(e){if(!IN_NODE)throw e;UPGRADE_CHECK={ok:[],problems:[e.message],warnings:[]};}
const UPGRADES=UPGRADE_CHECK.ok;
// The kit you have: the starter roaster, with every owned upgrade applied in file order.
function kitFor(ownedIds){
 const k=Object.assign({},STARTER_KIT);
 UPGRADES.forEach(u=>{if(ownedIds.indexOf(u.id)>=0)Object.assign(k,u.effect);});
 return k;
}
const FULL_KIT=kitFor(UPGRADES.map(u=>u.id));

if(typeof module!=='undefined')module.exports={blendMemory,repeatBrief,MOODS_OPT,BLEND,blendProfile,blendWindow,scoreCup,BEANS,UPGRADES,UPGRADE_CHECK,checkUpgrades,kitFor,STARTER_KIT,CLASSIC_KIT,FULL_KIT,coast,chem,BEAN_CHECK,BUYERS,BUYER_CHECK,checkBuyers,judge,tagValue,TAG_FAMILIES,checkBeans,readDataFile,newRoast,step,profile,rest,restWindow,restState,clamp,smooth};
