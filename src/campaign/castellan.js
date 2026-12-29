// Ironwall Fortress. Queue launch orders, never moving a marker after release.
const Castellan=(()=>{
  const parts=[
    {name:'LEFT BATTERY',x:.045,y:-.77,hp:770},
    {name:'RIGHT BATTERY',x:.045,y:.77,hp:770},
    {name:'COOLER',x:-.8,y:0,hp:385}
  ];
  const stages=[
    {period:5.9,fuse:1.65,r:82},
    {period:4.9,fuse:1.45,r:89},
    {period:4.0,fuse:1.28,r:96}
  ];
  function fit(e){
    e.r=59;e.nextSalvo=elapsed+1.9;
    e.castellan={hp:parts.map(m=>m.hp),phase:0,queue:[],pattern:'',until:0,
      brace:0,side:e.flank||1,vx:0,vy:0,serial:0};
  }
  function order(e){
    const s=e.castellan,d=dist(e,p),a=angle(e,p);
    if(elapsed<s.brace)return {mode:'heavyWindup',h:s.lock,v:0};
    const offset=d>405?.15:d<210?2.36:1.35;
    return {mode:'press',h:vehSteer(e,a+offset*s.side,'press'),v:d>405?1.85:1.3};
  }
  function plan(e,s,pattern){
    const phase=s.phase,cfg=stages[phase],speed=Math.hypot(s.vx,s.vy);
    const h=speed>22?Math.atan2(s.vy,s.vx):angle(e,p)+s.side*Math.PI/2;
    const x=p.x,y=p.y;
    s.pattern=pattern;s.serial++;s.side*=-1;s.lock=angle(e,p);s.gap=null;
    let last=0;
    function add(bank,delay,dx,dy,extra=0,track=false){
      if(bank>=0&&!s.hp[bank])return;
      last=Math.max(last,delay);
      s.queue.push({bank,at:elapsed+delay,x:x+dx,y:y+dy,track,
        fuse:cfg.fuse+extra,r:cfg.r});
    }
    // A hull mortar keeps a single strike available even with both racks gone.
    add(-1,0,0,0);
    if(pattern==='SWEEP'){
      const a=h+rand(-.55,.55),co=Math.cos(a),si=Math.sin(a);
      const dir=rand(0,1)<.5?1:-1;
      for(let row=0;row<2+phase;row++){
        const forward=dir*(row%2?-1:1)*(194+Math.floor(row/2)*136);
        for(let i=0;i<2;i++){
          const cross=(i?1:-1)*79;
          add(i,row*.19,forward*co-cross*si,forward*si+cross*co,-.16);
        }
      }
    }else if(pattern==='RING'){
      const n=7+phase,step=TAU/n;
      let gap=h+s.side*rand(.65,2.85);
      // Keep the exit inside the arena even when the mech is cornered.
      for(let j=0;j<n;j++,gap+=step){
        const gx=x+Math.cos(gap)*300,gy=y+Math.sin(gap)*300;
        if(gx>p.r&&gx<W-p.r&&gy>p.r&&gy<H-p.r)break;
      }
      if(s.hp[0]||s.hp[1])s.gap={x,y,a:gap};
      for(let i=1;i<n;i++){
        const a=gap+i*step;
        add(i<=n/2?0:1,0,215*Math.cos(a),215*Math.sin(a),-.27);
      }
    }else{
      // Re-sample velocity at each release. A reversal only evades the old markers.
      for(let i=0;i<3+phase;i++)add(i%2,.39*(i+1),0,0,0,true);
    }
    s.queue.sort((a,b)=>a.at-b.at);
    s.brace=elapsed+Math.max(.95,last+.18);
    s.until=elapsed+last+cfg.fuse;
    e.nextSalvo=elapsed+cfg.period+(s.hp[2]?0:1.65);
    cue73('mortarWarning',p,650,.85);
  }
  function update(e){
    const s=e.castellan,ratio=e.hp/e.maxhp,phase=ratio<=.33?2:ratio<=.67?1:0;
    if(phase>s.phase){
      s.phase=phase;
      e.nextSalvo=Math.min(e.nextSalvo,Math.max(elapsed+.75,s.until+.45)+(s.hp[2]?0:1.65));
      toast('CASTELLAN // '+(phase===2?'RAPID FIRE':'BARRAGE RATE INCREASED'));
    }
    if(!e.secondPhase&&ratio<=.5){
      e.secondPhase=true;e.loadout134='heavyDestroyer';e.arms134=null;
      toast('CASTELLAN // LASER AND ROCKETS ONLINE');
    }
    const age=elapsed-e.lastFix.at;
    if(age>=.15){
      const vx=(p.x-e.lastFix.x)/age,vy=(p.y-e.lastFix.y)/age;
      // A sustained turn bends the pursuit prediction. Sudden reversals reset it.
      const turn=wrapAngle(Math.atan2(vy,vx)-Math.atan2(s.vy,s.vx));
      s.yaw=Math.abs(turn)<.32&&Math.hypot(vx,vy)>50?clamp(turn/age,-1,1):0;
      s.vx=vx;s.vy=vy;
      e.lastFix={x:p.x,y:p.y,at:elapsed};
    }
    if(e.stun>0){s.queue.length=0;return}
    if(elapsed>=e.nextSalvo&&elapsed>=s.until&&dist(e,p)<=680){
      const choices=['SWEEP','RING','PURSUIT'].filter(q=>q!==s.pattern);
      plan(e,s,choices[Math.floor(Math.random()*choices.length)]);
    }
    while(s.queue.length&&s.queue[0].at<=elapsed){
      const q=s.queue.shift();
      if(q.bank>=0&&!s.hp[q.bank])continue;
      const origin=q.bank<0?e:mount(e,q.bank);
      const lead=Math.min(q.fuse*.88,218/Math.max(1,Math.hypot(s.vx,s.vy)));
      const a=(s.yaw||0)*lead*.5,co=Math.cos(a),si=Math.sin(a);
      const x=clamp(q.track?p.x+(s.vx*co-s.vy*si)*lead:q.x,0,W);
      const y=clamp(q.track?p.y+(s.vx*si+s.vy*co)*lead:q.y,0,H);
      strikes.push({kind:'mortar',x,y,sx:origin.x,sy:origin.y,r:q.r,
        a:Math.atan2(y-origin.y,x-origin.x),time:q.fuse,max:q.fuse,damage:41});
    }
  }
  function draw(c,e,dead=false,crushed=false){
    const s=e.castellan,art=RASTER10.images;
    if(!RASTER10.ready('castellan164','siegeFoot164'))return baseEnemy(e,dead);
    if(!dead&&s.gap&&elapsed<s.until){
      c.save();c.translate(s.gap.x,s.gap.y);c.rotate(s.gap.a);
      c.strokeStyle='#96f3e3';c.lineWidth=4;
      for(const x of [175,205,235]){
        c.beginPath();c.moveTo(x-14,-15);c.lineTo(x,0);c.lineTo(x-14,15);c.stroke();
      }
      c.restore();
    }
    c.save();c.translate(e.x,e.y);
    if(dead)c.filter='grayscale(.9) brightness(.46)';
    chassis(c,e,dead,art.siegeFoot164);
    c.drawImage(art.castellan164,-1.2,-1.06,2.4,2.12);
    parts.forEach((m,i)=>{
      const live=s.hp[i]&&!crushed,rear=i===2;
      const key=rear?(live?'cooler164':'lostCooler164'):(live?'battery164':'lostBattery164');
      c.save();c.translate(m.x,m.y);
      if(rear)c.rotate(Math.PI/2);
      if(RASTER10.ready(key))c.drawImage(art[key],-.45,-.255,.9,.51);
      if(live&&!dead){
        if(!rear&&elapsed<s.brace){
          for(const x of [-.17,0,.17])for(const y of [-.09,.09])
            circle(c,x,y,.052,'#ffac51');
        }
        rect(c,-.38,.23,.76,.05,'#221c19');
        rect(c,-.38,.23,.76*s.hp[i]/m.hp,.05,'#ffcc74');
      }
      c.restore();
    });
    c.restore();
  }
  function impact(e,q,dmg,pen){
    const online=e.castellan.hp[2];
    hit(e,q,dmg,pen);
    if(online&&!e.castellan.hp[2])e.nextSalvo+=1.65;
  }
  const {mount,aim,impact:hit,status,chassis,baseEnemy}=walkerModules('castellan',parts,draw);
  return {fit,order,update,aim,impact,mount,draw,status};
})();
