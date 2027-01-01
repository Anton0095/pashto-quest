"""Exercise the morning reading session using course.test.mjs market fixtures."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json

state = json.loads(Path("/tmp/market-normal.json").read_text())
state["avatar"]["created"] = True
state["options"]["low"] = False
state["view"].update(first=True, pitch=-0.04, yaw=-0.43)
state.update(minutes=390, x=0, z=-4.15)
key = "pashto-quest:3d:prototype-1"
with sync_playwright() as w:
    browser = w.chromium.launch(executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width":1060, "height":750})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(22000)
    press, click = page.keyboard.press, page.click
    page.route("http://localhost:8173/",lambda route:route.fulfill(content_type="text/html",body=""))
    def enter():
        page.goto("http://localhost:8173/")
        page.evaluate("([k,s])=>localStorage.setItem(k,JSON.stringify(s))", [key,state])
        page.goto("http://localhost:8173/Saykanda.html")
        page.wait_for_selector("canvas[data-view]")

    def saved():
        return page.evaluate("k=>JSON.parse(localStorage.getItem(k))",key)

    def snap(name):
        page.screenshot(path="/tmp/"+name+"32.jpg")

    state["quest"].update(lamp=True,placed=True)
    state.update(circle="hosted",lakePage="bound",decor={"picture":"right","rug":"clay"},minutes=1080)
    enter()
    press("j")
    assert not page.locator("#shareStory").count()
    click("#timetable")
    click("#event390")
    page.wait_for_selector("dialog",state="hidden")
    press("j")
    assert page.locator("#morning").count()
    click("#shareStory")
    snap("nayab")
    click("#showLabels")
    def choose(word):
        page.locator("#classWords button").filter(has_text=word).click()
    choose("darwaaza")
    assert "Door" in page.inner_text("#classHint")
    snap("retry")
    choose("kor")
    press("Escape")
    assert not saved().get("classFrame")
    press("j")
    click("#shareStory")
    click("#showLabels")
    choose("kor")
    snap("omar")
    choose("darwaaza")
    snap("frames")
    click("#gold")
    assert saved()["classFrame"]=="gold"
    click("#close")
    page.reload()
    page.wait_for_selector("canvas[data-view]")
    page.wait_for_timeout(900)
    press("h")
    snap("school")
    press("h")
    press("j")
    assert not page.locator("#shareStory").count()
    assert "gold" in page.inner_text("#circlePlan")
    assert saved()["education"]==state["education"]
    print("PASS timetable, coexistence, retry, cancellation, gold frame, reload and education isolation")
    state.update(minutes=390)
    state["options"].update(script=False,roman=True,size=26,low=True)
    page.set_viewport_size({"width":680,"height":540})
    enter()
    press("j")
    click("#shareStory")
    click("#showLabels")
    assert not page.locator("#classWords bdi").count()
    assert page.locator("dialog").evaluate("d=>d.scrollWidth<=d.clientWidth+1")
    choose("kor")
    choose("darwaaza")
    click("#teal")
    click("#close")
    press("j")
    click("#timetable")
    click("#event441")
    page.wait_for_selector("dialog",state="hidden")
    page.reload()
    page.wait_for_selector("canvas[data-view]")
    assert saved()["classFrame"]=="teal"
    assert saved()["education"]==state["education"]
    page.wait_for_timeout(900)
    press("h")
    snap("teal")
    print("PASS Roman only, large text, teal frame and school departure")
    assert not errors,errors
    browser.close()
