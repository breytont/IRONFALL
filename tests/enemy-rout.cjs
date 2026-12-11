// node tests/enemy-rout.cjs — actual source geometry, no browser.
const fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'),lines=html.split('\n');
function extract(n){const i=lines.findIndex(l=>l.startsWith('function '+n+'('));if(i<0)throw Error(n);if(lines[i].endsWith('}'))return lines[i];let j=i+1;while(lines[j]!=='}'&&j<lines.length)j++;return lines.slice(i,j+1).join('\n')}
const geom=['structureLocal','structureContact','lineHit','parkedContact','parkedLineHit','buildCollisionGrid','queryCollisionGrid','ingressPorts'].map(extract).join('\n');
const nav=html.slice(html.indexOf('// v0.11.61: shared infantry navigation'),html.indexOf('function groundMove('));
const rout=html.slice(html.indexOf('// v0.11.96: permanent morale rout'),html.indexOf('function specialAI('));
const mock=`const W=2400,H=1800,COLLISION_CELL=128,STRUCTURE_DIRS=[[0,-1],[1,0],[0,1],[-1,0]],clamp=(n,a,b)=>Math.max(a,Math.min(b,n));let props=[],p=null,elapsed=0,enemies=[],route=['forest'],sector=0,battlefieldRoads=[];const isParkedVehicle=o=>o.detail==='parked',parkedBounds=o=>({left:-o.w/2,right:o.w/2,top:-o.h/2,bottom:o.h/2}),parkedExtent=o=>Math.hypot(o.w/2,o.h/2);let grid;const getPropCollisionGrid=()=>grid;const nearbyMovementEnemies=()=>enemies;`;
const scenario=`let count=0;const results=[];function check(v,m){count++;if(!v)throw Error(m)}
function block(x,y,sz,a=0){return {x,y,sz,a,r:sz*.707,type:'building',structure:{},structureExtent:sz/2*(Math.abs(Math.cos(a))+Math.abs(Math.sin(a)))}}
function setup(items,map='forest'){props=items;grid=buildCollisionGrid(props);elapsed=0;routed96=0;routPlanTick96=-Infinity;enemies=[];route=[map]}
function soldier(x,y,uid=1){let e={x,y,r:9,uid,flank:uid%2?1:-1,hp:25,id:'inf',action:2};beginRout96(e);return e}
function tick(e,dt,speed=100){elapsed+=dt;stepRout96(e,dt,speed);if(e.hp>0){check(!routOutside96(e),'live completely beyond boundary');check(!props.some(o=>infNavContact(o,e.x,e.y,e.r)),'route penetrated prop')}}
function run(name,items,x,y,dt=1/60,map='forest'){setup(items,map);const e=soldier(x,y);for(let i=0;i<Math.ceil(60/dt)&&e.hp>0;i++)tick(e,dt);check(e.routed&&routed96===1&&routOutside96(e),name+' failed exit '+JSON.stringify(e));check(e.flee===true&&e.action===0,'rout state changed');stepRout96(e,dt,100);check(routed96===1,'double count');results.push({name,seconds:Math.round(elapsed*10)/10,exit:[Math.round(e.x),Math.round(e.y)]});return e}
for(const dt of [1/30,1/60,1/120]){run('west clear '+dt,[],600,900,dt);run('east clear '+dt,[],2100,900,dt);run('north clear '+dt,[],1200,200,dt);run('south clear '+dt,[],1200,1500,dt)}
run('blocked near edge',[block(80,500,130)],180,500);
const cross=s=>[block(1100,900,s),block(1300,900,s),block(1200,800,s),block(1200,1000,s)];
run('all cardinal rays blocked but diagonal exits open',cross(70),1200,900);
run('rotated prop',[block(200,600,180,.6)],340,600);
run('parked car',[{x:80,y:500,r:35,w:60,h:30,a:.7,type:'crate',detail:'parked'}],160,500);
const coast=run('coast avoids sea exit',[],2050,900,1/60,'coast');check(coast.x<=2400-184,'sea exit');
setup([]);let e=soldier(1200,900);for(let i=0;i<15*60;i++)tick(e,1/60,10);check(e.hp===25&&routed96===0,'timer despawn');e.hp=0;stepRout96(e,1/60,100);check(routed96===0,'killed unit counted as routed');
setup([]);e=soldier(9,500);tick(e,1/60);check(e.hp===25,'removed on inner edge');while(e.hp>0)tick(e,1/60);check(e.x+e.r<0,'not fully exited');
setup([]);e=soldier(180,500);e.ingress={x:180,y:500};tick(e,1/60);check(e.x===180&&e.hp===25,'ingress moved by rout');e.ingress=null;
setup([]);e=soldier(100,500);tick(e,1/60);props.push(block(45,500,30));grid=buildCollisionGrid(props);for(let i=0;i<60*30&&e.hp>0;i++)tick(e,1/60);check(e.routed,'replan after obstacle change');
setup(cross(120));e=soldier(1200,900);for(let i=0;i<15*60;i++)tick(e,1/60);check(e.hp===25&&routed96===0,'sealed pocket vanished');props[2].dead=true;for(let i=0;i<30*60&&e.hp>0;i++)tick(e,1/60);check(e.routed,'sealed pocket did not recover after opening');
setup([]);enemies=Array.from({length:20},(_,i)=>soldier(100+Math.floor(i/5)*23,700+i%5*23,i+1));for(let i=0;i<1200&&routed96<20;i++){elapsed+=1/60;for(const unit of enemies)stepRout96(unit,1/60,100)}check(routed96===20,'group failed to exit');
return {count,results};`;
const result=new Function(mock+'\n'+geom+'\n'+nav+'\n'+rout+'\n'+scenario)();
for(const pattern of ["beginRout96(members[i])","if(e.flee){stepRout96(e,dt,spd*1.5);return true}","!spawnQueue.length&&!enemies.length&&!dying.length&&!strikes.length&&!bullets.some(b=>b.enemy&&b.life>0)","maxHull:p.maxhp,kills,routed:routed96","if(!e.ingress&&!e.flee)"])if(!html.includes(pattern))throw Error('integration '+pattern);
if(html.includes('e.flee-=dt'))throw Error('timer still active');
console.log(JSON.stringify(result,null,2));
