// Break Contact picks one target at landing. Normal mount limits still apply.
const Longbow=(()=>{
  const priorityRange=400;
  function designate(run){
    if(run.designated)run.designated.designatedUntil=0;
    let best=null,bestDistance=Infinity;
    const range=Math.max(...p.weapons.map(w=>getWeapon(w).range));
    for(const e of enemies){
      if(!(e.hp>0)||e.ingress||e.flee||!onScreen(e))continue;
      const d=dist(p,e);
      if(d>=range)continue;
      if(!best||e.hp>best.hp||(e.hp===best.hp&&d<bestDistance)){
        best=e;bestDistance=d;
      }
    }
    run.designated=best;
    if(best)best.designatedUntil=elapsed+3;
  }
  function active(run){
    const e=run.designated;
    return e?.designatedUntil>elapsed&&e.hp>0&&!e.flee&&!e.ingress?e:null;
  }
  function bonus(origin,e){
    return .3*clamp((dist(origin,e)-180)/210,0,1);
  }
  function mark(c,e){
    const r=e.r+11,span=(e.designatedUntil-elapsed)*.44;
    c.save();c.translate(e.x,e.y);
    c.strokeStyle='#c4b0ff';c.lineWidth=2;
    for(let i=0;i<4;i++){
      c.rotate(Math.PI/2);c.beginPath();c.arc(0,0,r,-span/2,span/2);
      c.moveTo(r-5,0);c.lineTo(r+5,0);c.stroke();
    }
    c.restore();
  }
  return {priorityRange,designate,active,bonus,mark};
})();

// Breach Charge uses actual travel after terrain resolution. Only scan on dash frames.
const Kodiak=(()=>{
  const targets=new Set(['light','apc','tank','mech','turret']);
  const radius=180;
  function protect(run){run.closeUntil=elapsed+2}
  function sweep(run,dt,duration){
    const x=run.ramX,y=run.ramY,dx=p.x-x,dy=p.y-y,len2=dx*dx+dy*dy;
    run.ramX=p.x;run.ramY=p.y;
    if(!(len2>0)||dx*p.dx+dy*p.dy<=0)return;
    for(const e of enemies){
      if(e.hp<=0||e.ingress||e.kodiakDash===p.structureDash||!targets.has(e.id))continue;
      const ex=e.x-x,ey=e.y-y,dot=ex*dx+ey*dy;
      if(dot<0)continue;
      const t=Math.min(1,dot/len2),reach=p.r+e.r;
      if((ex-t*dx)**2+(ey-t*dy)**2>reach*reach)continue;
      // First contact along the segment, including the final dash frame.
      const disc=dot*dot-len2*(ex*ex+ey*ey-reach*reach);
      const entry=clamp((dot-Math.sqrt(Math.max(0,disc)))/len2,0,1);
      const progress=clamp(1-(p.dash-entry*Math.min(dt,p.dash))/duration,0,1);
      e.kodiakDash=p.structureDash;
      hitEnemy(e,90+90*progress,.6,{x,y});
      protect(run);run.ramUntil=elapsed+.45;
      const ix=x+entry*dx,iy=y+entry*dy;
      burst((ix+e.x)/2,(iy+e.y)/2,'#ffad56',9);
      shake=Math.max(shake,3+progress*3);
    }
  }
  return {sweep,protect,radius};
})();

// A stable firing position or the landing guard powers both Bastion systems.
// Test displacement again before combat because the campaign tick follows fire.
const Bastion=(()=>{
  const reload=5,setup=.75;
  function online(run){
    return !p.dash&&(p.guard>0||(run.stationary>=setup&&p.x===run.lastX&&p.y===run.lastY));
  }
  const remaining=run=>Math.max(0,(run.apsReady||0)-elapsed);
  function intercept(run,b,distance){
    if(!online(run)||remaining(run)>0||p.inv>0||state!=='play'||p.hp<=0)return false;
    run.apsReady=elapsed+reload;
    run.interceptUntil=elapsed+.55;
    const x=b.px+Math.cos(b.a)*distance,y=b.py+Math.sin(b.a)*distance;
    burst(x,y,'#8ce6ff',9);
    fx.push({type:'ring',x,y,r:42,color:'#b8f6ff',life:.23,max:.23});
    return true;
  }
  return {online,intercept,remaining,reload,setup};
})();

// Share one impact record across every projectile from a trigger pull.
// A single hit can feed other mounts, never its own weapon or a future cycle.
const Vanguard=(()=>{
  function relay(impact){
    impact.canRelay=false;
    const source=p.weapons.find(w=>w.id===impact.weapon);
    if(!source||(source.relayReady||0)>elapsed)return;
    let advanced=false;
    for(const other of p.weapons){
      if(other===source||!(other.cd>0))continue;
      other.cd=Math.max(0,other.cd-getWeapon(other).rate*.2);
      other.relayPulse=elapsed+.38;
      advanced=true;
    }
    if(!advanced)return;
    source.relayReady=elapsed+1.5;
    continuous.relayUntil=elapsed+.55;
  }
  function land(run){
    run.assaultUntil=elapsed+2;
  }
  // Only combat specs receive the temporary reach. Keep card previews stock.
  function spec(w){
    const q=getWeapon(w);
    if(continuous?.assaultUntil>elapsed)q.range*=1.25;
    return q;
  }
  return {relay,land,spec};
})();

// Only dash endpoints scan the enemy list. Track a tag on the actual unit
// so subsequent spawns, friendly fire and terrain hits never inherit it.
const Wraith=(()=>{
  const radius=300;
  function sweep(run){
    run.slipUntil=elapsed+1.5;
    for(const e of enemies){
      if(e.hp<=0||e.ingress||e.flee)continue;
      const dx=e.x-p.x,dy=e.y-p.y;
      if(dx*dx+dy*dy<=radius*radius)e.reconUntil=elapsed+3;
    }
    if(!RewardCards.reduced()&&fx.length<220)
      fx.push({type:'ring',x:p.x,y:p.y,r:(radius-5)/.85,color:'#7df3bf',life:.32,max:.32});
  }
  function move(run,dt){
    const distance=Math.hypot(p.x-(run.trackX??p.x),p.y-(run.trackY??p.y));
    run.trackX=p.x;run.trackY=p.y;
    run.travel=distance>p.speed*dt*.35?(run.travel||0)+dt:0;
    if(run.travel>=.6)run.slipUntil=elapsed+1.5;
  }
  function mark(c,e){
    const r=e.r+5,d=Math.min(8,r*.4);
    c.save();c.translate(e.x,e.y);
    c.globalAlpha=Math.min(.95,(e.reconUntil-elapsed)*3);
    c.strokeStyle='#7df3bf';c.lineWidth=2;c.beginPath();
    c.moveTo(-r,-r+d);c.lineTo(-r,-r);c.lineTo(-r+d,-r);
    c.moveTo(r,r-d);c.lineTo(r,r);c.lineTo(r-d,r);
    c.stroke();c.restore();
  }
  return {sweep,move,mark};
})();

// Simulation seconds. One capacitor recharges at a time.
const OperationDash=(()=>{
  const profiles={
    scout:{name:'Vector jets',cooldown:3.5,duration:.2,start:3.9,end:3.3,hint:'Steer mid-dash to curve around danger.'},
    assault:{name:'Line drive',cooldown:4.5,duration:.25,start:3.2,end:3.2,hint:'Steady speed in the chosen direction.'},
    marksman:{name:'Break contact',cooldown:4,duration:.25,start:4.2,end:1.8,hint:'Release movement to dash away from your aim.'},
    breacher:{name:'Breach charge',cooldown:5,duration:.35,start:1.8,end:3.8,hint:'Accelerate into ground armor for a harder impact.'},
    heavy:{name:'Armored thrust',cooldown:6,duration:.2,start:3.5,end:2.5,hint:'Short burst, then 40% damage reduction for 1s.'}
  };
  const capacity=()=>1+(p.systems?.reserve||0);
  const period=()=>profiles[p.m.id].cooldown*(continuous?.combat?.cooldown??1)*(1-(p.systems?.cooling||0)/100);
  function recharge(seconds){
    if(!p.dashcd)return;
    p.dashcd-=seconds;
    while(p.dashcd<=1e-8){
      if(++p.charges>=capacity()){p.dashcd=0;return}
      p.dashcd+=period();
    }
  }
  function start(x,y){
    if(p.dash>0||!p.charges)return;
    const profile=profiles[p.m.id];
    const neutral=p.m.id==='marksman'?(p.torso??p.body)+Math.PI:p.body;
    const a=Math.hypot(x,y)<.1?neutral:Math.atan2(y,x);
    p.structureDash=(p.structureDash||0)+1;
    p.dx=Math.cos(a);p.dy=Math.sin(a);p.dash=profile.duration;
    p.charges--;
    if(!p.dashcd)p.dashcd=period();
    if(p.m.id==='breacher'){continuous.ramX=p.x;continuous.ramY=p.y}
    if(p.m.id==='scout')Wraith.sweep(continuous);
    continuous.braced=false;continuous.stationary=0;
    if(p.systems?.loader)for(const w of p.weapons)w.cd=Math.max(0,w.cd*(1-p.systems.loader/100));
    burst(p.x,p.y,'#99cbbb',8);
  }
  function thrust(x,y,dt){
    const profile=profiles[p.m.id];
    if(p.m.id==='scout'&&Math.hypot(x,y)>.1){
      const a=turnToward(Math.atan2(p.dy,p.dx),Math.atan2(y,x),dt*8);
      p.dx=Math.cos(a);p.dy=Math.sin(a);
    }
    const progress=1-(p.dash-Math.min(p.dash,dt)/2)/profile.duration;
    return profile.start+(profile.end-profile.start)*progress;
  }
  function tick(dt){
    recharge(dt);
    p.guard=Math.max(0,(p.guard||0)-dt);
    if(p.dash>0&&p.m.id==='breacher')Kodiak.sweep(continuous,dt,profiles.breacher.duration);
    if(p.dash>0&&p.dash<=dt+1e-8){
      p.dash=0;
      if(continuous.combat?.landing)p.inv=Math.max(p.inv,continuous.combat.landing+dt);
      if(p.m.id==='scout')Wraith.sweep(continuous);
      if(p.m.id==='heavy'){
        p.guard=1;
        continuous.lastX=p.x;continuous.lastY=p.y;
      }
      if(p.m.id==='assault')Vanguard.land(continuous);
      if(p.m.id==='marksman')Longbow.designate(continuous);
    }else if(p.dash>0)p.dash-=dt;
  }
  function hud(){
    const count=(p.charges??capacity())+'/'+capacity();
    const wait=p.dashcd?' '+(Math.ceil(p.dashcd*10)/10).toFixed(1)+'s':'';
    $('dashtext').textContent='DASH '+count+wait;
    $('dash').textContent='DASH '+count+(wait?'\n'+wait.trim():'');
    $('dash').style.opacity=p.charges===0||p.dash>0?'.64':'1';
  }
  // Integral of the remaining linear thrust ramp on clear terrain.
  function breachReach(){
    const {start,end,duration}=profiles.breacher;
    const seconds=p.dash>0?p.dash:duration;
    return p.speed*seconds*(end-(end-start)*seconds/(2*duration));
  }
  return {profiles,capacity,period,recharge,start,thrust,tick,hud,breachReach};
})();

// One uninterrupted operation. Wave is only a compatibility input for combat scaling.
function createContinuousRun(ui,map='forest',drill=false,chassisId='assault',starter=null){
  const frontier=createFrontier(map);
  const stage=operationRoutes.findIndex(pair=>pair.includes(map));
  const run={chassisId:!drill&&ResearchBank.owned(chassisId)?chassisId:'assault',paid:{},receipt:drill?null:ResearchBank.sectorId(),earned:0,frontier,map,stage,drill,history:[],boss:Commanders.roster[map],options:drill?null:operationRoutes[stage+1],sectorIndex:stage===0?0:map==='city'?1:2,
    title:operationNames[map],priorTime:0,level:1,installs:0,rerolls:2,pods:[],recovered:0,secured:false,
    commander:null,exit:null,progress:0,cards:null,bonus:false,director:createDirector(stage>0,map),events:createBattlefieldEvents(),orders:createCoordination(),
    service:0,installTime:0,dropDue:0,requested:0};
  run.starter=!drill&&Object.hasOwn(WEAPONS,starter)?starter:MECHS.find(m=>m.id===run.chassisId).starter;
  function supply(dt){
    if(run.requested && elapsed>=run.dropDue){
      const q=objectiveSite(145,430,38,p,'supply',run.pods.at(-1));
      run.dropDue=elapsed+4;
      if(q){
        run.pods.push({...q,arrival:2.4,phase:'incoming',marker:'SUPPLY INBOUND'});
        run.requested--;
        toast('ORBITAL SUPPLY // INBOUND');
        cue73('objectiveIn',null,700,1);
      }
    }
    for(const pod of run.pods){
      if(pod.arrival>0){
        pod.arrival=Math.max(0,pod.arrival-dt);
        if(!pod.arrival){
          pod.phase='active';pod.marker='SUPPLY POD';
          burst(pod.x,pod.y,'#eac779',20);
          landingAudio77('supply',pod);
        }
      }else if(dist(p,pod)<p.r+34){
        run.pods.splice(run.pods.indexOf(pod),1);
        run.recovered++;
        p.hp=Math.min(p.maxhp,p.hp+p.maxhp*.25);
        offer(true);
        return;
      }
    }
  }
  function offer(bonus){
    run.banning=false;
    run.bonus=bonus;
    run.cards=Requisitions.draft(run,bonus);
    setState('requisition');
    ui.reveal(run);
  }
  function mission(dt){
    if(frontier.uplink && !run.secured && elapsed>=110 && (!objective||objective.phase==='expired')){
      objective={frontierSite:frontier.uplink,kind:'hold',phase:'pending',delay:1,time:Infinity,progress:0,done:false,reroutes:0,arrival:0,wait:0};
    }
    if(!run.secured && objective?.phase==='complete'){
      run.secured=true;
      ResearchBank.bank(run,'objective');
      run.requested++;
    }
    if(run.secured && (drill||elapsed>=540) && !run.commander){
      Commanders.deploy(run);
    }
    Commanders.update(run);
    if(run.commander?.hp<=0)ResearchBank.bank(run,'commander');
    if(run.commander?.hp<=0&&!run.exit&&!dying.some(d=>d.unit===run.commander)){
      if(drill){finish(true);return}
      const q=frontier.lz;
      run.exit={...q,phase:'active',marker:'EXTRACT',pursuitAt:elapsed+20};
      toast('EXTRACT // 20s UNTIL PURSUIT');
    }
    if(run.exit){
      run.progress=dist(p,run.exit)<64?run.progress+dt:0;
      run.exit.marker='EXTRACT • '+Math.ceil(Math.max(0,3-run.progress))+' s';
      if(run.progress>=3){
        ResearchBank.bank(run,'extract');
        if(!run.options)ResearchBank.bank(run,'clear');
        finish(true);
      }
    }
  }
  function tick(dt){
    if(run.chassisId==='scout')Wraith.move(run,dt);
    if(run.chassisId==='heavy'||p.systems?.brace){
      const still=!p.dash&&p.x===run.lastX&&p.y===run.lastY;
      run.lastX=p.x;run.lastY=p.y;
      run.stationary=still?(run.stationary||0)+dt:0;
      run.braced=!!p.systems?.brace&&run.stationary>=1;
    }
    // Recover a damaged reactor only after breaking contact.
    if(elapsed-p.lastHit>9 && p.hp<p.maxhp*.55)p.hp=Math.min(p.maxhp*.55,p.hp+dt*p.maxhp*.018);
    run.installTime=Math.max(0,run.installTime-dt);
    ageCasualties(run);
    wave=drill?stage*4+4:stage*4+Math.min(4,1+Math.floor(elapsed/150));
    if(!drill)run.director.advance(elapsed,run);
    mission(dt);
    if(drill)return;
    if(state!=='play')return;
    supply(dt);
    if(state!=='play'||elapsed<run.service)return;
    const cost=Requisitions.cost(run.level);
    if(scrap>=cost){
      scrap-=cost;
      run.level++;
      if([4,9,15].includes(run.level))run.requested++;
      offer(false);
    }
  }
  function choose(card){
    if(!Requisitions.install(run,card))return;
    run.service=elapsed+4;
    run.installTime=1.3;
    run.installCard=card;
    run.reduceFx=RewardCards.reduced();
    p.hp=Math.min(p.maxhp,p.hp+p.maxhp*(run.combat?.repair??.13));
    p.inv=Math.max(p.inv,.85);
    setState('play');
    if(!run.reduceFx)burst(p.x,p.y,card.color,16);
    if(!run.reduceFx)fx.push({type:'ring',x:p.x,y:p.y,r:90,life:.55,max:.55,color:card.color});
    RewardCards.signal(run,card);
    toast('INSTALLED // '+card.name.toUpperCase());
    updateHUD();
  }
  function advance(destination){
    if(!run.options?.includes(destination)||continuous!==run||state!=='end'||run.progress<3||run.aborted)return;
    // Only durable build fields cross the boundary. Never retain a target, a burst or a cooldown.
    const chassis={};
    for(const key of ['hp','maxhp','armor','speed','power','magnet','up','chassisHistory','systems'])chassis[key]=p[key];
    const weapons=p.weapons.map(({id,lv,components,fieldHistory,experimental})=>
      ({id,lv,components,fieldHistory,experimental,cd:0}));
    const next=createContinuousRun(ui,destination);
    next.combat=run.combat;next.chassisId=run.chassisId;next.starter=run.starter;
    for(const key of ['level','installs','rerolls','banned','recovered'])next[key]=run[key];
    next.priorTime=run.priorTime+elapsed;
    next.history=run.history.concat(record());
    const carry={chassis,weapons,scrap,kills,auto};
    continuous=next;
    next.deploy(carry);
  }
  function record(){
    return {cores:run.earned,paid:{...run.paid},title:run.title,time:elapsed,kills:kills-(run.initialKills||0),boss:run.boss.name,encountered:!!run.commander,down:run.commander?.hp<=0};
  }
  function deploy(carry){
    selected=run.chassisId;startMap=map;
    meta={best:0,cores:0,perks:{}};
    startRun();
    scrap=0;
    p.magnet=155;
    // Snapshot only on the first deployment. Sector transfers already carry these stats.
    if(!drill&&!carry){
      const tech=run.combat=ResearchBank.equipment();
      p.hp+=tech.hull;p.maxhp+=tech.hull;p.armor+=tech.armor;
      p.power+=p.m.damage*tech.power;p.speed+=p.m.speed*tech.speed;
      p.magnet+=tech.pickup;run.rerolls+=tech.reroll;
    }
    if(carry){
      Object.assign(p,carry.chassis,{weapons:carry.weapons});
      scrap=carry.scrap;kills=carry.kills;auto=carry.auto;
      wave=stage*4+1;
    }
    p.charges=OperationDash.capacity();
    if(run.chassisId==='heavy'){run.lastX=p.x;run.lastY=p.y}
    run.initialKills=kills;
    if(drill){
      run.secured=true;
      mountWeapon('machine');mountWeapon('missile');
      for(const w of p.weapons)for(const id of ['damage','cycle','range']){
        applyWeaponComponent(w,{id,units:4+stage*2,grade:'Drill'});
      }
      for(const id of ['armor','hull','power'])applyChassisComponent({id,units:4+stage*2,grade:'Drill'});
    }else if(frontier.depot){
      // The depot occupies a reserved yard before the first reinforcement arrives.
      objective={...frontier.depot,kind:'depot',phase:'active',time:Infinity,progress:0,done:false};
      activateObjective(objective);
      objective.prop.hp=objective.prop.maxhp=1800;
      toast(run.title.toUpperCase()+' // DESTROY EAST DEPOT');
    }
    updateHUD();
  }
  return Object.assign(run,{deploy,advance,record,tick,choose,salvage:run.director.salvage,
    ban(card){
      if(state!=='requisition'||run.banned||!run.cards?.includes(card))return;
      run.banned=card.id;
      run.banning=false;
      offer(run.bonus);
    },
    reroll(){
      if(state!=='requisition'||!run.cards||!run.rerolls)return;
      run.rerolls--;
      offer(run.bonus);
    },
    dashHUD:OperationDash.hud,hud:()=>ui.hud(run),markers:c=>ui.markers(run,c),drawWorld:c=>ui.world(run,c),
    pause:()=>ui.pause(run),finish:win=>ui.finish(run,win)});
}
