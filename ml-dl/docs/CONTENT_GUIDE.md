# Writing a Ms. Snowman lesson

Spec: `plans/ms-snowman.md` (branch `home`) and `SNOWMAN_OUTLINE.md`. Reader: "The Ms. Snowman reader" in `AGENTS.md`.

## Add a lesson
1. Write `src/content/snowman/pages/Name.tsx` and add `Component: lazy(() => import('./pages/Name'))` and `headings` to its entry in `src/content/snowman/index.ts`. Without `Component` the entry is a "coming soon" stub.
2. Put widgets in `snowman/widgets`, and anything the text claims about data or a model in `snowman/logic`, with tests.
3. Add its route to `scripts/headless` runs.

## Order of a page
The shell prints the question, the reminder, "Go deeper", "Mark as done" and the pager. The page holds, in order:
play (`<Widget>`), the idea in words, `<Analogy breaks={…}>`, the second play, `<Trust>`, `<TellAFriend>`, `<Peek>`.

## Components (`src/track/lesson.tsx`, `src/components`)
`Analogy`, `NewWord`, `Trust`, `TellAFriend`, `Peek`, `DatedBox` (facts that can go stale, with sources checked on the web), `Widget`, `Controls` with `useAnimation`, `H3`, `M` and `Math` (inside `Peek` only).

## Rules
- 10 to 15 minutes. The build estimates it and a test fails above 15. `Peek` is not counted.
- At most two sentences in a reminder.
- No required code or formula. No later lesson and no full lesson assumed.
- Controls work by mouse, finger and keyboard, with targets of at least 44px. Nothing overflows at 400px. No motion under `prefers-reduced-motion`.

## What other courses rely on
See the handover table in `SNOWMAN_OUTLINE.md`. Lesson 04 must say that people choose what counts as "wrong"; 05 that a model still answers for things unlike anything it saw; 07 that a model copies what it is shown, including what nobody intended.

## Full lessons (later)
The first one needs a full-course page shell and home (copy `PageShell.tsx` and `Home.tsx` from `linear-algebra`), an entry in `src/content/registry.ts`, `<SimplerVersion path={…} />` on its page, and `index` in `App.tsx` pointing at the full home. The switch and "Go deeper" then appear by themselves.
