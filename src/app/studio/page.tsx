"use client";
import { useEffect, useState } from "react";
import { TextLoader, type Variant } from "../../components/text-loader";
import "./studio.css";
// Timing from the supplied React Bits TextType example: 75 ms stagger,
// 1500 ms readable hold, 480 ms rise, then 20 ms to settle before the next pass.
const SEQUENCE_TIMING = { stagger: 75, sweep: 750, hold: 1500, handoff: 500 };
function Sequence() {
  const [active, setActive] = useState(0);
  const [phase, setPhase] = useState<"sweep" | "hold" | "handoff">("sweep");
  const [epoch, setEpoch] = useState(0);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    function sweep() {
      setPhase("sweep");
      timer = setTimeout(() => {
        setPhase("hold");
        timer = setTimeout(() => {
          setPhase("handoff");
          timer = setTimeout(() => {
            setActive((value) => (value + 1) % 3);
            setEpoch((value) => value + 1);
            sweep();
          }, SEQUENCE_TIMING.handoff);
        }, SEQUENCE_TIMING.hold);
      }, SEQUENCE_TIMING.sweep);
    }
    function reset() {
      clearTimeout(timer);
      setActive(0);
      setEpoch((value) => value + 1);
      if (preference.matches) setPhase("hold");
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
  const numbers = ["04", "09", "03"];
  return (
    <div
      className="sequence-stage"
      data-active={variants[active]}
      data-phase={phase}
    >
      <div className="sequence-word" key={epoch}>
        <TextLoader
          text="Loading..."
          loading={phase === "sweep"}
          variant={variants[active]}
          stepMs={SEQUENCE_TIMING.stagger}
        />
      </div>
      <div className="sequence-counter" aria-hidden="true">
        <div className="sequence-counter-track">
          <span>{numbers[active]}</span>
          <span>{numbers[(active + 1) % 3]}</span>
        </div>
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
