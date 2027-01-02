// Run with Puppeteer Core 24 against the loopback launcher in a fresh profile.
const puppeteer = require("puppeteer-core");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const state = JSON.parse(fs.readFileSync("/tmp/week-14.json")).state;
const noon = process.env.TRAVEL_NOON;
if (noon) assert(["on", "off"].includes(noon) && process.env.TRAVEL_PACING);
Object.assign(state, { x: -10, z: 2.5, minutes: noon ? 704 : 540 });
state.avatar.created = true;
const mode = process.env.TRAVEL_PACING;
if (mode) assert(["adaptive", "fixed"].includes(mode));
// Lock the simulation step and graphics level to compare cached shadow
// sampling at identical camera positions without an hourly refresh.
const cached = process.env.TRAVEL_CACHED;
if (cached) assert(["on", "off"].includes(cached) && !mode && !noon);
state.options.low = !mode && !cached;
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
    page.on("console", (m) => {
      if (/GL_INVALID|VALIDATE_STATUS|Shader Error/.test(m.text()))
        errors.push(m.text());
    });
    await page.evaluateOnNewDocument(
      (raw, pacing, shadows) => {
        if (pacing || shadows) {
          localStorage.setItem("pashto-quest:3d:sun-shadows", shadows);
          localStorage.setItem(
            "pashto-quest:3d:adaptive-resolution",
            pacing === "adaptive" ? "on" : "off",
          );
        }
        localStorage.setItem("pashto-quest:3d:prototype-1", raw);
        const raf = requestAnimationFrame.bind(window);
        let step = 0,
          start,
          drawing = 0,
          sizes = [];
        window.samples = [];
        const proto = WebGL2RenderingContext.prototype;
        let passes = 0;
        window.shadowPasses = 0;
        const viewport = proto.viewport;
        proto.viewport = function (x, y, w, h) {
          if (w === 1024 && h === 1024) {
            passes++;
            window.shadowPasses++;
          }
          return viewport.call(this, x, y, w, h);
        };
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
          raf((now) => {
            const t = performance.now();
            passes = 0;
            drawing = 0;
            sizes = [];
            // During cached-map comparisons only movement advances the
            // simulation. Browser startup and screenshot latency vary.
            if (!pacing && shadows && window.record) step++;
            cb(pacing ? now : (shadows ? step : step++) * 75);
            if (start && window.record) {
              samples.push({
                passes,
                gap: t - start,
                work: performance.now() - t,
                drawing,
                width: pacing
                  ? document.querySelector("canvas").width
                  : undefined,
                sizes,
              });
            }
            start = t;
          });
        window.cross = async (code) => {
          const key = (type) =>
            dispatchEvent(new KeyboardEvent(type, { code }));
          await new Promise(raf);
          key("keydown");
          window.record = true;
          if (pacing) {
            const canvas = document.querySelector("canvas");
            const end = performance.now() + 25000;
            do {
              await new Promise(raf);
              const x = parseFloat(canvas.dataset.position);
              if (code === "KeyD" ? x >= 7.1 : x <= -10) break;
              if (performance.now() > end) throw Error("Route stalled at " + x);
            } while (true);
          } else for (let i = 0; i < 80; i++) await new Promise(raf);
          window.record = false;
          key("keyup");
          return document.querySelector("canvas").dataset.position;
        };
      },
      JSON.stringify(state),
      mode || "",
      noon || cached || (mode ? "off" : ""),
    );
    await page.goto(process.env.TRAVEL_URL || "http://127.0.0.1:8174/");
    await page.waitForSelector("canvas[data-view]");
    console.log(
      "buffer",
      await page.$eval("canvas", (c) => [c.width, c.height]),
    );
    let first = mode ? 0 : 80;
    for (const code of ["KeyD", "KeyA", "KeyD"]) {
      const pos = await page.evaluate((code) => cross(code), code);
      if (mode && code === "KeyD" && !first)
        first = await page.evaluate(() => samples.length);
      assert(
        Math.abs(parseFloat(pos) - (code === "KeyD" ? 7.1 : -10)) <
          (mode ? 0.24 : 0.01),
        pos,
      );
    }
    const rows = await page.evaluate(() => samples);
    if (cached) {
      assert.equal(
        await page.evaluate(() => window.shadowPasses),
        cached === "on" ? 1 : 0,
      );
      assert(rows.every((r) => r.passes === 0));
      console.log("cached shadows", cached, "no refresh during travel");
    }
    if (noon) {
      const updates = rows.filter((r) => r.passes);
      console.log(
        "noon shadows",
        noon,
        "refresh frames",
        updates.length,
        "calls",
        updates.map((r) => r.sizes.length),
      );
      assert.equal(updates.length, noon === "on" ? 1 : 0);
      assert(updates.every((r) => r.passes === 1));
      assert.match(await page.$eval("#clock", (e) => e.textContent), /Rain/);
    }
    if (!mode) assert.equal(rows.length, 240);
    else {
      const widths = rows
        .map((r) => r.width)
        .filter((w, i) => !i || rows[i - 1].width !== w);
      console.log(mode, "widths", widths, "frames", rows.length);
      if (mode === "fixed") assert.deepEqual(widths, [820]);
      assert(widths.every((w) => w >= 492 && w <= 820));
    }
    assert.deepEqual(errors, []);
    await page.screenshot({
      path: "/tmp/" + engine + tag + ".jpg",
      quality: 92,
    });
    const pct = (a, q) =>
      +a.sort((a, b) => a - b)[Math.ceil(q * a.length) - 1].toFixed(2);
    const sum = (a) => a.reduce((x, y) => x + y, 0);
    for (const [name, part] of [
      ["first", rows.slice(0, first)],
      ["warm", rows.slice(first)],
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
    console.log(
      "PASS three crossings and endpoints",
      mode || "fixed simulation step",
    );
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
