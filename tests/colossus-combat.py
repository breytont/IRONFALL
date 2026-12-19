"""Exercise actual player fire against spawned Colossi in Chromium."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
anchor = "});menu();const inspectID="
source = (root / 'index.html').read_text()
assert source.count(anchor)==1
hook = """});
window.live144=()=>{
 startRun();cancelAnimationFrame(raf);
 let e,seen=new Set(),order=[];
 for(let i=0;i<60*120&&state==='play';i++){
  p.inv=1;
  update(1/60);
  e=e||enemies.find(u=>u.id==='boss');
  if(!e)continue;
  const phase=e.ram144?.mode||e.boss142?.mode;
  if(!seen.has(phase)){seen.add(phase);order.push([phase,i,e.hp])}
  if(phase==='brace'||phase==='rush')draw();
  if(e.hp<=0)break;
 }
 draw();
 return {order,hp:e.hp,parts:e?.boss143,shots,alive:enemies.map(e=>e.id)};
};
window.combatTest=(weapon,behind,hz)=>{
 startRun();cancelAnimationFrame(raf);
 for(let i=0;i<240&&enemies.length<proving112.count;i++)update(1/60);
 const e=enemies.find(e=>e.id==='boss');
 if(!e||enemies.length!==proving112.count)throw Error('spawn '+enemies.length);
 // Hold bearings constant to isolate shot travel and contact. Retain the escort.
 Object.assign(e,{x:p.x+210,y:p.y,a:behind?0:Math.PI,body:Math.PI,hp:e.maxhp,boss143:null,boss142:null});
 bullets=[];fx=[];auto=true;p.torso=0;p.weapons=[{id:weapon,lv:1,cd:0}];
 let first=null;
 for(let i=0;i<80*hz&&e.hp>0;i++){
  elapsed+=1/hz;updatePlayerWeapons(1/hz);updateBullets(1/hz);updateEffects(1/hz);
  if(e.boss143&&!first)first=e.hp;
  if(e.boss143&&(behind?e.boss143.rear===0:!bossLive143(e).length))break;
 }
 draw();
 return {first,hp:e.hp,max:e.maxhp,parts:e.boss143,shots};
};
menu();const inspectID="""
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME'))
    for enemy,count in [('boss',1),('bossEscort',6)]:
        page=browser.new_page(viewport={'width':1280,'height':720})
        errors=[]
        page.on('pageerror',lambda err: errors.append(str(err)))
        page.route('**/index.html?*',lambda route:route.fulfill(content_type='text/html',body=source.replace(anchor,hook)))
        page.goto((root/'index.html').as_uri()+f'?sandbox=1&proving=1&enemy={enemy}&count={count}&chassis=heavy')
        page.get_by_text('Start test',exact=True).click(timeout=5000)
        for weapon,hz in [('heavy',30),('laser',60),('machine',120),('cannon',60),('missile',60),('rocket',60)]:
            for behind in (False,True):
                r=page.evaluate('args=>combatTest(...args)',[weapon,behind,hz])
                print(enemy,weapon,behind,r,flush=True)
                assert r['parts'] and 0<r['hp']<=r['first']<r['max'],r
                assert (r['parts']['rear']==0 if behind else r['parts']['guns']==[0,0]),r
                assert not errors,errors
        page.wait_for_function("document.readyState==='complete'")
        result=page.evaluate('live144()')
        print(enemy,result,flush=True)
        assert result['parts']['guns']==[0,0] and result['hp']<=0 and {'brace','rush','rest'}<={o[0] for o in result['order']},result
        assert not errors,errors
        page.close()
    browser.close()
