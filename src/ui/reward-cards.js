// Continuous Operations • read-only equipment previews and confirmation cues.
const RewardCards=(()=>{
  const actions={field:'Weapon upgrade',mount:'New weapon',chassis:'Chassis',experimental:'Experimental'};
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const num=n=>String(Number(n.toFixed(2)));
  const metrics={
    damage:['Damage',q=>q.dmg],cycle:['Shots/s',q=>1/q.rate],range:['Range',q=>q.range],
    velocity:['Speed',q=>q.speed],spread:['Spread',q=>q.spread*180/Math.PI,'°'],
    penetration:['Penetration',q=>q.pen*100,'%'],blast:['Radius',q=>q.splash],
    tracking:['Turn rad/s',q=>q.turn],critical:['Crit chance',q=>q.critical*100,'%'],
    stagger:['Delay chance',q=>q.stagger*100,'%'],link:['Crossfire',q=>q.link*100,'%']
  };
  function preview(card){
    const {type,id,w,units,tier}=card;
    const change=(label,a,b,suffix='')=>label+'  '+num(a)+suffix+' → '+num(b)+suffix;
    if(type==='experimental'){
      const before=getWeapon(w),after=getWeapon({...w,experimental:id});
      if(before.burst!==after.burst)return change('Salvo',before.burst,after.burst);
      if(before.pierce!==after.pierce)return change('Pierce',before.pierce||0,after.pierce);
      if(!before.splash&&after.splash)return change('Radius',0,after.splash);
      return change('Damage',before.dmg,after.dmg);
    }
    if(type==='mount'){
      const q=getWeapon({id,lv:1,components:{damage:tier}});
      return 'DMG '+num(q.dmg)+(q.burst?' × '+q.burst:'')+'  /  RNG '+num(q.range);
    }
    if(type==='chassis'){
      const n=units*UPGRADES[id].step;
      switch(id){
        case 'armor':return change('Armor',p.armor,p.armor+n);
        case 'power':return change('Output',100*p.power,100*(p.power+p.m.damage*n),'%');
        case 'engine':return change('Speed',p.speed,p.speed+p.m.speed*n);
        case 'magnet':return change('Pickup',p.magnet,p.magnet+n);
        case 'hull':{
          const hp=rank=>Math.round(p.m.hp*UPGRADES.hull.step*rank),old=chassisRank(id);
          return change('Hull',p.maxhp,p.maxhp+hp(old+units)-hp(old));
        }
      }
    }
    // Include installed specializations and soft caps without mutating live history.
    const next={...w,components:{...w.components},fieldHistory:[]};
    applyWeaponComponent(next,card);
    const [label,value,suffix]=metrics[id];
    return change(label,value(getWeapon(w)),value(getWeapon(next)),suffix);
  }
  function markup(card,i){
    const {tier,grade,type,color,name,target,detail}=card;
    const insignia='<i aria-hidden="true">'+('<b></b>'.repeat(tier+1))+'</i>';
    return '<button id="op-'+i+'" class="issue tier-'+tier+' '+type+'" style="--grade:'+color+';--delay:'+i*55+'ms">'+
      '<span class="rank"><kbd>0'+(i+1)+'</kbd>'+grade+insignia+'</span>'+
      '<span class="scope"><canvas id="gear-'+i+'" width="320" height="120" aria-hidden="true"></canvas></span>'+
      '<small>'+actions[type]+' • '+target+'</small><strong>'+name+'</strong>'+
      '<span class="readout">'+preview(card)+'</span><span class="effect">'+detail+'</span></button>';
  }
  function paint(card,i){
    const c=$('gear-'+i).getContext('2d');
    if(!c)return;
    c.save();c.translate(160,60);
    if(card.type==='chassis')drawMech(c,p.m.color,0,0,1.68,0,false);
    else{
      const id=card.w?.id||card.id,len=weaponSpriteLength(id);
      const zoom=Math.min(4.4,208/len);
      c.scale(zoom,zoom);c.translate(9-len/2,0);
      drawMount(c,id,card.w?.lv||1,0);
    }
    c.restore();
  }
  // Ignore stale sounds after a reroll, a quick selection or a new deployment.
  function signal(r,installed){
    const batch=r.cards,tier=installed?installed.tier:Math.max(...batch.map(c=>c.tier));
    const valid=()=>continuous===r&&(installed?state==='play'&&r.installCard===installed:state==='requisition'&&batch===r.cards);
    const cue=(ms,...args)=>{
      const fire=()=>{if(valid())sound09(...args)};
      if(ms)setTimeout(fire,ms);else fire();
    };
    const clampSound=ms=>cue(ms,165,48,.16,.14,.82,1800);
    if(installed){
      clampSound(0);
      if(tier>=2)cue(95,410,130,.19,.075,.4,2400,'triangle');
      if(tier>=3)cue(320,0,0,.23,.12,1,4200);
      if(tier===4)clampSound(535);
      return;
    }
    if(r.bonus){clampSound(0);cue(50,0,0,.26,.12,1,3200)}
    const start=r.bonus?130:0;
    cue(start,420,780+80*tier,.16,.085,.06,1900,'sine');
    if(tier>=2)cue(start+105,1150,910,.13,.065,.04,2400,'sine');
    if(tier>=3)clampSound(start+190);
    if(tier===4)cue(start+275,580,1650,.32,.09,.14,2900,'triangle');
  }
  function sparks(c,r,t){
    const card=r.installCard;
    if(!card||card.tier<3||r.reduceFx||t<.25||t>.72)return;
    c.save();c.translate(p.x,p.y);c.strokeStyle=card.color;c.lineWidth=1.5;
    for(let i=0;i<(card.tier===4?16:8);i++){
      const a=2.4*i,d=(t*4+i*.37)%1;
      c.globalAlpha=1-d;
      c.beginPath();c.moveTo(Math.cos(a)*d*36,Math.sin(a)*d*36);
      c.lineTo(Math.cos(a)*d*46,Math.sin(a)*d*46);c.stroke();
    }
    c.restore();
  }
  return {markup,paint,signal,sparks,preview,reduced};
})();
