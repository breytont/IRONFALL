// Pure report aggregates and HUD cadence. Run: node tests/operation-report.cjs.
const fs=require('node:fs'),path=require('node:path');
const s=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const code='const BUILD_VERSION='+JSON.stringify(s.match(/<title>IRONFALL ([^ ]+)/)[1])+';\n'+s.slice(s.indexOf('function makeRunReport87('),s.indexOf('let runReport87=null'));
const count=new Function(code+`
let n=0;const ok=x=>{n++;if(!x)throw Error('telemetry assertion '+n)};
let research={power:2};const r=makeRunReport87('BASTION',research,'performance');research.power=3;ok(r.research.power===2);
const w=makeWaveReport87(1,'forest',{scrap:30});r.waves.push(w);
sampleFrame87(w,16,2,3,[4,5,6]);sampleFrame87(w,40,4,null,[9,2,8]);sampleFrame87(w,60,5,8,[1,10,2]);sampleFrame87(w,0,0,0,[999,999,999]);
ok(w.frames.samples===3);ok(w.frames.draws===2);ok(w.frames.wallMs===116);ok(w.frames.updateMs===11);ok(w.frames.drawMs===11);ok(w.frames.gapsOver34===2&&w.frames.gapsOver50===1);ok(w.frames.peakEnemies===9&&w.frames.peakBullets===10&&w.frames.peakEffects===8);ok(w.frames.peakGapMs===60&&w.frames.peakDrawMs===8&&w.frames.peakUpdateMs===5);
let p={},last={p,wave:1,state:'play',elapsed:2};ok(!hudDue87(last,p,1,'play',2.05,true));ok(hudDue87(last,p,1,'play',2.1,true));ok(hudDue87(last,p,1,'play',2.01,false));ok(hudDue87(last,p,2,'play',2.01,true));ok(hudDue87(last,p,1,'shop',2.01,true));ok(hudDue87(last,{},1,'play',2.01,true));ok(hudDue87(last,p,1,'play',1,true));
let refreshes=0;last={p:null,wave:-1,state:'',elapsed:-Infinity};
for(let i=0;i<600;i++){const elapsed=i/60;if(hudDue87(last,p,1,'play',elapsed,true)){refreshes++;last={p,wave:1,state:'play',elapsed}}}
ok(refreshes===100);
return n;
`)();
console.log('Operation report:',count,'assertions passed');
