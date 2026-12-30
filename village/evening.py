"""Use a passed Stage 1 snapshot. Move between story locations via saved coordinates."""

from pathlib import Path
import json, subprocess
from playwright.sync_api import sync_playwright

subprocess.run(["node", "course.test.mjs", "market"], check=True)
state = json.loads(Path("/tmp/market-normal.json").read_text())
state.update(x=-5.8, z=1.8)
state["avatar"]["created"] = True
state["options"]["low"] = True
key = "pashto-quest:3d:prototype-1"
with sync_playwright() as w:
    b = w.chromium.launch(
        executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"],
    )
    page = b.new_page(viewport={"width": 980, "height": 710})
    page.set_default_timeout(16000)
    errors = []
    page.on("pageerror", lambda e: (print(e), errors.append(str(e))))

    def enter(s):
        page.goto("http://localhost:8173/")
        page.evaluate(
            "([key,s])=>localStorage.setItem(key,JSON.stringify(s))", [key, s]
        )
        page.goto("http://localhost:8173/Saykanda.html")
        page.wait_for_selector("canvas[data-view]")

    def snap():
        return page.evaluate("key=>JSON.parse(localStorage.getItem(key))", key)

    press = page.keyboard.press
    click = page.click
    enter(state)
    press("e")
    click("#farewell")
    assert "Muhammad" in page.inner_text("#clue")
    click("#sign")
    print(page.inner_text("dialog"))
    click("#close")
    s = snap()
    assert s["circle"] == "planned"
    s.update(x=7, z=0)
    enter(s)
    press("e")
    click("#buy")
    click("#close")
    s = snap()
    s.update(x=-7, z=10.6)
    enter(s)
    press("e")
    click("#left")
    press("e")
    click("#host")
    page.wait_for_function(
        "document.querySelector('footer').innerText.includes('Medina')"
    )
    page.reload()
    page.wait_for_selector("canvas[data-view]")
    page.wait_for_function(
        "document.querySelector('footer').innerText.includes('Medina')"
    )
    page.screenshot(path="/tmp/guests.jpg")
    press("e")
    click("#openDoor")
    assert "parcel" in page.inner_text("#clue")
    click("#openBook")
    print(page.inner_text("dialog"))
    click("#close")
    assert snap()["circle"] == "hosted"
    page.reload()
    page.wait_for_selector("canvas[data-view]")
    press("e")
    click("#decorate")
    page.select_option("#picture", "left")
    page.select_option("#rug", "indigo")
    click("#arrange")
    page.reload()
    page.wait_for_selector("canvas[data-view]")
    assert snap()["decor"] == {"picture": "left", "rug": "indigo"}
    press("h")
    page.screenshot(path="/tmp/shelf.jpg")
    press("h")
    press("e")
    click("#readShelf")
    print(page.inner_text("dialog"))
    assert not page.locator("#meaning").count()
    click("#reveal")
    assert page.inner_text("#meaning")
    click("#nextCard")
    click("#previous")
    page.screenshot(path="/tmp/cards.jpg")
    click("#close")
    press("j")
    assert "Reputation +3" in page.inner_text("dialog")
    assert snap()["education"] == state["education"]
    assert not errors
    print(
        "PASS sign, purchase, hosting, guest reload, wrong choice, story, shelf, no learning writes"
    )
