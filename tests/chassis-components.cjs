// Run node tests/chassis-components.cjs. Source-isolated, no real browser.
const fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const line=p=>src.split('\n').find(l=>l.startsWith(p));
const cut=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)+a.length));
const program=[line('const MECHS='),line('MECHS.push('),line('const WEAPONS='),line('const MAX_WAVE='),cut('// Phase 2: individual','function nearest(q')].join('\n');
const result=new Function(program+`
let p,wave=1,scrap=100000,state='shop',seed=1,checks=0;
const rank=()=>0,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const ok=(b,m)=>{checks++;if(!b)throw Error(m)};
const make=m=>({m,hp:m.hp-20,maxhp:m.hp,armor:m.armor,speed:m.speed,power:m.damage,magnet:90,up:{hull:0,armor:0,engine:0,power:0,magnet:0},weapons:[{id:m.starter,lv:1}]});
for(const m of MECHS){
 p=make(m);wave=1;scrap=100000;state='shop';
 ok(Object.hasOwn(CHASSIS_WEIGHTS,m.id),'weights for each chassis');
 const original=chassisOffers(rng),weapon=fieldOffers(p.weapons[0],rng);ok(original.length===3&&new Set(original.map(o=>o.id)).size===3,'three distinct');
 ok(chassisOffers(rng)===original,'stable redraw');state='route';ok(!installChassisComponent(original[0].token,rng)&&chassisOffers(rng)===original,'route stable');state='shop';
 const cost=chassisCost(original[0].id);scrap=cost-1;ok(!installChassisComponent(original[0].token,rng)&&chassisCount()===0,'unaffordable');scrap=100000;
 ok(installChassisComponent(original[0].token,rng)&&scrap===100000-cost,'exact price');
 ok(!installChassisComponent(original[0].token,rng)&&fieldCount()===0&&fieldOffers(p.weapons[0],rng)===weapon,'stale and free weapon preserved');
 const before=chassisOffers(rng);ok(rerollChassisOffers(before[0].token,rng)&&fieldRerollCount()===1&&chassisOffers(rng)!==before,'reroll refresh');
 ok(rerollFieldOffers(p.weapons[0],weapon[0].token,rng)&&fieldRerollCount()===2&&!rerollChassisOffers(chassisOffers(rng)[0].token,rng),'shared reroll cap');
 let i=0;while(chassisOffers(rng).length&&i++<60){const o=chassisOffers(rng)[0],price=chassisCost(o.id);scrap=price;ok(installChassisComponent(o.token,rng)&&scrap===0,'affordable install beyond three');ok(chassisRank(o.id)<=MAX_UP,'rank cap')}
 ok(Object.keys(UPGRADES).every(id=>chassisRank(id)===MAX_UP),'all attributes cap');
 ok(Math.abs(p.maxhp-m.hp-Math.round(m.hp*.8))<1e-7&&Math.abs(p.hp-p.maxhp+20)<1e-7,'hull rounding and missing HP');
 ok(Math.abs(p.armor-m.armor-50)<1e-7&&Math.abs(p.speed-m.speed*1.4)<1e-7&&Math.abs(p.power-m.damage*1.5)<1e-7&&p.magnet===290,'base additive stats');
 ok(!installChassisComponent('bad',rng)&&!chassisOffers(rng).length,'fully capped');wave++;ok(chassisCount()===0&&fieldRerollCount()===0,'refit resets');
}
return checks;
`)();console.log(result+' chassis component assertions passed');
