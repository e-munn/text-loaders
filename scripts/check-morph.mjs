import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  headless: true,
  channel: process.env.CAPTURE_BROWSER || "chromium",
});
const page = await browser.newPage();
const base = process.env.CAPTURE_URL || "http://127.0.0.1:5176";
await page.goto(`${base}/studio/?mode=morph`);
await page.waitForSelector(".morph-loader");
const cycle = Number(
  await page.locator(".morph-loader").getAttribute("data-cycle-ms"),
);
async function seek(time) {
  return page.evaluate((t) => {
    window.dispatchEvent(new CustomEvent("inkling:seek", { detail: t }));
    return [...document.querySelectorAll(".morph-loader path")].map((p) =>
      p.getAttribute("d"),
    );
  }, time);
}
const initial = await seek(0);
assert.equal(initial.length, 10);
assert.equal(cycle, 1800, "morph sweep matches the 180 ms per-character cadence");
// Every character gets exactly the same 180 ms window as the stepped loaders.
for (let index = 0; index < 10; index++) {
  for (const offset of [30, 90, 150]) {
    const paths = await seek(index * 180 + offset);
    const changed = paths.flatMap((p, i) => p === initial[i] ? [] : [i]);
    assert.deepEqual(changed, [index]);
  }
}
const seen = new Set();
const visits = [];
for (let t = 10; t < cycle; t += 20) {
  const paths = await seek(t),
    changed = paths.flatMap((p, i) => (p === initial[i] ? [] : [i]));
  assert.ok(changed.length <= 1, "only one character may be morphed");
  if (changed.length && !seen.has(changed[0])) {
    seen.add(changed[0]);
    visits.push(changed[0]);
  }
}
assert.deepEqual(visits, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
assert.deepEqual(initial, await seek(cycle));
await page.emulateMedia({ reducedMotion: "reduce" });
await page.waitForTimeout(50);
const reduced = await page.locator(".morph-loader").innerHTML();
await page.waitForTimeout(100);
assert.equal(reduced, await page.locator(".morph-loader").innerHTML());
await page.goto(base);
await page.getByLabel("Preview text").fill("Saving...");
assert.equal(
  await page.locator(".morph-loader").getAttribute("aria-label"),
  "Saving...",
);
assert.equal(await page.locator(".morph-loader path").count(), 9);
await page.getByRole("button", { name: "Pause", exact: true }).click();
assert.equal(
  await page.locator(".morph-loader").getAttribute("aria-busy"),
  null,
);
await page.getByLabel("Preview text").fill("Hello 🌍");
assert.equal(await page.locator(".morph-loader").count(), 0);
assert.equal(
  await page.locator(".tile").first().locator(".preview").textContent(),
  "Hello 🌍",
);
await page.getByLabel("Preview text").fill("A B...");
assert.equal(await page.locator(".morph-loader path").count(), 6);
console.log(
  "PASS: one morph at a time, all 10 characters in order, loop closure, reduced motion, custom text, stop state, spaces, Unicode fallback",
);
await browser.close();
