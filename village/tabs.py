"""Run against serve.py with disposable Chromium storage and real Web Locks."""
import json
from playwright.sync_api import sync_playwright

url = "http://127.0.0.1:8174/"
key = "pashto-quest:3d:prototype-1"


def raw(page, suffix=""):
    return page.evaluate("k=>localStorage.getItem(k)", key + suffix)


def game():
    page = context.new_page()
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url)
    return page


with sync_playwright() as w:
    browser = w.chromium.launch(executable_path="/usr/bin/chromium",
                                args=["--no-sandbox", "--enable-unsafe-swiftshader"])
    context = browser.new_context(viewport={"width": 940, "height": 700})
    context.set_default_timeout(45000)
    context.route(url + "away", lambda r: r.fulfill(body="<title>Away</title>",
                                                    content_type="text/html"))
    errors = []
    active = game()
    active.click("#arrive")
    active.wait_for_function("k=>JSON.parse(localStorage.getItem(k))?.avatar.created", arg=key)
    other = game()
    other.wait_for_selector("#retryAccess")
    other.keyboard.press("Escape")
    other.click("#retryAccess")
    other.wait_for_selector("#retryAccess:enabled")
    assert "another tab" in other.inner_text("dialog[open]")
    assert not other.locator("canvas[data-view]").count()
    other.screenshot(path="/tmp/blocked41.png")
    active.goto(url + "away")
    last = raw(active)
    other.click("#retryAccess")
    other.wait_for_selector("canvas[data-view]")
    assert json.loads(last)["avatar"]["created"]
    assert other.evaluate("performance.getEntriesByType('navigation')[0].type") == "navigate"
    active.go_back()
    active.wait_for_selector("#retryAccess")
    assert raw(active) == last
    print("PASS exclusive access, retry without navigation and Back while occupied")

    other.keyboard.press("j")
    other.wait_for_selector("#save")
    active.evaluate("localStorage.setItem('unrelated','value')")
    assert not other.locator("#saveConflict").count()
    old = json.loads(raw(active))
    backup = raw(active, ":previous")
    replaced = json.dumps(dict(old, minutes=650))
    active.evaluate("([k,s])=>localStorage.setItem(k,s)", [key, replaced])
    other.wait_for_selector("#saveConflict")
    other.keyboard.press("Escape")
    other.screenshot(path="/tmp/conflict41.png")
    with other.expect_download() as download:
        other.click("#keepProgress")
    snapshot = json.loads(download.value.path().read_text())
    assert snapshot["avatar"] == old["avatar"] and snapshot["minutes"] != 650
    other.once("dialog", lambda d: d.dismiss())
    other.click("#loadStored")
    assert other.is_visible("#saveConflict")
    assert raw(active) == replaced and raw(active, ":previous") == backup
    other.once("dialog", lambda d: d.accept())
    other.click("#loadStored")
    other.wait_for_selector("canvas[data-view]")
    assert raw(active) == replaced and raw(active, ":previous") == backup
    assert "10:5" in other.inner_text("#clock")
    print("PASS external write, export, cancel, confirmed reload, backup preserved")

    # A same-document write delivers no storage event to this page.
    other.evaluate("k=>localStorage.removeItem(k)", key)
    other.evaluate("window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))")
    other.wait_for_selector("#saveConflict")
    other.goto(url + "away")
    assert raw(active) is None
    active.click("#retryAccess")
    active.wait_for_selector("#arrive")
    print("PASS restored page detects missing save, navigation cannot resurrect it")

    active.close()
    other.close()
    context.add_init_script("""if (!sessionStorage.once) {
        sessionStorage.once = '1';
        const request = navigator.locks.request.bind(navigator.locks);
        navigator.locks.request = (...args) => {
            navigator.locks.request = request;
            return Promise.reject(new DOMException('Denied','SecurityError'));
        };
    }""")
    denied = game()
    denied.wait_for_selector("#retryAccess")
    assert "Safe saving" in denied.inner_text("dialog[open]")
    denied.click("#retryAccess")
    denied.wait_for_selector("#arrive")
    assert not errors, errors
    print("PASS lock API rejection and retry")
    browser.close()
