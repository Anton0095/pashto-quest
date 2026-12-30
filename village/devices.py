from playwright.sync_api import sync_playwright

with sync_playwright() as w:
    b = w.chromium.launch(
        executable_path="/usr/bin/chromium",
        args=[
            "--no-sandbox",
            "--enable-unsafe-swiftshader",
            "--use-fake-device-for-media-stream",
            "--use-fake-ui-for-media-stream",
        ],
    )
    page = b.new_page(viewport={"width": 700, "height": 530})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(60000)
    page.add_init_script("""window.pad=Array.from({length:16},()=>({pressed:false}))
 navigator.getGamepads=()=>[{axes:[0,0,0,0],buttons:window.pad}]
 """)
    page.goto("http://localhost:8173/Saykanda.html")
    page.click("#arrive")

    def button(j):
        page.evaluate(
            """async j=>{for(let pressed of [true,false]){pad[j].pressed=pressed;await new Promise(requestAnimationFrame)}}""",
            j,
        )

    page.click("#settings")
    page.click("#low")
    page.select_option('select[data-device="pad3"]', "journal")
    page.click("#close")
    button(3)
    page.wait_for_selector("#dictionary")
    button(1)
    page.mouse.click(300, 300, button="middle")
    page.wait_for_selector('canvas[data-view="first"]')
    page.keyboard.down("w")
    page.wait_for_function(
        "document.querySelector('footer').innerText.includes('Hameed')"
    )
    page.keyboard.up("w")
    page.mouse.click(340, 252, button="right")
    page.click("#begin")
    page.click("#listen")
    print(page.inner_text("#status"))
    page.click("#record")
    page.wait_for_function(
        "document.querySelector('#status').innerText.includes('Compare by ear')"
    )
    page.click("#study")
    page.click('button:text-is("book")')
    page.click("#next")
    page.click("#study")
    page.click('button:text-is("new")')
    page.click("#next")
    page.wait_for_selector("#listen")
    print(
        "passed mouse and simulated gamepad, mock microphone playback and sentence replay control",
        errors,
    )
    assert not errors
