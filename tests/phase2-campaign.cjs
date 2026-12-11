// Phase 2 comparative campaign pilot. Actual 60 Hz game updates; mock DOM/canvas/audio, NOT human play or device FPS.
// node tests/phase2-campaign.cjs [chassis] [fresh|max] [seed] [legacy|tactical|armored] [standard|hazard] [maxWaves] [standard|antiarmor|area] [baseline|value]
// node tests/phase2-campaign.cjs --matrix [maxWaves] [standard|antiarmor|area] [baseline|value] (80 independent processes)
// node tests/phase2-campaign.cjs --slice [seed] [legacy|tactical|armored] [maxWaves] [standard|antiarmor|area] [baseline|value] (20 processes: five chassis, both research states/routes)
const fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const script=[...source.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1].replace('menu();requestAnimationFrame(loop);','');
const noop=()=>{};
const ctx=new Proxy({getImageData:()=>({data:new Uint8ClampedArray(4)}),measureText:()=>({width:50}),createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),createPattern:()=>({})},{get:(t,k)=>k in t?t[k]:noop});
function el(){const e={style:{},dataset:{},classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},addEventListener:noop,append:noop,appendChild:noop,remove:noop,setAttribute:noop,querySelector:()=>el(),querySelectorAll:()=>[],getContext:()=>ctx,insertAdjacentHTML:noop,innerHTML:'',textContent:'',width:100,height:100};e.parentElement=e;e.parentNode=e;return e}
const els=new Map(),document={getElementById:id=>{if(!els.has(id))els.set(id,el());return els.get(id)},createElement:()=>el(),body:el(),addEventListener:noop,querySelector:()=>el(),querySelectorAll:()=>[],hidden:false};
document.title=source.match(/<title>([^<]+)<\/title>/)[1];
const window={addEventListener:noop,devicePixelRatio:1,innerWidth:900,innerHeight:600};
const names=['document','window','localStorage','innerWidth','innerHeight','devicePixelRatio','matchMedia','performance','Image','requestAnimationFrame','cancelAnimationFrame','setTimeout','clearTimeout','navigator','location','Math','URLSearchParams','config','reseed'];
const math=Object.create(Math);let seed=1;math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const harness=`
const results=[];
let spawnedByKind={};const pilotSpawn=spawn;spawn=function(...args){const e=pilotSpawn(...args);if(e)spawnedByKind[e.id]=(spawnedByKind[e.id]||0)+1;return e};
let damageByKind={};const pilotDamage=playerDamage;playerDamage=function(n,pen,kind='collision'){const hp=p.hp;pilotDamage(n,pen,kind);const loss=Math.max(0,hp-p.hp);if(loss)damageByKind[kind]=(damageByKind[kind]||0)+loss};
const nearestPilot=(a)=>a.reduce((best,e)=>!best||dist(e,p)<dist(best,p)?e:best,null);
function pilotHeading(h,v,stuck,strikesNear,projectiles,armor=null){
 if(!v)return [h,0];if(v<0){h+=Math.PI;v=-v}
 const reach=Math.max(42,Math.min(95,p.speed*.38)),near=props.filter(o=>!o.dead&&dist(o,p)<reach+o.r+p.r+30&&o.type!=='bush');
 const offsets=[0,.35,-.35,.7,-.7,1.15,-1.15,1.65,-1.65,2.35,-2.35,Math.PI];let best=null;
 for(const offset of offsets){const a=h+offset;let score=Math.cos(offset)*2;let blocked=false;
  for(const step of [.45,1]){const q={x:p.x+Math.cos(a)*reach*step,y:p.y+Math.sin(a)*reach*step,r:p.r};if(q.x<p.r||q.y<p.r||q.x>W-p.r||q.y>H-p.r){blocked=true;break}
   if(near.some(o=>o.structure?structureContact(o,q):isParkedVehicle(o)?parkedContact(o,q):dist(q,o)<p.r+o.r*.83)){blocked=true;break}}
  if(blocked)score-=5;
  const q={x:p.x+Math.cos(a)*reach,y:p.y+Math.sin(a)*reach};for(const st of strikesNear)score-=Math.max(0,(st.r+70-dist(q,st))/80)*4;
  for(const b of projectiles){if(armor){score-=pilotProjectileRisk(b,a,v)*7;continue}const bx=b.x+Math.cos(b.a)*b.speed*.35,by=b.y+Math.sin(b.a)*b.speed*.35;score-=Math.max(0,1-Math.hypot(q.x-bx,q.y-by)/(p.r+50))*4}if(armor)score-=pilotArmorRisk(q,armor);
  if(stuck>=3)score+=Math.sin(offset)*(Math.floor(stuck/8)%2?-.8:.8);if(!best||score>best.score)best={a,score};
 }return [best.a,v];
}
// Relative-motion closest approach over a bounded time window; no game RNG consumption.
function pilotClosest(qx,qy,vx,vy,t){
 const vv=vx*vx+vy*vy,at=vv>0?clamp(-(qx*vx+qy*vy)/vv,0,t):0;
 return Math.hypot(qx+vx*at,qy+vy*at)
}
function pilotProjectileRisk(b,h,v,horizon=.45){
 const vx=Math.cos(b.a)*b.speed-Math.cos(h)*p.speed*v,vy=Math.sin(b.a)*b.speed-Math.sin(h)*p.speed*v;
 const radius=p.r+(b.r||0)+(b.enemyBlast||0);
 const d=pilotClosest(b.x-p.x,b.y-p.y,vx,vy,Math.min(horizon,b.life));
 return Math.max(0,1-d/(radius+22));
}
const isArmorPilot=e=>['tank','mech','boss'].includes(e.id);
function pilotArmorRisk(q,armor){
 let score=0;
 for(const e of armor){const desired=ENEMIES[e.id].range+25,old=dist(p,e),next=dist(q,e);
  score+=Math.max(0,(desired-next)/desired)*2.5+clamp((old-next)/90,-1,1)*.65*Math.max(0,1-old/(desired+180));
 }
 return score;
}
function pilotDashClear(h){
 const reach=p.speed*3.1*.23;
 for(const step of [.2,.4,.6,.8,1]){
  const q={x:p.x+Math.cos(h)*reach*step,y:p.y+Math.sin(h)*reach*step,r:p.r};
  if(q.x<p.r||q.y<p.r||q.x>W-p.r||q.y>H-p.r)return false;
  if(props.some(o=>!o.dead&&o.type!=='bush'&&(o.structure?structureContact(o,q):isParkedVehicle(o)?parkedContact(o,q):dist(q,o)<p.r+o.r*.83)))return false;
 }
 return true;
}
// A crossing projectile must register even when both endpoints miss.
if(Math.abs(pilotClosest(-100,0,400,0,.5))>1e-9||pilotClosest(-100,0,-400,0,.5)!==100||pilotClosest(3,4,0,0,.5)!==5)throw Error('closest approach regression');
// Diagnostic utility estimates, not a prediction of actual battlefield DPS.
// Armor-facing and mitigation use the real combat functions. Range, accuracy and
// crowd utility are explicit heuristic proxies; no actual game state is modified.
function pilotWeaponValue(q,nextWave){
 const armorWeight=nextWave>=8?.75:nextWave>=4?.55:.15;
 const direct=q.dmg*(q.burst||1)/q.rate*(1+(q.critical||0))*(1+.3*(q.link||0));
 const hit=1/(1+(q.spread||0)*3)*Math.min(1.25,Math.sqrt(q.range/400));
 const armor=['tank','mech','boss'].reduce((n,id)=>n+enemyDamage80(1,ENEMIES[id].armor,q.pen,.85),0)/3;
 const crowd=1+Math.min(.65,(q.splash||0)/150)+Math.min(.45,(q.pierce||0)*.13);
 return direct*hit*(armorWeight*armor+(1-armorWeight)*crowd);
}
function pilotEhp(hp,armor){
 const damage=['tank','mech','light','inf'].reduce((sum,id)=>sum+mitigatedDamage(100,armor,PENETRATION[id],id)*({tank:.4,mech:.4,light:.1,inf:.1}[id]),0);
 return hp*100/damage;
}
function pilotProjected(w,o){return {...w,components:{...w.components,[o.id]:fieldRank(w,o.id)+o.units}}}
function pilotCandidates(){
 const next=wave+1,total=p.weapons.reduce((n,w)=>n+pilotWeaponValue(getWeapon(w),next),0),ehp=pilotEhp(p.maxhp,p.armor);
 const options=[];
 for(const w of p.weapons)for(const o of fieldOffers(w)){
  const cost=fieldCost(w,o.id),gain=(pilotWeaponValue(getWeapon(pilotProjected(w,o)),next)-pilotWeaponValue(getWeapon(w),next))/Math.max(1,total);
  if(scrap>=cost)options.push({kind:'weapon',w,o,cost,score:gain/Math.max(1,cost)});
 }
 for(const o of chassisOffers()){
  const cost=chassisCost(o.id),n=UPGRADES[o.id].step*o.units;
  let gain=0;
  if(o.id==='hull')gain=.8*(pilotEhp(p.maxhp+Math.round(p.m.hp*n),p.armor)/ehp-1);
  if(o.id==='armor')gain=.8*(pilotEhp(p.maxhp,p.armor+n)/ehp-1);
  if(o.id==='power')gain=p.m.damage*n/p.power;
  if(o.id==='engine')gain=.65*p.m.speed*n/p.speed;
  if(o.id==='magnet')gain=.18*n/Math.max(1,p.magnet);
  if(scrap>=cost)options.push({kind:'chassis',o,cost,score:gain/Math.max(1,cost)});
 }
 return options.sort((a,b)=>(b.cost===0)-(a.cost===0)||b.score-a.score);
}
function pilotValueSpec(){
 const options=p.weapons.flatMap(w=>specializationOffers(w).map(id=>({w,id,gain:pilotWeaponValue(getWeapon({...w,experimental:id}),wave+1)-pilotWeaponValue(getWeapon(w),wave+1)}))).sort((a,b)=>b.gain-a.gain);
 return options.find(o=>o.gain>0);
}
const snap=()=>({wave,cleared,kills,hp:Math.round(p.hp),scrap,elapsed:Math.round(elapsed),remaining:enemies.length,queue:spawnQueue.length});
for(const [chassis,researched,runSeed,pilot,routeMode,maxWaves,loadout,spending] of config){
 const stockPriority=({standard:['heavy','laser','rocket','cannon','machine'],antiarmor:['heavy','missile','laser','cannon','rocket','machine'],area:['rocket','missile','cannon','heavy','laser','machine']})[loadout];
 const armored=pilot==='armored',tactical=pilot!=='legacy',maps=routeMode==='hazard'?['desert','coast','fort']:['forest','city','industrial'];const policy=tactical?'diverse':'reactor';startMap=maps[0];
 reseed(runSeed);meta={cores:0,best:0,perks:researched?Object.fromEntries(Object.entries(RESEARCH).map(([id,v])=>[id,v[3]])):{}};
 spawnedByKind={};selected=chassis;startRun();let summary=[],oldKills=0,oldElapsed=0,repairSpend=0;
 for(let n=0;n<maxWaves;n++){
  damageByKind={};let objectiveSeconds=0,activeSeconds=0,armorSeconds=0,armorNearSeconds=0,peakArmor=0,peakArmorNear=0,dashCount=0;
  let peak=0,low=p.hp,lastX=p.x,lastY=p.y,stuck=0,escapeUntil=-1,escapeHeading=0,escapeAttempt=0;
  for(let i=0;i<60*240&&state==='play';i++){
   // Draw normally moves the camera; reproduce its geometry for on-screen auto-target rules.
   camera.x=clamp(p.x-vw/scale/2,0,Math.max(0,W-vw/scale));camera.y=clamp(p.y-vh/scale/2,0,Math.max(0,H-vh/scale));
   if(i%12===0){
    const nearest=nearestPilot;
    const e=nearest(enemies.filter(e=>!e.ingress&&e.hp>0)),d=e?dist(e,p):Infinity,drop=nearest(drops);
    const threat=strikes.find(s=>s.time<1.8&&dist(s,p)<s.r+90);
    let h=0,v=0;
    const armor=armored?enemies.filter(e=>e.hp>0&&!e.ingress&&isArmorPilot(e)&&onScreen(e)&&dist(p,e)<ENEMIES[e.id].range+200):null;
    const armorFocus=armor?.length?nearest(armor):null;
    const active=objective&&!objective.done&&['active','deliver'].includes(objective.phase),nearStrikes=strikes.filter(s=>s.time<2&&dist(s,p)<s.r+180),incoming=bullets.filter(b=>b.enemy&&b.life>0&&dist(b,p)<Math.min(500,b.speed*.55+p.r+80));
    if(threat){h=angle(threat,p);v=1}
    else if(tactical&&active&&(intermission>=0||d>150)&&(objective.kind==='hold'||objective.kind==='supply'||d>300)){
     h=angle(p,objective);const stop=objective.prop?Math.min(250,Math.max(...p.weapons.map(w=>getWeapon(w).range))*.55):objective.kind==='hold'?OBJECTIVE_CONFIG.holdRadius*.45:12;v=dist(p,objective)>stop?1:0;
    }else if((intermission>=0||d>500||tactical&&drop&&dist(p,drop)<180&&d>230)&&drop){h=angle(p,drop);v=1}
    else if(e){const target=armorFocus&&d>150?armorFocus:e,td=dist(target,p);h=angle(p,target);const range=tactical?Math.max(...p.weapons.map(w=>getWeapon(w).range)):getWeapon(p.weapons[0]).range;const preferred=armored&&isArmorPilot(target)?Math.min(range*.88,Math.max(range*.72,ENEMIES[target.id].range+35),Math.max(150,Math.min(vw,vh)/scale*.46)):Math.min(390,range*.72);v=td>preferred?1:td<preferred*(armored&&isArmorPilot(target)?.87:.58)?-1:0;if(v===0){h+=Math.PI/2;v=.65}}
    if(Math.hypot(p.x-lastX,p.y-lastY)<2&&v!==0)stuck++;else stuck=0;lastX=p.x;lastY=p.y;
    if(armored&&!v&&!deployment&&intermission<0){const imminent=incoming.find(b=>pilotProjectileRisk(b,h,0,.3)>.5);if(imminent){h=imminent.a+Math.PI/2;v=1}}
    if(tactical){[h,v]=pilotHeading(h,v,stuck,nearStrikes,incoming,armor)}else if(stuck>=3){h+=Math.PI/2;v=1;if(stuck>=8)h+=Math.PI/2}
    // Cleanup-only pilot escape: commit to a detour instead of reevaluating a blocked
    // direct bearing every 0.2s. Rotate attempts deterministically, no game RNG.
    const cleanup=armored&&!spawnQueue.length&&enemies.length>0&&enemies.every(e=>e.hp<=0||!e.ingress&&(e.id==='turret'||e.id==='mortar'||e.flee));
    if(cleanup&&!threat&&!incoming.length&&!nearStrikes.length){
     if(stuck>=8&&i>=escapeUntil){const bearing=e?angle(p,e):h;const offsets=[Math.PI/2,-Math.PI/2,Math.PI,Math.PI*.75,-Math.PI*.75,Math.PI*.35,-Math.PI*.35,0];escapeHeading=bearing+offsets[escapeAttempt++%offsets.length];escapeUntil=i+120;}
     if(i<escapeUntil){h=escapeHeading;v=1;}
    }else escapeUntil=-1;
    joy.x=Math.cos(h)*v;joy.y=Math.sin(h)*v;
    if(p.dashcd<=0&&(threat||armored&&!deployment&&intermission<0&&v>0&&incoming.some(b=>pilotProjectileRisk(b,h,v,.23)>.58)&&pilotDashClear(h))){dash();if(p.dash>0)dashCount++}
   }
   perfInUpdate=true;try{update(1/60)}finally{perfInUpdate=false}
   if(objective&&!objective.done&&['active','deliver'].includes(objective.phase))objectiveSeconds+=1/60;
   if(state==='play'&&!deployment&&intermission<0){activeSeconds+=1/60;let count=0,near=0;for(const e of enemies)if(e.hp>0&&!e.ingress&&['tank','mech','boss'].includes(e.id)){count++;if(dist(e,p)<400)near++}armorSeconds+=count/60;armorNearSeconds+=near/60;peakArmor=Math.max(peakArmor,count);peakArmorNear=Math.max(peakArmorNear,near)}
   peak=Math.max(peak,enemies.length);low=Math.min(low,p.hp);
   if(!Number.isFinite(p.hp+p.x+p.y+scrap))throw Error('nonfinite state');
  }
  if(state==='dying'){for(let i=0;i<60*10&&state==='dying';i++)updateDeath(1/60)}
  const row={...snap(),state,kills:kills-oldKills,seconds:Math.round(elapsed-oldElapsed),low:Math.round(low),peak,objective:objective?.phase||null,objectiveKind:objective?.kind||null,objectiveSeconds:Math.round(objectiveSeconds),damageByKind:{...damageByKind},spawnedByKind:{...spawnedByKind},armorExposure:{activeSeconds:Math.round(activeSeconds),enemySeconds:Math.round(armorSeconds),nearEnemySeconds:Math.round(armorNearSeconds),peak:peakArmor,peakNear:peakArmorNear},dashCount,timeout:state==='play'};if(row.timeout)row.diagnostic={player:{x:p.x,y:p.y,hp:p.hp,body:p.body,weapons:p.weapons.map(w=>({id:w.id,range:getWeapon(w).range,cd:w.cd}))},enemies:enemies.map(e=>({uid:e.uid,id:e.id,x:e.x,y:e.y,hp:e.hp,range:ENEMIES[e.id].range,distance:dist(e,p),visible:onScreen(e),ingress:!!e.ingress,flee:!!e.flee,cd:e.cd,body:e.body,aim:e.a})),joy:{...joy},stuck,intermission,auto,dying:dying.length,strikes:strikes.length,bullets:bullets.length,hostileTrack:hostileTrack92.count};summary.push(row);oldKills=kills;oldElapsed=elapsed;
  if(state!=='shop'||n+1===maxWaves)break;
  const decisions={startScrap:scrap,repair:0,weapons:[],chassis:[],components:[],specializations:[],routeReward:0,creditStart:objectiveRewards};row.decisions=decisions;
  while(p.hp<p.maxhp-15&&scrap>=repairCost()){let cost=repairCost();scrap-=cost;repairSpend+=cost;decisions.repair+=cost;recordRepair87(cost);p.hp=Math.min(p.maxhp,p.hp+35)}
  for(const id of stockPriority)if(p.weapons.length<3&&!p.weapons.some(w=>w.id===id)&&scrap>=weaponCost(WEAPONS[id])){scrap-=weaponCost(WEAPONS[id]);decisions.weapons.push({id,cost:weaponCost(WEAPONS[id])});p.weapons.push({id,lv:1,cd:0});break}
  if(spending==='value'){
   // Same repair and stock priority as baseline; share a budget across component types.
   // 1000 is a runaway-test guard, never a gameplay limit. Every successful paid action costs >= 1.
   let steps=0;
   for(;steps<1000;steps++){
    const choice=pilotCandidates()[0];if(!choice)break;
    const {kind,w,o,cost,score}=choice;
    if(!Number.isFinite(score))throw Error('invalid value score');
    if(kind==='chassis'){const offers=chassisOffers().slice();if(!installChassisComponent(o.token))throw Error('value chassis install failed');decisions.chassis.push({offer:o,cost,offers,score})}
    else{const offers=fieldOffers(w).slice();if(!installComponent(w,o.token))throw Error('value weapon install failed');decisions.components.push({weapon:w.id,offer:o,cost,offers,score})}
   }
   if(steps===1000)throw Error('value policy runaway');
   while(objectiveRewards>0){const o=pilotValueSpec();if(!o)break;if(!installSpecialization(o.w,o.id,wave))throw Error('value specialization failed');decisions.specializations.push({weapon:o.w.id,id:o.id,gain:o.gain})}
  }else{
  const priorities=policy==='reactor'?['power','armor','hull']:['armor','hull','engine','magnet','power'];
  for(let i=0;i<priorities.length;i++){const offers=chassisOffers();const offer=priorities.map(id=>offers.find(o=>o.id===id&&scrap>=chassisCost(id))).find(Boolean);if(!offer)break;const cost=chassisCost(offer.id);if(!installChassisComponent(offer.token))break;decisions.chassis.push({offer,cost,offers})}
  for(let i=0;i<1000;i++){
   if(!tactical){const w=p.weapons.slice().sort((a,b)=>a.lv-b.lv).find(w=>fieldOffers(w).length);if(!w)break;const offers=fieldOffers(w),o=offers.find(o=>o.id==='damage')||offers.find(o=>o.id==='cycle')||offers[0];const cost=fieldCost(w,o.id);if(!installComponent(w,o.token))break;decisions.components.push({weapon:w.id,offer:o,cost,offers});continue}
   const options=p.weapons.flatMap(w=>fieldOffers(w).filter(o=>scrap>=fieldCost(w,o.id)).map(o=>({w,o,score:o.units*({damage:1.4,cycle:1.3,penetration:1.2,blast:1.1,range:1,critical:1.05}[o.id]||.8)/(1+fieldCost(w,o.id)/80)/(1+(w.lv-1)*.04)}))).sort((a,b)=>b.score-a.score);
   if(!options.length)break;const {w,o}=options[0],cost=fieldCost(w,o.id),offers=fieldOffers(w).slice();if(!installComponent(w,o.token))break;decisions.components.push({weapon:w.id,offer:o,cost,offers});
  }
  for(const w of p.weapons){const o=specializationOffers(w)[0];if(o&&objectiveRewards&&installSpecialization(w,o,wave))decisions.specializations.push({weapon:w.id,id:o})}
  }
  decisions.creditEnd=objectiveRewards;
  if(decisions.creditStart-decisions.creditEnd!==decisions.specializations.length)throw Error('credit ledger mismatch');
  if(spending==='value'){const remaining=pilotCandidates();if(remaining.length)throw Error('affordable component left');}
  if(wave===4||wave===8){const next=maps[sectorFor(wave+1)];applyMap(sectorFor(wave+1),next);scrap+=MAPS[next].reward;decisions.routeReward=MAPS[next].reward}
  decisions.endScrap=scrap;
  const spend=decisions.repair+[...decisions.weapons,...decisions.chassis,...decisions.components].reduce((n,d)=>n+d.cost,0);
  if(decisions.endScrap<0||Math.abs(decisions.startScrap+decisions.routeReward-spend-decisions.endScrap)>1e-7)throw Error('refit ledger mismatch');
  spawnedByKind={};beginWave();
 }
 if(!runReport87||runReport87.waves.length!==summary.length)throw Error('report missing wave');
 for(const r of runReport87.waves){if(r.frames.samples!==0||r.repairSpend<0||r.salvageCollected<0)throw Error('report invalid');if(r.wave<summary.length&&(!r.end||!r.refit))throw Error('missing refit snapshot')}
 if(state==='end'&&runReport87.outcome?.wavesCleared!==cleared)throw Error('report outcome');
 results.push({chassis,researched,runSeed,pilot,routeMode,loadout,spending,maps,repairSpend,summary,report:runReport87,reportOutcome:runReport87.outcome});
}
return results;
`;
const args=process.argv.slice(2),ids=['scout','assault','heavy','breacher','marksman'];
function waves(x){const n=Number(x??12);if(!Number.isInteger(n)||n<1||n>12)throw Error('maxWaves must be 1..12');return n}
const loadouts=['standard','antiarmor','area'],spendings=['baseline','value'];
function seedValue(x){const n=Number(x);if(!Number.isInteger(n)||n<0||n>4294967295)throw Error('invalid seed');return n}
if(args[0]==='--matrix'||args[0]==='--slice'){
 const {spawnSync}=require('node:child_process'),slice=args[0]==='--slice',limit=waves(args[slice?3:1]),loadout=args[slice?4:2]||'standard',spending=args[slice?5:3]||'baseline',seeds=slice?[seedValue(args[1]??1)]:[1,42],pilots=slice?[args[2]||'tactical']:['legacy','tactical'],results=[];
 if(!loadouts.includes(loadout)||!spendings.includes(spending)||pilots.some(p=>!['legacy','tactical','armored'].includes(p)))throw Error('invalid matrix configuration');
 for(const id of ids)for(const research of ['fresh','max'])for(const seed of seeds)for(const route of ['standard','hazard'])for(const pilot of pilots){
  const child=spawnSync(process.execPath,[__filename,id,research,String(seed),pilot,route,String(limit),loadout,spending],{encoding:'utf8',maxBuffer:16*1024*1024});
  if(child.status!==0)throw Error(child.error?.message||child.stderr||'campaign child failed');results.push(...JSON.parse(child.stdout));
 }console.log(JSON.stringify(results,null,2));process.exit(0);
}
const [id='scout',research='fresh',seedArg='1',pilot='tactical',routeMode='standard',limitArg='12',loadout='standard',spending='baseline']=args,runSeed=seedValue(seedArg);
if(!ids.includes(id)||!['fresh','max'].includes(research)||!['legacy','tactical','armored'].includes(pilot)||!['standard','hazard'].includes(routeMode)||!loadouts.includes(loadout)||!spendings.includes(spending))throw Error('invalid campaign configuration');
const config=[[id,research==='max',runSeed,pilot,routeMode,waves(limitArg),loadout,spending]];
const vals=[document,window,{getItem:()=>null,setItem:noop},900,600,1,()=>({matches:false,addEventListener:noop}),{now:()=>0},class{complete=false;naturalWidth=0;naturalHeight=0;addEventListener(){} decode(){return Promise.resolve()}},noop,noop,noop,noop,{}, {search:''},math,class{get(){return null}},config,x=>{seed=x}];
const results=new Function(...names,script+'\n'+harness)(...vals);
console.log(JSON.stringify(results,null,2));
