"""Force an autosave deadline to land immediately after a menu commit."""
import json
import sys
from pathlib import Path
from zipfile import ZipFile
from playwright.sync_api import sync_playwright

state = json.loads(Path("/tmp/week-14.json").read_text())["state"]
state["avatar"]["created"] = True
state["options"]["low"] = True
key = "pashto-quest:3d:prototype-1"
with sync_playwright() as w:
    b = w.chromium.launch(executable_path="/usr/bin/chromium",
                          args=["--no-sandbox", "--enable-unsafe-swiftshader"])
    for i, path in enumerate(sys.argv[1:]):
        page = b.new_page(viewport={"width": 800, "height": 600})
        html = ZipFile(path).read("Saykanda.html")
        page.route("**/Saykanda.html", lambda r: r.fulfill(body=html,content_type="text/html; charset=utf-8"))
        page.add_init_script("""localStorage.setItem('%s',%s)
            const set=window.setInterval,clear=window.clearInterval
            window.timers=new Map()
            let id=-1
            window.setInterval=(fn,ms,...a)=>{
                if(ms!==8000)return set(fn,ms,...a)
                timers.set(--id,fn)
                return id
            }
            window.clearInterval=n=>{if(!timers.delete(n))clear(n)}
        """ % (key,json.dumps(json.dumps(state))))
        page.goto("http://localhost:8173/Saykanda.html")
        page.wait_for_selector("canvas[data-view]")
        page.click("#journal")
        result=page.evaluate("""async key=>{
            const [old]=timers.keys()
            const before=localStorage.getItem(key)
            timers.get(old)()
            if(localStorage.getItem(key)!==before)throw Error("saved over menu")
            const dialog=document.querySelector("dialog")
            const closed=new Promise(r=>dialog.addEventListener("close",r,{once:true}))
            document.querySelector("#wait").click()
            await closed
            const saved=localStorage.getItem(key)
            if(saved===before)throw Error("missed menu save")
            const due=timers.has(old)
            const start=performance.now()
            timers.get(old)?.()
            const duration=performance.now()-start
            await new Promise(r=>setTimeout(r,700))
            const [next]=timers.values()
            next()
            if(localStorage.getItem(key)===saved)throw Error("missed next save")
            return [due,duration,timers.size]
        }""",key)
        print(path,"prior deadline active, callback ms, timer count",result)
        assert result[0]==(i==0) and result[2]==1
        page.close()
    b.close()
