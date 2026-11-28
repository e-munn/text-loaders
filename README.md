# Inkling

Eleven small loading states, inside the text itself. Copyable React + CSS, with no animation dependency.

[Live demo](https://e-munn.github.io/text-loaders/) · [Component](src/components/text-loader.tsx) · [Styles](src/components/text-loader.css)

## Use a loader

Copy `src/components/text-loader.tsx` and `src/components/text-loader.css` into your React project, keeping them together. The component imports its stylesheet.

```tsx
import { TextLoader } from "./components/text-loader";

<TextLoader text="Loading" loading variant="drop" />;
```

Set `loading={false}` to show plain text. Each character keeps its width so surrounding content stays in place. A screen-reader label exposes the text once; reduced-motion preferences show static dimmed text.

Variants: `drop`, `dot`, `goo`, `scramble`, `block`, `underline`, `typewriter`, `fill`, `shimmer`, `breathe`, `ripple`.

The `goo` variant is experimental: its SVG filter and blur depend on the font and size. The video study uses Geist Bold. Test it in your target font before using it.

## Run locally

Requires Node.js 22 or later.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:5175. Change the preview text, pause the loaders, and copy the component, stylesheet, or usage examples.

```sh
npm run typecheck
npm run build
```

The build exports a static site to `out/`. GitHub Actions deploys `main` to GitHub Pages; set Pages to **GitHub Actions** in repository settings. `PAGES_BASE_PATH=/text-loaders` sets the project URL prefix for deployment.

## Motion loops

Four square MP4s in `media/`: a glyph-morph teaser, a quiet drop alternative, a four-quadrant release demo, and an experimental goo study. All use Geist Bold on black. Each is 1080×1080, H.264, 50 fps, 11.68 seconds (morph), 7.56 seconds (drop and goo), or 13.86 seconds (collection), with no audio.

To render again, install FFmpeg and the capture browser, build, and serve the export:

```sh
npx playwright install chromium
npm run build
python3 -m http.server 5176 --directory out
# In another terminal:
npm run capture
```

The capture advances the browser clock at fixed intervals and renders complete letter and glyph cycles. Set `CAPTURE_URL` to use another server or a base path.

## Credits

Built by [Eli](https://github.com/e-munn).

[Geist](https://github.com/vercel/geist-font) by Vercel is distributed under the [SIL Open Font License](public/fonts/OFL.txt). The morph study uses sampled outlines from Geist Bold; it is intentionally fixed to the text “Loading...”, rather than a general-purpose text morph API. Its SVG contours interpolate into circles and back with reduced-motion support. Preview it at [`/studio/?mode=morph`](https://e-munn.github.io/text-loaders/studio/?mode=morph).

To regenerate outlines after changing the bundled font: install Python `fonttools`, then run `python3 scripts/morph-outlines.py`.

## License

MIT.
