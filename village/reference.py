from playwright.sync_api import sync_playwright
from pathlib import Path

with sync_playwright() as w:
    b = w.chromium.launch(
        executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"],
    )
    page = b.new_page(viewport={"width": 1120, "height": 720})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(60000)
    page.goto("http://localhost:8173/Saykanda.html")
    page.click("#arrive")
    page.screenshot(path="/tmp/final.jpg")
    page.context.set_offline(True)
    page.keyboard.press("j")
    page.click("#dictionary")
    assert "473" in page.inner_text("#count")
    page.fill("#query", "کتاب")
    assert "Book" in page.inner_text("#items")
    page.screenshot(path="/tmp/lex.jpg")
    page.click("#close")
    page.keyboard.press("j")
    page.click("#grammar")
    assert "33" in page.inner_text("#count")
    page.click("details:first-of-type summary")
    page.click("#close")
    page.click("#settings")
    page.click("#script")
    page.click("#close")
    page.keyboard.press("j")
    page.click("#dictionary")
    page.fill("#query", "book")
    assert not page.locator("bdi").count()
    assert "kitaab" in page.inner_text("#items")
    assert (
        page.evaluate(
            'JSON.parse(localStorage.getItem("pashto-quest:3d:prototype-1")).education.xp'
        )
        == 0
    )
    assert not errors, errors
    print("Pass: offline reference, no XP, search, visibility")
