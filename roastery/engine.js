/* ===== ROAST ENGINE v0 =====
   Beans carry hidden precursors (sugar, acid, esters, florals, amino, ferment).
   Heat + time turn them into products (caramel, maillard, bitter, smoke).
   Flavour tags EMERGE from what's left at drop. Nothing is hand-assigned per roast. */
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const rnd=(a,b)=>a+Math.random()*(b-a);

const BEANS=[
 {id:'col',name:'Colombia Huila',proc:'Washed',blurb:'Balanced and forgiving. Stone fruit, a little citrus, caramel waiting to happen.',
  diff:1,density:.80,fcTemp:196,sugar:.70,acid:.70,ester:.50,floral:.15,amino:.55,lipid:.50,ferm:.05,
  citrusW:.55,fruit:{berry:.1,stone:.7,tropical:.2},mail:{nutty:.35,choc:.45,spice:.2}},
 {id:'eth',name:'Ethiopia Guji',proc:'Natural',blurb:'Blueberry jam and mischief. Low density, so it heats fast and scorches easily.',
  diff:3,density:.55,fcTemp:194,sugar:.60,acid:.75,ester:.80,floral:.60,amino:.45,lipid:.35,ferm:.35,
  citrusW:.40,fruit:{berry:.70,stone:.2,tropical:.1},mail:{nutty:.1,choc:.3,spice:.6}},
 {id:'bra',name:'Brazil Cerrado',proc:'Pulped natural',blurb:'A chocolate bear hug. Dense, sweet, low acid. Hard to ruin, hard to make sparkle.',
  diff:1,density:.90,fcTemp:198,sugar:.85,acid:.30,ester:.10,floral:.02,amino:.70,lipid:.65,ferm:.08,
  citrusW:.2,fruit:{berry:.2,stone:.6,tropical:.2},mail:{nutty:.5,choc:.45,spice:.05}},
 {id:'ana',name:'Colombia Anaerobic',proc:'96h ferment',blurb:'Weird on purpose. Tropical, boozy, one bad roast from vinegar. Handle with respect.',
  diff:3,density:.65,fcTemp:195,sugar:.75,acid:.60,ester:.90,floral:.30,amino:.40,lipid:.40,ferm:.75,
  citrusW:.20,fruit:{berry:.25,stone:.15,tropical:.60},mail:{nutty:.2,choc:.3,spice:.5}}
];

function newRoast(bean){
 return {bean,t:0,BT:90,Tair:215,heat:62,heatEff:62,drift:0,driftV:0,
  sugar:bean.sugar,acid:bean.acid,ester:bean.ester,floral:bean.floral,amino:bean.amino,ferm:bean.ferm,
  C:0,M:0,B:0,S:0,bake:0,scorch:0,maxBT:90,
  fcAt:null,scAt:null,devSec:0,fcT:bean.fcTemp+rnd(-1.5,1.5),scT:224+rnd(-2,2),
  ror:0,rorSm:0,events:[],
  amp:0.7+0.3*bean.diff,                 // gas wobble grows with temperament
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
 s.Tair+=(target-s.Tair)*(1-Math.exp(-dt/18));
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
 // --- chemistry ---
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
 if(T<145&&s.Tair>s.scorchT)s.scorch+=clamp((s.Tair-s.scorchT)/50)*0.014*(1.6-b.density)*dt;
 if(T>150&&s.rorSm<s.bakeT)s.bake+=0.012*clamp((s.bakeT-s.rorSm)/s.bakeT)*dt;
}

const TAGS={
 floral:'floral',citrus:'citrus',berry:'berry',stone:'stone fruit',tropical:'tropical',winey:'winey',
 honey:'honey',caramel:'caramel',chocolate:'chocolate',nutty:'nutty',spice:'spice',smoke:'smoky',bitter:'bitter'};
const FLAWS={grassy:'grassy',cereal:'cereal',sour:'sour',baked:'baked',scorched:'scorched',ashy:'ashy',gassy:'gassy',stale:'stale'};

/* ===== RESTING: degassing and staleness =====
   A fresh roast is full of CO2. The gas masks flavour and makes the cup sharp, fizzy and hollow ("gassy").
   As the gas leaves, it stops shielding the beans and oxygen gets in. Oxidation builds up day by day and
   stales the aromatics, fragile ones first: florals, then fruit and acids, then sweetness. At the end it tastes of the bag.
   Darker roasts are more cracked and oilier: they degas faster AND stale sooner. Nothing here is per-bean. */
function rest(s,days){
 const R=clamp((s.maxBT-190)/50);
 const tauG=3.2-1.6*R,k=0.06+0.06*R;      // gas half-life-ish (days), oxidation per unshielded day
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
  bitter:s.B*9};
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
  gassy:gEx*7,
  stale:xEx*8.5};
 for(const k in flaws)flaws[k]=clamp(flaws[k],0,10);
 const bars={
  acidity:clamp(acidR*10*(1-0.5*xEx)+flaws.sour*0.3+flaws.gassy*0.3,0,10),
  sweetness:clamp((s.sugar*0.7+s.C*0.9+s.M*0.3)*10*(1-0.3*xEx),0,10),
  body:clamp(b.lipid*10*(0.5+0.9*R),0,10),
  bitterness:clamp(s.B*10+s.S*5,0,10)};
 const strong=Object.entries(tags).filter(([k,v])=>v>=3&&k!=='bitter'&&k!=='smoke').length;
 let fl=0,worst=0;for(const k in flaws){fl+=flaws[k];worst=Math.max(worst,flaws[k]);}
 const fam=[(tags.floral+tags.citrus+tags.berry+tags.stone+tags.tropical)>=3.5,(tags.honey+tags.caramel)>=4,(tags.chocolate+tags.nutty+tags.spice)>=4,bars.body>=4.5].filter(Boolean).length;
 const balanced=bars.acidity>=Math.min(3.5,b.acid*6)&&bars.sweetness>=4.5&&bars.bitterness<=3.5;
 const clean=worst<1.5;
 const dtr=s.t>0?dev/s.t:0;
 let score=60+1.6*Math.min(5,strong)+(balanced?4:0)+(clean?4:0)+((dtr>=0.13&&dtr<=0.24)?3:0)+(fam>=4?4:fam===3?3:fam===2?1.5:0)+(b.diff-1)*1.5*(clean?1:0);
 score-=1.5*Math.min(fl,30)*0.8+Math.max(0,tags.smoke-2)*1.4+Math.max(0,tags.bitter-4)*1.2;
 // --- coffee crimes: flaws past 50% / 75% of their bar, plus extreme roast levels ---
 const CR={grassy:['Technically still a plant.','You have roasted a lawn.'],cereal:['Breakfast, but make it a crime.','Uncooked porridge in a bag.'],sour:['Lemon pith wearing a coffee label.','Battery acid, lightly seasoned.'],baked:['A biscuit that gave up halfway.','Cardboard with ambitions.'],scorched:['Singed round the edges.','Burnt rubber with a price tag.'],ashy:['A cold fireplace in a hot cup.','You are selling ash.'],gassy:['Fizzy. Coffee should not fizz.','A shaken can of cola pretending to be coffee.'],stale:['It has been sitting in the cupboard, thinking.','Cardboard, lightly brewed.']};
 const crimes=[];
 for(const k in flaws){const v=flaws[k];if(v>=7.5)crimes.push({k:k,sev:2,msg:CR[k][1]});else if(v>=5)crimes.push({k:k,sev:1,msg:CR[k][0]});}
 if(s.fcAt===null)crimes.push({k:'nocrack',sev:2,msg:'First crack never came. These are warm green beans.'});
 if(s.maxBT<115)crimes.push({k:'cold',sev:2,msg:'You did not roast these. You warmed them up a bit.'});
 if(s.maxBT>=246)crimes.push({k:'fuel',sev:2,msg:'This is fuel, not coffee.'});
 else if(s.maxBT>=238)crimes.push({k:'char',sev:1,msg:'Charcoal. The beans did not consent.'});
 let crimePenalty=0;crimes.forEach(c=>{c.pts=c.sev===2?9:4;crimePenalty+=c.pts;});
 score-=crimePenalty;
 score=clamp(Math.round(score),5,96);
 const ret={floral:b.floral?s.floral/b.floral:0,ester:b.ester?s.ester/b.ester:0,acid:b.acid?s.acid/b.acid:0,ferm:b.ferm?s.ferm/b.ferm:0,sugar:b.sugar?s.sugar/b.sugar:0};
 return{age:aged?age:null,rest:aged,window:restWindow(s),maxBT:s.maxBT,ret,crimes,crimePenalty,tags,flaws,bars,score,R,level:levelName(BT,s.fcAt!==null),DTR:s.t>0?dev/s.t:0,dev,total:s.t,dropBT:s.BT};
}

if(typeof module!=='undefined')module.exports={BEANS,newRoast,step,profile,rest,restWindow,restState,clamp,smooth};
