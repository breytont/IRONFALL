// Classic technology grants access, never a second balance or a write to Classic.
const ResearchBank=(()=>{
  const key='ironfall.operations.research.v1';
  const awards={objective:1,commander:2,extract:1,clear:3};
  const costs={assault:0,scout:0,heavy:0,breacher:4,marksman:6};
  const prices=[1,3,6];
  const branches={
    protection:{title:'Protection',nodes:[
      ['Hull bracing','+15 starting and maximum hull',{hull:15}],
      ['Composite plating','+5 armor',{armor:5}],
      ['Shock isolation','10% less incoming damage',{resist:.9}]
    ]},
    fire:{title:'Fire control',nodes:[
      ['Power coupling','+6% base weapon damage',{power:.06}],
      ['Armor analysis','+8 penetration points, capped at 100%',{pen:.08}],
      ['Feed servos','8% faster weapon cycling',{cycle:1.08}]
    ]},
    mobility:{title:'Mobility',nodes:[
      ['Gait control','+5% base movement speed',{speed:.05}],
      ['Thruster vents','10% shorter dash recharge',{cooldown:.9}],
      ['Landing screen','Ignore damage for 0.25s after each dash',{landing:.25}]
    ]},
    support:{title:'Field support',nodes:[
      ['Scrap beacon','+35 pickup range',{pickup:35}],
      ['Supply priority','One extra reroll per operation',{reroll:1}],
      ['Repair drones','Refits restore 18% of maximum hull instead of 13%',{repair:.18}]
    ]}
  };
  function validRanks(ranks){
    return ranks&&typeof ranks==='object'&&!Array.isArray(ranks)&&
      Object.entries(ranks).every(([id,n])=>Object.hasOwn(branches,id)&&Number.isInteger(n)&&n>=0&&n<=prices.length);
  }
  const rank=id=>profile.combat?.[id]??0;
  function equipment(){
    const stats={hull:0,armor:0,resist:1,power:0,pen:0,cycle:1,speed:0,cooldown:1,landing:0,pickup:0,reroll:0,repair:.13};
    for(const [id,branch] of Object.entries(branches))
      for(let i=0;i<rank(id);i++)Object.assign(stats,branch.nodes[i][2]);
    return Object.freeze(stats);
  }
  function train(id,expected,quote){
    const balance=read();
    if(temporary||quote!==balance||!Object.hasOwn(branches,id)||rank(id)!==expected)return false;
    const cost=prices[expected];
    if(!cost||balance<cost)return false;
    return write({...profile,cores:balance-cost,combat:{...profile.combat,[id]:expected+1}});
  }
  let profile={version:2,cores:0,chassis:[]},temporary=false;
  function read(){
    if(temporary)return profile.cores;
    try{
      const raw=localStorage.getItem(key);
      const data=raw===null?{version:1,cores:0}:JSON.parse(raw);
      if(!Number.isSafeInteger(data.cores)||data.cores<0)throw Error('balance');
      if(data.combat!==undefined&&!validRanks(data.combat))throw Error('combat');
      if(data.version===1)profile={version:2,cores:data.cores,chassis:[]};
      else if(data.version===2&&Array.isArray(data.chassis)&&data.chassis.every(id=>typeof id==='string'))profile=data;
      else throw Error('profile');
    }catch{temporary=true}
    return profile.cores;
  }
  function write(next){
    if(temporary)return false;
    try{
      if(!Number.isSafeInteger(next.cores)||next.cores<0)throw Error('balance');
      localStorage.setItem(key,JSON.stringify(next));
      profile=next;
      return true;
    }catch{temporary=true;return false}
  }
  function classic(id){
    if(!Object.hasOwn(costs,id)||!costs[id])return false;
    try{return JSON.parse(localStorage.getItem('ironfall.v1'))?.perks?.[id]===1}
    catch{return false}
  }
  function owned(id){
    return Object.hasOwn(costs,id)&&(!costs[id]||profile.chassis.includes(id)||classic(id));
  }
  function purchase(id,quotedBalance){
    const balance=read(),cost=costs[id];
    if(temporary||balance!==quotedBalance||!Object.hasOwn(costs,id)||owned(id)||balance<cost)return false;
    return write({...profile,cores:balance-cost,chassis:[...profile.chassis,id]});
  }
  function bank(run,id){
    if(run.drill||run.aborted||run.paid[id]||!Object.hasOwn(awards,id))return;
    if(id==='clear'&&(run.options||!run.paid.extract))return;
    const amount=awards[id];
    run.paid[id]=amount;
    run.earned+=amount;
    const cores=read()+amount;
    const next={...profile,cores};
    if(!write(next))profile=next;
  }
  return {branches,prices,rank,train,equipment,read,bank,awards,costs,owned,classic,purchase,get temporary(){return temporary}};
})();
