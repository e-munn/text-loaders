import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  headless: true,
  channel: process.env.CAPTURE_BROWSER || "chromium",
});
const page = await browser.newPage({ viewport: { width: 1440, height: 1080 } });
await page.goto(
  `${process.env.CAPTURE_URL || "http://127.0.0.1:5176"}/studio/?mode=sequence`,
);
await page.waitForSelector(".connected-loader");
await page.evaluate(() => document.fonts.ready);
const cycle = Number(
  await page.locator(".connected-loader").getAttribute("data-cycle-ms"),
);
await page.evaluate(
  () =>
    (window.originalCells = [...document.querySelectorAll(".connected-cell")]),
);
async function sample(time) {
  return page.evaluate((t) => {
    window.dispatchEvent(
      new CustomEvent("inkling:connected-seek", { detail: t }),
    );
    const root = document.querySelector(".connected-loader");
    const rect = root.getBoundingClientRect();
    return {
      styles: [...root.querySelectorAll(".connected-cell")].map(
        (el) =>
          el.getAttribute("style") +
          "|" +
          el.children[0].getAttribute("style") +
          "|" +
          el.children[1].getAttribute("style"),
      ),
      bounds: [rect.x, rect.y, rect.width, rect.height],
      sameNodes: window.originalCells.every(
        (el, i) => el === root.querySelectorAll(".connected-cell")[i],
      ),
    };
  }, time);
}
const first = await sample(0);
for (let time = 0; time <= cycle; time += 75) {
  const state = await sample(time);
  assert.deepEqual(state.bounds, first.bounds);
  assert.equal(state.sameNodes, true);
}
assert.deepEqual((await sample(cycle)).styles, first.styles);
assert.equal(await page.locator(".sequence-counter").count(), 0);
assert.equal(
  await page
    .locator(".studio-hero")
    .evaluate((el) => getComputedStyle(el).fontWeight),
  "600",
);
await page.emulateMedia({ reducedMotion: "reduce" });
await page.waitForTimeout(100);
const reduced = await page.locator(".connected-loader").innerHTML();
await page.waitForTimeout(100);
assert.equal(await page.locator(".connected-loader").innerHTML(), reduced);
console.log(
  "PASS: same glyph nodes throughout, no layout movement, exact cycle boundary, semibold, no labels, reduced motion",
);
await browser.close();
