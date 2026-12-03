# Grids to Gradients: course outline

Linear algebra for AI engineers, from the picture to the formula.

This file is the spec for the course. Every page in the app mirrors one entry below: the same sections (H3s), the same "covers" bullets, the same planned derivations, figures, widgets, code and tables, the same "In the wild" callouts, the practical takeaway and the same check-yourself questions. When a page changes, keep this file in sync. The repo-wide teaching rules are in `AGENTS.md` at the repository root.

- Audience: an AI engineer who ships computer vision projects and wants the linear algebra underneath (matrices, subspaces, SVD, Jacobians) as geometric intuition, not formulas to memorize. Engineering over research, with a solid base of theory.
- Lessons: one sitting each, 20 to 30 minutes of reading plus widgets, 3 to 5 sections. Pages that were too big are split into A and B lessons (05, 10, 12, 15, 16). 24 core lessons, about 620 minutes in total, plus three deep dives. Lesson 02T (arrays and tensors in code) sits between 02 and 03 without changing any other route. An optional advanced track adds eight lessons, A1 to A8 (see "Advanced track" below).
- Lesson pattern: an opening question, the picture first (2 to 4 widgets), a "Predict first" step, the formula once the reader could predict it, one or two derivations that carry the insight (everything else is stated as a result with its intuition), a short NumPy check for each claim, "In the wild" applications, a practical takeaway, and three check-yourself questions that test understanding. Every lesson also opens with a **Refresher** (two or three lines recalling what it needs, with links), uses **running examples** from the learner's projects (shelf counting, fall detection, food portion estimation) where they fit, has one or two **How this goes wrong** boxes (symptom, cause, fix), ends with **Further reading** (one to three curated items) and, where a key paper exists, a **Reading the paper** guide (which sections to read and skip, the notation map, the one figure or equation that matters, claims and evidence). Every advanced lesson has a paper guide. Terms link at first use to the **glossary** (`/glossary`, also searchable with ⌘K); each entry lists its glossary terms.
- Code: Python with NumPy for checks, PyTorch where autograd or layer shapes matter.
- Status: written. Every page is finished: no entry has `status: 'outline'`. Each entry below records what the page holds (sections, derivations, widgets, figures, tables, code, callouts, takeaway and questions). Every named paper, venue, date, API name and number on the pages was checked against a source, and claims that could not be checked were dropped. Notation follows `docs/CONVENTIONS.md`, which overrides any formula here.
- Links: "Builds on" lists only what a lesson truly needs, always earlier lessons (a test enforces it). "Related" lists optional helpful pages. "Used in" on a lesson is derived from the deep dives' Builds on lists. "Used in the CV course" names the Pixels to Worlds (cv-course) modules that rely on the lesson.
- Style: plain, active voice, no em-dash asides, no filler.

## Routes

| Route | Number | Title | Minutes |
| --- | --- | --- | --- |
| `/` | | Home | |
| `/course/00-the-map` | Lesson 00 | The map | 20 |
| `/course/01-vectors-and-spaces` | Lesson 01 | Vectors and spaces | 25 |
| `/course/02-matrix-as-function` | Lesson 02 | A matrix is a function | 30 |
| `/course/02t-arrays-and-tensors` | Lesson 02T | Arrays and tensors in code | 30 |
| `/course/03-determinant` | Lesson 03 | The determinant | 20 |
| `/course/04-solving-ax-b` | Lesson 04 | Solving Ax = b | 30 |
| `/course/05a-column-and-null-space` | Lesson 05A | Column space and null space | 25 |
| `/course/05b-four-subspaces` | Lesson 05B | The four fundamental subspaces | 25 |
| `/course/06-dot-products-and-projection` | Lesson 06 | Dot products and projection | 25 |
| `/course/07-least-squares` | Lesson 07 | Least squares | 30 |
| `/course/08-orthogonal-matrices` | Lesson 08 | Orthogonal matrices | 25 |
| `/course/09-change-of-basis` | Lesson 09 | Change of basis | 25 |
| `/course/10a-eigenvectors` | Lesson 10A | Eigenvectors | 25 |
| `/course/10b-eigenvalues-in-action` | Lesson 10B | Eigenvalues in action | 25 |
| `/course/11-symmetric-matrices` | Lesson 11 | Symmetric matrices | 30 |
| `/course/12a-svd` | Lesson 12A | The SVD | 25 |
| `/course/12b-using-the-svd` | Lesson 12B | Using the SVD | 25 |
| `/course/13-pca-and-low-rank` | Lesson 13 | PCA and low rank | 30 |
| `/course/14-derivative-is-linear` | Lesson 14 | The derivative is a linear map | 25 |
| `/course/15a-matrix-gradients` | Lesson 15A | Gradients with respect to matrices | 20 |
| `/course/15b-backprop` | Lesson 15B | Backprop | 25 |
| `/course/16a-curvature-and-newton` | Lesson 16A | Curvature and Newton's method | 25 |
| `/course/16b-gauss-newton-and-lm` | Lesson 16B | Gauss-Newton and Levenberg-Marquardt | 25 |
| `/course/17-numerics` | Lesson 17 | Numerics | 30 |
| `/advanced/random-projections` | Advanced A1 (after 06) | Random projections and the Johnson-Lindenstrauss lemma | 25 |
| `/advanced/why-spectral-and-svd` | Advanced A2 (after 12A) | Why the spectral theorem and the SVD are true | 30 |
| `/advanced/matrix-norms` | Advanced A3 (after 12B) | Matrix norms and the spectral norm | 25 |
| `/advanced/randomized-svd` | Advanced A4 (after 13) | Randomized SVD and sketching | 25 |
| `/advanced/kronecker-and-vec` | Advanced A5 (after 15A) | Kronecker products and the vec trick | 25 |
| `/advanced/lie-groups` | Advanced A6 (after 16B) | The matrix exponential and Lie groups for rotations | 30 |
| `/advanced/sparse-and-schur` | Advanced A7 (after 16B) | Sparse matrices and the Schur complement | 25 |
| `/advanced/iterative-solvers` | Advanced A8 (after 17) | Iterative solvers: power iteration, conjugate gradient and Lanczos | 30 |
| `/deep/camera-matrix` | Deep dive D1 | The camera matrix | 30 |
| `/deep/fourier` | Deep dive D2 | Fourier as a change of basis | 30 |
| `/deep/neural-networks` | Deep dive D3 | A neural network as linear maps | 30 |
| `/glossary` | | Glossary (all terms, filter, deep links per term) | |
| any other path | | 404 | |

## Part 1: What a matrix is

### 00 The map
`/course/00-the-map` · Part 1 · chips: three pictures, the route, NumPy
**Goal:** See why linear algebra runs underneath vision and deep learning, and how this course builds each idea from a picture before a formula.
**Time:** about 20 minutes
**Builds on:** none
**Refresher:** (1) Arrays: a vector as a 1D NumPy array, a matrix as a 2D array, and `A @ x` (links to 02T shapes). (2) The plane: a point as a pair of coordinates, and the grid of horizontal and vertical lines.
**Used in the CV course:** 00 The map (the matrices behind the pipeline), 01.1 The camera model (K and [R|t] as the first matrices of the pipeline), 04.1 Convolutional networks (layers as matrix products), 04.2 Transformers and pretraining (patches and attention as matrix products)
**Opening question:** A 224×224 photo goes into your network and a label comes out. What, geometrically, happened to the photo on the way, and which of the objects you meet in a paper (matrices, subspaces, Jacobians) are doing it?

#### Why linear algebra keeps showing up
- A photo (224, 224, 3) read row by row is a vector of 150528 numbers. A vision system is a rule turning vectors into vectors; near an input it is a matrix, away from it a matrix plus a bend. The linear part is the skeleton you debug. A linear layer to 10 scores is a 10 × 150528 matrix: 1505290 parameters with the bias.
- Where it hides, as a table of five stations with shape and lesson link: K (3×3, lesson 02 and D1), rotation R (3×3, 08), homography H (3×3, 12B), a convolution layer as a large mostly empty matrix (D2), attention scores QKᵀ (tokens × tokens, 06).
- Why formula-first fails: you can multiply matrices correctly and still not know why the camera center is a null space or why the SVD must exist. The course gives the picture first, then the formula you could already guess.
- Derivation worked by hand: f(e1) = (2, 1), f(e2) = (0, 3) gives f(4, −1) = 4(2, 1) − (0, 3) = (8, 1), the same as W x with W = [[2, 0], [1, 3]]. In general column j of W is f(eⱼ).
- Central equation: `f(x) = x₁ f(e₁) + … + xₙ f(eₙ) = W x`
> Code: **photo_is_vector.py.** Flatten a random 224×224×3 array, build `nn.Linear(150528, 10)`, print the shapes (150528,), (10, 150528), (10,) and the parameter count 1505290.
> Derivation: **Why a layer is a matrix.** Feed the basis vectors, write the outputs as columns, and linearity gives W x for every input. Insight: a linear function is fixed by what it does to the basis arrows, and a layer and a matrix are the same object (lesson 02).
> Code: **layer_columns.py.** An `nn.Linear(3, 2, bias=False)` fed the identity returns the columns of its weight, and layer(x) equals W @ x.
> In the wild (Vision): **A vision transformer starts with one matrix.** ViT (Dosovitskiy et al., "An Image is Worth 16x16 Words", arXiv 2010.11929) flattens 16×16×3 = 768-number patches and applies a trainable linear projection to D dimensions (section 3.1); ViT-Base has D = 768 (Table 1).
> Table: **One photo, five matrices.** Station, the matrix, shape, and the lesson that explains it.

#### Three pictures: arrows, grids and data
- Arrows: a vector is an arrow and a matrix sends arrows to arrows. By hand with A = [[2, 1], [0, 1]]: (1, 1) becomes (3, 1). Built on lesson 01.
- Grids: the unit square (0,0), (1,0), (1,1), (0,1) lands on (0,0), (2,0), (3,1), (1,1), a parallelogram of area 2 = det A, with edges equal to the columns of A. Lessons 02 and 03.
- Data: a table of numbers is a cloud of points, and a matrix turns a round cloud into an ellipse. The behind-the-scenes picture for the SVD and PCA (lessons 12A and 13).
- One matrix, three readings; the skill is picking the one that answers your question. The squash preset has det 0, so the square collapses to a segment and the cloud to a line.
- Result: a cloud with covariance C mapped by A has covariance A C Aᵀ.
- Central equation: `C' = A C Aᵀ`
> Widget (built): **Three readings of one matrix (modes: arrows, grid, cloud).** Five presets and four entry sliders for one 2×2 matrix, a Reading select, and Play/Step/Reset morphing from the identity. Arrows: three input arrows (dashed) and their images. Grid: the warped grid and the unit square's image. Cloud: 120 seeded Gaussian points and the image of a circle. The readout shows A, the images, |det A| or the covariance before and after.
> Running example: **Shelf counting: one photo, three readings.** Detection box centers are a cloud, the photo-to-shelf warp is a grid map, and each SKU embedding is an arrow.
> Code: **three_readings.py.** A on three arrows, the unit square (area 1.0 to 1.25 = det A) and 500 points (covariance equals A C Aᵀ).

#### The route through the course
- 24 lessons including this one, each about 20 to 30 minutes. Topics too big for one sitting are split into A and B (05, 10, 12, 15, 16). Each lesson lists what it builds on and none depends on a later one.
- Part 1, What a matrix is: 01, 02, 02T, 03, 04, 05A, 05B. Part 2, Length, angle and best fits: 06, 07, 08, 09. Part 3, The structure inside a matrix: 10A, 10B, 11, 12A, 12B, 13. Part 4, Calculus meets linear algebra: 14, 15A, 15B, 16A, 16B, 17.
- Three deep dives apply the toolkit to one object each: D1 The camera matrix, D2 Fourier as a change of basis, D3 A neural network as linear maps.
- An optional advanced track of 8 lessons (A1 to A8) gives research-level depth. It is off by default and toggled in the top bar; when on, core pages show "Go deeper" links.
> Figure: **Course route.** Four rows of linked boxes, one per part, for the 23 following lessons, plus a row of the three deep dives. The prerequisite edges were cut; each lesson lists its own.
> Table: **Route table.** One row per part: the question it answers, its lessons and what it unlocks in vision.

#### How each lesson works
- Every lesson opens with a question and answers it in the same order: the picture (usually a widget), the formula once you could have guessed it, a NumPy check, then where it runs in real systems. A short refresher at the top recalls what the lesson needs.
- Widgets are meant to be touched. A "Predict first" line asks for a guess before the slider moves; code cards are short and each confirms one intuition.
- Recurring boxes: "In the wild", "How this goes wrong" (symptom, cause, fix), "Practical takeaway", and three closing questions that ask you to predict or decide. Terms are defined once at first use and link to the glossary (also searchable with the command key plus K). Each lesson names the Pixels to Worlds lessons that lean on it.
- The planned "Anatomy of a lesson" figure was cut; the section describes it in prose.

#### Conventions and setup in one screen
- Vectors are columns and matrices act on the left: `y = Ax`. The product `AB` applies `B` first. `A` is `m × n`: it maps `ℝⁿ` to `ℝᵐ`, so its columns live in the output space. By hand: A = [[1, 0, 2], [0, 1, −1]] sends (1, 2, 3) to (7, −1).
- Names used throughout (conventions table with symbol, meaning, shape and introducing lesson): `x`, `A`, `C(A)`, `N(A)`, `A = UΣVᵀ`, the Jacobian `J` (`m × n`), the camera `P = K[R|t]` with center `C = -Rᵀt`.
- Code: NumPy writes `A @ x`. PyTorch `nn.Linear` stores the weight as `(out, in)` and computes `XWᵀ + b` on row-batched inputs of shape `(batch, in)`. This is the one place the course flips rows and columns.
- Setup: Python 3 with NumPy, Matplotlib, PyTorch only where flagged. Use `np.allclose` instead of `==` and `np.linalg.solve` instead of `inv` (lessons 04 and 17).
- Central equation: `y = Ax, A is m × n, ℝⁿ → ℝᵐ`
> Widget (built): **Layer shape calculator.** Sliders for in features, out features and batch (the Controls sweep the batch from 1 to 12), plus a "forget the transpose" toggle. It draws X, Wᵀ and Y as blocks and the readout gives the weight shape (out, in), the parameter count in·out + out, the course matrix A as out × in, and the PyTorch-style shape error, or a note that a square layer fails silently.
> Table: **Conventions table.** Symbol, meaning, shape and introducing lesson, as a reference to keep open.
> Code: **layer_rows.py.** Versions (python 3.12, numpy 2.5, torch 2.15), then for `nn.Linear(3, 2)` one input equals W @ x + b and a batch (5, 3) equals X @ W.T + b; `X @ W` raises "mm: mat1 and mat2 shapes cannot be multiplied (5x3 and 2x3)" and a square layer is silently wrong.
> How this goes wrong: **A silently transposed weight.** Symptom: a hand-written layer gives different outputs from `nn.Linear` on the same weights, but throws no error when the layer is square. Cause: `nn.Linear` stores the weight as (out, in) and computes `x @ W.T` on row-batched inputs, and a square weight multiplies fine in either order. Fix: compare against `layer(x)` on one input with `np.allclose`, use a non-square layer in tests, and print shapes before every product.
> Further reading: (1) *Essence of linear algebra*, chapter 1, Vectors, 3Blue1Brown (Grant Sanderson), the arrow picture this course starts from. (2) *MIT 18.06 Linear Algebra*, Spring 2010, Gilbert Strang (OCW), the standard picture-first university course.

**Practical takeaway:** Before you debug a model, read it as matrices with shapes. Print `.shape` before every product, remember that vectors are columns and `nn.Linear` weights are (out, in), and test hand-written layers with non-square sizes so a transposed weight fails loudly. When a result surprises you, ask which of the three pictures (arrows, grid, cloud) the question lives in, and draw that one.

**Check yourself**
1. A friend says "a neural network layer is just a matrix times a vector". Name one thing that statement leaves out, and say where in a pipeline it matters. (Answer: the bias and the nonlinearity; the matrix picture is exact only for the linear part and small changes around one input.)
2. You write a camera pipeline as `P = K[R|t]`. Which of the two factors touches the world point first, and how does the order of the product show it? (Answer: [R|t] does, because a product applies its rightmost factor first.)
3. `nn.Linear(3, 2).weight` has shape `(2, 3)`. Is that the `A` of `y = Ax` or its transpose, and what shape must a batch of inputs have? (Answer: A itself; the batch is (5, 3) and the layer computes X @ W.T + b.)

**Glossary terms:** Matrix, Linear layer, Batch

### 01 Vectors and spaces
`/course/01-vectors-and-spaces` · Part 1 · chips: span, basis, dimension, coordinates
**Goal:** See a vector as an arrow, a list of numbers and anything you can add and scale, and learn what span, basis and dimension mean in pictures.
**Time:** about 25 minutes
**Builds on:** none
**Related:** 00 The map
**Refresher:** (1) Arrays: an array is a list of numbers with a shape, and an image has shape (height, width, channels); links to lesson 00 "Three pictures". (2) The plane: points as coordinate pairs, and adding two arrows by walking one after the other.
**Used in the CV course:** 01.1 The camera model (3D points and pixel coordinates as vectors, the columns of K), 04.2 Transformers and pretraining (patch tokens and features as vectors), 09 Vision-language models (image and text embeddings in one space), Shelf 03 Recognizing the SKU (product embeddings as points)
**Opening question:** A fall detector gets 17 keypoints and a shelf counter gets a 224×224 color image: both are long lists of numbers. Can you add or average two of them meaningfully, what does it mean for two to be near each other, and what would it take to say where one of them is?

#### What a vector is
- Three faces of one object: an arrow (length and direction), a list of numbers (coordinates), and anything you can add and scale. Hand case `u = (2,1)`, `v = (1,2)`: `u + v = (3,3)`, `2u = (4,2)`, `-u = (-2,-1)`, `u - v = (1,-1)`.
- Result and intuition: addition and scaling are the whole definition; every later use of "linear" depends only on them.
- A point and an arrow from the origin are the same data. The origin is the zero vector. Length and angle are not part of the definition; they arrive with the dot product in lesson 06.
- Quick refresher: a vector in NumPy has shape `(n,)`, no orientation; `*` is entrywise, `@` is the matrix product.
> Widget (built): **Vector ops (modes: add, subtract, scale).** Add slides the second arrow tip to tail, with a "Walk v first" toggle showing the order does not matter. Subtract slides `u - v` back to the origin. Scale sweeps the factor from -2 to 2.
> Running example: **Fall detection: a pose is a vector.** A pose with 17 keypoints flattens to a vector in `ℝ³⁴`, and a clip of T frames to `ℝ³⁴ᵀ`. Averaging two poses is a vector operation.

#### Linear combinations and span
- Picture: two arrows and two sliders reach every point `c₁a₁ + c₂a₂`. Hand case `a₁ = (2,1)`, `a₂ = (1,2)` reaches `(4,5)` with `c = (1,2)`; with `a₂ = (4,2)` every combination is a multiple of `(2,1)`, only a line.
- The span is the set of all linear combinations. It always contains the origin and is flat, so it is a subspace.
- **Predict first:** in `ℝ³`, two non-parallel arrows reach a plane, a third inside it adds nothing, a third outside reaches all of `ℝ³`.
- Central equation: `c₁a₁ + c₂a₂ + … + cₖaₖ`
> Widget (built): **Span explorer (modes: 2D, 3D).** 2D: a tilt slider for `a₂` (0 is parallel to `a₁`), sliders for `c₁` and `c₂`, a lattice of integer combinations, and a target `b = (3,-1)` with the reaching coefficients in the readout. 3D: three arrows, a lift of `a₃` out of the plane of `a₁` and `a₂`, a view angle and a rank readout.
> Code: **span_in_plane.py.** `np.linalg.lstsq` recovers coefficients (1.5, -0.5) with miss 5e-16 inside the plane, and misses by 0.816 for a target pushed out of it.

#### Independence, basis and dimension
- Independent: none of the arrows is in the span of the others; the only combination equal to the zero vector has every coefficient 0. Hand tests on `(2,1),(4,2)` (dependent) and `(2,1),(1,2)` (independent).
- A basis is an independent set that spans the space; dimension is the number of arrows in a basis, the same for every basis (used, not proved).
- **Predict first:** a plane through the origin has dimension 2 whatever two arrows span it, a line has dimension 1 even inside `ℝ¹⁰⁰`.
- Central equation: `v = c₁b₁ + c₂b₂ + … + cₙbₙ`
> Derivation: **Why a basis gives unique coordinates.** Subtract two coefficient lists for the same vector to get a combination equal to zero; independence forces equal coefficients.
> How this goes wrong: **Rank is a count decided by a tolerance.** Symptom: full rank for a feature matrix with a noisy duplicate column, and `solve` returns coefficients around 1e10. Cause: independence is exact but noise makes columns nearly dependent, and `matrix_rank` counts singular values above `S.max() * max(M, N) * eps`. Fix: inspect the singular values (lesson 12A) and choose the tolerance on purpose (`tol=1e-6` gives rank 2).
> Code: **is_it_a_basis.py.** Rank 3 and coordinates (1.5, 0.5, 0) for a basis; rank 2 for a dependent column; a 1e-10 perturbation keeps rank 3 at the default tolerance 2e-15.

#### Coordinates are a choice
- Picture: one arrow, two grids. Hand case `v = (3,2)` in the basis `b₁ = (1,0)`, `b₂ = (1,1)` has coordinates `(1,2)`; stretching the basis by 2 gives `(0.5,1)`.
- **Predict first:** the first coordinate of `(3,1)` in that basis is smaller than 3.
- Computing the new coordinates solves `Bc = v`, so `c = B⁻¹v` (inverse in lesson 04; in code use `np.linalg.solve`).
- Why it matters later: a matrix is a map written in some basis (lesson 09), and the best basis makes it simple (lesson 10A and lesson 12A).
- Central equation: `v = Bc ⇔ c = B⁻¹v`
> Widget (built): **Two grids, one arrow.** Draggable tips of `b₁`, `b₂` and `v` (arrow keys too), preset bases, a stretch sweep from 0.5 to 3, both coordinate lists and the rebuilt vector; parallel arrows are reported as not a basis.
> How this goes wrong: **Pixel coordinates in the wrong order.** Symptom: keypoints mirrored across the diagonal, or wrong only on non-square images. Cause: OpenCV uses (x, y) = (column, row) while arrays index `[row, col]`. Fix: name the order next to every variable and test with a known corner.
> Code: **two_coordinate_lists.py.** Standard, skewed and stretched bases give (3,2), (1,2), (0.5,1) and all rebuild (3,2).

#### Images, embeddings and functions as vectors
- An image is a vector: a 224×224×3 image is a point in `ℝ¹⁵⁰⁵²⁸`, adding two images blends them and scaling dims one. Natural images fill a thin sliver of it (PCA, lesson 13).
- An embedding is a vector a network produces; "nearby" needs length and angle (lesson 06). Distance intuition fails in high dimension: nearest and farthest of 200 random points differ by 18.8x in 2D and 1.01x in 150,528 dimensions.
- Functions are vectors: polynomials of degree at most 2 form a 3-dimensional space with basis `1, x, x²`, and a sampled signal is a vector of samples (deep dive D2).
> Code: **vectors_everywhere.py.** A pose in `(34,)`, an image blend in `(150528,)`, polynomial addition and scaling checked with `np.polyval`, and the distance ratio demo.
> In the wild (Vision): **Mixup: training on blends of images.** Zhang, Cisse, Dauphin and Lopez-Paz (ICLR 2018) train on linear combinations of two images and their labels.
> In the wild (Search): **Embeddings: nearby means similar.** CLIP (Radford et al., 2021) places images and captions in a shared vector space; retrieval finds the closest stored vectors.
> In the wild (Graphics): **RGB color space.** A pixel color is a 3-vector, and a cross-fade is a linear combination.
> Figure (inside the callout): **The RGB cube.** Axes R, G, B, two colors `c₁` and `c₂`, and their midpoint on the segment between them.

> Further reading: (1) *Essence of linear algebra*, 3Blue1Brown (Grant Sanderson), 2016, chapter 2 "Linear combinations, span, and basis vectors". (2) *MIT 18.06 Linear Algebra, lecture 1 "The geometry of linear equations"*, Gilbert Strang (OCW Spring 2010 listing, video recorded Fall 1999).

**Practical takeaway:** Before you trust a distance between embeddings or a regression on features, ask what the coordinates mean and how many independent directions they hold. Look at `np.linalg.svd(X, compute_uv=False)` rather than one `matrix_rank` number, flatten images with `reshape(-1)` in a fixed order, and write the coordinate order (x, y or row, col) beside every point variable.

**Check yourself**
1. Three arrows in `ℝ³` all lie in one plane. Can they be a basis? What is the dimension of their span, and what does that say about independence?
2. The vector `v` has coordinates (3, 1) in the standard basis. In the basis `b₁ = (1,0), b₂ = (1,1)`, is its first coordinate bigger or smaller than 3? Decide from the picture before computing.
3. A 28×28 grayscale image is a vector in `ℝ⁷⁸⁴`. Is the set of all images with average brightness exactly 0.5 a subspace? Why or why not?

**Glossary terms:** Vector, Subspace, Linear combination, Span, Linear independence, Basis, Dimension, Coordinates

### 02 A matrix is a function
`/course/02-matrix-as-function` · Part 1 · chips: linear maps, columns, composition
**Goal:** Read any matrix as a map that moves the whole grid, know its columns as the images of the basis vectors, and see why AB is not BA.
**Time:** about 30 minutes
**Builds on:** 01 Vectors and spaces
**Refresher:** (1) lesson 01 linear combinations and span. (2) lesson 01 a basis gives each vector one list of coordinates.
**Used in the CV course:** unchanged.
**Opening question:** Given a 2x2 matrix, can you say what it does to a picture of a cat before you compute a product?

#### Linear means straight grid lines
- Four grid properties; f(c1 u + c2 v) = c1 f(u) + c2 f(v), checked by hand with A = [[2,1],[0,1]]. Predict: a shift is not linear (origin moves); affine map y = Ax + b, homogeneous coordinates.
> Figure: **Linear versus shift** (two panels).
> How this goes wrong: **Rotating about the wrong point.**
> Code: **linearity.py.** Linearity check to 1e-16, shift misses by 4, rotation about corner vs centre, one 3x3 matrix.

#### Columns are where the basis vectors land
- Predict: e1 -> (1,1), e2 -> (-1,2), so (3,2) -> (1,7). A = [a1 a2], Ax = x1 a1 + x2 a2; row view; column space forward link.
> Widget (built): **Grid transform.** Drag the basis tips or edit entries; presets, F shape, morph from identity. Two presets added (reflect and project on x-axis).
> Derivation: **Columns are the images of the basis vectors.**
> Code: **three_ways.py.** A @ x, column combination, row sums, matrix from landing vectors, x @ A bug.
> How this goes wrong: **x @ A instead of A @ x.**
> In the wild (Vision): **Colour conversion is a matrix** (JFIF YCbCr).

#### A gallery of 2D maps
- Scaling, shear, rotation, reflection, projection; R_theta from e1, e2 (30 degree numbers).
> Table: **Gallery of 2D maps** with before/after mini pictures, columns, area scale, undo.
> Code: **gallery_square.py.**
> In the wild (Vision): **Augmentation warps are affine matrices** (RandomAffine).

#### Multiplication is composition, and order matters
- SR vs RS by hand (R = rot 90, S = shear); column j of AB; shape rule; order matters; (AB)^T = B^T A^T; cost.
> Widget (built): **Composition playground (modes: AB, BA).** Two editable matrices, animation through both stages, dotted outline of the other order, readout of products, column 1 trace, determinants.
> Derivation: **Column j of AB.**
> Running example: **Shelf counting, level then convert to centimetres** (non-square pixels: rotation and scaling do not commute).
> How this goes wrong: **Matrices multiplied in the wrong order.**
> Code: **compose_cost.py.** Two steps vs product, order, shelf numbers, shape rule, timing.
> In the wild (Graphics): **Model, view and projection.**

#### Beyond square: maps between dimensions
- 3x2 lifts a plane into a tilted sheet (hand: (2,4) -> (2,4,3)); 2x3 flattens and squashes (1,1,-1).
> Widget (built): **Lift and flatten (modes: 3x2 lift, 2x3 flatten).** Editable entries, presets, view angle slider with sweep; normal vector and squashed direction.
> In the wild (Deep learning): **nn.Linear is a matrix.**

> Further reading: 3Blue1Brown chapters 3 and 4; MIT 18.06 lecture 3.
**Practical takeaway:** multiply chains once, right to left, test on e1, e2 and a hand-predicted point, rotate about the centre.
**Check yourself:** (1) (3,-1) lands at (7,0); shift not linear. (2) S @ R @ x: R first; swapping changes the picture. (3) 2x3 can reach everything, 3x2 cannot.
**Glossary terms:** Linear map, Affine map, Standard basis, Matrix-vector product, Shear, Reflection, Composition

### 02T Arrays and tensors in code
`/course/02t-arrays-and-tensors` · Part 1 · chips: shapes and axes, broadcasting, strides, einsum, NCHW
**Goal:** Read any tensor shape as a list of axes with meanings, predict what broadcasting, reshape, permute and matmul do to it, and translate between course notation and NumPy or PyTorch code.
**Time:** about 30 minutes
**Builds on:** 02 A matrix is a function
**Related:** 01 Vectors and spaces, 15A Matrix gradients, D3 Neural networks
**Used in the CV course:** 01.2 Calibration, color and back-projection, 04.1 Convolutional networks, 11 Shipping vision
**Refresher:** (1) From 02: an m×n matrix maps ℝⁿ to ℝᵐ, so (m, n) times (n,) gives (m,). (2) From 02: AB applies B first and then A, so the inner sizes must match and the result is (m, p).
**Opening question:** Your loss runs, the shapes look plausible, and the model still trains badly. How do you read a tensor shape well enough to know what every operation did to it, and to catch the bug where nothing crashes?

#### Shapes, axes and memory
- A shape is a list of axes, and each axis has a meaning: batch, channel, row, column, feature. Reading a shape means naming every axis. (32, 3, 224, 224) is (N, C, H, W).
- Memory is one flat buffer. Row-major (C) order walks the last axis fastest.
- A stride is how many elements to skip in the buffer to move one step along an axis. Offset is the sum of indices times strides. NumPy counts strides in bytes, PyTorch in elements.
- Course notation as shapes: a vector `x ∈ ℝⁿ` is (n,), a matrix `A ∈ ℝ^{m×n}` is (m, n), a batch of row vectors is (N, n).
- Central equation: `offset(i₁,…,i_k) = Σⱼ iⱼ sⱼ, sⱼ = ∏_{l>j} d_l`
> Derivation: **The offset formula from a nested loop.** Walking a (d₁, d₂, d₃) array in memory order gives s₃ = 1, s₂ = d₃, s₁ = d₂ d₃. Checked on (2, 3, 4): x[1, 2, 3] sits at 1·12 + 2·4 + 3·1 = 23. The insight: strides are the whole story, so transpose, slice and broadcast are different strides over the same buffer.
> Code: **strides_and_views.py.** NumPy byte strides (96, 32, 8) against torch element strides (12, 4, 1) for arange(24) as (2, 3, 4); x.T is a non-contiguous view of the same buffer; x.T.view fails; x.T.reshape and x.T.contiguous copy; a write through a view shows in the original; NumPy `np.shares_memory`.
> Table: **Course notation to array shapes.** Rows: vector, row vector, matrix, N vectors, B matrices, one image (HWC and CHW), a batch of images. Columns: course object, shape, meaning of each axis.
> Widget (built): **Memory layout viewer (operations: x, reshape(4, 3), x.T, x[:, ::2], x.T.view(12), x.T.reshape(12), x.T.contiguous()).** A 3×4 tensor above its flat buffer with a stepper that links each element to the buffer cell it reads; the readout shows shape, strides, contiguous yes or no, copy yes or no and the offset sum. Also serves the next section.

#### Broadcasting and the silent bug
- Rule: align shapes from the right; axes are compatible if equal or one is 1; size 1 stretches; otherwise an error. Quick refresher: (3, 4) plus (4,).
- The silent bug: (N,) minus (N, 1) gives (N, N) and the loss still runs. `[:, None]` and `keepdims=True` make the intended shape visible.
- On purpose: (N, 1, 4) against (1, M, 4) gives (N, M, 4), then a reduction gives an (N, M) table.
- Central equation: `(N,) − (N,1) → (N,N)`, `(N,1,4) vs (1,M,4) → (N,M,4)`
> Widget (built): **Broadcasting visualizer (presets: silent bug, bias, column scale, pairwise, image mean, error; or typed shapes).** Aligns two shapes from the right and marks each axis equal, stretch or error; Step resolves one axis at a time; the readout gives the result shape and value counts.
> Derivation: **Why (N,) minus (N, 1) is (N, N).** Align from the right: (N,) becomes (1, N); each size-1 axis stretches, so entry (i, j) is a_j − b_i. The insight: the rule never asks whether you meant it, so the result shape is the only evidence.
> Running example: **Shelf counting: pairwise IoU between detections.** (N, 4) and (M, 4) boxes become (N, 1, 4) and (1, M, 4); corners via max and min give the (N, M) IoU table with no loop.
> Code: **broadcast_bug_and_iou.py.** y_pred (8,) minus y_true (8, 1) gives (8, 8), MSE 0.6576 against the correct 0.0125, the PyTorch warning, then the (3, 2) IoU table with every intermediate shape.
> How this goes wrong: **A silent broadcasting bug.** Symptom: the loss runs and goes down a little but the metric is poor. Cause: (N,) minus (N, 1) averaged an (N, N) matrix. Fix: assert shapes before the loss, squeeze or unsqueeze on purpose, test on a hand-checked batch.
> In the wild (Deep learning): **Broadcast warnings in framework loss functions.** PyTorch mse_loss warns "Using a target size ... that is different to the input size ... This will likely lead to incorrect results due to broadcasting" (wording verified by running torch 2.15).

#### Reshape, view, permute and contiguity
- reshape keeps buffer order and returns a view when possible, otherwise a copy. PyTorch flatten and reshape may return a view or a new tensor; NumPy flatten always copies.
- transpose and permute change strides, not memory, so the result is usually not contiguous. Hand example: x.T of a (2, 3) has strides (1, 3), not the row-major (2, 1).
- `.view` on a non-contiguous tensor raises an error (merging axes needs outer stride = inner size × inner stride, here 1 against 6), `.reshape` copies, `.contiguous()` copies. NumPy: reshape, `.T`, ascontiguousarray. Views share data.
- Central equation: `contiguous ⇔ sⱼ = ∏_{l>j} d_l for every axis j`
> Table: **Reshape, view, flatten, transpose or permute, contiguous, ravel.** Columns: changes shape, changes buffer, fails or copies when, NumPy equivalent.
> Go deeper (advanced): **A5 Kronecker products and vec, "Flattening a matrix: vec".** Math's vec stacks columns while NumPy flattens rows, and the advanced lesson uses this to turn matrix equations into vector ones. (Route `/advanced/kronecker-and-vec#flattening-a-matrix-vec`.)

#### Matmul, batches and einsum
- `@` follows the lesson 02 rule on the last two axes; leading axes are batch axes and broadcast: (B, m, n) @ (B, n, p) gives (B, m, p); (B, m, n) @ (n, p) applies one matrix to the batch.
- For row batches, `Y = X Wᵀ` with X (N, n) and W (m, n) is `nn.Linear`.
- einsum names each axis with a letter; letters missing from the output are summed. Cost is the product of all letter sizes (2·3·5 = 30 for a (2, 3) by (3, 5)).
- Central equation: `C_ij = Σ_k A_ik B_kj ⇔ einsum('ik,kj->ij', A, B)`
> Widget (built): **Einsum translator (presets for the table rows, or a typed string and shapes).** Letters are colored kept or summed; the readout gives the output shape, multiply-add count and the matching @ form; Step highlights one letter at a time; errors for size or operand mismatches.
> Table: **Course notation, einsum and @.** Rows: y = Ax, AB, uᵀv, outer product, trace, XᵀX, batch of xᵀMx, X Wᵀ, attention scores. Columns: math, einsum, @ form, output shape.
> Code: **einsum_vs_matmul.py.** All nine table rows checked against their @ forms with np.allclose and shapes printed, plus batched (B, m, n) @ (B, n, p) and one matrix for a whole batch.
> In the wild (Deep learning): **Attention scores are one einsum.** Scores are QKᵀ per head, einsum('bhqd,bhkd->bhqk') or Q @ K.transpose(-2, -1), divided by √d_k in Vaswani et al. (2017).

#### Image layouts: NCHW and HWC
- A decoded image is HWC. OpenCV loads uint8 HWC in BGR order. PyTorch models expect NCHW float32 in [0, 1].
- The conversion is a permute, not a reshape. Hand example: (2, 2, 3) strides (6, 3, 1) become (1, 6, 3). channels_last keeps the logical NCHW shape and changes strides to (9216, 1, 192, 3) for (1, 3, 48, 64).
- Flattening an image to a vector and back uses row-major order; the same shape and order must be used to restore it.
- Central equation: `v = vec_row(I), I ∈ ℝ^{H×W×C} → v ∈ ℝ^{HWC}`
> Running example: **Food portion: a depth map times a mask.** A square (64, 64) depth times a mask that arrived as (64, 64, 1) silently broadcasts to (64, 64, 64), giving a sum of 45505 instead of 709. Print shapes before summing.
> Code: **image_layouts.py.** cv2 encode and decode of a synthetic image, BGR to RGB, permute to (3, H, W), float32, batch axis, channels_last strides, flatten and restore (and the wrong reshape), mask broadcast.
> How this goes wrong: **The transposed or color-swapped image.** Symptom: worse results in production, blue-tinted or rotated saved crops. Cause: BGR fed to an RGB model, (W, H) reshape instead of transpose, or (x, y) used where the array wants [row, col]. Fix: write down layout, channel order and dtype at each interface; assert shapes; save and look at one preprocessed image.
> In the wild (Deep learning): **channels_last for faster convolutions.** The PyTorch channels last tutorial reports over 22% gains in an AMP GPU test and gains on recent Intel CPUs; measure on your own hardware.

> Further reading: (1) *Broadcasting*, NumPy user guide. The rule in its official wording with worked shapes. (2) *Tensor Views*, PyTorch documentation. Which operations return views and which may copy. (3) *Einsum is All you Need: Einstein Summation in Deep Learning*, Tim Rocktäschel, 2018. Builds einsum from small examples up to attention.

**Practical takeaway:** Write the shape of every tensor as named axes in a comment or an assert at each interface (for example (N, 3, H, W) float32 RGB), print shapes while debugging, give pairwise computations explicit None axes, and prefer einsum when a formula has three or more axes. Treat any silent broadcast or reshape as the first suspect when a loss runs but the result is wrong.

**Check yourself**
1. Shapes (8,) and (8, 1) are subtracted. What is the result shape, why does no error appear, and what is the one-line change that gives the intended (8,)?
2. A tensor has shape (2, 3) and strides (3, 1). After `.T`, what are the shape and strides, did memory move, and why does `.view(6)` fail on it?
3. You have a (B, h, q, d) query tensor and a (B, h, k, d) key tensor. Write the einsum for the scores, say which letter is summed, and give the output shape.

**Glossary terms:** Shape, Axis, Row-major order, Stride, Broadcasting, View, Contiguous tensor, Einsum, NCHW and HWC layouts

### 03 The determinant
`/course/03-determinant` · Part 1 · chips: area scaling, orientation, singular
**Goal:** Know the determinant as the factor by which a map scales area or volume, with a sign for flips, and see why zero means the map squashes space flat.
**Time:** about 20 minutes
**Builds on:** 02 A matrix is a function
**Refresher:** (1) columns are where the basis arrows land, so the unit square lands on the parallelogram they span. (2) AB applies B first, a reflection flips the picture.
**Used in the CV course:** 01.1 The camera model (det R = +1 separates rotations from reflections), 02.2 Features, homography and RANSAC (the local area change of a homography or affine warp)
**Opening question:** Is there one number for how much area a map gains or loses, and what happens to it when the map flips the page?

#### How much does a map scale area?
- diag(2,3) by hand (area 6, circle to ellipse 6π), shear (area 1); same factor for every region; signed area; area(AS) = |det A| area(S).
> Widget (built): **Signed area explorer (modes: 2×2 area, 3×3 volume).** Draggable column tips, entries, presets, F-shape area ratio, morph from identity with Step.
> Running example: shelf counting, local linear part diag(4,3) vs diag(2,1.5), det 12 vs 3.
> Code: **area_scale.py.** Shoelace area ratio equals det with sign for a gallery.

#### The sign: orientation and flips
- Reflection across y=x by hand (det −1); column swap negates; sign change passes through zero. Table of gallery dets.
> Table: determinants of rotation, stretch, shear, reflection, column swap, projection.
> How this goes wrong: **A reflection sneaks into a fitted rotation** (Kabsch correction).
> Code: **signs_kabsch.py.** Naive fit det −1, error 0.017; fixed det +1, error 1.387.
> In the wild (Graphics): **Back-face culling.**

#### Zero means squashed
- [[1,2],[.5,1]]: whole plane to one line, (2,0) and (0,1) both to (2,1); not invertible, not onto; det A = 0 ⇔ dependent ⇔ squashes.
> Figure: collapse of the input plane onto a line (CollapseFig).

#### Products, and how to compute it
- det(AB)=det A det B, det(A⁻¹)=1/det A; ad−bc; 3×3 by row expansion; pivots (3·5/3=5); n! cost; slogdet.
> Widget (built): **Chain of two maps.** Editable A, B, swap order, sweep through the two phases, readouts of det B, det A, product, det(AB), det(BA).
> Figure: bounding-rectangle picture for ad−bc.
> Derivation: **Why ad − bc.** Rectangle minus two triangle pairs and two corner rectangles.
> Code: **product_rule.py.** Product rule, pivots, slogdet.
> In the wild (Generative models): **Normalizing flows** (Real NVP, triangular Jacobian).

#### What the determinant does not tell you
- diag(1e6,1e-6) det 1; 0.1 I in 100D det 1e-100; |det| = product of singular values; κ = σ1/σn.
> How this goes wrong: **Using the determinant as a singularity alarm.**
> Code: **flat_vs_conditioned.py.** Rank-1 matrix, same output from two inputs; det versus cond.
> In the wild (Graphics): **Texture filtering looks at columns, not the determinant** (replaces the area-change-in-warping claim).

**Further reading:** 3Blue1Brown ch. 6; MIT 18.06 lecture 18. **Go deeper:** none. **Reading the paper:** none.
**Takeaway:** sign test and zero test, area factor; never a singularity alarm; cond/rank; slogdet.
**Questions:** (1) three inputs to one output, (2) det −3 left hand and twice, (3) tiny det but well behaved.
**Glossary:** parallelepiped, determinant, signed-area, shoelace-formula, orientation, singular-matrix.

### 04 Solving Ax = b
`/course/04-solving-ax-b` · Part 1 · chips: inverse, elimination, rank, LU
**Goal:** See Ax = b as "which input lands on b?", undo a map with its inverse, and know from the picture when there is one solution, none or infinitely many.
**Time:** about 30 minutes
**Builds on:** 02 A matrix is a function
**Related:** 03 The determinant
**Refresher:** columns combine to b; product applies right factor first, shear; det 0 squashes.
**Used in the CV course:** 01.2 Calibration, color and back-projection (calibration as solving for K), 02.2 Features, homography and RANSAC (a homography from point pairs), 03.1 Two-view geometry (linear estimation of F and triangulation)
**Opening question:** I know what a map did to a point; which input produced it, how many, and how does a computer find it?

#### Which input lands on b?
- By hand A=[[2,-1],[1,2]], b=(3,4): rows 2x1-x2=3, x1+2x2=4 cross at (2,1); columns 2a1+a2=b. Three outcomes only. Predict: det != 0 gives exactly one solution for every b.
> Widget (built): **Row picture versus column picture (modes: unique, none, infinite).** Squash slider sweep (Play/Step), case select, b sliders and draggable b tip; row panel (lines) and column panel (columns, tip-to-tail recipe, span band), readout of det and outcome.
> Running example: shelf counting, four corners to an 8x8 homography system; three collinear corners make it singular.
> Code: **solve_2x2.py.** solve, residual, columns rebuild b.
> In the wild (Vision): **Fitting a warp from point pairs** (getAffineTransform, getPerspectiveTransform).

#### The inverse undoes the map
- Grid movie backwards; easy inverses; 1/(ad-bc) formula with hand check A^-1 b = (2,1); socks and shoes with diag(2,1) and shear; never form inv to solve.
> Code: **inverse_checks.py.** Formula vs inv, (SH)^-1, Hilbert 12 solve vs inv.
> How this goes wrong: **NaNs from an explicit inverse.**

#### Elimination, pivots and rank
- 2x2 by hand (R2 - R1/2), why the solution stays put, E as shear; 3x3 by hand (multipliers 2,4,3; pivots 2,1,2; x=(1,2,3)); free column example; rank = #pivots; r <= min(m,n); matrix_rank counts singular values.
> Widget (built): **Elimination stepper.** Systems select (2x2, 3x3, row swap, rank 2 many, rank 2 none), Step through ops, lines pivot with fixed solution point (2x2), pivot/free column highlighting, multipliers, free-variable slider, Show L and U toggle.
> In the wild (Physics simulation): **Implicit time stepping** (Baraff and Witkin 1998).

#### No solution or infinitely many
- Hand 2x2 [[1,2],[2,4]]; elimination rows 0=c or 0=0; predict 3 eq in 2 unknowns vs 2 in 3.
> Table: rank versus number of solutions.
> Derivation: **Solutions are a shifted null space.**
> Code: **elimination_singular.py.** Elimination loop, xp + t v, LinAlgError vs silent garbage, lstsq, shelf corner system rank 8 vs 7.
> How this goes wrong: **A singular-matrix error from degenerate data.**
> In the wild (Vision): **Calibration as the forward link** (findHomography least squares).

#### LU: elimination saved as a matrix
- A = LU with L from multipliers (hand 3x3), forward then back substitution, cost n^3/3 then n^2, det from diag U, P: SciPy A = P L U.
> Code: **lu_factor_solve.py.** Hand L,U, SciPy lu, timing 300 rhs.

**Further reading:** MIT 18.06 lecture 2 (and 4); 3Blue1Brown ch. 7; Trefethen and Bau lecture 20. **Go deeper:** none. **Reading the paper:** none.
**Takeaway:** solve not inv; lu_factor once; check rank, cond, residual; singular error means redundant or inconsistent.
**Questions:** (1) unique for b1, none for b2 impossible; (2) 3x4 pivots 1,2,4; (3) 10,000 rhs with 500x500.
**Glossary:** inverse, elimination, back-substitution, pivot, free-column, rank, lu-factorization.

### 05A Column space and null space
`/course/05a-column-and-null-space` · Part 1 · chips: column space, null space, rank-nullity
**Goal:** See which outputs a matrix can reach and which inputs it crushes to zero, and why the two dimensions always add up to the number of columns.
**Time:** about 25 minutes
**Builds on:** 04 Solving Ax = b
**Related:** 01 Vectors and spaces, 02 A matrix is a function, 03 The determinant, 05B The four fundamental subspaces
**Refresher:** (1) From lesson 04: elimination exposes pivot columns and free columns, and the rank counts the pivots. (2) From lesson 04: a solvable system has one particular solution plus any multiple of a null vector per free column. (3) From lessons 01 and 02: `Ax` is a combination of the columns of `A`, and the set of all combinations is their span.
**Used in the CV course:** 01.1 The camera model (the camera center as the null space of P), 03.1 Two-view geometry (null vectors of rank-deficient matrices such as F)
**Opening question:** A 3×4 matrix turns 4 numbers into 3 numbers. Which triples can it ever produce, and which different inputs produce exactly the same output?

#### Column space: every output you can reach
- Picture: for `B` with columns (1,0,1) and (0,1,1), `Bx = (x₁, x₂, x₁+x₂)`, so the outputs fill the plane `z = x + y`. The column space `C(A)` is the span of the columns (lesson 01), a flat sheet through the origin in `ℝᵐ` of dimension `r`. b = (2,3,5) is reachable, b = (2,3,4) is not (distance 1/√3).
- `Ax = b` is solvable exactly when `b` is in `C(A)`: the "none or some" test of lesson 04 as a picture. Predict-first note: independent columns of a 3×2 matrix give a plane, not all of `ℝ³`. A tall matrix can never reach everything.
- A basis for `C(A)` is the pivot columns of the original `A`. Worked on the running 3×4 matrix `A` (rows (1,2,0,2), (1,2,1,3), (2,4,1,5)): rref pivots in columns 1 and 3, rank 2, basis (1,1,2) and (0,1,1); the pivot columns of the rref span the floor `z = 0` instead, because elimination changes columns but keeps relations.
- Central equation: `Ax = x₁a₁ + x₂a₂ + …`, so `C(A) = span of the columns`.
> Widget (built): **Reachability (select: independent or dependent columns; sliders b1, b2, b3, pull toward C(A), view angle).** A 3×2 matrix drawn in 3D: the sheet (or line), column arrows, the target b, the nearest reachable point p and the dashed residual. The readout gives the distance and whether `Ax = b` is solvable, with one solution x when it is. Step sweeps the pull slider until b lies on the sheet.
> Code: **column_space.py.** Rank, pivot columns with sympy `rref`, and a `lstsq` residual test (3e-15 for reachable b, 0.577 for the unreachable one). It also shows the first column of the rref is not in `C(A)`.
> Table: none in this section (the shape-and-rank table is in section 3).

#### Null space: every input that vanishes
- Picture: for `[[1, 2], [0.5, 1]]` (lesson 03), `v = (-2, 1)` gives `Av = 0`, so a whole line of inputs lands on the origin. `N(A) = {v : Av = 0}` lives in `ℝⁿ` and is a subspace: if `Av = 0` and `Aw = 0` then every combination also vanishes.
- Result: `Ax = Ay` exactly when `x - y` is in `N(A)`, so null vectors are the information the map throws away. Lesson 03's inputs (2,0) and (0,1) differ by a null vector, and the solution set of lesson 04 is a shifted copy of `N(A)`.
- Special solutions: for the 3×4 matrix, set one free variable to 1 and the other to 0 to get `s₁ = (-2,1,0,0)` and `s₂ = (-2,0,-1,1)`. One special solution per free column forms a basis of `N(A)`.
- Central equation: `N(A) = {v : Av = 0}`
> Widget (built): **Collapse explorer (modes: 2×2 rank 1 with 3 presets, 3×3 rank 2 with 2 presets; sliders for the slide s, the start point x₀ and the 3D view angle).** Left panel: input space with the dashed null line and the start and moved points. Right panel: output space with the column line or plane and the single output point. Sliding along the null line (or pressing Step) moves the input and leaves `Ax` unchanged; the readout prints `Ax₀`, `Ax` and `An`.
> Running example: **Food portion estimation: scale is a null direction.** Toy pinhole model `p = f w / d` with p = 200 px, f = 800 px gives one equation `w - 0.25 d = 0` in unknowns (w, d), whose null line passes through (0.25, 1): a 0.25 m plate at 1 m and a 0.5 m plate at 2 m look the same. A reference of known size adds `d = 0.6`, giving a unique answer w = 0.15 m. Cited: the difficulty of 3D food size from 2D input (Vinod and Zhu, arXiv 2602.05078).
> How this goes wrong: **A null space that noise hides.** Symptom: `null_space(A)` returns an empty array for a matrix that should be rank-deficient, so the code goes on as if the answer were unique. Cause: noise makes the smallest singular values tiny but not zero, and the default tolerance is near machine precision. Fix: print the singular values, look for the gap, and pass an `rcond` inside it (and the same tolerance to `matrix_rank`).
> Code: **null_space.py.** The null vector of the 2×2 matrix with `A @ v` of 0 and `x`, `x + 3v` on the same output, then the noise trap on a 6×5 rank-1-plus-1e-6-noise matrix: default `null_space` has shape (5, 0), `rcond=1e-4` has shape (5, 4).
> In the wild (Vision): **The camera center is a null space.** The 3×4 camera matrix P has `PC = 0` for the homogeneous camera center (Hartley and Zisserman, Multiple View Geometry, section 6.1); a rank-3 matrix with 4 columns has a 1D null space, found with the SVD (see deep dive D1).
> Code: **camera_center.py.** Builds `P = K[R | -Rc]`, takes `null_space(P)` and recovers the center (1, 2, -3).

#### Rank-nullity: dimensions add up
- Picture: the input space splits into the part `A` carries faithfully onto its image and the part it crushes to zero. The 3×4 example has 2 surviving and 2 crushed directions, 2 + 2 = 4.
- Predict first: a 5×8 matrix of rank 3 has a null space of dimension 8 - 3 = 5 and a 3-dimensional column space in `ℝ⁵`.
- Consequences: a wide matrix always has a nonzero null vector, so a consistent system with more unknowns than equations has infinitely many solutions. A tall matrix with independent columns has null space `{0}` but still cannot reach everything. The `m - r` unreachable directions are named in lesson 05B.
- Central equation: `dim C(A) + dim N(A) = n`, i.e. `r + (n - r) = n`
> Derivation: **Rank-nullity from elimination.** Every column is a pivot column or a free column. Pivot columns of the original matrix are a basis of `C(A)`, so `dim C(A) = r`. Each free column gives one independent special solution, so `dim N(A) = n - r`. The counts add to n. The insight: a column is either new information or a repeat, and each repeat is one null direction.
> Widget (built): **Dimension counter (sliders m, n and r).** The input space as n cells, r surviving (accent) and n - r crushed to 0 (heat), above m output cells with r reachable and m - r unreachable. The readout gives the dimensions and whether `Ax = b` is solvable for every b (needs r = m) and whether the solution is unique (needs r = n). Step sweeps r from 0 up to min(m, n).
> Table: **Shape and rank cases** (tall full column rank, wide full row rank, square full rank, rank-deficient) against dim N(A), reachability of every b and uniqueness.
> Code: **rank_nullity.py.** A 5×8 matrix of rank 3 built as (5×3)(3×8): rank 3, `null_space` shape (8, 5), sum 8, and two parameter vectors 3.2 apart that fit the data equally well.
> How this goes wrong: **An estimator that ignores its null space.** Symptom: pose or calibration parameters jump between runs while the residual stays the same. Cause: a nonzero null vector means a whole family of parameters fits equally well and the solver picks one arbitrarily. Fix: print `matrix_rank` next to the number of unknowns, and add the missing constraint (reference length, fixed first camera, or a minimum-norm regularizer).
> In the wild (Robotics): **Self-motion of a redundant arm.** A 7-joint arm doing a 6-DOF hand task has a 6×7 Jacobian, so its null space has dimension at least 1; Elias and Wen (arXiv 2307.13122) note the extra DOF does not change the end effector motion. The elbow swings while the hand stays still.

> Further reading: (1) *MIT 18.06 Linear Algebra, lecture 6: Column space and nullspace*, Gilbert Strang, Spring 2010. (2) *Lecture 7: Solving Ax = 0: pivot variables, special solutions*, same course. (3) *Essence of linear algebra, chapter 7: Inverse matrices, column space and null space*, 3Blue1Brown.

**Practical takeaway:** Before debugging a solver or an estimator, call `matrix_rank` and `null_space` on its matrix. A nonzero null vector means a whole family of inputs (poses, parameters, joint angles) that the data cannot tell apart, and no amount of data or iterations will pin it down: add a constraint instead. Print the singular values and pick the tolerance from the gap, not from the default.

**Check yourself**
1. A matrix sends two different inputs to the same output. What does that say about its null space, and does it depend on which output it is?
2. A 5×8 matrix has rank 3. Give the dimensions of its column space and null space, and say whether `Ax = b` can be solved for every `b` in `ℝ⁵`.
3. A 3×4 camera matrix has rank 3. What is the dimension of its null space, and what point of the world does a null vector represent?

**Glossary terms:** Column space, Null space, Special solution, Rank-nullity theorem

### 05B The four fundamental subspaces
`/course/05b-four-subspaces` · Part 1 · chips: row space, left null space, orthogonal pairs
**Goal:** Complete the picture with the row space and left null space, see how the four subspaces pair up at right angles, and read off from them whether Ax = b can be solved.
**Time:** about 25 minutes
**Builds on:** 05A Column space and null space
**Related:** 06 Dot products and projection
**Refresher:** (1) From lesson 05A: the column space is every output `Ax` can reach, and `Ax = b` is solvable exactly when `b` is in it. (2) From lesson 05A and rank-nullity: the null space is every input sent to zero, and `r + (n - r) = n`. (3) From lesson 02: row `i` of `Ax` is one sum of products.
**Used in the CV course:** 02.2 Features, homography and RANSAC (DLT solves A h = 0 for a null vector), 03.1 Two-view geometry (the epipole as a null vector, F of rank 2); advanced track, listed only when advanced mode is on: 10D 3D from generative priors
**Opening question:** A matrix squashes some inputs to zero and cannot reach some outputs. Is there one picture that shows what is lost, what is kept and how the two relate?

#### Row space and left null space
- Hand example: `A` is 3×4 with rows (1,0,2,1), (0,1,1,1), (1,1,3,2); rank 2 (row 3 = row 1 + row 2; column 3 = 2 col 1 + col 2, column 4 = col 1 + col 2).
- The row space `C(Aᵀ)` is the span of the rows, in `ℝⁿ`. The left null space `N(Aᵀ)` holds the `y` with `yᵀ A = 0ᵀ`, equivalently `Aᵀ y = 0`, in `ℝᵐ`.
- Result: row rank equals column rank, both `r` (elimination keeps the row space; its `r` pivot rows span it). Checked numerically, not proved.
- **Predict first:** the left null space has dimension `m - r`, by rank-nullity applied to `Aᵀ`. Here it is the line spanned by (1, 1, -1).
- A left null vector is a recipe for combining equations into `0 = 0`: `b₁ + b₂ - b₃ = 0` is the consistency test, so `b = (3, 2, 5)` is consistent and `b = (3, 2, 6)` gives `0 = -1`.
- Central equation: `yᵀ A = 0ᵀ  ⇔  Aᵀ y = 0`
> Widget (built): **Combine the equations (sweep the weight on equation 3, choice of right-hand side).** Three weight sliders on the rows of a rank-2 3×3 system; bars show the combined coefficients and right side, and the readout says when the combination reads `0 = 0` or `0 = d`.
> Table: **The four subspaces.** Rows C(A), N(A), C(Aᵀ), N(Aᵀ); columns: lives in, dimension, a basis, meaning for Ax = b.
> Code: **four_bases.py.** Bases of all four subspaces of the 3×4 matrix with `orth` and `null_space`, dimensions adding to 3 and 4, orthogonality residuals about 1e-16, and a random input split into row and null parts.
> Code: **epipole_null.py.** Builds a fundamental matrix from two synthetic cameras, checks `F @ e1` and `e2 @ F` near 1e-12 and the swapped products near 40 and 46.
> How this goes wrong: **The null vector of the wrong matrix.** Symptom: wrong epipole, or `F @ e` far from zero. Cause: the null space of `F` lives in the input space and that of `F.T` in the output space. Fix: name each vector by its side and test both `F @ e1` and `e2 @ F`.
> In the wild (Vision): **The epipole is a null vector.** For the fundamental matrix of two views, `F e = 0` and `Fᵀ e' = 0`; F has rank 2, so each null space is a line.

#### Orthogonal pairs
- Claim: the row space is perpendicular to the null space (in `ℝⁿ`), and the column space to the left null space (in `ℝᵐ`).
- Hand example: the flat matrix of lesson 03, rows (1, 2) and (0.5, 1), null vector (2, -1), dot product 0. A single row `[a b c]` has a null plane with normal `(a, b, c)`. In the 3×4 example, rows against (-2, -1, 1, 0) give 0.
- Why, using only the row view: `Ax = 0` says every row has a sum of products with `x` equal to 0, which is what perpendicular means (lesson 06 builds the dot product). A combination of rows also gives 0.
- The same argument for `Aᵀ` gives the second pair. Each pair fills its space: every input splits uniquely as `x = x_row + x_null`, and `Ax = A x_row`. Squared lengths add (Pythagoras).
- Central equation: `a_i1 x1 + a_i2 x2 + … + a_in xn = 0 for every row i`
> Derivation: **The row space is perpendicular to the null space.** Entry `i` of `Ax` is row `i` times `x`; zero means each row is perpendicular to `x`; a combination of rows gives zero too. The insight: "sent to zero" and "perpendicular to every row" are the same statement.
> Widget (built): **Four subspaces explorer (modes: input side, output side).** Editable 2×2 matrix with presets; the row and null lines (or column and left-null lines) with a right-angle mark; a draggable vector that splits into its two parts; a Step sweep around a circle; a toggle that draws all solutions of `Ax = Ax` and marks the shortest.

#### The big picture of solvability
- Picture: two spaces, each split into a perpendicular pair. `A` carries the row space one-to-one onto the column space and crushes the null space to 0; nothing maps onto the left null space.
- Reading `Ax = b`: split `b = b_col + b_left`. It is solvable exactly when `b_left = 0`; that part is the unavoidable error of the best fit (lesson 07). Hand example: `b = (3, 2, 6)` gives `b_left = (-1/3, -1/3, 1/3)`, length `1/√3 ≈ 0.577`.
- **Predict first / Result:** when solutions exist, exactly one lies in the row space, and every other solution is that one plus a null vector. By hand, `b = (3, 2, 5)` gives `x = (3 - 2t, 2 - t, t)` and the row-space point `t = 4/3`, `x = (1/3, 2/3, 4/3)`.
- Central equation: `‖x‖² = ‖x_row‖² + ‖x_null‖² ≥ ‖x_row‖²`
> Figure: **The big picture.** The input space with row space and null space, the output space with column space and left null space, `A` one to one on the row space and all to 0 on the null space.
> Derivation: **The solution in the row space is the shortest one.** Two row-space solutions differ by a vector in both row and null space, which is perpendicular to itself, so zero; and the parts of any solution are perpendicular, so dropping the null part shortens it.
> Widget (built): **Solvability: split b (sweep b3).** Sliders for `b` in 3D with a rank-2 matrix; shows the column-space plane, the left null line, and the split `b = p + e`; the readout switches to "has a solution" when `b3 = b1 + b2`.
> Running example: **Shelf counting: leftover error in a homography fit.** 6 point matches give a 12×8 system of rank 8; its left null space has dimension 4, and the part of `b` in it is the fit error no homography of this form can remove.
> Code: **solvability.py.** A rank-2 3×3 matrix: left-null part 0 versus 0.5774, `pinv` gives the row-space solution of length 1.5275, adding a null vector gives another exact solution of length 2.5166, `lstsq` returns the row-space one.
> Code: **shelf_leftnull.py.** The 12×8 shelf system from noisy synthetic matches: rank 8, left null space 12×4, and the `lstsq` residual 1.1471 equals the length of the part of `b` in `N(Aᵀ)`.
> How this goes wrong: **A minimum-norm answer mistaken for the truth.** Symptom: `lstsq` on an underdetermined system fits the data but is off from ground truth by a consistent offset. Cause: it returns the row-space solution and the data cannot see the true null part. Fix: treat the null part as unknown, add constraints or a prior, check `matrix_rank(A)` against the unknowns.
> In the wild (Vision): **The null space is the gauge freedom in structure from motion.** The homogeneous homography fit has rank 8 in 9 unknowns, so the answer is a null vector up to scale; the camera center is the null vector of the 3×4 projection matrix.

> Further reading: (1) *The Fundamental Theorem of Linear Algebra*, Gilbert Strang, American Mathematical Monthly 100(9), 1993, pp. 848 to 855. (2) *MIT 18.06 Linear Algebra, Spring 2010, lecture 10: The four fundamental subspaces*, Gilbert Strang.

**Practical takeaway:** When `Ax = b` has no exact solution, the left-null part of `b` is error no parameters can remove, so improve the features or equations rather than the solver; when there are many exact solutions, `lstsq` and `pinv` return the shortest one in the row space, so compare `matrix_rank(A)` with the number of unknowns and treat the missing `n - r` directions as unknown. For null vectors, check the shape and test the product against zero on the correct side.

**Check yourself**
1. A 4×6 matrix has rank 3. Give the dimension of each of the four subspaces and say which live in `ℝ⁶` and which in `ℝ⁴`.
2. A system `Ax = b` has two different solutions. What does their difference tell you, and can `A` be an invertible square matrix?
3. A 3×3 matrix has a null space spanned by (1, 1, 1). What must be true of every row, and what is the dimension of its row space?

**Glossary terms:** Row space, Left null space, Consistent system, Four fundamental subspaces, Minimum-norm solution

## Part 2: Length, angle and best fits

### 06 Dot products and projection
`/course/06-dot-products-and-projection` · Part 2 · chips: dot product, projection, duality
**Goal:** Read the dot product as length times length times cosine, project onto lines and subspaces, and see a row vector as a linear map that turns a vector into a number.
**Time:** about 25 minutes
**Builds on:** 05A Column space and null space
**Related:** 05B The four fundamental subspaces, 14 The derivative is a linear map
**Refresher:** (1) From 05A: C(A) is every combination of the columns, and Ax = b is solvable exactly when b lies in it. (2) From 02: a matrix times a vector is a set of row-by-vector sums of products, which this lesson names the dot product.
**Used in the CV course:** 02.1 Filters and edges (template matching and gradient filters as dot products), 04.2 Transformers and pretraining (attention scores, CLIP-style similarity), 09 Vision-language models (image-text similarity), Shelf 03 Recognizing the SKU (cosine match against a product gallery); advanced track, listed only when advanced mode is on: 04B Representation learning, 10D 3D from generative priors, 10E.2 Diffusion, VLA and video policies
**Opening question:** A crop's embedding scores 0.8 against a gallery vector. Is that a match, and what is a row of weights doing to its input?

#### What the dot product measures
- Worked by hand: a=(3,1), b=(1,3): sum 6, lengths sqrt(10) each, cos 0.6. Shadow picture, sign reads the angle, rotation invariance. Result: sum of products = ‖a‖‖b‖cos θ (law of cosines).
- Central equation: `a·b = Σ aᵢbᵢ = ‖a‖‖b‖ cos θ`
> Figure: **Three signs of the dot product.** Same a, b at 50, 90 and 130 degrees with the signed shadow and a·b = +2.25, 0, -2.25.
#### Projection onto a line
- Solve a·(b − c a) = 0 by hand (c = 0.6, p = (1.8, 0.6), e = (-0.8, 2.4)). Closest point by Pythagoras. P = aaᵀ/aᵀa, rank 1, P² = P, symmetric.
- Central equation: `p = (aᵀb / aᵀa) a`
> Widget (built): **Projection playground (modes: line in 2D, plane in 3D).** Line: drag a and b (or Step to turn b by 15 degrees), shadow, residual, right-angle mark, a·b both ways, c, p, e, toggle for P and P². Plane: sliders for b, view angle, foot p, error e, Aᵀe stays zero.
> Code: **dot_and_projection.py.** Two definitions agree to 2e-15; P checked (rank, P²−P, P−Pᵀ, eigenvalues 0 and 1).
#### Projection onto a subspace
- Plane in R³, b = p + e, orthogonal complement, dim V + dim V⊥ = n. Strang example A = [[1,0],[1,1],[1,2]], b = (6,0,0): x̂ = (5,−3), p = (5,2,−1), e = (1,−2,1). Independent columns ⇔ AᵀA invertible; P = QQᵀ for orthonormal Q; I−P. N(A) = C(Aᵀ)^⊥, N(Aᵀ) = C(A)^⊥.
> Derivation: **The normal equations from a right angle.** Aᵀ(b − Ax̂) = 0 gives AᵀAx̂ = Aᵀb, x̂ and P.
- Central equation: `Aᵀ(b − Ax̂) = 0 ⇒ x̂ = (AᵀA)⁻¹Aᵀb; P = A(AᵀA)⁻¹Aᵀ`
> Code: **project_onto_column_space.py.** Random 5×2 A: Aᵀe ~ 1e-16, P² = P, trace 2, null_space(Aᵀ) perpendicular to the columns, worked example.
#### A row vector is a function
- w = (2,1): level lines wᵀx = c are parallel lines perpendicular to w, spacing 1/‖w‖ = 0.447. Duality (arrow vs stack of sheets). Every linear f: Rⁿ→R is a row, wᵢ = f(eᵢ); nn.Linear(n,1); gradient forward pointer to lesson 14.
> Figure: **Level sets of a row vector.** Plane (lines at -1,0,1,2) and space (stacked planes).
> Widget (built): **Contour lines of a row vector.** Drag w and x, scale sweep (Step), color-ramp toggle; readout wᵀx, sheets crossed, distance from the 0 line.
> Code: **row_vector_black_box.py.** Recover w from a black box, distance 0.4472 = 1/‖w‖, shape bug (5,5).
> How this goes wrong: **A row vector that is secretly a column.** (N,1) − (N,) broadcasts to (N,N).
> Quick refreshers: NumPy shapes (n,), (n,1), (1,n).
#### Cosine similarity and its traps
- Normalize: cos θ = 0.6 for the example; ‖â−b̂‖² = 2−2cos θ = 0.8. Trap 1: spread 1/√d (quick refresher: variances add). Trap 2: narrow cone, centering (Ethayarajh; Mu and Viswanath). Trap 3: the norm carries information.
- Central equation: `cos θ = aᵀb / (‖a‖‖b‖)`
> Widget (built): **How wide are random cosines?** Step through d = 2 to 768, shared-offset slider, subtract-the-mean toggle; histogram with ±1/√d marks.
> Code: **random_cosines.py.** std(cos) vs 1/√d, std(dot) vs √d, offset cone, centering, distance identity. Quick refresher: einsum "ij,ij->i".
> Running example: **Shelf counting, matching a crop to the SKU gallery.** Cosines are rankings, calibrate a reject threshold.
> How this goes wrong: **Cosine on unnormalized embeddings.**
> In the wild (Search): **Cosine similarity in vector search and RAG** (FAISS normalize_L2 + IndexFlatIP).
> In the wild (LLMs): **Attention scores and the square root of d** (Vaswani et al. 2017).
> In the wild (Vision): **Template matching is a cosine** (cv2.matchTemplate), with figure **A template sliding over an image** (template, image, score map).
> Go deeper (advanced): A1 Random projections, "The Johnson-Lindenstrauss lemma".
> Further reading: 3Blue1Brown ch. 9; MIT 18.06 lecture 15 (and 14); FAISS wiki MetricType and distances.

**Practical takeaway:** Normalize embeddings once at ingest, assert norms are 1, use an inner-product index; compare scores only within one model, calibrate a threshold on unrelated pairs, center if in a narrow cone; keep weights as (n,) and assert shapes.

**Check yourself**
1. Cosine 0.82 in 768-d versus 0.82 in a narrow-cone model: which to trust, what to compute?
2. w = (3,4): where is wᵀx = 10, how far from wᵀx = 0, direction of fastest increase?
3. e not perpendicular to a column of A: what went wrong, which equation is violated?

**Glossary terms:** Dot product, Norm, Orthogonal, Projection, Residual, Projection matrix, Dual vector, Cosine similarity, Orthogonal complement, Level set, L2 normalization

### 07 Least squares
`/course/07-least-squares` · Part 2 · chips: residual, normal equations, regression
**Goal:** When Ax = b has no solution, find the closest reachable b, and see why the best error is perpendicular to the column space.
**Time:** about 30 minutes
**Builds on:** 06 Dot products and projection
**Related:** 04 Solving Ax = b, 17 Numerics
**Refresher:** (1) From 06: the projection p of b onto the column space has an error e = b − p that is perpendicular to every column, so Aᵀe = 0; a dot product of zero means perpendicular. (2) From 05A: Ax = b is solvable exactly when b is in the column space C(A).
**Used in the CV course:** 01.2 Calibration, color and back-projection (calibration refines K by least squares), 02.2 Features, homography and RANSAC (homography from more than four matches), 03.1 Two-view geometry (linear triangulation and pose estimation), 07.1 Motion and tracking (Lucas-Kanade flow), 08.1 Depth and point clouds (fitting scale and shift to relative depth), Food 03 Metric scale (aligning a relative depth map to anchors), Food 04 From depth to volume (plane fit); advanced track, listed only when advanced mode is on: 07A Optical flow, 07B Tracking and 3D from motion
**Opening question:** You have 200 noisy measurements and 3 unknowns. No exact solution exists, so which answer do you pick, and why does picking the one with the smallest sum of squared errors turn out to be a right-angle problem?

#### When there is no exact answer
- Picture: A is tall (m > n), so its columns span only an n-dimensional plane inside ℝᵐ. A measured b almost never lies on that plane, so `Ax=b` has no solution (lesson 05A). Worked by hand: four boxes at t = 0, 1, 2, 3 with heights b = (1, 2, 2, 5); rows 1 and 2 force c = 1, m = 1, and row 3 then fails (3 ≠ 2).
- Reframe: ask for the reachable point closest to b. The miss is the residual `r = b-Ax`, and least squares picks the x that makes ‖r‖² smallest. It is the projection of lesson 06 with a purpose.
> Running example: **Shelf counting.** Dozens of box bottoms on one shelf row give a tall system in an intercept and a tilt; the fitted slope says how far to rotate the photo before grouping boxes into facings. The four-box case is the same problem at checkable size.
> Predict first (Note): which miss should we accept, and why?
#### The error is perpendicular: the normal equations
- Lesson 06 already derived Aᵀ(b − Ax̂) = 0 from a right angle; this lesson links to it and uses it. Worked by hand: AᵀA = [[4,6],[6,14]] (dot products of columns), Aᵀb = (10,21), det 20, x̂ = (0.7, 1.2), p = (0.7, 1.9, 3.1, 4.3), e = (0.3, 0.1, −1.1, 0.7), ‖e‖² = 1.8, with both dot products with the columns equal to 0. With an intercept column the residuals sum to zero.
- Result: AᵀA is n×n, symmetric, invertible exactly when the columns are independent; e lives in N(Aᵀ) (lesson 05B); dependent columns need the pseudo-inverse (lesson 12B). The gradient of ‖b − Ax‖² is −2Aᵀ(b − Ax), so calculus gives the same equations.
- Central equation: `Aᵀ A x̂ = Aᵀb`
> Figure: **The four boxes and the fit.** Four points, the line 0.7 + 1.2 t and the vertical residuals 0.3, 0.1, −1.1, 0.7.
> Figure: **b, p and e (side view).** The column space edge-on, b above it, the perpendicular e to the foot p, and a second point q = Ax with the longer slanted miss b − Ax.
> Derivation: **No other point does better (Pythagoras).** b − Ax = e + A(x̂ − x), the two pieces are perpendicular, so ‖b − Ax‖² = ‖e‖² + ‖A(x̂ − x)‖² ≥ ‖e‖². Check with x = (1,1): 2 = 1.8 + 0.2. The minimum is unique when the columns are independent.
> Code: **least_squares_four_points.py.** Ranks of A (2) and [A | b] (3), normal equations vs lstsq (gap 2e-16), Aᵀe about 1e-15, ‖e‖² = 1.8, and the Pythagoras identity for ten random x (gap 6e-14).
#### Why squared error, and what it costs
- Why squares: only the 2-norm has right angles, so only it gives a projection and a linear solve; absolute error is a linear program with no closed form.
- Refresher (Note): the Gaussian density, ±σ holds about 68 percent, relative density e⁻² = 0.135 at a miss of 2σ = 2 with σ = 1, likelihood, independent densities multiply, the log turns the product into a sum.
> Derivation: **Squared error is Gaussian maximum likelihood.** log L = −m log(σ√2π) − (1/2σ²) Σ rᵢ², so maximizing the likelihood minimizes Σ rᵢ², and σ drops out. Laplace noise would give absolute error; a 5σ miss has density about 4e-6 of the peak, which is why a squared fit bends to chase it.
- Predict first: fit one constant to 4, 5, 5, 6, 100: 5c = 120, so c = 24, the mean; absolute error gives the median, 5.
- The cost: a miss of size d costs d², so one far point outweighs many near ones. Quieter assumptions: errors only in b (total least squares uses the SVD, lesson 12B), and units matter (rescale each equation by its noise).
> Code: **mean_vs_median.py.** Mean 24 and median 5 with the outlier; 5.2 and 5 without it; least squares and least absolute deviation via scipy.optimize.minimize_scalar.
#### Fitting curves, and living with outliers
- Picture: same machinery, different columns; "linear" means linear in the coefficients. The fitted curve is the projection of the data onto the span of the columns. Degree m − 1 hits every point and wiggles, so judge by held-out data.
- Predict first: a measurement with ten times less noise counts a hundred times more, weight 1/σ². Worked: readings 10 (σ = 1) and 12 (σ = 0.1) give (10 + 1200)/101 = 11.98. Weighted LS equals ordinary LS after scaling row i by √wᵢ.
- Huber loss (squared up to δ, linear beyond) by iteratively reweighted least squares with wᵢ = min(1, δ/|rᵢ|); RANSAC with the arithmetic (30 points, 3 outliers: pair is clean with probability 0.81, 20 trials all fail with probability about 4e-15), used for homographies in 02.2 Features, homography and RANSAC.
- Do not delete outliers by eye. Look at the residuals, ask what produced the bad points, choose a loss that matches the noise.
- Central equation: `min Σ wᵢ (bᵢ − aᵢᵀx)²; AᵀW A x̂ = AᵀW b`
> Table: **Design-matrix columns.** Line (1, t), parabola (1, t, t²), plane (1, x, y), periodic signal (1, cos ωt, sin ωt).
> Widget (built): **Fit a curve to points (modes: degree 1, 2, 3 or 7; loss Squared, Huber or Both).** Eight draggable points, a dashed truth line, vertical residuals, and a sweep that pulls the last point down. The readout shows Σr², Σ|r|, Aᵀr (zero for the squared fit) and AᵀWr (zero for the Huber fit).
> Figure: **The cost of a miss.** Loss against residual for squared, absolute and Huber loss, with the influence (slope) of each below.
> Code: **polynomials_and_outliers.py.** Degrees 1, 3, 9 on ten points (degree 9 has train error 0 and test error 0.249, worse than degree 3 at 0.176); a line through 30 points with 3 gross outliers gives slope 2.152 with polyfit and 1.981 with scipy least_squares(loss="huber"), truth 2.0.
> In the wild (Training): **Linear regression is this lesson.** scikit-learn LinearRegression is plain ordinary least squares, scipy.linalg.lstsq, wrapped as a predictor object.
#### Solving it well
- Picture: when two columns are almost parallel, tiny changes in b swing x̂ while the fitted point barely moves.
- Predict first: forming AᵀA squares the condition number (lesson 17). Worked by hand: A = [[1,1],[ε,0],[0,ε]] with ε = 1e-4 has cond ≈ 1.4e4, but in float32 1 + ε² rounds to 1, so the stored AᵀA is all ones and singular.
- Recipes, in order: np.linalg.lstsq (SVD), QR (lesson 08: substituting A = QR leaves Rx̂ = Qᵀb, and R has the condition number of A), normal equations only for small well-scaled problems. Cheap fixes: center and scale columns, orthogonal bases, ridge AᵀA + λI, drop near-duplicate features.
> Widget (built): **Nearly parallel columns (modes: angle, nudge, show nudged fit).** Top view of two columns, the coefficient walk for b and for the nudged b, with cond(A), cond(AᵀA) and the digits lost. At 5 degrees a nudge of 0.1 moves the coefficients by 1.15.
> Code: **normal_equations_digits.py.** The float32 example (normal equations fail, lstsq and QR recover (1, 1)) and a degree-10 Vandermonde fit in float64 with cond(V) 2e7 and cond(VᵀV) 4e14 (errors 1.5e-3 normal, 1.4e-10 QR, 1.6e-12 lstsq).
> How this goes wrong: **Normal equations square the condition number.** Symptom: a degree-10 fit returns coefficients that change in the third digit when one point moves, or solve raises a singular-matrix error. Cause: AᵀA squares the condition number. Fix: lstsq or QR, scale the columns, print cond(A) next to cond(AᵀA).
> How this goes wrong: **Fitting a homography to unnormalized points.** Symptom: points far from the fitted ones are warped and the result changes with the image origin. Cause: coordinates near 1000, their squares and the constant 1 differ by six orders of magnitude. Fix: Hartley normalization, centroid at the origin and average distance √2, then undo the transform.
> In the wild (Navigation): **GPS positioning.** More than four satellites make the system overdetermined; position and clock error come from a least-squares or weighted fit, iterating on a linearized form (Gauss-Newton).
> In the wild (Vision): **Lucas-Kanade optical flow.** Lucas and Kanade (1981) solve the 2×2 system AᵀA v = Aᵀb per window; AᵀA is the structure tensor.
> Further reading: (1) MIT 18.06 Spring 2010, lecture 16, Projection matrices and least squares (Strang). The right-angle argument worked live on three points. (2) *Numerical Linear Algebra*, Trefethen and Bau (SIAM 1997). The lectures on QR and least squares compare normal equations, QR and the SVD. (3) *Multiple View Geometry in Computer Vision*, Hartley and Zisserman (2nd ed., 2004). The chapter on estimating 2D projective transformations explains why point normalization is not optional.

**Practical takeaway:** Call np.linalg.lstsq (or QR) and never form AᵀA in float32; print cond(A) and center and scale the columns first. After every fit look at the residuals. With outliers, switch to Huber or RANSAC before trusting a squared fit.

**Check yourself**
1. You fit a line with an intercept to 50 measurements and the residual vector is not perpendicular to the column of ones. What does that tell you about the fit, and what would be the practical symptom?
2. A teammate says "squared error is arbitrary, let's use absolute error". Name one thing you lose in the solution and one thing you gain when outliers are present.
3. Two features in your regression are nearly copies of each other. What happens to the coefficients, to the predictions and to AᵀA, and what is the cheapest fix?

**Glossary terms:** Least squares, Normal equations, Total least squares, Huber loss, RANSAC, Maximum likelihood, Design matrix, Weighted least squares

### 08 Orthogonal matrices
`/course/08-orthogonal-matrices` · Part 2 · chips: rotation, reflection, Gram-Schmidt, QR
**Goal:** Recognize maps that keep lengths and angles, see why their inverse is their transpose, and build orthonormal bases with Gram-Schmidt and QR.
**Time:** about 25 minutes
**Builds on:** 06 Dot products and projection
**Related:** 07 Least squares
**Refresher:** (1) From 06: shadow length, projection onto a unit vector. (2) From 02: columns are where the basis vectors land.
**Used in the CV course:** 01.1 The camera model (R in [R | t] is orthogonal, and C = −Rᵀt uses its inverse), 03.1 Two-view geometry (rotation recovered from the SVD of E, checks that R is a valid rotation), 08.1 Depth and point clouds (rigid alignment of point clouds with ICP); advanced track, listed only when advanced mode is on: 04A Symmetry and equivariance, 07B Tracking and 3D from motion, 10E.2 Diffusion, VLA and video policies
**Opening question:** A rotation matrix undoes itself with a transpose. What property of its columns makes inverting free, and how do you build such columns from vectors not at right angles? Running example: a handheld camera panning along a shelf, R per frame.

#### Maps that keep lengths and angles
- Rigid turn; columns orthonormal; QᵀQ = I (hand check with the 0.6/0.8 matrix, x = (2,1) -> (0.4, 2.2)). Equivalences with lengths and dot products (polarization identity). Tall Q keeps lengths but QQᵀ ≠ I; condition number 1 (lesson 17).
- Central equation: `QᵀQ = I ⟺ ‖Qx‖ = ‖x‖ ⟺ (Qx)ᵀ(Qy) = xᵀy`
> Figure: **A rigid turn of the grid** (RigidTurnFig).
#### Rotations and reflections
- R(θ) from landing points; det +1; the second column has only two choices so 2D orthogonal = rotation or reflection; H = I − 2vvᵀ with two worked cases; products orthogonal. Lesson 03 Kabsch box linked, not repeated.
> Widget (built): **Rotation, reflection and a map that is neither (modes: rotation, reflection, slanted columns).** Shows QᵀQ, det, lengths and cosine before and after.
> Code: **orthogonal_basics.py.** Random Q from QR, lengths and cosine, tall Q, Householder H.
#### The inverse is the transpose
- Qᵀ takes dot products with columns = coordinates; x = Qᵀb (b = (1,2) -> (2.2, 0.4)); least squares x̂ = Qᵀb, P = QQᵀ. Quick refresher on float32/float64.
> Code: **inverse_is_transpose.py.** inv vs transpose, solve, float32 drift 6.3e-4 after 10 000 updates, SVD repair.
> How this goes wrong: **A rotation matrix that drifts from orthogonal.**
#### Gram-Schmidt and QR: straightening a basis
- Hand example A = [[3,1],[4,3]] = QR with R = [[5,3],[0,1]]; derivation of QR; |det| = ∏ r_kk; Rx̂ = Qᵀb; failure modes, modified GS, Householder in np.linalg.qr (LAPACK dgeqrf/dorgqr).
> Derivation: **Gram-Schmidt gives QR.**
> Widget (built): **Gram-Schmidt stepper (modes: two in the plane, three in space).** Step, R fills in, squash slider, view angle.
> Code: **gram_schmidt_qr.py.** Classical vs modified vs Householder on a Läuchli matrix; QR vs normal equations on a degree-9 fit.
#### Rotations in 3D
- Axis and angle, 3 degrees of freedom, order matters (Rz Rx e3 = e1, Rx Rz e3 = −e2); Table of four representations; Rodrigues formula; Euler angles and gimbal lock; quaternions.
> Widget (built): **3D rotation composer (modes: order of two turns, gimbal lock).**
> Table: **Four ways to store a 3D rotation.**
> Code: **rotations_3d.py.** cv2.Rodrigues vs SciPy, formula, order, quaternion, gimbal lock.
> Running example: **Camera rotations between frames.**
> How this goes wrong: **Degrees where radians were expected.**
> In the wild: **Rotations in robotics and graphics** (Sola ESKF report); **Rotary position embeddings** (RoFormer Eq. 16, with RopeFig); **Orthogonal weight initialization** (nn.init.orthogonal_, Saxe et al. 2013).
> Go deeper (advanced): A6 "Why you cannot add rotations" (kept).
> Further reading: MIT 18.06 lecture 17; Trefethen and Bau; RoFormer.

**Practical takeaway:** Store rotations as unit quaternions or re-orthonormalize every few hundred updates, check RᵀR = I and det R = 1, radians once at the boundary, QR or lstsq not the normal equations.

**Check yourself:** (1) columns of length 1 with dot product 0.1: not length preserving, lose Q⁻¹ = Qᵀ. (2) leftover 1e-12: numerically dependent, noise. (3) QR vs normal equations: κ vs κ², 6 vs 12 digits lost.

**Glossary terms:** Orthogonal matrix, Orthonormal, Rotation matrix, Reflection (lesson 02), Gram-Schmidt, QR decomposition, Gimbal lock, Householder reflection, Euler angles, Quaternion

### 09 Change of basis
`/course/09-change-of-basis` · Part 2 · chips: coordinates, similarity, frames
**Goal:** Translate coordinates between bases, see that one map has a different matrix in each basis, and use this to keep camera, world and object frames straight.
**Time:** about 25 minutes
**Builds on:** 04 Solving Ax = b
**Related:** 08 Orthogonal matrices
**Refresher:** (1) From 04: if B is square and invertible, Bc = x has exactly one solution c = B⁻¹x. (2) From 02: Bc is the combination of the columns of B weighted by the entries of c. (3) From 01: a basis is a set of independent vectors that span the space, so every vector has one set of coordinates.
**Used in the CV course:** 01.1 The camera model (world, camera and image frames, [R | t]), 03.1 Two-view geometry (relative pose between two camera frames), 08.1 Depth and point clouds (camera to world point clouds, frame conventions), Shelf 04 Shelf geometry (image plane to shelf-plane coordinates); advanced track, listed only when advanced mode is on: 02A.1 Fourier and aliasing, 04A Symmetry and equivariance
**Opening question:** A robot arm reports a point as (0.2, 0.0, 0.5) and a camera reports the same point as (−0.1, 0.3, 1.4). Both are right. What is the matrix that connects the two numbers, and how do you decide which way it goes?

#### Same vector, different coordinates
- Picture: coordinates were introduced in lesson 01 (Coordinates are a choice). Here the recipe becomes a matrix: the basis vectors are the columns of B, so x = Bc, and `[x]_B = B⁻¹x`.
- Worked by hand: b₁ = (2, 0), b₂ = (1, 1), x = (3, 2) gives c = (0.5, 2). Direction rule: B eats B-coordinates and returns standard ones, although its columns are written in old coordinates.
- Central equation: `x = B[x]_B; [x]_B = B⁻¹x`
> Running example: **Shelf-plane coordinates.** Pixel (260, 330), origin (100, 400), b₁ = (8, −1) px/cm, b₂ = (1, −8) px/cm: subtract the origin, solve Bc = d, get about (19.2, 6.3) cm along and above the shelf. The origin shift motivates frames in the last section.
> Code: **coordinates_skew_basis.py.** Solves for c, checks B @ [0, 1] is the second column, runs the shelf example and shows a nearly parallel basis needing coordinates (−100, 100), condition number 200.
#### The change-of-basis matrix
- Picture: three places to stand (B-coordinates, standard, C-coordinates). B goes B to standard, C⁻¹ goes standard to C, so B to C is C⁻¹B, product read right to left. Worked: (0.5, 2) goes to (3, 2) and then to (3.60, 0.23) with C a 30 degree rotation.
- Rows of B⁻¹ are coordinate readers; for an orthonormal basis B⁻¹ = Bᵀ and each coordinate is a dot product (lessons 06 and 08).
- Central equation: `[x]_C = C⁻¹B [x]_B`
> Widget (built): **Three places to stand (stages, basis menus, drag).** Step walks the B-grid path, the standard path, the C-grid path and the direct C⁻¹B route; menus pick bases B and C (including a nearly parallel one); the readout shows both coordinate lists and the Be₁ check.
> Table: **Which way does the matrix go?** Three rows (B to standard, standard to B, B to C) with the matrix, what its columns mean and a sanity check.
> Code: **conversion_and_readers.py.** C-coordinates both ways, rows of B⁻¹ as readers, C⁻¹ = Cᵀ and dot-product coordinates.
> How this goes wrong: **Using B where B inverse was needed.** Symptom: points land plausibly but rotated the wrong way. Cause: columns of B are new vectors in old coordinates, but B converts new to old. Fix: ask what the input is, check B e₁ is column 1.
#### Same map, different matrix
- Picture: one geometric action has a messy matrix in the standard grid and a diagonal one in an aligned grid. Worked: A = [[2,1],[1,2]], basis (1,1), (1,−1) gives M = diag(3, 1).
- Matrices related by M = B⁻¹AB are similar and share determinant, trace, rank and eigenvalues; with separate input and output bases the matrix is C⁻¹AB (SVD, lesson 12A).
- Central equation: `M = B⁻¹AB`
> Derivation: **The matrix of a map in a new basis.** Go to standard (B), apply A, come back (B⁻¹); column j of M is where bⱼ lands in B-coordinates. Invariance follows from det, trace (tr XY = tr YX) and det(M − λI) = det(B⁻¹(A − λI)B).
> Widget (built): **One map, many matrices (map menu, basis blend, tilt).** Maps: tilted stretch, non-symmetric stretch, shear, rotation. Step slides the basis from standard to eigenbasis; the readout shows M with det and trace unchanged; shear and rotation show that no basis diagonalizes them.
#### Choosing a basis that makes a problem easy
- Picture: in an eigenbasis, M = D is diagonal, coordinates evolve independently and A^k = B Dᵏ B⁻¹. Worked: A² = [[5,4],[4,5]] and A¹⁰ = [[29525,29524],[29524,29525]]. Other easy bases: orthonormal, cosine (JPEG), Fourier, principal axes, camera frame.
- Central equation: `A = BDB⁻¹; Aᵏ = BDᵏB⁻¹`
> Code: **similar_and_powers.py.** det, trace, rank and eigenvalues of A and M, V⁻¹AV diagonal, A¹⁰ both ways, and the 8-point DCT matrix is orthogonal.
> In the wild (Signal processing): **JPEG rewrites each 8 by 8 block in a cosine basis.** ITU-T T.81 (1992): 8 by 8 blocks, DCT, quantization.
> Figure: **The 64 cosine basis images of an 8 by 8 block** (static, in the callout).
#### Camera, world and object frames
- Picture: world, object and camera frames are each a basis plus an origin. Rigid change of frame x_cam = R x_world + t; inverse Rᵀ(x_cam − t); camera center C = −Rᵀt. Worked: R quarter turn about z, t = (−0.1, 0.1, 0.9) maps (0.2, 0, 0.5) to (−0.1, 0.3, 1.4), C = (−0.1, −0.1, −0.9).
- Append a 1 to get one 4×4 T; naming rule T_a←b makes labels cancel, T_c←o = T_c←w T_w←o. Axis conventions are changes of basis: OpenCV vs OpenGL differ by diag(1, −1, −1); ROS body and optical frames differ by a fixed rotation.
- Central equation: `T = [[R, t], [0ᵀ, 1]]; C = −Rᵀ t`
> Derivation: **The inverse, and where the camera is.** Undo the shift, undo the rotation with Rᵀ, then set x_cam = 0.
> Widget (built): **Frames playground (drag point and camera, heading sliders, wrong-guess toggle).** 2D top view with three frames; Step moves through world, object, camera and chained coordinates; shows C = −Rᵀt against the wrong guess C = t and the 3×3 matrix.
> Code: **frames_in_a_chain.py.** Builds T_cam_from_world, checks C maps to 0 and C = t does not, composes a chain, T @ inv(T) = I, OpenCV to OpenGL flip and ROS body to optical rotation.
> How this goes wrong: **World-to-camera used as camera-to-world.** Symptom: camera center in the wrong place, shelf behind the camera. Cause: t read as position or R used for Rᵀ. Fix: name T_cam_from_world, check labels cancel, check C maps to the origin.
> In the wild (Vision): **From a calibrated camera to a renderer.** Extrinsics in OpenCV axes need diag(1, −1, −1) and often inversion for an OpenGL camera.
> In the wild (Robotics): **Robot transform trees.** ROS tf2 keeps a tree of frames with rigid transforms on the edges and chains and inverts them along the path.
> Further reading: (1) *Essence of linear algebra*, 3Blue1Brown, chapter 13 "Change of basis". Two grids describing one vector. (2) MIT 18.06 (Spring 2010), Lecture 31 "Change of basis; image compression", Strang. Similar matrices and the JPEG link. (3) REP 103, ROS standard coordinate conventions. Body and optical axis conventions.

**Practical takeaway:** Name every transform T_a_from_b and check that the labels cancel before you multiply. Never read t as the camera position: it is −Rᵀt. When a result looks right but is rotated, suspect a swapped direction first, and prefer solve(B, x) to forming B⁻¹.

**Check yourself**
1. The basis B has columns (1, 0) and (1, 1). A vector has B-coordinates (2, 3). What are its standard coordinates, and what quick check would catch you if you had used B⁻¹ by mistake?
2. You have the matrix A of a map in the standard basis and a basis in which the map is a pure stretch. Which product gives the matrix in the new basis, and what three quantities must it share with A?
3. A camera pose is given as [R | t] from world to camera. A colleague reads t as the camera position. Where is the camera really, and how would you verify it with one line of code?

**Glossary terms:** change-of-basis-matrix, similar-matrices, invariant, reference-frame, rigid-transformation.

## Part 3: The structure inside a matrix

### 10A Eigenvectors
`/course/10a-eigenvectors` · Part 3 · chips: eigenvalues, diagonalization
**Goal:** Find the directions a map only stretches, solve for them with `det(A − λI) = 0`, and use them as the best basis.
**Time:** about 25 minutes
**Builds on:** 03 The determinant, 09 Change of basis
**Refresher:** (1) From 03: the determinant is the area scale, and it is zero exactly when a matrix squashes something flat. (2) From 05A: the null space is every input a matrix sends to zero, and a nonzero null vector exists only when the matrix is singular. (3) From 09: the same map has a different matrix in each basis, and the matrix in basis `P` is `P⁻¹AP`.
**Used in the CV course:** 02.2 Features, homography and RANSAC (the Harris corner score reads the eigenvalues of a 2×2 matrix built from image gradients); advanced track, listed only when advanced mode is on: 02A.1 Fourier and aliasing, 04A Symmetry and equivariance
**Opening question:** Push every vector through the same matrix and almost all of them swing to a new direction. A few do not turn at all. Which ones, and why would you want to find them?

#### Directions that do not turn
- **Predict first:** for `diag(3, 1)` which directions do not turn, and what about a shear, a reflection across `y = x` and a 90° rotation?
- Hand work: `diag(3, 1)` scales the axes by 3 and 1. For `A = [4 1; 2 3]`, `A(1,1) = 5(1,1)` and `A(−1,2) = 2(−1,2)`, found by guessing.
- An eigenvector is a nonzero vector that `A` only scales; the eigenvalue `λ` is the scale factor. Any nonzero multiple of an eigenvector is one too, so it names a line. `λ > 1` stretches, `0 < λ < 1` shrinks, `λ = 1` fixes the line, `λ < 0` flips, `λ = 0` collapses it into the null space.
- A rotation has no real eigenvector; its eigenvalues are complex (lesson 10B).
- Central equation: `A v = λ v`, `v ≠ 0`
> Widget (built): **Eigen-direction finder (preset or custom 2×2, angle sweep, reveal toggle).** A unit vector `v` sweeps the circle with `Av` drawn beside it, the ellipse the circle becomes, and a strip plot of `v × Av` against the angle. The arrow turns green on an eigen direction and the readout gives `λ`.
> Table: the cases of `λ` and what happens along the eigen line.
> Code: **brute_force_eig.py.** Sweeps 3601 angles, finds sign changes of `v × Av`, and compares with `np.linalg.eig` (45° and about 116.6°, λ = 5, 2). Uses `np.real_if_close` because `eig` may return a complex dtype.
> Running example: fall detection. The silhouette covariance `[2 1; 1 2]` has eigenvalues 3 and 1 along 45° and 135°, so the long eigenvector's angle tells standing from lying.

#### Finding them: det(A − λI) = 0
- Picture: treat `λ` as a knob; `A − λI` is healthy for most `λ` and squashes the plane flat at a few values, where a nonzero vector is sent to zero.
- Hand work: `det[4−λ 1; 2 3−λ] = λ² − 7λ + 10 = (λ − 5)(λ − 2)`. Null vectors: `λ = 5` gives `(1,1)`, `λ = 2` gives `(−1,2)`. The covariance example gives 3 and 1.
- Result: for a 2×2 the eigenvalues add up to the trace and multiply to the determinant; the determinant is the product of the stretches along the eigen lines. Negative discriminant means no real eigenvalue (rotation: `λ² + 1 = 0`).
- Honest caveat: the polynomial is for small teaching cases. No general formula exists for degree 5 and up; `np.linalg.eig` calls LAPACK `geev`, an iterative method.
- Central equation: `det(A − λI) = 0`, `λ² − tr(A) λ + det(A) = 0`
> Widget (built): **Shift the matrix until it loses a dimension (presets or custom entries, λ sweep).** Draws the image of the unit square under `A − λI` next to the curve `det(A − λI)`; the parallelogram goes flat and turns green at each root, and the rotation preset never reaches zero.
> Derivation: **Why det(A − λI) = 0.** Rewrite `Av = λv` as `(A − λI)v = 0`, so a nonzero vector lies in the null space, so `A − λI` is singular, so its determinant is zero. Insight: eigenvalues are the shifts that make the matrix lose a dimension.
> Code: **trace_det_nullspace.py.** For `[1 2; 3 4]` the eigenvalues sum to the trace and multiply to the determinant, `np.poly` gives `1, −tr, det`, and `(A − λI)v` is zero to about 1e-16 for each pair.

#### Diagonalization: the best basis
- Picture: use the eigenvectors as the grid (lesson 09). In those coordinates the map is a pure scaling of each axis.
- Hand work: `p = (1, 0.5)` has eigen coordinates `(5/6, −1/6)`; scaling by 5 and 2 gives `(25/6, −1/3)`; converting back gives `(4.5, 3.5) = Ap`.
- Result: with `n` independent eigenvectors, `A = P D P⁻¹` (`AP = PD` is `Av_i = λ_i v_i` for all columns). Distinct eigenvalues guarantee independence; repeated ones may fail (lesson 10B). `D` is the simplest matrix this map has in any basis.
- Functions of `A` reuse the eigenvectors: `A²`, `A − 2I` and `A⁻¹` have eigenvalues `λ²`, `λ − 2` and `1/λ`; `Aᵏ = P Dᵏ P⁻¹` (lesson 10B).
- Central equation: `A = P D P⁻¹`
> Widget (built): **Eigenbasis grid (modes: standard grid, eigen grid).** Stages run `P⁻¹`, then `D`, then `P` on the plane, with the eigen lines, a point set by two sliders, and a stage slider. The readout shows `c = P⁻¹p`, `Dc` and `PDP⁻¹p = Ap`; the shear preset has no eigenbasis.
> Table: eigenvalues of `A`, `A²`, `A − 2I` and `A⁻¹` for the example (5,2; 25,4; 3,0; 1/5,1/2) and why no new work is needed.
> Code: **rebuild_from_eigenpairs.py.** `P @ diag(lam) @ inv(P)` matches `A` to about 1e-15, `inv(P) @ A @ P` is diagonal, and the eigenvalues of `A²`, `A − 2I`, `A⁻¹` match the table.
> Code: **eig_pitfalls.py.** Eigenvalue order differs between matrices, `−v` passes the residual check, a sort-and-sign rule keeps features stable, and a rotation gives complex `±i` that `.real` would zero.
> In the wild (Vision): **Spectral clustering and normalized cuts.** Shi and Malik (TPAMI, 2000) segment an image as a pixel graph and split it with the eigenvector for the second smallest eigenvalue of `(D − W)y = λDy`; the signs of its entries assign pixels to sides. Lesson 11 explains why such matrices have well-behaved eigenvectors.
> How this goes wrong: **Eigenvector signs and order change between calls.** Symptom: a feature from the first eigenvector flips sign between frames, or eigenvalues come back in another order. Cause: an eigenvector is only defined up to scale and `eig` does not order its eigenvalues. Fix: sort yourself, fix the sign by a rule, compare by `abs(v1 @ v2)`.
> How this goes wrong: **Taking .real of a complex result.** Symptom: a rotation-like transform gives zero eigenvalues, or complex dtype breaks a later step. Cause: `eig` returns complex numbers for a rotation, and in some NumPy versions even when imaginary parts are zero. Fix: test `np.allclose(w.imag, 0)`, then use `np.real_if_close`; otherwise keep the complex values.
> Further reading: (1) *MIT 18.06 Linear Algebra (Spring 2010), Lecture 21: Eigenvalues and eigenvectors*, Gilbert Strang. A hand-worked walk through the characteristic polynomial. (2) *Lecture 22: Diagonalization and powers of A*, Gilbert Strang. The `A = PDP⁻¹` factorization and why it makes powers easy. (3) *Essence of linear algebra, chapter 14, "Eigenvectors and eigenvalues"*, 3Blue1Brown, 2016. The picture of vectors that stay on their own line.

**Practical takeaway:** Do not solve a characteristic polynomial in code. Call `np.linalg.eig` (or `eigh` for symmetric matrices) and check `A @ v - lam * v` is near 1e-15 times the size of `A`. Sort the eigenvalues and fix each eigenvector's sign before using them as features, and test `w.imag` before dropping it. Diagonalize once when `A` is applied many times.

**Check yourself**
1. A matrix has eigenvalue 3 with eigenvector `v`. What are the eigenvalue and eigenvector of `A²`, of `A − 2I` and of `A⁻¹`, and why does no new work have to be done?
2. A 2×2 matrix has trace 5 and determinant 6. What are its eigenvalues, and what area scale does it apply to the unit square?
3. A 90° rotation matrix has no real eigenvector. What does the eigen-direction finder show for it, and what does that say about diagonalizing it over the real numbers?

**Glossary terms:** Eigenvector, Eigenvalue, Characteristic polynomial, Trace, Diagonalization, Eigenbasis

### 10B Eigenvalues in action
`/course/10b-eigenvalues-in-action` · Part 3 · chips: power iteration, dynamics, complex eigenvalues
**Goal:** Predict what happens when you apply a map again and again, see when diagonalization fails, and read rotation off complex eigenvalues.
**Time:** about 25 minutes
**Builds on:** 10A Eigenvectors
**Related:** D2 Fourier as a change of basis
**Refresher:** (1) From 10A: an eigenvector is only scaled by its eigenvalue, so applying the matrix to it is a single multiplication. (2) From 10A: diagonalization writes A = PDP⁻¹, with the eigenvectors as the columns of P and the eigenvalues on the diagonal of D.
**Used in the CV course:** 07.1 Motion and tracking (a constant-velocity Kalman filter applies the same transition matrix every frame, so its eigenvalues decide whether predictions stay bounded). Earlier manifest entries 06 and 07 for this page were dropped in the first pass; 07 returns only for this reason; advanced track, listed only when advanced mode is on: 10C Sequence generation, 10E.2 Diffusion, VLA and video policies
**Opening question:** Apply the same matrix a hundred times. Does the point blow up, die out, settle down or spin, and can you tell which just by looking at the eigenvalues?

#### Powers and dynamics
- Hand example: two-state Markov chain A = [[0.9, 0.2], [0.1, 0.8]], eigenvalues 1 and 0.7, x_k = (1/3)(2,1) + (1/3) 0.7^k (1,-1), limit (2/3, 1/3) = stationary distribution. Quick refresher on column-stochastic matrices.
- Aᵏ = P Dᵏ P⁻¹; the largest |λ| wins; stable iff every |λ| < 1; spectral radius.
- Power iteration: normalize after each step, Rayleigh quotient estimate, error shrinks like |λ₂/λ₁|ᵏ.
- Central equation: `Aᵏ x = c₁ λ₁ᵏ v₁ + c₂ λ₂ᵏ v₂ + …`
> Widget (built): **Repeated map (matrix mode).** Eight presets (settles, grows, dies, flips, spirals in, circles, spirals out, shear), editable 2×2 entries, start-point sliders, a Normalize toggle (power iteration). Step or Play applies the matrix again; readout shows λ₁, λ₂, step, length, length ratio, angle to the v₁ line and a verdict.
> Derivation: **Why repeated multiplication finds the top eigenvector.** Expand the start in the eigenbasis, scale each piece by λᵏ, factor out λ₁ᵏ; ratios (λᵢ/λ₁)ᵏ vanish. Same line gives Aᵏ = P Dᵏ P⁻¹.
> Code: **power_iteration.py.** 12 steps of normalize-and-multiply on a symmetric 3×3 (eigenvalues 4, 2, 1); prints the Rayleigh quotient, the angle to the top eigenvector and both error ratios (0.5 and 0.25); also the Fibonacci check and 1.02**200.
> In the wild (Search): **PageRank is a power iteration.** Google matrix G = dM + (1−d)/N 11ᵀ, d = 0.85 per Brin and Page; stationary distribution; L1 error shrinks by at least d per step.
> Widget (built, inside the callout): **Five-page PageRank.** Link matrix of checkboxes (rewire the pages), damping slider (default 0.85), Step/Play multiplies the rank vector by G; bars with final-rank ticks, node size by rank; readout shows sum, |Gr − r|₁ (eigenvalue 1 check) and the per-step error ratio against d.
> Code: **pagerank.py.** Same 5 pages: power iteration versus the eigenvector of G for eigenvalue 1; top |eigenvalues| 1, 0.60.
> In the wild (Algorithms): **Fibonacci and the golden ratio.** Dominant eigenvalue (1+√5)/2.
> In the wild (Deep learning): **Exploding and vanishing gradients in RNNs.** Pascanu, Mikolov and Bengio 2013, Section 2.1: largest eigenvalue below 1 is sufficient for vanishing, above 1 necessary for exploding (1/γ with a nonlinearity).
> How this goes wrong: **A recurrence that is fine for 20 steps and wrong at 200.** Spectral radius 1.02: 1.02**20 = 1.49, 1.02**200 = 52.5.
> Go deeper (advanced): **A8 Iterative solvers, "Power iteration, properly".** The advanced lesson on iterative solvers (A8) proves the convergence rate of power iteration and shows what to use when the top eigenvalues are close.

#### When it fails: defective matrices
- Hand example: the shear, λ = 1 twice, A − I has a 1-dimensional null space; the identity contrast; Aᵏ = [[1,k],[0,1]], growth like kλ^{k−1}.
- Nearly defective [[1,1],[ε,1]]: eigenvalues 1 ± √ε, nearly parallel eigenvectors, cond(P) ~ 1/√ε.
- Way out: symmetric matrices never defective (lesson 11); SVD (lesson 12A); Schur form.
> Figure: **Shear sliding sideways** (ShearFig in widgets/m10b/figures.tsx): (0,1) → (1,1) → (2,1) → (3,1), one eigen line.
> Running example: **Fall detection: a tracker that drifts.** The constant-velocity transition matrix is the shear, eigenvalues 1 and 1; a velocity error of 2 px/frame costs 2k px (30 px after 15 frames). Closed in the next section with the measurement update.
> Code: **defective.py.** eig of the shear (cond(P) ≈ 9e15, reconstruction error 1), A^k[0,1] = k, perturbation moves eigenvalues by √ε, Schur form of the near-shear has cond(Z) = 1, and a defective matrix with ρ = 0.9 whose length peaks at 38.7 at step 10.
> How this goes wrong: **A diagonalization that reconstructs badly.** Print cond(P) after every eig; fall back on scipy.linalg.schur (orthogonal basis) or the SVD.

#### Complex eigenvalues are rotations
- Hand example: 90° rotation, λ² + 1 = 0, λ = ±i; rotate-and-scale [[a,−b],[b,a]] has λ = a ± ib. Quick refresher on complex numbers as arrows.
- λᵏ = rᵏ e^{ikθ}: spiral in for r < 1, circle for r = 1, spiral out for r > 1; conjugate pairs; general 2×2 gives tilted ellipses; 3D rotation has axis eigenvalue 1.
- Central equation: `λ = a ± ib = r e^{±iθ}`
> Widget (built): **Repeated map (polar mode, rendered as "Rotate and scale").** Sliders for modulus r (0.5 to 1.3) and angle θ (0 to 90°), start sliders, Step/Play; readout recovers |λ| and the turn per step from the eigenvalues.
> Table: **Eigenvalue type to behavior.** Seven rows (real > 1, 0 to 1, negative, complex below, at, above 1, defective) by trajectory, stability, example.
> Code: **rotation_eigs.py.** Eigenvalues of 0.9 × rotation(30°) give modulus 0.9 and angle 30°; 3D rotation axis as eigenvector for 1; alpha-beta tracker error matrix E = (I − KH)F with eigenvalues 0.65 ± 0.28i (modulus 0.71).
> Reading the paper: **Brin and Page, The Anatomy of a Large-Scale Hypertextual Web Search Engine (Computer Networks, 1998).** Read 2.1, 2.1.1, 2.1.2 and Fig. 2; skip architecture sections; notation map PR(A), d, T_i, C(T); key figure is the PageRank formula and its two traps (sum to one versus (1−d), and the prose meaning of d).
> Further reading: MIT 18.06 lecture 22 (Spring 2010); Trefethen and Bau, Numerical Linear Algebra, Lecture 27; Pascanu, Mikolov and Bengio 2013.
> Takeaway: Before trusting any iterated linear system, compute the spectral radius of the repeated matrix; above 1 explodes, below 1 decays, at 1 look for a defective matrix; print cond(P) after every eig and fall back on Schur or the SVD; in an RNN clip gradients and initialize near 1.
> Questions: (1) Eigenvalues 2 and 0.5, 20 steps; what if 1 and 0.5? (2) RNN loss blows up after ~50 steps: what to compute, and the opposite symptom? (3) Eigenvalues 0.8 ± 0.6i versus 0.7 ± 0.6i.
> Glossary terms (7): power-iteration, spectral-radius, markov-chain, stationary-distribution, defective-matrix, damping-factor, column-stochastic.

### 11 Symmetric matrices
`/course/11-symmetric-matrices` · Part 3 · chips: spectral theorem, quadratic forms, positive definite, covariance
**Goal:** See why symmetric matrices always have real eigenvalues and perpendicular eigenvectors, read a quadratic form as an ellipse, and know what positive definite buys you.
**Time:** about 30 minutes
**Builds on:** 08 Orthogonal matrices, 10A Eigenvectors
**Related:** 06 Dot products and projection
**Refresher:** (1) From 08: an orthogonal matrix Q has QᵀQ = I, so it rotates or reflects and keeps lengths and angles. (2) From 10A: eigenpairs, and A = PDP⁻¹ when there are n independent eigenvectors. (3) From 06: the dot product measures alignment, and perpendicular vectors have dot product zero.
**Used in the CV course:** 02.2 Features, homography and RANSAC (the Harris structure tensor is symmetric, its two eigenvalues score corners), 07.1 Motion and tracking (Lucas-Kanade solves a 2×2 AᵀA system; Kalman filters carry covariance matrices), 08.2 NeRF, splatting and feed-forward 3D (each Gaussian in 3D Gaussian splatting is a covariance matrix R S Sᵀ Rᵀ); advanced track, listed only when advanced mode is on: 07A Optical flow, 08A Differentiable rendering, 10A Diffusion and flow matching
**Opening question:** Covariance matrices, Hessians, AᵀA and graph Laplacians all show up constantly, and their eigenvectors are always perpendicular and their eigenvalues always real. What do they share that makes them so well behaved?

#### Why symmetric matrices are special
- Worked by hand: [[2,1],[1,2]] has eigenvectors (1,1), (1,-1), eigenvalues 3 and 1, dot product 0. Circle to ellipse with perpendicular axes along the eigenvectors. Result: real eigenvalues. Sources: AᵀA, AAᵀ, Hessians, graph Laplacians.
> Derivation: **Why the eigenvectors are perpendicular.** vᵀAw computed two ways gives (λ − μ) vᵀw = 0.
> Code: **symmetric_tame.py.** eigh vs eig: orthonormality 6e-16, repeated eigenvalue 0.76 vs 2e-15, eigh reading one triangle.
> How this goes wrong: **eig on a symmetric matrix, and eigh on a matrix that is not.**
#### The spectral theorem: rotate, scale, rotate back
- Q = rotation by 45°, Λ = diag(3,1); A = Q Λ Qᵀ = Σ λᵢ qᵢ qᵢᵀ; Aᵏ, A⁻¹, √A act on Λ. Central equation: `A = Q Λ Qᵀ = Σ λᵢ qᵢ qᵢᵀ`
> Figure: **Rotate, scale, rotate back.** Four panels: circle, after Qᵀ, after Λ, after Q, with eigen directions and a tracked point.
> Code: **spectral_two_ways.py.** Both reconstructions to 5e-15; inverse, sqrt, cube from Λ.
> Go deeper (advanced): A2 "The spectral theorem: maximize, deflate, repeat".
#### Quadratic forms: ellipses and bowls
- xᵀAx = a x₁² + 2b x₁x₂ + c x₂²; contour axes 1/√λ along eigenvectors; hyperbola, parallel lines; bowl, valley, saddle. AᵀA ⪰ 0. Gradient descent y ← (1 − ηλ) y, stable below 2/λmax (hand check with 3 and 1). Central equation: `xᵀAx = λ₁y₁² + λ₂y₂²`, y = Qᵀx
> Widget (built): **Quadratic form explorer (sweep of c; presets).** Sliders a, b, c, preset select, view angle; contour with eigen axes beside the wireframe surface; definiteness and eigenvalue readouts.
> Code: **psd_and_step_size.py.** AᵀA eigenvalues; gradient descent just below and above 2/λmax.
> Quick refresher: gradient and Hessian of a quadratic.
> In the wild (Vision): **The Harris corner detector.**
> In the wild (Training): **Loss curvature and the stability limit** (Cohen et al. 2021).
> > Widget (built, inside the callout): **Step size on an elongated bowl.** Share-of-2/λmax slider, Step through 30 iterations, path on the contours and log plot of |y₁|, |y₂|.
#### Covariance matrices and their square roots
- Quick refresher: variance and covariance with x=(1,2,3), y=(1,3,2) giving [[1,.5],[.5,1]]. C = XᵀX/(n−1); eigen-ellipse; Mahalanobis; whitening C^{-1/2}; symmetric root and Cholesky (Σ=[[4,2],[2,2]] gives L=[[2,0],[1,1]]); Lz has covariance LLᵀ; Cholesky as the positive definite test. Central equation: `C = XᵀX / (n − 1)`, `A = L Lᵀ`
> Widget (built): **Covariance cloud (views: data cloud, whitened, unit circle through L).** Sliders for two spreads and tilt, Step turns the cloud, eigen-ellipse toggle, readouts C, λ, L.
> Code: **cov_cholesky_fall.py.** Lz sampling, np.cov, LinAlgError, whitening blow-up, fall axis.
> Running example: **Fall detection: the principal axis of a body.**
> How this goes wrong: **Whitening blows up the tiny eigenvalues.**
> In the wild (Robotics): **Covariance ellipses in Kalman filters and 3D Gaussian splatting** (Kerbl et al. 2023, Eq. 6).
> Further reading: MIT 18.06 lecture 25; Strang chapter 6; Cohen et al. 2021.

**Practical takeaway:** Use eigh for symmetric matrices, assert symmetry first, test positive definiteness with Cholesky, ridge before whitening, keep learning rate below 2/λmax.

**Check yourself**
1. A symmetric matrix has eigenvalues 5, 1 and 0. What shape is the set xᵀAx = 1, which direction is it unbounded in, and what does the zero say about the matrix?
2. Two eigenvectors of a matrix are not perpendicular. Can the matrix be symmetric, and which step of the argument breaks if you assume it is?
3. Gradient descent on a loss whose Hessian has eigenvalues 100 and 0.01: what limits the step size, and what does the slow direction look like?

**Glossary terms:** symmetric matrix, spectral theorem, quadratic form, positive definite, covariance matrix, whitening, Cholesky decomposition, Mahalanobis distance

### 12A The SVD
`/course/12a-svd` · Part 3 · chips: singular values, rotate-stretch-rotate, four subspaces
**Goal:** See every matrix as rotate, stretch, rotate, understand where the SVD comes from, and read the four subspaces off it.
**Time:** about 25 minutes
**Builds on:** 05B The four fundamental subspaces, 11 Symmetric matrices
**Refresher:** (1) From 02: a matrix is a function that turns the unit circle into an ellipse, and a product of matrices acts right to left. (2) From 05B: the four subspaces, and that rank is the dimension of the column space and of the row space. (3) From 11: AᵀA is symmetric with eigenvalues at least zero, so the spectral theorem gives it perpendicular eigenvectors.
**Used in the CV course:** 03.1 Two-view geometry (SVD of the essential matrix gives R and t; rank-2 enforcement of F; triangulation), 08.1 Depth and point clouds (Kabsch and ICP alignment, plane fitting). The DLT uses of the SVD moved to lesson 12B; advanced track, listed only when advanced mode is on: 04B Representation learning
**Opening question:** Eigenvectors need a square matrix and can fail to exist, yet a 1000×3 data matrix clearly has structure. Is there one factorization that works for every matrix and shows what it really does?

#### Every matrix is rotate, stretch, rotate
- Unit circle to ellipse; sigma = semi-axes, v inputs, u outputs; hand example A = [[3,0],[4,5]], det 15 = s1 s2. A = U S Vt, A vi = si ui; economy SVD; not unique in sign; not eigenvalues.
> Widget (built): **SVD steps (matrix presets incl. lesson example, 2x2 grid, stage buttons).** Vt, Sigma, U on the unit circle.
> Running example: 1000x3 box matrix.
> Code: **svd_picture.py.** A v1 = s1 u1, |det| = s1 s2, circle max/min.
> How this goes wrong: **NumPy returns Vt, not V.**

#### Where the SVD comes from
- Perpendicular images iff v eigenvectors of AtA; sigma = sqrt(lambda); u = Av/sigma; AAt gives u. Hand check on [[3,0],[4,5]] (eig 45 and 5).
> Derivation: **The SVD from the eigenvectors of AtA.**
> Widget (built): **Stretch finder (matrix presets, input angle sweep, toggle eigenvectors of AtA).** ||Av|| between sigma2 and sigma1.
> Code: **svd_from_eigh.py.**
> Go deeper (advanced): **A2, "The SVD from the spectral theorem".**

#### The SVD reveals the four subspaces
- Rank-1 example [[1,2],[2,4]]; columns of V and U per subspace; sum of rank-1 pieces; numerical rank.
> Widget (built): **Rank-1 pieces and the four subspaces (matrix select 4x5 / 5x3 / 4x4).** Adds pieces one at a time.
> Table: **Where each SVD column lives.**
> Code: **subspaces_from_svd.py**, **economy_svd.py.**
> In the wild (Robotics): **Kabsch and Procrustes alignment, the core of ICP.**
> How this goes wrong: **A 1000x1000 matrix you did not ask for.**
> Further reading: Kalman 1996 (CMJ 27(1)); MIT 18.06 Spring 2010 lecture 29; Trefethen and Bau lecture 4.

**Practical takeaway:** np.linalg.svd(A, full_matrices=False); judge rank by tolerance; rows of Vt.

**Check yourself** (3 questions, as before, with worked answers)

**Glossary terms:** Singular value decomposition, Singular value, Singular vectors, Numerical rank, Economy SVD

### 12B Using the SVD
`/course/12b-using-the-svd` · Part 3 · chips: low rank, pseudo-inverse, Ah = 0
**Goal:** Use the SVD for the best low-rank approximation, the pseudo-inverse and the best solution of `Ah = 0`.
**Time:** about 25 minutes
**Builds on:** 07 Least squares, 12A The SVD
**Related:** 17 Numerics
**Refresher:** (1) From 07: least squares finds the x that minimizes the length of Ax − b, and the normal equations AᵀAx = Aᵀb solve it when AᵀA is invertible. (2) From 12A: A = UΣVᵀ is a sum of rank-1 pieces σᵢuᵢvᵢᵀ sorted by size, and NumPy returns Vᵀ, not V.
**Used in the CV course:** 02.2 Features, homography and RANSAC (the DLT homography is the last right singular vector), 03.1 Two-view geometry (fundamental matrix and triangulation by DLT), Shelf 04 Shelf geometry with a homography (DLT with SVD).
**Opening question:** If a matrix is a sum of rank-1 pieces ranked by importance, how many pieces do you really need, and what does the SVD give you for solving systems that have no exact answer?

#### Low rank: the Eckart-Young theorem
- Hand example `A = [[4,0],[3,−5]]`: σ = √40, √10; the rank-1 piece `[[2,−2],[4,−4]]`; the dropped part has spectral and Frobenius norm √10 = σ₂.
- Result: `A_k = Σᵢ₌₁ᵏ σᵢuᵢvᵢᵀ`, `‖A − A_k‖₂ = σ_{k+1}`, `‖A − A_k‖_F = √(σ_{k+1}² + …)`. Intuition: a rank-k matrix kills a direction inside span(v₁…v_{k+1}), where A stretches by at least σ_{k+1}.
- Storage `k(m + n + 1)` against `mn`; saving vanishes near `k = mn/(m+n+1)`. Choose k from a gap or fast decay; lesson 13 turns this into explained variance.
> Widget (built): **Keep k rank-1 pieces of an image (modes: scene, stripes, noise; k slider and sweep).** A 32×32 image, its rank-k copy, the log-scale singular value spectrum with the cut marked, spectral and Frobenius error and the storage count.
> Code: **eckart_young.py.** 128×128 synthetic photo; spectral error equals `s[k]`, Frobenius error equals the tail root, for k = 5, 20, 50.
> In the wild (Vision): **Image compression by low rank.** Demonstrates Eckart-Young; JPEG instead uses 8×8 block DCT (Wallace, 1992).
> In the wild (Recommenders): **Factorization of a big sparse table: the Netflix Prize and latent semantic analysis.** Koren, Bell and Volinsky (2009); Deerwester et al. (1990).
> Go deeper (advanced): **A3 Matrix norms and the spectral norm, "Measuring a matrix".**

#### The pseudo-inverse
- Hand example `A = [[1,1],[1,1]]`, `b = (3,1)`: the normal equations break, the minimum-norm answer is (1,1) and `A⁺ = [[.25,.25],[.25,.25]]`.
- Picture: undo U, divide by σᵢ, undo Vᵀ; squashed directions stay zero. `A⁺ = VΣ⁺Uᵀ`, `x̂ = Σ_{σᵢ>0} (uᵢᵀb/σᵢ) vᵢ`. Equals A⁻¹ when invertible and (AᵀA)⁻¹Aᵀ when tall with independent columns; minimum norm because x̂ has no null-space part.
- The catch: `A = diag(1, 0.001)` turns 0.001 of noise into a 100 percent error; dropping the direction gives a steady error instead (regularization; ridge `σ/(σ²+λ)`); lesson 17 condition number.
> Widget (built): **Noise in b, and the pseudo-inverse (noise slider, cutoff slider, sweep on noise).** A 4×4 system with σ = 3, 1, 0.1, 0.003; bars of `(uᵢᵀb)/σᵢ` against the true coefficient 1.
> Code: **pinv_vs_normal.py.** Rank-deficient 6×4: pinv, lstsq and normal equations (cond 4.2e16); then `rcond` 1e-15 against 1e-6 on a 1e-8 singular value.
> How this goes wrong: **pinv on noise-level singular values.** Symptom: enormous entries or wild changes in the fifth decimal. Cause: 1e-12 inverted to 1e12 (default rcond 1e-15). Fix: look at the singular values, set `rcond` explicitly.

#### Solving Ah = 0
- Homogeneous least squares: the unit `h` that `A` shrinks most; `h = 0` is useless and the scale of `H` is free.
- Running example (Shelf counting): homography from matched shelf-plane and photo points; two rows per pair, `A` is `2n × 9`, `σ₉` is the mismatch measure; DLT.
- Hand example `A = diag(2, 0.5)`: minimum 0.5 at `h = (0,1)`.
> Derivation: **Why the last right singular vector minimizes ‖Ah‖.** `‖Ah‖² = Σ σᵢ²cᵢ²` with `c = Vᵀh` and `Σcᵢ² = 1`, a weighted average of the σᵢ², minimal at `c = eₙ`.
- Central equation: `min ‖Ah‖ over ‖h‖ = 1 ⇒ h = vₙ`, leftover σₙ.
> Widget (built): **Find the best null vector (angle slider, noise slider, SVD-answer toggle, sweep on the angle).** 14 points near a line, `h` turned through half a circle, orange distances `Ah`, and the curve ‖Ah‖ against angle, bottoming at σ₂ and peaking at σ₁.
> Code: **dlt_homography.py.** DLT on 20 points; cond(A) 4.2e8 raw against 1.7e3 normalized; 100 trials on a clustered patch, median error 1.40 px raw against 0.26 px normalized.
> How this goes wrong: **Ah = 0 on raw pixel coordinates.** Fix: Hartley normalization (centroid at origin, mean distance √2), then undo it.
> In the wild (Vision): **The DLT homography.** Hartley and Zisserman ch. 4; the same trick for the fundamental matrix.
- Total least squares (h4): last right singular vector of `[A | b]`, `x̂ = −v₁:ₙ / v_{n+1}`. (Lesson 07 pointed here.)
- Kabsch (h4; the full treatment that lesson 03 links to): hand example with 4 points turned by 90°, `H = 2Rᵀ`; `R = V diag(1,1,d) Uᵀ`, `d = det(VUᵀ)`, `t = q̄ − Rp̄`; intuition via `tr(RH)`; check the last two singular values for degeneracy.
> Figure: **Kabsch on six points.** Source, noisy rotated copy, fitted copy.
> Code: **kabsch.py.** 50 points, rotation error 0.156°, det +1, mirrored target gives det −1 before the correction.
> In the wild (Robotics): **Kabsch inside ICP.** Besl and McKay (1992).
> Table: **One decomposition, four jobs.** Low-rank copy, least squares, null vector, Kabsch: what to take from the SVD and what the singular values say.
> Reading the paper: **Hartley, 1997.** "In Defense of the Eight-Point Algorithm", IEEE TPAMI 19(6). Read sections 2.2, 3 and 4, 5 (5.1); skip 2.3, 6 and most of 7; key figure Fig. 6 (condition number, about 10⁸ improvement), claim that the normalized linear method is almost as good as the iterative one and about 20 times faster.
> Further reading: (1) Hartley and Zisserman, *Multiple View Geometry in Computer Vision*, 2nd ed., 2004, chapter 4 (4.1 the DLT, 4.4 normalization). (2) Trefethen and Bau, *Numerical Linear Algebra*, 1997, Lecture 5, More on the SVD. (3) The `numpy.linalg.pinv` reference.

**Practical takeaway:** Never form `AᵀA` to solve a least-squares problem; call `lstsq` or `pinv` and look at the singular values first, setting `rcond` (about 1e-6) so noise is not inverted. For any "best unit null vector" problem, normalize the points and take the last row of `Vt`. For rigid alignment use Kabsch and check `det(R) = +1`.

**Check yourself**
1. A matrix has singular values 10, 3 and 0.001. You solve `Ax = b` and `b` has a little noise. Which direction of the solution is unreliable, and what do you do about it?
2. An image matrix has singular values that fall from 500 to 5 within the first 10 values and then slowly to 1. Is a rank-10 copy a good approximation, and what error does Eckart-Young promise?
3. You stack 12 noisy point correspondences into a matrix `A` and solve `Ah = 0` with the SVD. What does the smallest singular value tell you about your data, and why can you not just require `h = 0`?

**Glossary terms:** Low-rank approximation, Eckart-Young theorem, Pseudo-inverse, Truncated SVD, Regularization, Homogeneous least squares, Kabsch algorithm

### 13 PCA and low rank
`/course/13-pca-and-low-rank` · Part 3 · chips: PCA, explained variance, low-rank adapters
**Goal:** Find the directions of most variance in data, see why PCA is the SVD of centered data, and recognize low-rank structure from eigenfaces to LoRA.
**Time:** about 30 minutes
**Builds on:** 12B Using the SVD
**Related:** 11 Symmetric matrices
**Refresher:** (1) From 11: the covariance matrix is symmetric, its top eigenvector is the long axis of the data ellipse, and its eigenvalue is the variance along it. (2) From 12A: A = UΣVᵀ, and the right singular vectors of X are the eigenvectors of XᵀX. (3) From 12B: the first k rank-1 pieces are the best rank-k approximation (Eckart-Young), with error given by the dropped singular values.
**Used in the CV course:** (copy unchanged from the existing entry)
**Opening question:** A million points in 1000 dimensions often lie close to a flat sheet of only a few dimensions. How do you find that sheet, and how do you know how many dimensions it needs?

#### The direction of most variance
- Picture: tilted cloud, a line through the center, shadows; the spread peaks along the long axis. Hand example: four centered points, shadow variances 3.33, 5.33, 1.33; C = [[10,6],[6,10]]/3, eigenvalues 16/3 and 4/3. Quick refresher on variance, covariance and n - 1.
- Pythagoras: shadow plus leftover is fixed, so max variance = min squared distance.
- Central equation: max over unit u of uᵀCu = λ₁.
> Derivation: **Maximum variance is the top eigenvector** (shadow variance is uᵀCu, weighted average of eigenvalues).
> Widget (built): **A line through a cloud (spin the line / snap to PC1).** Sliders for long spread, short spread, tilt, line angle; shadows, PC axes, variance-vs-angle curve; readout of λ₁, λ₂, variance kept, shadow + leftover.
> Code: **spin_line.py.** Sweeps the angle, compares the best line with the top eigenvector of np.cov.
> Running example: fall detection, body axis of 7 keypoints (λ₁ = 15.8, λ₂ = 1.4, 92 percent; the angle swings 90° to 0° when the person lies down).
> Go deeper (advanced): **A4 Randomized SVD and sketching, "Find the range, then factor".** The advanced lesson on randomized SVD (A4) shows how to get the top components of a matrix too big for a full SVD by finding its range with random probes first.

#### PCA is the SVD of centered data
- X is n × d, samples in rows, columns centered. C = XᵀX/(n-1); X = UΣVᵀ gives λᵢ = σᵢ²/(n-1), scores XV = UΣ. Hand example on the same four points (σ = 4, 2).
- Why SVD beats eigh(C): condition number squared; sklearn's covariance_eigh solver; sign ambiguity.
> Derivation: **PCA from the SVD in one line.**
> Code: **pca_three_routes.py.** eigh(np.cov), SVD of centered data and sklearn PCA(svd_solver="full") agree; transform = UΣ; plus plane fit (normal = smallest right singular vector).
> Running example: food portion, plate plane from the smallest singular vector.
> In the wild: **Surface normals from a point cloud** (Open3D estimate_normals, covariance analysis).
> How this goes wrong: **Forgetting to center before PCA.**
> Go deeper (advanced): **A2 Why the spectral theorem and the SVD are true, "Eckart-Young: why truncation is optimal".** The advanced lesson (A2) proves Eckart-Young, which is exactly why the variance you drop equals the error you incur.

#### How many components to keep
- Scree plot, EVR_k = Σ_{i≤k} σᵢ² / Σ σᵢ², error = 1 - EVR_k. Hand example: EVR₁ = 80 percent. Units (meters vs grams), standardizing, whitening, cross-validate on the task.
> Widget (built): **How many components to keep (data: smooth scene / scene plus noise / pure noise; centering toggle).** Scree bars with cumulative line, original, rank-k and error images, storage count.
> Code: **digits_rank.py.** Components for 80/90/95 percent on load_digits, train-only fit, held-out error near 1 - EVR.
> How this goes wrong: **PCA fitted on the test set.**

#### Low rank is everywhere: from eigenfaces to LoRA
- Flat spectrum = no structure; collapse = structure. Hand example: rank-1 outer product (1,2)ᵀ(3,1,2); tiny LoRA update W + BA. W' = W + (α/r)BA, B zero at start, merge for inference, shapes (out, r), (r, in). 4096/8 gives 65,536 vs 16.8 million.
> Figure: **Full update versus low-rank update** (LoraFig).
> Code: **lora_spectra.py.** Spectra of Gaussian, exp kernel, smooth+noise; LoRALinear module: counts, unchanged output at init, merge difference, update rank.
> In the wild: **LoRA fine-tuning**, **Eigenfaces**, **Compressing embeddings before a vector index** (FAISS "PCA80,Flat").
> Reading the paper: **Hu et al., LoRA (arXiv 2106.09685, ICLR 2022).** Read abstract, Intro/Figure 1, 4.1, 4.2, 7.2, 7.3; skip 5.x tables, 3, 6, appendices.

#### Where PCA misleads
- Variance is not usefulness; nonlinear structure; outliers; mixed units; near-equal eigenvalues and sign.
> Widget (built): **The wrong axis (project on PC1/PC2, outlier distance, class gap).** PC1 gives about 60 percent accuracy, PC2 about 98 percent; an outlier at 6 rotates PC1 from 11° to 45°.
> Table: **When PCA fails** (low-variance signal, curved structure, outliers, mixed units, near-equal eigenvalues).
> Further reading: Shlens, "A Tutorial on Principal Component Analysis" (arXiv 1404.1100, 2014); Strang, Introduction to Linear Algebra 5th ed., section 7.3.
**Takeaway:** Standardize unless units match, center on the training mean, use SVD or PCA(svd_solver="full"), pick k from cumulative variance and confirm on the task with PCA fitted inside the training fold; try LoRA with r of 4 to 16 before full fine-tuning.
**Questions:** (1) meters vs milligrams, which dominates; (2) 500 × 10,000 matrix: at most 499 components, why SVD; (3) rank 4 LoRA fails and rank 64 works.
**Glossary:** principal-component-analysis, principal-component, pca-scores, explained-variance, scree-plot, lora, eigenfaces (links also to whitening and covariance terms owned by lesson 11).

## Part 4: Calculus meets linear algebra

### 14 The derivative is a linear map
`/course/14-derivative-is-linear` · Part 4 · chips: Jacobian, gradient, chain rule
**Goal:** See the derivative as the linear map that best matches a function near a point, keep gradients and Jacobians apart, and read the chain rule as matrix multiplication.
**Time:** about 25 minutes
**Builds on:** 02 A matrix is a function, 03 The determinant
**Related:** 06 Dot products and projection
**Refresher:** (1) From lesson 02: columns are where basis vectors land, AB applies B first, R³→R² is 2×3. (2) From lesson 03: the determinant is the signed area factor. (3) Calculus you know: gradients point uphill, the chain rule multiplies slopes; this lesson makes both exact with matrices.
**Used in the CV course:** 03.2 Stereo, SfM and SLAM (the Jacobian of projection feeds bundle adjustment), 04.1 Convolutional networks (backprop is the chain rule of Jacobians); advanced track, listed only when advanced mode is on: 07A Optical flow, 08A Differentiable rendering, 10A Diffusion and flow matching
**Opening question:** Your network is wildly nonlinear, yet backprop and Newton's method treat it as a single matrix at every step. Which matrix is it, and why is that allowed?

#### Zoom in until it looks linear
- Quick refresher: partial derivative. Worked by hand: f(x,y) = (x²+y, x+y²) at (1,1): four partials, J = [[2,1],[1,2]], step (0.1,-0.1) true (2.11,1.91) vs linear (2.1,1.9), halved step quarters the error. Kink never straightens; autograd slope 0 at 0.
- Central equation: `f(p + δ) ≈ f(p) + J(p) δ`
> Widget (built): **Zoom until linear (modes: smooth map, kinked map).** Point sliders, window half-width s (Play/Step zoom in), magnified warped grid vs the parallelogram of J, live J, det J, gap and linear-model error.
> Code: **build_jacobian_fd.py.** FD J, autograd, error falls 100x per decade, FD step table.
> How this goes wrong: **A finite-difference step that is too small.** Round-off at 1e-12 and 1e-15.
#### Gradient versus Jacobian
- Shapes (m×n, rows outputs); gradient = Jᵀ for scalar f; steepest ascent via dot product; ½‖x‖² example.
> Table: **Shapes at a glance.** Gradient, scalar Jacobian, vector Jacobian, weight gradient across math, PyTorch, NumPy.
> Running example: **Fall detection keypoint projection.** J = [[200,0,-25],[0,200,-10]] at (0.5,0.2,4), Z column drops 4x at Z=8.
> Code: **jacobian_shapes.py.** Shapes (2,3), (3,), (2,3), FD check.
> How this goes wrong: **A Jacobian with the wrong shape, or transposed.**
#### The chain rule is matrix multiplication
- g(u,v) = (uv, u+v²) after f at (1,1): J_g J_f = [[6,6],[6,9]], checked by direct differentiation. Results: longer chains, VJP/transpose pull-back.
- Central equation: `J_{g∘f}(x) = J_g(f(x)) J_f(x)`
> Figure: **Two zooms in a row.** Unit square to area 3 to area 18.
> Derivation: **The chain rule as a product of zooms.**
> Code: **chain_of_jacobians.py.** Composite equals product exactly in float64; backward chain.
#### The Jacobian determinant
- det J = 4xy − 1 for the worked map (zero at (0.5,0.5)); polar det J = r by hand; Quick refresher: density; change of variables.
> Figure: **Same cell at two radii.** Equal in (r,θ), 2.3x area in (x,y).
> In the wild (Generative models): **Normalizing flows and the Jacobian determinant** (Real NVP eq 2, Sec 3.2-3.3).
#### Linearizing a model
- Newton for systems; two-link arm J by hand at (30°, 60°) = [[-1.3,-0.8],[0.866,0]], det 0.693; singular at θ2 = 0; damping σ/(σ²+λ²).
> Widget (built): **Two-link arm (start bend, damping, target handle).** One Jacobian step per frame, velocity ellipse, singular values, step size.
> Code: **determinant_and_ik.py.** Polar area check, arm IK plain vs damped (first plain step 53 rad).
> How this goes wrong: **A plain inverse or pseudo-inverse near a singular pose.**
> In the wild (Robotics): **Inverse kinematics with the Jacobian** (Buss survey). In the wild (Training): **Backprop as a product of Jacobians.**
> Further reading: Parr and Howard 2018; 3Blue1Brown chain rule lesson; Buss IK survey.
**Practical takeaway:** Write the shape of J first and assert it, check against float64 finite differences, take small or damped steps and watch the smallest singular value.
**Check yourself**
1. J = [[2,0],[0,0.5]]: rectangle, area factor 1, zero det means collapsed grid.
2. R⁵→R³: J is 3×5, output gradient 5×1, loss gradient J_fᵀ∇g is 5×1.
3. Error drops 4x per halving: curvature term; at a ReLU kink error only halves.
**Glossary terms:** Derivative as a linear map, Jacobian, Linearization, Partial derivative, Finite difference, Gradient, Chain rule, Jacobian determinant, Inverse kinematics

### 15A Gradients with respect to matrices
`/course/15a-matrix-gradients` · Part 4 · chips: matrix gradient, shapes, gradcheck
**Goal:** Take the derivative of a scalar loss with respect to a weight matrix, keep every shape and transpose straight, and check a gradient numerically.
**Time:** about 20 minutes
**Builds on:** 14 The derivative is a linear map
**Refresher:** (1) From lesson 14: for a map from Rⁿ to Rᵐ the Jacobian is m×n, the gradient of a scalar is a column of length n, and the chain rule multiplies Jacobians. (2) From lesson 02: a matrix product needs matching inner sizes, (a×b)(b×c) gives a×c. That check is the main tool of this lesson.
**Used in the CV course:** 04.1 Convolutional networks (every weight gradient in the course has these shapes); advanced track, listed only when advanced mode is on: 10A Diffusion and flow matching
**Opening question:** Your loss is one number and your layer has a million weights. What does the derivative of a number with respect to a whole matrix look like, and how do you know you got its shape and transposes right?

#### Derivatives with respect to a matrix
- Picture: a weight matrix W is a grid of dials and the loss `L` is a number. Nudge one entry `Wᵢⱼ` and see how `L` moves. The grid of all those slopes has the shape of W and is the matrix gradient `∂ L / ∂ W`. No flattening is needed.
- Hand case: W = [[2, 1], [0, 3]], x = (1, 2), target t = (3, 8), `L = ½‖y − t‖²`. Then y = (4, 6), the upstream gradient `g = ∂ L/∂ y = y − t = (1, −2)`, and each entry is `gᵢ xⱼ`: 1, 2, −2, −4. A real nudge of W₁₂ by 0.01 gives slope 2.02 (one-sided).
- **Predict first:** W₁₂ only feeds y₁ and multiplies x₂, so its slope is g₁ x₂.
- Quick refresher: the outer product `g xᵀ` has entry (i, j) = `gᵢ xⱼ`, rank 1, and is not the inner product `xᵀ g`.
- Result and intuition: one example gives a rank-1 weight gradient; a batch of B gives rank at most B and at most min(m, n). Batch of two stored examples: [[1, 2], [−2, −4]] + [[1.5, −0.5], [3, −1]] = [[2.5, 1.5], [1, −5]], determinant −14, rank 2. For the 3×512 food head with batch 32 the rank is at most 3.
- Central equation: `(∂ L)/(∂ W) = (∂ L)/(∂ y) xᵀ`
> Derivation: **The gradient of a linear layer is an outer product.** Write `yₖ = Σⱼ Wₖⱼ xⱼ`, so `∂ yₖ/∂ Wᵢⱼ = xⱼ` when k = i and 0 otherwise. The chain rule then leaves one term, `∂ L/∂ Wᵢⱼ = gᵢ xⱼ`: a column times a row. Insight: each weight sees one output and one input.
> Widget (built): **Weight gradient explorer (modes: one example, batch).** Sliders for x₁, x₂, g₁, g₂ on the fixed W above, a select for the entry to nudge and a nudge size h. The 2×2 gradient grid is colored by sign and size, with the central and one-sided finite differences and the rank in the readout. Step sweeps x₁. Batch mode adds the four stored examples (Step sweeps B from 1 to 4), shows their sum and thumbnails of each rank-1 grid.
> Code: **hand_2x2.py.** The hand case in NumPy: g xᵀ, central differences of each entry (max gap 7e-13) and autograd's W.grad, with the input gradient Wᵀg = (2, −5).

#### Shape bookkeeping
- Rule: the gradient of a scalar loss with respect to any object has the shape of that object. Then place transposes so the matrix shapes multiply; if they do not, the formula is wrong.
- **Predict first:** for y = Wx with W m×n, `∂ L/∂ x` has length n and only `Wᵀ g` fits. Hand check: ∂L/∂x₁ = 1·2 + (−2)·0 = 2, ∂L/∂x₂ = 1·1 + (−2)·3 = −5, which is Wᵀg = (2, −5). The backward pass uses the transpose of the forward map (lesson 05B). A bias gets g unchanged.
- Result and intuition: one example `∂L/∂W = g xᵀ`, `∂L/∂x = Wᵀ g`, `∂L/∂b = g`, all from the same g (a vector-Jacobian product, lesson 14).
- PyTorch's batched form. `nn.Linear` stores W of shape (out, in) and computes `Y = X @ W.T + b` on row-batched X (B, in). With G = dL/dY of shape (B, out): `W.grad = G.T @ X` (out, in), `X.grad = G @ W` (B, in), `b.grad = G.sum(0)` (out,). `G.T @ X` is the sum of the per-example outer products. A mean loss puts 1/B in each row of G.
- Quick refresher: `torch.einsum("bo,bi->oi", G, X)` equals `G.T @ X`; letters missing from the output are summed.
- Central equation: `(∂ L)/(∂ W) = Gᵀ X, (∂ L)/(∂ X) = G W, G = (∂ L)/(∂ Y)`
> Widget (built): **Shape checker.** Sliders for batch, in and out, and a select per gradient (W.grad, X.grad, b.grad) among the right and the plausible wrong formulas. Blocks for G, X and W are drawn in proportion, and the readout gives each result's shape with a verdict: ok, error, wrong shape or SILENT BUG (passes the shape check but is wrong, as when in = out). Step sweeps out from 2 to 8.
> Table: **Linear layer shapes.** Rows: forward output, gradient of W, gradient of the input, gradient of the bias. Columns: column math for one example and row-batched PyTorch, each with its shape.
> Running example: **Food portion: the regression head.** A 512-feature to 3-output linear layer with batch 32: X (32, 512), W (3, 512), G (32, 3), W.grad (3, 512), X.grad (32, 512), b.grad (3,).
> Code: **batch_shapes.py.** On a layer with distinct sizes (B = 5, in = 7, out = 3) all three formulas and the einsum match autograd. `X.T @ G` gives (7, 3) with no error, `G.T @ X.T` raises a shape error, and a square layer gives the same shape with different values. Rank of W.grad 3, of one example 1.
> How this goes wrong: **A weight gradient that is transposed but still trains.** Symptom: a hand-written backward passes every shape check on a square layer and the loss still decreases a little, then training stalls or drifts; a non-square layer raises a shape error. Cause: `X.T @ G` (in, out) was used instead of `G.T @ X` (out, in), and both shapes exist when in equals out. Fix: test on a non-square layer such as (batch 5, in 7, out 3) and assert `W.grad.shape == W.shape`.
> Go deeper (advanced): **Kronecker products and vec, "The vec trick".** The advanced lesson flattens a matrix into a long vector and shows the same gradient as one Kronecker product, which is the form used when you need curvature of a layer.

#### Checking gradients numerically
- Picture: the gradient predicts how the loss changes along any direction, so move a little and measure. Hand case f(a) = a³ at 1 with h = 0.1: one-sided slope 3.31 (error 0.31), central slope 3.01 (error 0.01). Central differences have error shrinking like `h²`, one-sided like `h`.
- **Predict first:** compare `⟨∇L, V⟩` (sum of entrywise products) with the central difference along a random direction V. One random direction tests every entry at once, because it is a dot product with the whole gradient.
- Recipe: relative error `|a − b| / max(|a|, |b|)`. The error is a valley: truncation on the large-h side, rounding noise divided by 2h on the small-h side (lesson 17). In float64 the central error reaches about 1e-10 near h = 1e-5 to 1e-6; in float32 the best is about 1e-5 to 1e-4 and the check is noise below h = 1e-5. A 1% bug leaves a floor near 1e-2. Kinks (ReLU, abs) and dropout fail for good reasons.
> Widget (built): **Gradient check lab.** A 3×4 tanh layer with a random direction. Sliders and toggles for log₁₀ h (Step sweeps 1e-10 to 1), float32 emulation by rounding every operation, and a planted 1% gradient bug. Draws the relative error of the central and one-sided differences against h on a log scale, with the analytic and estimated slopes and a verdict in the readout.
> Code: **step_size.py.** Table of relative error for central float64, one-sided float64 and central float32 at h from 1e-1 to 1e-10 on the same 3×4 case.
> Code: **gradcheck_custom.py.** A custom `autograd.Function` for y = x @ W.T with a hand-written backward passes `torch.autograd.gradcheck` in float64. The transposed-weight bug fails with a shape error on (5, 7, 3) and with a Jacobian mismatch on the square (5, 4, 4).
> In the wild (Deep learning): **gradcheck for a custom autograd.Function.** The PyTorch notes on extending autograd recommend `torch.autograd.gradcheck` for a custom Function. Its defaults (eps 1e-6, atol 1e-5, rtol 1e-3) are designed for double precision and will likely fail for lower precision.
> How this goes wrong: **A gradient check that fails for the wrong reason.** Symptom: a mismatch of about 1e-3 on a correct backward, or a wrong one passes because the step is far too small. Cause: float32 with a step like 1e-6 lets rounding noise swamp the difference; a step of 1e-1 leaves a large truncation error. Fix: run in float64, use a step near 1e-5 to 1e-6, compare relative error; if float64 passes and float32 fails the backward is right.

> Further reading: (1) The Matrix Calculus You Need For Deep Learning, Terence Parr and Jeremy Howard, 2018 (arXiv 1802.01528). Jacobians and the chain rule from scratch with explicit shapes. (2) PyTorch documentation, torch.autograd.gradcheck. The meaning of eps, atol and rtol and why double precision is expected. (3) PyTorch notes, Extending PyTorch. How to write a custom Function with a hand-coded backward and check it.

**Practical takeaway:** Write the shape of every gradient next to its formula, and test hand-written backward code on a layer with distinct sizes (for example batch 5, in 7, out 3), asserting `W.grad.shape == W.shape`. Then run `gradcheck` in float64 with a step near 1e-6, and never read a float32 gradient check as evidence either way.

**Check yourself**
1. A linear layer maps 512 inputs to 128 outputs, and the loss is a scalar. Give the shapes of the weight gradient and of the input gradient, and say which of them is built from the transpose of W. (Answer: both are as the object they differentiate, 128×512 and length 512; the input gradient is Wᵀg.)
2. For a single example, why must the weight gradient of a linear layer have rank 1, and what happens to its rank when you average over a batch of 32? (Answer: it is g xᵀ, every row a multiple of xᵀ; a batch gives a sum of 32 rank-1 matrices, so rank at most 32 and at most min(out, in); the 1/32 does not change it.)
3. Your backprop gradient and a finite-difference gradient agree to 1e-2 but not 1e-8. List two different causes, one from the finite differences and one from the function, and say how you would tell them apart. (Answer: step too large or float32 noise versus a 1% bug or a kink; sweep h in float64: an error that moves with h is the differences, a flat floor near 1e-2 is the gradient.)

**Glossary terms:** Matrix gradient, Upstream gradient, Outer product, Shape rule, Gradient check, Central difference

### 15B Backprop
`/course/15b-backprop` · Part 4 · chips: VJP, JVP, reverse mode
**Goal:** See why backprop is a chain of vector-Jacobian products run in reverse, why that costs about one extra pass, and what it costs in memory.
**Time:** about 25 minutes
**Builds on:** 15A Gradients with respect to matrices
**Related:** D3 A neural network as linear maps
**Refresher:** (1) From lesson 15A: the gradient has the shape of the thing it differentiates, and a linear layer sends the gradient back through the transpose of W. (2) From lesson 14: the chain rule is a product of Jacobians, and its shapes tell you which product makes sense.
**Used in the CV course:** 04.1 Convolutional networks (training every network in the course), 10 Generative vision and world models (training diffusion models and fine-tuning with LoRA); advanced track, listed only when advanced mode is on: 10A Diffusion and flow matching
**Opening question:** How does PyTorch get a million partial derivatives for about the price of one extra forward pass, and what does it pay in exchange?

#### JVPs and VJPs
- Worked by hand, the tiny network (2 inputs, 2 hidden ReLU units, 1 output): x=(1,2), W1=[[1,1],[1,-1]], b1=(-1,0), W2=[0.5,-1], b2=0.5, t=1. Forward: z=(2,-1), h=(2,0), y=1.5, L=0.125. Jacobians with shapes: dL/dy 1x1, dy/dh 1x2, dh/dz diag(1,0) 2x2, dz/dx 2x2. Multiply from the loss end so every partial result is a row: (0.5) -> (0.25,-0.5) -> (0.25,0) -> (0.25,0.25). Checked by nudging x1 by 0.01. Weight gradients dW2=(1,0), dW1=[[0.25,0.5],[0,0]].
- Picture: through a computation graph, a forward arrow pushes a small input wiggle along to the output; a backward arrow pulls a small output sensitivity back to the inputs.
- JVP `Jv` (input direction, answers "how does the output move?") and VJP `uᵀJ = (Jᵀu)ᵀ` (output weights, answers "how does a weighted sum of outputs change per input?"). Linear layer: JVP `Wv`, VJP `Wᵀu`. ReLU: both an elementwise 0/1 mask. Neither forms J. The JVP on the tiny net along e1 also gives 0.25.
- Result: each costs about one pass. A full J takes n JVPs (columns) or m VJPs (rows), the column versus row reading of lesson 02.
> Figure: **The tiny network as a graph.** Five boxes x, z, h, y, L with forward values above and backward gradients below, one arrow per operation.
> Code: **jvp_vjp.py.** torch.func.jvp and torch.func.vjp on a map R^3 to R^2, rebuild the 2x3 Jacobian from 3 JVPs and from 2 VJPs, compare with torch.autograd.functional.jacobian.

#### Forward mode versus reverse mode
- Picture: `J = Jₖ ⋯ J₂ J₁` multiplied from the right (forward mode) or from the left (reverse mode). Same answer, different cost.
- **Predict first:** from the left with a row vector every partial product is a row; from the right every partial product is a full matrix.
- Cost rule: forward mode gives one column per sweep, reverse mode one row. Scalar loss means m=1, so one backward sweep returns the whole gradient, at a small constant factor of the forward cost (Baydin et al., section 5).
- Price of reverse mode: memory for the forward activations (Rumelhart et al. Fig. 5 caption says the same). Checkpointing stores about sqrt(k) of k layers, recomputes the rest, costs about one extra forward pass. Corrected from the old outline: jacfwd suits tall Jacobians, jacrev wide ones.
> Figure: **Two orders of the product.** Shapes of the three partial products from the left (1xw, 1xw, 1xn) and from the right (wxn, wxn, 1xn).
> Derivation: **Why the order of the product matters.** Four Jacobians, n inputs, width w, one output: forward 2w²n + wn, reverse 2w² + wn; with n=1000, w=100 that is 20,100,000 against 120,000.
> Table: **Forward versus reverse mode.** One sweep gives, sweeps for the full Jacobian, memory, wins when.
> Widget (built): **Forward versus reverse cost counter (modes: checkpoint off/on).** Sliders for outputs m and inputs n (powers of 10), layer width w and layers k; log-scale bars for multiply-adds and numbers stored in both modes; Step sweeps m from 1 to 10 million to find the crossover; a toggle shows checkpointing lowering memory and raising arithmetic.
> Code: **count_madds.py.** Four Jacobians, 1000 inputs, 1 output, both orders, multiply-add counts (20,100,000 vs 120,000), same result.
> In the wild (Deep learning): **PyTorch autograd and JAX.** Autograd records the graph during the forward pass and walks it in reverse; jax.grad is a VJP with output weight 1; both libraries expose jvp, vjp, jacfwd, jacrev.
> In the wild (Training): **Gradient checkpointing.** torch.utils.checkpoint trades compute for memory; Chen et al. 2016 give O(sqrt(n)) memory for about one extra forward pass.
> How this goes wrong: **jacfwd on a scalar loss.** Symptom: minutes or out of memory where .backward() takes milliseconds. Cause: forward mode runs one sweep per input. Fix: jacrev or .backward() for wide Jacobians.

#### Backprop through a two-layer network
- Setup with sizes: `z = W₁x + b₁` (W1 is p×n), `h = ReLU(z)`, `y = W₂h + b₂` (W2 is m×p), `L = ½‖y-t‖²`. The forward pass stores x, z, h, y.
- Backward, one VJP per node: `g_y = y - t`; `∂L/∂W₂ = g_y hᵀ`; `g_h = W₂ᵀ g_y`; `g_z = g_h ⊙ 1[z > 0]`; `∂L/∂W₁ = g_z xᵀ`; `g_x = W₁ᵀ g_z`. Biases get g unchanged.
- **Predict first:** the ReLU Jacobian is diagonal with 0/1 entries, so its VJP is a mask; a unit with z_i < 0 passes nothing back (dead ReLU). Its incoming and outgoing weights get zero gradient.
> Derivation: **The backward pass of a two-layer net.** One VJP per node from the loss; outer product for weights, transpose for the signal passed back, mask for ReLU. Checked against the hand numbers.
> Widget (built): **Backprop stepper (modes: bias preset).** The tiny network as rows x, z, h, y, L with forward values and backward gradients filling in over 8 steps (4 forward, 4 backward); each step shows the rule and shapes. Sliders for x1, x2 and target, and a select that makes unit 2 dead, both active or both dead.
> Code: **backprop_by_hand.py.** Forward and backward in NumPy float64, same net in PyTorch double, largest gradient difference 0.0; forward mode with two JVPs gives the same g_x as one reverse sweep.
> Running example: **Fall detection: one loss, millions of weights.** One backward sweep returns every weight gradient but needs stored activations of every frame; with an illustrative 50M activations per frame, a 32-frame float32 clip holds 6.4 GB, so clip length is memory-bound.
> How this goes wrong: **Gradients that explode or vanish through many layers.** Symptom: NaN loss or first layers not training. Cause: product of one Jacobian per layer. Fix: print per-layer gradient norms, He init, normalization, residuals, clip the global norm.
> Code: **gradient_norms.py.** 30-layer ReLU stack, gains 0.7, 1.0, 1.4: gradient norm at layer 1 versus layer 30 changes by about 1/4000, 10x, 130,000x.
> Reading the paper: **Rumelhart, Hinton and Williams, Nature 323, 1986.** Read: "The simplest form of the learning procedure" (eqs 1, 2) and "The aim is to find a set of weights" to eq (7); eqs (8), (9). Skip: Figs 1 to 4 captions, Fig. 5 except the storage sentence. Notation: x_j is z, y_j is h, w_ji is W_ji, d is t, E is L, ∂E/∂x_j is g_z. Key figure: eqs (4) to (7). Claims: hidden units learn useful features (symmetry in 1,425 sweeps, family trees with 100 of 104 triples, 4 held out); local minima rarely a problem in practice (stated from experience).

> Further reading: (1) Baydin, Pearlmutter, Radul and Siskind, Automatic differentiation in machine learning: a survey, JMLR 2018. Worked forward and reverse traces and the small-constant-factor cost. (2) Karpathy, The spelled-out intro to neural networks and backpropagation: building micrograd. 2h25m video building a tiny autograd engine. (3) Chen, Xu, Zhang and Guestrin, Training deep nets with sublinear memory cost, 2016. The checkpointing paper.
> Practical takeaway: call loss.backward() once per step; budget memory for stored activations and reach for torch.utils.checkpoint before shrinking the batch; jacrev for wide Jacobians, jacfwd for tall; print per-layer gradient norms on the first batch.
> Questions: (1) Ten million parameters, one scalar loss: why one backward sweep versus ten million forward sweeps, via shapes of the Jacobian product. (2) A ReLU unit negative for every example: gradients of its incoming weights, and what a dead unit means. (3) One way to cut reverse-mode memory and its price.
> Glossary terms: Computational graph, Jacobian-vector product, Vector-Jacobian product, Forward mode, Reverse mode, Dead ReLU, Gradient checkpointing

### 16A Curvature and Newton's method
`/course/16a-curvature-and-newton` · Part 4 · chips: Hessian, zig-zag, Newton
**Goal:** Read the Hessian as local curvature, see why gradient descent zig-zags in narrow valleys, and see how Newton's method fixes it.
**Time:** about 25 minutes
**Builds on:** 11 Symmetric matrices, 14 The derivative is a linear map
**Related:** 15B Backprop
**Refresher:** (1) From lesson 11: a symmetric matrix has real eigenvalues and orthogonal eigenvectors, and the signs of its eigenvalues say whether its quadratic form is a bowl, a saddle or a ridge. (2) From lesson 14: the gradient is the slope, and the Jacobian of the gradient is a square matrix of second derivatives.
**Used in the CV course:** none (the cv outline does not rely on it directly)
**Opening question:** Gradient descent crawls down a long narrow valley, yet Newton's method crosses it in one step. What does Newton know that the gradient does not?

#### Curvature: the Hessian
- Picture: slope says which way is downhill, curvature says how far. In 1D, slope over curvature is the distance to the bottom of a bowl. In `n` dimensions the Hessian `H` is the `n × n` Jacobian of the gradient, symmetric.
- Hand example: `f = 2.5x² + 3xy + 2.5y²`, gradient `(5x+3y, 3x+5y)`, `H = [[5,3],[3,5]]`, eigenvalues 8 and 2 with eigenvectors `(1,1)/√2` and `(1,-1)/√2`; along them `f = 4t²` and `t²`.
- **Predict first / Result:** for `f = ½ xᵀAx` the Hessian is `A`, so the lesson 11 explorer is a picture of a Hessian. Table of eigenvalue signs: bowl, saddle, flat direction.
- Taylor to second order, the second-order model, exact for quadratics and local otherwise.
- Central equation: `f(p + δ) ≈ f(p) + ∇fᵀ δ + ½ δᵀ H δ`
> Widget (built): **Local bowl explorer (draggable point, Step slides it along a line; slice direction: flattest, steepest, custom angle).** Contours of a double-well function, contours of its second-order model, Hessian eigen-lines, green cross at the model's bottom when H is positive definite, and a 1D slice showing the function, tangent line and parabola.
> Code: **hessian_of_quadratic.py.** torch.autograd.functional.hessian on the quadratic, equals A, np.linalg.eigh, and Hessian eigenvalues of a double well at a bowl point and a saddle point.
> Go deeper (advanced): **Kronecker products and vec, "Kronecker-factored curvature: K-FAC and Shampoo".** (kept)

#### Why gradient descent zig-zags
- Hand example: from p = (2,0), gradient (10,6), step 0.2 gives (0,-1.2), f from 10 to 3.6. In the eigenbasis the factors are `1 - 0.2·8 = -0.6` and `1 - 0.2·2 = 0.6`: overshoot across, creep along. `η < 2/λmax` is the limit; `η = 0.25` bounces forever.
- Result: best fixed step `2/(λmin+λmax)`, contraction `(κ-1)/(κ+1)`, steps grow in proportion to κ. Condition number returns in lesson 17.
- Preconditioning: Adam, standardization, Newton rescale directions.
> Widget (built): **Optimizer race (modes: both, gradient descent, Newton; gradient step: best, cautious, near the limit; κ slider; draggable start).** A tilted valley with eigenvalues 1 and κ; Step advances iterations; readout shows distances, f, contraction factor and steps to cut the error 1000 times.
> Code: **steps_vs_condition.py.** Iterations to 1e-6 for kappa 1, 10, 100, 1000: 1, 69, 691, 6908, equal to the prediction.
> Running example: **Food portion, two parameters on different scales.** Toy curvatures 10^4 (plate scale) and 1 (depth in mm): κ = 10^4, about 69,000 iterations. Depth in units of 100 mm gives κ = 1 and one step.
> How this goes wrong: **One learning rate for parameters on different scales.** Loss falls fast then crawls; cause a large condition number; fix standardize and rescale, or use an adaptive method.
> In the wild (Training): **Adam as a cheap diagonal preconditioner.** (kept, verified against the Adam abstract and update rule)

#### Newton's method
- Hand example: solve `[[5,3],[3,5]] δ = (-10,-6)`, `δ = (-2,0)`, lands on the minimum. In the eigenbasis Newton divides each gradient component by its curvature.
- Central equation: `H δ = -∇f`
- Cost: `n²` entries, `n³` solve, 50 million parameters means 2.5e15 entries, about 10 PB in float32. Quasi-Newton (L-BFGS). Solve, never invert (lesson 17). Quadratic convergence near a minimum.
- Failure: indefinite H sends Newton to the saddle.
> Figure: **Hand-worked step.** Level sets of the example with p, the gradient step and the Newton step.
> Derivation: **Newton's step from the bowl.** Gradient of the second-order model, set to zero, `H δ = -g`.
> Widget (built): **Newton on a double well (start: three presets or a dragged point; method: pure Newton, gradient descent).** Step shows iterates, flags indefinite Hessians and uphill steps in magenta.
> Code: **newton_vs_gd.py.** Newton one step on an ill-conditioned quadratic; logistic regression by Newton with np.linalg.solve (loss and gradient norm per iteration); IRLS weighted least-squares step equals the Newton step.
> Code: **saddle_trap.py.** Newton from (0.3, 0.5) on the double well lands on the saddle with uphill steps.
> In the wild (Training): **Newton and IRLS in logistic regression.** statsmodels Logit defaults to Newton-Raphson, GLM to IRLS, scikit-learn has newton-cholesky.
> How this goes wrong: **Newton stepping uphill at a saddle.** (kept) Check eigvalsh(H), the sign of g·δ, add damping or a line search.
> Go deeper (advanced): **Iterative solvers, "Conjugate gradient".** (kept)

> Further reading: (1) Convex Optimization, Boyd and Vandenberghe, 2004, chapter 9. (2) Why Momentum Really Works, Gabriel Goh, Distill, 2017.

**Practical takeaway:** Fix conditioning first (standardize, comparable units, Adam or a preconditioner); use Newton or L-BFGS when the parameter count is small enough to afford curvature; check the sign of g·δ for any Newton-type step.

**Check yourself**
1. On f = 0.5 (x² + 100 y²), what is the Hessian, the largest stable fixed step, and the flat direction's contraction factor at that step?
2. Newton on an exact quadratic finishes in one step. Why, and what goes wrong when the Hessian is indefinite?
3. A model with 50 million parameters: two reasons plain Newton is out of reach, and one cheaper way to use curvature.

**Glossary terms:** Hessian, Second-order model, Saddle point, Gradient descent, Preconditioning, Newton's method, Quasi-Newton method

### 16B Gauss-Newton and Levenberg-Marquardt
`/course/16b-gauss-newton-and-lm` · Part 4 · chips: residuals, Gauss-Newton, damping
**Goal:** Turn a nonlinear least-squares fit into a sequence of linear ones with Gauss-Newton, and add damping with Levenberg-Marquardt so the steps stay safe.
**Time:** about 25 minutes
**Builds on:** 07 Least squares, 16A Curvature and Newton's method
**Related:** D1 The camera matrix
**Refresher:** (1) From lesson 07: least squares minimizes the sum of squared residuals, and its answer solves the normal equations AᵀA x = Aᵀb. (2) From lesson 14: near a point a function is its value plus the Jacobian times the step, and an m×n Jacobian maps n parameter changes to m output changes. (3) From lesson 16A: Newton solves H δ = -∇f, and a tiny or negative Hessian eigenvalue makes that step unsafe.
**Used in the CV course:** 01.2 Calibration, color and back-projection (refining K and distortion by nonlinear least squares in calibration), 03.2 Stereo, SfM and SLAM (bundle adjustment with Levenberg-Marquardt)
**Opening question:** Fitting a curve or a camera pose is a least-squares problem, but the model is not linear in its parameters. Can you still use lesson 07's machinery, and what keeps it from blowing up?

#### Nonlinear least squares
- Setup: a residual vector `r(x) ∈ ℝ^m` (data minus model) and cost `½‖r(x)‖²`. Lesson 07 is the linear case `r = b - Ax`: a perfect bowl, one solve. With a nonlinear model the bowl bends, so rebuild a bowl at each step.
- Worked by hand: one parameter, two measurements, model `e^{bt}`, data (1, 2) and (2, 5), start b = 0.5: r = (0.3513, 2.2817), f = 2.665.
- **Predict first:** replacing r by its linearization turns the cost into a true quadratic bowl, but its bottom is not the bottom of the real cost, so the method repeats.
> Table: **Sizes of r and J** for a line fit, the exponential fit (8×2), a homography (2N×8), the plate pose (80×2) and bundle adjustment.
> Running example: **Shelf counting: refining a homography by reprojection error.** 2N residuals, 8 parameters, 2N×8 Jacobian; a direct linear solve gives the start.
> Code: **homography_refine.py.** DLT start, then `least_squares(method="lm")`; shapes (24,) and (24, 8); RMS 2.00 px to 1.92 px.

#### Gauss-Newton
- Picture: linearize `r(x+δ) ≈ r + Jδ`, solve the lesson-07 problem with `A = J`, `b = -r`, re-linearize. Hand example continued: J = (-1.6487, -5.4366)ᵀ (2×1), δ = 0.402, b: 0.5, 0.9023, 0.8097, 0.7998, costs 2.665, 0.689, 0.032, 0.0265. The linear model promised 0.053 and delivered 0.689.
- The true Hessian is `JᵀJ + Σ rᵢ ∇²rᵢ`; Gauss-Newton drops the second term (-25.4 against 32.3 at the start, -0.5 against 103.0 at the end of the hand example). `JᵀJ` is positive semidefinite, so the step descends when J has full column rank.
- In practice solve with `lstsq(J, -r)` (QR or SVD), never form `JᵀJ` (squares the condition number, lesson 17).
- Central equation: `JᵀJ δ = -Jᵀr`
> Derivation: **Gauss-Newton from the linearized residual.** Gradient of `½‖r + Jδ‖²` is `Jᵀ(r + Jδ)`; set to zero; the new error is perpendicular to every column of J.
> Widget (built): **Curve fit stepper (modes: Gauss-Newton, Levenberg-Marquardt).** Fits y = a exp(b t) to 8 points. Data plot with the current curve, and a banded cost map over (a, b) with the path, rejected trials and the best fit. Controls: method select, start a, start b, iteration slider, Play/Step/Reset. Readout shows a, b, cost, damping and accept/reject. From (1, -1) Gauss-Newton throws b to 14.
> Code: **gn_exponential.py.** Finite-difference Jacobian check, Gauss-Newton loop with `lstsq`, predicted against true cost, `J^T(r+J delta) = 0`, comparison with `scipy.optimize.least_squares`.
> Running example: **Food portion: refining a plate pose.** 40 rim points, 80 residuals, 2 parameters, Jacobian 80×2.
> How this goes wrong: **A sign error in the residual or the step.** Cost rises every step; fix with one convention in a comment, finite-difference Jacobian and predicted against true cost on step one.
> Go deeper (advanced): **The matrix exponential and Lie groups for rotations, "Optimizing on a manifold: perturb, solve, retract".** Gauss-Newton adds the step, which fails for rotations; the advanced lesson solves for a 3-number perturbation and retracts.

#### Levenberg-Marquardt
- Idea: `(JᵀJ + λI)δ = -Jᵀr` with `Jᵀr = ∇f`. λ → 0 is Gauss-Newton, λ → ∞ is `-∇f/λ`, a short gradient step.
- Worked by hand: `JᵀJ = diag(4, 0.01)`, `-Jᵀr = (2, 0.1)`: λ=0 gives (0.5, 10), λ=1 gives (0.40, 0.099), λ=100 gives about (0.019, 0.001).
- Result: with `J = UΣVᵀ`, `δ = -V diag(σ/(σ²+λ)) Uᵀr`; gain never exceeds `1/(2√λ)`. Same trick as ridge regression. The damped step is the best step of the linear model inside a ball of radius `‖δ(λ)‖`, a trust region.
- Adapting λ: accept and divide by 3, or reject and multiply by 3 (production solvers use the actual-to-predicted decrease ratio).
- Central equation: `(JᵀJ + λI) δ = -Jᵀr`
> Widget (built): **Damping dial.** A fixed linearized 2-parameter problem in the plane of the step. Level sets of the linear model, the Gauss-Newton minimum, the negative-gradient line, the damped-step curve for λ from 1e-3 to 1e3, and the trust circle. Controls: log λ slider, singular-value ratio slider, Play/Step/Reset (sweeps λ). Readout: λ, step length, angle to GN, angle to −g, model decrease.
> Table: **What the dial does** (λ near 0, moderate, large).
> Code: **lm_rescue.py.** Gauss-Newton from (1, -1) reaches b = 14 and cost 2.7e23; hand-written LM rejects steps, raises λ to 27 and converges; `scipy.optimize.least_squares(method="lm")` agrees.
> Note: **scipy.optimize.least_squares in practice** (trf default, lm via MINPACK needs m ≥ n and no bounds, jac default 2-point, x_scale).
> In the wild (Vision): **Bundle adjustment.** Ceres defaults to a Levenberg-Marquardt trust-region strategy and COLMAP uses Ceres by default; 100 cameras and 20,000 points give a 200,000 × 60,600 Jacobian with 9 nonzeros per row.
> Figure: **Sparsity of the BA Jacobian** (inside the callout): 3 cameras, 5 points, 11 observations; the Jacobian blocks and the arrowhead shape of JᵀJ.
> How this goes wrong: **Levenberg-Marquardt damping stuck.** Every step rejected, λ climbs, tolerance declares convergence; log cost and λ, test the Jacobian.
> How this goes wrong: **Parameters on wildly different scales.** Same λ on every diagonal entry penalizes parameters unevenly; rescale or pass `x_scale`.
> Go deeper (advanced): **Sparse systems and the Schur complement, "The Schur complement: eliminate a block".** BA eliminates the 3D points block by block so the damped system stays small.

> Further reading: (1) Madsen, Nielsen, Tingleff, Methods for Non-Linear Least Squares Problems, 2nd ed., 2004. (2) Hartley and Zisserman, MVG 2nd ed., Appendix 6 Iterative Estimation Methods. (3) Marquardt, An Algorithm for Least-Squares Estimation of Nonlinear Parameters, 1963.
> Reading the paper: **Triggs, McLauchlan, Hartley and Fitzgibbon, Bundle Adjustment: A Modern Synthesis (1999 workshop, LNCS 1883, 2000).** Read: 3.2, 4.1 to 4.3, 5 with Fig. 3, 6.1. Skip: 2, 3.3, 3.5, 9, 10, 11, 7 and 8 on a first pass. Notation map: state vector to x, residual prediction error to r, J, W (unit here), H, damped Newton to the damped system. The figure that matters: Fig. 3 (network, Jacobian and Hessian structure). Claims: sparse second-order methods are efficient for BA (Sections 4 to 6, Figs. 3 and 4); Gauss-Newton beats first-order schemes in the Section 7.4 example (11 steps, 1.2e6 flops against 200 steps, 1.1e7 flops).

**Practical takeaway:** For any fit built on residuals, call `scipy.optimize.least_squares` with an analytic or autodiff Jacobian: `method='lm'` without bounds and with m ≥ n, `'trf'` otherwise. Start from a good initial guess, finite-difference-check the Jacobian, rescale parameters to order 1, and treat a quiet stop with a large cost as a bug.

**Check yourself:**
1. Gauss-Newton replaces a nonlinear problem by a linear least-squares problem at each step. Which matrix plays the role of A and which vector plays the role of b in the normal equations, and why is the new error perpendicular to a column space?
2. Levenberg-Marquardt's damping is large after a rejected step and small after an accepted one. What does each setting make the step look like, and what does that say about when you trust the linear model?
3. Your cost surface has a nearly flat direction, so J has a tiny singular value. What does Gauss-Newton do along it, and how does adding lambda change that?

**Glossary terms:** nonlinear least squares, Gauss-Newton, damping, Levenberg-Marquardt, trust region, bundle adjustment (added). Reprojection error is defined by lesson D1 and linked here.

### 17 Numerics
`/course/17-numerics` · Part 4 · chips: condition number, floating point, normalization
**Goal:** Predict how much a computation amplifies errors, avoid explicit inverses, and know what fp32, fp16 and bf16 can and cannot hold.
**Time:** about 30 minutes
**Builds on:** 04 Solving Ax = b, 12A The SVD
**Related:** 12B Using the SVD, 16B Gauss-Newton and Levenberg-Marquardt
**Refresher:** (1) From lesson 04: solving Ax = b by elimination is an LU factorization plus two triangular solves, and a nearly singular A is the hard case. (2) From lesson 12A: A sends the unit circle to an ellipse whose axis lengths are the singular values. (3) From lesson 12B: the homography DLT stacks equations and takes the smallest singular vector of the stacked matrix; lesson 07 already showed that the normal equations square the condition number.
**Used in the CV course:** 02.2 Features, homography and RANSAC (normalizing coordinates before the DLT homography), 03.1 Two-view geometry (Hartley normalization before the eight-point algorithm), 11 Shipping vision (FP16 and BF16 deployment); advanced track, listed only when advanced mode is on: 10C Sequence generation
**Opening question:** A correct algorithm solves a 3×3 system and returns an answer wrong in the fourth digit. Is it the algorithm's fault, the data's, or the problem's?

#### Condition number: how much errors grow
- Hand example: [[1,1],[1,1.0001]] x = (2, 2.0001) has x = (1,1); changing b2 to 2.0002 gives (0,2). A relative change of 3.5e-5 in b gives 1.0 in x, amplification 28,000 against kappa = 40,002.
- Picture: two nearly parallel lines meet at a point that slides when either is nudged; the lines widget shows it, with the nudge along the short or long axis.
- Geometry from lesson 12A: kappa = sigma_max / sigma_min, long axis over short axis of the ellipse.
- Result: relative error in x at most kappa times relative error in b, attained for b on the long axis and the nudge on the short axis. Belongs to the problem, not the algorithm; lose about log10(kappa) digits of 16 (float64) or 7 (float32).
- Central equation: `‖δx‖/‖x‖ ≤ κ(A) ‖δb‖/‖b‖`
> Widget (built): **Two lines, one crossing point (angle slider, nudge size, nudge direction worst or harmless, toggle for nudged lines, sweep).** Rows of a 2×2 A drawn as lines through (1, 0); readout of singular values, kappa, relative changes and their ratio.
> Figure: **Two ellipses, kappa 1.5 and kappa 12.**
> Code: **hilbert_digits.py.** Hilbert systems n = 4 to 12: kappa, error, digits kept; solve versus inv residual; cond(M^T M) = cond(M)^2.
> Go deeper (advanced): **Matrix norms, "The spectral norm is the largest stretch".**

#### Never invert explicitly
- Hand example: solve versus inv on the Hilbert matrix, residual 1e-16 versus 1e-4; solve = LU + two triangular solves (gesv), inv = n solves then a multiply.
- Result: use solve; factor once for many right-hand sides (lu_factor, Cholesky); torch.linalg.solve not torch.inverse. Least squares: lstsq or QR, pseudo-inverse with a cutoff for rank deficiency.
- Central equation: `κ(AᵀA) = κ(A)²`
> Derivation: **Why AᵀA squares the condition number.** diag(1, 0.01) by hand, then A = UΣVᵀ gives AᵀA = VΣ²Vᵀ.
> How this goes wrong: **np.linalg.inv producing garbage.** Symptom: wild coefficients, A @ inv(A) not the identity. Cause: ill-conditioning plus explicit inverse or AᵀA. Fix: cond, solve or lstsq, scaling, residual and fp32 versus fp64 check.
> Go deeper (advanced): **Iterative solvers, "When you can only multiply".**
(The degree-10 polynomial comparison is not repeated here: lesson 07, "Solving it well", has it.)

#### Normalize before you solve
- Hand example: B = [[1e6, 1],[2e6, 1]] has kappa 5e6; scaling the first column gives [[1,1],[2,1]] with kappa 6.85.
- Predict: DLT row entries for a pixel near 1000 span about 1e6; Hartley normalization (centroid to origin, mean distance sqrt2) and the undo H = T'⁻¹ Ĥ T.
- Same idea for features before regression or gradient descent (lesson 16A, Hessian conditioning).
> Table: **Magnitudes in a DLT row.** (900, 700) to (920, 690), raw 1 to 828,000 versus normalized 0.1 to 1.
> Code: **dlt_normalization.py.** 200 trials of 8 noisy pairs: median kappa 1.3e8 versus 1.2e3, median error 0.83 versus 0.55 px, 90th percentile 2.4 versus 1.0.
> In the wild (Vision): **Hartley normalization.**
> Reading the paper: **In Defense of the Eight-Point Algorithm (Hartley, TPAMI 1997).** Read Sections 2, 4/5.1, 7.3.1 (Fig 6), 8; skip 5.2, 7.1; key figure Fig 6; claims from Section 8 and Figs 8 to 10.

#### What a float can hold
- Binary scientific notation: sign, exponent, mantissa; hand example of float16 gap after 1 = 1/1024; gaps are relative; fp32 gap near a million is 0.0625.
- Predict: error about kappa times epsilon; float16 safe for kappa about 10, float32 about 1e3 (four digits), float64 about 1e12.
- Consequences: 1 + 1e-8 == 1 in fp32; 16777217 not representable; running sums stall (fp16 stops at 256, bf16 at 32, fp32 drifts 1%); pairwise or wider accumulation.
- Central equation: `relative error ≈ κ(A) ε_mach`
> Widget (built): **What each format can tell apart (format select, magnitude slider and sweep, typed value to add).** Representable ticks around 10^k, exact versus stored marker, gap, epsilon, overflow.
> Table: **Float formats.** Bits 1-11-52, 1-8-23, 1-5-10, 1-8-7; epsilon, largest, smallest normal, use.
> Code: **float_formats.py.**
> Running example: **Exporting a model to float16.**
> How this goes wrong: **float16 overflow.**
> In the wild (Training): **fp16 versus bf16.** (PyTorch AMP docs)

#### Cancellation, stable formulas and sanity checks
- Hand example: 7-digit 1.234568 - 1.234567; quadratic with b = 1e8 (naive small root -7.45e-9 versus -1e-8); log1p; softmax shift and log-sum-exp.
- Orthogonal methods are stable (kappa = 1, lesson 08). Small residual does not mean small error; checks: cond, residual, fp32 versus fp64 gap, isfinite, allclose with tolerances.
> Code: **stable_formulas.py.** Quadratic, log1p, softmax, sanity-check helper.
> In the wild (LLMs): **Log-sum-exp in softmax.**

> Further reading: (1) Trefethen and Bau, Numerical Linear Algebra (Lectures 12 to 14). (2) Goldberg, What Every Computer Scientist Should Know About Floating-Point Arithmetic, 1991.
> Practical takeaway: never form an inverse or AᵀA; normalize inputs; multiply cond by epsilon; float32 storage, float64 solves, wide accumulation; look for values past 65504 on fp16 failures.
> Questions: (1) kappa 1e8 in float32. (2) inv(A.T @ A) @ A.T @ b. (3) DLT without normalization.
> Glossary terms: condition-number, floating-point, machine-epsilon, bfloat16, catastrophic-cancellation, hartley-normalization, mantissa, loss-scaling, log-sum-exp.

## Advanced track (optional)

Eight optional lessons for the linear algebra behind research code. The track is off by default: with it off, the course is exactly the core course above. With it on (the star button in the top bar, stored as `linear-algebra-advanced-mode`), each advanced lesson appears in the sidebar, search, progress and prev/next right after the lesson it builds on, with an "Advanced" badge, and core pages show "Go deeper" callouts that point at one section of an advanced lesson. Direct URLs always work; with the mode off an advanced page shows a banner with a button to turn the mode on. Advanced lessons follow the same lesson rules, and each one guides the reading of one key paper. Routes live under `/advanced/`, numbers are A1 to A8, and core lessons never list an advanced lesson in Builds on or Related.

Why this lesson:
- A1: embedding indexes and feature pipelines need cheap, data-independent compression with a guarantee, and LSH is the simplest way to see approximate nearest neighbours work.
- A2: papers say "by the spectral theorem" and cite Eckart-Young without proof; reading those steps removes the biggest intimidation in matrix papers.
- A3: Lipschitz bounds, spectral normalization and robustness claims all rest on the spectral norm; engineers need to know which norm answers which question.
- A4: exact SVD does not scale to embedding catalogues; randomized SVD is what sklearn and PyTorch actually run.

Why this lesson:
- A5: Matrix gradients, K-FAC and Shampoo papers all rest on vec and Kronecker identities, and the column-major versus row-major trap causes silent bugs.
- A6: Every pose optimizer (SLAM, VIO, bundle adjustment) updates rotations on SO(3) with exp and a three-number step, so engineers need the perturb, solve, retract recipe.
- A7: Bundle adjustment and pose graphs only run in practice because of sparsity and the Schur complement, and marginalization is the same algebra.
- A8: Networks and big sparse systems expose only v to Av, so Hessian eigenvalue analysis, CG and eigsh need Krylov methods.

### A1 Random projections and the Johnson-Lindenstrauss lemma
`/advanced/random-projections` · Advanced track · follows lesson 06 · Part 2 · chips: random projection, Johnson-Lindenstrauss, concentration, locality-sensitive hashing
**Goal:** See why multiplying by a random matrix keeps all pairwise distances nearly intact, how few dimensions that needs, and when it beats PCA for compressing embeddings and searching neighbours.
**Time:** about 25 minutes
**Builds on:** 06 Dot products and projection
**Related:** 13 PCA and low rank
**Refresher:** (1) From 06: the dot product measures length and angle, `‖x‖² = xᵀx`, distance is the length of a difference, and random directions have cosine spread about 1/√d (link to the cosine-spread widget in 06). (2) Related, 13: PCA also shrinks dimension but trains on the data; this lesson uses no training.
**Opening question:** You have a million 768-dimensional embeddings and need to compare them fast. Can you multiply every vector by one random matrix down to a few hundred dimensions and still trust all the distances, and how few dimensions are enough?

#### Why a random matrix keeps distances
- Picture: `y = (1/√k) G x` with `G` a `k × d` matrix of independent random numbers; each output coordinate is the dot product of `x` with a random direction. Worked by hand: x = (3,4), the four sign rows give squares 49, 49, 1, 1 with mean 25 = ‖x‖²; one draw of four rows (1,1),(1,1),(1,1),(1,-1) gives 37 (48 percent high).
- Refresher (Note): Gaussian N(0,1), expectation, independent products average zero, variances add, sign entries also work (Achlioptas 2003).
- Predict first (Note): how fast does averaging k rows tighten the squared length?
- Linearity gives pairs: distance = projected length of the difference vector.
> Derivation: **The projected length is right on average, and how tight it is.** `E[y²] = Σ xⱼ² = ‖x‖²` (cross terms average to zero), so `E‖(1/√k)Gx‖² = ‖x‖²`; `Var(y²) = 2‖x‖⁴`, so the relative std of the average of k copies is `√(2/k)` (71 percent at k=4, 10 at 200, 5 at 800).
- Central equation: `E‖(1/√k) G x‖² = ‖x‖²`
> Widget (built): **Project a cloud and watch the distances (modes: Gaussian or sign matrix; k slider and sweep; redraw G).** 60 clustered points in 300 dimensions, 1,770 pairs, scatter of original against projected distance with the ±10 percent band; readout of ratio range, worst error, fraction outside the band.
> Running example: **Shelf counting: 768-d SKU embeddings.** One 256×768 matrix for catalogue and crops, index three times smaller.
> How this goes wrong: **Forgetting the scale, or using two different matrices.** Symptom: distances about √k too big, or queries match nothing in an index built last week. Cause: dropped 1/√k, or a new seed. Fix: store the matrix, unit-test length ratios.
> Code: **expected_length.py.** ‖x‖² = 25, the hand draw 37, mean 25 for k = 4 to 256, relative std 0.70 / 0.35 / 0.175 / 0.088 against √(2/k).

#### The Johnson-Lindenstrauss lemma
- Theorem 2.1 of Dasgupta and Gupta (2003), condition (2.1): `k ≥ 4 ln n /(ε²/2 − ε³/3)` keeps every squared pairwise distance within `1 ± ε`. `k` depends on `n` through `ln n`, on `ε` through `1/ε²`, and not on `d`.
- Worked by hand: n = 10⁶, ε = 0.1: 4 ln n = 55.26, denominator 0.004667, k = 11,841; ε = 0.2 gives 3,188 (matches sklearn johnson_lindenstrauss_min_dim). Halving ε costs about 3.9; n ×1000 only doubles k.
> Derivation: **Where the logarithm comes from.** Per pair each side fails with probability at most 1/n² (Lemma 2.2), n(n−1)/2 pairs, union bound ≤ 1 − 1/n, so one draw succeeds with probability ≥ 1/n (repeat O(n) times in the paper; in practice measure).
- Result: the map is √(d/k) times a projection on a random subspace; Gaussian (Indyk-Motwani) and ±1 (Achlioptas) matrices do the same job (paper Section 3).
- Central equation: `k ≥ 4 ln n /(ε²/2 − ε³/3) ⇒ (1−ε)‖x−z‖² ≤ ‖f(x)−f(z)‖² ≤ (1+ε)‖x−z‖²`
> Widget (built): **How many dimensions do I need? (log n and ε sliders, Gaussian or sign toggle).** Log-log plot of distortion against k: the bound for the chosen n, the bound for n = 100 (dashed), and the measured worst distortion on 100 points in 400 dimensions (about 366 dimensions for 20 percent against a bound of 1,062).
> Code: **jl_test.py.** 1,000 points in d = 2000, k = 50, 200, 800 with Gaussian and sign matrices (ratio ranges 0.56-1.47, 0.76-1.26, 0.88-1.12), the no-scale bug (14.13 ≈ √200), johnson_lindenstrauss_min_dim 663 / 3188 / 11841 against the hand formula, and GaussianRandomProjection.components_.

#### Random projection versus PCA
- PCA looks at the data; random projection does not. Worked by hand: points (4,1) and (−4,−1) to one dimension: PCA direction (0.97, 0.243) ratio 1.00; random direction (0.6, −0.8) times √2 gives 4.53 against 8.25, ratio 0.55.
- Result: PCA is optimal for kept variance and reconstruction on the data it saw; random projection gives up optimality for an assumption-free promise. Combine: random first, then SVD (A4).
> Table: **Random projection versus PCA.** Rows: needs training data, cost to fit, preserves, guarantee, new data later, interpretable axes, best use.
> Widget (built): **Random versus PCA on a structured cloud (k = 1 or 2; round-cloud toggle; random draw slider).** 80 points near a tilted plane in 3D, three panels (cloud, PCA, random scaled by √(3/k)); readouts: kept variance, reconstruction error, distance-ratio range, worst distance error.
> Code: **random_vs_pca.py.** 500 points near a 5-d sheet in 100 dimensions: PCA keeps 0.841 with ratios 0.147-0.986; random k=5 gives 0.084-2.52, k=40 gives 0.53-1.32; round data PCA keeps 0.098.

#### Hashing for nearest neighbours
- LSH: similar items collide with higher probability. SimHash (Charikar 2002): one bit `sign(rᵀx)` per random `r`. Worked by hand: x = (1,0), z = (1,1)/√2; four normals; separating normals form two 45° wedges, 90/360 = 1/4 = θ/π.
- Result: the formula holds in any dimension (two vectors span a plane); the fraction of differing bits estimates θ/π with error about 1/√m; signatures compare by XOR and popcount (Hamming distance).
- Central equation: `Pr[sign(rᵀx) ≠ sign(rᵀz)] = θ(x, z)/π`
> Widget (built): **Random hyperplanes in the plane (angle θ, bits m, random draw).** A circle with up to 200 random lines, separating lines highlighted; readout of the observed fraction, θ/π, the angle and cosine estimate, and the first 16 bits of each vector.
> Code: **simhash.py.** 20,000 vectors in 128-d, 64 and 256 bits: angle error 8.9° and 4.5°, recall@10 0.25 and 0.52 with Hamming only, 0.58 and 0.99 with a Hamming shortlist of 100 plus exact re-rank; shared-offset check.
> How this goes wrong: **Hashing embeddings that all point the same way.** Symptom: signatures nearly identical. Cause: narrow cone (lesson 06), bits agree 90 percent. Fix: subtract the mean before hashing and check bit balance.
> In the wild (Search): **Near-duplicate web pages at crawl scale.** Manku, Jain and Das Sarma (WWW 2007): Charikar's fingerprinting on 8 billion pages, 64-bit fingerprints, Hamming distance 3.
> In the wild (Machine learning): **Random projection transformers in scikit-learn.** GaussianRandomProjection and SparseRandomProjection, n_components="auto" from the JL formula with eps = 0.1, sparse density 1/√d (Li et al.), Achlioptas density 1/3.

> Further reading: (1) Charikar, *Similarity estimation techniques from rounding algorithms*, STOC 2002. (2) Manku, Jain and Das Sarma, *Detecting near-duplicates for web crawling*, WWW 2007. (3) scikit-learn user guide, Random projection.
> Reading the paper: **Dasgupta and Gupta, 2003.** Read: Section 1 (Introduction), Theorem 2.1 with (2.1), the proof-plan paragraphs, Lemma 2.2 and the proof of Theorem 2.1 (page 62), Section 3 (Discussion). Skip: the proofs of Lemma 2.2(a)(b) and equation (2.2), the references. Notation map: V, u, v, f(v) = √(d/k) · projection, ε, X_i ~ N(0,1), L = ‖Z‖², μ = k/d, β. Key item: no figures; Theorem 2.1, (2.1), and where ln n enters via the union bound. Claims: the bound with a short proof (Lemma 2.2 plus union bound), a constant as good as earlier proofs (Section 3), randomized polynomial time (success ≥ 1/n per draw), Gaussian and ±1 matrices (Section 3, cited not re-proved).

**Practical takeaway:** Draw one Gaussian matrix scaled by 1/√k, store it with the index, use it for build and query; start at k = 128 to 512 and measure ratios and recall at 10 on your own data; the lemma's thousands are a ceiling. PCA for structure you want to name, random projection when you cannot fit first, SimHash with a 100-item exact re-rank after centering.

**Check yourself:**
1. You project 100,000 SKU embeddings from 768 to 256 dimensions with a Gaussian matrix. Why must the query use the same matrix, and what scale factor keeps lengths unchanged on average? (1/16.)
2. The lemma needs more dimensions when ε is halved. By what factor (about 4; 3.9 at n = 10⁶), and why is the original dimension absent?
3. Two 128-bit SimHash signatures differ in 32 positions. What angle and cosine (45°, 0.71), and why would PCA be a poor replacement?

**Glossary terms:** Random projection, Concentration of measure, Johnson-Lindenstrauss lemma, Locality-sensitive hashing, SimHash, Union bound, Distortion, Hamming distance

### A2 Why the spectral theorem and the SVD are true
`/advanced/why-spectral-and-svd` · Advanced track · follows lesson 12A · Part 3 · chips: proof reading, spectral theorem, Rayleigh quotient, Eckart-Young
**Goal:** Follow the short proofs behind the spectral theorem, the SVD and Eckart-Young, and learn to read the "by the spectral theorem" steps that papers skip.
**Time:** about 30 minutes
**Builds on:** 11 Symmetric matrices, 12A The SVD
**Related:** 12B Using the SVD
**Refresher:** (1) From 11: a symmetric `S` has real eigenvalues and orthogonal eigenvectors, `S = QΛQᵀ`. (2) From 12A: `A = UΣVᵀ` and right singular vectors are eigenvectors of `AᵀA`; 12A derives it, this lesson goes one level down. (3) From 12B: truncating the SVD gives the best low-rank approximation.
**Opening question:** Papers write "by the spectral theorem" and move on. Why is a symmetric matrix always diagonalizable with orthogonal eigenvectors, why does every matrix have an SVD, and why is truncating the SVD the best you can do? (Opening paragraph uses a shelf-counting feature matrix.)

#### Reading a proof as an engineer
- Ask three things: what is assumed, what is claimed, what is the one trick. Predict first: most proofs here have a single move; name it and what breaks without each hypothesis.
- Habits: test on a 2 by 2 example, ask where each hypothesis is used (used once tells you which line to check), watch for "standard" steps. The trick: turn an eigenvector question into an optimization on the unit sphere.
> Table: **Proof reading checklist.** Rows assumed, claimed, the one trick, where each hypothesis is used, a small confirming example, what fails without a hypothesis; columns spectral theorem (the model), SVD, Eckart-Young.

#### The spectral theorem: maximize, deflate, repeat
- Claim: a real symmetric `S` has an orthonormal eigenbasis and real eigenvalues. Hand example `[[2,1],[1,2]]`: `R(θ) = 2 + sin 2θ`, max 3 at 45° (eigenvector `(1,1)/√2`), min 1 at 135°.
- Trick: `R(x) = xᵀSx / xᵀx` on the unit sphere is continuous on a closed bounded set, so it has a maximum; no eigenvalue is assumed, so real eigenvalues come for free.
- Result: the complement of an eigenvector is invariant (second use of symmetry), so deflate and repeat n times; PCA (13) and power iteration (10B) are the same story.
- Central equation: `λ₁ = max over ‖x‖=1 of xᵀSx`, `Sv₁ = λ₁v₁`
> Derivation: **The maximizer of the Rayleigh quotient is an eigenvector.** Curve `cos t v + sin t w`, `g'(0) = 2wᵀSv = 0` for every `w ⟂ v`, so `Sv ∥ v`. Insight: eigenvectors are the stationary points of the stretch.
> Widget (built): **Rayleigh quotient: find the maximizer, then deflate (modes: 2×2 circle with R(θ) plot; 3×3 sphere heat map with three presets including two with a repeated eigenvalue; Deflate toggle in both).** Sliders for the angle and the entries of S; the sideways pull of Sx vanishes at the eigenvectors; Deflate removes v₁ and shows that the best value left is λ₂.
> Code: **maximize_deflate.py.** Projected gradient ascent on the sphere for a 5×5 symmetric matrix, deflating after each round; recovers the five eigenvalues and an orthonormal basis without an eigensolver.
> How this goes wrong: **Repeated eigenvalues make eigenvectors unstable.** Symptom: principal axes rotate or flip between runs. Cause: equal eigenvalues, so any basis of the eigenspace is a maximizer. Fix: compare subspaces, fix a sign convention, check the gap.
> Code: **unstable_eigvecs.py.** Eigenvalue 3 repeated, perturbation 1e-9: the two eigenvectors have |cos| 0.32 between runs while the 2-D eigenspace moved by under 1e-9 rad.

#### The SVD from the spectral theorem
- Claim: every `m × n` matrix is `UΣVᵀ`. Trick: `AᵀA` is symmetric and positive semi-definite (`xᵀAᵀAx = ‖Ax‖² ≥ 0`). Links to 12A for the construction; this section adds why it cannot fail and the maximization reading.
- Hand example `[[2,2],[-1,1]]`: `AᵀA = [[5,3],[3,5]]`, eigenvalues 8 and 2, `Av₁ = (2√2, 0)`, `Av₂ = (0, √2)`, so `u₁ = e₁`, `u₂ = e₂`.
- Result: `uᵢᵀuⱼ = (vᵢᵀAᵀAvⱼ)/(σᵢσⱼ) = λⱼ vᵢᵀvⱼ/(σᵢσⱼ) = δᵢⱼ`; zero singular values need a completed basis.
- Maximization reading: `σ₁ = max ‖Ax‖ = ‖A‖₂`; deflate and repeat.
- Central equation: `AᵀA = VΣ²Vᵀ`, `uᵢ = Avᵢ/σᵢ`
> Widget (built): **Build the SVD from AᵀA (stages: eigenvectors of AᵀA, their images, divide by length, check; presets and typed entries).** Readouts of AᵀA, λ, σ, `|UᵀU − I|` and `|UΣVᵀ − A|`; the rank-1 preset shows the one case that needs a patch.
> Code: **svd_from_eigh.py.** SVD from `eigh(AᵀA)` on a 6×4 matrix, shapes, reconstruction, agreement with LAPACK; on a 50×5 matrix with σ down to 1e-8 the smallest value comes back 14% wrong (squared condition number).

#### Eckart-Young: why truncation is optimal
- Claim: among rank-at-most-`k` matrices, `Aₖ` is closest in the spectral and Frobenius norms. Hand example: `A₁ = [[2,2],[0,0]]`, error `[[0,0],[-1,1]]`, `√2` in both norms; competitor `[[2,1],[0,0]]` has Frobenius error `√3`.
- Result (Frobenius): Weyl's inequality `σ_{i+j−1}(X+Y) ≤ σᵢ(X) + σⱼ(Y)` with `X = A − B`, `Y = B`, `j = k+1` gives `σ_{k+i}(A) ≤ σᵢ(A−B)`; square and sum. Cited, not rederived.
- Caveats: minimizer unique only if `σₖ > σ_{k+1}`. Eckart and Young (1936) proved the least-squares (Frobenius) case by calculus on orthogonal matrices; Mirsky (1960) proved it for every unitarily invariant norm including the spectral norm. Norms: A3.
- Central equation: `min over rank B ≤ k of ‖A − B‖₂ = σ_{k+1}`, `min ‖A − B‖_F = √(Σᵢ>ₖ σᵢ²)`
> Derivation: **No rank-k matrix beats the (k+1)-th singular value.** `dim null(B) ≥ n−k`, `dim span(v₁..v_{k+1}) = k+1`, so they share a unit `x`; `‖A−B‖₂ ≥ ‖(A−B)x‖ = ‖Ax‖ ≥ σ_{k+1}`. Insight: low rank forces a hole, and the hole lands on something A cares about.
> Code: **eckart_young.py.** Truncation hits both bounds; 20,000 random rank-2 competitors never go below; the dimension-count vector x computed and checked; Weyl check.
> Widget (built): **Try to beat the truncated SVD (spectrum: fast or slow decay; rank k 1 to 4; Frobenius or spectral error; competitor: random search or gradient descent on the factors).** A 6×5 matrix with known singular values; grey dots are each competitor's error, a thick line is the best so far, a dashed line is the Eckart-Young floor; the gap in the readout never goes negative.
> In the wild (Machine learning): **Why PCA and weight compression are provably the best linear choice.** PCA reconstructions and truncated-SVD compression of weight matrices (Xue, Li and Gong, Interspeech 2013, more than 80% smaller before fine-tuning); the guarantee is about matrix error, not task loss. (LoRA dropped: it learns its low-rank update by gradient descent.)

> Further reading: (1) *Numerical Linear Algebra*, Trefethen and Bau, SIAM 1997, lectures 4 and 5. (2) *What Is a Unitarily Invariant Norm?*, Nick Higham, blog post: Eckart-Young for every unitarily invariant norm via Mirsky.
> Reading the paper: **Eckart and Young, Psychometrika 1(3), 1936, pp. 211-218 (doi 10.1007/BF02288367).** Read: abstract and introduction with eq (1) (length of a matrix), Theorem I and eqs (10), (10.1) (canonic resolution, stated without proof), the computation from the matrix times its transpose, and the solution section pp. 214-216 with eqs (11) to (15), (11.1). Skip: eqs (2) to (9) on first reading except (9), Theorem II, and the factor-analysis interpretation pp. 216-218. Notation map: α, β to A, B; canonic resolution to UΣVᵀ; multipliers λᵢ (Sylvester's "canonical multipliers") to σᵢ; rank r to k; length to the Frobenius norm. The part that matters: (11.1), the squared distance as a sum of squared differences of multipliers, so the best rank-r approximation keeps the r largest; unique unless λᵣ = λᵣ₊₁. Claims and evidence: four rows (SVD stated without proof citing Courant-Hilbert; optimality by a variation argument; best approximation also best for the correlation matrices; least-squares measure only).

**Practical takeaway:** You can trust the SVD to exist for any matrix and the truncated SVD to be the best rank-`k` approximation, so use it as the benchmark: `σ_{k+1}` (spectral) or `√(Σᵢ>ₖ σᵢ²)` (Frobenius) is a floor, and any cheaper low-rank method is judged by how close it gets. Check symmetry when a paper says "by the spectral theorem", and compare subspaces, not single eigenvectors, across runs unless the gap is large.

**Check yourself:**
1. A paper says "by the spectral theorem we may assume `S` is diagonal." Name the hypothesis and a matrix where it fails (rotation by 90°, shear).
2. Why is every eigenvalue of `AᵀA` nonnegative, and what does that let you do with `σᵢ`? (Worked on the 2×2 example.)
3. A rank-5 approximation leaves spectral-norm error 0.3: what is `σ₆` at best, and can any other rank-5 matrix get below 0.3?

**Glossary terms:** Rayleigh quotient, Invariant subspace, Deflation, Stationary point, Unitarily invariant norm, Weyl inequality for singular values (links also to Positive definite and Eckart-Young theorem from other lessons)

### A3 Matrix norms and the spectral norm
`/advanced/matrix-norms` · Advanced track · follows lesson 12B · Part 3 · chips: Frobenius norm, spectral norm, Lipschitz constant, spectral normalization
**Goal:** Measure the size of a matrix in the ways that matter, read the spectral norm as the largest stretch, and use it to bound how much a network can amplify a perturbation.
**Time:** about 25 minutes
**Builds on:** 12B Using the SVD
**Related:** 10B Eigenvalues in action, 17 Numerics
**Refresher:** (1) From 12B: the SVD turns the unit circle into an ellipse with semi-axes `σᵢ`; condition number is `σ₁/σₙ`. (2) From 12B: vector length `√(xᵀx)`. (3) Related, 10B: power iteration finds the top eigenvalue; here it finds the top singular value.
**Opening question:** A GAN discriminator is a stack of layers, each a matrix. How do you put one number on "how much can this matrix amplify an input", and how do you keep that number near 1 during training without a full SVD every step?

#### Measuring a matrix
- A matrix norm is a size measure with length-like properties. Frobenius `√Σ aᵢⱼ² = √Σ σᵢ²` (weight decay); spectral `σ₁` (largest stretch); nuclear `Σ σᵢ` (convex stand-in for rank, matrix completion); induced 1-norm is the largest absolute column sum, induced infinity-norm the largest absolute row sum.
- Worked by hand on `A = [[1,2],[0,1]]`: `σ = (1+√2, √2−1)`, `‖A‖_F = √6`, `‖A‖_* = 2√2`, `‖A‖₁ = ‖A‖_∞ = 3`.
- **Predict first:** all but the induced 1 and infinity norms are functions of the singular values, ordered `‖A‖₂ ≤ ‖A‖_F ≤ ‖A‖_*`; the gaps show how spread the spectrum is.
- Central equation: `‖A‖₂ = σ₁ ≤ ‖A‖_F = √Σσᵢ² ≤ ‖A‖_* = Σσᵢ`
> Widget (built): **Unit ball to its image, with the norms (modes: Euclidean circle, 1-norm diamond, ∞-norm square; presets and typed 2×2 entries; morph slider from I to A).** Shows the image ellipse, longest and shortest semi-axes, the worst stretch in the chosen norm, and a readout of all five norms.
> Table: **Which norm answers which question.** Frobenius, spectral, nuclear, induced 1, induced ∞ by formula, singular values, what it answers, cost, where it appears.
> Code: **five_norms.py.** Five `np.linalg.norm` values vs rebuilt from singular values, the ordering, for a random 5×3, an orthogonal and a rank-one matrix.

#### The spectral norm is the largest stretch
- `‖A‖₂ = max ‖Ax‖/‖x‖`, the longest vector on the ellipse. Checked on the hand example: `x = (1,1)/√2` stretches by 2.236, `v₁` by 2.414.
- Rayleigh quotient of `AᵀA` (A2): `‖A‖₂ = √λ_max(AᵀA)`; also the smallest `L` with `‖Ax‖ ≤ L‖x‖`.
- Submultiplicative: `‖AB‖₂ ≤ ‖A‖₂‖B‖₂`, equality only when top directions line up. Contrast: `‖I‖₂ = 1`, `‖I‖_F = √n`.
> Derivation: **The spectral norm equals the top singular value.** `‖Ax‖ = ‖Σy‖ ≤ σ₁‖y‖` with `y = Vᵀx`, equality at `y = e₁`.
- Central equation: `‖A‖₂ = max_{‖x‖=1} ‖Ax‖ = σ₁(A) = √λ_max(AᵀA)`

#### Lipschitz bounds for networks
- Lipschitz constant; exact for a linear layer `‖W‖₂`; ReLU is 1-Lipschitz; `L_f ≤ Π ‖W_ℓ‖₂`.
- Hand example: `diag(2, 0.5)` then `diag(0.5, 2)` has bound 4 but combined map `I` has constant 1.
- Why you care: noise robustness, stable gradients (10B), GAN training signal.
- Central equation: `‖f(x) − f(z)‖ ≤ (Π ℓ ‖W_ℓ‖₂) ‖x − z‖`
> Widget (built): **Product of norms versus measured amplification (modes: random, orthogonal, or top-direction-sharing layers).** 12-dimensional ReLU stack, depth 1 to 8, per-layer norm slider; plots the product bound, the worst direction found over 40 random inputs (spectral norm of the local Jacobian) and a random-direction stretch on a log axis.
> Code: **lipschitz_bound.py.** Six 64×64 layers: bound 613.6, random ratio 4.8, worst Jacobian direction 11.1; conv kernel reshaped 7.18 vs true operator 13.7.
> How this goes wrong: **The spectral norm of a reshaped convolution kernel is not the layer norm.**

#### Spectral normalization and power iteration
- `W̄ = W/σ₁(W)`; one round `v ← Wᵀu/‖·‖`, `u ← Wv/‖·‖`, `σ ≈ uᵀWv`; two matrix-vector products per layer. Hand example: 2.408 then 2.4142.
- Persistent `u`: weights move slightly per step. Alternatives: weight clipping, gradient penalty.
- PyTorch: `torch.nn.utils.parametrizations.spectral_norm` (u, v buffers, one round per training forward).
> Derivation: **Why one persistent power step is enough.** A round multiplies the `u₂` weight relative to `u₁` by `(σ₂/σ₁)²`; the error is the lag of the singular vectors.
> Widget (built): **One power step per training step (modes: persistent vs fresh random u each step; 1 to 5 rounds per step).** 12×20 weight drifting under noise plus growth; true σ₁ vs power estimate.
> Code: **spectral_norm_layer.py.** 1, 5, 50 power steps give 26.99, 34.68, 37.94 against 38.22; the library layer's effective norm 1.034 → 1.022.
> How this goes wrong: **Fresh random vector every step.**
> In the wild (Generative models): **Spectral normalization in GAN discriminators.** Miyato et al. (ICLR 2018), Fig. 9 layer norms near 1, Fig. 10 small cost.
- Central equation: `W̄ = W/σ₁(W), σ₁(W) ≈ uᵀWv`

> Further reading: (1) *Spectral Normalization for Generative Adversarial Networks*, Miyato et al., ICLR 2018. (2) PyTorch docs for `spectral_norm`. Why: exact library behaviour.
> Reading the paper: **Miyato et al., ICLR 2018 (arXiv 1802.05957).** Read: Section 1, 2.1 eqs (6)-(8), 2.2 and Appendix A eqs (18)-(22), Section 4.1.1 Figs 3 and 10 and Fig 9. Skip: 2.3, Section 3 and App D, App B and C, E and F. Notation map: `W, σ(W)` = `W, σ₁`; `W̄_SN` = `W̄`; `ũ, ṽ` = `u, v`; `‖f‖_Lip` = `L`; `a_l` = `φ`. Key: eqs (18)-(19) and Algorithm 1; footnote 3 on conv reshaping. Claims: Lipschitz control with one hyperparameter at small cost (eq (7), Fig. 10); equal or better IS and FID than clipping, WN, orthonormal regularization and WGAN-GP (Figs 1, 2, Section 4.2); broader singular values (Fig. 3). No power-iteration ablation in the paper.

**Practical takeaway:** Use the Frobenius norm for weight decay and size summaries, and the spectral norm for amplification questions. Wrap layers with `torch.nn.utils.parametrizations.spectral_norm`, keep the vector between steps, treat the product of norms as a loose bound, measure real amplification, and get a conv layer's norm from its own forward and transposed functions.

**Check yourself:**
1. Singular values 3, 1, 1: spectral 3, Frobenius √11 ≈ 3.317, nuclear 5; spectral answers worst-case amplification.
2. 12 layers of norm 1.5: bound 1.5¹² ≈ 129.7; misaligned top directions, ReLU zeroing, and the bound covering adversarial inputs.
3. One persistent power round works because the weights move a little and each round shrinks the error by `(σ₂/σ₁)²`; a random restart underestimates (26.99 vs 38.22).

**Glossary terms:** Frobenius norm, Spectral norm, Nuclear norm, Induced matrix norm, Lipschitz constant, Spectral normalization, Submultiplicative

### A4 Randomized SVD and sketching
`/advanced/randomized-svd` · Advanced track · follows lesson 13 · Part 3 · chips: range finder, randomized SVD, power iterations, sketching
**Goal:** Compute a low-rank SVD of a huge matrix from a few random products, know when it is accurate, and use sketching to shrink least-squares problems.
**Time:** about 25 minutes
**Builds on:** 13 PCA and low rank, A1 Random projections and the Johnson-Lindenstrauss lemma
**Related:** A3 Matrix norms and the spectral norm
**Refresher:** (1) From 13: PCA is the SVD of centered data and the top `k` triplets are the best rank-`k` approximation. (2) From A1: a random Gaussian matrix keeps lengths and distances, so a few random combinations of columns carry the structure. (3) Related, A3: the spectral norm measures the approximation error and equals `σₖ₊₁` for the best one.
**Opening question:** A full SVD of a 200,000 by 768 matrix of SKU embeddings is slow and you only want the top 50 directions. Can you get them, nearly exactly, from a handful of random matrix products, and when does that fail?

#### Find the range, then factor
- Stage 1 (range finder): random `Ω` (`n × ℓ`, `ℓ = k + p`), sketch `Y = AΩ`, QR gives `Q` spanning nearly the column space. Stage 2: `B = QᵀA` is small (`ℓ × n`); its SVD `ŨΣVᵀ` gives `U = QŨ`, so `A ≈ UΣVᵀ`. A 3×3 example (`A = diag(3, 1, 0.1)`, `k = 2`, `p = 0`) is worked by hand: Gram-Schmidt on `Y`, `B`, singular values 2.993 and 0.995, error 0.243 against `σ₃ = 0.1`.
- Predict first: a few passes over `A` instead of `O(mn·min(m,n))`; the work is matrix products and thin QR, fast on GPUs and workable when `A` does not fit in memory. The gain is about `n/ℓ`.
- Note on rows versus columns (PCA directions are right singular vectors; libraries may transpose).
- Central equation: `Y = AΩ`, `Y = QR`, `B = QᵀA = ŨΣVᵀ`, `A ≈ (QŨ)ΣVᵀ`
> Figure: **Shapes in the scheme.** `A` (m×n), `Y`, `Q` (m×ℓ), `B` (ℓ×n) and the small SVD.
> Widget (built): **Two stages on a 3D point cloud (stages 0 to 3, spread, draw, view).** 36 points near a plane in `A` (3×36); steps: draw `Ω`, sketch `Y`, orthonormalize to `Q`, compare with the true top-2 plane; readouts give shapes, error against `σ₃` and the angle to the true plane.
> Running example: **Shelf counting: top 50 directions of the SKU catalogue.** 200,000 × 768, `k = 50`, `p = 10`, `ℓ = 60`; flop counts `2mnℓ ≈ 1.8e10` per product against `mn² ≈ 1.2e11` for the full SVD; V is the PCA basis for catalogue and query embeddings.
> How this goes wrong: **Different random matrix, or not enough columns.** Unfixed seed or exactly `k` columns; fix `random_state`, add 5 to 10 oversampling columns, check against an exact SVD on a subsample.

#### Why a few random vectors capture the range
- If `A` has rank `k`, `AΩ = U(ΣVᵀΩ)` and `VᵀΩ` is a random `k × ℓ` matrix of rank `k` with probability one, so the sketch spans the range. For near-rank-`k` matrices the tail `(A − A_k)Ω` leaks in; oversampling (`p` about 5 to 10) gives room, and Stage 2 keeps the top `k` of `ℓ` triplets.
- Result (Theorem 1.1): `E‖A − QQᵀA‖₂ ≤ [1 + 4√(k+p)/(p−1) · √min{m,n}] σ_{k+1}` and a probability form failing with probability at most `6p^{-p}`. The `√min{m,n}` is a loose worst case. `QQᵀA` is the projection onto `Q` (06) and the error is what the sketch missed; spectral norm from A3, `σ_{k+1}` optimal by Eckart-Young (A2).
> Widget (built): **Oversampling and the error (spectrum, k, p).** A 50×30 matrix with a chosen spectrum; for each `p` from 0 to 20, 10 random `Ω` give the rank-`k` error divided by `σ_{k+1}` as a strip plot with medians. Fast spectrum, `k = 5`: median 2.8 (worst 6.2) at `p = 0`, 1.03 at `p = 2`, 1.00 from `p = 5`.
> Derivation: **Why the small SVD gives the SVD of A.** `A = QQᵀA = QB`, `B = ŨΣVᵀ`, `U = QŨ` has orthonormal columns; if `Q` only nearly spans the range the error is exactly `(I − QQᵀ)A`. Insight: finding the subspace is the hard part, the rest is an exact small computation.
> Code: **rsvd.py.** 2000×500 matrix with `σᵢ = 0.7ⁱ`; shapes of `Omega`, `Y`, `Q`, `B`, `U`; top-10 singular value error 5e-4, spectral error ratio 1.00, timing against the exact SVD.

#### Power iterations for slowly decaying spectra
- Trouble: with a slowly decaying or plateau spectrum the tail dominates `AΩ`. `(AAᵀ)^q A = UΣ^{2q+1}Vᵀ`, so `Y = (AAᵀ)^q AΩ` has `σᵢ(Y) ∝ σᵢ(A)^{2q+1}` (a ratio of 2 becomes 8 at `q = 1` and 32 at `q = 2`), as power iteration (10B) sharpens an eigenvector.
- Quick refresher: double precision keeps 16 digits. Without QR between multiplications the sketch collapses onto the top direction (Algorithm 4.3 versus Algorithm 4.4, subspace iteration).
- Result (Theorem 1.2): factor `[1 + 4√(2 min{m,n}/(k−1))]^{1/(2q+1)}`; for 768 columns and `k = 50` the bracket 23.4 becomes 2.9 at `q = 1` and 1.9 at `q = 2`. Cost: `2q` more products with `A` or `Aᵀ`; scikit-learn advises more oversampling before more iterations.
- Central equation: `Y = (AAᵀ)^q AΩ`, `σᵢ(Y) ∝ σᵢ(A)^{2q+1}`
> Widget (built): **Power iterations sharpen the sketch (spectrum, q, QR toggle).** Bars of `(σᵢ/σ₁)^{2q+1}` on a log scale with the 1e-16 round-off line, and a strip plot of error ratios for `q = 0..4`. Plateau: median 2.0 at `q = 0`, 1.05 at `q = 1`. Wide spectrum without QR: about 4 at `q = 3`, about 20 at `q = 4`.
> How this goes wrong: **Power iterations without re-orthonormalizing.** Error rises with `q`; QR or LU between multiplications; sklearn `power_iteration_normalizer="auto"` is none for `n_iter ≤ 2`, then LU.
> Code: **power.py.** Strong-top, slow-tail matrix: error ratio 1.82, 1.41, 1.16, 1.06 for `q = 0..3`; wide spectrum at `q = 4`: 1.0 with QR, 21.5 without.
> In the wild (Machine learning libraries): **Randomized SVD in PCA libraries.** `PCA(svd_solver="randomized")` with `n_oversamples=10` and `iterated_power="auto"`; `randomized_svd(M, n_components, *, n_oversamples=10, n_iter="auto", ...)` returns `U, S, Vt`; `torch.svd_lowrank(A, q=6, niter=2)` returns `U, S, V` (V, not Vᵀ).
> Code: **libs.py.** Verified signatures and output shapes of the three library calls on a 5000×256 matrix; PCA and `randomized_svd` agree, `svd_lowrank` rank-30 error equals the exact one.

#### Sketching least squares
- Problem (07): `min ‖Ax − b‖` with `m ≫ n`. Sketch with a short random `S` (`s × m`, `n ≪ s ≪ m`) and solve `min ‖SAx − Sb‖`. Hand example: `a = (1,2,3,4)`, `b = (2,3,7,7)`, exact `c = 1.9`, row-pair sketch `c ≈ 1.846`, residual 1.6 percent above optimal.
- Predict first: the residual lives in the span of the `n` columns and `b` (dimension `n + 1`); a subspace embedding keeps lengths within `1 ± ε` (subspace version of A1). Result: `‖Ax̂ − b‖ ≤ (1+ε)/(1−ε) · min ‖Ax − b‖`, with `ε ≈ √((n+1)/s)` for a Gaussian `S`; in practice the squared ratio is near `1 + n/(s−n)`.
- In practice: use the sketched solution directly, or QR of `SA` as a preconditioner for an iterative solver. Dense Gaussian sketches cost a full product; CountSketch costs one pass.
- Central equation: `x̂ = argmin ‖SAx − Sb‖`, `‖Ax̂ − b‖ ≤ (1+ε)/(1−ε) min ‖Ax − b‖`
> Widget (built): **Sketched versus exact least squares (s, Gaussian or CountSketch, draw).** 2000 noisy points, line fit (`n = 2`); exact and sketched lines, and the residual ratio against `s` for 10 sketches per size with medians.
> Code: **sketch_solve.py.** `A` `(100000, 50)`, dense Gaussian `S` (500 × 100000, applied in blocks) and a CountSketch; residual ratios 1.055 and 1.066, coefficient errors 0.17 and 0.18; timings show the dense sketch slower than the exact solve at `n = 50` and the sparse one faster.
> How this goes wrong: **Trusting the coefficients of a sketched fit.** The guarantee is on the residual, not on `x`; use the sketch as a preconditioner for exact coefficients.
> In the wild (Scientific computing): **Sketch-based least-squares solvers.** Blendenpik (Avron, Maymounkov, Toledo, 2010) and LSRN (Meng, Saunders, Mahoney, 2014).

> Further reading: (1) Halko, Martinsson and Tropp, arXiv 0909.4061. (2) Martinsson and Tropp, Randomized Numerical Linear Algebra: Foundations and Algorithms, arXiv 2002.01387. (3) Woodruff, Sketching as a Tool for Numerical Linear Algebra, arXiv 1411.4357.
> Reading the paper: **Halko, Martinsson and Tropp, 2011.** Read: Sections 1.1 to 1.3, Theorem 1.1 (Section 1.5), Theorem 1.2 and the prototype (Section 1.6), Algorithms 4.1, 4.3, 4.4 and 5.1, Sections 4.2 and 4.3, Sections 6.1 to 6.3. Skip: Sections 2 and 3, 5.2 to 5.5, Part III (Sections 8 to 11). Notation map: `A*` is `Aᵀ`; `Ω`, `Y`, `Q`, `B`, `k`, `p`, `ℓ`, `q` are ours. Key part: Algorithm 4.1 with Theorem 1.1 (`p − 1` in the denominator), then Algorithm 4.4. Claims: faster, more accurate and more robust than classical methods (Sections 1.4, 6, 7); modest factor times `σ_{k+1}` with failure probability `p^{-p}` (Theorem 1.1, Section 10); power iterations take the 1/(2q+1) power of the factor (Theorem 1.2, Section 10.4).

**Practical takeaway:** For a large matrix where you need only the top `k` singular triplets, use the randomized scheme (`PCA(svd_solver="randomized")`, `randomized_svd` or `torch.svd_lowrank`) with `p = 10`, add one or two power iterations with QR or LU between them if the spectrum is flat, and check the error against an exact SVD on a subsample. Sketch tall least-squares problems to 10 to 100 times `n` rows with a sparse sketch, and precondition an iterative solver with it when you need accurate coefficients.

**Check yourself:**
1. Why does a random `n × (k+p)` matrix not need to know anything about `A` to find its top-`k` range, and what does the extra `p` buy?
2. Your embedding matrix has a nearly flat spectrum and the randomized SVD error is large. What do you change, what does it cost, and why re-orthonormalize between multiplications?
3. Least squares with 10⁷ rows and 100 columns: roughly how many rows should the sketched problem have, and what residual guarantee do you get?

**Glossary terms:** Range finder, Sketching, Oversampling, Randomized SVD, Subspace embedding, CountSketch

### A5 Kronecker products and the vec trick
`/advanced/kronecker-and-vec` · Advanced track · follows lesson 15A · chips: vec, Kronecker product, vec trick, K-FAC
**Goal:** Flatten matrix equations into ordinary vector ones with vec and the Kronecker product, so that matrix gradients become plain Jacobians and Kronecker-factored optimizers make sense.
**Time:** about 25 minutes
**Builds on:** 02T Arrays and tensors, 15A Matrix gradients
**Related:** 16A Curvature and Newton's method
**Refresher:** (1) From 02T: reshape reads and writes in row-major order by default, and a flatten is a view or a copy. (2) From 15A: the gradient with respect to a matrix has the matrix's shape, and one example's layer gradient is the outer product g xᵀ. (3) From 14: a Jacobian has one row per output and one column per input.
**Opening question:** The Jacobian of a matrix-valued function with respect to a matrix input is a four-index object. How do you turn it into the ordinary Jacobian, and why does a second-order optimizer for a layer W only need two small matrices instead of one huge one?

#### Flattening a matrix: vec
- vec stacks the columns of an m×n matrix into a vector of length mn; ‖vec(X)‖₂ = ‖X‖_F (both √91 for the 3×2 example 1..6). Hand case: X = [[1,2],[3,4],[5,6]] gives vec = (1,3,5,2,4,6) while NumPy gives (1,2,3,4,5,6) = vec(Xᵀ).
- Answers the 02T Go deeper: column-major (Fortran, MATLAB, Julia, R; math because a matrix is a list of columns) versus row-major (C, NumPy). `X.reshape(-1)` is a view of a C array; vec(X) must read with a stride and copies. PyTorch has no order argument, so `X.T.reshape(-1)`.
- Central equation: `vec(X) = [x₁; …; xₙ]`, `X.reshape(-1) = vec(Xᵀ)`.
> Widget (built): **Vec stacker (modes: column-major, row-major).** Editable 2–3 by 2–3 matrix with colored columns; Step unrolls entries one by one into the tall vector, with the matching reshape call and a note on which order is vec(Xᵀ).
> How this goes wrong: **vec in code is the transpose of what NumPy gives you.** Symptom: the vec trick check fails by O(1) on random X and passes on symmetric X. Cause: `X.reshape(-1)` is row-major. Fix: `order="F"` or `X.T.reshape(-1)`; test with a random non-square X.
> Code: **vec_flatten.py.** The three flattenings, shapes, view versus copy via np.shares_memory, ‖vec‖ = ‖X‖_F, and the torch spelling.

#### The Kronecker product
- A ⊗ B replaces each aᵢⱼ by aᵢⱼB; shape (mp)×(nq). Hand case: A = [[1,2],[3,−1]], B = [[1,0],[2,1]] gives the 4×4 matrix with blocks 1B, 2B, 3B, −1B. A 1000×1000 pair gives 10¹² entries, 8 TB in float64.
- Mixed product rule (A⊗B)(C⊗D) = AC⊗BD, transpose, inverse (A⁻¹⊗B⁻¹), eigenvalues λᵢμⱼ with eigenvectors u⊗w.
- Central equation: `A ⊗ B = [aᵢⱼ B]`
> Widget (built): **Kronecker block builder.** Editable 2×2 A and B; the 4×4 product with the four blocks outlined, Step highlights one block at a time with its scalar; a Select for layer size n gives the entry and byte count of A⊗B against its stored factors.
> Running example: **Separable blur on a fall-detection frame.** Blur = B_v I B_hᵀ = (B_h ⊗ B_v) vec(I); two passes cost 2k multiplications per pixel against k² (10 against 25 for k = 5).
> Code: **kron_rules.py.** np.kron shape (8, 15), mixed product and transpose rules to 4e-16, eigenvalues are pairwise products, and the separable Gaussian blur equals the 48×48 Kronecker matrix to 2e-16.
> In the wild (Vision): **Separable image filters.** cv::sepFilter2D filters every row with kernelX, then every column with kernelY.

#### The vec trick
- vec(AXB) = (Bᵀ ⊗ A) vec(X); B transposes and sits on the left because each output column j is Σₖ B_kj A xₖ. Hand case: A = [[1,1],[0,1]], X = [[1,2],[3,4]], B = column swap gives vec(AXB) = (6,4,4,3), matched by the 4×4 Kronecker matrix times (1,3,2,4).
- The four-index Jacobian of Y = AXB flattens to the mq×np matrix Bᵀ⊗A; the gradient ∇_X L = Aᵀ G Bᵀ is (B ⊗ Aᵀ) vec(G), which is the 15A formula as the transposed Jacobian. Never form the Kronecker matrix: mnp + mpq multiplications on the left side against an mq×np matrix.
- Central equation: `vec(AXB) = (Bᵀ ⊗ A) vec(X)`
> Derivation: **Column by column: why B transposes.** Column j of AXB is A X b_j = Σₖ B_kj A xₖ; stacking j puts B_kj A in block (j, k), which is (Bᵀ)_jk A.
> Widget (built): **Vec trick checker (modes: column-major vec, NumPy row-major flatten).** Sliders for m, n, p, q; three strips show vec(AXB), (Bᵀ⊗A) vec(X) and their difference; Step redraws random integer matrices; the toggle switches to row-major so the difference becomes non-zero. Readout gives shapes, Kronecker size, multiplication count and the max difference.
> Code: **vec_trick.py.** Identity true with order F, false with row-major; torch.autograd.functional.jacobian of shape (3, 2, 4, 5) reordered by permute(1, 0, 3, 2) to (6, 20) equals kron(B.T, A); AᵀGBᵀ = Jᵀ vec(G); timing at n = 10, 20, 40 (Kronecker side 20 MB and tens of ms at n = 40).

#### Kronecker-factored curvature: K-FAC and Shampoo
- One example: G = g aᵀ, vec(G) = a ⊗ g by the vec trick, so the layer Fisher block F = E[aaᵀ ⊗ ggᵀ] is mn×mn. K-FAC moves the expectation inside: F ≈ Σ_a ⊗ Σ_g (Σ_a = E[aaᵀ] n×n, Σ_g = E[ggᵀ] m×m) and F⁻¹vec(∇W) ≈ vec(Σ_g⁻¹ ∇W Σ_a⁻¹). Quick refresher: E[uv] ≠ E[u]E[v] unless independent (pairs (1,3), (3,1)).
- Table: full block (mn)² against n² + m² for 512→1, 1024→512 (2.7·10¹¹ against 1.3·10⁶), 2048→2048, 4096→4096. A one-output head gains nothing.
- Shampoo (Gupta, Koren and Singer 2018, Algorithm 1): L_t = L_{t-1} + GGᵀ, R_t = R_{t-1} + GᵀG, W ← W − η L^(−1/4) G R^(−1/4) = preconditioning by (R⊗L)^(−1/4) applied through the vec trick; for one gradient UΣVᵀ the step is UVᵀ.
- Central equation: `F ≈ Σ_a ⊗ Σ_g; F⁻¹ vec(∇W) = vec(Σ_g⁻¹ ∇W Σ_a⁻¹)`
> Widget (built): **Kronecker curvature on a tiny layer.** A 2×3 layer, exact 6×6 Fisher from 1500 simulated examples next to Σ_a⊗Σ_g and the absolute difference as heatmaps; slider ρ couples gradient size to the first activation (Step sweeps 0 to 1.2). Relative error is 5% at ρ = 0, 24% at 0.3, 61% at 0.6, 84% at 1; the readout also gives the angle between the exact and approximate steps (damping 0.05).
> Table: **Entries of the full layer curvature block against its two Kronecker factors.**
> Running example: **Food portion estimation.** The 512→1 gram head is too small to need K-FAC; the 2048×2048 backbone projection is where it pays.
> Code: **kron_precond.py.** L^(−1/4) G R^(−1/4) with eigh equals (R^(−1/4) ⊗ L^(−1/4)) vec(G) to 5e-16, step singular values all 1; Fisher of a 4×6 layer against Σ_a⊗Σ_g: 0.049 relative error if independent, 0.634 if coupled; factored versus dense damping differ by 0.010.
> How this goes wrong: **Treating the factored inverse as exact.** Symptom: divergence or stalls. Cause: crude approximation, noisy factors, no damping (damping the product is not damping the factors). Fix: damp each factor (paper eq. 7), refresh inverses rarely, compare with a dense solve on a small layer.
> In the wild (Deep learning): **K-FAC and Shampoo in practice.** Distributed Shampoo (Shi et al. 2023) reports at most 10% per-step overhead against diagonal-scaling optimizers.

> Further reading: (1) Van Loan, *The ubiquitous Kronecker product* (JCAM 2000). (2) Gupta, Koren and Singer, *Shampoo* (2018). (3) *The Matrix Cookbook*, Petersen and Pedersen.
> Reading the paper: **Martens and Grosse, 2015 (arXiv 1503.05671).** Read: Section 1, Section 2 (2.1, 2.2), Section 3 with equation (1) and Section 3.1 (equation 2, independence), Section 4.2, Section 5, Section 6.3 equation (7), Section 13 (Figures 10 and 11). Skip: 4.1 and 4.3, 6.4 to 6.6, Sections 10 to 12, appendices; the paper has no convolution extension. Notation map: ā → a, g → g, Ā → Σ_a, G → Σ_g, vec(uvᵀ) = v⊗u. Key figure: equation (1) and Figure 2 (exact Fisher, approximation, difference). Claims: faster than tuned SGD with momentum on three autoencoder problems (Figures 10 and 11); not significantly faster without momentum.
**Practical takeaway:** Vec a matrix unknown, use the vec trick to find the plain Jacobian, implement the cheap left side and never build the Kronecker matrix. Write vec as `X.T.reshape(-1)` or `order="F"` and test with a random non-square X. Read K-FAC and Shampoo as two small matrices on the left and right of the gradient; they pay only for layers with large inputs and outputs.
**Check yourself**
1. The vec trick check fails with `X.reshape(-1)` for random X but passes for symmetric X. Why, and what is the smallest fix? (Row-major computes vec(Xᵀ); use order="F" or the row-major form vec(Yᵀ) = (A ⊗ Bᵀ) vec(Xᵀ).)
2. A layer has 1024 inputs and 512 outputs. Compare the entries of its full curvature block with the two K-FAC factors, and name the assumption. (2.7·10¹¹ against 1,310,720, about 2·10⁵ times fewer; independence of activation products and gradient products.)
3. A 2D filter is a Kronecker product of two 5-tap kernels. Multiplications per pixel versus dense 5×5, and what if it is not separable? (10 against 25; rank above 1, so use a rank-r SVD approximation at 10r per pixel.)
**Glossary terms:** Vec operator, Kronecker product, Vec trick, K-FAC, Fisher block, Shampoo, Separable filter

### A6 The matrix exponential and Lie groups for rotations
`/advanced/lie-groups` · Advanced track · follows lesson 16B · chips: matrix exponential, SO(3), so(3), axis-angle, manifold optimization
**Goal:** See why rotations cannot be added or averaged like vectors, how the matrix exponential turns a small axis-angle vector into a rotation, and how pose optimizers update rotations without breaking them.
**Time:** about 30 minutes
**Builds on:** 08 Orthogonal matrices, 16B Gauss-Newton and Levenberg-Marquardt
**Related:** 10B Eigenvalues in action, D1 The camera matrix
**Used in the CV course:** 03.1 Two-view geometry; advanced track: 07B Tracking and 3D from motion, 10E.2 Diffusion, VLA and video policies
**Refresher:** (1) From 08 (Rotations in 3D): RᵀR = I, det +1, the set SO(3). (2) From 16B (Gauss-Newton): linearize, solve, add the step; adding is what this lesson replaces.
**Opening question:** A phone moves while you track a person for fall detection and its orientation is a 3×3 rotation matrix. What does adding a Gauss-Newton step do to it, and how do you update it with a plain three-number step?

#### Why you cannot add rotations
- Average of Rz(+90) and Rz(-90) is diag(0,0,1), singular; the sum of rotations leaves SO(3), products stay in. Euler angles: gimbal lock at pitch ±90 (a 1° turn needs about 1/cos(pitch) degrees of angle change). SO(3) is a Lie group.
- Central equation: `R₁R₂ ∈ SO(3), but R₁ + R₂ ∉ SO(3) in general`
> Widget (built): **Add two rotations (modes: average two rotations, Euler angles near gimbal lock).** Sliders for two z rotations show the filled average square against the dashed product, with orthogonality error and determinants; the second mode plots the Euler-angle change per degree of real turn against pitch.
> How this goes wrong: **A rotation that drifts off SO(3).** RᵀR − I around 1e-3 after thousands of updates; fix: exact Exp, renormalize, log the error.
> Code: **sum_of_rotations.py.** Sum, average and product of rotations with orthogonality error and determinant; average via Log and Exp.

#### The matrix exponential
- Power series; dx/dt = Ax gives x(t) = e^(At) x(0); worked by hand: diag(1,2) and J = [0 -1; 1 0] giving e^(tJ) = rotation; det e^A = e^(tr A); skew A gives orthogonal e^A; e^(A+B) ≠ e^A e^B for non-commuting A, B. Quick refresher on dx/dt = ax.
- Central equation: `e^A = I + A + A²/2! + …`
> Widget (built): **Flow of dx/dt = Ax (modes: presets skew, symmetric, spiral, shear, custom entries; field on or off).** The unit square and the trajectories of its corners under e^(At) with a time slider; det and orthogonality error in the readout.
> Code: **expm_series.py.** 20-term series vs scipy.linalg.expm, det identity, three different products for non-commuting A, B.

#### so(3) and SO(3): axis-angle as a tangent vector
- so(3) as skew matrices, hat map and cross product (hand check with ω = ẑ), axis-angle vector, Exp, Rodrigues, Log with the π wrap and the sin θ division.
- Central equation: `Exp(θn) = I + sin θ [n]ₓ + (1 − cos θ) [n]ₓ²`
> Derivation: **Rodrigues' formula from the power series.** K³ = −K, odd and even powers give sin θ and 1 − cos θ.
> Widget (built): **Axis-angle explorer.** Axis azimuth and elevation and angle sliders (angle sweeps 0 to 360°); the rotated frame, axis, arc, hat matrix, orthogonality error and Log round trip; the Log wrap above 180° shows in the readout.
> Running example: **Fall detection with a moving phone: pose deltas.** R_{k+1} = R_k Exp(ω_k Δt); 0.02 rad per step at 100 Hz.
> Code: **hat_exp_log.py.** hat, Rodrigues vs expm, Log via scipy Rotation.as_rotvec, 5000 gyro steps with Exp vs first-order update.

#### Optimizing on a manifold: perturb, solve, retract
- Right (local) perturbation R ← R Exp(δ), left conversion φ = Rδ; hand-worked Jacobian J_i = −R[p_i]ₓ of shape (3N, 3), JᵀJ = Σ(|p|²I − ppᵀ), two-point step δ = (0,0,1); retraction; SE(3) step is a 6-vector.
- Central equation: `R_{k+1} = R_k Exp(δ), δ = argmin ‖r₀ + Jδ‖²`
> Figure: **Retraction on a curved set.** Tangent step, off-set point R + δ, retraction R Exp(δ).
> Widget (built): **Rotation fitting on the manifold (modes: R ← R Exp(δ), additive R + R[δ]ₓ).** Step runs one Gauss-Newton iteration; points, residual lines, and a log strip of cost and orthogonality error.
> How this goes wrong: **Mixing left and right perturbations.** Fix: same convention, finite-difference the shipped update, φ = Rδ.
> Code: **gn_rotation.py.** Two-point hand example and a 50-point fit with shapes (50, 3), (150,), (150, 3), (3,).
> In the wild (Robotics): **SLAM, visual-inertial odometry and bundle adjustment.** Ceres Manifold Plus/Minus, GTSAM Rot3 retract (default may be Cayley), Forster et al. preintegration.
> In the wild (Robotics): **Robot arms: the product of exponentials.** Modern Robotics chapter 4.

> Go deeper: none (advanced lesson).
> Further reading: (1) *Modern Robotics*, Lynch and Park, chapters 3 and 4. (2) Forster, Carlone, Dellaert, Scaramuzza, On-Manifold Preintegration (arXiv 1512.02363).
> Reading the paper: **Solà, Deray and Atchuthan, 2018** (arXiv 1812.01537). Read I, II-A to II-E, II-I, App. B-A, V-B; skip II-F to II-H, III, IV, App. C to E, V-A. Notation map covers X, τ, hat, Exp/Log, ⊕ (25), ⊖ (26), Ad_R = R (139). Key figure: Fig. 6 and eq. (25). Claims: uniform Lie-group calculus (derivations, appendices), same algorithm in 2D and 3D (Sec. V, 2D examples only), library manif.
**Practical takeaway:** Never add rotations. Solve for a three-number δ and update R ← R Exp(δ); right perturbation by default, finite-difference the shipped update; log ‖RᵀR − I‖ and renormalize past about 1e-10.
**Check yourself**
1. Why is (R₁ + R₂)/2 a bad average, and how do you average with Log and Exp?
2. What property of [n]ₓ stops Rodrigues' series after two terms?
3. A pose optimizer lowers the cost and then oscillates. Name two causes from this lesson and how to test each.
**Glossary terms:** Lie group, Matrix exponential, Lie algebra, Skew-symmetric matrix, Rodrigues' formula, Retraction, Right perturbation, Axis-angle vector (and a link to Gimbal lock from lesson 08)

### A7 Sparse matrices and the Schur complement
`/advanced/sparse-and-schur` · Advanced track · follows lesson 16B · chips: sparsity, CSR, Schur complement, bundle adjustment, marginalization
**Goal:** Store and multiply sparse matrices, eliminate a block of unknowns with the Schur complement, and see why bundle adjustment solves for thousands of points in seconds.
**Time:** about 25 minutes
**Builds on:** 16B Gauss-Newton and Levenberg-Marquardt
**Related:** 17 Numerics, D1 The camera matrix, A6 Lie groups
**Used in the CV course:** 03.2 Stereo, SfM and SLAM; advanced track: 07B Tracking and 3D from motion
**Refresher:** (1) From 16B: each step solves (JᵀJ + λI)δ = −Jᵀr. (2) From 04: elimination subtracts row multiples; dense solves cost n³. (3) From A6: a camera rotation is updated by R ← R Exp(δ), a 3-number step.
**Opening question:** A bundle adjustment with 200 cameras and 100,000 points has 301,200 unknowns and a normal matrix of about 9×10¹⁰ entries, yet solvers finish in seconds. Which entries are zero, and how do you shrink the system to just the cameras?

#### Sparsity is structure
- Each residual (one point in one image) depends on one camera (6 unknowns: 3 rotation step, 3 translation) and one point (3 unknowns). Jacobian blocks per observation: A_ij 2×6, B_ij 2×3, 9 non-zeros per row. JᵀJ = [[U, W], [Wᵀ, V]] with U (6×6 per camera, block diagonal), V (3×3 per point, block diagonal) and W (6×3 where seen). Pose graphs and grid Laplacians likewise.
- Worked by hand: 2 cameras, 3 points, scalar blocks: the 4×5 Jacobian pattern and the 5×5 pattern of JᵀJ, deriving the rule from "columns share a row".
> Widget (built): **Sparsity pattern viewer (bundle adjustment JᵀJ, pose graph chain with loop closure, grid Laplacian).** Spy plot with non-zeros coloured by block, size sliders, Step sweeps the size, percentage of non-zeros in the readout.
> Running example: **Food portion estimation.** 30 frames, 5,000 points, 40,000 observations: J is 80,000 × 15,180 with 720,000 non-zeros; the normal matrix would be 1.8 GB dense.

#### Storing and multiplying sparse matrices
- COO versus CSR on a 4×4 example (data, indices, indptr table), matvec by hand (9, 4, 18, 31), cost O(nnz) versus O(n²). Fill-in: elimination links all neighbours of the pivot; arrowhead hub first gives 28 fill entries, hub last none; orderings (minimum degree, reverse Cuthill-McKee, nested dissection from Triggs §6.3; COLAMD in SciPy).
- Central equation: `cost(Ax) = O(nnz(A))`
> Table: **CSR arrays of the 4×4 example.**
> Widget (built): **Fill-in during elimination (arrowhead 9, grid 4×4; orders: as numbered, reversed, minimum degree).** Step eliminates one variable in the chosen order; matrix drawn in elimination order; fill-in counts per step and at the end.
> How this goes wrong: **Densifying a sparse matrix by accident.** Symptom: out-of-memory or a minutes-long solve. Cause: `.toarray()`, dense inverse, item assignment into CSR. Fix: build in COO, convert once, never invert, print shape, nnz, format.
> How this goes wrong: **Eliminating the hub first.** Symptom: factors hundreds of times larger than nnz(A). Cause: elimination in numbering order with a hub early. Fix: fill-reducing ordering, highly connected variables last (Triggs §12).
> Code: **csr_basics.py.** COO to CSR for a 2000×2000 grid Laplacian, array shapes, matvec versus dense to 1e-15, timing and memory.
> Code: **fill_in.py.** SuperLU on a 1000×1000 arrowhead: hub first 1,001,000 factor non-zeros, hub last 3,998, COLAMD 3,998.

#### The Schur complement: eliminate a block
- Worked by hand: 3x + y = 2, x + 2y = 1 gives 2.5x = 1.5, x = 0.6, y = 0.2. Blocks: (A − BD⁻¹C)x = f − BD⁻¹g; cheap when D is block diagonal; S can be denser than A. Second life: Schur complement of a precision matrix is the marginal precision; A alone is the conditional precision; marginalization in filters and sliding-window SLAM. Quick refresher on precision and covariance.
- Central equation: `(A − BD⁻¹C) x = f − BD⁻¹ g`
> Derivation: **Block elimination in two lines** (solve row 2 for y, substitute into row 1, collect).
> Widget (built): **Schur complement on a 2×2 block system (modes: solve as two lines in the x-y plane with Step through elimination; Gaussian precision matrix with marginal and conditional variance).** Sliders a, b, d, f, g.
> Code: **schur_dense.py.** Random SPD 10×10 split 4+6, reduced solve versus full (2.8e-17), S equals inverse of the top-left block of the inverse.

#### Bundle adjustment: marginalize the points
- Cameras c then points p; (U − W V⁻¹ Wᵀ)δ_c = e_c − W V⁻¹ e_p; back-substitute δ_p = V⁻¹(e_p − Wᵀδ_c). Shapes 6C×6C, 6C×3P, 3P×3P. LM damping keeps the block structure. S has a block (i, j) exactly when cameras i and j share a point. Worked by hand: 2 cameras, 3 points, scalar blocks: S = [[1.5, −0.5], [−0.5, 1.5]], δ_c = (0.25, −1.25), δ_p = (1.5, 0.75, 3.25). Forming JᵀJ blockwise versus the lesson 16B warning.
- Central equation: `(U − W V⁻¹ Wᵀ) δ_c = e_c − W V⁻¹ e_p`
> Widget (built): **Bundle adjustment Schur solver (visibility modes: every camera sees every point; each point seen by 3 neighbouring cameras).** Full H and reduced S as spy plots, block sizes, nnz, rough flop ratio; Step sweeps the number of points.
> Running example: **Shelf counting.** 300 frames, 30,000 features: 91,800 unknowns, a 1,800×1,800 reduced system.
> Code: **ba_schur.py.** 5 cameras × 6, 40 points × 3, J (240, 150) with 2,160 non-zeros, blocks (30,30), (30,120), (120,120), S 684/900 non-zero, spsolve versus Schur to 1.7e-14.
> How this goes wrong: **A singular reduced system: gauge freedom.** Symptom: Cholesky of S fails or cameras drift. Cause: 7 gauge directions (Triggs §9). Fix: fix the gauge.
> In the wild (3D vision): **Ceres Solver: DENSE_SCHUR, SPARSE_SCHUR and ITERATIVE_SCHUR.**
> In the wild (Robotics): **Marginalization in sliding-window visual-inertial odometry** (VINS-Mono, Section VI-D).

> Further reading: (1) *Direct Methods for Sparse Linear Systems*, Davis, SIAM 2006. (2) *Bundle Adjustment in the Large*, Agarwal, Snavely, Seitz and Szeliski, ECCV 2010.
> Reading the paper: **Triggs, McLauchlan, Hartley and Fitzgibbon, Bundle Adjustment: A Modern Synthesis (LNCS 1883, 2000).** Read: §1, §4.5, §5 and Fig. 3, §6.1 eqs (16), (19), (20), §6.3 and Fig. 4, §12. Skip: §2, §3, most of §7 to §11, appendices. Notation map: H_CC = U, H_SS = V, H_CS = W, g_C, g_S = e_c, e_p, reduced H̄_CC = S; eq (16) complements on the first block. Key figure: Fig. 3 and eq (20). Claims: structure exploitation is what makes BA practical (§4.5, §5, §6, §12); ordering changes fill-in (Fig. 4); first-order methods slow on weak geometry (Fig. 6).
**Practical takeaway:** Look at the sparsity pattern first, print shape, nnz and format, keep CSR or CSC, never invert or densify, let the library reorder, and eliminate the cheap block with the Schur complement. Use a solver with a Schur option and fix the gauge.
**Check yourself**
1. A matrix has 10⁶ rows and 5 non-zeros per row. Multiplications per matvec versus dense?
2. Why is V⁻¹ cheap in the reduced camera system, and what would break that?
3. Why does marginalizing a variable make a sparse precision matrix denser, and what does that say about fill-in?
**Glossary terms:** Sparse matrix, CSR format, COO format, Fill-in, Schur complement, Precision matrix, Marginalization, Reduced camera system, Gauge freedom

### A8 Iterative solvers: power iteration, conjugate gradient and Lanczos
`/advanced/iterative-solvers` · Advanced track · follows lesson 17 · chips: matrix-free, power iteration, conjugate gradient, Krylov subspace, Lanczos
**Goal:** Solve systems and find extreme eigenvalues when you can only multiply by the matrix, and know how fast power iteration, conjugate gradient and Lanczos converge and why.
**Time:** about 30 minutes
**Builds on:** 11 Symmetric matrices, 17 Numerics
**Related:** 10B Eigenvalues in action, 16A Curvature and Newton, A7 Sparse matrices and the Schur complement
**Refresher:** (1) From 11: symmetric positive definite matrices make bowls. (2) From 17: the condition number and why not to invert. (3) From 10B: power iteration pulls toward the dominant eigenvector.
**Opening question:** The Hessian of a network with 10⁷ parameters cannot be stored, yet you can ask for its largest eigenvalue. With only v ↦ Av, how far can you get on solving Ax = b and on eigenvalues, and how fast?
> Running example: **Shelf-counting detector with 25 million weights.** The Hessian would have about 6×10¹⁴ entries (5 PB in float64), but a Hessian-vector product costs about two backward passes, so its top eigenvalue (sharpness) is reachable.

#### When you can only multiply
- Matrix-free problems: a function v ↦ Av and nothing else (network Hessian, huge sparse system, an operator defined by a pipeline). Everything computable lives in span{v, Av, A²v, ...}.
- Worked by hand: A = [[3,1],[1,2]], b = (1, 0.5). Ab = (3.5, 2), A²b = (12.5, 7.5) = 5Ab − 5b, so A⁻¹b = b − Ab/5 = (0.3, 0.1) from two multiplies, no entry of A read.
- Hessian-vector product by double backprop, about two backward passes, memory O(P); by hand on L = w₁² + w₁w₂ + w₂².
- Central equation: `Hv = ∇_w(∇_w L(w)ᵀ v)`
> Widget (built): **A matrix you can only multiply by (Probe, Chain).** Probe: choose the direction of v, see Av, a trail of earlier answers (the ellipse), a probe counter, R(v) and the residual ‖Av − R(v)v‖ that flags an eigenvector. Chain: Step shows b, Ab, A²b, A³b as directions swinging toward the hidden top eigenvector, and from two multiplies solves Ax = b in 2D with the check |Ax − b|.
> Code: **hvp.py.** HVP for a 26-parameter MLP with two autograd.grad calls; shapes (26,), H (26, 26); agrees with the full Hessian to 4e-16 and with a finite difference to 5e-11.

#### Power iteration, properly
- Error in direction shrinks like |λ₂/λ₁|ᵏ; worked by hand on diag(1, 0.5): tangent halves, Rayleigh errors 0.25, 0.1, 0.0294 head for 0.25.
- Result: Rayleigh quotient error is the square of the direction error (flat spot of R).
- Remedies: shift A − σI (0.97 becomes 0.85 for a spectrum in [0.8, 1] with σ = 0.8), deflation, inverse iteration (a solve with A − σI, converges to the eigenvalue nearest σ).
- Central equation: `‖v_k − u₁‖ = O(|λ₂/λ₁|ᵏ), R(v) = vᵀAv / vᵀv`
> Widget (built): **Power iteration races (spectrum Select, shift slider, Lanczos toggle, iteration slider).** Log-scale error of the vector and of R(v) against iteration, with dashed lines ratio^k and ratio^(2k); spectra separated, clustered, opposite signs; optional Lanczos Ritz error curve.
> How this goes wrong: **Power iteration stalls on a near tie.** Symptom: eigenvalue estimate looks converged, vector still moves. Cause: ratio near 1 (or opposite signs), R(v) is accurate to the square of the direction error. Fix: monitor ‖Av − R(v)v‖, shift, or use Lanczos.
> Code: **power_rate.py.** 200×200 matrix with λ = 1, 0.97, cluster in [0.8, 0.9]; measured ratios 0.9701 (vector) and 0.9411 (R(v), predicted 0.9409); shifted run reaches 9e-8 after 100 steps against 4e-2.

#### Conjugate gradient
- SPD solve as minimizing ½xᵀAx − bᵀx; steepest descent zigzags; CG uses A-orthogonal directions, four stored vectors, one product per step.
- Worked by hand (Shewchuk's example): A = [[3,2],[2,6]], b = (2, −8), two steps to x = (2, −2): α₀ = 68/332, β₀ = 0.2561, p₀ᵀAp₁ = 0.
- Result: energy-norm bound with (√κ − 1)/(√κ + 1); κ = 10⁴ and a 10⁻⁶ reduction: about 726 CG steps against about 69,000 for steepest descent.
- Preconditioning: M ≈ A cheap to apply (Jacobi, incomplete Cholesky); M must be SPD.
- Central equation: `‖x_k − x*‖_A ≤ 2((√κ − 1)/(√κ + 1))ᵏ ‖x₀ − x*‖_A`
> Derivation: **Why A-orthogonal directions make minimization separable.** f(x* + e) = f* + ½eᵀAe; with A-orthogonal p_i, e = Σ c_i p_i makes the energy Σ ½ c_i² p_iᵀAp_i, n independent 1D bowls.
> Widget (built): **Steepest descent versus CG (2D bowl paths, 40-unknown error curves).** Paths: κ slider and iteration slider on contours, SD zigzag against CG landing in 2 steps. Curves: scaled 1D Laplacian with a row-scale-spread slider and a Jacobi toggle; SD, CG, and both bounds on a log axis, with κ in the readout.
> Code: **cg_poisson.py.** 12-line CG and scipy.sparse.linalg.cg on a badly scaled 2D Poisson system of 10⁴ unknowns: both 3246 iterations; diagonal preconditioner via the M argument 319.
> How this goes wrong: **CG on a matrix that is not positive definite.** Symptom: residual stalls or jumps, α negative or huge. Cause: pᵀAp ≤ 0. Fix: check pᵀAp each step, stop (truncated Newton) or damp A + λI.
> In the wild (Deep learning): **Hessian-free optimization: CG inside a training step.** Martens, ICML 2010.
> In the wild (3D vision): **Preconditioned CG inside bundle adjustment.** Agarwal, Snavely, Seitz, Szeliski, ECCV 2010; Ceres ITERATIVE_SCHUR.

#### Krylov subspaces and Lanczos
- K_k = span{v, ..., A^(k−1)v}; CG is the best solution in it, power iteration keeps one vector; Lanczos three-term recurrence gives orthonormal Q_k and tridiagonal T_k; Ritz values lock on at the two ends of the spectrum first (a polynomial of degree k is small inside and large outside).
- Loss of orthogonality in floating point creates ghost copies of converged eigenvalues; libraries reorthogonalize or restart (ARPACK's implicitly restarted Lanczos behind eigsh).
- Central equation: `K_k(A, v) = span{v, Av, ..., A^(k−1)v}, Q_kᵀ A Q_k = T_k`
> Widget (built): **Ritz values appear (floating point toggle, Step/Play over k).** One row of Ritz values per step on a 30×30 spectrum; green when matched to a true eigenvalue, pink ghosts after orthogonality is lost; readout of max|QᵀQ − I|.
> Table: **Power iteration, CG and Lanczos compared** (what each finds, products per step, vectors stored, governing quantity).
> Code: **eigsh_hessian.py.** eigsh(op, k=3, which="LA", v0=ones) on a LinearOperator over an HVP: top-3 eigenvalues 4.134618, 2.011622, 1.103406 in 36 matvecs, matching the dense Hessian; power iteration comparison; the Hessian is indefinite (smallest −0.839).
> How this goes wrong: **eigsh returns slightly different eigenvalues on every run.** Symptom: third digit changes. Cause: random v0 with loose tol, or a matvec that is not one fixed matrix (minibatch, dropout, train-mode batch norm). Fix: pass v0, tol=0, eval mode, fixed data, check symmetry.
> In the wild (Deep learning): **Hessian spectra of neural networks.** PyHessian (Yao et al., IEEE BigData 2020): power iteration for top eigenvalues, Hutchinson for trace, stochastic Lanczos quadrature for density.

> Further reading: (1) Trefethen and Bau, *Numerical Linear Algebra* (SIAM, 1997), Lectures 36 (The Lanczos Iteration) and 38 (Conjugate Gradients). (2) scipy.sparse.linalg.eigsh documentation.
> Reading the paper: **Shewchuk, An Introduction to the Conjugate Gradient Method Without the Agonizing Pain (edition 1¼, 1994).** Read: Sections 3, 4, 7.1, 8, 9 (bound in eqs 50 to 52, Fig. 34), 12 (eq 53, Fig. 36), Appendix B2 and B3. Skip: 5, 6, 7.2, 7.3, 9.1 and 9.2 detail, 13, 14, Appendix C. Notation map: A, x, b same; r(i) = b − Ax(i) (eq 10) is our r_i; d(i) is our p_i; e is x − x_*; M⁻¹Ax = M⁻¹b (eq 53). Key figure: Fig. 3, Fig. 6 and Fig. 22. Claims and evidence: derivations and drawings, no benchmark timings.
**Practical takeaway:** With only Av, use CG for SPD solves and eigsh with a LinearOperator for extreme eigenvalues; precondition (diagonal first) when CG is slow; judge by the relative residual; fix v0 and the data behind the operator.
**Check yourself**
1. Power iteration on a huge Hessian operator is very slow. Which spectral property explains it, and which two other tools would you try?
2. Condition number 10⁴, error reduced by 10⁻⁶: rough CG iterations versus steepest descent? (about 725 against about 69,000)
3. eigsh on a LinearOperator returns slightly different eigenvalues each run. One possible source and how to check it?
**Glossary terms:** Matrix-free method, Hessian-vector product, Conjugate gradient, Energy norm, Preconditioner, Krylov subspace, Lanczos method, Ritz value

## Deep dives

### D1 The camera matrix
`/deep/camera-matrix` · Deep dive · chips: P = K[R|t], null space, RQ, DLT
**Goal:** Take the 3×4 camera matrix apart with the course's tools: a chain of maps, a null space that is the camera center, an RQ factorization that returns K and R, and an SVD that estimates P from points.
**Time:** about 30 minutes
**Builds on:** 05A Column space and null space, 08 Orthogonal matrices, 09 Change of basis, 12B Using the SVD
**Related:** 14 The derivative is a linear map, 16B Gauss-Newton and Levenberg-Marquardt
**Used in the CV course:** 01.1 The camera model (P = K [R | t] and the camera center), 03.1 Two-view geometry (estimating and decomposing P), 03.2 Stereo, SfM and SLAM (bundle adjustment), Food 03 Metric scale (intrinsics K from a phone); advanced track, listed only when advanced mode is on: 07B Tracking and 3D from motion, 08A Differentiable rendering, 10D 3D from generative priors
**Refresher:** (1) From 05A: the null space is the set of inputs a matrix sends to zero, and rank-nullity ties its size to the rank. (2) From 08: QR splits a matrix into orthogonal times triangular, and rotations are orthogonal with determinant +1. (3) From 09: a change of basis rewrites the same point in new axes. (4) From 12B: the right singular vector for the smallest singular value is the best unit-length solution of A h = 0.
**Opening question:** A camera is twelve numbers in a 3×4 matrix. Can you read off where the camera stands, where it looks and its focal length from those twelve numbers alone?

#### P = K[R|t] as a chain of maps
- Pinhole model from first principles: similar triangles give y = fY/Z; pixel u = fx Xc/Zc + cx, v = fy Yc/Zc + cy; OpenCV axes (x right, y down, z forward).
- Homogeneous coordinates make the divide a last step: K Xc = (2080, 1360, 4) ≃ (520, 340, 1) for Xc = (1, 0.5, 4), f = 800.
- Extrinsics as a change of basis (lesson 09): Xc = R X + t; P = K [R | t], x ≃ P X.
- Worked by hand: R with cos 0.6, sin 0.8 about Y, t = (-0.4, -0.5, 4.2), X = (1, 1, 1) gives P = [[224, 0, 832, 1024], [-192, 800, 144, 608], [-0.8, 0, 0.6, 4.2]] and P X = (2080, 1360, 4), pixel (520, 340). Columns as images of the world axes (lesson 02).
- Predict first (answered): 5 + 3 + 3 = 11 free numbers behind 12 entries, one free scale.
- Central equation: `P = K [R | t], x ≃ P X`
> Figure: **Pinhole camera side view** (PinholeFig). Similar triangles, y / f = Y / Z.
> Figure: **Chain of maps** (ChainFig). X (4) to Xc (3) to x (3) to (u, v) (2).
> Table: **Degrees of freedom in P.** K 5, R 3, t 3, P 12 entries and 11 free.
> Code: **build_p.py.** Rodrigues, P = K @ hstack([R, t]), projection by Xh @ P.T and cv2.projectPoints (agree to 6e-14), 11 versus 12, then the camera center from the null space and the sign of p3.X.
> Widget (built): **Camera builder (modes: Pixels, Ray, Planes).** Sliders for focal length, yaw and camera position (R and t are computed and printed, with C = -R^T t next to t). A top view, the image and a side view in camera axes. Pixels: cube vertices project, one vertex is worked as R X + t, K Xc, divide. Ray: pick a pixel and a depth, points at several depths all land on the pixel. Planes: the planes p1 - u p3, p2 - v p3 and p3 whose intersection is the ray.
> Running example: **Food portion with a calibrated phone.** K known, reference card gives [R | t], each pixel is a ray, intersect with the table plane for centimetres.

#### The camera center is the null space of P
- P C~ = 0 with C~ = (C, 1); rank-nullity gives a one-dimensional null space (links to 05A, not repeated). Checked on the example: C = (3.6, 0.5, -2.2) is not t = (-0.4, -0.5, 4.2).
- Rows as planes: u = p1.X / p3.X; p3 is the depth-zero plane and p3.X equals the depth; the pixel's column plane p1 - u p3 and row plane p2 - v p3 meet in the ray.
- Compute with the SVD's last row of Vh divided by its fourth entry; a zero fourth entry means an affine camera.
- Central equation: `C = -R^T t`
> Derivation: **The camera center from P C = 0.** K (R C + t) = 0, K invertible, so C = -R^T t; t is the world origin seen from the camera.
> How this goes wrong: **Camera center versus translation.** Rays start at the wrong place while reprojection still looks fine; name pose directions, assert P @ [C, 1] = 0.
> In the wild (Vision): **COLMAP stores poses world to camera.** images.txt holds the world-to-camera pose and the center is -R^T T (format page verified).

#### Pulling P apart with RQ
- Left block M = K R; QR gives orthogonal times triangular, RQ is Gram-Schmidt on the rows from the last one. Worked by hand on the example: K33 = 1, K23 = 240, K22 = 800, K13 = 320, K12 = 0, K11 = 800, then t by back substitution (4.2, -0.5, -0.4).
- Sign fixing: flip P so det M > 0, make diag(K) positive, divide K by K33; solve K t = p4 rather than invert.
> Widget (built): **Camera decomposition stepper.** Sliders for fx, fy, rotation (3), t (3) and a Select for P, minus P or 7 P. Steps: P given, null vector (signed minors), RQ with sign fix, triangular solve for t, rebuild P. Residuals against the truth at each step.
> Code: **rq_decompose.py.** scipy.linalg.rq, sign fix, cv2.decomposeProjectionMatrix compared, raw RQ of -M gives det R = -1.
> How this goes wrong: **A mirrored rotation from RQ.** det R = -1 or negative focal length; fix the sign of P and of the diagonal.
> In the wild (Vision): **cv2.decomposeProjectionMatrix.** Returns K, R and a 4×1 homogeneous camera center (checked by running).

#### Estimating P from points
- Cross product x × P X = 0 gives two independent linear equations per point; stack to A p = 0 with A of size 2n × 12; 6 points suffice; the smallest right singular vector solves it (12B); coplanar points give rank at most 8.
- Normalize (lesson 17), undo, refine reprojection error with LM (16B).
- Central equation: the 2×12 block `[0^T, -w X^T, v X^T; w X^T, 0^T, -u X^T] p = 0`
> Derivation: **The DLT equations from a cross product.**
> Widget (built): **DLT lab.** Noise (swept by Step), number of points, normalize toggle, millimetre-far-from-origin toggle, flat wall toggle. Observed and reprojected pixels, residuals magnified 10 times, rms error and camera-center error for raw and normalized, conditioning of A, last singular values.
> Code: **dlt_normalize.py.** 300 six-point trials in millimetres: raw fails above 2 px in 4, normalized in 0; coplanar A has rank 8.
> How this goes wrong: **An unnormalized DLT.** Rare large failures and unit dependence; normalize.
> In the wild (Vision): **cv2.solvePnP in augmented reality.** Pose from 3D-2D points with known K, model to camera.
> Go deeper: /advanced/sparse-and-schur#bundle-adjustment-marginalize-the-points (kept).

#### The Jacobian of projection
- pi(Xc) with 2×3 Jacobian J = [[fx/Z, 0, -fx X/Z²], [0, fy/Z, -fy Y/Z²]]; at Xc = (1, 0.5, 4), f = 800: [[200, 0, -50], [0, 200, -25]], J Xc = 0, the viewing ray is the null space. A 0.1 sideways step moves 20 px.
- Chain rule: J_pi R for the point, J_pi for t; each observation adds two rows touching one camera and one point; sparse Jacobian for LM.
> Code: **projection_jacobian.py.** Analytic against finite differences (5e-8), J @ Xc = 0, singular values 207.7 and 200.

> Reading the paper: **Zhang, A Flexible New Technique for Camera Calibration (TPAMI 2000; section numbers from tech report MSR-TR-98-71).** Read 1, 2.1, 2.2, 2.3, 3.1, 3.2, 5.1; skip 2.4, 3.3 and the appendices (A is a DLT); notation map A = K, [R t], H = A[r1 r2 t], eq (1); key figure: eqs (3), (4) and V b = 0 (9); claims with evidence (counting argument, simulations and real data, degenerate configurations in section 4).
> Further reading: (1) Hartley and Zisserman, *Multiple View Geometry in Computer Vision*, 2nd ed., 2004. (2) COLMAP output format page.

**Practical takeaway:** Never read the camera position from t: take C = -R^T t and assert P @ [C, 1] is zero. Normalize both point sets before a DLT, use at least 6 non-coplanar points, refine by reprojection error, and fix the sign of P so that det R = +1.

**Check yourself**
1. A 3x4 matrix P has rank 2 instead of 3. What happens to its null space, and what kind of camera or measurement setup could cause this?
2. You compute C = t instead of C = -R.T @ t for a camera with R a 90 degree rotation about z and t = (1, 0, 0). Where does the camera really stand, and which check would have caught the mistake?
3. Six calibration points all lie on a single wall. Explain, using the rank of the 12-column matrix, why the DLT cannot recover P, and what you would add.

**Glossary terms:** Homogeneous coordinates, Extrinsics, Intrinsic matrix, Camera center, RQ decomposition, Direct linear transform, Pinhole camera, Reprojection error

### D2 Fourier as a change of basis
`/deep/fourier` · Deep dive · chips: DFT matrix, circulant, convolution
**Goal:** See the discrete Fourier transform as a change to an orthogonal basis of complex exponentials, and see why that basis diagonalizes every convolution.
**Time:** about 30 minutes
**Builds on:** 08 Orthogonal matrices, 09 Change of basis, 10B Eigenvalues in action
**Related:** 06 Dot products and projection
**Used in the CV course:** 02.1 Filters and edges (convolution, FFT-based filtering for large kernels); advanced track, listed only when advanced mode is on: 02A.1 Fourier and aliasing, 10B Diffusion at scale
**Refresher:** (1) From 06 and 08: the dot product measures how much two arrows agree; orthonormal columns make coordinates plain dot products and the inverse is the transpose. (2) From 09: the same vector has different coordinates in different bases, and a map is simplest in the right one. (3) From 10B: a diagonalizable matrix acts as independent scalings along its eigenvectors, and powers become powers of eigenvalues.
**Opening question:** Convolving a signal with a long filter takes a million multiplications, but in the frequency domain it takes one per frequency. What changed, and what does it have to do with eigenvectors?

#### Signals as vectors: the DFT matrix
- Picture: an 8-sample scan line `x = (5,3,1,4,6,7,2,0)` is one point in `R^8` (lesson 01); the standard basis reads it sample by sample. Waves with k cycles across the signal give another orthogonal basis (lesson 09).
- Quick refresher: complex numbers on a circle (point `(a,b)`, conjugate, `e^{iθ}` turns by θ).
- `ω = e^{-2πi/8}` is a root of unity; basis vectors `w_k[j] = ω^{-jk}` are pointers that spin k times (real part cosine, imaginary part sine). Aliasing: frequency 7 is frequency -1 once sampled; Nyquist frequency is 4 for n = 8.
- `F_jk = ω^{jk}` shown as a table of exponents mod 8. Hand computation: `X_2 = Σ x_j (-i)^j = 8 - 6i`, `|X_2| = 10`, `X_0 = 28`, `X_4 = 0`.
- Complex inner product `u^H v` (conjugate needed so lengths are real). Predict: columns are orthogonal because 8 equally spaced points on the circle sum to zero (octagon closes). `F^H F = nI`, `F/√n` is unitary; lesson 09 reading: `B = F^H/√n`, coordinates `F x/√n`, `x = (1/n) Σ X_k w_k`. Hand check: mean 3.5 plus frequency 2 pair `2, 1.5, -2, -1.5, ...`.
- Central equation: `F_jk = ω^{jk}, ω = e^{-2πi/n}, F^H F = nI, x = (1/n) Σ_k X_k w_k`
> Figure: **The scan line as a stem plot**, **Roots of the circle and the closed octagon**, **Aliasing: frequency 1 and 7 through the same 8 samples.**
> Table: **Exponent table of the 8 by 8 DFT matrix**, and the hand computation of `X_2`.
> Widget (built): **Basis builder (signal select: scan line, smooth bump, step edge, spike; basis vector as pointer on the circle or as real and imaginary samples; Step adds one frequency pair at a time, 5 groups).** Partial sum stays real, readout shows the coefficient and the error length.
> Code: **dft_matrix.py.** Build F, compare with `np.fft.fft`, check `F^H F = 8I`, the `norm="ortho"` convention equals `F/√8`, and coordinates `w_k^H x`.
> How this goes wrong: **Aliasing from downsampling without blur.** Moire and count changes after resizing; fold above Nyquist; low-pass first, antialias resizers, compare spectra.

#### Shifts and their eigenvectors
- Picture: the cyclic shift `S` (permutation matrix, figure). Predict: a pointer shifted by one sample turns by a constant angle, so `w_m` should be an eigenvector with a unit-length eigenvalue.
- Hand check with `w_1 = (1, ζ, ..., ζ^7)`: `S w_1 = ζ^7 w_1 = ω w_1`; in general `S w_m = ω^m w_m`. Eigenvalues are the 8th roots of unity, length 1 because S is orthogonal; only m = 0 and 4 are real.
- `S = F^{-1} diag(ω^m) F` (lesson 10A diagonalization; lesson 10B rotations).
> Figure: **Cyclic shift matrix for n = 8 with the wrap-around entry.**
> Widget (built): **Shift spinner (signal select: scan line, pure frequency 2, spike; shift slider 0 to 8).** Each Fourier coordinate X_k keeps its length and turns by k eighths per shift; the readout compares measured and predicted turn.

#### Convolution is a circulant matrix
- Picture: the 1-2-1 blur `h = (1/2, 1/4, 0,0,0,0,0, 1/4)` on a ring; by hand `(Cx)[0] = 3.25`, `(Cx)[7] = 1.75` (wraps to x_0). `C_jk = h_{(j-k) mod n}`, column 0 is h, each column is the previous shifted down. Convolution/filter/kernel defined.
- Predict: `C = Σ h_k S^k` is a polynomial in S so it shares S's eigenvectors. Result: circulants are exactly the matrices commuting with S.
> Figure: **Circulant matrix of the 1-2-1 blur (4C), wrap-around corners highlighted.**
> Code: **shift_circulant.py.** S eigenvectors and eigenvalues, `C = Σ h_k S^k`, `CS = SC`, `C@x` equals the direct sum.

#### Why Fourier diagonalizes convolution
> Derivation: **Convolution is diagonal in the Fourier basis.** `C w_m = (Σ h_k S^k) w_m = (Σ h_k ω^{mk}) w_m = ĥ_m w_m`, so `C = F^{-1} diag(F h) F`.
- Convolution theorem `F(h * x) = (Fh) ⊙ (Fx)`. For the blur `ĥ_m = cos²(πm/8)`: 1, .854, .5, .146, 0, .146, .5, .854; the alternating signal goes to zero; `ĥ_2 X_2 = 4 - 3i` checks the output spectrum. C is normal so its singular values are `|ĥ_m|`.
- Running example: undoing a blur on one scan line; dividing by `ĥ_k`, near-zero multipliers amplify noise (condition number, lesson 17), an exact zero has no inverse (pseudo-inverse, lesson 12B).
- Central equation: `F(h * x) = (Fh) ⊙ (Fx)`
> Widget (built): **Convolution two ways (filter: 1-2-1 blur, wide blur 1-2-3-2-1, edge difference; signal select; strength slider t blends the identity with the filter; Play sweeps t).** Circulant matrix times signal beside spectrum multiplication, readout of min multiplier, det C, condition number and a singular flag.
> Code: **convolution_theorem.py.** `ifft(H*X) = C@x`, eigenvalues of C equal `fft(h)`, `norm="ortho"` needs a factor √n, rank 7 of 8, deblur of a leaky blur with condition number 50, circular versus padded linear convolution, `fftconvolve`.
> How this goes wrong: **Circular versus linear convolution.** Edge wraps to the other side; zero-pad to n + k - 1 or use `fftconvolve`.

#### The FFT: a fast change of basis
- Picture: even/odd split, `X_k = E_k + ω^k O_k`, `X_{k+4} = E_k - ω^k O_k`. Hand check `X_2 = 8 + (-i)(6) = 8 - 6i` from `E_2 = 8, O_2 = 6`. Predict n log n: 3 stages of 4 twiddle multiplications = 12 against 64 for n = 8.
- F is a product of about log2 n sparse factors and a permutation (lesson 04 LU flavor). Rule of thumb: FFT wins once the kernel is more than a few dozen taps.
> Figure: **One level of the FFT for n = 8.**
> Table: **Operation counts, direct versus FFT** (n = 8, 1024, 10^6).
> Code: **fft_recursive.py.** Recursive even-odd FFT matches `np.fft.fft` to allclose, hand check of X_2, timings for n up to 2048.
> In the wild (Signal processing): **FFT convolution in SciPy.** `fftconvolve`, and `convolve` picks the method automatically since 0.19.
> In the wild (Deep learning): **FNet replaces attention with a Fourier transform.** 2D DFT, real part, 92 to 97 percent of BERT's GLUE accuracy, about 80 percent faster on GPUs.
> In the wild (Medical imaging): **MRI measures Fourier coefficients.** k-space, inverse DFT, undersampling and compressed sensing (Sparse MRI, 2007).
> Reading the paper: **Cooley and Tukey, 1965.** Read the abstract, equations (3) to (8) and (9) to (12); skip the binary-digit form (14) to (22), the difference equation and the timing table. Notation map from `N, A(k), X(j), W` to `n, X_k, n x_j, conj ω`. Key figure: equations (6) and (7), cost (8). Claims: N log N, in-place storage, IBM 7094 timings.
> Further reading: (1) MIT 18.06 Spring 2010 Lecture 26, Complex matrices; fast Fourier transform (Strang). (2) 3Blue1Brown, But what is the Fourier Transform? (2018).
> JPEG's DCT: not repeated; linked to lesson 09's In the wild and DCT figure from section 1.

**Practical takeaway:** Use `scipy.signal.convolve` or `fftconvolve` for kernels beyond a few dozen taps and pad to n + k - 1; check `np.abs(np.fft.fft(kernel, n))` for near-zeros before deblurring by division; use `norm="ortho"` for length-preserving transforms; low-pass before downsampling.

**Check yourself**
1. The cyclic shift matrix is a permutation, so it is orthogonal. Why must all its eigenvalues have absolute value 1, and which vectors are its eigenvectors?
2. A 5-tap blur has DFT values that include an exact zero at one frequency. What does this say about the circulant matrix of the blur, and what happens if you try to deblur by dividing spectra?
3. You need to convolve a signal of length 1,000,000 with a filter of length 5. Is the FFT worth using, and what changes if the filter has length 50,000? Reason with operation counts.

**Glossary terms:** Signal, Frequency, Root of unity, DFT matrix, Conjugate transpose, Unitary matrix, Spectrum, Aliasing, Nyquist frequency, Cyclic shift, Convolution, Circulant matrix, Convolution theorem, FFT, Twiddle factor

### D3 A neural network as linear maps
`/deep/neural-networks` · Deep dive · chips: layers, attention, LoRA
**Goal:** Read a network as a stack of linear maps with bends between them, see attention as three matrix products and a softmax, and see where low-rank structure lets you adapt a model cheaply.
**Time:** about 30 minutes
**Builds on:** 02 A matrix is a function, 13 PCA and low rank, 15B Backprop
**Related:** 06 Dot products and projection, 17 Numerics
**Used in the CV course:** 04.1 Convolutional networks (layers, probing and fine-tuning), 09 Vision-language models (attention and LoRA), 10 Generative vision and world models (attention in diffusion and LoRA personalization); advanced track, listed only when advanced mode is on: 10B Diffusion at scale
**Refresher:** (1) From 00 and 02: a layer is a matrix, and its columns are where the basis vectors land. (2) From 12B and 13: the best rank-r approximation keeps the top r singular directions, and the error is the dropped values. (3) From 15B: backprop multiplies the layers' Jacobians from the output backwards.
**Opening question:** Strip the names off a transformer and what is left? The fall detector's 64-feature to 2-logit head is a matrix; which other parts are matrices, which are not, and why can fine-tuning work with a tiny low-rank slice of them?

#### A layer is a linear map plus a bend
- Worked by hand: W = [[1,1],[1,-1]], b = (0,-1); x = (2,1) goes (3,1), (3,0), (3,0); x = (0,1) goes (1,-1), (1,-2), (1,0). Each row of W gives one fold line. Predict-first on the fold. Inside a region the layer is the matrix W2 D W1 (the Jacobian of lesson 14); rank 1 where a unit is off.
- Result: a ReLU net is piecewise linear, one matrix per region. Quick refresher: nn.Linear stores W as (out, in) and computes x @ W.T + b; fall detector head nn.Linear(64, 2) has 128 + 2 numbers.
- Central equation: `W2(W1 x) = (W2 W1) x`, `rank(W2 W1) <= min(rank W1, rank W2)`
> Widget (built): **Layer by layer (stages 0 to 4).** Point cloud and grid pass through W1, + b, ReLU, W2 (stage slider, Step); number inputs for W1 and b, Select for the second map, sliders for a probe point; points colored by which units are on, dashed fold lines at stage 0; readout shows the local matrix W2 D W1, its rank and determinant.
> Derivation: **A product of matrices cannot gain rank.** C(W2 W1) = W2 C(W1) and C(W2 W1) is inside C(W2); the narrowest link bounds the rank.
> Code: **layer_maps.py.** nn.Linear shapes, Jacobian and exact local linearization (4.5e-17, 0.54 after crossing folds), collapse and rank 3 for a 100-3-100 net, XOR with two ReLU units.
> Running example: **Fall detector: the classifier head.** nn.Linear(64, 2), two rows are directions.
> How this goes wrong: **A layer applied as W x versus x Wᵀ.**
#### Attention as matrix products
- Worked by hand: 2 tokens, scores [[1,1],[0,1]]/sqrt 2, softmax row (0,0.71) gives (0.33, 0.67), outputs (5,5) and (3.30, 6.70). Quick refresher: softmax. Shapes (T,d_k), (T,T), (T,d_v); multi-head with W_O; einsum "qd,kd->qk". Score x_i^T W_Q W_K^T x_j has rank at most d_k; variance d_k of q.k explains the scale.
- Central equation: `Attention(Q,K,V) = softmax(Q Kᵀ / sqrt(d_k)) V`
> Figure: **Shapes in one attention head.** X to Q, K, V, to P (T,T), to PV.
> Widget (built): **Attention weights at initialization (d_k in 4, 16, 64, 256; scale toggle).** 8 by 8 heat map of softmax weights from fixed Gaussian queries and keys; readout of score std vs sqrt(d_k), mean top weight, mean row entropy.
> Code: **attention.py.** NumPy attention equals torch SDPA, einsum scores, rank of W_Q W_Kᵀ is 8, row entropy with and without scale.
> How this goes wrong: **Attention scores without the scale.**
> Reading the paper: **Vaswani et al. 2017.** Sections 3.2.1, 3.2.2, 3.3, eq (1), Figure 2, Table 2.
#### Directions in activation space
- Worked by hand: u = (0.8, 0.6), h = (3,1) gives 3.0. Linear probe = one linear map on frozen features. Random cosines have spread 1/sqrt(d) = 0.036 at d = 768; 2000 directions all below 0.2; superposition named. Singular values of stacked activations show how much space is used.
> Code: **probe.py.** Random cosines, planted direction, ridge probe (cosine 0.78, accuracy 1.0), top singular value 71.7 vs 36.
> Running example: **Shelf counting: an SKU embedding model.**
> In the wild (LLMs): **Linear probes** (Alain and Bengio 2016).
#### Low-rank adapters in practice
- Worked by hand: B = (1,2,0)ᵀ, A = (1,0,-1) gives a rank-1 3 by 3 outer product. 4096 by 4096: 16,777,216 vs 65,536 at r = 8 (256 times fewer). Why it works: Eckart-Young, fast-decay spectra. LoRA init (A Gaussian, B zero, alpha/r), gradient to A zero at step one, merge, row-batched x @ A.T @ B.T.
- Central equation: `W' = W + (alpha/r) B A`
> Widget (built): **Rank dial.** 16 by 16 update with known SVD (cosine and sine bases), rank slider and Step, spectrum Select (fast decay or flat); heat maps of update, rank r and error, singular value bars; readout of energy kept, relative error, parameter counts.
> Table: **Adapter size.** Full vs r = 4, 8, 16 for 4096 by 4096.
> Code: **lora_merge.py.** Truncated SVD energy, LoRA layer with merge agreeing to 7.6e-6, parameter counts.
> In the wild (LLMs): **LoRA fine-tuning** (Hu et al. 2021).
#### Keeping the maps well conditioned
- By hand: 1.1^50 about 117, 0.9^50 about 0.005; backward the same (transposes). He init (2/fan-in), orthogonal init, residual I + J_f, normalization; spectral normalization W/sigma_1 by power iteration; low precision.
> Code: **conditioning.py.** 0.005, 1, 117 over 50 layers; He vs 1/fan-in ReLU nets (0.8 vs 9e-9); power iteration vs np.linalg.norm(W, 2).
> In the wild (Generative models): **Spectral normalization in GANs** (Miyato et al. 2018).
> Go deeper: /advanced/matrix-norms#lipschitz-bounds-for-networks
> Further reading: LoRA paper; Elhage et al. 2021.
> Practical takeaway: LoRA rank 8 to 16 on attention projections, validate a higher rank; assert shapes against nn.Linear; watch layer scales, He or orthogonal init, residuals, normalization when deep or in fp16.
> Questions: (1) rank of a width-3 two-layer linear net on 100 to 100 is 3; (2) rank of W_Q W_Kᵀ with d_k = 64, d = 1024 is at most 64; (3) LoRA r = 8 on 4096 by 4096: 65,536 vs 16,777,216, rank at most 8, merge.
> Glossary terms: attention, query-key-value, activation-space, linear-probe, low-rank-adapter, relu, softmax.
