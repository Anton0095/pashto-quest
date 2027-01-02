"""Compare the actual shadow draws before and after indoor context loss."""
import json
from pathlib import Path
from sys import argv
from zipfile import ZipFile

from playwright.sync_api import sync_playwright

state = json.loads(Path("/tmp/week-14.json").read_text())["state"]
state["avatar"]["created"] = True
state["options"]["low"] = False
state.update(minutes=540, x=-7, z=9)
state["view"].update(first=True, pitch=0, yaw=0)
url = "http://localhost:8173/Saykanda.html"
with sync_playwright() as api:
    browser = api.chromium.launch(executable_path="/usr/bin/chromium",
                                  args=["--no-sandbox", "--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 820, "height": 600})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if
            m.type == "error" or "GL_INVALID" in m.text else None)
    html = ZipFile(argv[1]).read("Saykanda.html")
    page.route(url, lambda r: r.fulfill(body=html, content_type="text/html; charset=utf-8"))
    page.add_init_script("""
        localStorage.setItem("pashto-quest:3d:prototype-1", %s);
        const raf = requestAnimationFrame.bind(window);
        window.requestAnimationFrame = cb => raf(() => cb(100));
        window.maps = [];
        const proto = WebGL2RenderingContext.prototype;
        const viewport = proto.viewport;
        let atlas = false;
        proto.viewport = function(x,y,w,h) {
            atlas = w === 1024 && h === 1024;
            if (atlas) maps.push([]);
            return viewport.call(this,x,y,w,h);
        };
        for (const name of ["drawElements","drawArrays"]) {
            const draw = proto[name];
            proto[name] = function(...args) {
                if (atlas) maps.at(-1).push(args[name === "drawElements" ? 1 : 2]);
                return draw.apply(this,args);
            };
        }
    """ % json.dumps(json.dumps(state)))
    page.goto(url)
    page.wait_for_selector('#world[data-enclosed="true"]')
    page.evaluate("""()=>{
        window.loss = document.querySelector('#world').getContext('webgl2')
            .getExtension('WEBGL_lose_context');
        loss.loseContext();
    }""")
    page.wait_for_selector("#graphicsPause")
    page.wait_for_timeout(300)
    page.evaluate("loss.restoreContext()")
    page.wait_for_selector("#graphicsPause", state="detached")
    page.wait_for_selector('#world[data-enclosed="true"]')
    maps = page.evaluate("maps")
    print("Indoor shadow draws and triangles", [(len(m), sum(m)//3) for m in maps])
    assert not errors, errors
    assert len(maps) == 2 and len(maps[0]) > 10
    assert maps[0] == maps[1]
    print("PASS identical shadow draw counts and sizes after indoor context recovery")
    browser.close()
