// Main road bands define the four junctions and both mission clearings.
function frontierRoads(){
  return {x:[.29,.71],y:[.28,.72],wx:[108,108],wy:[108,108],bend:0};
}
function createFrontier(){
  const network=battlefieldRoadPlan('forest',W,H,frontierRoads());
  const {xb,yb}=network;
  const [west,east]=xb.map(b=>b.center),[north,south]=yb.map(b=>b.center);
  const uplink={x:W/2,y:north},lz={x:W/2,y:south};
  const sites=[
    ['air','Airfield',west,north,5,'VTOL passes +4s apart'],
    ['relay','Relay',east,north,5,'Fire support +5s apart'],
    ['cache','Cache',west,south,2,'Request supply pod'],
    ['bay','Repair bay',east,south,2,'Restore 40% hull']
  ].map(([id,name,x,y,hold,effect])=>({id,name,x,y,hold,effect,progress:0,done:false}));
  const reserved=[...sites,uplink,lz];
  const plan={sites,uplink,lz,selected:null,near:null,
    available:(q,r)=>reserved.every(s=>dist(q,s)>r+(s===uplink?OBJECTIVE_CONFIG.holdRadius:84))};
  function tick(dt,run){
    plan.near=null;
    if(run.exit){plan.selected=null;return}
    for(const s of sites){
      if(s.done)continue;
      const d=dist(p,s);
      if(d<210)plan.near=s;
      if(d>72||(s.id==='bay'&&p.hp>=p.maxhp)){s.progress=0;continue}
      s.progress=Math.min(s.hold,s.progress+dt);
      if(s.progress<s.hold)continue;
      s.done=true;plan.near=null;
      if(plan.selected===s)plan.selected=null;
      if(s.id==='cache')run.requested++;
      if(s.id==='bay')p.hp=Math.min(p.maxhp,p.hp+p.maxhp*.4);
      toast(s.name.toUpperCase()+' SECURED // '+s.effect.toUpperCase());
      cue73('objectiveComplete',null,700,1);
    }
  }
  function prompt(s){
    if(s.id==='bay'&&p.hp>=p.maxhp)return 'REPAIR BAY • HULL FULL';
    return s.name.toUpperCase()+' • HOLD '+Math.ceil(s.hold-s.progress)+'s • '+s.effect;
  }
  function world(c){
    for(const s of sites){
      if(Math.abs(s.x-p.x)>vw/scale+120||Math.abs(s.y-p.y)>vh/scale+120)continue;
      c.save();c.translate(s.x,s.y);
      const tint=s.done?'#97a9a7':s.id==='air'||s.id==='relay'?'#ffad79':'#87efd0';
      c.globalAlpha=s.done ? .56 : 1;
      c.fillStyle='#18272ded';c.strokeStyle=tint;c.lineWidth=2;
      c.beginPath();c.arc(0,0,52,0,TAU);c.fill();c.stroke();
      c.setLineDash([12,7]);c.beginPath();c.arc(0,0,72,0,TAU);c.stroke();c.setLineDash([]);
      if(s.id==='relay')objectiveAntenna(c,0,0,elapsed);
      if(s.id==='cache'&&!s.done)objectiveCrate(c,0,0,1.9);
      if(s.id==='air'){
        for(const k of [-1,1]){
          c.fillStyle=tint;c.fillRect(k*19-4,-27,8,54);
          for(let j=-2;j<=2;j++)c.fillRect(k*43-2,j*10-2,4,4);
        }
        c.fillRect(-19,-4,38,8);
      }
      if(s.id==='bay'){
        c.fillStyle=tint;c.fillRect(-24,-7,48,14);c.fillRect(-7,-24,14,48);
      }
      if(s.progress&&!s.done){
        c.lineWidth=7;c.strokeStyle='#fff6ba';c.beginPath();
        c.arc(0,0,65,-Math.PI/2,TAU*s.progress/s.hold-Math.PI/2);c.stroke();
      }
      c.font='bold 14px monospace';c.textAlign='center';c.fillStyle='#101a20';c.fillRect(-64,-99,128,22);
      c.fillStyle=tint;c.fillText(s.done?'SECURED':s.name.toUpperCase(),0,-83);c.restore();
    }
  }
  network.frontier={available:plan.available};
  return Object.assign(plan,{network,tick,prompt,world,air:sites[0],relay:sites[1]});
}
