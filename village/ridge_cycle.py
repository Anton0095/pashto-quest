"""Carry a packed order up and down the west road with a reload at the pass."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

state = json.loads(Path("/tmp/market-normal.json").read_text())
state.update(x=-11.6,z=15.45,errand=dict(completed=0,cycling=True,
             order=["bread","apple"],packed=2))
state["avatar"]["created"]=True
state["options"]["low"]=True
key="pashto-quest:3d:prototype-1"
with sync_playwright() as w:
    b = w.chromium.launch(executable_path="/usr/bin/chromium",
        args=["--no-sandbox","--enable-unsafe-swiftshader"])
    page = b.new_page(viewport={"width":980,"height":720})
    page.set_default_timeout(22000)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.add_init_script("""if(!sessionStorage.seeded){
        localStorage.setItem('pashto-quest:3d:prototype-1',%s);
        sessionStorage.seeded='1'
    }""" % json.dumps(json.dumps(state)))
    page.goto("http://localhost:8173/Saykanda.html")
    canvas=page.locator("canvas[data-view]")
    canvas.wait_for()
    def ride(k, condition):
        page.keyboard.down(k)
        page.wait_for_function("Number(document.querySelector('canvas').dataset.height)"+condition)
        page.keyboard.up(k)
        print(k,canvas.get_attribute("data-position"),canvas.get_attribute("data-height"))
    def saved():
        return page.evaluate("k=>JSON.parse(localStorage.getItem(k))",key)
    ride("a",">2.35")
    page.screenshot(path="/tmp/cycle13.jpg")
    page.reload()
    canvas.wait_for()
    assert 2.3<float(canvas.get_attribute("data-height"))<4.5
    assert saved()["errand"]==state["errand"]
    ride("a",">4.77")
    ride("d","===0")
    page.keyboard.press("r")
    page.reload()
    canvas.wait_for()
    assert saved()["errand"]==dict(state["errand"],cycling=False)
    assert saved()["education"]==state["education"]
    assert not errors,errors
    print("PASS loaded cycle ascent, mid-slope reload, descent, dismount and cargo retention")
