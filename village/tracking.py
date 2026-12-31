"""Verify opt-in tracking, shifts, handoffs, overlapping targets and map guidance."""
from walking import walk
from pathlib import Path
import json
from playwright.sync_api import sync_playwright


state=json.loads(Path("/tmp/market-normal.json").read_text())

state["avatar"]["created"]=True
state["view"].update(first=True,yaw=0,pitch=.15)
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
        page.screenshot(path="/tmp/"+name+"22.jpg",quality=93)
    def saved():
        return page.evaluate("k=>JSON.parse(localStorage.getItem(k))",key)
    def expect(text):
        page.wait_for_function("t=>document.querySelector('#storyCompass').innerText.includes(t)",arg=text)
    def journal():
        press("j")
        page.wait_for_selector("#map")
    def wait_at(minute):
        journal()
        click("#timetable")
        click("#event"+str(minute))
        page.wait_for_timeout(400)
    state.update(x=-4.55,z=3.95,minutes=432)
    enter(state)
    assert not page.is_visible("#storyCompass")
    journal()
    assert page.get_attribute("#trackStory","aria-pressed")=="false"
    click("#trackStory")
    expect("Walking")
    assert saved()["trackStory"]
    angle=page.get_attribute("#dial","style")
    page.wait_for_function("a=>document.querySelector('#dial').getAttribute('style')!==a",arg=angle)
    press("h")
    assert not page.is_visible("#storyCompass")
    press("h")
    wait_at(480)
    expect("West stall")
    snap("compass")
    angle=page.get_attribute("#dial","style")
    page.keyboard.down("ArrowRight")
    page.wait_for_timeout(550)
    page.keyboard.up("ArrowRight")
    assert page.get_attribute("#dial","style")!=angle
    journal()
    click("#map")
    assert page.locator("#targetRing").count()==1
    assert "Laila" in page.inner_text("#trackedMap")
    snap("map")
    click("#close")
    wait_at(1140)
    expect("Off duty")
    assert not page.is_visible("#dial")
    journal()
    assert "07:30" in page.inner_text("#waitStory")
    snap("wait")
    click("#waitStory")
    expect("West stall")
    assert 1890<=saved()["minutes"]<1895
    assert saved()["x"]==state["x"] and saved()["z"]==state["z"]
    journal()
    click("#trackStory")
    page.wait_for_selector("#storyCompass",state="hidden")
    assert "trackStory" not in saved()
    print("PASS movement, turning, map, quiet mode, off-duty wait across midnight and opt-out",flush=True)
    journal()
    click("#trackStory")
    wait_at(720)
    def deliver(name,word):
        expect(name+" · Nearby")
        journal()
        assert name in page.inner_text("#meetWorker")
        click("#meetWorker")
        click("#offerStory")
        page.locator("#storyChoices button").filter(has_text=word).click()
        click("#close")
    deliver("Laila","مڼه")
    page.reload()
    page.wait_for_selector("canvas[data-view]")
    expect("Farid · Nearby")
    wait_at(1140)
    expect("Off duty")
    journal()
    assert "07:50" in page.inner_text("#waitStory")
    click("#map")
    assert not page.locator("#targetRing").count()
    assert "Library" in page.inner_text("#trackedMap")
    click("#close")
    wait_at(720)
    deliver("Farid","کتاب")
    deliver("Laila","ګل")
    page.wait_for_selector("#storyCompass",state="hidden")
    journal()
    assert not page.locator("#trackStory").count()
    assert saved()["story"]=="friends" and "trackStory" not in saved()
    assert saved()["education"]==state["education"]
    state.update(x=-7,z=9,minutes=600,trackStory=True)
    state["view"].update(yaw=0)
    enter(state)
    expect("south door")
    assert "180deg" in page.get_attribute("#dial","style")
    walk(page,-7,12.7)
    expect("West stall")
    print("PASS indoor compass points south then reacquires the worker outside")
    assert not errors,errors
    print("PASS tracked handoffs, reload, lunch overlap, no stale map marker, completion and learning isolation")
    b.close()
