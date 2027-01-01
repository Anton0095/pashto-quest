"""Check a packaged game with restricted APIs and a high-DPI viewport."""
import sys
from zipfile import ZipFile
from playwright.sync_api import sync_playwright

url = "http://localhost:8173/Saykanda.html"
html = ZipFile(sys.argv[1]).read("Saykanda.html")


def open_game(script, scale=1):
    page = browser.new_page(viewport={"width": 1440 if scale == 2 else 920,
                                      "height": 900 if scale == 2 else 680},
                            device_scale_factor=scale)
    page.route(url, lambda r: r.fulfill(body=html, content_type="text/html; charset=utf-8"))
    page.add_init_script(script)
    page.goto(url)
    return page


with sync_playwright() as w:
    browser = w.chromium.launch(executable_path="/usr/bin/chromium",
                                args=["--no-sandbox", "--enable-unsafe-swiftshader"])
    page = open_game("""if(!sessionStorage.retry){
        sessionStorage.retry='yes';
        Object.defineProperty(window,'localStorage',{get(){
            throw new DOMException('denied','SecurityError')
        }})
    }""")
    page.wait_for_selector("#retryBoot")
    assert "Browser storage is unavailable" in page.inner_text("dialog")
    page.screenshot(path="/tmp/storage34.jpg")
    page.click("#retryBoot")
    page.wait_for_selector("#arrive")
    print("PASS blocked storage and retry")
    page.close()

    page = open_game("""localStorage.setItem('pashto-quest:3d:prototype-1','preserve me')
        const orig=HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext=function(t,...args){
            return t==='webgl2'?null:orig.call(this,t,...args)
        }""")
    page.wait_for_selector("#retryBoot")
    assert "WebGL 2 is unavailable" in page.inner_text("dialog")
    page.screenshot(path="/tmp/graphics34.jpg")
    with page.expect_download() as download:
        page.get_by_text("Export stored data", exact=True).click()
    assert download.value.path().read_bytes() == b"preserve me"
    print("PASS denied WebGL 2 and exact raw export")
    page.close()

    page = open_game("", 2)
    page.click("#arrive")
    size = "canvas=>[canvas.width,canvas.height]"
    width, height = page.eval_on_selector("canvas[data-view]", size)
    assert 2070000 < width * height <= 1920 * 1080
    print("PASS 1440x900 DPR 2", width, height)
    page.click("#settings")
    page.click("#low")
    page.set_viewport_size({"width": 2560, "height": 1440})
    page.wait_for_function("""()=>{const c=document.querySelector("canvas[data-view]");
        return c.width===1280 && c.height===720}""")
    print("PASS 2560x1440 DPR 2 reduced", page.eval_on_selector("canvas[data-view]", size))
    browser.close()
