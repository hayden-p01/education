# From SISD to Silicon

A web course on high-performance computing for AI engineers: one scalar core up to GPU clusters, Triton kernels and inference chips. Vite + React + TypeScript, React Router, plain CSS tokens ("Daylight" light theme by default and a "Neon silicon" dark theme).

## Run
```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck  # tsc -b
npm run lint       # oxlint (the Vite template's linter)
npm test           # vitest
npm run build      # typecheck + production build into dist/
npm run preview    # serve dist/
```
Progress, the theme and the sidebar state are stored in `localStorage` (the app works without it).
Press Cmd/Ctrl+K to search modules and sections.

## Layout
`src/app` shell, router, search, progress. `src/components` shared content components and `useAnimation`. `src/content/<area>` pages and route tables (`course-a`, `course-b`, `mindset`, `matmul`, `flash`). `src/styles` tokens and CSS. See `docs/CONTENT_GUIDE.md` to write or port a page.

## Deploy
All targets need a single-page-app fallback to `index.html`.
- **Vercel**: import the repo. `vercel.json` has the rewrite. Build `npm run build`, output `dist`.
- **Netlify**: build `npm run build`, publish `dist`. `public/_redirects` handles the fallback.
- **GitHub Pages**: this course is deployed as part of the `education` monorepo at `https://hayden-p01.github.io/education/hpc-course/`. The root `scripts/build-site.mjs` builds it with `VITE_BASE=/education/hpc-course/`, and `.github/workflows/deploy.yml` publishes on every push to `main`. See the root `README.md`.
  Pages has no SPA rewrite, so `scripts/postbuild.mjs` writes one copy of `index.html` per route (`dist/<route>.html` and `dist/<route>/index.html`) and a `dist/404.html`. Every deep link returns a real page. Routes are read from `path: "..."` in `src/content/*/index.ts` and `src/app/App.tsx`, so new routes are picked up automatically.
