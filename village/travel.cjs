// Run with Puppeteer Core 24 against the loopback launcher in a fresh profile.
const puppeteer = require("puppeteer-core");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const state = JSON.parse(fs.readFileSync("/tmp/week-14.json")).state;
Object.assign(state, { x: -10, z: 2.5, minutes: 540 });
state.avatar.created = true;
state.options.low = true;
state.view.yaw = 0;

async function measure(engine, tag) {
  const firefox = engine === "firefox";
  const browser = await puppeteer.launch({
    browser: firefox ? "firefox" : "chrome",
    executablePath: firefox ? process.env.FIREFOX_PATH : "/usr/bin/chromium",
    headless: !firefox,
    defaultViewport: { width: 820, height: 600 },
    ...(firefox
      ? { extraPrefsFirefox: { "webgl.force-enabled": true } }
      : { args: ["--no-sandbox", "--enable-unsafe-swiftshader"] }),
  });
  try {
    console.log(await browser.version(), tag);
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.evaluateOnNewDocument((raw) => {
      localStorage.setItem("pashto-quest:3d:prototype-1", raw);
      const raf = requestAnimationFrame.bind(window);
      let step = 0,
        start,
        drawing = 0,
        sizes = [];
      window.samples = [];
      const proto = WebGL2RenderingContext.prototype;
      for (const method of ["drawElements", "drawArrays"]) {
        const fn = proto[method];
        proto[method] = function (...args) {
          const t = performance.now();
          const result = fn.apply(this, args);
          drawing += performance.now() - t;
          sizes.push(args[method === "drawElements" ? 1 : 2] / 3);
          return result;
        };
      }
      window.requestAnimationFrame = (cb) =>
        raf(() => {
          const t = performance.now();
          drawing = 0;
          sizes = [];
          cb(step++ * 75);
          if (start && window.record) {
            samples.push({
              gap: t - start,
              work: performance.now() - t,
              drawing,
              sizes,
            });
          }
          start = t;
        });
      window.cross = async (code) => {
        const key = (type) => dispatchEvent(new KeyboardEvent(type, { code }));
        await new Promise(raf);
        key("keydown");
        window.record = true;
        for (let i = 0; i < 80; i++) await new Promise(raf);
        window.record = false;
        key("keyup");
        return document.querySelector("canvas").dataset.position;
      };
    }, JSON.stringify(state));
    await page.goto(process.env.TRAVEL_URL || "http://127.0.0.1:8174/");
    await page.waitForSelector("canvas[data-view]");
    console.log(
      "buffer",
      await page.$eval("canvas", (c) => [c.width, c.height]),
    );
    for (const code of ["KeyD", "KeyA", "KeyD"]) {
      const pos = await page.evaluate((code) => cross(code), code);
      assert(
        Math.abs(parseFloat(pos) - (code === "KeyD" ? 7.1 : -10)) < 0.01,
        pos,
      );
    }
    const rows = await page.evaluate(() => samples);
    assert.equal(rows.length, 240);
    assert.deepEqual(errors, []);
    await page.screenshot({
      path: "/tmp/" + engine + tag + ".jpg",
      quality: 92,
    });
    const pct = (a, q) =>
      +a.sort((a, b) => a - b)[Math.ceil(q * a.length) - 1].toFixed(2);
    const sum = (a) => a.reduce((x, y) => x + y, 0);
    for (const [name, part] of [
      ["first", rows.slice(0, 80)],
      ["warm", rows.slice(80)],
    ]) {
      const gaps = part.map((x) => x.gap),
        tris = part.map((x) => sum(x.sizes));
      const stats = {
        fps: +((1000 * part.length) / sum(gaps)).toFixed(1),
        p95: pct(gaps, 0.95),
        over50: gaps.filter((t) => t > 50.5).length,
        work95: pct(
          part.map((x) => x.work),
          0.95,
        ),
        draw95: pct(
          part.map((x) => x.drawing),
          0.95,
        ),
        calls: pct(
          part.map((x) => x.sizes.length),
          0.5,
        ),
        triangles: pct(tris, 0.5),
      };
      console.log(name, JSON.stringify(stats));
    }
    const counts = new Map();
    for (const { sizes } of rows)
      for (const n of sizes) counts.set(n, (counts.get(n) || 0) + n);
    console.log(
      "mesh triangles and total submitted",
      JSON.stringify([...counts].sort((a, b) => b[1] - a[1]).slice(0, 12)),
    );
    console.log("PASS three 80-frame crossings and endpoints");
  } finally {
    await browser.close();
  }
}
(async () => {
  for (const engine of process.argv.slice(3))
    await measure(engine, process.argv[2]);
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
