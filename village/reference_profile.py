"""Compare dictionary paging and retained menu contents in packaged builds."""
from zipfile import ZipFile
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as w:
    browser = w.chromium.launch(executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"])
    for archive in sys.argv[1:]:
        page = browser.new_page(viewport={"width": 820, "height": 600})
        html = ZipFile(archive).read("Saykanda.html")
        page.route("**/Saykanda.html",lambda r:r.fulfill(body=html,content_type="text/html; charset=utf-8"))
        page.goto("http://localhost:8173/Saykanda.html")
        page.click("#arrive")
        page.wait_for_selector("canvas[data-view]")
        for kind, total in [("dictionary",473),("grammar",33)]:
            page.click("#journal")
            page.click("#"+kind)
            print(archive,kind,page.inner_text("#count"))
            result = page.evaluate("""()=>{
                const root=document.querySelector('#items')
                const first=root.firstElementChild
                const example=root.querySelector('details')
                if(example) example.open=true
                const start=performance.now()
                let count=0
                while(document.querySelector('#more') && ++count<30)
                    document.querySelector('#more').click()
                return [performance.now()-start,root.querySelectorAll('hr').length+1,
                    first.isConnected,root.querySelector('details')?.open??true]
            }""")
            print("append ms, rows, first preserved, example open",result)
            assert result[1]==total
            if kind=="dictionary":
                page.screenshot(path="/tmp/dictionary36.png")
            page.click("#close")
            page.wait_for_timeout(450)
            nodes=page.locator("dialog *").count()
            print("retained dialog elements",nodes)
            if archive==sys.argv[-1] and len(sys.argv)>2:
                assert result[2] and result[3] and not nodes
        page.close()
    browser.close()
