"""Run with serve.py. Block everything except one local HTML request, then disconnect."""

import json
from save_fixture import read_slot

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

    # Force failure of the primary write after the checkpoint succeeds.
    key = "pashto-quest:3d:prototype-1"
    page.keyboard.press("j")
    page.wait_for_selector("#save")
    before = page.evaluate("""k => {
        const write = Storage.prototype.setItem;
        window.allowWrites = () => { Storage.prototype.setItem = write; };
        Storage.prototype.setItem = function (key, value) {
            if (key === k) throw new DOMException("test", "QuotaExceededError");
            return write.call(this, key, value);
        };
        return localStorage.getItem(k);
    }""", key)
    page.click("#save")
    page.wait_for_selector("#storageFull")
    assert page.inner_text("#save") != "Saved"
    page.click("#retryWrite")
    with page.expect_download() as download:
        page.click("#exportPending")
    progress = json.loads(download.value.path().read_text())
    assert progress["view"]["first"]
    assert page.evaluate("k=>localStorage.getItem(k)", key) == before
    backup = page.evaluate("k=>localStorage.getItem(k+':previous')", key)
    assert read_slot(backup) == read_slot(before)
    page.evaluate("allowWrites()")
    page.click("#retryWrite")
    page.wait_for_selector("#storageFull", state="detached")
    assert page.inner_text("#save") == "Saved"
    assert read_slot(page.evaluate("k=>localStorage.getItem(k)", key)) == progress
    print("PASS offline primary write failure, backup, current export and exact retry")

    page.click("#close")
    page.keyboard.press("v")
    page.wait_for_selector('canvas[data-view="third"]')
    page.keyboard.press("j")
    page.wait_for_selector("#save")
    # Simulate a changed slot without a storage event between failure and retry.
    page.evaluate("""k => {
        const write = Storage.prototype.setItem;
        window.replaceSlot = () => {
            Storage.prototype.setItem = write;
            localStorage.setItem(k, "replacement");
        };
        Storage.prototype.setItem = function (key, value) {
            if (key === k) throw new DOMException("test", "QuotaExceededError");
            return write.call(this, key, value);
        };
    }""", key)
    page.click("#save")
    page.wait_for_selector("#storageFull")
    page.evaluate("replaceSlot()")
    page.click("#retryWrite")
    page.wait_for_selector("#saveConflict")
    assert page.evaluate("k=>localStorage.getItem(k)", key) == "replacement"
    assert not errors and not extra, (errors, extra)
    print("PASS offline retry detects external replacement before writing")
