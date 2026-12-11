// Run: node tests/vehicle-spacing.cjs; actual source-isolated traffic regression.
const fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'),lines=html.split('\n');
function extract(n){let i=lines.findIndex(l=>l.startsWith('function '+n+'(')||l.startsWith('function* '+n+'('));if(i<0)throw Error(n);if(lines[i].endsWith('}'))return lines[i];let j=i+1;while(lines[j]!=='}'&&j<lines.length)j++;return lines.slice(i,j+1).join('\n')}
const geometry=['structureLocal','structureContact','structureLineHit','lineHit','parkedContact','parkedLineHit','buildCollisionGrid','queryCollisionGrid','infNavSolid','infNavContact','infNavPoint','infNavRectHit','infNavClear'].map(extract).join('\n');
const spatial=html.slice(html.indexOf('const ENEMY_SEPARATION_CELL='),html.indexOf('/* Projectile broadphase:'));
const spacing=html.slice(html.indexOf('// v0.11.97: armored traffic'),html.indexOf('function groundMove('));
const env=`const W=2400,H=1800,COLLISION_CELL=128,STRUCTURE_DIRS=[[0,-1],[1,0],[0,1],[-1,0]],clamp=(n,a,b)=>Math.max(a,Math.min(b,n));let props=[],enemies=[],perfDiagnostic=true,grid;const isParkedVehicle=o=>o.detail==='parked',parkedBounds=o=>({left:-o.w/2,right:o.w/2,top:-o.h/2,bottom:o.h/2}),parkedExtent=o=>Math.hypot(o.w/2,o.h/2);const getPropCollisionGrid=()=>grid;`;
const cases=`
let count=0,results=[];function check(v,m){count++;if(!v)throw Error(m)}
function unit(id,x,y,uid){return {id,x,y,uid,r:({tank:25,apc:21,light:16,mech:29,boss:47,turret:24,inf:9,vtol:24})[id],hp:100}}
function setup(units,items=[]){enemies=units;props=items;grid=buildCollisionGrid(items)}
function move(e,dx,dy,dt){const x=e.x,y=e.y;e.x+=dx;e.y+=dy;vehSpaceMove97(e,x,y,dt)}
function tick(dt,order){for(const e of enemyMovementPass([...enemies]))if(vehSpaceRole97(e.id)){const [dx,dy]=order(e);move(e,dx*dt,dy*dt,dt)}}
function gap(a,b){return Math.hypot(a.x-b.x,a.y-b.y)-vehSpaceGap97(a,b)}
function allClear(){for(let i=0;i<enemies.length;i++)for(let j=i+1;j<enemies.length;j++){const a=enemies[i],b=enemies[j];if(vehSpaceSolid97(a.id)&&vehSpaceSolid97(b.id)&&a.hp>0&&b.hp>0)check(gap(a,b)>=-1e-5,'overlap '+a.uid+'/'+b.uid+' '+gap(a,b))}}
function wall(x,y,sz){return {x,y,sz,a:0,r:sz*Math.SQRT1_2,type:'building',structure:{},structureExtent:sz/2}}
for(const fps of [30,60,120]){
 const dt=1/fps;
 setup(Array.from({length:12},(_,i)=>unit(['tank','apc','light'][i%3],1300-i*61,600,i+1)));
 for(let i=0;i<fps*5;i++){tick(dt,e=>[e.uid===1?25:85,0]);allClear()}check(enemies[0].x>1400,'column leader progress');check(enemies[11].x>1300-11*61+65,'column tail progress');
 setup([unit('tank',700,700,1),unit('tank',1000,700,2),unit('apc',700,780,3),unit('light',1000,780,4),unit('turret',850,850,5)]);
 for(let i=0;i<fps*7;i++){tick(dt,e=>[e.uid%2?65:-65,0]);allClear()}check(enemies[0].x>850&&enemies[1].x<850,'opposed traffic '+JSON.stringify(enemies));
 setup(Array.from({length:7},(_,i)=>unit('tank',850,500+i*60,i+1)).concat([unit('apc',550,680,8),unit('light',550,740,9)]));
 for(let i=0;i<fps*6;i++){tick(dt,e=>[e.uid<=7?0:100,0]);allClear()}check(enemies[7].x>750,'stationary line approached');check(enemies.slice(0,7).every(e=>e.x===850),'unblocked stationary hulls do not drift');
 setup([unit('tank',25,450,1),unit('tank',25,450,2),unit('apc',25,450,3)]);
 for(let i=0;i<fps*4;i++)tick(dt,()=>[0,0]);allClear();check(enemies.every(e=>e.x>=e.r&&e.y>=e.r),'map bounds');
 setup([unit('tank',650,700,1),unit('tank',710,700,2)],[wall(650,645,55)]);
 for(let i=0;i<fps*3;i++){tick(dt,e=>[e.uid===1?80:0,0]);allClear();check(enemies.every(e=>infNavPoint(e.x,e.y,e.r-.05,props)),'wall clearance')}
 // Narrow single-lane road: queue instead of crossing walls or other hulls.
 const walls=Array.from({length:11},(_,i)=>[wall(400+i*80,620,80),wall(400+i*80,780,80)]).flat();
 setup([unit('tank',850,700,1),unit('tank',790,700,2),unit('apc',730,700,3)],walls);
 for(let i=0;i<fps*3;i++){tick(dt,e=>[e.uid===1?30:80,0]);allClear();check(enemies.every(e=>infNavPoint(e.x,e.y,e.r-.05,props)),'chokepoint wall clearance')}
 check(enemies[2].x>790,'chokepoint column progresses');
 setup(Array.from({length:96},(_,i)=>unit(['tank','apc','light','mech'][i%4],350+(i%12)*78,250+Math.floor(i/12)*78,i+1)));
 const before=perfSeparationVisits,full=perfSeparationFull;
 for(let i=0;i<fps*2;i++){tick(dt,e=>[40*Math.cos(e.uid%7),40*Math.sin(e.uid%7)]);allClear()}
 check(perfSeparationVisits-before<.7*(perfSeparationFull-full),'bounded broadphase');results.push({fps,visits:perfSeparationVisits-before,full:perfSeparationFull-full});
}
setup([unit('tank',500,500,1),unit('vtol',520,500,2),unit('inf',540,500,3)]);move(enemies[0],50,0,.5);check(enemies[0].x===550,'air and infantry not hard blockers');
return {assertions:count,results};
`;
console.log(JSON.stringify(new Function(env+'\n'+geometry+'\n'+spatial+'\n'+spacing+'\n'+cases)(),null,2));
