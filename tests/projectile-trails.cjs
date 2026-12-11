// Source-isolated tests; no canvas GPU/device measurement.
const fs=require('node:fs'),assert=require('node:assert/strict');
const source=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const start=source.indexOf('function sampleMissileTrail109'),end=source.indexOf('function fire(w,target,a)',start);
assert.ok(start>=0&&end>start);
const api=new Function(source.slice(start,end)+';return {sampleMissileTrail109,drawMissileTrail109,mortarFlight109,drawMortarTrail109}')();
let checks=0;
for(const hz of [30,60,120]){
 const b={x:0,y:0,missileTrail:[{x:0,y:0}],missileTrailClock:0};
 for(let i=0;i<hz;i++){b.px=b.x;b.py=b.y;b.x+=400/hz;api.sampleMissileTrail109(b,1/hz);assert.ok(b.missileTrail.length<=7);assert.ok(b.missileTrail.every((q,j)=>Number.isFinite(q.x)&&q.x<=b.x+1e-7&&(!j||q.x>=b.missileTrail[j-1].x)));checks++}
 assert.ok(Math.abs(b.missileTrail.at(-1).x-392)<1e-6);
}
const ordinary={x:1,y:2};api.sampleMissileTrail109(ordinary,.1);assert.deepEqual(ordinary,{x:1,y:2});
const turning={x:0,y:0,missileTrail:[{x:0,y:0}],missileTrailClock:0};
for(const [x,y] of [[30,0],[60,0],[60,30],[60,60]]){turning.px=turning.x;turning.py=turning.y;turning.x=x;turning.y=y;api.sampleMissileTrail109(turning,.07)}
assert.ok(turning.missileTrail.some(q=>q.x<60&&q.y===0));assert.ok(turning.missileTrail.some(q=>q.x===60&&q.y>0));
let coords=[],depth=0,strokes=0,stops=[];
const ctx={save(){depth++},restore(){depth--},beginPath(){coords=[]},moveTo(x,y){coords.push([x,y])},lineTo(x,y){coords.push([x,y])},stroke(){strokes++},createLinearGradient(){return {addColorStop(...a){stops.push(a)}}}};
api.drawMissileTrail109(ctx,turning);assert.equal(depth,0);assert.deepEqual(coords.at(-1),[60,60]);assert.equal(stops.length,3);assert.equal(ctx.lineWidth,2.6);
for(const t of [0,.01,.25,.5,.99,1]){const q={sx:10,sy:20,x:300,y:200,max:2.5};coords=[];api.drawMortarTrail109(ctx,q,t);const end=api.mortarFlight109(q,t);if(t===0)assert.equal(coords.length,0);else{assert.equal(coords.length,5);assert.ok(Math.hypot(coords.at(-1)[0]-end.x,coords.at(-1)[1]-end.y)<1e-6);assert.equal(ctx.lineWidth,1.4)}assert.equal(depth,0);checks++}
assert.ok(source.includes('sampleMissileTrail109(b,step);if(b.rocketTrail)'));
assert.ok(source.includes('if(b.rocketTrail)rocketTrail80(ctx,b);if(b.missileTrail)drawMissileTrail109(ctx,b)'));
assert.ok(source.includes('drawMortarTrail109(ctx,s,t);const a='));
console.log('Projectile trails:',checks,'timing/arc cases plus integration and rendering assertions passed.');
