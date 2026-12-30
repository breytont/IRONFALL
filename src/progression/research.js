// Classic technology grants access, never a second balance or a write to Classic.
const ResearchBank=(()=>{
  const key='ironfall.operations.research.v1';
  const awards={objective:1,commander:2,extract:1,clear:3};
  const costs={assault:0,scout:0,heavy:0,breacher:4,marksman:6};
  let profile={version:2,cores:0,chassis:[]},temporary=false;
  function read(){
    if(temporary)return profile.cores;
    try{
      const raw=localStorage.getItem(key);
      const data=raw===null?{version:1,cores:0}:JSON.parse(raw);
      if(!Number.isSafeInteger(data.cores)||data.cores<0)throw Error('balance');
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
  return {read,bank,awards,costs,owned,classic,purchase,get temporary(){return temporary}};
})();
