"""Compare packaged resident poses with a fixed camera and frame count."""
import json
import sys
from pathlib import Path
from zipfile import ZipFile

from playwright.sync_api import sync_playwright

key = "pashto-quest:3d:prototype-1"
state = json.loads(Path("/tmp/market-normal.json").read_text())
state["avatar"]["created"] = True
state["options"]["low"] = False
state["view"].update(yaw=0, pitch=0.2, first=True)
assert len(sys.argv) == 3
reference = {}
with sync_playwright() as w:
    browser = w.chromium.launch(executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"])
    for version, path in enumerate(sys.argv[1:], 37):
        html = ZipFile(path).read("Saykanda.html")
        assert b"geometryTrace" not in html
        for name, x, z, minutes in [
            ("reading", 0, -3.6, 410),
            ("yard", 7, -10.9, 540),
            ("painting", 0, -3.6, 1040)
        ]:
            state.update(x=x,z=z,minutes=minutes)
            page = browser.new_page(viewport={"width": 860, "height": 600})
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.route("**/Saykanda.html", lambda r: r.fulfill(
                body=html, content_type="text/html; charset=utf-8"))
            page.add_init_script("""localStorage.setItem('%s',%s)
                const raf=window.requestAnimationFrame.bind(window)
                let t=0
                window.requestAnimationFrame=fn=>raf(()=>{
                    if(t>=900){window.finished=true;return}
                    fn(t+=75)
                })""" % (key,json.dumps(json.dumps(state))))
            page.goto("http://localhost:8173/Saykanda.html")
            page.wait_for_function("window.finished",polling=100,timeout=60000)
            stats=page.locator("canvas[data-view=first]").get_attribute("data-stats")
            assert not errors, errors
            image=page.screenshot(path=f"/tmp/{name}{version}.png")
            print(version,name,stats)
            if version==37:
                reference[name]=image
            else:
                assert image==reference[name],name
                print("PASS pixel match",name)
            page.close()
    browser.close()
