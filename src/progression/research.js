// Only completed milestones persist. Scrap and field kits belong to the run.
// The classic ironfall.v1 profile stays entirely outside this ledger.
const ResearchBank=(()=>{
  const key='ironfall.operations.research.v1';
  const awards={objective:1,commander:2,extract:1,clear:3};
  let balance=0,temporary=false;
  function read(){
    if(temporary)return balance;
    try{
      const raw=localStorage.getItem(key);
      if(raw===null)return balance=0;
      const data=JSON.parse(raw);
      if(data.version!==1||!Number.isSafeInteger(data.cores)||data.cores<0)throw Error('profile');
      balance=data.cores;
    }catch{temporary=true}
    return balance;
  }
  function bank(run,id){
    if(run.drill||run.aborted||run.paid[id]||!Object.hasOwn(awards,id))return;
    if(id==='clear'&&(run.options||!run.paid.extract))return;
    const amount=awards[id];
    run.paid[id]=amount;
    run.earned+=amount;
    balance=read()+amount;
    if(!temporary){
      try{
        if(!Number.isSafeInteger(balance))throw Error('balance');
        localStorage.setItem(key,JSON.stringify({version:1,cores:balance}));
      }catch{temporary=true}
    }
  }
  return {read,bank,awards,get temporary(){return temporary}};
})();
