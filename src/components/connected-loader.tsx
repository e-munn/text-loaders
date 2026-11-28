"use client";
import { useEffect, useId, useRef } from "react";
import "./connected-loader.css";

const STAGGER_MS = 75;
const wrap = (time: number, duration: number) =>
  ((time % duration) + duration) % duration;
// A smooth out-and-back pulse with zero velocity at both ends.
function pulse(time: number, start: number, duration: number) {
  const t = (time - start) / duration;
  return t > 0 && t < 1 ? Math.sin(Math.PI * t) ** 2 : 0;
}

/** A single persistent word with three connected waves: goo, fill, and dot. */
export function ConnectedLoader({
  text = "Loading...",
  loading = true,
}: {
  text?: string;
  loading?: boolean;
}) {
  const root = useRef<HTMLSpanElement>(null);
  const id = `connected-${useId().replace(/[^a-z0-9]/gi, "")}`;
  const characters = [...text];
  const count = Math.max(1, characters.filter((c) => c.trim()).length);
  const sweep = count * STAGGER_MS;
  const cycle = sweep * 3;
  useEffect(() => {
    const cells = [
      ...root.current!.querySelectorAll<HTMLElement>(".connected-cell"),
    ];
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      start = performance.now();
    function draw(time: number, still = false) {
      let index = 0;
      for (const cell of cells) {
        const ink = cell.children[0] as HTMLElement;
        const dot = cell.children[1] as HTMLElement;
        if (!cell.textContent?.trim()) continue;
        const local = wrap(time - index++ * STAGGER_MS, cycle);
        const goo = still ? 0 : pulse(local, 0, 300);
        const fill = still ? 0 : pulse(local, sweep * 0.75, 450);
        const mark = still ? 0 : pulse(local, sweep * 2, 180);
        ink.style.transform = `scale(${1 - goo * 0.8})`;
        ink.style.filter = `blur(${goo * 4}px)`;
        ink.style.opacity = String((1 - mark) * (1 - fill * 0.75));
        dot.style.opacity = String(Math.max(goo, mark));
        dot.style.transform = `scale(${0.85 + 0.15 * Math.max(goo, mark)})`;
        dot.style.filter = `blur(${goo > 0 ? (1 - goo) * 3 : 0}px)`;
        cell.style.filter = goo > 0 ? `url(#${id})` : "none";
      }
    }
    function tick() {
      draw(performance.now() - start);
      frame = requestAnimationFrame(tick);
    }
    function reset() {
      cancelAnimationFrame(frame);
      start = performance.now();
      if (preference.matches || !loading) draw(0, true);
      else tick();
    }
    function seek(event: Event) {
      if (!root.current?.closest("[data-ready]")) return;
      cancelAnimationFrame(frame);
      draw(
        (event as CustomEvent<number>).detail,
        preference.matches || !loading,
      );
    }
    reset();
    preference.addEventListener("change", reset);
    window.addEventListener("inkling:connected-seek", seek);
    return () => {
      cancelAnimationFrame(frame);
      preference.removeEventListener("change", reset);
      window.removeEventListener("inkling:connected-seek", seek);
    };
  }, [text, loading, cycle, sweep, id]);
  return (
    <span
      ref={root}
      className="connected-loader"
      role="img"
      aria-label={text}
      aria-busy={loading || undefined}
      data-cycle-ms={cycle}
    >
      {characters.map((char, i) => (
        <span className="connected-cell" aria-hidden="true" key={i}>
          <span className="connected-ink">{char}</span>
          <span className="connected-dot">{char.trim() ? "·" : ""}</span>
        </span>
      ))}
      <svg
        width="0"
        height="0"
        aria-hidden="true"
        style={{ position: "absolute" }}
      >
        <filter id={id}>
          <feColorMatrix
            type="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"
          />
        </filter>
      </svg>
    </span>
  );
}
