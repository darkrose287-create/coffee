// Checks the game's data files and says, in plain words, what's wrong and roughly where.
// Run: node tools/check-data.js
let E;
try{E=require('../roastery/engine.js');}
catch(e){console.log('✗ '+e.message);console.log('\nFix that, then run this again.');process.exit(1);}
let failed=false;
[['beans',E.BEAN_CHECK],['buyers',E.BUYER_CHECK],['upgrades',E.UPGRADE_CHECK]].forEach(([name,c])=>{
 console.log((c.problems.length?'✗':'✓')+' '+name+': '+c.ok.length+' good ('+c.ok.map(b=>b.name).join(', ')+')');
 c.problems.forEach(p=>{console.log('   problem: '+p);failed=true;});
 c.warnings.forEach(w=>console.log('   note: '+w));
});
console.log(failed?'\nAnything with a problem is skipped in the game until it is fixed.':'\nAll good. Refresh the game to see your changes.');
process.exit(failed?1:0);
