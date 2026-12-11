// Run all Phase 1 regression suites with Node. No dependencies required.
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const version=read('index.html').match(/<title>IRONFALL (\d+\.\d+\.\d+) /)?.[1];
if(!version)throw Error('Missing build identity');
for(const [file,expected] of [['README.md','Current version: **v'+version+' '],['CHANGELOG.md','## v'+version+' '],['docs/HANDOFF.md','**Playable build:** v'+version+' ']])if(!read(file).includes(expected))throw Error(file+' version mismatch');
const suites=['enemy-rout','vehicle-spacing','wheeled-steering','vehicle-turrets','mission-reliability','hostile-tracking','experimental-refit','weapon-specializations','operation-report','pause-debrief','route-briefing','dev-sandbox'];
for(const suite of suites){const result=spawnSync(process.execPath,[path.join(__dirname,suite+'.cjs')],{stdio:'inherit'});if(result.error)throw result.error;if(result.status!==0)throw Error(suite+' failed with '+result.status)}
console.log('Phase 1 regression suites passed for v'+version);
