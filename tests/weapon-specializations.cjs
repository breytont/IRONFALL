// node tests/weapon-specializations.cjs — source-isolated, not browser gameplay.
const fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),lines=source.split('\n');
const line=p=>{const s=lines.find(l=>l.startsWith(p));if(!s)throw Error(p);return s};
const cut=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i+a.length);if(i<0||j<0)throw Error(a);return source.slice(i,j)};
const program=[line('const WEAPONS='),cut('// Phase 2: individual','function nearest(q'),cut('// Phase 5: objective-funded','const baseShop=shop;'),cut('function objectiveEnd(','function objectiveApproach('),line('function rocketAngle80('),cut('function launchRocket80(','function rocketTrail80('),line('function fire(w,target,a)')].join('\n');
const checks=new Function(program+`
let checks=0;const ok=(v,m)=>{checks++;if(!v)throw Error(m)};
let p={power:1,active:0,weapons:[]},state='shop',wave=3,objectiveRewards=0,scrap=100,objective=null,completedSites=[],intermission=9,shots=0,shake=0,bullets=[],fx=[],auto=true,enemies=[];
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),rank=()=>0,MAX_WEAPON=16,TAU=Math.PI*2;
const rand=(a,b)=>(a+b)/2,mountPosition=()=>({x:0,y:0}),muzzlePoint=()=>({x:0,y:0}),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),rocketReport80=()=>{},toast=()=>{},cue73=()=>{};
for(const [wid,base] of Object.entries(WEAPONS)){
 const ids=specializationOffers({id:wid});ok(ids.length===2,wid+' choices');
 for(const id of ids){
  let w={id:wid,lv:4,components:{damage:2},cd:0};p.weapons=[w];objectiveRewards=0;ok(!installSpecialization(w,id,wave),'no credit');
  objectiveRewards=2;ok(!installSpecialization(w,id,wave-1),'stale wave');ok(!installSpecialization({...w},id,wave),'unmounted');
  state='play';ok(!installSpecialization(w,id,wave),'combat blocked');state='shop';ok(!installSpecialization(w,Object.keys(EXP).find(k=>EXP[k][2]!==wid),wave),'wrong weapon');
  const before=fieldStats(w),cash=scrap;ok(installSpecialization(w,id,wave),'install');ok(objectiveRewards===1&&w.lv===4&&scrap===cash&&fieldCount()===0,'independent budgets');
  ok(!installSpecialization(w,id,wave)&&!installSpecialization(w,ids.find(k=>k!==id),wave),'one slot');ok(objectiveRewards===1,'no double debit');
  let q=getWeapon(w);ok(q.dmg>0&&q.rate>0&&q.range>0&&q.pen>=0&&q.pen<=1&&Number.isFinite(q.speed),'valid stats');
  ok(q.laser===base.laser&&q.homing===base.homing,'identity');ok(JSON.stringify(q)!==JSON.stringify(before),'meaningful change');ok(JSON.stringify(fieldStats(w))===JSON.stringify(before),'ordinary ranks unchanged');
  ok(applySpecialization(w,{...before,pen:.99}).pen<=1,'penetration cap');ok(fieldInstalled(w).includes(EXP[id][0]),'installed visible');
  let replacement={id:wid,lv:1};p.weapons=[replacement];ok(!installSpecialization(w,id,wave),'salvaged object rejected');ok(!replacement.experimental&&objectiveRewards===1,'salvage no refund');
 }
}
const q=(id,wid)=>getWeapon({id:wid,experimental:id,lv:1});
ok(q('saturation','rocket').burst===6&&q('focused','rocket').burst===3,'rocket counts');ok(q('tandem','missile').homing&&q('interceptor','missile').turn>4.5,'guided');ok(q('airburst','cannon').splash===28,'splash');ok(q('throughline','heavy').pierce===4&&q('hypervelocity','heavy').pierce===1,'rail pierce');ok(q('refractor','laser').laser&&q('refractor','laser').pierce===1,'beam');
for(const [id,count] of [[undefined,4],['saturation',6],['focused',3]]){
 let w={id:'rocket',experimental:id,lv:1};bullets=[];fire(w,{x:200,y:0,id:'tank',uid:1},0);ok(bullets.length===1,'staggered initial launch');for(let i=0;i<10;i++)advanceRocket80(w,.075);ok(bullets.length===count,'actual rocket burst count');ok(bullets.every(b=>!b.homing&&b.rocketHeading!==undefined&&b.rocketAmp>0),'unguided weave');
}
for(const [wid,id] of [['missile','tandem'],['missile','interceptor'],['cannon','airburst'],['heavy','throughline']]){
 bullets=[];fire({id:wid,experimental:id,lv:1},{x:200,y:0,id:'tank',uid:1},0);ok(bullets.length===1,'single projectile');const b=bullets[0],spec=q(id,wid);ok(b.dmg===spec.dmg&&b.pen===spec.pen&&b.splash===spec.splash&&b.pierce===(spec.pierce||0),'actual projectile stats');if(wid==='missile')ok(b.homing&&b.target===1,'guided target preserved');
}
objectiveRewards=0;objective={kind:'hold',phase:'active',x:1,y:2};completeObjective();ok(objectiveRewards===1&&completedSites.length===1,'objective grants once');completeObjective();ok(objectiveRewards===1,'duplicate completion rejected');objective={kind:'supply',phase:'active'};objectiveEnd(false);ok(objectiveRewards===1,'failure grants no credit');
return checks;`)();
console.log('Weapon specializations:',checks,'assertions passed');
