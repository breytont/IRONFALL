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

for(const id of Object.keys(A.combat)){
 const variants=[0,1,2].map(v=>A.renderCombat(ctx,id,v).getChannelData(0));
 for(const a of variants){
  assert.ok(a.every(x=>Number.isFinite(x)&&Math.abs(x)<=.881));assert.ok(a.some(x=>Math.abs(x)>.05));
  assert.equal(a[0],0);assert.equal(a[a.length-1],0);
 }
 assert.notDeepEqual(variants[0],variants[1]);assert.deepEqual(variants[0],A.renderCombat(ctx,id,0).getChannelData(0));
 const mix=A.create(ctx,{maxVoices:2,maxCache:3});assert.ok(mix.play(id));
 assert.equal(nodes.filter(n=>n.onended).at(-1).buffer.duration,variants[0].length/24000);
 mix.stopAll();assert.equal(mix.stats().active,0);
}
console.log('Combat bank: 9 effects, 27 variations, deterministic PCM and dispatch passed.');

for(const id of Object.keys(A.mechanical)){
 const variants=[0,1,2].map(v=>A.renderMechanical(ctx,id,v).getChannelData(0));
 for(const a of variants){
  assert.ok(a.every(x=>Number.isFinite(x)&&Math.abs(x)<=.861));assert.ok(a.some(x=>Math.abs(x)>.05));
  assert.equal(a[0],0);assert.equal(a.at(-1),0);
 }
 assert.notDeepEqual(variants[0],variants[1]);assert.deepEqual(variants[0],A.renderMechanical(ctx,id,0).getChannelData(0));
 const mix=A.create(ctx,{maxVoices:2,maxCache:3});assert.ok(mix.play(id));
 assert.equal(nodes.filter(n=>n.onended).at(-1).buffer.duration,variants[0].length/24000);
 mix.stopAll();assert.equal(mix.stats().active,0);
}
assert.equal(A.stepId(1),'lightStep');assert.equal(A.stepId(2),'mediumStep');assert.equal(A.stepId(3),'heavyStep');
assert.ok(A.mechanical.heavyStep[0]>A.mechanical.mediumStep[0]&&A.mechanical.mediumStep[0]>A.mechanical.lightStep[0]);
assert.ok(A.mechanical.heavyStep[1]<A.mechanical.lightStep[1]);
console.log('Mechanical bank: 6 effects, 18 variants, mass hierarchy and dispatch passed.');

for(const id of [...Object.keys(A.ambience),...Object.keys(A.warnings)]){
 const variants=[0,1,2].map(v=>A.renderBattlefield(ctx,id,v).getChannelData(0));
 for(const a of variants){
  assert.ok(a.every(x=>Number.isFinite(x)&&Math.abs(x)<=.851));assert.ok(a.some(x=>Math.abs(x)>.02));
  assert.equal(a[0],0);assert.equal(a.at(-1),0);
 }
 assert.notDeepEqual(variants[0],variants[1]);assert.deepEqual(variants[0],A.renderBattlefield(ctx,id,0).getChannelData(0));
 const mix=A.create(ctx,{maxVoices:2,maxCache:3});assert.ok(mix.play(id,{priority:0}));
 assert.equal(nodes.filter(n=>n.onended).at(-1).buffer.duration,variants[0].length/24000);
 mix.stopAll();assert.equal(mix.stats().active,0);
}
const battle=A.create(ctx,{maxVoices:2});
assert.ok(battle.play('forest',{priority:0}));assert.ok(battle.play('heavy',{priority:3}));
assert.ok(battle.play('airWarning',{priority:5}));assert.equal(battle.play('city',{priority:0}),false);
assert.equal(battle.stats().active,2);battle.stopAll();assert.equal(battle.stats().active,0);
console.log('Battlefield bank: 6 beds, 8 cues, 42 variants; priority and dispatch passed.');

// Phase 7: mass hierarchy and flyby audibility.
assert.ok(Object.values(A.ambience).every(p=>p[4]<=.05));
assert.ok(A.mechanical.lightStep[6]<=.11&&A.mechanical.mediumStep[6]<=.15&&A.mechanical.heavyStep[6]<=.20);
assert.ok(A.mechanical.lightStep[6]<A.mechanical.mediumStep[6]&&A.mechanical.mediumStep[6]<A.mechanical.heavyStep[6]);
assert.ok(A.warnings.airFlyby[0]>=2&&A.warnings.airFlyby[3]>.5);
const fly=A.create(ctx,{maxVoices:2});assert.ok(fly.play('heavy',{priority:3}));assert.ok(fly.play('airWarning',{priority:5}));assert.ok(fly.play('airFlyby',{priority:4}));assert.equal(fly.play('heavy',{priority:3}),false);fly.stopAll();
console.log('Battlefield mix: bed/step gain bounds and aircraft voice retention passed.');

// Phase 9: warning headroom and new event feedback.
for(const id of ['rocketLock','vtolWarning','radioSignal','airWarning','mortarWarning','objectiveIn','objectiveComplete','lowHull','waveClear'])assert.ok(A.warnings[id][3]<=.15);
assert.equal(A.warnings.airFlyby[3],.62);
for(const id of ['hullHit','salvage','cargoLatch','systems','intercept','cargoLand','mechLandLight','mechLandMedium','mechLandHeavy'])assert.ok(A.mechanical[id]);
assert.ok(A.mechanical.mechLandLight[6]<A.mechanical.mechLandMedium[6]&&A.mechanical.mechLandMedium[6]<A.mechanical.mechLandHeavy[6]);
console.log('Phase 9: warning gain ceiling, flyby preservation and feedback/landing profiles passed.');

// Phase 10: new mechanical bank, priority and conservative nominal gain budget.
const driveIds=['rotor','tankDrive','lightDrive','apcDrive'];
const extraIds=['vectorThrust','overdrive','fireControl','breachCharge','siegeStance','repairAct','smokeAct','jammerAct','collapse','reactorFail','menuClick','equipLatch'];
for(const id of [...driveIds,...extraIds]){
 assert.ok(A.mechanical[id]);assert.ok(A.mechanical[id][6]<A.combat.heavy[8]);
 const m=A.create(ctx,{maxVoices:2});assert.ok(m.play(id,{priority:0}));assert.ok(m.play('heavy',{priority:3}));assert.ok(m.play('airWarning',{priority:5}));assert.equal(m.play(id,{priority:0}),false);m.stopAll();
}
const vehiclePeak=driveIds.reduce((sum,id)=>sum+A.mechanical[id][6]*.76,0);
assert.ok(vehiclePeak<A.combat.heavy[8]*.88);assert.ok(A.mechanical.menuClick[6]<A.mechanical.salvage[6]);
assert.ok(A.mechanical.collapse[6]<A.combat.explosion[8]);
console.log('Phase 10 vehicle/event profiles, priority eviction and nominal gain budget passed.');

// Measured PCM: average variant RMS, with class gain, prior to bus/compressor.
function pcmRms(render,id,gain){let mean=0;for(let v=0;v<3;v++){const a=render(ctx,id,v).getChannelData(0);let sum=0;for(const x of a)sum+=x*x;mean+=Math.sqrt(sum/a.length)*gain/3}return mean}
const heavyRms=pcmRms(A.renderCombat,'heavy',A.combat.heavy[8]);
const explosionRms=pcmRms(A.renderCombat,'explosion',A.combat.explosion[8]);
for(const id of ['rocketLock','vtolWarning','airWarning','mortarWarning','lowHull'])assert.ok(pcmRms(A.renderBattlefield,id,A.warnings[id][3])<heavyRms);
assert.ok(pcmRms(A.renderMechanical,'collapse',A.mechanical.collapse[6])<explosionRms*.85);
const engineRms=Math.hypot(...driveIds.map(id=>pcmRms(A.renderMechanical,id,A.mechanical[id][6])));
assert.ok(engineRms<heavyRms*.8);
console.log('Phase 10: measured RMS headroom passed (pre-bus, no speaker/device claim).');
