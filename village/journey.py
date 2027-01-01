from playwright.sync_api import sync_playwright
import json, time

with sync_playwright() as w:
    b = w.chromium.launch(
        executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"],
    )
    page = b.new_context(viewport={"width": 820, "height": 600}).new_page()
    errors = []
    page.on("pageerror", lambda e: (print(e), errors.append(str(e))))
    page.set_default_timeout(60000)
    page.goto("http://localhost:8173/Saykanda.html")
    page.wait_for_selector("canvas[data-view]")

    def click(s):
        page.locator(s).click()

    def key(k):
        page.keyboard.press(k)

    def move():
        page.keyboard.down("w")
        page.wait_for_function(
            'document.querySelector("footer").textContent.includes("Hameed")'
        )
        page.keyboard.up("w")

    click("#arrive")
    print("ready")
    page.evaluate('localStorage.setItem("pashto-quest-rpg-world-v1","untouched")')
    click("#settings")
    click("#low")
    click("#close")
    move()
    key("e")
    click("#begin")
    page.screenshot(path="/tmp/study.jpg")
    click("#study")
    click('button:text-is("door")')
    click("#retry")
    click('button:text-is("book")')
    click("#next")
    click("#close")
    print("book")
    page.reload()
    page.wait_for_selector("canvas[data-view]")
    click("#settings")
    click("#type")
    click("#close")
    key("e")
    click("#study")
    page.fill("form input", "New")
    key("Enter")
    click("#next")
    print(page.locator("dialog").inner_text())
    assert "The book is new." in page.locator("dialog").inner_text()
    assert (
        page.evaluate('localStorage.getItem("pashto-quest-rpg-world-v1")')
        == "untouched"
    )
    assert not errors
    print("pass")
    click("#close")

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

    walk("w", 1, -5.6)
    key("e")
    click("#old")
    click("#take")
    click("#close")
    walk("s", 1, 1.5)
    walk("a", 0, -5.5)
    key("e")
    click("#deliver")
    click("#close")
    key("e")
    assert page.locator("#deliver").count() == 0
    click("#close")
    walk("a", 0, -13.7)
    key("e")
    click("#read")
    click("#bye")
    click("#welcome")
    click("#close")
    walk("d", 0, 7)
    walk("w", 1, 0.4)
    key("e")
    click("#buy")
    click("#close")
    walk("s", 1, 3.5)
    walk("a", 0, 0)
    walk("s", 1, 13.5)
    walk("a", 0, -6.9)
    walk("w", 1, 9)
    key("e")
    click("#left")
    page.wait_for_timeout(1000)
    page.reload()
    page.wait_for_selector("canvas[data-view]")
    page.screenshot(path="/tmp/home.jpg")
    key("j")
    assert "4 coins" in page.locator("dialog").inner_text()
    assert "Friend" in page.locator("dialog").inner_text()
    print("home pass")
    with page.expect_download() as download:
        click("#export")
    raw = download.value.path().read_text()
    data = json.loads(raw)
    assert data["quest"]["placed"] and data["quest"]["delivered"]
    page.locator("#import").set_input_files(
        {"name": "bad.json", "mimeType": "application/json", "buffer": b"{}"}
    )
    page.wait_for_selector("#error:not(:empty)")
    print("invalid rejected")
    tab = page.context.new_page()
    tab.goto(page.url)
    tab.wait_for_selector('dialog:has-text("another tab")')
    tab.close()
    print("tab fenced")
    click("#close")
    key("e")
    click("#pack")
    key("j")
    page.on("dialog", lambda d: d.accept())
    page.locator("#import").set_input_files(
        {"name": "good.json", "mimeType": "application/json", "buffer": raw.encode()}
    )
    page.wait_for_load_state()
    page.wait_for_function(
        'JSON.parse(localStorage.getItem("pashto-quest:3d:prototype-1")).quest.placed'
    )
    page.wait_for_selector("canvas[data-view]")
    print("restore pass")
    page.evaluate("localStorage.setItem('pashto-quest:3d:prototype-1','broken')")
    page.reload()
    page.wait_for_selector('dialog:has-text("Save paused")')
    assert (
        page.evaluate("localStorage.getItem('pashto-quest:3d:prototype-1')") == "broken"
    )
    click('button:text-is("Restore previous copy")')
    page.wait_for_selector("canvas[data-view]")
    assert not errors
    print("recovered")
    walk("s", 1, 13.1)
    walk("d", 0, 0)
    walk("w", 1, 1.8)
    walk("d", 0, 17)
    key("e")
    click("#invite")
    click("#close")
    key("e")
    assert page.locator("#invite").count() == 0
    click("#close")
    page.reload()
    page.wait_for_selector("canvas[data-view]")
    key("j")
    assert "10 coins" in page.inner_text("dialog") and "Medina invited" in page.inner_text(
        "dialog"
    )
    print("passed invite and once-only reward after reload")
    assert not errors
