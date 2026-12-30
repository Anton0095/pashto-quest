"""Pan to the three subjects, check retries, saved observations and controls."""
from pathlib import Path
import json
import subprocess
from playwright.sync_api import sync_playwright

subprocess.run(["node", "course.test.mjs", "market"], check=True)
state = json.loads(Path("/tmp/market-normal.json").read_text())
state["avatar"]["created"] = True
state["options"]["low"] = True
state["view"].update(first=True, yaw=1.571)
state.update(x=18.1, z=1, minutes=540)
key = "pashto-quest:3d:prototype-1"
with sync_playwright() as w:
    b = w.chromium.launch(executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"])
    page = b.new_page(viewport={"width":1040, "height":740})
    page.set_default_timeout(16000)
    errors = []
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("console",lambda m:errors.append(m.text[:250]) if m.type=="error" else None)
    page.add_init_script("""if(!localStorage.getItem('%s'))localStorage.setItem('%s',%s)""" % (key,key,json.dumps(json.dumps(state))))
    click, press = page.click, page.keyboard.press

    def saved():
        return page.evaluate("k=>JSON.parse(localStorage.getItem(k))",key)

    def snap(name):
        page.wait_for_timeout(350)
        page.screenshot(path="/tmp/"+name+"10.jpg")

    def pan(keycode):
        page.evaluate("""key=>new Promise(resolve=>{
        const send=t=>window.dispatchEvent(new KeyboardEvent(t,{code:"Key"+key}))
        let left=false
        send("keydown")
        function step(){
          if(!document.body.classList.contains("focused"))left=true
          else if(left){send("keyup"); resolve();return}
          requestAnimationFrame(step)
        }
        requestAnimationFrame(step)
        })""",keycode)

    page.goto("http://localhost:8173/Saykanda.html")
    page.wait_for_selector('canvas[data-view="first"]')
    snap("shore")
    press("e")
    page.get_by_role("button",name="Open Medina’s field notes").click()
    guide = page.locator(".fieldGuide div")
    words = {item.locator("strong").inner_text():item.locator("bdi").inner_text() for item in guide.all()}
    snap("guide")
    click("#scan")
    page.wait_for_selector('canvas[data-view="lake"]')
    for i,(name,direction) in enumerate([("Duck",None),("Flower","A"),("Fish","D")]):
        if direction:
            pan(direction)
        snap(name.lower())
        press("e")
        assert name in page.inner_text("dialog")
        options = page.locator(".lakeLabel bdi")
        idx = options.all_inner_texts().index(words[name])
        if i==0:
            options.nth((idx+1)%3).click()
            assert "Try another" in page.inner_text("#lakeHint")
        options.nth(idx).click()
        print(name,page.inner_text("h2"))
        click("#close")
        page.wait_for_function("([k,n])=>JSON.parse(localStorage.getItem(k)).notes?.length===n",arg=[key,i+1])
        if i==1:
            page.reload()
            page.wait_for_selector('canvas[data-view="first"]')
            press("j")
            click("#field")
            assert page.locator(".fieldGuide").inner_text().count("✓")==2
            click("#scan")
            page.wait_for_selector('canvas[data-view="lake"]')
    pan("A")
    snap("family")
    press("e")
    assert "Already recorded" in page.inner_text("h2")
    click("#close")
    press("j")
    click("#close")
    page.wait_for_selector('canvas[data-view="first"]')
    page.reload()
    page.wait_for_selector('canvas[data-view="first"]')
    s=saved()
    assert s["notes"]==["duck","flower","fish"] and s["education"]==state["education"]
    assert (s["x"],s["z"])==(18.1,1)
    press("j")
    click("#field")
    assert "Two ducklings" in page.inner_text("dialog")
    click("#scan")
    page.wait_for_selector('canvas[data-view="lake"]')
    click("#settings")
    click("#close")
    page.wait_for_selector('canvas[data-view="first"]')
    assert not page.locator("body.watching").count()
    assert not errors,errors
    print("PASS Medina, guide, pan, retry, partial reload, all sightings, repeat, exit and unchanged position and education")
