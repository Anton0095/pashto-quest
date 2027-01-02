import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import assert from "node:assert/strict";
const profile = mkdtempSync("/tmp/lifecycle-");
const browser = spawn(
  "/usr/bin/chromium",
  [
    "--remote-debugging-pipe",
    "--headless",
    "--no-first-run",
    "--no-sandbox",
    "--enable-unsafe-swiftshader",
    "--user-data-dir=" + profile,
    "about:blank",
  ],
  { stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"] },
);
let id = 0,
  buffer = "";
const pending = new Map();
browser.stdio[4].setEncoding("utf8").on("data", (chunk) => {
  const parts = (buffer + chunk).split("\0");
  buffer = parts.pop();
  for (const part of parts) {
    const msg = JSON.parse(part);
    if (pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    }
  }
});
const call = (method, params = {}, sessionId) =>
  new Promise((resolve, reject) => {
    pending.set(++id, (m) =>
      m.error ? reject(Error(m.error.message)) : resolve(m.result),
    );
    browser.stdio[3].write(
      JSON.stringify({ method, params, sessionId, id }) + "\0",
    );
  });
// Playwright emulates continuous focus. Use an isolated Chromium pipe to
// exercise real visibilitychange events from the lifecycle controller.
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const deadline = setTimeout(() => browser.kill(), 90000);
try {
  const { targetId } = await call("Target.createTarget", {
    url: "about:blank",
  });
  const { sessionId } = await call("Target.attachToTarget", {
    targetId,
    flatten: true,
  });
  const send = (method, params) => call(method, params, sessionId);
  const run = async (expression) => {
    const reply = await send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (reply.exceptionDetails)
      throw Error(
        reply.exceptionDetails.exception?.description ||
          reply.exceptionDetails.text,
      );
    return reply.result.value;
  };
  const until = async (expr) => {
    const end = Date.now() + 30000;
    while (!(await run(expr))) {
      if (Date.now() > end) throw Error("Timed out " + expr);
      await sleep(100);
    }
  };
  await send("Page.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `
   window.events=[]
   for(const e of ['blur','focus','visibilitychange'])
     window.addEventListener(e,()=>events.push([e,document.visibilityState]))
   window.pad={index:1,connected:true,axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false}))}
   navigator.getGamepads=()=>[null,pad]
   window.key=(code,down)=>dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}))
   window.pos=()=>document.querySelector('#world').dataset.position
   window.saved=()=>JSON.parse(localStorage.getItem('pashto-quest:3d:prototype-1'))
 `,
  });
  await send("Page.navigate", { url: "http://127.0.0.1:8174/" });
  await until("!!document.querySelector('#arrive')");
  await run("document.querySelector('#arrive').click()");
  await until(
    "!!document.querySelector('canvas[data-view]') && !!saved()?.avatar.created",
  );
  await run("key('KeyA',true)");
  await until("parseFloat(pos()) < -1.3");
  await run(
    "key('KeyA',false);key('KeyR',true);key('KeyR',false);key('KeyW',true)",
  );
  await until("Number(pos().split(',')[1])<4");
  await send("Page.setWebLifecycleState", { state: "frozen" });
  await sleep(600);
  await send("Page.setWebLifecycleState", { state: "active" });
  await until("document.hidden");
  const frozen = await run(
    "[pos(),saved().x+','+saved().z,saved().riding,document.querySelector('#clock').textContent]",
  );
  console.log("travel at hide", frozen);
  assert.equal(frozen[0], frozen[1]);
  assert(frozen[2]);
  await run("pad.axes[1]=-1;pad.buttons[9].pressed=true");
  await sleep(500);
  await send("Emulation.setFocusEmulationEnabled", { enabled: true });
  await until("document.hasFocus() && !document.hidden");
  await sleep(900);
  console.log(await run("events"));
  assert.equal(await run("pos()"), frozen[0]);
  assert.equal(await run("document.querySelector('dialog').open"), false);
  await run("key('KeyW',false);pad.axes[1]=0;pad.buttons[9].pressed=false");
  await sleep(450);
  await run("pad.buttons[9].pressed=true");
  await until("!!document.querySelector('#save')");
  await run("pad.buttons[9].pressed=false");
  await sleep(450);
  await run("pad.buttons[1].pressed=true");
  await until("!document.querySelector('dialog').open");
  await run("pad.buttons[1].pressed=false;key('KeyS',true)");
  await until("pos()!==" + JSON.stringify(frozen[0]));
  console.log(
    "PASS mounted checkpoint, hidden tab, held controls blocked, fresh Journal, Back and movement",
  );
} finally {
  clearTimeout(deadline);
  if (browser.exitCode === null && browser.signalCode === null) {
    const done = new Promise((resolve) => browser.once("exit", resolve));
    browser.kill();
    await done;
  }
  rmSync(profile, { recursive: true, force: true, maxRetries: 3 });
}
