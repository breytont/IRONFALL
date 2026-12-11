// node tests/mission-reliability.cjs — source-isolated lifecycle and marker checks.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const part=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const code=part('const OBJECTIVE_CONFIG=','function objectiveFortification')+part('function objectiveClearWindow','function landingAudio77')+part('function objectiveMarkerPosition99','function drawObjectiveMarker')+part('const HOSTILE_SEARCH_DELAY92','const baseDraw=draw;');
const {windowFor,refresh,remaining,marker,arrow,layout,search}=new Function('let intermission=-1;const CLEAR_DELAY=6;'+code+';return {windowFor:objectiveClearWindow,refresh:(o,t)=>{intermission=t;refreshObjectiveClear99(o);return intermission},remaining:waveThreatsRemain99,marker:objectiveMarkerPosition99,arrow:hostileArrow92,layout:hostileMarkerPosition99,search:hostileSearch92}')();
let count=0;const eq=(a,b)=>{assert.equal(a,b);count++};const ok=a=>{assert.ok(a);count++};
for(const kind of ['supply','hold','depot','radar']){
 const destructive=kind==='depot'||kind==='radar',time=destructive?70:42;
 const pending={kind,phase:'pending',delay:7,time,done:false},incoming={...pending,phase:'incoming',arrival:4,wait:0},active={...pending,phase:'active'};
 eq(windowFor(pending),11+(destructive?73:18));
 eq(windowFor(incoming),4+(destructive?73:18));
 eq(windowFor(active),destructive?70:18);
 eq(windowFor({...active,done:true}),6);
 eq(refresh(active,2),destructive?70:18);eq(refresh(active,-1),-1);eq(refresh(active,99),99);
 // Simulate clear just before approach, landing, or a blocked reroute.
 for(const hz of [30,60,120])for(const delay of [0,1,3,7]){
  const p={...pending,delay},dt=1/hz;
  let timer=windowFor(p)-delay-dt;
  timer=refresh(incoming,timer);
  timer-=4+dt;
  if(destructive){timer-=3;timer=refresh(incoming,timer);timer-=4+dt}
  timer=refresh(active,timer);ok(timer>=18);if(destructive)ok(timer>=70);
 }
}
eq(windowFor(null),6);eq(windowFor({kind:'supply',phase:'deliver',time:41}),41);
eq(remaining([],[],[],[],[]),false);
eq(remaining([{size:1}],[],[],[],[]),true);
for(const e of [{hp:1,ingress:{}},{hp:1,flee:true},{hp:1,id:'turret'},{hp:1,id:'mortar'}])eq(remaining([],[e],[],[],[]),true);
eq(remaining([],[{hp:0}],[],[],[]),false);eq(remaining([],[],[{}],[],[]),true);eq(remaining([],[],[],[{}],[]),true);
eq(remaining([],[],[],[],[{enemy:true,life:1}]),true);eq(remaining([],[],[],[],[{enemy:true,life:0},{enemy:false,life:1}]),false);
const cam={x:0,y:0},fresh={quiet:0,target:null,count:0};
for(const [w,h] of [[320,180],[390,844],[844,390],[1280,720]])for(const z of [.5,1,1.18])for(let i=0;i<72;i++){
 const a=i*Math.PI/36,player={x:w/2/z,y:h/2/z},e={id:i%2?'turret':'mortar',x:player.x+3000*Math.cos(a),y:player.y+3000*Math.sin(a),r:10,hp:10};
 const q=arrow(e,cam,z,w,h),o=marker({...e,kind:'hold',phase:'active'},cam,z,w,h),m=layout(q,o,w,h);
 ok(m.x>=0&&m.x<=w&&m.y>=0&&m.y<=h);eq(m.a,q.a);
 if(!m.hideText){const ly=m.y+(m.y<h*.5?17:-17);ok(Math.abs(m.x-o.x)>=132||(Math.abs(ly-o.textY)>=38&&Math.abs(m.y-o.y)>=24))}
 eq(layout(q,null,w,h),q);eq(marker({...e,done:true},cam,z,w,h),null);eq(marker({...e,phase:'pending'},cam,z,w,h),null);
 eq(search(fresh,5,[e],player,cam,z,w,h,false).target,e);
 eq(search(fresh,5,[e,{...e,ingress:{}}],player,cam,z,w,h,false).target,null);
 eq(search(fresh,5,[{...e,flee:true}],player,cam,z,w,h,true).target,null);
}
ok(src.includes('if(!waveThreatsRemain99(spawnQueue,enemies,dying,strikes,bullets))'));
ok(src.includes("updateBullets(dt);if(state!=='play')return;updateDrops(dt);updateEffects(dt);if(intermission<=0)"));
ok(src.includes("phase:'incoming',arrival:OBJECTIVE_CONFIG.arrival,wait:0});refreshObjectiveClear99(o)"));
ok(src.includes("o.phase='active';o.arrival=0;o.wait=0;refreshObjectiveClear99(o)"));
console.log('Mission reliability: '+count+' assertions passed');
