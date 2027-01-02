"""Isolate costume geometry from travel with a fixed clock and camera."""
from sys import argv
from zipfile import ZipFile
from playwright.sync_api import sync_playwright

with sync_playwright() as w:
    browser = w.chromium.launch(executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width":760,"height":560})
    html = ZipFile(argv[1]).read("Saykanda.html")
    page.route("**/Saykanda.html", lambda r: r.fulfill(body=html,content_type="text/html; charset=utf-8"))
    page.add_init_script("""const raf=window.requestAnimationFrame.bind(window)
        window.requestAnimationFrame=cb=>raf(()=>cb(100))""")
    page.goto("http://localhost:8173/Saykanda.html")
    page.click("#arrive")
    page.wait_for_selector("canvas[data-view=third]")
    counts=page.evaluate("""async()=>{
        const c=document.querySelector('canvas')
        const out=[]
        const click=id=>document.getElementById(id).click()
        for(let i=0;i<12;i++){
            click('journal')
            click('outfit')
            click('hat')
            click('turn')
            const done=new Promise(r=>document.querySelector('dialog').addEventListener('close',r,{once:true}))
            click('arrive')
            await done
            await new Promise(requestAnimationFrame)
            await new Promise(requestAnimationFrame)
            out.push(c.dataset.stats.split(',').slice(2).join(','))
        }
        return out
    }""")
    print("geometries,textures per costume change",counts)
    assert len(set(counts[2::2]))==len(set(counts[3::2]))==1
    print("PASS stable renderer counts at fixed time and location")
    browser.close()
