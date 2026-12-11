// Source-isolated pause/debrief regression. Run: node tests/pause-debrief.cjs
const fs=require('node:fs'),path=require('node:path');
const s=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const start=s.indexOf(' function opSummary108('),end=s.indexOf('\n})();',start);
if(start<0||end<0)throw Error('Missing operation deck');
const code=s.slice(start,end);
const fixture=`
let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++};
function node(tag,cls='',text=''){return {tag,cls,textContent:text,children:[],classList:{add(){}},append(...items){for(const item of items){if(item.parent)item.parent.children=item.parent.children.filter(x=>x!==item);item.parent=this;this.children.push(item)}},querySelectorAll(t){return this.children.flatMap(x=>[...(x.tag===t?[x]:[]),...x.querySelectorAll(t)])}}}
const make=node,label=t=>node('div','',t),walk=x=>[x.textContent,...x.children.flatMap(walk)],has=(x,t)=>walk(x).includes(t);
const panel=node('div');panel.replaceChildren=function(...a){this.children=[];this.append(...a)};panel.querySelector=()=>footer;
let footer,ids={pause:node('button')},state='play',ended=0,resumed=0,exported=0,backed=0,confirmed=false;
const p={m:{name:'WRAITH'},hp:61.2,maxhp:100,weapons:[{id:'gun',lv:3,experimental:'e'}],aux:'a'};
const WEAPONS={gun:{name:'Gun'}},EXP={e:['Rapid']},AUX={a:['Aux']},MAPS={forest:{name:'Forest'},city:{name:'City'}};
const route=['forest','city'],sector=1,wave=5,MAX_WAVE=12,scrap=90,objectiveRewards=2,elapsed=125,auto=true,cleared=4,kills=20,routed96=3,earned=6,destruction=9,runCrushed=4;
let sandbox101=null;const runReport87={waves:[{wave:4,map:'forest',clear:{},objective:{phase:'complete'},damageTaken:21.4,salvageCollected:50,repairSpend:8},{wave:5,map:'city',clear:null,objective:{phase:'expired'},damageTaken:12.4,salvageCollected:15}]};
const $=id=>ids[id],screen=()=>{},confirm=()=>confirmed,exportRunReport87=()=>exported++;
let finish=win=>{ended++;state='end';footer=node('div');ids.return=node('button');ids.return.onclick=()=>backed++;const b=node('button');b.onclick=exportRunReport87;footer.append(ids.return,b);panel.replaceChildren(footer)};
let pause=()=>{if(state==='pause'){state='play';return}if(state!=='play')return;state='pause';ids.resume=node('button');ids.resume.onclick=()=>{resumed++;state='play'};ids.abort=node('button');ids.abort.onclick=()=>finish(false);ids.performanceControls=node('div','','graphics');panel.replaceChildren(ids.resume,ids.abort,ids.performanceControls)};
`;
const check=`
const before=JSON.stringify(runReport87),summary=opSummary108(runReport87);
ok(summary.completed===1&&summary.expired===1,'objective totals');ok(Math.round(summary.damage)===34&&summary.collected===65&&summary.repair===8,'telemetry totals');ok(summary.rows[0].cleared&&!summary.rows[1].cleared,'wave clear status');ok(opSummary108(null).rows.length===0,'empty report');
for(let i=0;i<20;i++){pause();ok(state==='pause'&&has(panel,'WRAITH paused'),'pause');ok(has(panel,'62 / 100')&&has(panel,'Gun · LV 3 · Rapid')&&has(panel,'graphics'),'pause content');ok(ids.resume.parent.children.includes(ids.abort),'action group');ids.abort.onclick();ok(state==='pause'&&ended===0,'cancel abort');if(i%2)pause();else ids.resume.onclick();ok(state==='play','resume')}
pause();confirmed=true;ids.abort.onclick();ok(state==='end'&&ended===1&&has(panel,'Operation ended'),'confirmed end');ok(has(panel,'Wave 4 · Forest · Cleared · 21 damage · 50 salvage · Objective: completed'),'wave breakdown');ok(has(panel,'Wave 5 · City · Not cleared · 12 damage · 15 salvage · Objective: expired'),'unfinished wave');panel.querySelectorAll('button').find(b=>b.textContent==='Export report (JSON)').onclick();ids.return.onclick();ok(exported===1&&backed===1,'existing callbacks');finish(false);ok(ended===1,'duplicate finish blocked');
state='play';finish(false);ok(has(panel,'Mech destroyed'),'loss');state='play';sandbox101={seed:1};finish(true);ok(has(panel,'Sector secured')&&has(panel,'SANDBOX DEBRIEF')&&has(panel,'Simulated cores'),'sandbox win');ok(JSON.stringify(runReport87)===before,'report unchanged');return n;
`;
console.log('Pause / debrief:',new Function(fixture+code+check)(),'assertions passed');
