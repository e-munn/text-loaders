"use client";
import { useEffect, useState } from "react";
import { TextLoader, type Variant } from "../../components/text-loader";
import "./studio.css";
import { ConnectedLoader } from "../../components/connected-loader";
export default function Studio() {
  const [mode, setMode] = useState("drop");
  useEffect(() => {
    setMode(new URLSearchParams(window.location.search).get("mode") || "drop");
  }, []);
  const collection: Variant[] = ["drop", "dot", "scramble", "underline"];
  return (
    <main className={`studio ${mode}`} data-ready={mode}>
      {mode !== "drop" && mode !== "morph" && mode !== "sequence" && mode !== "goo" && (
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
            <ConnectedLoader />
          ) : mode === "morph" ? (
            <TextLoader text="Loading..." loading variant="morph" />
          ) : (
            <TextLoader
              text={mode === "goo" ? "Loading..." : "Loading"}
              loading
              variant={mode === "goo" ? "goo" : "drop"}
            />
          )}
        </div>
      )}
      {mode !== "drop" && mode !== "morph" && mode !== "sequence" && mode !== "goo" && (
        <footer>
          <span>Loading, inside the letters.</span>
          <span>React + CSS ↗</span>
        </footer>
      )}
    </main>
  );
}
