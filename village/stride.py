"""Advance the browser's input loop in 40 ms steps for repeatable pose checks."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json

state=json.loads(Path("/tmp/market-normal.json").read_text())
state["avatar"]["created"]=True
state.update(x=1.15,z=2.5,minutes=540)
state["view"].update(first=False,yaw=0,pitch=.12)
key="pashto-quest:3d:prototype-1"
with sync_playwright() as w:
    b=w.chromium.launch(executable_path="/usr/bin/chromium",args=["--no-sandbox","--enable-unsafe-swiftshader"])
    p=b.new_page(viewport={"width":940,"height":700})
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.on("console",lambda m:errors.append(m.text[:200]) if m.type=="error" and "404" not in m.text else None)
    p.add_init_script("localStorage.setItem("+json.dumps(key)+","+json.dumps(json.dumps(state))+""");
        const next=window.requestAnimationFrame.bind(window)
        let t=0
        window.steps=0
        window.requestAnimationFrame=callback=>next(()=>{
          if(window.steps>0){window.steps--;t+=40}
          callback(t)
        })
    """)
    p.goto("http://localhost:8173/Saykanda.html")
    p.wait_for_selector("#world[data-view=third]")
    def advance(n):
        return p.evaluate("""async n=>{
          steps=n
          while(steps)await new Promise(requestAnimationFrame)
          await new Promise(requestAnimationFrame)
          return Number(document.querySelector('#world').dataset.position.split(',')[0])
        }""",n)
    p.keyboard.press("h")
    # Hold the animation clock still after each group of movement frames.
    p.keyboard.down("d")
    start=advance(0)
    walk=advance(13)
    p.screenshot(path="/tmp/walk18.jpg")
    p.keyboard.down("Shift")
    run=advance(15)
    p.screenshot(path="/tmp/run18.jpg")
    p.keyboard.up("Shift")
    p.keyboard.up("d")
    rest=advance(15)
    p.screenshot(path="/tmp/idle18.jpg")
    print("Positions",start,walk,run,rest)
    assert abs(walk-start-13*.04*2.85)<.0001
    assert abs(run-walk-15*.04*5.4)<.0001
    assert rest==run
    p.keyboard.press("v")
    p.wait_for_selector("#world[data-view=first]")
    p.keyboard.press("v")
    p.wait_for_selector("#world[data-view=third]")
    assert not errors,errors
    print("PASS walk and run speeds, stop and both cameras")
