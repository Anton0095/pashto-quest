from playwright.sync_api import sync_playwright
import json,time
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':820,'height':600})
 errors=[]
 page.on('pageerror',lambda e:(print(e),errors.append(str(e))))
 page.set_default_timeout(60000)
 page.goto('http://localhost:8173/Saykanda.html')
 page.wait_for_selector('canvas[data-view]')
 def click(s): page.locator(s).click()
 def key(k): page.keyboard.press(k)
 def move():
    page.keyboard.down('w')
    page.wait_for_function('document.querySelector("footer").textContent.includes("Hameed")')
    page.keyboard.up('w')
 print('ready')
 page.evaluate('localStorage.setItem("pashto-quest-rpg-world-v1","untouched")')
 click('#settings');click('#low');click('#close')
 move();key('e')
 click('#begin')
 page.screenshot(path='/tmp/study.jpg')
 click('#study')
 click('button:text-is("door")');click('#retry');click('button:text-is("book")')
 click('#next');click('#close')
 print('book')
 page.reload();page.wait_for_selector('canvas[data-view]')
 key('e');click('#study');click('button:text-is("new")')
 click('#next')
 print(page.locator('dialog').inner_text())
 assert 'The book is new.' in page.locator('dialog').inner_text()
 assert page.evaluate('localStorage.getItem("pashto-quest-rpg-world-v1")')=='untouched'
 assert not errors
 print('pass')
