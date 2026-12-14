// Run: node tests/wheeled-steering.cjs; actual source-isolated recon arc regression.
const fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'),lines=html.split('\n');
function extract(n){let i=lines.findIndex(l=>l.startsWith('function '+n+'(')||l.startsWith('function* '+n+'('));if(i<0)throw Error(n);if(lines[i].endsWith('}'))return lines[i];let j=i+1;while(lines[j]!=='}'&&j<lines.length)j++;return lines.slice(i,j+1).join('\n')}
const geometry=['structureLocal','structureContact','structureLineHit','lineHit','parkedContact','parkedLineHit','buildCollisionGrid','queryCollisionGrid','infNavSolid','infNavContact','infNavPoint','infNavRectHit','infNavClear'].map(extract).join('\n');
const spatial=html.slice(html.indexOf('const ENEMY_SEPARATION_CELL='),html.indexOf('/* Projectile broadphase:'));
const spacing=html.slice(html.indexOf('// v0.11.97: armored traffic'),html.indexOf('function groundMove('));
const env=`const W=2400,H=1800,COLLISION_CELL=128,STRUCTURE_DIRS=[[0,-1],[1,0],[0,1],[-1,0]],clamp=(n,a,b)=>Math.max(a,Math.min(b,n));let props=[],enemies=[],perfDiagnostic=true,grid;const isParkedVehicle=o=>o.detail==='parked',parkedBounds=o=>({left:-o.w/2,right:o.w/2,top:-o.h/2,bottom:o.h/2}),parkedExtent=o=>Math.hypot(o.w/2,o.h/2);const getPropCollisionGrid=()=>grid;const hitProp=(o,d)=>{o.hp=(o.hp??100)-d;if(o.hp<=0)o.dead=true};`;
const cases=`
let count=0;function check(v,m){count++;if(!v)throw Error(m)}
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function unit(x=600,y=600,body=0,uid=1,id='light'){return {x,y,body,a:1.2,r:id==='tank'?25:16,id,uid,hp:100,flank:1,track:0}}
function setup(units,items=[]){enemies=units;props=items;grid=buildCollisionGrid(items)}
function wall(x,y,sz){return {x,y,sz,a:0,r:sz*Math.SQRT1_2,type:'building',structure:{},structureExtent:sz/2,hp:10000}}
function move(e,h,speed,dt){
 const {x,y,body,a}=e;const moved=wheeledMove102(e,h,speed,dt),d=Math.hypot(e.x-x,e.y-y),yaw=wrap(e.body-body);
 check(e.a===a,'independent turret');check(d<=speed*dt+1e-7,'distance bound');
 if(d<1e-8){check(Math.abs(yaw)<1e-8&&!moved,'no stationary pivot');return false}
 check(moved&&Math.abs(yaw)<=speed*dt/WHEEL_RADIUS102+1e-8,'curvature limit');
 const mid=body+yaw/2,travel=Math.atan2(e.y-y,e.x-x);
 check(Math.abs(Math.sin(travel-mid))<=Math.sin(.52)+1e-7,'bounded lateral slip');
 if(e.wheelVelocity118<0)check(Math.abs(Math.sin(travel-mid))<1e-7,'reverse retains grip');
 check(e.x>=e.r&&e.y>=e.r&&e.x<=W-e.r&&e.y<=H-e.r,'map bounds');
 return true;
}
for(const fps of [30,60,120]){
 const dt=1/fps;let e=unit();setup([e]);const original={...e};
 for(let i=0;i<fps;i++)move(e,Math.PI/2,0,dt);
 check(e.x===original.x&&e.y===original.y&&e.body===original.body,'stationary');
 for(let i=0;i<fps*2;i++)move(e,Math.PI/2,125,dt);
 check(e.y>original.y+140&&Math.abs(wrap(e.body-Math.PI/2))<.1,'forward turn progress');
 e=unit();setup([e]);for(let i=0;i<fps;i++)move(e,Math.PI,100,dt);
 check(e.x<568&&Math.abs(e.body)<.1,'straight intentional reverse with acceleration');
 e=unit(600,600);const obstacle=wall(658,600,60);setup([e],[obstacle]);
 for(let i=0;i<fps*5;i++){move(e,0,100,dt);check(infNavPoint(e.x,e.y,e.r-.05,props),'wall collision')}
 check(Math.abs(e.y-600)>35||e.x>700,'blocked maneuver progress '+JSON.stringify(e));
 e=unit(16,600,Math.PI);setup([e]);for(let i=0;i<fps;i++)move(e,Math.PI,100,dt);check(e.x>=16,'edge');
 e=unit(600,600);const tank=unit(652,600,0,2,'tank');setup([e,tank]);for(let i=0;i<fps*3;i++){move(e,0,100,dt);check(Math.hypot(e.x-tank.x,e.y-tank.y)>=vehSpaceGap97(e,tank)-1e-6,'traffic spacing')}
 e=unit(600,600);const other=unit(610,600,0,2);setup([e,other]);let last=Math.hypot(e.x-other.x,e.y-other.y);
 for(let i=0;i<fps;i++){move(e,Math.PI,100,dt);let next=Math.hypot(e.x-other.x,e.y-other.y);if(last<vehSpaceGap97(e,other))check(next>=last-1e-6,'inherited overlap monotonic');last=next}
 check(last>=vehSpaceGap97(e,other)-1e-6,'overlap recovery');
}
for(const fps of [30,60,120]){
 const dt=1/fps;let e=unit();e.veh63={mode:'pass'};setup([e]);
 move(e,0,125,dt);check(e.wheelVelocity118<=220*dt+1e-6,'bounded initial acceleration');
 for(let i=1;i<fps;i++){const prev=e.wheelVelocity118;move(e,0,125,dt);check(e.wheelVelocity118-prev<=220*dt+1e-6,'bounded acceleration')}
 check(Math.abs(e.wheelVelocity118-125)<1e-6,'reaches top speed');
 for(let i=0;i<fps;i++){const prev=e.wheelVelocity118;move(e,Math.PI,125,dt);check(e.wheelVelocity118>=0,'rearward combat order takes forward arc');check(Math.abs(e.wheelVelocity118-prev)<1e-6,'retains speed in open turn')}
 const before=e.wheelVelocity118;wheeledMove102(e,e.body,0,dt);check(e.wheelVelocity118<before&&e.wheelVelocity118>=before-340*dt-1e-6,'bounded braking');
 for(let i=0;i<fps;i++)wheeledMove102(e,e.body,0,dt);check(e.wheelVelocity118===0,'comes to stop');
}
for(const fps of [30,60,120]){
 const dt=1/fps;let e=unit(1000,900);e.veh63={mode:'pass'};setup([e]);
 for(let i=0;i<fps;i++)move(e,0,125,dt);
 check(Math.abs(e.wheelSlip119)<1e-8,'straight travel has full grip');
 let max=0;
 for(let i=0;i<Math.round(fps*.65);i++){
  const {x,y,body}=e;move(e,body+Math.PI/2,125,dt);
  const yaw=wrap(e.body-body),travel=wrap(Math.atan2(e.y-y,e.x-x)-body-yaw/2);
  check(travel<0,'outward slip on left turn');max=Math.max(max,-travel);
 }
 check(max>.39&&max<=.52,'visible high-speed drift');
 for(let i=0;i<fps;i++)move(e,e.body,125,dt);
 check(Math.abs(e.wheelSlip119)<.01,'grip recovers after straightening');
 for(let i=0;i<Math.round(fps*.65);i++)move(e,e.body-Math.PI/2,125,dt);
 check(e.wheelSlip119>.39,'mirrored outward drift');
 for(let i=0;i<fps;i++)wheeledMove102(e,e.body,0,dt);
 check(e.wheelVelocity118===0&&e.wheelSlip119===0,'brake clears slip');
 e=unit(1000,900);e.veh63={mode:'pass'};setup([e]);
 for(let i=0;i<fps;i++)move(e,e.body+1,35,dt);
 check(Math.abs(e.wheelSlip119)<1e-8,'low speed has full grip');
 e=unit(800,800);e.veh63={mode:'pass'};const obstacle=wall(950,850,70);setup([e],[obstacle]);
 for(let i=0;i<fps*4;i++){move(e,e.body+.9,125,dt);check(infNavPoint(e.x,e.y,e.r-.05,props),'drift swept wall collision')}
}
return {assertions:count};
`;
console.log(JSON.stringify(new Function(env+'\n'+geometry+'\n'+spatial+'\n'+spacing+'\n'+cases)(),null,2));
