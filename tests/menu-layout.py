#!/usr/bin/env python3
"""Full-source Chromium menu regression. Run: python tests/menu-layout.py
Requires Python playwright + Chromium (playwright install chromium).
No test hooks or save changes are written to the production game.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import json
import os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SIZES = [(856,384),(740,360),(640,320),(568,320),(390,844),(360,640),(320,568),(1280,720)]
def run():
 server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(ROOT)))
 Thread(target=server.serve_forever,daemon=True).start()
 url=f"http://127.0.0.1:{server.server_port}/"
 try:
  with sync_playwright() as pw:
   exe=os.environ.get("CHROMIUM_EXECUTABLE")
   browser=pw.chromium.launch(**({"executable_path":exe} if exe else {}))
   for w,h in SIZES:
    mobile=w<1000
    context=browser.new_context(viewport={"width":w,"height":h},has_touch=mobile,is_mobile=mobile)
    page=context.new_page()
    errors=[]
    page.on("pageerror",lambda err: errors.append(str(err)))
    page.add_init_script("""if (!localStorage.getItem('ironfall.operations.research.v1'))
     localStorage.setItem('ironfall.operations.research.v1',JSON.stringify({version:1,cores:10}));""")
    page.set_default_timeout(7000)
    page.goto(url)
    def tap(selector):
     target=page.locator(selector)
     if mobile: target.tap()
     else: target.click()
    def check(name):
     panel=page.locator('#panel')
     m=panel.evaluate("""p=>({
       overflow:p.scrollWidth-p.clientWidth,
       width:p.getBoundingClientRect().width,
       height:p.getBoundingClientRect().height,
       min:Math.min(...[...p.querySelectorAll("button")].filter(b=>b.getClientRects().length).map(b=>b.getBoundingClientRect().height))
     })""")
     assert m["width"]<=w+1 and m["height"]<=h+1 and m["overflow"]<=1,(w,h,name,m)
     if mobile: assert m["min"]>=43.5,(w,h,name,m)
     assert not errors,(name,errors)
    page.locator("#op-start").wait_for()
    assert not page.locator("#deploy,#op-launch,a:text-is('Classic')").count()
    check("hangar")
    page.wait_for_function("document.querySelector('.h-portrait').naturalWidth>0 && document.querySelector('.h-gun img').naturalWidth>0")
    if not mobile or w==320:
     for chassis in ["scout","heavy","marksman","breacher","assault"]:
      tap("#op-mech-"+chassis)
      assert page.locator(".h-portrait").get_attribute("src")=="assets/hangar/"+chassis+".png"
      page.wait_for_function("document.querySelector('.h-portrait').naturalWidth>0")
      check("portrait "+chassis)
     tap(".h-traits summary")
     assert page.locator(".op-recon").is_visible()
     check("expanded traits")
     tap(".h-traits summary")
     assert page.evaluate("document.fonts.check('700 20px IronDisplay')")
    tap("#op-settings")
    assert page.locator("#hangarVolumes input").count()==2
    assert page.locator("#performanceControls select").count()==1
    check("settings")
    def choose(control,value):
     page.locator("#"+control+"Setting").select_option(value)
    def font(selector):
     return page.locator(selector).evaluate("e=>parseFloat(getComputedStyle(e).fontSize)")
    sizes=[]
    for value in ["standard","large","xl"]:
     choose("size",value)
     sizes.append(font(".display-preview b"))
    assert sizes[0]<sizes[1]<sizes[2],sizes
    choose("contrast","high")
    choose("shake","0.4")
    choose("motion","reduce")
    assert page.locator("#shakeSetting").is_disabled()
    assert page.evaluate("shakeFactor===0 && RewardCards.reduced()")
    check("large high contrast")
    choose("motion","system")
    assert page.evaluate("shakeFactor===0.4")
    if not mobile:
     page.emulate_media(reduced_motion="reduce")
     page.wait_for_function("shakeFactor===0")
     page.emulate_media(reduced_motion="no-preference")
     page.wait_for_function("shakeFactor===0.4")
    tap("#op-back")
    tap("#op-mech-breacher")
    assert not page.locator("#op-start").count()
    tap("#op-review");check("confirm")
    tap("#op-cancel");tap("#op-review");tap("#op-buy")
    assert "6 banked" in page.locator(".op-bank").text_content()
    tap("#op-research");check("research")
    assert page.locator(".op-tech button").count()==12
    assert page.locator(".op-tech h3 svg").count()==4
    assert page.locator(".tech-track i.lit").count()==0
    assert page.locator("#tech-protection-1").is_disabled()
    tap("#tech-protection-0");check("research purchase")
    tap("#tech-cancel");tap("#tech-protection-0");tap("#tech-buy")
    assert page.locator("#tech-protection-0").is_disabled()
    assert page.locator(".tech-track i.lit").count()==1
    assert "5 CORES" in page.locator(".op-kicker").text_content()
    tap("#tech-back")
    tap("#op-mech-scout");tap("#op-gun-heavy")
    assert "HULL 125" in page.locator(".op-spec").text_content()
    assert "Recon Sweep" in page.locator(".op-recon").text_content()
    assert "Heavy railgun" in page.locator(".op-spec").text_content()
    check("wraith")
    tap("#op-start")
    page.wait_for_function("state==='play' && !deployment")
    assert page.evaluate("p.m.id==='scout' && p.weapons[0].id==='heavy' && W===3600 && H===2700")
    page.locator("#op-hull").wait_for()
    assert "/125" in page.locator("#op-hull").text_content()
    assert page.locator("#objective90").is_visible()
    assert font("#op-hull")==sizes[2]
    assert page.locator("body.high-contrast").count()==1
    assert page.evaluate("getComputedStyle(document.querySelector('.mission90')).backgroundColor==='rgb(1, 8, 12)'")
    assert page.locator("#pause").bounding_box()["height"]>=44
    assert page.evaluate("""()=>{
     const rect=id=>document.querySelector(id).getBoundingClientRect();
     return rect('.mission90').right<=rect('#pause').left && rect('#pause').right<=innerWidth &&
       rect('#op-hull').height>0 && rect('#objective90').bottom<=innerHeight/2
    }"""), (w,h,"HUD clearance")
    assert page.evaluate("""()=>{
     const run=continuous,original=run.events,time=elapsed,signal=document.getElementById('fieldEvent');
     try{
      run.events=createBattlefieldEvents(()=>0);elapsed=75;
      run.events.update(elapsed,run,()=>false);run.hud();
      const icon=signal.querySelector('svg'),bounds=signal.getBoundingClientRect();
      elapsed++;run.hud();
      const dash=document.querySelector('#dash').getBoundingClientRect();
      const box=document.querySelector('.mission90');
      if(box.scrollWidth>box.clientWidth+1 || (dash.height && dash.top<bounds.bottom)) return false;
      return icon && icon===signal.querySelector('svg') && signal.textContent.includes('IN 4s') &&
        bounds.left>=0 && bounds.right<=innerWidth && bounds.height>0 &&
        bounds.right<=document.getElementById('pause').getBoundingClientRect().left;
     }finally{run.events=original;elapsed=time;run.hud()}
    }"""),(w,h,"radio layout")
    if mobile: tap("#dash")
    else: page.keyboard.press("Space")
    page.wait_for_function("p.dashcd>0 && continuous.slipUntil>elapsed")
    tap("#pause")
    page.locator("#op-resume").wait_for()
    check("pause")
    assert page.locator("#hud").evaluate("el=>el.inert")
    tap(".pause-display summary")
    check("pause display")
    assert page.locator("#sizeSetting").input_value()=="xl"
    choose("size","large")
    choose("motion","reduce")
    assert page.evaluate("state==='pause' && shakeFactor===0")
    tap("#op-resume")
    assert font("#op-hull")==sizes[1]
    page.keyboard.press("Escape")
    page.once("dialog",lambda dialog: dialog.dismiss())
    tap("#op-end")
    assert page.locator("#op-resume").is_visible()
    page.once("dialog",lambda dialog: dialog.accept())
    tap("#op-end")
    check("debrief")
    assert "5 banked" in page.locator(".report-totals").text_content()
    assert "1 core short" in page.locator(".report-items").text_content()
    tap(".op-report summary");check("sector record")
    tap("#report-fire");check("debrief purchase")
    tap("#tech-cancel");tap("#report-fire");tap("#tech-buy")
    assert "4 banked" in page.locator(".report-totals").text_content()
    assert "Armor analysis" in page.locator("#report-fire").text_content()
    check("updated debrief")
    tap("#op-again");check("return")
    assert page.locator("#op-gun-heavy").get_attribute("aria-pressed")=="true"
    page.goto(url+"?mode=continuous")
    page.locator("#op-start").wait_for()
    assert "Available" in page.locator("#op-mech-breacher").text_content()
    tap("#op-research")
    assert "Installed" in page.locator("#tech-protection-0").text_content()
    assert "Installed" in page.locator("#tech-fire-0").text_content()
    check("research reload")
    assert page.evaluate("document.body.classList.contains('hud-large') && document.body.classList.contains('high-contrast') && RewardCards.reduced() && shakeFactor===0")
    tap("#tech-back");tap("#op-settings");tap("#op-profile");check("profile")
    key="ironfall.operations.research.v1"
    def current(): return page.evaluate("k=>localStorage.getItem(k)",key)
    saved=json.loads(current())
    assert saved["version"]==3
    if not mobile:
     with page.expect_download() as exported:
      tap("#save-export")
     data=Path(exported.value.path()).read_bytes()
     assert json.loads(data)==saved
    if not mobile or w==320:
     page.evaluate("k=>localStorage.setItem(k,'{damaged')",key)
     page.reload();tap("#op-settings");tap("#op-profile");tap("#save-local");check("review backup")
     tap("#save-cancel");assert current()=="{damaged"
     tap("#save-local");tap("#save-confirm");check("restored")
     assert json.loads(current())==saved
    if not mobile:
     page.evaluate("k=>{localStorage.removeItem(k+'.backup');localStorage.setItem(k,'{damaged')}",key)
     page.reload();tap("#op-settings");tap("#op-profile")
     page.locator("#save-import").set_input_files({"name":"profile.json","mimeType":"application/json","buffer":data})
     tap("#save-confirm")
     assert json.loads(current())==saved
    if not mobile or w==320:
     tap("#save-reset");check("reset confirmation");tap("#reset-cancel")
     assert json.loads(current())==saved
     tap("#save-reset");tap("#reset-confirm")
     page.reload();page.locator("#op-start").wait_for()
     cleared=json.loads(current())
     assert cleared==dict(version=3,cores=0,chassis=[],combat={},receipts=[],freshStart=True)
     assert "Available" not in page.locator("#op-mech-breacher").text_content()
    if not mobile or w==320:
     page.goto(url+"concepts.html")
     page.wait_for_function("document.querySelector('h1').textContent==='VANGUARD'")
     for i in range(3):
      page.locator("#options button").nth(i).click()
      assert page.locator('main').get_attribute('id')=='ABC'[i]
      assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
      for j,name in enumerate(["WRAITH","VANGUARD","BASTION","KODIAK","LONGBOW"]):
       page.locator(".rail button").nth(j).click()
       assert page.locator("h1").text_content()==name
       assert page.locator("#unit").evaluate("c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(v=>v)")
     assert json.loads(current())==cleared
    page.goto(url+"?mode=continuous&preview=rewards")
    page.locator("#op-cycle").wait_for()
    check("legendary")
    assert page.locator(".op-flare i").count()==0
    assert page.locator("#panel").evaluate("p=>!p.getAnimations({subtree:true}).length")
    assert page.locator(".issue .reticle").count()==3
    assert page.locator(".issue small svg").count()==3
    assert page.locator(".tier-4").count()>=1
    # A click during the reveal must trigger the preview again, with no install.
    first=page.locator("#op-0").element_handle()
    tap("#op-0")
    assert first.evaluate("node=>!node.isConnected")
    assert page.evaluate("state==='briefing' && !continuous.installs")
    assert page.locator(".tier-4").count()>=1
    if not mobile or w==320:
     for grade in ["Common","Uncommon","Rare","Epic","Legendary"]:
      tap("#op-cycle");check(grade)
      assert grade in page.locator(".issue .rank").first.text_content()
     page.evaluate("localStorage.removeItem('ironfall.display.v1')")
     page.reload()
     page.locator(".op-flare i").first.wait_for(state="attached")
     page.emulate_media(reduced_motion="reduce")
     tap("#op-repeat")
     assert page.locator(".op-flare i").count()==0
     assert page.locator(".op-clearance").is_visible()
     assert page.locator("#panel").evaluate("p=>!p.getAnimations({subtree:true}).length")
     assert json.loads(current())==cleared
    assert not errors,errors
    print(f"PASS {w}x{h}",flush=True)
    context.close()
   browser.close()
 finally:
  server.shutdown();server.server_close()

if __name__=="__main__": run()
