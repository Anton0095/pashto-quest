"""Compare fixed outdoor scenes from two ZIPs and exercise shadow map switches."""
import json, math, sys
from PIL import Image
from pathlib import Path
from zipfile import ZipFile
from playwright.sync_api import sync_playwright

state = json.loads(Path("/tmp/market-normal.json").read_text())
state["avatar"]["created"] = True
state["options"]["low"] = False
state.update(minutes=540, garden=dict(stage=4, watered=300))
with sync_playwright() as w:
    browser = w.chromium.launch(executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"])
    counts = {}
    for version, path in enumerate(sys.argv[1:], 16):
        html = ZipFile(path).read("Saykanda.html")
        for name, x, z, yaw, first in [
            ("street", -5, 2.5, 0, False),
            ("nursery", 18.5, 14.6, 0, True),
            ("shore", 18.1, 1, math.pi/2, True),
        ]:
            state.update(x=x, z=z)
            state["view"].update(first=first, pitch=.15, yaw=yaw)
            page = browser.new_page(viewport={"width":820, "height":600})
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("console", lambda m: errors.append(m.text[:500]) if
                    m.type=="error" or "GL_INVALID" in m.text else None)
            page.add_init_script("localStorage.setItem('pashto-quest:3d:prototype-1',"
                + json.dumps(json.dumps(state)) + """);
                const raf = window.requestAnimationFrame.bind(window)
                window.requestAnimationFrame=cb=>raf(()=>cb(100))""")
            page.route("**/Saykanda.html", lambda r:r.fulfill(body=html, content_type="text/html; charset=utf-8"))
            page.goto("http://localhost:8173/Saykanda.html")
            page.wait_for_selector("canvas[data-view]")
            canvas = page.locator("canvas")
            def sample():
                page.evaluate("async()=>{for(let i=0;i<5;i++)await new Promise(requestAnimationFrame)}")
                assert not errors, errors
                return list(map(int, canvas.get_attribute("data-stats").split(",")))
            stats = sample()
            print(version, name, stats)
            if version==16:
                counts[name] = stats[1]
            else:
                assert stats[1] < counts[name]
            page.screenshot(path=f"/tmp/{name}{version}render.jpg")
            if version==17:
                with Image.open(f"/tmp/{name}{version}render.jpg") as shot:
                    # A canopy used to fill the entire street view at x=-5.
                    assert shot.crop((220,160,600,440)).convert("L").entropy() > 3
            if version==17 and name=="nursery":
                snapshots = []
                for i in range(6):
                    page.click("#settings")
                    page.click("#low")
                    page.click("#close")
                    snapshots.append(sample())
                    assert canvas.evaluate("c=>c.width") == (451 if i%2==0 else 820)
                # First round uploads the alternate canopy buffers on demand.
                assert snapshots[2:4]==snapshots[4:], snapshots
                assert snapshots[0][:2]==snapshots[2][:2]
                assert snapshots[1][:2]==stats[:2]
                print("PASS repeated medium/low switches", snapshots)
            page.close()
