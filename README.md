# education

AI Engineering, Made Easy: interactive web courses for AI engineers. Each course is a small static web app in its own folder, and one build assembles them into a single GitHub Pages site. The landing page at `/education/` shows the courses as a progression map: math foundations, then machine learning, then applications and a capstone, with a systems track alongside.

Live site: <https://hayden-p01.github.io/education/>

## Courses

| Course | Link | Description | Status |
| --- | --- | --- | --- |
| `hpc-course`: From SISD to Silicon | [/education/hpc-course/](https://hayden-p01.github.io/education/hpc-course/) | HPC for AI engineers in a C++ context. Ten modules (the map, single core, memory and the roofline, SIMD, threads, MPI, CUDA, Triton, AI silicon, putting it together) plus three deep dives: Thinking in Threads and Tiles, Matmul Kernel by Kernel, and FlashAttention Step by Step. 47 pages with animated widgets, progress tracking, ⌘K search and a light "Daylight" theme by default with a dark "Neon silicon" toggle. | live |
| `cv-course`: Pixels to Worlds | [/education/cv-course/](https://hayden-p01.github.io/education/cv-course/) | Computer vision for AI engineers in Python. Twelve modules (the map, image formation, classical vision, multi-view geometry, learning to see, detection and counting, segmentation, video and pose, depth and 3D, vision-language models, generative and world models, shipping), taught in 20 lessons of one sitting each, plus three case studies: shelf product counting, fall detection and food portion estimation. 36 pages with KaTeX math, runnable Python examples and 23 interactive widgets, plus an optional advanced track (off by default) of 13 lessons: signals and frequency (in two parts), symmetry and equivariance, representation learning, optical flow, tracking and 3D from motion, differentiable rendering, diffusion and flow matching, diffusion at scale, sequence generation, 3D from generative priors and vision for embodied agents (in two parts). A glossary with ⌘K search covers both. | live |
| `linear-algebra`: Grids to Gradients | [/education/linear-algebra/](https://hayden-p01.github.io/education/linear-algebra/) | Linear algebra for AI engineers, intuition first, in Python. 24 core lessons (vectors and spaces, a matrix as a function, arrays and tensors in code, determinants, Ax = b and the four subspaces, projections and least squares, orthogonal matrices, change of basis, eigenvectors, symmetric matrices, the SVD and PCA, derivatives as linear maps, matrix calculus and backprop, curvature and optimization, numerics), three deep dives (the camera matrix, Fourier as a change of basis, a neural network as linear maps) and an optional advanced track of 8 lessons (random projections, why the spectral theorem and SVD are true, matrix norms, randomized SVD, Kronecker products, Lie groups for rotations, sparse matrices and the Schur complement, iterative solvers). 103 interactive widgets, runnable NumPy examples, "In the wild" applications and a glossary with ⌘K search. | live |
| `ml-dl`: Lines to Layers | [/education/ml-dl/](https://hayden-p01.github.io/education/ml-dl/) | Machine learning and deep learning. So far it holds the **Ms. Snowman** beginner track: seven short lessons for readers with no programming or AI background (learning from examples, things as numbers, drawing the line, getting better, learned or memorized, neural networks, when "95% right" is not good enough), each with interactive activities. The detailed lessons come later. | live (beginner track) |

The CUDA and Triton snippets in `hpc-course` are teaching code. They are not compiled or tested on a GPU.

## Repo layout

```
education/
  README.md            this guide
  courses.json         manifest: every course, live or planned, and its place in the progression map on the landing page
  home/                landing page sources (index.html, 404.html), copied to the site root
  scripts/build-site.mjs   builds every course in courses.json and assembles _site/
  .github/workflows/deploy.yml   on push to main: run build-site, deploy _site to Pages
  hpc-course/          course 1: "From SISD to Silicon" (Vite + React + TS app)
  cv-course/           course 2: "Pixels to Worlds" (Vite + React + TS app)
  linear-algebra/      course 3: "Grids to Gradients" (Vite + React + TS app)
  ml-dl/               course 4: "Lines to Layers" (Vite + React + TS app)
```

`courses.json` is an array of entries like this:

```json
{
  "slug": "cv-course",
  "title": "Pixels to Worlds",
  "tagline": "...",
  "description": "...",
  "tags": ["Python", "OpenCV"],
  "blurb": "One line shown on the map card.",
  "status": "live",
  "stage": "applications",
  "track": "main",
  "optional": false,
  "requires": ["ml-dl"],
  "recommends": ["signals-fourier"],
  "map": { "row": 3 }
}
```

- `status`: `live` (built, linked card, shows the learner's progress), `draft` (not built, "In progress" card without a link) or `planned` (not built, "Not developed yet" card without a link). Only `live` courses are built. For `live` courses the `slug` must equal the folder name. For planned courses it is a working id.
- `stage`: `foundations`, `core`, `applications`, `capstone` or `systems`. `track`: `main` or `systems`. `optional: true` gives a dashed card.
- `requires` lists prerequisite slugs and draws solid arrows (dashed if either end is optional). `recommends` lists courses that help and draws dashed arrows. The build fails on an unknown slug.
- `map` places the card on desktop: `row` (1 to 4, main grid), `span` (rows covered), `col` (systems lane). The order of entries sets the numbered list on narrow screens.
- **Progress on the landing page.** Each live card reads `localStorage["<slug>-progress-v1"]` (the courses write `{done: {route: true}, last}`) and shows "N / M lessons done" (M from the course's `meta.json`, below), or "Not started". It ignores missing or corrupt storage.
- **Development progress on the landing page.** Each live card also shows a muted "Upgraded U / M" line with a thin bar: how many of the course's lessons are rebuilt in the new lesson format (runnable stepped Python cells, named intuitions in Key idea boxes, marks and folds, Explain it back). It is the course's own note of how polished it is, not the learner's progress. A live course without a valid `meta.json` shows nothing.

- `beginner` (optional) marks a course that has a Ms. Snowman beginner track at `/<slug>/snowman`: `{ "title", "blurb", "lessons" }`. Live courses with it get a card in the Ms. Snowman lane above the map, with the learner's progress from `localStorage["<slug>-snowman-progress-v1"]`. Add `"only": true` while the course has no detailed lessons; its map card then says "Beginner track only".

**New courses must be added to `courses.json`** (planned first, with stage, prerequisites and a one-line blurb), so they appear on the map.

## How hosting works

The site is a GitHub Pages project site. Each course lives at `/education/<slug>/` and the landing page at `/education/`.

1. A push to `main` triggers `.github/workflows/deploy.yml`.
2. The workflow runs `node scripts/build-site.mjs`.
3. For each live course, the script runs `npm ci` in the course folder, then `npm run build` with `VITE_BASE=/<repo>/<slug>/`. It reads the repo prefix from `SITE_BASE` (default `/education/`).
4. The script copies `<slug>/dist` to `_site/<slug>/`.
5. The script copies `home/*` to `_site/` and replaces the `<!--PROGRESSION-->` marker in `_site/index.html` with the progression map built from every entry in `courses.json`, and the `<!--BEGINNERS-->` marker with the Ms. Snowman lane. Arrows and progress are drawn by a small script on the page.
6. The workflow deploys `_site` to Pages.

**Base paths.** Every course must build for a sub-path, so no asset URL may start with a hardcoded `/`.

**Deep links.** GitHub Pages cannot rewrite SPA routes. Each course emits one HTML copy per route so every URL returns a real 200. `hpc-course/scripts/postbuild.mjs` writes `dist/<route>.html` and `dist/<route>/index.html` for every route. The site-wide 404 is `home/404.html`, which uses absolute `/education/` links because GitHub serves it at any depth.

**Shared origin.** All courses share one origin, so they also share `localStorage`. Prefix every key with the course slug.

## Adding a new course

1. Copy the `hpc-course` skeleton, or run `npm create vite@latest <slug> -- --template react-ts` from the repo root.
2. Meet the course contract below.
3. Add or update its entry in `courses.json` with `"status": "draft"`, including its stage and prerequisites.
4. Develop with `npm run dev` inside the course folder.
5. Run the quality gates and a whole-site preview (see Local development).
6. Change the status to `"live"` and push to `main`.

## The course contract

A course folder must provide the following.

1. **Own build.** The folder `education/<slug>/` has its own `package.json` and lockfile. `npm ci && npm run build` produces a static site in `dist/`.
2. **Base path.** The build respects the `VITE_BASE` env var. In Vite, set `base: process.env.VITE_BASE ?? '/'`. In React Router, set `basename={import.meta.env.BASE_URL}` without the trailing slash. Every asset URL is relative to the base.
3. **Deep links.** The build emits one HTML copy per route, as `hpc-course/scripts/postbuild.mjs` does, so every URL returns a real 200.
4. **Prefixed storage.** Every `localStorage` key starts with the slug, for example `hpc-course-progress-v1` and `hpc-course-theme`.
5. **Self-contained.** The course has its own dependencies and imports nothing from other course folders. Copying theme tokens or components from `hpc-course` is encouraged: see `src/styles/tokens.css`, `src/components/` and `docs/CONTENT_GUIDE.md`. Extract a shared package only when a third course needs the same code.
6. **Lesson meta.** The build writes `dist/meta.json` as `{ "lessons": M, "upgraded": U, "upgradedRoutes": [...] }` (from `scripts/postbuild.mjs`, using `scripts/lessonMeta.mjs`). `M` counts every entry in the course's `src/content/<area>/index.ts` registries: core lessons, deep dives or case studies, and advanced lessons. Home, overview pages, glossary, intuitions and redirect stubs are not entries, so they are not counted. `U` counts entries with `upgraded: true`. `scripts/build-site.mjs` reads it from `_site/<slug>/meta.json` for the home cards. A test (`src/content/lessonMeta.test.ts`) checks the meta against the registry.
7. **Quality gates.** The same gates as `hpc-course`: typecheck, lint, tests and build.

## Local development

Work on one course:

```sh
cd <slug>
npm ci
npm run dev
```

Preview the whole site. The default base is `/education/`, which a local static server does not match, so set `SITE_BASE=/`:

```sh
SITE_BASE=/ node scripts/build-site.mjs
npx serve _site
```

The preview builds every live course. Add `SKIP_COURSES=1` to assemble only the landing page. Add `SKIP_INSTALL=1` to reuse each course's existing `node_modules` instead of running `npm ci`.

## Conventions

- **Slugs.** Use lowercase-kebab-case, and match the folder name exactly.
- **Storage keys.** Prefix every `localStorage` key with the slug.
- **Writing style.** Plain, active voice. No filler, no marketing tone.
- **Isolation.** Keep each course self-contained. A change in one course must never break another.
