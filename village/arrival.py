"""Advance the real guest walk with a controlled clock in Chromium."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

state = json.loads(Path("/tmp/market-normal.json").read_text())
state.update(x=-7,z=10,minutes=950,circle="planned")
state["quest"].update(lamp=True,placed=True)
state["avatar"]["created"]=True
state["view"].update(yaw=0,first=False)
state["options"]["low"]=False
key="pashto-quest:3d:prototype-1"
with sync_playwright() as w:
    b=w.chromium.launch(executable_path="/usr/bin/chromium",
        args=["--no-sandbox","--enable-unsafe-swiftshader"])
    page=b.new_page(viewport={"width":920,"height":680},reduced_motion="no-preference")
    page.set_default_timeout(25000)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.add_init_script("""window.clockMs=100;
        const raf=window.requestAnimationFrame.bind(window)
        window.requestAnimationFrame=cb=>raf(()=>cb(clockMs))""")
    url="http://localhost:8173/"
    page.goto(url)
    def start(**changes):
        page.goto(url)
        page.evaluate("([key,s])=>localStorage.setItem(key,JSON.stringify(s))",[key,{**state,**changes}])
        page.goto(url+"Saykanda.html")
        page.wait_for_selector("canvas[data-view]")
        page.keyboard.press("e")
        page.click("#host")
    def saved():
        return page.evaluate("key=>JSON.parse(localStorage.getItem(key))",key)
    def tick(n):
        page.evaluate("""async n=>{
          for(let j=0;j<n;j++){
            window.clockMs+=50
            await new Promise(requestAnimationFrame)
          }
          await new Promise(requestAnimationFrame)
        }""",n)
    def shot(name,view):
        actual=page.get_attribute("canvas","data-view")
        print(name,actual)
        assert actual==view and not errors,errors
        page.screenshot(path="/tmp/"+name+"30.jpg",quality=95)
    def seated(expected=1020):
        page.wait_for_function("document.querySelector('footer').textContent.includes('Read with Medina')")
        assert saved()["circle"]=="visiting" and saved()["minutes"]==expected
        assert saved()["education"]==state["education"]
    def finish():
        page.keyboard.press("e")
        page.click("#openBook")
        assert saved()["circle"]=="hosted"
        page.click("#close")
    def home():
        page.wait_for_selector("canvas[data-view=third]")
        assert saved()["circle"]=="hosted"
        assert saved()["education"]==state["education"]
        page.keyboard.press("e")
        page.wait_for_selector("#readShelf")
        page.keyboard.press("Escape")
    start()
    page.wait_for_selector("canvas[data-view=arrival-lane]")
    for n,name,view in [(12,"lane","lane"),(28,"turn","lane"),(22,"door","door"),(20,"inside","door"),(22,"seats","seats"),(20,"sitting","seats")]:
        tick(n)
        shot(name,"arrival-"+view)
    tick(29)
    seated()
    shot("welcome","third")
    print("PASS full walk and seating")
    finish()
    story_time=saved()["minutes"]
    page.wait_for_selector("canvas[data-view=farewell-seats]")
    for n,name,view in [(34,"medina","seats"),(24,"bilal","seats"),(40,"exit","door"),(55,"laneExit","lane")]:
        tick(n)
        shot(name,"farewell-"+view)
    tick(54)
    home()
    assert saved()["minutes"]==story_time,(story_time,saved()["minutes"])
    print("PASS farewell and unlocked shelf")
    start()
    page.wait_for_selector("canvas[data-view=arrival-lane]")
    tick(60)
    page.reload()
    seated()
    print("PASS reload from doorway")
    finish()
    page.wait_for_selector("canvas[data-view=farewell-seats]")
    tick(20)
    page.reload()
    home()
    print("PASS reload during goodbye")
    start()
    page.wait_for_selector("canvas[data-view=arrival-lane]")
    page.keyboard.press("e")
    seated()
    assert not page.is_visible("dialog")
    print("PASS skip")
    page.keyboard.down("s")
    tick(6)
    page.keyboard.up("s")
    page.keyboard.press("j")
    page.click("#save")
    assert saved()["circle"]=="planned",saved()["z"]
    page.keyboard.press("Escape")
    page.keyboard.down("w")
    tick(6)
    page.keyboard.up("w")
    page.keyboard.press("e")
    page.click("#host")
    resumed=saved()["minutes"]
    assert abs(resumed-1021.2)<0.00001,resumed
    page.click("#skipArrival")
    seated(resumed)
    print("PASS leave, host again and click skip")
    finish()
    page.click("#skipFarewell")
    home()
    print("PASS click skip farewell")
    start(steady=True)
    seated()
    finish()
    home()
    page.emulate_media(reduced_motion="reduce")
    start()
    seated()
    finish()
    home()
    print("PASS steady and reduced motion")
    assert not errors,errors
    b.close()
