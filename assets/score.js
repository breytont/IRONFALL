/* IRONFALL Phase 6: original adaptive industrial metal score.
 * No recordings, licensed samples, or borrowed melodies. 150 BPM, 4/4.
 * Procedural instrument samples are mixed into cached, synchronized PCM bars. */
(function(root){
'use strict';
const RATE=24000,BPM=150,STEP=60/BPM/4,FRAMES=Math.round(RATE*STEP*16),BAR=FRAMES/RATE,TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),hz=n=>440*Math.pow(2,(n-69)/12);
const layers=['atmosphere','bass','guitar','drums'];
// Drop-A register, original chromatic motifs; -1 is a rest. Boss is half-time.
const riffs=[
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
const accents=[3,1,3,1,2,1,3,1,3,1,2,1,3,1,2,1];
function noise(seed){let s=seed|0;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/2147483648-1}}
function sampleBank(){
 const cache=new Map();
 function get(kind,n=0,side=0){
  const key=[kind,n,side].join('/');if(cache.has(key))return cache.get(key);
  const len={guitar:.178,bass:.17,kick:.19,snare:.25,hat:.085,metal:.28}[kind];
  const out=new Float32Array(Math.ceil(len*RATE)),rand=noise(19277+n*313+side*7291+kind.length*1091);
  let lo=0,mid=0,lp=0,hp=0,phase=0;
  const f=hz(33+n)*(side===1?1.0025:side===2?.9975:1);
  for(let i=0;i<out.length;i++){
   const t=i/RATE,w=rand();lo+=.045*(w-lo);mid+=.38*(w-mid);
   let v=0;
   if(kind==='guitar'){
    // Pick transient, plucked harmonic comb, power fifth and amp saturation.
    const p=TAU*f*t,pluck=Math.exp(-t*12);
    let x=0;
    for(let h=1;h<=13;h++)x+=Math.sin(p*h+side*.21*h)*Math.sin(h*1.18)/h*Math.exp(-t*h*1.2);
    x+=.48*Math.sin(p*1.5)+.21*Math.sin(p*3)+.14*(w-mid)*Math.exp(-t*95);
    x=Math.tanh(x*4.8*pluck);
    // Cabinet-style high/low filtering, not raw oscillator fuzz.
    lp+=.29*(x-lp);hp+=.033*(lp-hp);v=(lp-hp)*.72;
   }else if(kind==='bass'){
    const p=TAU*f*t;v=Math.tanh((Math.sin(p)+.29*Math.sin(2*p)+.14*Math.sin(3*p))*1.6)*Math.exp(-t*9)*.66;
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
function renderBar(ctx,index,get=sampleBank()){
 if(!Number.isInteger(index)||index<0||index>=riffs.length)throw Error('Invalid score bar');
 const stem=layers.map(k=>ctx.createBuffer(k==='guitar'?2:1,FRAMES,RATE));
 const pad=stem[0].getChannelData(0),bass=stem[1].getChannelData(0),left=stem[2].getChannelData(0),right=stem[2].getChannelData(1),drums=stem[3].getChannelData(0);
 const boss=index>=8,riff=riffs[index],rootNote=[0,0,3,1,0,0,8,6,0,1,8,6][index];
 const rootHz=hz(33+rootNote),rand=noise(38217+index*337);
 let lp=0;
 for(let i=0;i<FRAMES;i++){
  const t=i/RATE,p=TAU*rootHz*t;lp+=.008*(rand()-lp);
  pad[i]=.17*Math.sin(p)+.10*Math.sin(p*1.5)+.067*Math.sin(p*2.005)+.036*Math.sin(p*3.002)*(1+.5*Math.sin(TAU*1.25*t))+lp*.3;
 }
 function add(dst,kind,step,n=0,side=0,gain=1,limit=Infinity,offset=0){
  const s=get(kind,n,side),start=Math.round(step*STEP*RATE)+offset,end=Math.min(s.length,FRAMES-start,limit);
  for(let i=0;i<end;i++)dst[start+i]+=s[i]*gain*Math.min(1,(end-i)/72);
 }
 for(let k=0;k<16;k++){
  const n=riff[k];
  if(n>=0){
   const next=riff[k+1],len=next>=0?Math.round(STEP*RATE*.89):Math.round(STEP*RATE*1.56);
   const a=accents[k]===3?1:.78;
   add(left,'guitar',k,n,1,.68*a,len);add(right,'guitar',k,n,2,.68*a,len,Math.round(.004*RATE));
   add(bass,'bass',k,n,0,.64*a,len);
   if(boss||k%4!==2||index%2===0)add(drums,'kick',k,0,0,.62);
  }
  if((boss?k===8:k===4||k===12))add(drums,'snare',k,0,0,.63);
  if(k%2===0||(!boss&&index>=4&&k%4===3))add(drums,'hat',k,0,0,k%4===0?.18:.11);
  if(k===0&&(index%4===0||boss)||k===14&&index%4===3)add(drums,'metal',k,0,0,.34);
  if(k===0&&n<0)add(drums,'kick',k,0,0,.6);
 }
 // Very short edge tapers prevent clicks; every stem has identical exact duration.
 for(const b of stem)for(let c=0;c<b.numberOfChannels;c++){
  const d=b.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=clamp(d[i],-.88,.88)*Math.min(1,i/100,(d.length-1-i)/100);
 }
 return stem;
}
function targets(mode,pressure){
 const p=clamp(Number.isFinite(pressure)?pressure:0,0,1);
 return mode==='boss'?[.28,.9,1,.92]:mode==='combat'?[.48-.22*p,.35+.55*p,.18+.82*p,.30+.65*p]:[.65,.14,.025,.065];
}
function create(ctx,output){
 const master=ctx.createGain(),buses=layers.map(()=>ctx.createGain()),cache=new Map(),get=sampleBank(),live=new Set();
 master.gain.value=0;master.connect(output);for(const bus of buses){bus.gain.value=0;bus.connect(master)}
 let next=0,bar=0,section='',lastVolume=-1,lastTargets=[],warm=0;
 function remove(s,stop){if(!live.delete(s))return;if(stop)try{s.stop()}catch(_){}try{s.disconnect()}catch(_){}}
 function stop(){
  for(const s of [...live])remove(s,true);
  master.gain.cancelScheduledValues(ctx.currentTime);master.gain.value=0;next=0;bar=0;section='';lastVolume=-1;lastTargets=[];
 }
 function prewarm(){while(warm<riffs.length&&cache.has(warm))warm++;if(warm<riffs.length){cache.set(warm,renderBar(ctx,warm,get));warm++}}
 function update({mode='quiet',pressure=0,volume=.45,enabled=true}={}){
  if(!enabled||ctx.state!=='running'||!Number.isFinite(volume)||volume<=0){if(next||live.size||lastVolume!==-1)stop();return}
  const t=ctx.currentTime,level=clamp(volume,0,1)*.48;
  if(Math.abs(level-lastVolume)>.002){master.gain.setTargetAtTime(level,t,.12);lastVolume=level}
  const values=targets(mode,pressure);values.forEach((v,i)=>{if(lastTargets[i]===undefined||Math.abs(v-lastTargets[i])>.025){buses[i].gain.setTargetAtTime(v,t,.3);lastTargets[i]=v}});
  if(next&&next<t-.025){for(const s of [...live])remove(s,true);next=0}
  if(!next)next=t+.06;
  if(next<=t+.16){
   const desired=mode==='boss'?'boss':'main';
   if(desired!==section){section=desired;bar=0}
   const index=(section==='boss'?8:0)+bar;
   if(!cache.has(index))cache.set(index,renderBar(ctx,index,get));
   // If first-use rendering took time, re-anchor before scheduling all four stems.
   next=Math.max(next,ctx.currentTime+.012);
   const bank=cache.get(index);
   try{bank.forEach((b,i)=>{const s=ctx.createBufferSource();s.buffer=b;s.connect(buses[i]);live.add(s);s.onended=()=>remove(s,false);s.start(next)})}
   catch(e){stop();throw e}
   bar=(bar+1)%(section==='boss'?4:8);next+=BAR;
  }else if(next-t>.6)prewarm();
 }
 return {update,stop,stats:()=>({active:live.size,cached:cache.size,section,bar,next})};
}
root.IronfallScore={create,renderBar,targets,rate:RATE,bpm:BPM,barSeconds:BAR,barCount:riffs.length};
})(typeof globalThis!=='undefined'?globalThis:this);
