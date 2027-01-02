"""Run after node course.test.mjs skip weekly. Resume frozen weekly assessments."""

import json
import sys
from pathlib import Path
from collections import Counter
from playwright.sync_api import sync_playwright
from save_fixture import stored

key = "pashto-quest:3d:prototype-1"
with sync_playwright() as w:
    b = w.chromium.launch(
        executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"],
    )
    for day in (7, 14):
        sample = json.loads(Path(f"/tmp/week-{day}.json").read_text())
        state = sample["state"]
        state.update(x=-14, z=1)
        state["avatar"]["created"] = True
        state["options"]["low"] = True
        page = b.new_page(viewport={"width": 930, "height": 700})
        interrupt = day == 14 and "--interrupt" in sys.argv
        tested = set()
        if interrupt:
            page.add_init_script("""
                window.pad = {index:1, connected:true, axes:[0,0,0,0],
                    buttons:Array.from({length:16},()=>({pressed:false}))};
                navigator.getGamepads = () => [null, pad];
            """)

        def frames():
            page.evaluate("""() => new Promise(resolve => {
                let n = 6;
                requestAnimationFrame(function frame() {
                    if (--n) requestAnimationFrame(frame);
                    else resolve(true);
                });
            })""")

        errors = []
        page.on("pageerror", lambda e: (print(e), errors.append(str(e))))
        page.goto("http://localhost:8173/")
        page.evaluate(
            "([k,s])=>localStorage.setItem(k,JSON.stringify(s))", [key, state]
        )
        page.goto("http://localhost:8173/Saykanda.html")

        def current():
            return stored(page,key)["education"]

        questions = state["education"]["activeChallenge"]["questions"]
        print(day, Counter(q["answerFormat"] for q in questions))
        for i, (q, value) in enumerate(zip(questions, sample["answers"], strict=True)):
            if i in [0, 12]:
                if i:
                    page.reload()
                page.wait_for_selector("canvas[data-view]")
                page.keyboard.press("e")
                a = current()["activeChallenge"]
                assert a["questions"] == questions and a["index"] == i
            else:
                page.click("#advance")
            if q["answerFormat"] == "build":
                for word in value.translate(str.maketrans("", "", "؟,.!،")).split():
                    page.locator("#bank button:enabled").evaluate_all(
                        "(buttons,w)=>buttons.find(b=>b.textContent===w).click()", word
                    )
                    if interrupt and "graphics" not in tested:
                        draft = page.inner_text("#assembled")
                        assert draft
                        page.focus("#check")
                        before = current()
                        page.evaluate("""() => {
                            window.loss = document.querySelector("#world")
                                .getContext("webgl2").getExtension("WEBGL_lose_context");
                            loss.loseContext();
                        }""")
                        page.wait_for_selector("#graphicsPause")
                        page.evaluate("pad.buttons[0].pressed=true")
                        frames()
                        page.evaluate("loss.restoreContext()")
                        page.wait_for_selector("#graphicsPause", state="detached")
                        frames()
                        assert page.inner_text("#assembled") == draft
                        assert page.evaluate("document.activeElement.id") == "check"
                        assert current() == before
                        page.screenshot(path="/tmp/draft40.png")
                        page.evaluate("pad.buttons[0].pressed=false")
                        frames()
                        tested.add("graphics")
                        print("PASS draft, focus and assessment state after graphics loss")
                page.click("#check")
            elif q["answerFormat"] == "type":
                page.fill("#response input", value)
                page.keyboard.press("Enter")
            elif interrupt and "blur" not in tested:
                page.locator("#response button").evaluate_all(
                    "(buttons,v)=>buttons.find(b=>b.textContent===v).focus()", value
                )
                before = current()
                page.evaluate("window.dispatchEvent(new Event('blur'))")
                page.evaluate("pad.buttons[0].pressed=true")
                frames()
                page.evaluate("window.dispatchEvent(new Event('focus'))")
                frames()
                assert page.is_visible("#response") and current() == before
                page.evaluate("pad.buttons[0].pressed=false")
                frames()
                page.evaluate("pad.connected=false")
                frames()
                page.evaluate("pad.buttons[0].pressed=true; pad.connected=true")
                frames()
                assert page.is_visible("#response") and current() == before
                page.evaluate("pad.buttons[0].pressed=false")
                frames()
                page.evaluate("pad.buttons[0].pressed=true")
                page.wait_for_selector("#advance")
                page.evaluate("pad.buttons[0].pressed=false")
                frames()
                assert current()["activeChallenge"]["index"] == i + 1
                tested.add("blur")
                print("PASS blur, reconnect, held confirm blocked, fresh confirm once")
            else:
                page.locator("#response button").evaluate_all(
                    "(buttons,v)=>buttons.find(b=>b.textContent===v).click()", value
                )
            assert "Correct" in page.inner_text("h2"), (i, page.inner_text("dialog"))
        if interrupt:
            assert tested == {"graphics", "blur"}
        print(page.inner_text("#result"))
        assert current()["challenges"][str(day)]["passed"]
        page.screenshot(path=f"/tmp/week{day}.jpg")
        page.click("#close")
        page.reload()
        page.wait_for_selector("canvas[data-view]")
        page.keyboard.press("j")
        assert ("STAGE 8" if day == 7 else "All 14 stages complete") in page.inner_text(
            "dialog"
        )
        assert not errors
        page.close()
        print("PASS week", day // 7)
