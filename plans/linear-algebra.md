# linear-algebra: intuition-first pilot

Status: **pilot approved; rolling out two lessons per batch** (2026-12-03). Branch: `linear-algebra`. Pilot lessons: 01 Vectors and spaces, 02 Matrix as a function, 02T Arrays and tensors. The user reviewed the pilot on the live site and approved it ("looks good now"). Nothing merges to `main` without the user's word.

## What the user said (feedback after reading lesson 01)

- The code snippets are a nice touch but feel abstract, and copying them to an IDE or Colab is too much friction.
- **Intuition is the most important part.** Everything should revolve around intuition and core understanding (what a vector is, what it can represent, what happens during multiplication), not numbers, code or formulas. Loved the intuition bits in lesson 01, like "a vector has three faces".
- The text is rich, which is good, but hard to navigate. More highlighting and formatting of the important lines, the things to pay attention to and the nice intuitions.

## The pilot spec

### 1. Code you run in the page, in steps you can see

- **Runs in the browser.** Python + NumPy via Pyodide, self-hosted with the site (no CDN, no runtime requests to other hosts). Loaded lazily on the first Run click, cached afterwards. Each cell has Run, Edit and Reset.
- **Stepped cells.** A lesson's code is a small notebook in labeled steps ("Step 1: two matrices from a shelf photo", "Step 2: look at them", "Step 3: multiply") with a "step 2 of 5" strip so you always know where you are. Cells share state; running a step runs any earlier step that hasn't run. **No hard line limit**: a step can be long when it needs to be, especially in later lessons. The point is clear structure, not brevity.
- **Arrays are drawn, not just printed.** After each step, new variables render by type: vector as an arrow, matrix as a colored grid (and, where useful, the grid it warps), `H×W×3` as an image, with a shape badge like `(3, 2)`. Our own lightweight renderer in the course theme, not matplotlib.
- **Data you recognize.** An RGB pixel, a box `[x, y, w, h]` from a shelf counter, an image embedding, a fall-detection keypoint. Not anonymous arrays.
- **Predict, then run.** A question before the step ("Is `b_out` in the plane? Guess first."), the run confirms or surprises.
- **Only tools already taught.** No `lstsq` in lesson 01. Enforce with a test where practical.
- **Bug cells.** "This cell has a bug: run it, read the error, fix it." Tied to "How this goes wrong".
- **Code and figures linked** where natural: change a number in a cell, the nearby widget follows.
- Keep static code blocks working for courses and lessons not yet migrated.

### 2. Intuition as the backbone

- **Named intuitions, as many as the lesson needs.** Like "a vector has three faces", "a matrix is a function", "columns are where the basis vectors land", "multiplying matrices is doing one function after another". Lessons build out from these.
- **Every section: picture → words → formula → code.** The formula summarizes the picture; the code checks it.
- **Read every formula in words** ("Ax is a mix of A's columns, weighted by x").
- **Color-coded symbols.** The same color for `v` in the figure, the prose and the equation. Must meet contrast in both themes.
- **"Where the picture breaks."** State each intuition's limits.
- **One thing, several views.** Linked panels: the same matrix as numbers, as a warped grid, as code.
- **"Explain it back."** A prompt to explain an idea in two sentences, then reveal a model answer.
- **"How a paper writes this."** One real line of paper notation, decoded, at the end of the lesson (verify the quote).
- **Intuitions page.** Like the glossary, for mental models: each named intuition with its picture and a link back, shown as a map of which builds on which. Start with the pilot lessons.

### 3. Formatting and navigation

A small, fixed vocabulary of marks:

| Mark | Use |
|---|---|
| Term link | a defined word, first use |
| **Bold** | the key claim, at most one per paragraph; reading only the bold should summarize the lesson |
| Highlighter | rare "aha" lines |
| Key idea box | a named intuition |
| Warning box | pitfalls ("How this goes wrong") |
| "Show the algebra" fold | derivations and long side notes |

Plus: shorter paragraphs and more subheadings, a margin mini-map of the lesson's key ideas (current one highlighted), "You can now say" at the end, and a skim/review mode that shows only headings, key ideas, figures and checks.

## After the pilot

- Write the conventions into `AGENTS.md` and the LA `docs/CONTENT_GUIDE.md` (done in batch 1: "Upgraded lesson format" in the content guide, a short summary under "How a lesson works" in `AGENTS.md`), then roll out to the rest of linear algebra, then the other courses.
- Split the four LA lessons over 35 min under the shared rule: 13 PCA (36), random projections (36), randomized SVD (37), sparse and Schur (37). They are on `KNOWN_OVER` in `linear-algebra/scripts/readingTime.test.ts`.

## Pilot decisions (2026-12-03, overseer)

- **Pyodide**: npm `pyodide@314.0.8` (pinned) for the core; the numpy 2.4.6 wheel is vendored in `linear-algebra/vendor/pyodide/` (checksum verified against `pyodide-lock.json` at build). `scripts/pyodidePlugin.ts` serves the files in dev and emits exactly six files to `dist/pyodide/`. Loaded on the first Run, main thread, one interpreter per visit; each notebook has its own globals.
- **Lesson code** lives in data modules (`src/content/<area>/notebooks/*.ts`) so `src/content/notebooks.test.ts` runs every step in Node Pyodide (expect strings, bug cells must raise `bug.error`, fixes must run, only taught NumPy names, no torch/cv2/scipy).
- **Reading time**: in the linear-algebra copy of `scripts/readingTime.ts`, each `<PyStep>` counts as one code block (1 minute) and its children (the predict prompt) count as prose. Other courses' copies are untouched; align them when the pilot rolls out.
- **Fixed intuition ids** for the pilot are in `src/content/intuitions/lessons/m01.tsx`, `m02.tsx`, `m02t.tsx`; a test forbids `builds` links to later lessons.
- **Migrated-lesson rules** (a page with `<PyStep>`): at least 3 KeyIdeas and one `breaks`, one CanSay before Checks, at least one ExplainBack, one PaperWrites, at least one `<Hi>` (see `elements.test.ts`).

## Rollout log

Two lessons per batch, one Sonnet writer per lesson, overseer review, integration of the shared registry and taught list, and the full gates plus headless checks. Nothing committed until the user says so.

### Batch 1 (2026-12-03): 03 The determinant, 04 Solving Ax = b

- **03** (30 min): 6 named intuitions (`det-is-area-scale`, `sign-is-orientation`, `zero-means-squashed`, `scale-factors-multiply`, `shears-keep-area`, `area-hides-shape`); 4 notebooks, 9 steps, 2 bug cells (a flip augmentation that forgets to swap left/right keypoint labels; a determinant used as a singularity alarm). SignedArea follows the `blob` cell's matrix. Paper line: Real NVP, Section 3.1, eq. (2).
- **04** (32 min): 8 named intuitions (`solving-finds-the-recipe`, `lines-cross-columns-combine`, `one-none-or-infinite`, `inverse-undoes-the-map`, `elimination-keeps-the-crossing`, `pivots-count-new-directions`, `solutions-are-a-shifted-null-space`, `lu-is-saved-elimination`); 4 notebooks, 9 steps, 2 bug cells (an explicit inverse on the Hilbert matrix; three collinear shelf corners). RowColumnPicture follows the `which` cell's `b`. Paper line: Glow, Section 3.2, eqs. (10) and (11).
- Taught names added: 03 `np.linalg.det, slogdet, cond, np.prod, np.roll, np.log, np.log10, np.sign`; 04 `np.linalg.solve, inv, matrix_rank, LinAlgError, np.indices, np.tril, np.triu`.
- 04 now lists 03 under Builds on (it builds on 03's named intuitions); its old Related entry was 03.
- No split: 04 fits at 32 minutes after cutting about 500 words of repetition. It is the densest Part 1 lesson; a split into 04A (pictures and the inverse) and 04B (elimination, rank, LU) stays an option if the user finds it long.
- Browser Python finding: Pyodide's NumPy returns NaN instead of raising `LinAlgError` on an exactly singular `solve`; the 04 prose and the bug cell say so.

