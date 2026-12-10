// Run: node tests/terrain-footsteps.cjs. Actual source classification and synthesized PCM, not device sound.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const source=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),bank=fs.readFileSync(path.join(__dirname,'../assets/audio-engine.js'),'utf8');
const i=source.indexOf('function roadDistance('),j=source.indexOf('function roadAxisAt(',i);
const surface=new Function(source.slice(i,j)+';return footSurface93')();
const road=paved=>({points:[[20,100],[180,100],[250,140]],width:40,paved});
const at=(x,y,map,roads=[],parking=[],districts=[])=>surface(x,y,map,1000,roads,parking,districts);
assert.equal(at(110,100,'forest',[road(false)]),'gravel');
assert.equal(at(210,117,'city',[road(true)]),'paved');
assert.equal(at(110,70,'forest',[road(false)]),'soil');
assert.equal(at(110,100,'city',[road(false),road(true)]),'paved');
assert.equal(at(60,60,'desert'),'sand');
assert.equal(at(60,60,'industrial'),'concrete');
assert.equal(at(60,60,'fort'),'gravel');
assert.equal(at(60,60,'coast'),'sand');
assert.equal(at(850,60,'coast'),'water');
assert.equal(at(60,60,'city',[],[{x:10,y:10,w:100,h:100}]),'paved');
assert.equal(at(60,60,'city',[],[],[{type:'park',x1:10,y1:10,x2:100,y2:100}]),'soil');
const root={};new Function('window','globalThis',bank)(root,root);
const a=root.IronfallAudio,ctx={createBuffer:(ch,n,rate)=>{const pcm=new Float32Array(n);return {getChannelData:()=>pcm}}};
let variants=0;const names=new Set();
for(const weight of [1,2,3])for(const material of ['soil','sand','gravel','paved','concrete','water']){
 const id=a.stepId(weight,material);names.add(id);assert.ok(a.mechanical[id]);
 for(let v=0;v<3;v++){const d=a.renderMechanical(ctx,id,v).getChannelData(0);assert.ok(d.every(Number.isFinite));assert.equal(d[0],0);assert.equal(d.at(-1),0);assert.ok(d.some(x=>Math.abs(x)>.05));assert.ok(!d.some(x=>Math.abs(x)>.87));variants++}
}
assert.equal(names.size,18);assert.equal(a.stepId(2,'unknown'),'mediumStep');
console.log('Terrain footsteps: 11 classification cases, '+variants+' PCM variants.');