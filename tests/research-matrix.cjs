// Executed inside the same mock browser as continuous-operations.cjs.
// Compare equal fixed field builds at commander checkpoints, never modify a real save.
module.exports=function researchTrial(seed,grade){
  reseed(seed);
  $('op-start').onclick();
  // Hold the card order fixed so research is the only change within a build.
  const mixed=[2,3,2,4,2,3,2,2,3,4,3,2, 3,2,2,4,2,3,3,2,2, 2,3,2,4,3,2,3,2,2];
  let slot=0;
  function component(id){
    const units=grade==='mixed'?mixed[slot++]:grade==='rare'?4:2;
    return {id,units,grade:['Common','Uncommon','Rare'][units-2]};
  }
  const route=['forest','industrial','coast'],results=[];
  let loss=0;
  const original=playerDamage;
  playerDamage=(...args)=>{const hp=p.hp;original(...args);loss+=Math.max(0,hp-Math.max(0,p.hp))};
  for(const [index,map] of route.entries()){
    if(index)continuous.advance(map);
    const run=continuous;
    if(run.map!==map)throw Error('wrong route');
    deployment=null;
    // Skip the objective and first nine minutes. Keep normal boss, escort and exit logic.
    if(objective?.prop)objective.prop.dead=true;
    objective=null;run.secured=true;
    elapsed=540;run.service=Infinity;run.requested=0;
    if(!index){
      mountWeapon('heavy');mountWeapon('missile');
      for(const w of p.weapons)for(const id of ['damage','cycle','range'])
        applyWeaponComponent(w,component(id));
    }else{
      // Nine refits in the skipped lead-in restore at least 117% hull.
      for(const w of p.weapons)for(const id of ['damage','cycle'])
        applyWeaponComponent(w,component(id));
      p.hp=p.maxhp;
    }
    for(const id of ['power','hull','armor'])applyChassisComponent(component(id));
    const phases=[0,0,0],startLoss=loss;
    let lastX=p.x,lastY=p.y,stuck=0;
    for(let tick=0;tick<60*170&&state==='play';tick++){
      const e=run.commander;
      if(e?.hp>0&&!e.ingress)phases[e.hp/e.maxhp>.67?0:e.hp/e.maxhp>.33?1:2]++;
      if(tick%9===0){
        const goal=run.exit||e;
        const threat=strikes.find(s=>s.time<1.15&&dist(s,p)<s.r+75);
        const d=goal?dist(p,goal):0;
        let a=goal?angle(p,goal):0,v=goal?1:0;
        if(run.exit&&d<35)v=0;
        else if(!run.exit&&d<300)a+=d<170?2.35:1.48;
        if(threat){a=angle(threat,p);v=1}
        if(v&&Math.hypot(p.x-lastX,p.y-lastY)<3)stuck++;else stuck=0;
        if(stuck>2)a+=Math.PI/2;
        lastX=p.x;lastY=p.y;
        joy.x=v*Math.cos(a);joy.y=v*Math.sin(a);
        if(v&&p.charges&&!p.dash&&(threat||stuck>3||run.exit&&d>240||!run.exit&&d>0&&d<190))dash();
      }
      camera.x=clamp(p.x-vw/scale/2,0,W-vw/scale);
      camera.y=clamp(p.y-vh/scale/2,0,H-vh/scale);
      update(1/60);
      if(run.cards)run.choose(run.cards[0]);
    }
    const extracted=state==='end'&&run.progress>=3;
    results.push({map,damage:Math.round(loss-startLoss),bands:phases.map(x=>Math.round(x/6)/10),
      down:run.commander?.hp<=0,extracted,timeout:state==='play'});
    if(!extracted)break;
  }
  return results;
};
