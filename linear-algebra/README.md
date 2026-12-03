# Grids to Gradients

A web course on linear algebra for AI engineers: from the picture to the formula. Twenty-four short lessons (one sitting of 20 to 30 minutes each) in four parts (what a matrix is and how arrays hold it in code, length and best fits, the structure inside a matrix, calculus meets linear algebra) plus three deep dives (the camera matrix, Fourier as a change of basis, a neural network as linear maps), an optional advanced track of eight lessons (off by default) and a searchable glossary. Every idea starts as a picture of what a map does to a grid, then becomes a formula and a short NumPy check. Vite + React + TypeScript, React Router, plain CSS tokens ("Daylight" light theme by default and a "Neon" dark theme). It is the third course in the education monorepo and the sibling of Pixels to Worlds (`cv-course`).

Status: written, draft. All 35 pages (24 core lessons, 8 advanced lessons, 3 deep dives) have full prose, interactive widgets (Play, Step and Reset, reduced motion respected, usable at 400px), figures, tables and Python code that runs (NumPy, with PyTorch where autograd or layer shapes matter). Each lesson opens with a refresher, works one small example by hand, carries one or two derivations, and ends with "How this goes wrong" boxes, verified "In the wild" callouts, further reading, a practical takeaway and three check-yourself questions. Advanced lessons each guide one paper. The glossary holds every term at its first-use lesson. `docs/OUTLINE.md` is the spec, `docs/CONVENTIONS.md` fixes the notation, shapes and code mapping, and `docs/CONTENT_GUIDE.md` explains how to write a page.

## Run
```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck  # tsc -b
npm run lint       # oxlint
npm test           # vitest
npm run build      # typecheck + production build into dist/
npx vite preview --port 4310   # serve dist/
```
Progress, the theme and the sidebar state are stored in `localStorage` under `linear-algebra-*` keys (`linear-algebra-progress-v1`, `linear-algebra-theme`, `linear-algebra-sidebar-collapsed`, `linear-algebra-advanced-mode`). The app works without it.
Press Cmd/Ctrl+K to search lessons, sections and glossary terms. The star button in the top bar (or the settings menu) turns the advanced track on and off.

## Layout
`src/app` shell, router, search, progress. `src/components` shared content components, KaTeX `M`/`Math`, the widget kit (`Slider`, `useSweep`), `linalg.ts` (2×2 helpers), `InTheWild` and `useAnimation`. `src/content/<area>` pages and route tables (`part1` to `part4`, `tensors` for lesson 02T, `adv1` and `adv2` for the advanced track, `deep`). `src/content/glossary` holds the glossary terms, and `src/app/Glossary.tsx` the `/glossary` page. `src/app/advancedMode.ts` stores the advanced mode, and `src/components/GoDeeper.tsx` renders the "Go deeper" callouts. `src/content/cvCourse.ts` maps Pixels to Worlds routes to labels for the "Used in Pixels to Worlds" box. `src/styles` tokens and CSS. See `docs/CONTENT_GUIDE.md` to write a page.

## Deploy
All targets need a single-page-app fallback to `index.html`.
- **Vercel**: import the repo. `vercel.json` has the rewrite. Build `npm run build`, output `dist`.
- **Netlify**: build `npm run build`, publish `dist`. `public/_redirects` handles the fallback.
- **GitHub Pages**: this course is built as part of the `education` monorepo at `https://hayden-p01.github.io/education/linear-algebra/` once its status in `courses.json` is `live`. The root `scripts/build-site.mjs` builds it with `VITE_BASE=/education/linear-algebra/`. See the root `README.md`.
  Pages has no SPA rewrite, so `scripts/postbuild.mjs` writes one copy of `index.html` per route (`dist/<route>.html` and `dist/<route>/index.html`) and a `dist/404.html`. Routes are read from `path: "..."` in `src/content/*/index.ts` and `src/app/App.tsx`, so new routes are picked up automatically.
- Links to Pixels to Worlds pages use `cvHref` (`<base>../cv-course<route>`), which works when both courses deploy side by side under one base.
