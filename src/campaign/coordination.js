// Mark a strip of ground, leaving the perpendicular direction open.
function mortarBarrage(crew){
  const line=crew.fireLine;
  crew.fireLine=null;
  const offsets=line.count===0?[0,126]:line.count===1?[-126,-252]:[252,378];
  const double=continuous.stage>0||elapsed>=240;
  let fired=0;
  for(const offset of double?offsets:[0]){
    const x=line.x+Math.cos(line.a)*offset,y=line.y+Math.sin(line.a)*offset;
    if(x<0||y<0||x>W||y>H)continue;
    const time=2.5+line.count*.18+fired*.46;
    strikes.push({kind:'mortar',x,y,sx:crew.x,sy:crew.y,r:85,a:line.a,time,max:time});
    fired++;
  }
  if(!line.count){
    if(double)toast('WARNING // MORTAR BARRAGE');
    cue73('mortarWarning',line,650,.8);
  }
}
// R8d. Orders last only for this deployment. Group across reinforcement packets,
// while keeping the existing pilot, pathfinding and weapon controllers in charge.
function createCoordination(){
  let nextPlan=0,airReady=0,fireReady=0;
  const stats={screens:0,escorts:0,flanks:0,passes:0,calls:0};
  const active=e=>ca64Alive(e)&&!(e.stun>0);
  function air(now,rocket){
    if(now<airReady)return false;
    // Include the warning and the complete pass, even for the dual-mode gunship.
    airReady=now+(rocket?ROCKET_VTOL114.warning+(ROCKET_VTOL114.count-1)*ROCKET_VTOL114.gap:
      VTOL113.warning+VTOL113.run)+.45;
    stats.passes++;
    return true;
  }
  // Crews share a fixed firing line for a short window. A late crew
  // never drags earlier warnings onto a player who already dodged.
  let line=null;
  function indirect(now,radio,crew){
    const joining=crew&&line&&now-line.start<2.4&&line.count<3;
    if(crew&&(joining||now>=fireReady)){
      if(!joining)line={start:now,x:p.x,y:p.y,a:rand(0,TAU),count:0};
      crew.fireLine={...line};
      line.count++;
      fireReady=now+3.2;
      stats.calls++;
      return true;
    }
    if(now<fireReady)return false;
    // A radio request needs 1.8 seconds to transmit. Never move an existing impact.
    fireReady=now+(radio?5.6:2.8);
    stats.calls++;
    return true;
  }
  // Reuse an approach only while its lead unit can still be caught.
  // Never route reinforcements onto the player's position.
  function lane(group,units){
    if(!group.variant||!['light','apc','mech'].includes(group.id))return null;
    if(group.id==='mech'&&mechRole134(group.variant)?.startsWith('heavy'))return null;
    let port=null,best=Infinity;
    for(const e of units){
      if(!e.entry150||e.hp<=0||e.flee||!(e.id==='tank'||heavyMech135(e)))continue;
      const gap=dist(e,e.entry150),travel=dist(p,e.entry150);
      if(gap>490||travel<430||travel>1550)continue;
      const score=gap+(group.id==='mech'&&!heavyMech135(e)?250:0);
      if(score<best){best=score;port=e.entry150}
    }
    return port;
  }
  function anchor(e){
    const a=e.ally150;
    return active(a)&&dist(e,a)<620?a:null;
  }
  function screen(e,b,d){
    const a=anchor(e);
    if(!a||e.squad?.broken||e.squad?.charge||e.squad?.mortar||d<=b.range*1.05)return null;
    const q=ca64Point(a,clamp(dist(a,p)-b.range*.85,48,165),e.lane150,e.r);
    return dist(q,p)<d-8&&dist(q,e)>16?q:null;
  }
  function approach(e,d,a){
    const lead=anchor(e);
    if(!lead)return a;
    if(e.id==='apc'){
      if(d<340||dist(lead,p)<275)return a;
      const q=ca64Point(lead,-85,e.lane150*78,e.r);
      return dist(q,p)<d-25?angle(e,q):a;
    }
    return a+e.lane150*(e.id==='light' ? .76 : .48);
  }
  function refresh(units,now){
    if(now<nextPlan)return;
    nextPlan=now+.3;
    const anchors=[];
    for(const e of units){
      e.orders150=orders;
      e.screen150=null;
      if(active(e)&&(e.id==='tank'||heavyMech135(e)))anchors.push({unit:e,foot:0,wings:0});
    }
    for(const e of units){
      const prior=e.ally150;
      e.ally150=null;
      if(!active(e))continue;
      const foot=(e.id==='inf'||e.id==='rocketInf'||e.id==='leader')&&!e.squad?.charge&&!e.squad?.broken&&!e.squad?.mortar;
      if(!foot&&!(e.id==='apc'&&e.passengers)&&e.id!=='light'&&!(e.id==='mech'&&!heavyMech135(e)))continue;
      let best=null,score=Infinity;
      for(const group of anchors){
        const unit=group.unit;
        if(foot&&group.foot>=6)continue;
        const gap=dist(e,unit);
        if(gap>(foot?400:560))continue;
        const value=gap-(unit===prior?95:0)-(e.id==='mech'&&heavyMech135(unit)?100:0);
        if(value<score){score=value;best=group}
      }
      if(!best)continue;
      e.ally150=best.unit;
      if(foot){
        const i=best.foot++;
        e.lane150=(i%2?1:-1)*(42+Math.floor(i/2)*32);
        const gap=dist(best.unit,p)-dist(e,p);
        if(gap>20&&gap<200&&dist(e,best.unit)<225)best.unit.screen150=e;
        if(prior!==best.unit)stats.screens++;
      }else{
        e.lane150=best.wings++%2?1:-1;
        if(prior!==best.unit){
          if(e.id==='apc')stats.escorts++;
          else stats.flanks++;
        }
      }
    }
  }
  const orders={lane,refresh,screen,approach,air,indirect,stats,
    screened:e=>active(e.screen150)&&e.screen150.ally150===e&&!e.screen150.squad?.broken};
  return orders;
}
