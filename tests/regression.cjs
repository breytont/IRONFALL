// Run node tests/regression.cjs from a checkout. Opt into a full simulated mission with --pilot.
const {execFileSync}=require('node:child_process');
const {join}=require('node:path');
const groups=['campaign-balance','dev-sandbox','field-engineering','field-offers','field-refit',
  'weapon-foundations','mech-gait','vehicle-tactics','combined-arms','encounters','continuous-operations'];
for(const test of groups)execFileSync(process.execPath,[join(__dirname,test+'.cjs')],{stdio:'inherit'});
if(process.argv.includes('--pilot'))execFileSync(process.execPath,[join(__dirname,'continuous-operations.cjs'),'--pilot'],{stdio:'inherit'});
