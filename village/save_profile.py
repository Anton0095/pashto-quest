from playwright.sync_api import sync_playwright
from zipfile import ZipFile
from pathlib import Path
import sys, json, gzip, base64
key="pashto-quest:3d:prototype-1"
with sync_playwright() as w:
    b=w.chromium.launch(executable_path="/usr/bin/chromium",args=["--no-sandbox","--enable-unsafe-swiftshader"])
    for path in sys.argv[1:]:
        html=ZipFile(path).read("Saykanda.html")
        page=b.new_page(viewport={"width":800,"height":600})
        url="http://localhost:8173/Saykanda.html"
        page.route(url,lambda r:r.fulfill(body=html,content_type="text/html; charset=utf-8"))
        state=json.loads(Path("/tmp/week-14.json").read_text())["state"]
        state["avatar"]["created"]=True
        state["options"]["low"]=True
        page.goto("http://localhost:8173/")
        page.evaluate("([k,s])=>localStorage.setItem(k,JSON.stringify(s))",[key,state])
        page.goto(url)
        page.wait_for_selector("canvas[data-view]")
        result=page.evaluate("""async key=>{
          const wait=ms=>new Promise(r=>setTimeout(r,ms))
          const changed=[],repeat=[]
          for(let i=0;i<10;i++){
            await wait(300)
            document.querySelector('#journal').click()
            const btn=document.querySelector('#save')
            let t=performance.now()
            btn.click()
            changed.push(performance.now()-t)
            if(btn.textContent!=='Saved') throw new Error(document.querySelector('dialog').innerText)
            t=performance.now()
            btn.click()
            repeat.push(performance.now()-t)
            document.querySelector('#close').click()
          }
          const median=a=>{a.sort((a,b)=>a-b);return (a[4]+a[5])/2}
          return {characters:localStorage.getItem(key).length,backup:localStorage.getItem(key+':previous').length,changed:median(changed),repeat:median(repeat)}
        }""",key)
        print(b.version,path,result)
        backup=page.evaluate("k=>localStorage.getItem(k+':previous')",key)
        assert backup.startswith("gzip1:")
        recovered=json.loads(gzip.decompress(base64.b64decode(backup[6:])))
        assert recovered["education"]==state["education"]
        page.evaluate("k=>localStorage.setItem(k,'damaged')",key)
        page.reload()
        page.wait_for_selector("dialog output", state="attached")
        page.once("dialog",lambda dialog:dialog.accept())
        page.locator("dialog button").nth(1).click()
        page.wait_for_selector("canvas[data-view]")
        assert page.evaluate("k=>JSON.parse(localStorage.getItem(k)).education",key)==state["education"]
        print("PASS independent gzip decode and Stage 14 recovery after damage")
        page.close()
    b.close()
