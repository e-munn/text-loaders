# Inkling

Twelve small loading states, inside the text itself. Copyable React + CSS, with no animation dependency.

[Live demo](https://e-munn.github.io/text-loaders/) · [Component](src/components/text-loader.tsx) · [Styles](src/components/text-loader.css)

## Use a loader

Copy these four files into the same folder in your React project: `text-loader.tsx`, `text-loader.css`, `morph-loader.tsx`, and `morph-glyphs.json` from `src/components/`. Keep `public/fonts/OFL.txt` with the glyph data. The component imports its stylesheet.

```tsx
import { TextLoader } from "./components/text-loader";

<TextLoader text="Loading" loading variant="drop" />;
```

Set `loading={false}` to stop loading. Morph keeps the same SVG lettering and dimensions; other variants show plain text. Each character keeps its width so surrounding content stays in place. A screen-reader label exposes the text once; reduced-motion preferences show static text.

Variants: `morph`, `drop`, `dot`, `goo`, `scramble`, `block`, `underline`, `typewriter`, `fill`, `shimmer`, `breathe`, `ripple`.

The `goo` variant is experimental: its SVG filter and blur depend on the font and size. The video study uses Geist Bold. Test it in your target font before using it.

## Morph loader

```tsx
<TextLoader text="Loading..." loading={isPending} variant="morph" />
```

One character morphs into a centered dot and back before the next starts. The individual morph uses a swipe curve; the whole sweep uses a steady 180 ms character cadence. Punctuation participates, spaces stay empty, and every dot lands on an equally spaced center. Text changes reset the sweep. Reduced motion and `loading={false}` keep the full label readable without a running animation loop.

For duration and style control, use the component directly (only `morph-loader.tsx`, `morph-glyphs.json`, and the font license are needed):

```tsx
import { MorphLoader } from "./components/morph-loader";

<MorphLoader
  text="Saving..."
  loading={isPending}
  duration={3200}
  style={{ color: "currentColor", fontSize: 20 }}
/>;
```

`duration` controls one complete left-to-right sweep in milliseconds. By default each non-space character adds 180 ms, matching the other stepped loaders (1.8 seconds for “Loading...”). The word remains readable throughout; the animation never replaces the entire label with dots.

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

Five 4:3 landscape MP4s in `media/`: a glyph-morph teaser, a quiet drop alternative, a four-quadrant release demo, an experimental goo study, and a sequential goo → fill → dot showcase. All use Geist on black; the initial goo video uses smaller Semibold text. Each is 1440×1080, H.264, 50 fps (60 fps for sequence), 7.2 seconds (morph), 7.56 seconds (drop), 7.2 seconds (goo), 13.86 seconds (collection), or 4.5 seconds (sequence), with no audio.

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

[Geist](https://github.com/vercel/geist-font) by Vercel is distributed under the [SIL Open Font License](public/fonts/OFL.txt). The morph variant uses sampled Geist Bold outlines and supports custom Latin text, numbers, spaces, and common punctuation. Unsupported characters (including emoji and non-Latin scripts) fall back to plain text. It preserves Geist letterforms in equally spaced cells, inherits color and font size, and needs no runtime font download. Preview it at [`/studio/?mode=morph`](https://e-munn.github.io/text-loaders/studio/?mode=morph).

To regenerate outlines after changing the bundled font: install Python `fonttools`, then run `python3 scripts/morph-outlines.py`.

## License

MIT.

The current sequence is one continuous word, rendered in Geist Semibold: goo, fill, and dot waves flow through the same glyph elements. There are no stage labels, pauses, or text remounts. The 75 ms stagger is preserved; overlapping pulses connect the styles. `ConnectedLoader` is available in `src/components/connected-loader.tsx` with its stylesheet.

## Launch film

The initial post video now renders the unmodified `<TextLoader text="Loading..." loading variant="goo" />`: 180 ms per character, four 1.8-second passes, no extra transitions.

[Watch the current goo loop](https://e-munn.github.io/text-loaders/film/). The previous vapor film remains in `media/inkling-vapor-sequence.mp4`: vapor formation → goo → staggered text → fill → staggered text → dot → vapor dissolution. The 4:3, 60 fps film is 11.85 seconds and loops through a clean black frame.

The vapor entrance and exit are rendered using the user-supplied [React Bits Pro Vapor Type](https://pro.reactbits.dev/docs/components/vapor-type) component. That proprietary component is **not part of the copyable loader library**; only the finished video is included here. The private rendering source is excluded from Git.
