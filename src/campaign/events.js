// One schedule per deployment. Only simulation time advances the warning and
// reinforcement clocks, so a pause or requisition never consumes a warning.
function createBattlefieldEvents(rng=Math.random){
  const heavy=['mechJuggernaut','mechSiege','mechDestroyer'][Math.floor(rng()*3)];
  const squad=(size,lane,charge=false)=>({id:'inf',size,lane,charge,special:charge?undefined:'rocketInf'});
  const vehicle=(id,variant,lane=0)=>({id,variant,lane,size:1});
  const waves=[
    [75,'Infantry offensive','Rifle teams closing from two sides.',
      [squad(8,0,true),squad(8,1,true),squad(8,0)]],
    [160,'Armored breakthrough','Two tanks with a troop carrier. Break the column.',
      [vehicle('tank','tank'),vehicle('tank','tank'),vehicle('apc','apc')]],
    [250,'Air assault','Gunship and rocket flight. Watch the second pass.',
      [vehicle('vtol','vtol'),vehicle('vtol','vtolRocket',1)]],
    [360,'Hunter-killer squad','Hunter overwatch. Two mechs on the flanks.',
      [vehicle('mech','mechHunter'),vehicle('mech','mechAssault',1),vehicle('mech','mechSkirmisher',2)]],
    [445,'Heavy reinforcement',heavy.slice(4)+' inbound with a tank and infantry.',
      [vehicle('mech',heavy),vehicle('tank','tank'),squad(7,0)]]
  ].map(([time,name,dispatch,groups])=>({at:time+10*rng(),name,dispatch,groups}));
  const log=[];
  let cursor=0,current=null,quietUntil=0;
  function approaches(){
    const ports=ingressPorts(battlefieldRoads,W,H,route[sector]);
    // Prefer nearby roads, but never open a new front directly on the player.
    const options=ports.filter(o=>dist(o,p)>=400).map(port=>({port,score:Math.abs(dist(port,p)-910)+rng()*360}));
    options.sort((a,b)=>a.score-b.score);
    return options.map(o=>o.port);
  }
  const direction=o=>o.ny>0?'N':o.ny<0?'S':o.nx>0?'W':'E';
  function update(now,run,send){
    if(now>=510||run.commander||run.exit){
      current=null;quietUntil=0;cursor=waves.length;
      return null;
    }
    if(current&&now>=current.end){
      current=null;
      quietUntil=now+6;
    }
    if(now<quietUntil)return 'lull';
    if(!current){
      // Do not replay stale windows after a scenario/time jump.
      while(cursor<waves.length&&now>waves[cursor].at+30)cursor++;
      const spec=waves[cursor];
      if(!spec||now<spec.at)return null;
      const lanes=approaches();
      const needed=1+Math.max(...spec.groups.map(g=>g.lane));
      if(lanes.length<needed)return null;
      cursor++;
      current={name:spec.name,dispatch:spec.dispatch,at:now,first:now+5,next:now+5,
        end:now+30,sent:0,directions:lanes.slice(0,needed).map(direction).join(' / '),
        groups:spec.groups.map(g=>({...g,supportPort:lanes[g.lane]}))};
      log.push(current);
      // Short radio squelch and receive tone on the existing effects bus.
      sound09(0,0,.17,.075,.9,2150);
      sound09(980,730,.19,.065,.06,1800,'sine');
      toast('COMMS // '+spec.dispatch);
    }
    if(now<current.first)return 'warning';
    if(current.sent===current.groups.length)return 'engaged';
    if(now>=current.next){
      const group=current.groups[current.sent];
      if(send(group)){
        current.sent++;
        current.next=now+2;
        if(current.sent===current.groups.length)current.end=now+6;
      }
    }
    return 'deploying';
  }
  function label(now){
    if(!current)return '';
    const left=Math.ceil(current.first-now);
    return current.name+'  /  '+current.directions+(left>0?'  •  '+left+'s':'');
  }
  return {update,label,log};
}
