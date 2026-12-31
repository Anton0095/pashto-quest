"""Walk the three markers and verify both save and camera restoration."""

from pathlib import Path
from walking import walk
import json, subprocess
from playwright.sync_api import sync_playwright

subprocess.run(["node", "course.test.mjs", "market"], check=True)
state = json.loads(Path("/tmp/market-normal.json").read_text())
state.update(x=-11.5, z=15.35, minutes=540)
state["avatar"]["created"] = True
state["options"]["low"] = True
state["view"]["first"] = True
key = "pashto-quest:3d:prototype-1"
with sync_playwright() as w:
    b = w.chromium.launch(
        executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"],
    )
    page = b.new_page(viewport={"width": 980, "height": 710})
    errors = []
    page.on("pageerror", lambda e: (print(e), errors.append(str(e))))
    page.set_default_timeout(25000)

    def enter():
        page.goto("http://localhost:8173/")
        page.evaluate(
            "([k,s])=>localStorage.setItem(k,JSON.stringify(s))", [key, state]
        )
        page.goto("http://localhost:8173/Saykanda.html")
        page.wait_for_selector("canvas[data-view]")

    press = page.keyboard.press
    click = page.click
    # Use the same origin without fetching the directory listing or its icon.
    page.route("http://localhost:8173/", lambda route: route.fulfill(
        content_type="text/html", body='<link rel="icon" href="data:,">'
    ))
    page.on("console", lambda msg: errors.append(msg.text[:160]) if msg.type == "error" else None)
    def snap(name):
        page.wait_for_timeout(380)
        page.screenshot(path="/tmp/" + name + "11.jpg")

    def saved():
        return page.evaluate("k=>JSON.parse(localStorage.getItem(k))", key)

    enter()
    press("j")
    click("#winds")
    snap("guide")
    click("#trackTrail")
    heights = []
    for i, label in enumerate(["Tree", "Mountain", "Sky"]):
        walk(page, -14-5*i, 15.35)
        height = float(page.locator("canvas").get_attribute("data-height"))
        heights.append(height)
        print(label, height)
        assert "Read trail marker" in page.inner_text("footer")
        if i==1:
            snap("pass")
        press("e")
        if i == 0:
            page.get_by_role("button", name="Mountain").click()
            assert "trunk" in page.inner_text("#trailHint")
            snap("retry")
        page.get_by_role("button",name=label,exact=True).click()
        assert "Pennant" in page.inner_text("h2")
        click("#close")
        page.wait_for_function("n=>JSON.parse(localStorage.getItem('pashto-quest:3d:prototype-1')).trail?.length===n",arg=i+1)
        if i == 1:
            page.reload()
            page.wait_for_selector("canvas[data-view]")
            assert saved()["trail"] == ["tree", "mountain"]
            press("v")
            snap("raised")
            press("v")
    assert heights[0]<heights[1]<heights[2] and heights[2]>4.7
    press("e")
    click("#panorama")
    page.wait_for_selector('canvas[data-view="summit"]')
    snap("summit")
    page.keyboard.down("a")
    page.wait_for_timeout(780)
    page.keyboard.up("a")
    snap("north")
    press("e")
    page.wait_for_selector('canvas[data-view="first"]')
    press("j")
    click("#map")
    assert "Three winds" in page.inner_text("dialog")
    snap("map")
    click("#close")
    page.reload()
    page.wait_for_selector("canvas[data-view]")
    assert saved()["trail"] == ["tree","mountain","sky"]
    assert saved()["education"] == state["education"]
    press("v")
    walk(page,-11.5,15.35)
    assert float(page.locator("canvas").get_attribute("data-height")) == 0
    print("PASS ascent, retry, three pennants, partial and full reload, pan, map, descent and learning isolation")
    state.update(x=-19,z=14)
    enter()
    assert float(page.locator("canvas").get_attribute("data-position").split(",")[1])>15
    assert not errors, errors
    print("PASS older save cleared marker footprint")

    state.update(x=-19, z=14.85)
    enter()
    assert abs(float(page.locator("canvas").get_attribute("data-position").split(",")[1])-14.85)<.01
    state.update(x=-12, z=15.35, riding=True)
    enter()
    page.keyboard.down("a")
    page.wait_for_function('Number(document.querySelector("canvas").dataset.height)>4.78')
    page.keyboard.up("a")
    page.reload()
    page.wait_for_selector("canvas[data-view]")
    assert saved()["riding"]
    assert float(page.locator("canvas").get_attribute("data-height"))>4.7
    press("r")
    page.wait_for_function("!JSON.parse(localStorage.getItem('pashto-quest:3d:prototype-1')).riding")
    assert not errors, errors
    print("PASS valid nearby save, mounted ascent, reload and dismount")
