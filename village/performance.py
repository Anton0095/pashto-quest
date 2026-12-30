from playwright.sync_api import sync_playwright
import time

with sync_playwright() as w:
    b = w.chromium.launch(
        executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--enable-unsafe-swiftshader"],
    )
    page = b.new_page(viewport={"width": 820, "height": 600})
    start = time.monotonic()
    page.goto("http://localhost:8173/Saykanda.html")
    page.wait_for_selector("#arrive")
    print(b.version, "startup", time.monotonic() - start)
    page.locator("#arrive").click()
    for tier in ["medium", "low"]:
        if tier == "low":
            for id in ["settings", "low", "close"]:
                page.locator("#" + id).click()
        print(
            tier,
            page.evaluate("""async()=>{
    const canvas=document.querySelector('canvas'),gl=canvas.getContext('webgl2')
    const times=[]
    for(let i=0;i<35;i++)times.push(await new Promise(requestAnimationFrame))
    const frames=times.slice(5).map((n,j)=>n-times[j+4]).sort((a,b)=>a-b)
    return {stats:canvas.dataset.stats,width:canvas.width,height:canvas.height,fps:30000/(times[34]-times[4]),p50:frames[14],p95:frames[28],gpu:gl.getParameter(gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL)}
    }"""),
        )
