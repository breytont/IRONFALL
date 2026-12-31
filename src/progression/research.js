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
    if(problem||quote!==balance||!Object.hasOwn(branches,id)||rank(id)!==expected)return false;
    const cost=prices[expected];
    if(!cost||balance<cost)return false;
    return write({...profile,cores:balance-cost,combat:{...profile.combat,[id]:expected+1}});
  }
  // Keep the original key for existing players. Only the Operations record changes.
  const backupKey=key+'.backup',legacyKey=key+'.original';
  const blank=()=>({version:3,cores:0,chassis:[],combat:{},receipts:[]});
  const bits={objective:1,commander:2,extract:4,clear:8};
  const historyLimit=64;
  let profile=blank(),raw=null,problem='',mirrorOK=false,serial=0;
  const pending=[];
  function sectorId(){
    return globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+(++serial)+'-'+Math.random().toString(36).slice(2);
  }
  function decode(text){
    const data=JSON.parse(text);
    if(!data||![1,2,3].includes(data.version))throw Error('version');
    if(!Number.isSafeInteger(data.cores)||data.cores<0)throw Error('balance');
    const chassis=data.version===1&&data.chassis===undefined?[]:data.chassis;
    if(!Array.isArray(chassis)||!chassis.every(id=>typeof id==='string'&&Object.hasOwn(costs,id)))throw Error('chassis');
    const combat=data.version<3&&data.combat===undefined?{}:data.combat;
    if(!validRanks(combat))throw Error('combat');
    const receipts=data.version<3?[]:data.receipts;
    if(!Array.isArray(receipts)||receipts.length>historyLimit||!receipts.every(row=>
      Array.isArray(row)&&row.length===2&&typeof row[0]==='string'&&/^[a-zA-Z0-9-]{1,80}$/.test(row[0])&&
      Number.isInteger(row[1])&&row[1]>=1&&row[1]<=15))throw Error('receipts');
    if(new Set(receipts.map(row=>row[0])).size!==receipts.length)throw Error('duplicates');
    if(data.freshStart!==undefined&&typeof data.freshStart!=='boolean')throw Error('reset');
    return {version:3,cores:data.cores,chassis:[...new Set(chassis)],combat,receipts,
      ...(data.freshStart?{freshStart:true}:{})};
  }
  function inherited(data){
    if(data.freshStart)return data;
    for(const id of Object.keys(costs))if(classicGrant(id)&&!data.chassis.includes(id))data.chassis.push(id);
    return data;
  }
  function mirror(){
    try{
      if(localStorage.getItem(backupKey)!==raw)localStorage.setItem(backupKey,raw);
      return localStorage.getItem(backupKey)===raw;
    }catch{return false}
  }
  function write(next){
    if(problem)return false;
    try{
      const text=JSON.stringify(next);
      decode(text);
      if(localStorage.getItem(key)!==raw){problem='changed';return false}
      localStorage.setItem(key,text);
      if(localStorage.getItem(key)!==text){problem='changed';return false}
      profile=next;raw=text;
      // A failed redundant copy must never turn a committed debit into a retry.
      mirrorOK=mirror();
      return true;
    }catch{problem='storage';return false}
  }
  function read(){
    if(problem)return profile.cores;
    try{
      raw=localStorage.getItem(key);
      if(raw===null){
        if(localStorage.getItem(backupKey)!==null){problem='missing';return profile.cores}
        profile=inherited(blank());
        if(profile.chassis.length)write(profile);
        return profile.cores;
      }
      let data;
      try{data=decode(raw)}catch(error){
        problem=error.message==='version'?'unsupported':'damaged';
        return profile.cores;
      }
      const previous=data.chassis.length;
      profile=inherited(data);
      if(JSON.parse(raw).version<3){
        if(localStorage.getItem(legacyKey)===null)localStorage.setItem(legacyKey,raw);
        write(profile);
      }else if(previous!==profile.chassis.length)write(profile);
      else mirrorOK=mirror();
    }catch{problem='storage'}
    return profile.cores;
  }
  function classic(id){return !profile.freshStart&&classicGrant(id)}
  function classicGrant(id){
    if(!Object.hasOwn(costs,id)||!costs[id])return false;
    try{return JSON.parse(localStorage.getItem('ironfall.v1'))?.perks?.[id]===1}
    catch{return false}
  }
  function owned(id){
    return Object.hasOwn(costs,id)&&(!costs[id]||profile.chassis.includes(id)||classic(id));
  }
  function purchase(id,quotedBalance){
    const balance=read(),cost=costs[id];
    if(problem||balance!==quotedBalance||!Object.hasOwn(costs,id)||owned(id)||balance<cost)return false;
    return write({...profile,cores:balance-cost,chassis:[...profile.chassis,id]});
  }
  function credited(data,token,id){
    const row=data.receipts.find(row=>row[0]===token);
    if(row&&(row[1]&bits[id]))return data;
    const receipts=data.receipts.filter(item=>item!==row).slice(1-historyLimit);
    receipts.push([token,(row?.[1]||0)|bits[id]]);
    const cores=data.cores+awards[id];
    if(!Number.isSafeInteger(cores))throw Error('balance');
    return {...data,cores,receipts};
  }
  function bank(run,id){
    if(run.drill||run.aborted||run.paid[id]||!Object.hasOwn(awards,id))return;
    if(id==='clear'&&(run.options||!run.paid.extract))return;
    const token=run.receipt??=sectorId();
    read();
    let next;
    try{next=credited(profile,token,id)}catch{problem='overflow';return}
    run.paid[id]=awards[id];run.earned=Object.values(run.paid).reduce((sum,n)=>sum+n,0);
    if(next===profile)return;
    if(!write(next)){pending.push([token,id]);profile=next}
  }
  function flush(base){
    let next=base;
    try{for(const [token,id] of pending)next=credited(next,token,id)}
    catch{problem='overflow';return false}
    if(!write(next))return false;
    pending.length=0;
    return true;
  }
  function retry(){
    const session=profile;
    problem='';read();
    if(problem){profile=session;return false}
    if(pending.length&&!flush(profile)){profile=session;return false}
    return true;
  }
  function canImport(){
    return problem==='damaged'||problem==='missing'||(!problem&&profile.cores===0&&
      !profile.receipts.length&&!Object.values(profile.combat).some(Boolean)&&profile.chassis.every(classic));
  }
  function preview(file){
    if(!canImport())return null;
    try{
      const text=file===undefined?localStorage.getItem(backupKey):file;
      if(typeof text!=='string'||text.length>65536)return null;
      const data=inherited(decode(text));
      return {text,data,original:raw,local:file===undefined};
    }catch{return null}
  }
  function restore(candidate){
    if(!candidate||candidate.original!==raw||!canImport())return false;
    const checked=preview(candidate.local?undefined:candidate.text);
    if(!checked||checked.text!==candidate.text)return false;
    try{
      if(localStorage.getItem(key)!==raw){problem='changed';return false}
      if(problem==='damaged')localStorage.setItem(key+'.damaged',raw);
    }catch{problem='storage';return false}
    problem='';
    return flush(checked.data);
  }
  function reset(quote){
    if(problem||pending.length||!quote||quote!==raw)return false;
    // Keep the opt-out in exports too. Otherwise Classic purchases reappear on load.
    return write({...blank(),freshStart:true});
  }
  function status(){
    read();
    return {resetQuote:problem||pending.length?null:raw,problem,mirrorOK,saved:raw!==null,pending:pending.length,canImport:canImport(),backup:preview(),
      data:JSON.stringify(profile,null,2)};
  }
  return {branches,prices,rank,train,equipment,read,bank,awards,costs,owned,classic,purchase,
    sectorId,status,reset,retry,preview,restore,get temporary(){return !!problem},get degraded(){return raw!==null&&!mirrorOK}};
})();
