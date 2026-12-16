// Run: node tests/mech-gait.cjs
const fs=require('node:fs'),path=require('node:path');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
function section(a,b){const i=h.indexOf(a),j=h.indexOf(b,i);if(i<0||j<0)throw Error('missing '+a);return h.slice(i,j)}
const setup="const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));\n"+section('  const stride={','\n')+'\n'+section('  function advance(','  function contact(')+section('  function advanceEnemyGait132(','  function enemyGaits(')+section(' const chassis={',' function drawEnemyLower(');
const cases=`let count=0;function check(x,msg){count++;if(!x)throw Error(msg)}
for(const hz of [30,60,120])for(const id of ['mech','boss','heavyHostile']){
 const dt=1/hz;
 for(const speed of [25,id==='mech'?83:56,240]){
 const e={id:id==='heavyHostile'?'mech':id,loadout134:id==='heavyHostile'?'heavy':null,hp:100,stun:-.001};let lo=Infinity,hi=-Infinity,hits=0;
 for(let i=0;i<6*hz;i++){hits+=advanceEnemyGait132(e,speed*dt,dt);const l=mechLegPose(id==='mech'?'hostile':id,e.gaitRender);const delta=l[0].x-l[1].x;lo=Math.min(lo,delta);hi=Math.max(hi,delta);check(Number.isFinite(delta),'finite pose');check(Math.abs(l[0].x+l[1].x-2*enemyLegGeometry[id==='mech'?'hostile':id].x)<1e-8,'opposing legs')}
 check(lo<-5&&hi>5,'visible alternating steps');check(hits>0,'footstep contacts');
 const prior=e.gaitDistance;e.stun=1;for(let i=0;i<hz;i++)advanceEnemyGait132(e,speed*dt,dt);check(e.gaitDistance===prior,'stunned gait holds distance');check(Math.abs(e.gaitRender)<.001,'stunned gait settles');e.stun=0;advanceEnemyGait132(e,speed*dt,dt);check(e.gaitDistance>prior,'resumes');const prev=e.gaitDistance;advanceEnemyGait132(e,500,dt);check(e.gaitDistance===prev,'teleport rejected');for(let i=0;i<hz;i++)advanceEnemyGait132(e,0,dt);check(Math.abs(e.gaitRender)<.001,'idle settles');}
}return count`;
console.log('Hostile gait assertions:',new Function(setup+cases)());
