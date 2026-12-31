"""Exercise a full courtyard relay with the Stage 1 market fixture and studied tags."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright

state = json.loads(Path("/tmp/market-normal.json").read_text())
words = {c["ps"]:c["en"] for c in json.loads(Path("/tmp/light-tags.json").read_text())}
state.update(x=7,z=-11.25,minutes=540)
state["avatar"]["created"]=True
state["options"]["low"]=True
state["view"]["first"]=True
key="pashto-quest:3d:prototype-1"
with sync_playwright() as w:
    browser=w.chromium.launch(executable_path="/usr/bin/chromium",
        args=["--no-sandbox","--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":1040,"height":740})
    page.set_default_timeout(18000)
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.route("http://localhost:8173/",lambda route:route.fulfill(content_type="text/html",body=""))
    def enter():
        page.goto("http://localhost:8173/")
        page.evaluate("([k,s])=>localStorage.setItem(k,JSON.stringify(s))",[key,state])
        page.goto("http://localhost:8173/Saykanda.html")
        page.wait_for_selector("canvas[data-view]")
    def saved():
        return page.evaluate("k=>JSON.parse(localStorage.getItem(k))",key)
    def snap(name):
        page.screenshot(path="/tmp/"+name+"14.jpg")
    press=page.keyboard.press
    click=page.click
    enter()
    press("j")
    click("#passGame")
    page.wait_for_selector('canvas[data-view="pass"]')
    page.wait_for_timeout(500)
    snap("relay")
    for n in range(3):
        label=page.inner_text(".call bdi")
        answer=words[label]
        choices=page.locator(".lanes button").all_text_contents()
        pos=choices.index(answer)
        print(label,answer,choices)
        if not n:
            page.locator(".lanes button").nth((pos+1)%3).click()
            page.wait_for_function("document.querySelector('.passes [role=status]').textContent.includes('Try')")
            snap("retry")
            page.wait_for_selector(".lanes button:enabled")
            assert page.inner_text(".call bdi")==label
        if n==1:
            press("d")
            assert page.locator(".lanes button").nth(2).get_attribute("aria-pressed")=="true"
            if pos!=2:
                press("d" if pos==0 else "a")
            press("e")
        else:
            page.locator(".lanes button").nth(pos).click()
        press("e")
        page.wait_for_function("document.querySelector('.passes [role=status]').textContent.includes('match')")
        if not n:
            snap("catch")
        if n!=2:
            page.wait_for_selector(".lanes button:enabled")
    page.wait_for_selector("dialog[open]")
    assert "4 throws" in page.inner_text("dialog")
    snap("matches")
    click("#close")
    page.wait_for_selector('canvas[data-view="first"]')
    assert saved()["education"]==state["education"]
    assert (saved()["x"],saved()["z"])==(7,-11.25)
    print("PASS retry, target selection, double throw lock, three matches, camera, position and learning isolation")
    press("j")
    click("#passGame")
    press("j")
    assert not page.is_visible("#relay")
    click("#close")
    page.reload()
    page.wait_for_selector('canvas[data-view="first"]')
    assert not page.is_visible("#relay")
    state.update(minutes=950)
    enter()
    press("j")
    click("#passGame")
    page.wait_for_selector('dialog[aria-label="Courtyard closed"]',timeout=35000)
    click("#close")
    press("j")
    assert not page.locator("#passGame").count()
    assert not errors,errors
    print("PASS journal exit, reload, 16:00 closing and availability")
