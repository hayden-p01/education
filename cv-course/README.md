# Pixels to Worlds

A web course on computer vision for AI engineers: from the camera matrix to world models. Twelve modules in three parts (foundations, learned perception, frontier) plus three case studies (shelf product counting, fall detection, food portion estimation). Examples are Python first (PyTorch, OpenCV, NumPy). Vite + React + TypeScript, React Router, plain CSS tokens ("Daylight" light theme by default and a "Neon" dark theme).

Status: the core course is complete (draft until the user publishes it): 28 pages with KaTeX math, runnable Python examples, 23 interactive widgets and check-yourself answers. An optional advanced track of 11 lessons, modeled on MIT 6.8300 Advances in Computer Vision, is written in full: 11 lessons with 33 interactive widgets, runnable Python and a guided reading of one key paper each. It is hidden unless advanced mode is on. A glossary at `/glossary` (searchable with Cmd+K) defines core and advanced terms; advanced terms appear only in advanced mode. `docs/OUTLINE.md` is the spec and `docs/CONVENTIONS.md` fixes the geometry conventions.

## Run
```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck  # tsc -b
npm run lint       # oxlint
npm test           # vitest
npm run build      # typecheck + production build into dist/
npm run preview    # serve dist/
```
Progress, the theme, the sidebar state and advanced mode are stored in `localStorage` under `cv-course-*` keys (the app works without it). Advanced mode is off by default; turn it on with the star button in the top bar or in the settings menu.
Press Cmd/Ctrl+K to search modules and sections.

## Layout
`src/app` shell, router, search, progress. `src/components` shared content components, KaTeX `M`/`Math`, the widget kit (`Slider`, `useSweep`), `geom.ts` and `useAnimation`. `src/content/<area>` pages and route tables (`part1`, `part2`, `part3`, `advanced`, `shelf`, `fall`, `food`). `src/styles` tokens and CSS. See `docs/CONTENT_GUIDE.md` to write a page.

## Deploy
All targets need a single-page-app fallback to `index.html`.
- **Vercel**: import the repo. `vercel.json` has the rewrite. Build `npm run build`, output `dist`.
- **Netlify**: build `npm run build`, publish `dist`. `public/_redirects` handles the fallback.
- **GitHub Pages**: this course is built as part of the `education` monorepo at `https://hayden-p01.github.io/education/cv-course/` once its status in `courses.json` is `live`. The root `scripts/build-site.mjs` builds it with `VITE_BASE=/education/cv-course/`. See the root `README.md`.
  Pages has no SPA rewrite, so `scripts/postbuild.mjs` writes one copy of `index.html` per route (`dist/<route>.html` and `dist/<route>/index.html`) and a `dist/404.html`. Routes are read from `path: "..."` in `src/content/*/index.ts` and `src/app/App.tsx`, so new routes are picked up automatically.
