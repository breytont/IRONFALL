// Tank shell source-isolated regression. Exercises actual swept projectile collision.
const fs=require('node:fs'),assert=require('node:assert/strict');
const source=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const slice=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i+a.length);assert.ok(i>=0&&j>i);return source.slice(i,j)};
const api=new Function(`
let bullets=[],fx=[],props=[],enemies=[],p={x:900,y:900,r:20},state='play',playerExploded=false,W=1000,H=1000;
const PENETRATION={tank:.72,light:.22};let hits=[],blasts=[],raster=[],legacy=[];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const getPropCollisionGrid=()=>props,buildCollisionGrid=a=>a,queryCollisionGrid=a=>a||[];
const isParkedVehicle=()=>false,isInf=()=>false;
const sampleMissileTrail109=()=>{};
const queueRasterImpact=(...a)=>raster.push(a),blastVisual=(...a)=>blasts.push(a);
const playerDamage=(...a)=>hits.push(['player',...a]),hitProp=(o,...a)=>hits.push([o,...a]),hitEnemy=(e,...a)=>hits.push([e,...a]);
const enemyArea=(...a)=>legacy.push(a);
`+slice('const HEAVY_TANK122=', 'function heavyTankOrder122(')+slice('function lineHit(', 'function ',)+slice('const TANK_SHELL110=', 'function enemyShot(')+slice('function updateBullets(', 'function update(dt)')+`
return {launchTankShell110,reconShot111,tankShellImpact110,drawTankShellTrail110,updateBullets,hostileImpact110,reset(q,objects=[],units=[]){p=q;props=objects;enemies=units;bullets=[];fx=[];hits=[];blasts=[];raster=[];legacy=[]},read(){return {bullets,fx,hits,blasts,raster,legacy,enemies}}};
`)();
let count=0;const check=(x,m)=>{assert.ok(x,m);count++};
const origin={x:100,y:100};const unit={x:300,y:100,r:20,hp:100,id:'tank'};
for(const hz of [30,60,120]){
 api.reset({x:300,y:100,r:20},[],[unit]);const b=api.launchTankShell110(origin,0,24);
 check(b.x===100&&b.px===100&&b.y===100&&b.py===100&&b.speed===370&&b.pen===.72&&b.enemyBlast===46&&b.life===2.1);
 check(api.read().fx.length===1&&api.read().fx[0].type==='flash');
 for(let i=0;i<hz*3&&api.read().bullets.length;i++)api.updateBullets(1/hz);
 let r=api.read();check(r.bullets.length===0);check(r.hits.length===2&&r.hits.some(h=>h[0]==='player'&&h[1]===24&&h[2]===.72&&h[3]==='tank')&&r.hits.some(h=>h[0]===unit&&h[1]>0&&h[1]<24));check(r.blasts.length===1&&r.raster.length===1);check(r.enemies[0]===unit);
 // Cover absorbs direct hit; both sides can receive splash.
 const prop={x:200,y:100,r:10,hp:100},near={x:200,y:135,r:8,hp:100};
 api.reset({x:190,y:155,r:20},[prop,near],[unit]);api.launchTankShell110(origin,0,24);
 for(let i=0;i<hz&&api.read().bullets.length;i++)api.updateBullets(1/hz);
 r=api.read();check(r.hits.filter(h=>h[0]===prop).length===1);check(Math.abs(r.hits.find(h=>h[0]===prop)[1]-16.8)<1e-8);check(r.hits.filter(h=>h[0]===near).length===1);check(r.hits.filter(h=>h[0]==='player').length===1&&r.hits.find(h=>h[0]==='player')[1]<24);check(r.blasts.length===1);
 // Lifetime expiration hits the ground; a shot crossing the map edge is discarded.
 api.reset({x:900,y:900,r:20});api.launchTankShell110(origin,0,24);for(let i=0;i<hz*3&&api.read().bullets.length;i++)api.updateBullets(1/hz);r=api.read();check(r.blasts.length===1&&Math.abs(r.blasts[0][0]-877)<1e-6&&r.hits.length===0);
 api.reset({x:100,y:900,r:20});api.launchTankShell110({x:990,y:100},0,24);for(let i=0;i<hz&&api.read().bullets.length;i++)api.updateBullets(1/hz);check(api.read().blasts.length===0&&api.read().bullets.length===0);
}
api.reset({x:100,y:100,r:20});const b=api.launchTankShell110(origin,0,24);api.tankShellImpact110(b,166,100);check(api.read().hits.length===0);api.tankShellImpact110(b,143,100);check(Math.abs(api.read().hits[0][1]-7.8)<1e-8);
api.hostileImpact110({enemyBlast:48,dmg:8,pen:.2,kind:'rocketInf'},200,200);check(api.read().legacy.length===1&&api.read().legacy[0][2]===48);
let depth=0,coords=[];const c={save(){depth++},restore(){depth--},beginPath(){coords=[]},moveTo(x,y){coords.push([x,y])},lineTo(x,y){coords.push([x,y])},stroke(){}};
api.drawTankShellTrail110(c,b);check(coords.length===0);b.x=180;b.life=1.8;api.drawTankShellTrail110(c,b);check(depth===0&&coords[0][0]===150&&coords[1][0]===180&&c.lineWidth===2.2);
check(source.includes("launchTankShell110(origin,a,b.damage*(1+wave*.055),e.uid,!!e.heavyTank122)"));
check(source.includes("if(b.enemyBlast){hostileImpact110("));check(source.includes("b.enemyBlast&&!b.tankShell&&dist(b,p)<115"));
check(source.includes("if(b.tankShell)drawTankShellTrail110(ctx,b)"));
for(const hz of [30,60,120]){
 const shooter={uid:1,id:'tank',x:100,y:100,r:25,hp:100},ally={uid:2,id:'inf',x:210,y:100,r:9,hp:100},near={uid:3,id:'inf',x:200,y:132,r:9,hp:100},far={uid:4,id:'inf',x:200,y:180,r:9,hp:100},air={uid:5,id:'vtol',x:180,y:100,r:20,hp:100},ingress={uid:6,id:'inf',x:150,y:100,r:9,hp:100,ingress:true};
 api.reset({x:400,y:100,r:20},[],[shooter,ally,near,far,air,ingress]);api.launchTankShell110(origin,0,24,1);
 for(let i=0;i<hz&&api.read().bullets.length;i++)api.updateBullets(1/hz);
 const r=api.read();check(r.bullets.length===0);check(r.hits.filter(h=>h[0]===ally).length===1&&r.hits.find(h=>h[0]===ally)[1]===24);check(r.hits.filter(h=>h[0]===near).length===1&&r.hits.find(h=>h[0]===near)[1]<24);check(!r.hits.some(h=>[shooter,far,air,ingress,'player'].includes(h[0])));check(r.blasts.length===1);
}
api.reset({x:900,y:900,r:20});const recon={};const c1=api.reconShot111(recon,origin,0,10,1.5),c2=api.reconShot111(recon,origin,.02,10,2),c3=api.reconShot111(recon,origin,-.02,10,2);
check(c1===.14&&c2===.14&&Math.abs(c3-1.22)<1e-9&&recon.burst111===0);
check(api.read().bullets.length===3&&Math.abs(api.read().bullets.reduce((n,b)=>n+b.dmg,0)-10)<1e-8);
check(api.read().bullets.every(b=>b.speed===510&&b.r===2&&b.pen===.22&&b.visualWeapon==='machine'&&b.enemy&&!b.enemyBlast));
check(api.read().fx.length===3);
for(const hz of [30,60,120]){
 const ally={uid:2,id:'tank',x:220,y:100,r:25,hp:100},near={uid:3,id:'inf',x:220,y:150,r:9,hp:100};
 api.reset({x:500,y:100,r:20},[],[ally,near]);const shell=api.launchTankShell110(origin,0,38,1,true);
 check(shell.heavyTank122&&shell.enemyBlast===64&&shell.r===6&&Math.abs(shell.pen-.8)<1e-9);
 check(api.read().fx[0].r===15);
 for(let i=0;i<hz&&api.read().bullets.length;i++)api.updateBullets(1/hz);
 const r=api.read();check(r.hits.filter(h=>h[0]===ally).length===1&&r.hits.find(h=>h[0]===ally)[1]===38);
 check(r.hits.filter(h=>h[0]===near).length===1&&r.hits.find(h=>h[0]===near)[1]<38);
 check(r.blasts.length===1&&r.blasts[0][3]===8);
}
console.log('Tank shells and recon:',count,'assertions passed.');
