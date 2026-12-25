// P1.6: source runtime launch, deterministic setup and progression isolation (mock DOM/canvas).
const fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const title=html.match(/<title>([^<]+)<\/title>/)[1],version=title.match(/IRONFALL (\d+\.\d+\.\d+)/)[1];
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);scripts.forEach(s=>new Function(s));
const provingUI=scripts[1].slice(scripts[1].indexOf('// P3.A: compact test-only launch'),scripts[1].indexOf('// Painted unit insignia'));
const source=scripts[0].replace('menu();requestAnimationFrame(loop);','')+'\n'+provingUI;
const noop=()=>{};
const ctx=new Proxy({getImageData:()=>({data:new Uint8ClampedArray(4)}),measureText:()=>({width:50}),createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),createPattern:()=>({})},{get:(t,k)=>k in t?t[k]:noop});
function el(){const e={style:{},dataset:{},classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},addEventListener:noop,append:noop,appendChild:noop,remove:noop,setAttribute:noop,querySelector:()=>el(),querySelectorAll:()=>[],getContext:()=>ctx,insertAdjacentHTML:noop,innerHTML:'',textContent:'',width:100,height:100};e.parentElement=e;e.parentNode=e;return e}
const els=new Map(),document={getElementById:id=>{if(!els.has(id))els.set(id,el());return els.get(id)},createElement:()=>el(),body:el(),addEventListener:noop,querySelector:()=>el(),querySelectorAll:()=>[],hidden:false};
const window={addEventListener:noop,devicePixelRatio:1,innerWidth:900,innerHeight:600};

const names=['document','window','localStorage','innerWidth','innerHeight','devicePixelRatio','matchMedia','performance','Image','requestAnimationFrame','cancelAnimationFrame','setTimeout','clearTimeout','navigator','location','Math','URLSearchParams'];
const harness=`
return {version:BUILD_VERSION,config:sandbox101,launch:()=>{startRun();return {wave,map:route[sector],chassis:p.m.id,loadout:p.weapons.map(w=>w.id),research:{...meta.perks},queue:spawnQueue.map(g=>[g.id,g.size,g.special,g.formation]),objective:objective?.kind??null,report:runReport87,props:props.map(o=>[o.x,o.y,o.type])}},finishTest:()=>{cleared=2;earned=9;save();finish(false);return {cores:meta.cores,best:meta.best}},proving:()=>proving112,menuTest:()=>{menu();return state},pauseTest:()=>{pause();const s=state;pause();return [s,state]},spawnTest:()=>{while(spawnQueue.length)spawnFormationGroup(spawnQueue.shift());return enemies.map(e=>({id:e.id,x:e.x,y:e.y,passengers:e.passengers,rocket:!!e.rocketVTOL114,heavy:!!e.heavyVTOL116,ingress:!!e.ingress}))},fireTest:()=>{for(let i=0;i<90;i++)updatePlayerWeapons(1/60);return shots},damageTest:()=>{p.inv=0;const before=p.hp;playerDamage(20,1,'tank');return before-p.hp},clearTest:()=>{enemies=[];dying=[];strikes=[];bullets=[];spawnQueue=[];update(1/60);return {state,wave,cleared,earned,cores:meta.cores,best:meta.best}}};
`;
let n=0;const ok=(x,msg)=>{n++;if(!x)throw Error('sandbox '+msg)};
function boot(search){
 document.title=title;let reads=0,writes=0;
 const store={getItem:k=>{if(k==='ironfall.v1')reads++;return k==='ironfall.v1'?JSON.stringify({cores:999,best:12,perks:{power:3}}):null},setItem:k=>{if(k==='ironfall.v1')writes++}};
 const math=Object.create(Math);let seed=1;math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const vals=[document,window,store,900,600,1,()=>({matches:false,addEventListener:noop}),{now:()=>0},class{complete=false;naturalWidth=0;naturalHeight=0;addEventListener(){} decode(){return new Promise(()=>{})}},noop,noop,noop,noop,{}, {search},math,URLSearchParams];
 const api=new Function(...names,source+'\n'+harness)(...vals);
 return {api,counts:()=>[reads,writes]};
}
for(const [i,id] of ['scout','assault','heavy','breacher','marksman'].entries()){
 const wave=[1,4,5,8,12][i],map=['desert','forest','coast','city','fort'][i],formation=['infantry','mortar','air','armor','campaign'][i],objective=['none','hold','supply','depot','radar'][i];
 const {api,counts}=boot('?sandbox=1&wave='+wave+'&map='+map+'&chassis='+id+'&seed=77&loadout=laser,heavy&research='+ (i%2?'max':'fresh')+'&formation='+formation+'&objective='+objective);
 const a=api.launch(),b=api.launch();ok(api.version===version,'version');ok(a.wave===wave&&a.map===map&&a.chassis===id,'launch selection');ok(a.loadout.join(',')==='laser,heavy','loadout');ok(a.objective===(objective==='none'?null:objective),'objective');ok(a.queue.length>0,'queue');ok(JSON.stringify(a.queue)===JSON.stringify(b.queue)&&JSON.stringify(a.props)===JSON.stringify(b.props),'repeatable setup');ok(a.report.sandbox.seed===77&&a.report.version===version&&a.report.waves[0].wave===wave,'report identity');ok(a.report.waves[0].start.mounts[0].id==='laser','report loadout');ok(i%2?a.research.power===3:!a.research.power,'research');const end=api.finishTest();ok(end.cores===0&&end.best===0,'no rewards');ok(counts().join(',')==='0,0','no progress reads or writes');
}
const invalid=boot('?sandbox=1&wave=99&seed=-1&chassis=nope&map=fort&loadout=laser,laser,nope,heavy,rocket,cannon&objective=nope').api.config;
ok(invalid.wave===1&&invalid.seed===42&&invalid.map==='forest'&&invalid.chassis==='assault'&&invalid.objective==='campaign','invalid settings fallback');ok(invalid.loadout.join(',')==='laser,heavy,rocket','loadout validation');
const normal=boot('?wave=12&seed=77');ok(normal.api.config===null,'explicit opt in');const a=normal.api.launch();ok(a.wave===1&&a.research.power===3&&!a.report.sandbox,'normal run unaffected');const end=normal.api.finishTest();ok(end.cores===1008&&end.best===12&&normal.counts().join(',')==='1,2','normal save and rewards');

const ids=['inf','leader','rocketInf','radio','mortar','light','apc','tank','turret','vtol','mech','boss'];
for(const id of ids){
 const {api,counts}=boot('?sandbox=1&proving=1&enemy='+id+'&count=3&chassis=scout&wave=12&research=max&objective=radar');
 const a=api.launch();ok(a.wave===1&&a.map==='desert'&&a.chassis==='scout'&&a.objective===null&&a.props.length===0,'isolated open arena');ok(a.queue.length===3&&a.queue.every(g=>g[0]===id&&g[1]===1),'exact selected queue');
 const units=api.spawnTest();ok(units.length===3&&units.every(e=>e.id===id&&!e.ingress),'exact initial roster');ok(units.every(e=>Number.isFinite(e.x)&&Number.isFinite(e.y)),'valid positions');
 api.launch();ok(JSON.stringify(api.spawnTest())===JSON.stringify(units),'reset repeatability');ok(counts().join(',')==='0,0','no campaign reads/writes');
}
for(const mode of ['normal','weaponless']){
 const {api,counts}=boot('?sandbox=1&proving=1&enemy=inf&count=1&mode='+mode);
 api.launch();api.spawnTest();const shots=api.fireTest();ok(mode==='weaponless'?shots===0:shots>0,'player weapon mode '+mode);
 ok(api.damageTest()>0,'normal hull damage '+mode);
 const end=api.clearTest();ok(end.state==='end'&&end.wave===1&&end.cleared===1&&end.earned===0&&end.cores===0&&end.best===0,'single encounter completion no rewards');
 ok(counts().join(',')==='0,0','save isolation');
}
const malformed=boot('?sandbox=1&proving=1&enemy=wrong&count=100&mode=bad').api.proving();
ok(malformed.enemy==='vtol'&&malformed.count===1&&!malformed.weaponless,'proving invalid values');
ok(boot('?proving=1&enemy=vtol').api.proving()===null,'proving explicit sandbox opt-in');
for(const [query,expected] of [['',4],['&count=1',1],['&count=24',24],['&count=25',4]]){
 const {api,counts}=boot('?sandbox=1&proving=1&enemy=localContact'+query);
 const trial=api.launch(),rifles=api.spawnTest();
 ok(trial.props.length===4&&rifles.length===expected&&rifles.every(e=>e.id==='inf'),'local contact setup');
 ok(rifles.every((e,i)=>rifles.slice(0,i).every(other=>Math.hypot(e.x-other.x,e.y-other.y)>18)),'local contact spawn spacing');
 api.launch();
 ok(JSON.stringify(api.spawnTest())===JSON.stringify(rifles)&&counts().join(',')==='0,0','local contact reset and save isolation');
}
const max=boot('?sandbox=1&proving=1&enemy=boss&count=24').api;max.launch();const units=max.spawnTest();ok(units.length===24&&units.every(e=>e.id==='boss'),'bounded maximum roster');
for(let i=0;i<units.length;i++)for(let j=0;j<i;j++)ok(Math.hypot(units[i].x-units[j].x,units[i].y-units[j].y)>=97,'boss spacing');
console.log('Build identity, combat sandbox and proving ground:',n,'assertions passed');

for(const choice of ['vtolRocket','vtolMixed','vtolHeavy']){const {api,counts}=boot('?sandbox=1&proving=1&enemy='+choice+'&count=4&mode=weaponless');ok(api.menuTest()==='menu','variant confirmation menu');api.launch();ok(api.pauseTest().join(',')==='pause,play','variant pause/resume');const units=api.spawnTest();ok(units.length===4&&units.every(e=>e.id==='vtol'),'new air roster');ok(units.filter(e=>e.rocket).length===(choice==='vtolRocket'?4:choice==='vtolMixed'?2:0),'variant flag');ok(units.filter(e=>e.heavy).length===(choice==='vtolHeavy'?4:0),'heavy variant flag');ok(units.every(e=>!e.ingress),'new air ingress');ok(api.fireTest()===0,'new air weaponless');}console.log('Extended sandbox total',n);
