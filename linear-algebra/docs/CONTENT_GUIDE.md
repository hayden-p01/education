# Content guide

Course: "Grids to Gradients", linear algebra for AI engineers, from the picture to the formula. Use this guide to edit a page or add one. `docs/OUTLINE.md` is the spec and `docs/CONVENTIONS.md` fixes the notation, shapes and code mapping.

## Areas and ownership
Each content area owns only its folder. Do not edit another area's files, the shell (`src/app`), the shared components or `areas.ts` unless the overseer asks.

| Area | Folder | Routes |
|---|---|---|
| Part 1, What a matrix is | `src/content/part1` | `/course/00` to `05b` (00, 01, 02, 03, 04, 05A, 05B) |
| Part 1, lesson 02T | `src/content/tensors` | `/course/02t-arrays-and-tensors` (between 02 and 03, `order: 2.5`) |
| Part 2, Length, angle and best fits | `src/content/part2` | `/course/06` to `09` |
| Part 3, The structure inside a matrix | `src/content/part3` | `/course/10a` to `13` (10A, 10B, 11, 12A, 12B, 13) |
| Part 4, Calculus meets linear algebra | `src/content/part4` | `/course/14` to `17` (14, 15A, 15B, 16A, 16B, 17) |
| Deep dives | `src/content/deep` | `/deep/camera-matrix`, `/deep/fourier`, `/deep/neural-networks` |
| Advanced track A1 to A4 | `src/content/adv1` | `/advanced/random-projections`, `why-spectral-and-svd`, `matrix-norms`, `randomized-svd` |
| Advanced track A5 to A8 | `src/content/adv2` | `/advanced/kronecker-and-vec`, `lie-groups`, `sparse-and-schur`, `iterative-solvers` |
| Glossary | `src/content/glossary` | `/glossary` (one terms file per area: `part1.ts`, `tensors.ts`, ..., `adv2.ts`) |

Page files are named `<prefix><NN><CamelTitle>.tsx` with prefix `A` for advanced lessons (`A6LieGroups.tsx`, number `'A6'`) and `M` (lessons, for example `M02MatrixAsFunction.tsx`; split lessons add a lowercase letter, `M12aSvd.tsx`, with number `'12A'` and path `/course/12a-svd`) and `D` (deep dives, numbered `D1` to `D3`, for example `D1CameraMatrix.tsx`). Each deep dive is a single page.

## Anatomy of a page
- Each route has a page file under `src/content/<area>/pages/` with a **default export** component, and an entry in `src/content/<area>/index.ts` (path, number, title, chips, goal, `part`, `prereqs`, `related`, `cv`, `status`, `headings`, lazy `Component`). The shell renders breadcrumb, title block (eyebrow, Outline badge, reading time, title, chips, goal, "Builds on" and "Related"), the page body, the derived "Used in the deep dives" box, the "Used in Pixels to Worlds" box, "Mark as done" and prev/next. **Do not repeat those in the page.** The page body starts at the first `<H3>`.
- `path`, `number`, `title`, `part` and `prereqs` are fixed by the manifest. Do not change them. `status: 'outline'` marks a page that is still an outline. Every page is finished now and leaves `status` unset; the registry and elements tests require it.
- **`prereqs` ("Builds on") list only what a lesson truly needs, and always point at earlier lessons** (a test enforces it). **`related` lists optional helpful pages**, earlier or later, never repeating a `prereqs` entry. "Used in the deep dives" is derived: `usedIn(path)` in `src/content/registry.ts` lists every deep dive whose `prereqs` include the page. Never write it by hand.
- **One sitting per lesson.** Aim for 20 to 30 minutes. `minutes` is computed at build time by `scripts/readingTime.ts` from the page source (prose at 200 words a minute, 2.5 minutes per interactive widget, 1 minute per code block); never write it by hand. `scripts/readingTime.test.ts` fails any lesson over 35 minutes. A lesson has 3 to 5 H3s. If it grows past 30 minutes, split it into A and B lessons rather than packing it in.
- **`cv` lists the Pixels to Worlds routes that rely on the page**, for example `cv: ['/course/01-image-formation']`. Every value must be a key of `CV_COURSE` in `src/content/cvCourse.ts`. The shell renders them as a "Used in Pixels to Worlds" box with plain links into the sibling app (`cvHref`). Add a route only when the cv page really uses the idea.
- Import shared pieces from `'../../../components'`: `Code, Note, Walk, Fig, Checks, Check, TryIt, Widget, Controls, Readout, Table, Chip, H3, RawSvg, M, Math, Slider, Toggle, Select, InTheWild, useAnimation, useSweep, useUid, svg`, and the 2×2 helpers from `linalg.ts` (same barrel).
- Wrap the page in `<div className="mNN">` (any unique class; outline pages use `outline-page`). Area CSS goes in `src/content/<area>/<area>.css`, imported by your pages, with every rule scoped under that class. Use only token variables (`var(--accent)`, `--heat`, `--ok`, `--surface`, `--sunk`, `--line`, `--muted`...), never literal colors.
- Colour words in captions: `--accent` is cyan, `--heat` is magenta, `--ok` is lime in the dark (Neon) theme; the light theme uses darker shades.
- **Code examples are Python, NumPy first.** Short checks that a reader can run and compare with the picture. Use PyTorch only where autograd or `nn.Linear` is the point. Set `lang="python"`.

## Page pattern
Each lesson follows the same arc (see also the repo-wide `AGENTS.md`). The order is a guide, not a template to fill blindly.
1. **A question first.** Open with the concrete question the page answers.
2. **The picture.** A figure or widget before any formula: what the object does to the grid, the arrows or the data.
3. **Predict.** Ask the reader to guess what a case will do before showing it (a `<Note kind="question">` or a `<TryIt>` item).
4. **The formula.** State it after the picture, with the symbols from `docs/CONVENTIONS.md`. Derive only one or two results per lesson, the ones that carry the insight; state the rest as a result plus its intuition. No proof chains.
5. **A NumPy check.** A short `<Code lang="python">` that reproduces a number from the picture.
6. **In the wild.** One or more `<InTheWild>` callouts with a verified real use in CS or AI.
7. **Practical takeaway.** A `<Note label="Practical takeaway">`: what this changes about how you build or choose systems.
8. **Check yourself.** One `<Checks>` block at the end with three questions that test understanding.

Widgets: 2 to 4 per lesson, counting widgets inside In-the-wild callouts. Widgets that share a setup become one widget with modes. A widget must teach something a static figure cannot.

Outline components: `<Planned>`, `<Covers>`, `<Questions>` and `<InTheWild draft>` (`src/components/Outline.tsx`) belong to the outline phase, which is over. A new page may start with them while it is drafted, but a finished page may not contain them. `src/content/elements.test.ts` enforces the finished-lesson counts and order: one refresher before the first section, 3 to 5 sections, 1 or 2 derivations (`<h4>Derivation: ...</h4>`), 2 to 4 widgets, 1 to 3 "How this goes wrong" boxes, at least one In the wild, at least one Python block, one Further reading with at most three links, at most one paper guide (exactly one in an advanced lesson), a practical takeaway and one `<Checks>` block with three questions.

## Lesson elements, advanced track and glossary
- **Fill-phase components** (`src/components/Lesson.tsx`, shared design with Pixels to Worlds): `<Refresher>` (children: two or three lines with links), `<GoesWrong title symptom cause fix>`, `<FurtherReading items={[{ title, href, why }]}>` (at most three), `<ReadingPaper paper href read skip notation keyFigure claims>`, `<Term id>` (links a term's first use to `/glossary#id`, with the definition as a tooltip). They replace the matching `Planned` kinds when a page is written.
- **Advanced track.** Advanced lessons have `track: 'advanced'`, `parent` (the core lesson they follow), a path under `/advanced/`, number `A1` to `A8`, and an `order` just above the parent's. With advanced mode off (the default, stored in `localStorage['linear-algebra-advanced-mode']`) they are hidden from the sidebar, search, prev/next, progress and "Used in", and the course is exactly the core course. Direct URLs always work and show a banner with a "Turn on advanced mode" button. Core lessons never list an advanced lesson in Builds on or Related (a test enforces it).
- **Go deeper.** `<GoDeeper to="/advanced/<slug>#<h3-id>">One sentence.</GoDeeper>` at the end of a core section points at one section of an advanced lesson. It renders nothing while the mode is off. Targets are checked by `elements.test.ts`.
- **Glossary.** Each area keeps its terms in `src/content/glossary/<area>.ts` as `{ id, term, aka?, def, where }`: `id` kebab-case, `def` one or two plain sentences (no TeX or markup), `where` the defining lesson and H3 (`/course/05a-column-and-null-space#...`). Link the first use with `<Term id>`. Terms from `adv1`/`adv2` are marked advanced and hidden with the mode off. The `/glossary` page lists and filters them, and ⌘K search indexes them with their `aka` names. `glossary.test.ts` checks ids, targets, plain definitions and that every term is linked from a page.

## Components (finished pages)
| Component | Props |
|---|---|
| `<H3 id?>` | h3 with a hover "#" link. `id` defaults to `slugify(text)` |
| `<Code lang file>{String.raw`...`}</Code>` | `lang`: python, bash, text |
| `<Note kind label>` | `kind`: key (default), warn, mac, question. `label` has sensible defaults. Put `<p>`/`<ul>` inside. `question` is a "predict first" prompt |
| `<InTheWild title field draft label>` | callout for a real application. `title` is the headline, `field` the area ("Search", "Vision", "LLMs", "Robotics", "Graphics"), `draft` shows a dashed frame and a "Draft" badge. Children are prose and optionally a small `<Fig>` |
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
| `<Chip>` | inline chip |
| `<RawSvg markup>` | trusted raw SVG string, rendered verbatim |
| `useUid()` | page-unique id prefix for SVG marker ids |
| `svg` | `S, R, T, L, wipe, defs, restart, pct` helpers for imperative drawing |

Plain CSS classes also available in JSX: `.timeline`, `.flow` (`span.st`, `span.ar`), `.two > .card`, `.ladder > .rung`, `.refs`, `.foot`, `.tag`, `.tbl`, and all SVG classes `.s-box .s-panel .s-acc .s-accf .s-heat .s-heatf .s-ok .s-okf .s-mute .s-waste .s-pend .s-line .s-lineacc .s-lineheat .s-grid .s-dash .s-none .ah .ah-acc .ah-heat .t .t-s .t-b .t-h .t-acc .t-heat .t-on .mid .end .slide`.

## linalg.ts: 2×2 helpers for widgets
`src/components/linalg.ts` (exported from the components barrel) holds the small 2D linear algebra every widget shares, so lessons agree. A `Vec2` is `[x, y]`. A `Mat2` is `[a, b, c, d]` in row-major order, that is the matrix with rows `(a, b)` and `(c, d)`, acting on column vectors.

Exports: `Vec2`, `Mat2`, `mat2`, `fromColumns`, `columns`, `apply`, `mul`, `det`, `transpose`, `inverse`, `rotation`, `scaling`, `diag`, `lerpMat`, `dot`, `norm`, `cross`, `eig2`, `svd2`, `unitCircle`, `fmt`, `fmtMat` (and the constant `I2`, plus the `Eig2` and `Svd2` types).

- `apply(m, v)` is `m v`. `mul(a, b)` is `a b`, which applies `b` first.
- `inverse` returns `null` for a singular matrix. `lerpMat(a, b, t)` interpolates entries and is how widgets animate a map.
- `eig2` returns real eigenvalues and eigenvectors, or `{ kind: 'complex', re, im }` for a rotation-like matrix. `svd2` returns the singular values and the rotations of a 2×2 matrix. `unitCircle(n)` returns points for the circle-to-ellipse picture.
- `fmt` and `fmtMat` format numbers for readouts. Use them instead of `toFixed` so signs and `-0` print consistently.
- Tests live in `linalg.test.ts`. Add a helper there, not in a page.

## Headings (search and mini TOC)
`headings` in `index.ts` lists the page's h3s: `heads("Text one", "Text two")`. `heads` comes from `src/content/slug.ts` and uses `slugify`, and `<H3>` uses the same function, so ids match as long as the text is identical. For duplicate or very long texts give an explicit id on both sides: `heads(["my-id", "Text"])` and `<H3 id="my-id">`. Keep the list in page order and update it when you add or remove h3s. `src/content/headings.test.tsx` renders every page and fails if the rendered h3 ids differ from `headings`, so it catches drift.

## Code blocks
Use a `String.raw` template so backslashes stay literal. Only two things need escaping inside the template: a backtick (`\``) and the sequence `${` (write `\${`). Start with a newline right after the opening backtick (it is trimmed). `{}` and `<` are safe inside the template.

## Static SVG: JSX or RawSvg?
- **Small or regular figures** (a grid, a few arrows): write JSX. Convert `class` to `className`, `stroke-width`-style attributes to camelCase, numeric attributes to `{n}`, `marker-end="url(#a)"` to `markerEnd={`url(#${id})`}`. Use `useUid()` for marker ids. Use arrays to generate repeated lines.
- **Large hand-drawn diagrams**: paste the markup into a `String.raw` constant and render `<RawSvg markup={...} />` inside `<Fig>`. It is verbatim. Do not put untrusted input in it.
- Both go inside `<Fig caption={...}>`. The `<svg>` must keep `role="img"` and its `aria-label`.

## Animation mechanics (useAnimation)
1. `const svgRef = useRef<SVGSVGElement>(null)`; render `<svg ref={svgRef} viewBox=... role="img" aria-label=... />` (empty).
2. Call `useAnimation({ steps, onFrame, intervalMs, hold?, initialSpeed?, initial?, autoplay? })`. `steps` is the index of the last frame (frames are `0..steps`). `onFrame(t, steps)` draws frame `t` into the svg using `svg.wipe/R/T/L/defs` and may return an HTML string for the readout.
3. Render `<Fig ref={anim.ref} controls={<Controls anim={anim} speeds={[1,2,4]}>extra inputs</Controls>} readout={<Readout ref={anim.readout} />} caption=...>`. `anim.ref` makes it autoplay only while 30% visible, pause when off screen, and never autoplay with reduced motion (it then rests on the finished frame).
4. If a checkbox or select changes what is drawn or the frame count, keep it in React state and call `refresh` from an effect (`const { refresh } = anim; useEffect(() => refresh(), [dep, refresh])`).
5. No `document.getElementById`, no globals, no timers of your own.
6. Widgets with sliders and no frame sequence: keep inputs in React state and redraw in a `useEffect`, or build the svg declaratively. Wrap in `<Widget title>`.

The hook returns `ref, readout, t, steps, playing, speed, setSpeed, play, pause, toggle, step, back, reset, goto, redraw, refresh`.

## Widgets
Contract: every interactive is a `<Widget title>` or a `<Fig>` driven by `useAnimation` (sequence) or `useSweep` (parameter) plus `<Controls>`. Play, Step, Reset and reduced motion then behave the same everywhere.
- Never use your own timers, globals or `document.getElementById`.
- Draw in an SVG using tokens and svg classes, never literal colors.
- Use `linalg.ts` for all 2×2 math so widgets agree with `docs/CONVENTIONS.md`.
- Use a seeded generator for random data so the drawing is deterministic.
- The widget must fit at 400px wide: use a `viewBox` that scales, or `<Fig wide>`.
- Sweep widgets use `useSweep`, which defaults to `autoplay: false`, so a page never moves parameters on its own.

```tsx
const [t, setT] = useState(0)
const anim = useSweep({ from: 0, to: 1, steps: 12, value: t, setValue: setT })
const m = lerpMat(I2, mat2(1, 0.6, 0, 1), t)
return (
  <Widget title="Shear" id="shear">
    <Controls anim={anim}>
      <Slider label="t" min={0} max={1} step={0.05} value={t} onChange={setT} />
    </Controls>
    <svg viewBox="0 0 640 400" role="img" aria-label="...">{/* draw apply(m, p) */}</svg>
    <Readout live>A = {fmtMat(m).join(' / ')}</Readout>
  </Widget>
)
```

## Python code
- NumPy first. Code must run as written on Python 3.12 with numpy, scipy and torch (torch only where autograd matters).
- Make it self-contained: synthesize data with a seeded `np.random.default_rng(0)`; do not read files you do not ship.
- Print the number the picture predicts, and say in prose what to compare.
- Follow the shape and call table in `docs/CONVENTIONS.md`: `A @ x`, `X @ A.T` for stacked rows, `Vh` is `Vᵀ`, `solve` and `lstsq` instead of `inv`.

## Links
Internal links use react-router: `import { Link } from 'react-router-dom'` then `<Link to="/course/02-matrix-as-function">lesson 02</Link>`, or with an anchor `to="/deep/camera-matrix#the-null-space-is-the-camera-centre"`. Routes are listed in `src/content/*/index.ts`. Links to Pixels to Worlds pages are plain `<a href={cvHref(path)}>` (a different app), never `<Link>`.

## JSX gotchas
`class` is `className`, `for` is `htmlFor`. Literal `{`, `}`, `<`, `>` in text: write `{'{'}`, `{'}'}`, `&lt;`, `&gt;` (or `{'<'}`). Use `{" "}` for significant whitespace at line ends. Put fragments `<>..</>` in `caption`/`q` props when they contain markup.

## Math
Use `<M>` (inline) and `<Math>` (display). The TeX is a `String.raw` template string, so a backslash is literal; only a backtick and `${` need escaping.

```tsx
<p>The map sends the basis to the columns: <M>{String.raw`A\mathbf{e}_1 = \mathbf{a}_1`}</M>.</p>
<Math label="(1)">{String.raw`\mathbf{y} = A\,\mathbf{x}`}</Math>
```
- Transpose is `^\top`, equality up to scale is `\simeq`, vectors are `\mathbf{x}`. Matrices use `bmatrix`, multi-line equations use `aligned`.
- Symbols must match `docs/CONVENTIONS.md`.
- Bad TeX renders as a red `code.katex-error` and fails the heading test, so run it.
- KaTeX inherits the text color in both themes; do not set colors.

## Writing rules
Plain, active voice. No em-dash asides. No filler. Picture before formula.

## Status
All 35 pages are written. No entry carries `status: 'outline'`, and the registry and elements tests fail if one does. To add a page, write it in finished form from the start, following the fill phase rules below.

## Rules for writing a page
- Write real prose under each h3, with a worked numeric example. No bullet-list stand-ins for explanation.
- Replace `Planned` cards with real figures, widgets, tables and code. Delete `status: 'outline'` from the entry. No `Planned`, `Covers`, `Questions`, `UM` or `UEq` may remain in a finished page.
- Remove `draft` from each `<InTheWild>` once the example is checked against a source.
- Replace the lesson-element placeholders with `<Refresher>`, `<GoesWrong>`, `<FurtherReading>` (verified links only) and `<ReadingPaper>`, and resolve every "(verify)".
- End with one `<Checks>` block: the outline's questions plus at most one more.
- Verify every `cv` route against the Pixels to Worlds outline.

## Checks before reporting
- `npx tsc --noEmit -p tsconfig.app.json 2>&1 | grep src/content/<area>`
- `npx vitest run src/content -t "<route prefix>"` runs only your routes' heading tests (for example `-t "/course/04"`), including the no-`.katex-error` check.
- `npx oxlint src` for lint.
- `npm test` for everything, then `npx vite build --outDir <scratchpad>/build-<area> --emptyOutDir`. A missing CSS import is not caught by tsc, only by the build.
