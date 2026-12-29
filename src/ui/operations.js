// Opt in explicitly. The command deck, sandbox and inspection URLs keep their own boot paths.
if(!sandbox101 && sandboxParams101.get('mode')==='continuous' && !sandboxParams101.get('inspect')){
  const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  function screenOps(kicker,title,body,footer){
    $('op-salute').innerHTML='';
    delete panel.dataset.clearance;
    panel.dataset.screen='operations';
    panel.innerHTML='<div class="op-kicker">'+kicker+'</div><h2>'+title+'</h2>'+body+
      '<div class="op-actions">'+footer+'</div>';
    panel.scrollTop=0;
  }
  function launchDrill(map){
    continuous=createContinuousRun(ui,map,true);
    continuous.deploy();
  }
  function drills(){
    setState('briefing');
    const maps=operationRoutes.flat();
    screenOps('PROVING GROUND   /   V'+BUILD_VERSION,'Commander drills',
      '<p>Solo engagement • Vanguard with autocannon, machine gun and guided missiles. Equipment scales by operation. No saves or rewards.</p>'+
      maps.map(map=>'<div class="op-actions"><button id="drill-'+map+'">'+Commanders.roster[map].name+' ›</button><span>'+operationNames[map]+'</span></div>').join(''),
      '<a href="?mode=continuous">Continuous Operations</a>');
    for(const map of maps)$('drill-'+map).onclick=()=>{if(state==='briefing')launchDrill(map)};
  }
  function ledger(r){
    if(r?.drill)return '';
    const total=ResearchBank.read();
    const earned=r?r.history.reduce((sum,item)=>sum+item.cores,r.earned):0;
    const note=ResearchBank.temporary?'Storage unavailable or incompatible. Session only.':
      'Saved on this device. Spending opens in a later update.';
    const a=ResearchBank.awards;
    return '<section class="op-bank"><header><b>RESEARCH CORES</b>'+
      (r?'<span>Run +'+earned+'</span>':'')+'<strong>'+total+(ResearchBank.temporary?' session':' banked')+'</strong></header>'+
      '<div>'+Object.entries({Objective:a.objective,Commander:a.commander,Extraction:a.extract,'Full clear':a.clear}).map(([name,n],i)=>
        '<span class="'+(r?.paid[Object.keys(a)[i]]?'earned':'')+'">'+name+' <b>+'+n+'</b></span>').join('')+'</div>'+
      '<small>'+note+'</small></section>';
  }
  function ready(){
    setState('briefing');
    screenOps('IRONFALL   /   OPERATION 01 / 03     •     V'+BUILD_VERSION,'Choose drop zone',
      '<div class="op-map keyart09"><b>CONTINUOUS OPERATIONS</b><span>VANGUARD &nbsp; / &nbsp; AUTOCANNON</span></div>'+
      '<p>Verdant Frontier • woodland • Siege Colossus<br>Saffron Wastes • open desert • Scorpion tank<br>Keep your hull and upgrades through three operations.</p>'+
      '<p>Hold the north uplink for 8 seconds from 1:50. Defeat the sector commander from minute 9, then hold the south landing zone for 3 seconds.</p>'+
      ledger()+
      '<small>WASD / arrows or touch stick • Space to dash • Automatic fire • Run progress resets on defeat</small>',
      '<a href="?mode=continuous&preview=commanders">Commander drills</a><a href="./">Campaign</a><button id="op-desert">Saffron Wastes ›</button><button id="op-start" class="primary">Verdant Frontier ›</button>');
    const launch=map=>{if(state==='briefing'){continuous=createContinuousRun(ui,map);continuous.deploy()}};
    $('op-start').onclick=()=>launch('forest');
    $('op-desert').onclick=()=>launch('desert');
  }
  function present(batch,kicker,title,footer,bonus){
    const scene=RewardCards.celebrate(batch);
    screenOps(kicker,scene.title||title,
      '<div class="op-cards'+(bonus?' pod-issue':'')+'">'+batch.map(RewardCards.markup).join('')+'</div>',footer);
    if(scene.scene){
      panel.dataset.clearance=Math.max(...batch.map(c=>c.tier));
      $('op-salute').innerHTML=scene.scene;
    }
    batch.forEach(RewardCards.paint);
    return scene.title||title;
  }
  function reveal(r){
    const batch=r.cards;
    const title=present(batch,(r.bonus?'ORBITAL SUPPLY   /   25% REPAIR':'REQUISITION  /  LEVEL '+r.level)+'   •   SIMULATION PAUSED',
      r.bonus?'Supply pod • Rare or better':batch[0].pair?'Choose a conversion or keep your current weapon':'Select field upgrade',
      '<small>Tap or press 1 / 2 / 3 &nbsp; • &nbsp; '+Math.ceil(p.hp)+' / '+p.maxhp+' HP</small>'+
      (r.banned?'':'<button id="op-ban">Exclude one</button>')+
      '<button id="op-roll" '+(r.rerolls?'':'disabled')+'>Reroll × '+r.rerolls+'</button>',r.bonus);
    batch.forEach((c,i)=>$('op-'+i).onclick=()=>r.banning?r.ban(c):r.choose(c));
    if(!r.banned)$('op-ban').onclick=()=>{
      r.banning=!r.banning;
      $('op-ban').textContent=r.banning?'Cancel':'Exclude one';
      panel.querySelector('h2').innerHTML=r.banning?'Exclude from this run':title;
    };
    $('op-roll').onclick=()=>{if(batch===r.cards)r.reroll()};
    RewardCards.signal(r);
  }
  // One silhouette per radio net. Keep attack warnings and event traffic
  // in the same HUD slot so they never obscure one another.
  const insignia={
    foot:'M2 9 16 2 30 9V15L16 8 2 15ZM2 20 16 13 30 20V26L16 19 2 26Z',
    armor:'M2 15H30V22L26 26H6L2 22ZM7 13L11 7H21L23 9H32V12H22V13Z',
    air:'M14 4L16 1 18 4 19 12 31 18V21L19 18 18 25 22 28V30L16 28 10 30V28L14 25 13 18 1 21V18L13 12Z',
    mech:'M8 5H24V14L19 18H13L8 14ZM1 8H6V20H1ZM26 8H31V20H26ZM8 18L14 21 12 29H4ZM24 18L18 21 20 29H28Z',
    heavy:'M2 3H30V16L16 30 2 16ZM7 8V14L16 23 25 14V8H21V13L16 18 11 13V8Z'
  };
  function radio(signal,q){
    const left=Math.ceil(q.first-elapsed);
    const phase=left>0?'warning':q.contact?'contact':'inbound';
    const status=left>0?'IN '+left+'s':q.contact?'CONTACT':q.sent?'INBOUND':'STAGING';
    const key=q.name+q.directions+status;
    if(signal.dataset.report===key)return;
    signal.dataset.report=key;signal.dataset.phase=phase;
    signal.hidden=false;
    signal.innerHTML='<svg aria-hidden="true" viewBox="0 0 32 32"><path fill="currentColor" fill-rule="evenodd" d="'+insignia[q.kind]+'"/></svg>'+
      '<span><b>'+q.name+'</b><small>'+q.dispatch+'</small></span>'+
      '<strong>'+q.directions+'<small>'+status+'</small></strong>';
  }
  function hud(r){
    const cost=Requisitions.cost(r.level);
    $('wavelabel').textContent=clock(elapsed)+'  /  LV '+r.level;
    $('enemytext').textContent=enemies.reduce((n,e)=>n+Number(!e.ingress&&!e.flee&&e.hp>0),0)+' hostiles';
    $('scraptext').textContent=r.drill?'DRILL':'◆ '+scrap+' / '+cost;
    $('scraptext').style.setProperty('--filled',Math.min(100,scrap*100/cost)+'%');
    const signal=$('fieldEvent'),sc=r.commander?.scorpion;
    const air=r.commander?.osprey;
    const forge=r.commander?.hp>0&&r.commander.foundry;
    const flight=r.commander?.spotter;
    const siege=r.commander?.castellan;
    const message=siege&&elapsed<siege.until?'CASTELLAN • '+siege.pattern:
      flight&&elapsed<flight.until?'SPOTTER • '+(flight.following?'SECOND PASS':flight.pattern)+' ×'+flight.count:
      forge&&forge.mode!=='hunt'?(forge.mode==='vent'?'FOUNDRY • DISCHARGE':'FOUNDRY • CHARGE'):air&&r.commander.hp>0&&air.mode==='line'?'OSPREY • INBOUND':sc&&r.commander.hp>0&&sc.mode==='prime'?'SCORPION • BOOST':r.events.label(elapsed);
    if(r.events.signal&&!r.commander)radio(signal,r.events.signal);
    else if(signal.dataset.report||signal.textContent!==message){
      delete signal.dataset.report;delete signal.dataset.phase;
      signal.textContent=message;
      signal.hidden=!message;
    }
    const task=$('objective90');
    task.hidden=false;
    task.textContent=r.exit?(elapsed<r.exit.pursuitAt?'EXTRACT • PURSUIT IN '+Math.ceil(r.exit.pursuitAt-elapsed)+'s':'EXTRACT • PURSUIT ACTIVE'):r.commander?r.boss.name.toUpperCase()+' • '+Math.max(0,Math.ceil(100*r.commander.hp/r.commander.maxhp))+'%':
      r.drill?r.boss.name:r.secured?'COMMANDER IN '+clock(Math.max(0,Math.ceil(540-elapsed))):
      r.frontier.depot?'EAST DEPOT • '+(objective?.prop?objectiveHealthPercent(objective.prop):100)+'%':objective?.phase==='active'?
      'CAPTURE UPLINK • '+Math.min(100,Math.floor(objective.progress*100/OBJECTIVE_CONFIG.hold))+'%':
      elapsed>=110?'UPLINK INBOUND':'NORTH UPLINK IN '+clock(Math.ceil(110-elapsed));
    if(!r.exit&&elapsed<15)task.textContent+='  /  PAUSE FOR MAP';
  }
  function markers(r,c){
    const mark=o=>drawObjectiveMarker(c,o,p,camera,scale,vw,vh,elapsed);
    for(const pod of r.pods)mark(pod);
    if(r.exit)mark(r.exit);
    else if(r.commander?.hp>0)mark({x:r.commander.x,y:r.commander.y,marker:r.boss.name.toUpperCase()});
  }
  function world(r,c){
    for(const pod of r.pods){
      drawObjectiveWorld(c,pod,elapsed);
      if(!pod.arrival)objectivePod(c,pod.x,pod.y,1.3,elapsed);
    }
    if(r.exit){
      const {x,y}=r.exit;
      drawExtraction48(c,x,y);
      c.save();c.lineWidth=4;c.strokeStyle='#7ff1bc';
      c.beginPath();c.arc(x,y,64,0,TAU);c.stroke();
      c.fillStyle='#7ff1bc38';c.beginPath();c.moveTo(x,y);c.arc(x,y,64,-Math.PI/2,TAU*r.progress/3-Math.PI/2);c.fill();c.restore();
    }
    if(r.installTime>0){
      const t=1-r.installTime/1.3;
      RewardCards.sparks(c,r,t);
      const x=p.x+Math.sin(7*t)*27,y=p.y-12-125*Math.pow(2*t-1,4);
      c.save();c.translate(x,y);
      c.fillStyle='#8b9994';c.fillRect(-11,-5,22,10);
      for(const side of [-1,1]){
        c.fillStyle='#283635';c.fillRect(side*10-4,-7,8,14);
        c.fillStyle='#90ffe0';c.fillRect(side*10-3,6,6,3);
      }
      if(t>.23&&t<.77){
        c.strokeStyle='#fff0b8';c.beginPath();c.moveTo(0,4);c.lineTo(p.x-x,p.y-y);c.stroke();
      }
      c.restore();
    }
  }
  function chart(r){
    const f=r.frontier;
    const roads=battlefieldRoads.map(road=>'<polyline points="'+road.points.join(' ')+'" stroke="'+
      (road.type==='main'?'#789489':'#435b51')+'" stroke-width="'+road.width*.58+'" fill="none"/>').join('');
    const pin=(o,name,color,offset=-130)=>'<circle cx="'+o.x+'" cy="'+o.y+'" r="64" fill="'+color+'"/>'+
      '<text x="'+o.x+'" y="'+(o.y+offset)+'" fill="'+color+'">'+name+'</text>';
    const q=r.events.signal;
    const arrows=q?q.ports.map(o=>'<path transform="translate('+o.x+' '+o.y+') rotate('+
      Math.atan2(o.ny,o.nx)*180/Math.PI+')" fill="#ffae52" stroke="#311c0f" stroke-width="18" d="M10 -100L215 0 10 100 56 0Z"/>').join(''):'';
    const svg='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="North up. White dot is your mech.">'+roads+
      (r.drill?'':pin(f.depot||f.uplink,r.secured?'SECURED':r.frontier.depot?'DEPOT':'UPLINK','#ffd47a')+pin(f.lz,'LZ','#ffd47a',216))+
      r.pods.map(o=>pin(o,'','#97c6ff')).join('')+
      (r.commander?.hp>0?pin(r.commander,'BOSS','#ff9182'):'')+
      arrows+'<circle cx="'+p.x+'" cy="'+p.y+'" r="82" fill="white" stroke="#152323" stroke-width="32"/></svg>';
    return '<div class="frontier-map"><div>'+svg+'<small>↑ North • White dot = you • Blue = pod</small></div>'+
      '<div>'+(q?'<strong class="op-threat">'+q.name+' • '+q.directions+'</strong><p>'+q.dispatch+'. Orange arrows mark entry roads.</p>':'')+'<strong>MISSION</strong><p>'+
      (r.exit?(r.frontier.depot?'Hold the west LZ for 3 seconds.':'Hold the south LZ for 3 seconds.'):r.commander?'Destroy '+r.boss.name+'.':
        r.secured?'Survive until 9:00.':r.frontier.depot?'Destroy the east depot. Close to 260 units to prioritize it with automatic fire.':'Hold the north uplink for 8 seconds when it goes online.')+
      '</p><small>After 9 seconds without a hit, field repairs restore up to 55% hull.</small></div></div>';
  }
  function pauseOps(r){
    if(state==='pause'){setState('play');return}
    if(state!=='play')return;
    setState('pause');
    const model=r.commander?.castellan?Castellan:r.commander?.spotter?Spotter:r.commander?.foundry?Foundry:r.commander?.osprey?Osprey:r.commander?.scorpion?Scorpion:null;
    screenOps(r.title+'   /   '+clock(elapsed),'Operation paused',
      chart(r)+ledger(r)+(model&&r.commander.hp>0?'<div style="display:flex;align-items:center;justify-content:center;gap:16px"><canvas id="sc-hull" width="300" height="244" style="width:140px;max-width:40%;height:auto"></canvas><div style="text-align:left">'+model.status(r.commander).split(' • ').join('<br>')+'</div></div>':'')+'<p>'+r.boss.name+' • '+r.boss.hint+'</p><p>'+p.m.name+' • '+Math.ceil(p.hp)+' HP • '+kills+' kills • '+r.installs+' installs</p><p>'+
      p.weapons.map(w=>WEAPONS[w.id].name+' LV '+w.lv+(w.experimental?' • '+Requisitions.kit(w.experimental).name:'')).join(' / ')+'</p>',
      '<button id="op-end">End trial</button><button class="primary" id="op-resume">Resume</button>');
    if(model&&r.commander.hp>0){
      const e=r.commander;
      if(e.castellan)Castellan.draw($('sc-hull').getContext('2d'),{...e,x:150,y:122,r:80,body:0,a:0,castellan:{...e.castellan,gap:null}});
      else if(e.spotter)Spotter.draw($('sc-hull').getContext('2d'),{...e,x:150,y:122,r:80,body:0,a:0});
      else if(e.foundry)Foundry.draw($('sc-hull').getContext('2d'),{...e,x:150,y:122,r:85,body:0,a:0,foundry:{...e.foundry,mode:'hunt'}});
      else if(e.osprey)Osprey.draw($('sc-hull').getContext('2d'),{...e,x:150,y:122,r:84,body:0,bank:0,bob:0,osprey:{...e.osprey,mode:'orbit'}});
      else Scorpion.draw($('sc-hull').getContext('2d'),{...e,x:141,y:122,r:106,a:0,body:0,scorpion:{...e.scorpion,mode:'patrol'}});
    }
    $('op-resume').onclick=()=>setState('play');
    $('op-end').onclick=()=>{if(confirm('End this trial?')){r.aborted=true;finish(false)}};
  }
  function result(r,win){
    setState('end');
    if(r.drill){
      screenOps(r.title+'   /   '+clock(elapsed),r.aborted?'Drill ended':win?'Commander destroyed':'Vanguard lost',
        '<p>'+r.boss.name+' • '+r.boss.hint+'</p>',
        '<button id="op-roster">All drills</button><button class="primary" id="op-retry">Retry</button>');
      $('op-roster').onclick=drills;
      $('op-retry').onclick=()=>launchDrill(r.map);
      return;
    }
    const next=win&&r.options;
    const briefs={
      industrial:'Factory corridors • tank columns • east depot',
      city:'City blocks • massed infantry • north uplink',
      coast:'Cargo yards • VTOL flights • east depot',
      fort:'Bunker lines • heavy armor • east depot'
    };
    const time=clock(r.priorTime+elapsed);
    screenOps(r.title+'   /   '+clock(elapsed)+'   •   RUN '+time,
      next?'Choose operation 0'+(r.stage+2):win?'Three operations complete':r.aborted?'Trial ended':'Vanguard lost',
      ledger(r)+'<p>Level '+r.level+' • '+kills+' kills • '+r.installs+' upgrades • '+r.recovered+' pods</p>'+
      '<p>'+Math.ceil(p.hp)+' / '+p.maxhp+' HP • '+scrap+' scrap • '+r.rerolls+' rerolls</p>'+
      '<p>'+p.weapons.map(w=>WEAPONS[w.id].name+' LV '+w.lv+(w.experimental?' • '+Requisitions.kit(w.experimental).name:'')).join(' / ')+'</p>'+
      (next?'<p>Current hull and upgrades carry over. Defeat the sector commander from 9:00.</p>'+next.map(id=>'<p><b>'+operationNames[id]+'</b> • '+briefs[id]+' • '+Commanders.roster[id].name+'</p>').join(''):
      r.history.concat(r.record()).map(item=>'<p><b>'+item.title+'</b> • '+clock(item.time)+' • '+item.kills+' kills • +'+item.cores+' cores'+(item.down?' • '+item.boss+' destroyed':'')+'</p>').join('')+'<p>Peak hostiles this map • '+r.director.stats.peak+' / Battlefield events • '+r.events.log.filter(event=>event.sent).length+'</p>'),
      '<a href="./">Campaign</a><button id="op-again">New trial</button>'+
      (next?'<button id="op-alt">'+operationNames[next[1]]+' ›</button><button id="op-next" class="primary">'+operationNames[next[0]]+' ›</button>':''));
    if(next){
      $('op-next').onclick=()=>r.advance(next[0]);
      $('op-alt').onclick=()=>r.advance(next[1]);
    }
    $('op-again').onclick=ready;
  }
  const ui={hud,markers,world,reveal,pause:pauseOps,finish:result};
  window.addEventListener('keydown',e=>{
    if(state==='requisition'&&!e.repeat&&['1','2','3'].includes(e.key))$('op-'+(Number(e.key)-1)).click();
  });
  document.body.classList.add('continuous');
  // Separate visual test. The draft is never assigned to a playable run.
  function preview(tier){
    const rolls=[.2,.7,.88,.97,.995];
    let first=true;
    const batch=Requisitions.draft({level:1},false,()=>{
      if(!first)return .12;
      first=false;return rolls[tier];
    });
    present(batch,'EQUIPMENT PREVIEW   /   NO INSTALLATION','Standard equipment',
      '<a href="?mode=continuous">Play trial</a><button id="op-repeat">Replay</button>'+
      '<button class="primary" id="op-cycle">Next grade</button>',false);
    batch.forEach((card,i)=>$('op-'+i).onclick=()=>preview(tier));
    $('op-repeat').onclick=()=>preview(tier);
    $('op-cycle').onclick=()=>preview((tier+1)%rolls.length);
  }
  if(sandboxParams101.get('preview')==='commanders')drills();
  else if(sandboxParams101.get('preview')==='rewards'){
    continuous=createContinuousRun(ui);
    continuous.deploy();
    setState('briefing');
    preview(4);
  }else ready();
}
