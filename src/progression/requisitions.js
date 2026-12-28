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
  function draft(run,pod,rng=Math.random){
    const pick=list=>list[Math.floor(rng()*list.length)];
    const fresh=Object.keys(WEAPONS).filter(id=>id!==run.banned&&!p.weapons.some(w=>w.id===id));
    const paths=p.weapons.flatMap(w=>FIELD_PATHS[w.id]
      .filter(id=>id!==run.banned&&!(id==='spread'&&w.id==='missile')&&(id!=='link'||p.weapons.length>1)).map(id=>({w,id})));
    const chassis=Object.keys(UPGRADES).filter(id=>id!==run.banned);
    const experimental=p.weapons.flatMap(w=>specializationOffers(w).filter(id=>id!==run.banned).map(id=>({w,id})));
    const cards=[];
    for(let i=0;i<3;i++){
      let tier=rarity(run.level,pod,rng);
      const units=2+tier;
      let card;
      if(i===2 && experimental.length && (pod||tier===4)){
        const {w,id}=pick(experimental);
        tier=Math.max(3,tier);
        card={type:'experimental',id,w,target:WEAPONS[w.id].name,name:EXP[id][0],detail:EXP[id][1]};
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
        card={type:'field',id,w,target:WEAPONS[w.id].name,name:FIELD_ATTRIBUTES[id].name,detail:id==='spread'?(w.id==='rocket'?'Tighter salvo. Less area covered.':'Tighter fire at long range.'):id==='tracking'?'Tighter turns against crossing targets.':fieldEffect(id,units,w,fieldRank(w,id))};
      }
      cards.push({...card,tier,units,grade:grades[tier],color:colors[tier]});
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
    }else if(type==='chassis')applyChassisComponent(card);
    else if(type==='field'&&fieldEligible(w,id))applyWeaponComponent(w,card);
    else return false;
    run.cards=null;
    run.installs++;
    return true;
  }
  return {draft,install,cost};
})();
