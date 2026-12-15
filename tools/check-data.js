// Checks the game's data files and says, in plain words, what's wrong and roughly where.
// Run: node tools/check-data.js
const path=require('path');
let failed=false;
let E;
try{E=require('../roastery/engine.js');}
catch(e){console.log('✗ beans: '+e.message);console.log('\nFix that, then run this again.');process.exit(1);}
const c=E.BEAN_CHECK;
console.log((c.problems.length?'✗':'✓')+' beans: '+c.ok.length+' good ('+c.ok.map(b=>b.name).join(', ')+')');
c.problems.forEach(p=>{console.log('   problem: '+p);failed=true;});
c.warnings.forEach(w=>console.log('   note: '+w));
console.log(failed?'\nSome beans will be skipped in the game until those are fixed.':'\nAll good. Refresh the game to see your changes.');
process.exit(failed?1:0);
