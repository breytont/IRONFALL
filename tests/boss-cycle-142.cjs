// Source-isolated state machine regression. Real collision/rendering require browser checks.
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const source=html.slice(html.indexOf('// Phase 3.6a: Colossus'),html.indexOf('function enemyMechMounts(unit'));
assert.ok(source.includes('bossFire142'));
let checks=0;const check=(q,m)=>{checks++;assert.ok(q,m)};
new Function('check',source+`
let proving112=true,elapsed=0,wave=1,bullets=[],fx=[],p={x:300,y:0},clear=true;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),vehicleAimReady98=()=>true,infTacLOS=()=>clear,PENETRATION={boss:.65};
const enemyMechMounts=(e,target)=>[-1,1].map(y=>({x:e.x,y:e.y+y*30,aim:Math.atan2(target.y-e.y-y*30,target.x-e.x),weapon:'heavy'}));
const muzzlePoint=q=>({x:q.x,y:q.y});const launchTankShell110=(o,a,damage,uid)=>{const b={...o,a,damage,uid,speed:370};bullets.push(b);return b};
for(const hz of [30,60,120]){
 elapsed=0;bullets=[];let e={id:'boss',x:0,y:0,a:0,hp:1650,maxhp:1650,cd:0,uid:1};p={x:300,y:0};
 check(bossTrial142(e),'trial');proving112=false;check(!bossTrial142(e),'campaign');proving112=true;check(!bossTrial142({id:'mech'}),'ordinary mech');
 clear=false;bossFire142(e,1/hz);check(e.boss142.mode==='idle','cover gates start');clear=true;
 bossFire142(e,1/hz);check(e.boss142.lock.kind==='siege','first siege');p.y=200;
 for(let i=0;i<Math.ceil(1.15*hz)-1;i++){elapsed+=1/hz;bossFire142(e,1/hz)}
 check(bullets.length===0,'no early fire');elapsed=1.15;bossFire142(e,1/hz);
 check(bullets.length===1&&bullets[0].kind==='boss','one siege shell');check(bullets[0].a<.2,'fixed aim');check(Math.abs(bullets[0].life*bullets[0].speed-390)<.001,'range matches warning');check(e.boss142.mode==='recover','recovery');
 elapsed=2.60;bossFire142(e,1/hz);check(bullets.length===1,'recovery holds');
 elapsed=2.65;p.y=0;bossFire142(e,1/hz);check(e.boss142.lock.kind==='suppress','next pattern');
 elapsed=3.38;bossFire142(e,1/hz);check(bullets.length===7,'two three-round spreads');check(e.boss142.side===1,'alternate siege sides only');
 check(bossPattern142(2,800,1650)==='siege'&&bossPattern142(3,800,1650)==='siege','second stage');
 elapsed=5;bossFire142(e,1/hz);check(e.boss142.mode==='windup'&&e.boss142.lock.side===1,'other barrel');bossRecover142(e.boss142,elapsed,false);check(!e.boss142.lock,'cancel lock');
 elapsed=8;e.hp=800;bossFire142(e,1/hz);elapsed=9.16;bossFire142(e,1/hz);check(e.boss142.next<10.66,'damaged shorter recovery');
}
`)(check);
console.log('Boss cycle: '+checks+' assertions passed');
