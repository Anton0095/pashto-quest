"""Measure which scenery contributes geometry on the archived Update 16 camera paths."""
from pathlib import Path
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
from sys import argv
import json

html = ZipFile(argv[1]).read("Saykanda.html")
# Only patch the test response, never the archive. Keep movement and clocks intact.
for target, flag in [(b"s.visible=E<22", b"bed"), (b"d.g.visible=!0,Pa(C", b"gul"),
                     (b"t.root.visible=!0,t.move(e.minutes/2", b"lake")]:
    assert html.count(target) == 1
    html = html.replace(target, target.replace(b"visible=", b"visible=window.omit!='" + flag + b"'&&"))
state = json.loads(Path("/tmp/market-normal.json").read_text())
state["avatar"]["created"] = True
state["options"]["low"] = False
state.update(minutes=540, garden=dict(stage=4, watered=300))
state["view"].update(first=True, pitch=0, yaw=0)
with sync_playwright() as w:
    browser = w.chromium.launch(executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"])
    for name, x, z in [("street end", 7.1, 2.5), ("nursery", 18.5, 14.6)]:
        state.update(x=x, z=z)
        state["view"].update(first=name=="nursery", pitch=0 if name=="nursery" else 0.15)
        page = browser.new_page(viewport={"width":820,"height":600})
        page.add_init_script("localStorage.setItem('pashto-quest:3d:prototype-1',"
            + json.dumps(json.dumps(state)) + ");window.requestAnimationFrame=cb=>setTimeout(()=>cb(100),50)")
        page.route("**/Saykanda.html", lambda r:r.fulfill(body=html,content_type="text/html"))
        page.goto("http://localhost:8173/Saykanda.html")
        page.wait_for_selector("canvas[data-view]")
        for flag in ["none","bed","gul","lake"]:
            print(name, flag, page.evaluate("""async flag=>{
              window.omit=flag
              for (let i=0;i<3;i++) await new Promise(requestAnimationFrame)
              return document.querySelector("canvas").dataset.stats.split(",").slice(0,2)
            }""",flag))
        page.close()
