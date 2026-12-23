# linear-algebra: intuition-first pilot

**Paused 2026-12-22** at the end of Part 2 (lessons 01 to 09 are upgraded and live) so work can focus on the Ms. Snowman tracks for CV and LLMs. Resume at Part 3, starting with 10A. See `plans/ms-snowman.md`.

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


### Batch 2 (2026-12-03): 05A Column space and null space, 05B The four fundamental subspaces

Part 1 is now complete in the new format (01, 02, 02T, 03, 04, 05A, 05B; 7 / 35 upgraded).

- **05A** (31 min, 3 widgets, 8 steps): 8 named intuitions (`column-space-is-the-reach`, `solvable-means-on-the-sheet`, `few-arrows-cannot-fill`, `elimination-keeps-column-relations`, `null-space-is-what-the-map-forgets`, `null-vectors-are-column-dependencies`, `ambiguity-is-a-null-direction`, `kept-plus-crushed`). Notebooks `reachNb` (`sheet`, `basis`) and `nullNb` (`forget`, `special`, `food`, `camera`, `count`, `bug`). Running examples: a shelf counter reporting (left, right, total), whose impossible report (2, 3, 4) is off the column-space sheet; food portion scale as a null direction; camera center by solve; a LoRA-shaped low-rank update. Bug cell: a rank-1 lamp-brightness matrix with 1e-6 noise whose null space vanishes at tol 1e-12 (AssertionError; fix tol 1e-4 from the plateau). Reachability follows the `sheet` cell's `b`. Paper line: LoRA, Section 4.1, eq. (3). Fall detection (2D keypoints are blind to depth) is prose only, to save a minute.
- **05B** (32 min, 3 widgets, 1 figure, 7 steps): 8 named intuitions (`row-space-is-what-the-map-sees`, `rank-counts-from-both-sides`, `left-null-is-a-consistency-check`, `zero-means-perpendicular-to-rows`, `every-input-splits`, `row-space-to-column-space`, `leftover-is-unfixable-error`, `shortest-solution-has-no-null-part`). One notebook `subspacesNb` (`rows`, `consistency`, `bases`, `epipole`, `split`, `bsplit`, `shortest`). The big-picture figure now opens the lesson with four plain sentences (sees, blind to, produces, never produces). The shelf counter returns: its left null vector (1, 1, -1) checks every report. Bug cell: the image-2 epipole taken from `null_basis(F)` instead of `F.T`, about 2100 px off (AssertionError). SubspaceExplorer follows `split` (`x`, `M`); SplitB follows `bsplit` (`b`). Paper line: AlphaEdit (ICLR 2025), Section 3.2, eq. (10), with the clash that the paper's "null space of K0" is the left null space in Strang's naming.
- **Within taught tools**: no new NumPy names. Null spaces come from a short `rref` + `null_basis` helper built on lesson 04's elimination (special solutions are the intuition), membership from `matrix_rank([A | b])`, and the subspace split from `solve` on two bases side by side (lesson 01's basis as a recipe). `lstsq`, `pinv`, `svd`, SciPy's `null_space` and `orth` are prose only.
- **Colour scheme for the four subspaces** (now in the content guide): row space teal (a), left null space pink (b), column space green (c), input violet (d), null space amber (e). Widgets, the figure, notebook drawings and thumbnails all use it.
- **Content guide additions**: the four-subspace colours; bug steps may sit mid-notebook (unfixed bug steps are skipped as prerequisites, so later steps must not use their names); build missing routines from taught pieces when the helper teaches the idea; tolerance arguments; clamp and snap followed values; a base-path preview needs `VITE_BASE` on `vite preview` too.
- **Fixed on review**: the 2D-keypoint depth claim now says it holds for the orthographic model and, along each line of sight, for a pinhole camera; the `every-input-splits` thumbnail was redrawn (the null part did not join the row part to x, and a label was clipped); the epipole bug now shows its error in pixels, since a residual of 0.004 looked like zero.
- **Open for the user**: 05A (31) and 05B (32) sit just above the 30-minute target but under the 35 cap. No split proposed; the candidates would be 05B's "big picture of solvability" as its own short lesson, or moving the noise box and the LoRA step of 05A into lesson 12A.

### Batch 3 (2026-12-03): 06 Dot products and projection, 07 Least squares

Part 2 starts in the new format (9 / 35 upgraded). Both lessons lean on 05B: a projection is 05B's split of b, computed, and the least-squares leftover is its "error no input can fix".

- **06** (32 min, 3 widgets, 3 figures, 8 steps): 9 named intuitions (`dot-is-shadow-times-length`, `unit-vector-is-a-ruler`, `projection-is-the-closest-point`, `projecting-twice-changes-nothing`, `best-miss-is-perpendicular`, `projection-computes-the-split`, `row-is-a-stack-of-level-lines`, `cosine-keeps-only-direction`, `unrelated-is-nearly-perpendicular`). One notebook `dotNb` (`twoways`, `torso`, `line`, `sheet`, `gray`, `graybug`, `spread`, `gallery`). Running examples: fall detection uprightness as torso·up/‖torso‖ with up = (0, −1) in image coordinates; 05A/05B's shelf counter, whose impossible report (2, 3, 4) projects to (5/3, 8/3, 13/3) with error (1/3, 1/3, −1/3) along 05B's left null vector; grayscale as one row (OpenCV weights 0.299, 0.587, 0.114), a red and a green of equal gray differing by a null vector of the row; a 5-SKU embedding gallery. Bug cells: weights saved as (3, 1) so (5, 1) − (5,) broadcasts to (5, 5); a 4× longer gallery embedding wins a raw dot-product ranking (both AssertionError). ProjectionPlayground follows `a`, `b` (line mode) and `report` (plane mode, now the shelf-counter sheet, as in 05B's SplitB). Paper line: Vaswani et al. 2017, Section 3.2.1, eq. (1), replacing the attention In the wild. Ethayarajh's claim now quotes the abstract ("not isotropic"); the unverified "BERT, ELMo and GPT-2" and "0.7 or 0.8" wording is gone.
- **07** (32 min, 3 widgets, 1 figure, 8 steps): 8 named intuitions (`off-the-sheet-take-the-closest`, `normal-equations-are-dot-products`, `misses-balance-with-an-intercept`, `any-other-fit-pays-extra`, `squares-are-the-gaussian-guess`, `squares-let-one-point-shout`, `linear-in-the-coefficients`, `parallel-columns-swing-coefficients`). Notebooks `m07-boxes` (`boxes`, `pyth`, `normal`), `m07-depth` (`depth`, `noshift`), `m07-robust` (`outlier`, `huber`), `m07-cond` (`float32`). New flagship widget **One fit, two views** (`TwoViews`): the line with pink residual bars beside the R³ sketch with the green sheet and the one pink miss vector, with the Pythagoras readout; it follows `x` of `pyth` and replaces the static four-points and residual-triangle figures. Running example: food-portion depth alignment z ≈ s d + t on five anchors (MiDaS-style). Bug cells: scale-only alignment whose residuals sum to 0.234; float32 normal equations, where Pyodide's `solve` returns [nan, nan] (both AssertionError). Huber by iteratively reweighted `lstsq` from taught pieces. Paper line: MiDaS (Ranftl et al., TPAMI 2022), Section V, "Scale- and shift-invariant losses", eqs. (2) to (4), in disparity space. Dropped for time: the homography-normalization warning box, the GPS callout, `weight-is-trust` as a named idea (weights stay in prose).
- **Part 2 colour scheme** (in the content guide): the direction measured along = a (teal, a row), projection, fitted values and the sheet = c (green), error and residual bars = b (pink), coefficients and inputs = d (violet), a row's zero level set = e (amber), b and data neutral; a second fit is dashed neutral with a legend.
- **Taught names**: 06 `np.linalg.norm, np.outer, np.arccos, np.degrees, np.std, np.argmax, np.trace`; 07 `np.linalg.lstsq, np.median, np.argmin`. QR stays prose in 07 (lesson 08 teaches it).
- **Fixed on review**: three glossary links lost in the 06 rewrite (dual vector, projection matrix, orthogonal complement); ProjectionPlayground snapping back to plane mode after a `line` run, because every run republishes all variables and the last follower won (NbFollow now reacts only to changed values; rule in the content guide); the row-vector widget's default x sat on top of w and hid the green shadow the prose names (moved, shadow drawn above w, neutral drop line added); 07's Pythagoras idea and derivation moved next to the cell and widget that show it, with three-box numbers; MiDaS decoding said the predictions were entries of b (they fill A's first column) and cited "Section 5" (it is Section V); a clipped caption on the `dot-is-shadow-times-length` thumbnail; colour slips in two 07 thumbnails (median and the noise curve now neutral, the mean green); "face down" pose renamed "head down"; LineFit's legend said "dashed black", which is white in the dark theme.
- **Content guide additions**: the Part 2 colour scheme; a one-line reading-time command; carry over every `<Term>` link when rewriting; one notebook per independent story; followers of several variables react only to changes; thumbnail caption widths and neutral colours for non-fit answers.
- **Open for the user**: 06's ProjectionPlayground appears once, in section 2; the section 3 cell (`sheet`) drives its plane view from further down the page, because a second instance would cost 2.5 minutes. Both lessons sit at 32 minutes, under the 35 cap and just above the 30 target. If 07 feels long, the split would be 07A "Least squares as projection" (sections 1 to 3) and 07B "Fitting in practice" (curves, outliers, conditioning).

### Batch 4 (2026-12-07): 08 Orthogonal matrices, 09 Change of basis

Part 2 is now complete in the new format (11 / 35 upgraded). 09 now lists 08 under Builds on (it uses "the transpose reads the coordinates" for C = −Rᵀt); its old Related entry was 08.

- **08** (32 min, 3 widgets, 3 figures, 8 steps): 9 named intuitions (`orthogonal-is-a-rigid-move`, `columns-are-a-perpendicular-ruler-set`, `turn-or-mirror`, `transpose-reads-the-coordinates`, `straighten-by-removing-shadows`, `qr-is-the-bookkeeping`, `qr-makes-least-squares-a-back-substitution`, `turn-order-matters`, `three-numbers-are-enough`). Notebooks `m08-rigid` (`rigid`, `mirror`), `m08-ruler`, `m08-gs` (classical Gram-Schmidt loop, then `np.linalg.qr` after a sign fix), `m08-ls` (QR against the normal equations on 07's float32 matrix), `m08-order`, and two bug notebooks: `m08-degrees` (a 90 degree pan with degrees passed to `np.sin`; AssertionError) and `m08-drift` (10,000 float32 updates leave |RᵀR − I| = 6.0e-04; fix: QR every 100 updates gives 2.6e-08). Widgets follow `angle` (RigidMapExplorer), the 3×3 `A` (GramSchmidtStepper, which switches to its 3D view) and `turn_x`/`turn_z` (RotationComposer). Paper line: Zhou et al., CVPR 2019, eq. (16), the 6D representation as a Gram-Schmidt map. Quaternions, Rodrigues and gimbal lock stay in prose with the table of four representations.
- **09** (33 min, 3 widgets, 2 figures, 8 steps): 8 named intuitions (`coordinates-describe-one-arrow`, `b-turns-b-coordinates-into-standard`, `change-matrices-chain-right-to-left`, `one-map-many-matrices`, `a-good-basis-makes-a-map-simple`, `a-frame-is-a-basis-plus-an-origin`, `labels-cancel`, `camera-center-is-not-t`). Notebooks `m09-coords` (`shelf`, `chain`, `direction`), `m09-map` (`similar`, `powers`), `m09-dct` (an 8-point DCT matrix from `np.cos`), `m09-frames` (`pose`, `tbug`). Bug cells: the turned-grid coordinates computed with B instead of a solve, and t read as the camera position (both AssertionError). The diagonalizing basis (1, 1), (1, −1) is handed to the learner; "eigen" is only a pointer to 10A, and the SameMap widget no longer says eigenbasis. BasisPath follows `x` and `B`, SameMap follows `A`; FramesPlayground is a 2D top view and does not follow the 3D pose cell. Paper line: Kerbl et al., 3D Gaussian Splatting (SIGGRAPH 2023), eqs. (5) and (6).
- **Taught names**: 08 `np.linalg.qr, np.radians`; 09 `np.linalg.matrix_power`. A small `with_one` helper from `np.concatenate` replaces `np.append`.
- **Colour roles** (in the content guide): 08 rulers = a, coordinates and R = d, removed shadow = c, leftover = b; 09 first basis and object frame = a, coordinates = d, second basis, camera frame and camera center = c, trap result = b, translation and world frame neutral.
- **Content guide additions**: the 08/09 colour roles; the silent-drift bug cell pattern (assert a measured threshold with margin); handing over objects a later lesson names.
- **Fixed on review**: stray headless Chrome instances on 9333 and a preview server on 4318 from writer checks were stopped; "centre" spelling made "center" in 09; the old RotationComposer note claimed both turn orders agree at 180 degrees (08 writer corrected it).
- **Fixed on review (second pass)**: 08's "x minus shadow: on the mirror" label moved off the dashed mirror line; the `transpose-reads-the-coordinates` thumbnail's q1 and 1.2 labels no longer collide; 09's frames playground labels the dragged point ("point"), since "obj" sat next to it and read as its name; tf2 wording now quotes its README (ros2/geometry2: "maintains the relationship between coordinate frames in a tree structure buffered in time"), the walk-and-invert claim is gone; long end-of-line comments in 09's cells shortened or moved to their own line; "centimetres", "centerd", "renormalise", "neighbouring" fixed. Checked and correct: every number in both pages and notebooks, direction of B and C^-1 B, C = -R^T t and T_a_from_b throughout, the diag(1,-1,-1) OpenCV/OpenGL flip (OpenCV x right, y down, z forward; OpenGL camera x right, y up, looks down -z; a half turn about x), Solà eq. (30) (q^-1 = q* for unit quaternions). No eigenvector teaching in 09.
- **Known, not changed**: the shared `.fig-scroll svg { min-width: 560px }` makes 08/09 `Fig` drawings (mirror, rulers, rope, one arrow, DCT) scroll sideways at 400px, as in earlier lessons; a per-lesson `min-width: 0` would fit them but shrink labels to about 9px.
- **Open for the user**: 08 (32) and 09 (33) sit above the 30-minute target but under the cap. If 09 feels long, the split would be 09A "Coordinates and the change matrix" (sections 1 to 2) and 09B "Maps, easy bases and frames" (sections 3 to 5). The tf2 sentence in 09 now quotes its README.
