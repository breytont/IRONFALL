// Sector commanders use the same movement, mounts, collision and wrecks as their chassis.
// Fire missions snapshot their targets. A launched round survives its commander's death.
const Commanders=(()=>{
  const roster={
    forest:{name:'Siege Colossus',id:'boss',hint:'Break the guns, then dodge the ram.'},
    desert:{name:'Scorpion',id:'tank',variant:'tankHeavy',hp:4300,
      hint:'Flank to break the mortar racks. Hit the rear drive to stop boosts.'},
    industrial:{name:'Foundry',id:'mech',variant:'mechJuggernaut',hp:7100,
      hint:'Sidestep the charge. Break shoulder coils to shrink the pulse or the rear booster to slow the rush.'},
    city:{name:'Spotter',id:'mech',variant:'mechHunter',hp:6200,
      hint:'Watch for return passes. Break uplinks to thin flights or the tracker to stop movement prediction.'},
    coast:{name:'Osprey',id:'vtol',variant:'vtolHeavy',hp:6500,
      hint:'Break wing bays to thin the pattern. Hit the rear drive to slow passes.'},
    fort:{name:'Castellan',id:'mech',variant:'mechSiege',hp:8400,
      hint:'Break batteries to thin salvos or the rear cooler to slow reloads. Watch for the ring exit.'}
  };
  function deploy(run){
    // Use the same perimeter lanes as escorts without disturbing a formation packet.
    const spec=roster[run.map];
    const ports=ingressPorts(battlefieldRoads,W,H,run.map);
    const port=selectIngressPort(ports,p,Math.random,{id:'boss'},ingressHistory);
    recordIngressPort(ingressHistory,port);
    // Reserve clearance for the complete commander, including outboard modules.
    const entry=makeIngress(spec.id,{port,serial:0,depth:80,radius:80});
    const unit=spawn(spec.id,entry.start,null,0,false,true);
    unit.ingress=entry.goal;
    unit.a=unit.body=Math.atan2(port.ny,port.nx);
    unit.entry150=port;
    if(spec.variant)equipEnemy(unit,spec.variant);
    if(spec.hp)unit.hp=unit.maxhp=spec.hp;
    unit.commander=true;
    unit.nextSalvo=elapsed+3;
    if(run.map==='desert')Scorpion.fit(unit);
    if(run.map==='industrial')Foundry.fit(unit);
    if(run.map==='fort')Castellan.fit(unit);
    if(run.map==='city')Spotter.fit(unit);
    if(run.map==='coast')Osprey.fit(unit);
    unit.lastFix={x:p.x,y:p.y,at:elapsed};
    unit.entryTime=elapsed;
    run.commander=unit;
    toast(spec.name.toUpperCase()+' // '+spec.hint);
    cue73('objectiveIn',null,700,1);
  }
  function update(run){
    const e=run.commander;
    if(!e||e.hp<=0||e.ingress)return;
    if(e.entryTime!=null){
      const travel=elapsed-e.entryTime;
      e.nextSalvo+=travel;
      if(e.scorpion)e.scorpion.ready+=travel;
      e.entryTime=null;
    }
    if(e.scorpion)return Scorpion.update(e);
    if(e.foundry)return Foundry.update(e);
    if(e.spotter)return Spotter.update(e);
    if(e.osprey)return Osprey.update(e);
    if(e.castellan)return Castellan.update(e);
  }
  return {roster,deploy,update};
})();
