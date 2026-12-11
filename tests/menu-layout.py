#!/usr/bin/env python3
"""Full-source Chromium menu regression. Run: python tests/menu-layout.py
Requires Python playwright + Chromium (playwright install chromium).
No test hooks or save changes are written to the production game.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SOURCE = (ROOT / "index.html").read_text(encoding="utf-8")
ANCHOR = "});menu();const inspectID=new URLSearchParams(location.search).get('inspect');"
assert SOURCE.count(ANCHOR) == 1, "Update the test-only insertion anchor"
HOOK = """});
window.__menuTest={
 openRefit(credits=2,budget=2000){
  startRun();p.weapons=['machine','heavy','missile'].map(id=>({id,lv:6,cd:0}));
  wave=8;sector=sectorFor(wave);scrap=budget;p.hp=Math.max(1,p.maxhp-50);
  meta.perks.aps=1;meta.perks.smoke=1;meta.perks.repairKit=1;meta.perks.jammer=1;
  objectiveRewards=credits;offerWave=-1;shop();
 },
 stats(){return {selected,startMap,state,scrap,hp:p?.hp,level:p?.weapons.find(w=>w.id==='heavy')?.lv,cores:meta.cores,credits:objectiveRewards}}
};
menu();const inspectID=new URLSearchParams(location.search).get('inspect');"""
HTML = SOURCE.replace(ANCHOR, HOOK)
ACTIVE = ".cd-view:not([hidden])"
SIZES = [(856,384),(740,360),(640,320),(568,320),(390,844),(360,640),(320,568),(1280,720)]
MEASURE = """() => {
 const panel=document.querySelector('#panel'),body=panel.querySelector('.cd-body'),
 footer=panel.querySelector('.cd-footer'),view=body.querySelector('.cd-view:not([hidden])');
 const shown=e=>e.getClientRects().length>0 && getComputedStyle(e).visibility!=="hidden";
 const buttons=[...panel.querySelectorAll('button')].filter(shown);
 const panes=[...view.querySelectorAll('.cd-browser>.cd-index,.cd-browser>.cd-detail,.cd-zone')].filter(shown);
 return {footer:footer.getBoundingClientRect().bottom,
 minButton:Math.min(...buttons.map(e=>e.getBoundingClientRect().height)),
 horizontal:Math.max(...[panel,body,view,...panes].map(e=>e.scrollWidth-e.clientWidth)),
 outerScroll:body.scrollHeight-body.clientHeight};
}"""

OVERLAY_MEASURE = """() => {
 const panel=document.querySelector('#panel'),body=panel.querySelector('.route107-body,.op108-body'),
 footer=panel.querySelector('.route107-footer,.op108-actions');
 const rect=e=>e.getBoundingClientRect();
 const buttons=[...footer.querySelectorAll('button')].filter(e=>e.getClientRects().length);
 return {top:rect(panel).top,bottom:rect(footer).bottom,left:rect(footer).left,right:rect(footer).right,
  bodyHeight:rect(body).height,overflow:Math.max(panel.scrollWidth-panel.clientWidth,body.scrollWidth-body.clientWidth),
  minButton:Math.min(...buttons.map(b=>rect(b).height)),viewport:[innerWidth,innerHeight]};
}"""

def run():
 server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(ROOT)))
 Thread(target=server.serve_forever,daemon=True).start()
 url=f"http://127.0.0.1:{server.server_port}/index.html?menu-test=1"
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
    page.route(url,lambda route: route.fulfill(status=200,content_type="text/html",body=HTML))
    page.add_init_script("localStorage.setItem('ironfall.v1', JSON.stringify({cores:100,best:0,perks:{}}))")
    page.goto(url)
    page.locator(".cd-nav").wait_for()
    def tap(selector):
     target=page.locator(selector)
     if mobile: target.tap()
     else: target.click()
    def nav(name):
     tap(f".cd-nav button:text-is('{name}')")
    def check(name):
     m=page.evaluate(MEASURE)
     assert m["footer"]<=h+1,(w,h,name,m)
     assert m["horizontal"]<=1,(w,h,name,m)
     if mobile: assert m["minButton"]>=43.5,(w,h,name,m)
     if 560<=w and h<=530: assert m["outerScroll"]<=1,(w,h,name,m)
     assert not errors,(w,h,name,errors)
    def stats(): return page.evaluate("window.__menuTest.stats()")
    def check_overlay(name):
     m=page.evaluate(OVERLAY_MEASURE)
     vw,vh=m["viewport"]
     assert m["top"]>=-1 and m["bottom"]<=vh+1,(w,h,name,m)
     assert m["left"]>=-1 and m["right"]<=vw+1,(w,h,name,m)
     assert m["bodyHeight"]>=44 and m["overflow"]<=1,(w,h,name,m)
     assert m["minButton"]>=43.5 and not errors,(w,h,name,m,errors)
    check("operation")
    tap(ACTIVE+" [data-cd-item=scout]"); assert stats()["selected"]=="scout"
    assert page.locator("#deploy").is_enabled()
    tap(ACTIVE+" [data-cd-item=marksman]"); assert stats()["selected"]=="scout"
    assert page.locator("#deploy").is_disabled()
    tap(ACTIVE+" [data-startmap=desert]"); assert stats()["startMap"]=="desert"
    assert page.locator("#deploy").is_disabled()
    assert "+35 starting scrap" in page.locator(ACTIVE+" [data-startmap=desert]").inner_text()
    tap(ACTIVE+" .cd-hangar-unlock:visible");check("technology-shortcut")
    assert not page.locator("#deploy").is_visible()
    assert page.locator(ACTIVE+" [data-meta=marksman]").is_visible()
    tap(ACTIVE+" [data-meta=marksman]")
    tap(".cd-footer button:text-is('Back to operation')")
    assert stats()["selected"]=="scout" and page.locator("#deploy").is_disabled()
    tap(ACTIVE+" .cd-hangar-select:visible");assert stats()["selected"]=="marksman"
    assert page.locator("#deploy").is_enabled()
    check("unlocked-operation")
    nav("Settings");check("settings")
    assert not page.locator("#deploy").is_visible()
    tap(".cd-footer button:text-is('Back to operation')")
    assert page.locator("#deploy").is_visible()
    page.evaluate("window.__menuTest.openRefit(0,0)");check("zero-credit-refit")
    low=stats()
    nav("Experimental");check("zero-credit-experimental")
    assert page.locator(".cd-exp-ready").count()==0
    assert page.locator(ACTIVE+" [data-experiment]:enabled").count()==0
    nav("Loadout");check("zero-scrap-loadout")
    nav("Upgrades");assert stats()==low
    page.evaluate("window.__menuTest.openRefit()");check("overview")
    assert page.locator(ACTIVE+" .cd-offer-system").count()==4
    assert page.locator(ACTIVE+" .cd-quick-offer").count()==12
    previous=stats()["level"]
    target=page.locator(ACTIVE+" .cd-offer-system").nth(1).locator(".cd-quick-offer button").first
    if mobile: target.tap()
    else: target.click()
    assert stats()["level"]==previous+1
    assert page.locator("#cd-view-overview").is_visible()
    check("overview-after-install")
    assert page.locator(".cd-nav button").count()==3
    assert page.locator(".cd-nav .cd-exp-ready").inner_text()=="Experimental · 2 ready"
    tap(ACTIVE+" .cd-offer-system:nth-child(2) .cd-refit-disclosure>summary")
    check("installed")
    target=page.locator(ACTIVE+" [data-chassis]:enabled").first
    if mobile: target.tap()
    else: target.click()
    check("chassis-inline")
    tap(".cd-nav .cd-exp-ready")
    assert page.locator(ACTIVE+" .cd-experiment-pane:visible").count()==3
    check("experimental")
    target=page.locator(ACTIVE+" [data-experiment]:enabled").first
    if mobile: target.tap()
    else: target.click()
    assert page.locator(".cd-nav .cd-exp-ready").inner_text()=="Experimental · 1 ready"
    target=page.locator(ACTIVE+" [data-experiment]:enabled").first
    if mobile: target.tap()
    else: target.click()
    assert page.locator(".cd-nav .cd-exp-ready").count()==0
    assert page.locator("#cd-view-experimental").is_visible()
    nav("Loadout");check("loadout")
    tap(ACTIVE+" [data-cd-item='aux:aps']");tap(ACTIVE+" [data-aux=aps]")
    assert not errors,errors
    before=stats()["hp"];tap("#repair");assert stats()["hp"]>before
    tap("#next");assert stats()["state"]=="route"
    check_overlay("unselected-route")
    assert page.locator("#route107-deploy").is_disabled()
    carried=stats()["scrap"];tap("[data-route=fort]")
    assert stats()["scrap"]==carried and page.locator("#route107-deploy").is_enabled()
    tap("#backRefit");assert stats()["state"]=="shop" and stats()["scrap"]==carried
    tap("#next");assert page.locator("[data-route=fort]").get_attribute("aria-pressed")=="true"
    check_overlay("selected-route")
    tap("#route107-deploy");assert stats()["state"]=="play" and stats()["scrap"]==carried+100
    tap("#pause");assert stats()["state"]=="pause"
    check_overlay("pause")
    tap(".op108-body summary:text-is('Controls and targeting')")
    check_overlay("pause-controls")
    if page.locator(".op108-body summary:text-is('Graphics and diagnostics')").count():
     tap(".op108-body summary:text-is('Graphics and diagnostics')")
     check_overlay("pause-graphics")
    tap("#resume");assert stats()["state"]=="play"
    page.keyboard.press("Escape");assert stats()["state"]=="pause"
    before=stats()
    page.once("dialog",lambda dialog: dialog.dismiss())
    tap("#abort");assert stats()==before
    page.once("dialog",lambda dialog: dialog.accept())
    tap("#abort");assert stats()["state"]=="end"
    assert page.locator(".op108-head h2").inner_text()=="Operation ended"
    check_overlay("debrief")
    tap(".op108-body summary:text-is('Combat and salvage breakdown')")
    check_overlay("debrief-expanded")
    if page.locator(".op108-body summary").count()>1:
     page.locator(".op108-body summary").last.click()
     check_overlay("debrief-wave-report")
    tap("#return");assert stats()["state"]=="menu"
    check("return-hangar")
    assert not errors,errors
    print(f"PASS {w}x{h}",flush=True)
    context.close()
   browser.close()
 finally:
  server.shutdown();server.server_close()

if __name__=="__main__": run()
