const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on("console", (m) => console.log("CONSOLE", m.type(), m.text()));
  page.on("pageerror", (e) => console.log("PAGEERROR", e.message));

  const t0 = Date.now();
  await page.goto("http://localhost:8080", { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForTimeout(8000);

  const count = await page.textContent("#total-count");
  const cards = await page.$$(".card");
  const grid = await page.textContent("#exercise-grid");
  const empty = await page.isVisible("#empty-state");

  console.log("elapsed_ms", Date.now() - t0);
  console.log("total-count=", count);
  console.log("cards=", cards.length);
  console.log("empty-state=", empty);
  console.log("grid preview=", (grid || "").slice(0, 300));

  await browser.close();
})();
