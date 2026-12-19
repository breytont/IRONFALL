const fs=require('node:fs');
const path=require('node:path');
// Isolated actual-source regression; not a browser or device benchmark.
function runSuite(source){
 const blocks=[...source.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(x=>x[1]).filter(x=>x.trim());for(const js of blocks)new Function(js);
 const line=start=>{const l=source.split("\n").find(x=>x.startsWith(start));if(!l)throw Error(start);return l};
 const extract=(start,end)=>{const i=source.indexOf(start),j=source.indexOf(end,i+start.length);if(i<0||j<0)throw Error(start);return source.slice(i,j)};
 const program=[line("const WEAPONS="),line("const ENEMIES="),"const PENETRATION={};",extract("Object.assign(ENEMIES,{","const isInf="),line("function fieldSoft93("),line("function enemyDamage80"),line("ENEMIES.turret="),extract("function pickMountTarget(","function updatePlayerWeapons("),extract("// Phase 6: explicit","function fieldCount()"),extract("// Phase 1: simulated","function fire(w,target,a)"),line("function lineHit("),line("function updateBullets("),line("function explode(x,y,b,direct=null)"),line("function nearestVisibleGround80"),line("function fire(w,target,a)")].join("\n");
 const run=new Function(program+`
 const Math=Object.create(globalThis.Math);let roll=.9,randomCalls=0;Math.random=()=>{randomCalls++;return roll};
 const withinArc=(a,h,half)=>Math.abs(Math.atan2(Math.sin(a-h),Math.cos(a-h)))<=half;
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

 const foundations=checks,near=approx,meta=(weapon,critical=0,stagger=0,link=0)=>({weapon,critical,stagger,link});
 const unit=(id='inf',x=180,y=100)=>({...enemy(id,x,y),hp:1000,cd:1});
 let e=unit(),n=randomCalls;elapsed=10;roll=0;combatHit86(e,10,0,null,meta('machine'));assert(e.hp===990&&randomCalls===n,'stock damage, no RNG');assert(e.fieldLastWeapon==='machine'&&near(e.fieldLinkUntil,11.25),'real hit mark');
 combatHit86(e,10,0,null,meta('laser',.25,0,.15));assert(near(e.hp,968.5),'critical and link additive');assert(e.fieldLastWeapon==='laser','mark updates');
 combatHit86(e,10,0,null,meta('laser',0,0,.15));assert(near(e.hp,958.5),'no self buff');
 elapsed+=1.3;combatHit86(e,10,0,null,meta('missile',0,0,.15));assert(near(e.hp,948.5),'expired mark');
 roll=.9;combatHit86(e,10,0,null,meta('missile',.25));assert(near(e.hp,938.5),'failed critical roll');roll=0;
 for(const [id,delay] of [['inf',.5],['light',.32],['apc',.32],['vtol',.32],['tank',.16],['mech',.16],['turret',.16],['boss',.08]]){
  e=unit(id);let start=e.cd;combatHit86(e,1,0,null,meta('cannon',0,.5));assert(near(e.cd,start+delay),'class delay '+id);assert(near(e.fieldStaggerUntil,elapsed+2),'shared immunity');
  combatHit86(e,1,0,null,meta('rocket',0,.5));assert(near(e.cd,start+delay),'no stacking across mounts');
  elapsed+=2;combatHit86(e,1,0,null,meta('rocket',0,.5));assert(near(e.cd,start+delay*2),'immunity expires');
 }
 e=unit();combatHit86(e,10,0,null,null);assert(e.hp===990&&!e.fieldLastWeapon,'nonplayer cannot mark');
 e=unit();e.ingress={};combatHit86(e,10,0,null,meta('machine',.25,.5,.15));assert(e.hp===1000&&!e.fieldLastWeapon&&e.cd===1,'ingress immune');
 e=unit();e.hp=1;combatHit86(e,10,0,null,meta('machine',.25,.5,.15));assert(e.hp<=0&&!e.fieldLastWeapon&&e.cd===1,'dead targets not delayed');
 const a=unit('inf',200),b=unit('inf',212),c=unit('inf',401),behind=unit('inf',20);for(const u of [b,c,behind]){u.fieldLastWeapon='machine';u.fieldLinkUntil=elapsed+1.25}
 const candidates=[a,b,c,behind].map(e=>({e,d2:dist(p,e)**2})),mount={x:100,y:100,heading:0,half:.3};
 assert(pickMountTarget(candidates,300,mount,'laser',0,elapsed)===a,'stock nearest');assert(pickMountTarget(candidates,300,mount,'laser',.15,elapsed)===b,'cross-mount preference');
 assert(pickMountTarget(candidates,300,mount,'machine',.15,elapsed)===a,'same mount no preference');assert(pickMountTarget(candidates,300,mount,'laser',.15,elapsed+1.3)===a,'expired preference');
 assert(pickMountTarget([{e:c,d2:dist(p,c)**2}],300,mount,'laser',.15,elapsed)===null,'range enforced');assert(pickMountTarget([{e:behind,d2:dist(p,behind)**2}],300,mount,'laser',.15,elapsed)===null,'arc enforced');
 e=unit();enemies=[e];bullets=[];props=[];let mw={id:'machine',spec:{critical:.25,stagger:.5,spread:0}};fire(mw,e,0);assert(bullets[0].fieldImpact.critical===.25,'projectile snapshot');mw.spec.critical=0;updateBullets(.2);assert(near(e.hp,982)&&near(e.cd,1.5),'real bullet crit/disruption');
 e=unit();enemies=[e];bullets=[];e.fieldLastWeapon='machine';e.fieldLinkUntil=elapsed+1.25;fire({id:'laser',spec:{critical:.25,link:.15}},e,0);assert(near(e.hp,1000-15*2.15)&&e.fieldLastWeapon==='laser','real beam critical/link');
 e=unit();let e2=unit('inf',180,120),prop={x:180,y:100,r:5,hp:1000};enemies=[e,e2];props=[prop];explode(180,100,{splash:50,dmg:10,pen:0,fieldImpact:meta('missile',.25,0,.15)});assert(near(e.hp,980)&&near(e2.hp,1000-20*(1-.65*.4)),'splash per-target crit');assert(prop.hp===990,'structures not critical');
 e=unit();enemies=[e];props=[];bullets=[];let rw={id:'rocket',spec:{burst:6,stagger:.5,link:.15}};fire(rw,e,0);for(let i=0;i<10;i++)advanceRocket80(rw,.075);assert(bullets.length===6&&bullets.every(b=>near(b.fieldImpact.stagger,.5)&&near(b.fieldImpact.link,.15)&&!b.homing),'rocket snapshots');
 const advanced=checks-foundations;
 return {checks,roles,foundations,advanced};
 `);
 return {scripts:blocks.length,...run()};
}
const result=runSuite(fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'));console.log('Weapon foundations:',result.foundations,'assertions; advanced combat:',result.advanced,'assertions; inline scripts:',result.scripts);console.table(result.roles);
