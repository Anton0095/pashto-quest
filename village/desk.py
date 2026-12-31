"""Visit the library from a Stage 1 save and exercise desk practice."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright
from walking import walk

state=json.loads(Path("/tmp/market-normal.json").read_text())
state.update(x=-14,z=-1.4,minutes=565)
state["avatar"]["created"]=True
state["view"].update(first=True,yaw=0,pitch=.22)
state["options"]["low"]=True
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
        page.screenshot(path="/tmp/"+name+"19.jpg",quality=93)
    def saved():
        return page.evaluate("k=>JSON.parse(localStorage.getItem(k))",key)
    enter(state)
    walk(page,-14,-5.28)
    walk(page,-15.93,-5.28)
    page.wait_for_function("document.querySelector('footer').innerText.includes('Library desk')")
    snap("book")
    press("e")
    labels=page.locator("#objectsList bdi").all_inner_texts()
    assert len(set(labels))==6
    snap("desk")
    click("#objects")
    clues=["open book","green shade","turn its pages","row of books","textile","walked through"]
    seen=set()
    for n in range(6):
        text=page.inner_text("dialog")
        j=next(i for i,c in enumerate(clues) if c in text)
        assert j not in seen
        seen.add(j)
        choices=page.locator("#matches button")
        opts=page.locator("#matches bdi").all_inner_texts()
        assert len(set(opts))==3
        right=opts.index(labels[j])
        if n==0:
            choices.nth((right+1)%3).click()
            choices.nth((right+2)%3).click()
            assert "Try another" in page.inner_text("#deskHint")
            snap("retry")
        choices.nth(right).click()
        click("#deskNext")
    assert "5 of 6" in page.inner_text("dialog")
    snap("recap")
    click("#browseDesk")
    click("#lookup")
    assert "473" in page.inner_text("#count")
    press("Escape")
    press("e")
    click("#rules")
    assert "concepts" in page.inner_text("#count")
    press("Escape")
    page.reload()
    page.wait_for_selector("#world[data-view=first]")
    s=saved()
    assert s["education"]==state["education"] and s["quest"]==state["quest"]
    print("PASS all six matches, two misses on one object, reference links, reload and education isolation")
    s["options"].update(script=False,roman=True,size=26)
    page.set_viewport_size({"width":680,"height":540})
    enter(s)
    press("e")
    assert page.locator("dialog").evaluate("d=>d.scrollWidth<=d.clientWidth+1")
    click("#objects")
    assert page.locator("#matches em").count()==3 and not page.locator("#matches bdi").count()
    assert page.locator("dialog").evaluate("d=>d.scrollWidth<=d.clientWidth+1")
    press("Escape")
    assert not errors,errors
    print("PASS Roman only, maximum type size, 680 x 540 and cancellation")
