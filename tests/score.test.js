/* Run: node tests/score.test.js */
require('../assets/score.js');
const A=globalThis.IronfallScore;
let assertions=0;
function ok(value,label){assertions++;if(!value)throw Error(label)}
const starts=[],param=()=>({value:0,setTargetAtTime(v){this.value=v},cancelScheduledValues(){}});
const node=()=>({gain:param(),connect(){},disconnect(){this.disconnected=true},start(t){starts.push({t,n:this})},stop(){this.stopped=true}});
const ctx={state:'running',currentTime:0,createGain:node,createBufferSource:node,createBuffer(c,n,r){const d=Array.from({length:c},()=>new Float32Array(n));return {numberOfChannels:c,duration:n/r,getChannelData(i){return d[i]}}}};
ok(A.barCount===40,'40 bars');
for(const [mode,bpm] of Object.entries({quiet:72,threat:96,combat:120,heavy:150,boss:84})){
 const a=A.arrangements[mode];ok(a.bpm===bpm&&a.phrase.length===8,'tempo/phrase '+mode);
 ok(Math.abs(A.barSeconds(mode)-240/bpm)<1/A.rate,'tempo accuracy');
 for(let i=0;i<8;i++){
  ok(a.phrase[i].notes.length===16,'sixteenth grid');
  const b=A.renderBar(ctx,mode,i);ok(b.length===4&&b[2].numberOfChannels===2,'stems');
  for(const [j,x] of b.entries()){
   ok(x.duration===A.barSeconds(mode),'duration');
   for(let c=0;c<x.numberOfChannels;c++){
    const d=x.getChannelData(c);
    ok(d.every(v=>Number.isFinite(v)&&Math.abs(v)<=.881),'PCM bounds');
    ok(d[0]===0&&d.at(-1)===0,'edges');
    ok(j===3&&mode==='quiet'?d.every(v=>v===0):d.some(v=>Math.abs(v)>.015),'energy '+mode+' '+j);
   }
  }
  ok(b[2].getChannelData(0).some((v,j)=>v!==b[2].getChannelData(1)[j]),'stereo');
 }
}
const g=A.renderBar(ctx,'combat',0)[2].getChannelData(0);
ok(g.every((v,i)=>v===g[i]),'finite deterministic reference');
const g2=A.renderBar(ctx,'combat',0)[2].getChannelData(0);
ok(g.every((v,i)=>v===g2[i]),'repeatable synthesis');
ok(A.targets('quiet',1)[3]===0,'quiet percussion off');
ok(A.desiredMode('combat',.3,'combat')==='combat','combat hysteresis');
ok(A.desiredMode('combat',.65,'heavy')==='heavy','heavy hysteresis');
ok(A.desiredMode('combat',.1,'combat')==='threat','threat');
ok(A.desiredMode('standard',1,'heavy')==='combat','fixed audition');
const player=A.create(ctx,node());
player.update({mode:'quiet'});ok(player.stats().section==='quiet','quiet');ok(starts.length===4,'four stems');
ok(starts.every(x=>x.t===starts[0].t),'synchronous starts');
let next=player.stats().next;
ctx.currentTime=next-.1;player.update({mode:'boss'});ok(player.stats().section==='boss','boss');
ok(Math.abs(starts[4].t-next)<1e-7,'boundary');
for(const x of starts.slice(0,4))x.n.onended();ok(player.stats().active===4,'cleanup');
player.update({enabled:false});ok(player.stats().active===0,'stop');
ok(starts.slice(4,8).every(x=>x.n.stopped&&x.n.disconnected),'stopped sources');
player.update({mode:'combat',pressure:.5});ok(player.stats().section==='combat','combat');
ctx.currentTime+=.1;player.update({mode:'combat',pressure:.9});ok(player.stats().section==='combat','dwell');
function step(pressure,mode='combat'){
 ctx.currentTime=player.stats().next-.08;
 for(const x of starts)if(x.n.buffer&&x.t+x.n.buffer.duration<=ctx.currentTime)x.n.onended?.();
 player.update({mode,pressure});ok(player.stats().cacheBytes<=A.cacheLimit,'cache cap');
}
for(let i=0;i<12;i++)step(.95);
ok(player.stats().section==='heavy','heavy escalation');
step(.1);ok(player.stats().section==='heavy','no sudden de-escalation');
step(.9);ok(player.stats().section==='heavy','lull recovery');
for(let i=0;i<8;i++)step(.05);
ok(player.stats().section==='threat','persistent lull');
step(.99,'standard');ok(player.stats().section==='combat','fixed combat audition');
ctx.currentTime+=20;player.update({mode:'quiet'});ok(player.stats().active===4,'missed-update recovery');
player.update({volume:0});ok(player.stats().active===0&&player.stats().next===0,'mute');
ctx.state='suspended';player.update({mode:'boss'});ok(player.stats().active===0,'suspended');
console.log('Score: '+assertions+' assertions passed; five tempos, 40 bars, PCM, state hysteresis, transport, cache, cleanup.');
