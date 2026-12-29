// Redline Industrial. Orders run before the shared ground collision pass.
// Resolve the discharge after collision so its warning marks the actual stop.
const Foundry=(()=>{
  const stages=[
    {period:6.4,brace:.88,speed:410,radius:172,fuse:1.24},
    {period:5.0,brace:.73,speed:475,radius:202,fuse:1.12},
    {period:3.9,brace:.61,speed:545,radius:230,fuse:1.02}
  ];
  const parts=[
    {name:'LEFT COIL',x:.055,y:-.76,hp:1190},
    {name:'RIGHT COIL',x:.055,y:.76,hp:1190},
    {name:'BOOSTER',x:-.84,y:0,hp:620}
  ];
  function fit(e){
    e.r=56;e.nextSalvo=elapsed+1.85;
    e.foundry={hp:parts.map(m=>m.hp),mode:'hunt',phase:0,until:0,h:e.a,serial:0};
  }
  function mount(e,i){
    const q=parts[i],co=Math.cos(e.a),si=Math.sin(e.a);
    return {x:e.x+e.r*(co*q.x-si*q.y),y:e.y+e.r*(si*q.x+co*q.y)};
  }
  function aim(e,from){
    const a=angle(e,from)-e.a;
    const i=Math.cos(a)<-.74?2:Math.abs(Math.sin(a))>.54?(Math.sin(a)<0?0:1):-1;
    return e.foundry.hp[i]?mount(e,i):e;
  }
  function radius(s){
    const lost=Number(!s.hp[0])+Number(!s.hp[1]);
    return stages[s.phase].radius-40*lost;
  }
  function impact(e,q,dmg,pen){
    if(e.hp<=0||e.ingress||dmg<=0)return;
    const s=e.foundry;
    for(let i=0;i<3;i++){
      const m=mount(e,i);
      if(!s.hp[i]||dist(q,m)>.49*e.r+(q.pad||0))continue;
      const factor=i===2&&s.mode==='vent'?1.75:1;
      s.hp[i]=Math.max(0,s.hp[i]-dmg*factor*(.72+.28*clamp(pen,0,1)));
      if(!s.hp[i]){
        blastVisual(m.x,m.y,30,4);
        toast('FOUNDRY // '+parts[i].name+' OFFLINE');
      }
      break;
    }
  }
  function update(e){
    const s=e.foundry,ratio=e.hp/e.maxhp,phase=ratio<=.33?2:ratio<=.67?1:0;
    if(phase>s.phase){
      s.phase=phase;e.secondPhase=true;
      e.nextSalvo=Math.min(e.nextSalvo,elapsed+.65);
      toast('FOUNDRY // '+(phase===2?'OVERDRIVE':'CHARGE RATE INCREASED'));
    }
    const age=elapsed-e.lastFix.at;
    if(age>=.2){
      s.vx=(p.x-e.lastFix.x)/age;s.vy=(p.y-e.lastFix.y)/age;
      e.lastFix={x:p.x,y:p.y,at:elapsed};
    }
    if(s.mode==='vent'&&elapsed>=s.until)s.mode='hunt';
    if(s.mode!=='hunt'||e.stun>0||elapsed<e.nextSalvo||dist(e,p)>485)return;
    const cfg=stages[phase];
    // Estimate short-term movement once, before showing the locked lane.
    const lead=Math.min(.58+.17*phase,145/Math.max(1,Math.hypot(s.vx||0,s.vy||0)));
    const dx=p.x-e.x+(s.vx||0)*lead,dy=p.y-e.y+(s.vy||0)*lead;
    s.h=Math.atan2(dy,dx);
    s.left=Math.min(500,Math.hypot(dx,dy)+34);
    s.mode='brace';s.until=elapsed+cfg.brace;s.serial++;
    e.nextSalvo=elapsed+cfg.period;
    cue73('vtolWarning',e,680,.8);
  }
  function order(e,dt){
    const s=e.foundry,d=dist(e,p);
    if(s.mode==='hunt'){
      const a=angle(e,p),h=d>260?a:a+(e.flank||1)*1.92;
      return {h:vehSteer(e,h,'press'),mode:'press',v:d>260?1.75:1};
    }
    e.a=turnToward(e.a,s.h,5*dt);
    e.body=turnToward(e.body,s.h,5*dt);
    if(s.mode==='brace'&&elapsed>=s.until){
      s.mode='charge';
      spatialFeedback79('dash',e,650,.45,.65,3);
    }
    s.step=s.mode==='charge'?Math.min(s.left,(s.hp[2]?stages[s.phase].speed:235)*dt):0;
    return {h:s.h,v:0,mode:s.step?'heavyBoost':'heavyWindup'};
  }
  function move(e,order,speed,dt){
    const s=e.foundry;
    if(s.mode==='hunt')return mechMotion131(e,order,speed,dt);
    e.mechVx131=e.mechVy131=0;
    e.x+=Math.cos(s.h)*s.step;e.y+=Math.sin(s.h)*s.step;
  }
  function resolve(e,ox,oy,dt){
    const s=e.foundry;
    if(s.mode==='hunt'){mechFire134(e,dt);return}
    if(s.mode!=='charge')return;
    s.left-=s.step;
    const contact=dist(e,p)<=e.r+p.r&&!(p.dash>0);
    const progress=(e.x-ox)*Math.cos(s.h)+(e.y-oy)*Math.sin(s.h);
    if(!contact&&progress>=s.step*.65&&s.left>.01)return;
    const cfg=stages[s.phase];
    s.mode='vent';s.until=elapsed+cfg.fuse+.52;
    if(contact)playerDamage(23,.36,'collision');
    strikes.push({kind:'pulse',x:e.x,y:e.y,sx:e.x,sy:e.y,r:radius(s),
      time:cfg.fuse,max:cfg.fuse,a:s.h});
    spatialFeedback79('hullHit',e,610,.45,.75,4);
    cue73('mortarWarning',p,650,.82);
  }
  function draw(c,e,dead=false,crushed=false){
    const s=e.foundry,r=e.r,art=RASTER10.images;
    if(!RASTER10.ready('foundry162','stomp162'))return baseEnemy(e,dead);
    c.save();c.translate(e.x,e.y);
    if(dead)c.filter='grayscale(.86) brightness(.48)';
    if(!dead&&s.mode==='brace'){
      c.save();c.rotate(s.h);
      c.strokeStyle=c.fillStyle=HOSTILE_WARNING128;
      c.globalAlpha=.14;c.fillRect(0,-r,s.left,2*r);
      c.globalAlpha=.88;c.lineWidth=3;c.setLineDash([10,5]);c.strokeRect(0,-r,s.left,2*r);
      c.globalAlpha=.48;c.beginPath();c.arc(s.left,0,radius(s),0,TAU);c.stroke();
      c.setLineDash([]);c.globalAlpha=1;
      for(let x=r+12;x<s.left;x+=40){
        c.beginPath();c.moveTo(x-12,-14);c.lineTo(x,0);c.lineTo(x-12,14);c.stroke();
      }
      c.restore();
    }
    for(const side of [-1,1]){
      c.save();c.rotate(e.body);c.scale(r,r*side);
      const stride=dead?.45:s.mode==='charge'?.24:Math.sin(e.gaitRender||0)*.4;
      c.drawImage(art.stomp162,-.88+stride*side,.18,1.66,.8);
      c.restore();
    }
    if(!dead){
      const target=p?{x:p.x-e.x,y:p.y-e.y}:null;
      for(const q of enemyMechMounts({...e,x:0,y:0},target,e.a)){
        c.save();c.translate(q.x,q.y);c.scale(q.scale,q.scale);
        drawMount(c,q.weapon,1,q.aim,q.recoil,q.mountR);c.restore();
      }
    }
    c.rotate(e.a);c.scale(r,r);
    c.drawImage(art.foundry162,-1.12,-1.16,2.24,2.32);
    for(let i=0;i<3;i++){
      const m=parts[i],live=s.hp[i]&&!crushed,drive=i===2;
      c.save();c.translate(m.x,m.y);
      if(drive){
        c.rotate(Math.PI/2);
        if(live&&!dead&&s.mode==='charge'){
          for(const j of [-1,1])jetPlume161(c,.18*j,.23,.29,.86,j+1);
        }
      }else if(!dead&&live&&s.mode==='vent'){
        circle(c,0,0,.34+.04*Math.sin(elapsed*24),'#ff722799');
      }
      const key=drive?(live?'booster162':'burntBooster162'):(live?'coil162':'burntCoil162');
      if(RASTER10.ready(key)){
        if(drive)c.drawImage(art[key],-.38,-.28,.76,.61);
        else c.drawImage(art[key],-.29,-.28,.58,.56);
      }
      if(live&&!dead){
        rect(c,-.27,.26,.54,.052,'#221c19');
        rect(c,-.27,.26,.54*s.hp[i]/m.hp,.052,'#ffca64');
      }
      c.restore();
    }
    c.restore();
  }
  function status(e){
    return parts.map((q,i)=>q.name+' '+(e.foundry.hp[i]?Math.ceil(e.foundry.hp[i]*100/q.hp)+'%':'OFFLINE')).join(' • ');
  }
  const baseEnemy=drawEnemy,baseAdd=addWreck,baseWreck=drawWreck;
  drawEnemy=function(e,dead=false){
    if(e.foundry)return draw(ctx,e,dead);
    return baseEnemy(e,dead);
  };
  addWreck=function(e,id){
    baseAdd(e,id);
    if(e.foundry)wrecks.at(-1).foundry={hp:e.foundry.hp.slice(),a:e.a};
  };
  drawWreck=function(w){
    if(!w.foundry)return baseWreck(w);
    draw(ctx,{...w,body:w.a,a:w.foundry.a},true,w.crushed);
  };
  return {fit,update,order,move,resolve,aim,impact,mount,draw,status};
})();
