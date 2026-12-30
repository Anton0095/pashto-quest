from playwright.sync_api import sync_playwright

with sync_playwright() as w:
    b = w.chromium.launch(
        executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"],
    )
    page = b.new_page(viewport={"width": 800, "height": 500})
    page.on("pageerror", lambda e: print("ERROR", e))
    page.goto("http://localhost:8173/Saykanda.html")
    page.wait_for_selector("canvas[data-view]", timeout=30000)
    page.locator("#arrive").click()
    page.screenshot(path="/tmp/start.jpg")
    page.keyboard.press("v")
    page.keyboard.down("w")
    page.wait_for_function(
        'Number(document.querySelector("canvas").dataset.position.split(",")[1]) < -4',
        timeout=60000,
    )
    page.keyboard.up("w")
    print(page.locator("canvas").get_attribute("data-position"))
    page.screenshot(path="/tmp/in.jpg")
