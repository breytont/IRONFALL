// Run: node tests/vehicle-tactics.cjs. Runtime decision functions and specialist state transitions.
const fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'),lines=html.split('\n');
function extract(n){const i=lines.findIndex(l=>l.startsWith('function '+n+'('));if(i<0)throw Error(n);if(lines[i].endsWith('}'))return lines[i];let j=i+1;while(lines[j]!=='}'&&j<lines.length)j++;return lines.slice(i,j+1).join('\n')}
const geom=['structureLocal','structureContact','structureLineHit','lineHit','parkedContact','parkedLineHit','buildCollisionGrid','queryCollisionGrid'].map(extract).join('\n');
const helpers=html.slice(html.indexOf('// v0.11.61: shared infantry navigation'),html.indexOf('function groundMove('));
const env=`const W=2400,H=1800,COLLISION_CELL=128,STRUCTURE_DIRS=[[0,-1],[1,0],[0,1],[-1,0]],clamp=(n,a,b)=>Math.max(a,Math.min(b,n));let props=[],p,elapsed=0,enemies=[],wave=3,shots=[],spawns=[],bullets=[];const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),rand=(a,b)=>(a+b)/2,turnToward=(a,b,s)=>a+clamp(Math.atan2(Math.sin(b-a),Math.cos(b-a)),-s,s);const isParkedVehicle=o=>o.detail==='parked',parkedBounds=o=>({left:-o.w/2,right:o.w/2,top:-o.h/2,bottom:o.h/2}),parkedExtent=o=>Math.hypot(o.w/2,o.h/2);let grid;function hitProp(o,d){o.hp=(o.hp??100)-d;if(o.hp<=0)o.dead=true}const getPropCollisionGrid=()=>grid;const nearbyMovementEnemies=()=>enemies;const ENEMIES={inf:{r:9},light:{range:240,speed:125},tank:{range:310,speed:51},mech:{range:340,speed:83},boss:{range:390,speed:56},apc:{range:245,speed:116,rate:1.8},vtol:{range:390,speed:155,rate:.24}};function groundMove(e,h,v,dt){e.x+=Math.cos(h)*v*dt;e.y+=Math.sin(h)*v*dt;e.body=h}function cue73(){}function enemyShot(e,a){shots.push({t:elapsed,id:e.id})}function newSquad(){return {}}function squadPosition(e,h,b,s){return {x:e.x-Math.cos(h)*b,y:e.y-Math.sin(h)*b}}function spawn(id,q,sq,i){const e={id,...q};spawns.push(e);return e}`;
const cases=`
let count=0;function check(v,m){count++;if(!v)throw Error(m)}
function setup(items=[]){props=items;grid=buildCollisionGrid(items);p={x:800,y:700,r:20};elapsed=0;enemies=[];shots=[];spawns=[];bullets=[];vehTacTick=-Infinity;infTacTick=-Infinity}
function unit(id,x,y,uid=1){return {id,x,y,r:({light:16,tank:25,mech:29,boss:47,apc:21,vtol:24})[id],uid,flank:1,a:0,body:0,aggression:1,age:0,cd:0,phase:0,action:0,flash:0,hp:100}}
function block(x,y,sz,a=0){return {x,y,sz,a,r:sz*.707,type:'building',structure:{},structureExtent:sz/2*(Math.abs(Math.cos(a))+Math.abs(Math.sin(a)))}}
function order(e){return vehOrder(e,ENEMIES[e.id],dist(e,p),angle(e,p),1/60)}
function step(e){elapsed+=1/60;specialAI(e,1/60)}
setup();let e=unit('light',600,700);let q=order(e);check(q.mode==='pass'&&Math.abs(Math.sin(q.h))>.7,'light attack pass');elapsed=2.5;q=order(e);check(q.mode==='break'&&Math.cos(q.h)<0,'light disengages');elapsed=4;q=order(e);check(q.mode==='approach','light resumes attack');
setup();e=unit('tank',550,700);q=order(e);check(q.mode==='hold'&&q.v===0,'tank holds clear firing lane');e.x=710;elapsed=1;q=order(e);check(q.mode==='reverse'&&q.reverse&&Math.cos(q.h)<-.8,'tank reverses');check(Math.abs(Math.sin(vehHull(e,q,1,Math.PI,0,1/60)))<.001,'reverse preserves front armor');check(vehHull({...e,body:1},q,0,0,0,1/60)===1,'blocked or stationary hull retains facing');
setup([block(670,700,80,.3)]);e=unit('tank',550,700);q=order(e);check(q.mode==='shift','tank moves when fire blocked');check(!vehLane(e,0,120),'blocked hull lane');setup([block(650,700,44)]);e=unit('light',590,700);let h=vehSteer(e,0,'approach');check(Math.abs(h)>.1&&vehLane(e,h,70),'local avoidance steers clear');
setup();e=unit('mech',550,700,1);order(e);elapsed=5;q=order(e);check(q.mode!=='dash','no periodic dash without projectiles');
bullets=[{x:350,y:700,a:0,speed:400,life:1,r:3}];elapsed=5.3;q=order(e);check(q.mode!=='dash'&&e.veh63.react133,'observed projectile has delayed reaction');elapsed=5.45;q=order(e);check(q.mode==='dash'&&q.v>2,'reactive lateral dash');const dash=q.h,ready=e.veh63.dashReady;elapsed+=.2;check(order(e).h===dash,'dash heading committed');elapsed+=.3;check(order(e).mode==='recover','dash recovers');elapsed+=1;check(order(e).mode!=='dash'&&elapsed<ready,'dash cooldown');
setup([block(550,790,100),block(550,610,100)]);e=unit('mech',550,700,1);order(e);bullets=[{x:350,y:700,a:0,speed:400,life:1,r:3}];elapsed=5;order(e);elapsed=5.2;q=order(e);check(q.mode!=='dash','blocked dash falls back');
for(const uid of [0,1,2,3]){setup();e=unit('mech',550,700,uid);q=order(e);check(e.veh63.pilot133.name===['aggressive','evasive','methodical','defensive'][uid],'stable pilot');const profile=e.veh63.pilot133;elapsed=2;order(e);check(e.veh63.pilot133===profile,'pilot retained')}
setup();e=unit('mech',550,700,0);check(order(e).mode==='approach','aggressive closes');setup();e=unit('mech',550,700,3);p.x=760;check(order(e).mode==='evade','defensive withdraws');setup();e=unit('mech',550,700,2);check(order(e).mode==='hold','methodical firing position');
for(const b of [{enemy:true},{air:true},{a:Math.PI},{life:.1},{y:900},{x:535}])check(!mechThreat133(e,[{x:350,y:700,a:0,speed:400,life:1,r:3,...b}],0),'nonthreat ignored');
const many=Array.from({length:70},()=>({enemy:true}));many[67]={x:350,y:700,a:0,speed:400,life:1};check(!mechThreat133(e,many,0)&&mechThreat133(e,many,64),'bounded rotating sample');
setup();e=unit('boss',490,700);q=order(e);check(q.mode==='siege'&&q.v===0,'boss siege stance');elapsed=3;q=order(e);check(q.mode==='shift'&&q.v>0,'boss changes firing position');elapsed=5;e.x=700;q=order(e);check(q.mode==='press','boss close pressure');
setup();e=unit('apc',400,700);e.passengers=5;let q2=apcOrder(e,ENEMIES.apc,330,0);check(q2.deploy,'APC clear rear deployment');setup([block(345,700,48)]);e=unit('apc',400,700);e.passengers=5;q2=apcOrder(e,ENEMIES.apc,400,0);check(!q2.deploy,'APC seeks exit when blocked');e.age=5.7;check(!apcOrder(e,ENEMIES.apc,400,0).deploy,'APC never forces blocked exit');
setup();e=unit('apc',475,700);e.passengers=5;e.maxhp=100;for(let i=0;i<120;i++)step(e);check(spawns.length===5&&e.passengers===0&&e.phase===2,'all APC passengers unloaded');check(spawns[4].id==='leader'&&spawns[2].id==='rocketInf','original squad composition');q2=apcOrder(e,ENEMIES.apc,dist(e,p),angle(e,p));check(q2.v===.75,'APC withdrawal');
setup();e=unit('vtol',500,700);step(e);check(e.phase===1&&e.action===.8,'VTOL warning');for(let i=0;i<47;i++)step(e);check(e.phase===1&&shots.length===0,'no fire before warning');for(let i=0;i<100;i++)step(e);check(e.phase===3&&shots.length>=5,'VTOL volley then break');const n=shots.length,side=e.air63.side;for(let i=0;i<45;i++)step(e);check(shots.length===n,'no fire during break');check(side===-1,'next VTOL pass flips side');for(let i=0;i<75;i++)step(e);check(e.phase===0,'VTOL returns to approach');
setup();for(let i=0;i<20;i++)vehSteer(unit('light',500,700,i+1),0,'pass');check(vehTacChecks===VEH_TAC_BUDGET,'probe budget capped');elapsed=.1;vehSteer(unit('light',500,700,25),0,'pass');check(vehTacChecks===1,'probe budget resets');

for(const hz of [30,60,120]){
 const dt=1/hz;
 setup();p={x:1200,y:900,r:20};e=unit('tank',950,900,1);e.body=1.2;e.a=0;enemies=[e];
 for(let i=0;i<hz*4;i++){elapsed+=dt;const q=order(e);tankMove121(e,q,51,dt);check(q.mode==='hold'&&e.body===1.2&&e.x===950&&e.y===900,'positional hull remains still');}
 p.x=1030;for(let i=0;i<hz*2;i++){elapsed+=dt;tankMove121(e,order(e),51,dt)}check(dist(e,p)>80,'close tank withdraws');
 setup();p={x:1200,y:900,r:20};e=unit('tank',950,900,3);enemies=[e];let total=0,turned=0;
 for(let i=0;i<hz*10;i++){elapsed+=dt;const x=e.x,y=e.y,body=e.body,aim=e.a;const q=order(e);tankMove121(e,q,51,dt);const d=Math.hypot(e.x-x,e.y-y);total+=d;turned+=Math.abs(e.body-body);check(Math.abs(e.body-body)<=1.45*dt+1e-7&&e.a===aim,'bounded independent yaw');if(d>1e-7)check(Math.abs(Math.sin(Math.atan2(e.y-y,e.x-x)-(body+e.body)*.5))<1e-6,'no lateral sliding')}
 check(total>260&&turned>1&&dist(e,p)<340,'maneuver tank circles within engagement');
 setup();p={x:1200,y:900,r:20};e=unit('tank',1000,900,2);enemies=[e];let x=e.x;
 for(let i=0;i<hz;i++){elapsed+=dt;const q=order(e);check(q.mode==='reverse'&&q.reverse,'defensive tank backs away');tankMove121(e,q,51,dt);check(Math.abs(e.body)<1e-8,'reverse retains heading')}
 check(e.x<x-15,'reverse moves away');
 setup([block(1020,900,50)]);p={x:1500,y:900,r:20};e=unit('tank',950,900,1);enemies=[e];
 for(let i=0;i<hz*6;i++){elapsed+=dt;tankMove121(e,order(e),51,dt);check(!infNavContact(props[0],e.x,e.y,e.r-.05),'tank avoids solid cover')}
 setup();p={x:1500,y:900,r:20};e=unit('tank',950,900,1);let o=unit('tank',1010,900,2);enemies=[e,o];
 for(let i=0;i<hz*5;i++){elapsed+=dt;tankMove121(e,order(e),51,dt);check(dist(e,o)>=vehSpaceGap97(e,o)-1e-6,'tank spacing')}
}

for(const hz of [30,60,120]){
 const dt=1/hz,b={...ENEMIES.tank,...HEAVY_TANK122};
 setup();p={x:1200,y:900,r:20};e=unit('tank',900,900,1);e.heavyTank122=true;e.r=34;e.body=.9;enemies=[e];
 for(let i=0;i<hz*3;i++){elapsed+=dt;const q=vehOrder(e,b,dist(e,p),angle(e,p),dt);tankMove121(e,q,b.speed,dt);check(q.mode==='hold'&&e.body===.9&&e.x===900,'heavy holds hull while turret independent')}
 setup();p={x:1200,y:900,r:20};e=unit('tank',1100,900,2);e.heavyTank122=true;e.r=34;enemies=[e];const start=e.x;
 for(let i=0;i<hz*2;i++){elapsed+=dt;const q=vehOrder(e,b,dist(e,p),angle(e,p),dt);tankMove121(e,q,b.speed,dt);check(q.mode==='reverse'&&q.reverse&&Math.abs(e.body)<1e-8,'heavy reverses front-first')}
 check(e.x<start-20,'heavy retreats at close range');
 setup();p={x:1500,y:900,r:20};e=unit('tank',900,900,1);e.heavyTank122=true;e.r=34;e.body=-1;enemies=[e];
 for(let i=0;i<hz*4;i++){elapsed+=dt;const old=e.body,q=vehOrder(e,b,dist(e,p),angle(e,p),dt);tankMove121(e,q,b.speed,dt);check(Math.abs(e.body-old)<=b.yaw*dt+1e-8&&Math.abs(e.tankVelocity121||0)<=b.speed+1e-8,'heavy bounded drive')}
 check(e.x>950,'heavy advances');
 setup([block(980,900,50)]);p={x:1500,y:900,r:20};e=unit('tank',900,900,1);e.heavyTank122=true;e.r=34;enemies=[e];
 for(let i=0;i<hz*5;i++){elapsed+=dt;tankMove121(e,vehOrder(e,b,dist(e,p),angle(e,p),dt),b.speed,dt);check(!infNavContact(props[0],e.x,e.y,e.r-.05),'heavy avoids solid cover')}
}
return {assertions:count};`;
console.log(JSON.stringify(new Function(html.match(/^function heavyMech135\(e\).*$/m)[0]+'\n'+env+'\n'+geom+'\n'+helpers+'\n'+extract('specialAI')+'\n'+cases)(),null,2));
