// The public root and existing Operations links share the same hangar.
if(wideTrial){
  const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  // Presentation preferences are separate from Operations and Classic progress.
  const displayKey='ironfall.display.v1';
  const displayOptions={
    size:['HUD size',[['standard','Standard'],['large','Large'],['xl','Extra large']]],
    contrast:['Contrast',[['standard','Standard'],['high','High contrast']]],
    motion:['Motion',[['system','Follow device'],['reduce','Reduce motion']]],
    shake:['Camera shake',[['1','Full'],['0.4','Reduced'],['0','Off']]]
  };
  const deviceMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const display={};
  let savedDisplay;
  try{savedDisplay=JSON.parse(localStorage.getItem(displayKey))}catch{}
  for(const [id,[,choices]] of Object.entries(displayOptions)){
    display[id]=choices.find(([v])=>v===savedDisplay?.[id])?.[0]??choices[0][0];
  }
  function applyDisplay(){
    const reduce=deviceMotion.matches||display.motion==='reduce';
    document.body.classList.toggle('hud-large',display.size==='large');
    document.body.classList.toggle('hud-xl',display.size==='xl');
    document.body.classList.toggle('high-contrast',display.contrast==='high');
    document.body.classList.toggle('motion-reduced',reduce);
    shakeFactor=reduce?0:Number(display.shake);
    const shake=$('shakeSetting'),note=$('motion-hint');
    if(shake&&note){
      shake.disabled=reduce;
      shake.value=reduce?'0':display.shake;
      note.textContent=reduce?'Reduced motion is active. Shake is off. Attack warnings and grade colors stay visible.':
        'Reduce motion to disable camera shake and decorative effects.';
    }
  }
  deviceMotion.addEventListener?.('change',applyDisplay);
  function displayControls(){
    return '<section class="op-display" aria-label="Display and accessibility">'+
      '<small>HUD preview • Sample values</small><div class="display-preview"><b>HULL 84/155</b><span>◆ 40 / 65</span><strong>◇ OBJECTIVE • 72%</strong></div>'+
      '<div class="display-fields">'+Object.entries(displayOptions).map(([id,[label,choices]])=>
        '<label>'+label+'<select id="'+id+'Setting">'+choices.map(([value,name])=>
          '<option value="'+value+'">'+name+'</option>').join('')+'</select></label>').join('')+
      '</div><small id="motion-hint"></small><small id="display-status" role="status"></small></section>';
  }
  function bindDisplay(){
    for(const id of Object.keys(displayOptions)){
      const control=$(id+'Setting');
      control.value=display[id];
      control.onchange=()=>{
        display[id]=control.value;
        applyDisplay();
        try{
          localStorage.setItem(displayKey,JSON.stringify(display));
          $('display-status').textContent='Saved in this browser.';
        }catch{$('display-status').textContent='Storage unavailable. Changes apply to this tab only.'}
      };
    }
    applyDisplay();
  }
  function focusScreen(){
    panel.tabIndex=-1;
    panel.focus?.({preventScroll:true});
    panel.scrollTop=0;
  }
  function screenOps(kicker,title,body,footer){
    $('op-salute').innerHTML='';
    delete panel.dataset.excluding;
    delete panel.dataset.clearance;
    panel.dataset.screen='operations';
    panel.innerHTML='<div class="op-kicker">'+kicker+'</div><h2>'+title+'</h2>'+body+
      '<div class="op-actions">'+footer+'</div>';
    focusScreen();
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
      '<a href="./">Continuous Operations</a>');
    for(const map of maps)$('drill-'+map).onclick=()=>{if(state==='briefing')launchDrill(map)};
  }
  function ledger(r){
    if(r?.drill)return '';
    const total=ResearchBank.read();
    const earned=r?r.history.reduce((sum,item)=>sum+item.cores,r.earned):0;
    const note=ResearchBank.temporary?'Session only. Open Settings › Save recovery before closing this tab.':
      ResearchBank.degraded?'Primary save only. Check Settings › Save recovery.':'Saved in this browser. Select a locked chassis in the hangar to research it.';
    const a=ResearchBank.awards;
    return '<section class="op-bank"><header><b>RESEARCH CORES</b>'+
      (r?'<span>Run +'+earned+'</span>':'')+'<strong>'+total+(ResearchBank.temporary?' session':' banked')+'</strong></header>'+
      '<div>'+Object.entries({Objective:a.objective,Commander:a.commander,Extraction:a.extract,'Full clear':a.clear}).map(([name,n],i)=>
        '<span class="'+(r?.paid[Object.keys(a)[i]]?'earned':'')+'">'+name+' <b>+'+n+'</b></span>').join('')+'</div>'+
      '<small>'+note+'</small></section>';
  }
  let focus='assault',briefing=0;
  const loadouts=new Map();
  const roles={
    machine:['Machine gun','Sustained fire against close infantry.'],
    cannon:['Autocannon','Accurate midrange fire with partial armor penetration.'],
    heavy:['Railgun','Slow shots pierce two extra targets.'],
    laser:['Pulse laser','Instant beam ignores half of armor.'],
    missile:['Missile','Homing warhead with splash damage.'],
    rocket:['Rockets','Four weaving rockets cover a wide area.']
  };
  function armory(mech,id,tech){
    const spec=WEAPONS[id],damage=Math.round(spec.dmg*mech.damage*10)/10;
    return '<div class="op-armory">'+
      '<div class="op-weapons">'+Object.keys(roles).map(key=>
        '<button id="op-gun-'+key+'" aria-pressed="'+(key===id)+'">'+roles[key][0]+
        (key===mech.starter?'<small>Signature</small>':'')+'</button>').join('')+'</div>'+
      '<div class="op-figures">DMG '+damage+(spec.burst?' × '+spec.burst:'')+'　RANGE '+spec.range+'　CYCLE '+Number((spec.rate/tech.cycle).toFixed(3))+'s　PEN '+Math.round(Math.min(1,spec.pen+tech.pen)*100)+'%</div>'+
      roles[id][1]+'</div>';
  }
  function settings(){
    ++briefing;
    screenOps('IRONFALL   /   COMMAND DECK','Settings',
      '<h3 class="display-heading">Display &amp; accessibility</h3>'+displayControls()+
      '<div class="op-tools"><button id="audio09">Sound '+(muted09?'off':'on')+'</button></div>'+
      '<div id="op-options"></div><div class="op-tools"><button id="op-profile">Save recovery</button></div><p>Move with WASD, arrow keys or the touch stick. Space or Dash fires the thrusters. M toggles aim. Esc pauses.</p>'+
      '<div class="op-tools"><a href="?inspect=assets">Asset Lab</a><a href="sound-lab.html">Sound Lab</a><a href="sandbox.html">Combat sandbox</a><a href="proving-ground.html?rev='+encodeURIComponent(BUILD_VERSION)+'">Enemy Proving Ground</a></div>',
      '<button id="op-back" class="primary">Back to hangar</button>');
    $('op-profile').onclick=()=>profileScreen();
    $('audio09').onclick=toggle09;
    bindDisplay();
    perfControls();
    $('op-options').append(V10.volumeControls(),$('performanceControls'));
    $('op-back').onclick=()=>{ready();$('op-settings').focus?.()};
  }
  function profileSummary(data){
    const unlocked=data.chassis.filter(id=>ResearchBank.costs[id]).map(id=>MECHS.find(m=>m.id===id).name);
    return '<section class="op-save"><strong>'+coreLabel(data.cores)+'</strong><span>Unlocked chassis • '+(unlocked.join(' / ')||'Starter roster')+'</span>'+
      '<div>'+Object.entries(ResearchBank.branches).map(([id,branch])=>
        '<span>'+branch.title+' <b>'+(data.combat[id]||0)+'/3</b></span>').join('')+'</div></section>';
  }
  function profileScreen(note=''){
    const page=++briefing,info=ResearchBank.status();
    const current=()=>briefing===page&&state==='briefing';
    const reasons={
      unsupported:'Unrecognized version. Open the game version that created this save. The original is untouched.',
      missing:'The primary profile is missing. Review a backup before restoring.',
      damaged:'The primary profile is unreadable. Its contents will be kept separately on restore.',
      storage:'Browser storage failed. Allow site storage or free up space, then retry.',
      changed:'Another tab changed the profile. Close other game tabs and retry.',
      overflow:'Balance exceeds the supported limit. No further credits can be recorded.'
    };
    const status=reasons[info.problem]||(info.mirrorOK?'Primary save and local backup match.':
      info.saved?'Primary saved. The backup could not be verified. Retry or export a copy.':'No progress saved yet.');
    const exportable=!info.problem||info.pending||info.problem==='storage'||info.problem==='changed';
    screenOps('COMMAND DECK   /   PROFILE','Save recovery',
      '<p role="status">'+(note?note+' ':'')+status+'</p>'+
      (info.problem?'<b>Session only • '+info.pending+' unsaved rewards</b>':'')+
      profileSummary(JSON.parse(info.data))+
      '<div class="op-tools">'+
      (exportable?'<button id="save-export">Export JSON</button>':'')+
      (info.problem||!info.mirrorOK?'<button id="save-retry">Retry save</button>':'')+
      (info.backup?'<button id="save-local">Review local backup</button>':'')+'</div>'+
      (info.canImport?'<label class="op-import">Review an Operations backup<input type="file" id="save-import" accept=".json,application/json"></label>':
       '<p>File restore is available only for empty, missing or damaged profiles.</p>')+
      '<p>Backups include Operations cores, unlocks and combat research. They exclude live runs, settings and Classic balances. Clearing site data removes both local copies. Keep an exported file elsewhere.</p>',
      (info.resetQuote?'<button id="save-reset">Reset account</button>':'')+
      '<button id="save-back" class="primary">Return to hangar</button>');
    if(info.resetQuote)$('save-reset').onclick=()=>{
      if(!current())return;
      const token=++briefing;
      const active=()=>state==='briefing'&&briefing===token;
      screenOps('SAVE RECOVERY   /   RESET','Erase Operations progress?',
        profileSummary(JSON.parse(info.data))+
        '<p>Lose all cores and research. Kodiak and Longbow will lock again. This also replaces the local backup. Settings stay unchanged. Classic purchases will no longer carry over.</p>'+
        '<p>Close other tabs first. To keep a copy, cancel and export JSON before resetting.</p>',
        '<button id="reset-cancel" class="primary">Cancel</button><button id="reset-confirm" style="color:#ff9884">Erase all progress</button>');
      $('reset-cancel').onclick=()=>{if(active())profileScreen()};
      $('reset-confirm').onclick=()=>{
        if(!active())return;
        if(!ResearchBank.reset(info.resetQuote)){profileScreen('Reset failed. Check storage and profile changes.');return}
        focus='assault';loadouts.clear();
        profileScreen('Operations reset. Starter chassis available.');
      };
    };
    $('save-back').onclick=()=>{if(current())ready()};
    if(exportable)$('save-export').onclick=()=>{
      if(!current())return;
      const url=URL.createObjectURL(new Blob([ResearchBank.status().data],{type:'application/json'}));
      const link=document.createElement('a');
      link.href=url;link.download='IRONFALL-operations.json';link.click();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
    };
    if(info.problem||!info.mirrorOK)$('save-retry').onclick=()=>{
      if(current()){ResearchBank.retry();profileScreen()}
    };
    function review(candidate){
      if(!current())return;
      if(!candidate){profileScreen('Invalid or unsupported backup.');return}
      const token=++briefing;
      const reviewing=()=>state==='briefing'&&briefing===token;
      screenOps('SAVE RECOVERY   /   '+(candidate.local?'LOCAL BACKUP':'FILE'),'Review restoration',
        profileSummary(candidate.data)+'<p>This will restore the displayed profile. Balances are never added together.</p>'+
        (info.pending?'<p>Unsaved rewards will be checked against the backup before crediting.</p>':''),
        '<button id="save-cancel">Cancel</button><button id="save-confirm" class="primary">Restore profile</button>');
      $('save-cancel').onclick=()=>{if(reviewing())profileScreen()};
      $('save-confirm').onclick=()=>{
        if(!reviewing())return;
        const ok=ResearchBank.restore(candidate);
        profileScreen(ok?'Profile restored.':'Restore cancelled. Check storage and the current profile.');
      };
    }
    if(info.backup)$('save-local').onclick=()=>review(info.backup);
    if(info.canImport)$('save-import').onchange=async event=>{
      const file=event.target.files[0];
      if(!file)return;
      try{review(file.size<=65536?ResearchBank.preview(await file.text()):null)}
      catch{review(null)}
    };
  }
  function passives(id){
    if(id==='marksman')return '<div class="op-recon op-longbow"><span><b>Rangefinder</b> Weapon damage rises beyond 180 units from launch, up to +30% at 390.</span>'+
      '<span><b>Target Designator</b> Dash landing marks the visible enemy with most HP in range for 3s. +30 penetration points. Auto weapons with 400+ range favor it within firing arcs and seeker rules.</span></div>';
    if(id==='breacher')return '<div class="op-recon op-kodiak"><span><b>Impact Ram</b> Dash into vehicles, mechs or turrets for 90–180 damage with 60% penetration. Later hits land harder. Amber ticks show clear-ground reach. Once per target. Excludes aircraft and bosses.</span>'+
      '<span><b>Close Assault</b> Rams, infantry crushes and weapon kills within 180 units refresh 30% damage reduction for 2s.</span></div>';
    if(id==='heavy')return '<div class="op-recon op-bastion"><span><b>Siege Feed</b> Stand still for 0.75s or land a dash for 20% faster weapon cycling. Stay still to keep both systems online.</span>'+
      '<span><b>Active Protection</b> Stops one direct explosive projectile every 5s while online. Dodge splash, mortars and air strikes.</span></div>';
    if(id==='assault')return '<div class="op-recon op-vanguard"><span><b>Fire Relay</b> Hits advance other reloading weapons by 20% of a full cycle. Once per weapon every 1.5s. Needs two mounts.</span>'+
      '<span><b>Assault Window</b> Land a dash for +25% weapon range and double torso turn speed for 2s. Dash again to refresh.</span></div>';
    if(id!=='scout')return '';
    return '<div class="op-recon"><span><b>Recon Sweep</b> Dash start and landing tag enemies within 300 units. Green brackets mean +20% weapon damage for 3s.</span>'+
      '<span><b>Slipstream</b> Move for 0.6s or dash for +60% pickup range. Lasts 1.5s after stopping.</span></div>';
  }
  function coreLabel(n){return n+(n===1?' core':' cores')}
  function nextTech(id){
    const branch=ResearchBank.branches[id],n=ResearchBank.rank(id);
    if(!branch.nodes[n])return null;
    const [name,effect]=branch.nodes[n];
    return {id,n,name,effect,cost:ResearchBank.prices[n],group:branch.title+' '+(n+1)+'/3'};
  }
  function reviewPurchase(item,quote,back){
    const page=++briefing,origin=state;
    const current=()=>origin===state&&page===briefing;
    const {id,n,cost,name,effect,group,chassis}=item;
    screenOps('ARMORY   /   '+group,chassis?'Confirm chassis unlock':'Confirm research',
      '<section class="op-tech-confirm">'+(chassis?'':techIcon(id))+'<b>'+name+'</b><p>'+effect+'</p>'+
      '<strong>'+quote+' → '+(quote-cost)+' cores</strong><p>Permanent in this browser. Applies from your next deployment. Purchases cannot be refunded.</p></section>',
      '<button id="tech-cancel">Cancel</button><button class="primary" id="tech-buy">Spend '+coreLabel(cost)+'</button>');
    $('tech-cancel').onclick=()=>{if(current())back('')};
    $('tech-buy').onclick=()=>{
      if(!current())return;
      const ok=chassis?ResearchBank.purchase(id,quote):ResearchBank.train(id,n,quote);
      back(ok?name+(chassis?' unlocked':' installed')+' • '+coreLabel(cost)+' spent':'Purchase cancelled. Check your balance and storage.');
    };
  }
  const techSymbols={
    protection:'M12 2 3 5v6q0 7 9 11 9-4 9-11V5Z M12 6v12 M7 9l5-2 5 2',
    fire:'M12 1v6m0 10v6M1 12h6m10 0h6M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M11 12h2',
    mobility:'M2 6l6 6-6 6M9 6l6 6-6 6M16 6l6 6-6 6',
    support:'M8 2h8v6h6v8h-6v6H8v-6H2V8h6Z'
  };
  function techIcon(id){
    return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="'+techSymbols[id]+'"/></svg>';
  }
  function research(message=''){
    const page=++briefing,balance=ResearchBank.read();
    const current=()=>state==='briefing'&&briefing===page;
    const {branches,prices,rank,temporary}=ResearchBank;
    const count=Object.keys(branches).reduce((sum,id)=>sum+rank(id),0);
    const heading='ARMORY   /   '+balance+' CORES   •   '+count+' / 12 INSTALLED';
    const cards=Object.entries(branches).map(([id,branch])=>{
      const n=rank(id);
      return '<section><h3>'+techIcon(id)+branch.title+' <small>'+n+'/3</small></h3>'+
        '<div class="tech-track" aria-hidden="true">'+[1,2,3].map(t=>'<i class="'+(t<=n?'lit':'')+'"></i>').join('')+'</div>'+
        branch.nodes.map(([name,effect],i)=>{
          const cost=prices[i],done=i<n,next=i===n,buy=next&&!temporary&&balance>=cost;
          const tag=done?'✓ Installed':!next?'Locked · '+coreLabel(cost):buy?'Review · '+coreLabel(cost):
            temporary?'Save unavailable':coreLabel(cost)+' · '+coreLabel(cost-balance)+' short';
          return '<button id="tech-'+id+'-'+i+'" class="'+(done?'owned':next?'next':'later')+'" '+(buy?'':'disabled')+'>'+
            '<strong><i>0'+(i+1)+'</i>'+name+'</strong><small>'+effect+'</small><b>'+tag+'</b></button>';
        }).join('')+'</section>';
    }).join('');
    screenOps(heading,'Combat research',
      '<div class="op-tech-intro">Install in order from top to bottom. All chassis share these upgrades and the same core balance. Drills use stock equipment.</div>'+
      (message||temporary?'<p role="status">'+(temporary?'Purchases unavailable. Saved data could not be read or written.':message)+'</p>':'')+
      '<div class="op-tech">'+cards+'</div>',
      '<button id="tech-back">Return to hangar</button><small>Earn cores from objectives, commanders and extraction.</small>');
    $('tech-back').onclick=()=>{if(current()){ready();$('op-research').focus?.()}};
    for(const id of Object.keys(branches)){
      const n=rank(id);
      if(!temporary&&balance>=prices[n])$('tech-'+id+'-'+n).onclick=()=>{
        if(!current())return;
        const scroll=panel.scrollTop;
        reviewPurchase(nextTech(id),balance,note=>{
          research(note);
          if(!note)panel.scrollTop=scroll;
        });
      };
    }
  }
  function silhouette(id){
    const shape={
      scout:'M1 16 7 8 16 5 20 2 28 2 32 5 41 8 47 16 35 15 29 21 19 21 13 15Z',
      assault:'M3 6H16L20 3H28L32 6H45V19H33L28 23H20L15 19H3Z',
      heavy:'M0 6 4 2H17V5H31V2H44L48 6V21H32L29 24H19L16 21H0Z',
      breacher:'M1 8 12 4H36L47 8 44 18 30 24H18L4 18Z',
      marksman:'M0 17 10 8 20 6 23 1H27L29 6 39 8 48 17 32 14 26 25H22L16 14Z'
    }[id];
    return '<svg aria-hidden="true" viewBox="0 0 48 42" fill="currentColor"><path d="'+shape+
      'M14 16H22L17 26 13 36 17 39V41H3L5 35 8 33 10 25ZM34 16H26L31 26 35 36 31 39V41H45L43 35 40 33 38 25Z"/></svg>';
  }
  function ready(confirming=false,message=''){
    setState('briefing');
    const page=++briefing,balance=ResearchBank.read();
    const roster=MECHS.filter(m=>Object.hasOwn(ResearchBank.costs,m.id));
    const mech=roster.find(m=>m.id===focus),cost=ResearchBank.costs[focus],owned=ResearchBank.owned(focus);
    const tech=ResearchBank.equipment();
    const fitted={...mech,hp:mech.hp+tech.hull,armor:mech.armor+tech.armor,
      speed:Math.round(mech.speed*(1+tech.speed)),damage:mech.damage*(1+tech.power)};
    const starter=loadouts.get(focus)||mech.starter,drive=OperationDash.profiles[focus];
    const canBuy=!owned&&balance>=cost&&!ResearchBank.temporary;
    const confirm=confirming===true&&canBuy;
    const shop=owned?'':canBuy?
      (confirm?'<span>Unlock '+mech.name+' permanently? '+balance+' → '+(balance-cost)+' cores</span><button id="op-cancel">Cancel</button><button id="op-buy" class="primary">Spend '+cost+' cores</button>':
        '<button id="op-review" class="primary">Unlock for '+cost+' cores</button>'):
      '<span>'+(ResearchBank.temporary?'Purchases need writable storage.':(cost-balance)+' more cores needed')+'</span>';
    const meter=(label,n,max)=>'<div class="h-meter" aria-label="'+label+' '+n+'"><b>'+label+' </b><span>'+n+'</span><i style="--level:'+Math.min(100,n/max*100)+'%"></i></div>';
    const image=globalThis.IronfallRaster?.[starter];
    const num=String(roster.indexOf(mech)+1).padStart(2,'0');
    $('op-salute').innerHTML='';
    delete panel.dataset.clearance;
    panel.dataset.screen='operations';
    panel.innerHTML='<section class="deck" aria-label="Deployment hangar">'+
      '<header><strong>IRONFALL</strong><em>Deployment</em><button id="op-research">Research</button>'+
      '<button id="op-settings">Settings</button><span class="h-balance">'+balance+' cores</span></header>'+
      (ResearchBank.temporary||ResearchBank.degraded?'<div class="op-shop">Check your save in Settings › Save recovery.</div>':'')+
      '<div class="h-grid"><div class="h-stage">'+
      '<div class="h-ring"></div><img class="h-portrait" src="assets/hangar/'+focus+'.png" alt="'+mech.name+' chassis">'+
      '<div class="h-plan"><canvas id="op-model" width="250" height="124" aria-label="Equipped '+mech.name+'"></canvas>Mount 01</div></div>'+
      '<section class="op-spec"><small>'+num+' / '+mech.role+'</small><h2>'+mech.name+'</h2>'+
      meter('HULL',fitted.hp,250)+meter('ARMOR',fitted.armor,40)+meter('SPEED',fitted.speed,300)+
      '<div class="h-gun"><div><small>Starting weapon</small><b>'+WEAPONS[starter].name+'</b></div>'+
      (image?'<img alt="" src="data:image/webp;base64,'+image+'">':'')+'</div>'+
      (owned?armory(fitted,starter,tech):'')+
      '<details class="h-traits"><summary>'+passives(focus).match(/<b>[^<]+/g).map(x=>x.slice(3)).join('　/　')+'</summary>'+
      passives(focus)+'<div><b>'+drive.name+' • '+Number((drive.cooldown*tech.cooldown).toFixed(2))+'s</b> '+drive.hint+
      ' • Damage '+Math.round(fitted.damage*100)+'%</div></details></section></div>'+
      (message||shop?'<div class="op-shop" role="status">'+message+shop+'</div>':'')+
      '<footer><div class="h-roster">'+roster.map(m=>
        '<button id="op-mech-'+m.id+'" aria-pressed="'+(m.id===focus)+'">'+silhouette(m.id)+'<span>'+m.name+'<small>'+
        (ResearchBank.classic(m.id)?'Owned':ResearchBank.owned(m.id)?(m.id===focus?'Selected':'Available'):ResearchBank.costs[m.id]+' cores')+'</small></span></button>').join('')+'</div>'+
      (owned?'<div class="h-launch"><button id="op-desert">Saffron Wastes ›</button><button id="op-start">Deploy ›<small>Verdant Frontier</small></button></div>':'<button id="op-free">Select Vanguard</button>')+'</footer>'+
      '<div class="h-info"><details><summary>Mission briefing &amp; earnings</summary>Hold the uplink from 1:50. Destroy the commander from 9:00 and extract south. Carry your build through three sectors.'+
      ledger()+'</details><a href="?preview=commanders">Commander drills</a><small>V'+BUILD_VERSION+'</small></div></section>';
    focusScreen();
    const portrait=$('op-model').parentElement?.previousElementSibling;
    if(portrait)portrait.onerror=()=>{portrait.hidden=true};
    $('op-settings').onclick=settings;
    $('op-research').onclick=()=>{if(current())research()};
    const canvas=$('op-model');
    mechIcon(canvas,{...mech,starter});
    if(document.readyState!=='complete')window.addEventListener('load',()=>{
      if(canvas.isConnected)mechIcon(canvas,{...mech,starter});
    },{once:true});
    const current=()=>state==='briefing'&&briefing===page;
    for(const m of roster)$('op-mech-'+m.id).onclick=()=>{if(current()){focus=m.id;ready();$('op-mech-'+m.id).focus?.({preventScroll:true})}};
    if(!owned){
      $('op-free').onclick=()=>{if(current()){focus='assault';ready()}};
      if(confirm){
        $('op-cancel').onclick=()=>{if(current())ready()};
        $('op-buy').onclick=()=>{
          if(!current())return;
          const ok=ResearchBank.purchase(focus,balance);
          ready(false,ok?mech.name+' unlocked • '+cost+' cores spent':'Purchase cancelled. Check your balance and storage.');
        };
      }else if(canBuy)$('op-review').onclick=()=>{if(current())ready(true)};
      return;
    }
    for(const id of Object.keys(roles))$('op-gun-'+id).onclick=()=>{
      if(!current())return;
      loadouts.set(focus,id);
      const scroll=panel.scrollTop;
      ready();
      panel.scrollTop=scroll;
      $('op-gun-'+id).focus?.({preventScroll:true});
    };
    const launch=map=>{
      if(!current())return;
      ResearchBank.read();
      if(!ResearchBank.owned(focus)){ready();return}
      continuous=createContinuousRun(ui,map,false,focus,starter);
      continuous.deploy();
    };
    $('op-start').onclick=()=>launch('forest');
    $('op-desert').onclick=()=>launch('desert');
  }
  function systems(){
    return Object.entries(p.systems||{}).map(([id,n])=>Requisitions.systems[id].name+' '+Number(n.toFixed(2))+(id==='recovery'?'s / 10 scrap':id==='reserve'?' extra':'%')).join(' • ');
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
    const live=()=>continuous===r&&state==='requisition'&&r.cards===batch;
    batch.forEach((c,i)=>$('op-'+i).onclick=()=>{
      if(live())r.banning?r.ban(c):r.choose(c);
    });
    if(!r.banned)$('op-ban').onclick=()=>{
      if(!live())return;
      r.banning=!r.banning;
      panel.dataset.excluding=String(r.banning);
      $('op-ban').textContent=r.banning?'Cancel':'Exclude one';
      panel.querySelector('h2').innerHTML=r.banning?'Exclude from this run':title;
    };
    $('op-roll').onclick=()=>{if(live())r.reroll()};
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
    const key=q.at+'|'+q.name+'|'+q.directions;
    if(left>0&&signal.dataset.status!==status){
      signal.style.setProperty('--warning',Math.min(100,100*left/(q.first-q.at))+'%');
    }
    if(signal.dataset.report===key&&signal.dataset.phase===phase){
      if(signal.dataset.status!==status){
        signal.querySelector('strong small').textContent=status;
        signal.dataset.status=status;
      }
      return;
    }
    signal.dataset.status=status;
    signal.dataset.report=key;signal.dataset.phase=phase;
    signal.hidden=false;
    signal.innerHTML='<svg aria-hidden="true" viewBox="0 0 32 32"><path fill="currentColor" fill-rule="evenodd" d="'+insignia[q.kind]+'"/></svg>'+
      '<span><b>'+q.name+'</b><small>'+q.dispatch+'</small></span>'+
      '<strong>'+q.directions+'<small>'+status+'</small></strong>';
  }
  function hud(r){
    const cost=Requisitions.cost(r.level);
    const hull=$('op-hull'),hp=Math.max(0,Math.ceil(p.hp)),max=Math.max(1,Math.ceil(p.maxhp));
    const label='HULL '+hp+'/'+max;
    if(hull.textContent!==label){
      hull.textContent=label;
      hull.style.setProperty('--integrity',Math.min(100,hp*100/max)+'%');
      hull.dataset.condition=hp/max<=.25?'critical':hp/max<=.5?'damaged':'nominal';
    }
    const thrust=p.charges===0?'empty':p.dash>0?'active':'ready';
    if($('dash').dataset.thrust!==thrust){
      $('dash').dataset.thrust=thrust;
      $('dashtext').dataset.thrust=thrust;
    }
    const assault=r.assaultUntil>elapsed?' • ASSAULT '+(Math.ceil((r.assaultUntil-elapsed)*10)/10).toFixed(1)+'s':'';
    $('wavelabel').textContent=clock(elapsed)+'  /  LV '+r.level+assault+(p.guard>0?' • GUARDED':r.braced?' • BRACED':'')+(r.slipUntil>elapsed?' • SLIPSTREAM':'');
    const deployed=r.chassisId==='heavy'&&Bastion.online(r);
    const setting=r.chassisId==='heavy'&&!p.dash&&!deployed&&r.stationary>0;
    const aps=r.interceptUntil>elapsed?' • INTERCEPT':deployed?' • SIEGE '+(Bastion.remaining(r)>0?Math.ceil(Bastion.remaining(r))+'s':'◆'):setting?' • SETTING':'';
    const close=r.closeUntil>elapsed?' • '+(r.ramUntil>elapsed?'RAM':'CLOSE')+' '+((r.closeUntil-elapsed).toFixed(1))+'s':'';
    const lock=r.chassisId==='marksman'&&Longbow.active(r);
    const precision=(lock?' • LOCK '+Math.ceil(lock.designatedUntil-elapsed)+'s':'')+(r.rangeUntil>elapsed?' • +'+r.rangeBonus+'%':'');
    $('enemytext').textContent=enemies.reduce((n,e)=>n+Number(!e.ingress&&!e.flee&&e.hp>0),0)+' hostiles'+precision+close+aps+(r.relayUntil>elapsed?' • RELAY':'');
    $('scraptext').textContent=r.drill?'DRILL':'◆ '+scrap+' / '+cost;
    $('scraptext').style.setProperty('--filled',Math.min(100,scrap*100/cost)+'%');
    const signal=$('fieldEvent'),sc=r.commander?.scorpion;
    const air=r.commander?.osprey;
    const forge=r.commander?.hp>0&&r.commander.foundry;
    const flight=r.commander?.spotter;
    const siege=r.commander?.castellan;
    const attack=siege&&elapsed<siege.until?'CASTELLAN • '+siege.pattern:
      flight&&elapsed<flight.until?'SPOTTER • '+(flight.following?'SECOND PASS':flight.pattern)+' ×'+flight.count:
      forge&&forge.mode!=='hunt'?(forge.mode==='vent'?'FOUNDRY • DISCHARGE':'FOUNDRY • CHARGE'):air&&r.commander.hp>0&&air.mode==='line'?'OSPREY • INBOUND':sc&&r.commander.hp>0&&sc.mode==='prime'?'SCORPION • BOOST':'';
    if(attack&&r.commander.hp>0){
      if(signal.dataset.phase!=='strike'||signal.dataset.report!==attack){
        signal.dataset.phase='strike';signal.dataset.report=attack;
        delete signal.dataset.status;
        signal.innerHTML='<svg aria-hidden="true" viewBox="0 0 32 32"><path d="M16 3 30 28H2Z M16 11v8m0 3v2" fill="none" stroke="currentColor" stroke-width="3"/></svg><b></b>';
        signal.querySelector('b').textContent=attack;
        signal.hidden=false;
      }
    }else if(r.events.signal&&!r.commander)radio(signal,r.events.signal);
    else if(!signal.hidden||signal.dataset.report){
      delete signal.dataset.report;delete signal.dataset.phase;delete signal.dataset.status;
      signal.textContent='';signal.hidden=true;
    }
    const task=$('objective90');
    task.hidden=false;
    const mode=r.exit?'extract':r.commander?'commander':r.drill||r.secured?'standby':r.frontier.depot?'depot':objective?.phase==='active'&&!r.secured?'uplink':'standby';
    if(task.dataset.mode!==mode)task.dataset.mode=mode;
    const progress=mode==='commander'?Math.ceil(100*r.commander.hp/r.commander.maxhp):
      mode==='uplink'?Math.floor(100*objective.progress/OBJECTIVE_CONFIG.hold):
      mode==='depot'?(objective?.prop?objectiveHealthPercent(objective.prop):100):0;
    const fill=Math.round(Math.min(100,Math.max(0,progress)))+'%';
    if(task.dataset.fill!==fill){
      task.dataset.fill=fill;
      task.style.setProperty('--progress',fill);
    }
    task.textContent=r.exit?(elapsed<r.exit.pursuitAt?'EXTRACT • PURSUIT IN '+Math.ceil(r.exit.pursuitAt-elapsed)+'s':'EXTRACT • PURSUIT ACTIVE'):r.commander?r.boss.name.toUpperCase()+' • '+fill:
      r.drill?r.boss.name:r.secured?'COMMANDER IN '+clock(Math.max(0,Math.ceil(540-elapsed))):
      r.frontier.depot?'EAST DEPOT • '+fill:objective?.phase==='active'?
      'CAPTURE UPLINK • '+fill:
      elapsed>=110?'UPLINK INBOUND':'NORTH UPLINK IN '+clock(Math.ceil(110-elapsed));
    if(!r.exit&&elapsed<15)task.textContent+='  /  PAUSE FOR MAP';
  }
  function markers(r,c){
    const mark=o=>drawObjectiveMarker(c,o,p,camera,scale,vw,vh,elapsed);
    for(const pod of r.pods)mark(pod);
    if(r.exit)mark(r.exit);
    else if(r.commander?.hp>0)mark({x:r.commander.x,y:r.commander.y,marker:r.boss.name.toUpperCase()});
  }
  function kodiakCues(r,c){
    if(deployment||(!p.charges&&!p.dash&&!(r.closeUntil>elapsed)))return;
    c.save();c.translate(p.x,p.y);
    if(p.charges||p.dash){
      const a=p.dash?Math.atan2(p.dy,p.dx):p.body,reach=OperationDash.breachReach();
      const x=clamp(p.x+Math.cos(a)*reach,p.r,W-p.r)-p.x;
      const y=clamp(p.y+Math.sin(a)*reach,p.r,H-p.r)-p.y;
      // Two open brackets leave the target and the terrain visible.
      if(x*x+y*y>(p.r+16)**2){
        c.save();c.translate(x,y);c.rotate(a);
        c.globalAlpha=p.dash?1:.78;c.beginPath();
        for(const sign of [-1,1]){
          c.moveTo(-9,sign*16);c.lineTo(0,sign*16);c.lineTo(0,sign*7);
        }
        c.strokeStyle='#271809';c.lineWidth=4;c.stroke();
        c.strokeStyle='#ffb268';c.lineWidth=2;c.stroke();c.restore();
      }
    }
    if(r.closeUntil>elapsed){
      c.strokeStyle='#ffb268';c.lineWidth=3;c.beginPath();
      c.arc(0,0,p.r+13,-Math.PI/2,Math.PI*(r.closeUntil-elapsed)-Math.PI/2);c.stroke();
    }
    if(p.dash){
      c.rotate(Math.atan2(p.dy,p.dx));
      const progress=1-p.dash/OperationDash.profiles.breacher.duration;
      c.strokeStyle='#ffb268';c.lineWidth=3;
      for(let i=0;i<3;i++){
        const x=p.r+14+i*10;c.globalAlpha=progress>=i/3?1:.2;
        c.beginPath();c.moveTo(x,-12);c.lineTo(x+7,0);c.lineTo(x,12);c.stroke();
      }
    }
    c.restore();
  }
  function bastionCues(r,c){
    if(p.dash)return;
    const live=Bastion.online(r),progress=live?1:Math.min(1,(r.stationary||0)/Bastion.setup);
    if(!progress)return;
    const ready=1-Bastion.remaining(r)/Bastion.reload;
    c.save();c.translate(p.x,p.y);
    c.strokeStyle=live?'#8ce6ff':'#9fbac8';c.lineWidth=live?3:1.5;
    // Four fixed hull brackets close as the platform settles.
    for(let i=0;i<4;i++){
      c.rotate(Math.PI/2);c.beginPath();
      c.arc(0,0,p.r+14,-.46*progress,.46*progress);c.stroke();
    }
    // The filling blue bar switches to interceptor charge once deployed.
    if(!live){
      c.fillStyle='#102030';c.fillRect(-22,p.r+18,44,6);
      c.fillStyle='#7ecae8';c.fillRect(-21,p.r+19,42*progress,4);
    }else{
      c.fillStyle='#11222e';c.fillRect(-16,p.r+18,32,5);
      c.fillStyle=ready===1?'#b5f5ff':'#73b0ca';c.fillRect(-15,p.r+19,30*ready,3);
    }
    c.restore();
  }
  function vanguardCues(r,c){
    if(!(r.assaultUntil>elapsed||r.relayUntil>elapsed))return;
    c.save();c.translate(p.x,p.y);
    if(r.assaultUntil>elapsed){
      // Split traverse indicator drains toward the torso bearing.
      const a=p.torso??p.body,span=(r.assaultUntil-elapsed)*.68;
      c.strokeStyle='#ffd071';c.lineWidth=2.3;
      for(const side of [-1,1]){
        c.beginPath();c.arc(0,0,p.r+18,a+side*.12,a+side*(.12+span),side<0);c.stroke();
      }
    }
    if(r.relayUntil>elapsed){
      c.fillStyle='#ffdc85';
      for(let i=0;i<p.weapons.length;i++){
        const remaining=p.weapons[i].relayPulse-elapsed;
        if(!(remaining>0))continue;
        const q=playerMountAt(p,i,p.weapons.length);
        c.save();c.translate(q.x-p.x,q.y-p.y);c.rotate(p.weapons[i].a??q.heading);
        c.globalAlpha=Math.min(1,remaining*6);
        c.fillRect(30,-4,3,8);c.fillRect(36,-4,3,8);c.restore();
      }
    }
    c.restore();
  }
  function world(r,c){
    if(r.chassisId==='breacher')kodiakCues(r,c);
    if(r.chassisId==='heavy')bastionCues(r,c);
    if(r.chassisId==='assault')vanguardCues(r,c);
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
      '<details class="pause-display"><summary>Display &amp; accessibility</summary>'+displayControls()+'</details>'+
      chart(r)+passives(r.chassisId)+ledger(r)+(model&&r.commander.hp>0?'<div style="display:flex;align-items:center;justify-content:center;gap:16px"><canvas id="sc-hull" width="300" height="244" style="width:140px;max-width:40%;height:auto"></canvas><div style="text-align:left">'+model.status(r.commander).split(' • ').join('<br>')+'</div></div>':'')+'<p>'+r.boss.name+' • '+r.boss.hint+'</p><p>'+p.m.name+' • '+Math.ceil(p.hp)+' HP • '+kills+' kills • '+r.installs+' installs</p><p>'+
      OperationDash.profiles[p.m.id].name+' • '+OperationDash.capacity()+' max • '+Number(OperationDash.period().toFixed(2))+'s recharge<br>'+
      (systems()?systems()+'<br>':'')+p.weapons.map(w=>WEAPONS[w.id].name+' LV '+w.lv+(w.experimental?' • '+Requisitions.kit(w.experimental).name:'')).join(' / ')+'</p>',
      '<button id="op-end">End operation</button><button class="primary" id="op-resume">Resume</button>');
    bindDisplay();
    if(model&&r.commander.hp>0){
      const e=r.commander;
      if(e.castellan)Castellan.draw($('sc-hull').getContext('2d'),{...e,x:150,y:122,r:80,body:0,a:0,castellan:{...e.castellan,gap:null}});
      else if(e.spotter)Spotter.draw($('sc-hull').getContext('2d'),{...e,x:150,y:122,r:80,body:0,a:0});
      else if(e.foundry)Foundry.draw($('sc-hull').getContext('2d'),{...e,x:150,y:122,r:85,body:0,a:0,foundry:{...e.foundry,mode:'hunt'}});
      else if(e.osprey)Osprey.draw($('sc-hull').getContext('2d'),{...e,x:150,y:122,r:84,body:0,bank:0,bob:0,osprey:{...e.osprey,mode:'orbit'}});
      else Scorpion.draw($('sc-hull').getContext('2d'),{...e,x:141,y:122,r:106,a:0,body:0,scorpion:{...e.scorpion,mode:'patrol'}});
    }
    $('op-resume').onclick=()=>setState('play');
    $('op-end').onclick=()=>{if(confirm('End this operation?')){r.aborted=true;finish(false)}};
  }
  function nextPurchases(){
    const items=Object.keys(ResearchBank.branches).map(nextTech).filter(Boolean);
    for(const m of MECHS){
      const cost=ResearchBank.costs[m.id];
      if(cost&&!ResearchBank.owned(m.id))items.push({
        id:m.id,name:m.name,effect:m.role+' • '+WEAPONS[m.starter].name,
        cost,group:'Chassis unlock',chassis:true
      });
    }
    return items.sort((a,b)=>a.cost-b.cost);
  }
  function purchaseList(items,balance,between){
    if(!items.length)return '<div class="report-note">All combat research installed and all chassis unlocked.</div>';
    const available=items.filter(item=>item.cost<=balance).length;
    const caption=ResearchBank.temporary?'Purchases unavailable':available?available+' affordable now':
      coreLabel(items[0].cost-balance)+' to next unlock';
    const cards=items.map(item=>{
      const gap=item.cost-balance;
      const buy=!between&&!ResearchBank.temporary&&gap<=0;
      const status=gap>0?coreLabel(gap)+' short':ResearchBank.temporary?'Unavailable':buy?'Review ›':'Affordable';
      const tag=buy?'button':'div';
      return '<'+tag+' class="report-item"'+(buy?' id="report-'+item.id+'"':'')+'>'+
        '<small>'+item.group+'</small><strong>'+item.name+'</strong><span>'+item.effect+'</span>'+
        '<b>'+coreLabel(item.cost)+' • '+status+'</b></'+tag+'>';
    }).join('');
    const body='<div class="report-items">'+cards+'</div>';
    return between?'<details><summary>Next upgrades • '+caption+'</summary><small>Spend cores after the run or return to the hangar to end it.</small>'+body+'</details>':
      '<h3>Next upgrades <small>'+caption+'</small></h3>'+body;
  }
  function earnings(r,rows,balance){
    const total=rows.reduce((sum,row)=>sum+row.cores,0);
    const labels={objective:'Objective',commander:'Commander',extract:'Extraction',clear:'Full clear'};
    const next=!r.paid.objective?'Complete the sector objective for +1 core.':!r.paid.commander?'Destroy the commander for +2 cores.':!r.paid.extract?'Reach extraction for +1 core.':'';
    const credits=Object.entries(labels).map(([id,label])=>{
      const amount=rows.reduce((sum,row)=>sum+(row.paid[id]||0),0);
      return '<span'+(amount?' class="credited"':'')+'>'+label+' <b>'+(amount?'+'+amount:'—')+'</b></span>';
    }).join('');
    return '<section class="report-earn" aria-label="Research cores">'+
      '<div class="report-totals"><span>Sector <b>+'+r.earned+'</b></span><span>Run +'+total+'</span>'+
      '<strong>'+balance+(ResearchBank.temporary?' session':' banked')+'</strong></div>'+
      '<div class="report-paid">'+credits+'</div>'+
      '<small>'+(ResearchBank.temporary?'Session balance only. Open Settings › Save recovery before closing this tab.':
        (total?'Run earnings credited. ':'')+(next||'Unspent cores carry over.'))+'</small></section>';
  }
  function recordList(rows,r){
    return '<details><summary>Sector record and loadout</summary>'+
      rows.map(row=>'<div class="report-sector"><b>'+row.title+' • +'+coreLabel(row.cores)+'</b>'+
        '<span>'+clock(row.time)+' • '+row.kills+' kills • '+row.boss+(row.down?' destroyed':row.encountered?' survived':' not encountered')+'</span></div>').join('')+
      '<div class="report-note">'+p.weapons.map(w=>WEAPONS[w.id].name+' LV '+w.lv+(w.experimental?' • '+Requisitions.kit(w.experimental).name:'')).join(' / ')+
      (systems()?'<br>'+systems():'')+'<br>'+scrap+' scrap • '+r.rerolls+' rerolls • '+r.recovered+' pods'+
      '<br>Last sector • '+r.director.stats.peak+' peak hostiles • '+r.events.log.filter(event=>event.sent).length+' events</div></details>';
  }
  function result(r,win,message=''){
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
    const page=++briefing,balance=ResearchBank.read();
    const current=()=>state==='end'&&continuous===r&&briefing===page;
    const rows=r.history.concat(r.record()),items=nextPurchases();
    const routes=next?'<div class="report-note">Your hull and build carry over. Commander arrives at 9:00.</div>'+
      '<div class="report-routes">'+next.map((id,i)=>'<button id="'+(i?'op-alt':'op-next')+'"><strong>'+operationNames[id]+' ›</strong>'+
        '<span>'+briefs[id]+'</span><b>'+Commanders.roster[id].name+'</b></button>').join('')+'</div>':'';
    const outcome=win?'EXTRACTED':r.aborted?'WITHDRAWN':'CHASSIS LOST';
    screenOps('DEBRIEF   /   '+outcome+'   •   '+r.title+'   /   '+clock(elapsed),
      next?'Choose operation 0'+(r.stage+2):win?'Three operations complete':r.aborted?'Operation ended':p.m.name+' lost',
      '<div class="op-report"><div class="report-summary">'+p.m.name+' • LV '+r.level+' • '+Math.max(0,Math.ceil(p.hp))+'/'+p.maxhp+' HP'+
      ' • '+clock(r.priorTime+elapsed)+' total • '+kills+' kills • '+r.installs+' upgrades</div>'+
      routes+(message?'<div class="report-note" role="status">'+message+'</div>':'')+
      '<h3>Research cores <small>Sector '+(r.stage+1)+' / 3</small></h3>'+earnings(r,rows,balance)+
      purchaseList(items,balance,next)+recordList(rows,r)+'</div>',
      '<button id="op-again" class="'+(next?'':'primary')+'">'+(next?'End run and return to hangar':'Return to hangar')+'</button>');
    if(next){
      $('op-next').onclick=()=>{if(current())r.advance(next[0])};
      $('op-alt').onclick=()=>{if(current())r.advance(next[1])};
    }else if(!ResearchBank.temporary){
      for(const item of items)if(item.cost<=balance)$('report-'+item.id).onclick=()=>{
        if(current())reviewPurchase(item,balance,note=>result(r,win,note));
      };
    }
    $('op-again').onclick=()=>{if(current())ready()};
  }
  const ui={hud,markers,world,reveal,pause:pauseOps,finish:result};
  window.addEventListener('keydown',e=>{
    if(state==='requisition'&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&!e.repeat&&['1','2','3'].includes(e.key))$('op-'+(Number(e.key)-1)).click();
  });
  document.body.classList.add('continuous');
  applyDisplay();
  // Position notifications relative to the HUD when readouts wrap.
  $('hud').append($('toast'));
  // Separate visual test. The draft is never assigned to a playable run.
  function preview(tier){
    const rolls=[.2,.7,.88,.97,.995];
    let first=true;
    const batch=Requisitions.draft({level:1},false,()=>{
      if(!first)return .12;
      first=false;return rolls[tier];
    });
    present(batch,'EQUIPMENT PREVIEW   /   NO INSTALLATION','Standard equipment',
      '<a href="./">Play operations</a><button id="op-repeat">Replay</button>'+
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
