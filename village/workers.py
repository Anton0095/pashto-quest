"""Test optional worker encounters, shift changes and quest priority."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright


state=json.loads(Path("/tmp/market-normal.json").read_text())

state["avatar"]["created"]=True
state["view"].update(first=True,yaw=0,pitch=.3)
state["options"]["low"]=False
key="pashto-quest:3d:prototype-1"
url="http://localhost:8173/"
with sync_playwright() as w:
    b=w.chromium.launch(executable_path="/usr/bin/chromium",args=["--no-sandbox","--enable-unsafe-swiftshader"])
    page=b.new_page(viewport={"width":1000,"height":742})
    page.set_default_timeout(20000)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.route(url,lambda r:r.fulfill(body="",content_type="text/html"))
    click,press=page.click,page.keyboard.press
    def enter(s):
        page.goto(url)
        page.evaluate("([k,s])=>localStorage.setItem(k,JSON.stringify(s))",[key,s])
        page.goto(url+"Saykanda.html")
        page.wait_for_selector("#world[data-view=first]")
    def snap(name):
        page.screenshot(path="/tmp/"+name+"20.jpg",quality=93)
    def saved():
        return page.evaluate("k=>JSON.parse(localStorage.getItem(k))",key)
    def visit(x,z,t):
        state.update(x=x,z=z,minutes=t)
        enter(state)
        page.wait_for_timeout(600)
        print(page.inner_text("footer"),flush=True)
    def practice(name,right):
        snap(name)
        press("e")
        if name=="Farid":
            assert page.inner_text("dialog h2")=="Edris"
            click("#meetWorker")
        assert name in page.inner_text("dialog"),page.inner_text("dialog")[:150]
        opts=page.locator("#workWords bdi").all_inner_texts()
        assert set(opts)=={"مڼه","کتاب","اوبه"},opts
        buttons=page.locator("#workWords button")
        buttons.nth(opts.index("اوبه")).click()
        assert "Try again" in page.inner_text("#workHint")
        snap(name+"Words")
        buttons.nth(opts.index(right)).click()
        assert page.locator("#workWords button:disabled").count()==3
        click("#close")
        press("j")
        assert saved()["education"]==state["education"]
        click("#close")
    visit(-11.82,.45,500)
    practice("Farid","کتاب")
    state["view"]["pitch"]=.14
    visit(-5.03,5.02,650)
    press("j")
    click("#timetable")
    snap("hours")
    click("#event720")
    page.wait_for_function("document.querySelector('footer').innerText.includes('Laila')")
    practice("Laila","مڼه")
    press("j")
    click("#map")
    assert page.locator(".map title").count()==2
    snap("map")
    click("#close")
    page.reload()
    page.wait_for_selector("canvas[data-view]")
    press("j")
    click("#timetable")
    assert page.inner_text("dialog").count("Lunch by the west stall")==2
    click("#event792")
    state["view"]["pitch"]=.26
    visit(9.1,.25,840)
    snap("east")
    press("e")
    assert "Deena" in page.inner_text("dialog")
    click("#meetWorker")
    assert "East stall" in page.inner_text("dialog")
    click("#close")
    press("j")
    click("#meetWorker")
    assert "Laila" in page.inner_text("dialog")
    click("#close")
    visit(-5.3,4.75,1160)
    press("j")
    click("#map")
    assert not page.locator(".map title").count()
    assert not errors,errors
    print("PASS shifts, both labels and retries, wait, reload, map, quest priority and education isolation")
    b.close()
