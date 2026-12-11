// node tests/hangar-deployment.cjs — source-isolated command-deck DOM checks (not browser layout).
const fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const cut=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i+a.length);if(i<0||j<0)throw Error(a);return source.slice(i,j)};
const program=[cut(' const make=(tag',' const screen=()=>'),cut(' function label(t)',' function scrollState()'),cut(' function shell(',' function refit(){')].join('\n');
const assertions=new Function(program+String.raw`
let n=0;const ok=(v,m)=>{n++;if(!v)throw Error(m)};
class Node{
 constructor(tag,cls='',text=''){this.tagName=tag.toUpperCase();this.className=cls;this.textContent=text;this.children=[];this.dataset={};this.attrs={};this.hidden=false;this.disabled=false;this.scrollTop=0;this.style={setProperty(){}};this.classList={contains:c=>this.className.split(' ').includes(c),add:c=>{if(!this.classList.contains(c))this.className+=' '+c},remove:c=>{this.className=this.className.split(' ').filter(x=>x!==c).join(' ')},toggle:(c,v)=>{const x=v===undefined?!this.classList.contains(c):v;if(x)this.classList.add(c);else this.classList.remove(c);return x}}}
 append(...nodes){for(const x of nodes){if(x.parent)x.parent.children=x.parent.children.filter(y=>y!==x);x.parent=this;this.children.push(x)}}
 replaceChildren(...nodes){for(const x of this.children)x.parent=null;this.children=[];this.textContent='';this.append(...nodes)}
 setAttribute(k,v){this.attrs[k]=v}removeAttribute(k){delete this.attrs[k]}
 getAttribute(k){if(k.startsWith('data-'))return this.dataset[k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())];return this.attrs[k]}
 matches(s){const a=s.match(/^(button)?\[(data-[\w-]+)\]$/);if(a)return (!a[1]||this.tagName==='BUTTON')&&this.getAttribute(a[2])!==undefined;if(s[0]==='.')return this.classList.contains(s.slice(1));if(s[0]==='#')return this.id===s.slice(1);return this.tagName===s.toUpperCase()}
 querySelectorAll(s){return this.children.flatMap(x=>[...(x.matches(s)?[x]:[]),...x.querySelectorAll(s)])}
 querySelector(s){return this.querySelectorAll(s)[0]||null}
 closest(s){return this.matches(s)?this:this.parent?.closest(s)}
 click(){if(!this.disabled&&!this.hidden)this.onclick?.()}
}
const document={createElement:t=>new Node(t)};
const MECHS=[{id:'scout',name:'WRAITH',role:'Light',hp:100,armor:0,speed:250,damage:1.05,starter:'machine',slots:3,desc:'Fast'},{id:'assault',name:'VANGUARD',role:'Medium',hp:155,armor:12,speed:200,damage:1,starter:'cannon',slots:3,desc:'Balanced'},{id:'marksman',name:'LONGBOW',role:'Light',hp:115,armor:6,speed:225,damage:1.10,starter:'missile',slots:3,desc:'Range',unlock:'marksman'}];
const MAPS={forest:{name:'Forest',brief:'Cover',reward:0},desert:{name:'Desert',brief:'Sparse cover',reward:35},city:{name:'City',brief:'Urban',reward:0},fort:{name:'Fortress',brief:'Heavy defenses',reward:100}};
const WEAPONS={machine:{name:'Machine gun'},cannon:{name:'Cannon'},missile:{name:'Guided missile'}};
const RESEARCH={hull:['Engineering','Hull','+5 HP',3],armor:['Engineering','Armor','+3 armor',5],engine:['Engineering','Engine','+3% speed',3],power:['Weapons','Power','+3% damage',3],scrap:['Logistics','Grant','+25 scrap',5],starting:['Weapons','Factory','+1 component',2],marksman:['Technology','Marksman','Unlock',1]};
let panel,selected='assault',startMap='forest',state='menu',hangarView='operation',hangarFocus=null,researchFocus=null,researchTab='Engineering',meta={cores:100,best:4,perks:{hull:2,armor:1,engine:2,power:1,scrap:2,starting:1}},sandbox101=null,deployments=0;
const rank=k=>meta.perks[k]||0,costResearch=()=>8,screen=()=>{},BUILD_VERSION='test';
function menu(){
 if(!MECHS.some(m=>m.id===selected&&(!m.unlock||rank(m.unlock))))selected='assault';
 panel=new Node('div');const grid=make('div','grid'),zones=make('div','section'),mapGrid=make('div','grid'),research=make('div','section'),tabs=make('div','row'),tools=make('div','hangar-tools'),footer=make('div','footer');
 for(const m of MECHS){const card=make('div','tile mech');card.dataset.mech=m.id;card.append(make('canvas'));grid.append(card)}
 for(const id of ['forest','desert']){const card=make('div','tile'),b=btn(id,()=>{startMap=id;menu()});b.dataset.startmap=id;card.append(b);mapGrid.append(card)}
 zones.append(mapGrid);
 for(const tab of ['Engineering','Weapons','Logistics','Technology']){const b=btn(tab,()=>{researchTab=tab;menu()});b.dataset.tab=tab;if(tab===researchTab)b.classList.add('active');tabs.append(b)}
 research.append(tabs);
 for(const [id,r] of Object.entries(RESEARCH))if(r[0]===researchTab){const card=make('div','tile'),b=btn('8 cores',()=>{meta.perks[id]=rank(id)+1;meta.cores-=8;menu()});b.dataset.meta=id;b.disabled=rank(id)>=r[3];card.append(make('h3','',r[1]),b);research.append(card)}
 const refund=btn('Refund',()=>{meta.perks={};menu()});refund.id='resetResearch';research.append(refund);
 const deploy=btn('Deploy',()=>deployments++);deploy.id='deploy';footer.append(deploy);
 panel.append(grid,zones,research,tools,footer);hangar();
}
const by=(key,value)=>panel.querySelectorAll('[data-'+key+']').find(b=>b.getAttribute('data-'+key)===value);
const nav=name=>panel.querySelector('.cd-nav').querySelectorAll('button').find(b=>b.textContent===name);
const deployment=()=>panel.querySelector('#deploy');
const back=()=>panel.querySelector('.cd-footer').querySelectorAll('button').find(b=>b.textContent==='Back to operation');
const status=()=>panel.querySelector('.cd-status').querySelector('strong').textContent;
const detail=id=>panel.querySelectorAll('[data-mech]').find(x=>x.dataset.mech===id);
const allText=node=>[node.textContent,...node.children.map(allText)].join(' ');
menu();ok(status()==='VANGUARD / Forest','default manifest');ok(!deployment().disabled&&!deployment().hidden,'default deploy');ok(allText(detail('assault')).includes('165'),'effective hull');ok(allText(detail('assault')).includes('Cannon'),'starter');ok(allText(detail('assault')).includes('1 factory damage component'),'factory');
by('cd-item','scout').click();ok(selected==='scout','available selection');ok(deployment().textContent==='DEPLOY WRAITH','action name');
by('cd-item','marksman').click();ok(selected==='scout','locked does not select');ok(deployment().disabled,'locked preview blocks launch');deployment().click();ok(deployments===0,'blocked action');
const before=panel;by('startmap','desert').click();ok(startMap==='desert'&&panel===before,'zone updates in place');ok(deployment().disabled,'zone change preserves preview');ok(status()==='WRAITH / Desert','actual selected pair');ok(allText(panel.querySelector('.cd-hangar-grant')).includes('115'),'actual grant');ok(allText(by('startmap','desert')).includes('+35 starting scrap'),'bonus stays visible');
detail('marksman').querySelector('.cd-hangar-unlock').click();ok(hangarView==='research'&&researchTab==='Technology'&&researchFocus==='marksman','unlock shortcut');ok(deployment().hidden&&!back().hidden,'research cannot deploy');ok(panel.querySelector('.cd-rd-board').children.length===1,'technology direct board');ok(by('meta','marksman').textContent==='Unlock · 8 cores','unlock price');ok(by('meta','marksman').closest('.tile').classList.contains('cd-rd-target'),'shortcut highlight');by('meta','marksman').click();ok(rank('marksman')===1&&meta.cores===92,'original research callback');ok(by('meta','marksman').disabled&&by('meta','marksman').textContent==='UNLOCKED','purchased technology state');back().click();ok(hangarView==='operation'&&selected==='scout','research does not auto-select');ok(deployment().disabled,'newly unlocked preview still needs selection');detail('marksman').querySelector('.cd-hangar-select').click();ok(selected==='marksman'&&!deployment().disabled,'explicit selection');deployment().click();ok(deployments===1,'original deploy callback');
nav('Settings').click();ok(deployment().hidden&&!back().hidden,'settings cannot deploy');back().click();ok(!deployment().hidden,'back restores action');nav('Research').click();panel.querySelector('#resetResearch').click();back().click();ok(selected==='assault'&&deployment().disabled,'refund falls back and blocks locked preview');by('cd-item','assault').click();ok(!deployment().disabled,'fallback explicitly confirmed');
for(const m of MECHS)for(const map of Object.values(MAPS))for(let i=0;i<4;i++){const r=()=>i,a=deploymentManifest104(m,map,r);ok(a.hp===m.hp+5*i,'hull');ok(a.armor===m.armor+3*i,'armor');ok(a.speed===m.speed*(1+.03*i),'speed');ok(a.power===m.damage*(1+.03*i),'power');ok(a.scrap===30+25*i+map.reward,'grant');ok(a.factory===i,'factory')}
sandbox101={chassis:'marksman',map:'fort',wave:9,research:'max',loadout:['machine','missile']};meta={cores:0,best:0,perks:{marksman:1}};selected='marksman';startMap='forest';hangarView='operation';hangarFocus=null;menu();ok(status()==='LONGBOW / Fortress','sandbox actual insertion');ok(!deployment().disabled,'sandbox can launch');ok(by('cd-item','scout').disabled,'sandbox fixed chassis');ok(!by('startmap','desert'),'sandbox fixed zone');ok(allText(panel.querySelector('.cd-hangar-grant')).includes('155'),'later sandbox grant uses forest');ok(allText(detail('marksman')).includes('Machine gun + Guided missile'),'sandbox actual loadout');nav('Research').click();ok(panel.querySelector('#resetResearch').disabled,'sandbox refund blocked');ok(by('meta','marksman').disabled,'sandbox research blocked');
ok(panel.querySelector('.cd-rd-board'),'sandbox board');ok(by('meta','marksman').textContent==='FIXED','sandbox fixed status');
sandbox101=null;meta={cores:3,best:4,perks:{hull:1}};selected='assault';hangarFocus=null;researchTab='Engineering';hangarView='research';menu();ok(panel.querySelector('.cd-rd-board').children.length===3,'all engineering cards shown');ok(by('meta','hull').disabled&&by('meta','hull').textContent.includes('need 5 more'),'shortfall shown');ok(allText(by('meta','hull').closest('.tile')).includes('Current: +5 starting HP · Next: +10 starting HP'),'cumulative effect');ok(panel.querySelector('#resetResearch').textContent.includes('8 cores'),'refund total');ok(researchEffect106('repair',4)==='19 scrap per repair','rounded repair price');ok(researchEffect106('recovery',4)==='50% sector salvage recovery','sector recovery');ok(researchEffect106('emergency',1)==='16% hull restored once per run','first emergency rank');ok(researchEffect106('emergency',3)==='24% hull restored once per run','max emergency rank');ok(researchEffect106('resale',0)==='40% stock weapon value recovered','base resale');ok(researchEffect106('resale',3)==='64% stock weapon value recovered','max resale');
return n;
`)();
console.log('Hangar deployment: '+assertions+' assertions passed');
