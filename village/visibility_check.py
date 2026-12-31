"""Compare fixed views from two ZIPs and exercise shadow map switches."""
import json, math, sys
from PIL import Image, ImageChops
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
    for version, path in enumerate(sys.argv[1:], 24):
        html = ZipFile(path).read("Saykanda.html")
        for name, x, z, yaw, first in [
            ("street", -5, 2.5, 0, False),
            ("school", 1, 2.5, 0, False),
            ("east", 7, 2.5, 0, False),
            ("threshold", 0, -3, 0, True),
            ("inside", 0, -4.6, 0, True),
            ("outside", 0, -5, math.pi, True),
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
            for tier in ["medium", "low"]:
                if tier == "low":
                    page.click("#settings")
                    page.click("#low")
                    page.click("#close")
                stats = sample()
                assert canvas.evaluate("c=>c.width") == (451 if tier=="low" else 820)
                path = f"/tmp/{name}-{tier}-{version}.png"
                page.screenshot(path=path)
                print(version, name, tier, stats, end=" ")
                if version == 24:
                    counts[name,tier] = stats
                else:
                    with Image.open(path) as shot, Image.open(f"/tmp/{name}-{tier}-24.png") as old:
                        diff = ImageChops.difference(shot, old).getbbox()
                        print("pixel difference bounds", diff, end=" ")
                        assert diff is None
                    before = counts[name,tier]
                    assert stats[0] <= before[0] and stats[1] <= before[1]
                    if name == "street":
                        assert stats[1] < before[1]
                print("OK")
            page.close()
    assert version == 25
    browser.close()
