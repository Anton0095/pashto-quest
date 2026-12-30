"""Exercise mixed merchant and stall interactions, walking the north road."""

from pathlib import Path
import json, subprocess
from playwright.sync_api import sync_playwright

subprocess.run(["node", "course.test.mjs", "market"], check=True)
state = json.loads(Path("/tmp/market-normal.json").read_text())
state["avatar"]["created"] = True
state["options"]["low"] = True
key = "pashto-quest:3d:prototype-1"
with sync_playwright() as w:
    b = w.chromium.launch(
        executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"],
    )
    page = b.new_page(viewport={"width": 980, "height": 710})
    page.set_default_timeout(16000)
    errors = []
    page.on("pageerror", lambda e: (print(e), errors.append(str(e))))

    def enter(s):
        page.goto("http://localhost:8173/")
        page.evaluate(
            "([key,s])=>localStorage.setItem(key,JSON.stringify(s))", [key, s]
        )
        page.goto("http://localhost:8173/Saykanda.html")
        page.wait_for_selector("canvas[data-view]")

    def snap():
        return page.evaluate("key=>JSON.parse(localStorage.getItem(key))", key)

    press = page.keyboard.press
    click = page.click

    def walk(k, axis, goal):
        page.evaluate(
            """([k,axis,goal])=>{
    const pos=()=>+document.querySelector('canvas').dataset.position.split(',')[axis]
    const sign=Math.sign(goal-pos())
    window.walking=true
    const send=type=>window.dispatchEvent(new KeyboardEvent(type,{code:'Key'+k.toUpperCase()}))
    send('keydown')
    function poll(){if(sign*(goal-pos())<=0){send('keyup');window.walking=false}else requestAnimationFrame(poll)}
    requestAnimationFrame(poll)
    }""",
            [k, axis, goal],
        )
        page.wait_for_function("!window.walking", timeout=110000)
        print(k, page.locator("canvas").get_attribute("data-position"))

    state.update(x=-18, z=-17.8, minutes=420)
    state["view"]["first"] = True
    state["view"]["pitch"] = 0.04

    def meet():
        press("e")
        page.get_by_role("button", name="Meet Zamir").click()
        assert page.inner_text("h2") == "Zamir"

    # Force an older timestamp on the first frame to reproduce a load at the
    # opening boundary. Clear the injection for the remaining natural loads.
    page.add_init_script(
        """if (location.pathname.endsWith("Saykanda.html") && !sessionStorage.earlyTest) {
      sessionStorage.earlyTest="1";
      const frame=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=fn=>{
        window.requestAnimationFrame=frame;
        return frame(t=>fn(t-2000))
      }
    }"""
    )
    # Read the first rendered clock even if browser automation resumes later.
    page.add_init_script(
        """const clockObserver = new MutationObserver(() => {
          if (document.querySelector("canvas[data-view]")) {
            window.firstClock = document.querySelector("#clock").textContent;
            clockObserver.disconnect();
          }
        });
        clockObserver.observe(document, {childList:true, subtree:true, attributes:true, attributeFilter:["data-view"]});"""
    )
    for attempt in range(6):
        enter(state)
        first_clock = page.evaluate("window.firstClock")
        assert "07:00" in first_clock, first_clock
        meet()
        assert page.locator("#signsQuest").count()
        click("#close")
    print("PASS six starts at 07:00 including forced early first frame")
    press("j")
    click("#trackSigns")
    page.wait_for_function(
        "document.querySelector('#objective').innerText.includes('Speak to Zamir')"
    )
    meet()
    click("#signsQuest")
    click("#close")
    page.wait_for_function(
        "document.querySelector('#objective').innerText.includes('Hang a sign here')"
    )
    for i, text in enumerate(["ډوډۍ", "مڼه", "اوبه", "شیدې"]):
        if i:
            walk("d", 0, -18 + 6 * i)
        press("e")
        click("#hang")
        if i == 0:
            page.locator("#labels button").filter(has_text="مڼه").click()
            assert "apple" in page.inner_text("#clue").lower()
            assert snap()["placards"]["placed"] == []
            page.screenshot(path="/tmp/choice5.jpg")
        page.locator("#labels button").filter(has_text=text).click()
        assert page.inner_text("h2") == "Sign restored"
        click("#close")
        if i == 1:
            page.reload()
            page.wait_for_selector("canvas[data-view]")
            assert len(snap()["placards"]["placed"]) == 2
    press("e")
    assert not page.locator("#hang").count()
    click("#close")
    assert snap()["education"] == state["education"]
    s = snap()
    s.update(x=-18, z=-17.8, minutes=420)
    enter(s)
    meet()
    click("#signsQuest")
    assert snap()["placards"]["rewarded"]
    click("#close")
    meet()
    assert not page.locator("#signsQuest").count()
    click("#close")
    s = snap()
    s.update(x=-9, z=-14, minutes=630)
    s["view"]["pitch"] = 0.135
    enter(s)
    press("h")
    page.screenshot(path="/tmp/signs5.jpg")
    s.update(x=-8.45, z=9.05)
    s["view"]["pitch"] = 0.29
    enter(s)
    press("h")
    page.screenshot(path="/tmp/tea5.jpg")
    press("j")
    assert "Reputation +3" in page.inner_text("dialog")
    assert snap()["education"] == state["education"]
    assert not errors
    print(
        "PASS wrong label, four restored signs, mid-quest reload, one reward, tea service and learning isolation"
    )
