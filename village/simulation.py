from playwright.sync_api import sync_playwright

with sync_playwright() as w:
    b = w.chromium.launch(
        executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"],
    )
    page = b.new_page(viewport={"width": 960, "height": 600})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(60000)
    page.goto("http://localhost:8173/Saykanda.html")
    page.click("#arrive")
    page.screenshot(path="/tmp/village.jpg")
    page.click("#settings")
    page.click('[data-action="ride"]')
    page.keyboard.press("f")
    page.click("#close")
    page.keyboard.down("a")
    page.wait_for_function(
        "document.querySelector('footer').innerText.includes('Ride donkey')"
    )
    page.keyboard.up("a")
    page.keyboard.press("f")
    page.wait_for_function(
        "document.querySelector('footer').innerText.includes('Dismount')"
    )
    page.keyboard.down("w")
    page.wait_for_function(
        "Number(document.querySelector('canvas').dataset.position.split(',')[1]) < 2"
    )
    page.keyboard.up("w")
    page.keyboard.press("j")
    page.click("#wait")
    page.wait_for_function(
        "document.querySelector('#clock').innerText.includes('Rain')"
    )
    page.screenshot(path="/tmp/ride.jpg")
    page.reload()
    page.wait_for_function(
        "document.querySelector('footer').innerText.includes('Dismount')"
    )
    assert "Rain" in page.inner_text("#clock")
    page.context.set_offline(True)
    page.keyboard.press("f")
    page.keyboard.press("j")
    page.click("#wait")
    page.wait_for_function("document.querySelector('#clock').innerText.includes('21:')")
    page.screenshot(path="/tmp/night.jpg")
    assert "Dismount" not in page.inner_text("footer")
    print(
        "Rebind, mount, ride, weather, reload and offline time advance passed", errors
    )
    assert not errors
