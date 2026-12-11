// P1.6: source runtime launch, deterministic setup and progression isolation (mock DOM/canvas).
const fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const title=html.match(/<title>([^<]+)<\/title>/)[1],version=title.match(/IRONFALL (\d+\.\d+\.\d+)/)[1];
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);scripts.forEach(s=>new Function(s));
const source=scripts[0].replace('menu();requestAnimationFrame(loop);','');
const noop=()=>{};
const ctx=new Proxy({getImageData:()=>({data:new Uint8ClampedArray(4)}),measureText:()=>({width:50}),createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),createPattern:()=>({})},{get:(t,k)=>k in t?t[k]:noop});
function el(){const e={style:{},dataset:{},classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},addEventListener:noop,append:noop,appendChild:noop,remove:noop,setAttribute:noop,querySelector:()=>el(),querySelectorAll:()=>[],getContext:()=>ctx,insertAdjacentHTML:noop,innerHTML:'',textContent:'',width:100,height:100};e.parentElement=e;e.parentNode=e;return e}
const els=new Map(),document={getElementById:id=>{if(!els.has(id))els.set(id,el());return els.get(id)},createElement:()=>el(),body:el(),addEventListener:noop,querySelector:()=>el(),querySelectorAll:()=>[],hidden:false};
const window={addEventListener:noop,devicePixelRatio:1,innerWidth:900,innerHeight:600};

const names=['document','window','localStorage','innerWidth','innerHeight','devicePixelRatio','matchMedia','performance','Image','requestAnimationFrame','cancelAnimationFrame','setTimeout','clearTimeout','navigator','location','Math','URLSearchParams'];
const harness=`
return {version:BUILD_VERSION,config:sandbox101,launch:()=>{startRun();return {wave,map:route[sector],chassis:p.m.id,loadout:p.weapons.map(w=>w.id),research:{...meta.perks},queue:spawnQueue.map(g=>[g.id,g.size,g.special,g.formation]),objective:objective?.kind??null,report:runReport87,props:props.map(o=>[o.x,o.y,o.type])}},finishTest:()=>{cleared=2;earned=9;save();finish(false);return {cores:meta.cores,best:meta.best}}};
`;
let n=0;const ok=(x,msg)=>{n++;if(!x)throw Error('sandbox '+msg)};
function boot(search){
 document.title=title;let reads=0,writes=0;
 const store={getItem:k=>{if(k==='ironfall.v1')reads++;return k==='ironfall.v1'?JSON.stringify({cores:999,best:12,perks:{power:3}}):null},setItem:k=>{if(k==='ironfall.v1')writes++}};
 const math=Object.create(Math);let seed=1;math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const vals=[document,window,store,900,600,1,()=>({matches:false,addEventListener:noop}),{now:()=>0},class{complete=false;naturalWidth=0;naturalHeight=0;addEventListener(){} decode(){return Promise.resolve()}},noop,noop,noop,noop,{}, {search},math,URLSearchParams];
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
console.log('Build identity and combat sandbox:',n,'assertions passed');
