// Source-isolated Colossus components and escort roster.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const source=html.slice(html.indexOf('// Phase 3.6a: Colossus'),html.indexOf('function enemyMechMounts(unit'));
let checks=0;const check=(q,m)=>{checks++;assert.ok(q,m)};
new Function('check',source+`
let proving112=true,elapsed=0,wave=1,bullets=[],fx=[],p={x:300,y:0};
const optionalFxRoom=()=>4,emitPooledFx=()=>{},vehSteer=(e,a)=>a,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),vehicleAimReady98=()=>true,infTacLOS=()=>true,PENETRATION={boss:.65};
const enemyMechMounts=e=>[-1,1].map(y=>({x:e.x-Math.sin(e.a)*y*43,y:e.y+Math.cos(e.a)*y*43,aim:0,weapon:'heavy'})),muzzlePoint=q=>q,blastVisual=()=>{},launchTankShell110=(o,a,damage,uid)=>{const b={...o,a,damage,uid,speed:370};bullets.push(b);return b};
for(const hz of [30,60,120]){
 const e={id:'boss',x:0,y:0,a:0,r:47,hp:1650,maxhp:1650,cd:0,uid:1};elapsed=0;bullets=[];fx=[];
 const left={x:0,y:-43},right={x:0,y:43},rear={x:-40,y:0};
 check(bossZone143(e,left)===0&&bossZone143(e,right)===1&&bossZone143(e,rear)===2,'local zones');
 check(bossZone143(e,{x:47,y:0})===null,'front hull only');e.a=Math.PI/2;check(bossZone143(e,{x:43,y:0})===0,'rotated mounts');e.a=0;
 proving112=false;bossDamage143(e,1000,1,left);check(!e.boss143,'campaign unchanged');proving112=true;
 bossFire142(e,1/hz);check(e.boss142.lock.side===0,'left windup');check(bossDamage143(e,200,1,left)===200,'no extra hull tax');check(e.boss143.guns[0]===0&&e.boss142.mode==='recover'&&!e.boss142.lock,'destroy warned gun cancels');
 elapsed=2;bossFire142(e,1/hz);check(e.boss142.lock.side===1,'remaining barrel');elapsed=3.16;bossFire142(e,1/hz);check(bullets.length===1,'one shell');
 elapsed=5;bossFire142(e,1/hz);check(e.boss142.lock.kind==='suppress','suppression');elapsed=5.73;bossFire142(e,1/hz);check(bullets.length===4,'half fan');
 check(bossDamage143(e,200,1,rear)===200&&e.boss143.rear===0,'rear armor breaks');check(bossDamage143(e,40,1,rear)===50,'rear bonus');check(bossDamage143(e,40,1,{x:47,y:0})===40,'front unaffected');
 bossDamage143(e,200,1,right);elapsed=10;bossFire142(e,1/hz);check(bullets.length===4&&!e.boss142.lock&&bossLive143(e).length===0,'both disabled');
 const dt=1/hz;
 bossRush144(e,220,0,dt);elapsed+=.76;
 check(bossRush144(e,220,0,dt).mode==='brace','warn before charging');
 elapsed+=.96;let travel=0;
 for(let i=0;i<hz;i++){
  const q=bossRush144(e,220,1,dt);
  if(q.mode!=='rush')break;
  check(q.h===0,'no tracking');travel+=q.step144;elapsed+=dt;
 }
 check(Math.abs(travel-285)<.001&&e.ram144.mode==='rest','fixed distance and recovery');
 elapsed+=1.4;check(bossRush144(e,300,1,dt).mode==='press','reacquire after recovery');
}
check(Array.from({length:6},(_,i)=>bossEscort143(i)).join(',')==='boss,tank,light,rocketInf,vtol,mech','escort roster');
`)(check);
console.log('Boss components: '+checks+' assertions passed');
