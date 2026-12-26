// Run: node tests/field-refit.cjs. Source-isolated rerolls and scrap scenarios, not live combat.
const fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),lines=source.split('\n');
const line=p=>{const s=lines.find(l=>l.startsWith(p));if(!s)throw Error(p);return s};
const cut=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i+a.length);if(i<0||j<0)throw Error(a);return source.slice(i,j)};
const program=[line('const WEAPONS='),line('const ENEMIES='),'const PENETRATION={};',cut('Object.assign(ENEMIES,{','const isInf='),cut('// Phase 2: individual','function nearest(q'),cut('// Phase 5: objective-funded','const baseGet=getWeapon;'),line('function shuffle('),line('function wavePlan(n)'),line('function randomizeSpecials('),line('const basePlan=wavePlan;'),line('const plan08=wavePlan;'),cut('function legacySpawnDelay(','const ungroupedWavePlan=wavePlan;')].join('\n');
const result=new Function('Math',program+`
let checks=0,seed=7,discount=0,wave=1,state='shop',scrap=5000,p={power:1,weapons:[]},route=['city','city','city'],sector=0;
const rank=id=>id==='discount'?discount:0,MAX_WEAPON=16,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),SPECIAL_WAVES={};
const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},rand=(a,b)=>a+rng()*(b-a);
Math.random=rng;
const ok=(v,m)=>{checks++;if(!v)throw Error(m)},sig=JSON.stringify;
let w={id:'machine',lv:1},other={id:'rocket',lv:1};p.weapons=[w,other];
let a=fieldOffers(w,rng),b=fieldOffers(other,rng),s=scrap;
ok(fieldCost(w,'damage')===0&&fieldRerollCost()===25,'initial prices');
ok(!rerollFieldOffers(w,b[0].token,rng),'cross-mount token rejected');
ok(!rerollFieldOffers({...w},a[0].token,rng),'unmounted rejected');
state='route';ok(!rerollFieldOffers(w,a[0].token,rng),'route blocked');state='shop';
scrap=24;ok(!rerollFieldOffers(w,a[0].token,rng)&&fieldRerollCount()===0&&sig(fieldOffers(w,rng))===sig(a),'unaffordable no mutation');scrap=s;
ok(rerollFieldOffers(w,a[0].token,rng)&&scrap===s-25&&fieldRerollCount()===1&&fieldCount()===0,'first reroll paid, allowance retained');
ok(sig(fieldOffers(other,rng))===sig(b),'other mount unchanged');
ok(!rerollFieldOffers(w,a[0].token,rng)&&!installComponent(w,a[0].token,rng),'stale tokens blocked');
let fresh=fieldOffers(w,rng);ok(fresh[0].token!==a[0].token,'new tokens');
state='route';ok(sig(fieldOffers(w,rng))===sig(fresh)&&fieldRerollCount()===1,'route stability');state='shop';
p.weapons=[other];w={id:'machine',lv:1};p.weapons.push(w);
ok(sig(fieldOffers(w,rng))===sig(fresh)&&fieldRerollCount()===1,'repurchase stability');
ok(fieldRerollCost()===45,'second costs more');
ok(rerollFieldOffers(other,b[0].token,rng)&&scrap===s-70&&fieldRerollCount()===2,'second reroll shared');
ok(!rerollFieldOffers(w,fresh[0].token,rng),'third blocked');
ok(installComponent(w,fresh[0].token,rng)&&scrap===s-70,'included install after rerolls');
ok(fieldInstalled(w).includes('Installation history')&&fieldInstalled(w).includes('units'),'installed overview');
ok(fieldCost(other,'damage')===60,'first paid stock');
ok(installComponent(other,fieldOffers(other,rng)[0].token,rng),'paid install');
ok(fieldCost({id:'machine',lv:1},'damage')===75,'second paid premium');
ok(installComponent(w,fieldOffers(w,rng)[0].token,rng),'third install');
ok(fieldCost({id:'machine',lv:1},'damage')===90,'third paid premium');
let fourth=fieldOffers(w,rng)[0],fourthPrice=fieldCost(w,fourth.id);scrap=fourthPrice-1;
ok(!installComponent(w,fourth.token,rng)&&fieldCount()===3&&scrap===fourthPrice-1,'fourth unaffordable');
scrap=fourthPrice;ok(installComponent(w,fourth.token,rng)&&fieldCount()===4&&scrap===0,'fourth exact funds');
ok(!installComponent(w,fourth.token,rng),'fourth stale');
scrap=5000;ok(!componentTile(w,fieldOffers(w,rng)[0]).includes('disabled'),'fifth UI available');
wave++;ok(fieldCount()===0&&fieldRerollCount()===0&&fieldRerollCost()===28,'new wave resets');
w.lv=16;ok(rerollFieldOffers(w,fieldOffers(w,rng)[0].token,rng),'high-level reroll');w.lv=2;
let old=fieldOffers(w,rng)[0];ok(installComponent(w,old.token,rng),'fresh wave free');ok(!rerollFieldOffers(w,old.token,rng),'install invalidates reroll');
discount=4;ok(fieldCost({id:'rocket',lv:1},'damage')===54&&fieldRerollCost()===38,'research discount');
discount=0;
p={power:1,weapons:[{id:'rocket',lv:1}]};wave=1;w=p.weapons[0];scrap=100000;
for(let n=0;n<40;n++){
 const o=fieldOffers(w,rng)[0],cost=fieldCost(w,o.id),before=scrap;
 ok(installComponent(w,o.token,rng)&&scrap===before-cost&&fieldCount()===n+1,'same-wave installation '+n);
 if(n===3){const next=fieldOffers(w,rng)[0];ok(rerollFieldOffers(w,next.token,rng),'reroll after fourth install');}
}
ok(w.lv===41&&fieldOffers(w,rng).length===3&&!installComponent(w,'',rng)&&!rerollFieldOffers(w,'',rng),'high rank offers and token checks');
const scenarios={};
for(const rate of [.3,.65,1]){
 const summary={minPaid:Infinity,maxPaid:0,minEnd:Infinity,maxEnd:0};
 for(let run=0;run<30;run++){
  p={power:1,weapons:[{id:'cannon',lv:1}]};scrap=30;let paid=0;randomizeSpecials();
  for(wave=1;wave<=11;wave++){
   sector=Math.floor((wave-1)/4);
   const special=SPECIAL_WAVES[wave]?.name||'',raw=addMortarContacts(addRadioContacts(wavePlan(wave),wave),wave,special);
   // Conservative infantry base value; APC passengers excluded (variable in combat).
   const potential=raw.reduce((n,g)=>n+(ENEMIES[g.id]?.scrap||5)*g.size,0);
   scrap+=18+wave*5+(SPECIAL_WAVES[wave]?.bonus||0)+Math.floor(potential*rate);
   // Reserve repairs, prioritize up to two additional weapons and a few chassis purchases.
   scrap-=Math.min(scrap,25*(wave>=5?2:1));
   if(p.weapons.length<3&&scrap>=85){scrap-=85;p.weapons.push({id:p.weapons.length===1?'rocket':'machine',lv:1})}
   const chassisCost=Math.round(45*(1+Math.min(4,Math.floor((wave-1)/2))*.65));
   if(wave%2===1&&scrap>=chassisCost)scrap-=chassisCost;
   for(let n=0;n<1000;n++){
    const mount=p.weapons.slice().sort((a,b)=>a.lv-b.lv).find(w=>fieldOffers(w,rng).length);
    if(!mount)break;const offer=fieldOffers(mount,rng)[0],price=fieldCost(mount,offer.id);
    if(!installComponent(mount,offer.token,rng))break;
    if(price)paid++;
   }
   ok(scrap>=0,'no negative budget');ok(fieldCount()>=0&&fieldCount()<=1000,'free choice accessible');
  }
  summary.minPaid=Math.min(summary.minPaid,paid);summary.maxPaid=Math.max(summary.maxPaid,paid);summary.minEnd=Math.min(summary.minEnd,scrap);summary.maxEnd=Math.max(summary.maxEnd,scrap);
 }
 scenarios[rate]=summary;
}
return {checks,scenarios};
`)(Object.create(Math));
const ui=source+fs.readFileSync(path.join(__dirname,'../styles/game.css'),'utf8');
for(const text of ['data-reroll','field-offers','field-installed','min-height:44px',"Installed stats & history","'Upgrades',overviewDeck"])if(!ui.includes(text))throw Error('UI missing '+text);
console.log('Field refit:',JSON.stringify(result));
