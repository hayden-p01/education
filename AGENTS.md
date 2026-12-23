# Agent guide for the education repo

This file is for AI agents (Claude Code, Codex, Cursor and others) that create or edit courses here. README.md covers how the site builds and the technical course contract. This file covers who the courses are for, how to teach, and how to work. Read both before you start.

## The learner

- An AI engineer, about one year into industry, who has shipped several projects end to end: computer vision work such as retail shelf counting, fall detection and food portion estimation. They have a master's in data science, so they took linear algebra, calculus and probability at university but have forgotten most of the theory. They are relearning it properly now, not researching.
- They want the **why**: intuition, what things actually mean, and why a method exists. They do not want formulas to memorize.
- **Engineering over research, with a solid base of theory.** Go down the rabbit hole only far enough to land the main intuition. Go deep into the math only when the math carries the insight. Don't derive every line.

### Starting level, by area

| Area | Level | What lessons should do |
|---|---|---|
| Python | Fairly strong | Don't explain the language. |
| NumPy, PyTorch | Good, with gaps | Refresh tensor shapes, axes, broadcasting, `reshape` vs `view` vs `flatten`, `einsum` and common notation at first use. Print shapes in code. |
| Training and deploying | Fair, from real projects | Assume the basics. Go deeper on shipping: export, runtimes, edge, monitoring. |
| Linear algebra | Treat as near beginner | Rebuild from the base: what a column, a row, a matrix product and a subspace actually mean. Assume nothing beyond vectors and matrices as arrays. |
| Calculus | Understands gradients and the chain rule intuitively, clumsy by hand | Work small examples by hand once, step by step, before generalizing. Show the shapes of every Jacobian. |
| Probability and statistics | Basics, rusty | Briefly refresh any concept at first use: Gaussians, expectation, likelihood, Bayes' rule. A dedicated course may come later. |
| Signal processing | Near zero | Start from scratch. Every term needs a picture. |
| Classical CV | The weakest area | Learned CV from projects, not a course. Don't assume classical background: explain homographies, features, calibration and epipolar geometry from first principles. |
| Reading papers | Intimidated | Build this skill on purpose; see "Reading the paper" below. |

### What "done" means

- **Solid: understand and explain.** The learner can follow a technical discussion, explain why a method works, and teach it to a colleague. This is the priority.
- **Good: choose and debug.** The learner can pick an approach for a project, defend the choice, and diagnose failures.
- **Not a goal: implement everything from scratch.** Show the core logic in short code, but don't make the learner build the nitty gritty. They hand implementation details to AI coding assistants.
- **Ultimate goal: read research papers** with confidence. Every course should move the learner toward that.

### The Ms. Snowman reader

The machine learning, computer vision and LLM courses also have a beginner track called **Ms. Snowman**, written for a different reader. Everything above and the lesson rules below describe the full courses; for this track, `plans/ms-snowman.md` takes precedence.

- A graduate (bachelor's or master's) from outside computer science and AI. Comfortable with percentages, averages and reading a simple chart.
- Doesn't program, and has forgotten or never took linear algebra and calculus.
- Smart and curious. Explain from zero, but never talk down.
- **Done** means they can explain the idea to a friend, and know what the technology can and can't be trusted to do.

## How a lesson works

- **One sitting.** A lesson takes about 20 to 30 minutes, reading plus widgets. If a page grows past that, split it into smaller lessons (for example 12A and 12B) rather than packing it in.
- **Reading time, one rule for every course.** Each course's `scripts/readingTime.ts` estimates minutes at build time from the page source: prose words (code blocks excluded) at 200 words a minute, plus 2.5 minutes per interactive widget and 1 minute per code block. Pages show "≈ N min", and a test fails any lesson over 35 minutes.
- **Question first, picture second, formula last.** Open with the question the lesson answers. Build the intuition with a figure or an interactive widget. Bring in the formula only once the reader could almost predict it.
- **One or two derivations per lesson,** the ones that make the idea click. State everything else as a result plus its intuition ("the result is X; it means Y").
- **Check numerically, not by proof.** A short runnable snippet (NumPy, PyTorch, OpenCV, or C++ for the HPC course) that confirms the intuition beats a proof.
- **2 to 4 widgets per lesson.** Widgets that share a setup become one widget with modes. A widget must teach something you can't get from a static figure.
- **"In the wild" callouts.** Wherever an idea has a real application in CS or AI, show it concretely, with a small figure or widget when it helps. Example: PageRank is the principal eigenvector of the Google matrix, found by power iteration. Verify every claim.
- **A practical takeaway.** Every lesson answers "what does this change about how I build or choose systems?"
- **Check yourself.** End each lesson with three questions that test understanding, not recall. Make them answerable from the lesson.
- **Refresher at the top.** Open with two or three lines that recall what this lesson needs from earlier lessons, with links. The learner may come back after a break.
- **Running examples from the learner's projects.** Where it is natural, use shelf counting, fall detection and food portion estimation as examples instead of generic ones.
- **"How this goes wrong" boxes.** Show common mistakes and their symptoms in practice: a transposed image from mixing `[x, y]` order, a homography that fails on unnormalized points, a silent broadcasting bug. Engineers learn fast from bugs.
- **Further reading, short and curated.** At most one to three links per lesson (the original paper, one great post or video), each with one line on why it is worth the time.
- **Reading the paper.** Where a lesson is built on a key paper, add a short guided reading:
  - which sections to read and which to skip
  - how the paper's notation maps to the lesson's
  - the one figure or equation that matters
  - what the paper claims, and what evidence backs it

  Start gently in core lessons and use it more in advanced ones. The aim is to make papers less intimidating, step by step.
- **Glossary.** Each course keeps a glossary of its terms, searchable with ⌘K and linked from each term's first use.

### The upgraded lesson format

Lessons are being rebuilt in an intuition-first format, approved by the user on the linear algebra pilot (lessons 01, 02, 02T) and rolled out a few lessons per batch. The reference, with components, marks, notebook rules and tests, is "Upgraded lesson format" in `linear-algebra/docs/CONTENT_GUIDE.md`. In short:

- **Intuition is the backbone.** Each lesson is built around named intuitions ("a matrix is a function", "the determinant is the area scale factor"), each in a Key idea box with a "Where the picture breaks" note. Numbers, code and formulas serve them.
- **Every section runs picture → words → formula → code.** Read every formula in words. Give recurring symbols one colour in figures, prose, equations and code.
- **Code runs in the page, in stepped cells** on data the learner recognizes, with a "Guess first" prompt per step, at least one bug cell tied to a "How this goes wrong" box, arrays drawn rather than printed, and only tools the course has already taught.
- **A small, fixed vocabulary of marks**: bold for the one key claim of a paragraph, a rare highlighter for "aha" lines, Key idea boxes, warning boxes, and "Show the algebra" folds for derivations. Each lesson also has two "Explain it back" prompts, one verified "How a paper writes this" line, and a "You can now say" list before the checks.
- **An intuitions page** collects every named intuition with its picture and a map of which builds on which (no links to later lessons).
- Mark each rebuilt lesson `upgraded: true` (Process 0b).

## Structure and prerequisites

- Order lessons so knowledge builds progressively. **No lesson may depend on a later one.** Enforce this with a test in each course.
- **Builds on** lists only what a lesson truly needs. **Related** lists optional, helpful context.
- Use an optional **advanced track** for research-level depth, as `cv-course` does: off by default; when on, advanced lessons interleave after the lesson they build on, and core pages show "Go deeper" links. Direct URLs always work.
- **Cross-link courses.** When a lesson relies on another course (for example linear algebra behind computer vision), name the exact lesson. Each course records this in its outline.
- Case studies or deep dives tie the material to real projects. Prefer the learner's own project types where they fit.

## Writing style

- Plain, active voice. No em-dash asides, no filler, no marketing tone.
- Define each term at first use. Prefer a concrete example to an abstract statement.
- Notation follows the course's `docs/CONVENTIONS.md`, which overrides everything else, including the outline.
- Current facts (model names, versions, dates, benchmark claims) must be web-verified before they go in. Mark anything unverified and resolve it before publishing.

## Per-course docs

Each course keeps these in `docs/`:

- `OUTLINE.md` is the spec. One entry per lesson: route, chips, goal, Builds on and Related links, sections with "covers" bullets and central equations, planned figures, widgets, code and tables, In-the-wild callouts, and check-yourself questions. Keep it in sync with the pages.
- `CONVENTIONS.md` holds notation, coordinate frames, shapes and units.
- `CONTENT_GUIDE.md` covers the shared components (Code, Note, Fig, Widget, Controls, Check, InTheWild and so on) and how to use them.

## Look and feel

- Vite + React + TypeScript (strict) + React Router. Copy the shell from the newest course; don't start from scratch.
- "Daylight" light theme by default, with a "Neon silicon" dark toggle (a saved choice wins; courses ignore `prefers-color-scheme`, `home` follows it). All colors come from tokens. Body text has a contrast ratio of at least 7:1 and muted text at least 4.5:1.
- KaTeX for math, highlight.js for code, fonts self-hosted. No external requests at runtime.
- Every course has: a sidebar outline, ⌘K search, progress with "Mark as done", "continue where you left off", a mini table of contents, and deep links to every heading.
- Animations go through the shared `useAnimation` contract: autoplay only while on screen, never under `prefers-reduced-motion`, pause off screen, and clean up on unmount.
- Every page must work at 400px width with no horizontal overflow.

## Process

0. **Progression data.** Every new course, planned or live, gets an entry in `courses.json` (stage, prerequisites, one-line blurb) so it shows on the home page map. See README.
0b. **Upgrade marker.** When a lesson is rebuilt in the new lesson format, add `upgraded: true` to its entry in the course registry (`src/content/<area>/index.ts`). The home page "Upgraded U / M" count comes from it at build time. See README.
1. **Layout first.** Propose the course layout in a few lines and get the user's agreement.
2. **Skeleton.** Write `OUTLINE.md` and pages that show the sections plus clearly marked placeholders for planned items. Build one or two flagship widgets for real so the user can judge the direction. The user reviews this before any prose is written.
3. **Fill.** Write the content, widgets and code, then review and verify it.
4. **Publish** only when the user says so:
   - Flip `status` to `"live"` in `courses.json`.
   - Update the README table.
   - Commit and push to `main`.
   - Check the live URLs.

- **Orchestration.** A main session coordinates. Creation work goes to smaller-model sessions (for example Sonnet or Haiku), and an overseer reviews and verifies what they write. Give parallel writers separate folders so they don't collide.
- **Quality gates** before handing anything back:
  - `npm run typecheck`, `npm run lint`, `npm test` and `npm run build` pass.
  - A headless check (`"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new` against `npx vite preview`): both themes, 1400px and 400px, zero console errors, no overflow, and widgets respond.
  - Never use the user's real browser for checks.
- **Branches.** Each course has its own branch, named after its folder (`hpc-course`, `cv-course`, `linear-algebra`). Work on the course's branch, and merge into `main` only when the user says to publish. Plans and parked decisions live in `plans/`.
- **Commits.** Never commit or push without the user's approval. `main` deploys straight to the live site.
- **Don't re-run generator scripts** from a previous phase over pages that have since been hand-fixed. Once pages exist, they and `OUTLINE.md` are the source of truth.
