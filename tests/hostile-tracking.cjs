// node tests/hostile-tracking.cjs — isolated source and canvas geometry.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const code=src.slice(src.indexOf('const HOSTILE_SEARCH_DELAY92'),src.indexOf('const baseDraw=draw;'));
const {search,arrow,draw,visible}=new Function(code+';return {search:hostileSearch92,arrow:hostileArrow92,draw:drawHostileTrack92,visible:hostileInView92}')();
const p={x:160,y:100},cam={x:0,y:0},fresh=()=>({quiet:0,target:null,count:0});
const unit=(id,x=500,y=100,extra={})=>({id,x,y,r:10,hp:100,...extra});
const step=(t,dt,u,pending=false,c=cam)=>search(t,dt,u,p,c,1,320,200,pending);
for(const id of ['turret','inf','leader','rocketInf','radio','mortar','light','apc','tank','mech','vtol','boss']){
 const e=unit(id);
 let t=step(fresh(),30,[e],true);assert.equal(t.target,null);
 t=step(t,4.9,[e]);assert.equal(t.target,null);
 t=step(t,.1,[e]);assert.equal(t.target,e);
 assert.equal(step(t,.1,[e,unit('inf',160)]).target,null);
 assert.equal(step(t,.1,[e],true).target,null);
 assert.equal(step(t,.1,[e],false,{x:350,y:0}).target,null);
 assert.equal(step(t,.1,[e,unit('inf',-100,100,{ingress:{}})]).target,null);
 e.hp=0;assert.equal(step(t,.1,[e]).target,null);
}
const a=unit('turret'),b=unit('mortar',-100),support=[a,b,unit('turret',700),unit('mortar',800)];
assert.equal(step(fresh(),5,support).target,b);
assert.equal(step(fresh(),5,support).count,4);
assert.equal(step(fresh(),20,[...support,unit('inf')]).count,5);
assert.equal(step(fresh(),20,[...support,...Array.from({length:4},()=>unit('inf'))]).target,null);
assert.equal(step(fresh(),5,[unit('turret',160),b]).target,b);
assert.equal(step(fresh(),5,[unit('inf',160),b]).target,null);
assert.equal(step(fresh(),5,[unit('tank',325)]).count,1);
assert.equal(step(fresh(),5,[...support,...Array.from({length:5},()=>unit('inf',800,100,{flee:true}))]).count,9);
let t=step(fresh(),4.9,[a]);t=step(t,.1,[a,unit('inf',160)]);assert.equal(t.quiet,0);
assert.equal(step(t,4.9,[a]).target,null);
assert.equal(step(fresh(),5,[a,b,unit('tank')]).count,3);
assert.equal(visible(unit('tank',-9,-9),cam,1,320,200),false);
assert.equal(visible(unit('tank',-6,-6),cam,1,320,200),true);
t=step(fresh(),0,[a]);for(let i=0;i<300;i++)t=step(t,1/60,[a]);assert.equal(t.target,a);
for(const [w,h] of [[320,180],[390,844],[1280,720]])for(const z of [.5,1,1.18])for(let i=0;i<72;i++){
 const th=i*Math.PI/36,e=unit('tank',w/(2*z)+3000*Math.cos(th),h/(2*z)+3000*Math.sin(th)),q=arrow(e,cam,z,w,h);
 assert.ok(q.x>=0&&q.x<=w&&q.y>=0&&q.y<=h);
 assert.ok(Math.abs(Math.sin(q.a-th))<1e-9);
}
let depth=0,labels=[];const c={save(){depth++},restore(){depth--},translate(){},rotate(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},stroke(){},fill(){},strokeText(){},fillText(t){labels.push(t)}};
draw(c,{target:a,count:1},p,cam,1,320,200);assert.equal(depth,0);assert.equal(labels[0],'1 HOSTILE LEFT');
draw(c,{target:a,count:2},p,cam,1,320,200);assert.equal(labels[2],'2 HOSTILES LEFT');
draw(c,{target:unit('tank',160,100),count:1},p,cam,1,320,200);assert.equal(labels.length,4);
assert.ok(src.includes('enemies=enemies.filter(e=>e.hp>0);updateHostileTrack92(dt)'));
assert.ok(src.includes('waveTime=0;hostileTrack92={quiet:0,target:null,count:0}'));
assert.ok(src.includes('hostileSearch92(hostileTrack92,dt,enemies,p,cam,scale,vw,vh,spawnQueue.length>0)'));
console.log('Hostile cleanup: queue, ingress, visible combat, support groups, 12 roles, delay/reset, 648 arrow geometries and mock draw passed');
