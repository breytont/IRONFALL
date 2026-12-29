// One schedule per deployment. Only simulation time advances the warning and
// reinforcement clocks, so a pause or requisition never consumes a warning.
function createBattlefieldEvents(rng=Math.random){
  const heavy=['mechJuggernaut','mechSiege','mechDestroyer'][Math.floor(rng()*3)];
  const squad=(size,lane,charge=false)=>({id:'inf',size,lane,charge,special:charge?undefined:'rocketInf'});
  const vehicle=(id,variant,lane=0)=>({id,variant,lane,size:1});
  const waves=[
    [75,'Infantry offensive','Rifle rush with rocket teams','foot',
      [squad(7,0,true),squad(7,1,true),squad(7,0),squad(7,1)]],
    [160,'Armored breakthrough','Heavy tank column with APCs','armor',
      [vehicle('tank','tank'),vehicle('tank','tankHeavy'),vehicle('apc','apc'),
       vehicle('tank','tank'),vehicle('apc','apc')]],
    [250,'Air assault','Two flights with heavy gunships','air',
      ['vtol','vtolRocket','vtolHeavy','vtolRocket','vtol','vtolHeavy'].map((v,i)=>vehicle('vtol',v,i%2))],
    [360,'Hunter-killer squad','Hunter covering a mech pincer','mech',
      ['mechHunter','mechSkirmisher','mechAssault','mechSkirmisher'].map((v,i)=>vehicle('mech',v,[0,1,2,1][i]))],
    [445,'Heavy reinforcement',heavy.slice(4)+' with armor and rockets','heavy',
      [vehicle('mech',heavy),vehicle('tank','tank',1),squad(7,0),
       vehicle('tank','tankHeavy',1),squad(7,1)]]
  ].map(([time,name,dispatch,kind,groups])=>({at:time+10*rng(),name,dispatch,kind,groups}));
  // Keep introductions gradual on the first drop. Subsequent deployments
  // reshuffle the threats without changing the warning windows.
  const routes={
    industrial:['armor','foot','mech','air','heavy'],
    city:['foot','mech','air','armor','heavy'],
    coast:['air','foot','armor','heavy','mech'],
    fort:['armor','mech','foot','heavy','air']
  };
  let sequence;
  const log=[];
  let cursor=0,current=null,quietUntil=0,signal=null;
  function approaches(){
    const ports=ingressPorts(battlefieldRoads,W,H,route[sector]);
    // Prefer nearby roads, but never open a new front directly on the player.
    const options=ports.filter(o=>dist(o,p)>=400).map(port=>({port,score:Math.abs(dist(port,p)-910)+rng()*360}));
    options.sort((a,b)=>a.score-b.score);
    const lanes=[],seen=new Set(),spares=[];
    for(const {port} of options){
      const side=direction(port);
      if(seen.has(side))spares.push(port);
      else{seen.add(side);lanes.push(port)}
    }
    return lanes.concat(spares);
  }
  const direction=o=>o.ny>0?'N':o.ny<0?'S':o.nx>0?'W':'E';
  function update(now,run,send){
    if(now>=510||run.commander||run.exit){
      signal=current=null;quietUntil=0;cursor=waves.length;
      return null;
    }
    // Keep the report alive past dispatch. On expanded maps a column can
    // spend much longer on the approach than the radio transmission lasts.
    if(signal&&signal.sent&&!signal.contact&&enemies.some(e=>e.eventId===signal.id&&
       e.hp>0&&!e.ingress&&!e.flee&&dist(e,p)<520)){
      signal.contact=now;
      sound09(720,1080,.14,.055,.04,1800,'sine');
      signal.hide=Math.max(signal.end,now+7);
    }
    if(signal&&now>=signal.hide)signal=null;
    if(current&&now>=current.end){
      if(!current.sent)signal=null;
      current=null;
      quietUntil=now+7;
    }
    if(now<quietUntil)return 'lull';
    if(!current){
      // Do not replay stale windows after a scenario/time jump.
      while(cursor<waves.length&&now>waves[cursor].at+30)cursor++;
      const slot=waves[cursor];
      if(!slot||now<slot.at-6)return null;
      if(now<slot.at)return 'reserve';
      sequence??=routes[run.map]?.map(kind=>waves.find(w=>w.kind===kind))||waves;
      const spec=sequence[cursor];
      const lanes=approaches();
      const needed=1+Math.max(...spec.groups.map(g=>g.lane));
      if(lanes.length<needed)return null;
      cursor++;
      signal=current={id:cursor,kind:spec.kind,ports:lanes.slice(0,needed),hide:now+48,name:spec.name,dispatch:spec.dispatch,at:now,first:now+5,next:now+5,
        end:now+30,sent:0,directions:lanes.slice(0,needed).map(direction).join(' / '),
        groups:spec.groups.map(g=>({...g,eventId:cursor,supportPort:lanes[g.lane]}))};
      log.push(current);
      // Short radio squelch and receive tone on the existing effects bus.
      sound09(0,0,.17,.075,.9,2150);
      sound09(980,730,.19,.065,.06,1800,'sine');
    }
    if(now<current.first)return 'warning';
    if(current.sent===current.groups.length)return 'engaged';
    if(now>=current.next){
      for(let i=current.sent;i<current.groups.length;i++){
        const group=current.groups[i];
        if(!send(group))continue;
        // A capped heavy slot must not prevent lighter escorts from entering.
        current.groups[i]=current.groups[current.sent];
        current.groups[current.sent++]=group;
        current.next=now+(current.kind==='air'?(current.sent===3?4:1.25):current.kind==='mech'?2.5:1.75);
        if(current.sent===current.groups.length){
          current.end=now+6;
          if(current.contact)current.hide=Math.max(current.end,current.contact+7);
        }
        break;
      }
    }
    return 'deploying';
  }
  function label(now){
    if(!current)return '';
    const left=Math.ceil(current.first-now);
    return current.name+'  /  '+current.directions+(left>0?'  •  '+left+'s':'');
  }
  return {update,label,log,get signal(){return signal}};
}
