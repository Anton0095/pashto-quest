"""Check appearance previews, cancellation, unlocks and persisted changes."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json

key="pashto-quest:3d:prototype-1"
url="http://localhost:8173/Saykanda.html"
with sync_playwright() as w:
    b=w.chromium.launch(executable_path="/usr/bin/chromium",args=["--no-sandbox","--enable-unsafe-swiftshader"])
    page=b.new_page(viewport={"width":1080,"height":808})
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("console",lambda m:errors.append(m.text[:500]) if m.type=="error" and "404" not in m.text else None)
    press,click=page.keyboard.press,page.click
    def snap(name):
        assert not errors, errors
        page.screenshot(path="/tmp/"+name+"18.jpg",quality=95)
    def saved():
        return page.evaluate("k=>JSON.parse(localStorage.getItem(k))",key)
    def image():
        return page.locator("#look").evaluate("c=>c.toDataURL()")
    page.goto(url)
    page.wait_for_selector("#arrive")
    snap("welcome")
    assert page.locator("#coat option").count()==2
    front=image()
    click("#turn")
    click("#turn")
    assert image()!=front
    snap("back")
    click("#turn")
    click("#turn")
    assert image()==front
    page.select_option("#coat","1")
    page.select_option("#hair","2")
    page.select_option("#skin","0")
    page.uncheck("#hat")
    snap("clay")
    click("#arrive")
    page.wait_for_timeout(350)
    a=saved()["avatar"]
    assert a==dict(created=True,coat=1,hair=2,skin=0,hat=False),a
    press("j")
    click("#outfit")
    page.select_option("#coat","0")
    press("Escape")
    page.reload()
    page.wait_for_selector("canvas[data-view]")
    assert saved()["avatar"]==a
    print("PASS two initial tunics, turn and return, changed appearance, cancel and reload")
    s=json.loads(Path("/tmp/market-normal.json").read_text())
    s.update(x=-5.8,z=2.45,minutes=540)
    s["avatar"]=a
    s["view"].update(first=True,yaw=0,pitch=.22)
    page.evaluate("([k,s])=>localStorage.setItem(k,JSON.stringify(s))",[key,s])
    page.reload()
    page.wait_for_selector("canvas[data-view=first]")
    snap("bilal")
    press("j")
    click("#outfit")
    page.select_option("#coat","2")
    page.check("#hat")
    snap("iris")
    click("#arrive")
    page.reload()
    page.wait_for_selector("canvas[data-view=first]")
    assert saved()["avatar"]["coat"]==2
    assert saved()["education"]==s["education"]
    s=saved()
    s.update(x=1.1,z=2.88)
    s["options"].update(size=26,low=True)
    page.evaluate("([k,s])=>localStorage.setItem(k,JSON.stringify(s))",[key,s])
    page.reload()
    page.wait_for_selector("canvas[data-view=first]")
    snap("teacher")
    page.set_viewport_size({"width":680,"height":540})
    press("j")
    click("#outfit")
    assert page.locator("dialog").evaluate("d=>d.scrollWidth<=d.clientWidth+1")
    click("#turn")
    click("#arrive")
    assert not errors,errors
    print("PASS Iris unlock, education unchanged, large text and preview on low")
