"""Run with serve.py. Block everything except one local HTML request, then disconnect."""

from playwright.sync_api import sync_playwright

with sync_playwright() as w:
    b = w.chromium.launch(
        executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"],
    )
    page = b.new_page(viewport={"width": 740, "height": 540})
    page.set_default_timeout(60000)
    url = "http://127.0.0.1:8174/"
    extra = []
    errors = []

    def handle(route):
        if route.request.url == url:
            route.continue_()
        else:
            extra.append(route.request.url)
            route.abort()

    page.route("**/*", handle)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(url)
    page.click("#arrive")
    page.context.set_offline(True)
    page.keyboard.press("j")
    page.click("#dictionary")
    assert "473" in page.inner_text("#count")
    page.click("#close")
    page.keyboard.press("v")
    page.wait_for_selector('canvas[data-view="first"]')
    assert not errors and not extra, (errors, extra)
    print(
        "Pass: localhost packaged boot, no extra requests, offline dictionary and camera"
    )
