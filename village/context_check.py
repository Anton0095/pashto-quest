"""Exercise context loss via Chromium's WebGL extension in a disposable profile."""
import json
from sys import argv
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
from save_fixture import stored

key = "pashto-quest:3d:prototype-1"
url = "http://localhost:8173/Saykanda.html"
with sync_playwright() as w:
    browser = w.chromium.launch(executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 960, "height": 740})
    page.set_default_timeout(45000)
    html = ZipFile(argv[1]).read("Saykanda.html")
    page.route(url, lambda r: r.fulfill(body=html, content_type="text/html; charset=utf-8"))
    errors = []
    page.on("pageerror", lambda e: (print(e),errors.append(str(e))))
    page.on("console", lambda m: errors.append(m.text[:150]) if
            m.type=="error" or "GL_INVALID" in m.text else None)
    page.goto(url)
    def lose():
        page.evaluate("""()=>{
            const gl=document.querySelector('#world').getContext('webgl2')
            window.loss=gl.getExtension('WEBGL_lose_context')
            loss.loseContext()
        }""")
        page.wait_for_selector("#graphicsPause")
        page.keyboard.press("Escape")
        assert page.is_visible("#graphicsPause")
    def restore():
        page.wait_for_timeout(300)
        page.evaluate("loss.restoreContext()")
        page.wait_for_selector("#graphicsPause",state="detached")
        page.wait_for_timeout(350)
        assert not errors,errors
    page.wait_for_selector("#arrive")
    page.select_option("#coat","1")
    page.click("#turn")
    portrait = page.eval_on_selector("#look","c=>c.toDataURL()")
    lose()
    restore()
    assert page.eval_on_selector("#look","c=>c.toDataURL()")==portrait
    page.click("#turn")
    assert page.eval_on_selector("#look","c=>c.toDataURL()")!=portrait
    page.screenshot(path="/tmp/outfit39.png")
    page.click("#arrive")
    page.wait_for_selector("canvas[data-view=third]")
    print("PASS initial outfit draft and new turn after recovery")
    page.keyboard.down("w")
    page.wait_for_function("parseFloat(document.querySelector('#world').dataset.position.split(',')[1])<4.85")
    lose()
    snapshot="()=>[document.querySelector('#world').dataset.position,document.querySelector('#clock').textContent]"
    frozen=page.evaluate(snapshot)
    page.keyboard.press("j")
    page.wait_for_timeout(1200)
    assert page.evaluate(snapshot)==frozen and not page.is_visible("#save")
    page.screenshot(path="/tmp/pause39.png")
    with page.expect_download() as download:
        page.click("#graphicsExport")
    exported=json.loads(download.value.path().read_bytes())
    assert exported["avatar"]["coat"]==1 and exported["education"]==stored(page,key)["education"]
    page.set_viewport_size({"width":920,"height":680})
    restore()
    assert page.evaluate(snapshot)[0]==frozen[0]
    page.keyboard.up("w")
    page.wait_for_function("document.querySelector('#clock').textContent!=="+json.dumps(frozen[1]))
    page.screenshot(path="/tmp/resumed39.png")
    print("PASS pause, input clearing, export, resize and clock resume")
    page.click("#journal")
    page.click("#dictionary")
    page.fill("#query","کتاب")
    lose()
    restore()
    assert page.input_value("#query")=="کتاب" and "Book" in page.inner_text("#items")
    page.click("#close")
    page.click("#settings")
    page.click("#low")
    page.click("#type")
    page.click("#close")
    lose()
    restore()
    assert page.eval_on_selector("#world","c=>c.width")==506
    page.keyboard.press("v")
    page.wait_for_selector("canvas[data-view=first]")
    print("PASS open dictionary, reduced graphics and camera switch")
    lose()
    page.once("dialog",lambda d:d.dismiss())
    page.click("#graphicsReload")
    assert page.is_visible("#graphicsPause")
    page.once("dialog",lambda d:d.accept())
    page.click("#graphicsReload")
    page.wait_for_selector("#graphicsPause",state="detached")
    page.wait_for_selector("canvas[data-view=first]")
    save=stored(page,key)
    assert save["education"]==exported["education"] and save["options"]["low"]
    assert save["avatar"]==exported["avatar"]
    assert not errors, errors
    print("PASS cancel and confirmed save/reload while graphics are unavailable")
    page.keyboard.down("w")
    page.wait_for_function("document.querySelector('footer').innerText.includes('Hameed')")
    page.keyboard.up("w")
    page.keyboard.press("e")
    page.click("#begin")
    page.click("#study")
    answer = page.get_by_label("English answer")
    answer.fill("boo")
    lose()
    page.evaluate("""()=>{
        window.originalWrite=Storage.prototype.setItem
        Storage.prototype.setItem=()=>{throw new DOMException("blocked","QuotaExceededError")}
    }""")
    page.once("dialog",lambda d:d.accept())
    page.click("#graphicsReload")
    assert "Save failed" in page.inner_text("#graphicsPause [role=status]")
    page.evaluate("()=>{ Storage.prototype.setItem=originalWrite }")
    restore()
    assert answer.input_value()=="boo"
    page.screenshot(path="/tmp/draft39.png")
    answer.fill("book")
    answer.press("Enter")
    page.wait_for_selector("#next")
    assert "right label" in page.inner_text("dialog")
    assert not errors,errors
    print("PASS failed write leaves lesson draft intact, answer accepted after restoration")
    browser.close()
