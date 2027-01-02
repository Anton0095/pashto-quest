// QA-only dependency: puppeteer-core 24. Run against the packaged serve.py.
const puppeteer = require("puppeteer-core");
const assert = require("node:assert/strict");
const key = "pashto-quest:3d:prototype-1";
function readSlot(raw) {
  const unpack = (text) =>
    JSON.parse(
      text.startsWith("gzip1:")
        ? require("node:zlib")
            .gunzipSync(Buffer.from(text.slice(6), "base64"))
            .toString()
        : text,
    );
  const state = unpack(raw);
  if (typeof state.education === "string")
    state.education = unpack(state.education);
  return state;
}
async function test(engine) {
  const firefox = engine === "firefox";
  const browser = await puppeteer.launch({
    browser: firefox ? "firefox" : "chrome",
    executablePath: firefox
      ? process.env.FIREFOX_PATH
      : process.env.CHROMIUM_PATH || "/usr/bin/chromium",
    headless: !firefox,
    defaultViewport: { width: 920, height: 680 },
    ...(firefox
      ? { extraPrefsFirefox: { "webgl.force-enabled": true } }
      : { args: ["--no-sandbox", "--enable-unsafe-swiftshader"] }),
  });
  try {
    console.log(engine, await browser.version());
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (e) => {
      errors.push(e.message);
      console.log(e.message.slice(0, 200));
    });
    const click = async (s) => {
      await page.waitForSelector(s, { visible: true });
      await page.click(s);
    };
    const shot = (name) =>
      page.screenshot({
        path: "/tmp/" + engine + name + "41.jpg",
        quality: 92,
      });
    const read = () =>
      page.evaluate((k) => localStorage.getItem(k), key).then(readSlot);
    await page.goto("http://127.0.0.1:8174/");
    await click("#arrive");
    await page.waitForSelector("canvas[data-view=third]");
    await shot("Village");
    await click("#settings");
    await click("#low");
    await click("#close");
    await page.keyboard.press("v");
    await page.waitForSelector("canvas[data-view=first]");
    await page.keyboard.down("w");
    await page.waitForFunction(() =>
      document.querySelector("footer").innerText.includes("Hameed"),
    );
    await page.keyboard.up("w");
    await page.keyboard.press("e");
    await click("#begin");
    await page.waitForSelector("dialog bdi[lang=ps][dir=rtl]");
    await shot("Label");
    await click("#study");
    await page.evaluate(() =>
      [...document.querySelectorAll("dialog button")]
        .find((b) => b.textContent === "book")
        .click(),
    );
    await click("#next");
    await click("#close");
    await page.keyboard.press("j");
    await click("#save");
    const saved = await read();
    assert(
      saved.avatar.created &&
        saved.options.low &&
        saved.education.library.grammar["grammar-day-1"],
    );
    await page.reload();
    await page.waitForSelector("canvas[data-view=first]");
    assert.deepEqual((await read()).education, saved.education);
    console.log(
      "PASS avatar, both cameras, low graphics, movement, RTL study, answer and reload",
    );
    await page.keyboard.press("j");
    await page.waitForSelector("#save");
    const previous = await page
      .evaluate((k) => {
        const prev = localStorage.getItem(k + ":previous");
        localStorage.setItem(k, "damaged");
        return prev;
      }, key)
      .then(readSlot);
    await click("#save");
    await page.waitForSelector("#saveConflict");
    assert.equal(
      await page.evaluate((k) => localStorage.getItem(k), key),
      "damaged",
    );
    await shot("Conflict");
    await page.reload();
    await page.waitForSelector("dialog output");
    page.once("dialog", (dialog) => dialog.accept());
    await Promise.all([
      page.waitForNavigation(),
      page.evaluate(() =>
        document.querySelectorAll("dialog button")[1].click(),
      ),
    ]);
    await page.waitForSelector("canvas[data-view]");
    assert.deepEqual((await read()).education, previous.education);
    assert.deepEqual(errors, []);
    console.log(
      "PASS stale writer protection and confirmed checkpoint recovery",
    );
  } finally {
    await browser.close();
  }
}
(async () => {
  for (const name of process.argv.slice(2)) await test(name);
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
