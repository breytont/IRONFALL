// Source-isolated transfer flow regression. Run: node tests/route-briefing.cjs
const fs=require('node:fs'),path=require('node:path');
function checks(s){
 const extract=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
 const maps=extract("const MAPS=","let startMap=");
 const code=extract("function sectorRecovery107()","// v0.11.47:");
 const begin=s.split("\n").find(l=>l.startsWith("function beginWave(){"));
 if(!begin.includes("scrap+=sectorRecovery107()"))throw Error("recovery not shared");
 return new Function(maps+code+`
 let state='shop',wave=4,route=['forest','city','industrial'],routeChoice=null,scrap=123,drops=[],objectiveRewards=2,rankValue=0,launches=0,checks=0;
 const p={m:{name:'WRAITH'},hp:72,maxhp:105,weapons:[{id:'machine'}]};
 const sectorFor=n=>Math.min(2,Math.floor(Math.max(0,n-1)/4)),rank=k=>rankValue;
 const ok=(v,msg)=>{if(!v)throw Error(msg);checks++};
 const setState=x=>state=x,shop=()=>state='shop',applyMap=(i,id)=>route[i]=id;
 const beginWave=()=>{scrap+=sectorRecovery107();drops=[];wave++;launches++;state='play'};
 const node=(id)=>({dataset:{route:id},disabled:false,textContent:'',attrs:{},setAttribute(k,v){this.attrs[k]=v},classList:{toggle(){}}});
 let rows=[],nodes={};const panel={set innerHTML(s){this.html=s;rows=[...s.matchAll(/data-route="([^"]+)"/g)].map(m=>node(m[1]));nodes=Object.fromEntries(['backRefit','route107-deploy','route107-summary'].map(id=>[id,node(id)]))},querySelectorAll(){return rows}};
 const $=id=>nodes[id];
 for(const n of [4,8])for(const r of [0,1,3,5,10])for(const values of [[],[1],[23,8],[101,17,5]])for(const opt of ROUTES[sectorFor(n+1)]){
  state='shop';wave=n;routeChoice=null;scrap=123;rankValue=r;drops=values.map(value=>({value}));launches=0;
  const old=JSON.stringify(route), field=values.reduce((a,b)=>a+b,0),expected=Math.floor(field*(.30+.05*r)),total=123+expected+MAPS[opt].reward;
  routeMenu();ok(state==='route','route state');ok($('route107-deploy').disabled,'requires selection');ok(panel.html.includes('+'+expected+' of '+field+' scrap'),'actual recovery');ok(rows.length===2,'two choices');
  ok(!routeTransfer107(opt,n),'unselected blocked');ok(!routeTransfer107('forest',n),'invalid blocked');
  rows.find(x=>x.dataset.route===opt).onclick();ok(!$('route107-deploy').disabled,'enabled');ok($('route107-summary').textContent.includes(String(total)),'total preview');
  ok(rows.filter(x=>x.attrs['aria-pressed']==='true').length===1,'single selection');ok(JSON.stringify(route)===old&&scrap===123&&drops.length===values.length&&launches===0,'preview pure');
  $('backRefit').onclick();ok(state==='shop'&&scrap===123,'back pure');ok(!routeTransfer107(opt,n),'shop stale blocked');
  routeMenu();ok(!$('route107-deploy').disabled&&routeChoice===opt,'selection retained');ok(!routeTransfer107(opt,n-4),'stale wave blocked');
  const fn=$('route107-deploy').onclick;fn();ok(state==='play'&&wave===n+1&&launches===1,'one launch');ok(scrap===total&&drops.length===0,'correct arrival');ok(route[sectorFor(n+1)]===opt&&routeChoice===null,'committed');fn();ok(launches===1&&scrap===total,'duplicate blocked');
 }
 state='shop';wave=3;routeMenu();ok(state==='shop','non-transfer blocked');
 return checks;`)();
}
console.log('Route briefing:',checks(fs.readFileSync(path.join(__dirname,'../index.html'),'utf8')),'assertions passed');
