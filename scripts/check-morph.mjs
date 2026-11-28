import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser = await chromium.launch({ headless: true, channel: process.env.CAPTURE_BROWSER || 'chromium' });
const page = await browser.newPage();
await page.goto(`${process.env.CAPTURE_URL || 'http://127.0.0.1:5176'}/studio/?mode=morph`);
await page.waitForSelector('.morph-loader');
const cycle = Number(await page.locator('.morph-loader').getAttribute('data-cycle-ms'));
async function seek(time) {
  return page.evaluate(t => {
    window.dispatchEvent(new CustomEvent('inkling:seek', { detail: t }));
    return [...document.querySelectorAll('.morph-loader path')].map(p => p.getAttribute('d'));
  }, time);
}
const initial = await seek(0);
assert.equal(initial.length, 10);
for (let index = 0; index < 10; index++) {
  const current = await seek(400 + index * 240 + 120);
  assert.notEqual(initial[index], current[index]);
  assert.deepEqual(initial.slice(index + 1), current.slice(index + 1));
}
await seek(2900);
const centers = await page.locator('.morph-loader path').evaluateAll(paths => paths.map(path => {
  const b = path.getBBox(); return {x:b.x + b.width/2, y:b.y + b.height/2};
}));
const gaps = centers.slice(1).map((p,i) => p.x - centers[i].x);
assert.ok(Math.max(...gaps) - Math.min(...gaps) < .02);
assert.ok(Math.max(...centers.map(p=>p.y)) - Math.min(...centers.map(p=>p.y)) < .02);
assert.deepEqual(initial, await seek(cycle));
await page.emulateMedia({reducedMotion:'reduce'});
await page.waitForTimeout(50);
const reduced = await page.locator('.morph-loader').innerHTML();
await page.waitForTimeout(200);
assert.equal(reduced, await page.locator('.morph-loader').innerHTML());
console.log('PASS: all 10 characters sequence individually, dots evenly spaced and centered, seamless cycle, reduced motion');
await browser.close();
