// One uninterrupted operation. Wave is only a compatibility input for combat scaling.
function createContinuousRun(ui){
  const run={level:1,installs:0,rerolls:2,pods:[],recovered:0,secured:false,
    commander:null,exit:null,progress:0,cards:null,bonus:false,next:0,packet:0,
    service:0,installTime:0,dropDue:0,requested:0};
  const pools=[
    ['inf'],['inf','light'],['inf','light','apc'],['inf','vtol','light'],
    ['tank','inf','apc','light'],['tank','vtol','inf'],['mech','tank','light','inf'],
    ['vtol','apc','mech','tank'],['tank','mech','vtol','inf']
  ];
  function reinforce(){
    const band=Math.min(8,Math.floor(elapsed/60));
    wave=band+1;
    const cap=run.exit?12:run.commander?20:22+band*3;
    if(elapsed<run.next||enemies.length>=cap)return;
    const pool=pools[band],index=run.packet++;
    const id=index%2===0?'inf':pool[Math.floor(Math.random()*pool.length)];
    const size=id==='inf'?Math.min(5+Math.floor(band/3),cap-enemies.length):1;
    const special=band>=3&&index%10===4?'mortar':band>=3&&index%10===8?'radio':band&&index%4===2?'rocketInf':undefined;
    if(index<2)spawnGroup({id,size,charge:true});
    else spawnFormationGroup({id,size,special,charge:id==='inf'&&!special&&index%6===0});
    const rest=elapsed%75>57;
    run.next=elapsed+(rest?9:Math.max(4.8,7.5-band*.42))*(run.commander?1.45:1);
  }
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
    if(!run.secured && elapsed>=110 && (!objective||objective.phase==='expired')){
      objective={kind:'hold',phase:'pending',delay:1,time:Infinity,progress:0,done:false,reroutes:0,arrival:0,wait:0};
    }
    if(!run.secured && objective?.phase==='complete'){
      run.secured=true;
      run.requested++;
    }
    if(run.secured && elapsed>=540 && !run.commander){
      run.commander=spawn('boss');
      run.commander.commander=true;
      toast('SIEGE COLOSSUS // BREAK THE GUNS');
      cue73('objectiveIn',null,700,1);
    }
    if(run.commander?.hp<=0&&!run.exit&&!dying.some(d=>d.unit===run.commander)){
      const q=objectiveSite(320,820,62,p,'supply')||{x:W/2,y:H/2};
      run.exit={...q,phase:'active',marker:'EXTRACT'};
      toast('COMMANDER DOWN // MOVE TO EXTRACTION');
    }
    if(run.exit){
      run.progress=dist(p,run.exit)<64?run.progress+dt:0;
      run.exit.marker='EXTRACT • '+Math.ceil(Math.max(0,3-run.progress))+' s';
      if(run.progress>=3)finish(true);
    }
  }
  function tick(dt){
    // Recover a damaged reactor only after breaking contact.
    if(elapsed-p.lastHit>9 && p.hp<p.maxhp*.55)p.hp=Math.min(p.maxhp*.55,p.hp+dt*p.maxhp*.018);
    run.installTime=Math.max(0,run.installTime-dt);
    reinforce();
    mission(dt);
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
    p.hp=Math.min(p.maxhp,p.hp+p.maxhp*.13);
    p.inv=Math.max(p.inv,.85);
    setState('play');
    burst(p.x,p.y,card.color,16);
    fx.push({type:'ring',x:p.x,y:p.y,r:90,life:.55,max:.55,color:card.color});
    cue73('objectiveComplete',null,700,1);
    toast('INSTALLED // '+card.name.toUpperCase());
    updateHUD();
  }
  function deploy(){
    selected='assault';startMap='forest';
    meta={best:0,cores:0,perks:{}};
    startRun();
    scrap=0;
    p.magnet=155;
    updateHUD();
  }
  return Object.assign(run,{deploy,tick,choose,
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
