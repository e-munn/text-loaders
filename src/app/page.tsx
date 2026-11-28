import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { Gallery } from "../components/gallery";
export default async function Home() {
  const [tsx, css, morph, glyphs] = await Promise.all(
    [
      "text-loader.tsx",
      "text-loader.css",
      "morph-loader.tsx",
      "morph-glyphs.json",
    ].map((file) =>
      readFile(join(process.cwd(), "src/components", file), "utf8"),
    ),
  );
  return <Gallery tsx={tsx} css={css} morph={morph} glyphs={glyphs} />;
}
