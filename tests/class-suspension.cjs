// node tests/class-suspension.cjs — isolated actual source, not full gameplay.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const line=prefix=>{const l=src.split('\n').find(l=>l.startsWith(prefix));assert.ok(l,prefix);return l};
const build=new Function('p','meta','rank','save',`
let state='play',deployment=null,intermission=-1,elapsed=10,shake=0,W=2000,H=2000,keys={d:true},joy={x:0,y:0},bullets=[],enemies=[],getWeapon=()=>({rate:1,range:100,speed:100,dmg:100,spread:1}),RESEARCH={ability:['','','',4,3],dash:['','','',4,3]};
const costResearch=k=>3+rank(k),applySpecialization=(w,q)=>q,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),nearbyMovementProps=()=>[],feedback78=()=>{},cue73=()=>{},burst=()=>{},toast=()=>{},updateObjective=()=>{},AUX={repairKit:['repair']};
`+[line('function mitigatedDamage'),line('function playerDamage'),line('function dash()'),line('function movePlayer'),line('function activateClass'),line('function activateAux'),line('function updateSystems'),line('const baseGet=getWeapon'),line('function buyResearch'),line('function canInstantCrushStructure')].join('\n')+';return {activateClass,activateAux,updateSystems,dash,movePlayer,playerDamage,getWeapon,buyResearch,canInstantCrushStructure}');
for(const id of ['scout','assault','heavy','breacher','marksman']){
 const p={m:{id,weight:3},x:500,y:500,r:20,speed:100,armor:20,hp:100,maxhp:100,active:9,abilityCD:3,dash:0,dashcd:0,inv:0,body:0};
 const meta={cores:100,perks:{ability:2,dash:1}};
 let saves=0;const g=build(p,meta,k=>meta.perks[k]||0,()=>saves++);
 const before=JSON.stringify(p);assert.equal(g.activateClass(),false);assert.equal(JSON.stringify(p),before);
 assert.deepEqual(g.getWeapon({}),{rate:1,range:100,speed:100,dmg:100,spread:1});
 g.movePlayer(.1);assert.equal(p.x,510);
 g.playerDamage(10);assert.ok(Math.abs(p.hp-92)<1e-8);
 assert.equal(g.canInstantCrushStructure({kind:'bunker',r:20},p,true),false);
 assert.equal(g.canInstantCrushStructure({kind:'warehouse',r:40},p,true),true);
 g.dash();assert.equal(p.dash,.23);assert.ok(Math.abs(p.dashcd-(id==='scout'?1.9:3)*.94)<1e-9);
 p.aux='repairKit';p.auxCD=0;p.hp=50;g.activateAux();assert.equal(p.hp,85);assert.equal(p.auxCD,35);
 g.updateSystems(1);assert.equal(p.active,0);assert.equal(p.abilityCD,0);assert.equal(p.auxCD,34);
 assert.equal(g.buyResearch('ability'),false);assert.equal(meta.perks.ability,2);assert.equal(meta.cores,100);assert.equal(saves,0);
 assert.equal(g.buyResearch('dash'),true);assert.equal(meta.perks.dash,2);assert.equal(saves,1);
}
assert.ok(!/classButton|Q: ability|Q class ability|Q ability|activateClass\(\);/.test(src));
assert.ok(src.includes("if(e.key.toLowerCase()==='e')activateAux()"));
assert.ok(src.includes("k==='ability'?'SUSPENDED'"));
assert.ok(src.includes('Refund every research rank?'));
console.log('Class suspension regression passed (5 chassis)');
