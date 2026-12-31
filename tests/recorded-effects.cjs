// Run with node tests/recorded-effects.cjs
const assert=require('node:assert/strict');
require('../assets/audio-engine.js');
const audio=globalThis.IronfallAudio;
const heard=[];
const node=()=>({connect(){},disconnect(){},gain:{},playbackRate:{},threshold:{},knee:{},ratio:{},attack:{},release:{},stop(){},start(){heard.push(this.buffer.name)}});
const ctx={state:'running',sampleRate:48000,createDynamicsCompressor:node,createGain:node,createBufferSource:node,
 createBuffer:(_,n)=>({name:'generated',getChannelData:()=>new Float32Array(n)}),
 decodeAudioData:async name=>({name,duration:.5})};
const mixer=audio.create(ctx,{maxVoices:24});
async function run(){
 globalThis.fetch=async name=>({ok:true,arrayBuffer:async()=>name.split('/').pop()});
 assert.deepEqual(await audio.loadEffects(ctx,mixer),[4,4,2]);
 for(let i=0;i<100;i++){
  for(const id of ['machine','cannon',audio.stepId(3,['soil','sand','gravel','concrete','paved','water'][i%6])]){
   mixer.play(id,{priority:3});
  }
  mixer.stopAll();
 }
 for(let i=0;i<100;i++){
  assert.equal(heard[i*3],'machine_0'+(i%4+1)+'.wav');
  assert.equal(heard[i*3+1],'cannon_0'+(i%4+1)+'.wav');
  assert.equal(heard[i*3+2],'heavyStep_0'+(i%2+1)+'.wav');
 }
 for(let i=0;i<100;i++)mixer.play('machine');
 assert.equal(mixer.stats().active,24);
 mixer.setMuted(true);
 assert.equal(mixer.stats().active,0);
 assert.equal(mixer.play('machine'),false);
 const partial=audio.create(ctx);
 globalThis.fetch=async name=>({ok:name.includes('machine_02'),arrayBuffer:async()=>name});
 assert.deepEqual(await audio.loadEffects(ctx,partial),[1,0,0]);
 partial.play('cannon');
 assert.equal(heard.at(-1),'generated');
 console.log('Recorded effect routing, mute, voice limit and fallback passed');
}
run().catch(e=>{console.error(e);process.exitCode=1});
