import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  headless: true,
  channel: process.env.CAPTURE_BROWSER || "chromium",
});
const context = await browser.newContext({
  permissions: ["clipboard-read", "clipboard-write"],
});
const page = await context.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
const origin = process.env.CAPTURE_URL || "http://127.0.0.1:5176";
await page.goto(origin);
await page.setViewportSize({ width: 1440, height: 1080 });
assert.equal(await page.locator(".preview").count(), 12);
assert.equal(await page.locator("header, footer, h1, h2, input, nav").count(), 0);
assert.equal(await page.locator(".preview").evaluateAll(elements => elements.filter(el => {
  const box = el.getBoundingClientRect();
  return box.top >= 0 && box.bottom <= innerHeight;
}).length), 4);
for (const variant of ["goo", "morph", "ripple"]) {
  await page.getByRole("button", { name: `Copy AI integration prompt for ${variant} loader`, exact: true }).click();
  const prompt = await page.evaluate(() => navigator.clipboard.readText());
  assert.ok(prompt.includes(`variant="${variant}"`));
  assert.ok(prompt.includes("https://github.com/e-munn/text-loaders"));
}
await page.evaluate(() => scrollTo(0, 0));
await page.setViewportSize({ width: 390, height: 844 });
assert.equal(
  await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  true,
);
await page.screenshot({ path: "media/demo-mobile.png", fullPage: false });
await page.emulateMedia({ reducedMotion: "reduce" });
assert.equal(
  await page
    .locator(".text-loader.drop > span[aria-hidden]")
    .first()
    .evaluate((el) => getComputedStyle(el).transform),
  "none",
);
await page.setViewportSize({ width: 1440, height: 1100 });
await page.screenshot({ path: "media/demo-desktop.png", fullPage: false });
assert.deepEqual(errors, []);
console.log(
  "PASS: loaders-only gallery, four visible desktop loaders, per-variant AI prompt clipboard, mobile overflow, reduced motion, no runtime errors",
);
await browser.close();
