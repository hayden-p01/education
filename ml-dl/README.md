# Lines to Layers

Machine learning and deep learning (folder and slug `ml-dl`). So far it holds the Ms. Snowman beginner track: seven short lessons for readers who do not program. All seven lessons are written. There are no full-course lessons yet, so the course home opens onto the track. Vite + React + TypeScript, React Router, plain CSS tokens.

## Run
```bash
npm install
npm run dev
npm run typecheck && npm run lint && npm test && npm run build
VITE_BASE=/education/ml-dl/ npm run build && npx vite preview --base /education/ml-dl/ --port 4320
```
Headless checks: `scripts/headless/README.md`.

Storage keys: `ml-dl-theme`, `ml-dl-sidebar-collapsed`, `ml-dl-snowman-progress-v1`.

## Layout
`src/track` is the portable Ms. Snowman framework (see its README; CV and LLM copy it). `src/app` is the shell. `src/content/snowman` holds the lessons, `src/content/fullPlan.ts` the planned full lessons, `src/content/registry.ts` the written ones (none). Specs are in `docs/`.

`dist/meta.json` reports 0 lessons: Ms. Snowman lessons do not count on the home page.
