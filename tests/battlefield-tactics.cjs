// Run: node tests/battlefield-tactics.cjs. Extract production composition/selection helpers.
const fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const slice=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);if(i<0||j<i)throw Error(a);return html.slice(i,j)};
const source=['const completedSites=[];',html.split('\n').find(l=>l.startsWith('function objectiveSiteAvailable(')),slice('function smoothRoadPoints(','let battlefieldDistricts='),slice('function preferredBattlefieldSite(','function objectiveSite('),slice('function ingressPorts(','function ingressGeometry(')].join('\n');
const cases=`
let checks=0,worlds=0,sites=0;const ok=(v,m)=>{checks++;if(!v)throw Error(m)};
const maps=['forest','desert','city','coast','industrial','fort'],counts={},initial={};
for(const [index,map] of maps.entries())for(let seed=1;seed<=40;seed++){
 let n=seed;const rng=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
 const world=composeBattlefield(map,Math.floor(index/2),2400,1800,battlefieldRoadPlan(map,2400,1800),rng);worlds++;
 ok(world.sites.length>=1,map+' no pocket');ok(world.sites.length<=6,map+' too many pockets');
 counts[map]=world.sites.length;sites+=world.sites.length;
 initial[map]=world.sites.filter(q=>Math.hypot(q.x-1200,q.y-900)>=300&&Math.hypot(q.x-1200,q.y-900)<=730).length;
 for(const q of world.sites){
  ok(q.x>=85&&q.x<=(map==='coast'?2216:2400)-85&&q.y>=85&&q.y<=1715,'bounds');
  ok(!world.props.some(o=>!o.dead&&Math.hypot(q.x-o.x,q.y-o.y)<q.radius+o.r),'site blocked');
  ok(world.roads.some(r=>r.type==='tactical'&&roadDistance(q.x,q.y,r)<1),'site connected to lane');
 }
 for(const road of world.roads.filter(r=>r.type==='tactical'))for(const o of world.props)ok(roadDistance(o.x,o.y,road)>=road.width/2+o.r+5-1e-6,'lane blocked');
 const ports=ingressPorts(world.roads,2400,1800,map);
 ok(ports.length>=4,'entry availability');
 ok(ports.every(p=>map!=='coast'||p.nx!==-1),'no sea entry');
}
const p={x:1000,y:800},ports=[{x:0,y:800,width:84},{x:2000,y:800,width:110}];
const history={last:null,counts:new Map()},a=selectIngressPort(ports,p,()=>0,{id:'boss'},history);
ok(a===ports[1],'heavy favors wide road');recordIngressPort(history,a);
const b=selectIngressPort(ports,p,()=>0,{id:'inf'},history);ok(b===ports[0],'alternate direction');recordIngressPort(history,b);
ok(history.counts.size===2,'tracks use');
const q=[{x:500,y:0,kind:'hold'},{x:0,y:500,kind:'supply'}],origin={x:0,y:0};
ok(preferredBattlefieldSite(q,()=>true,origin,'hold').x===500,'role preference');
ok(preferredBattlefieldSite(q,()=>true,origin,'hold',q[0]).y===500,'repeat penalty');
ok(preferredBattlefieldSite(q,()=>true,origin,'hold',null,q[0]).y===500,'reroute avoids old site');
ok(preferredBattlefieldSite(q,()=>false,origin,'hold')===null,'blocked fallback');
const delivery={x:1400,y:200,kind:'supply'};
ok(farDeliverySite(origin,origin,[],'forest',2400,1800,[delivery]).x===1400,'prefers distant delivery');
ok(farDeliverySite(origin,origin,[{...delivery,r:100}],'forest',2400,1800,[delivery]).x!==1400,'blocked delivery falls back');
return {checks,worlds,sites,counts,initial};`;
console.log(JSON.stringify(new Function('const W=2400,H=1800;'+source+'\n'+cases)()));
