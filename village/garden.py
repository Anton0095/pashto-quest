"""Walk the nursery route with a real Stage 1 save and check the home reward."""
from pathlib import Path
from walking import walk
from playwright.sync_api import sync_playwright
import json, math
state=json.loads(Path("/tmp/market-normal.json").read_text())
state.update(x=18.5,z=14.6,minutes=540)
state["avatar"]["created"]=True
state["options"]["low"]=True
state["view"].update(first=True,pitch=.16)
key="pashto-quest:3d:prototype-1"
with sync_playwright() as w:
    browser=w.chromium.launch(executable_path="/usr/bin/chromium",
        args=["--no-sandbox","--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":1040,"height":740})
    page.set_default_timeout(25000)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.route("http://localhost:8173/",lambda r:r.fulfill(content_type="text/html",body=""))
    press,click=page.keyboard.press,page.click
    def enter(s):
        page.goto("http://localhost:8173/")
        page.evaluate("([k,s])=>localStorage.setItem(k,JSON.stringify(s))",[key,s])
        page.goto("http://localhost:8173/Saykanda.html")
        page.wait_for_selector('canvas[data-view="first"]')
    def snap(name):
        page.wait_for_timeout(300)
        page.screenshot(path="/tmp/"+name+"16.jpg")
    def saved():
        return page.evaluate("k=>JSON.parse(localStorage.getItem(k))",key)
    enter(state)
    snap("nursery")
    press("j")
    click("#garden")
    snap("guide")
    labels=page.locator(".gardenWords bdi").all_inner_texts()
    assert len(labels)==4
    click("#trackGarden")
    for n,x in enumerate([16.5,18.5,20.5,18.5]):
        walk(page,x,12)
        press("e")
        if n==3:
            assert "Growing" in page.inner_text("dialog")
            assert not page.locator(".gardenWords button").count()
            click("#close")
            press("j")
            click("#wait")
            walk(page,18.5,14.6)
            press("h")
            snap("bloom")
            press("h")
            walk(page,x,12)
            press("e")
        choices=page.locator(".gardenWords button")
        if n==0:
            choices.filter(has_text=labels[1]).click()
            assert "Seed" in page.inner_text("#gardenHint")
            snap("hint")
        choices.filter(has_text=labels[n]).click()
        print(page.inner_text("h2"))
        click("#close")
        page.reload()
        page.wait_for_selector("canvas[data-view]")
        assert saved()["garden"]["stage"]==n+1
        assert saved()["education"]==state["education"]
    press("e")
    assert "west wall" in page.inner_text("dialog")
    click("#close")
    press("j")
    click("#map")
    assert "Gul" in page.inner_text("dialog")
    snap("map")
    click("#close")
    s=saved()
    s.update(x=-7.4,z=9.42)
    s["view"].update(yaw=-math.pi/2,pitch=.07)
    enter(s)
    snap("vase")
    print("PASS wrong choice, four steps, reload at each step, time gate, one bouquet, map and education isolation")
    state.update(x=16.5,z=10,minutes=1080)
    enter(state)
    assert float(page.locator("canvas").get_attribute("data-position").split(",")[1])>11
    press("e")
    assert "garden sign" in page.inner_text("h2")
    assert not errors,errors
    print("PASS older save moved clear of bed and signs available after hours")
    state["options"].update(script=False,roman=True,size=26)
    page.set_viewport_size({"width":680,"height":540})
    enter(state)
    press("e")
    assert page.locator(".gardenWords em").count()==4
    assert not page.locator(".gardenWords bdi").count()
    assert page.locator("dialog").evaluate("d=>d.scrollWidth<=d.clientWidth+1")
    snap("roman")
    click("#seedGuide")
    assert page.locator("dialog").evaluate("d=>d.scrollWidth<=d.clientWidth+1")
    assert not errors,errors
    print("PASS Roman labels and guide at size 26 in 680 x 540")
