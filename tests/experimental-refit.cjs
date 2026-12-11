// node tests/experimental-refit.cjs — command-deck source with a minimal DOM, not browser layout.
const fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const cut=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i+a.length);if(i<0||j<0)throw Error(a);return source.slice(i,j)};
const line=p=>{const l=source.split('\n').find(l=>l.startsWith(p));if(!l)throw Error(p);return l};
const program=[cut('const EXP={','const baseGet=getWeapon;'),cut(' const make=(tag',' const screen=()=>'),cut(' function indexBrowser(',' function hangar(){'),cut(' function refit(){',' const oldMenu=menu;')].join('\n');
const checks=new Function(program+String.raw`
let n=0;const ok=(v,m)=>{n++;if(!v)throw Error(m)};
class Node{
 constructor(tag,cls='',text=''){this.tagName=tag.toUpperCase();this.className=cls;this.textContent=text;this.children=[];this.dataset={};this.attrs={};this.hidden=false;this.disabled=false;this.scrollTop=0;this.classList={contains:c=>this.className.split(' ').includes(c),add:c=>{if(!this.classList.contains(c))this.className+=' '+c}}}
 append(...nodes){for(const x of nodes){if(x.parent)x.parent.children=x.parent.children.filter(y=>y!==x);x.parent=this;this.children.push(x)}}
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
const shell=(t,e,defs,active,remember,footer)=>{views=Object.fromEntries(defs.map(([id,name,node])=>[id,{name,node}]));action=footer;remember(active);return id=>remember(id)};
const tile=(id,attr,disabled=false)=>{const card=new Node('div','tile'),b=new Node('button','','install');b.dataset[attr]=id;b.disabled=disabled;card.append(new Node('h3','','choice'),b);return {card,b}};
let installs=0;
function quickTile(disabled=false){
 const row=new Node('div','field-card'),copy=new Node('div','field-card-copy'),b=new Node('button','','Included');
 copy.append(new Node('div','field-grade','Standard · 0 → 1 units'),new Node('b','','Damage'),new Node('p','','+10% base damage'));
 b.disabled=disabled;b.onclick=()=>{installs++;fixture();refit()};row.append(copy,b);return row;
}
function fixture(){
 panel=new Node('div');sourceButtons={};const parts=Array.from({length:5},()=>new Node('div','section')),footer=new Node('div','footer');
 for(const id of ids){parts[0].append(tile(id,'weapon').card);if(p.weapons.some(w=>w.id===id)){const g=new Node('div','modgroup');g.dataset.fieldWeapon=id;g.append(quickTile(false),quickTile(true));parts[1].append(g)}}
 const co=new Node('div','chassis-offers');co.append(quickTile(false));parts[2].append(co,new Node('div','chassis-installed'));
 parts[3].append(tile('aux','aux').card);
 for(const w of p.weapons)for(const id of specializationOffers(w)){const key=w.id+':'+id,{card,b}=tile(key,'experiment',objectiveRewards<1);b.onclick=()=>{if(installSpecialization(w,id,wave)){redraws++;fixture();refit()}};sourceButtons[key]=b;parts[4].append(card)}
 for(const id of ['repair','next']){const b=new Node('button');b.id=id;footer.append(b)}panel.append(...parts,footer);
}
function arm(){return views.armory.node}
function detail(id){const b=arm().querySelectorAll('[data-cd-item]').find(x=>x.dataset.cdItem===id);b.click();return arm().querySelectorAll('.cd-experiment-pane').find(x=>x.parent.parent.hidden===false)}
function shortcut(){return arm().querySelector('.cd-experiment-notice').querySelector('button')}
function launch(weapons,credits){p={m:{name:'test'},weapons,hp:100,maxhp:100,power:1};objectiveRewards=credits;refitWave=-1;fixture();refit()}
for(const wid of ids){
 const w={id:wid,lv:1};launch([w],0);ok(views.armory.name.includes('0 cr'),'zero nav');ok(shortcut().textContent.includes('Preview'),'preview');shortcut().click();let pane=detail(wid);ok(!pane.hidden,'preview opens');ok(pane.querySelectorAll('[data-experiment]').length===2,'two alternatives');ok(pane.querySelectorAll('[data-experiment]').every(b=>b.disabled),'no credit disabled');ok(views.support.node.querySelectorAll('[data-experiment]').length===0,'no duplicate');
 launch([w],2);const pair=specializationOffers(w),b=sourceButtons[wid+':'+pair[0]];shortcut().click();pane=detail(wid);ok(pane.querySelectorAll('[data-experiment]').includes(b),'original callback node relocated');ok(!b.disabled&&!pane.hidden,'ready');const cash=scrap;b.click();ok(w.experimental===pair[0]&&objectiveRewards===1&&scrap===cash,'one debit');pane=detail(wid);ok(!pane.hidden&&pane.querySelector('h3').textContent.includes('Installed specialization'),'installed mode preserved');ok(pane.querySelectorAll('[data-experiment]').length===0&&!shortcut(),'no repeat action');ok(views.armory.name.includes('1 cr'),'updated nav');
}
const a={id:ids[0],lv:1,experimental:specializationOffers({id:ids[0]})[0]},b={id:ids[1],lv:1},c={id:ids[2],lv:1};launch([a,b,c],1);shortcut().click();ok(weaponFocus===b.id&&weaponMode==='experiment','skip specialized first weapon');let pane=detail(c.id);const tab=arm().querySelectorAll('.cd-weapon-experimental').find(x=>x.parent.hidden===false).children.find(x=>x.textContent.startsWith('Experimental'));tab.click();ok(!pane.hidden,'per-weapon tab');pane.querySelector('[data-experiment]').click();ok(objectiveRewards===0&&c.experimental&&!b.experimental,'specific weapon only');ok(detail(b.id).querySelectorAll('[data-experiment]').every(x=>x.disabled),'other weapon updates');
launch([{id:ids[0],lv:1},{id:ids[1],lv:2}],2);
const ov=()=>views.overview.node,systems=()=>ov().querySelectorAll('.cd-offer-system');
ok(refitView==='overview','new refit opens unified overview');
ok(systems().length===3,'two mounted weapon systems and chassis');
ok(ov().querySelectorAll('.cd-quick-offer').length===5,'all existing offers represented');
const first=systems()[0],rows=first.querySelectorAll('.cd-quick-offer');
ok(rows[0].querySelector('b').textContent==='Damage','actual offer title mirrored');
ok(rows[0].querySelector('p')===null&&rows[0].querySelector('span').textContent==='+10% base damage','actual marginal effect mirrored');
ok(rows[1].querySelector('button').disabled,'unaffordable mirror disabled');
const before=installs;rows[1].querySelector('button').click();ok(installs===before,'disabled cannot purchase');
rows[0].querySelector('button').click();ok(installs===before+1&&refitView==='overview','original purchase callback once; overview preserved');
systems()[1].querySelector('.cd-system-head').querySelector('button').click();ok(refitView==='armory'&&weaponFocus===ids[1]&&weaponMode==='mods','contextual weapon detail');
systems()[0].querySelector('.cd-quick-experiment').click();ok(refitView==='armory'&&weaponFocus===ids[0]&&weaponMode==='experiment','direct experimental detail');
systems()[2].querySelector('.cd-system-head').querySelector('button').click();ok(refitView==='chassis'&&chassisFocus==='offers','chassis details');
ok(ov().querySelectorAll('[data-experiment]').length===0,'no duplicate guarded experimental controls');
return n;
`)();
console.log('Experimental refit:',checks,'assertions passed');
