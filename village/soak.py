"""Stage 14 street traversal. Run node course.test.mjs weekly first."""
import json
import statistics
import sys
from pathlib import Path
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
from save_fixture import stored

key = "pashto-quest:3d:prototype-1"
state = json.loads(Path("/tmp/week-14.json").read_text())["state"]
state.update(x=-10, z=2.5, minutes=540)
state["avatar"]["created"] = True
state["options"]["low"] = True
state["view"]["yaw"] = 0
url = "http://localhost:8173/Saykanda.html"
with sync_playwright() as w:
    browser = w.chromium.launch(executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"])
    print(browser.version, sys.argv[1])
    page = browser.new_page(viewport={"width": 820, "height": 600})
    html = ZipFile(sys.argv[1]).read("Saykanda.html")
    page.route(url, lambda r: r.fulfill(body=html, content_type="text/html; charset=utf-8"))
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script("""localStorage.setItem('%s', %s);
        window.saves=[];
        window.writes=[];
        const write=Storage.prototype.setItem;
        Storage.prototype.setItem=function(k,v){
            const t=performance.now()
            write.call(this,k,v)
            writes.push([k.endsWith(':previous')?'backup':'active',v.length,+(performance.now()-t).toFixed(2)])
        }
        const interval=window.setInterval;
        window.setInterval=(fn,ms,...args)=>interval(ms!==8000?fn:function(...a){
            const start=performance.now()
            fn.apply(this,a)
            saves.push(performance.now()-start)
        },ms,...args)""" % (key, json.dumps(json.dumps(state))))
    page.goto(url)
    page.wait_for_selector("canvas[data-view]")
    session = page.context.new_cdp_session(page)
    page.evaluate("""()=>{
        const c=document.querySelector('canvas[data-view]')
        let last, direction='', turns=0
        const send=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code}))
        window.frames=[]
        function tick(t){
            if(last) frames.push(t-last)
            last=t
            const x=parseFloat(c.dataset.position)
            const next=x>=7?'KeyA':x<=-10?'KeyD':direction
            if(next!==direction){
                if(direction) send('keyup',direction)
                send('keydown',next)
                direction=next
                window.turns=++turns
            }
            requestAnimationFrame(tick)
        }
        requestAnimationFrame(tick)
    }""")
    for i in range(4):
        page.wait_for_timeout(18000)
        session.send("HeapProfiler.collectGarbage")
        heap = session.send("Runtime.getHeapUsage")
        dom = session.send("Memory.getDOMCounters")
        stats = page.eval_on_selector("canvas", "c=>[turns, saves.length,c.dataset.stats]")
        print("sample", i+1, "heap MiB", round(heap["usedSize"]/2**20,2),
              "nodes", dom["nodes"], "listeners", dom["jsEventListeners"],
              "legs started, autosaves, calls/triangles/geometries/textures", stats)
    print("slot, characters, ms", page.evaluate("writes"))
    frames, saves, turns = page.evaluate("()=>[frames,saves,turns]")
    print("fps", round(1000/statistics.mean(frames),1), "p95 ms",
          round(statistics.quantiles(frames,n=100)[94],1), "autosave ms",
          [round(n,1) for n in saves], "median", round(statistics.median(saves),1))
    assert not errors and turns >= 6 and len(saves) >= 8, errors
    assert stored(page,key)["education"]==state["education"]
    print("PASS repeated street traversals and autosaves with unchanged learning history")
    browser.close()
