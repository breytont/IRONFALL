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
      hint:'Reverse out of the markers. Break uplinks for fewer strikes and the rear tracker to stop targeting ahead.'},
    coast:{name:'Osprey',id:'vtol',variant:'vtolHeavy',hp:6500,
      hint:'Break wing bays to thin the pattern. Hit the rear drive to slow passes.'},
    fort:{name:'Castellan',id:'mech',variant:'mechSiege',hp:5400,period:10,
      hint:'Siege walker. Dodge diagonally. Laser and rocket mounts come online at half hull.'}
  };
  function deploy(run){
    const spec=roster[run.map],unit=spawn(spec.id);
    if(spec.variant)equipEnemy(unit,spec.variant);
    if(spec.hp)unit.hp=unit.maxhp=spec.hp;
    unit.commander=true;
    unit.nextSalvo=elapsed+3;
    if(run.map==='desert')Scorpion.fit(unit);
    if(run.map==='industrial')Foundry.fit(unit);
    if(run.map==='city')Spotter.fit(unit);
    if(run.map==='coast')Osprey.fit(unit);
    unit.lastFix={x:p.x,y:p.y,at:elapsed};
    run.commander=unit;
    toast(spec.name.toUpperCase()+' // '+spec.hint);
    cue73('objectiveIn',null,700,1);
  }
  function update(run){
    const e=run.commander,spec=roster[run.map];
    if(!e||e.hp<=0)return;
    if(e.scorpion)return Scorpion.update(e);
    if(e.foundry)return Foundry.update(e);
    if(e.spotter)return Spotter.update(e);
    if(e.osprey)return Osprey.update(e);
    if(run.map!=='fort')return;
    if(!e.secondPhase&&e.hp<=e.maxhp*.5){
      e.secondPhase=true;
      e.loadout134='heavyDestroyer';
      e.arms134=null;
      toast('CASTELLAN // LASER AND ROCKETS ONLINE');
    }
    if(elapsed<e.nextSalvo||dist(e,p)>680||e.stun>0)return;
    const a=angle(e,p);
    function target(x,y,r,delay){
      strikes.push({kind:'mortar',x:clamp(x,0,W),y:clamp(y,0,H),sx:e.x,sy:e.y,r,a,time:delay,max:delay});
    }
    target(p.x,p.y,80,1.85);
    for(let i=0;i<4;i++){
      const h=i*Math.PI/2;
      target(p.x+Math.cos(h)*145,p.y+Math.sin(h)*145,72,2.45);
    }
    e.nextSalvo=elapsed+spec.period*(e.secondPhase?.72:1);
    cue73('mortarWarning',p,650,.8);
  }
  return {roster,deploy,update};
})();
