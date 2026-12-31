"""Walk the story errand across two days and inspect the reward at home."""
from walking import walk
from pathlib import Path
import json
from playwright.sync_api import sync_playwright


state=json.loads(Path("/tmp/market-normal.json").read_text())

state["avatar"]["created"]=True
state["view"].update(first=True,yaw=0,pitch=.15)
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
        page.screenshot(path="/tmp/"+name+"21.jpg",quality=93)
    def saved():
        return page.evaluate("k=>JSON.parse(localStorage.getItem(k))",key)
    state.update(x=-5.3,z=4.48,minutes=721)
    enter(state)
    def meet(name):
        press("j")
        page.wait_for_selector("#meetWorker")
        assert name in page.inner_text("#meetWorker")
        click("#meetWorker")
    def solve(answer,stage):
        click("#offerStory")
        words=page.locator("#storyChoices bdi").all_inner_texts()
        assert set(words)=={"مڼه","کتاب","ګل"}, words
        buttons=page.locator("#storyChoices button")
        right=words.index(answer)
        buttons.nth((right+1)%3).click()
        assert "Try another" in page.inner_text("#storyHint")
        if stage=="apple": snap("retry")
        buttons.nth(right).click()
        assert saved()["story"]==stage
        assert saved()["education"]==state["education"]
        if stage=="friends": snap("friends")
        click("#close")
    def wait_for(event):
        press("j")
        click("#timetable")
        click("#event"+str(event))
        page.wait_for_timeout(400)
    meet("Laila")
    click("#offerStory")
    click("#close")
    assert "story" not in saved()
    meet("Laila")
    solve("مڼه","apple")
    wait_for(1140)
    page.reload()
    page.wait_for_selector("canvas[data-view]")
    press("j")
    assert "Off duty" in page.inner_text("dialog")
    assert "Laila’s apple" in page.inner_text("dialog")
    snap("overnight")
    click("#close")
    wait_for(720)
    assert saved()["minutes"]>=2160
    walk(page,-5.3,3.8)
    walk(page,-3.8,3.8)
    meet("Farid")
    solve("کتاب","book")
    page.reload()
    page.wait_for_selector("canvas[data-view]")
    walk(page,-5.3,3.8)
    meet("Laila")
    solve("ګل","friends")
    meet("Laila")
    assert not page.locator("#offerStory").count()
    assert "FRIEND" in page.inner_text("dialog")
    click("#close")
    print("PASS cancel, retries, missed shift, next day, two reloads, friendships and education isolation",flush=True)
    for x,z in [(-5.3,5.4),(-2.75,5.4),(-2.75,13),(-7,13),(-7,9.4),(-9.38,9.4)]:
        walk(page,x,z)
    page.wait_for_timeout(500)
    snap("gift")
    assert not errors,errors
    print("PASS walked home and reached the desk without browser errors")
    b.close()
