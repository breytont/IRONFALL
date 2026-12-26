// node tests/continuous-operations.cjs • real fixed-step loop, mock canvas and DOM.
// Time skips and a lethal test hit exercise gates independently of pilot skill.
const fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const script=[...source.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1].replace('menu();requestAnimationFrame(loop);','');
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
const vals=[document,window,{getItem:()=>null,setItem:(key)=>{if(key==='ironfall.v1')profileWrites++}},900,600,1,()=>({matches:false,addEventListener:noop}),{now:()=>0},class{complete=false;naturalWidth=0;naturalHeight=0;addEventListener(){} decode(){return Promise.resolve()}},noop,noop,noop,noop,{}, {search:'?mode=continuous'},math,URLSearchParams,config,x=>{seed=x}];
const modules=['progression/requisitions','campaign/continuous','ui/operations']
 .map(file=>fs.readFileSync(path.join(__dirname,'../src/'+file+'.js'),'utf8'));
const harness=`
$('op-start').onclick();const step=(count)=>{for(let i=0;i<count&&state==='play';i++){camera.x=clamp(p.x-vw/scale/2,0,Math.max(0,W-vw/scale));camera.y=clamp(p.y-vh/scale/2,0,Math.max(0,H-vh/scale));update(1/60)}};
const r=continuous,check=(ok,msg)=>{if(!ok)throw Error(msg)};
step(130);
check(state==='play'&&intermission===-1&&spawnQueue.length===0,'deployment');
scrap=Requisitions.cost(1)+7;step(1);
check(scrap===7&&state==='requisition'&&r.cards.length===3,'overflow');
const stale=r.cards[0];r.reroll();r.choose(stale);
check(r.rerolls===1&&state==='requisition','stale');
r.ban(r.cards[1]);check(r.banned&&r.cards.every(c=>c.id!==r.banned),'exclusion');
r.choose(r.cards[2]);check(state==='play'&&p.weapons.length===2,'mount');
pause();check(state==='pause','pause');pause();
p.inv=10000;elapsed=111;step(370);check(objective?.phase==='active','uplink');
p.x=objective.x;p.y=objective.y;
for(let i=0;i<550;i++){if(state==='requisition')r.choose(r.cards[0]);step(1)}
check(r.secured&&r.pods.length===1,'secured');
step(165);
if(r.cards)r.choose(r.cards[0]);
p.x=r.pods[0].x;p.y=r.pods[0].y;step(2);
check(r.bonus&&r.cards.every(c=>c.tier>=2),'bonus');r.choose(r.cards[2]);
elapsed=541;step(10);check(r.commander?.hp>0,'boss');draw();
hitEnemy(r.commander,1e6,1);
for(let i=0;i<300;i++){if(r.cards)r.choose(r.cards[0]);step(1)}
check(r.exit,'exit');p.x=r.exit.x;p.y=r.exit.y;for(let i=0;i<190;i++){if(r.cards)r.choose(r.cards[0]);step(1)}
check(state==='end'&&r.progress>=3,'win '+state);
$('op-again').onclick();$('op-start').onclick();
check(continuous!==r&&continuous.level===1&&scrap===0&&state==='play','replay');
step(170);
playerDamage(1e6,1);
for(let i=0;i<300&&state==='dying';i++)updateDeath(1/60);
check(state==='end','loss');
return 'Continuous operations smoke passed';
`;
console.log(new Function(...names,[script,...modules,harness].join('\n'))(...vals));
if(profileWrites)throw Error('Unexpected campaign save');
