"""Exercise both packaged clients against one local save without a migration."""

from pathlib import Path
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
from sys import argv
import json

key = "pashto-quest:3d:prototype-1"
friends = "--friends" in argv
fixture = "/tmp/club.json" if friends else "/tmp/market-normal.json"
state = json.loads(Path(fixture).read_text())
state["avatar"]["created"] = True
state["options"]["low"] = True
if "--story" in argv:
    state["story"] = "apple"
if "--notes" in argv:
    state["notes"] = ["duck", "fish"]
if "--hosted" in argv:
    state["circle"]="hosted"
    if "--bound" in argv: state["lakePage"]="bound"
    state["decor"]={"picture":"left","rug":"indigo"}
    state["quest"].update(lamp=True,placed=True)
state.update(x=-10.4, z=1.45)
url = "http://localhost:8173/Saykanda.html"
with sync_playwright() as w:
    b = w.chromium.launch(
        executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"],
    )
    page = b.new_page()
    page.goto("http://localhost:8173/")
    page.evaluate(
        "([key,s])=>localStorage.setItem(key,JSON.stringify(s))", [key, state]
    )

    def current():
        return page.evaluate("key=>JSON.parse(localStorage.getItem(key))", key)

    def boot(path):
        with ZipFile(path) as package:
            html = package.read("Saykanda.html")
        page.unroute(url)
        page.route(
            url,
            lambda route: route.fulfill(
                body=html, content_type="text/html; charset=utf-8"
            ),
        )
        page.goto(url)
        page.wait_for_selector("canvas[data-view]")

    boot(argv[1])
    page.keyboard.press("e")
    page.click("#collect")
    record = current()
    assert len(record["errand"]["order"]) == 2
    boot(argv[2])
    page.keyboard.press("j")
    page.click("#toggleOrder")
    assert current()["errand"]["paused"]
    assert current()["errand"]["order"] == record["errand"]["order"]
    assert current()["education"] == record["education"]
    if "--hosted" in argv:
        assert current()["circle"]==record["circle"]=="hosted"
        assert current()["decor"]==record["decor"]==state["decor"]
        assert current().get("lakePage")==record.get("lakePage")==state.get("lakePage")
        page.keyboard.press("Escape")
        page.keyboard.press("j")
        page.wait_for_selector("#trackSchool" if "--bound" in argv else "#trackPage")
        print("PASS existing Story keeper, decoration and new route availability")
    if "--story" in argv:
        assert current()["story"] == record["story"] == "apple"
        assert "trackStory" not in current()
        print("PASS active story preserved, tracking off by default")
    if "--notes" in argv:
        assert current()["notes"] == record["notes"] == state["notes"]
        print("PASS two field notes preserved across the upgrade")
    if friends:
        assert current()["friends"] == record["friends"] == state["friends"]
        assert current()["kite"] == record["kite"] == state["kite"]
        assert "mural" not in current()
        print("PASS five friendships and paper kite preserved across the upgrade")
    print(
        "PASS new client loaded order written by previous ZIP and paused without changing learning records"
    )
