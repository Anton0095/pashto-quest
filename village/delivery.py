"""Start from a real stage pass. Ride to the market, choose goods and return."""

from playwright.sync_api import sync_playwright
from pathlib import Path
import json, subprocess

subprocess.run(["node", "course.test.mjs", "market"], check=True)
state = json.loads(Path("/tmp/market-normal.json").read_text())
state.update(x=-10.4, z=1.45,trackStory=True,minutes=540)
state['view'].update(first=True,yaw=0)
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
    page.add_init_script("""window.pad={connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false}))};
        navigator.getGamepads=()=>[null,pad]""")
    page.goto("http://localhost:8173/Saykanda.html")
    page.wait_for_selector("canvas[data-view]")
    key = page.keyboard.press
    click = page.click
    def saved():
        return page.evaluate("JSON.parse(localStorage.getItem('pashto-quest:3d:prototype-1'))")
    def expect_target(name):
        page.wait_for_function("name=>document.querySelector('#destination').textContent.includes(name)",arg=name)
    def snap(name):
        page.screenshot(path="/tmp/"+name+"24.jpg",quality=93)
    def answer(item):
        buttons=page.locator("#packGoods button")
        choices=[s.lower() for s in buttons.all_inner_texts()]
        print("options",choices,flush=True)
        return choices.index("milk" if item=="milk2" else item)
    key("e")
    click("#collect")
    order = page.evaluate(
        "JSON.parse(localStorage.getItem('pashto-quest:3d:prototype-1')).errand.order"
    )
    print(order)
    first, second = [
        -18 + 6 * ["bread", "apple", "water", "milk2"].index(item) for item in order
    ]
    snap("order")
    click("#close")
    key("r")
    page.wait_for_function(
        "document.querySelector('footer').innerText.includes('Dismount')"
    )

    def travel(name,x,z,screenshot):
        expect_target(name)
        key("j")
        click("#map")
        assert name in page.inner_text("#trackedMap")
        ring=page.locator("#targetRing")
        assert float(ring.get_attribute("cx"))==x and float(ring.get_attribute("cy"))==z
        assert page.locator("#storyRoute").count()==1
        snap(screenshot)
        click("#close")
        result=page.evaluate("""async ()=>{
            const dial=document.querySelector('#dial')
            let i=0
            while(!dial.hidden&&i++<500){
                const a=parseFloat(dial.style.transform.slice(7))*Math.PI/180
                pad.axes=[Math.sin(a),-Math.cos(a),0,0]
                await new Promise(requestAnimationFrame)
            }
            pad.axes=[0,0,0,0]
            return [i,document.querySelector("canvas").dataset.position,document.querySelector("#storyCompass").innerText]
        }""")
        print(result,flush=True)
        assert result[0]<=500 and 'Nearby' in result[2]
    travel("Item 1",first,-18.2,"outbound")
    snap("firstStand")
    key("e")
    snap("pack")
    before=saved()["education"]["library"]["attemptSequence"]
    buttons=page.locator("#packGoods button")
    buttons.nth((answer(order[0])+1)%buttons.count()).click()
    assert saved()["errand"]["packed"]==0
    assert saved()["education"]["library"]["attemptSequence"]==before+1
    snap("feedback")
    click("#retryGoods")
    buttons.nth(answer(order[0])).click()
    assert saved()["education"]["library"]["attemptSequence"]==before+2
    assert saved()["errand"]["packed"]==1
    print("PASS wrong answer, retry and one learning attempt per choice",flush=True)
    print(page.inner_text("h2"))
    assert "Packed" in page.inner_text("h2")
    click("#close")
    page.reload()
    page.wait_for_selector("canvas[data-view]")
    expect_target("Item 2")
    assert "Dismount" in page.inner_text("footer")
    key("j")
    click("#toggleOrder")
    assert "1 of 2 packed" in page.inner_text("dialog")
    assert page.locator("[data-pin=school]").is_enabled()
    click("#close")
    expect_target("Laila")
    page.reload()
    page.wait_for_selector("canvas[data-view]")
    key("j")
    click("#toggleOrder")
    assert page.locator("[data-pin=school]").is_disabled()
    click("#close")
    print("PASS paused order, restored cargo and lesson availability")
    travel("Item 2",second,-18.2,"second")
    key("e")
    buttons.nth(answer(order[1])).click()
    assert "Packed" in page.inner_text("h2")
    click("#close")
    travel("Edris",-10,1,"return")
    key("r")
    key("e")
    print(page.inner_text("dialog"))
    click("#unload")
    assert "Delivery complete" in page.inner_text("h2")
    snap("delivered")
    click("#close")
    expect_target("Laila")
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
