# Headless checks

Headless Chrome only, never the reader's own browser. Start a preview of the build, then:

```bash
VITE_BASE=/education/ml-dl/ npm run build
npx vite preview --base /education/ml-dl/ --port 4320 --strictPort
node scripts/headless/layout.mjs http://localhost:4320/education/ml-dl /tmp/shots /snowman /snowman/01-learning-from-examples /snowman/03-drawing-the-line /glossary
node scripts/headless/interact.mjs http://localhost:4320/education/ml-dl/ /tmp/shots
```

`layout.mjs` checks every route in both themes at 1400px and 400px (console errors, overflow, clipped SVG text,
external requests). `interact.mjs` drags, taps and types through both plays of lesson 03, and `interact-01-02.mjs` (same
arguments) through lessons 01 and 02; `interact-04-05.mjs` does the same for 04 and 05, and
`interact-06-07.mjs` for 06 and 07. Open the screenshots
and look at them: the scripts cannot see overlapping labels or unreadable colors.
