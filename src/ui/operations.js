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
  function ready(){
    setState('briefing');
    screenOps('IRONFALL   /   FIELD TRIAL 01     •     V0.11.154','Verdant Frontier',
      '<div class="op-map keyart09"><b>CONTINUOUS OPERATIONS</b><span>VANGUARD &nbsp; / &nbsp; AUTOCANNON</span></div>'+
      '<p>Collect scrap for upgrades. Pause to mark an optional site. Take the northern junctions to disrupt air and artillery support, or head south for supplies and repairs.</p>'+
      '<p>Hold the north uplink for 8 seconds from 1:50. Destroy the Siege Colossus from minute 9, then hold the south landing zone for 3 seconds.</p>'+
      '<small>WASD / arrows or touch stick • Space to dash • Automatic fire • No campaign saves</small>',
      '<a href="./">Campaign</a><button id="op-start" class="primary">Deploy Vanguard ›</button>');
    $('op-start').onclick=()=>{if(state==='briefing'){continuous=createContinuousRun(ui);continuous.deploy()}};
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
      r.bonus?'Supply pod • Rare or better':'Select field upgrade',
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
  function hud(r){
    const cost=Requisitions.cost(r.level);
    $('wavelabel').textContent=clock(elapsed)+'  /  LV '+r.level;
    $('enemytext').textContent=enemies.reduce((n,e)=>n+Number(!e.ingress&&!e.flee&&e.hp>0),0)+' hostiles';
    $('scraptext').textContent='◆ '+scrap+' / '+cost;
    $('scraptext').style.setProperty('--filled',Math.min(100,scrap*100/cost)+'%');
    const signal=$('fieldEvent'),message=r.events.label(elapsed);
    if(signal.textContent!==message){
      signal.textContent=message;
      signal.hidden=!message;
    }
    const task=$('objective90');
    task.hidden=false;
    task.textContent=r.exit?(elapsed<r.exit.pursuitAt?'EXTRACT • PURSUIT IN '+Math.ceil(r.exit.pursuitAt-elapsed)+'s':'EXTRACT • PURSUIT ACTIVE'):r.commander?'COLOSSUS • '+Math.max(0,Math.ceil(100*r.commander.hp/r.commander.maxhp))+'%':
      r.secured?'COMMANDER IN '+clock(Math.ceil(540-elapsed)):objective?.phase==='active'?
      'CAPTURE UPLINK • '+Math.min(100,Math.floor(objective.progress*100/OBJECTIVE_CONFIG.hold))+'%':
      elapsed>=110?'UPLINK INBOUND':'NORTH UPLINK IN '+clock(Math.ceil(110-elapsed));
    const f=r.frontier;
    if(f.near)task.textContent+='  /  '+f.prompt(f.near);
    else if(!r.exit&&!f.selected&&elapsed<15)task.textContent+='  /  PAUSE FOR MAP';
  }
  function markers(r,c){
    const mark=o=>drawObjectiveMarker(c,o,p,camera,scale,vw,vh,elapsed);
    const site=r.frontier.selected;
    if(site&&!r.frontier.near)mark({...site,marker:site.name.toUpperCase()+' • '+Math.round(dist(p,site))+' u'});
    for(const pod of r.pods)mark(pod);
    if(r.exit)mark(r.exit);
    else if(r.commander?.hp>0)mark({x:r.commander.x,y:r.commander.y,marker:'COLOSSUS'});
  }
  function world(r,c){
    if(!r.exit)r.frontier.world(c);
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
    const svg='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="North up. White dot is your mech.">'+roads+
      pin(f.uplink,r.secured?'SECURED':'UPLINK','#ffd47a')+pin(f.lz,'LZ','#ffd47a',216)+
      f.sites.map((s,i)=>pin(s,(i+1)+(s.done?' ✓':''),s.done?'#859995':s===f.selected?'#ffcd70':'#88f3dc',i>1?216:-130)).join('')+
      r.pods.map(o=>pin(o,'','#97c6ff')).join('')+
      (r.commander?.hp>0?pin(r.commander,'BOSS','#ff9182'):'')+
      '<circle cx="'+p.x+'" cy="'+p.y+'" r="82" fill="white" stroke="#152323" stroke-width="32"/></svg>';
    return '<div class="frontier-map"><div>'+svg+'<small>↑ North • White dot = you • Blue = pod</small></div>'+
      '<div><small>'+(r.exit?'Head to the south LZ':'Select a site to mark it and resume')+'</small>'+
      f.sites.map((s,i)=>'<button id="route-'+i+'" '+(s.done||r.exit?'disabled':'')+'><strong>'+
        (i+1)+'  '+s.name+(s.done?' • Secured':s===f.selected?' • Clear marker':' • '+s.hold+'s')+
        '</strong><small>'+s.effect+'</small></button>').join('')+'</div></div>';
  }
  function pauseOps(r){
    if(state==='pause'){setState('play');return}
    if(state!=='play')return;
    setState('pause');
    screenOps('FIELD TRIAL   /   '+clock(elapsed),'Operation paused',
      chart(r)+'<small>After 9 seconds without a hit, field repairs restore up to 55% hull.</small><p>'+p.m.name+' • '+Math.ceil(p.hp)+' HP • '+kills+' kills • '+r.installs+' installs</p><p>'+
      p.weapons.map(w=>WEAPONS[w.id].name+' LV '+w.lv).join(' / ')+'</p>',
      '<button id="op-end">End trial</button><button class="primary" id="op-resume">Resume</button>');
    $('op-resume').onclick=()=>setState('play');
    r.frontier.sites.forEach((s,i)=>{
      $('route-'+i).onclick=()=>{
        if(state!=='pause'||s.done||r.exit)return;
        r.frontier.selected=s===r.frontier.selected?null:s;
        setState('play');
      };
    });
    $('op-end').onclick=()=>{if(confirm('End this trial?')){r.aborted=true;finish(false)}};
  }
  function result(r,win){
    setState('end');
    screenOps('VERDANT FRONTIER   /   '+clock(elapsed),win?'Extraction complete':r.aborted?'Trial ended':'Vanguard lost',
      '<p>Level '+r.level+' • '+kills+' kills • '+r.installs+' upgrades • '+r.recovered+' pods</p>'+
      '<p>Peak hostile count • '+r.director.stats.peak+' / Battlefield events • '+r.events.log.filter(event=>event.sent).length+'</p>'+
      '<p>Uplink '+(r.secured?'secured':'unsecured')+' / Commander '+(r.commander?.hp<=0?'destroyed':'outstanding')+'</p>',
      '<a href="./">Campaign</a><button id="op-again" class="primary">New trial</button>');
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
  if(sandboxParams101.get('preview')==='rewards'){
    continuous=createContinuousRun(ui);
    continuous.deploy();
    setState('briefing');
    preview(4);
  }else ready();
}
