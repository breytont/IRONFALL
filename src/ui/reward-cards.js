// Continuous Operations • read-only equipment previews and confirmation cues.
const RewardCards=(()=>{
  const actions={field:'Weapon upgrade',mount:'New weapon',chassis:'Chassis',experimental:'Conversion • one per mount'};
  const reduced=()=>document.body.classList.contains('motion-reduced')||matchMedia('(prefers-reduced-motion: reduce)').matches;
  const num=n=>String(Number(n.toFixed(2)));
  const metrics={
    damage:['Damage',q=>q.dmg],cycle:['Shots/s',q=>1/q.rate],range:['Range',q=>q.range],
    velocity:['Speed',q=>q.speed],spread:['Spread',q=>q.spread*180/Math.PI,'°'],
    penetration:['Penetration',q=>q.pen*100,'%'],blast:['Radius',q=>q.splash],
    tracking:['Turn radius',q=>q.speed/q.turn,' units'],critical:['Crit chance',q=>q.critical*100,'%'],
    stagger:['Delay chance',q=>q.stagger*100,'%'],link:['Hit bonus',q=>q.link*100,'%']
  };
  function preview(card){
    const {type,id,w,units,tier}=card;
    const change=(label,a,b,suffix='')=>label+'  '+num(a)+suffix+' → '+num(b)+suffix;
    if(type==='experimental'){
      const before=getWeapon(w),after=getWeapon({...w,experimental:id});
      if(id==='rotary')return change('Peak shots/s',1/before.rate,1.64/before.rate);
      if(id==='thermal')return change('Peak damage',before.dmg,after.dmg*1.75);
      if(id==='interceptor')return change('Guidance',before.turn,after.turn);
      if(id==='tandem')return change('Penetration',before.pen*100,after.pen*100,'%');
      if(before.burst!==after.burst)return change('Salvo',before.burst||1,after.burst);
      if(!before.splash&&after.splash)return change('Radius',0,after.splash);
      if(before.pierce!==after.pierce)return change('Pierce',before.pierce||0,after.pierce);
      return change('Damage',before.dmg,after.dmg);
    }
    if(type==='mount'){
      const q=getWeapon({id,lv:1,components:{damage:tier}});
      return 'DMG '+num(q.dmg)+(q.burst?' × '+q.burst:'')+'  /  RNG '+num(q.range);
    }
    if(type==='chassis'){
      if(card.system){
        const {base,step,label}=Requisitions.systems[id];
        if(id==='reserve')return change('Dash charges',OperationDash.capacity(),OperationDash.capacity()+1);
        if(id==='cooling')return change('Recharge',OperationDash.period(),OperationDash.period()*(1-(base+step*tier)/100),'s');
        return change(label,0,base+step*tier,id==='recovery'?'s':'%');
      }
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
    if(id==='spread'&&w.id==='rocket')return change('Salvo arc',... [w,next].map(m=>{const q=getWeapon(m);return (q.burst-1)*q.spread*180/Math.PI}),'°');
    const [label,value,suffix]=metrics[id];
    return change(label,value(getWeapon(w)),value(getWeapon(next)),suffix);
  }
  // One scene per draft. The strongest real offer sets its grade, including ties.
  function celebrate(cards){
    const best=cards.reduce((a,b)=>b.tier>a.tier?b:a);
    const {tier,color,grade}=best;
    if(tier<2)return {title:'',scene:''};
    const count=[0,0,8,20,36][tier];
    const jets=reduced()?'':Array.from({length:count},(_,i)=>{
      const side=i%2?'right':'left';
      const angle=(i*137%110)-55;
      return '<i style="'+side+':0;--angle:'+angle+'deg;--lag:'+(i*43%360)+'ms;--reach:'+(16+i*13%27)+'vmin"></i>';
    }).join('');
    const bars='<span aria-hidden="true">'+('<b></b>'.repeat(tier+1))+'</span>';
    return {
      title:'<span class="op-clearance">'+bars+grade+' offer'+bars+'</span>',
      scene:'<div class="op-flare" data-rank="'+tier+'" style="--flare:'+color+'">'+jets+'</div>'
    };
  }
  const icons={
    mount:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5m8-8v10m-5-5h10',
    field:'M3 10l9-6 9 6M3 16l9-6 9 6M3 22l9-6 9 6',
    chassis:'M3 6l9-4 9 4v7l-9 9-9-9ZM8 9l4-2 4 2v3l-4 4-4-4Z',
    experimental:'M4 6h4l8 12h5m-4-4 4 4-4 4M4 18h4l2-3m4-6 2-3h5m-4-4 4 4-4 4'
  };
  function readout(card){
    const [before,after]=preview(card).split('→');
    return after?before+'→ <em>'+after.trim()+'</em>':before;
  }
  function markup(card,i){
    const {tier,grade,type,color,name,target,detail}=card;
    const insignia='<i aria-hidden="true">'+('<b></b>'.repeat(tier+1))+'</i>';
    return '<button id="op-'+i+'" class="issue tier-'+tier+' '+type+'" style="--grade:'+color+';--delay:'+i*55+'ms">'+
      '<span class="rank"><kbd>0'+(i+1)+'</kbd>'+grade+insignia+'</span>'+
      '<span class="scope"><span class="reticle" aria-hidden="true"></span><canvas id="gear-'+i+'" width="320" height="120" aria-hidden="true"></canvas></span>'+
      '<small><svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[type]+'"/></svg><span>'+actions[type]+' • '+target+'</span></small><strong>'+name+'</strong>'+
      '<span class="readout">'+readout(card)+'</span><span class="effect">'+detail+'</span></button>';
  }
  function paint(card,i){
    const c=$('gear-'+i).getContext('2d');
    if(!c)return;
    c.save();c.translate(160,60);
    if(card.type==='chassis')mechRender(c,p.m.color,0,0,p.m.weight===3?1.75:2,0,false,p.m.id);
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
    if(card.tier===4){
      // A single segmented targeting ring follows the drone's weld.
      const phase=(t-.25)/.47;
      c.globalAlpha=1-phase;c.lineWidth=2;
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4+phase;
        c.beginPath();c.arc(0,0,24+phase*52,a,a+.56);c.stroke();
      }
    }
    for(let i=0;i<(card.tier===4?24:12);i++){
      const a=2.4*i,d=(t*4+i*.37)%1;
      c.globalAlpha=1-d;
      c.beginPath();c.moveTo(Math.cos(a)*d*36,Math.sin(a)*d*36);
      c.lineTo(Math.cos(a)*d*46,Math.sin(a)*d*46);c.stroke();
    }
    c.restore();
  }
  return {celebrate,markup,paint,signal,sparks,preview,reduced};
})();
