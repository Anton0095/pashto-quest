"""Real browser controls from a post-invitation fixture. Change position between stations only."""

import subprocess, json
from pathlib import Path
from playwright.sync_api import sync_playwright

subprocess.run(["node", "course.test.mjs", "fixture"], check=True)
state = json.loads(Path("/tmp/circle.json").read_text())
state["avatar"]["created"] = True
state["options"]["low"] = True
key = "pashto-quest:3d:prototype-1"
with sync_playwright() as w:
    b = w.chromium.launch(
        executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"],
    )
    context = b.new_context(viewport={"width": 950, "height": 705})
    errors = []

    def enter(x, z):
        global page
        state.update(x=x, z=z)
        page = context.new_page()
        page.on("pageerror", lambda e: (print(e), errors.append(str(e))))
        page.set_default_timeout(30000)
        page.add_init_script(
            "if(!sessionStorage.seeded){localStorage.setItem("
            + json.dumps(key)
            + ","
            + json.dumps(json.dumps(state))
            + ');sessionStorage.seeded="1"}'
        )
        page.goto("http://localhost:8173/Saykanda.html")
        page.wait_for_selector("canvas[data-view]")
        page.keyboard.press("e")
        page.click("#launch")

    def current():
        return page.evaluate("key=>JSON.parse(localStorage.getItem(key))", key)

    def leave():
        global state
        state = current()
        assert not errors
        page.close()

    def answer(ps, en):
        if page.locator("#bank").count():
            for word in ps.translate(str.maketrans("", "", ".!؟،")).split():
                page.locator("#bank button:enabled").filter(has_text="").evaluate_all(
                    "(buttons,text)=>buttons.find(b=>b.textContent===text).click()",
                    word,
                )
            page.click("#check")
        else:
            page.locator("#response button").evaluate_all(
                "(buttons,labels)=>buttons.find(b=>labels.includes(b.textContent)).click()",
                [ps, en],
            )
        assert "Correct" in page.inner_text("h2"), page.inner_text("dialog")

    words = {}
    for loc, x, z in [
        ("school", 0, 2),
        ("residential", -7, 9),
        ("business", 7, 0),
        ("nature", 17, 1),
    ]:
        enter(x, z)
        items = []
        while page.locator("#learn").count():
            ps = page.inner_text("dialog bdi")
            en = page.locator("dialog p").first.inner_text()
            words[ps] = en
            items.append((ps, en))
            if len(items) == 1 and loc == "school":
                page.reload()
                page.wait_for_selector("canvas[data-view]")
                page.keyboard.press("e")
                assert page.inner_text("dialog bdi") == ps
            page.click("#learn")
        for idx, (ps, en) in enumerate(items):
            if loc == "school" and idx == 0:
                page.locator("#response button").evaluate_all(
                    "(buttons,en)=>buttons.find(b=>b.textContent!==en).click()", en
                )
                page.click("#advance")
            if loc == "school" and page.locator("#bank").count():
                page.screenshot(path="/tmp/tiles.jpg")
            answer(ps, en)
            if idx + 1 < len(items):
                page.click("#advance")
        leave()
        assert state["education"]["complete"]["1-" + loc]
        print(loc, len(items))
    enter(-14, 1)
    snapshot = current()["education"]["activeChallenge"]["questions"]
    for idx, q in enumerate(snapshot):
        if idx == 3:
            page.reload()
            page.wait_for_selector("canvas[data-view]")
            page.keyboard.press("e")
            assert current()["education"]["activeChallenge"]["questions"] == snapshot
            assert current()["education"]["activeChallenge"]["index"] == idx
        c = q.get("generated")
        if c:
            ps, en = c["ps"], c["en"]
        elif q["direction"] == "ps-en":
            ps = page.inner_text("dialog bdi")
            en = words[ps]
        else:
            en = page.inner_text(".target")
            ps = next(t for t in q["choiceOrder"] if words.get(t) == en)
        answer(ps, en)
        if idx + 1 < len(snapshot):
            page.click("#advance")
    print(page.inner_text("#result"))
    assert current()["education"]["challenges"]["1"]["passed"]
    page.screenshot(path="/tmp/unlock28.jpg")
    page.click("#findBilal")
    page.wait_for_function("document.querySelector('#destination').textContent.includes('Bilal')")
    print("PASS challenge offers route to Bilal")
    page.keyboard.press("j")
    page.wait_for_selector("[data-pin=school]")
    assert "STAGE 2" in page.inner_text("dialog")
    page.screenshot(path="/tmp/stage2.jpg")
    print(
        "PASS browser workshops, retry, reload, challenge and next-stage unlock", errors
    )
    assert not errors
