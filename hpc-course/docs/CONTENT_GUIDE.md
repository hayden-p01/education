# Content guide

Gold-standard examples: `src/content/course-a/pages/Module00.tsx` (static figures, timeline, notes) and `Module01.tsx` (two animations, code, walkthrough, check, try-it). Copy their patterns.

## Anatomy of a page
- Each route has a page file under `src/content/<area>/pages/` with a **default export** component, and an entry in `src/content/<area>/index.ts` (path, number, title, chips, goal, `headings`, lazy `Component`). The shell renders breadcrumb, title block (number, title, chips, goal), "Mark as done" and prev/next. **Do not repeat those in the page.** The page body starts at the first `<H3>`.
- **Reading time.** The shell shows "≈ N min" on every page, computed at build time by `scripts/readingTime.ts` from the page source (prose at 200 words a minute, 2.5 minutes per interactive widget, 1 minute per code block). Never write it by hand. `scripts/readingTime.test.ts` fails any page over 35 minutes; aim for 20 to 30.
- Import shared pieces from `'../../../components'`: `Code, Note, Walk, Fig, Checks, Check, TryIt, Widget, Controls, Readout, Table, Chip, H3, RawSvg, ComingSoon, useAnimation, useUid, svg`.
- Wrap the page in `<div className="mNN">` (any unique class). Area CSS goes in `src/content/<area>/<area>.css`, imported by your pages, with every rule scoped under that class. Use only token variables (`var(--accent)`, `--heat`, `--ok`, `--surface`, `--sunk`, `--line`, `--muted`...), never literal colors.
- Colour words in captions: `--accent` is cyan (compute/instructions), `--heat` is magenta (memory/data), `--ok` is lime. The source said "blue" and "amber"; write "cyan" and "magenta".

## Components
| Component | Props |
|---|---|
| `<H3 id?>` | h3 with a hover "#" link. `id` defaults to `slugify(text)` |
| `<Code lang file>{String.raw`...`}</Code>` | `lang`: cpp, python, bash, text |
| `<Note kind label>` | `kind`: key (default), warn, mac. `label` has sensible defaults. Put `<p>`/`<ul>` inside |
| `<Walk><Walk.Step>..</Walk.Step></Walk>` | numbered steps (wrap in an `<h4>Walkthrough</h4>` yourself) |
| `<Fig caption wide controls readout ref id>` | figure frame with horizontal scroll. `wide` makes the svg min 680px. `controls`/`readout` go above/below the drawing |
| `<Checks title?>` + `<Check q>` | `q` is the question (string or JSX), children are the answer in `<p>` |
| `<TryIt label?>` | children are `<li>` items |
| `<Widget title>` | framed interactive block; inside use `.controls`, `.btn`, `.btnrow`, `.val`, `<Readout>` |
| `<Controls anim label showBack speeds>` | Play/Pause, Step, Reset, optional Back and speed select. Children = extra inputs |
| `<Readout ref live>` | monospace readout box |
| `<Table label?>` | wraps `<thead>`/`<tbody>`; `className="num"` on numeric `<td>` |
| `<Chip flynn?>` | inline chip |
| `<RawSvg markup>` | trusted raw SVG string, rendered verbatim |
| `useUid()` | page-unique id prefix for SVG marker ids |
| `svg` | `S, R, T, L, wipe, defs, restart, pct` helpers for imperative drawing |

Plain CSS classes also available in JSX: `.timeline`, `.flow` (`span.st`, `span.ar`), `.two > .card`, `.ladder > .rung`, `.refs`, `.foot`, `.tag` (`.stg`, `.coop`), `.tbl`, and all SVG classes `.s-box .s-panel .s-acc .s-accf .s-heat .s-heatf .s-ok .s-okf .s-mute .s-waste .s-pend .s-line .s-lineacc .s-lineheat .s-grid .s-dash .s-none .ah .ah-acc .ah-heat .t .t-s .t-b .t-h .t-acc .t-heat .t-on .mid .end .flash .slide`.

## Lesson elements (AGENTS.md)
Every page carries these, checked by `src/content/elements.test.ts`. Import them from `'../../../components'` (source: `src/components/Lesson.tsx`).

| Component | Rule |
|---|---|
| `<Refresher>` | Exactly one, the first child of the page's root div. Two or three lines in a `<p>` recalling what the page needs from earlier pages, with `<Link>`s. |
| `<GoesWrong title symptom cause fix>` | One to three per page: a real failure, the symptom you would see, why, and the fix. Optional short `<Code>` as children. |
| `<InTheWild title>` | Optional, up to two: how a real system (PyTorch, cuBLAS, NCCL, vLLM, TPU...) uses the idea. Every claim web-verified. |
| `<InPractice title?>` | Exactly one: what the page changes about how you build or choose systems. |
| `<ReadingPaper paper href read skip notation keyFigure claims>` | Guided reading where a key paper anchors the page. Required on the pages listed in `PAPER_PAGES` in the elements test. |
| `<FurtherReading items>` | Exactly one, at the end: 1 to 3 inline `{ title, href, why }` items, `why` a plain string. |
| `<Term id>` | Links a term's first use to `/glossary#id`. The id must exist in `src/content/glossary/`. |

The glossary lives in `src/content/glossary/*.ts`, one file per area. Each entry has `id` (kebab-case), `term`, optional `aka`, a plain one- or two-sentence `def`, and `where` (route plus an existing h3 id). It is searchable with ⌘K and on `/glossary`. Every term must be linked from at least one page.

Prerequisites go in the route tables: `buildsOn` (what the page truly needs) and `related` (optional context), both pointing only at earlier pages in reading order. `src/content/registry.test.ts` enforces this.

## Headings (search and mini TOC)
`headings` in `index.ts` lists the page's h3s: `heads("Text one", "Text two")`. `heads` uses `slugify`, and `<H3>` uses the same function, so ids match as long as the text is identical. For duplicate or very long texts give an explicit id on both sides: `heads(["my-id", "Text"])` and `<H3 id="my-id">`. Keep the list in page order and update it when you add or remove h3s. The ported sections already have the source's h3s pre-filled.

## Code blocks
Use a `String.raw` template so backslashes (`"\n"`) stay literal. Only two things need escaping inside the template: a backtick (`\``) and the sequence `${` (write `\${`). CUDA/C++ rarely hits either; Python f-strings with `${` never occur, but shell here-docs with backticks do. Start with a newline right after the opening backtick (it is trimmed). `{}` and `<` are safe inside the template. Keep the source's file label, including notes like `dot_avx2.cpp  (x86)`.

## Static SVG: JSX or RawSvg?
- **Small or regular figures** (loops of lanes, a few boxes): write JSX. Convert `class` to `className`, `stroke-width`-style attributes to camelCase, numeric attributes to `{n}`, `marker-end="url(#a)"` to `markerEnd={`url(#${id})`}`, `refX/refY/markerWidth/markerHeight` as numbers. Use `useUid()` for marker ids. `FlynnFigure` in Module00 shows this, with arrays to generate repeated boxes.
- **Large hand-drawn diagrams**: paste the original markup into a `String.raw` constant and render `<RawSvg markup={...} />` inside `<Fig>`. It is verbatim, so markers need page-unique ids if the same page has other figures with the same marker ids. Do not put untrusted input in it. The nested-levels figure in Module00 shows this.
- Both go inside `<Fig caption={...}>`. The `<svg>` must keep `role="img"` and its `aria-label`.

## Animations and widgets
Port the source's imperative drawing nearly as-is:
1. `const svgRef = useRef<SVGSVGElement>(null)`; render `<svg ref={svgRef} viewBox=... role="img" aria-label=... />` (empty).
2. Call `useAnimation({ steps, onFrame, intervalMs, hold?, initialSpeed?, initial?, autoplay? })`. `steps` is the index of the last frame (frames are `0..steps`). `onFrame(t, steps)` draws frame `t` into the svg using `svg.wipe/R/T/L/defs` and may return an HTML string for the readout (own trusted markup, same as the source's `render`).
3. Render `<Fig ref={anim.ref} controls={<Controls anim={anim} speeds={[1,2,4]}>extra inputs</Controls>} readout={<Readout ref={anim.readout} />} caption=...>`. `anim.ref` makes it autoplay only while 30% visible, pause when off screen, and never autoplay with reduced motion (it then rests on the finished frame). `anim.readout` receives the returned HTML.
4. If a checkbox/select changes what is drawn or the frame count, keep it in React state and call `refresh` from an effect (`const { refresh } = anim; useEffect(() => refresh(), [dep, refresh])`). Module01's dependency toggle does this.
5. No `document.getElementById`, no globals, no timers of your own. Marker ids via `useUid()` (`${uid}m1`).
6. Widgets with sliders and no frame sequence (roofline, Amdahl): keep inputs in React state and redraw in a `useEffect` (draw into a ref'd svg and set a `<Readout>`'s innerHTML via ref), or build the svg declaratively. Wrap in `<Widget title>`.
The hook API: returns `ref, readout, t, steps, playing, speed, setSpeed, play, pause, toggle, step, back, reset, goto, redraw, refresh`.

## Links
Internal links use react-router: `import { Link } from 'react-router-dom'` then `<Link to="/course/02-memory-roofline">module 02</Link>`, or with an anchor `to="/deep/matmul/k3-shared-memory#tile-loop"`. Replace every claude.ai artifact URL with the matching route. Routes are listed in `src/content/*/index.ts`.

## JSX gotchas
`class` is `className`, `for` is `htmlFor`. Literal `{`, `}`, `<`, `>` in text: write `{'{'}`, `{'}'}`, `&lt;`, `&gt;` (or `{'<'}`). `&amp;&amp;` can be written as plain `&&`. Use `{" "}` for significant whitespace at line ends. Put fragments `<>..</>` in `caption`/`q` props when they contain markup.

## Writing rules
Plain, active voice. No em-dash asides. No filler. Port faithfully; fix real bugs only.

## Checks before reporting
`npx tsc --noEmit -p tsconfig.app.json 2>&1 | grep src/content/<area>`, then
`npx vite build --outDir <scratchpad>/build-<area> --emptyOutDir`. Note: a missing CSS import is not caught by tsc, only by the build.
