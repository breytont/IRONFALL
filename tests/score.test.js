/* Run: node tests/score.test.js */
const assert=require('node:assert/strict');require('../assets/score.js');
const A=globalThis.IronfallScore;
const param=()=>({value:0,setTargetAtTime(v){this.value=v},cancelScheduledValues(){}});
const starts=[],nodes=[];const node=()=>{const n={gain:param(),connect(){},disconnect(){this.disconnected=true},start(t){starts.push({t,n:this})},stop(){this.stopped=true}};nodes.push(n);return n};
const ctx={state:'running',currentTime:0,createGain:node,createBufferSource:node,createBuffer(c,n,r){const d=Array.from({length:c},()=>new Float32Array(n));return {numberOfChannels:c,duration:n/r,getChannelData(i){return d[i]}}}};
assert.equal(A.bpm,150);assert.equal(A.barSeconds,1.6);assert.equal(A.barCount,12);
for(let i=0;i<A.barCount;i++){const b=A.renderBar(ctx,i);assert.equal(b.length,4);assert.equal(b[2].numberOfChannels,2);
 for(const s of b){assert.equal(s.duration,A.barSeconds);for(let c=0;c<s.numberOfChannels;c++){const d=s.getChannelData(c);assert.ok(d.every(v=>Number.isFinite(v)&&Math.abs(v)<=.881));assert.ok(d.some(v=>Math.abs(v)>.025));assert.equal(d[0],0);assert.equal(d.at(-1),0)}}
 assert.notDeepEqual(b[2].getChannelData(0),b[2].getChannelData(1));
}
assert.deepEqual(A.renderBar(ctx,0)[2].getChannelData(0),A.renderBar(ctx,0)[2].getChannelData(0));assert.notDeepEqual(A.renderBar(ctx,0)[2].getChannelData(0),A.renderBar(ctx,4)[2].getChannelData(0));
assert.ok(A.targets('quiet',1)[2]<A.targets('combat',0)[2]);assert.ok(A.targets('combat',1)[2]>A.targets('combat',0)[2]);assert.equal(A.targets('boss',0)[2],1);
const s=A.create(ctx,node());s.update({mode:'combat',pressure:.5});assert.equal(starts.length,4);assert.ok(starts.every(x=>x.t===starts[0].t));assert.equal(s.stats().active,4);
ctx.currentTime=.1;s.update({mode:'boss'});assert.equal(starts.length,4);assert.equal(s.stats().section,'main');
ctx.currentTime=1.55;s.update({mode:'boss'});assert.equal(starts.length,8);assert.equal(s.stats().section,'boss');assert.ok(Math.abs(starts[4].t-starts[0].t-A.barSeconds)<1e-8);assert.ok(starts.slice(4).every(x=>x.t===starts[4].t));
for(const x of starts.slice(0,4))x.n.onended();assert.equal(s.stats().active,4);
s.update({enabled:false});assert.equal(s.stats().active,0);assert.ok(starts.slice(4).every(x=>x.n.stopped&&x.n.disconnected));assert.equal(s.stats().next,0);
s.update({mode:'quiet'});assert.equal(s.stats().active,4);ctx.currentTime=10;s.update({mode:'combat'});assert.equal(s.stats().active,4);s.update({volume:0});assert.equal(s.stats().active,0);
ctx.state='suspended';s.update({mode:'boss'});assert.equal(s.stats().active,0);
console.log('Score: 12 bars, 48 stems, stereo guitars, deterministic PCM, adaptive levels, bar sync, recovery, mute and cleanup passed.');
