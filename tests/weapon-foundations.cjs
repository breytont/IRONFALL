const fs=require('node:fs');
const path=require('node:path');
// Isolated actual-source regression; not a browser or device benchmark.
function runSuite(source){
 const blocks=[...source.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(x=>x[1]).filter(x=>x.trim());for(const js of blocks)new Function(js);
 const line=start=>{const l=source.split("\n").find(x=>x.startsWith(start));if(!l)throw Error(start);return l};
 const extract=(start,end)=>{const i=source.indexOf(start),j=source.indexOf(end,i+start.length);if(i<0||j<0)throw Error(start);return source.slice(i,j)};
 const program=[line("const WEAPONS="),line("const ENEMIES="),"const PENETRATION={};",extract("Object.assign(ENEMIES,{","const isInf="),line("function enemyDamage80"),extract("// Phase 6: explicit","function fieldCount()"),extract("// Phase 1: simulated","function fire(w,target,a)"),line("function lineHit("),line("function updateBullets("),line("function explode(x,y,b)"),line("function nearestVisibleGround80"),line("function fire(w,target,a)")].join("\n");
 const run=new Function(program+`
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),TAU=Math.PI*2;
 const W=2000,H=2000,p={x:100,y:100,r:20,a:0};let seed=17,uid=0;
 const rand=(a,b)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+(b-a)*seed/4294967296};
 let elapsed=0,bullets=[],enemies=[],props=[],fx=[],shots=0,shake=0,auto=true,mixer70=null,master09=null,state='play',playerExploded=false;
 const mountPosition=()=>({x:100,y:100}),muzzlePoint=q=>q,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),mouseWorld=()=>({x:300,y:100}),sound09=()=>{},onScreen=()=>true,getWeapon=w=>({...WEAPONS[w.id],...w.spec});
 const isParkedVehicle=()=>false,isInf=id=>id==='inf',getPropCollisionGrid=()=>props,buildCollisionGrid=e=>e,queryCollisionGrid=g=>g;
 const queueRasterImpact=()=>{},burst=()=>{},playerDamage=()=>{},enemyArea=()=>{};
 const hitEnemy=(e,d,pen)=>{if(!e.ingress)e.hp-=enemyDamage80(d,ENEMIES[e.id].armor,pen)};
 const hitProp=(o,d)=>{o.hp-=d;if(o.hp<=0)o.dead=true};
 let checks=0;const assert=(v,m)=>{checks++;if(!v)throw Error(m)};
 const approx=(a,b)=>Math.abs(a-b)<1e-8;
 assert(approx(enemyDamage80(100,0),100),'infantry unchanged');
 assert(approx(enemyDamage80(100,38,1),100),'full penetration');
 assert(enemyDamage80(100,38,.7)>enemyDamage80(100,38,0),'penetration');
 assert(enemyDamage80(100,38,0,.45)>enemyDamage80(100,38,0,1),'rear armor');
 assert(enemyDamage80(100,38)<100*100/138,'armor strengthened');
 const enemy=(id,x,y)=>({id,x,y,r:ENEMIES[id].r,hp:10000,uid:++uid});
 for(const n of [4,5,6])for(const dt of [1/60,1/30,.12])for(const target of [50,200,395]){
  bullets=[];props=[];enemies=[];const w={id:'rocket',spec:{burst:n}};
  const first=shots;fire(w,{x:100+target,y:100},0);
  assert(bullets.length===1,'one immediate shot');const all=[...bullets];
  let k=0;while((w.volley80||bullets.length)&&k++<200){const before=bullets.slice();advanceRocket80(w,dt);for(const b of bullets)if(!before.includes(b))all.push(b);updateBullets(dt);for(const shot of bullets){assert(shot.rocketTrail.length<=5,'bounded trail');assert(Math.abs(shot.a-shot.rocketHeading)<=shot.rocketAmp+1e-9,'bounded weave');assert(Number.isFinite(shot.x)&&Number.isFinite(shot.y),'finite position')}}
  assert(!w.volley80&&bullets.length===0&&all.length===n&&shots-first===n,'exact burst/expiry');
  for(const shot of all){assert(!shot.homing&&shot.dmg===15&&shot.splash===50,'rocket stats');assert(shot.range<=395&&shot.rocketAmp>0&&shot.x>100,'bounded forward flight')}
 }
 for(const air of [false,true]){
  const ground=enemy('inf',300,100),flying=enemy('vtol',300,100),prop={x:300,y:100,r:12,hp:1000};
  enemies=[ground,flying];props=[prop];explode(300,100,{air,splash:50,dmg:15,pen:.08});
  assert((ground.hp<10000)===!air,'ground blast isolation');assert((flying.hp<10000)===air,'air blast isolation');assert((prop.hp<1000)===!air,'air blast does not damage ground props');
 }
 // An unguided straight shot still uses swept collision against real lineHit geometry.
 bullets=[];enemies=[];const wall={x:180,y:100,r:12,hp:1000};props=[wall];
 const w={id:'rocket',spec:{spread:0,burst:1}};fire(w,{x:300,y:100},0);bullets[0].rocketAmp=0;
 updateBullets(.2);assert(bullets.length===0&&wall.hp<1000,'rocket hits obstacle before endpoint');
 const ground=enemy('inf',300,100),flying=enemy('vtol',280,100);enemies=[ground,flying];props=[];bullets=[];
 assert(nearestVisibleGround80(p,400)===ground,'ground missile cannot reacquire aircraft');
 fire({id:'missile'},flying,0);assert(bullets.length===1&&bullets[0].homing&&bullets[0].air,'single guided missile');updateBullets(.1);assert(bullets.length===1,'guided missile continues flight');
 const roles=Object.fromEntries(Object.entries(WEAPONS).map(([id,w])=>[id,Object.fromEntries(['inf','light','apc','tank','mech','vtol','boss'].map(e=>[e,Math.round(10*enemyDamage80(w.dmg*(w.burst||1)/w.rate,ENEMIES[e].armor,w.pen))/10]))]));
 assert(roles.heavy.tank>roles.machine.tank,'railgun armor role');assert(roles.cannon.tank>roles.machine.tank,'autocannon armor role');assert(roles.heavy.tank>roles.laser.tank,'railgun armor advantage over laser');
 return {checks,roles};
 `);
 return {scripts:blocks.length,...run()};
}
const result=runSuite(fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'));console.log('Weapon foundations:',result.checks,'assertions; inline scripts:',result.scripts);console.table(result.roles);
