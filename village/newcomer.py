"""Play from empty storage with the on-screen directions as the only steering input."""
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
    page.goto("http://localhost:8173/Saykanda.html")
    click,key=page.click,page.keyboard.press

    def snap(name):
        page.screenshot(path=f"/tmp/{name}27.jpg",quality=93)

    def expect(name):
        page.wait_for_function("n=>document.querySelector('#destination').innerText.includes(n)",arg=name)

    def go(name,photo=None):
        expect(name)
        if photo:
            snap(photo)
            key("j")
            assert page.is_visible("#welcomeGoals")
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
        key("e")

    click("#arrive")
    click("#settings")
    click("#low")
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
    b.close()
