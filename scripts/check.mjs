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
assert.equal(await page.locator(".tile").count(), 4);
await page.getByRole("button", { name: "Next", exact: true }).click();
assert.equal(await page.locator(".tile").count(), 4);
await page.getByRole("button", { name: "Next", exact: true }).click();
assert.equal(await page.locator(".tile").count(), 4);
await page.getByRole("button", { name: "Previous", exact: true }).click();
await page.getByRole("button", { name: "Previous", exact: true }).click();
await page.getByLabel("Preview text").fill("Saving");
assert.equal(
  await page.locator(".text-loader-label").first().textContent(),
  "Saving",
);
await page.getByRole("button", { name: "Pause", exact: true }).click();
assert.equal(await page.locator("[aria-busy=true]").count(), 0);
await page.getByRole("button", { name: "Play", exact: true }).click();
await page.getByRole("button", { name: "Copy component", exact: true }).click();
assert.match(
  await page.evaluate(() => navigator.clipboard.readText()),
  /export function TextLoader/,
);
await page.getByRole("button", { name: "Copy CSS", exact: true }).click();
assert.match(
  await page.evaluate(() => navigator.clipboard.readText()),
  /prefers-reduced-motion/,
);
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
  "PASS: 12 variants across three pages, custom text, pause/play, component/CSS clipboard, mobile overflow, reduced motion, no runtime errors",
);
await browser.close();
