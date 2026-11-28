import { chromium } from "playwright";
import { mkdir, rm } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";

// Serve the exported site first. Advance both CSS and JS clocks at fixed frame intervals.
// Stepped letters repeat at 1.26 s; scramble glyphs at 13.86 s.
// The SVG morph exposes its exact cycle length for a four-cycle export.
const origin = process.env.CAPTURE_URL || "http://127.0.0.1:5176";
const browser = await chromium.launch({
  headless: true,
  channel: process.env.CAPTURE_BROWSER || "chromium",
});
await mkdir("media", { recursive: true });
for (const mode of (
  process.env.CAPTURE_MODES || "morph,drop,collection,goo,sequence"
).split(",")) {
  const fps = mode === "sequence" ? 60 : 50;
  const frames = join(tmpdir(), `inkling-${mode}-${process.pid}`);
  await mkdir(frames, { recursive: true });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1080 },
    deviceScaleFactor: 1,
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.goto(`${origin}/studio/?mode=${mode}`);
  await page.waitForSelector(`[data-ready="${mode}"]`);
  await page.evaluate(() => document.fonts.ready);
  await page.clock.pauseAt(new Date("2026-01-01T00:00:01Z"));
  // Playwright's clock controls JS timers, but CSS transitions have their own
  // timeline. Advance those explicitly so screenshots reflect the same instant.
  const syncGoo = async (delta) => page.evaluate((delta) => {
    window.__gooAnimations ??= new WeakSet();
    for (const animation of document.getAnimations()) {
      if (!window.__gooAnimations.has(animation)) {
        animation.pause();
        animation.currentTime = 0;
        window.__gooAnimations.add(animation);
      } else {
        animation.currentTime = Number(animation.currentTime) + delta;
      }
    }
  }, delta);
  const advance = async (delta) => {
    if (mode === "goo") await syncGoo(delta);
    await page.clock.runFor(delta);
    if (mode === "goo") await syncGoo(0);
  };
  if (mode === "goo") {
    await syncGoo(0);
    for (let ms = 0; ms < 3600; ms += 20) await advance(20);
  } else {
    await page.clock.runFor(1260);
  }
  if (mode === "goo") {
    // Start the exported loop on the first ellipsis, preserving the native timer.
    const current = await page.locator('.text-loader.goo').evaluate(el =>
      [...el.querySelectorAll(':scope > span[aria-hidden]')].findIndex(el => el.classList.contains('on')),
    );
    const remaining = ((7 - current + 10) % 10) * 180;
    for (let ms = 0; ms < remaining; ms += 20) await advance(20);
    // Start after the preceding g has fully returned, with dot one morphed.
    for (let ms = 0; ms < 180; ms += 20) await advance(20);
    const scale = await page.locator('.text-loader.goo > span[aria-hidden] > span').first()
      .evaluate(el => getComputedStyle(el).transform);
    if (scale !== "none" && scale !== "matrix(1, 0, 0, 1, 0, 0)")
      throw new Error(`First-frame L is still transformed: ${scale}`);
  }
  const frameCount =
    mode === "sequence"
      ? (Number(
          await page.locator(".connected-loader").getAttribute("data-cycle-ms"),
        ) /
          1000) *
        fps *
        2
      : mode === "morph"
        ? (Number(
            await page.locator(".morph-loader").getAttribute("data-cycle-ms"),
          ) /
            20) *
          4
        : mode === "collection"
          ? 693
          : mode === "goo"
            ? 360 // Four exact 1.8-second passes through Loading... at 50 fps.
            : 378;
  for (let frame = 0; frame < frameCount; frame++) {
    if (mode === "sequence")
      await page.evaluate(
        (time) =>
          window.dispatchEvent(
            new CustomEvent("inkling:connected-seek", { detail: time }),
          ),
        (frame * 1000) / fps,
      );
    if (mode === "morph")
      await page.evaluate(
        (time) =>
          window.dispatchEvent(
            new CustomEvent("inkling:seek", { detail: time }),
          ),
        Math.round((frame * 1000) / fps),
      );
    await page.screenshot({
      path: join(frames, `${String(frame).padStart(4, "0")}.png`),
    });
    await advance(
      Math.round(((frame + 1) * 1000) / fps) - Math.round((frame * 1000) / fps),
    );
  }
  if (errors.length) throw new Error(errors.join("\n"));
  const result = spawnSync(
    "ffmpeg",
    [
      "-y",
      "-framerate",
      String(fps),
      "-i",
      join(frames, "%04d.png"),
      "-c:v",
      "libx264",
      "-preset",
      "slow",
      "-crf",
      "18",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      `media/inkling-${mode}.mp4`,
    ],
    { encoding: "utf8" },
  );
  if (result.status) throw new Error(result.stderr);
  await page.screenshot({ path: `media/inkling-${mode}.png` });
  await page.close();
  await rm(frames, { recursive: true });
  console.log(
    `Rendered ${mode}: 1440×1080, ${fps}fps, ${frameCount / fps} seconds`,
  );
}
await browser.close();
