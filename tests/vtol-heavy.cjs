// Source-isolated heavy VTOL regression. Run with node tests/vtol-heavy.cjs.
const fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const s=html.match(/function rocketAngle80\(b,step\)\{[^\n]+\}/)[0]+'\n'+html.slice(html.indexOf('const VTOL113='),html.indexOf('// v0.11.97:'));
const n=new Function(`
const W=2400,H=1800,TAU=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),rand=(a,b)=>(a+b)/2,turnToward=(a,b,m)=>a+clamp(Math.atan2(Math.sin(b-a),Math.cos(b-a)),-m,m);
let p,bullets=[],fx=[],wave=1,mixer70=null,now=0,cues=[];
function cue73(k){cues.push([k,now])}function ca64AirApproach(){return null}function enemyShot(e,a){bullets.push({kind:'vtol',a})}
`+s+`
let n=0;function check(x,m){n++;if(!x)throw Error(m)}
for(const hz of [30,60,120])for(const initial of [350,650]){
 const dt=1/hz;p={x:1200,y:900};bullets=[];cues=[];now=0;
 const e={x:p.x-initial,y:p.y,body:0,r:30,phase:0,action:0,cd:0,age:0,uid:1,flank:1,heavyVTOL116:true};
 let priorMode=null,priorPhase=0,last=0,types=new Set(),switches=0;
 for(let j=0;j<hz*95;j++){
  now+=dt;e.age+=dt;e.cd-=dt;const old=e.body;
  heavyVTOLAI116(e,dt,{damage:12,range:460,rate:.24},dist(e,p),angle(e,p),155);
  check(e.x>=35&&e.x<=W-35&&e.y>=35&&e.y<=H-35,'bounds');
  check(Math.abs(vtolAngle113(old,e.body))<=2.2*.76*dt+1e-7,'yaw');
  check(Number.isFinite(e.vx)&&Number.isFinite(e.vy),'finite motion');
  if(priorMode&&priorMode!==e.heavyMode116){check(priorPhase===3&&e.phase===0&&e.cd>=2.8,'recovery switch');switches++}
  for(const shot of bullets.slice(last)){
   types.add(shot.kind);check(e.heavyMode116===(shot.kind==='vtol'?'cannon':'rocket'),'exclusive attack');
   check(now-cues.at(-1)[1]>=(shot.kind==='vtol'?.8:1.05)-dt-1e-6,'warning');
   if(shot.kind==='vtolRocket')check(shot.enemyBlast===42&&shot.rocketTrail.length===1&&!shot.homing,'rocket contract');
  }
  last=bullets.length;priorMode=e.heavyMode116;priorPhase=e.phase;
 }
 check(types.size===2&&switches>=3,'both attack modes '+hz+' '+initial);
}
return n;`)();
console.log('Heavy VTOL assertions:',n);
