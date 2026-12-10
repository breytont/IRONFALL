/* IRONFALL: original adaptive industrial score, five distinct arrangements.
 * No recordings, licensed samples, or borrowed melodies. 4/4, 72–150 BPM.
 * Procedural instruments mixed into synchronized, byte-bounded PCM bars. */
(function(root){
'use strict';
const RATE=24000,TAU=Math.PI*2,CACHE_BYTES=10*1024*1024;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),hz=n=>440*Math.pow(2,(n-69)/12);
const layers=['atmosphere','bass','guitar','drums'];
// Drop-A register, original chromatic motifs; -1 is a rest. Boss is half-time.
const heavyRiffs=[
 [0,0,-1,0,0,-1,3,-1,0,0,0,-1,6,-1,5,-1],
 [0,-1,0,0,-1,0,1,0,-1,0,0,-1,3,2,-1,-1],
 [0,0,-1,0,7,-1,6,-1,0,-1,0,0,3,-1,1,-1],
 [0,-1,0,0,1,-1,0,-1,0,0,-1,6,5,3,-1,-1],
 [0,-1,0,3,-1,0,0,-1,8,7,-1,0,0,-1,5,-1],
 [0,0,0,-1,1,-1,0,0,-1,3,-1,0,6,-1,5,-1],
 [0,-1,0,0,-1,0,10,-1,0,0,-1,0,8,-1,7,-1],
 [0,0,-1,3,2,-1,0,-1,0,-1,1,0,6,5,3,-1],
 [0,-1,-1,0,-1,-1,1,-1,0,-1,-1,-1,6,-1,5,-1],
 [0,-1,0,-1,-1,-1,3,-1,0,-1,-1,0,-1,-1,1,-1],
 [0,-1,-1,0,-1,0,-1,-1,8,-1,-1,7,-1,-1,6,-1],
 [0,-1,0,-1,-1,1,-1,-1,0,-1,-1,0,6,5,-1,-1]
];
// Each phrase specifies a harmonic root and note onsets on a 16th-note grid.
const phrase=(root,notes)=>({root,notes:notes.split(' ').map(n=>n==='.'?-1:Number(n))});
const quiet=[
 phrase(0,'0 . . . . . . . 7 . . . . . . .'),
 phrase(0,'. . . . 12 . . . . . . . 10 . . .'),
 phrase(3,'3 . . . . . . . 7 . . . . . . .'),
 phrase(1,'. . . . 8 . . . . . . . 1 . . .'),
 phrase(0,'0 . . . . . . . 12 . . . . . . .'),
 phrase(0,'. . . . 7 . . . . . . . . . . .'),
 phrase(6,'6 . . . . . . . 5 . . . . . . .'),
 phrase(1,'1 . . . . . . . . . . . . . . .')
];
const threat=[
 phrase(0,'0 . . . . . 0 . 3 . . . . . 1 .'),
 phrase(0,'0 . . . 0 . . . . . 6 . 5 . . .'),
 phrase(3,'3 . . . . . 3 . 7 . . . . . 6 .'),
 phrase(1,'1 . . . . . . . 0 . . . . . . .'),
 phrase(0,'0 . . . 0 . . . 0 . 3 . . . 5 .'),
 phrase(0,'0 . . . . . 0 . 6 . . . 3 . . .'),
 phrase(6,'6 . . . . . 5 . 3 . . . . . 1 .'),
 phrase(1,'1 . . . 1 . . . 0 . . . . . . .')
];
const combat=[
 phrase(0,'0 . 0 . . 3 . 0 0 . . 6 . 5 . .'),
 phrase(0,'0 . . 0 0 . 1 . . 0 . . 3 . 2 .'),
 phrase(3,'3 . 3 . . 5 . 6 3 . . 3 . 1 . .'),
 phrase(1,'1 . . 1 0 . . . 0 . 0 . . . . .'),
 phrase(0,'0 . . 0 . 0 3 . 0 . . 0 7 . 6 .'),
 phrase(0,'0 . 0 . 1 . . 0 0 . 3 . . 5 . .'),
 phrase(8,'8 . . 8 7 . 6 . 0 . . 0 3 . 1 .'),
 phrase(1,'1 . 1 . 0 . . 0 . . 6 5 3 . . .')
];
const boss=[
 phrase(0,'0 . . . . . 0 . 1 . . . . . . .'),
 phrase(1,'1 . . . 0 . . . . . 0 . 6 . . .'),
 phrase(8,'8 . . . . . . . 7 . . . 6 . . .'),
 phrase(6,'6 . . . 5 . . . 0 . . . . . . .'),
 phrase(0,'0 . . 0 . . . . 0 . . . 1 . . .'),
 phrase(1,'1 . . . . . 1 . 0 . . . . . . .'),
 phrase(6,'6 . . . 5 . . . 3 . . . . . 1 .'),
 phrase(0,'0 . . . . . . . 0 . . . . . . .')
];
const arrangements={
 quiet:{bpm:72,phrase:quiet},threat:{bpm:96,phrase:threat},combat:{bpm:120,phrase:combat},
 heavy:{bpm:150,phrase:heavyRiffs.slice(0,8).map((notes,i)=>({root:[0,0,3,1,0,0,8,6][i],notes}))},
 boss:{bpm:84,phrase:boss}
};
const modes=Object.keys(arrangements),accents=[3,1,3,1,2,1,3,1,3,1,2,1,3,1,2,1];
const barSeconds=mode=>Math.round(RATE*240/arrangements[mode].bpm)/RATE;
const barCount=modes.reduce((n,m)=>n+arrangements[m].phrase.length,0);
function noise(seed){let s=seed|0;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/2147483648-1}}
function sampleBank(){
 const cache=new Map();
 function get(kind,n=0,side=0){
  const key=[kind,n,side].join('/');if(cache.has(key))return cache.get(key);
  const len={guitar:.23,sustain:.83,clean:1.18,bass:.66,kick:.19,snare:.25,hat:.085,metal:.42}[kind];
  const out=new Float32Array(Math.ceil(len*RATE)),rand=noise(19277+n*313+side*7291+kind.length*1091);
  let lo=0,mid=0,lp=0,hp=0,phase=0;
  const f=hz(33+n)*(side===1?1.0025:side===2?.9975:1);
  for(let i=0;i<out.length;i++){
   const t=i/RATE,w=rand();lo+=.045*(w-lo);mid+=.38*(w-mid);
   let v=0;
   if(kind==='clean'){
    const p=TAU*f*2*t;v=(Math.sin(p)+.28*Math.sin(p*2.003)+.12*Math.sin(p*3))*Math.min(1,t/.09)*Math.exp(-t*2.7)*.31;
   }else if(kind==='guitar'||kind==='sustain'){
    // Pick transient, plucked harmonic comb, power fifth and amp saturation.
    const p=TAU*f*t,pluck=Math.exp(-t*(kind==='sustain'?2.3:12));
    let x=0;
    for(let h=1;h<=13;h++)x+=Math.sin(p*h+side*.21*h)*Math.sin(h*1.18)/h*Math.exp(-t*h*1.2);
    x+=.48*Math.sin(p*1.5)+.21*Math.sin(p*3)+.14*(w-mid)*Math.exp(-t*95);
    x=Math.tanh(x*4.8*pluck);
    // Cabinet-style high/low filtering, not raw oscillator fuzz.
    lp+=.29*(x-lp);hp+=.033*(lp-hp);v=(lp-hp)*.72;
   }else if(kind==='bass'){
    const p=TAU*f*t;v=Math.tanh((Math.sin(p)+.29*Math.sin(2*p)+.14*Math.sin(3*p))*1.6)*Math.exp(-t*5.6)*.66;
   }else if(kind==='kick'){
    phase+=TAU*(46+105*Math.exp(-t*47))/RATE;v=.89*Math.sin(phase)*Math.exp(-t*25)+.19*(w-mid)*Math.exp(-t*125);
   }else if(kind==='snare'){
    v=(.65*(mid-lo)+.36*(w-mid)+.27*Math.sin(TAU*187*t))*Math.exp(-t*17);
   }else if(kind==='hat'){
    v=(w-mid)*.55*Math.exp(-t*42);
   }else{
    v=((w-mid)*.36+Math.sin(TAU*743*t)*.15+Math.sin(TAU*1129*t)*.12+Math.sin(TAU*1613*t)*.08)*Math.exp(-t*11);
   }
   out[i]=v*Math.min(1,i/28,(out.length-1-i)/90);
  }
  cache.set(key,out);return out;
 }
 return get;
}
function renderBar(ctx,mode,index,get=sampleBank()){
 const a=arrangements[mode];if(!a||!Number.isInteger(index)||index<0||index>=a.phrase.length)throw Error('Invalid score bar');
 const FRAMES=Math.round(RATE*240/a.bpm),STEP=FRAMES/RATE/16;
 const stem=layers.map(k=>ctx.createBuffer(k==='guitar'?2:1,FRAMES,RATE));
 const pad=stem[0].getChannelData(0),bass=stem[1].getChannelData(0),left=stem[2].getChannelData(0),right=stem[2].getChannelData(1),drums=stem[3].getChannelData(0);
 const quiet=mode==='quiet',threat=mode==='threat',boss=mode==='boss',heavy=mode==='heavy';
 const {notes:riff,root:rootNote}=a.phrase[index],rootHz=hz(33+rootNote),rand=noise(38217+index*337+modes.indexOf(mode)*1237);
 let lp=0;
 for(let i=0;i<FRAMES;i++){
  const t=i/RATE,p=TAU*rootHz*t;lp+=.008*(rand()-lp);
  const swell=.82+.18*Math.sin(TAU*(quiet?.19:threat?.34:.51)*t);
  pad[i]=swell*(.17*Math.sin(p)+.10*Math.sin(p*1.5)+.067*Math.sin(p*2.005)+.036*Math.sin(p*(quiet?3.002:2.98)))+lp*.3;
 }
 function add(dst,kind,step,n=0,side=0,gain=1,limit=Infinity,offset=0){
  const s=get(kind,n,side),start=Math.round(step*STEP*RATE)+offset,end=Math.min(s.length,FRAMES-start,limit);
  const fade=kind==='clean'||kind==='sustain'?Math.min(900,Math.floor(end/4)):72;
  for(let i=0;i<end;i++)dst[start+i]+=s[i]*gain*Math.min(1,(end-i)/Math.max(1,fade));
 }
 for(let k=0;k<16;k++){
  const n=riff[k],next=riff.slice(k+1).findIndex(v=>v>=0);
  if(n>=0){
   const spacing=next<0?16-k:next+1;
   const len=Math.round(STEP*RATE*(quiet?Math.min(spacing*.95,5.4):boss||threat?Math.min(spacing*.94,4):Math.min(spacing*.89,1.65)));
   const gain=accents[k]===3?1:.79,kind=quiet?'clean':boss||threat?'sustain':'guitar';
   add(left,kind,k,n,1,(quiet?.52:threat?.53:.71)*gain,len);
   add(right,kind,k,n,2,(quiet?.45:threat?.53:.71)*gain,len,Math.round(.004*RATE));
   if(!quiet)add(bass,'bass',k,n,0,.64*gain,len);
   if(heavy||mode==='combat'&&(k%4!==2||index%2===0)||boss&&[0,3,4,6,10,12].includes(k))add(drums,'kick',k,0,0,heavy?.67:.64);
  }
  if(quiet){
   if(k===0)add(bass,'bass',k,rootNote,0,.34,Math.round(STEP*RATE*4));
  }else if(threat){
   if(k===0||k===10)add(drums,'kick',k,0,0,.49);
   if(k===8)add(drums,'metal',k,0,0,.26);
   if(k===14&&index%2===1)add(drums,'hat',k,0,0,.10);
  }else if(boss){
   if(k===0&&n<0)add(drums,'kick',k,0,0,.69);
   if(k===8)add(drums,'snare',k,0,0,.78);
   if(k===0||k===12&&index%2===1)add(drums,'metal',k,0,0,.47);
   if(k===4||k===12)add(drums,'hat',k,0,0,.15);
  }else{
   if(k===4||k===12)add(drums,'snare',k,0,0,.69);
   if(k%2===0||heavy&&k%4===3)add(drums,'hat',k,0,0,k%4===0?.19:.12);
   if(k===0&&index%4===0||k===14&&index%4===3)add(drums,'metal',k,0,0,.35);
   if(heavy&&index%4===3&&(k===13||k===15))add(drums,'kick',k,0,0,.52);
  }
 }
 // Smooth bar edges, especially the atmosphere and sustained notes at tempo changes.
 for(let j=0;j<stem.length;j++)for(let c=0;c<stem[j].numberOfChannels;c++){
  const d=stem[j].getChannelData(c),edge=j===0?Math.round(RATE*.04):Math.round(RATE*.006);
  for(let i=0;i<d.length;i++)d[i]=clamp(d[i],-.88,.88)*Math.min(1,i/edge,(d.length-1-i)/edge);
 }
 return stem;
}
function targets(mode,pressure){
 const p=clamp(Number.isFinite(pressure)?pressure:0,0,1);
 return mode==='quiet'?[.76,.31,.60,0]:mode==='threat'?[.62,.56,.43,.42]:
 mode==='boss'?[.40,.96,1,.94]:mode==='heavy'?[.27,.87,1,.94]:[.43,.62+.19*p,.73+.14*p,.66+.14*p];
}
// Hysteresis prevents a single dying enemy or brief lull from bouncing between sections.
function desiredMode(mode,p,section){
 if(mode==='standard')return 'combat';
 if(mode!=='combat')return arrangements[mode]?mode:'quiet';
 if(section==='heavy'&&p>=.60||p>=.76)return 'heavy';
 if(section==='combat'&&p>=.21||p>=.35)return 'combat';
 return 'threat';
}
function create(ctx,output){
 const master=ctx.createGain(),buses=layers.map(()=>ctx.createGain()),cache=new Map(),get=sampleBank(),live=new Set();
 master.gain.value=0;master.connect(output);for(const bus of buses){bus.gain.value=0;bus.connect(master)}
 let next=0,bar=0,section='',lastVolume=-1,lastTargets=[],pending='',pendingSince=0,sectionSince=0,cacheBytes=0;
 function remove(s,stop){if(!live.delete(s))return;if(stop)try{s.stop()}catch(_){}try{s.disconnect()}catch(_){}}
 function stop(){
  for(const s of [...live])remove(s,true);
  master.gain.cancelScheduledValues(ctx.currentTime);master.gain.value=0;next=0;bar=0;section='';lastVolume=-1;lastTargets=[];pending='';pendingSince=0;sectionSince=0;
 }
 function bank(mode,index){
  const key=mode+':'+index;
  if(cache.has(key)){const entry=cache.get(key);cache.delete(key);cache.set(key,entry);return entry.buffers}
  const buffers=renderBar(ctx,mode,index,get),bytes=buffers.reduce((n,b)=>n+Math.round(b.duration*RATE)*b.numberOfChannels*4,0);
  while(cache.size&&cacheBytes+bytes>CACHE_BYTES){const oldest=cache.keys().next().value;cacheBytes-=cache.get(oldest).bytes;cache.delete(oldest)}
  cache.set(key,{buffers,bytes});cacheBytes+=bytes;return buffers;
 }
 function update({mode='quiet',pressure=0,volume=.45,enabled=true}={}){
  if(!enabled||ctx.state!=='running'||!Number.isFinite(volume)||volume<=0){if(next||live.size||lastVolume!==-1)stop();return}
  const t=ctx.currentTime,level=clamp(volume,0,1)*.48,p=clamp(Number.isFinite(pressure)?pressure:0,0,1);
  if(Math.abs(level-lastVolume)>.002){master.gain.setTargetAtTime(level,t,.12);lastVolume=level}
  const desired=desiredMode(mode,p,section);
  if(desired!==pending){pending=desired;pendingSince=t}
  // Menu and boss changes are immediate at the next bar. Pressure changes must persist.
  const rank={threat:1,combat:2,heavy:3};
  const immediate=!section||section==='quiet'||section==='boss'||desired==='quiet'||desired==='boss'||mode==='threat'||mode==='heavy'||mode==='standard';
  const dwell=(rank[desired]||0)>(rank[section]||0)?2.5:5;
  const ready=desired!==section&&(immediate||t-pendingSince>=dwell&&t-sectionSince>=3);
  if(next&&next<t-.025){for(const s of [...live])remove(s,true);next=0}
  if(!next)next=t+.06;
  if(next<=t+.16){
   if(ready){section=desired;bar=0;sectionSince=next}
   const buffers=bank(section,bar);
   next=Math.max(next,ctx.currentTime+.012);
   // State gains change at the actual audio boundary, not in the middle of the previous bar.
   const values=targets(section,p);values.forEach((v,i)=>{if(lastTargets[i]===undefined||Math.abs(v-lastTargets[i])>.025){buses[i].gain.setTargetAtTime(v,next,.065);lastTargets[i]=v}});
   try{buffers.forEach((b,i)=>{const s=ctx.createBufferSource();s.buffer=b;s.connect(buses[i]);live.add(s);s.onended=()=>remove(s,false);s.start(next)})}
   catch(e){stop();throw e}
   next+=barSeconds(section);bar=(bar+1)%arrangements[section].phrase.length;
  }else if(next-t>.6){
   // Pre-render only the likely next bar, and the requested entry when it is different.
   bank(ready?desired:section,ready?0:bar);
   if(desired!==section&&!ready)bank(desired,0);
  }
 }
 return {update,stop,stats:()=>({active:live.size,cached:cache.size,cacheBytes,section,bpm:arrangements[section]?.bpm||0,bar,next,pending})};
}
root.IronfallScore={create,renderBar,targets,desiredMode,rate:RATE,barSeconds,barCount,arrangements,cacheLimit:CACHE_BYTES};
})(typeof globalThis!=='undefined'?globalThis:this);
