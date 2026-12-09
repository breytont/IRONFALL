/* Run: node tests/audio-foundation.test.js */
const assert=require('node:assert/strict');require('../assets/audio-engine.js');
const param=()=>({value:0});
const nodes=[];const node=()=>{const n={connect(){},disconnect(){this.disconnected=true},gain:param(),frequency:param(),pan:param(),playbackRate:param(),threshold:param(),knee:param(),ratio:param(),attack:param(),release:param(),start(){},stop(){this.stopped=true}};nodes.push(n);return n};
const ctx={state:'running',destination:node(),createDynamicsCompressor:node,createGain:node,createBufferSource:node,createBiquadFilter:node,createStereoPanner:node,createBuffer(c,n,r){const a=new Float32Array(n);return {duration:n/r,getChannelData(){return a}}}};
const A=globalThis.IronfallAudio;const m=A.create(ctx,{maxVoices:2,maxCache:3});
assert.equal(A.spatial(0,0).gain,1);assert.equal(A.spatial(1000,0).gain,0);assert.ok(A.spatial(-400,0).pan<0);assert.ok(A.spatial(600,0).cutoff<A.spatial(0,0).cutoff);
for(const p of Object.values(A.presets)){const a=A.render(ctx,p,3).getChannelData(0);assert.ok(a.every(x=>Number.isFinite(x)&&Math.abs(x)<=1));assert.ok(a.some(x=>Math.abs(x)>.01));assert.equal(a[0],0);assert.equal(a[a.length-1],0)}
assert.ok(m.play('machine',{priority:3}));assert.ok(m.play('cannon',{priority:3}));assert.equal(m.play('enemy',{priority:1}),false);assert.ok(m.play('heavy',{priority:4}));assert.equal(m.stats().active,2);assert.ok(m.stats().dropped>=2);assert.ok(nodes.some(n=>n.stopped&&n.disconnected));assert.ok(m.stats().cache<=3);
const live=nodes.filter(n=>n.onended&&!n.stopped);live[0].onended();assert.equal(m.stats().active,1);
m.setMuted(true);assert.equal(m.stats().active,0);assert.equal(m.play('machine'),false);m.setMuted(false);ctx.state='suspended';assert.equal(m.play('machine'),false);ctx.state='running';m.register('custom',[ctx.createBuffer(1,200,24000)]);assert.ok(m.play('custom'));m.stopAll();assert.equal(m.stats().active,0);
console.log('Audio foundation: spatial, PCM, cache, priority, cleanup, mute, suspension and custom sample tests passed.');
