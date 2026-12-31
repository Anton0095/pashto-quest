"""Check a mistaken stop on foot, then follow the arrow in Roman-only mode."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
from walking import walk

key = "pashto-quest:3d:prototype-1"
state = json.loads(Path("/tmp/market-normal.json").read_text())
state.update(x=-12, z=-18.2, minutes=540,
             errand=dict(completed=0, packed=0, cycling=False, order=["bread", "apple"]))
state["avatar"]["created"] = True
state["view"].update(yaw=0, first=True)
state["options"].update(low=True, size=26, script=False, roman=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width":680, "height":540})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.add_init_script("localStorage.setItem(%s,%s)" % (json.dumps(key),json.dumps(json.dumps(state))))
    page.goto("http://localhost:8173/Saykanda.html")
    page.wait_for_selector("#storyCompass:visible")
    click, press = page.click, page.keyboard.press
    press("e")
    assert page.inner_text("h2") == "Another stand"
    assert not page.locator("#packGoods").count()
    click("#close")
    record = page.evaluate("k=>JSON.parse(localStorage.getItem(k))",key)
    assert record["education"] == state["education"]
    assert record["errand"] == state["errand"]
    walk(page,-18,-18.2)
    assert "Nearby" in page.inner_text("#destination")
    press("e")
    assert not page.locator("dialog bdi").count()
    assert page.locator(".marketItem em").inner_text()
    assert page.locator("#packGoods button").count()==4
    assert page.locator("dialog").evaluate("d=>d.scrollWidth<=d.clientWidth")
    page.screenshot(path="/tmp/roman24.jpg")
    page.locator("#packGoods button").filter(has_text="bread").click()
    assert page.inner_text("h2")=="Packed"
    assert not errors, errors
    print("PASS wrong stand leaves learning and order unchanged, on-foot pickup in Roman only, 680 x 540 maximum text size")
    browser.close()
