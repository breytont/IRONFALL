// node tests/continuous-operations.cjs • real fixed-step loop, mock canvas and DOM.
// Time skips and a lethal test hit exercise gates independently of pilot skill.
const fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const script=[...source.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1].replace(/requestAnimationFrame\(loop\);\s*$/, '');
const noop=()=>{};
const ctx=new Proxy({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),getImageData:()=>({data:new Uint8ClampedArray(4)}),measureText:()=>({width:50}),createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),createPattern:()=>({})},{get:(t,k)=>k in t?t[k]:noop});
function el(){const e={style:{setProperty:noop},dataset:{},classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},addEventListener:noop,append:noop,appendChild:noop,remove:noop,setAttribute:noop,querySelector:()=>el(),querySelectorAll:()=>[],getContext:()=>ctx,insertAdjacentHTML:noop,innerHTML:'',textContent:'',width:100,height:100};e.parentElement=e;e.parentNode=e;return e}
const els=new Map(),document={getElementById:id=>{if(!els.has(id))els.set(id,el());return els.get(id)},createElement:()=>el(),body:el(),addEventListener:noop,querySelector:()=>el(),querySelectorAll:()=>[],hidden:false};
document.title=source.match(/<title>([^<]+)<\/title>/)[1];
const window={addEventListener:noop,devicePixelRatio:1,innerWidth:900,innerHeight:600};
const names=['document','window','localStorage','innerWidth','innerHeight','devicePixelRatio','matchMedia','performance','Image','requestAnimationFrame','cancelAnimationFrame','setTimeout','clearTimeout','navigator','location','Math','URLSearchParams','config','reseed'];
const math=Object.create(Math);let seed=1;math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const config=[];
let profileWrites=0;
const storage=new Map();
const vals=[document,window,{getItem:key=>storage.get(key)??null,setItem:(key,value)=>{storage.set(key,value);if(key==='ironfall.v1')profileWrites++}},900,600,1,()=>({matches:false,addEventListener:noop}),{now:()=>0},class{complete=false;naturalWidth=0;naturalHeight=0;addEventListener(){} decode(){return Promise.resolve()}},noop,noop,noop,noop,{}, {search:'?mode=continuous'},math,URLSearchParams,config,x=>{seed=x}];
const modules=['progression/research','progression/requisitions','campaign/frontier','campaign/coordination','campaign/events','campaign/director','campaign/scorpion','campaign/osprey','campaign/walker','campaign/foundry','campaign/spotter','campaign/castellan','campaign/commanders','campaign/continuous','ui/reward-cards','ui/operations']
 .map(file=>fs.readFileSync(path.join(__dirname,'../src/'+file+'.js'),'utf8'));
// Optional, seeded R12d comparison. No localStorage outside this test process.
if(process.argv[2]==='--research'){
 const seed=Number(process.argv[3]||13);
 const simulate=require('./research-matrix.cjs');
 for(const rank of [0,2,3])for(const grade of ['common','mixed','rare']){
   storage.clear();
   const combat={protection:rank,fire:rank,mobility:rank,support:rank};
   storage.set('ironfall.operations.research.v1',JSON.stringify({version:2,chassis:[],cores:0,combat}));
   const code=[script,...modules,'return ('+simulate.toString()+')('+seed+','+JSON.stringify(grade)+')'].join('\n');
   console.log(JSON.stringify({seed,rank,grade,results:new Function(...names,code)(...vals)}));
 }
 return;
}
const harness=`
$('op-start').onclick();const step=(count)=>{for(let i=0;i<count&&state==='play';i++){camera.x=clamp(p.x-vw/scale/2,0,Math.max(0,W-vw/scale));camera.y=clamp(p.y-vh/scale/2,0,Math.max(0,H-vh/scale));update(1/60)}};
const r=continuous,check=(ok,msg)=>{if(!ok)throw Error(msg)};
function awaitCommander(unit){
 check(unit.ingress&& !onScreen(unit),'commander approaching');
 for(let i=0;i<300&&unit.ingress;i++){
   if(continuous.cards)continuous.choose(continuous.cards[0]);
   step(1);
 }
 check(!unit.ingress&&unit.hp>0,'commander entered');
}
step(130);
{
 const hull=p.hp;
 p.hp=p.maxhp*.2;r.hud();
 check($('op-hull').dataset.condition==='critical'&&$('op-hull').textContent.includes('/'+Math.ceil(p.maxhp)),'critical hull gauge');
 p.hp=hull;r.hud();check($('op-hull').dataset.condition==='nominal','hull recovery');
 const saveTime=elapsed,original=r.events;
 r.events=createBattlefieldEvents(()=>0);elapsed=75;
 r.events.update(elapsed,r,()=>false);r.hud();
 check($('fieldEvent').innerHTML.includes('Infantry offensive')&&$('fieldEvent').innerHTML.includes('IN 5s'),'radio HUD');
 elapsed=76;r.hud();
 check($('fieldEvent').dataset.status==='IN 4s','radio countdown');
 elapsed=80;r.events.update(elapsed,r,()=>true);r.hud();
 check($('fieldEvent').dataset.status==='INBOUND','radio approach');
 r.events.signal.contact=elapsed;r.hud();
 check($('fieldEvent').dataset.phase==='contact','radio contact');
 r.commander={hp:100,maxhp:100,scorpion:{mode:'prime'}};r.hud();
 check($('fieldEvent').dataset.phase==='strike'&&$('fieldEvent').dataset.report.includes('BOOST'),'strike priority');
 r.commander=null;r.hud();
 check($('fieldEvent').dataset.phase==='contact','radio restored');
 toast('ORBITAL SUPPLY // INBOUND');check($('toast').dataset.channel==='supply','supply channel');
 toast('WARNING // MORTAR BARRAGE');check($('toast').dataset.channel==='warning','mortar channel');
 r.pause();
 check(panel.innerHTML.includes('Orange arrows mark entry roads')&&panel.innerHTML.includes('Infantry offensive'),'event on tactical map');
 r.pause();
 r.events=original;elapsed=saveTime;r.hud();
 check(!$('fieldEvent').dataset.report,'radio HUD clears');
}
check(state==='play'&&intermission===-1&&spawnQueue.length===0,'deployment');
scrap=Requisitions.cost(1)+7;step(1);
check(scrap===7&&state==='requisition'&&r.cards.length===3,'overflow');
{
 const snapshot=JSON.stringify(p.weapons);
 check(panel.innerHTML.includes('Weapon upgrade')&&panel.innerHTML.includes('New weapon')&&panel.innerHTML.includes('Chassis'),'card labels');
 check(panel.innerHTML.includes('gear-2')&&panel.innerHTML.includes('→'),'illustrated stat previews');
 const verify=card=>{
   const value=RewardCards.preview(card);
   check(!/undefined|NaN|Infinity/.test(value),'bad preview '+card.id);
   if(card.type!=='mount')check(value.includes('→'),'missing comparison '+card.id);
 };
 for(const id of Object.keys(WEAPONS)){
   const w={id,components:{damage:2},fieldHistory:[],lv:2};
   for(const key of specializationOffers(w))verify({type:'experimental',id:key,w});
   for(let tier=0;tier<=4;tier++){
     verify({type:'mount',id,tier});
     for(const key of FIELD_PATHS[id])verify({type:'field',id:key,w,units:tier+2});
     check(RewardCards.markup({...r.cards[0],tier},0).split('<b>').length===tier+2,'rank bars');
   }
   check(w.lv===2&&!w.fieldHistory.length&&w.components.damage===2,'preview changed weapon');
 }
 for(const id of Object.keys(UPGRADES))verify({type:'chassis',id,units:4});
 check(snapshot===JSON.stringify(p.weapons),'changed loadout');
}
{
 const oldSound=sound09,oldTimer=setTimeout,queue=[],heard=[];
 sound09=(...args)=>heard.push(args);setTimeout=fn=>queue.push(fn);
 const saved=r.cards;
 r.cards=[{tier:0}];RewardCards.signal(r);
 check(heard.length===1&&!queue.length,'common cue');
 r.cards=[{tier:4}];RewardCards.signal(r);
 check(queue.length===3,'legendary sequence');
 r.cards=saved;queue.splice(0).forEach(fn=>fn());
 check(heard.length===2,'obsolete reveal chirps');
 sound09=oldSound;setTimeout=oldTimer;
}
{
 const saved=matchMedia;
 const scene=tier=>RewardCards.celebrate([{tier:0},{tier,grade:'Test',color:'#fff'},{tier}]);
 check(!scene(0).scene&&!scene(1).scene,'routine offers');
 for(const tier of [2,3,4]){
   const view=scene(tier);
   check(view.scene.includes('data-rank="'+tier+'"')&&view.title.includes('Test offer'),'highest tier');
   check(view.scene.split('<i ').length-1===[0,0,8,20,36][tier],'single burst per batch');
 }
 matchMedia=()=>({matches:true});
 check(!scene(4).scene.includes('<i ')&&scene(4).title.includes('Test offer'),'reduced motion');
 matchMedia=saved;
}
const stale=r.cards[0],oldBan=$('op-ban').onclick;
oldBan();check(panel.dataset.excluding==='true','exclude mode');
oldBan();check(panel.dataset.excluding==='false','exclude cancel');
r.reroll();oldBan();check(!r.banning&&!panel.dataset.excluding,'stale exclude');
r.choose(stale);
check(r.rerolls===1&&state==='requisition','stale');
r.ban(r.cards[1]);check(r.banned&&r.cards.every(c=>c.id!==r.banned),'exclusion');
r.choose(r.cards[2]);check(state==='play'&&p.weapons.length===2,'mount');
pause();check(state==='pause'&&panel.innerHTML.includes('frontier-map'),'pause chart');
check(!/route-|Airfield|(?<!Fire )Relay|Repair bay|Cache/.test(panel.innerHTML),'side objectives removed');
check(['UPLINK','LZ','polyline','MISSION'].every(label=>panel.innerHTML.includes(label)),'map landmarks');
$('op-resume').onclick();check(state==='play','resume from chart');
p.inv=10000;elapsed=111;step(370);check(objective?.phase==='active'&&dist(objective,r.frontier.uplink)===0,'north uplink');
p.x=objective.x;p.y=objective.y;
for(let i=0;i<550;i++){if(state==='requisition')r.choose(r.cards[0]);step(1)}
check(ResearchBank.read()===1,'objective once');
check(r.secured&&r.pods.length===1,'secured');
step(165);
if(r.cards)r.choose(r.cards[0]);
p.x=r.pods[0].x;p.y=r.pods[0].y;step(2);
check(panel.innerHTML.includes('pod-issue'),'pod presentation');check(r.bonus&&r.cards.every(c=>c.tier>=2),'bonus');r.choose(r.cards[2]);
elapsed=541;step(10);check(r.commander?.hp>0,'boss');draw();
awaitCommander(r.commander);r.hud();
check($('objective90').dataset.mode==='commander'&&$('objective90').textContent.includes($('objective90').dataset.fill),'commander gauge');
hitEnemy(r.commander,1e6,1);
for(let i=0;i<300;i++){if(r.cards)r.choose(r.cards[0]);step(1)}
check(ResearchBank.read()===3,'commander once');
check(r.exit&&dist(r.exit,r.frontier.lz)===0,'south exit');
// Simulate staying after the boss. No new loot even for transports or delayed aircraft crashes.
const savedEnemies=enemies,oldTime=elapsed;
enemies=[];
const start=r.exit.pursuitAt;
r.director.advance(start-.1,r);check(!enemies.length,'grace period');
const totals=[];
for(let n=0;n<=120;n++){
 r.director.advance(start+n*.25,r);
 if([44,88,120].includes(n))totals.push(r.director.census().count);
}
check(totals[0]<totals[1]&&totals[1]<totals[2]&&totals[2]<=100,'pursuit curve '+totals);
check(enemies.every(e=>e.pursuit150)&&enemies.some(e=>e.id==='mech'),'pursuit roster');
const before=drops.length;
enemies=[];
for(const id of ['inf','vtol','apc','tank']){
 const fresh=spawn(id);hitEnemy(fresh,1e6,1);
 check(!fresh.crashSalvage&&drops.length===before,'no scrap '+id);
}
enemies=savedEnemies;elapsed=oldTime;
p.x=r.exit.x;p.y=r.exit.y;for(let i=0;i<190;i++){if(r.cards)r.choose(r.cards[0]);step(1)}
check(ResearchBank.read()===4,'first extraction payout');
check(panel.innerHTML.includes('Run +4')&&panel.innerHTML.includes('4 banked')&&
 panel.innerHTML.includes('2 cores short')&&!panel.innerHTML.includes('id="report-'),'mid-run read only');
check(state==='end'&&r.progress>=3&&panel.innerHTML.includes('op-next'),'first extraction');
{
 const onward=$('op-next').onclick;
 const oldWeapon=p.weapons[0];
 applyWeaponComponent(oldWeapon,{id:'damage',grade:'Rare',units:4});
 oldWeapon.experimental='sabot';oldWeapon.volley80={pending:true};oldWeapon.cd=3;
 applyChassisComponent({id:'hull',grade:'Rare',units:4});
 p.hp-=37;scrap=44;bullets.push({});strikes.push({});drops.push({});
 const stats=()=>JSON.stringify([p.hp,p.maxhp,p.armor,p.speed,p.power,p.magnet,p.up,p.chassisHistory,
   p.weapons.map(w=>[w.id,w.lv,w.experimental,w.components,w.fieldHistory,getWeapon(w)]),
   scrap,kills,continuous.level,continuous.installs,continuous.banned,continuous.rerolls,continuous.recovered]);
 const before=stats(),duration=elapsed;
 onward();
 const next=continuous;
 check(next.map==='industrial'&&sector===2&&route[sector]==='industrial'&&state==='play','second deployment');
 check(before===stats(),'build transfer');
 check(!elapsed&&next.priorTime===duration&&!next.commander&&!next.exit&&!next.secured,'local clock');
 check(!bullets.length&&!enemies.length&&!drops.length&&!strikes.length&&!dying.length&&!wrecks.length&&!next.pods.length,'local state');
 check(!p.weapons[0].cd&&!p.weapons[0].volley80&&!next.events.log.length,'old attack state');
 check(objective.kind==='depot'&&objective.prop.hp===1800&&props.includes(objective.prop),'east depot');
 check(ingressPorts(battlefieldRoads,W,H,'industrial').length===12,'industrial roads');
 onward();check(next===continuous,'double deploy');
 step(270);draw();pause();
 check(panel.innerHTML.includes('DEPOT')&&!panel.innerHTML.includes('UPLINK'),'industrial map');
 pause();
 check(next.director.stats.byType.tank>0,'early armor');
 p.x=objective.x-105;p.y=objective.y;
 for(let i=0;i<240;i++){p.inv=100;if(next.cards)next.choose(next.cards[0]);step(1)}
 check(objective.prop.hp<1800,'automatic depot damage');
 if(next.cards)next.choose(next.cards[0]);
 if(!objective.done)hitProp(objective.prop,1e6);
 step(2);check(next.secured,'industrial objective');
 elapsed=541;step(8);check(next.commander?.hp>0,'second boss');
 awaitCommander(next.commander);hitEnemy(next.commander,1e6,1);
 for(let i=0;i<300;i++){if(next.cards)next.choose(next.cards[0]);step(1)}
 check(next.exit&&dist(next.exit,next.frontier.lz)===0,'west LZ');
 p.x=next.exit.x;p.y=next.exit.y;
 for(let i=0;i<195;i++){if(next.cards)next.choose(next.cards[0]);step(1)}
 check(state==='end'&&panel.innerHTML.includes('Breakwater Port'),'final choice');
 const total=next.priorTime+elapsed;
 $('op-next').onclick();
 const port=continuous;
 check(port.map==='coast'&&port.priorTime===total&&route[sector]==='coast','port transfer');
 step(170);hitProp(objective.prop,1e6);step(2);elapsed=541;step(5);
 awaitCommander(port.commander);hitEnemy(port.commander,1e6,1);
 for(let i=0;i<300;i++){if(port.cards)port.choose(port.cards[0]);step(1)}
 p.x=port.exit.x;p.y=port.exit.y;
 for(let i=0;i<195;i++){if(port.cards)port.choose(port.cards[0]);step(1)}
 check(state==='end'&&panel.innerHTML.includes('Three operations complete')&&!panel.innerHTML.includes('op-next'),'terminal extraction');
 check(ResearchBank.read()===15&&panel.innerHTML.includes('Run +15'),'full campaign bank');
 for(const label of ['Objective <b>+3','Commander <b>+6','Extraction <b>+3','Full clear <b>+3','Sector <b>+7'])
   check(panel.innerHTML.includes(label),'run ledger '+label);
 check(port.history.length===2&&port.history.every(x=>x.paid.extract===1&&!x.paid.clear),'sector snapshots');
 check(['Siege Colossus','Foundry','Osprey'].every(name=>panel.innerHTML.includes(name+' destroyed')),'sector history');
}
$('op-again').onclick();$('op-start').onclick();
check(continuous.frontier!==r.frontier&&!('sites' in continuous.frontier),'fresh map');
check(continuous!==r&&continuous.level===1&&scrap===0&&state==='play','replay');
step(170);
playerDamage(1e6,1);
for(let i=0;i<300&&state==='dying';i++)updateDeath(1/60);
check(state==='end'&&ResearchBank.read()===15,'loss retains bank');
check(panel.innerHTML.includes('Run +0')&&panel.innerHTML.includes('15 banked')&&!panel.innerHTML.includes('class="credited"'),'no phantom earnings');
const verifyOtherRoutes=()=>{
$('op-again').onclick();$('op-desert').onclick();
for(const id of ['desert','city','fort']){
 const op=continuous;
 check(op.map===id&&route[sector]===id&&op.frontier.network&&W===3600&&H===2700,id+' map');
 step(150);draw();pause();check(panel.innerHTML.includes('frontier-map'),id+' chart');pause();
 check(enemies.length&&enemies.every(e=>e.ingress||!onScreen(e)),id+' opening lane');
 if(op.frontier.uplink){
   elapsed=111;step(370);check(objective.phase==='active'&&dist(objective,op.frontier.uplink)===0,id+' uplink');
 }else check(objective.prop.hp===1800,id+' depot');
 if(op.options){op.progress=3;finish(true);$('op-alt').onclick()}
}
{
 const original=elapsed;
 enemies=[];wrecks=[];
 for(let i=0;i<800;i++)addWreck({id:'inf',r:9,x:i,y:i},'inf');
 addWreck({id:'boss',x:10,y:10,r:55,boss143:{guns:[0,55]}},'boss');
 const sprite=casualtyImages.inf;
 Object.assign(sprite,{complete:true,naturalWidth:64,naturalHeight:49});
 const arc=ctx.arc,paint=ctx.drawImage;
 let arcs=0,images=0;
 ctx.arc=()=>arcs++;ctx.drawImage=()=>images++;
 const pile=()=>{for(let i=0;i<300;i++){
   drawWreck(wrecks[i]);drawSalvage60(ctx,{x:i,y:0,value:1,...scrapTier(1)},0);
 }};
 pile();arcs=images=0;pile();
 check(!arcs&&images===600,'cached casualty and salvage drawing');
 ctx.arc=arc;ctx.drawImage=paint;
 // Isolate offscreen work from the mock main canvas.
 const create=document.createElement,render=drawWreck,main=ctx;
 let builds=0;
 document.createElement=()=>({getContext:()=>Object.create(main)});
 drawWreck=()=>{if(ctx!==main)builds++};
 const vehicle={id:'tank',x:200,y:100,r:32};
 for(let i=0;i<60;i++){beginWreckFrame(continuous);drawFieldWreck(vehicle)}
 check(builds===1&&ctx===main,'static wreck reused');
 vehicle.crushed=true;drawFieldWreck(vehicle);
 check(builds===2,'crushing refreshes wreck');
 for(let i=0;i<140;i++){beginWreckFrame(continuous);drawFieldWreck({...vehicle})}
 check(continuous.hulks.slots.size===96,'bounded wreck cache');
 drawWreck=render;document.createElement=create;
 const savedScrap=scrap;
 drops=Array.from({length:50},()=>({x:p.x,y:p.y,value:2,...scrapTier(2)}));
 continuous.pickup=null;updateDrops(1/60);
 check(scrap===savedScrap+100&&continuous.pickup.value===100&&!drops.length,'grouped scrap');
 check(movementWrecks().length===1&&wrecks.at(-1).lostGuns.join()==='true,false','wreck gun state');
 elapsed+=91;ageCasualties(continuous);addWreck({id:'tank',x:60,y:60,r:25},'tank');
 check(wrecks.length===2&&movementWrecks().length===2,'casualty retirement');
 elapsed=original;
 for(const [t,id,n] of [[299,'vtol',6],[397,'light',8],[419,'tank',6],[330,'inf',30]]){
   const d=createDirector();enemies=[];
   for(let i=0;i<48;i++)d.advance(t+i/4,{});
   check(enemies.filter(e=>e.id===id).length>=n,id+' formation');
   if(id==='vtol')check(enemies.filter(e=>e.heavyVTOL116).length===2,'heavy flight');
   if(id==='tank')check(enemies.filter(e=>e.heavyTank122).length===2,'heavy column');
 }
 const d=createDirector();enemies=[];
 for(let i=0;i<240;i++){
   d.advance(540+i/4,{commander:{hp:50}});
   const live=d.census();
   check(live.count<=64&&live.air<=4&&live.armor<=8&&live.strength<=153,'escort limits');
   if(i===32)check(live.count===26&&live.armor===2,'first commander screen');
 }
 check(d.census().air===4&&d.census().count>40,'sustained boss support');
 check(['inf','light','vtol','tank'].every(id=>enemies.some(e=>e.id===id)),'boss reinforcements');
 const blocked=createDirector();
 enemies=enemies.filter(e=>e.id==='tank'||e.id==='light');
 check(enemies.length===8,'armor saturated');
 for(let i=0;i<32;i++)blocked.advance(540+i/4,{commander:{}});
 check(blocked.census().count===32,'infantry bypass blocked armor');

 const q=fieldStats({id:'missile'}),guided=fieldStats({id:'missile',components:{tracking:2}});
 check(q.turn===1.85&&guided.turn>q.turn,'tracking');
 for(let tier=0;tier<=4;tier++){
   const w={id:'machine',lv:1};if(tier)applyWeaponComponent(w,{id:'damage',units:tier});
   check(fieldStats(w).dmg===WEAPONS.machine.dmg*(1+.06*tier),'grade damage');
 }
}


};
// Cross-packet support and deconfliction without changing established weapon behavior.
p.x=W/2;p.y=H/2;
const net=createCoordination();
const unit=(id,x,y=0)=>({id,x:p.x+x,y:p.y+y,hp:100,r:12});
const tank=unit('tank',400),inf=unit('inf',285),runner=unit('inf',320),
 apc=unit('apc',650),car=unit('light',450),hunter=unit('mech',430),heavy=unit('mech',470,120);
apc.passengers=5;runner.squad={charge:true};heavy.loadout134='heavySiege';hunter.loadout134='hunter';
net.refresh([tank,inf,runner,car,apc,heavy,hunter],0);
check(net.screened(tank)&&inf.ally150===tank&&!runner.ally150,'infantry screen');
check(net.screen(inf,ENEMIES.inf,285)&&!net.screen(inf,ENEMIES.inf,90),'individual fire overrides screen');
check(hunter.ally150===heavy&&net.approach(hunter,430,Math.PI)!==Math.PI,'heavy wing');
check(car.ally150===tank&&net.approach(car,450,Math.PI)!==Math.PI,'flank');
check(apc.ally150&&net.approach(apc,650,Math.PI)!==Math.PI,'carrier cover');
tank.entry150={x:p.x+620,y:p.y};
check(net.lane({id:'apc',variant:'apc'},[tank])===tank.entry150,'support lane');
tank.entry150.x=p.x+220;
check(!net.lane({id:'apc',variant:'apc'},[tank]),'unsafe lane');
tank.hp=0;check(!net.screen(inf,ENEMIES.inf,285)&&net.approach(car,450,Math.PI)===Math.PI,'anchor destroyed');
heavy.flee=true;net.refresh([tank,inf,car,apc,heavy,hunter],1);
check(!hunter.ally150&&!inf.ally150,'abandon routed anchor');
check(net.indirect(0,true)&&!net.indirect(5,false)&&net.indirect(5.7,false)&&!net.indirect(7,true),'strike separation');
const air=createCoordination();
function aircraft(){
 return {...unit('vtol',-350),uid:12,body:0,a:0,age:1,phase:0,cd:0,orders150:air,flank:1};
}
const gun=aircraft(),rocket=aircraft(),ship=aircraft();
const attack=(fn,e)=>fn(e,1/60,ENEMIES.vtol,350,0,150);
attack(vtolAI113,gun);attack(rocketVTOLAI114,rocket);
check(gun.phase===1&&rocket.phase===0,'aircraft wait');
elapsed+=2.7;attack(rocketVTOLAI114,rocket);attack(heavyVTOLAI116,ship);
check(rocket.phase===1&&ship.phase===0,'rocket slot');
elapsed+=2.3;attack(heavyVTOLAI116,ship);check(ship.phase===1,'gunship slot');
// Exercise the real formation factory without relying on pilot survival or an exact random seed.
check(W===3600&&H===2700,'trial bounds');
const seen=new Set(),formations=createDirector();
const roles={mechAssault:'assault',mechSkirmisher:'skirmisher',mechHunter:'hunter',
 mechJuggernaut:'heavyJuggernaut',mechSiege:'heavySiege',mechDestroyer:'heavyDestroyer'};
for(let t=0;t<540;t+=.5){
 enemies=[];
 formations.advance(t,{});
 for(const e of enemies){
  seen.add(e.variant||e.id);
  if(e.id==='mech'){
   check(e.loadout134===roles[e.variant]&&mechSpec134(e).arms.length===2,'loadout '+e.variant);
   check(heavyMech135(e)===roles[e.variant].startsWith('heavy'),'chassis');
   if(heavyMech135(e))check(e.r===MECH_HEAVY135.r&&e.hp===MECH_HEAVY135.hp,'heavy stats');
  }
  if(e.variant==='tankHeavy')check(e.heavyTank122&&e.r===HEAVY_TANK122.r,'armor');
  if(e.variant==='vtolRocket')check(e.rocketVTOL114,'rocket airframe');
  if(e.variant==='vtolHeavy')check(e.heavyVTOL116&&e.r===30,'heavy airframe');
 }
}
for(const key of [...Object.keys(roles),'tank','tankHeavy','light','apc','vtol','vtolHeavy','vtolRocket','inf','leader','rocketInf','mortar','radio'])
 check(seen.has(key),'missing '+key);
for(let i=0;i<5;i++){
 const control=createDirector();enemies=[];
 for(let t=i*120;t<i*120+55;t+=.5){
  control.advance(t,{});
  const s=control.census();
  check(s.count<=[30,45,60,80,100][i]&&s.strength<=[39,63,88,121,153][i],'cap '+i);
  check(s.air<=6&&s.armor<=10&&s.heavy<=2,'combined arms limits');
  if(t<[50,132,299,397,482][i])check(s.air<=[0,1,2,2,3][i]&&s.armor<=2+i,'ordinary limits');
 }
 check(control.census().count>=[15,25,35,45,60][i],'underfilled band '+i);
}
{
 const drills=createBattlefieldEvents(()=>0), training={events:drills,orders:createCoordination()};
 const scheduler=createDirector();
 for(const [at,lanes,count,variants] of [
   [75,2,28,['rocketInf','rocketInf']],[160,1,15,['tank','tank','tankHeavy','apc','apc']],
   [250,2,6,['vtol','vtol','vtolRocket','vtolRocket','vtolHeavy','vtolHeavy']],
   [360,3,4,['mechHunter','mechAssault','mechSkirmisher','mechSkirmisher']],
   [445,2,17,['mechJuggernaut','tank','tankHeavy','rocketInf','rocketInf']]
 ]){
   enemies=[];
   scheduler.advance(at-5,training);
   check(!enemies.length&&scheduler.stats.pressure==='reserve','reserve before warning');
   scheduler.advance(at,training);
   check(!enemies.length&&drills.label(at).includes('5s'),'event warning '+at);
   const entry=drills.log.at(-1);
   check(new Set(entry.groups.map(g=>g.supportPort)).size===lanes,'entry lanes '+at);
   check(new Set(entry.directions.split(' / ')).size===lanes,'different approach sides');
   scheduler.advance(at+4.5,training);
   check(!enemies.length,'early event '+at);
   for(let i=0;i<entry.groups.length;i++){
     scheduler.advance(entry.next,training);
     check(entry.sent===i+1,'event spacing '+at);
   }
   check(scheduler.census().count===count,'event size '+at+' '+scheduler.census().count);
   const units=enemies.map(e=>e.variant||e.id);
   for(const v of variants){
     check(units.includes(v),'missing event unit '+v+' '+units.join(','));
     units.splice(units.indexOf(v),1);
   }
   check(enemies.every(e=>e.eventId===entry.id&&e.ingress),'tagged off-map arrivals');
   const unit=enemies[0];unit.ingress=null;unit.x=p.x;unit.y=p.y;
   scheduler.advance(entry.end-1,training);
   check(drills.signal?.contact===entry.end-1,'detect actual contact');
   scheduler.advance(entry.end,training);
   const held=enemies.length;
   scheduler.advance(entry.end+6,training);
   check(enemies.length===held,'no refills in recovery');
   check(!drills.label(entry.end)&&scheduler.stats.pressure==='recovery','event recovery');
 }
 check(drills.log.length===5,'event count');
 for(const [map,kind] of Object.entries({industrial:'armor',city:'foot',fort:'armor',coast:'air'})){
   const script=createBattlefieldEvents(()=>0),run={map};
   for(const at of [75,160,250,360,445]){
     script.update(at,run,()=>true);
     const q=script.signal;
     for(const group of q.groups)script.update(q.next,run,()=>true);
     script.update(q.end,run,()=>true);
   }
   check(script.log[0].kind===kind&&new Set(script.log.map(q=>q.kind)).size===5,'sector mix '+map);
 }
 const bypass=createBattlefieldEvents(()=>0),sent=[];
 bypass.update(160,{},()=>false);
 bypass.update(165,{},group=>{if(group.id!=='apc')return false;sent.push(group.id);return true});
 check(sent[0]==='apc','blocked tanks do not hold APCs');
 const blocked=createBattlefieldEvents(()=>0);
 for(const t of [75,80,96])blocked.update(t,{},()=>false);
 check(blocked.log[0].sent===0,'blocked event');
 blocked.update(97,{},()=>true);
 check(blocked.update(106,{},()=>true)==='lull'&&blocked.log[0].sent===1,'event timeout');
 for(const end of [{commander:{}},{exit:{}}]){
   const canceled=createBattlefieldEvents(()=>0);
   canceled.update(75,{},()=>false);
   canceled.update(80,end,()=>true);
   check(!canceled.label(80)&&!canceled.log[0].sent,'event cancellation');
 }
}
{
 const f=createFrontier(),orders=createCoordination();
 check(ingressPorts(battlefieldRoads,W,H,'forest').length===8,'forest entry roads');
 for(let seed=1;seed<=24;seed++){
   reseed(seed);
   const world=composeBattlefield('forest',0,W,H,f.network);
   check(world.props.every(o=>f.available(o,o.r)),'blocked road or mission zone '+seed);
 }
 const gap=VTOL113.warning+VTOL113.run+.45;
 check(orders.air(0,false)&&orders.air(gap,false),'standard VTOL interval');
 check(orders.indirect(0,false)&&orders.indirect(2.8,true),'standard mortar interval');
}
verifyOtherRoutes();
return 'Continuous operations smoke passed';
`;
// Optional deterministic movement pilot, with no skips, extra HP or forced kills.
const pilot=`
const [frame,mode,trial]=config;
reseed(trial??13);
if(frame){
 $('op-mech-'+frame).onclick();
 if(!mode)$('op-gun-cannon').onclick();
}
$('op-start').onclick();
const gun=p.weapons[0].id,damage={};
let active=0,blocks=0,rams=0,stops=0;
if(frame){
 const originalDamage=playerDamage;
 playerDamage=(n,pen,kind='collision')=>{
   const hp=p.hp;originalDamage(n,pen,kind);
   if(p.hp<hp)damage[kind]=(damage[kind]||0)+hp-p.hp;
 };
}
const step=(count)=>{for(let i=0;i<count&&state==='play';i++){camera.x=clamp(p.x-vw/scale/2,0,Math.max(0,W-vw/scale));camera.y=clamp(p.y-vh/scale/2,0,Math.max(0,H-vh/scale));update(1/60)}};
let r=continuous;const times=[];let samples=0,contact=0,gap=0,worst=0,stuck=0,lastX=0,lastY=0,peak=0;
for(let i=0;i<60*(frame?540:2060);i++){
 if(state==='end'&&r.options&&r.progress>=3){
   $('op-next').onclick();r=continuous;stuck=0;
 }
 if(r.cards){
   times.push(Math.round(r.priorTime+elapsed));
   r.choose(r.cards.find(c=>c.type==='mount')||r.cards.find(c=>['power','damage','cycle','armor','hull'].includes(c.id))||r.cards[0]);
 }
 if(state!=='play')break;
 if(i%12===0){
   const nearest=a=>a.reduce((b,e)=>!b||dist(e,p)<dist(b,p)?e:b,null);
   const e=nearest(enemies.filter(e=>!e.ingress&&e.hp>0)),d=e?dist(e,p):Infinity,drop=nearest(drops);
   samples++;if(d<430){contact++;gap=0}else worst=Math.max(worst,++gap);
   const threat=strikes.find(s=>s.time<1.8&&dist(s,p)<s.r+90);
   const target=r.exit||(objective?.phase==='active'?objective:null)||r.pods[0]||(drop&&dist(drop,p)<700?drop:null);
   let h=0,v=0;
   if(threat){h=angle(threat,p);v=1}
   else if(e&&['mech','boss','tank'].includes(e.id)&&d<405){h=angle(p,e)+1.8;v=1}
   else if(target){h=angle(p,target);v=dist(target,p)>25?1:0}
   else if(e){h=angle(p,e);v=d>260?1:-.7}
   if(Math.hypot(p.x-lastX,p.y-lastY)<2&&v!==0)stuck++;else stuck=0;lastX=p.x;lastY=p.y;
   if(stuck>=3){h+=Math.PI/2;v=1;if(stuck>=8)h+=Math.PI/2}
   joy.x=Math.cos(h)*v;joy.y=Math.sin(h)*v;
   let use=threat;
   if((mode===1||mode===3)&&!threat){
     if(frame==='heavy'){
       const hold=mode===1?!target:(!target||!objective?.done&&objective?.phase!=='active')&&i%480<270;
       if(hold&&d<450&&d>105)joy.x=joy.y=0;
       if(d<120)use=true;
     }
     if(frame==='breacher'&&p.charges&&!p.dash){
       const tank=nearest(enemies.filter(x=>!x.ingress&&x.hp>0&&['mech','tank','light','apc'].includes(x.id)));
       const ram=tank&&dist(tank,p)<(mode===1?217:212)?tank:mode===1&&d<135?e:null;
       if(!ram&&mode===3&&d<95){joy.x=-Math.cos(angle(p,e));joy.y=-Math.sin(angle(p,e));use=true}
       if(ram){joy.x=Math.cos(angle(p,ram));joy.y=Math.sin(angle(p,ram));use=true}
     }
     if(frame==='marksman'&&d<235){joy.x=joy.y=0;use=true}
     if(frame==='scout'&&d<250||frame==='assault'&&d<270)use=true;
   }
   if(use&&p.charges>0&&!p.dash)dash();
 }
 perfInUpdate=true;step(1);perfInUpdate=false;
 peak=Math.max(peak,enemies.length);
 if(frame){
   if(r.closeUntil>elapsed||frame==='heavy'&&Bastion.online(r))active++;
   if(r.interceptUntil===elapsed+.55)blocks++;
   if(r.ramUntil===elapsed+.45)rams++;
   if(!joy.x&&!joy.y)stops++;
 }
}
if(frame)return {frame,mode,trial,gun,t:Math.round(elapsed),kills,level:r.level,secured:r.secured,
 active:Math.round(active/60),stops:Math.round(stops/60),blocks,rams,dashes:p.structureDash||0,damage,kit:p.weapons.map(w=>w.id)};
return {map:r.title,prior:r.priorTime,contact:contact/samples,gap:worst/5,events:r.events.log.map(e=>[e.name,Math.round(e.at),e.sent]),coordination:r.orders.stats,director:r.director.stats,extracted:state==='end'&&r.progress>=3,elapsed,kills,hp:p.hp,level:r.level,secured:r.secured,pods:r.recovered,peak,times};`;
// Optional first-sector balance trials, separate from the smoke suite and full pilot.
if(process.argv[2]==='--opening'){
 const trial=Number(process.argv[3]||13);
 for(const rank of [0,2,3]){
   storage.clear();
   const combat={protection:rank,fire:rank,mobility:rank,support:rank};
   storage.set('ironfall.operations.research.v1',JSON.stringify({version:2,chassis:[],cores:0,combat}));
   config.splice(0,3,'assault',0,trial);
   const result=new Function(...names,[script,...modules,pilot].join('\n'))(...vals);
   console.log(JSON.stringify({rank,...result}));
 }
 return;
}
if(process.argv[2]==='--balance'){
 const trial=Number(process.argv[3]||13);
 for(const mode of [0,1,2,3])for(const id of ['scout','assault','heavy','breacher','marksman']){
   if(mode===3&&!['heavy','breacher'].includes(id))continue;
   storage.clear();
   storage.set('ironfall.operations.research.v1','{"version":2,"cores":0,"chassis":["marksman","breacher"]}');
   config.splice(0,3,id,mode,trial);
   console.log(JSON.stringify(new Function(...names,[script,...modules,pilot].join('\n'))(...vals)));
 }
 process.exitCode=0;
}else console.log(new Function(...names,[script,...modules,process.argv.includes('--pilot')?pilot:harness].join('\n'))(...vals));
if(!process.argv.includes('--pilot')&&process.argv[2]!=='--balance'){
 const bank=store=>new Function('localStorage',modules[0]+'\nreturn ResearchBank')(store);
 for(const raw of [null,'{','{"version":2,"cores":4}','{"version":1,"cores":-1}']){
   let writes=0;
   const account=bank({getItem:()=>raw,setItem:()=>{writes++;throw Error('denied')}});
   const run={paid:{},earned:0};
   for(const flag of ['drill','aborted'])account.bank({...run,[flag]:true},'objective');
   if(run.paid.objective)throw Error('ineligible reward');
   account.bank(run,'objective');account.bank(run,'objective');
   if(account.read()!==1||!account.temporary||writes!==Number(raw===null))throw Error('temporary ledger');
 }
 const accountKey='ironfall.operations.research.v1';
 {
   const saved=new Map([[accountKey,'{"version":1,"cores":5}']]);
   const store={getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v)};
   const ledger=bank(store);
   if(ledger.read()!==5||ledger.purchase('heavy',5)||ledger.purchase('marksman',5)||ledger.purchase('bogus',5))throw Error('invalid debit');
   if(ledger.purchase('breacher',4)||!ledger.purchase('breacher',5)||ledger.purchase('breacher',1))throw Error('purchase guard');
   const reload=bank(store);
   if(reload.read()!==1||!reload.owned('breacher'))throw Error('ownership lost');
   reload.bank({paid:{},earned:0},'objective');
   if(ledger.read()!==2||!ledger.owned('breacher'))throw Error('award overwrote chassis');
   saved.set(accountKey,'{"version":1,"cores":10}');
   saved.set('ironfall.v1','{"cores":60,"perks":{"marksman":1}}');
   const inherited=bank(store);
   if(inherited.read()!==10||!inherited.owned('marksman')||inherited.purchase('marksman',10))throw Error('classic entitlement');
   const denied=bank({...store,setItem:()=>{throw Error('quota')}});
   if(denied.purchase('breacher',10)||denied.read()!==10||denied.owned('breacher')||!denied.temporary)throw Error('failed purchase');
 }
 // The same bank backs chassis and combat spending. Never rewrite unknown data.
 for(const combat of [{fire:4},{support:-1},{fire:1.1},{bogus:2},null,[]]){
   const malformed=bank({getItem:()=>JSON.stringify({version:2,chassis:[],cores:40,combat}),setItem:()=>{throw Error('bad write')}});
   if(malformed.read()||!malformed.temporary||malformed.train('fire',0,40))throw Error('invalid combat profile');
 }
 // R12f. Every scenario has a private store, including the read-only Classic record.
 {
   const check=(ok,msg)=>{if(!ok)throw Error('Profile: '+msg)};
   const mirror=accountKey+'.backup';
   const legacy=JSON.stringify({version:2,cores:9,chassis:['breacher','breacher'],combat:{fire:2,support:1}});
   const classic=JSON.stringify({cores:76,perks:{marksman:1,power:3,breacher:1}});
   const saved=new Map([[accountKey,legacy],['ironfall.v1',classic]]);
   let fail='',after=false;
   const store={getItem:k=>saved.get(k)??null,setItem:(k,v)=>{
     check(k!=='ironfall.v1','classic write');
     if(k===fail&&!after)throw Error('quota');
     saved.set(k,v);
     if(k===fail&&after)throw Error('interrupted');
   }};
   const ledger=bank(store);
   check(ledger.read()===9&&ledger.owned('breacher')&&ledger.owned('marksman')&&ledger.rank('fire')===2,'v2 migration');
   check(saved.get(accountKey+'.original')===legacy&&saved.get('ironfall.v1')===classic,'original preserved');
   const first=JSON.parse(saved.get(accountKey));
   check(first.version===3&&first.chassis.length===2&&saved.get(mirror)===saved.get(accountKey),'canonical backup');
   saved.delete('ironfall.v1');
   const reopened=bank(store);
   check(reopened.read()===9&&reopened.owned('marksman')&&!reopened.purchase('marksman',9),'cached entitlement');
   const fresh=receipt=>({paid:{},receipt,earned:0});
   const run=fresh('sector-a');
   for(const id of ['objective','commander','extract','clear'])reopened.bank(run,id);
   check(reopened.read()===16&&run.earned===7,'full sector award');
   const copy=bank(store);
   for(const id of ['objective','commander','extract','clear'])copy.bank(fresh('sector-a'),id);
   check(copy.read()===16,'receipt replay');
   fail=accountKey;
   copy.bank(fresh('sector-b'),'objective');
   check(copy.temporary&&copy.read()===17&&bank(store).read()===16,'offline award');
   fail='';
   const other=bank(store);
   check(other.train('fire',2,16),'parallel purchase');
   check(copy.retry()&&copy.read()===11&&copy.rank('fire')===3&&copy.retry()&&copy.read()===11,'retry preserves newer spend');
   fail=accountKey;after=true;
   copy.bank(fresh('sector-c'),'commander');
   fail='';after=false;
   check(copy.retry()&&copy.read()===13,'retry after commit');
   fail=mirror;
   check(copy.train('support',1,13)&&copy.read()===10&&copy.degraded,'mirror failure preserves debit');
   fail='';
   check(copy.retry()&&copy.status().mirrorOK&&copy.read()===10,'repair mirror');
   const file=copy.status().data;
   const separate=new Map(saved);
   separate.set('ironfall.v1',classic);
   const local=()=>bank({getItem:k=>separate.get(k)??null,setItem:(k,v)=>separate.set(k,v)});
   const account=local(),quote=account.status().resetQuote;
   separate.set(accountKey,JSON.stringify({...JSON.parse(quote),cores:11}));
   check(!account.reset(quote)&&local().read()===11,'reject stale reset');
   const clean=local(),ticket=clean.status().resetQuote;
   check(clean.reset(ticket)&&!clean.reset(ticket),'confirmed reset once');
   const restarted=local();
   check(restarted.read()===0&&!restarted.owned('breacher')&&!restarted.owned('marksman')&&
     restarted.owned('assault')&&!restarted.rank('fire')&&!restarted.rank('support')&&
     separate.get(mirror)===separate.get(accountKey)&&separate.get('ironfall.v1')===classic,'reset reload');
   check(restarted.restore(restarted.preview(file))&&restarted.read()===10&&restarted.rank('fire')===3,'undo via export');
   check(!copy.preview(file),'healthy import blocked');
   saved.set(accountKey,'{corrupt');
   const recovery=bank(store),candidate=recovery.status().backup;
   check(candidate&&recovery.temporary&&saved.get(accountKey)==='{corrupt','preview without writing');
   recovery.bank(fresh('sector-c'),'commander');
   recovery.bank(fresh('sector-d'),'objective');
   check(recovery.restore(candidate)&&recovery.read()===11&&recovery.rank('fire')===3,'restore and deduplicate pending');
   check(saved.get(accountKey+'.damaged')==='{corrupt'&&!recovery.restore(candidate),'preserve damaged data');
   saved.delete(accountKey);
   const lost=bank(store);
   check(lost.status().problem==='missing'&&lost.restore(lost.preview())&&lost.read()===11,'missing primary');
   const future='{"version":99,"cores":999}';
   saved.set(accountKey,future);
   const newer=bank(store);
   check(!newer.status().canImport&&!newer.preview(file)&&saved.get(accountKey)===future,'future untouched');
   saved.clear();
   const imported=bank(store);
   check(!imported.read()&&!imported.preview('bad')&&!imported.preview('{"version":3,"cores":99}'),'invalid files');
   const preview=imported.preview(file);
   check(preview&&imported.restore(preview)&&imported.read()===10&&!imported.restore(preview),'file round trip');
   for(let i=0;i<90;i++)imported.bank(fresh('recent-'+i),'objective');
   check(JSON.parse(imported.status().data).receipts.length===64&&imported.read()===100,'bounded history');
 }
 const techStore=new Map([[accountKey,'{"version":2,"cores":40,"chassis":["breacher"]}']]);
 const techArgs=vals.slice();
 const techStorage={getItem:k=>techStore.get(k)??null,setItem:(k,v)=>techStore.set(k,v)};
 techArgs[names.indexOf('localStorage')]=techStorage;
 const techTest=`
 const click=id=>$(id).onclick(),check=(ok,msg)=>{if(!ok)throw Error(msg)},near=(x,y)=>Math.abs(x-y)<1e-6;
 const bank=ResearchBank;
 check(bank.owned('breacher')&&!bank.train('bogus',0,40)&&!bank.train('fire',1,40)&&!bank.train('fire',0,39),'research validation');
 click('op-research');click('tech-fire-0');click('tech-cancel');check(bank.read()===40,'cancel research');
 for(const id of ['protection','fire','mobility','support']){
   for(let i=0;i<3;i++){
     const balance=bank.read();click('tech-'+id+'-'+i);
     const confirm=$('tech-buy').onclick;confirm();confirm();
     check(bank.read()===balance-[1,3,6][i]&&bank.rank(id)===i+1,'single purchase '+id+i);
   }
   check(!bank.train(id,3,bank.read()),'rank cap');
 }
 check(bank.read()===0&&bank.owned('breacher'),'full tree cost and unlock');
 click('tech-back');check(panel.innerHTML.includes('HULL 170'),'preview hull');
 click('op-start');deployment=null;
 const r=continuous;
 check(p.maxhp===170&&p.hp===170&&p.armor===17&&p.speed===210&&near(p.power,1.06),'permanent chassis');
 check(r.rerolls===3&&p.magnet===190&&near(OperationDash.period(),4.05),'utility');
 const spec=getWeapon(p.weapons[0]);
 check(near(spec.dmg,28*1.06)&&near(spec.rate,.52/1.08)&&near(spec.pen,.32),'weapon tech');
 const enemy=spawn('light');check(near(enemy.hp,85*1.10),'campaign pressure');
 p.inv=0;playerDamage(20,1,'blast');check(near(170-p.hp,20*1.15*.9),'mitigation');
 p.inv=0;dash();for(let i=0;i<15;i++)movePlayer(1/60);
 check(near(p.inv,.25),'landing screen');
 p.hp=50;r.cards=[{type:'field',id:'damage',units:2,grade:'Common',w:p.weapons[0],name:'test',color:'#fff'}];
 setState('requisition');r.choose(r.cards[0]);check(near(p.hp,50+170*.18),'refit repair');
 r.rerolls=0;r.progress=3;setState('end');r.advance('industrial');
 check(p.maxhp===170&&p.armor===17&&!continuous.rerolls&&continuous.combat===r.combat,'no double application');
 bank.bank(continuous,'objective');check(bank.read()===1&&bank.rank('support')===3,'award preserves tree');
 `;
 new Function(...names,[script,...modules,techTest].join('\n'))(...techArgs);
 const loaded=bank(techStorage);
 if(loaded.read()!==1||loaded.rank('fire')!==3||!loaded.owned('breacher'))throw Error('research reload');
 techArgs[names.indexOf('location')]={search:'?mode=continuous&preview=commanders'};
 new Function(...names,[script,...modules,`
 $('drill-forest').onclick();
 if(continuous.combat||p.magnet!==155||continuous.rerolls!==2)throw Error('research in drill');
 `].join('\n'))(...techArgs);
 const reportTest=`
 const check=(ok,msg)=>{if(!ok)throw Error(msg)},click=id=>$(id).onclick();
 click('op-start');
 const r=continuous;
 ResearchBank.bank(r,'objective');r.aborted=true;finish(false);
 const shown=word=>panel.innerHTML.includes(word);
 check(shown('WITHDRAWN')&&shown('Run +1')&&shown('5 banked')&&shown('1 core short'),'withdrawal summary');
 click('report-fire');click('tech-cancel');
 check(ResearchBank.read()===5&&shown('Run +1'),'cancel');
 click('report-fire');const old=$('tech-buy').onclick;old();old();
 check(ResearchBank.read()===4&&ResearchBank.rank('fire')===1&&shown('Armor analysis')&&shown('Run +1'),'single debit and refresh');
 click('report-breacher');click('tech-buy');
 check(ResearchBank.read()===0&&ResearchBank.owned('breacher')&&!shown('id="report-breacher"')&&shown('Run +1'),'chassis unlock');
 click('op-again');click('op-start');check(nearPower()&&p.m.id==='assault','next deployment');
 function nearPower(){return Math.abs(p.power-1.06)<1e-6}
 `;
 const reportArgs=vals.slice();
 let profile='{"version":1,"cores":4}';
 reportArgs[names.indexOf('localStorage')]={getItem:k=>k===accountKey?profile:null,setItem:(k,v)=>{if(k===accountKey)profile=v}};
 new Function(...names,[script,...modules,reportTest].join('\n'))(...reportArgs);
 profile='{"version":2,"cores":2,"chassis":["breacher","marksman"],"combat":{"fire":3,"protection":3,"mobility":3,"support":3}}';
 new Function(...names,[script,...modules,`
 $('op-start').onclick();finish(false);
 if(!panel.innerHTML.includes('All combat research installed')||panel.innerHTML.includes('id="report-'))throw Error('complete profile');
 `].join('\n'))(...reportArgs);
 profile='{"version":1,"cores":2}';
 reportArgs[names.indexOf('localStorage')].setItem=()=>{throw Error('read only')};
 new Function(...names,[script,...modules,`
 $('op-start').onclick();finish(false);$('report-mobility').onclick();$('tech-buy').onclick();
 if(!ResearchBank.temporary||ResearchBank.read()!==2||panel.innerHTML.includes('id="report-')||!panel.innerHTML.includes('Session balance only'))throw Error('failed spend');
 `].join('\n'))(...reportArgs);
 const hangarTest=`
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 const click=id=>$(id).onclick();
 check(panel.innerHTML.includes('Deployment hangar'),'operations entry');
 click('op-mech-breacher');
 check(!panel.innerHTML.includes('id="op-start"'),'locked launch');
 click('op-review');click('op-cancel');
 check(ResearchBank.read()===10,'cancel');
 click('op-review');
 const stale=$('op-buy').onclick;
 stale();stale();
 check(ResearchBank.read()===6&&ResearchBank.owned('breacher'),'one debit');
 click('op-mech-marksman');click('op-review');click('op-buy');
 check(ResearchBank.read()===0&&ResearchBank.owned('marksman'),'exact balance');
 for(const m of MECHS){
   click('op-mech-'+m.id);click('op-start');
   check(p.m===m&&p.weapons[0].id===m.starter&&p.hp===m.hp&&p.armor===m.armor&&p.speed===m.speed&&!p.systems,'deploy '+m.id);
   const r=continuous;
   for(const level of [4,8,12]){
     const cards=Requisitions.draft({level},false,()=>0);
     const card=cards[1];
     check(card.system&&!p.systems?.[card.id]&&RewardCards.preview(card).includes('→'),'system offer');
     setState('requisition');r.cards=cards;r.choose(card);
   }
   deployment=null;p.weapons[0].cd=1;p.dashcd=0;dash();
   check(Math.abs(p.weapons[0].cd-.6)<.001,'inertial loader');
   const cd=p.dashcd;
   drops=[{x:p.x,y:p.y,value:10}];updateDrops(1/60);
   check(scrap===10&&Math.abs(cd-p.dashcd-.15)<.001,'dynamo');
   p.dash=0;
   for(let i=0;i<65;i++)r.tick(1/60);
   check(r.braced,'anchors engage');
   p.inv=0;
   const before=p.hp;
   playerDamage(20,1,'blast');
   const reduced=before-p.hp;
   p.x+=2;r.tick(1/60);p.inv=0;
   const after=p.hp;playerDamage(20,1,'blast');
   check(!r.braced&&reduced>0&&reduced<after-p.hp,'anchors release');
   r.progress=3;setState('end');r.advance('industrial');
   check(p.m===m&&p.systems.loader===40&&!continuous.braced&&p.weapons[0].id===m.starter,'carry '+m.id);
   finish(false);click('op-again');
 }
 // Deploy every stock weapon through the hangar, including carry to a new map.
 const approx=(a,b)=>Math.abs(a-b)<1e-6;
 for(const m of MECHS){
   for(const weapon of Object.keys(WEAPONS)){
     click('op-mech-'+m.id);
     check(panel.innerHTML.includes('id="op-gun-'+weapon+'"'),'available starter');
     click('op-gun-'+weapon);
     click('op-mech-'+(m.id==='assault'?'heavy':'assault'));
     click('op-mech-'+m.id);
     check(panel.innerHTML.includes('id="op-gun-'+weapon+'" aria-pressed="true"'),'per-mech selection');
     click('op-desert');
     const r=continuous,w=p.weapons[0];
     check(p.m===m&&p.weapons.length===1&&w.id===weapon&&w.lv===1&&!w.experimental&&p.charges===1&&!p.dashcd,'stock '+m.id+'/'+weapon);
     check(!Requisitions.draft({level:2},false,()=>0).some(c=>c.type==='mount'&&c.id===weapon),'duplicate starter');
     fire(w,{id:'inf',uid:777,x:p.x+200,y:p.y},0);
     check(weapon==='laser'?fx.some(e=>e.type==='beam'):bullets.some(b=>b.visualWeapon===weapon),'fire '+weapon);
     if(weapon==='laser'){
       deployment=null;joy.x=joy.y=0;p.body=p.torso=0;
       const drive=OperationDash.profiles[m.id];
       const take=(level,id)=>{
         r.level=level;
         r.cards=Requisitions.draft(r,false,()=>0);
         const c=r.cards.find(card=>card.id===id);
         check(c&&RewardCards.preview(c).includes('→'),'offer '+id);
         setState('requisition');r.choose(c);
       };
       take(5,'reserve');
       check(p.charges===2&&OperationDash.capacity()===2,'extra charge');
       dash();dash();
       check(p.charges===1&&p.dashcd===drive.cooldown&&Math.sign(p.dx)===(m.id==='marksman'?-1:1),'neutral dash '+m.id);
       const first=OperationDash.thrust(0,1,1/60);
       check((Math.abs(p.dy)>.01)===(m.id==='scout'),'steering '+m.id);
       for(let i=1;i<Math.round(drive.duration*60);i++)OperationDash.tick(1/60);
       const last=OperationDash.thrust(0,1,1/60);
       check(m.id==='assault'?first===last:m.id==='breacher'?first<last:first>last,'speed curve');
       OperationDash.tick(1/60);
       check(!p.dash&&(p.guard>0)===(m.id==='heavy'),'guard '+m.id);
       if(m.id==='heavy'){
         p.inv=0;const hp=p.hp;playerDamage(20,1,'blast');
         check(approx(hp-p.hp,12*1.15),'guard mitigation');
       }
       const partial=p.dashcd;
       joy.x=1;dash();joy.x=0;
       check(!p.charges&&p.dx>0&&approx(p.dashcd,partial),'reserve keeps first timer');
       take(9,'cooling');
       check(approx(p.dashcd,partial*.85),'cooling preserves progress');
       take(13,'reserve');
       check(p.charges===1&&OperationDash.capacity()===3,'max charges');
       check(!Requisitions.draft({level:17},false).some(c=>c.id==='reserve'||c.id==='cooling'),'no exhausted offers');
       OperationDash.tick(.5);dash();OperationDash.tick(.5);dash();
       check(!p.dash&&!p.charges,'empty dash blocked');
       OperationDash.recharge(p.dashcd+.1);
       check(p.charges===1&&approx(p.dashcd,OperationDash.period()-.1),'sequential refill');
       OperationDash.hud();
       check($('dash').textContent.includes('1/3')&&$('dashtext').textContent.includes('1/3'),'dash indicators');
       OperationDash.recharge(100);
       check(p.charges===3&&!p.dashcd,'refill cap');
       dash();
     }
     r.progress=3;setState('end');r.advance('industrial');
     check(p.m===m&&p.weapons[0].id===weapon&&continuous.starter===weapon,'loadout carry');
     check(p.charges===(weapon==='laser'?3:1)&&!p.dashcd&&!p.dash&&!p.guard,'fresh capacitors');
     finish(false);click('op-again');
   }
 }
 check(ResearchBank.read()===0,'loadouts cost no cores');
 `;
 const hangarArgs=vals.slice(),hangarStore=new Map([[accountKey,'{"version":1,"cores":10}']]);
 hangarArgs[names.indexOf('localStorage')]={getItem:k=>hangarStore.get(k)??null,setItem:(k,v)=>{
   if(k==='ironfall.v1')throw Error('classic write');
   hangarStore.set(k,v);
 }};
 new Function(...names,[script,...modules,hangarTest].join('\n'))(...hangarArgs);
 const longbowTest=`
 const check=(ok,msg)=>{if(!ok)throw Error(msg)},near=(x,y)=>Math.abs(x-y)<1e-6;
 $('op-mech-marksman').onclick();
 check(panel.innerHTML.includes('Rangefinder')&&panel.innerHTML.includes('Target Designator'),'Longbow briefing');
 $('op-start').onclick();deployment=null;elapsed=10;props=[];enemies=[];auto=true;
 const r=continuous;joy.x=joy.y=0;p.x=W/2;p.y=H/2;p.body=p.torso=0;
 const unit=(x,hp,id='inf')=>({id,x:p.x+x,y:p.y,hp,maxhp:hp,r:12,body:Math.PI,uid:x});
 const shield=unit(80,500),tank=unit(240,900,'tank'),hidden=unit(140,1200),retreat=unit(95,1500);
 hidden.ingress=true;retreat.flee=true;
 const far=unit(680,2000),air=unit(-160,400,'vtol');
 enemies=[shield,tank,far,hidden,retreat,air];
 const w=p.weapons[0];p.systems={reserve:1,loader:40};p.charges=2;w.cd=1;
 dash();check(p.dx<0&&near(w.cd,.6)&&!r.designated,'neutral retreat and loader');
 elapsed+=.25;OperationDash.tick(.25);
 check(Longbow.active(r)===tank&&tank.designatedUntil===elapsed+3,'highest valid HP');
 r.hud();check($('enemytext').textContent.includes('LOCK'),'lock cue');
 p.torso=Math.PI;w.cd=0;updatePlayerWeapons(.01);
 check(!bullets.length,'hold shot while rotating to mark');
 p.torso=0;updatePlayerWeapons(.01);
 check(bullets[0]?.target===tank.uid,'prefer armor over screen');
 const shot=bullets[0].fieldImpact;
 const old=p.x;p.x-=200;
 const hit=(e,meta)=>{const hp=e.hp;combatHit86(e,100,.2,p,meta);return hp-e.hp};
 check(near(hit(tank,shot),enemyDamage80(100*(1+.3*60/210),38,.5)),'launch origin and penetration');
 p.x=old;
 for(const id of Object.keys(WEAPONS)){
   const meta=fieldImpact86({id},{});
   for(const [d,n] of [[180,100],[285,115],[390,130],[510,130]])
     check(near(hit(unit(d,999),meta),n),'range curve '+id+' '+d);
 }
 check(near(hit(unit(405,999),null),100),'no collateral buff');
 bullets=[];w.cd=0;w.experimental='interceptor';
 for(let i=0;i<30&&!bullets.length;i++)updatePlayerWeapons(1/30);
 check(bullets[0]?.target===air.uid,'turn for specialized seeker');
 w.experimental=null;w.id='machine';w.cd=0;p.torso=0;bullets=[];updatePlayerWeapons(.01);
 check(bullets[0]?.target===shield.uid,'short mount screens');
 w.id='missile';tank.hp=200;dash();elapsed+=.25;OperationDash.tick(.25);
 check(Longbow.active(r)===shield&&!tank.designatedUntil,'replace lock');
 elapsed+=3;check(!Longbow.active(r),'lock expires');
 Longbow.designate(r);shield.hp=0;check(!Longbow.active(r),'dead lock');
 r.progress=3;setState('end');r.advance('industrial');
 check(!continuous.designated&&!continuous.rangeUntil,'no carry');
 finish(false);$('op-again').onclick();$('op-mech-assault').onclick();$('op-start').onclick();
 check(!fieldImpact86(p.weapons[0],{}).origin,'Longbow only');
 `;
 new Function(...names,[script,...modules,longbowTest].join('\n'))(...hangarArgs);
 const kodiakTest=`
 const check=(ok,msg)=>{if(!ok)throw Error(msg)},near=(x,y)=>Math.abs(x-y)<1e-6;
 $('op-mech-breacher').onclick();
 check(panel.innerHTML.includes('Impact Ram')&&panel.innerHTML.includes('Close Assault'),'Kodiak briefing');
 $('op-start').onclick();deployment=null;elapsed=10;props=[];enemies=[];
 const r=continuous;joy.x=1;joy.y=0;p.x=W/2;p.y=H/2;
 const unit=(id,x)=>({id,x:p.x+x,y:p.y,hp:1000,maxhp:1000,r:20,body:Math.PI});
 const start=unit('tank',p.r+20),late=unit('tank',p.r+20+170),rear=unit('light',-10);
 const excluded=['boss','vtol','inf'].map(id=>unit(id,80)),inbound=unit('mech',80);inbound.ingress=true;
 const rest=['light','apc','turret','mech'].map(id=>unit(id,105));
 enemies=[start,late,rear,...excluded,inbound,...rest];
 const drive=()=>{for(let i=0;i<21;i++){elapsed+=1/60;movePlayer(1/60)}};
 p.systems={reserve:1,loader:40};p.charges=2;p.weapons[0].cd=1;
 const origin=p.x,reach=OperationDash.breachReach();
 check(near(reach,181.3)&&OperationDash.period()===5,'Kodiak stock reach and cooldown');
 draw();dash();drive();
 check(near(p.x-origin,reach)&&near(p.dashcd,4.65),'projected ground travel and recharge');
 check(!p.dash&&near(p.weapons[0].cd,.6),'breach loader');
 check(near(start.hp,1000-enemyDamage80(90,38,.6)),'single early impact');
 check(late.hp<start.hp-50&&late.hp>=1000-enemyDamage80(180,38,.6),'late impact');
 check(rest.every(e=>e.hp<1000)&&[rear,inbound,...excluded].every(e=>e.hp===1000),'ground only');
 r.hud();check($('enemytext').textContent.includes('RAM'),'ram cue');
 joy.x=-1;const hp=start.hp,behind=late.hp;
 p.speed*=1.1;p.systems.cooling=15;
 check(near(OperationDash.breachReach(),reach*1.1)&&near(OperationDash.period(),4.25),'speed and cooling');
 dash();drive();
 check(start.hp<hp&&late.hp===behind,'fresh dash only strikes forward');
 p.inv=0;const before=p.hp;playerDamage(20,1,'blast');
 check(near(before-p.hp,14*1.15),'refresh without stacking');
 elapsed=r.closeUntil;p.inv=0;playerDamage(20,1,'blast');
 check(near(before-p.hp,34*1.15),'protection expires');
 enemies=[];
 const kill=(x,meta)=>{const e=spawn('inf',{x:p.x+x,y:p.y},null,0,false,true);combatHit86(e,1000,1,p,meta)};
 kill(181,{weapon:'rocket'});kill(90,null);
 check(r.closeUntil===elapsed,'distance and non-weapon exclusions');
 for(const weapon of Object.keys(WEAPONS)){
   elapsed+=.2;kill(180,{weapon});check(r.closeUntil===elapsed+2,'close kill '+weapon);
 }
 elapsed+=3;joy.x=0;enemies=[];p.weapons[0].cd=5;
 const foot=spawn('inf',{x:p.x+3,y:p.y},null,0,false,true);
 update(1/60);
 check(foot.hp<=0&&r.closeUntil>elapsed,'infantry crush');
 r.progress=3;setState('end');r.advance('industrial');
 check(!continuous.closeUntil&&!continuous.ramUntil,'new map resets');
 `;
 new Function(...names,[script,...modules,kodiakTest].join('\n'))(...hangarArgs);
 const bastionTest=`
 const check=(ok,msg)=>{if(!ok)throw Error(msg)},near=(a,b)=>Math.abs(a-b)<1e-6;
 $('op-mech-heavy').onclick();
 check(panel.innerHTML.includes('Siege Feed')&&panel.innerHTML.includes('Active Protection'),'Bastion briefing');
 $('op-start').onclick();deployment=null;elapsed=10;
 const r=continuous;enemies=[];p.inv=0;auto=true;
 const tick=()=>{elapsed+=1/60;OperationDash.tick(1/60);r.tick(1/60)};
 for(let i=0;i<44;i++)tick();
 r.hud();check($('enemytext').textContent.includes('SETTING'),'setup cue');draw();
 check(!Bastion.online(r),'settling');
 tick();check(Bastion.online(r)&&!r.braced,'online after 45 frames');draw();
 p.systems={brace:15};
 for(let i=0;i<14;i++)tick();
 check(!r.braced,'anchors still settling');
 tick();check(r.braced,'anchors still require one second');
 p.systems={};tick();
 const orig=p.weapons;
 for(const id of Object.keys(WEAPONS)){
   const w={id,lv:1,cd:1,components:{}};
   p.weapons=[w];updatePlayerWeapons(.1,false);
   check(near(w.cd,.88),'siege feed '+id);
 }
 p.weapons=orig;
 const shell=()=>launchTankShell110({x:p.x-p.r-12,y:p.y},0,20);
 const hp=p.hp;
 shell();updateBullets(.05);
 check(p.hp===hp&&near(Bastion.remaining(r),5)&&!bullets.length,'tank intercept');
 r.hud();check($('enemytext').textContent.includes('INTERCEPT'),'intercept cue');
 shell();updateBullets(.05);
 check(p.hp<hp,'follow-up lands');
 p.x+=2;check(!Bastion.online(r),'movement releases before firing');
 p.systems={reserve:1,brace:15,loader:40};p.charges=2;dash();
 check(!Bastion.online(r),'in transit');
 for(let i=0;i<12;i++)tick();
 check(Bastion.online(r)&&Bastion.remaining(r)>4,'landing without reset');
 for(let i=0;i<61;i++){tick();check(Bastion.online(r),'guard handoff')}
 check(r.braced&&!p.guard,'anchored');
 elapsed=r.apsReady;p.inv=0;
 const before=p.hp;
 const splash=shell();splash.life=.001;updateBullets(.01);
 check(p.hp<before&&!Bastion.remaining(r),'nearby detonation bypass');
 p.inv=0;const round=shell();round.enemyBlast=0;updateBullets(.05);
 check(!Bastion.remaining(r),'small arms bypass');
 p.inv=0;const rocket=shell();rocket.tankShell=false;rocket.kind='rocketInf';
 updateBullets(.05);check(Bastion.remaining(r)===5,'rocket intercept');
 r.progress=3;setState('end');r.advance('industrial');
 check(!Bastion.online(continuous)&&!Bastion.remaining(continuous),'new map resets');
 `;
 new Function(...names,[script,...modules,bastionTest].join('\n'))(...hangarArgs);
 const reconTest=`
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 check(wideTrial&&W===3600&&!panel.innerHTML.includes('>Classic<'),'sole campaign');
 const restoreRender=mechRender,restoreMount=drawMount,restoreAt=playerMountAt;
 for(const m of MECHS){
   let order=[],slot;
   playerMountAt=(u,i,n)=>{slot=[u.m.id,i,n];return restoreAt(u,i,n)};
   mechRender=(c,col,body,a,size,walk,armed,id,hostile,opt)=>{
     check(!armed&&m.id===id,'top gun disabled');
     opt.beforeBody(c);order.push('hull');
   };
   drawMount=(c,id)=>order.push(id);
   mechIcon($('op-model'),m);
   check(slot.join(',')===m.id+',0,1'&&order.join(',')===m.starter+',hull','arm layer '+m.id);
 }
 mechRender=restoreRender;drawMount=restoreMount;playerMountAt=restoreAt;
 $('op-mech-scout').onclick();
 check(panel.innerHTML.includes('Recon Sweep')&&panel.innerHTML.includes('Slipstream'),'passive briefing');
 $('op-start').onclick();deployment=null;
 const r=continuous;
 check(p.hp===110&&p.maxhp===110&&p.armor===0,'Wraith starting hull');
 p.x=1500;p.y=1200;p.body=0;elapsed=10;
 const unit=x=>({id:'inf',x:p.x+x,y:p.y,hp:100,maxhp:100,armor:0,r:9});
 const start=unit(-280),both=unit(90),end=unit(400),far=unit(550),hidden=unit(0);
 hidden.ingress=true;enemies=[start,both,end,far,hidden];
 joy.x=1;dash();
 check(start.reconUntil===13&&both.reconUntil===13&&!end.reconUntil&&!hidden.reconUntil,'launch scan');
 p.x+=180;elapsed+=.2;OperationDash.tick(.2);
 check(end.reconUntil===13.2&&both.reconUntil===13.2&&start.reconUntil===13&&!far.reconUntil,'landing scan');
 const hit=meta=>combatHit86(both,10,1,p,meta);
 hit({weapon:'machine'});check(both.hp===88,'single damage multiplier');
 hit(null);check(both.hp===78,'non weapon damage');
 const sample=()=>{drops=[{x:p.x+220,y:p.y,value:1}];updateDrops(1/60);return drops[0].x<p.x+220};
 check(sample()&&p.magnet===155,'temporary extended pickup');
 elapsed+=3.1;hit({weapon:'machine'});check(both.hp===68&&!sample(),'expiry');
 for(let n=0;n<40;n++){elapsed+=1/60;p.x+=4;Wraith.move(r,1/60)}
 check(sample(),'running pickup');
 for(let n=0;n<95;n++){elapsed+=1/60;Wraith.move(r,1/60)}
 check(!sample(),'stopped pickup');
 r.progress=3;setState('end');r.advance('industrial');
 check(!continuous.slipUntil&&!continuous.travel,'no stale passives');
 finish(false);$('op-again').onclick();$('op-mech-assault').onclick();$('op-start').onclick();
 deployment=null;enemies=[unit(0)];dash();
 check(!continuous.slipUntil&&!enemies[0].reconUntil,'Wraith only');
 `;
 const rootArgs=vals.slice();
 rootArgs[names.indexOf('location')]={search:''};
 new Function(...names,[script,...modules,reconTest].join('\n'))(...rootArgs);
 const vanguardTest=`
 const check=(ok,msg)=>{if(!ok)throw Error(msg)},near=(x,y)=>Math.abs(x-y)<1e-6;
 check(panel.innerHTML.includes('Fire Relay')&&panel.innerHTML.includes('Assault Window'),'Vanguard briefing');
 $('op-start').onclick();deployment=null;elapsed=10;
 const r=continuous,gun=id=>({id,lv:1,components:{},cd:0});
 p.x=W/2;p.y=H/2;p.body=p.torso=0;auto=true;enemies=[];
 const target={x:p.x+120,y:p.y,id:'inf',uid:711,hp:10000,maxhp:10000,r:10,armor:0};
 const hit=meta=>combatHit86(target,10,1,p,meta);
 for(const id of Object.keys(WEAPONS)){
   elapsed+=2;
   const w=gun(id),second=gun(id==='heavy'?'machine':'heavy'),third=gun(id==='rocket'?'cannon':'rocket');
   p.weapons=[w,second,third];second.cd=getWeapon(second).rate;third.cd=.001;
   bullets=[];enemies=[];
   if(id==='laser'){
     const m=muzzlePoint(mountPosition(w),id,0);
     enemies=[80,150].map(x=>({...target,id:'vtol',x:m.x+x,y:m.y,uid:x}));
     w.experimental='refractor';fire(w,enemies[0],0);
   }else{
     fire(w,target,0);if(id==='rocket')advanceRocket80(w,1);
     const meta=bullets[0].fieldImpact;
     check(meta.canRelay&&bullets.every(b=>b.fieldImpact===meta),'shared impact '+id);
     w.cd=1;hit(meta);check(w.cd===1,'self reload');
     hit({...meta,canRelay:true});elapsed+=2;hit(meta);
   }
   check(near(second.cd,.8*getWeapon(second).rate)&&third.cd===0,'one relay '+id);
 }
 enemies=[];const primary=gun('machine');p.weapons=[primary];
 p.systems={loader:40,brace:15,reserve:1};p.charges=2;primary.cd=1;
 const base=getWeapon(primary).range;
 dash();check(!r.assaultUntil&&near(primary.cd,.6),'loader on launch');
 elapsed+=.25;OperationDash.tick(.25);
 check(Vanguard.spec(primary).range===base*1.25&&getWeapon(primary).range===base,'single gun reach');
 r.hud();check($('wavelabel').textContent.includes('ASSAULT'),'assault cue');
 p.body=Math.PI/2;updatePlayerWeapons(.05,false);
 check(near(p.torso,TORSO_RATE*.1),'fast traverse');
 elapsed+=1;dash();elapsed+=.25;OperationDash.tick(.25);
 check(r.assaultUntil===elapsed+2,'refresh without stacking');
 elapsed+=2;p.torso=0;updatePlayerWeapons(.05,false);
 check(near(p.torso,TORSO_RATE*.05)&&Vanguard.spec(primary).range===base,'expiry');
 r.progress=3;setState('end');r.advance('industrial');
 check(!continuous.assaultUntil&&!continuous.relayUntil,'reset between maps');
 `;
 new Function(...names,[script,...modules,vanguardTest].join('\n'))(...rootArgs);
 const kitTest=`
 $('op-start').onclick();
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 const balance=ResearchBank.read();
 check(balance>=15,'reload balance');
 p.x=W/2;p.y=H/2;p.body=p.torso=0;auto=true;enemies=[];
 const target={x:p.x+220,y:p.y,id:'inf',uid:550};
 for(const id of Object.keys(WEAPONS)){
   const w={id,lv:1,components:{},cd:0};
   p.weapons=[w];
   for(const level of [3,7,11]){
     const cards=Requisitions.draft({level},false,()=>0);
     check(cards[1].type==='chassis'&&cards[0].id!==cards[2].id&&[0,2].every(i=>cards[i].type==='experimental'&&cards[i].w===w),'fork '+id);
   }
   for(const key of specializationOffers(w)){
     const run={level:3,installs:0};
     run.cards=Requisitions.draft(run,false,()=>0);
     setState('requisition');
     check(Requisitions.install(run,run.cards.find(c=>c.id===key))&&!specializationOffers(w).length,'install '+key);
     setState('play');bullets=[];
     const spec=getWeapon(w);
     fire(w,target,0);
     if(id==='rocket')advanceRocket80(w,1);
     if(!spec.laser)check(bullets.length===(spec.burst||1),'projectile count '+key);
     if(key==='saturation')check(bullets.every((b,i)=>!i||b.range>bullets[i-1].range),'walking barrage');
     if(key==='airburst'||key==='hypervelocity')check(bullets[0].splash>=54&&!bullets[0].pierce,'blast '+key);
     if(key==='sabot'||key==='throughline')check(bullets[0].pierce===(id==='heavy'?4:1),'piercing '+key);
     if(key==='rotary'){
       check(getWeapon(w).rate<spec.rate,'spin up');elapsed+=1;
       check(getWeapon(w).rate===spec.rate,'spin reset');
     }
     if(key==='thermal')check(Requisitions.heat(w,target,4)===4&&Requisitions.heat(w,target,4)===5&&Requisitions.heat(w,{uid:2},4)===4,'heat');
     if(id==='missile'){
       const near={...target,hp:10,x:p.x+110},far={...target,id:key==='tandem'?'tank':'vtol',hp:10,uid:551};
       enemies=[near,far];bullets=[];w.cd=0;updatePlayerWeapons(.1);
       check(bullets[0]?.target===551,'seeker '+key);
       enemies=[near];w.cd=0;updatePlayerWeapons(.1);
       check(bullets.at(-1).target===550,'fallback');enemies=[];
     }
     delete w.experimental;
   }
 }
 const tube={x:p.x+300,y:p.y,hp:20,crewHeading:0},guard={id:'inf',r:9,slot:1};
 const fixed=ca64Screen(guard,tube);
 p.y+=240;
 check(fixed&&dist(fixed,ca64Screen(guard,tube))===0,'planted mortar escort');
 const net=createCoordination();strikes=[];elapsed=300;
 for(let i=0;i<3;i++){
   check(net.indirect(300+i*.2,false,tube),'join salvo');
   mortarBarrage(tube);p.y+=15;
 }
 check(strikes.length===6&&strikes.every(s=>s.time>=2.5)&&!net.indirect(301,true),'barrage timing');
 check(new Set(strikes.map(s=>s.x+','+s.y)).size===6,'separate impact sites');
 for(const [time,count] of [[95,1],[245,2],[493,3]]){
   enemies=[];const director=createDirector();
   for(let n=0;n<40&&!director.census().mortars;n++)director.advance(time+n*.25,{orders:createCoordination()});
   check(director.census().mortars===count,'mortar cap '+time);
 }
 check(ResearchBank.read()===balance,'no farming');
 `;
 new Function(...names,[script,...modules,kitTest].join('\n'))(...vals);
 const drillTest=`
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 function step(n){for(let i=0;i<n&&state==='play';i++)update(1/60)}
 function approach(map){
  $('drill-'+map).onclick();step(155);
  const e=continuous.commander;
  const outside=u=>u.x+u.r<0||u.y+u.r<0||u.x-u.r>W||u.y-u.r>H;
  check(e.ingress&&outside(e)&&!onScreen(e),map+' beyond perimeter');
  const hp=e.hp;hitEnemy(e,999,1);check(e.hp===hp,map+' protected ingress');
  for(let i=0;i<300&&e.ingress;i++){
    const x=e.x,y=e.y;
    step(1);
    check(Math.hypot(e.x-x,e.y-y)<6,map+' continuous movement');
    check(!strikes.length&&!bullets.some(b=>b.enemy),map+' no entry fire');
  }
  check(!e.ingress&&e.x>=e.r&&e.x<=W-e.r&&e.y>=e.r&&e.y<=H-e.r&&e.nextSalvo>elapsed,map+' entered');
  const original=enemies;
  enemies=[];
  for(const id of ['inf','leader','radio','rocketInf','mortar','light','apc','tank','tankHeavy','vtol','vtolRocket','vtolMixed','vtolHeavy','mechSkirmisher','mechHunter','mechAssault','mechJuggernaut','mechSiege','mechDestroyer','mechHeavy','mechMixed','mechHeavyMixed','mechAllMixed']){
    const foot=isInf(id),base=foot?'inf':id.startsWith('mech')?'mech':id.startsWith('tank')?'tank':id.startsWith('vtol')?'vtol':id;
    spawnFormationGroup({id:base,size:foot?6:1,special:foot?id:null,variant:foot?null:id});
    check(enemies.length&&enemies.every(u=>u.ingress&&outside(u)&&!onScreen(u)),map+' '+id+' start');
    for(const u of enemies){
      for(let i=0;i<600&&u.ingress;i++)advanceIngress(u,1/60);
      check(!u.ingress&&insideBattlefield(u),map+' '+id+' arrival');
    }
    enemies=[];
  }
  enemies=original;
 }
 for(const map of operationRoutes.flat()){
  approach(map);
  const r=continuous,e=r.commander;
  check(e&&e.commander&&r.drill&&r.map===map&&!r.options&&p.weapons.length===3,map+' drop');
  check(enemies.length===1&&e.id===r.boss.id&&!objective,map+' solo');
  pause();check(panel.innerHTML.includes(r.boss.hint),map+' briefing');pause();
  p.inv=100;
  if(map==='industrial'){
    const s=e.foundry;
    props=[];enemies=[e];p.x=W/2;p.y=H/2;
    function startRush(hull){
      e.x=W/2-300;e.y=H/2;e.a=e.body=0;e.hp=e.maxhp*hull;
      p.x=W/2;p.y=H/2;e.lastFix={x:p.x,y:p.y,at:elapsed};
      s.vx=s.vy=0;s.mode='hunt';e.nextSalvo=elapsed;strikes=[];
      Commanders.update(r);
      check(s.mode==='brace'&&!strikes.length,'locked rush');
      draw();return e.nextSalvo-elapsed;
    }
    const first=startRush(1);
    step(65);check(s.mode==='charge','boosting');draw();
    step(33);
    check(s.mode==='vent'&&dist(e,p)<=e.r+p.r&&dist(strikes[0],e)<1,'contact anchors pulse');
    const opening=strikes[0];
    pause();check(panel.innerHTML.includes('LEFT COIL')&&panel.innerHTML.includes('BOOSTER'),'foundry diagnostics');pause();
    step(85);check(!strikes.includes(opening),'discharge resolves');
    const second=startRush(.6);
    p.y+=320;step(94);
    const miss=strikes[0];
    check(miss&&dist(p,miss)>miss.r&&e.x>W/2,'sidestep clears locked path');
    const final=startRush(.3);
    props=[{type:'tree',x:e.x+155,y:e.y,r:30,hp:500}];
    step(66);
    const blocked=strikes[0];
    check(blocked&&dist(e,p)>180&&dist(e,blocked)<4,'cover stops charge');
    check(first>second&&second>final&&opening.r<miss.r&&miss.r<blocked.r&&opening.max>blocked.max,'three attack stages');
    props=[];e.hp=e.maxhp;
    for(let i=0;i<3;i++){
      const m=Foundry.mount(e,i);
      combatHit86(e,1500,.5,m,null,m);
      check(!s.hp[i],'module lost '+i);
    }
    startRush(.3);step(65);check(s.mode==='charge'&&s.step<=235/60+.01,'slower damaged drive');
    step(50);check(strikes[0]?.r===blocked.r-80,'broken coils shrink pulse');draw();
  }else if(map==='city'){
    const s=e.spotter,intact=s.hp.slice();
    props=[];enemies=[e];p.x=W/2;p.y=H/2;
    e.x=p.x-330;e.y=p.y;e.a=e.body=0;
    function flight(ratio,count){
      s.returnAt=0;s.vx=0;s.vy=0;
      e.hp=e.maxhp*ratio;elapsed=Math.max(elapsed,s.until)+1;strikes=[];
      e.lastFix={x:p.x,y:p.y-100,at:elapsed-.5};e.nextSalvo=elapsed;
      const flank=s.side;
      Commanders.update(r);
      check(e.cd>=strikes[0]?.time&&s.side===-flank&&strikes.length===count,'spotter formation '+count);
      check(strikes.every((q,i)=>q.kind==='airstrike'&&q.time===strikes[0].time&&
        q.wingman===(i>0)&&q.x>=0&&q.x<=W&&q.y>=0&&q.y<=H&&
        strikes.slice(0,i).every(b=>dist(q,b)>=168)),'synchronized distinct markers');
      draw();return [e.nextSalvo-elapsed,strikes[0].max];
    }
    const a=flight(1,2);
    check(['LEAD','FLANK','TRAIL'].includes(s.pattern),'opening pair');
    const lock=strikes[0].x,ox=e.x,oy=e.y;
    p.x+=60;e.hp=.6*e.maxhp;step(35);
    check(strikes.length===2&&strikes[0].x===lock&&Math.hypot(ox-e.x,oy-e.y)>5,'locked while relocating');
    step(130);check(!strikes.length,'first flight detonated');
    const b=flight(.6,3),d=flight(.31,5);
    check(a[0]>b[0]&&b[0]>d[0]&&a[1]>b[1]&&b[1]>d[1],'strike tempo');
    // Exercise each unlocked formation, including corner placement and a real reversal.
    const seen=new Set();
    for(let i=0;i<80;i++){
      const old=s.pattern;
      flight(.3,5);
      check(s.pattern!==old,'no consecutive repeats');
      seen.add(s.pattern);
      if(s.pattern==='CROSS')check(Math.abs(Math.cos(strikes[1].a-strikes[0].a))<.01,'crossing axes');
      if(s.pattern==='BACKCUT')check(strikes[1].y<p.y-200&&strikes[2].y>p.y+200,'both directions covered');
      if(s.returnAt){
        const marks=strikes.map(q=>[q.x,q.y]);
        e.lastFix={x:p.x,y:p.y,at:s.returnAt-.4};
        elapsed=s.returnAt;p.y-=75;Commanders.update(r);
        check(strikes.length===7&&strikes[5].y<p.y-200&&strikes[5].time===1.8,'reacquired reversal');
        check(marks.every(([x,y],j)=>strikes[j].x===x&&strikes[j].y===y),'no retarget after release');
        p.y+=75;
      }
    }
    check(seen.size===7,'all attack layouts');
    for(const x of [4,W-4])for(const y of [4,H-4]){
      p.x=x;p.y=y;e.x=x<10?275:W-275;e.y=y;
      for(let j=0;j<16;j++)flight(.3,5);
    }
    p.x=W/2;p.y=H/2;e.x=p.x-330;e.y=p.y;
    for(let j=0;j<40&&!s.returnAt;j++)flight(.3,5);
    check(s.returnAt,'follow-up queued');
    s.hp=[0,0,0];elapsed=s.returnAt;Commanders.update(r);
    check(strikes.length===5&&!s.returnAt,'broken uplinks cancel second pass');
    s.hp=intact.slice();flight(.3,5);
    for(const i of [0,1,2]){
      e.hp=e.maxhp;
      const m=Spotter.mount(e,i);
      check(dist(m,Spotter.aim(e,m))<1,'exposed module');
      combatHit86(e,1500,.5,m,null,m);
      check(!s.hp[i]&&strikes.length===(i===0?5:i===1?4:3),'damage preserves inbound flight');
      flight(.3,i===0?4:3);
    }
    // Same seed and geometry, opposite movement. A dead tracker ignores velocity.
    s.pattern='';s.deck=[];reseed(104);flight(.3,3);
    const locked=strikes.map(q=>[q.x,q.y]);
    reseed(104);s.pattern='';s.deck=[];s.returnAt=0;s.until=0;e.nextSalvo=elapsed;
    strikes=[];e.lastFix={x:p.x,y:p.y+100,at:elapsed-.5};Commanders.update(r);
    check(locked.every(([x,y],i)=>strikes[i].x===x&&strikes[i].y===y),'no velocity lead');
    pause();check(panel.innerHTML.includes('LEFT UPLINK OFFLINE')&&panel.innerHTML.includes('TRACKER OFFLINE'),'spotter diagnostics');pause();
    p.x=5;p.y=5;e.x=300;e.y=50;s.hp=intact;
    flight(.3,5);s.hp=[0,0,0];
    // Full flight path including fast corner approaches, across all strike timers.
    const outside=(x,y)=>x< -110||x>W+110||y< -110||y>H+110;
    for(const x of [0,W/2,W])for(const y of [0,H/2,H])
      for(const max of [1.8,2.05,2.3,2.65,3.6,5])for(let i=0;i<32;i++){
        const j=bomberRoute({x,y,a:i*TAU/32,max,time:max});
        check(outside(x+j.vx*j.t,y+j.vy*j.t)&&outside(x+j.vx*j.exit,y+j.vy*j.exit),'off-map flight endpoints');
      }
    // Follow the aircraft through the old appearance and despawn boundaries.
    const drawPlane=drawJet,viewX=camera.x,viewY=camera.y;
    let shown=null,frames=0;
    drawJet=(x,y)=>{shown={x,y}};
    bomberFlights.length=0;strikes=[{kind:'airstrike',x:W/2,y:H/2,sx:0,sy:0,a:0,r:119,time:3.6,max:3.6}];
    p.x=W/2;p.y=H/2;
    for(let i=0;i<480;i++){
      updateStrikes(1/60);
      const center=W/2+((i+1)/60-3.42)*730;
      camera.x=clamp(center-vw/(2*scale),0,Math.max(0,W-vw/scale));
      camera.y=clamp(H/2-vh/(2*scale),0,Math.max(0,H-vh/scale));
      shown=null;drawBombers();
      if(center>0&&center<W){
        check(shown&&Math.abs(shown.x-center)<.01&&shown.y===H/2,'bomber missing or jumped during pass');
        frames++;
      }
    }
    check(frames>200&&!bomberFlights.length,'full width flyover');
    drawJet=drawPlane;camera.x=viewX;camera.y=viewY;
    bomberFlights.length=0;strikes=[];p.x=W/2;p.y=H/2;
    scheduleStrike({...e,elite65:'controller'},'airstrike');
    check(strikes.length===2,'radio pair');
    updateStrikes(.01);
    const jet=bomberFlights[0];
    check(bomberFlights.length===2&&outside(jet.x+jet.vx*jet.t,jet.y+jet.vy*jet.t),'off-map approach');
    for(let i=0;i<360;i++)updateStrikes(.01);
    check(strikes.length===1&&bomberFlights.includes(jet)&&Math.abs(jet.t-.19)<.001,'continuous over impact');
    for(let i=0;i<1200;i++)updateStrikes(.01);
    check(!strikes.length&&!bomberFlights.length,'all flights finished');
  }else if(map==='fort'){
    const s=e.castellan,full=s.hp.slice();
    p.x=W/2;p.y=H/2;e.x=p.x-310;e.y=p.y;e.a=e.body=0;props=[];enemies=[e];
    function start(hull){
      elapsed=Math.max(elapsed,s.until)+1;strikes=[];e.nextSalvo=elapsed;
      e.hp=e.maxhp*hull;e.lastFix={x:p.x,y:p.y,at:elapsed};
      const old=s.pattern;
      Commanders.update(r);
      check(s.pattern!==old&&strikes.length&&Castellan.order(e).v===0,'brace and vary pattern');
      draw();return e.nextSalvo-elapsed;
    }
    function finishVolley(){
      const first=strikes[0],x=first.x,y=first.y;
      p.x+=18;elapsed+=2.1;Commanders.update(r);p.x-=18;
      check(first.x===x&&first.y===y&&!s.queue.length,'released shells stay fixed');
      return strikes.length;
    }
    const counts={SWEEP:[5,7,9],RING:[7,8,9],PURSUIT:[4,5,6]};
    let prev=Infinity;
    for(const [phase,hull] of [1,.6,.31].entries()){
      const seen=new Set();
      for(let j=0;j<32&&seen.size<3;j++){
        const cd=start(hull);
        if(!j){check(cd<prev,'faster salvos');prev=cd}
        seen.add(s.pattern);
        if(s.pattern==='RING'){
          const q=s.gap;
          check(q&&strikes.every(b=>dist(b,{x:q.x+215*Math.cos(q.a),y:q.y+215*Math.sin(q.a)})>b.r+p.r),'ring opening');
        }
        check(finishVolley()===counts[s.pattern][phase],'battery escalation '+s.pattern);
      }
      check(seen.size===3,'all patterns');
    }
    check(e.loadout134==='heavyDestroyer','mount swap');
    s.pattern='RING';start(.3);
    const launched=strikes.length,cd=e.nextSalvo;
    e.hp=e.maxhp;
    for(let i=0;i<3;i++){
      const m=Castellan.mount(e,i);
      check(dist(m,Castellan.aim(e,m))<1,'exposed hardpoint');
      combatHit86(e,1200,.5,m,null,m);
      check(!s.hp[i],'disabled hardpoint');
    }
    check(e.nextSalvo>cd+1.6&&finishVolley()===launched,'cooling delay and interrupted salvo');
    start(.3);check(finishVolley()===1,'backup mortar only');
    pause();check(panel.innerHTML.includes('LEFT BATTERY OFFLINE')&&panel.innerHTML.includes('COOLER OFFLINE'),'siege diagnostics');pause();
    s.hp=full;step(180);s.hp=[0,0,0];
  }else if(map!=='forest'){
    e.x=p.x+290;e.y=p.y;e.nextSalvo=elapsed;
    Commanders.update(r);
    const first={desert:1,coast:3}[map];
    check(strikes.length===first,map+' opening attack');
    const {x,y}=strikes[0];
    p.x+=15;
    draw();step(2);
    check(strikes[0].x===x&&strikes[0].y===y,'fixed warning');
    e.hp=e.maxhp*.49;e.nextSalvo=elapsed;
    Commanders.update(r);
    if(map==='desert')step(85);
    check(e.secondPhase&&strikes.length>first,map+' phase two');
    if(map==='coast'){
      pause();check(panel.innerHTML.includes('LEFT BAY')&&panel.innerHTML.includes('REAR DRIVE'),'bay diagnostics');pause();
    }

    draw();step(230);
  }
  if(map==='coast')e.osprey.hp[1]=0;
  if(e.hp>0)hitEnemy(e,1e6,1);
  step(180);
  if(map==='fort'){
    const wreck=wrecks.find(w=>w.castellan);
    check(wreck&&wreck.castellan.hp.every(v=>!v),'siege wreck damage');drawWreck(wreck);
  }
  if(map==='city'){
    const wreck=wrecks.find(w=>w.spotter);
    check(wreck&&wreck.spotter.hp.every(v=>!v),'spotter wreck damage');drawWreck(wreck);
  }
  if(map==='industrial'){
    const wreck=wrecks.find(w=>w.foundry);
    check(wreck&&wreck.foundry.hp.every(v=>!v),'foundry wreck damage');drawWreck(wreck);
  }
  if(map==='coast'){
    const wreck=wrecks.find(w=>w.osprey);
    check(wreck&&wreck.osprey.hp[1]===0,'crash retained broken bay');
    drawWreck(wreck);
  }
  check(state==='end'&&panel.innerHTML.includes('Commander destroyed'),map+' clear');
  check(!panel.innerHTML.includes('report-earn')&&!panel.innerHTML.includes('Next upgrades'),'no drill rewards');
  $('op-roster').onclick();
 }
 approach('desert');
 const unit=continuous.commander,s=unit.scorpion;
 check(unit.maxhp===4300&&s.armor>HEAVY_TANK122.armor,'reinforced Scorpion');
 props=[];enemies=[unit];p.x=W/2;p.y=H/2;unit.x=p.x-300;unit.y=p.y;unit.body=0;
 unit.tankVelocity121=0;s.ready=elapsed;
 const ox=unit.x,oy=unit.y;
 let top=0,warned=false;
 for(let k=0;k<260;k++){
   elapsed+=1/60;
   const order=Scorpion.order(unit,dist(unit,p),angle(unit,p));
   if(!order)break;
   if(s.mode==='prime')warned=true;
   if(s.mode==='burst')check(warned,'unannounced burst');
   tankMove121(unit,order,47,1/60);
   top=Math.max(top,unit.tankVelocity121);
 }
 check(top>=330&&Math.hypot(unit.x-ox,unit.y-oy)>220&&unit.tankVelocity121===0,'burst and brake');
 unit.x=ox;unit.y=oy;unit.body=0;
 props=[{type:'tree',x:ox+120,y:oy,r:30,hp:500}];
 for(let k=0;k<40;k++)tankMove121(unit,{v:1,h:0,drive:{yaw:2,accel:780,brake:880}},47,1/60);
 check(unit.x<ox+60,'boost through cover');
 props=[];unit.x=ox;
 const volleys=[];
 for(const ratio of [1,.60,.29]){
   unit.hp=unit.maxhp*ratio;unit.nextSalvo=elapsed+8;
   Scorpion.update(unit);
   if(ratio<1)check(unit.nextSalvo<=elapsed+.66,'old cooldown retained');
   unit.nextSalvo=elapsed;strikes=[];s.queue.length=0;
   Scorpion.update(unit);
   const period=unit.nextSalvo-elapsed,delay=s.queue[0].at-elapsed;
   for(let j=0;j<80;j++){elapsed+=1/60;Scorpion.update(unit)}
   const ys=strikes.map(q=>q.y);
   volleys.push([strikes.length,period,delay,Math.max(...ys)-Math.min(...ys)]);
 }
 check(volleys.map(v=>v[0]).join()==='3,5,7','round count');
 for(let i=1;i<=2;i++){
   const a=volleys[i-1],b=volleys[i];
   check(b[1]<a[1]&&b[2]<a[2]&&b[3]>a[3],'tempo and width');
 }
 unit.hp=unit.maxhp;unit.body=Math.PI/2;
 // Exercise the actual drawing paths with loaded textures and a recording canvas.
 const atlas=RASTER10.images,oldImages={...atlas},oldDraw=ctx.drawImage;
 const paints=[];
 for(const name of ['tank160','turret160','vtolHeavy116','vtolReviewRotor','scorpion160','rack160','drive160','twin160','brokenRack161','brokenBoost161','flame161','osprey161','bay161','brokenBay161','engine161','brokenEngine161',
   'foundry162','stomp162','coil162','burntCoil162','booster162','burntBooster162',
   'spotter163','scoutFoot163','uplink163','lostUplink163','tracker163','lostTracker163',
   'castellan164','siegeFoot164','battery164','lostBattery164','cooler164','lostCooler164'])
   atlas[name]={name,complete:true,naturalWidth:144};
 ctx.drawImage=img=>paints.push(img.name);
 drawEnemy({...unit,scorpion:null,heavyTank122:true});
 RASTER10.drawVTOL(ctx,0,1,20,false,true,0,1,0,'heavy');
 check(paints.join()==='tank160,turret160,vtolReviewRotor,vtolReviewRotor,vtolHeavy116','armor and rotor layers '+paints.join());
 const layers=()=>{
   paints.length=0;Scorpion.draw(ctx,unit);
   return paints.join();
 };
 check(layers()==='scorpion160,rack160,rack160,drive160,twin160','full Scorpion');
 s.mode='burst';
 check(layers().split('flame161').length===4,'three boost jets');
 s.mode='patrol';
 const shoot=i=>{
   const q=Scorpion.mount(unit,i);
   check(dist(Scorpion.aim(unit,q),q)<.1,'exposed mount');
   combatHit86(unit,1300,.1,q,null,q);
   check(s.hp[i]===0,'module survived '+i);
 };
 strikes=[];unit.nextSalvo=elapsed;Scorpion.update(unit);
 shoot(0);
 check(layers()==='scorpion160,brokenRack161,rack160,drive160,twin160','missing rack');
 check(s.hp[1]>0&&s.queue.length&&s.queue.every(q=>q.rack===1),'rack isolation');
 shoot(1);
 check(!s.queue.length&&strikes.length===1,'launched mortar must persist');
 s.mode='burst';unit.tankVelocity121=300;shoot(2);s.ready=elapsed;
 check(layers()==='scorpion160,brokenRack161,brokenRack161,brokenBoost161,twin160','disabled drive and racks');
 const air={...unit,scorpion:null,id:'vtol',hp:6500,maxhp:6500,body:0,bank:0,bob:0,ingress:false,stun:0,x:p.x-250,y:p.y,lastFix:{x:p.x,y:p.y,at:elapsed}};
 Osprey.fit(air);
 const airLayers=()=>{paints.length=0;Osprey.draw(ctx,air);return paints.join()};
 check(airLayers().split('vtolReviewRotor').length===5&&airLayers().includes('osprey161,bay161,bay161,engine161'),'quad fans and stores');
 const release=n=>{
   strikes=[];air.nextSalvo=elapsed;Osprey.update(air);
   check(strikes.length===n,'osprey bombs '+n+' got '+strikes.length);
   return air.nextSalvo-elapsed;
 };
 const firstPass=release(3);
 for(let i=0;i<45;i++)Osprey.fly(air,1/60,250,0);
 check(air.vx>285&&airLayers().includes('flame161'),'afterburner pass');
 air.x=p.x-250;air.hp=4100;
 Osprey.update(air);
 check(air.nextSalvo<=elapsed+.66,'accelerate current pass');
 const middle=release(5);
 air.hp=2050;
 check(release(7)<middle&&middle<firstPass,'bomb tempo');
 for(let i=0;i<3;i++){
   const q=Osprey.mount(air,i);
   check(dist(q,Osprey.aim(air,q))<1,'exposed bay');
   Osprey.impact(air,q,2000,1);
   if(i===0){check(strikes.length===7,'bombs recalled');release(4)}
 }
 release(1);
 check(airLayers().includes('brokenBay161,brokenBay161,brokenEngine161')&&!airLayers().includes('flame161'),'battle damage');
 for(let i=0;i<45;i++)Osprey.fly(air,1/60,250,0);
 check(air.vx<180,'lost thrust');
 const forge={...unit,id:'mech',scorpion:null,loadout134:'mechJuggernaut',r:56,a:0,body:0};
 Foundry.fit(forge);
 forge.foundry.mode='charge';
 paints.length=0;drawEnemy(forge);
 check(paints.filter(n=>n==='stomp162').length===2&&paints.includes('foundry162')&&
   paints.filter(n=>n==='coil162').length===2&&paints.includes('booster162')&&
   paints.filter(n=>n==='flame161').length===2,'foundry thrust layers');
 forge.foundry.hp=[0,0,0];paints.length=0;drawEnemy(forge);
 check(paints.join().includes('burntCoil162,burntCoil162,burntBooster162')&&!paints.includes('flame161'),'foundry disabled layers');
 const scout={...forge,foundry:null,loadout134:'hunter'};
 Spotter.fit(scout);
 paints.length=0;drawEnemy(scout);
 check(paints.filter(n=>n==='scoutFoot163').length===2&&
   paints.join().includes('spotter163,uplink163,uplink163,tracker163'),'spotter intact');
 scout.spotter.hp=[0,0,0];paints.length=0;drawEnemy(scout);
 check(paints.join().includes('spotter163,lostUplink163,lostUplink163,lostTracker163'),'spotter damaged');
 const siege={...forge,foundry:null,loadout134:'heavySiege'};
 Castellan.fit(siege);
 paints.length=0;drawEnemy(siege);
 check(paints.filter(n=>n==='siegeFoot164').length===2&&paints.join().includes('castellan164,battery164,battery164,cooler164'),'castellan intact');
 siege.castellan.hp=[0,0,0];paints.length=0;drawEnemy(siege);
 check(paints.join().includes('castellan164,lostBattery164,lostBattery164,lostCooler164'),'castellan damaged');
 ctx.drawImage=oldDraw;
 delete atlas.vtolReviewRotor;
 Object.assign(atlas,oldImages);
 check(!Scorpion.order(unit,310,0)&&unit.tankVelocity121<40,'drive disabled');
 elapsed+=8;Scorpion.update(unit);
 check(!s.queue.length&&strikes.length===1,'disabled tubes refired');
 pause();check(panel.innerHTML.includes('BOOST DRIVE OFFLINE'),'pause diagnostics');pause();
 hitEnemy(unit,1e6,1);draw();
 check(wrecks.at(-1).scorpion.hp.every(n=>n===0),'wreck restored modules');
 const w={id:'cannon',lv:1};
 check(fieldStats(w).spread===.205&&fieldStats({...w,components:{spread:4}}).spread<.11,'autocannon stabilization');
 `;
 const trial=vals.slice();
 trial[names.indexOf('location')]={search:'?mode=continuous&preview=commanders'};
 new Function(...names,[script,...modules,drillTest].join('\n'))(...trial);
 const sceneTest=`
  const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
  for(const grade of ['Legendary','Common','Uncommon','Rare','Epic','Legendary']){
    assert(panel.innerHTML.includes(grade),'preview '+grade);
    assert(panel.innerHTML.split('class="reticle"').length===4&&panel.innerHTML.includes('<em>'),'scope and comparison');
    assert(Boolean($('op-salute').innerHTML)===!['Common','Uncommon'].includes(grade),'stale backdrop');
    $('op-repeat').onclick();
    $('op-0').onclick();
    assert(state==='briefing'&&!continuous.cards&&!continuous.installs,'preview changed run');
    $('op-cycle').onclick();
  }
 `;
 const demo=vals.slice();
 demo[names.indexOf('location')]={search:'?mode=continuous&preview=rewards'};
 new Function(...names,[script,...modules,sceneTest].join('\n'))(...demo);
}
if(profileWrites)throw Error('Unexpected campaign save');
