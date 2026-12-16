// Run: node tests/mech-locomotion.cjs
const fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const start=html.indexOf('function mechStrafeHeading131('),end=html.indexOf('// v0.11.98: hull motion',start);
if(start<0||end<0)throw Error('missing mech locomotion');
const env=`const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),turnToward=(a,b,max)=>a+clamp(Math.atan2(Math.sin(b-a),Math.cos(b-a)),-max,max);`;
const cases=`
let count=0;function check(v,m){count++;if(!v)throw Error(m)}
for(const side of [-1,1]){
 check(Math.cos(mechStrafeHeading131(0,320,340,side))>0,'far strafe closes');
 check(Math.cos(mechStrafeHeading131(0,170,340,side))<0,'close strafe opens');
 check(Math.abs(Math.cos(mechStrafeHeading131(0,.78*340,340,side)))<1e-9,'preferred range tangential');
}
for(const hz of [30,60,120]){
 const dt=1/hz,e={x:0,y:0},speed=83;
 for(let i=0;i<hz;i++){
  const prior=Math.hypot(e.mechVx131||0,e.mechVy131||0),ox=e.x,oy=e.y;
  mechMotion131(e,{h:0,v:1,mode:'approach'},speed,dt);mechMotionContact131(e,ox,oy,dt);
  check(Math.hypot(e.mechVx131,e.mechVy131)<=speed+1e-8,'walk speed cap');
  check(Math.hypot(e.mechVx131,e.mechVy131)-prior<=260*dt+1e-8,'walk acceleration');
 }
 check(e.x>65&&e.x<84&&Math.abs(e.y)<1e-8,'smooth approach');
 const x=e.x,y=e.y;
 for(let i=0;i<Math.floor(hz*.38);i++){
  const ox=e.x,oy=e.y;mechMotion131(e,{h:Math.PI/2,v:2.05,mode:'dash'},speed,dt);mechMotionContact131(e,ox,oy,dt);
  check(Math.abs(e.x-x)<1e-7,'committed dash heading');
  check(Math.hypot(e.mechVx131,e.mechVy131)<=speed*2.05+1e-7,'dash speed cap');
 }
 check(e.y-y>38,'dash travel');
 for(let i=0;i<hz;i++){const ox=e.x,oy=e.y;mechMotion131(e,{h:0,v:.48,mode:'recover'},speed,dt);mechMotionContact131(e,ox,oy,dt)}
 check(Math.abs(e.mechVx131-speed*.48)<1e-7&&Math.abs(e.mechVy131)<1e-7,'dash recovery');
 const ox=e.x,oy=e.y;mechMotion131(e,{h:0,v:1,mode:'approach'},speed,dt);e.x=ox;e.y=oy;mechMotionContact131(e,ox,oy,dt);
 check(e.mechVx131===0&&e.mechVy131===0,'blocked motor resets');
 check(Math.abs(mechLegHeading131(0,Math.PI,0,dt))<1e-8,'backpedal preserves forward legs');
 check(Math.abs(mechLegHeading131(0,Math.PI/2,0,dt)-4.5*dt)<1e-9,'leg rotation bounded');
}
return count;`;
console.log('Mech locomotion assertions:',new Function(html.match(/^function heavyMech135\(e\).*$/m)[0]+'\n'+env+html.slice(start,end)+cases)());
