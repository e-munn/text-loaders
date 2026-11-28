import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { TextLoader, type Variant } from "../components/text-loader";
export const VARIANTS: Variant[] = [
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
export async function inklingItems(base = "src") {
  const [tsx, css] = await Promise.all([
    readFile(join(process.cwd(), base, "components/text-loader.tsx"), "utf8"),
    readFile(join(process.cwd(), base, "components/text-loader.css"), "utf8"),
  ]);
  return VARIANTS.map((variant) => ({
    name: variant,
    code: tsx + "\n/* text-loader.css */\n" + css,
    usage: `Render <TextLoader text="Loading" loading variant="${variant}" />.`,
    preview: <TextLoader text="Loading" loading variant={variant} />,
  }));
}
