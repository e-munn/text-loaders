import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  headless: true,
  channel: process.env.CAPTURE_BROWSER || "chromium",
});
const page = await browser.newPage({ viewport: { width: 1440, height: 1080 } });
await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
await page.goto(
  `${process.env.CAPTURE_URL || "http://127.0.0.1:5176"}/studio/?mode=sequence`,
);
await page.waitForSelector(".sequence-stage");
await page.clock.pauseAt(new Date("2026-01-01T00:00:01Z"));
await page.evaluate(() =>
  window.dispatchEvent(new Event("inkling:sequence-start")),
);
for (const expected of ["goo", "fill", "dot", "goo"]) {
  await page.waitForSelector(`.sequence-stage[data-active="${expected}"]`);
  assert.equal(await page.locator(".sequence-word:visible").count(), 1);
  await page.clock.runFor(750);
  await page.waitForSelector('.sequence-stage[data-phase="hold"]');
  await page.clock.runFor(1500);
  await page.waitForSelector('.sequence-stage[data-phase="handoff"]');
  await page.clock.runFor(500);
}
await page.emulateMedia({ reducedMotion: "reduce" });
await page.waitForSelector('.sequence-stage[data-active="goo"]');
await page.clock.runFor(8250);
assert.equal(
  await page.locator(".sequence-stage").getAttribute("data-active"),
  "goo",
);
console.log(
  "PASS: 04 goo → 09 fill → 03 dot, one visible loader, full repeat, reduced motion",
);
await browser.close();
