// node tests/hostile-tracking.cjs — isolated source and canvas geometry.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const code=src.slice(src.indexOf('const HOSTILE_SEARCH_DELAY92'),src.indexOf('const baseDraw=draw;'));
const {search,arrow,draw,visible}=new Function(code+';return {search:hostileSearch92,arrow:hostileArrow92,draw:drawHostileTrack92,visible:hostileInView92}')();
const p={x:160,y:100},cam={x:0,y:0},fresh=()=>({timers:new WeakMap(),target:null,count:0});
const unit=(id,x,y,extra={})=>({id,x,y,r:10,hp:100,...extra});
const step=(t,dt,units,camera=cam)=>search(t,dt,units,p,camera,1,320,200);
for(const id of ['turret','inf','leader','rocketInf','radio','mortar','light','apc','tank','mech','vtol','boss']){
 const e=unit(id,500,100),v=unit('inf',160,100),ing=unit('tank',-100,100,{ingress:{x:25,y:100}});
 let t=step(fresh(),4.9,[e,v,ing]);assert.equal(t.target,null);
 t=step(t,.1,[e,v,ing]);assert.equal(t.target,e);assert.equal(t.count,1);
 // Camera movement, not just enemy motion, must reacquire previously seen units.
 t=step(t,.1,[e,v,ing],{x:350,y:0});assert.notEqual(t.target,e);
 t=step(t,4.9,[e,v,ing]);assert.notEqual(t.target,e);
 t=step(t,.1,[e,v,ing]);assert.equal(t.target,e);
 e.hp=0;t=step(t,.1,[e,v,ing]);assert.equal(t.target,null);
}
const a=unit('turret',500,100),b=unit('radio',-100,100),dead=unit('tank',-20,100,{hp:0});
let t=step(fresh(),4,[a,dead]);t=step(t,1,[a,b,dead]);assert.equal(t.target,a);assert.equal(t.count,1);
t=step(t,4,[a,b,dead]);assert.equal(t.target,b);assert.equal(t.count,2);
b.hp=0;t=step(t,.1,[a,b]);assert.equal(t.target,a);assert.equal(t.count,1);
assert.equal(step(t,.1,[a,unit('inf',160,100)]).target,a);
const incoming=unit('apc',-200,100,{ingress:{x:25,y:100}});
t=step(fresh(),10,[incoming]);assert.equal(t.target,null);
incoming.ingress=null;t=step(t,4.9,[incoming]);assert.equal(t.target,null);
t=step(t,.1,[incoming]);assert.equal(t.target,incoming);
t=step(fresh(),0,[a]);for(let i=0;i<300;i++)t=step(t,1/60,[a]);assert.equal(t.target,a);
assert.equal(visible(unit('tank',-9,-9),cam,1,320,200),false);
assert.equal(visible(unit('tank',-6,-6),cam,1,320,200),true);
assert.equal(step(fresh(),0,[a]).target,null);
for(const [w,h] of [[320,180],[390,844],[1280,720]])for(const z of [.5,1,1.18])for(let i=0;i<72;i++){
 const theta=i*Math.PI/36,e=unit('tank',w/(2*z)+3000*Math.cos(theta),h/(2*z)+3000*Math.sin(theta)),q=arrow(e,cam,z,w,h);
 assert.ok(q.x>=0&&q.x<=w&&q.y>=0&&q.y<=h);
 assert.ok(Math.abs(Math.sin(q.a-theta))<1e-9);
}
let depth=0,labels=[];const c={save(){depth++},restore(){depth--},translate(){},rotate(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},stroke(){},fill(){},strokeText(){},fillText(t){labels.push(t)}};
draw(c,{target:a,count:1},p,cam,1,320,200);assert.equal(depth,0);assert.equal(labels[0],'1 OFFSCREEN');
draw(c,{target:unit('tank',160,100),count:1},p,cam,1,320,200);assert.equal(labels.length,2);
assert.ok(src.includes('enemies=enemies.filter(e=>e.hp>0);updateHostileTrack92(dt)'));
assert.ok(src.includes('waveTime=0;hostileTrack92={timers:new WeakMap(),target:null,count:0}'));
assert.ok(src.includes('hostileSearch92(hostileTrack92,dt,enemies,p,cam,scale,vw,vh)'));
console.log('Hostile tracking: 12 roles, independent timers, reacquisition, ingress, 648 arrow geometries and mock draw passed');
