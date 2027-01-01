/* IRONFALL audio foundation. Original procedural PCM, no external assets. */
(function(root){
'use strict';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const presets={
 machine:[175,65,.085,.20,.9,2600],cannon:[120,36,.24,.34,.9,1500],
 heavy:[90,21,.48,.43,.85,900],laser:[760,310,.15,.16,.08,2200,'sine'],
 missile:[240,95,.30,.23,1,1200],rocket:[155,43,.25,.30,.95,1600],
 lightStep:[102,26,.19,.18,.55,400],heavyStep:[58,26,.23,.25,.55,400],
 explosion:[72,21,.55,.42,1,520],debris:[205,55,.23,.19,.9,2200],
 dash:[135,60,.18,.15,.8,950],enemy:[170,42,.065,.12,.88,1900]
};
function render(ctx,profile,seed){
 const [f,end,len,,noise,cut,type='triangle']=profile;
 const rate=24000,n=Math.max(2,Math.ceil(len*rate));
 const buffer=ctx.createBuffer(1,n,rate),data=buffer.getChannelData(0);
 let phase=0,lp=0,random=seed|0;
 const k=1-Math.exp(-2*Math.PI*clamp(cut,20,11000)/rate);
 for(let i=0;i<n;i++){
  random^=random<<13;random^=random>>>17;random^=random<<5;
  const t=i/rate,q=i/(n-1),white=(random>>>0)/2147483648-1;
  lp+=k*(white-lp);
  phase+=f>0?f*Math.pow(Math.max(10,end)/f,q)/rate:0;
  const x=phase-Math.floor(phase);
  const tone=f<=0?0:type==='sine'?Math.sin(2*Math.PI*x):type==='square'?(x<.5?1:-1):type==='sawtooth'?2*x-1:1-4*Math.abs(x-.5);
  const env=Math.min(1,t/.002)*Math.exp(-5.5*q)*Math.min(1,(1-q)*30);
  data[i]=clamp((tone*.55+lp*noise*.85)*env,-1,1);
 }
 data[0]=data[n-1]=0;
 return buffer;
}
// Original layered PCM, not recorded or third-party audio.
// duration, crack, body, Hz, decay, metal, jet, reflections, class gain
const combat={
 machine:[.17,1,.32,155,.028,.38,0,.12,.20],
 cannon:[.36,.83,.85,84,.065,.25,0,.19,.34],
 heavy:[.72,.95,1,48,.13,.20,0,.28,.49],
 laser:[.24,0,0,0,.08,.07,0,.06,.17],
 missile:[.54,.42,.48,95,.065,.12,.86,.11,.27],
 rocket:[.42,.80,.63,76,.05,.16,.55,.15,.33],
 explosion:[.92,.72,1,46,.19,.28,0,.34,.47],
 enemy:[.14,.86,.23,190,.022,.15,0,.09,.14],
 enemyHeavy:[.31,.75,.72,104,.055,.15,0,.18,.23]
};
function renderCombat(ctx,id,variant=0){
 const [duration,crack,body,hz,decay,metal,jet,echo]=combat[id],rate=24000,n=Math.ceil(duration*rate);
 const buffer=ctx.createBuffer(1,n,rate),d=buffer.getChannelData(0);
 let seed=(73217+variant*93187+id.length*1013)|0,lo=0,mid=0,slow=0,phase=0,laserPhase=0,peak=0;
 const tuning=[.95,1,1.045][variant%3]||1, delay=id==='explosion'?.09:.026+variant*.004;
 for(let i=0;i<n;i++){
  seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;
  const t=i/rate,w=(seed>>>0)/2147483648-1;
  lo+=.055*(w-lo);mid+=.38*(w-mid);slow+=.012*(w-slow);
  const bright=w-mid,rough=mid-lo;
  const hit=crack*(bright*.84+rough*.72+lo*.8)*Math.exp(-t/(decay*.42));
  phase+=2*Math.PI*hz*tuning*(.55+.95*Math.exp(-t/.045))/rate;
  const mass=body*(Math.sin(phase)*.38+lo*1.55+slow*.65)*Math.exp(-t/decay);
  const action=t>delay?metal*(rough*.7+Math.sin(2*Math.PI*1137*t*tuning)*.12+Math.sin(2*Math.PI*1749*t)*.07)*Math.exp(-(t-delay)/(id==='explosion'?.16:.018)):0;
  const plume=jet*(rough*.7+lo*.85)*(1-Math.exp(-t/.008))*Math.exp(-t/(duration*.31))*(.8+.2*Math.sin(2*Math.PI*47*t));
  laserPhase+=2*Math.PI*(1950*Math.exp(-t*15)+290)*tuning/rate;
  const beam=id==='laser'?(Math.sin(laserPhase+1.4*Math.sin(2*Math.PI*91*t))*.52+rough*.12)*Math.exp(-t/.062):0;
  let v=hit+mass+action+plume+beam;
  if(i>=1032)v+=d[i-1032]*echo*.22;if(i>=2088)v+=d[i-2088]*echo*.13;if(i>=3624)v+=d[i-3624]*echo*.08;
  v*=Math.min(1,i/12,(n-1-i)/240);d[i]=v;peak=Math.max(peak,Math.abs(v));
 }
 const scale=Math.min(3,.88/Math.max(peak,.001));
 for(let i=0;i<n;i++)d[i]*=scale;
 d[0]=d[n-1]=0;return buffer;
}
// Phase 4: mass, actuators, metal strain and environmental contact.
const mechanical={
 lightStep:[.23,105,.55,.36,.30,.10,.105],
 mediumStep:[.29,75,.80,.48,.43,.10,.145],
 heavyStep:[.40,46,1,.63,.57,.12,.20],
 debris:[.46,68,.64,.96,.70,.36,.30],
 dash:[.44,92,.37,.36,.78,.85,.28],
 ram:[.29,70,.88,.75,.39,.07,.26],
 hullHit:[.22,65,.68,.95,.18,0,.25],salvage:[.16,160,.16,.34,.64,0,.11],
 cargoLatch:[.31,86,.55,.62,.69,0,.19],systems:[.29,130,.20,.33,.85,.48,.14],
 intercept:[.21,90,.55,1,.24,.15,.24],
 rotor:[1.15,21,.85,.80,.48,0,.105],tankDrive:[1.15,42,1,.70,.44,0,.10],lightDrive:[1.15,84,.60,.68,.30,0,.075],apcDrive:[1.15,54,.85,.65,.40,0,.09],
 vectorThrust:[.45,100,.35,.55,.45,.85,.19],overdrive:[.47,150,.42,.50,.90,.35,.17],fireControl:[.38,210,.22,.30,.85,.10,.14],breachCharge:[.42,75,.70,.65,.60,.70,.21],siegeStance:[.58,48,.95,.75,.85,.10,.22],
 repairAct:[.51,95,.35,.50,.90,.15,.16],smokeAct:[.44,65,.22,.95,.20,1,.16],jammerAct:[.40,125,.25,.65,.70,.20,.15],collapse:[.84,34,1,1,.80,0,.21],reactorFail:[.95,58,.55,.90,.75,.60,.21],menuClick:[.075,165,.24,.45,.40,0,.065],equipLatch:[.30,85,.62,.75,.70,0,.16],
 cargoLand:[.37,90,.64,.80,.30,0,.23],mechLandLight:[.48,70,.8,.70,.44,.07,.33],
 mechLandMedium:[.58,53,.93,.81,.46,.07,.39],mechLandHeavy:[.70,38,1,.96,.50,.08,.45]
};
// Surface-specific contacts retain the chassis mass and gain of the original gait.
const stepSurfaces={sand:[.92,.78,1.18,.65,.80],gravel:[1.04,1.08,1.55,1.25,.92],paved:[.88,1.16,.75,1.15,.90],concrete:[.90,1.24,.65,1.45,.90],water:[1.16,.83,1.45,.48,.86]};
for(const [surface,t] of Object.entries(stepSurfaces))for(const id of ['lightStep','mediumStep','heavyStep']){const [len,hz,weight,grit,servo,jet,gain]=mechanical[id];mechanical[id+'_'+surface]=[len*t[0],hz*t[1],weight,grit*t[2],servo*t[3],jet,gain*t[4]]}
// duration, impact pitch, weight, grit, actuator, exhaust, mix gain
const driveIds=['rotor','tankDrive','lightDrive','apcDrive'];
const extraIds=['vectorThrust','overdrive','fireControl','breachCharge','siegeStance','repairAct','smokeAct','jammerAct','collapse','reactorFail','menuClick','equipLatch'];
function renderExtra(ctx,id,variant=0){
 const [len,hz,weight,grit,servo,jet]=mechanical[id],rate=24000,n=Math.ceil(len*rate),b=ctx.createBuffer(1,n,rate),d=b.getChannelData(0);
 const drive=driveIds.includes(id),collapse=id==='collapse',reactor=id==='reactorFail',menu=id==='menuClick',fire=id==='fireControl'||id==='jammerAct';
 let seed=75391+variant*82931+[...driveIds,...extraIds].indexOf(id)*49157,lo=0,mid=0,slow=0,phase=0,peak=0;
 const offsets=collapse?[0,.075,.19,.32,.47]:reactor?[0,.12,.28,.48,.69]:menu?[0]:id==='overdrive'?[0,.065,.13,.23]:id==='siegeStance'?[0,.16,.30]:[0,len*.24,len*.43];
 for(let i=0;i<n;i++){
  seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;
  const t=i/rate,w=(seed>>>0)/2147483648-1;lo+=.045*(w-lo);mid+=.24*(w-mid);slow+=.008*(w-slow);
  phase+=2*Math.PI*hz*(1+variant*.035+.025*Math.sin(2*Math.PI*1.2*t))/rate;
  const pulse=.48+.52*Math.pow(.5+.5*Math.sin(phase),3),rough=mid-lo,bright=w-mid;
  let v=0;
  if(drive){
   v=id==='rotor'?pulse*(rough*2+lo*2.6+slow*1.1)+.12*Math.sin(phase*.5):weight*(lo*2.5+slow*1.5+.14*Math.sin(phase)+.10*Math.sin(phase*2))+grit*rough*(.32+servo*pulse);
   v*=Math.max(0,Math.min(1,t/.20,(len-t)/.20));
  }else{
   for(const offset of offsets){const q=t-offset;if(q<0)continue;v+=(weight*(lo*2+slow*1.4)+grit*(rough*.9+bright*.30))*Math.exp(-q/(collapse?.105:reactor?.055:.018))}
   const a=Math.min(1,t/.025)*Math.exp(-t/(len*.38));v+=a*(jet*(rough*1.2+lo*1.4)+servo*rough*.55);
   if(fire)v+=a*servo*.09*Math.sin(2*Math.PI*(hz*t+45*t*t));
   if(reactor)v+=(rough*.8+lo*.75)*Math.pow(.5+.5*Math.sin(2*Math.PI*(17*t-5*t*t)),3)*Math.min(1,t/.04)*Math.exp(-t/.42);
   v*=Math.max(0,Math.min(1,t/.003,(len-t)/.02));
  }
  d[i]=v;peak=Math.max(peak,Math.abs(v));
 }
 const scale=Math.min(4,(drive?.76:.84)/Math.max(peak,.001));for(let i=0;i<n;i++)d[i]*=scale;d[0]=d[n-1]=0;return b;
}
function renderMechanical(ctx,id,variant=0){
 if(driveIds.includes(id)||extraIds.includes(id))return renderExtra(ctx,id,variant);
 const [len,hz,weight,grit,servo,jet]=mechanical[id],rate=24000,n=Math.ceil(len*rate);
 const b=ctx.createBuffer(1,n,rate),d=b.getChannelData(0),tuning=[.94,1,1.055][variant%3]||1;
 let seed=(27491+variant*91333+Object.keys(mechanical).indexOf(id)*17389)|0,lo=0,mid=0,slow=0,phase=0,peak=0;
 const surface=id.split('_')[1]||'soil',dash=id==='dash',debris=id==='debris',ram=id==='ram',crush=debris||ram||id==='hullHit'||id==='intercept'||id.endsWith('Land')||id.startsWith('mechLand');
 for(let i=0;i<n;i++){
  seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;
  const t=i/rate,w=(seed>>>0)/2147483648-1;
  lo+=.045*(w-lo);mid+=.29*(w-mid);slow+=.008*(w-slow);
  const rough=mid-lo,bright=w-mid;
  phase+=2*Math.PI*hz*tuning*(.72+.55*Math.exp(-t/.032))/rate;
  const hit=weight*((crush?0:Math.sin(phase)*.42)+lo*(crush?2.8:1.4)+slow*(crush?1.2:.48))*Math.exp(-t/(len*.24));
  const scrape=grit*(rough*(crush?1.25:.70)+bright*(crush?.48:.22))*Math.exp(-t/(debris?.15:.035));
  const a=Math.max(0,t-(dash?.008:.026)),engage=t>(dash?.008:.026)?Math.min(1,a/.009)*Math.exp(-a/(dash?.15:.072)):0;
  const hydraulic=servo*engage*((crush?0:Math.sin(2*Math.PI*(390*a+85*a*a)*tuning+1.2*Math.sin(2*Math.PI*39*a))*.12)+rough*(crush?.85:.48));
  let metal=0;
  for(let k=0;k<(debris?4:2);k++){
   const q=t-(crush?[.012,.041,.103,.191][k]*(.88+.12*variant):.018+k*.031+variant*.003);
   if(q>0)metal+=(crush?(bright*.80+rough*.55+lo*.65)*Math.exp(-q/.012):(Math.sin(2*Math.PI*(790+331*k)*q*tuning)*.16+bright*.22))*Math.exp(-q/(debris?.035:.015));
  }
  const thrust=jet*(rough*.75+lo*.85)*Math.min(1,t/.023)*Math.exp(-t/(len*.35))*(crush?1:(.8+.2*Math.sin(2*Math.PI*54*t)));
  let v=(dash?.5:1)*hit+scrape+hydraulic+metal*(debris||ram?1:.55)+thrust;
  if(surface==='sand')v+=grit*(lo*1.5+rough*.6)*Math.exp(-t/.085)-metal*.35;
  if(surface==='gravel')for(const offset of [.012,.031,.052,.088]){const q=t-offset;if(q>=0)v+=grit*(bright*.65+rough*.6)*Math.exp(-q/.009)}
  if(surface==='paved'||surface==='concrete')v+=weight*(bright*.35+Math.sin(2*Math.PI*(surface==='concrete'?870:610)*t)*.11)*Math.exp(-t/.018);
  if(surface==='water')v+=grit*(rough*.85+lo*.85)*Math.min(1,t/.012)*Math.exp(-t/.10)-metal*.42;
  if(!crush&&i>936)v+=d[i-936]*.055;
  v*=Math.min(1,i/18,(n-1-i)/360);d[i]=v;peak=Math.max(peak,Math.abs(v));
 }
 const scale=Math.min(2.7,.86/Math.max(peak,.001));
 for(let i=0;i<n;i++)d[i]*=scale;
 d[0]=d[n-1]=0;return b;
}
// Phase 5: original battlefield beds and tactical cues (mono PCM, no recordings).
// Bed duration, wind, low industrial rumble, metallic resonance, gain.
const ambience={
 forest:[4,.68,.19,.04,.043],desert:[4,1,.22,.02,.047],
 city:[4,.35,.45,.24,.040],coast:[4,.84,.37,.12,.045],
 industrial:[4,.32,.65,.55,.043],fort:[4,.48,.57,.21,.040]
};
// Duration, pulse offsets in seconds, pitch, class gain.
const warnings={
 rocketLock:[.42,[0,.16],920,.10],vtolWarning:[.65,[0,.23],490,.12],
 radioSignal:[.56,[0,.09,.25],760,.12],airWarning:[.92,[0,.29,.58],620,.095],
 mortarWarning:[.64,[0,.13,.26],920,.10],airFlyby:[2.2,[],0,.62],
 objectiveIn:[.55,[0,.19],420,.11],objectiveComplete:[.62,[0,.20],540,.13],
 lowHull:[.58,[0,.21],330,.12],waveClear:[.48,[0,.17],390,.12]
};
function renderBattlefield(ctx,id,variant=0){
 const isBed=!!ambience[id],p=(isBed?ambience:warnings)[id],rate=24000,n=Math.ceil(p[0]*rate);
 const b=ctx.createBuffer(1,n,rate),d=b.getChannelData(0);
 let seed=(13471+variant*93481+(isBed?Object.keys(ambience):Object.keys(warnings)).indexOf(id)*14731)|0;
 let lo=0,mid=0,slow=0,phase=0,peak=0;
 for(let i=0;i<n;i++){
  seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;
  const t=i/rate,w=(seed>>>0)/2147483648-1;
  lo+=.025*(w-lo);mid+=.22*(w-mid);slow+=.003*(w-slow);
  let v=0;
  if(isBed){
   const swell=.65+.20*Math.sin(2*Math.PI*(.37*t+variant*.17))+.15*Math.sin(2*Math.PI*.91*t);
   const wind=(mid-lo)*1.15+lo*.8;
   const rumble=slow*2.2+Math.sin(2*Math.PI*(37+variant*2)*t)*.09;
   const ring=(Math.sin(2*Math.PI*97*t)+.5*Math.sin(2*Math.PI*146*t))*.06;
   v=(wind*p[1]*swell+rumble*p[2]+ring*p[3]*(.7+.3*Math.sin(2*Math.PI*.43*t)))*Math.min(1,t/.4,(p[0]-t)/.4);
  }else if(id==='airFlyby'){
   const q=t/p[0],env=Math.pow(Math.sin(Math.PI*Math.pow(q,1.25)),1.5);
   // Broadband turbine wash, peaking near the bomb run.
   const flutter=.86+.09*Math.sin(2*Math.PI*(23*t-3*t*t))+.05*Math.sin(2*Math.PI*41*t);
   const approach=1-.55/(1+Math.exp(-20*(q-.60)));
   v=env*flutter*((mid-lo)*1.8+lo*2.4+slow*2.2+(w-mid)*.42*approach);
  }else{
   for(let k=0;k<p[1].length;k++){
    const q=t-p[1][k],len=id==='airWarning'?.26:id==='objectiveComplete'?.27:.12;
    if(q<0||q>=len)continue;
    const pitch=p[2]*(id==='objectiveComplete'?1+k*.33:id==='rocketLock'?1+k*.15:id==='vtolWarning'?1-k*.21:1);
    const f=pitch*(1+variant*.012),env=Math.min(1,q/.022,(len-q)/.045);
    const tone=Math.sin(2*Math.PI*f*q+ .22*Math.sin(2*Math.PI*38*q))+.25*Math.sin(2*Math.PI*f*2*q);
    v+=env*(tone*.55+(id==='radioSignal'?.42:.09)*(mid-lo));
   }
  }
  v*=Math.min(1,i/12,(n-1-i)/120);d[i]=v;peak=Math.max(peak,Math.abs(v));
 }
 const scale=Math.min(3,(isBed?.68:.85)/Math.max(.001,peak));
 for(let i=0;i<n;i++)d[i]*=scale;
 d[0]=d[n-1]=0;return b;
}
function battlefieldGain(id){return ambience[id]?.[4]??warnings[id]?.[3]??0}
function stepId(weight,surface='soil'){const base=weight>=3?'heavyStep':weight>=2?'mediumStep':'lightStep';return Object.hasOwn(stepSurfaces,surface)?base+'_'+surface:base}
function spatial(x,y,r=1000){
 const d=Math.hypot(x,y),q=clamp(d/Math.max(1,r),0,1);
 return {gain:(1-q)*(1-q*.45),pan:clamp(x/Math.max(150,r*.55),-.85,.85),cutoff:18000*Math.pow(.075,q)};
}
function create(ctx,{maxVoices=32,maxCache=96}={}){
 const output=ctx.createDynamicsCompressor();
 output.threshold.value=-14;output.knee.value=18;output.ratio.value=5;output.attack.value=.004;output.release.value=.18;output.connect(ctx.destination);
 const cache=new Map(),samples=new Map(),voices=new Set();
 let muted=false,serial=0,variationSeed=82731,peak=0,dropped=0;const sequence=new Map();
 function remove(v,stop=false){if(!voices.delete(v))return;if(stop)try{v.source.stop()}catch(_){}for(const n of v.nodes)try{n.disconnect()}catch(_){}}
 function playBuffer(buffer,{bus=output,gain=1,pan=0,cutoff=18000,priority=1,rate=1}={}){
  if(muted||ctx.state!=='running'||!buffer||!Number.isFinite(gain)||gain<=.001)return false;
  gain=clamp(gain,0,2);priority=Number.isFinite(priority)?priority:1;
  if(voices.size>=maxVoices){
   let victim=null;for(const v of voices)if(!victim||v.priority<victim.priority||(v.priority===victim.priority&&v.gain<victim.gain))victim=v;
   if(!victim||victim.priority>priority||(victim.priority===priority&&victim.gain>gain)){dropped++;return false}
   remove(victim,true);dropped++;
  }
  const source=ctx.createBufferSource(),g=ctx.createGain(),nodes=[source,g];
  source.buffer=buffer;source.playbackRate.value=clamp(rate,.5,2);g.gain.value=gain;
  source.connect(g);let tail=g;
  if(cutoff<17000){const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=clamp(cutoff,100,18000);tail.connect(filter);tail=filter;nodes.push(filter)}
  if(Math.abs(pan)>.01&&ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=clamp(pan,-1,1);tail.connect(p);tail=p;nodes.push(p)}
  tail.connect(bus);
  const v={source,nodes,priority,gain};voices.add(v);peak=Math.max(peak,voices.size);source.onended=()=>remove(v);
  try{source.start()}catch(_){remove(v);return false}return true;
 }
 function legacy(profile,options={}){
  if(muted||ctx.state!=='running')return false;
  const [f,end,len,vol,noise,cut,type='triangle']=profile;
  variationSeed^=variationSeed<<13;variationSeed^=variationSeed>>>17;variationSeed^=variationSeed<<5;const variant=(variationSeed>>>0)%3;
  const key=[f,end,len,noise,cut,type,variant].join('/');
  let buffer=cache.get(key);
  if(!buffer){buffer=render(ctx,profile,123457+variant*74891);if(cache.size>=maxCache)cache.delete(cache.keys().next().value);cache.set(key,buffer)}
  else{cache.delete(key);cache.set(key,buffer)}
  return playBuffer(buffer,{...options,gain:vol*(options.gain??1),rate:options.rate??[.97,1,1.035][variant]});
 }
 // Load once per mixer. Missing or undecodable takes leave synthesis available.
 const recordings=new Map();
 // Shape the close-up mix once at decode time, without extra per-shot nodes.
 // Keep the original heavy takes for distant enemy mechs.
 function closeTake(id,source){
  if(id==='cannon')return source;
  const gun=id==='machine',hz=source.sampleRate;
  const result=ctx.createBuffer(1,source.length,hz);
  const input=source.getChannelData(0),out=result.getChannelData(0);
  const alpha=1-Math.exp(-2*Math.PI*(gun?1700:850)/hz);
  let low=0;
  for(let i=0;i<input.length;i++){
   const x=input[i];
   low+=alpha*(x-low);
   const attack=gun?1+.48*clamp((.075-i/hz)/.05,0,1):1;
   out[i]=attack*(x+(x-low)*(gun ? .32:.85));
  }
  return result;
 }
 async function loadTakes(id){
  const takes=await Promise.all([1,2,3,4].map(async n=>{
   try{
    const response=await fetch('assets/sfx/'+id+'_0'+n+'.wav');
    if(response.ok)return await ctx.decodeAudioData(await response.arrayBuffer());
   }catch{/* Offline, unsupported format or network failure. */}
  }));
  const buffers=takes.filter(Boolean);
  if(buffers.length)recordings.set(id,{buffers,close:buffers.map(b=>closeTake(id,b)),last:-1});
 }
 const ready=typeof fetch==='function'&&typeof ctx.decodeAudioData==='function'
  ?Promise.all(['machine','cannon','heavyStep'].map(loadTakes)):Promise.resolve();
 function playCombat(id,opts={}){
  if(muted||ctx.state!=='running'||!Number.isFinite(opts.gain??1)||(opts.gain??1)<=.001)return false;
  const base=id.startsWith('heavyStep_')?'heavyStep':id;
  const bank=recordings.get(base);
  if(bank){
   // Keep audio randomness separate from gameplay and share step history across terrain.
   variationSeed^=variationSeed<<13;variationSeed^=variationSeed>>>17;variationSeed^=variationSeed<<5;
   const count=bank.buffers.length;
   let pick=(variationSeed>>>0)%(bank.last<0||count===1?count:count-1);
   if(count>1&&pick>=bank.last&&bank.last>=0)pick++;
   const gain=base==='heavyStep'?mechanical[id][6]*(opts.enemyStep ? .62:1.55):
    base==='machine' ? .32:combat[id][8];
   const takes=opts.enemyStep?bank.buffers:bank.close;
   const rate=id===base?1:Math.pow(stepSurfaces[id.slice(10)][1],.25);
   const played=playBuffer(takes[pick],{...opts,gain:gain*(opts.gain??1),rate:opts.rate??rate});
   if(played)bank.last=pick;
   return played;
  }
  const variant=sequence.get(id)||0;sequence.set(id,(variant+1)%3);
  const isMechanical=!!mechanical[id],isBattlefield=!!(ambience[id]||warnings[id]),key=(isBattlefield?'battlefield/':isMechanical?'mechanical/':'combat/')+id+'/'+variant;let buffer=cache.get(key);
  if(!buffer){buffer=isBattlefield?renderBattlefield(ctx,id,variant):isMechanical?renderMechanical(ctx,id,variant):renderCombat(ctx,id,variant);if(cache.size>=maxCache)cache.delete(cache.keys().next().value);cache.set(key,buffer)}
  else{cache.delete(key);cache.set(key,buffer)}
  return playBuffer(buffer,{...opts,gain:(isBattlefield?battlefieldGain(id):isMechanical?mechanical[id][6]*(!opts.enemyStep&&/^(light|medium|heavy)Step/.test(id)?1.32:1):combat[id][8])*(opts.gain??1),rate:opts.rate??1});
 }
 return {ready,output,legacy,spatial,playBuffer,register(id,buffers){if(!Array.isArray(buffers)||!buffers.length||buffers.some(b=>!b||!Number.isFinite(b.duration)))throw Error('Invalid sample bank');samples.set(id,buffers.slice())},
 play(id,opts={}){const bank=samples.get(id);return bank?playBuffer(bank[serial++%bank.length],opts):(combat[id]||mechanical[id]||ambience[id]||warnings[id])?playCombat(id,opts):presets[id]?legacy(presets[id],opts):false},
 setMuted(value){muted=!!value;if(muted)this.stopAll()},stopAll(){for(const v of [...voices])remove(v,true)},
 stats(){return {active:voices.size,peak,dropped,cache:cache.size,maxVoices}}};
}
root.IronfallAudio={create,spatial,presets,render,combat,renderCombat,mechanical,renderMechanical,stepId,ambience,warnings,renderBattlefield};
})(typeof globalThis!=='undefined'?globalThis:this);
