// Run: node tests/mortar-crews.cjs
const fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'),lines=html.split('\n');
function extract(n){const i=lines.findIndex(l=>l.startsWith('function '+n+'('));if(i<0)throw Error(n);if(lines[i].endsWith('}'))return lines[i];let j=i+1;while(lines[j]!=='}'&&j<lines.length)j++;return lines.slice(i,j+1).join('\n')}
const source=['mortarSite130','mortarAI130','mortarImpact','scheduleStrike'].map(extract).join('\n');
const env=`
const W=2400,H=1800,TAU=Math.PI*2,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),rand=(a,b)=>(a+b)/2;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),dispersalRadius=()=>104;
let elapsed=0,p={x:500,y:500},strikes=[],cover=null,slots=true,moves=0;
const infTacChoose=()=>cover,infTacSlot=()=>slots,infTacPoint=(e,x,y)=>({x:clamp(x,13,W-13),y:clamp(y,13,H-13)}),mortarBasePoint=(x,y)=>({x:x+5,y:y+10});
const groundMove=(e,a,s,dt)=>{moves++;e.x+=Math.cos(a)*s*dt;e.y+=Math.sin(a)*s*dt},toast=()=>{},cue73=()=>{},encounter65SecondStrike=()=>null;
const b={rate:10};let checks=0;const ck=(v,m)=>{checks++;if(!v)throw Error(m)};
function unit(x=950){return {id:'mortar',uid:1,x,y:500,r:11,hp:39,maxhp:39,a:Math.PI,flank:1,phase:0,age:0,action:0,cd:3}}
function tick(e,dt){elapsed+=dt;e.age+=dt;e.cd-=dt;mortarAI130(e,dt,b,dist(e,p),angle(e,p),72)}
function until(e,dt,cond,limit=30){for(let i=0;i<Math.ceil(limit/dt)&&!cond();i++)tick(e,dt);ck(cond(),'state reached before timeout')}
for(const dt of [1/30,1/60,1/120]){
 elapsed=0;p={x:500,y:500};strikes=[];moves=0;cover=null;slots=true;
 let e=unit(),x=e.x;tick(e,dt);ck(e.phase===1&&e.action===3.5&&e.mortarBase.x===x+5,'setup and base fixed');
 until(e,dt,()=>strikes.length===1);ck(e.x===x&&moves===0&&e.phase===2,'stationary indirect fire');ck(strikes[0].time===2.5&&strikes[0].r===85&&e.cd===10,'stock strike and reload');
 const first=elapsed;until(e,dt,()=>strikes.length===2);ck(elapsed-first>=10-dt&&e.phase===3,'second shot after full reload then pack');
 const base=e.mortarBase;tick(e,dt);ck(e.mortarBase===base&&e.x===x,'packing keeps base fixed');
 until(e,dt,()=>e.phase===0);ck(e.mortarBase===null,'packed assembly removed');
 until(e,dt,()=>e.phase===1);ck(dist(e,{x,y:500})>65&&e.mortarBase!==base,'new site and base');
 const second=first+10;until(e,dt,()=>strikes.length===3);ck(elapsed>=second+10-2*dt,'redeployment cannot bypass reload');
 e=unit();strikes=[];tick(e,dt);p.x=900;tick(e,dt);ck(e.phase===3&&!strikes.length,'close pressure interrupts setup');
 until(e,dt,()=>e.phase===0);const start=e.x;until(e,dt,()=>dist(e,p)>=270);ck(e.x>start&&!strikes.length,'retreat to safe band');
 p.x=500;e=unit();strikes=[];cover={x:990,y:570,cover:{dead:false}};tick(e,dt);ck(e.phase===0&&moves>0,'seek nearby cover');
 until(e,dt,()=>e.phase===1);ck(dist(e,cover)<=10,'deploy at cover');
 until(e,dt,()=>e.phase===2);e.hp=12;tick(e,dt);ck(e.phase===3&&e.mortar130.wounded,'wounded relocation');
 e.hp=0;for(let i=0;i<120;i++)tick(e,dt);ck(!strikes.length,'dead crew cannot fire');
 cover=null;slots=false;e=unit();until(e,dt,()=>e.phase===1,4);ck(e.mortarBase!==null,'budget starvation falls back to setup');slots=true;
 const battery={round:null};let a=unit(),c=unit(1000);a.mortarBattery=c.mortarBattery=battery;c.uid=2;c.mortarIndex=1;
 strikes=[];scheduleStrike(a,'mortar');p.x+=50;scheduleStrike(c,'mortar');ck(Math.abs(dist(strikes[0],strikes[1])-82)<1e-8,'battery retains shared target and offset');a.hp=0;ck(strikes.length===2,'committed impacts persist');
}
return checks;`;
console.log('Mortar crew assertions:',new Function(source+'\n'+env)());
