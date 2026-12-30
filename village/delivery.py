"""Start from a real stage pass. Ride to the market, choose goods and return."""

from playwright.sync_api import sync_playwright
from pathlib import Path
import json, subprocess

subprocess.run(["node", "course.test.mjs", "market"], check=True)
state = json.loads(Path("/tmp/market-normal.json").read_text())
state.update(x=-10.4, z=1.45)
state["avatar"]["created"] = True
state["options"]["low"] = True
with sync_playwright() as w:
    b = w.chromium.launch(
        executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"],
    )
    page = b.new_page(viewport={"width": 920, "height": 680})
    page.set_default_timeout(60000)
    errors = []
    page.on("pageerror", lambda e: (print(e), errors.append(str(e))))
    page.add_init_script(
        'if(!sessionStorage.seeded){localStorage.setItem("pashto-quest:3d:prototype-1",'
        + json.dumps(json.dumps(state))
        + ');sessionStorage.seeded="1"}'
    )
    page.goto("http://localhost:8173/Saykanda.html")
    page.wait_for_selector("canvas[data-view]")
    key = page.keyboard.press
    click = page.click
    key("e")
    click("#collect")
    order = page.evaluate(
        "JSON.parse(localStorage.getItem('pashto-quest:3d:prototype-1')).errand.order"
    )
    print(order)
    first, second = [
        -18 + 6 * ["bread", "apple", "water", "milk2"].index(item) for item in order
    ]
    page.screenshot(path="/tmp/order.jpg")
    click("#close")
    key("r")
    page.wait_for_function(
        "document.querySelector('footer').innerText.includes('Dismount')"
    )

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

    walk("a", 0, -19.5)
    walk("w", 1, -17.85)
    walk("d", 0, first)
    page.screenshot(path="/tmp/market.jpg")
    key("e")
    click("#packGoods")
    print(page.inner_text("h2"))
    assert "Packed" in page.inner_text("h2")
    click("#close")
    page.reload()
    page.wait_for_selector("canvas[data-view]")
    assert "Dismount" in page.inner_text("footer")
    key("j")
    click("#toggleOrder")
    assert "1 of 2 packed" in page.inner_text("dialog")
    assert page.locator("[data-pin=school]").is_enabled()
    click("#close")
    page.reload()
    page.wait_for_selector("canvas[data-view]")
    key("j")
    click("#toggleOrder")
    assert page.locator("[data-pin=school]").is_disabled()
    click("#close")
    print("PASS paused order, restored cargo and lesson availability")
    walk("d" if second > first else "a", 0, second)
    key("e")
    click("#packGoods")
    assert "Packed" in page.inner_text("h2")
    click("#close")
    walk("a", 0, -19.6)
    walk("s", 1, 1)
    walk("d", 0, -11.2)
    key("r")
    key("e")
    print(page.inner_text("dialog"))
    click("#unload")
    assert "Delivery complete" in page.inner_text("h2")
    click("#close")
    key("e")
    assert not page.locator("#collect,#unload").count()
    click("#close")
    key("j")
    assert "23 coins" in page.inner_text("dialog")
    click("#map")
    assert "North market" in page.inner_text("dialog")
    page.screenshot(path="/tmp/route.jpg")
    assert not errors
    print("PASS cycle, cargo, reload and single delivery")
