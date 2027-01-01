"""Test competing interactions using the node course.test.mjs later fixture."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

key = "pashto-quest:3d:prototype-1"
state = json.loads(Path("/tmp/later.json").read_text())
state["avatar"]["created"] = True
state["options"]["low"] = True
state["quest"].update(lamp=True, placed=True)
state.update(circle="hosted", lakePage="sketch", minutes=600, x=17, z=1)
with sync_playwright() as w:
    browser = w.chromium.launch(executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width":920, "height":680})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(18000)
    press, click = page.keyboard.press, page.click
    page.goto("http://localhost:8173/")
    page.evaluate("([k,s])=>localStorage.setItem(k,JSON.stringify(s))", [key,state])
    page.goto("http://localhost:8173/Saykanda.html")
    page.wait_for_selector("canvas[data-view]")
    press("e")
    page.wait_for_selector("#pageDoor")
    click("#close")
    press("j")
    click("[data-pin=nature]")
    page.wait_for_function("document.querySelector('#bearing').textContent.includes('Stage 2')")
    press("e")
    page.wait_for_selector("#launch")
    page.screenshot(path="/tmp/lakeLesson33.jpg",quality=93)
    click("#regular")
    page.wait_for_selector("#pageDoor")
    click("#close")
    press("e")
    click("#launch")
    page.wait_for_selector("#learn")
    page.reload()
    page.wait_for_function("document.querySelector('#bearing').textContent.includes('Resume')")
    press("e")
    page.wait_for_selector("#learn")
    progress = page.evaluate("key=>JSON.parse(localStorage.getItem(key))",key)
    assert progress["lakePage"]=="sketch" and progress["visit"]["place"]=="nature"
    assert not errors,errors
    print("PASS Stage 2 Lake pin, alternate sketch, lesson launch and reload with sketch intact")
    browser.close()
