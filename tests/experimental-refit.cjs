// node tests/experimental-refit.cjs — command-deck source with a minimal DOM, not browser layout.
const fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const cut=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i+a.length);if(i<0||j<0)throw Error(a);return source.slice(i,j)};
const line=p=>{const l=source.split('\n').find(l=>l.startsWith(p));if(!l)throw Error(p);return l};
const program=[cut('const EXP={','const baseGet=getWeapon;'),cut(' const make=(tag',' const screen=()=>'),cut(' function shell(',' function hangar(){'),cut(' function refit(){',' const oldMenu=menu;')].join('\n');
const checks=new Function(program+String.raw`
let n=0;const ok=(v,m)=>{n++;if(!v)throw Error(m)};
class Node{
 constructor(tag,cls='',text=''){this.tagName=tag.toUpperCase();this.className=cls;this.textContent=text;this.children=[];this.dataset={};this.attrs={};this.hidden=false;this.disabled=false;this.scrollTop=0;this.classList={contains:c=>this.className.split(' ').includes(c),add:c=>{if(!this.classList.contains(c))this.className+=' '+c}}}
 append(...nodes){for(const x of nodes){if(x.parent)x.parent.children=x.parent.children.filter(y=>y!==x);x.parent=this;this.children.push(x)}}
 replaceChildren(...nodes){this.children=[];this.append(...nodes)}
 prepend(x){this.append(x);this.children.unshift(this.children.pop())}
 setAttribute(k,v){this.attrs[k]=v}
 getAttribute(k){if(k.startsWith('data-'))return this.dataset[k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())];return this.attrs[k]}
 matches(s){if(s.includes('>'))return this.matches(s.split('>').pop())&&this.parent?.matches(s.split('>')[0]);if(s==='button:not(:disabled)')return this.tagName==='BUTTON'&&!this.disabled;const a=s.match(/^(button)?\[(data-[\w-]+)\]$/);if(a)return (!a[1]||this.tagName==='BUTTON')&&this.getAttribute(a[2])!==undefined;if(s[0]==='.')return this.classList.contains(s.slice(1));if(s[0]==='#')return this.id===s.slice(1);return this.tagName===s.toUpperCase()}
 querySelectorAll(s){return this.children.flatMap(x=>[...(x.matches(s)?[x]:[]),...x.querySelectorAll(s)])}
 querySelector(s){return this.querySelectorAll(s)[0]||null}
 closest(s){return this.matches(s)?this:this.parent?.closest(s)}
 click(){if(!this.disabled)this.onclick?.()}
 getContext(){return null} scrollIntoView(){}
}
const document={createElement:t=>new Node(t)};
let panel,state='shop',wave=2,scrap=99,objectiveRewards=0,p,refitWave=-1,refitView='overview',weaponFocus=null,weaponMode='overview',chassisFocus=null,supportFocus=null,views,action,sourceButtons,redraws=0;
const ids=[...new Set(Object.values(EXP).map(x=>x[2]))],WEAPONS=Object.fromEntries(ids.map(id=>[id,{name:id}]));
const SPECIAL_WAVES={},FIELD_REROLL_MAX=2,rank=()=>0,fieldAllowance=()=>'',fieldRerollCount=()=>0,fieldRerollCost=()=>25,repairCost=()=>25,fieldInstalled=()=>'',drawMount=()=>{},screen=()=>{};

const tile=(id,attr,disabled=false)=>{const card=new Node('div','tile'),b=new Node('button','','install');b.dataset[attr]=id;b.disabled=disabled;card.append(new Node('h3','','choice'),b);return {card,b}};
let installs=0,rerolls=0;
function quickTile(disabled=false){
 const row=new Node('div','field-card'),copy=new Node('div','field-card-copy'),b=new Node('button','','Included');
 copy.append(new Node('div','field-grade','Standard · 0 → 1 units'),new Node('b','','Damage'),new Node('p','','+10% base damage'));
 b.disabled=disabled;b.dataset.mod='offer';b.onclick=()=>{installs++;fixture();refit()};row.append(copy,b);return row;
}
function fixture(){
 panel=new Node('div');sourceButtons={};const parts=Array.from({length:5},()=>new Node('div','section')),footer=new Node('div','footer');
 for(const id of ids){parts[0].append(tile(id,'weapon').card);if(p.weapons.some(w=>w.id===id)){const g=new Node('div','modgroup');g.dataset.fieldWeapon=id;g.append(quickTile(false),quickTile(true));const reroll=new Node('button','','Reroll');reroll.dataset.reroll=id;reroll.onclick=()=>{rerolls++;fixture();refit()};g.append(reroll);parts[1].append(g)}}
 const co=new Node('div','chassis-offers');co.append(quickTile(false));parts[2].append(co,new Node('div','chassis-installed'));
 parts[3].append(tile('aux','aux').card);
 for(const w of p.weapons)for(const id of specializationOffers(w)){const key=w.id+':'+id,{card,b}=tile(key,'experiment',objectiveRewards<1);b.onclick=()=>{if(installSpecialization(w,id,wave)){redraws++;fixture();refit()}};sourceButtons[key]=b;parts[4].append(card)}
 for(const id of ['repair','next']){const b=new Node('button');b.id=id;footer.append(b)}panel.append(...parts,footer);
}
function launch(weapons,credits){p={m:{name:'test'},weapons,hp:100,maxhp:100,power:1};objectiveRewards=credits;refitWave=-1;fixture();refit()}

const view=id=>panel.querySelector('#cd-view-'+id),nav=()=>panel.querySelector('.cd-nav').children;
const tab=id=>nav().find(b=>b.getAttribute('aria-controls')==='cd-view-'+id);
const active=id=>!view(id).hidden;
const board=()=>view('overview').querySelectorAll('.cd-offer-system');
for(const wid of ids){
 const w={id:wid,lv:1};launch([w],0);
 ok(nav().length===3&&tab('overview').textContent==='Upgrades','three primary tabs');
 ok(active('overview')&&board().length===2,'weapon plus chassis default');
 ok(!tab('experimental').classList.contains('cd-exp-ready'),'zero credit quiet');
 tab('experimental').click();ok(active('experimental'),'experimental one tap');
 ok(view('experimental').querySelectorAll('[data-experiment]').length===2,'two previews');
 ok(view('experimental').querySelectorAll('[data-experiment]').every(b=>b.disabled),'zero credit blocked');
 launch([w],2);ok(tab('experimental').classList.contains('cd-exp-ready')&&tab('experimental').textContent.includes('1 ready'),'ready highlight');
 tab('experimental').click();const pair=specializationOffers(w),b=sourceButtons[wid+':'+pair[0]],cash=scrap;
 ok(view('experimental').querySelectorAll('[data-experiment]').includes(b),'original action moved');
 b.click();ok(w.experimental===pair[0]&&objectiveRewards===1&&scrap===cash,'one credit, no scrap');
 ok(active('experimental')&&!tab('experimental').classList.contains('cd-exp-ready'),'stays on tab; no eligible highlight');
 ok(view('experimental').querySelectorAll('[data-experiment]').length===0,'cannot buy twice');
 ok(view('experimental').querySelector('.cd-special-installed').textContent.includes('Installed'),'installed shown');
}
const a={id:ids[0],lv:1},b={id:ids[1],lv:2},c={id:ids[2],lv:3};launch([a,b,c],2);
ok(board().length===4&&view('overview').querySelectorAll('.cd-quick-offer').length===7,'combined offers');
ok(view('overview').querySelectorAll('.cd-refit-disclosure').length===5,'history and rules collapsed');
ok(tab('experimental').textContent.includes('2 ready'),'ready bounded by credits');
const rows=board()[0].querySelectorAll('.cd-quick-offer'),before=installs;
ok(rows[0].querySelector('b').textContent==='Damage'&&rows[0].querySelector('span').textContent==='+10% base damage','effect preserved');
ok(rows[1].querySelector('button').disabled,'disabled offer');
rows[1].querySelector('button').click();ok(installs===before,'disabled inert');
rows[0].querySelector('button').click();ok(installs===before+1&&active('overview'),'original install once');
board()[0].querySelector('[data-reroll]').click();ok(rerolls===1&&active('overview'),'direct reroll');
ok(view('overview').querySelectorAll('[data-experiment]').length===0,'no redundant experimental actions');
tab('experimental').click();ok(view('experimental').querySelectorAll('.cd-experiment-pane').length===3,'all mounts together');
sourceButtons[b.id+':'+specializationOffers(b)[0]].click();ok(b.experimental&&!a.experimental&&!c.experimental&&objectiveRewards===1,'target only');
ok(tab('experimental').textContent.includes('1 ready')&&active('experimental'),'updates count');
sourceButtons[a.id+':'+specializationOffers(a)[0]].click();ok(objectiveRewards===0&&!tab('experimental').classList.contains('cd-exp-ready'),'credit exhausted quiet');
tab('loadout').click();ok(active('loadout')&&view('loadout').querySelectorAll('[data-cd-item]').length===ids.length+1,'weapon and auxiliary same browser');
const aux=view('loadout').querySelectorAll('[data-cd-item]').find(x=>x.dataset.cdItem==='aux:aux');aux.click();ok(view('loadout').querySelector('[data-aux]')&&!view('loadout').querySelector('[data-aux]').closest('.tile').hidden,'aux accessible');
ok(panel.querySelectorAll('.cd-weapon-tabs').length===0,'no nested tabs');
wave++;fixture();refit();ok(active('overview'),'new wave resets to upgrades');
return n;
`)();
console.log('Experimental refit:',checks,'assertions passed');
