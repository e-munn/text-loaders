"use client";

import { useEffect, useId, useState, type CSSProperties } from "react";
import "./text-loader.css";
import { MorphLoader, LOADER_STEP_MS } from "./morph-loader";

export type Variant =
  | "morph"
  | "dot"
  | "goo"
  | "scramble"
  | "block"
  | "underline"
  | "drop"
  | "typewriter"
  | "fill"
  | "shimmer"
  | "breathe"
  | "ripple";

// Glyph sets for variants that swap the current letter. Picked from the step, not
// Math.random, so server and client render the same glyph.
const GLYPHS: Partial<Record<Variant, string[]>> = {
  dot: ["·"],
  scramble: [..."#%&*+=?@$<>/"],
};
const SHOWS_LETTER: Variant[] = ["block"];

// Shows loading inside the text itself. Each letter keeps its width, so nothing around it moves.
// Most variants step a marker through the letters; shimmer, breathe and ripple run continuously.
export function TextLoader({
  text,
  loading,
  variant = "dot",
  stepMs = LOADER_STEP_MS,
  offset = 0,
}: {
  text: string;
  loading: boolean;
  variant?: Variant;
  /** Milliseconds per character for stepped variants. */
  stepMs?: number;
  /** Starting phase in character positions. */
  offset?: number;
}) {
  const [step, setStep] = useState(0);
  const cadence =
    Number.isFinite(stepMs) && stepMs > 0 ? stepMs : LOADER_STEP_MS;
  const filterId = `text-loader-goo-${useId().replace(/[^a-z0-9]/gi, "")}`;
  const letters = [...text];
  const goo = variant === "goo";
  const positions = letters.flatMap((char, i) => (char.trim() ? [i] : []));

  const phaseOffset = Number.isFinite(offset) ? Math.trunc(offset) : 0;
  const shiftedStep = step + ((phaseOffset % Math.max(1, positions.length)) + positions.length) % Math.max(1, positions.length);

  useEffect(() => {
    if (!loading || ["morph", "shimmer", "breathe", "ripple"].includes(variant))
      return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches) return;
    const timer = setInterval(() => setStep((s) => s + 1), cadence);
    return () => clearInterval(timer);
  }, [loading, variant, cadence, text]);

  if (variant === "morph")
    return (
      <MorphLoader
        text={text}
        loading={loading}
        duration={Math.max(1, positions.length) * cadence}
        offset={phaseOffset}
      />
    );

  if (!loading || !positions.length) return <span>{text}</span>;

  const current = positions[shiftedStep % positions.length];
  const previous = positions[(shiftedStep + positions.length - 1) % positions.length];
  const glyphs = GLYPHS[variant];
  const style = {
    "--text-loader-phase": `${-phaseOffset * 90}ms`,
    ...(goo ? { "--text-loader-goo": `url(#${filterId})` } : {}),
  } as CSSProperties;

  return (
    <span className={`text-loader ${variant}`} aria-busy="true" style={style}>
      <span className="text-loader-label">{text}</span>
      {letters.map((char, i) => {
        const on = i === current;
        const className = [
          on && "on",
          i === previous && "off",
          i > current && "ahead",
        ]
          .filter(Boolean)
          .join(" ");
        const glyph = !on
          ? undefined
          : glyphs
            ? glyphs[(step * 7 + i) % glyphs.length]
            : SHOWS_LETTER.includes(variant)
              ? char
              : undefined;
        return (
          <span
            key={i}
            aria-hidden="true"
            className={className || undefined}
            data-glyph={glyph}
            style={{ "--i": i } as CSSProperties}
          >
            {goo ? <span>{char}</span> : char}
          </span>
        );
      })}
      {goo ? (
        <svg
          width="0"
          height="0"
          style={{ position: "absolute" }}
          aria-hidden="true"
        >
          {/* Hardens blurred edges, so overlapping soft shapes merge into one. */}
          <filter id={filterId}>
            <feColorMatrix
              type="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"
            />
          </filter>
        </svg>
      ) : null}
    </span>
  );
}
