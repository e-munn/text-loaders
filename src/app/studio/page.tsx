"use client";
import { useEffect, useState } from "react";
import { TextLoader, type Variant } from "../../components/text-loader";
import "./studio.css";
function Sequence() {
  const [active, setActive] = useState(0);
  const [resting, setResting] = useState(false);
  const [epoch, setEpoch] = useState(0);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    function sweep() {
      setResting(false);
      timer = setTimeout(() => {
        setResting(true);
        timer = setTimeout(() => {
          setActive((value) => (value + 1) % 3);
          setEpoch((value) => value + 1);
          sweep();
        }, 180);
      }, 1800);
    }
    function reset() {
      clearTimeout(timer);
      setActive(0);
      setEpoch((value) => value + 1);
      if (preference.matches) setResting(true);
      else sweep();
    }
    reset();
    window.addEventListener("inkling:sequence-start", reset);
    preference.addEventListener("change", reset);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("inkling:sequence-start", reset);
      preference.removeEventListener("change", reset);
    };
  }, []);
  const variants: Variant[] = ["goo", "fill", "dot"];
  return (
    <div
      className="sequence-stage"
      data-active={variants[active]}
      data-resting={resting}
    >
      <div key={epoch}>
        <TextLoader
          text="Loading..."
          loading={!resting}
          variant={variants[active]}
        />
      </div>
    </div>
  );
}
export default function Studio() {
  const [mode, setMode] = useState("drop");
  useEffect(() => {
    setMode(new URLSearchParams(window.location.search).get("mode") || "drop");
  }, []);
  const collection: Variant[] = ["drop", "dot", "scramble", "underline"];
  return (
    <main className={`studio ${mode}`} data-ready={mode}>
      {mode !== "drop" && mode !== "morph" && mode !== "sequence" && (
        <header>
          <span className="studio-brand">inkling</span>
          <span>
            TEXT LOADERS /{" "}
            {mode === "collection"
              ? "A SMALL COLLECTION"
              : mode === "goo"
                ? "GOO STUDY"
                : "01 — DROP"}
          </span>
        </header>
      )}
      {mode === "collection" ? (
        <div className="studio-grid">
          {collection.map((v) => (
            <section key={v}>
              <TextLoader text="Loading" loading variant={v} />
              <small>{v}</small>
            </section>
          ))}
        </div>
      ) : (
        <div className="studio-hero">
          {mode === "sequence" ? (
            <Sequence />
          ) : mode === "morph" ? (
            <TextLoader text="Loading..." loading variant="morph" />
          ) : (
            <TextLoader
              text="Loading"
              loading
              variant={mode === "goo" ? "goo" : "drop"}
            />
          )}
        </div>
      )}
      {mode !== "drop" && mode !== "morph" && mode !== "sequence" && (
        <footer>
          <span>Loading, inside the letters.</span>
          <span>React + CSS ↗</span>
        </footer>
      )}
    </main>
  );
}
