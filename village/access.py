"""Exercise the standard gamepad API with a vacant first slot in Chromium."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright

state = json.loads(Path("/tmp/market-normal.json").read_text())
state["options"].update(low=True, size=25)
state.update(x=18.1, z=1)
key = "pashto-quest:3d:prototype-1"
with sync_playwright() as w:
    b = w.chromium.launch(executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"])
    page = b.new_page(viewport={"width": 680, "height": 540})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(18000)
    page.add_init_script("""
        if(!sessionStorage.seeded){
          localStorage.setItem('pashto-quest:3d:prototype-1',%s);
          sessionStorage.seeded='1'
        }
        window.pad={connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false}))}
        navigator.getGamepads=()=>[null,pad]
        window.frame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))
    """ % json.dumps(json.dumps(state)))
    page.goto("http://localhost:8173/Saykanda.html")
    page.wait_for_selector("#arrive")

    def tap(code):
        page.evaluate("""async n=>{
          pad.buttons[n].pressed=true; await frame();
          pad.buttons[n].pressed=false; await frame()
        }""",code)

    def focus():
        return page.evaluate("document.activeElement.id")

    def check(name):
        size = page.locator("dialog").evaluate("e=>[e.clientWidth,e.scrollWidth]")
        print(name, size, focus())
        assert size[1] <= size[0]+1
        page.screenshot(path="/tmp/"+name+"13.jpg")

    def saved():
        return page.evaluate("k=>JSON.parse(localStorage.getItem(k))",key)

    # The rotating outfit preview precedes the tunic selector.
    assert focus()=="turn", focus()
    tap(13)
    assert focus()=="coat"
    tap(15)
    assert page.input_value("#coat")=="1"
    for _ in range(4):
        tap(13)
    assert focus()=="arrive"
    tap(0)
    tap(9)
    check("journal")
    assert focus()=="journalSettings"
    tap(0)
    tap(15)
    assert page.input_value("#size")=="26"
    tap(13)
    assert focus()=="steady"
    tap(0)
    check("settings")
    page.evaluate("async()=>{pad.axes[3]=1;for(let i=0;i<5;i++)await frame();pad.axes[3]=0}")
    assert page.locator("dialog").evaluate("e=>e.scrollTop")>0
    tap(1)
    assert saved()["steady"] and saved()["options"]["size"]==26
    assert saved()["avatar"]["coat"]==1
    print("PASS outfit, settings, slider, toggle and right stick scroll")
    page.reload()
    page.wait_for_selector("canvas[data-view]")
    tap(9)
    page.evaluate("async()=>{pad.axes[1]=1;await frame();pad.axes[1]=0;await frame()}")
    assert focus()=="map"
    tap(0)
    check("map")
    tap(1)
    tap(9)
    for _ in range(3):
        tap(13)
    assert focus()=="manage"
    tap(0)
    assert focus()=="save"
    for _ in range(3):
        tap(13)
    assert focus()=="resetProgress"
    tap(0)
    check("cancel")
    tap(1)
    assert focus()=="resetProgress"
    assert saved()["education"]==state["education"]
    tap(1)
    tap(9)
    page.click("#field")
    check("guide")
    page.click("#scan")
    page.wait_for_selector('canvas[data-view="lake"]')
    page.wait_for_timeout(400)
    page.screenshot(path="/tmp/lake13.jpg")
    tap(0)
    assert page.locator("dialog").is_visible()
    tap(1)
    tap(9)
    page.set_viewport_size({"width":1152,"height":800})
    check("wide")
    assert not errors,errors
    print("PASS stick navigation, map, save shortcut, safe cancel, lake and large text")
