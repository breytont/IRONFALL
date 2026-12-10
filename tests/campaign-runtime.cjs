// Source-runtime combat smoke: actual fixed-step simulation, mocked DOM/canvas/audio, no rendering benchmark.
// Run node tests/campaign-runtime.cjs [chassis] [fresh|max] [seed] [reactor|diverse]
const fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const script=[...source.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1].replace('menu();requestAnimationFrame(loop);','');
const noop=()=>{};
const ctx=new Proxy({getImageData:()=>({data:new Uint8ClampedArray(4)}),measureText:()=>({width:50}),createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),createPattern:()=>({})},{get:(t,k)=>k in t?t[k]:noop});
function el(){const e={style:{},dataset:{},classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},addEventListener:noop,append:noop,appendChild:noop,remove:noop,setAttribute:noop,querySelector:()=>el(),querySelectorAll:()=>[],getContext:()=>ctx,insertAdjacentHTML:noop,innerHTML:'',textContent:'',width:100,height:100};e.parentElement=e;e.parentNode=e;return e}
const els=new Map(),document={getElementById:id=>{if(!els.has(id))els.set(id,el());return els.get(id)},createElement:()=>el(),body:el(),addEventListener:noop,querySelector:()=>el(),querySelectorAll:()=>[],hidden:false};
const window={addEventListener:noop,devicePixelRatio:1,innerWidth:900,innerHeight:600};
const names=['document','window','localStorage','innerWidth','innerHeight','devicePixelRatio','matchMedia','performance','Image','requestAnimationFrame','cancelAnimationFrame','setTimeout','clearTimeout','navigator','location','Math','URLSearchParams','config','reseed'];
const math=Object.create(Math);let seed=1;math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const harness=`
const results=[];
const snap=()=>({wave,cleared,kills,hp:Math.round(p.hp),scrap,elapsed:Math.round(elapsed),remaining:enemies.length,queue:spawnQueue.length});
for(const [chassis,researched,runSeed,policy] of config){
 reseed(runSeed);meta={cores:0,best:0,perks:researched?Object.fromEntries(Object.entries(RESEARCH).map(([id,v])=>[id,v[3]])):{}};
 selected=chassis;startRun();let summary=[],oldKills=0,oldElapsed=0,repairSpend=0;
 for(let n=0;n<12;n++){
  let peak=0,low=p.hp,lastX=p.x,lastY=p.y,stuck=0;
  for(let i=0;i<60*240&&state==='play';i++){
   // Draw normally moves the camera; reproduce its geometry for on-screen auto-target rules.
   camera.x=clamp(p.x-vw/scale/2,0,Math.max(0,W-vw/scale));camera.y=clamp(p.y-vh/scale/2,0,Math.max(0,H-vh/scale));
   if(i%12===0){
    const nearest=a=>a.reduce((best,e)=>!best||dist(e,p)<dist(best,p)?e:best,null);
    const e=nearest(enemies.filter(e=>!e.ingress&&e.hp>0)),d=e?dist(e,p):Infinity,drop=nearest(drops);
    const threat=strikes.find(s=>s.time<1.8&&dist(s,p)<s.r+90);
    let h=0,v=0;
    if(threat){h=angle(threat,p);v=1}
    else if((intermission>=0||d>500)&&drop){h=angle(p,drop);v=1}
    else if(e){h=angle(p,e);const preferred=Math.min(390,getWeapon(p.weapons[0]).range*.72);v=d>preferred?1:d<preferred*.58?-1:0;if(v===0){h+=Math.PI/2;v=.65}}
    if(Math.hypot(p.x-lastX,p.y-lastY)<2&&v!==0)stuck++;else stuck=0;lastX=p.x;lastY=p.y;
    if(stuck>=3){h+=Math.PI/2;v=1;if(stuck>=8)h+=Math.PI/2}
    joy.x=Math.cos(h)*v;joy.y=Math.sin(h)*v;
    if(e&&d<350&&p.abilityCD<=0)activateClass();if(threat&&p.dashcd<=0)dash();
   }
   perfInUpdate=true;try{update(1/60)}finally{perfInUpdate=false}
   peak=Math.max(peak,enemies.length);low=Math.min(low,p.hp);
   if(!Number.isFinite(p.hp+p.x+p.y+scrap))throw Error('nonfinite state');
  }
  if(state==='dying'){for(let i=0;i<60*10&&state==='dying';i++)updateDeath(1/60)}
  const row={...snap(),state,kills:kills-oldKills,seconds:Math.round(elapsed-oldElapsed),low:Math.round(low),peak,objective:objective?.phase||null};summary.push(row);oldKills=kills;oldElapsed=elapsed;
  if(state!=='shop')break;
  while(p.hp<p.maxhp-15&&scrap>=repairCost()){let cost=repairCost();scrap-=cost;repairSpend+=cost;recordRepair87(cost);p.hp=Math.min(p.maxhp,p.hp+35)}
  for(const id of ['heavy','laser','rocket','cannon','machine'])if(p.weapons.length<3&&!p.weapons.some(w=>w.id===id)&&scrap>=weaponCost(WEAPONS[id])){scrap-=weaponCost(WEAPONS[id]);p.weapons.push({id,lv:1,cd:0});break}
  for(const id of policy==='reactor'?['power','armor','hull']:['armor','hull','engine','magnet','power']){
   let lv=p.up[id],cost=Math.round(UPGRADES[id].cost*(1+lv*.65));if(lv>=MAX_UP||scrap<cost)continue;scrap-=cost;p.up[id]++;
   if(id==='power')p.power+=p.m.damage*.12;if(id==='armor')p.armor+=12;if(id==='hull'){p.maxhp+=25;p.hp+=25}if(id==='engine')p.speed+=p.m.speed*.09;if(id==='magnet')p.magnet+=45;
  }
  for(let i=0;i<3*(MAX_WEAPON-1);i++){const w=p.weapons.slice().sort((a,b)=>a.lv-b.lv).find(w=>fieldOffers(w).length);if(!w)break;const offers=fieldOffers(w),o=offers.find(o=>o.id==='damage')||offers.find(o=>o.id==='cycle')||offers[0];if(!installComponent(w,o.token))break}
  for(const w of p.weapons){const o=specializationOffers(w)[0];if(o&&objectiveRewards)installSpecialization(w,o,wave)}
  if(wave===4||wave===8)applyMap(sectorFor(wave+1),wave===4?'city':'industrial');
  beginWave();
 }
 if(!runReport87||runReport87.waves.length!==summary.length)throw Error('report missing wave');
 for(const r of runReport87.waves){if(r.frames.samples!==0||r.repairSpend<0||r.salvageCollected<0)throw Error('report invalid');if(r.wave<summary.length&&(!r.end||!r.refit))throw Error('missing refit snapshot')}
 if(state==='end'&&runReport87.outcome?.wavesCleared!==cleared)throw Error('report outcome');
 results.push({chassis,researched,runSeed,policy,repairSpend,summary,reportOutcome:runReport87.outcome});
}
return results;
`;
const config=process.argv[2]?[[process.argv[2],process.argv[3]==='max',Number(process.argv[4])||1,process.argv[5]||'reactor']]:['scout','assault','heavy','breacher','marksman'].flatMap(id=>[[id,false,1,'reactor'],[id,true,1,'diverse']]);
const vals=[document,window,{getItem:()=>null,setItem:noop},900,600,1,()=>({matches:false,addEventListener:noop}),{now:()=>0},class{complete=false;naturalWidth=0;naturalHeight=0;addEventListener(){} decode(){return Promise.resolve()}},noop,noop,noop,noop,{}, {search:''},math,class{get(){return null}},config,x=>{seed=x}];
const results=new Function(...names,script+'\n'+harness)(...vals);
console.log(JSON.stringify(results,null,2));
