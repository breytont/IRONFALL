// Breakwater Port. Lift fans sustain the orbit even if the rear jet is lost.
const Osprey=(()=>{
  const stages=[
    {period:5.6,delay:1.65,gap:.28,speed:310},
    {period:4.2,delay:1.48,gap:.22,speed:355},
    {period:3.1,delay:1.32,gap:.17,speed:395}
  ];
  const parts=[
    {name:'LEFT BAY',x:-.09,y:-.66,hp:1220},
    {name:'RIGHT BAY',x:-.09,y:.66,hp:1220},
    {name:'REAR DRIVE',x:-.92,y:0,hp:540}
  ];
  function fit(e){
    e.r=56;e.nextSalvo=elapsed+2;
    e.osprey={hp:parts.map(part=>part.hp),phase:0,side:e.flank||1,mode:'orbit',
      passEnd:0,breakEnd:0,burst:0,serial:0};
  }
  function mount(e,i){
    const m=parts[i],x=m.x*e.r,y=m.y*e.r*(1-Math.abs(e.bank||0));
    return {x:e.x+x*Math.cos(e.body)-y*Math.sin(e.body),
      y:e.y+x*Math.sin(e.body)+y*Math.cos(e.body)-(e.bob||0)};
  }
  function aim(e,from){
    const a=angle(e,from)-e.body;
    const i=Math.cos(a)<-.78?2:Math.abs(Math.sin(a))>.58?(Math.sin(a)<0?0:1):-1;
    return e.osprey.hp[i]?mount(e,i):e;
  }
  function impact(e,q,damage,pen){
    if(e.hp<=0||e.ingress||damage<=0)return;
    const s=e.osprey;
    for(let i=0;i<parts.length;i++){
      if(!s.hp[i])continue;
      const m=mount(e,i);
      if(dist(q,m)>e.r*(i===2?.46:.54)+(q.pad||0))continue;
      // The thrust vanes are exposed while braking out of a committed pass.
      const exposed=i===2&&s.mode==='break'?1.65:1;
      s.hp[i]=Math.max(0,s.hp[i]-damage*exposed*(.68+.32*clamp(pen,0,1)));
      if(!s.hp[i]){
        blastVisual(m.x,m.y,32,4);
        toast('OSPREY // '+parts[i].name+' OFFLINE');
      }
      return;
    }
  }
  function update(e){
    const s=e.osprey,ratio=e.hp/e.maxhp,phase=ratio<=.33?2:ratio<=.67?1:0;
    if(phase>s.phase){
      s.phase=phase;e.secondPhase=true;
      e.nextSalvo=Math.min(e.nextSalvo,elapsed+.65);
      toast('OSPREY // '+(phase===1?'FASTER PASSES':'FINAL ASSAULT')+' • '+stages[phase].period+'s');
    }
    const dt=elapsed-e.lastFix.at;
    if(dt>=.18){
      s.vx=(p.x-e.lastFix.x)/dt;s.vy=(p.y-e.lastFix.y)/dt;
      e.lastFix={x:p.x,y:p.y,at:elapsed};
    }
    if(elapsed<e.nextSalvo||e.stun>0||dist(e,p)>675)return;
    const cfg=stages[phase];
    const lead=phase?Math.min(cfg.delay,230/Math.max(1,Math.hypot(s.vx||0,s.vy||0))):0;
    const x=p.x+(s.vx||0)*lead,y=p.y+(s.vy||0)*lead;
    const h=Math.atan2(y-e.y,x-e.x),co=Math.cos(h),si=Math.sin(h);
    s.side*=-1;s.serial++;s.heading=h;s.mode='pass';
    s.passEnd=elapsed+1.28;s.breakEnd=s.passEnd+.75;
    e.nextSalvo=elapsed+cfg.period;
    // One belly release. Each surviving wing adds a line charge, then
    // lateral and diagonal cutoffs. All markers lock on release.
    function drop(i,along,across,order){
      const m=i<0?e:mount(e,i);
      const delay=cfg.delay+order*cfg.gap;
      const tx=x+co*along-si*across,ty=y+si*along+co*across;
      if(i>=0&&(tx<0||ty<0||tx>W||ty>H))return;
      strikes.push({kind:'bomb',sx:m.x,sy:m.y,x:clamp(tx,0,W),y:clamp(ty,0,H),
        r:78,a:h,time:delay,max:delay});
    }
    drop(-1,0,0,1);
    for(let i=0;i<2;i++){
      if(!s.hp[i])continue;
      const sign=i?1:-1;
      drop(i,sign*126,0,i*2);
      if(phase>=1)drop(i,0,sign*132,3+i);
      if(phase>=2)drop(i,sign*124,sign*s.side*126,5+i);
    }
    cue73('airWarning',p,650,.8);
  }
  function muzzle(e){
    const x=1.39*e.r,y=(e.osprey.burst%2?1:-1)*.12*e.r*(1-Math.abs(e.bank||0));
    return {x:e.x+x*Math.cos(e.body)-y*Math.sin(e.body),
      y:e.y+x*Math.sin(e.body)+y*Math.cos(e.body)-(e.bob||0)};
  }
  function fly(e,dt,d,a){
    const s=e.osprey,cfg=stages[s.phase],boost=s.hp[2]>0;
    let h=a,face=a,v=145;
    if(elapsed<s.passEnd){
      s.mode='pass';h=face=s.heading;v=boost?cfg.speed:165;
    }else if(elapsed<s.breakEnd){
      s.mode='break';h=face=s.heading+s.side*1.32;v=boost?210:128;
    }else{
      s.mode=e.nextSalvo-elapsed<.65?'line':'orbit';
      h=a+s.side*clamp(1.57+(310-d)*.005,0,2.85);
      v=d>500?225:s.mode==='line'?76:145;
    }
    // Bank back inside the perimeter without retargeting bombs in flight.
    const edge=(n,max)=>clamp((160-n)/95,0,1)-clamp((n-max+160)/95,0,1);
    const ex=edge(e.x,W),ey=edge(e.y,H);
    if(ex||ey)h=Math.atan2(Math.sin(h)+2*ey,Math.cos(h)+2*ex);
    const old=e.body,k=1-Math.exp(-dt*5);
    e.body=turnToward(old,face,dt*(boost?3.4:2.3));e.a=e.body;
    e.vx=(e.vx||0)*(1-k)+Math.cos(h)*v*k;e.vy=(e.vy||0)*(1-k)+Math.sin(h)*v*k;
    e.x=clamp(e.x+e.vx*dt,e.r,W-e.r);e.y=clamp(e.y+e.vy*dt,e.r,H-e.r);
    e.bank=(e.bank||0)*(1-k)+clamp(vtolAngle113(old,e.body)*.06/dt,-.16,.16)*k;
    e.bob=Math.sin(e.age*4)*2;
    if(d<470&&e.cd<=0&&s.mode!=='break'&&Math.abs(vtolAngle113(e.body,a))<.24){
      enemyShot(e,e.body+rand(-.035,.035));
      s.burst++;
      if(s.burst>=3+s.phase){s.burst=0;e.cd=1.75-.22*s.phase}
      else e.cd=.21;
    }
  }
  function draw(c,e,dead=false,crushed=false){
    const s=e.osprey,art=RASTER10.images,scale=e.r*(e.crashScale??1);
    if(!RASTER10.ready('osprey161'))return baseEnemy(e,dead);
    c.save();c.translate(e.x,e.y);
    if(!dead){
      c.fillStyle='#12171c65';c.beginPath();c.ellipse(13,17,scale*1.21,scale*.91,e.body,0,TAU);c.fill();
    }
    c.translate(0,-(e.bob||0));c.rotate(e.body);c.scale(scale,scale*(1-Math.abs(e.bank||0)));
    if(dead)c.filter='grayscale(.8) brightness(.53)';
    if(RASTER10.ready('vtolReviewRotor')){
      for(const x of [-.737,.555])for(const side of [-1,1]){
        c.save();c.translate(x,side*.85);
        c.rotate(side*(dead?.4:elapsed*24));c.drawImage(art.vtolReviewRotor,-.29,-.29,.58,.58);c.restore();
      }
    }
    c.drawImage(art.osprey161,-1.45,-1.45,2.9,2.9);
    for(let i=0;i<3;i++){
      const m=parts[i],live=!crushed&&s.hp[i]>0;
      c.save();c.translate(m.x,m.y);
      if(i===2){
        c.rotate(Math.PI/2);
        if(live&&!dead&&s.mode==='pass'){
          for(let j=-1;j<=1;j++)jetPlume161(c,.2*j,.18,.21,.81,j+1);
        }
      }
      const key=i===2?(live?'engine161':'brokenEngine161'):(live?'bay161':'brokenBay161');
      if(RASTER10.ready(key))c.drawImage(art[key],-.36,-.215,.72,.43);
      if(live&&!dead){
        rect(c,-.31,.16,.62,.05,'#221c19');
        rect(c,-.31,.16,.62*s.hp[i]/m.hp,.05,'#ffca64');
      }
      c.restore();
    }
    c.restore();
  }
  function status(e){
    return parts.map((q,i)=>q.name+' '+(e.osprey.hp[i]?Math.ceil(e.osprey.hp[i]*100/q.hp)+'%':'OFFLINE')).join(' • ');
  }
  const baseEnemy=drawEnemy,baseAdd=addWreck,baseWreck=drawWreck;
  drawEnemy=function(e,dead=false){
    if(e.osprey)return draw(ctx,e,dead);
    return baseEnemy(e,dead);
  };
  addWreck=function(e,id){
    baseAdd(e,id);
    if(e.osprey)wrecks.at(-1).osprey={hp:e.osprey.hp.slice()};
  };
  drawWreck=function(w){
    if(!w.osprey)return baseWreck(w);
    draw(ctx,{...w,body:w.a,crashScale:w.renderScale},true,w.crushed);
  };
  return {fit,update,muzzle,fly,draw,aim,mount,impact,status};
})();
