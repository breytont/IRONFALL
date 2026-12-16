// Run: node tests/mech-loadouts.cjs
const fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const source=html.slice(html.indexOf('const MECH_HEAVY135='),html.indexOf('function mouseWorld()'));
const env=`const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),wrapAngle=a=>Math.atan2(Math.sin(a),Math.cos(a)),withinArc=(a,h,half)=>Math.abs(wrapAngle(a-h))<=half+1e-8,limitAim=(a,h,half)=>h+clamp(wrapAngle(a-h),-half,half),turnToward=(a,b,t)=>a+clamp(wrapAngle(b-a),-t,t),ARM_ARC=75*Math.PI/180,rand=(a,b)=>(a+b)/2,encounter65Rate=()=>1;
const mountPose=(x,y,h,side,forward,scale,mountR,half)=>({x:x+Math.cos(h)*forward-Math.sin(h)*side,y:y+Math.sin(h)*forward+Math.cos(h)*side,heading:h,scale,mountR,half});
const muzzlePoint=(q,id,a)=>({x:q.x+Math.cos(a)*20,y:q.y+Math.sin(a)*20});
let p={x:200,y:0,r:23},wave=1,bullets=[],fx=[],clear=true,aligned=true;
const infTacLOS=()=>clear,vehicleAimReady98=()=>aligned;`;
const checks=`
let count=0;function check(x,m){count++;if(!x)throw Error(m)}
check(mechRole134('mech')===null,'stock remains stock');
check(mechRole134('mechHeavy')==='heavy','heavy role mapping');
const heavy={id:'mech',loadout134:'heavy'};heavyMechInit135(heavy);check(heavy.r===37&&heavy.hp===720&&heavy.maxhp===720,'heavy chassis stats');
const stock={id:'mech',r:29,hp:430};heavyMechInit135(stock);check(stock.r===29&&stock.hp===430,'stock stats unchanged');
check(['assault','skirmisher','hunter'].every((v,i)=>mechRole134('mechMixed',i)===v),'mixed role cycle');
for(const loadout134 of Object.keys(MECH_LOADOUT134)){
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
return count;`;
console.log('Mech loadout assertions:',new Function(env+source+checks)());
