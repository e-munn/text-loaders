"use client";
import { useEffect, useRef, useState } from "react";
import { TextLoader, type Variant } from "./text-loader";
const variants: Variant[] = [
  "drop", "dot", "goo", "scramble", "block",
  "underline", "typewriter", "fill", "shimmer", "breathe", "ripple", "morph",
];
function integrationPrompt(variant: Variant) {
  return `Integrate Inkling's ${variant} text loader into my project using the actual library implementation, preserving its animation and timing.\n\nRepository: https://github.com/e-munn/text-loaders\nRead the README and these files in src/components: text-loader.tsx, text-loader.css, morph-loader.tsx, morph-glyphs.json. Copy all four files into the same component folder, preserving relative imports and the Geist font license at public/fonts/OFL.txt. Do not approximate or recreate the animation.\n\nRender:\n<TextLoader text="Loading..." loading variant="${variant}" />\n\nImport TextLoader from the copied component. Connect loading to the real loading state, so the ordinary text displays when loading finishes. Preserve reduced-motion support, accessibility, and stable character widths. The default stepped timing is 180ms per character. Adapt paths to my React project and confirm it builds.`;
}
export function Gallery() {
  const [status, setStatus] = useState("");
  const [feedback, setFeedback] = useState<{ variant: Variant; ok: boolean } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const request = useRef(0);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  async function copy(variant: Variant) {
    const id = ++request.current;
    if (timer.current) clearTimeout(timer.current);
    setFeedback(null);
    setStatus("");
    try {
      await navigator.clipboard.writeText(integrationPrompt(variant));
      if (id !== request.current) return;
      setFeedback({ variant, ok: true });
      setStatus(`${variant}: AI prompt copied.`);
    } catch {
      if (id !== request.current) return;
      setFeedback({ variant, ok: false });
      setStatus("Copy failed. Allow clipboard access and try again.");
    }
    timer.current = setTimeout(() => setFeedback(null), 2500);
  }
  return (
    <main className="gallery" aria-label="Text loader animations">
      {variants.map((variant, index) => (
        <button className="preview" key={variant} onClick={() => void copy(variant)} aria-label={`Copy AI integration prompt for ${variant} loader`}>
          <TextLoader text="Loading..." loading variant={variant} offset={index} />
          {feedback?.variant === variant && (
            <span className="copy-feedback" data-success={feedback.ok} aria-hidden="true">
              {feedback.ok ? "✓ AI prompt copied" : "Copy failed — try again"}
            </span>
          )}
        </button>
      ))}
      <span className="sr-only" role="status">{status}</span>
    </main>
  );
}
