# Content guide

Course: "Pixels to Worlds", computer vision for AI engineers. Every core page and case-study chapter is written in full. The optional advanced track (`src/content/advanced`, 13 lessons) is written in full too. Use this guide to edit a page or add one. `docs/OUTLINE.md` is the spec and `docs/CONVENTIONS.md` fixes the geometry.

## Areas and ownership
Each content area owns only its folder. Do not edit another area's files, the shell (`src/app`), the shared components or `areas.ts` unless the overseer asks.

| Area | Folder | Routes |
|---|---|---|
| Course part 1, Foundations | `src/content/part1` | `/course/00` to `03` |
| Course part 2, Learned perception | `src/content/part2` | `/course/04` to `07` |
| Course part 3, Frontier | `src/content/part3` | `/course/08` to `11` |
| Advanced track (optional) | `src/content/advanced` | `/course/02a` to `/course/10e` |
| Case study 1, shelf counting | `src/content/shelf` | `/deep/shelf/01` to `06` |
| Case study 2, fall detection | `src/content/fall` | `/deep/fall/01` to `05` |
| Case study 3, food portions | `src/content/food` | `/deep/food/01` to `05` |

Page files are named `<prefix><NN><CamelTitle>.tsx` with prefix `M` (modules), `A` (advanced lessons, e.g. `A07aOpticalFlow.tsx`), `S` (shelf), `F` (fall) and `D` (food, "dish"). Modules 01 to 08 and advanced 02A and 10E are split into parts numbered `NN.1` and `NN.2`. The page file of a part puts the part number after an underscore: `M02_1FiltersAndEdges.tsx`, `M02_2FeaturesAndHomography.tsx`, `A02a_1FourierAndAliasing.tsx`, `A10e_2GenerativePolicies.tsx`. A route is `/course/02-1-filters-and-edges` (advanced `/course/02a-1-fourier-and-aliasing`), and the entry `number` is `"02.1"` (advanced `"02A.1"`).

## Anatomy of a page
- Each route has a page file under `src/content/<area>/pages/` with a **default export** component, and an entry in `src/content/<area>/index.ts` (path, number, title, chips, goal, `part`, `prereqs`, `status`, `headings`, lazy `Component`; optional `short`, `related`). Never set `minutes` by hand: `scripts/readingTime.ts` computes it at build time from the page source (prose at 200 words a minute, 2.5 minutes per widget, 1 minute per code block) and the shell shows it as the estimated reading time. The shell renders breadcrumb, title block (eyebrow, Outline badge, title, chips, goal, prerequisites), the page body, a derived "Used in" box, "Mark as done" and prev/next. **Do not repeat those in the page.** The page body starts at the first `<H3>`.
- `path`, `number`, `title`, `part` and `prereqs` are fixed by the manifest. Do not change them. When the page is finished, leave `status` unset. Set `status: 'outline'` only for a page that is still an outline. The registry test requires that no page is an outline.
- **Advanced lessons** add `track: 'advanced'`, `parent` (the core lesson they follow: part 1 or part 2 of a split module, or the unsplit module), a fractional `order` (so they sort right after the parent), `related` (optional context, shown as "Related (optional)"), and `background` (lessons of the sibling Linear Algebra course as `{ la: '/course/...', why }`; the route must exist in `src/content/laRoutes.ts`, and the page renders it as a plain cross-app link with "(LA advanced)" for LA advanced lessons). Their `prereqs` are shown as "Builds on" and list only what the lesson truly needs. Both lists may point only at earlier pages. Advanced lessons render only in advanced mode, except by direct URL, and core pages point to them with `<GoDeeper to="/course/<route>#<h3-id>">one sentence</GoDeeper>` at the end of the relevant section.
- **Split routes and redirects.** The routes that were split into parts, and the parts each one became, live in `src/content/redirects.ts` (`SPLIT_ROUTES`). Every old URL (for example `/course/02-classical-vision`) redirects to the part that holds the linked heading, or to part 1, and progress saved under the old route migrates to its parts. Add a new split there, never delete an old route from the list, and link internally only to the part routes.
- **Builds on and Related.** On every page, `prereqs` render as "Builds on" and list only what the page truly needs; optional `related` renders as "Related (optional)". Both may point only at earlier pages (a case-study chapter may point at any core module and at earlier chapters of its own study), and core pages never list advanced pages.
- **`prereqs` are fixed and "Used in" is derived.** A page's "Used in" box lists every deep-dive chapter whose `prereqs` include that page. `usedIn(path)` in `src/content/registry.ts` computes it. Never write it by hand. For a deep-dive chapter, prerequisites that are course modules show as "Builds on".
- Import shared pieces from `'../../../components'`: `Code, Note, Walk, Fig, Checks, Check, TryIt, Widget, Controls, Readout, Table, Chip, H3, RawSvg, M, Math, Slider, Toggle, Select, useAnimation, useSweep, useUid, svg`, and the geometry helpers from `geom.ts` (same barrel).
- Wrap the page in `<div className="mNN">` (any unique class; outline pages use `outline-page`). Area CSS goes in `src/content/<area>/<area>.css`, imported by your pages, with every rule scoped under that class. Use only token variables (`var(--accent)`, `--heat`, `--ok`, `--surface`, `--sunk`, `--line`, `--muted`...), never literal colors.
- Colour words in captions: `--accent` is cyan, `--heat` is magenta, `--ok` is lime in the dark (Neon) theme; the light theme uses darker shades.
- **Code examples are Python** (`lang="python"`: PyTorch, OpenCV, NumPy). Use C++ (`lang="cpp"`) only for deployment notes.

## Components (finished pages)
| Component | Props |
|---|---|
| `<H3 id?>` | h3 with a hover "#" link. `id` defaults to `slugify(text)` |
| `<Code lang file>{String.raw`...`}</Code>` | `lang`: cpp, python, bash, text |
| `<Note kind label>` | `kind`: key (default), warn, mac. `label` has sensible defaults. Put `<p>`/`<ul>` inside |
| `<Walk><Walk.Step>..</Walk.Step></Walk>` | numbered steps (wrap in an `<h4>Walkthrough</h4>` yourself) |
| `<Fig caption wide controls readout ref id>` | figure frame with horizontal scroll. `wide` makes the svg min 680px. `controls`/`readout` go above/below the drawing |
| `<Checks title?>` + `<Check q>` | `q` is the question (string or JSX), children are the answer in `<p>` |
| `<TryIt label?>` | children are `<li>` items |
| `<Controls anim label showBack speeds>` | Play/Pause, Step, Reset, optional Back and speed select. Children = extra inputs |
| `<Readout ref live>` | monospace readout box |
| `<Table label?>` | wraps `<thead>`/`<tbody>`; `className="num"` on numeric `<td>` |
| `<M>{String.raw`...`}</M>` | inline KaTeX math (TeX source as a string child) |
| `<Math label?>{String.raw`...`}</Math>` | display KaTeX math, centered, scrolls sideways; `label` is a right-aligned tag such as `"(1)"` |
| `<Slider label min max step value onChange format? unit?>` | labelled range input with a mono value and `aria-valuetext` |
| `<Toggle label checked onChange>` | labelled checkbox |
| `<Select label value options onChange>` | labelled select; `options` is values or `{ value, label }[]` |
| `useSweep({ from, to, steps, value, setValue, intervalMs?, autoplay?, onFrame? })` | parameter sweep on top of `useAnimation`; returns the `AnimationApi` for `<Controls>` |
| `<Widget title id?>` | framed interactive block, renders `data-widget` |
| `<Fig ...>` | renders `data-fig` |
| `<Chip flynn?>` | inline chip |
| `<RawSvg markup>` | trusted raw SVG string, rendered verbatim |
| `useUid()` | page-unique id prefix for SVG marker ids |
| `svg` | `S, R, T, L, wipe, defs, restart, pct` helpers for imperative drawing |
| `<Refresher>` | two or three lines at the top of a lesson recalling what it needs, with links to earlier pages. One per lesson, before the first H3 |
| `<InTheWild title>` | a real, verified application of the idea |
| `<GoesWrong title symptom cause fix>` | "How this goes wrong": a common mistake, what you see, why, and the fix |
| `<ReadingPaper paper href read skip notation keyFigure claims>` | guided reading of the lesson's key paper: sections to read and skip, notation map rows `[paper, lesson, meaning]`, the one figure that matters, and `[claim, evidence]` rows |
| `<FurtherReading items>` | one to three links `{ title, href, why }`, each with one line on why it is worth the time |
| `<Term id>` | links a term's first use to `/glossary#id`, with the definition as a tooltip |

Plain CSS classes also available in JSX: `.timeline`, `.flow` (`span.st`, `span.ar`), `.two > .card`, `.ladder > .rung`, `.refs`, `.foot`, `.tag` (`.stg`, `.coop`), `.tbl`, and all SVG classes `.s-box .s-panel .s-acc .s-accf .s-heat .s-heatf .s-ok .s-okf .s-mute .s-waste .s-pend .s-line .s-lineacc .s-lineheat .s-grid .s-dash .s-none .ah .ah-acc .ah-heat .t .t-s .t-b .t-h .t-acc .t-heat .t-on .mid .end .slide`.

## Glossary
The glossary lives in `src/content/glossary`: `core.ts` for terms defined in core modules and case studies, and `advanced/<code>.ts` (for example `advanced/a07a.ts`) for terms first defined in an advanced lesson. Each entry is `{ id, term, aka?, def, where }`: a kebab-case id unique across the glossary, a plain one- or two-sentence definition (no TeX or markup), and `where`, the route plus `#h3-id` of the defining section. Terms from advanced lessons are marked advanced automatically, and the /glossary page and ⌘K search show them only in advanced mode. Link a term's first use in its lesson with `<Term id="...">`. Core pages never link advanced terms. `src/content/glossary/glossary.test.ts` enforces all of this. It also checks the lesson elements: each finished advanced lesson has one Refresher, In the wild, How this goes wrong, Reading the paper, Further reading, three Check questions and at least five glossary terms. Each core module and case-study chapter has one Refresher (before the first H3), one to three How this goes wrong boxes, one Further reading, at most one Reading the paper, an "In practice" takeaway (a `<Note label="In practice">`, an H3 starting "In practice", or an existing takeaway section listed in the test), three or four Check questions, and at least five (modules) or three (chapters) distinct `<Term>` links. Modules 01 to 11 also need In the wild and Reading the paper; module 00 and the chapters add them only where they fit.

## Headings (search and mini TOC)
`headings` in `index.ts` lists the page's h3s: `heads("Text one", "Text two")`. `heads` uses `slugify`, and `<H3>` uses the same function, so ids match as long as the text is identical. For duplicate or very long texts give an explicit id on both sides: `heads(["my-id", "Text"])` and `<H3 id="my-id">`. Keep the list in page order and update it when you add or remove h3s. `src/content/headings.test.tsx` renders every page and fails if the rendered h3 ids differ from `headings`, so it catches drift. The outline pages already have the planned h3s pre-filled.

## Code blocks
Use a `String.raw` template so backslashes (`"\n"`) stay literal. Only two things need escaping inside the template: a backtick (`\``) and the sequence `${` (write `\${`). CUDA/C++ rarely hits either; Python f-strings with `${` never occur, but shell here-docs with backticks do. Start with a newline right after the opening backtick (it is trimmed). `{}` and `<` are safe inside the template. Keep the source's file label, including notes like `dot_avx2.cpp  (x86)`.

## Static SVG: JSX or RawSvg?
- **Small or regular figures** (loops of lanes, a few boxes): write JSX. Convert `class` to `className`, `stroke-width`-style attributes to camelCase, numeric attributes to `{n}`, `marker-end="url(#a)"` to `markerEnd={`url(#${id})`}`, `refX/refY/markerWidth/markerHeight` as numbers. Use `useUid()` for marker ids. Use arrays to generate repeated boxes.
- **Large hand-drawn diagrams**: paste the original markup into a `String.raw` constant and render `<RawSvg markup={...} />` inside `<Fig>`. It is verbatim, so markers need page-unique ids if the same page has other figures with the same marker ids. Do not put untrusted input in it.
- Both go inside `<Fig caption={...}>`. The `<svg>` must keep `role="img"` and its `aria-label`.

## Animation mechanics (useAnimation)
Port the source's imperative drawing nearly as-is:
1. `const svgRef = useRef<SVGSVGElement>(null)`; render `<svg ref={svgRef} viewBox=... role="img" aria-label=... />` (empty).
2. Call `useAnimation({ steps, onFrame, intervalMs, hold?, initialSpeed?, initial?, autoplay? })`. `steps` is the index of the last frame (frames are `0..steps`). `onFrame(t, steps)` draws frame `t` into the svg using `svg.wipe/R/T/L/defs` and may return an HTML string for the readout (own trusted markup, same as the source's `render`).
3. Render `<Fig ref={anim.ref} controls={<Controls anim={anim} speeds={[1,2,4]}>extra inputs</Controls>} readout={<Readout ref={anim.readout} />} caption=...>`. `anim.ref` makes it autoplay only while 30% visible, pause when off screen, and never autoplay with reduced motion (it then rests on the finished frame). `anim.readout` receives the returned HTML.
4. If a checkbox/select changes what is drawn or the frame count, keep it in React state and call `refresh` from an effect (`const { refresh } = anim; useEffect(() => refresh(), [dep, refresh])`). A toggle that changes the frame count does this.
5. No `document.getElementById`, no globals, no timers of your own. Marker ids via `useUid()` (`${uid}m1`).
6. Widgets with sliders and no frame sequence (a threshold or a calculator): keep inputs in React state and redraw in a `useEffect` (draw into a ref'd svg and set a `<Readout>`'s innerHTML via ref), or build the svg declaratively. Wrap in `<Widget title>`.
The hook API: returns `ref, readout, t, steps, playing, speed, setSpeed, play, pause, toggle, step, back, reset, goto, redraw, refresh`.

## Links
Internal links use react-router: `import { Link } from 'react-router-dom'` then `<Link to="/course/01-1-the-camera-model#intrinsics-k">lesson 01.1</Link>`, or with an anchor `to="/deep/shelf/04-shelf-geometry#rectifying-with-a-homography"`. Routes are listed in `src/content/*/index.ts`.

## JSX gotchas
`class` is `className`, `for` is `htmlFor`. Literal `{`, `}`, `<`, `>` in text: write `{'{'}`, `{'}'}`, `&lt;`, `&gt;` (or `{'<'}`). `&amp;&amp;` can be written as plain `&&`. Use `{" "}` for significant whitespace at line ends. Put fragments `<>..</>` in `caption`/`q` props when they contain markup.

## Writing rules
Plain, active voice. No em-dash asides. No filler.

## Page anatomy for a finished page
- The H3 sections from `docs/OUTLINE.md` (keep `headings` and `<H3>` in sync).
- Real prose: explain, then show a worked numeric example. No bullet-list stand-ins for explanation.
- `<Code lang="python" file="...">` blocks that run as written.
- `<Fig>` figures: JSX SVG using the svg classes and tokens.
- `<Note>` for asides and warnings, `<Walk>` for line-by-line walkthroughs of code, `<Table>` for comparisons.
- `<TryIt>` where hands-on practice helps.
- One `<Checks>` block at the end: `<Check q>` with the answer in `<p>`. Use the outline's questions plus at most one more.
- When the page is complete, delete `status: 'outline'` from its entry in `index.ts`. No `Planned`, `Covers`, `Questions`, `UM` or `UEq` may remain in a finished page (they are deprecated outline components).

## Math
Use `<M>` (inline) and `<Math>` (display). The TeX is a `String.raw` template string, so a backslash is literal; only a backtick and `${` need escaping. JSX braces inside the template are not an issue.

```tsx
<p>The intrinsics are <M>{String.raw`K = \begin{bmatrix} f_x & 0 & c_x \\ 0 & f_y & c_y \\ 0 & 0 & 1 \end{bmatrix}`}</M>.</p>
<Math label="(1)">{String.raw`\mathbf{x} \simeq K \,[R \mid \mathbf{t}]\, \mathbf{X}`}</Math>
<Math>{String.raw`\begin{aligned} u &= f_x \frac{X}{Z} + c_x \\ v &= f_y \frac{Y}{Z} + c_y \end{aligned}`}</Math>
```
- Transpose is `^\top`, equality up to scale is `\simeq`, homogeneous vectors are `\mathbf{x}`, `\mathbf{X}`. Matrices use `bmatrix`, multi-line equations use `aligned`.
- Symbols must match `docs/CONVENTIONS.md` (`K`, `R`, `\mathbf{t}`, `E`, `F`, `H`, `C = -R^\top \mathbf{t}`).
- Bad TeX renders as a red `code.katex-error` and fails the heading test, so run it.
- KaTeX inherits the text color in both themes; do not set colors.

## Widgets
Contract: every interactive is a `<Widget title>` or a `<Fig>` driven by `useAnimation` (sequence) or `useSweep` (parameter) plus `<Controls>`. Play, Step, Reset and reduced motion then behave the same everywhere, and the verifier can drive them.
- Never use your own timers, globals or `document.getElementById`.
- Draw in an SVG using tokens and svg classes, never literal colors.
- Use `geom.ts` for all camera math so modules agree: `project`, `backproject`, `lookAt`, `rotYPR`, `fundamental`, `epiline`, `homographyDLT`, `planeHomography`, `ransac`, `hungarian`, `iou`, and so on. They follow `docs/CONVENTIONS.md` exactly (`project` returns `{ u, v, z }`; cull `z <= 0`).
- Use the seeded `rng(seed)` (and `gaussian(rng)`) for random scenes so the drawing is deterministic.
- The widget must fit at 400px wide: use a `viewBox` that scales, or `<Fig wide>` for a horizontal scroll.
- Respect reduced motion (the hooks do; do not add your own autoplay).
- Readouts go in `<Readout>`.
- Sweep widgets (a slider drives a parameter) use `useSweep`, which defaults to `autoplay: false`, so a page never moves parameters on its own. Sequence widgets keep autoplay-on-visible.

```tsx
const [f, setF] = useState(800)
const anim = useSweep({ from: 300, to: 1500, steps: 12, value: f, setValue: setF })
return (
  <Widget title="Focal length" id="focal">
    <Controls anim={anim}>
      <Slider label="f" min={300} max={1500} step={10} value={f} onChange={setF} unit="px" />
    </Controls>
    <svg viewBox="0 0 640 480" role="img" aria-label="...">{/* draw with project(...) */}</svg>
    <Readout live>FOV = {...}</Readout>
  </Widget>
)
```
Reset restores the value the widget had at mount. Moving the slider by hand pauses a running sweep.

## Python code
- Code must run as written on Python 3.12 with numpy, opencv-contrib-python-headless, torch, torchvision, scipy and onnxruntime.
- Make it self-contained: synthesize inputs with NumPy or cv2 drawing instead of reading files you do not ship.
- Where a snippet needs pretrained weights or a large package (ultralytics, transformers, segment-anything), say so in a first-line comment, check the API against current docs, and keep it short.
- Test environment: `/private/tmp/claude-501/-Users-duchiep-coding/a8e9e15a-540b-423c-87db-8b7ed1e6f45f/scratchpad/cv/pyenv/bin/python`.

## Conventions
`docs/CONVENTIONS.md` is the single source for axes, symbols, units and OpenCV conventions. It overrides anything else in this guide, in the outline, or in your memory of a library's habits. A page that needs a different convention says so and shows the conversion.

## Checks before reporting
- `npx tsc --noEmit -p tsconfig.app.json 2>&1 | grep src/content/<area>`
- `npx vitest run src/content -t "<route prefix>"` runs only your routes' heading tests (for example `-t "/course/04"`), including the no-`.katex-error` check, while other agents work.
- `npm test` for everything, then `npx vite build --outDir <scratchpad>/build-<area> --emptyOutDir`. A missing CSS import is not caught by tsc, only by the build.
