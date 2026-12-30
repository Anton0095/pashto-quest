"""Play the courtyard round using keyboard movement and the displayed prompts."""

from pathlib import Path
import json, subprocess, math
from playwright.sync_api import sync_playwright

subprocess.run(["node", "course.test.mjs", "market"], check=True)
state = json.loads(Path("/tmp/market-normal.json").read_text())
state.update(x=7, z=-10.9)
state["avatar"]["created"] = True
state["options"]["low"] = True
state["view"]["first"] = True
key = "pashto-quest:3d:prototype-1"
with sync_playwright() as w:
    b = w.chromium.launch(
        executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"],
    )
    page = b.new_page(viewport={"width": 980, "height": 710})
    errors = []
    page.on("pageerror", lambda e: (print(e), errors.append(str(e))))
    page.set_default_timeout(25000)

    def enter():
        page.goto("http://localhost:8173/")
        page.evaluate(
            "([k,s])=>localStorage.setItem(k,JSON.stringify(s))", [key, state]
        )
        page.goto("http://localhost:8173/Saykanda.html")
        page.wait_for_selector("canvas[data-view]")

    def go(x, z):
        page.evaluate(
            """([x,z])=>{
      const send=(type,k)=>window.dispatchEvent(new KeyboardEvent(type,{code:"Key"+k}))
      let current=new Set();window.moving=true
      function step(){
       const [a,b]=document.querySelector("canvas").dataset.position.split(",").map(Number)
       let keys=new Set()
       if(Math.abs(a-x)>.16)keys.add(x<a?"A":"D")
       if(Math.abs(b-z)>.16)keys.add(z<b?"W":"S")
       for(const k of current)if(!keys.has(k))send("keyup",k)
       for(const k of keys)if(!current.has(k))send("keydown",k)
       current=keys
       if(keys.size)requestAnimationFrame(step);else window.moving=false
      }step()}""",
            [x, z],
        )
        page.wait_for_function("!window.moving")

    press = page.keyboard.press
    click = page.click
    enter()
    press("j")
    click("#yard")
    page.wait_for_timeout(550)
    page.screenshot(path="/tmp/yard4.jpg")
    go(7, -12.8)
    page.wait_for_function(
        "document.querySelector('footer').innerText.includes('Meet')"
    )
    press("e")
    assert page.locator(".portrait").evaluate("i=>i.naturalWidth>0")
    page.screenshot(path="/tmp/speak4.jpg")
    click("#playCards")
    wanted = page.inner_text("#seek")
    click("#close")
    page.wait_for_timeout(4000)
    found = 0
    names = set()
    for i in range(15):
        angle = i * 2 * math.pi / 5
        go(7 + 1.85 * math.sin(angle), -15 + 1.85 * math.cos(angle))
        press("e")
        names.add(page.inner_text("h2"))
        assert wanted in page.inner_text("#seek")
        click("#chooseCard")
        title = page.inner_text("h2")
        print(i, title)
        if title == "A match":
            found += 1
            wanted = page.inner_text("#nextWord").split("“")[1].split("”")[0]
        if title == "Three matches":
            found += 1
            click("#close")
            break
        click("#close")
    assert found == 3
    press("j")
    click("#map")
    assert "Courtyard" in page.inner_text("dialog")
    page.screenshot(path="/tmp/map4.jpg")
    assert (
        page.evaluate("k=>JSON.parse(localStorage.getItem(k)).education", key)
        == state["education"]
    )
    print("PASS three matches, visited", sorted(names))
    click("#close")
    page.reload()
    page.wait_for_selector("canvas[data-view]")
    press("j")
    click("#launchKite")
    page.wait_for_selector('canvas[data-view="kite"]')
    page.screenshot(path="/tmp/paper6.jpg")

    def steer(code, seconds):
        page.evaluate(
            """([codes,seconds])=>new Promise(resolve=>{
          const send=type=>{for(const c of codes)window.dispatchEvent(new KeyboardEvent(type,{code:"Key"+c}))}
          requestAnimationFrame(prev=>{
            send('keydown')
            function step(now){
              seconds-=Math.min(.08,(now-prev)*.001)
              prev=now
              if(seconds>0)requestAnimationFrame(step)
              else {send('keyup');resolve()}
            }
            requestAnimationFrame(step)
          })
        })""",
            [code, seconds],
        )

    steer("AW", 0.29)
    steer("A", 0.53)
    steer("", 0.18)
    print(page.inner_text("#objective"))
    assert "1 / 3" in page.inner_text("#objective")
    steer("DS", 0.51)
    steer("D", 0.98)
    steer("", 0.18)
    print(page.inner_text("#objective"))
    assert "2 / 3" in page.inner_text("#objective")
    steer("AW", 0.44)
    steer("W", 0.6)
    steer("", 0.14)
    print(page.inner_text("#objective"))
    assert "Free flight" in page.inner_text("#objective")
    page.screenshot(path="/tmp/star6.jpg")
    press("e")
    page.wait_for_selector('canvas[data-view="first"]')
    page.reload()
    page.wait_for_selector("canvas[data-view]")
    press("j")
    assert "STAR KITE" in page.inner_text("dialog")
    assert (
        page.evaluate("k=>JSON.parse(localStorage.getItem(k)).education", key)
        == state["education"]
    )
    print("PASS launch, three rings, landing, persistent star and education isolation")
    state.update(x=7, z=-12.8, minutes=1000)
    enter()
    assert "Meet" not in page.inner_text("footer")
    state.update(x=7, z=-19.2, minutes=1000)
    enter()
    assert (
        float(page.locator("canvas").get_attribute("data-position").split(",")[1]) > -19
    )
    state.update(x=-18, z=-17.5, minutes=420)
    enter()
    press("e")
    print(
        "Stand",
        page.locator("canvas").get_attribute("data-position"),
        page.inner_text("body")[:300],
    )
    page.get_by_role("button", name="Meet Zamir").click()
    assert page.inner_text("h2") == "Zamir"
    assert not errors
    print("PASS closing time, wall clearance, market dialogue")
