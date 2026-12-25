#!/usr/bin/env python3
"""Proving ground UI smoke test; Playwright Chromium, actual game pages."""
from functools import partial
import os
import re
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SOURCE = (ROOT / "index.html").read_text(encoding="utf-8")
BUILD = re.search(r"<title>IRONFALL (\d+\.\d+\.\d+)", SOURCE).group(1)
CONTACT_CHECK = (ROOT / "tests/local-contact.js").read_text(encoding="utf-8")
SETUP = (ROOT / "proving-ground.html").read_text(encoding="utf-8")
LAUNCH_REV = re.search(r'name="rev" value="([^"]+)"', SETUP).group(1)
ANCHOR = "});menu();const inspectID=new URLSearchParams(location.search).get('inspect');"
assert SOURCE.count(ANCHOR) == 1
# Count carriers independently of soldiers that disembark before the browser polls.
HTML = SOURCE.replace(ANCHOR, """});
window.__provingTest={stats:()=>({heavyArtReady:RASTER10.ready('heavyHostile_body','heavyHostile_legL','heavyHostile_legR'),heavyArtDraws:RASTER10.counts.heavyHostile_body||0,state,wave,shots,enemy:proving112?.enemy,mode:proving112?.weaponless,queue:spawnQueue.length,units:proving112?.enemy==='apc'?enemies.filter(e=>e.id==='apc').length:enemies.length,roster:enemies.map(e=>e.id).sort(),squadLeaders:enemies.filter(e=>e.id==='leader'&&e.squad?.commander===e).length,squadRockets:enemies.filter(e=>e.id==='rocketInf'&&e.squad).length,squadCount:new Set(enemies.filter(e=>e.squad).map(e=>e.squad)).size,rockets:enemies.filter(e=>e.rocketVTOL114).length,heavies:enemies.filter(e=>e.heavyVTOL116).length,heavyTanks:enemies.filter(e=>e.heavyTank122&&e.id==='tank'&&e.r===34&&e.maxhp===420).length,heavyMechs:enemies.filter(e=>heavyMech135(e)&&e.r===37&&e.maxhp===720).length,loadouts:enemies.map(e=>e.loadout134).filter(Boolean).sort(),props:props.length,hp:p?.hp}),clear(){enemies=[];dying=[];strikes=[];bullets=[];spawnQueue=[];update(1/60)}};
menu();const inspectID=new URLSearchParams(location.search).get('inspect');""")

def run():
    server = ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    root = f"http://127.0.0.1:{server.server_port}"
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.getenv("CHROME"))
            for w,h,mode,enemy,label,rockets in [
                (w,h,mode,enemy,label,rockets)
                for w,h in [(1280,720),(856,384),(390,844)]
                for mode in ("normal","weaponless")
                for enemy,label,rockets in [("vtol","Autocannon",0),("vtolRocket","Rocket VTOL",2),("vtolMixed","Mixed VTOLs",1),("vtolHeavy","Heavy multirole VTOL",0),("light","Light vehicle",0),("apc","Infantry carrier",0),("tank","Tank",0),("tankHeavy","Heavy tank",0),("squadRifle","Rifle squad",0),("squadRocket","Rocket squad",0),("mortar","Mortar crew",0),("mechAssault","Assault mech",0),("mechSkirmisher","Skirmisher mech",0),("mechHunter","Hunter mech",0),("mechMixed","Mixed standard mechs",0),("mechHeavy","Heavy mech",0),("mechJuggernaut","Juggernaut heavy mech",0),("mechSiege","Siege heavy mech",0),("mechDestroyer","Destroyer heavy mech",0),("mechHeavyMixed","Mixed heavy mechs",0),("mechAllMixed","Mixed standard and heavy mechs",0),("boss","SIEGE COLOSSUS",0),("bossEscort","Escorted Siege Colossus",0),("localContact","Local contact riflemen",0)]
            ]:
                context=browser.new_context(viewport={"width":w,"height":h},has_touch=w<1000,is_mobile=w<1000)
                page=context.new_page()
                errors=[]
                page.on("pageerror",lambda e:errors.append(str(e)))
                page.route("**/index.html?*",lambda route:route.fulfill(status=200,content_type="text/html",body=HTML))
                # Enter through the actual hangar link, not only the standalone page.
                page.goto(root+"/index.html")
                page.get_by_role("button",name="Settings",exact=True).click()
                page.get_by_role("button",name="Open Enemy Proving Ground").click()
                page.wait_for_url(f"**/proving-ground.html?rev={BUILD}")
                page.get_by_role("heading",name="Enemy Proving Ground").wait_for()
                assert page.locator("[name=enemy] option[value=vtolHeavy]").count()==1
                page.evaluate("localStorage.setItem('ironfall.v1','sentinel')")
                page.locator("[name=enemy]").select_option(enemy)
                is_squad=enemy.startswith("squad")
                assert page.locator("[name=count]").get_attribute("max")==("4" if is_squad else "24")
                expected_units=10 if is_squad else 6 if enemy in ("mechAllMixed","bossEscort") else 3 if enemy in ("mechMixed","mechHeavyMixed") else 2
                if enemy=="localContact":
                    assert page.locator("[name=count]").input_value()=="4"
                    expected_units=4
                else:
                    page.locator("[name=count]").fill("6" if enemy in ("mechAllMixed","bossEscort") else "3" if enemy in ("mechMixed","mechHeavyMixed") else "2")
                page.locator("[name=chassis]").select_option("scout")
                page.locator("[name=mode]").select_option(mode)
                page.get_by_role("button",name="Launch proving ground").click()
                assert f"rev={LAUNCH_REV}" in page.url,page.url
                page.get_by_role("heading",name="Enemy Proving Ground").wait_for()
                if enemy!="vtol":
                    assert label in page.locator("body").inner_text()
                assert not errors,(w,h,enemy,errors)
                page.get_by_role("button",name="Start test").click()
                page.wait_for_function(f"window.__provingTest.stats().state==='play' && window.__provingTest.stats().units==={expected_units}")
                stats=page.evaluate("window.__provingTest.stats()")
                assert stats["wave"]==1 and stats["props"]==(4 if enemy=="localContact" else 0) and stats["enemy"]==enemy and stats["rockets"]==rockets and stats["heavies"]==(2 if enemy=="vtolHeavy" else 0) and stats["heavyTanks"]==(2 if enemy=="tankHeavy" else 0) and stats["mode"]==(mode=="weaponless"),stats
                assert stats["heavyMechs"]==(3 if enemy=="mechAllMixed" else expected_units if enemy in ("mechHeavy","mechJuggernaut","mechSiege","mechDestroyer","mechHeavyMixed") else 0),stats
                if enemy in ("mechHeavy","mechJuggernaut","mechSiege","mechDestroyer","mechHeavyMixed","mechAllMixed"):
                    page.wait_for_function("window.__provingTest.stats().heavyArtReady && window.__provingTest.stats().heavyArtDraws > 0")
                if enemy.startswith("mech"):
                    expected={"mechAssault":["assault"]*2,"mechSkirmisher":["skirmisher"]*2,"mechHunter":["hunter"]*2,"mechMixed":["assault","hunter","skirmisher"],"mechHeavy":["heavy"]*2,"mechJuggernaut":["heavyJuggernaut"]*2,"mechSiege":["heavySiege"]*2,"mechDestroyer":["heavyDestroyer"]*2,"mechHeavyMixed":["heavyDestroyer","heavyJuggernaut","heavySiege"],"mechAllMixed":["assault","heavyDestroyer","heavyJuggernaut","heavySiege","hunter","skirmisher"]}[enemy]
                    assert stats["loadouts"]==expected,stats
                if enemy=="bossEscort":
                    assert stats["roster"]==["boss","light","mech","rocketInf","tank","vtol"],stats
                if enemy=="boss":
                    assert stats["roster"]==["boss","boss"],stats
                if enemy=="localContact":
                    assert stats["roster"]==["inf"]*4
                    if w==1280 and mode=="weaponless":
                        for hz in (30,60,120):
                            print("Local contact",page.evaluate(CONTACT_CHECK,hz),flush=True)
                if is_squad:
                    assert stats["squadLeaders"]==2 and stats["squadCount"]==2 and stats["squadRockets"]==(2 if enemy=="squadRocket" else 0),stats
                if mode=="weaponless":
                    page.wait_for_timeout(700)
                    assert page.evaluate("window.__provingTest.stats().shots")==0
                page.locator("#pause").click()
                page.get_by_role("heading",name="Test paused").wait_for()
                page.get_by_role("button",name="Reset encounter").click()
                page.wait_for_function(f"window.__provingTest.stats().state==='play' && window.__provingTest.stats().units==={expected_units}")
                page.locator("#pause").click()
                page.get_by_role("button",name="Resume").click()
                page.evaluate("window.__provingTest.clear()")
                page.get_by_role("heading",name="Encounter cleared").wait_for()
                assert page.evaluate("localStorage.getItem('ironfall.v1')")=="sentinel"
                assert not errors,(w,h,errors)
                page.get_by_role("button",name="Retry encounter").click()
                page.wait_for_function(f"window.__provingTest.stats().state==='play' && window.__provingTest.stats().units==={expected_units}")
                page.locator("#pause").click()
                page.get_by_role("button",name="Return to setup").click()
                page.wait_for_url(f"**/proving-ground.html?rev={BUILD}")
                page.get_by_role("heading",name="Enemy Proving Ground").wait_for()
                assert not errors,(w,h,errors)
                context.close()
                print(f"Proving ground {w}x{h} {mode} {enemy}: passed")
            browser.close()
    finally:
        server.shutdown()

if __name__=="__main__":
    run()
