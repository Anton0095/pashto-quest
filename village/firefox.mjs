import puppeteer from "puppeteer-core";
const b = await puppeteer.launch({
  browser: "firefox",
  executablePath: process.env.FIREFOX_BIN,
  headless: false,
  dumpio: true,
  extraPrefsFirefox: {
    "webgl.force-enabled": true,
    "gfx.webrender.software": true,
  },
});
try {
  let p = await b.newPage();
  p.on("pageerror", (e) => console.log(e.message));
  await p.goto("http://localhost:8173/Saykanda.html");
  await p.waitForSelector("#arrive");
  await p.click("#arrive");
  await p.keyboard.press("v");
  await p.keyboard.down("w");
  await p.waitForFunction(() =>
    document.querySelector("footer").textContent.includes("Hameed"),
  );
  await p.keyboard.up("w");
  await p.keyboard.press("e");
  await p.click("#begin");
  await p.click("#study");
  await p.waitForSelector(".answer");
  console.log("FIREFOX SCHOOL");
  console.log(
    await p.evaluate(() => [
      !!document.querySelector("canvas").getContext("webgl2"),
      document.querySelector("canvas").dataset.view,
    ]),
  );
} finally {
  await b.close();
}
