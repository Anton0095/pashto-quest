"""Follow only the visible compass from the library to the evening gathering."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

state=json.loads(Path("/tmp/market-normal.json").read_text())
state["avatar"]["created"]=True
state["options"]["low"]=True
state.update(x=-14,z=1,minutes=1170)
state["view"].update(first=False,yaw=0,pitch=.15)
key="pashto-quest:3d:prototype-1"
with sync_playwright() as w:
    b=w.chromium.launch(executable_path="/usr/bin/chromium",
        args=["--no-sandbox","--enable-unsafe-swiftshader"])
    page=b.new_page(viewport={"width":920,"height":680})
    page.set_default_timeout(30000)
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.add_init_script("""if(!sessionStorage.seeded){
        localStorage.setItem('%s',%s);sessionStorage.seeded="yes"}
        let t=0
        const raf=requestAnimationFrame.bind(window)
        window.requestAnimationFrame=fn=>raf(()=>fn(t+=45))
        window.pad={connected:true,axes:[0,0,0,0],
        buttons:Array.from({length:17},()=>({pressed:false}))};
        navigator.getGamepads=()=>[null,pad]"""%(key,json.dumps(json.dumps(state))))
    click,press=page.click,page.keyboard.press
    def saved():
        return page.evaluate("key=>JSON.parse(localStorage.getItem(key))",key)
    def snap(name):
        page.screenshot(path=f"/tmp/{name}31.jpg",quality=94)
    def expect(name):
        page.wait_for_function("n=>!document.querySelector('#storyCompass').hidden && document.querySelector('#destination').textContent.includes(n)",arg=name)
    def travel(name):
        expect(name)
        press("j")
        click("#map")
        assert name in page.inner_text("#trackedMap")
        assert page.locator("#storyRoute").count()==1
        if name=="Your home":
            snap("route")
        click("#close")
        result=page.evaluate("""async ()=>{
            const dial=document.querySelector('#dial')
            let i=0
            while(!dial.hidden && i++<650){
                const a=parseFloat(dial.style.transform.slice(7))*Math.PI/180
                pad.axes=[Math.sin(a),-Math.cos(a),0,0]
                await new Promise(requestAnimationFrame)
            }
            pad.axes=[0,0,0,0]
            return [i,document.querySelector("canvas").dataset.position,document.querySelector("#storyCompass").innerText]
        }""")
        print(result)
        assert result[0]<=650 and "Nearby" in result[2],result
    page.goto("http://localhost:8173/Saykanda.html")
    page.wait_for_selector("canvas[data-view]")
    press("j")
    snap("plan")
    click("#trackCircle")
    travel("Bilal")
    press("e")
    click("#farewell")
    assert not saved().get("circle")
    click("#sign")
    click("#close")
    page.reload()
    travel("Deena")
    assert "07:00" in page.inner_text("#bearing")
    press("j")
    click("#timetable")
    click("#event420")
    page.wait_for_selector("dialog",state="hidden")
    page.wait_for_function("document.querySelector('#bearing').textContent.includes('8 coins')")
    press("e")
    click("#buy")
    click("#close")
    expect("Your home")
    press("j")
    click("#trackCircle")
    page.wait_for_selector("#storyCompass",state="hidden")
    press("j")
    click("#trackCircle")
    travel("Your home")
    snap("welcome")
    press("e")
    click("#left")
    page.wait_for_function("document.querySelector('#bearing').textContent.includes('Today')")
    press("e")
    snap("host")
    click("#host")
    page.wait_for_function("document.querySelector('footer').innerText.includes('Medina')")
    assert 1020 <= saved()["minutes"]%1440 < 1021
    page.reload()
    page.wait_for_function("document.querySelector('footer').innerText.includes('Medina')")
    snap("guests")
    press("e")
    click("#openDoor")
    assert saved()["circle"]=="visiting"
    click("#openBook")
    snap("ending")
    click("#close")
    page.wait_for_selector("#storyCompass",state="hidden")
    press("j")
    assert "Story keeper" in page.inner_text("#circlePlan")
    assert not page.locator("#trackCircle").count()
    assert saved()["circle"]=="hosted" and saved()["education"]==state["education"]
    assert not errors,errors
    print("PASS circle route, closed stall, pause, reload, hosting, retries and learning isolation")
    click("#trackPage")
    travel("Bilal")
    press("e")
    snap("sketch")
    click("#pageDoor")
    assert not saved().get("lakePage") and "roof" in page.inner_text("#pageHint")
    click("#pageHouse")
    assert saved()["lakePage"]=="sketch"
    click("#close")
    page.reload()
    travel("Medina")
    press("e")
    snap("caption")
    click("#pageHouse")
    assert saved()["lakePage"]=="sketch" and "guest" in page.inner_text("#pageHint")
    click("#pageDoor")
    assert saved()["lakePage"]=="bound"
    snap("bound")
    click("#lakeBook")
    assert "windows were full of stars" in page.inner_text("dialog")
    snap("illustration")
    click("#close")
    press("e")
    assert "Story keeper" in page.inner_text("dialog")
    click("#close")
    page.reload()
    page.wait_for_selector("canvas[data-view]")
    press("j")
    assert not page.locator("#trackPage").count()
    click("#lakeBook")
    assert page.locator(".lakePage").count()==1
    click("#close")
    press("j")
    click("#trackSchool")
    travel("School")
    press("j")
    click("#timetable")
    click("#event390")
    page.wait_for_selector("dialog",state="hidden")
    press("j")
    click("#shareStory")
    assert "second village" in page.inner_text("dialog")
    click("#close")
    print("PASS follow class route from lake to school and start morning story")
    home=saved()
    home.update(x=-7,z=10)
    page.goto("http://localhost:8173/")
    page.evaluate("([key,s])=>localStorage.setItem(key,JSON.stringify(s))",[key,home])
    page.goto("http://localhost:8173/Saykanda.html")
    page.wait_for_selector("canvas[data-view]")
    press("e")
    click("#lakeBook")
    assert "windows were full of stars" in page.inner_text("dialog")
    assert saved()["education"]==state["education"] and not errors,errors
    print("PASS sketch, both captions, retries, route resumption, recognition, Journal, home and learning isolation")
    b.close()
