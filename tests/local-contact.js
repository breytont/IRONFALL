// Run by proving-ground.py in the playable Weaponless trial. Step simulation time while the page is on the JS stack.
(hz) => {
 const dt=1/hz;
 function check(ok,message){if(!ok)throw Error(hz+' Hz: '+message)}
 function reset(){
  startRun();update(dt);
  check(enemies.length===4&&props.length===4,'trial roster and bunker sections');
  return enemies.slice();
 }
 function until(predicate,seconds){
  for(let i=0;i<Math.ceil(seconds*hz)&&!predicate();i++)update(dt);
  check(predicate(),'condition timed out at '+elapsed.toFixed(2));
 }
 function firstReport(sentry){
  check(!sentry.localContact.sighting,'no instant acquisition');
  until(()=>sentry.localContact.direct,1);
  check(elapsed>.2,'sentry reaction delay');
  return sentry.localContact.sighting;
 }
 function hiddenRun(y){
  const units=reset(),[sentry,...receivers]=units;
  check(infTacLOS(sentry,p)&&receivers.every(e=>!infTacLOS(e,p)),'opening sight lines');
  const fix=firstReport(sentry);
  const deadlines=receivers.map(e=>e.localContact.pending.due);
  check(new Set(deadlines).size===3&&Math.min(...deadlines)>fix.at+.45,'staggered delivery');
  p.x=W/2-185;p.y=H/2+y;
  const trace=[],arrivals=new Map(),positions=new Set();
  while(elapsed<fix.at+LOCAL_CONTACT.memory+.3){
   update(dt);
   check(!bullets.some(b=>b.enemy),'fired into cover');
   for(const [i,e] of receivers.entries()){
    const c=e.localContact;
    if(!c.sighting)continue;
    check(!c.direct&&c.sighting.at===fix.at&&c.sighting.x===fix.x&&c.sighting.y===fix.y,'reported coordinates changed');
    if(!arrivals.has(e)){
     check(elapsed>=deadlines[i]&&elapsed<deadlines[i]+dt+.00001,'incorrect receipt time');
     arrivals.set(e,elapsed);positions.add([c.position.x,c.position.y].join(','));
    }
   }
   trace.push(units.map(e=>[e.x,e.y,e.a]));
  }
  check(arrivals.size===3&&positions.size===3,'three reports and distinct investigation points');
  check(units.every(e=>!e.localContact.sighting&&!e.localContact.position),'memory must expire from observation time');
  check(units.every(e=>dist(e,e.localContact.home)>30),'riflemen investigated the contact');
  check(localContactStatus(units)==='0 tracking · 0 searching','contact lost on HUD');
  const stopped=units.map(e=>[e.x,e.y,e.a]);
  for(let i=0;i<hz/2;i++)update(dt);
  check(JSON.stringify(stopped)===JSON.stringify(units.map(e=>[e.x,e.y,e.a])),'idle units followed a hidden player');
  p.x=W/2-45;p.y=H/2+100;
  for(let i=0;i<Math.floor(.15*hz);i++)update(dt);
  check(units.every(e=>!e.localContact.direct),'instant reacquisition');
  until(()=>units.some(e=>e.localContact.direct),1);
  check(units.some(e=>e.localContact.sighting?.x===p.x&&e.localContact.sighting.y===p.y),'fresh visual contact');
  return trace;
 }
 // Choose different destinations behind the west bunker after the same observation.
 check(JSON.stringify(hiddenRun(-62))===JSON.stringify(hiddenRun(-79)),'hidden position affected movement or aim');

 const [sender,...listeners]=reset();
 firstReport(sender);hitEnemy(sender,10000,1);
 for(let i=0;i<2*hz;i++)update(dt);
 check(listeners.every(e=>!e.localContact.sighting&&!e.localContact.pending),'lost sender delivered an unfinished report');

 const [spotter,near,departing,far]=reset();
 far.x=W/2+405;far.y=H/2;
 check(dist(far,near)<LOCAL_CONTACT.shareRange&&dist(far,spotter)>LOCAL_CONTACT.shareRange,'one-hop fixture');
 firstReport(spotter);
 check(!far.localContact.pending&&departing.localContact.pending,'send radius');
 departing.x=W/2+700;
 p.x=W/2-185;p.y=H/2-62;
 for(let i=0;i<2*hz;i++)update(dt);
 check(near.localContact.sighting&&!far.localContact.sighting&&!departing.localContact.sighting,'relayed report or out-of-range delivery');

 const guns=reset();
 p.x=W/2+580;p.y=H/2+380;p.inv=30;
 guns.forEach((e,i)=>{
  e.x=p.x+126;e.y=p.y+(i-1.5)*25;e.a=e.body=angle(e,p);e.cd=0;
  initLocalContact(e,i,elapsed);
 });
 const bursts=[],pairs=new Set(),lastShot=new Map();
 for(let frame=0;frame<12*hz;frame++){
  const prior=guns.map(e=>!!e.rifleFollow123);
  update(dt);
  guns.forEach((e,i)=>{
   if(!!e.rifleFollow123===prior[i])return;
   if(e.rifleFollow123){
    check(e.localContact.lastBurst===elapsed,'actual burst without a grant');
    bursts.push(elapsed);lastShot.set(e,elapsed);
   }else if(elapsed-lastShot.get(e)<.22+dt+.001)pairs.add(e);
  });
 }
 check(bursts.length>=8&&pairs.size===4,'missing rifle bursts or follow-ups');
 const minGap=Math.min(...bursts.slice(1).map((t,i)=>t-bursts[i]));
 check(minGap+.00001>=LOCAL_CONTACT.burstGap,'local bursts overlapped');
 check(guns.every(e=>e.localContact.direct)&&shots===0,'weaponless mode or visual contact lost');

 // A continuously ready, crowded group must rotate through the entire queue.
 const crowd=Array.from({length:24},(_,slot)=>{
  const e={uid:slot+1,x:100+slot,y:100,hp:25};initLocalContact(e,slot,0);e.localContact.direct=true;return e;
 });
 const remote={uid:25,x:900,y:100,hp:25};initLocalContact(remote,24,0);remote.localContact.direct=true;
 const all=crowd.concat(remote),served=new Set();
 for(let frame=0;frame<18*hz;frame++){
  const now=frame*dt;
  for(const e of crowd)if(claimContactBurst(e,all,now,false))served.add(e);
  if(!frame)check(claimContactBurst(remote,all,now,false),'distant shooters shared a global firing window');
 }
 check(served.size===24,'a ready rifleman starved');
 reset();
 return {hz,rifleBursts:bursts.length,minGap:Number(minGap.toFixed(3)),served:served.size};
}
