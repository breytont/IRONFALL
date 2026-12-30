// One uninterrupted operation. Wave is only a compatibility input for combat scaling.
function createContinuousRun(ui,map='forest',drill=false,chassisId='assault'){
  const frontier=createFrontier(map);
  const stage=operationRoutes.findIndex(pair=>pair.includes(map));
  const run={chassisId:!drill&&ResearchBank.owned(chassisId)?chassisId:'assault',paid:{},earned:0,frontier,map,stage,drill,history:[],boss:Commanders.roster[map],options:drill?null:operationRoutes[stage+1],sectorIndex:stage===0?0:map==='city'?1:2,
    title:operationNames[map],priorTime:0,level:1,installs:0,rerolls:2,pods:[],recovered:0,secured:false,
    commander:null,exit:null,progress:0,cards:null,bonus:false,director:createDirector(stage>0,map),events:createBattlefieldEvents(),orders:createCoordination(),
    service:0,installTime:0,dropDue:0,requested:0};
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
    if(p.systems?.brace){
      const still=!p.dash&&p.x===run.lastX&&p.y===run.lastY;
      run.lastX=p.x;run.lastY=p.y;
      run.stationary=still?(run.stationary||0)+dt:0;
      run.braced=run.stationary>=1;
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
    p.hp=Math.min(p.maxhp,p.hp+p.maxhp*.13);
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
    next.chassisId=run.chassisId;
    for(const key of ['level','installs','rerolls','banned','recovered'])next[key]=run[key];
    next.priorTime=run.priorTime+elapsed;
    next.history=run.history.concat(record());
    const carry={chassis,weapons,scrap,kills,auto};
    continuous=next;
    next.deploy(carry);
  }
  function record(){
    return {cores:run.earned,title:run.title,time:elapsed,kills:kills-(run.initialKills||0),boss:run.boss.name,down:run.commander?.hp<=0};
  }
  function deploy(carry){
    selected=run.chassisId;startMap=map;
    meta={best:0,cores:0,perks:{}};
    startRun();
    scrap=0;
    p.magnet=155;
    if(carry){
      Object.assign(p,carry.chassis,{weapons:carry.weapons});
      scrap=carry.scrap;kills=carry.kills;auto=carry.auto;
      wave=stage*4+1;
    }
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
    hud:()=>ui.hud(run),markers:c=>ui.markers(run,c),drawWorld:c=>ui.world(run,c),
    pause:()=>ui.pause(run),finish:win=>ui.finish(run,win)});
}
