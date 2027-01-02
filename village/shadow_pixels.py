"""Check matched camera frames in two packaged builds against a shadows-off control."""
import json
import sys
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile

from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

before, after = [ZipFile(path).read("Saykanda.html") for path in sys.argv[1:]]
state = json.loads(Path("/tmp/week-14.json").read_text())["state"]
state["avatar"]["created"] = True
state["options"]["low"] = False
url = "http://localhost:8173/Saykanda.html"
with sync_playwright() as api:
    browser = api.chromium.launch(executable_path="/usr/bin/chromium",
                                  args=["--no-sandbox", "--enable-unsafe-swiftshader"])
    errors = []

    def capture(html, shadows="on"):
        page = browser.new_page(viewport={"width": 820, "height": 600})
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if
                m.type == "error" or "GL_INVALID" in m.text else None)
        page.route(url, lambda r: r.fulfill(body=html, content_type="text/html; charset=utf-8"))
        page.add_init_script("""
            localStorage.setItem('pashto-quest:3d:prototype-1', %s);
            localStorage.setItem('pashto-quest:3d:sun-shadows', '%s');
            const raf = requestAnimationFrame.bind(window);
            window.requestAnimationFrame = cb => raf(() => cb(100));
        """ % (json.dumps(json.dumps(state)), shadows))
        page.goto(url)
        page.wait_for_selector("canvas[data-view]")
        page.evaluate("""async () => {
            document.body.classList.add("quiet");
            for(let i=0;i<4;i++) await new Promise(requestAnimationFrame);
        }""")
        png = page.screenshot()
        page.close()
        assert not errors, errors
        return png

    failures = []
    for name, x, z, minutes, yaw, first in [
        ("market", -5, 2.5, 540, 0, False),
        ("rain", 7, 2.5, 730, 0.8, False),
        ("house", -7, 9, 960, 0, True),
        ("evening", -10, 2.5, 1060, 1.57, True),
    ]:
        state.update(x=x, z=z, minutes=minutes)
        state["view"].update(first=first, pitch=0.1, yaw=yaw)
        old, new, unlit = capture(before), capture(after), capture(after, "off")
        Path(f"/tmp/{name}-shadows.png").write_bytes(new)
        a, b, control = (Image.open(BytesIO(s)).convert("RGB") for s in (old, new, unlit))
        diff = ImageChops.difference(a, b)
        def changed(difference):
            return sum(n for n, rgb in difference.getcolors(820 * 600) if any(rgb))

        affected = changed(ImageChops.difference(b, control))
        print(name, "shadow-sensitive pixels", affected, "changed from baseline",
              changed(diff), "RGB difference", diff.getextrema())
        # Removing the division by an interpolated constant can change the
        # final 8-bit rounding. Allow one level on at most 0.05% of pixels.
        if affected <= 100 or changed(diff) > 246 or any(hi > 1 for _, hi in diff.getextrema()):
            failures.append(name)
        if name == "market":
            assert unlit == capture(before, "off")
            print("PASS shadows off identical")
    assert not failures, failures
    print("PASS four views within one channel level on at most 0.05% of pixels")
    browser.close()
