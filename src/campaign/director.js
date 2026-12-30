// Continuous Operations. Schedule by simulation time, never by kill or wave completion.
function createDirector(advanced=false,map='forest'){
  // Each band lasts two minutes. Strength includes transported infantry.
  const bands=[
    {floor:15,cap:30,strength:39,armor:2,air:0,cadence:2.5},
    {floor:25,cap:45,strength:63,armor:3,air:1,cadence:1.85},
    {floor:35,cap:60,strength:88,armor:4,air:2,cadence:1.5},
    {floor:45,cap:80,strength:121,armor:5,air:2,cadence:1.25},
    {floor:60,cap:100,strength:153,armor:6,air:3,cadence:1.05}
  ];
  // Timed introductions rotate independently so a full aircraft budget cannot block armor.
  const tracks=[
    {at:46,interval:21,group:'armor',choices:['light','apc']},
    {at:126,interval:32,group:'air',choices:['vtol','vtolRocket','vtolHeavy']},
    {at:183,interval:34,group:'armor',choices:['tank','tank','tankHeavy']},
    {at:262,interval:31,group:'armor',choices:['mechAssault','mechSkirmisher','mechHunter']},
    {at:375,interval:54,group:'armor',choices:['mechJuggernaut','mechSiege','mechDestroyer']}
  ];
  if(advanced){
    // Stagger the first column, air cover and walkers. Keep shared spawn budgets.
    const starts=[9,22,2,14,39],intervals=[18,28,20,24,43];
    tracks.forEach((track,i)=>{track.at=starts[i];track.interval=intervals[i]});
    tracks[0].choices=['apc','light','apc'];
    tracks[2].choices=['tank','tankHeavy','tank'];
  }
  const costs={light:4,apc:9,tank:8,tankHeavy:13,vtol:7,vtolRocket:8,vtolHeavy:13,
    mechAssault:10,mechSkirmisher:9,mechHunter:11,mechJuggernaut:17,mechSiege:18,mechDestroyer:18};
  const footCosts={rocketInf:2,mortar:5,radio:5};
  let next=0,nextSquad=0,nextVehicle=0,squadsSent=0,support=0,indirectSent=0;
  const stats={byType:{},peak:0,pressure:'patrol'};
  function census(){
    let count=0,active=0,strength=0,armor=0,air=0,indirect=0,mortars=0,heavy=0;
    for(const e of enemies){
      if(e.hp<=0)continue;
      if(!e.ingress&&!e.flee)active++;
      if(e.id==='boss'||e.commander)continue;
      count+=1+(e.passengers||0);
      if(e.id==='vtol')air++;
      else if(!isInf(e.id))armor++;
      if(e.heavyTank122||e.heavyVTOL116||heavyMech135(e))heavy++;
      if(e.id==='mortar')mortars++;
      if(e.id==='mortar'||e.id==='radio')indirect++;
      strength+=e.id==='apc'?4+e.passengers:costs[e.variant]||footCosts[e.id]||1;
    }
    return {count,active,strength,armor,air,indirect,mortars,heavy};
  }
  // Regular arrivals and events spend the same budgets. Reserve APC passengers
  // and the extra strength of rocket infantry before committing the group.
  function dispatch(group,b,live){
    const {id,size,variant}=group;
    const count=id==='apc'?6:size;
    const strength=id==='inf'?size+Number(group.special==='rocketInf'):costs[variant];
    if(live.count+count>b.cap||live.strength+strength>b.strength)return false;
    if(id!=='inf'){
      if(id==='vtol'?live.air>=b.air:live.armor>=b.armor)return false;
      if(strength>=13&&live.heavy>=2)return false;
    }
    const first=enemies.length;
    spawnFormationGroup(group);
    if(group.eventId){
      for(let i=first;i<enemies.length;i++)enemies[i].eventId=group.eventId;
    }
    if(variant)stats.byType[variant]=(stats.byType[variant]||0)+1;
    return true;
  }
  function vehicle(now,b,live,orders,pace=1){
    if(now<nextVehicle)return false;
    for(let i=tracks.length-1;i>=0;i--){
      const t=tracks[i];
      if(now<t.at||live[t.group]>=b[t.group])continue;
      const variant=t.choices[t.index||0];
      const id=variant.startsWith('mech')?'mech':variant.startsWith('vtol')?'vtol':variant.startsWith('tank')?'tank':variant;
      const group={id,size:1,variant};
      group.supportPort=orders?.lane(group,enemies);
      if(!dispatch(group,b,live))continue;
      t.index=((t.index||0)+1)%t.choices.length;
      t.at=now+t.interval/pace;
      const anchor=id==='tank'||variant.startsWith('mech')&&costs[variant]>=17;
      nextVehicle=now+(anchor?3:6)/pace;
      if(anchor){
        // Pull one supporting arrival forward. The next census still enforces all caps.
        const wing=id==='tank'?tracks[0]:tracks[3];
        if(wing.at<=now+12)wing.at=nextVehicle;
      }
      return true;
    }
    return false;
  }
  // Untitled formations replace ordinary arrivals for short stretches. Leave
  // quiet space around the radio events. Spent slots free up again on kills.
  const preferred={forest:'foot',desert:'recon',industrial:'recon',city:'recon',fort:'foot',coast:'recon'}[map];
  // Rotate the middle push by terrain. Keep these formations untitled.
  const local={forest:'patrol',desert:'raid',industrial:'convoy',city:'street',coast:'squadron',fort:'siege'}[map];
  const schedule=[
    [advanced?46:50,advanced?preferred:map==='desert'?'recon':'foot'],
    [132,advanced?'flight':'recon'],[207,local],
    [299,'flight'],[330,'foot'],[397,'recon'],[419,'armor'],
    [482,'flight'],[509,local],[529,'foot']
  ];
  const packs={
    patrol:['inf','inf','light','inf','light','inf'],
    street:['mechSkirmisher','inf','light','mechAssault','inf'],
    raid:['light','light','light','tank','light','light'],
    convoy:['tank','apc','tank','tankHeavy','apc'],
    squadron:['vtolRocket','vtol','vtolRocket','vtolHeavy','vtol'],
    siege:['tankHeavy','mechSiege','tank','mechAssault','tank'],
    foot:['inf','inf','inf','inf','inf','inf'],
    recon:['light','light','light','light','light','light','light','light'],
    armor:['tank','tankHeavy','tank','tank','tankHeavy','tank'],
    flight:['vtol','vtolRocket','vtolHeavy','vtolRocket','vtol','vtolHeavy']
  };
  // Alternate combined arms with concentrated armor and aircraft.
  // A blocked vehicle slot must not hold the foot escort behind it.
  const escorts=[
    ['inf','light','inf','light','inf'],
    ['light','light','light','inf','light','light'],
    ['vtol','vtolRocket','inf','vtol','vtolRocket'],
    ['tank','inf','tankHeavy','tank','inf']
  ];
  let cursor=0,pack=null,escortAt=null,escort=0;
  function reinforce(now,run,b,live){
    if(run.commander){
      if(escortAt===null){escortAt=now+1.5;pack=null}
      if(now>=escortAt){
        pack={queue:escorts[escort++%escorts.length].slice(),next:now,end:now+9};
        escortAt=now+10;
      }
    }else{
      while(cursor<schedule.length&&schedule[cursor][0]<=now){
        const [at,kind]=schedule[cursor++];
        pack={queue:packs[kind].slice(),next:now,end:at+18};
      }
    }
    if(!pack||now>=pack.end)return false;
    if(now<pack.next||!pack.queue.length)return true;
    const variant=pack.queue[0],id=variant.startsWith('mech')?'mech':variant.startsWith('vtol')?'vtol':variant.startsWith('tank')?'tank':variant;
    const group=id==='inf'?{id,size:8,charge:true}:{id,size:1,variant};
    const limits=run.commander?{...b,cap:64,armor:8,air:4}:
      {...b,armor:id==='light'?Math.max(b.armor,advanced||now>=360?10:6):Math.max(7,b.armor),air:6};
    if(dispatch(group,limits,live)){
      pack.queue.shift();
      pack.next=now+(run.commander?1.25:id==='inf'?2.25:id==='vtol'?1.6:1);
    }else if(variant==='tankHeavy'||variant==='vtolHeavy'){
      // A surviving heavy from a previous group should not stall the column.
      pack.queue[0]=id;
    }else{
      pack.queue.push(pack.queue.shift());
    }
    return true;
  }
  function advance(now,run){
    if(now<next)return;
    next=now+.25;
    const stage=Math.min(4,(advanced?3:0)+Math.floor(now/120)),b=bands[stage],live=census();
    stats.peak=Math.max(stats.peak,live.active);
    const event=run.events?.update(now,run,group=>{
      // Event concentrations use the same category allowances as ordinary
      // packs. Total bodies, strength and heavy limits are never relaxed.
      return dispatch(group,{...b,armor:Math.max(7,b.armor),air:6},live);
    });
    if(event){
      pack=null;
      if(event==='lull'){stats.pressure='recovery';return}
      stats.pressure=event;
      return;
    }
    if(run.commander?.hp<=0){
      if(!run.exit||now<run.exit.pursuitAt){stats.pressure='salvage';return}
      if(stats.pressure!=='pursuit'){
        nextSquad=nextVehicle=now;
        for(const t of tracks)t.at=now;
        toast('PURSUIT INBOUND // NO NEW SALVAGE');
      }
      stats.pressure='pursuit';
      const pace=2**Math.min(2,(now-run.exit.pursuitAt)/12);
      const limit=Math.min(b.cap,Math.ceil(26*pace));
      if(vehicle(now,{...b,cap:limit},live,run.orders,pace)||now<nextSquad)return;
      const size=Math.min(8,limit-live.count,b.strength-live.strength);
      if(size>=4){
        spawnFormationGroup({id:'inf',size,charge:true});
        nextSquad=now+3/pace;
      }
      return;
    }
    if(reinforce(now,run,b,live)||run.commander){
      stats.pressure=run.commander?'commander':'advance';
      return;
    }
    const rest=now%70>=60;
    stats.pressure=rest?'recovery':'advance';
    if(!rest&&vehicle(now,b,live,run.orders))return;
    if(now<nextSquad)return;
    const target=rest?b.floor:b.cap;
    const size=Math.min(6+stage,target-live.count,Math.floor(b.strength-live.strength));
    if(size<4)return;
    let special;
    // One radio slot, plus batteries of up to three four-person teams.
    const tubes=stage<2?1:stage<4?2:3;
    if(!rest&&now>=95&&now>=support&&live.strength+size+4<=b.strength){
      const room=tubes-live.mortars;
      if(room>0&&(indirectSent%2===0||live.indirect>live.mortars)){
        const teams=Math.min(room,Math.floor((target-live.count)/4),Math.floor((b.strength-live.strength)/8));
        for(let i=0;i<teams;i++)spawnFormationGroup({id:'inf',size:4,special:'mortar'});
        indirectSent++;
        support=now+39-stage*3;
        nextSquad=now+b.cadence;
        return;
      }
      if(live.indirect===live.mortars){
        special='radio';
        indirectSent++;
        support=now+39-stage*3;
      }
    }else if(now>=40&&squadsSent%4===1&&live.strength+size<b.strength)special='rocketInf';
    const group={id:'inf',size,special,charge:!special&&squadsSent%3===0};
    spawnFormationGroup(group);
    squadsSent++;
    nextSquad=now+(rest?7:b.cadence*(live.active<b.floor ? .56 : 1));
  }
  function salvage(e){
    if(e.id==='boss'||e.commander)return ENEMIES.boss.scrap;
    if(isInf(e.id))return elapsed<40?(e.id==='inf'?2:3):e.id==='inf'?1:2;
    return Math.max(4,Math.round((costs[e.variant]||5)*1.65));
  }
  return {advance,census,salvage,stats};
}
