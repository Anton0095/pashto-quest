"""Exercise the packaged game's graphics controls with controlled frame intervals."""
from playwright.sync_api import sync_playwright

pref = "pashto-quest:3d:adaptive-resolution"
with sync_playwright() as w:
    browser = w.chromium.launch(
        executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"],
    )
    page = browser.new_page(viewport={"width": 820, "height": 600})
    page.set_default_timeout(60000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script("""
        window.realFrame = window.requestAnimationFrame.bind(window);
        window.tick = 0;
        window.intervalMs = 0;
        window.rendered = 0;
        window.requestAnimationFrame = cb => realFrame(() => {
            cb(window.tick += window.intervalMs);
            window.rendered++;
        });
    """)
    page.goto("http://127.0.0.1:8174/")
    page.click("#arrive")
    page.wait_for_selector("canvas[data-view]")

    def advance(count, gap):
        page.evaluate("""async ([n, gap]) => {
            const until = rendered + n;
            window.intervalMs = gap;
            while (rendered < until) await new Promise(window.realFrame);
            window.intervalMs = 0;
        }""", [count, gap])

    def width(expected):
        actual, css = page.eval_on_selector("#world", "c=>[c.width,c.clientWidth]")
        assert (actual, css) == (expected, 820), (actual, css, expected)

    page.click("#settings")
    assert not page.is_checked("#adaptive")
    page.check("#adaptive")
    assert page.evaluate("k=>localStorage.getItem(k)", pref) == "on"
    page.locator("#adaptive").evaluate("e=>e.scrollIntoView({block:'center'})")
    page.screenshot(path="/tmp/settings46.jpg", quality=93)
    advance(30, 100)
    width(820)
    page.click("#close")
    advance(25, 100)
    width(697)
    page.keyboard.press("j")
    page.wait_for_selector("#save")
    advance(70, 100)
    width(697)
    page.click("#close")
    advance(55, 100)
    width(492)
    print("PASS default off, menu pause, normal 820 -> 697 -> 492, HUD size unchanged")
    page.click("#settings")
    page.check("#low")
    assert page.is_disabled("#shadows")
    width(451)
    page.click("#close")
    advance(70, 100)
    width(329)
    page.reload()
    page.wait_for_selector("canvas[data-view]")
    width(451)
    page.click("#settings")
    assert page.is_checked("#adaptive") and page.is_checked("#low")
    page.click("#close")
    advance(70, 100)
    width(329)
    advance(325, 20)
    width(383)
    page.click("#settings")
    page.uncheck("#adaptive")
    width(451)
    page.uncheck("#low")
    width(820)
    assert not page.is_disabled("#shadows")
    page.click("#close")
    advance(60, 100)
    width(820)
    print("PASS reduced floor, remembered preference, recovery and fixed-size restoration")
    page.click("#settings")
    page.evaluate("""k=>{
      const write=Storage.prototype.setItem;
      Storage.prototype.setItem=function(key,v) {
        if (key===k) throw new DOMException('full','QuotaExceededError');
        return write.call(this,key,v)
      };
    }""", pref)
    page.check("#adaptive")
    assert "until reload" in page.inner_text("#adaptiveHint")
    assert page.evaluate("k=>localStorage.getItem(k)",pref) == "off"
    assert not errors, errors
    print("PASS blocked preference write and feedback")
    browser.close()
