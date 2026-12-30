"""Visit both homes and deliver a postcard after reloading."""

from pathlib import Path
from walking import walk
import json, subprocess, math
from playwright.sync_api import sync_playwright

subprocess.run(["node", "course.test.mjs", "market"], check=True)
state = json.loads(Path("/tmp/post.json").read_text())
state.update(x=7, z=9.6, minutes=1140)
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
    cards = {c["id"]: c for c in json.loads(Path("/tmp/light-tags.json").read_text())}

    def snapshot():
        return page.evaluate("k=>JSON.parse(localStorage.getItem(k))", key)

    enter()
    page.wait_for_selector('canvas[data-enclosed="true"]')
    page.mouse.move(120, 305)
    page.mouse.down()
    page.mouse.move(748, 305, steps=6)
    page.mouse.up()
    page.wait_for_selector('canvas[data-enclosed="false"]')
    page.screenshot(path="/tmp/door9.jpg")
    page.mouse.down()
    page.mouse.move(120, 305, steps=6)
    page.mouse.up()
    page.wait_for_selector('canvas[data-enclosed="true"]')
    print("PASS culling off toward doorway and on facing back wall")
    press("j")
    click("#map")
    assert page.locator('circle[fill="#792957"]').count() == 5
    page.screenshot(path="/tmp/houses9.jpg")
    click("#close")
    press("e")
    page.wait_for_selector(".stamp")
    page.screenshot(path="/tmp/stamps9.jpg")
    for i in (2, 0, 4):
        page.locator(".stamp").nth(i).click()
    assert page.inner_text("h2") == "Ready to deliver"
    click("#close")
    page.reload()
    page.wait_for_selector("canvas[data-view]")
    ids = snapshot()["post"]["ids"]
    print("PASS map, stamps and restored postcard")
    for x,z in [(8,9.6),(8,13.35),(12.6,13.35),(12.6,1.25),(14,1.25),(14,-4.75),(13.1,-4.75)]:
        walk(page,x,z)
        print("Walked",x,z)
    press("e")
    for i,card_id in enumerate(ids):
        options = page.locator(".readPost")
        options.first.wait_for()
        answer = options.all_inner_texts().index(cards[card_id]["en"])
        if i == 0:
            options.nth((answer+1)%5).click()
            assert "try another" in page.inner_text("#hintPost")
        options.nth(answer).click()
    assert "A print" in page.inner_text("h2")
    click("#close")
    page.reload()
    page.wait_for_selector("canvas[data-view]")
    state = snapshot()
    assert state["post"]["delivered"] and state["post"]["ids"] == ids
    assert state["education"] == json.loads(Path("/tmp/post.json").read_text())["education"]
    print("PASS walk, wrong meaning, delivery, reload and unchanged study record")
    state.update(x=-7,z=9)
    state["view"].update(yaw=math.pi/2, pitch=0)
    enter()
    press("h")
    page.wait_for_timeout(400)
    page.screenshot(path="/tmp/frame9.jpg")
    assert not errors, errors
