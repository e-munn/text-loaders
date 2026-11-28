"use client";
import { useState } from "react";
import { TextLoader, type Variant } from "./text-loader";
const variants: Variant[] = [
  "morph",
  "drop",
  "dot",
  "goo",
  "scramble",
  "block",
  "underline",
  "typewriter",
  "fill",
  "shimmer",
  "breathe",
  "ripple",
];
export function Gallery({
  tsx,
  css,
  morph,
  glyphs,
}: {
  tsx: string;
  css: string;
  morph: string;
  glyphs: string;
}) {
  const [text, setText] = useState("Loading...");
  const [playing, setPlaying] = useState(true);
  const [message, setMessage] = useState("");
  const [page, setPage] = useState(0);
  const pageCount = Math.ceil(variants.length / 4);
  async function copy(source: string, label: string) {
    try {
      await navigator.clipboard.writeText(source);
      setMessage(`${label} copied`);
    } catch {
      setMessage("Copy unavailable. Select the source below instead.");
    }
  }
  return (
    <main className="gallery">
      <header>
        <a className="wordmark" href="./">
          inkling
        </a>
        <a href="https://github.com/e-munn/text-loaders">GitHub ↗</a>
      </header>
      <section className="intro">
        <p className="eyebrow">SMALL DETAILS / LOADING STATES</p>
        <h1>
          A little movement.
          <br />
          Right in the text.
        </h1>
        <p>
          Twelve text loaders. React + CSS. Copy them into your next interface.
        </p>
      </section>
      <div className="toolbar">
        <label>
          Preview text{" "}
          <input
            maxLength={24}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </label>
        <button onClick={() => setPlaying(!playing)}>
          {playing ? "Pause" : "Play"}
        </button>
      </div>
      <section className="grid" aria-label="Loader variants">
        {variants.slice(page * 4, page * 4 + 4).map((variant, i) => (
          <article className="tile" key={variant}>
            <div className="tile-meta">
              <span>{String(page * 4 + i + 1).padStart(2, "0")}</span>
              <span>{variant}</span>
            </div>
            <div className="preview">
              <TextLoader
                text={text || "Loading"}
                loading={playing}
                variant={variant}
              />
            </div>
            <button
              className="copy"
              onClick={() =>
                copy(
                  `<TextLoader text=${JSON.stringify(text || "Loading")} loading variant="${variant}" />`,
                  "Usage",
                )
              }
            >
              Copy usage ↗
            </button>
          </article>
        ))}
      </section>
      <nav className="pagination" aria-label="Loader pages">
        <button disabled={page === 0} onClick={() => setPage(page - 1)}>
          Previous
        </button>
        <span aria-live="polite">
          {page + 1} / {pageCount}
        </span>
        <button
          disabled={page === pageCount - 1}
          onClick={() => setPage(page + 1)}
        >
          Next
        </button>
      </nav>
      <section className="source">
        <h2>Make it yours.</h2>
        <p>
          Copy the four files below into the same folder. The morph uses bundled
          Geist outlines; no font download or animation dependency is needed.
        </p>
        <div className="actions">
          <button onClick={() => copy(tsx, "Component")}>Copy component</button>
          <button onClick={() => copy(css, "CSS")}>Copy CSS</button>
          <button onClick={() => copy(morph, "Morph component")}>
            Copy morph component
          </button>
          <button onClick={() => copy(glyphs, "Glyph data")}>
            Copy glyph data
          </button>
        </div>
        <p className="status" role="status">
          {message}
        </p>
        <details>
          <summary>View source</summary>
          <h3>text-loader.tsx</h3>
          <pre>{tsx}</pre>
          <h3>text-loader.css</h3>
          <pre>{css}</pre>
          <h3>morph-loader.tsx</h3>
          <pre>{morph}</pre>
          <h3>morph-glyphs.json</h3>
          <pre>{glyphs}</pre>
          <p>
            Keep the Geist{" "}
            <a href="https://github.com/e-munn/text-loaders/blob/main/public/fonts/OFL.txt">
              font license
            </a>{" "}
            with the glyph data.
          </p>
        </details>
      </section>
      <footer>
        <span>
          Made by <a href="https://github.com/e-munn">Eli</a>
        </span>
        <span>Small by design.</span>
      </footer>
    </main>
  );
}
