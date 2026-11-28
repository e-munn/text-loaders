import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { Gallery } from "../components/gallery";
export default async function Home() {
  const [tsx, css] = await Promise.all(
    ["tsx", "css"].map((ext) =>
      readFile(
        join(process.cwd(), `src/components/text-loader.${ext}`),
        "utf8",
      ),
    ),
  );
  return <Gallery tsx={tsx} css={css} />;
}
