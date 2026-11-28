import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser = await chromium.launch({channel:process.env.CAPTURE_BROWSER || 'chromium',headless:true});
const page = await browser.newPage();
await page.clock.install({time:new Date('2026-01-01')});
await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
await page.goto(process.env.CAPTURE_URL || 'http://127.0.0.1:5176');
await page.waitForSelector('.text-loader');
const indices = () => page.locator('.text-loader').evaluateAll(loaders => loaders.slice(0,8).map(el => [...el.querySelectorAll(':scope > span[aria-hidden]')].findIndex(el=>el.classList.contains('on'))));
assert.deepEqual(await indices(), [0,1,2,3,4,5,6,7]);
await page.clock.runFor(180);
assert.deepEqual(await indices(), [1,2,3,4,5,6,7,8]);
await page.clock.runFor(1620);
assert.deepEqual(await indices(), [0,1,2,3,4,5,6,7]);
for (const [variant,delay] of [['shimmer','-0.72s'],['breathe','-0.81s'],['ripple','-0.9s']]) {
 assert.equal(await page.locator(`.text-loader.${variant} > span[aria-hidden]`).first().evaluate(e=>getComputedStyle(e).animationDelay), delay);
}
await page.evaluate(()=>document.querySelector('main').setAttribute('data-ready','test'));
const paths = async t => page.evaluate(t=>{window.dispatchEvent(new CustomEvent('inkling:seek',{detail:t}));return [...document.querySelectorAll('.morph-loader path')].map(e=>e.getAttribute('d'));},t);
const plain=await paths(0), active=await paths(90);
assert.deepEqual(active.flatMap((p,i)=>p===plain[i]?[]:[i]),[1]);
assert.deepEqual(await paths(1800),plain);
await browser.close();
console.log('PASS: per-character gallery offsets, constant cadence, continuous phases, wrapped morph offset');
