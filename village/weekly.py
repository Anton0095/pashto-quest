"""Run after node course.test.mjs skip weekly. Resume frozen weekly assessments."""

import json
from pathlib import Path
from collections import Counter
from playwright.sync_api import sync_playwright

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
        errors = []
        page.on("pageerror", lambda e: (print(e), errors.append(str(e))))
        page.goto("http://localhost:8173/")
        page.evaluate(
            "([k,s])=>localStorage.setItem(k,JSON.stringify(s))", [key, state]
        )
        page.goto("http://localhost:8173/Saykanda.html")

        def current():
            return page.evaluate(
                "key=>JSON.parse(localStorage.getItem(key)).education", key
            )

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
                page.click("#check")
            elif q["answerFormat"] == "type":
                page.fill("#response input", value)
                page.keyboard.press("Enter")
            else:
                page.locator("#response button").evaluate_all(
                    "(buttons,v)=>buttons.find(b=>b.textContent===v).click()", value
                )
            assert "Correct" in page.inner_text("h2"), (i, page.inner_text("dialog"))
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
