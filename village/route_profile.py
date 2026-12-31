"""Measure identical camera paths with fixed simulation steps and real frame times."""
from sys import argv
from zipfile import ZipFile
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

state = json.loads(Path("/tmp/market-normal.json").read_text())
state["avatar"]["created"] = True
state.update(x=-10, z=2.5, minutes=540)
if "--track" in argv:
    state["trackStory"] = True
if "--delivery" in argv:
    state["errand"] = dict(completed=0, packed=0, cycling=False, order=["bread", "apple"])
if "--hour" in argv:
    state["minutes"] = 594
hill = "--hill" in argv
if hill:
    state.update(x=-7, z=15.45)
html = ZipFile(argv[1]).read("Saykanda.html")
with sync_playwright() as w:
    browser = w.chromium.launch(executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"])
    print(browser.version, argv[1])
    for low in ([False] if "--probe" in argv or "--no-shadows" in argv else [False, True]):
        state["options"]["low"] = low
        page = browser.new_page(viewport={"width":820,"height":600})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text[:300]) if m.type=="error" and "404" not in m.text else None)
        if "--no-shadows" in argv:
            page.add_init_script("localStorage.setItem('pashto-quest:3d:sun-shadows','off')")
            print("Sun shadows off")
        page.add_init_script("""localStorage.setItem("pashto-quest:3d:prototype-1",%s);
        const raf=window.requestAnimationFrame.bind(window)
        window.realFrame=raf
        let t=0
        window.requestAnimationFrame=cb=>raf(()=>cb(t+=75))""" % json.dumps(json.dumps(state)))
        page.route("**/Saykanda.html",lambda r:r.fulfill(body=html,content_type="text/html; charset=utf-8"))
        page.goto("http://localhost:8173/Saykanda.html")
        page.wait_for_selector("canvas[data-view]")
        if "--track" in argv:
            page.wait_for_selector("#storyCompass:visible")
        if "--delivery" in argv:
            page.wait_for_selector("#storyCompass:visible")
            assert "Item 1" in page.inner_text("#destination")
        result = page.evaluate("""async hill=>{
         const c=document.querySelector("canvas"), frames=[],calls=[],triangles=[]
         for(let i=0;i<8;i++)await new Promise(realFrame)
         const send=type=>window.dispatchEvent(new KeyboardEvent(type,{code:hill?"KeyA":"KeyD"}))
         send("keydown")
         let start=performance.now(),prev=start
         for(let i=0;i<80;i++){
            await new Promise(realFrame)
            const now=performance.now()
            frames.push(now-prev);prev=now;triangles.push(+c.dataset.stats.split(",")[1]);calls.push(+c.dataset.stats.split(",")[0])
         }
         send("keyup")
         return {end:c.dataset.position,elevation:c.dataset.height,width:c.width,height:c.height,fps:80000/(prev-start),p95:frames.sort((a,b)=>a-b)[75],triangles:triangles.sort((a,b)=>a-b)[39],calls:calls.sort((a,b)=>a-b)[39]}
        }""",hill)
        if "--probe" in argv:
            print("Shadow refresh frames",page.evaluate("window.refreshes || []"))
        print("low" if low else "medium",result,flush=True)
        assert abs(float(result["end"].split(",")[0])-(-24.1 if hill else 7.1))<.001
        if hill:
            assert float(result["elevation"])>4.75
        assert not errors,errors
        page.close()
