"""Check the WebGL sky colour during a clear-to-rain transition."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

state = json.loads(Path("/tmp/week-14.json").read_text())["state"]
state["avatar"]["created"] = True
state["options"]["low"] = False
state.update(minutes=714, x=-5, z=2.5)
state["view"].update(first=False, pitch=0, yaw=0)

with sync_playwright() as api:
    browser = api.chromium.launch(executable_path="/usr/bin/chromium",
                                  args=["--no-sandbox", "--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 820, "height": 600})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script("""
        localStorage.setItem("pashto-quest:3d:prototype-1", %s);
        window.realFrame = requestAnimationFrame.bind(window);
        window.steps = 0;
        let time = 100;
        window.sky = [];
        window.requestAnimationFrame = cb => realFrame(() => {
            if (steps) {
                steps--;
                time += 75;
            }
            cb(time);
        });
        const proto = WebGL2RenderingContext.prototype, clear = proto.clearColor;
        proto.clearColor = function(r,g,b,a) {
            if (this.canvas.id === "world" && b > r && g > r) sky.push(g);
            return clear.call(this,r,g,b,a);
        };
    """ % json.dumps(json.dumps(state)))
    page.goto("http://127.0.0.1:8174/")
    page.wait_for_selector("#world[data-view]")
    for name, steps in [("clear", 0), ("noon", 41), ("rain", 40)]:
        page.evaluate("n => window.steps=n", steps)
        page.evaluate("async () => { while (steps) await new Promise(realFrame) }")
        page.screenshot(path=f"/tmp/{name}47.jpg", quality=92)
        print(name, page.inner_text("#clock"), page.evaluate("sky.at(-1)"))
    sky = page.evaluate("sky")
    assert not errors, errors
    assert len(sky) >= 75 and sky[0] - sky[-1] > 0.12
    assert all(0 <= a-b < 0.005 for a,b in zip(sky, sky[1:]))
    print("PASS gradual sky transition across noon")
    browser.close()
