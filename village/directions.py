"""Follow the on-screen bearing with a simulated analog stick."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright


state=json.loads(Path("/tmp/market-normal.json").read_text())

state["avatar"]["created"]=True
state["view"].update(first=True,yaw=0,pitch=.15)
state["options"]["low"]=True
key="pashto-quest:3d:prototype-1"
url="http://localhost:8173/"
with sync_playwright() as w:
    b=w.chromium.launch(executable_path="/usr/bin/chromium",args=["--no-sandbox","--enable-unsafe-swiftshader"])
    page=b.new_page(viewport={"width":1000,"height":742})
    page.set_default_timeout(20000)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.route(url,lambda r:r.fulfill(body="",content_type="text/html"))
    click,press=page.click,page.keyboard.press
    def enter(s):
        page.goto(url)
        page.evaluate("([k,s])=>localStorage.setItem(k,JSON.stringify(s))",[key,s])
        page.goto(url+"Saykanda.html")
        page.wait_for_selector("#world[data-view=first]")
    page.add_init_script("""window.pad={connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false}))};
        navigator.getGamepads=()=>[null,pad]""")
    state.update(trackStory=True)
    for name,x,z,t,mount in [
        ("cycle",-6,-6,540,True),
        ("market",-6,-6,540,True),
        ("school",5,-10,540,False),
        ("lake",25.72,-5.2,840,True),
        ("home",-7,9,540,False),
    ]:
        state.update(x=x,z=z,minutes=t,riding=mount)
        if name=="cycle":
            state.update(riding=False,errand=dict(completed=0,order=[],packed=0,cycling=True))
        else:
            state.pop("errand",None)
        enter(state)
        page.wait_for_selector("#storyCompass:visible")
        press("j")
        click("#map")
        path=page.locator("#storyRoute polyline").first.get_attribute("points")
        print(name,path,flush=True)
        assert len(path.split())>=3
        assert ("Ride" if mount else "Walk") in page.inner_text("#trackedMap")
        page.screenshot(path="/tmp/"+name+"Map23.jpg",quality=92)
        click("#close")
        page.wait_for_timeout(250)
        page.screenshot(path="/tmp/"+name+"Compass23.jpg",quality=92)
        result=page.evaluate("""async ()=>{
         const dial=document.querySelector('#dial'),canvas=document.querySelector('canvas')
         let i=0
         while(!dial.hidden&&i++<300){
            const a=parseFloat(dial.style.transform.slice(7))*Math.PI/180
            pad.axes=[Math.sin(a),-Math.cos(a),0,0]
            await new Promise(requestAnimationFrame)
         }
         pad.axes=[0,0,0,0]
         return [i,canvas.dataset.position,document.querySelector('#storyCompass').innerText]
        }""")
        print(result,flush=True)
        assert result[0]<=300 and 'Nearby' in result[2]
        if mount:
            assert "Dismount" in result[2]
            press("r")
        press("j")
        assert "Laila" in page.inner_text("#meetWorker")
        click("#close")
        print("PASS",name,"arrived using compass alone",flush=True)
    assert not errors,errors
    b.close()
