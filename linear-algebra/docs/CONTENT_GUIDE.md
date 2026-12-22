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
5. **A NumPy check.** A short `<Code lang="python">` that reproduces a number from the picture; upgraded lessons use stepped `<PyStep>` cells instead (see "Upgraded lesson format").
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
- For a base-path preview, set `VITE_BASE=/education/linear-algebra/` on both `npm run build` and `npx vite preview`. Without it on the preview, script requests under the base 404 (the page loads blank in a browser) while `curl` still shows 200 from the HTML fallback.
- Headless checks for each batch live in `scripts/headless/` (layout and interaction; see its README).

## Upgraded lesson format
The intuition-first format, approved by the user on the pilot (01, 02, 02T) and rolled out lesson by lesson. This section is the reference for every upgraded lesson in this course and the model for other courses (the root `AGENTS.md` points here). The user's rule: **intuition is the backbone**; numbers, code and formulas only serve it. A near-beginner should finish each section able to explain the idea in plain words and redraw its picture.

### What an upgraded lesson has
- **Named intuitions**, as many as the lesson needs (pilot: 6 to 8), each in a `<KeyIdea>` box with a "Where the picture breaks" footer. Sections build out from them.
- **Every section runs picture → words → formula → code.** A widget, figure or hand example you can see; the idea in plain words; the formula, immediately **read in words** ("In words: Ax is a mix of A's columns, weighted by x"); then a stepped notebook cell that checks it.
- **Colour-coded symbols**: the same colour for a symbol in figures, prose, equations, notebook drawings and widgets (see below).
- **All code is stepped `<PyStep>` notebooks** on data the learner recognizes (shelf facings and corners, fall-detection keypoints, food portion blobs, RGB pixels, small images, embeddings), each with a "Guess first" prompt, at least one bug cell tied to a "How this goes wrong" box, and arrays drawn, not just printed. A widget follows a cell where natural (`useNotebookValue`).
- Derivations in "Show the algebra" folds, two `<ExplainBack>` prompts, one verified `<PaperWrites>` line near the end, and `<CanSay>` ("You can now say", one claim per key idea) before `<Checks>`.
- Everything a finished lesson already had stays: refresher, opening question, In the wild, Reading the paper, How this goes wrong, practical takeaway, further reading, Builds on and Related, glossary links, three checks. Keep H3 texts stable once other pages link to them. When you rewrite prose, carry over every `<Term id>` first-use link of the old page (compare the sets with `grep -o 'Term id="[a-z0-9-]*"'` before and after); `glossary.test.ts` only catches a term that no page links.
- Reading time at most 35 minutes, target 20 to 30. Each `PyStep` costs 1 minute; fold contents count as prose. Measure a page while you write: `node --experimental-strip-types --input-type=module -e "import { estimatePage } from './scripts/readingTime.ts'; console.log(estimatePage(process.argv[1]))" src/content/<area>/pages/<Page>.tsx` (the rounding moves in whole minutes, so leave a margin of about 100 words below the next minute). Cut repetition and "read the output" paragraphs (the cell shows the output) before cutting intuition; split the lesson if it still does not fit.

### Marks vocabulary
A small, fixed set. All come from `../../../components`.

| Mark | Use |
|---|---|
| `<Term id>` | A defined word, at its first use (links to the glossary). |
| `<b>` bold | The key claim of a paragraph, at most one per paragraph. Reading only the bold should summarize the lesson. |
| `<Hi>…</Hi>` | Highlighter for a rare "aha" line (1 to 3 per lesson, never whole paragraphs). |
| `<KeyIdea id breaks>` | A named intuition. `id` must exist in the intuitions registry (one box per entry, on that entry's lesson); the box title is the registry name; `breaks` is the "Where the picture breaks" footer. Anchor `idea-<id>`; listed in the margin mini-map; visible in skim mode. Body: 1 to 3 sentences with one `<b>`. |
| `<GoesWrong title symptom cause fix>` | Warning box for pitfalls ("How this goes wrong"). |
| `<Algebra title kind?>` | "Show the algebra" fold for a derivation (`kind="derivation"`, which counts as the lesson's derivation) or a long side note. Closed by default; opens for a URL hash inside it and when printing. |
| `<ExplainBack prompt>model answer</ExplainBack>` | "Explain it in two sentences", then a model answer a beginner could have written. Two per lesson. |
| `<PaperWrites paper href tex where>decoding</PaperWrites>` | One real line of paper notation (quote verified on the web), its citation, and a symbol-by-symbol decoding in the lesson's notation, flagging notation clashes. One per lesson. |
| `<CanSay><li>…</li></CanSay>` | "You can now say", before `<Checks>`. One per lesson. |
| `<Sym c="a">u</Sym>` | A colour-coded name in prose (bold-ish weight, so colour is never the only cue). |

Keep `<Note label="Practical takeaway">` and `<Note kind="question" label="Predict first">`; `<Note kind="key">` is not used on upgraded pages (a `KeyIdea` replaces it).

### Colour-coded symbols
Five fixed hues, tokens `--sym-a` to `--sym-e` (a = accent teal, b = pink, c = green, d = violet, e = amber; checked at 4.5:1 or more on every surface in both themes by `scripts/tokens.test.ts`). In TeX use `\ca{…}` to `\ce{…}`, for example `\ca{\mathbf{u}} + \cb{\mathbf{v}}`; in prose `<Sym c="a">`; in notebook steps `colors: { a1: 'a' }`; in SVG `.s-sym-a` (stroke), `.f-sym-a` (fill), `.t-sym-a` (text fill). `\htmlClass` is trusted only for `sym-a` to `sym-e`. Colour only the recurring named symbols of the central formulas.

Course-wide slots (lessons 01 to 05A; later lessons use the two schemes below): first column or first vector `a1`/`u` = a, second column `a2`/`v` = b, output (`Ax`, `b`, an image region, the column space) = c, input `x` and its entries = d, one extra quantity per lesson = e (the crushed direction in 03, the null vector `v` in 04, null vectors and special solutions in 05A). From 05A on, anything in a null space stays amber (e).

The four subspaces (05B and every later lesson that draws them): row space and `x_row` = a (teal), null space and `x_null` = e (amber), column space, `b_col` and the reachable output = c (green), left null space, `b_left` and a left null vector `y` = b (pink), input `x` = d (violet); `b` itself is neutral. The big-picture figure, widgets, notebook drawings and intuition thumbnails all use this scheme, so the learner sees one picture throughout.

Projection and fitting (Part 2, lessons 06 and 07, and later lessons that project or fit) extend the same scheme, so a projection reads as 05B's split of b: the direction you measure along (a vector `a`, a unit `u`, a row `w`, a gallery vector) = a (teal, a row is a measurement direction); the projection `p`, fitted values `A x̂`, a fitted line or curve and the column-space sheet = c (green, reachable); the error `e = b − p` and residual bars = b (pink, the left-null part); coefficients `c`, `x̂` and an input `x` read by a row = d (violet); the zero level set of a row (its null space) = e (amber); the measured or projected `b` and the data points stay neutral. Never use a symbol colour outside its meaning (outliers are not amber); draw a second fit, such as a robust one beside the squared one, in a neutral dashed style with a legend.

Orthogonal matrices and change of basis (08 and 09) keep the same hues for the same roles. In 08: the columns of Q, the ruler set `q_1, q_2, ...` = a (teal, rulers are measuring directions); coordinates read by the rulers (`Qᵀb`, `x̂`) and the entries of `R` = d (violet); in Gram-Schmidt the shadow being removed = c (green, as 06's projection) and the leftover before scaling = b (pink, as 06's error). Inputs, outputs `Qx`, mirror lines and axes are neutral. In 09: the first basis `B` (its columns, grid and walk) and an object frame = a (teal); coordinates, the numbers a grid reads off an arrow = d (violet); the second basis `C`, the camera frame, the camera center and the image of a map = c (green); the arrow, the standard grid, the world frame and the translation `t` stay neutral; the result of a trap (`t` read as the camera position, `B` where `B⁻¹` was needed) = b (pink). Amber stays reserved for null spaces. In a lesson with two bases, name them in the legend, not by inventing a new hue.

### Named intuitions registry
- One file per lesson: `src/content/intuitions/lessons/mNN.tsx` (entries) and `mNNPictures.tsx` (thumbnails), listed in `src/content/intuitions/index.ts`.
- Entry: `{ id, name, lesson, summary, builds?, Picture? }`. `id` kebab-case and unique; `summary` one or two plain sentences (no TeX, markup or em dashes); `builds` lists ids from the same or an earlier lesson only (no forward links, no cycles); `Picture` a small SVG (viewBox about 160 by 100, `role="img"` and `aria-label`, `className="idea-svg"`, tokens and `.sym-*` classes only, labels never clipped: a centered caption of n characters is about 5n units wide, so keep its center at least 3n units from either edge). Colours keep their meaning here too: a second answer that is not the fit (the median beside the mean, a noise curve) is neutral, not another symbol colour.
- The Intuitions page (`/intuitions`: cards plus a map of which idea builds on which, one column per lesson), ⌘K search and `intuitions.test.tsx` all read the registry; the test also checks that every entry is used by exactly one `<KeyIdea>` on its lesson page.
- Link to an idea with `<Link to="/intuitions#three-faces">` or to its box with `<Link to="/course/01-vectors-and-spaces#idea-three-faces">`.

### Navigation (nothing to write)
- The margin mini-map lists the page's `[data-key-idea]` boxes under "On this page" (from 1280px wide; narrower screens get a "Key ideas on this page" fold under the title block).
- Skim mode (switch next to the reading time, `localStorage['linear-algebra-skim-mode']`) keeps only `h3`, `.keyidea`, `.fig`, `[data-widget]`, `.check` and `.cansay` among the children of the page's single wrapper `<div className="mNN">`. Keep that structure; a wrapper element that contains one of those stays visible whole.

### Runnable notebooks
Code runs in the page (Pyodide with NumPy, self-hosted, loaded on the first Run). Lesson code lives in a data module; the page places steps in the prose.

```ts
// src/content/part1/notebooks/m01.ts
import { notebook } from '../../../components/py/notebook'
export const spanNb = notebook({
  id: 'm01-span', title: 'Is the target in the plane?', lesson: '/course/01-vectors-and-spaces',
  steps: [
    { id: 'arrows', title: 'Two arrows from a shelf photo', code: String.raw`import numpy as np ...`,
      show: ['a1', 'a2'], as: { A: 'warp' }, colors: { a1: 'a', a2: 'b' }, expect: ['coefficients [ 1.5 -0.5]'] },
    { id: 'bug', title: 'Find the bug', code: String.raw`...`, bug: { error: 'ValueError', hint: 'Read the shapes', fix: String.raw`...` } },
  ],
})
```
```tsx
<PyStep nb={spanNb} id="arrows"><p>Guess first: is b_out in the plane?</p></PyStep>
```
- **Steps tell a story** with titles like "Step: a food blob in pixels". Give each independent story its own notebook (07 has four: boxes, depth, robust, cond), so running a late step does not first run unrelated cells, and a bug step only blocks its own story. Steps of one notebook share one Python namespace and may be spread through a section; running step k first runs earlier steps that have not run. A page may use several notebooks. No hard line limit: clear structure, not brevity.
- **Predict first.** `PyStep` children are the "Guess first" prompt; the run confirms or surprises.
- **Recognizable data.** Shelf counting, fall detection, food portion estimation, pixels, images, embeddings. Seeded random data only where randomness is the point.
- **Arrays drawn.** By default a step draws the variables it assigned: a 1-D length 2 is an arrow in one shared plane, length 3 a 3-D sketch, longer a strip of cells; a 2-D array is a coloured grid; `uint8` `(H, W, 3)` is an image; scalars are chips. `show` picks the variables (`[]` for none); `as` hints: `arrow`, `arrow3`, `vector`, `grid`, `heatmap`, `columns` (columns as arrows), `warp` (2x2: grid plus the warped unit square), `image`; `colors` takes slots `a` to `e`.
- **Bug cells.** At least one per lesson, placed right after the "How this goes wrong" box it illustrates: `bug: { error, hint, fix }`. The cell must raise `error`; a silent bug raises through an `assert` against a hand-predicted answer. "Show the fix" loads `fix`, which must run clean. A bug step may sit anywhere in a notebook: when a later step runs its earlier steps first, an unfixed bug step is skipped (`planRun` in `stepStatus.ts`). So later steps must not rely on names that only the bug step defines.
- **Only taught tools.** A notebook may use the baseline NumPy in `src/components/py/taught.ts` plus the names its own lesson and earlier lessons introduce; add a name to the lesson that first teaches it. Explain a black-box name in one plain sentence at first use. No `torch`, `cv2`, `scipy`, `matplotlib` (Pyodide has NumPy only); mention such libraries in prose.
- **Missing routine? Build it from taught pieces when that teaches the idea.** Lessons 05A and 05B need null spaces before the SVD exists, so they write a short `rref` and `null_basis` (special solutions) from lesson 04's elimination: the helper is the intuition ("a null vector is a column dependency"). Membership in a column space is `matrix_rank([A | b]) == matrix_rank(A)`; splitting a vector into two complementary subspaces is `solve` on the two bases side by side ("a basis is a recipe"). Reach for an untaught black box (`lstsq`, `svd`, `pinv`) only when no such route exists, and then explain it in one sentence.
- **Silent numeric drift needs a threshold bug cell.** A bug that only shows after many float32 updates (a rotation that stops being orthogonal) is a cell that loops, then `assert`s a defect threshold taken from a measured run (08 asserts 6.0e-04 after 10,000 updates; leave a margin, Pyodide and desktop NumPy differ in the last digits), and a fix that repairs it (QR every 100 steps).
- **Hand over what is not yet taught.** When an idea needs an object a later lesson teaches (09's diagonalizing basis, eigenvectors in 10A), give the learner the object as data, say once where its name and recipe come, and keep the word out of widgets and prose.
- **Tolerances.** Any helper that decides "zero or not" on float data takes a `tol` argument, and the lesson says where the tolerance comes from (the gap or plateau, never the default).
- **Stable output.** `expect` lists substrings of printed output. Print shapes and rounded numbers. The browser Python is 32-bit, so integer arrays are `int32`; never put timings in `expect`.
- **Widgets that follow a cell.** `useNotebookValue(nb, 'A')` gives the latest JS value of a Python variable (undefined before any run). Give the widget an optional `follow={{ nb, name }}` prop (see `NbSync` in `part1/widgets/m02/MatrixViews.tsx`) so it still works on its own. Ignore values of the wrong shape, and clamp or snap followed values to the widget's slider ranges so an edited cell never draws off the canvas. Put the cell's "edit me" line and the widget next to each other, and say in the Guess-first prompt that the widget follows. Every run republishes all variables of a notebook, so a widget that follows several variables (06's ProjectionPlayground follows `a` and `b` in line mode and `report` in plane mode) must react only to a value that changed: its `NbFollow` (`part2/widgets/m06/NbFollow.tsx`) compares the entries with the last ones it reported. Without that, the last follower in render order wins after every run. Check each follow with `interact.mjs` in a config whose earlier runs touched the other followed variables.
- Reading time counts each `PyStep` as one code block and its children as prose. Static `<Code>` blocks stay valid for lessons not yet upgraded.

### Upgraded marker and tests
- Add `upgraded: true` to the lesson's entry in `src/content/<area>/index.ts`. `elements.test.ts` requires the marker exactly on pages that contain `<PyStep`, and the build counts it into `dist/meta.json` for the home page's "Upgraded U / M" line.
- A page with `<PyStep` must also have: at least 3 `<KeyIdea>` and one with `breaks=`, exactly one `<CanSay>` before `<Checks>`, at least one `<ExplainBack>` (the format asks for two), exactly one `<PaperWrites>`, at least one `<Hi>`, and no `<Note kind="key">`. Derivations may be `<h4>Derivation: …</h4>` or `<Algebra kind="derivation">`.
- `src/content/notebooks.test.ts` runs every notebook in Node Pyodide: steps print their `expect` strings, bug steps raise `bug.error` and their fix runs, only taught names are used.
- `intuitions.test.tsx` checks the registry (ids, summaries, builds order, pictures, one `KeyIdea` per entry).
