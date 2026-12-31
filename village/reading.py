"""Exercise the morning reading session using course.test.mjs market fixtures."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json

state = json.loads(Path("/tmp/club.json").read_text())
shelf = json.loads(Path("/tmp/reading-shelf.json").read_text())
state["avatar"]["created"] = True
state["options"]["low"] = True
state["view"].update(first=True, pitch=0.12, yaw=0.28)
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
        page.screenshot(path="/tmp/"+name+"15.jpg")

    enter()
    page.wait_for_timeout(650)
    assert "Morning reading" in page.inner_text("footer")
    press("h")
    snap("board")
    press("h")
    press("j")
    click("#morning")
    cues=[]
    for turn in range(4):
        cue=page.inner_text("#readCue")
        cues.append(cue)
        cards=page.locator(".readChoices button")
        texts=cards.locator("bdi").all_inner_texts()
        assert len(set(texts))==3
        assert all(any(c["ps"]==text for c in shelf) for text in texts)
        hits=[i for i,ps in enumerate(texts) if any(c["ps"]==ps and c["en"]==cue for c in shelf)]
        assert len(hits)==1
        chosen=hits[0]
        if not turn:
            snap("question")
            cards.nth((chosen+1)%3).click()
            assert "Try" in page.inner_text("#readHint")
            snap("hint")
            cards.nth((chosen+2)%3).click()
        cards.nth(chosen).click()
        click("#nextPage")
    assert len(set(cues[:3]))==3 and cues[3]==cues[0]
    assert "6 choices" in page.inner_text("dialog")
    snap("recap")
    click("#close")
    page.reload()
    page.wait_for_selector("canvas[data-view]")
    assert saved()["education"]==state["education"]
    print("PASS three studied words, two misses, one delayed retry, recap and unchanged education after reload")
    state["options"].update(script=False,roman=True,size=26)
    page.set_viewport_size({"width":680,"height":540})
    enter()
    press("j")
    click("#morning")
    assert page.locator(".readChoices em").count()==3
    assert not page.locator(".readChoices bdi").count()
    assert page.locator("dialog").evaluate("d=>d.scrollWidth<=d.clientWidth+1")
    snap("roman")
    press("Escape")
    press("j")
    click("#timetable")
    click("#event441")
    page.wait_for_function("!document.querySelector('dialog').open")
    press("j")
    assert not page.locator("#morning").count()
    print("PASS Roman only, large text, cancellation and school departure")
    page.set_viewport_size({"width":1060,"height":750})
    state["options"].update(script=True, size=17)
    state.update(minutes=1020,x=0.05,z=-5.84)
    state["view"].update(yaw=.45,pitch=.42)
    enter()
    page.wait_for_timeout(600)
    press("h")
    snap("painting")
    state.update(x=-16.85,z=-16.48,minutes=420)
    state["view"].update(yaw=0,pitch=.2)
    enter()
    page.wait_for_timeout(2200)
    snap("market")
    print("PASS classroom and market views without browser errors")
    assert not errors,errors
