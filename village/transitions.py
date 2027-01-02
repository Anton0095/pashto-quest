"""Exercise one Stage 14 profile across travel, menu and weather transitions."""
import json
import sys
from pathlib import Path
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
from save_fixture import stored

key = "pashto-quest:3d:prototype-1"
state = json.loads(Path("/tmp/week-14.json").read_text())["state"]
state.update(x=0, z=4.5, minutes=540)
state["avatar"]["created"] = True
state["options"]["low"] = False
state["view"].update(yaw=0, pitch=.15, first=True)
url = "http://localhost:8173/Saykanda.html"
with sync_playwright() as w:
    browser = w.chromium.launch(executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"])
    print(browser.version, sys.argv[1])
    page = browser.new_page(viewport={"width": 760, "height": 560})
    trace = "--trace" in sys.argv
    html = Path(sys.argv[1]).read_bytes() if trace else ZipFile(sys.argv[1]).read("Saykanda.html")
    if trace:
        page.add_init_script("""window.geometryTrace={live:{},added:{},freed:{}}""")
        page.set_viewport_size({"width":380,"height":280})
    page.route(url, lambda r: r.fulfill(body=html, content_type="text/html; charset=utf-8"))
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script("""if(!localStorage.getItem('%s'))localStorage.setItem('%s', %s);
        localStorage.setItem('pashto-quest:3d:sun-shadows','off')
        window.costs=[]
        let auto=false
        const interval=window.setInterval, write=Storage.prototype.setItem
        window.setInterval=(fn,ms,...a)=>interval(ms!==8000?fn:function(...args){
            auto=true
            try {fn.apply(this,args)} finally {auto=false}
        },ms,...a)
        Storage.prototype.setItem=function(k,v){
            const start=performance.now()
            write.call(this,k,v)
            costs.push([auto,k.endsWith(':previous'),+(performance.now()-start).toFixed(1)])
        }""" % (key,key,json.dumps(json.dumps(state))))
    repeat = "--repeat" in sys.argv
    if repeat:
        # Fixed simulation steps for comparing repeated routes, not FPS.
        page.add_init_script("""const raf=window.requestAnimationFrame.bind(window)
            let t=0
            window.requestAnimationFrame=fn=>raf(()=>fn(t+=75))""")
    page.goto(url)
    page.wait_for_selector("canvas[data-view=first]")
    session = page.context.new_cdp_session(page)
    def move(code, axis, dest):
        page.evaluate("""([code,axis,dest])=>new Promise((resolve,reject)=>{
            const c=document.querySelector('canvas'), pos=()=>+c.dataset.position.split(',')[axis]
            const dir=Math.sign(dest-pos()), start=performance.now()
            const send=type=>window.dispatchEvent(new KeyboardEvent(type,{code:'Key'+code}))
            send('keydown')
            function tick(){
                if(dir*(dest-pos())<=0 || performance.now()-start>20000){
                    send('keyup')
                    if(dir*(dest-pos())>0)reject(Error(code+' blocked '+c.dataset.position))
                    else resolve()
                }else requestAnimationFrame(tick)
            }
            requestAnimationFrame(tick)
        })""",[code,axis,dest])
    def menu(*buttons):
        for button in ("journal",*buttons):
            if repeat:
                page.evaluate("id=>document.getElementById(id).click()",button)
            else:
                page.click("#"+button)
        page.wait_for_selector("dialog",state="hidden")
        page.wait_for_timeout(60 if trace else 250)
    prior = {}
    def sample():
        global prior
        if trace:
            data = page.evaluate("""()=>{
                const {live,added,freed}=geometryTrace
                const stats=document.querySelector("canvas").dataset.stats
                if(Object.keys(live).length!==Number(stats.split(",")[2]))throw Error("renderer mismatch")
                return {live,added,freed}
            }""")
            if cycle==0:
                print("resident meshes, unique geometry at setup",page.evaluate(
                    "[geometryTrace.meshes,geometryTrace.cast.length]"))
            live = data["live"]
            sizes = {}
            for entry in live.values():
                group = entry["group"]
                sizes[group] = sizes.get(group,0)+1
            print("loop",cycle+1,"attribute bytes",sum(e["bytes"] for e in live.values()),
                  "live",len(live),"changes",{g:sizes.get(g,0)-prior.get(g,0)
                  for g in sorted(set(prior)|set(sizes)) if prior.get(g)!=sizes.get(g)})
            prior=sizes
            if cycle+1==int(sys.argv[2]):
                print("allocated",data["added"],"disposed",data["freed"])
        session.send("HeapProfiler.collectGarbage")
        print("MiB",round(session.send("Runtime.getHeapUsage")["usedSize"]/2**20,2),
              session.send("Memory.getDOMCounters"),
              page.eval_on_selector("canvas","c=>[c.dataset.position,c.dataset.stats]"))
    for cycle in range(int(sys.argv[2])):
        move("W",1,-5)
        page.wait_for_selector("canvas[data-enclosed=true]",timeout=3000)
        menu("timetable","event720")
        print("inside",page.inner_text("#clock"))
        if cycle==0:
            assert "Rain" in page.inner_text("#clock")
            page.screenshot(path="/tmp/school38.png")
        move("S",1,4.3)
        page.wait_for_selector("canvas[data-enclosed=false]")
        if cycle==0: page.screenshot(path="/tmp/rain38.png")
        move("A",0,-1.8)
        page.keyboard.press("r")
        move("W",1,2.7)
        move("A",0,-7)
        menu("map","close")
        assert page.evaluate("k=>JSON.parse(localStorage.getItem(k)).riding",key)
        move("D",0,-.27)
        page.keyboard.press("r")
        menu("outfit","turn","hat","arrive")
        menu("timetable","event960")
        print("outside",page.inner_text("#clock"))
        if cycle==0: assert "Clear" in page.inner_text("#clock")
        menu("dictionary","more","close")
        sample()
        if cycle==9: page.screenshot(path="/tmp/winter38.png")
        assert not errors, errors
    print("writes [auto, backup, ms]",page.evaluate("costs"))
    saved=stored(page,key)
    assert saved["education"]==state["education"] and not saved["riding"]
    page.reload()
    page.wait_for_selector("canvas[data-view=first]")
    assert stored(page,key)["education"]==state["education"]
    print("PASS transitions and Stage 14 reload")
    browser.close()
