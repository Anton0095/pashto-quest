"""A/B test the first-frame time boundary with old and new desktop ZIPs."""

import json
from pathlib import Path
from sys import argv
from zipfile import ZipFile
from playwright.sync_api import sync_playwright

state = json.loads(Path("/tmp/market-normal.json").read_text())
state.update(x=-18, z=-17.8, minutes=420)
state["avatar"]["created"] = True
state["options"]["low"] = True
with sync_playwright() as w:
    b = w.chromium.launch(
        executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"],
    )
    for index, path in enumerate(argv[1:]):
        with ZipFile(path) as z:
            html = z.read("Saykanda.html")
        page = b.new_page(viewport={"width": 820, "height": 600})
        page.route(
            "**/Saykanda.html",
            lambda route: route.fulfill(
                body=html, content_type="text/html; charset=utf-8"
            ),
        )
        page.add_init_script(
            "localStorage.setItem('pashto-quest:3d:prototype-1',"
            + json.dumps(json.dumps(state))
            + ");"
            + """
        const frame=requestAnimationFrame.bind(window)
        window.requestAnimationFrame=fn=>{
          window.requestAnimationFrame=frame
          return frame(t=>fn(t-2000))
        }"""
        )
        page.goto("http://localhost:8173/Saykanda.html")
        page.wait_for_selector("canvas[data-view]")
        page.keyboard.press("e")
        visible = page.get_by_role("button", name="Meet Zamir").count()
        clock = page.inner_text("#clock")
        print(Path(path).name, clock, "Zamir button", visible)
        if index:
            assert visible == 1 and "07:00" in clock
        else:
            assert visible == 0 and "06:" in clock
        page.close()
