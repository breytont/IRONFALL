// Run: node tests/infantry-tactics.cjs. Extract actual runtime helpers from index.html.
const fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'),lines=html.split('\n');
function extract(n){const i=lines.findIndex(l=>l.startsWith('function '+n+'('));if(i<0)throw Error(n);if(lines[i].endsWith('}'))return lines[i];let j=i+1;while(lines[j]!=='}'&&j<lines.length)j++;return lines.slice(i,j+1).join('\n')}
const geom=['structureLocal','structureContact','structureLineHit','lineHit','parkedContact','parkedLineHit','buildCollisionGrid','queryCollisionGrid'].map(extract).join('\n');
const helpers=html.slice(html.indexOf('// v0.11.61: shared infantry navigation'),html.indexOf('function groundMove('));
const env=`const W=2400,H=1800,COLLISION_CELL=128,STRUCTURE_DIRS=[[0,-1],[1,0],[0,1],[-1,0]],clamp=(n,a,b)=>Math.max(a,Math.min(b,n));let props=[],p,elapsed=0,enemies=[];const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),dispersalRadius=()=>70+p.r*1.7;const isParkedVehicle=o=>o.detail==='parked',parkedBounds=o=>({left:-o.w/2,right:o.w/2,top:-o.h/2,bottom:o.h/2}),parkedExtent=o=>Math.hypot(o.w/2,o.h/2);let grid;const getPropCollisionGrid=()=>grid;const nearbyMovementEnemies=()=>enemies;`;
const cases=`
let count=0;function check(v,m){count++;if(!v)throw Error(m)}
function setup(items=[]){props=items;grid=buildCollisionGrid(items);p={x:500,y:500,r:20};elapsed=0;enemies=[];infTacTick=-Infinity;infNavTick=-Infinity}
function unit(x,y,id='inf',uid=1){return {x,y,r:9,id,uid,hp:25,maxhp:25,cd:1.3,flank:uid%2?1:-1}}
function block(x,y,sz,a=0){return {x,y,sz,a,r:sz*.707,type:'building',structure:{},structureExtent:sz/2*(Math.abs(Math.cos(a))+Math.abs(Math.sin(a)))}}
const rifle={range:150},rocket={range:350},radio={range:930};
function order(e,b){return infTacOrder(e,b,dist(e,p),angle(e,p))}
function tick(e,b){elapsed+=1/60;const q=order(e,b);let dx=0,dy=0;if(q){const d=dist(e,q),v=Math.min(95/60,d)/Math.max(.0001,d);dx=(q.x-e.x)*v;dy=(q.y-e.y)*v}infNavStep(e,e.x,e.y,dx,dy,1/60,.85,.32)}
setup([block(570,500,36,.5)]);let e=unit(625,500);check(!infTacLOS(e,p),'rotated building blocks fire');check(!infTacCanFire(e),'blocked fire');props[0].dead=true;check(infTacLOS(e,p),'destroyed cover opens ray');check(!infTacCanFire(e),'blocked retry throttled');elapsed=.4;check(infTacCanFire(e),'fire resumes');
setup([{x:570,y:500,r:50,type:'bush'}]);check(infTacLOS(unit(625,500),p),'bush not enemy bullet cover');
setup([{x:570,y:500,r:35,w:60,h:30,a:.65,type:'crate',detail:'parked'}]);check(!infTacLOS(unit(625,500),p),'parked car blocks fire');
setup([block(570,500,36)]);e=unit(625,500);let q=order(e,rifle);check(e.tac62.mode==='reposition','blocked rifle repositions');check(q&&infTacLOS(q,p),'reposition seeks clear shot');check(infNavPoint(q.x,q.y,e.r,props),'reposition point valid');for(let i=0;i<150;i++){tick(e,rifle);check(infNavPoint(e.x,e.y,e.r,props),'movement collision')}check(infTacLOS(e,p),'rifle reaches firing lane');
setup();e=unit(625,500);order(e,rifle);elapsed=4;q=order(e,rifle);check(e.tac62.mode==='flank'&&q&&Math.abs(q.y-e.y)>20,'flank is lateral');const target=q;elapsed+=.4;check(order(e,rifle)===target,'flank persists between decisions');
setup();e=unit(545,500);q=order(e,rifle);check(e.tac62.mode==='retreat'&&dist(q,p)>dist(e,p),'close rifle disengages');
setup();e=unit(625,500);e.hp=8;q=order(e,rifle);check(e.tac62.mode==='retreat'&&q.x>e.x,'wounded rifle retreat');elapsed=3;order(e,rifle);check(e.tac62.retreated&&e.tac62.retreatUntil<elapsed&&e.tac62.mode!=='retreat','retreat time bounded');
setup();e=unit(635,500,'leader');check(order(e,rifle)===null,'leader holds farther back');e=unit(635,500,'inf',2);check(order(e,rifle)===p,'rifle advances closer than leader');
setup();e=unit(790,500,'rocketInf');check(order(e,rocket)===null,'rocket holds stand-off');
setup([block(940,500,70,.6)]);e=unit(1020,500,'radio');q=infTacChoose(e,'cover',radio.range,radio.range*.39);check(q&&!infTacLOS(q,p),'radio candidate concealed');check(infNavPoint(q.x,q.y,e.r,props),'radio cover point clear');order(e,radio);check(e.coverTarget&&e.coverTarget.cover===props[0],'radio tracks cover source');props[0].dead=true;elapsed=.01;order(e,radio);check(!e.coverTarget,'destroyed cover invalidated');
setup();for(let i=0;i<20;i++)order(unit(625,500,'inf',i+1),rifle);check(infTacPlans===INF_TAC_BUDGET,'decision budget');elapsed=.02;order(unit(625,500,'inf',21),rifle);check(infTacPlans===1,'budget resets each simulation step');
// v0.11.123: stable engagement bands, immediate danger response, aim and paired shots.
setup();let close=unit(625,500,'inf',3),stand=unit(625,500,'inf',4),flank=unit(625,500,'inf',5);
for(const u of [close,stand,flank]){u.a=Math.PI;u.cd=1.2;rifleOrder123(u,rifle,dist(u,p),angle(u,p))}
check(close.tac62.flankAt<stand.tac62.flankAt&&flank.tac62.flankAt<close.tac62.flankAt,'stable flank cadence');
close.x=635;stand.x=635;check(rifleOrder123(close,rifle,135,Math.PI)===p,'advance profile closes');check(rifleOrder123(stand,rifle,135,Math.PI)===null,'hold profile stands off');
close.cd=.1;check(rifleOrder123(close,rifle,135,Math.PI)===null,'pause for clear shot');
close.tac62.mode='flank';close.tac62.target={x:630,y:555};close.tac62.next=100;p.x=580;
let evade=rifleOrder123(close,rifle,55,Math.PI);check(dist(evade,p)>55,'immediate escape overrides cached flank');
check(rifleAimReady123(close),'facing player');close.a=0;check(!rifleAimReady123(close),'no backward shot');check(rifleAimReady123({id:'tank'}),'vehicle aim unchanged');
for(const dt of [1/30,1/60,1/120]){
 setup();let u=unit(650,500,'inf',6);u.a=Math.PI;let shots=0,last=-Infinity,short=0,long=0;u.cd=0;
 for(let t=0;t<33;t+=dt){u.cd-=dt;if(u.cd<=1e-8){if(shots){let gap=t-last;if(gap<.3)short++;else long++}last=t;shots++;u.cd+=rifleReload123(u,1.65)}}
 check(shots>=20&&shots<=22,'paired rate at '+dt);check(short>=9&&long>=9,'paired cadence at '+dt);
}
for(const rate of [.12,.7,1.65,2.2]){let u={id:'inf'};let a=rifleReload123(u,rate),b=rifleReload123(u,rate);check(a>0&&b>0&&Math.abs(a+b-2*rate)<1e-9,'mean reload preserved')}
check(rifleReload123({id:'rocketInf'},1.9)===1.9,'specialist reload unchanged');
return {assertions:count,scenarios:17};`;
console.log(JSON.stringify(new Function(env+'\n'+geom+'\n'+helpers+'\n'+cases)(),null,2));

// v0.11.124: actual rocket specialist state machine, projectile, and warning rendering.
const rocketSource=['rocketInfAI124','enemyShot','drawInfantryCue','updateBullets','rocketTrail80'].map(extract).join('\n');
const rocketCases=`
let count=0;function ck(v,m){count++;if(!v)throw Error(m)}
let p={x:0,y:0,r:20},elapsed=0,bullets=[],moves=[],cues=[],wave=1,LOS=true,plan=true,enemies=[],playerExploded=false;
const W=2400,H=1800,ENEMIES={rocketInf:{damage:24,range:350,rate:5}},PENETRATION={rocketInf:.65},dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),dispersalRadius=()=>104;
const vehicleTurret98=()=>false,burst=()=>{},infTacCanFire=()=>LOS,infTacSlot=()=>plan,infTacChoose=()=>({x:280,y:120}),infTacOrder=e=>dist(e,p)>301?p:null,cue73=(...a)=>cues.push(a),groundMove=(e,a,s,dt)=>{moves.push(a);e.x+=Math.cos(a)*s*dt;e.y+=Math.sin(a)*s*dt};
const getPropCollisionGrid=()=>null,queryCollisionGrid=()=>[],lineHit=()=>Infinity,sampleMissileTrail109=()=>{};
function unit(){return {id:'rocketInf',uid:1,x:300,y:0,r:10,a:Math.PI,flank:1,cd:0,action:0}}
let b=ENEMIES.rocketInf;
function tick(e,dt){elapsed+=dt;e.cd-=dt;rocketInfAI124(e,dt,b,dist(e,p),angle(e,p),81)}
for(const dt of [1/30,1/60,1/120]){
 let e=unit();p.x=0;p.y=0;bullets=[];moves=[];cues=[];LOS=true;tick(e,dt);ck(e.action===1.25&&cues.length===1,'windup and cue');const lock=e.lockAngle;p.y=50;
 for(let i=0;i<Math.ceil(1.25/dt)+1&&!bullets.length;i++)tick(e,dt);
 ck(bullets.length===1,'one shot');let r=bullets[0];ck(r.a===lock,'fixed heading');ck(r.rocketTrail.length===1&&r.rocketTrailClock===0,'trail seeded');ck(r.speed===300&&r.life===2.1&&r.enemyBlast===48&&r.pen===.65&&r.dmg===24*1.055,'unchanged rocket stats');ck(r.rocketHeading===undefined,'no weave or homing');ck(e.cd===5,'reload unchanged');tick(e,dt);ck(moves.length>0&&e.y>0,'relocation');
 r.y=r.py=500;r.rocketTrail=[{x:r.x,y:r.y}];const startX=r.x;
 for(let t=0;t<.42;t+=dt)updateBullets(dt);
 ck(bullets.length===1&&r.x<startX&&r.rocketTrail.length===5,'moving bounded trail');
 ck(r.rocketTrail.every(q=>q.x>=r.x),'exhaust behind projectile');
 let rendered=0;const c={save(){},restore(){},beginPath(){},moveTo(){},lineTo(){rendered++},stroke(){}};
 rocketTrail80(c,r);ck(rendered===5,'trail rendered');
 e=unit();p.x=0;p.y=0;bullets=[];tick(e,dt);p.x=245;tick(e,dt);ck(e.action===0&&e.cd>=.8&&bullets.length===0&&e.x>300,'close threat aborts windup');
 e=unit();p.x=0;LOS=false;tick(e,dt);ck(!e.action,'blocked shot');LOS=true;e.a=0;tick(e,dt);ck(!e.action,'aim gating');
}
let called=0;drawInfantryCue(new Proxy({},{get(){called++;throw Error('rocket cue drew')}}),'rocketInf',0,true,10,0);ck(called===0,'no rocket warning draw');
return count;
`;
if(html.includes('lineTo(ENEMIES.rocketInf.range'))throw Error('legacy rocket warning line remains');
console.log(JSON.stringify({rocketAssertions:new Function(rocketSource+'\n'+rocketCases)()},null,2));

const leaderSource125=["squadRoster125","leaderOrder125","squadPosition","squadOffset","rifleAimReady123","updateSquads"].map(extract).join('\n');
const leaderCases125="\nconst W=2400,H=1800,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),dispersalRadius=()=>104,turnToward=(a,b)=>b;\nlet p={x:500,y:500},enemies=[],squads=[],mode='advance',override=null;\nfunction infTacOrder(e,b,d){e.tac62={mode};return override||(d>136?p:null)}\nlet checks=0;function ck(v,m){checks++;if(!v)throw Error(m)}\nconst b={range:150},sq={broken:false,heading:0},front={id:'inf',x:640,y:500,hp:25,squad:sq},e={id:'leader',x:688,y:516,r:10,hp:34,flank:1,a:Math.PI,squad:sq};sq.commander=e;sq.lead=front;\nfunction order(){return leaderOrder125(e,b,dist(e,p),angle(e,p))}\nck(squadRoster125('squadRifle').join(',')==='inf,inf,inf,inf,leader','rifle roster');\nck(squadRoster125('squadRocket').join(',')==='inf,rocketInf,inf,inf,leader','rocket roster');\nck(!squadRoster125('leader'),'individual leader remains individual');\ne.y=484;ck(order()===null,'holds behind rifle screen');\ne.x=780;let q=order();ck(q&&q.x>front.x&&q.x<e.x,'follows own screen');\np.x=710;q=order();ck(q.x>e.x,'immediate close-threat withdrawal');\np.x=500;mode='cover';override={x:800,y:700};ck(order()===override,'cover precedence');\nmode='advance';override=null;front.hp=0;ck(order()===p,'no dead anchor');\nfront.hp=25;front.squad={};ck(order()===p,'no foreign squad anchor');\nfront.squad=sq;sq.broken=true;sq.mortar=front;enemies=[e,front];squads=[sq];e.formation={x:1,y:1};front.formation={x:1,y:1};updateSquads(1/60);ck(e.formation===null&&front.formation===null&&sq.lead===null&&sq.mortar===null,'broken squad disperses');\nck(order()===p,'no broken squad anchor');e.a=0;ck(!rifleAimReady123(e),'leader aim gate');e.a=Math.PI;ck(rifleAimReady123(e),'leader aligned shot');\nreturn checks;\n";
console.log(JSON.stringify({leaderAssertions:new Function(leaderSource125+'\n'+leaderCases125)()}));
