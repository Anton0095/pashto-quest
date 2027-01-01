"""Play from empty storage with the on-screen directions as the only steering input."""
from sys import argv
from zipfile import ZipFile
from playwright.sync_api import sync_playwright

with sync_playwright() as w:
    b = w.chromium.launch(executable_path="/usr/bin/chromium",
                          args=["--no-sandbox","--enable-unsafe-swiftshader"])
    page = b.new_page(viewport={"width":920,"height":680})
    page.set_default_timeout(25000)
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.add_init_script("""let t=0
        const raf=requestAnimationFrame.bind(window)
        window.requestAnimationFrame=fn=>raf(()=>fn(t+=45))
        window.pad={connected:true,axes:[0,0,0,0],
        buttons:Array.from({length:17},()=>({pressed:false}))};
        navigator.getGamepads=()=>[null,pad]""")
    url="http://localhost:8173/Saykanda.html"
    if len(argv)>1:
        with ZipFile(argv[1]) as package:
            html=package.read("Saykanda.html")
        page.route(url,lambda r:r.fulfill(body=html,content_type="text/html; charset=utf-8"))
        print("Testing",argv[1])
    page.goto(url)
    click,key=page.click,page.keyboard.press

    def snap(name):
        page.screenshot(path=f"/tmp/{name}33.jpg",quality=93)

    def expect(name):
        page.wait_for_function("n=>document.querySelector('#destination').innerText.includes(n)",arg=name)

    def go(name,photo=None,use=True):
        expect(name)
        if photo:
            snap(photo)
            key("j")
            assert page.is_visible("#welcomeGoals") or current()["education"]["challenges"]["1"]["passed"]
            snap(photo+"Journal")
            click("#map")
            assert name in page.inner_text("#trackedMap")
            assert page.locator("#targetRing").count()==1
            assert page.locator("#storyRoute").count()==1
            snap(photo+"Map")
            click("#close")
        result=page.evaluate("""async ()=>{
            const dial=document.querySelector('#dial')
            let i=0
            while(!dial.hidden && i++<900){
                const a=parseFloat(dial.style.transform.slice(7))*Math.PI/180
                pad.axes=[Math.sin(a),-Math.cos(a),0,0]
                await new Promise(requestAnimationFrame)
            }
            pad.axes=[0,0,0,0]
            return [i,document.querySelector("canvas").dataset.position,document.querySelector("#storyCompass").innerText]
        }""")
        print(result)
        assert result[0]<=900 and "Nearby" in result[2],result
        if use: key("e")

    def current():
        return page.evaluate("JSON.parse(localStorage.getItem('pashto-quest:3d:prototype-1'))")
    assert current() is None or not current()["avatar"]["created"]
    click("#arrive")
    click("#settings")
    click("#low")
    click("#steady")
    click("#close")
    go("Ms Hameed","start")
    click("#begin")
    click("#study")
    click('button:text-is("door")')
    click("#retry")
    click('button:text-is("book")')
    click("#next")
    click("#close")
    page.reload()
    expect("Ms Hameed")
    key("e")
    click("#study")
    page.get_by_role('button',name='new',exact=True).click()
    click("#next")
    click("#close")
    go("School shelf","shelf")
    click("#old")
    click("#take")
    click("#close")
    go("Bilal","bilal")
    click("#deliver")
    click("#close")
    go("Deena")
    click("#buy")
    click("#close")
    go("Your home","lamp")
    click("#left")
    page.wait_for_selector("dialog",state="hidden")
    go("Muhammad Jan")
    click("#read")
    click("#bye")
    click("#welcome")
    click("#close")
    go("Medina")
    click("#invite")
    snap("invite")
    click("#close")
    go("Ms Hameed","stage")
    click("#launch")
    page.wait_for_selector("#learn")
    snap("lesson")
    click("#close")
    page.reload()
    expect("Ms Hameed")
    key("e")
    page.wait_for_selector("#learn")
    assert not errors,errors
    print("PASS fresh arrival, wrong answers, reloads, invitation and Stage 1 resumption")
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

    def workshop(loc,stage):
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
            click("#learn")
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

        assert current()["education"]["complete"][str(stage)+"-"+loc]
        print("PASS",stage,loc,len(items))
        click("#close")
    for loc,name in [("school","Ms Hameed"),("residential","Your home"),("business","Deena"),("nature","Medina")]:
        if loc!="school":
            go(name)
            click("#launch")
        workshop(loc,1)
    go("Muhammad Jan")
    click("#launch")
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

    snap("passed")
    education=current()["education"]
    click("#findBilal")
    go("Bilal")
    click("#sign")
    click("#close")
    go("Your home")
    click("#host")
    page.wait_for_function("document.querySelector('footer').innerText.includes('Medina')")
    key("e")
    click("#openBook")
    click("#close")
    key("e")
    click("#decorate")
    page.select_option("#picture","left")
    page.select_option("#rug","indigo")
    click("#arrange")
    assert current()["decor"]=={"picture":"left","rug":"indigo"}
    snap("home")
    key("j")
    click("#trackPage")
    go("Bilal")
    click("#pageHouse")
    click("#close")
    page.reload()
    go("Medina")
    click("#pageDoor")
    click("#close")
    key("j")
    click("#trackSchool")
    go("School",use=False)
    key("j")
    click("#timetable")
    click("#event390")
    page.wait_for_selector("dialog",state="hidden")
    key("j")
    click("#shareStory")
    click("#showLabels")
    for word in ["kor","darwaaza"]:
        page.locator("#classWords button").filter(has_text=word).click()
    click("#gold")
    snap("shared")
    click("#close")
    page.reload()
    page.wait_for_selector("canvas[data-view]")
    p=current()
    assert p["classFrame"]=="gold" and p["lakePage"]=="bound" and p["circle"]=="hosted"
    assert p["quest"]["invited"] and p["quest"]["delivered"] and p["quest"]["placed"]
    assert p["education"]==education and p["decor"]["rug"]=="indigo"
    print("PASS single fresh save through class story, decoration, friendships and unchanged education")
    assert not errors,errors
    key("j")
    click("[data-pin=school]")
    go("Ms Hameed","nextSchool")
    click("#launch")
    workshop("school",2)
    key("j")
    click("#trackStory")
    key("j")
    click("[data-pin=residential]")
    assert not current().get("trackStory")
    go("Your home","nextHome")
    assert page.is_visible("#launch")
    snap("workshop")
    click("#regular")
    assert page.is_visible("#decorate")
    click("#close")
    key("e")
    click("#launch")
    click("#close")
    page.reload()
    expect("Your home")
    key("e")
    page.wait_for_selector("#learn")
    assert current()["visit"]["day"]==2 and current()["visit"]["place"]=="residential"
    assert not errors,errors
    print("PASS Stage 2 compass, worker switch, home lesson priority, shelf access and lesson reload")
    b.close()
