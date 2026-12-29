// Ashgate City. Each flight attacks a fixed formation on one shared countdown.
const Spotter=(()=>{
  const parts=[
    {name:'LEFT UPLINK',x:-.08,y:-.83,hp:480},
    {name:'RIGHT UPLINK',x:-.08,y:.83,hp:480},
    {name:'TRACKER',x:-.70,y:0,hp:265}
  ];
  const stages=[
    {count:2,period:6,delay:2.65,r:119},
    {count:3,period:5,delay:2.3,r:127},
    {count:5,period:4,delay:2.05,r:133}
  ];
  function fit(e){
    e.r=46;e.nextSalvo=elapsed+1.8;
    e.spotter={hp:parts.map(m=>m.hp),side:e.flank||1,phase:0,until:0,serial:0,vx:0,vy:0};
  }
  function order(e){
    const s=e.spotter,d=dist(e,p),a=angle(e,p);
    const shift=elapsed<s.until;
    // Close on distant targets, strafe at cannon range, slip away if rushed.
    const offset=clamp(Math.PI/2+(330-d)*.008,.12,2.72);
    const h=vehSteer(e,a+offset*s.side,'orbit');
    return {h,mode:'orbit',v:shift||d<220||d>490?2.1:1.24};
  }
  function call(e,s,cfg){
    const count=Math.max(1,cfg.count-Number(!s.hp[0])-Number(!s.hp[1]));
    const moving=s.hp[2]&&Math.hypot(s.vx,s.vy)>20;
    const h=moving?Math.atan2(s.vy,s.vx):angle(e,p);
    const co=Math.cos(h),si=Math.sin(h),side=s.side;
    // A pair covers the target and its escape path. Add a hook, then both
    // shoulders and a distant cutoff. Leave the reverse route open.
    const pattern=[[0,0],[205,0],[90,side*196],[90,-side*196],[414,0],
      [215,side*350],[215,-side*350]];
    const points=[];
    for(const [forward,lateral] of pattern){
      // Near a map edge, rotate the next point into free space instead of
      // stacking multiple strikes on a clamped coordinate.
      for(const turn of [0,1,-1,2,-2,3,-3,4]){
        const a=turn*Math.PI/4;
        const dx=forward*Math.cos(a)-lateral*Math.sin(a);
        const dy=forward*Math.sin(a)+lateral*Math.cos(a);
        const x=clamp(p.x+dx*co-dy*si,0,W),y=clamp(p.y+dx*si+dy*co,0,H);
        if(points.some(q=>Math.hypot(x-q.x,y-q.y)<168))continue;
        points.push({x,y});break;
      }
      if(points.length===count)break;
    }
    // Spread aircraft across the formation rather than flying in a stack.
    points.forEach(({x,y},i)=>strikes.push({kind:'airstrike',x,y,sx:e.x,sy:e.y,
      a:h+side*1.15,r:cfg.r,time:cfg.delay,max:cfg.delay,wingman:i>0}));
    s.lock=angle(e,p); // Keep the designator on the original mark, exposing a flank.
    s.serial++;s.side*=-1;s.count=points.length;s.until=elapsed+cfg.delay;
    e.cd=Math.max(e.cd||0,cfg.delay); // Hold direct fire while guiding the flight.
    e.nextSalvo=elapsed+cfg.period;
    cue73('airWarning',p,650,.8);
  }
  function update(e){
    const s=e.spotter,ratio=e.hp/e.maxhp,phase=ratio<=.33?2:ratio<=.67?1:0;
    if(phase>s.phase){
      s.phase=phase;e.secondPhase=true;
      // Respect a flight already in the air, including its original markers.
      e.nextSalvo=Math.min(e.nextSalvo,Math.max(s.until+.65,elapsed+.65));
      toast('SPOTTER // '+(phase===2?'SATURATION STRIKE':'AIR SUPPORT INCREASED'));
    }
    const age=elapsed-e.lastFix.at;
    if(age>=.2){
      s.vx=(p.x-e.lastFix.x)/age;s.vy=(p.y-e.lastFix.y)/age;
      e.lastFix={x:p.x,y:p.y,at:elapsed};
    }
    if(e.stun>0||elapsed<e.nextSalvo||elapsed<s.until||dist(e,p)>680)return;
    call(e,s,stages[s.phase]);
  }
  function draw(c,e,dead=false,crushed=false){
    const s=e.spotter,art=RASTER10.images;
    if(!RASTER10.ready('spotter163','scoutFoot163'))return baseEnemy(e,dead);
    c.save();c.translate(e.x,e.y);
    if(dead)c.filter='grayscale(.9) brightness(.46)';
    chassis(c,e,dead,art.scoutFoot163);
    c.drawImage(art.spotter163,-1.18,-1.07,2.36,2.14);
    parts.forEach((m,i)=>{
      const live=s.hp[i]&&!crushed,radar=i===2;
      const key=radar?(live?'tracker163':'lostTracker163'):(live?'uplink163':'lostUplink163');
      c.save();c.translate(m.x,m.y);
      if(live&&!dead&&s.until>elapsed){
        circle(c,0,0,.34+.06*Math.sin(elapsed*20),'#63ffff77');
      }
      if(RASTER10.ready(key)){
        if(radar){
          c.save();if(live&&!dead)c.rotate(elapsed*3);
          c.drawImage(art[key],-.33,-.33,.66,.66);c.restore();
        }else c.drawImage(art[key],live?-.64:-.52,-.24,live?.94:.82,.48);
      }
      if(live&&!dead){
        rect(c,-.27,.27,.54,.055,'#101a20');
        rect(c,-.27,.27,.54*s.hp[i]/m.hp,.055,'#7efffc');
      }
      c.restore();
    });
    c.restore();
  }
  const {mount,aim,impact,status,chassis,baseEnemy}=walkerModules('spotter',parts,draw);
  return {fit,order,update,mount,aim,impact,status,draw};
})();
