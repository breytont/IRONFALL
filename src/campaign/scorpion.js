// Saffron Wastes command vehicle. All timers use local simulation time.
const Scorpion=(()=>{
  const phases=[
    {period:5.2,rounds:3,spacing:90,gap:.34,flight:1.7,drive:9},
    {period:3.9,rounds:5,spacing:101,gap:.23,flight:1.55,drive:7},
    {period:2.8,rounds:7,spacing:110,gap:.15,flight:1.4,drive:5.5}
  ];
  const parts=[
    {name:'LEFT RACK',x:-.14,y:-.78,hp:830},
    {name:'RIGHT RACK',x:-.14,y:.78,hp:830},
    {name:'BOOST DRIVE',x:-.83,y:0,hp:680}
  ];
  const drive={yaw:2.35,accel:780,brake:880};
  function fit(e){
    e.r=47;
    e.scorpion={phase:0,hp:parts.map(q=>q.hp),flash:[0,0,0],queue:[],side:e.flank||1,
      mode:'patrol',ready:elapsed+4,serial:0,armor:88};
    e.nextSalvo=elapsed+1.6;
  }
  function mount(e,i){
    const q=parts[i],co=Math.cos(e.body),si=Math.sin(e.body);
    return {x:e.x+e.r*(co*q.x-si*q.y),y:e.y+e.r*(si*q.x+co*q.y)};
  }
  // Only bias automatic aim toward a component exposed to this mount.
  function aim(e,from){
    const a=angle(e,from)-e.body;
    const i=Math.cos(a)<-.77?2:Math.abs(Math.sin(a))>.55?(Math.sin(a)<0?0:1):-1;
    return e.scorpion.hp[i]>0?mount(e,i):e;
  }
  function impact(e,q,damage,pen){
    if(!q||e.hp<=0||damage<=0)return;
    const s=e.scorpion;
    for(let i=0;i<parts.length;i++){
      if(!s.hp[i])continue;
      const m=mount(e,i);
      if(dist(q,m)>e.r*(i===2?.43:.46)+(q.pad||0))continue;
      s.hp[i]=Math.max(0,s.hp[i]-damage*(.68+.32*clamp(pen,0,1)));
      s.flash[i]=elapsed+.12;
      if(!s.hp[i]){
        if(i===2){
          s.mode='patrol';e.tankVelocity121=clamp(e.tankVelocity121||0,-35,35);
        }else s.queue=s.queue.filter(round=>round.rack!==i);
        blastVisual(m.x,m.y,29,3);
        toast('SCORPION // '+parts[i].name+' OFFLINE');
      }
      break;
    }
  }
  function barrage(e,s,cfg){
    const a=angle(e,p),co=Math.cos(a),si=Math.sin(a);
    const first=s.serial++%2;
    // Bracket the projected route, never home in after a marker appears.
    // Limit extrapolation so a dash cannot drag the whole pattern off the map.
    const lead=Math.min(cfg.flight,310/Math.max(1,Math.hypot(s.vx||0,s.vy||0)));
    const turn=(s.turn||0)*(lead*.5+.09);
    const dx=((s.vx||0)*Math.cos(turn)-(s.vy||0)*Math.sin(turn))*lead;
    const dy=((s.vy||0)*Math.cos(turn)+(s.vx||0)*Math.sin(turn))*lead;
    const leadingRack=!s.hp[0]?1:!s.hp[1]?0:first;
    // Centre first. Alternate racks and fan out in a staggered chevron.
    for(let i=0;i<cfg.rounds;i++){
      const rack=(first+i)%2;
      if(!s.hp[rack])continue;
      const row=Math.ceil(i/2),across=(rack?1:-1)*row*cfg.spacing;
      const ahead=row===0?0:row%2?62:-62;
      // The first surviving tube leads. Later rounds cut off the flanks.
      const predict=s.phase>0&&i<2&&rack===leadingRack;
      const x=p.x+(predict?dx:co*ahead-si*across);
      const y=p.y+(predict?dy:si*ahead+co*across);
      if(x<0||y<0||x>W||y>H)continue;
      s.queue.push({rack,x,y,a,at:elapsed+i*cfg.gap,flight:cfg.flight});
    }
    e.nextSalvo=elapsed+cfg.period;
    if(s.queue.length)cue73('mortarWarning',p,650,.8);
  }
  function update(e){
    const s=e.scorpion,ratio=e.hp/e.maxhp,phase=ratio<=.33?2:ratio<=.67?1:0,cfg=phases[phase];
    if(phase>s.phase){
      s.phase=phase;e.secondPhase=true;
      e.nextSalvo=Math.min(e.nextSalvo,elapsed+.65);
      s.ready=Math.min(s.ready,elapsed+1.1);
      toast('SCORPION // '+(phase===2?'FINAL':'SECOND')+' PHASE • '+(s.hp[0]||s.hp[1]?'FASTER BARRAGE':'RAPID CANNON'));
    }
    const age=elapsed-e.lastFix.at;
    if(age>=.18){
      const vx=(p.x-e.lastFix.x)/age,vy=(p.y-e.lastFix.y)/age;
      const moving=Math.hypot(vx,vy)>50&&Math.hypot(s.vx||0,s.vy||0)>50;
      s.turn=moving?clamp(Math.atan2(s.vx*vy-s.vy*vx,s.vx*vx+s.vy*vy)/age,-.85,.85):0;
      s.vx=vx;s.vy=vy;
      e.lastFix={x:p.x,y:p.y,at:elapsed};
    }
    if(e.stun>0)return;
    if(!s.queue.length&&elapsed>=e.nextSalvo&&dist(e,p)<=740&&(s.hp[0]||s.hp[1]))barrage(e,s,cfg);
    if(s.queue.length&&s.queue[0].at<=elapsed){
      const {rack,x,y,a,flight}=s.queue.shift(),m=mount(e,rack);
      strikes.push({kind:'mortar',x,y,a,sx:m.x,sy:m.y,r:65,damage:35,time:flight,max:flight});
      s.flash[rack]=elapsed+.11;
    }
  }
  // Score straight, swept lanes around the pilot. Reject a route through the
  // pilot or a vehicle. tankMove121 rechecks moving blockers every fixed tick.
  function lane(e,s,a){
    let best=null,score=-Infinity;
    for(const length of [365,270,180]){
      for(const offset of [1.12,-1.12,1.58,-1.58,.65,-.65,2.12,-2.12,0,Math.PI]){
        const h=a+offset*s.side,dx=Math.cos(h),dy=Math.sin(h);
        const gap=q=>{
          const t=clamp((q.x-e.x)*dx+(q.y-e.y)*dy,0,length);
          return Math.hypot(q.x-e.x-dx*t,q.y-e.y-dy*t);
        };
        if(gap(p)<p.r+e.r+18||!vehLane(e,h,length+12))continue;
        if(enemies.some(o=>o!==e&&o.hp>0&&vehSpaceSolid97(o.id)&&gap(o)<vehSpaceGap97(e,o)))continue;
        const range=Math.hypot(e.x+dx*length-p.x,e.y+dy*length-p.y);
        const value=length-Math.abs(range-310)*1.3+Math.cos(h-e.body)*45;
        if(value>score){score=value;best={h,length}}
      }
    }
    return best;
  }
  function order(e,d,a){
    const s=e.scorpion;
    if(!s.hp[2])return null;
    if(s.mode==='patrol'){
      if(elapsed<s.ready||d>610)return null;
      const route=lane(e,s,a);
      if(!route){s.ready=elapsed+.85;return null}
      s.mode='align';s.route=route;s.side*=-1;s.until=elapsed+2;
    }
    const {h,length}=s.route;
    if(s.mode==='align'){
      if(Math.cos(h-e.body)>.999&&Math.abs(e.tankVelocity121||0)<1){
        s.mode='prime';s.until=elapsed+.56;
      }else if(elapsed>s.until){s.mode='patrol';s.ready=elapsed+1;return null}
    }else if(s.mode==='prime'&&elapsed>=s.until){
      s.mode='burst';s.x=e.x;s.y=e.y;s.until=elapsed+1.65;s.dust=0;
    }else if(s.mode==='burst'){
      const v=e.tankVelocity121||0;
      const distance=Math.hypot(e.x-s.x,e.y-s.y);
      if(v<=0||elapsed>=s.until||distance+v*v/(2*drive.brake)>=length||
         (d<e.r+p.r+60&&Math.cos(a-h)>.4)){
        s.mode='brake';s.until=elapsed+1.55;
      }else if(elapsed>=s.dust){
        s.dust=elapsed+.065;
        const q=mount(e,2);
        emitPooledFx('smoke',q.x,q.y,-38*Math.cos(h),-38*Math.sin(h),10,.43);
      }
    }else if(s.mode==='brake'&&elapsed>=s.until){
      s.mode='patrol';s.ready=elapsed+phases[s.phase].drive;e.veh63=null;return null;
    }
    return {h,v:s.mode==='burst'?1:0,mode:s.mode,drive};
  }
  // Existing heavy tank running gear and turret, with independent hull-mounted
  // assemblies. Component centres share the hit model's local coordinates.
  function draw(c,e,dead=false,crushed=false){
    const s=e.scorpion,r=e.r;
    const box=(x,y,w,h,color)=>rect(c,x,y,w,h,color);
    const plate=(points,color)=>heavyPlate122(c,points,color);
    c.save();c.translate(e.x,e.y);c.rotate(e.body);c.scale(r,r);
    if(dead)c.filter='grayscale(.85) brightness(.5)';
    c.fillStyle='#161b1b80';c.beginPath();c.ellipse(.06,.1,1.16,1.06,0,0,TAU);c.fill();
    const art=RASTER10.ready('scorpion160','twin160','rack160','drive160');
    const sprites=RASTER10.images;
    if(art)c.drawImage(sprites.scorpion160,-1.13,-.665,2.26,1.33);
    else heavyHull122(c,e.track||0,crushed);
    if(!art)for(const side of [-1,1]){
      c.save();c.scale(1,side);
      plate([[.15,.48],[.85,.29],[1.04,.52],[.83,.77],[.27,.84]],'#ab956c');
      plate([[.39,.51],[.78,.4],[.89,.53],[.75,.64],[.39,.70]],'#786949');
      box(.55,.49,.085,.19,'#a3422c');box(.68,.46,.04,.18,'#ede1b0');
      c.restore();
    }
    for(let i=0;i<3;i++){
      const part=parts[i],live=s.hp[i]>0&&!crushed,lit=!dead&&s.flash[i]>elapsed;
      c.save();c.translate(part.x,part.y);
      if(i===2)c.rotate(Math.PI/2);
      if(live&&art){
        if(i===2){
          c.drawImage(sprites.drive160,-.5,-.29,1,.58);
          if(!dead&&(s.mode==='prime'||s.mode==='burst')){
            for(const x of [-.28,0,.28]){
              box(x-.085,.19,.17,s.mode==='burst'?.38:.12,'#fa872a');
              box(x-.06,.19,.12,.11,'#fff7b9');
            }
          }
        }else{
          c.drawImage(sprites.rack160,-.56,-.24,1.12,.48);
          if(lit)for(const x of [-.217,0,.217])circle(c,x,0,.076,'#ffd38a');
        }
      }else{
      plate([[-.46,-.12],[-.36,-.25],[.32,-.25],[.44,-.13],[.44,.16],[.34,.25],[-.39,.25]],live?'#9a8866':'#443930');
      box(-.36,-.17,.72,.34,'#242927');
      if(!live){
        for(let j=0;j<5;j++){
          c.save();c.translate(j*.14-.29,.045*Math.sin(j*6+i));c.rotate(j*1.27);
          box(-.13,-.08,.27,.13,j%2?'#141718':'#554d40');c.restore();
        }
      }else if(i===2){
        const hot=!dead&&(s.mode==='prime'||s.mode==='burst');
        for(let k=-1;k<=1;k++){
          box(k*.22-.08,-.18,.16,.37,'#121a1b');
          box(k*.22-.06,-.23,.12,.16,hot?'#fff4b0':'#675d50');
          if(hot)box(k*.22-.05,-.37,.1,.14,'#f89439');
        }
      }else{
        for(let j=-1;j<=1;j++){
          circle(c,j*.23,0,.11,'#857f72');
          circle(c,j*.23,0,.078,lit?'#ffd38a':'#111617');
        }
      }
      }
      if(live&&!dead){
        const f=s.hp[i]/part.hp;
        box(-.32,.17,.64,.055,'#281e18');
        box(-.32,.17,.64*f,.055,f<.4?'#ff6742':'#ffcf70');
      }
      c.restore();
    }
    if(!crushed){
      c.rotate(e.a-e.body);
      if(art)c.drawImage(sprites.twin160,-.59-(dead?0:(e.recoil122||0)*.1),-.55,1.88,1.10);
      else{
      heavyTurret122(c,dead?0:e.recoil122||0);
      box(-.08,-.29,.23,.58,'#997f57');box(-.04,-.28,.068,.56,'#692f28');
      box(.15,-.09,.21,.18,dead?'#292620':e.flash>0?'#fffbd9':'#d4be8c');
      }
    }
    c.restore();
    if(!dead&&s.mode==='prime'){
      c.save();c.translate(e.x,e.y);c.rotate(s.route.h);
      c.strokeStyle=HOSTILE_WARNING128;c.lineWidth=2.5;c.setLineDash([11,7]);
      c.beginPath();c.moveTo(r+10,0);c.lineTo(s.route.length,0);c.stroke();c.restore();
    }
  }
  function status(e){
    return parts.map((q,i)=>q.name+' '+(e.scorpion.hp[i]?Math.ceil(100*e.scorpion.hp[i]/q.hp)+'%':'OFFLINE')).join(' • ');
  }
  // Register after the ordinary vehicle renderers and retain their fallback chain.
  const baseEnemy=drawEnemy,baseWreck=drawWreck,baseAdd=addWreck;
  drawEnemy=function(e,dead=false){
    if(e.scorpion)return draw(ctx,e,dead);
    return baseEnemy(e,dead);
  };
  addWreck=function(e,id){
    baseAdd(e,id);
    if(e.scorpion)wrecks.at(-1).scorpion={hp:e.scorpion.hp.slice()};
  };
  drawWreck=function(w){
    if(!w.scorpion)return baseWreck(w);
    draw(ctx,{...w,body:w.a,a:w.a+(w.turretAngle||0)},true,w.crushed);
  };
  return {fit,update,order,impact,aim,mount,draw,status};
})();
