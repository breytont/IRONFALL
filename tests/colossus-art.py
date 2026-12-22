"""Exercise isolated states with the production renderer. Set PREVIEW for a PNG."""
from pathlib import Path
import os, base64
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
source = (root / 'index.html').read_text()
anchor = "});menu();const inspectID="
assert source.count(anchor)==1
source = source.replace(anchor, """});window.artTest=RASTER10;menu();const inspectID=""")
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME'))
    page=browser.new_page()
    page.route('**/index.html?*',lambda route:route.fulfill(content_type='text/html',body=source))
    page.goto((root/'index.html').as_uri()+'?sandbox=1&proving=1&enemy=boss&count=1')
    page.wait_for_function("window.artTest?.ready('boss_body','boss_legL','boss_legR','heavy','boss145_gun','boss145_stub','boss145_plate','boss145_core')")
    preview=page.evaluate("""()=>{
      const a=artTest,cv=document.createElement('canvas'),c=cv.getContext('2d');
      cv.width=1080;cv.height=488;
      c.fillStyle='#1c2426';c.fillRect(0,0,1080,488);
      const names=['INTACT','DAMAGED','ONE GUN LOST','DISARMED + BREACHED'];
      const states=[null,[85,105,70],[0,214.5,165],[0,0,0]];
      const keys=['gun','stub','plate','core'].map(k=>'boss145_'+k);
      const counts=()=>keys.map(k=>a.counts[k]||0);
      const expected=[[0,0,0,0],[2,0,1,0],[0,1,0,0],[0,2,0,1]];
      for(let i=0;i<4;i++){
       const x=135+i*270,st=states[i],parts=st&&{max:1650,guns:st.slice(0,2),rear:st[2]};
       c.fillStyle='#cab089';c.fillRect(x-132,48,264,260);
       c.fillStyle='#87846c';c.fillRect(x-132,314,264,168);
       c.fillStyle='#f3e6cf';c.textAlign='center';c.font='bold 16px monospace';c.fillText(names[i],x,29);
       for(const [y,scale,h] of [[178,1.98,0],[398,1,-.65]]){
        const before=counts();
        c.save();c.beginPath();c.rect(x-132,scale>1?48:314,264,scale>1?260:168);c.clip();c.translate(x-10,y);c.scale(scale,scale);
        a.drawBoss(c,'#e47d64',h*.4,h,47,h?1:0,'heavy',0,true,h,{x:360,y:h*320},parts);
        c.restore();
        if(counts().some((n,j)=>n-before[j]!==expected[i][j]))throw Error(names[i]+' sprite draw mismatch');
       }
      }
      return cv.toDataURL();
    }""")
    if os.getenv('PREVIEW'):
        Path(os.environ['PREVIEW']).write_bytes(base64.b64decode(preview.split(',')[1]))
    print('Four boss damage states passed at two scales and headings')
    browser.close()
