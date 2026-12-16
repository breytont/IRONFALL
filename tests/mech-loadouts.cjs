// Run: node tests/mech-loadouts.cjs
const fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const source=html.slice(html.indexOf('const MECH_HEAVY135='),html.indexOf('function mouseWorld()'));
const env=`const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),wrapAngle=a=>Math.atan2(Math.sin(a),Math.cos(a)),withinArc=(a,h,half)=>Math.abs(wrapAngle(a-h))<=half+1e-8,limitAim=(a,h,half)=>h+clamp(wrapAngle(a-h),-half,half),turnToward=(a,b,t)=>a+clamp(wrapAngle(b-a),-t,t),ARM_ARC=75*Math.PI/180,rand=(a,b)=>(a+b)/2,encounter65Rate=()=>1;
const mountPose=(x,y,h,side,forward,scale,mountR,half)=>({x:x+Math.cos(h)*forward-Math.sin(h)*side,y:y+Math.sin(h)*forward+Math.cos(h)*side,heading:h,scale,mountR,half});
const muzzlePoint=(q,id,a)=>({x:q.x+Math.cos(a)*20,y:q.y+Math.sin(a)*20});
let p={x:200,y:0,r:23},wave=1,bullets=[],fx=[],clear=true,aligned=true;
const infTacLOS=()=>clear,vehicleAimReady98=()=>aligned;
let beamHits=0,coverHits=0,cover=[];const queryCollisionGrid=()=>cover,getPropCollisionGrid=()=>null,lineHit=(x,y,a,len,o,r)=>{const dx=o.x-x,dy=o.y-y,t=dx*Math.cos(a)+dy*Math.sin(a),side=-dx*Math.sin(a)+dy*Math.cos(a);return Math.abs(side)<=r&&t>=0&&t<=len?Math.max(0,t-Math.sqrt(r*r-side*side)):Infinity},playerDamage=()=>beamHits++,hitProp=()=>coverHits++;`;
const checks=`
let count=0;function check(x,m){count++;if(!x)throw Error(m)}
check(mechRole134('mech')===null,'stock remains stock');
check(mechRole134('mechHeavy')==='heavy','heavy role mapping');
const heavy={id:'mech',loadout134:'heavy'};heavyMechInit135(heavy);check(heavy.r===37&&heavy.hp===720&&heavy.maxhp===720,'heavy chassis stats');
const stock={id:'mech',r:29,hp:430};heavyMechInit135(stock);check(stock.r===29&&stock.hp===430,'stock stats unchanged');
check(['assault','skirmisher','hunter'].every((v,i)=>mechRole134('mechMixed',i)===v),'mixed role cycle');
for(const loadout134 of ['heavy','assault','skirmisher','hunter']){
 for(const hz of [30,60,120]){
  const e={id:'mech',loadout134,x:0,y:0,r:29,a:0,uid:4,cd:0};bullets=[];fx=[];
  const mounts=enemyMechMounts(e,p);check(mounts.length===2&&mounts[0].y<0&&mounts[1].y>0,'separate mounts');
  clear=false;for(let n=0;n<hz;n++)mechFire134(e,1/hz);check(!bullets.length,'cover blocks fire');clear=true;
  aligned=false;mechFire134(e,1/hz);check(!bullets.length,'aim gate');aligned=true;
  mechFire134(e,1/hz);check(bullets.length===2,'independent ready mounts');
  for(let i=0;i<2;i++){const q=mounts[i],b=bullets[i],o=muzzlePoint(q,q.weapon,q.aim);check(b.visualWeapon===q.weapon&&dist(b,o)<1e-8,'shared muzzle');}
  for(let n=0;n<hz*6;n++)mechFire134(e,1/hz);
  check(bullets.length>4,'repeated fire');
  if(loadout134==='assault')check(bullets.some(b=>b.rocketTrail&&b.enemyBlast),'rocket explosive trail');
  if(loadout134==='hunter'){const b=bullets.find(b=>b.enemyGuided134);check(b&&b.missileTrail&&b.enemyBlast&&!b.homing,'hostile missile own target');b.a=0;steerHostileMissile134(b,.1,{x:b.x,y:b.y+100});check(Math.abs(b.a-.15)<1e-8,'bounded guidance');}
  const n=bullets.length;p.x=900;for(let i=0;i<hz*5;i++)mechFire134(e,1/hz);check(n===bullets.length,'range gating');p.x=200;
 }
}
check(enemyMechMounts({id:'mech',x:0,y:0,r:29,a:0}).length===1,'stock mount unchanged');
check(enemyMechMounts({id:'boss',x:0,y:0,r:47,a:0}).length===2,'boss mounts unchanged');
for(const [i,role] of ['heavyJuggernaut','heavySiege','heavyDestroyer'].entries()){
 check(mechRole134('mechHeavyMixed',i)===role,'heavy mixed mapping');
 for(const hz of [30,60,120]){
  const e={id:'mech',loadout134:role,x:0,y:0,a:0,uid:4,cd:0};heavyMechInit135(e);check(e.r===37&&e.hp===720,'shared heavy chassis');
  bullets=[];fx=[];beamHits=0;p={x:200,y:0,r:23};cover=[];clear=true;aligned=true;
  for(let j=0;j<hz*8;j++)mechFire134(e,1/hz);
  check(bullets.length>2,'heavy package fires');check(enemyMechMounts(e,p).length===2,'heavy package mounts');
  if(role==='heavyJuggernaut')check(bullets.filter(b=>b.visualWeapon==='machine').length>bullets.filter(b=>b.visualWeapon==='cannon').length,'rotary sustained fire');
  if(role==='heavySiege')check(bullets.some(b=>b.visualWeapon==='heavy'&&b.enemyBlast)&&bullets.some(b=>b.enemyGuided134),'siege explosive cannon and guided missile');
  if(role==='heavyDestroyer')check(beamHits>0&&fx.some(f=>f.type==='beam')&&bullets.some(b=>b.rocketTrail),'destroyer beam and rockets');
  e.veh63={mode:'heavyBoost'};const n=bullets.length,nh=beamHits;for(let j=0;j<hz*2;j++)mechFire134(e,1/hz);check(n===bullets.length&&nh===beamHits&&!e.arms134.some(st=>st.charge140),'boost suppresses and clears charge');
 }
}
p={x:200,y:0,r:23};beamHits=0;coverHits=0;cover=[{x:90,y:0,r:16}];heavyBeam140({x:0,y:0},0,MECH_LOADOUT134.heavyDestroyer.arms[0]);check(!beamHits&&coverHits===1,'beam blocked by cover');
cover=[];p.y=90;heavyBeam140({x:0,y:0},0,MECH_LOADOUT134.heavyDestroyer.arms[0]);check(!beamHits,'locked beam can miss');p.y=0;
const mix=['assault','heavyJuggernaut','skirmisher','heavySiege','hunter','heavyDestroyer'];
for(let i=0;i<24;i++)check(mechRole134('mechAllMixed',i)===mix[i%6],'all-mech alternating role cycle');
for(const hz of [30,60,120]){bullets=[];fx=[];beamHits=0;const units=mix.map((loadout134,i)=>{const e={id:'mech',loadout134,x:0,y:0,r:29,a:0,uid:i+1,cd:0};heavyMechInit135(e);return e});check(units.filter(heavyMech135).length===3,'three heavy chassis');for(let i=0;i<hz*8;i++)for(const e of units)mechFire134(e,1/hz);check(units.every(e=>e.arms134?.length===2),'independent mixed mount state');check(bullets.some(b=>b.enemyGuided134)&&bullets.some(b=>b.rocketTrail)&&beamHits>0,'mixed attacks active');}
return count;`;
console.log('Mech loadout assertions:',new Function(env+source+checks)());
