"""Exercise the shipped shadow preference and count actual shadow-map passes."""
from pathlib import Path
from zipfile import ZipFile
import json
import sys
from playwright.sync_api import sync_playwright

state = json.loads(Path("/tmp/market-normal.json").read_text())
state["avatar"]["created"] = True
state["options"]["low"] = False
state.update(minutes=599.9, x=-5, z=2.5)
state["view"].update(first=False, pitch=.15, yaw=0)

with sync_playwright() as api:
    browser = api.chromium.launch(executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"])
    start = 34 if "--current" in sys.argv else 25
    paths = [arg for arg in sys.argv[1:] if arg != "--current"]
    assert len(paths) == 2
    for version, path in enumerate(paths, start):
        html = ZipFile(path).read("Saykanda.html")
        page = browser.new_page(viewport={"width":820, "height":600})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text[:300]) if
                m.type=="error" or "GL_INVALID" in m.text else None)
        page.add_init_script("""
            localStorage.setItem('pashto-quest:3d:prototype-1',%s);
            const raf = window.requestAnimationFrame.bind(window)
            window.t = 100
            window.requestAnimationFrame=cb=>raf(()=>cb(window.t))
            window.passes=0
            const proto=WebGL2RenderingContext.prototype, viewport=proto.viewport
            proto.viewport=function(x,y,w,h){
                if(w===1024 && h===1024) window.passes++
                return viewport.call(this,x,y,w,h)
            }
        """ % json.dumps(json.dumps(state)))
        page.route("**/Saykanda.html", lambda r:r.fulfill(body=html,
                   content_type="text/html; charset=utf-8"))
        page.goto("http://localhost:8173/Saykanda.html")

        def check(label, expected, width=820):
            page.wait_for_selector("canvas[data-view]")
            page.evaluate("async()=>{for(let i=0;i<4;i++)await new Promise(requestAnimationFrame)}")
            passes, pixels = page.evaluate("[passes,document.querySelector('canvas').width]")
            print(version, label, passes, pixels)
            assert not errors, errors
            assert (passes,pixels)==(expected,width)

        check("boot",1)
        page.set_viewport_size({"width":740,"height":540})
        count = 2 if version==25 else 1
        check("resize",count,740)
        page.set_viewport_size({"width":820,"height":600})
        count = 3 if version==25 else 1
        check("restore",count)
        page.evaluate("window.t+=75")
        check("hour",count+1)
        page.screenshot(path=f"/tmp/hour{version}.png")
        if version == start + 1:
            assert Path(f"/tmp/hour{start}.png").read_bytes()==Path(f"/tmp/hour{version}.png").read_bytes()
        if version >= 26:
            page.click("#settings")
            assert page.is_checked("#shadows")
            page.click("#shadows")
            page.screenshot(path=f"/tmp/settings{version}.png")
            page.click("#close")
            check("off",2)
            page.screenshot(path=f"/tmp/unlit{version}.png")
            assert Path(f"/tmp/unlit{version}.png").read_bytes()!=Path(f"/tmp/hour{version}.png").read_bytes()
            page.click("#settings")
            page.click("#shadows")
            page.click("#close")
            check("live re-enable",3)
            assert page.screenshot()==Path(f"/tmp/hour{version}.png").read_bytes()
            page.click("#settings")
            page.click("#shadows")
            page.click("#close")
            check("live disable again",3)
            page.reload()
            check("off after reload",0)
            page.click("#settings")
            assert not page.is_checked("#shadows")
            page.click("#low")
            assert page.is_disabled("#shadows")
            page.click("#close")
            check("low",0,451)
            page.screenshot(path=f"/tmp/low{version}.png")
            page.click("#settings")
            page.click("#low")
            assert not page.is_checked("#shadows")
            page.click("#shadows")
            page.click("#close")
            check("on",1)
            page.click("#settings")
            page.click("#low")
            assert not page.is_checked("#shadows")
            page.click("#low")
            assert page.is_checked("#shadows")
            page.click("#close")
            check("restored",2)
        page.close()
    if start == 34:
        for mode in ("unlit", "low"):
            assert Path(f"/tmp/{mode}34.png").read_bytes()==Path(f"/tmp/{mode}35.png").read_bytes()
        print("PASS identical screenshots with shadows on, off and reduced resolution")
    browser.close()
