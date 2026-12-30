"""Check waits, positions during travel and return to active hours."""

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

    press = page.keyboard.press
    click = page.click
    state.update(x=2.15, z=2.25, minutes=450)
    state["view"]["pitch"] = 0.07
    enter()
    page.wait_for_function(
        "document.querySelector('#clock').innerText.includes('07:32')"
    )
    page.screenshot(path="/tmp/school6.jpg")
    press("j")
    click("#timetable")
    assert "walking to the courtyard" in page.inner_text("dialog")
    page.screenshot(path="/tmp/hours6.jpg")
    click("#event480")
    page.wait_for_function(
        "document.querySelector('#clock').innerText.includes('08:00')"
    )
    press("j")
    click("#timetable")
    assert "Playing" in page.inner_text("dialog")
    click("#event960")
    page.wait_for_function(
        "document.querySelector('#clock').innerText.includes('16:00')"
    )
    press("j")
    click("#map")
    assert page.locator('circle[fill="#23529d"]').count() == 5
    click("#close")
    page.reload()
    page.wait_for_selector("canvas[data-view]")
    press("j")
    click("#timetable")
    assert "walking back" in page.inner_text("dialog")
    assert "Tomorrow" in page.inner_text("#event420")
    click("#event420")
    page.wait_for_function(
        "document.querySelector('#clock').innerText.includes('07:00')"
    )
    press("j")
    click("#timetable")
    assert "Checking the north stands" in page.inner_text("dialog")
    assert page.evaluate("k=>JSON.parse(localStorage.getItem(k)).minutes", key) >= 1860
    click("#event1080")
    page.wait_for_function("document.querySelector('#clock').innerText.includes('18:')")
    press("j")
    click("#timetable")
    assert "walking home" in page.inner_text("dialog")
    click("#event330")
    page.wait_for_function("document.querySelector('#clock').innerText.includes('05:30')")
    press("j")
    click("#timetable")
    assert "Garden and Lakeside" in page.inner_text("dialog")
    print("PASS end of school, walk home and next morning")
    assert not errors
    print(
        "PASS morning departure, game opening, blue return markers, reloaded walk and next-day trading"
    )
