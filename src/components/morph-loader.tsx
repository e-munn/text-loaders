"use client";
import { useEffect, useMemo, useRef, type CSSProperties } from "react";
import glyphData from "./morph-glyphs.json";

type Glyph = {
  advance: number;
  parts: { points: number[][]; outer: boolean; direction: number }[];
};
const glyphs: Record<string, Glyph> = glyphData;

export const LOADER_STEP_MS = 180;

// Solve a cubic Bézier by x, rather than treating its parameter as elapsed time.
function curve(t: number, x1: number, y1: number, x2: number, y2: number) {
  if (t <= 0 || t >= 1) return t <= 0 ? 0 : 1;
  let lo = 0,
    hi = 1;
  for (let i = 0; i < 16; i++) {
    const m = (lo + hi) / 2,
      u = 1 - m;
    const x = 3 * u * u * m * x1 + 3 * u * m * m * x2 + m * m * m;
    if (x < t) lo = m;
    else hi = m;
  }
  const m = (lo + hi) / 2,
    u = 1 - m;
  return 3 * u * u * m * y1 + 3 * u * m * m * y2 + m * m * m;
}
const easeInOut = (t: number) => curve(t, 0.77, 0, 0.175, 1);

function layout(text: string) {
  const characters = [...text];
  if (!characters.length || characters.some((c) => !glyphs[c])) return null;
  // Equal cells keep every dot on an even rhythm without crossing another letter.
  const cell = Math.max(32, ...characters.map((c) => glyphs[c].advance));
  let activeIndex = 0;
  const letters = characters.map((character, index) => {
    const glyph = glyphs[character];
    const cx = (index + 0.5) * cell,
      cy = 65;
    const left = index * cell + (cell - glyph.advance) / 2;
    const parts = glyph.parts.map((part) => {
      const from = part.points.map(([x, y]) => [left + x, y]);
      const angle = Math.atan2(from[0][1] - cy, from[0][0] - cx);
      const radius = part.outer ? Math.min(9, cell * 0.18) : 0;
      const to = from.map((_, i) => [
        cx +
          radius *
            Math.cos(angle + (part.direction * i * 2 * Math.PI) / from.length),
        cy +
          radius *
            Math.sin(angle + (part.direction * i * 2 * Math.PI) / from.length),
      ]);
      return { from, to };
    });
    return { parts, activeIndex: parts.length ? activeIndex++ : -1 };
  });
  return { width: cell * characters.length, letters, count: activeIndex };
}
type Letter = NonNullable<ReturnType<typeof layout>>["letters"][number];
function shape(letter: Letter, amount: number) {
  return letter.parts
    .map(
      (part) =>
        part.from
          .map((p, i) => {
            const target = part.to[i];
            return `${i ? "L" : "M"}${(p[0] + (target[0] - p[0]) * amount).toFixed(3)},${(p[1] + (target[1] - p[1]) * amount).toFixed(3)}`;
          })
          .join(" ") + " Z",
    )
    .join(" ");
}

export type MorphLoaderProps = {
  text?: string;
  loading?: boolean;
  /** Duration of one left-to-right sweep in milliseconds. */
  duration?: number;
  /** Starting phase in character positions. */
  offset?: number;
  className?: string;
  style?: CSSProperties;
};

/** Geist Bold outlines. Unsupported characters gracefully render as plain text. */
export function MorphLoader({
  text = "Loading...",
  loading = true,
  duration,
  offset = 0,
  className,
  style,
}: MorphLoaderProps) {
  const outlines = useMemo(() => layout(text), [text]);
  const cycle =
    duration && Number.isFinite(duration) && duration > 0
      ? duration
      : Math.max(1, outlines?.count || 0) * LOADER_STEP_MS;
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    if (!outlines || !outlines.count || !ref.current) return;
    const paths = ref.current.querySelectorAll("path");
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      start = performance.now();
    function draw(time: number) {
      // Keep letter boundaries identical to the other loaders: no eased master clock.
      const count = outlines!.count;
      const shift = Number.isFinite(offset) ? Math.trunc(offset) : 0;
      const travel = ((((time % cycle) / cycle) * count + shift) % count + count) % count;
      const active = Math.floor(travel),
        phase = travel - active;
      // Complete the out-and-back swipe before advancing to the next character.
      const amount =
        phase < 0.5 ? easeInOut(phase * 2) : 1 - easeInOut((phase - 0.5) * 2);
      paths.forEach((path, i) =>
        path.setAttribute(
          "d",
          shape(
            outlines!.letters[i],
            outlines!.letters[i].activeIndex === active ? amount : 0,
          ),
        ),
      );
    }
    function reset() {
      paths.forEach((p, i) =>
        p.setAttribute("d", shape(outlines!.letters[i], 0)),
      );
    }
    function tick() {
      draw(performance.now() - start);
      frame = requestAnimationFrame(tick);
    }
    function update() {
      cancelAnimationFrame(frame);
      start = performance.now();
      if (!loading || preference.matches) reset();
      else tick();
    }
    // Deterministic capture hook, scoped to the marked studio instance only.
    function seek(event: Event) {
      if (!ref.current?.closest("[data-ready]")) return;
      cancelAnimationFrame(frame);
      if (loading && !preference.matches)
        draw((event as CustomEvent<number>).detail);
    }
    update();
    preference.addEventListener("change", update);
    window.addEventListener("inkling:seek", seek);
    return () => {
      cancelAnimationFrame(frame);
      preference.removeEventListener("change", update);
      window.removeEventListener("inkling:seek", seek);
    };
  }, [outlines, loading, cycle, offset]);
  if (!outlines || !outlines.count)
    return (
      <span className={className} style={style}>
        {text}
      </span>
    );
  return (
    <svg
      ref={ref}
      className={["morph-loader", className].filter(Boolean).join(" ")}
      data-cycle-ms={cycle}
      viewBox={`0 0 ${outlines.width} 140`}
      role="img"
      aria-label={text}
      aria-busy={loading || undefined}
      style={{
        display: "inline-block",
        maxWidth: "100%",
        width: `${outlines.width / 100}em`,
        height: "1.4em",
        verticalAlign: "-.3em",
        overflow: "visible",
        ...style,
      }}
    >
      <title>{text}</title>
      {outlines.letters.map((letter, i) => (
        <path
          key={`${text}-${i}`}
          d={shape(letter, 0)}
          fill="currentColor"
          fillRule="nonzero"
        />
      ))}
    </svg>
  );
}
