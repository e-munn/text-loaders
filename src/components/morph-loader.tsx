"use client";
import { useEffect, useRef } from "react";
import outlines from "./morph-outlines.json";

// A fixed-word, font-specific SVG study. Each contour has matching point counts;
// counters collapse inward while the outer contour becomes a circle.
function ease(t: number) {
  let lo = 0,
    hi = 1;
  for (let i = 0; i < 16; i++) {
    const m = (lo + hi) / 2,
      u = 1 - m;
    const x = 3 * u * u * m * 0.77 + 3 * u * m * m * 0.175 + m * m * m;
    if (x < t) lo = m;
    else hi = m;
  }
  const m = (lo + hi) / 2;
  return 3 * (1 - m) * m * m + m * m * m;
}
const STEP_MS = 240;
const RETURN_MS = 400 + outlines.glyphs.length * STEP_MS + 240;
const CYCLE_MS = RETURN_MS + outlines.glyphs.length * STEP_MS + 400;
const clamp = (n: number) => Math.max(0, Math.min(1, n));
function shape(index: number, amount: number) {
  return outlines.glyphs[index]
    .map(
      (part) =>
        part.from
          .map((point, i) => {
            const target = part.to[i];
            return `${i ? "L" : "M"}${(point[0] + (target[0] - point[0]) * amount).toFixed(3)},${(point[1] + (target[1] - point[1]) * amount).toFixed(3)}`;
          })
          .join(" ") + " Z",
    )
    .join(" ");
}
export function MorphLoader() {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const paths = ref.current!.querySelectorAll("path");
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const start = performance.now();
    function draw(time: number) {
      // One glyph completes every 240 ms, left to right in both directions.
      const t = time % CYCLE_MS;
      paths.forEach((path, index) => {
        const offset = index * STEP_MS;
        const amount =
          t < RETURN_MS
            ? ease(clamp((t - 400 - offset) / STEP_MS))
            : 1 - ease(clamp((t - RETURN_MS - offset) / STEP_MS));
        path.setAttribute("d", shape(index, amount));
      });
    }
    function tick() {
      draw(performance.now() - start);
      frame = requestAnimationFrame(tick);
    }
    function seek(event: Event) {
      cancelAnimationFrame(frame);
      draw((event as CustomEvent<number>).detail);
    }
    function motionChanged() {
      cancelAnimationFrame(frame);
      if (preference.matches) draw(0);
      else tick();
    }
    motionChanged();
    preference.addEventListener("change", motionChanged);
    window.addEventListener("inkling:seek", seek);
    return () => {
      cancelAnimationFrame(frame);
      preference.removeEventListener("change", motionChanged);
      window.removeEventListener("inkling:seek", seek);
    };
  }, []);
  return (
    <svg
      ref={ref}
      className="morph-loader"
      data-cycle-ms={CYCLE_MS}
      viewBox={`0 0 ${outlines.width} 140`}
      role="img"
      aria-label="Loading..."
    >
      <title>Loading...</title>
      {outlines.glyphs.map((_, i) => (
        <path key={i} d={shape(i, 0)} fill="currentColor" fillRule="nonzero" />
      ))}
    </svg>
  );
}
