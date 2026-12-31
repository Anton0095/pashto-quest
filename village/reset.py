"""Run with serve.py on port 8174. Only writes a temporary browser profile."""
import json
import subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

subprocess.run(["node", "course.test.mjs", "market"], check=True)
state = json.loads(Path("/tmp/club.json").read_text())
state.update(trackStory=True, story="book", garden=dict(stage=4, watered=0), notes=["duck"], trail=["tree", "mountain"])
state["avatar"]["created"] = True
state["options"].update(low=True, size=19, voice=0.3)
state["view"]["map"]["ride"] = "KeyF"
state["view"].update(first=True, sensitivity=1.6)
key = "pashto-quest:3d:prototype-1"
url = "http://127.0.0.1:8174/"
with sync_playwright() as w:
    browser = w.chromium.launch(
        executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"],
    )
    page = browser.new_page(viewport={"width": 1000, "height": 770})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(45000)
    page.goto(url)
    page.wait_for_selector("#arrive")
    page.evaluate("""([k,s])=>{
        localStorage.setItem(k,JSON.stringify(s))
        localStorage.setItem('pashto-town-days-v1','legacy')
    }""", [key, state])
    page.reload()
    page.wait_for_selector('canvas[data-view="first"]')
    press = page.keyboard.press
    click = page.click

    def saved():
        return page.evaluate("k=>JSON.parse(localStorage.getItem(k))", key)

    press("j")
    page.locator("#resetProgress").scroll_into_view_if_needed()
    page.screenshot(path="/tmp/journal12.jpg")
    click("#resetProgress")
    assert page.locator("#close").evaluate("b=>b===document.activeElement")
    page.screenshot(path="/tmp/reset12.jpg")
    press("Escape")
    page.wait_for_selector("#resetProgress")
    assert saved()["education"] == state["education"]
    click("#resetProgress")
    press("Enter")
    page.wait_for_selector("#resetProgress")
    click("#resetProgress")
    with page.expect_download() as download:
        click("#backupReset")
    backup = download.value.path()
    exported = json.loads(backup.read_text())
    assert exported["education"] == state["education"]
    assert exported["trail"] == state["trail"]
    assert exported["trackStory"] is True
    assert exported["story"] == "book"
    assert exported["garden"] == state["garden"]
    print("PASS Escape, default Cancel and export")
    page.evaluate("""()=>{window.write=Storage.prototype.setItem;
        Storage.prototype.setItem=()=>{throw new Error('quota')}}""")
    click("#confirmReset")
    page.wait_for_selector("#resetError:not(:empty)")
    assert saved()["education"] == state["education"]
    page.evaluate("()=>Storage.prototype.setItem=window.write")
    with page.expect_navigation():
        click("#confirmReset")
    page.wait_for_selector("#arrive")
    reset = saved()
    assert not reset["avatar"]["created"] and not reset["quest"]["invited"]
    assert reset["education"]["xp"] == 0 and not reset["education"]["library"]["acquired"]
    assert not {"trackStory","story","garden","notes","trail","friends","kite","visit","errand"}.intersection(reset)
    assert reset["options"] == state["options"]
    for field in ["map", "devices", "first", "sensitivity"]:
        assert reset["view"][field] == state["view"][field]
    assert page.evaluate("localStorage.getItem('pashto-town-days-v1')") == "legacy"
    page.reload()
    page.wait_for_selector("#arrive")
    print("PASS failed write, retry, fresh character, cleared learning and world, settings and legacy isolation after reload")
    click("#arrive")
    press("j")
    page.once("dialog", lambda d: d.accept())
    with page.expect_navigation():
        page.set_input_files("#import", {"name":"Saykanda.json","mimeType":"application/json","buffer":backup.read_bytes()})
    page.wait_for_selector('canvas[data-view="first"]')
    for field in ["education","quest","friends","kite","trail","notes","garden","trackStory","story","avatar"]:
        assert saved()[field] == exported[field]
    assert not errors, errors
    print("PASS imported pre-reset backup restored progress")
