"""Exercise a complete rotation and repeated appearance edits in each ZIP."""
from sys import argv
from zipfile import ZipFile
from playwright.sync_api import sync_playwright

with sync_playwright() as w:
    browser = w.chromium.launch(executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"])
    baseline = None
    for path in argv[1:]:
        page = browser.new_page(viewport={"width": 960, "height": 740})
        html = ZipFile(path).read("Saykanda.html")
        page.route("**/Saykanda.html",lambda r:r.fulfill(body=html,content_type="text/html; charset=utf-8"))
        page.add_init_script("""window.reads=0
            const gl=WebGL2RenderingContext.prototype, read=gl.readPixels
            gl.readPixels=function(...a){window.reads++;return read.apply(this,a)}
        """)
        page.goto("http://localhost:8173/Saykanda.html")
        page.wait_for_selector("#arrive")
        frames = []
        for i in range(4):
            frames.append(page.eval_on_selector("#look","c=>c.toDataURL()"))
            page.evaluate("document.querySelector('#turn').click()")
        assert len(set(frames))==4
        times = page.evaluate("""()=>{
            const click=id=>document.getElementById(id).click()
            function measure(id){
                const start=performance.now(), n=reads
                for(let i=0;i<12;i++)click(id)
                return [reads-n,+(performance.now()-start).toFixed(1)]
            }
            return {turns:measure("turn"),cap:measure("hat")}
        }""")
        print(path,"[readbacks, elapsed ms]",times)
        for name in ["coat","skin","hair"]:
            page.select_option("#"+name,"1" if name!="skin" else "2")
            frames.append(page.eval_on_selector("#look","c=>c.toDataURL()"))
        assert len(set(frames))==7
        if baseline:
            assert baseline==frames
            assert times["turns"][0]==0 and times["cap"][0]==1
            print("PASS seven matching views, including new clothing, skin tone and hair")
        baseline=frames
        page.close()
    browser.close()
