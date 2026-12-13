// Source-isolated autocannon VTOL regression: node tests/vtol-strafe.cjs
const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const start=html.indexOf('const VTOL113='),end=html.indexOf('// v0.11.97:',start);
assert.ok(start>=0&&end>start);
const exercise=new Function(`
const W=2400,H=1800,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),rand=(a,b)=>(a+b)/2;
const turnToward=(a,b,m)=>a+clamp(Math.atan2(Math.sin(b-a),Math.cos(b-a)),-m,m);
const b={speed:155,range:460,rate:.24};
let p,shots,cues,time;
function ca64AirApproach(){return null}
function cue73(){cues.push(time)}
function enemyShot(e,a){shots.push({t:time,a,x:e.x,y:e.y,body:e.body,phase:e.phase})}
`+html.slice(start,end)+`
let checks=0;function ok(v,m){checks++;if(!v)throw Error(m)}
function simulate(hz,origin,target,dodge=false){
 const dt=1/hz;time=0;p={...target};shots=[];cues=[];
 const e={...origin,uid:1,phase:0,action:0,cd:0,age:0,a:angle(origin,p),body:angle(origin,p),flank:1};
 let runs=0,first=null,previous=e.phase,prevBody=e.body,lock=0,runStart=0,runOrigin=null,breaks=0;
 for(let i=0;i<hz*38;i++){
  time+=dt;e.age+=dt;e.cd-=dt;
  if(dodge&&first!==null&&time-first>.08&&time-first<.75)p.y+=220*dt;
  vtolAI113(e,dt,b,dist(e,p),angle(e,p),b.speed);
  ok(e.x>=35&&e.x<=W-35&&e.y>=35&&e.y<=H-35,'arena bounds');
  ok(Math.abs(vtolAngle113(prevBody,e.body))<=VTOL113.turn*dt+1e-8,'bounded yaw');prevBody=e.body;
  ok(Number.isFinite(e.vx)&&Number.isFinite(e.vy),'finite flight');
  if(e.phase===2&&previous!==2){runs++;lock=e.air63.heading;runStart=time;runOrigin={x:e.x,y:e.y};if(first===null)first=time;ok(time-cues.at(-1)>=VTOL113.warning-dt-1e-6,'warning lead')}
  if(e.phase===2){ok(e.air63.heading===lock,'immutable attack heading');ok(Math.abs(vtolAngle113(e.body,lock))<=.12+1e-8,'forward arc')}
  if(previous===2&&e.phase===3){breaks++;ok(time-runStart<=VTOL113.run+dt,'bounded pass');if(origin.x>100&&origin.y>100&&target.x>100&&target.y>100&&target.x<W-100&&target.y<H-100)ok(dist(e,runOrigin)>120,'forward travel')}
  previous=e.phase;
 }
 ok(runs>=2&&breaks>=2,'repeat attack cycles '+JSON.stringify({hz,origin,target,runs,breaks,phase:e.phase,x:e.x,y:e.y}));
 for(const s of shots){ok(s.phase===2,'fire only on pass');ok(Math.abs(vtolAngle113(s.body,s.a))<=.045+1e-8,'muzzle arc')}
 ok(shots.length>=runs*2,'meaningful bursts');
 if(dodge){const volley=shots.filter(s=>s.t<first+1.4);ok(volley.length>=4,'initial burst');ok(Math.abs(vtolAngle113(volley[0].a,volley.at(-1).a))<.17,'does not follow lateral dodge')}
 return {runs,breaks,shots:shots.length};
}
ok(VTOL113.warning===.8&&VTOL113.run===1.35,'warning and burst preserved');
p={x:1100,y:900};shots=[];cues=[];time=0;const longer={x:660,y:900,uid:1,phase:0,action:0,cd:0,age:0,a:0,body:0,flank:1};vtolAI113(longer,1/60,b,440,0,b.speed);ok(longer.phase===1,'starts warning beyond previous 390 range');
let cases=[];
for(const hz of [30,60,120]){
 cases.push(simulate(hz,{x:800,y:900},{x:1100,y:900},true));
 cases.push(simulate(hz,{x:450,y:900},{x:1100,y:900}));
 cases.push(simulate(hz,{x:430,y:100},{x:40,y:45}));
 cases.push(simulate(hz,{x:1900,y:1400},{x:2360,y:1755}));
 cases.push(simulate(hz,{x:1150,y:900},{x:1200,y:900}));
}
return {checks,cases};
`);
assert.ok(html.includes("if(e.id==='vtol'){vtolAI113(e,dt,b,d,a,spd);return true}"));
assert.match(html,/vtol:\{name:'Autocannon VTOL'[^}]*range:460,rate:\.24/);
console.log(JSON.stringify(exercise()));
