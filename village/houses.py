"""Walk through each doorway, inspect both camera modes and return outside."""
import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from walking import walk

state=json.loads(Path("/tmp/market-normal.json").read_text())
state["avatar"]["created"]=True
state["options"]["low"]="--low" in sys.argv
key="pashto-quest:3d:prototype-1"
url="http://localhost:8173/"
with sync_playwright() as w:
    b=w.chromium.launch(executable_path="/usr/bin/chromium",args=["--no-sandbox","--enable-unsafe-swiftshader"])
    page=b.new_page(viewport={"width":960,"height":688})
    page.set_default_timeout(30000)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("console",lambda m:errors.append(m.text[:240]) if m.type=="error" and "404" not in m.text else None)
    world=page.locator("#world")
    page.route(url,lambda route:route.fulfill(body="",content_type="text/html"))
    def snap(name):
        page.wait_for_timeout(220)
        page.screenshot(path="/tmp/"+name+("Low" if state["options"]["low"] else "")+"19.jpg",quality=94)
        print(name,world.get_attribute("data-position"),world.get_attribute("data-stats"))
        assert not errors,errors
    for name,x,z in [("library",-14,-5),("school",0,-6),("home",-7,9),("garden",8,9),("lake",14,-5)]:
        state.update(x=x,z=z+8.7,minutes=563)
        state["view"].update(first=True,pitch=-.1,yaw=0)
        page.goto(url)
        page.evaluate("([k,s])=>localStorage.setItem(k,JSON.stringify(s))",[key,state])
        page.goto(url+"Saykanda.html")
        page.wait_for_selector("#world[data-view=first]")
        page.keyboard.press("h")
        snap(name+"Outside")
        walk(page,x,z+1.62)
        page.mouse.move(450,320)
        page.mouse.down()
        page.mouse.move(450,386,steps=4)
        page.mouse.up()
        print("threshold",world.get_attribute("data-position"),world.get_attribute("data-enclosed"))
        page.wait_for_selector('#world[data-enclosed="true"]')
        snap(name+"Inside")
        page.keyboard.press("v")
        page.wait_for_selector("#world[data-view=third]")
        page.keyboard.press("v")
        page.wait_for_selector("#world[data-view=first]")
        walk(page,x,z+4.4)
        page.wait_for_selector('#world[data-enclosed="false"]')
        assert page.evaluate("k=>JSON.parse(localStorage.getItem(k)).education",key)==state["education"]
        print("PASS",name,"entry, cameras, exit, learning preserved")
    assert not errors,errors
