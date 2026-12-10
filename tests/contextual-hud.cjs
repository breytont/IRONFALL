// node tests/contextual-hud.cjs — isolated actual source, not browser layout.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const code=src.slice(src.indexOf('function hullHudAlpha90'),src.indexOf('function draw(){ctx.save();'));
const {alpha,pose,draw}=new Function(code+';return {alpha:hullHudAlpha90,pose:hullHudPose90,draw:drawHullHud90}')();
const a=(hp,lastHit,t)=>alpha({hp,maxhp:100,lastHit},t);
assert.equal(a(100,undefined,0),0);assert.equal(a(75,10,10),1);assert.equal(a(75,10,12),1);
assert.ok(Math.abs(a(75,10,12.6)-.5)<1e-9);assert.equal(a(75,10,14),0);
assert.equal(a(25,undefined,90),1);assert.equal(a(0,10,10),0);
for(const z of [.5,1,1.18])for(const x of [20,160,300])for(const y of [20,120,175]){
 const q=pose({x,y,r:31},{x:0,y:0},z,320,180);
 assert.ok(q.x>=0&&q.y>=0&&(q.x+q.w)*z<=320&&(q.y+q.h)*z<=180);
 assert.ok(Math.abs(q.w*z-52)<1e-9);
}
let count=0,depth=0;const c={save(){depth++},restore(){depth--},fillRect(){count++}};
draw(c,{hp:80,maxhp:100,x:100,y:150,r:23,lastHit:10},10,{x:0,y:0},1,320,180);
assert.equal(count,3);assert.equal(depth,0);
draw(c,{hp:80,maxhp:100,x:100,y:150,r:23,lastHit:10},20,{x:0,y:0},1,320,180);
assert.equal(count,3);
assert.ok(src.includes("if(state==='play'&&!deployment&&!playerExploded)drawHullHud90"));
assert.ok(src.includes("id=\"objective90\" hidden"));assert.ok(!src.includes("id=\"hpbar\""));
console.log('Contextual HUD regression passed');
