// Phase 7: source-isolated campaign audit. Not a combat playthrough or performance benchmark.
// Run: node tests/campaign-balance.cjs
const fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),lines=source.split('\n');
const line=p=>{const s=lines.find(l=>l.startsWith(p));if(!s)throw Error(p);return s};
const cut=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i+a.length);if(i<0||j<0)throw Error(a);return source.slice(i,j)};
const program=[line('const MECHS='),line('MECHS.push('),line('const WEAPONS='),cut('// Campaign schedule.', 'function sandboxConfig101'),line('const SECTORS='),line('const ENEMIES='),'const PENETRATION={};',cut('Object.assign(ENEMIES,{','const isInf='),line('ENEMIES.turret='),line('const RESEARCH='),line('const MAPS='),cut('// Phase 2: individual','function nearest(q'),line('function getWeapon('),line('function enemyDamage80('),line('function mitigatedDamage('),cut('// Phase 5: objective-funded','const baseShop=shop;'),line('function shuffle('),line('function wavePlan(n)'),line('function randomizeSpecials('),line('const basePlan=wavePlan;'),line('const plan08=wavePlan;'),cut('function legacySpawnDelay(','// Wave arrivals originate')].join('\n');
const result=new Function('Math',program+`
let seed=1,checks=0,wave=1,state='shop',scrap=0,p,route,objectiveRewards=0,research={};
const SPECIAL_WAVES={},rank=k=>research[k]||0,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},rand=(a,b)=>a+rng()*(b-a);
Math.random=rng;
const ok=(v,m)=>{checks++;if(!v)throw Error(m)};
const round=x=>Math.round(x*100)/100;
const maxResearch=Object.fromEntries(Object.entries(RESEARCH).map(([id,v])=>[id,v[3]]));
const sumDps=(ws,enemy)=>ws.reduce((sum,w)=>{const q=getWeapon(w);return sum+enemyDamage80(q.dmg,enemy.armor,q.pen)*(q.burst||1)/q.rate*(1+(q.critical||0))},0);
const metrics={};let scenarios=0;
for(const m of MECHS)for(const researched of [false,true]){
 research=researched?maxResearch:{};
 const stock={id:m.starter,lv:1};applyFactoryRefit(stock,rank('starting'));
 ok(stock.lv===1+rank('starting')&&fieldRank(stock,'damage')===rank('starting')&&(stock.fieldHistory?.length||0)===rank('starting'),'factory level/history/stat invariant');
 ok(fieldStats(stock).dmg>=WEAPONS[m.starter].dmg,'starting damage');
 const key=m.name+(researched?' researched':' fresh');
 const out=metrics[key]={minPaid:Infinity,maxPaid:0,minScrap:Infinity,maxScrap:0,minDpsGrowth:Infinity,maxDpsGrowth:0,maxRoster:0,minCredits:Infinity,maxCredits:0,minReactor:Infinity,maxReactor:0};
 for(const capture of [.3,.65,1])for(const objectives of [false,true])for(let run=0;run<8;run++){
  scenarios++;seed=123+run;route=run%2?['desert','coast','fort']:['forest','city','industrial'];randomizeSpecials();
  p={m,power:m.damage*(1+rank('power')*.03),weapons:[applyFactoryRefit({id:m.starter,lv:1},rank('starting'))],up:{hull:0,armor:0,engine:0,power:0,magnet:0},hp:m.hp,maxhp:m.hp,armor:m.armor,speed:m.speed,magnet:90,active:0};
  scrap=30+rank('scrap')*25+MAPS[route[0]].reward;objectiveRewards=0;let paid=0,credits=0,held=0;
  const initial=sumDps(p.weapons,ENEMIES.tank);
  for(wave=1;wave<=12;wave++){
   sector=sectorFor(wave);const plan=wavePlan(wave),count=plan.reduce((n,g)=>n+g.size,0);
   out.maxRoster=Math.max(out.maxRoster,count);
   ok(count>0&&plan.every(g=>ENEMIES[g.id]&&g.size>0&&g.delayAfter>0),'valid roster');
   if(wave===8||wave===12)ok(plan.filter(g=>g.id==='boss').length===(wave===8?1:2),'boss roster');
   // Descriptor-only salvage excludes APC passengers, role premiums, turrets and props.
   const potential=plan.reduce((n,g)=>n+Math.round(ENEMIES[g.id].scrap*(1+.05*rank('yield')))*g.size,0);
   let collected=Math.floor(potential*capture);held+=potential-collected;scrap+=collected;
   scrap+=18+wave*5+(SPECIAL_WAVES[wave]?.bonus||0);
   if(objectives&&[2,4,6,8,9,11].includes(wave)&&!SPECIAL_WAVES[wave]){objectiveRewards++;credits++;scrap+=85+wave*15}
   if(wave===12)break;
   // Explicit repair reserves, not inferred damage. Prioritize weapons, reactor, components.
   scrap-=Math.min(scrap,Math.round(25*(1-.06*rank('repair')))*(wave>=5?2:1));
   for(const id of ['heavy','machine','rocket','laser'])if(p.weapons.length<3&&!p.weapons.some(w=>w.id===id)&&scrap>=WEAPONS[id].cost){scrap-=WEAPONS[id].cost;p.weapons.push({id,lv:1});break}
   const reactor=chassisOffers(rng).find(o=>o.id==='power');if(reactor&&scrap>=chassisCost('power'))ok(installChassisComponent(reactor.token,rng),'reactor purchase');
   for(const w of p.weapons){const opts=specializationOffers(w);if(objectiveRewards>0&&opts.length)ok(installSpecialization(w,opts[run%2],wave),'specialization credit')}
   for(let n=0;n<1000;n++){
    const w=p.weapons.slice().sort((a,b)=>a.lv-b.lv).find(w=>fieldOffers(w,rng).length);if(!w)break;
    const offers=fieldOffers(w,rng),o=offers.find(o=>o.id==='damage')||offers.find(o=>o.id==='cycle')||offers[0];
    const price=fieldCost(w,o.id);if(!installComponent(w,o.token,rng))break;if(price)paid++;
   }
   ok(scrap>=0&&fieldCount()>=0&&fieldCount()<=1000,'refit budget');
   ok(p.weapons.every(w=>w.lv===1+(w.fieldHistory?.length||0)),'levels correspond to actual components');
   if(wave%4===0){scrap+=Math.floor(held*(.30+.05*rank('recovery')));held=0}
  }
  const growth=sumDps(p.weapons,ENEMIES.tank)/initial;
  ok(Number.isFinite(growth)&&growth>0&&p.up.power>=0,'nonnegative reactor and finite DPS');
  ok(credits<=6&&objectiveRewards>=0,'objective credit budget');
  out.minPaid=Math.min(out.minPaid,paid);out.maxPaid=Math.max(out.maxPaid,paid);
  out.minScrap=Math.min(out.minScrap,scrap);out.maxScrap=Math.max(out.maxScrap,scrap);
  out.minDpsGrowth=Math.min(out.minDpsGrowth,round(growth));out.maxDpsGrowth=Math.max(out.maxDpsGrowth,round(growth));
  out.minCredits=Math.min(out.minCredits,credits);out.maxCredits=Math.max(out.maxCredits,credits);
  out.minReactor=Math.min(out.minReactor,p.up.power);out.maxReactor=Math.max(out.maxReactor,p.up.power);
 }
}
// Single-target, ideal-hit DPS excludes area, piercing, guidance, tracking, stagger and crossfire.
const sidegrades={};research={};p={power:1,m:{id:'assault'},active:0};
for(const [id,spec] of Object.entries(EXP)){
 const stock={id:spec[2],lv:1},special={...stock,experimental:id};
 sidegrades[id]=Object.fromEntries(['inf','light','tank','vtol','boss'].map(k=>[k,round(sumDps([special],ENEMIES[k])/sumDps([stock],ENEMIES[k]))]));
 ok(Object.values(sidegrades[id]).every(x=>Number.isFinite(x)&&x>0),'finite sidegrade');
}
for(const id of ['hardened','sabot'])ok(sidegrades[id].inf<1&&sidegrades[id].tank>1&&sidegrades[id].boss>1,'armor sidegrade has intended direct damage niche');
return {checks,scenarios,metrics,sidegrades};
`)(Object.create(Math));
console.log('Campaign balance:',JSON.stringify(result));
