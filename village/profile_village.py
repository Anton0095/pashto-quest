"""Measure the market, courtyard, a walk, lanterns and flight on a build or ZIP."""

import json, sys
from pathlib import Path
from zipfile import ZipFile
from playwright.sync_api import sync_playwright

html = (
    ZipFile(sys.argv[1]).read("Saykanda.html")
    if len(sys.argv) > 1
    else Path("Saykanda.html").read_bytes()
)
state = json.loads(Path("/tmp/market-normal.json").read_text())
state["avatar"]["created"] = True
with sync_playwright() as w:
    b = w.chromium.launch(
        executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"],
    )
    print(b.version)
    for name, x, z in ([("garden",18.5,14.6)] if "--garden" in sys.argv else [("court",7,-10.9),("pass",7,-11.25)] if "--pass" in sys.argv else [("school", 0, -4.62)] if "--school" in sys.argv else [
        ("market", 0, 5),
        ("court", 7, -10.9),
        ("walk", 7, -10.9),
        ("lights", 7, -10.9),
        ("flight", 7, -10.9),
    ]):
        state.update(x=x, z=z)
        state["view"]["first"] = name != "market"
        if name == "garden":
            state.update(minutes=540, garden=dict(stage=4, watered=300))
            state["view"].update(pitch=0, yaw=0)
        if name == "school":
            state.update(minutes=1020, kite="paper", mural="sunrise",
                         friends=["nayab", "sara", "omar", "afiya", "sanaa"])
            state["view"].update(pitch=-0.02, yaw=0.14)
        if name == "lights":
            state.update(
                minutes=1140,
                kite="paper",
                friends=["nayab", "sara", "omar", "afiya", "sanaa"],
            )
            state["view"]["pitch"] = -0.17
        if name == "flight":
            state.update(minutes=540, kite="star")
        for low in [False, True]:
            state["options"]["low"] = low
            page = b.new_page(viewport={"width": 820, "height": 600})
            page.add_init_script(
                "localStorage.setItem('pashto-quest:3d:prototype-1',"
                + json.dumps(json.dumps(state))
                + ")"
            )
            page.route(
                "**/Saykanda.html",
                lambda r: r.fulfill(body=html, content_type="text/html; charset=utf-8"),
            )
            page.goto("http://localhost:8173/Saykanda.html")
            page.wait_for_selector("canvas[data-view]")
            if name=="pass":
                page.keyboard.press("j")
                page.click("#passGame")
                page.wait_for_selector('canvas[data-view="pass"]')
                page.keyboard.press("e")
            if name == "flight":
                page.keyboard.press("j")
                page.click("#launchKite")
                page.wait_for_selector('canvas[data-view="kite"]')
                page.keyboard.down("a")
            if name == "walk":
                page.keyboard.down("w")
            print(
                name,
                "low" if low else "medium",
                page.evaluate("""async()=>{
   const times=[],calls=[],tris=[],canvas=document.querySelector("canvas")
   for(let i=0;i<36;i++){
    times.push(await new Promise(requestAnimationFrame))
    const [c,t]=canvas.dataset.stats.split(",").map(Number)
    if(i>5){calls.push(c);tris.push(t)}
   }
   const median=a=>a.sort((x,y)=>x-y)[14]
   const frames=times.slice(6).map((n,i)=>n-times[i+5])
   return {end:canvas.dataset.position,width:canvas.width,height:canvas.height,fps:+(30000/(times[35]-times[5])).toFixed(2),calls:median(calls),triangles:median(tris),p50:median(frames),p95:frames[28]}
   }"""),
                flush=True,
            )
            page.close()
