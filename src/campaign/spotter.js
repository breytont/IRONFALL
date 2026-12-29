// Ashgate City. Air controller with independently locked bombing passes.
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
    e.spotter={hp:parts.map(m=>m.hp),side:e.flank||1,phase:0,until:0,serial:0,vx:0,vy:0,yaw:0,returnAt:0};
  }
  function order(e){
    const s=e.spotter,d=dist(e,p),a=angle(e,p);
    const shift=elapsed<s.until;
    // Close on distant targets, strafe at cannon range, slip away if rushed.
    const offset=clamp(Math.PI/2+(330-d)*.008,.12,2.72);
    const h=vehSteer(e,a+offset*s.side,'orbit');
    return {h,mode:'orbit',v:shift||d<220||d>490?2.1:1.24};
  }
  // Lead a steady turn, but never adjust a marker once the plane is inbound.
  function heading(e,s,delay){
    if(!s.hp[2]||Math.hypot(s.vx,s.vy)<20)return angle(e,p);
    return Math.atan2(s.vy,s.vx)+s.yaw*delay*.5;
  }
  function formation(e,s,offsets,delay,r,cross){
    const h=heading(e,s,delay),points=[],side=s.hand;
    const axis=h+side*rand(.85,1.42);
    for(const [forward,lateral] of offsets){
      const base=h+Math.atan2(side*lateral,forward);
      const reach=Math.hypot(forward,lateral);
      // At boundaries, try other bearings and a wider arc before giving up a slot.
      let point;
      for(const radius of [reach,reach+185,reach+370]){
        for(const step of [0,1,-1,2,-2,3,-3,4,-4,5,-5,6]){
          const a=base+step*Math.PI/6;
          const x=clamp(p.x+radius*Math.cos(a),0,W),y=clamp(p.y+radius*Math.sin(a),0,H);
          if(points.every(q=>Math.hypot(x-q.x,y-q.y)>=168)){
            point={x,y};break;
          }
        }
        if(point)break;
      }
      if(point)points.push(point);
    }
    points.forEach(({x,y},i)=>strikes.push({kind:'airstrike',x,y,sx:e.x,sy:e.y,
      a:axis+(cross&&i%2?Math.PI/2:0),r,time:delay,max:delay,wingman:i>0}));
    cue73('airWarning',p,650,.8);
    s.count=points.length;s.until=elapsed+delay;
  }
  function call(e,s,cfg){
    const count=Math.max(1,cfg.count-Number(!s.hp[0])-Number(!s.hp[1]));
    const choices=['LEAD','FLANK','TRAIL'];
    if(s.phase>=1)choices.push('CROSS','BACKCUT');
    if(s.phase===2)choices.push('FORK','RETURN');
    // Draw without replacement. Introduce a new tactic on each phase change.
    let pool=s.deck;
    if(s.deckPhase!==s.phase||!s.deck.length){
      const start=s.deckPhase!==s.phase&&s.phase>0?choices.length-2:0;
      s.deckPhase=s.phase;
      s.deck=choices.slice();
      pool=choices.slice(start);
    }
    const options=pool.filter(k=>k!==s.pattern);
    const pattern=options[Math.floor(Math.random()*options.length)];
    s.deck.splice(s.deck.indexOf(pattern),1);
    s.following=false;s.pattern=pattern;s.hand=Math.random()<.5?-1:1;
    const range=rand(245,330),width=rand(202,264);
    const layouts={
      LEAD:[[range,rand(-70,70)],[120,width],[120,-width],[-245,0]],
      TRAIL:[[-range,rand(-75,75)],[90,-width],[90,width],[range,0]],
      FLANK:[[85,width],[range,0],[-220,width],[-190,-140]],
      CROSS:[[0,width],[0,-width],[range,0],[-range,0]],
      BACKCUT:[[-range,0],[range,0],[-145,width],[-145,-width]],
      FORK:[[range,130],[range,-130],[-215,150],[-215,-150]],
      RETURN:[[-235,0],[120,width],[range,0],[120,-width]]
    };
    formation(e,s,[[0,0],...layouts[pattern]].slice(0,count),cfg.delay,cfg.r,
      pattern==='CROSS'||pattern==='FORK');
    s.lock=angle(e,p);
    s.serial++;s.side*=-1;
    // The second flight gets its own warning, and requires a surviving uplink.
    s.returnAt=s.phase===2&&(pattern==='RETURN'||pattern==='FORK')?elapsed+rand(.95,1.38):0;
    e.cd=Math.max(e.cd||0,cfg.delay+.38);
    e.nextSalvo=elapsed+cfg.period+rand(-.3,.3);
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
      const vx=(p.x-e.lastFix.x)/age,vy=(p.y-e.lastFix.y)/age;
      const delta=wrapAngle(Math.atan2(vy,vx)-Math.atan2(s.vy,s.vx));
      s.yaw=Math.abs(delta)<.35&&Math.hypot(s.vx,s.vy)>20?clamp(delta/age,-.85,.85):0;
      s.vx=vx;s.vy=vy;
      e.lastFix={x:p.x,y:p.y,at:elapsed};
    }
    if(s.returnAt&&elapsed>=s.returnAt){
      s.returnAt=0;
      const channels=Number(!!s.hp[0])+Number(!!s.hp[1]);
      if(channels&&!(e.stun>0)&&dist(e,p)<=680){
        const moving=s.hp[2]&&Math.hypot(s.vx,s.vy)>20;
        const second=moving?[[245,0],[0,0]]:[[0,0],[0,220]];
        s.following=true;
        formation(e,s,second.slice(0,channels),1.8,119,true);
        e.cd=Math.max(e.cd||0,1.8);
      }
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
