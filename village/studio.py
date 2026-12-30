"""Exercise both prints from a five-friend save created by the course tests."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
import subprocess

subprocess.run(["node", "course.test.mjs", "market"], check=True)
state = json.loads(Path("/tmp/club.json").read_text())
tags = {c["ps"]: c["en"] for c in json.loads(Path("/tmp/light-tags.json").read_text())}
state["avatar"]["created"] = True
state["options"]["low"] = True
state["view"].update(first=True, pitch=-0.02, yaw=0.14)
key = "pashto-quest:3d:prototype-1"
with sync_playwright() as w:
    browser = w.chromium.launch(
        executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"],
    )
    page = browser.new_page(viewport={"width": 1040, "height": 740})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(16000)
    press, click = page.keyboard.press, page.click

    def enter():
        page.goto("http://localhost:8173/")
        page.evaluate("([k,s])=>localStorage.setItem(k,JSON.stringify(s))", [key, state])
        page.goto("http://localhost:8173/Saykanda.html")
        page.wait_for_selector("canvas[data-view]")

    def wait_for(minute, time):
        press("j")
        click("#timetable")
        click("#event" + str(minute))
        page.wait_for_function("t=>document.querySelector('#clock').innerText.includes(t)", arg=time)

    for sky in ["moonlight", "sunrise"]:
        enter()
        if sky == "moonlight":
            wait_for(390, "06:30")
            press("j")
            assert not page.locator("#printClub").count()
            click("#map")
            assert page.locator('circle[fill="#25654c"]').count() == 5
            click("#close")
            page.wait_for_timeout(700)
            page.screenshot(path="/tmp/reading8.jpg")
            wait_for(1020, "17:00")
            press("e")
            assert page.locator("#launch").count() or page.inner_text("h2") == "School shelf"
            click("#close")
            print("PASS morning reading, map, art club wait and school access")
        press("j")
        click("#printClub")
        words = page.locator(".block")
        meanings = page.locator(".translation")
        choices = meanings.all_inner_texts()
        for i in range(5):
            answer = tags[words.nth(i).locator("bdi").inner_text()]
            words.nth(i).click()
            if i == 0:
                meanings.nth((choices.index(answer) + 1) % 5).click()
                assert "Try another" in page.inner_text("#progress")
            if i == 2:
                page.screenshot(path="/tmp/pairs8.jpg")
            meanings.nth(choices.index(answer)).click()
        click("#" + sky)
        click("#close")
        page.reload()
        page.wait_for_selector("canvas[data-view]")
        page.wait_for_timeout(650)
        press("h")
        page.screenshot(path="/tmp/" + sky + "8.jpg")
        press("j")
        assert not page.locator("#printClub").count()
        saved = page.evaluate("k=>JSON.parse(localStorage.getItem(k))", key)
        assert saved["education"] == state["education"] and saved["mural"] == sky
        print("PASS wrong match, five pairs, saved", sky, "and learning isolation")
    assert not errors, errors
