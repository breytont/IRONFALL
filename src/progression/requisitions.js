// Choices retain their target until consumed. Presentation never rolls or charges for an offer.
const Requisitions = (() => {
  const grades=['Common','Uncommon','Rare','Epic','Legendary'];
  const colors=['#c3cdc6','#8de3a4','#7ac5ff','#d3a1ff','#ffcb68'];
  const cost=level=>level===1?65:Math.min(260,98+11*(level-2));
  function rarity(level,pod,rng){
    const roll=rng()*100-Math.min(7,(level-1)*.32);
    const grade=roll<55?0:roll<82?1:roll<95?2:roll<99?3:4;
    return pod?Math.max(2,grade):grade;
  }
  // Operations keeps the classic specialization IDs for sector carry.
  const kits={
    rotary:['Rotary feed','Sustained fire ramps to +64% fire rate. Idle 0.7s to reset. −15% damage, +40% spread.'],
    hardened:['Flechette belt','Three rounds in a fan. Each deals 42% damage. Best up close.'],
    airburst:['Airburst shells','Blast groups on impact. −30% damage, −12 points of penetration.'],
    sabot:['Discarding sabot','Punch through to a second target. +32 penetration points, +25% speed. −10% damage, −5% fire rate.'],
    hypervelocity:['Demolition slug','Detonate on first contact. Lose all piercing and 15% damage.'],
    throughline:['Through-line rail','Pierce two more targets. −22% damage, −15% fire rate.'],
    thermal:['Heat lance','Repeat hits within 1s add 25% each, up to +75%. −15% range, −30% fire rate.'],
    refractor:['Line refractor','Cut through a second enemy at 80% power. −25% damage, −10% range.'],
    tandem:['Tank hunter','Auto favors armor. +40 penetration points, +15% damage. −45% radius, −15% fire rate.'],
    interceptor:['Interceptor','Auto favors VTOLs. +55% guidance, +35% speed. −25% damage, −20% radius.'],
    saturation:['Rolling barrage','Six rockets sweep near to far. +30% spread, −25% damage each, −10% fire rate.'],
    focused:['Strike rack','Three rockets in a tighter arc. +25% damage, +12 penetration points. −20% radius.']
  };
  function kit(id){
    const [name,detail]=kits[id];
    return {name,detail};
  }
  function tune(w,q){
    switch(w.experimental){
      case 'hardened':q.burst=3;q.dmg*=.42;break;
      case 'rotary':
        q.rate/=1+(elapsed-w.lastSpin<.7?w.spin*.08:0);
        q.spread*=1.4;q.dmg*=.85;break;
      case 'hypervelocity':q.splash=76;q.pierce=0;q.dmg*=.85;break;
      case 'thermal':q.range*=.85;q.rate/=.7;break;
      default:
        applySpecialization(w,q);
        if(w.experimental==='airburst')q.splash=54;
        if(w.experimental==='sabot')q.pierce=1;
    }
    return q;
  }
  function heat(w,e,damage){
    w.heat=w.hotTarget===e.uid&&elapsed-w.lastPulse<1?Math.min(3,w.heat+1):0;
    w.hotTarget=e.uid;w.lastPulse=elapsed;
    return damage*(1+w.heat*.25);
  }
  function spin(w){
    w.spin=elapsed-w.lastSpin<.7?Math.min(8,w.spin+1):1;
    w.lastSpin=elapsed;
  }
  const seekers={
    interceptor:e=>e.id==='vtol',
    tandem:e=>['boss','mech','tank','apc'].includes(e.id)
  };
  const systems={
    loader:{name:'Inertial loader',detail:'Dash to cut the remaining cooldown on every weapon. Time it just after a salvo.',label:'Cooldown cut',base:40,step:10},
    recovery:{name:'Salvage dynamo',detail:'Collected scrap recharges dash without consuming the scrap. Pair with pickup range.',label:'Seconds per 10 scrap',base:.15,step:.05},
    brace:{name:'Siege anchors',detail:'Stand still for 1 second to reduce incoming damage. Moving releases the anchors.',label:'Damage blocked',base:15,step:5},
    reserve:{name:'Reserve capacitor',detail:'Gain one charged dash. Store up to three. Spent charges refill one at a time.',base:1,step:0},
    cooling:{name:'Thruster cooling',detail:'Shorten every dash recharge. Keeps current recharge progress.',base:15,step:5}
  };
  function draft(run,pod,rng=Math.random){
    const pick=list=>list[Math.floor(rng()*list.length)];
    const fresh=Object.keys(WEAPONS).filter(id=>id!==run.banned&&!p.weapons.some(w=>w.id===id));
    const paths=p.weapons.flatMap(w=>FIELD_PATHS[w.id]
      .filter(id=>id!==run.banned&&!(id==='spread'&&w.id==='missile')&&(id!=='link'||p.weapons.length>1)).map(id=>({w,id})));
    const chassis=Object.keys(UPGRADES).filter(id=>id!==run.banned);
    const experimental=p.weapons.flatMap(w=>specializationOffers(w).filter(id=>id!==run.banned).map(id=>({w,id})));
    const mount=!pod&&!run.cards&&[3,7,11].includes(run.level)&&
      p.weapons.find(w=>experimental.filter(o=>o.w===w).length===2);
    const pair=mount&&experimental.filter(o=>o.w===mount);
    const mobility=!pod&&!run.cards&&run.level%4===1&&run.level>=5
      ?['reserve','cooling'].filter(id=>id!==run.banned&&(id==='reserve'?OperationDash.capacity()<3:!p.systems?.cooling)):[];
    const available=['loader','recovery','brace'].filter(id=>!p.systems?.[id]&&id!==run.banned);
    const system=!pod&&!run.cards&&run.level%4===0&&available.length&&pick(available);
    const cards=[];
    for(let i=0;i<3;i++){
      let tier=rarity(run.level,pod,rng);
      const units=2+tier;
      let card;
      const moduleId=mobility[i-1]||(i===1&&system);
      if(moduleId){
        const {name,detail}=systems[moduleId];
        if(moduleId==='reserve')tier=2;
        card={type:'chassis',system:true,id:moduleId,target:p.m.name,name,detail};
      }else if(pair&&i!==1){
        const {w,id}=pair[i/2];
        tier=2;
        card={type:'experimental',id,w,target:WEAPONS[w.id].name,...kit(id)};
      }else if(i===2 && experimental.length && (pod||tier===4)){
        const {w,id}=pick(experimental);
        tier=Math.max(3,tier);
        card={type:'experimental',id,w,target:WEAPONS[w.id].name,...kit(id)};
      }else if(i===2 && p.weapons.length<3 && fresh.length && (run.level<=2||rng()<.68)){
        const id=pick(fresh);
        card={type:'mount',id,target:'New mount 0'+(p.weapons.length+1),name:WEAPONS[id].name,
          detail:(tier?'+'+tier*6+'% base damage':'Base damage')+' • '+WEAPONS[id].desc};
      }else if(i===1 || (i===2 && rng()<.35)){
        const id=pick(chassis);
        chassis.splice(chassis.indexOf(id),1);
        card={type:'chassis',id,target:p.m.name,name:UPGRADES[id].name,detail:chassisEffect(id,units,chassisRank(id))};
      }else{
        const option=pick(paths),{w,id}=option;
        paths.splice(paths.indexOf(option),1);
        card={type:'field',id,w,target:WEAPONS[w.id].name,name:id==='link'?'Coordinated fire':FIELD_ATTRIBUTES[id].name,detail:id==='link'?'Bonus if a different weapon hit this enemy last within 1.25s. Auto favors these targets. Cyan ring on hit.':id==='spread'?(w.id==='rocket'?'Tighter salvo. Less area covered.':'Tighter fire at long range.'):id==='tracking'?'Tighter turns against crossing targets.':fieldEffect(id,units,w,fieldRank(w,id))};
      }
      cards.push({...card,tier,units:2+tier,grade:grades[tier],color:colors[tier]});
    }
    return cards;
  }
  function install(run,card){
    if(state!=='requisition'||!run.cards?.includes(card))return false;
    const {type,w,id,tier}=card;
    if(w&&!p.weapons.includes(w))return false;
    if(type==='mount'){
      if(!mountWeapon(id))return false;
      if(tier)applyWeaponComponent(p.weapons.at(-1),{id:'damage',grade:card.grade,units:tier});
    }else if(type==='experimental'){
      if(!specializationOffers(w).includes(id))return false;
      w.experimental=id;
    }else if(type==='chassis'&&card.system){
      if(id==='reserve'){
        if(OperationDash.capacity()>=3)return false;
        (p.systems??={}).reserve=(p.systems.reserve||0)+1;
        p.charges++;
      }else{
        if(p.systems?.[id]||!Object.hasOwn(systems,id))return false;
        const {base,step}=systems[id],value=base+tier*step;
        (p.systems??={})[id]=value;
        if(id==='cooling')p.dashcd*=1-value/100;
      }
    }else if(type==='chassis')applyChassisComponent(card);
    else if(type==='field'&&fieldEligible(w,id))applyWeaponComponent(w,card);
    else return false;
    run.cards=null;
    run.installs++;
    return true;
  }
  return {systems,draft,install,cost,kit,tune,heat,spin,seekers};
})();
