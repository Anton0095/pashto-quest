"""Use a simulated gamepad with Roman text only and a small window."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json

state = json.loads(Path("/tmp/market-normal.json").read_text())
state.update(x=7, z=-12.8, minutes=540)
state["avatar"]["created"] = True
state["view"]["first"] = True
state["options"].update(script=False, roman=True, low=True, size=26)
with sync_playwright() as w:
    browser = w.chromium.launch(executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width":680,"height":540})
    page.set_default_timeout(26000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script("""
        localStorage.setItem('pashto-quest:3d:prototype-1',%s)
        window.pad={connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false}))}
        navigator.getGamepads=()=>[null,pad]
        window.frame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))
    """ % json.dumps(json.dumps(state)))
    page.goto("http://localhost:8173/Saykanda.html")
    page.wait_for_function("document.querySelector('footer').innerText.includes('Meet')")
    page.keyboard.press("e")
    page.click("#throwGame")
    page.wait_for_selector('canvas[data-view="pass"]')
    assert page.inner_text(".call em") and not page.locator(".call bdi").count()
    page.evaluate("async()=>{pad.axes[0]=-1;await frame();pad.axes[0]=0;await frame()}")
    assert page.locator(".lanes button").first.get_attribute("aria-pressed")=="true"
    page.screenshot(path="/tmp/pad14.jpg")
    def tap(n):
        page.evaluate("""async n=>{
            pad.buttons[n].pressed=true;await frame()
            pad.buttons[n].pressed=false;await frame()
        }""",n)
    tap(0)
    assert page.locator(".lanes button:disabled").count()==3
    tap(9)
    page.wait_for_selector("#yard")
    assert not page.is_visible("#relay")
    assert not errors, errors
    print("PASS pupil entry, Roman only, stick selection, A throw and Start exit during flight")
