# Headless checks

Dependency-free headless Chrome checks used for every upgrade batch. They launch Chrome with `--headless=new` and a throwaway profile; never point them at a real browser profile.

```sh
# preview the base-path build first
VITE_BASE=/education/linear-algebra/ npm run build
VITE_BASE=/education/linear-algebra/ npx vite preview --port 4310

# layout: every route x light/dark x 1400/400px; console errors, overflow, clipped SVG text, KaTeX errors, screenshots
node scripts/headless/layout.mjs http://localhost:4310/education/linear-algebra <outDir> /course/05a-column-and-null-space /intuitions

# interaction: dependency runs, bug cells and fixes, widgets following cells (see configs/ for examples)
node scripts/headless/interact.mjs http://localhost:4310/education/linear-algebra <outDir> scripts/headless/configs/cfg05b.json
```

Put `<outDir>` in a scratch folder outside the repo.
