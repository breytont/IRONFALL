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
 return buffer;
}
function spatial(x,y,r=1000){
 const d=Math.hypot(x,y),q=clamp(d/Math.max(1,r),0,1);
 return {gain:(1-q)*(1-q*.45),pan:clamp(x/Math.max(150,r*.55),-.85,.85),cutoff:18000*Math.pow(.075,q)};
}
function create(ctx,{maxVoices=32,maxCache=96}={}){
 const output=ctx.createDynamicsCompressor();
 output.threshold.value=-14;output.knee.value=18;output.ratio.value=5;output.attack.value=.004;output.release.value=.18;output.connect(ctx.destination);
 const cache=new Map(),samples=new Map(),voices=new Set();
 let muted=false,serial=0,variationSeed=82731,peak=0,dropped=0;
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
 return {output,legacy,spatial,playBuffer,register(id,buffers){if(!Array.isArray(buffers)||!buffers.length||buffers.some(b=>!b||!Number.isFinite(b.duration)))throw Error('Invalid sample bank');samples.set(id,buffers.slice())},
 play(id,opts={}){const bank=samples.get(id);return bank?playBuffer(bank[serial++%bank.length],opts):presets[id]?legacy(presets[id],opts):false},
 setMuted(value){muted=!!value;if(muted)this.stopAll()},stopAll(){for(const v of [...voices])remove(v,true)},
 stats(){return {active:voices.size,peak,dropped,cache:cache.size,maxVoices}}};
}
root.IronfallAudio={create,spatial,presets,render};
})(typeof globalThis!=='undefined'?globalThis:this);
