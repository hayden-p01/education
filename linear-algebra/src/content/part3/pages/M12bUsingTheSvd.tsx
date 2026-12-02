import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoDeeper, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term } from '../../../components'
import { LowRankImage } from '../widgets/m12b/LowRankImage'
import { NullVector } from '../widgets/m12b/NullVector'
import { PinvNoise } from '../widgets/m12b/PinvNoise'
import { KabschFig } from '../widgets/m12b/figures'
import '../styles/m12b.css'

export default function M12bUsingTheSvd() {
  return (
    <div className="m12b">
      <Refresher>
        <ul>
          <li>
            From <Link to="/course/07-least-squares#the-error-is-perpendicular-the-normal-equations">lesson 07</Link>: least squares finds the <M>{String.raw`\mathbf{x}`}</M> that makes <M>{String.raw`\lVert A\mathbf{x}-\mathbf{b}\rVert`}</M> as short as possible, and the normal equations <M>{String.raw`A^\top A\mathbf{x} = A^\top\mathbf{b}`}</M> solve it when <M>{String.raw`A^\top A`}</M> is invertible.
          </li>
          <li>
            From <Link to="/course/12a-svd#every-matrix-is-rotate-stretch-rotate">lesson 12A</Link>: <M>{String.raw`A = U\Sigma V^\top`}</M> is a sum of rank-1 pieces <M>{String.raw`\sigma_i\mathbf{u}_i\mathbf{v}_i^\top`}</M> sorted by size, and NumPy returns <M>{String.raw`V^\top`}</M>, not <M>{String.raw`V`}</M> (see <Link to="/course/12a-svd#the-svd-reveals-the-four-subspaces">the four subspaces</Link>).
          </li>
        </ul>
      </Refresher>

      <p>
        A shelf photo is a matrix with millions of entries, but most of it is smooth: wood, a label, a gap. If a matrix is a sum of rank-1 pieces ranked by importance, how many pieces do you really need? And what does the same decomposition give you when a system has no exact answer, or when every row of the system is a noisy statement of the same equation? This lesson uses the SVD for three jobs: keeping the best few pieces, inverting what can be inverted, and finding the direction a matrix squashes the most.
      </p>

      <H3>Low rank: the Eckart-Young theorem</H3>
      <p>
        Start with a matrix small enough to do by hand. Take <M>{String.raw`A = \begin{bmatrix} 4 & 0 \\ 3 & -5 \end{bmatrix}`}</M>. Its <Term id="singular-value">singular values</Term> come from <M>{String.raw`A^\top A = \begin{bmatrix} 25 & -15 \\ -15 & 25 \end{bmatrix}`}</M>, whose eigenvalues are 40 and 10 (the eigenvectors are <M>{String.raw`(1,-1)/\sqrt{2}`}</M> and <M>{String.raw`(1,1)/\sqrt{2}`}</M>). So <M>{String.raw`\sigma_1 = \sqrt{40} \approx 6.32`}</M> and <M>{String.raw`\sigma_2 = \sqrt{10} \approx 3.16`}</M>: the matrix turns the unit circle into an ellipse with those two half-axes.
      </p>
      <p>
        Now keep only the first piece, which gives a <Term id="low-rank-approximation">low-rank approximation</Term> of rank 1. The left vector is <M>{String.raw`\mathbf{u}_1 = A\mathbf{v}_1/\sigma_1 = (1,2)/\sqrt{5}`}</M>, and the piece is
      </p>
      <Math>{String.raw`A_1 = \sigma_1\mathbf{u}_1\mathbf{v}_1^\top = \sqrt{40}\cdot\frac{1}{\sqrt 5}\cdot\frac{1}{\sqrt 2}\begin{bmatrix}1\\2\end{bmatrix}\begin{bmatrix}1 & -1\end{bmatrix} = \begin{bmatrix} 2 & -2 \\ 4 & -4 \end{bmatrix}`}</Math>
      <p>
        The ellipse is squashed onto a line: the long stretch survives, the short one is flattened. What we threw away is <M>{String.raw`A - A_1 = \begin{bmatrix} 2 & 2 \\ -1 & -1 \end{bmatrix}`}</M>, itself a rank-1 matrix. Its largest stretch is <M>{String.raw`\lVert(2,-1)\rVert\,\lVert(1,1)\rVert = \sqrt{5}\sqrt{2} = \sqrt{10}`}</M>, which is exactly <M>{String.raw`\sigma_2`}</M>, the size of the piece we dropped. That is not an accident.
      </p>
      <p>
        <b>Result (Eckart-Young).</b> Among all matrices of rank at most <M>{String.raw`k`}</M>, the <Term id="truncated-svd">truncated SVD</Term> <M>{String.raw`A_k = \sum_{i=1}^{k}\sigma_i\mathbf{u}_i\mathbf{v}_i^\top`}</M> is the closest to <M>{String.raw`A`}</M>, and the miss is set by the first dropped value:
      </p>
      <Math>{String.raw`\lVert A - A_k\rVert_2 = \sigma_{k+1}, \qquad \lVert A - A_k\rVert_F = \sqrt{\sigma_{k+1}^2 + \sigma_{k+2}^2 + \cdots}`}</Math>
      <p>
        <b>Intuition.</b> The error <M>{String.raw`A - A_k`}</M> is the sum of the pieces you dropped, and their directions are perpendicular, so its biggest stretch is just the biggest dropped <M>{String.raw`\sigma`}</M>. Why can nothing of rank <M>{String.raw`k`}</M> do better? A rank-<M>{String.raw`k`}</M> matrix <M>{String.raw`B`}</M> sends some direction inside the span of <M>{String.raw`\mathbf{v}_1,\dots,\mathbf{v}_{k+1}`}</M> to zero (that span has <M>{String.raw`k+1`}</M> dimensions, <M>{String.raw`B`}</M> can only keep <M>{String.raw`k`}</M>). For that direction <M>{String.raw`(A-B)\mathbf{x} = A\mathbf{x}`}</M>, and <M>{String.raw`A`}</M> stretches every unit vector in that span by at least <M>{String.raw`\sigma_{k+1}`}</M>. So every <M>{String.raw`B`}</M> misses by at least <M>{String.raw`\sigma_{k+1}`}</M>, and <M>{String.raw`A_k`}</M> reaches it. The <Term id="eckart-young-theorem">Eckart-Young theorem</Term> is this result in the 1936 paper by Carl Eckart and Gale Young (Frobenius norm); Leon Mirsky extended it to other norms in 1960.
      </p>
      <p>
        Why bother? Because of what a rank-<M>{String.raw`k`}</M> copy costs. You store <M>{String.raw`k`}</M> vectors <M>{String.raw`\mathbf{u}_i`}</M> of length <M>{String.raw`m`}</M>, <M>{String.raw`k`}</M> vectors <M>{String.raw`\mathbf{v}_i`}</M> of length <M>{String.raw`n`}</M> and <M>{String.raw`k`}</M> singular values: <M>{String.raw`k(m+n+1)`}</M> numbers instead of <M>{String.raw`mn`}</M>. For a 32 by 32 image that is 1024 numbers against <M>{String.raw`65k`}</M>, so rank 5 costs 325 and the saving disappears near <M>{String.raw`k = 16`}</M>. Low rank only pays when the image really is low rank.
      </p>
      <Note kind="question" label="Predict first">
        <p>Three 32 by 32 images are below: a smooth scene with a disc and a box, a pattern of regular stripes, and pure random noise. Which needs the most pieces to look right, and what will the singular value bars look like for each?</p>
      </Note>
      <LowRankImage />
      <p>
        Press Step or drag <M>{String.raw`k`}</M>. The stripes are exactly rank 2, so two pieces rebuild them to the last pixel and the spectrum falls off a cliff (the bars below 1e-4 are floating-point dust). The scene is smooth with a few sharp edges: one piece already has a 24 percent relative error, rank 5 is down to 6.4 percent and rank 10 to 1.8 percent. Noise has no structure to find: its singular values form a flat plateau, and even rank 10 leaves 26 percent of the picture missing. The shape of the spectrum, not the size of the image, tells you how compressible it is. Choose <M>{String.raw`k`}</M> where the bars drop (a gap) or where the remaining error is small enough for your purpose; <Link to="/course/13-pca-and-low-rank#how-many-components-to-keep">lesson 13</Link> turns this into explained variance.
      </p>
      <Code lang="python" file="eckart_young.py">{String.raw`
import numpy as np

rng = np.random.default_rng(0)

# a 128 x 128 grayscale "photo": smooth gradient, a disc, a box and a little sensor noise
y, x = np.mgrid[0:128, 0:128] / 128.0
A = 0.2 + 0.3 * x + 0.1 * y
A += 0.45 * ((x - 0.32) ** 2 + (y - 0.4) ** 2 < 0.2 ** 2)
A -= 0.12 * ((x > 0.58) & (x < 0.86) & (y > 0.55) & (y < 0.82))
A += 0.02 * rng.normal(size=A.shape)
print("A:", A.shape, A.dtype)

U, s, Vt = np.linalg.svd(A, full_matrices=False)
print("U, s, Vt:", U.shape, s.shape, Vt.shape)

for k in (5, 20, 50):
    Ak = (U[:, :k] * s[:k]) @ Vt[:k]            # same as U[:, :k] @ np.diag(s[:k]) @ Vt[:k]
    spec = np.linalg.norm(A - Ak, 2)            # spectral norm = largest singular value of the error
    fro = np.linalg.norm(A - Ak, "fro")
    tail = np.sqrt((s[k:] ** 2).sum())
    stored = k * (A.shape[0] + A.shape[1] + 1)
    print(f"k={k:2d}  ||A-Ak||_2 = {spec:.4f}  s[k] = {s[k]:.4f}   "
          f"Frobenius = {fro:.4f}  tail = {tail:.4f}   stored {stored} of {A.size}")
# prints: A: (128, 128) float64
#         U, s, Vt: (128, 128) (128,) (128, 128)
#         k= 5  ||A-Ak||_2 = 1.9169  s[k] = 1.9169   Frobenius = 4.4071  tail = 4.4071   stored 1285 of 16384
#         k=20  ||A-Ak||_2 = 0.4808  s[k] = 0.4808   Frobenius = 2.2808  tail = 2.2808   stored 5140 of 16384
#         k=50  ||A-Ak||_2 = 0.2596  s[k] = 0.2596   Frobenius = 1.2774  tail = 1.2774   stored 12850 of 16384
`}</Code>
      <p>
        The spectral error matches <code>s[k]</code> and the Frobenius error matches the root of the tail sum of squares to four decimals. Python counts from zero, so <code>s[k]</code> is <M>{String.raw`\sigma_{k+1}`}</M>. Also see the tail: this image has a smooth part and 2 percent sensor noise, and past about rank 20 the singular values are mostly that noise, which is why rank 50 still costs 12850 numbers for little gain.
      </p>
      <InTheWild title="Image compression by low rank" field="Vision">
        <p>
          Treat a grayscale image as a matrix and keep its top <M>{String.raw`k`}</M> singular triplets. Smooth images need few, noise needs many, exactly as in the widget. This is a clean demonstration of Eckart-Young, but it is not how JPEG works: baseline JPEG cuts the image into 8 by 8 blocks, applies a discrete cosine transform to each block and quantizes the 64 coefficients (Wallace, 1992), a fixed basis that does not have to be stored per image. See <Link to="/deep/fourier">the Fourier deep dive</Link> for why cosines are the basis of choice.
        </p>
      </InTheWild>
      <InTheWild title="Factorization of a big sparse table: the Netflix Prize and latent semantic analysis" field="Recommenders">
        <p>
          A user-by-movie ratings matrix is mostly empty, so the plain SVD is undefined. Koren, Bell and Volinsky (2009) describe the workaround that did well in the Netflix Prize: model the matrix as a product of two thin factor matrices (user factors and movie factors, the same shape as <M>{String.raw`U\Sigma^{1/2}`}</M> and <M>{String.raw`V\Sigma^{1/2}`}</M>) and fit them on the known ratings only, with a regularization term to avoid overfitting. Latent semantic analysis (Deerwester et al., 1990) applies a truncated SVD to a term-by-document matrix, keeping roughly 100 factors, so that each word and each document gets a short vector in a shared space.
        </p>
      </InTheWild>
      <GoDeeper to="/advanced/matrix-norms#measuring-a-matrix">The advanced lesson on matrix norms (A3) explains which norm "best rank-k approximation" is measured in (spectral or Frobenius) and why the answer is the same for both.</GoDeeper>

      <H3>The pseudo-inverse</H3>
      <p>
        What does it mean to solve <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M> when <M>{String.raw`A`}</M> has no inverse? Take the smallest example, <M>{String.raw`A = \begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix}`}</M> with <M>{String.raw`\mathbf{b} = (3, 1)`}</M>. Every output of <M>{String.raw`A`}</M> is <M>{String.raw`(x_1+x_2)(1,1)`}</M>, so <M>{String.raw`\mathbf{b}`}</M> is out of reach. The closest reachable point is the projection of <M>{String.raw`\mathbf{b}`}</M> on the line through <M>{String.raw`(1,1)`}</M>, namely <M>{String.raw`(2,2)`}</M>, which needs <M>{String.raw`x_1 + x_2 = 2`}</M>. That is a whole line of answers: <M>{String.raw`(2,0)`}</M>, <M>{String.raw`(0,2)`}</M>, <M>{String.raw`(1,1)`}</M> all tie. The normal equations break here, because <M>{String.raw`A^\top A`}</M> is singular. The natural pick among ties is the shortest one, <M>{String.raw`(1,1)`}</M>, and the pseudo-inverse produces it.
      </p>
      <p>
        The picture is the SVD run backwards. <M>{String.raw`A`}</M> does three things: <M>{String.raw`V^\top`}</M> rotates, <M>{String.raw`\Sigma`}</M> stretches each axis, <M>{String.raw`U`}</M> rotates again. Undo them in reverse order: undo <M>{String.raw`U`}</M> with <M>{String.raw`U^\top`}</M>, undo each stretch by dividing by <M>{String.raw`\sigma_i`}</M>, undo <M>{String.raw`V^\top`}</M> with <M>{String.raw`V`}</M>. A direction that was squashed to zero cannot be undone, so it stays at zero. The result is the <Term id="pseudo-inverse">pseudo-inverse</Term>
      </p>
      <Math>{String.raw`A^{+} = V\,\Sigma^{+}U^\top, \qquad \hat{\mathbf{x}} = A^{+}\mathbf{b} = \sum_{\sigma_i > 0}\frac{\mathbf{u}_i^\top\mathbf{b}}{\sigma_i}\,\mathbf{v}_i`}</Math>
      <p>
        where <M>{String.raw`\Sigma^{+}`}</M> has <M>{String.raw`1/\sigma_i`}</M> where <M>{String.raw`\sigma_i > 0`}</M> and zeros elsewhere (and is <M>{String.raw`n \times m`}</M>, the transpose shape). Check on the example: <M>{String.raw`\sigma_1 = 2`}</M>, <M>{String.raw`\mathbf{u}_1 = \mathbf{v}_1 = (1,1)/\sqrt 2`}</M>, so <M>{String.raw`A^{+} = \tfrac12\mathbf{v}_1\mathbf{u}_1^\top = \begin{bmatrix} 0.25 & 0.25 \\ 0.25 & 0.25 \end{bmatrix}`}</M> and <M>{String.raw`A^{+}\mathbf{b} = (1,1)`}</M>. 
      </p>
      <p>
        <b>Result.</b> <M>{String.raw`\hat{\mathbf{x}} = A^{+}\mathbf{b}`}</M> is the least-squares solution (<Link to="/course/07-least-squares">lesson 07</Link>) of smallest norm. When <M>{String.raw`A`}</M> is square and invertible it equals <M>{String.raw`A^{-1}`}</M>, and when <M>{String.raw`A`}</M> is tall with independent columns it equals <M>{String.raw`(A^\top A)^{-1}A^\top`}</M>. <b>Intuition.</b> The formula only builds <M>{String.raw`\hat{\mathbf{x}}`}</M> from the <M>{String.raw`\mathbf{v}_i`}</M> with <M>{String.raw`\sigma_i>0`}</M>, which span the row space. The null space is perpendicular to the row space (<Link to="/course/05b-four-subspaces#orthogonal-pairs">lesson 05B</Link>), so <M>{String.raw`\hat{\mathbf{x}}`}</M> has no null-space part, and adding any null vector (which is how you get the other tied answers) can only make it longer.
      </p>
      <h4>The catch: dividing by small numbers</h4>
      <p>
        Dividing by <M>{String.raw`\sigma_i`}</M> is the dangerous step. Take <M>{String.raw`A = \mathrm{diag}(1, 0.001)`}</M> and <M>{String.raw`\mathbf{b} = (1, 0.001)`}</M>, so the exact answer is <M>{String.raw`\mathbf{x} = (1,1)`}</M>. Now suppose <M>{String.raw`\mathbf{b}`}</M> picks up noise of 0.001 in its second entry, a thousandth of the first. The second coordinate of the solution becomes <M>{String.raw`(0.001 + 0.001)/0.001 = 2`}</M>: a tiny noise in <M>{String.raw`\mathbf{b}`}</M> gave a 100 percent error in <M>{String.raw`\mathbf{x}`}</M>. In general noise along <M>{String.raw`\mathbf{u}_i`}</M> is multiplied by <M>{String.raw`1/\sigma_i`}</M>. If you instead drop that direction (treat <M>{String.raw`\sigma_2`}</M> as zero), you get <M>{String.raw`(1, 0)`}</M>: wrong by 1, but the same wrong answer whatever the noise does. Trading a steady error for a wild one is <Term id="regularization">regularization</Term>; smooth versions replace <M>{String.raw`1/\sigma`}</M> by <M>{String.raw`\sigma/(\sigma^2+\lambda)`}</M> (ridge regression). <Link to="/course/17-numerics#condition-number-how-much-errors-grow">Lesson 17</Link> measures the amplification with the condition number <M>{String.raw`\sigma_1/\sigma_n`}</M>.
      </p>
      <PinvNoise />
      <p>
        The four bars are the contributions <M>{String.raw`(\mathbf{u}_i^\top\mathbf{b})/\sigma_i`}</M>, and the true solution has coefficient 1 in each direction (green ticks). Raise the noise slider to 0.01: the first three bars hardly move, but the fourth, with <M>{String.raw`\sigma_4 = 0.003`}</M>, swings from +1 to −1.6 and the total error jumps from 0 to 2.6. Now slide the cutoff to 10^-2.5, just above 0.003. The fourth bar is dropped, the error settles at about 1 (the price of giving up that direction), and it stays put as the noise grows. In code, <code>np.linalg.pinv(A, rcond=...)</code> drops singular values at or below <code>rcond</code> times the largest one.
      </p>
      <Code lang="python" file="pinv_vs_normal.py">{String.raw`
import numpy as np

rng = np.random.default_rng(1)

# rank-deficient 6 x 4: the last column is the sum of the first two
B = rng.normal(size=(6, 3))
A = np.column_stack([B, B[:, 0] + B[:, 1]])
b = rng.normal(size=6)
print("A:", A.shape, "rank", np.linalg.matrix_rank(A), " singular values", np.round(np.linalg.svd(A, compute_uv=False), 4))

x_pinv = np.linalg.pinv(A) @ b
x_lstsq = np.linalg.lstsq(A, b, rcond=None)[0]
try:
    x_normal = np.linalg.solve(A.T @ A, A.T @ b)
    print("normal equations returned a number, but cond(AtA) =", f"{np.linalg.cond(A.T @ A):.1e}")
except np.linalg.LinAlgError as e:
    x_normal = None
    print("normal equations failed:", e)

for name, x in [("pinv", x_pinv), ("lstsq", x_lstsq), ("normal", x_normal)]:
    if x is None:
        continue
    print(f"{name:7s} residual {np.linalg.norm(A @ x - b):.6f}   |x| = {np.linalg.norm(x):.3f}")
print("pinv and lstsq agree:", np.allclose(x_pinv, x_lstsq))

# now an ill-conditioned square system: one singular value is 1e-8
U, _ = np.linalg.qr(rng.normal(size=(4, 4)))
V, _ = np.linalg.qr(rng.normal(size=(4, 4)))
s = np.array([3.0, 1.0, 0.1, 1e-8])
M = U @ np.diag(s) @ V.T
x_true = np.ones(4)
b0 = M @ x_true
b_noisy = b0 + 1e-6 * rng.normal(size=4)         # noise in the sixth decimal
for rc in (1e-15, 1e-6):
    x = np.linalg.pinv(M, rcond=rc) @ b_noisy      # rcond: drop s_i <= rcond * s_max
    print(f"rcond={rc:g}: |x - x_true| = {np.linalg.norm(x - x_true):.3g}, |x| = {np.linalg.norm(x):.3g}")
# prints: A: (6, 4) rank 3  singular values [2.243  1.8414 0.6591 0.    ]
#         normal equations returned a number, but cond(AtA) = 4.2e+16
#         pinv    residual 1.122626   |x| = 1.531
#         lstsq   residual 1.122626   |x| = 1.531
#         normal  residual 1.122626   |x| = 1.554
#         pinv and lstsq agree: True
#         rcond=1e-15: |x - x_true| = 105, |x| = 105
#         rcond=1e-06: |x - x_true| = 0.607, |x| = 1.91
`}</Code>
      <p>
        All three reach the same residual, but the normal equations only "worked" by luck: <M>{String.raw`A^\top A`}</M> has a condition number of 4e16, so the answer they return is one of the tied solutions, with a longer norm (1.554 against 1.531) than the minimum. On some machines the same call raises a singular-matrix error instead. In the second half, a 1e-6 wobble in <code>b</code> becomes an error of 105 when the 1e-8 singular value is inverted, and 0.6 when it is cut.
      </p>
      <GoesWrong
        title="pinv on noise-level singular values"
        symptom={<>The solution <code>pinv(A) @ b</code> has enormous entries, or changes wildly when <code>b</code> changes in the fifth decimal.</>}
        cause={<>A singular value that is noise rather than signal (say 1e-12) is inverted to 1e12, so the noise in <code>b</code> along that direction is multiplied by 1e12. The default <code>rcond</code> of <code>pinv</code> is 1e-15, which is below the noise in almost any measured data.</>}
        fix={<>Print <code>np.linalg.svd(A, compute_uv=False)</code> first and look for the gap. Then set the cutoff explicitly, for example <code>np.linalg.pinv(A, rcond=1e-6)</code>, or truncate by hand and keep only the directions you trust.</>}
      />

      <H3>Solving Ah = 0</H3>
      <p>
        Many estimation problems end with a pile of equations whose right-hand side is zero: find <M>{String.raw`\mathbf{h}`}</M> so that <M>{String.raw`A\mathbf{h} = \mathbf{0}`}</M>. With perfect data there is a nonzero exact answer, a null vector. With noisy data there is none: the rows all disagree a little and only <M>{String.raw`\mathbf{h} = \mathbf{0}`}</M> works exactly. That answer is useless, so we ask for the vector of length 1 that <M>{String.raw`A`}</M> shrinks the most. This is <Term id="homogeneous-least-squares">homogeneous least squares</Term>.
      </p>
      <h4>Running example: shelf counting and a homography</h4>
      <p>
        You want to map shelf-plane positions to photo pixels, so you can say which facing a detection belongs to. A point <M>{String.raw`(x, y)`}</M> on the shelf lands at <M>{String.raw`(u, v)`}</M> in the photo through a 3 by 3 matrix <M>{String.raw`H`}</M> (a homography) acting on <Term id="homogeneous-coordinates">homogeneous coordinates</Term>. Writing <M>{String.raw`\mathbf{h}_1^\top, \mathbf{h}_2^\top, \mathbf{h}_3^\top`}</M> for the rows of <M>{String.raw`H`}</M>, the mapping says <M>{String.raw`u = \mathbf{h}_1^\top X / \mathbf{h}_3^\top X`}</M> and <M>{String.raw`v = \mathbf{h}_2^\top X / \mathbf{h}_3^\top X`}</M> with <M>{String.raw`X = (x, y, 1)`}</M>. Multiply out the denominators and every matched pair gives two equations that are linear in the nine entries of <M>{String.raw`H`}</M>:
      </p>
      <Math>{String.raw`\begin{bmatrix} -x & -y & -1 & 0 & 0 & 0 & ux & uy & u \\ 0 & 0 & 0 & -x & -y & -1 & vx & vy & v \end{bmatrix}\mathbf{h} = \mathbf{0}, \qquad \mathbf{h} = (\mathbf{h}_1, \mathbf{h}_2, \mathbf{h}_3) \in \mathbb{R}^9`}</Math>
      <p>
        Stack <M>{String.raw`n`}</M> pairs into a <M>{String.raw`2n \times 9`}</M> matrix <M>{String.raw`A`}</M>. Four pairs give 8 equations for 9 unknowns, enough for an exact null vector. With more pairs (and pixel noise) there is no exact one, and the smallest singular value of <M>{String.raw`A`}</M> measures how badly the matches disagree: a large <M>{String.raw`\sigma_9`}</M> says some match is wrong, for example a detection that is not really a corner. The scale of <M>{String.raw`\mathbf{h}`}</M> is free because <M>{String.raw`H`}</M> and <M>{String.raw`2H`}</M> are the same map, so fixing <M>{String.raw`\lVert\mathbf{h}\rVert = 1`}</M> costs nothing. This recipe is the <Term id="direct-linear-transform">direct linear transform</Term> (DLT).
      </p>
      <Note kind="question" label="Predict first">
        <p>Picture <M>{String.raw`A`}</M> as a map that turns the unit circle into an ellipse. Which unit vector <M>{String.raw`\mathbf{h}`}</M> does it shrink the most, and by how much?</p>
      </Note>
      <p>
        By hand, take <M>{String.raw`A = \mathrm{diag}(2, 0.5)`}</M>. Then <M>{String.raw`\lVert A\mathbf{h}\rVert^2 = 4h_1^2 + 0.25h_2^2`}</M>. On the unit circle <M>{String.raw`h_1^2 + h_2^2 = 1`}</M> this is <M>{String.raw`0.25 + 3.75h_1^2`}</M>, smallest when <M>{String.raw`h_1 = 0`}</M>: <M>{String.raw`\mathbf{h} = (0, 1)`}</M>, with <M>{String.raw`\lVert A\mathbf{h}\rVert = 0.5 = \sigma_2`}</M>. The ellipse's short axis is the direction to pick. A general <M>{String.raw`A`}</M> is this diagonal case in rotated coordinates, so the answer is the last right singular vector.
      </p>
      <h4>Derivation: why the last right singular vector minimizes ‖Ah‖</h4>
      <Math>{String.raw`\lVert A\mathbf{h}\rVert^2 = \mathbf{h}^\top A^\top A\,\mathbf{h}`}</Math>
      <p>Step 1: the squared length is a quadratic form in <M>{String.raw`A^\top A`}</M> (<Link to="/course/11-symmetric-matrices#quadratic-forms-ellipses-and-bowls">lesson 11</Link>).</p>
      <Math>{String.raw`A^\top A = V\Sigma^2V^\top \;\Rightarrow\; \lVert A\mathbf{h}\rVert^2 = (V^\top\mathbf{h})^\top\Sigma^2(V^\top\mathbf{h}) = \sum_{i=1}^{n}\sigma_i^2c_i^2, \quad \mathbf{c} = V^\top\mathbf{h}`}</Math>
      <p>Step 2: use the SVD of lesson 12A. Writing <M>{String.raw`\mathbf{h}`}</M> in the basis of the <M>{String.raw`\mathbf{v}_i`}</M> turns the quadratic form into a sum of squares with weights <M>{String.raw`\sigma_i^2`}</M>.</p>
      <Math>{String.raw`\lVert\mathbf{c}\rVert = \lVert V^\top\mathbf{h}\rVert = \lVert\mathbf{h}\rVert = 1 \;\Rightarrow\; \sum_i c_i^2 = 1`}</Math>
      <p>Step 3: <M>{String.raw`V`}</M> is orthogonal, so it keeps lengths, and the weights <M>{String.raw`c_i^2`}</M> add to 1.</p>
      <Math>{String.raw`\sum_i \sigma_i^2c_i^2 \;\ge\; \sigma_n^2\sum_i c_i^2 = \sigma_n^2, \quad \text{with equality when } \mathbf{c} = \mathbf{e}_n,\ \text{that is } \mathbf{h} = \mathbf{v}_n`}</Math>
      <p>
        Step 4: a weighted average of the numbers <M>{String.raw`\sigma_i^2`}</M> can never go below the smallest one, and it reaches it by putting all the weight on that direction. The insight: the best noisy null vector is the direction the matrix flattens most, and the leftover <M>{String.raw`\lVert A\mathbf{h}\rVert`}</M> is exactly <M>{String.raw`\sigma_n`}</M>, a built-in measure of how noisy the data is.
      </p>
      <NullVector />
      <p>
        The 14 points lie near a line through the origin, and <M>{String.raw`A`}</M> has one row per point. The vector <M>{String.raw`\mathbf{h}`}</M> defines the line of points perpendicular to it, and each entry of <M>{String.raw`A\mathbf{h}`}</M> is a point's signed distance from that line (the orange segments). Turn <M>{String.raw`\mathbf{h}`}</M> and watch the curve below: it never goes under <M>{String.raw`\sigma_2`}</M>, it touches it at one angle, and it peaks at <M>{String.raw`\sigma_1`}</M> a quarter turn away. Raise the noise: <M>{String.raw`\sigma_2`}</M> grows from 0.17 at noise 0.05 to 0.99 at noise 0.3, while <M>{String.raw`\sigma_1`}</M> stays near 4.4.
      </p>
      <Code lang="python" file="dlt_homography.py">{String.raw`
import numpy as np
np.set_printoptions(suppress=True)

def apply_h(H, pts):                       # pts (n, 2) -> (n, 2)
    q = np.c_[pts, np.ones(len(pts))] @ H.T
    return q[:, :2] / q[:, 2:]

def dlt_matrix(src, dst):
    """Two rows per correspondence: (2n, 9)."""
    rows = []
    for (x, y), (u, v) in zip(src, dst):
        rows.append([-x, -y, -1, 0, 0, 0, u * x, u * y, u])
        rows.append([0, 0, 0, -x, -y, -1, v * x, v * y, v])
    return np.array(rows)

def normalize(pts):
    """Translate the centroid to the origin, scale the mean distance to sqrt(2). Returns T and the new points."""
    c = pts.mean(axis=0)
    s = np.sqrt(2) / np.linalg.norm(pts - c, axis=1).mean()
    T = np.array([[s, 0, -s * c[0]], [0, s, -s * c[1]], [0, 0, 1]])
    return T, apply_h(T, pts)

def solve(src, dst, normalized):
    if normalized:
        Ts, a = normalize(src)
        Td, b = normalize(dst)
    else:
        a, b = src, dst
    A = dlt_matrix(a, b)
    _, s, Vt = np.linalg.svd(A)             # Vt[-1] is the last right singular vector
    H = Vt[-1].reshape(3, 3)
    if normalized:
        H = np.linalg.inv(Td) @ H @ Ts       # undo the normalization
    return H / H[2, 2], A, s

H_true = np.array([[1.2, 0.1, 300.0], [-0.05, 1.1, 150.0], [2e-4, 1e-4, 1.0]])

# 1. one problem: 20 points over a 1000 x 1000 image, half a pixel of noise
rng = np.random.default_rng(0)
src = rng.uniform(0, 1000, size=(20, 2))
dst = apply_h(H_true, src) + rng.normal(scale=0.5, size=(20, 2))
H, A, s = solve(src, dst, normalized=True)
print("A:", A.shape, "  smallest singular value", round(s[-1], 4), "  next one", round(s[-2], 2))
print("true H (scaled so H[2,2] = 1):\n", np.round(H_true, 5))
print("estimate:\n", np.round(H, 5))
print("cond(A): raw pixels", f"{np.linalg.cond(dlt_matrix(src, dst)):.1e}", " normalized", f"{np.linalg.cond(A):.1e}")

# 2. the same recipe, 100 trials, 12 points packed into a 100 x 100 patch far from the origin
def mean_error(seed, normalized):
    r = np.random.default_rng(seed)
    p = r.uniform(850, 950, size=(12, 2))
    q = apply_h(H_true, p) + r.normal(scale=0.3, size=(12, 2))
    test = r.uniform(850, 950, size=(200, 2))
    Hh, _, _ = solve(p, q, normalized)
    return np.linalg.norm(apply_h(Hh, test) - apply_h(H_true, test), axis=1).mean()

for flag in (False, True):
    errs = [mean_error(seed, flag) for seed in range(100)]
    print(f"normalized={flag!s:5}  median error {np.median(errs):.2f} px   worst of 100 {max(errs):.1f} px")
# prints: A: (40, 9)   smallest singular value 0.0077   next one 3.25
#         true H (scaled so H[2,2] = 1):
#          [[  1.2      0.1    300.    ]
#          [ -0.05     1.1    150.    ]
#          [  0.0002   0.0001   1.    ]]
#         estimate:
#          [[  1.19855   0.09968 300.23439]
#          [ -0.04961   1.0987  149.83381]
#          [  0.0002    0.0001    1.     ]]
#         cond(A): raw pixels 4.2e+08  normalized 1.7e+03
#         normalized=False  median error 1.40 px   worst of 100 160.0 px
#         normalized=True   median error 0.26 px   worst of 100 0.6 px
`}</Code>
      <p>
        The estimate matches <M>{String.raw`H`}</M> to about 0.2 pixels of drift in the translation. The smallest singular value is tiny (0.0077) next to the second smallest (3.25): a clean gap, so the last right singular vector is well defined. One practical trap: with exactly four pairs <M>{String.raw`A`}</M> is 8 by 9, <code>S</code> has only 8 values, and <code>Vt[-1]</code> is still the null vector only because <code>np.linalg.svd</code> returns the full 9 by 9 <code>Vt</code> by default. If you pass <code>full_matrices=False</code> on a wide matrix you lose it.
      </p>
      <GoesWrong
        title="Ah = 0 on raw pixel coordinates"
        symptom={<>The recovered homography is visibly off, and its answer changes when you shift the image origin or change the image size. In the test above, with 12 points packed in a 100 by 100 patch near pixel (900, 900), the median error is 1.40 pixels against 0.26 pixels after normalization, and the worst of 100 trials is 160 pixels.</>}
        cause={<>Pixel coordinates run into the thousands, while the homogeneous 1 stays at 1 and the products <M>{String.raw`ux`}</M> reach a million. The columns of <M>{String.raw`A`}</M> differ in scale by many orders of magnitude, and the points all sit far from the origin, so the useful variation is a small wobble on a big offset. The smallest singular value is then poorly separated from the next, and the null vector is dominated by round-off and noise (<code>np.linalg.cond(A)</code> was 4e8 for the raw points of a 1000 by 1000 image against 2e3 after normalization).</>}
        fix={<>Normalize the points first: translate the centroid to the origin and scale so the average distance from it is <M>{String.raw`\sqrt{2}`}</M>. Solve, then undo it with <M>{String.raw`H = T_{\mathrm{dst}}^{-1}\tilde{H}\,T_{\mathrm{src}}`}</M>, as in the code. This is <Term id="hartley-normalization">Hartley normalization</Term> (<Link to="/course/17-numerics#normalize-before-you-solve">lesson 17</Link>).</>}
      />
      <InTheWild title="The DLT homography" field="Vision">
        <p>
          Hartley and Zisserman's <cite>Multiple View Geometry in Computer Vision</cite> opens its chapter on estimating 2D projective transformations with the DLT: each point pair gives equations linear in the entries of <M>{String.raw`H`}</M>, stacked into a matrix <M>{String.raw`A`}</M>, and the solution of <M>{String.raw`A\mathbf{h} = 0`}</M> is the last right singular vector reshaped to 3 by 3. The same trick estimates the fundamental matrix from eight or more point pairs (Hartley, 1997, below) and, written the right way, triangulates a 3D point and fits a camera matrix.
        </p>
      </InTheWild>
      <h4>A close cousin: total least squares</h4>
      <p>
        Lesson 07 assumed that only <M>{String.raw`\mathbf{b}`}</M> is noisy. If the columns of <M>{String.raw`A`}</M> are noisy too, ordinary least squares is biased, and the fix is an <M>{String.raw`A\mathbf{h} = 0`}</M> problem in disguise. <b>Result.</b> Stack <M>{String.raw`[A \mid \mathbf{b}]`}</M>, take its last right singular vector <M>{String.raw`\mathbf{v} = (\mathbf{v}_{1:n}, v_{n+1})`}</M>, and set <M>{String.raw`\hat{\mathbf{x}} = -\mathbf{v}_{1:n}/v_{n+1}`}</M>. <b>Intuition.</b> You want <M>{String.raw`A\mathbf{x} - \mathbf{b} \approx 0`}</M>, which is <M>{String.raw`[A \mid \mathbf{b}]\,(\mathbf{x}, -1) \approx 0`}</M>: the unknown is the vector <M>{String.raw`(\mathbf{x}, -1)`}</M>, found only up to scale, so scale the best null vector until its last entry is <M>{String.raw`-1`}</M>. This treats errors in <M>{String.raw`A`}</M> and in <M>{String.raw`\mathbf{b}`}</M> alike.
      </p>
      <h4>Kabsch: the best rotation between two point sets</h4>
      <p>
        One more problem that the SVD solves in one line, and the one that <Link to="/course/03-determinant#the-sign-orientation-and-flips">lesson 03</Link> promised: given matched 3D points <M>{String.raw`\mathbf{p}_i`}</M> and <M>{String.raw`\mathbf{q}_i`}</M> (two scans of the same object, a skeleton and a reference), find the rotation <M>{String.raw`R`}</M> and shift <M>{String.raw`\mathbf{t}`}</M> that make <M>{String.raw`R\mathbf{p}_i + \mathbf{t}`}</M> as close as possible to <M>{String.raw`\mathbf{q}_i`}</M>. This is the <Term id="kabsch-algorithm">Kabsch algorithm</Term>, a case of the orthogonal Procrustes problem.
      </p>
      <p>
        Do a small case by hand. Let <M>{String.raw`\mathbf{p}`}</M> be the four points <M>{String.raw`(1,0), (0,1), (-1,0), (0,-1)`}</M> and <M>{String.raw`\mathbf{q}`}</M> the same points turned by 90 degrees: <M>{String.raw`(0,1), (-1,0), (0,-1), (1,0)`}</M>. Both clouds already have their centroid at the origin. Add up the outer products <M>{String.raw`H = \sum_i\mathbf{p}_i\mathbf{q}_i^\top`}</M>: the four terms give <M>{String.raw`H = \begin{bmatrix} 0 & 2 \\ -2 & 0 \end{bmatrix}`}</M>, which is <M>{String.raw`2R^\top`}</M> for the rotation <M>{String.raw`R = \begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}`}</M> we started with. Its SVD is <M>{String.raw`U = R^\top`}</M>, <M>{String.raw`\Sigma = 2I`}</M>, <M>{String.raw`V = I`}</M>, and <M>{String.raw`VU^\top = R`}</M>. The cross-covariance of a round cloud is the inverse rotation stretched, and the SVD strips the stretch.
      </p>
      <p>
        <b>Result.</b> Subtract each cloud's centroid, form <M>{String.raw`H = \sum_i(\mathbf{p}_i-\bar{\mathbf{p}})(\mathbf{q}_i-\bar{\mathbf{q}})^\top`}</M> (3 by 3, with <M>{String.raw`P`}</M> and <M>{String.raw`Q`}</M> holding one point per row it is <code>(P - cp).T @ (Q - cq)</code>), take <M>{String.raw`H = U\Sigma V^\top`}</M> and set
      </p>
      <Math>{String.raw`R = V\,\mathrm{diag}(1, 1, d)\,U^\top, \qquad d = \det(VU^\top) = \pm 1, \qquad \mathbf{t} = \bar{\mathbf{q}} - R\bar{\mathbf{p}}`}</Math>
      <p>
        <b>Intuition.</b> Minimizing <M>{String.raw`\sum\lVert R\mathbf{p}_i-\mathbf{q}_i\rVert^2`}</M> over rotations is the same as maximizing <M>{String.raw`\sum\mathbf{q}_i^\top R\mathbf{p}_i = \mathrm{tr}(RH) = \mathrm{tr}(\Sigma\,V^\top RU)`}</M>, since lengths of <M>{String.raw`\mathbf{p}`}</M> and <M>{String.raw`\mathbf{q}`}</M> do not depend on <M>{String.raw`R`}</M>. The matrix <M>{String.raw`V^\top RU`}</M> is orthogonal, so its diagonal entries are at most 1, and the trace is largest when it is the identity: <M>{String.raw`R = VU^\top`}</M>. Keep both rotations and drop <M>{String.raw`\Sigma`}</M>. But <M>{String.raw`VU^\top`}</M> may have determinant −1, a reflection (<Link to="/course/08-orthogonal-matrices#rotations-and-reflections">lesson 08</Link>), so the correction flips the sign of the last singular direction, the one that costs least. Check the singular values too: if the last two are near zero (points on a line) the rotation about that line is undetermined.
      </p>
      <KabschFig />
      <Code lang="python" file="kabsch.py">{String.raw`
import numpy as np

rng = np.random.default_rng(0)

def kabsch(P, Q):
    """Best rotation R and shift t with R p_i + t close to q_i. P, Q have shape (N, 3), one point per row."""
    cp, cq = P.mean(axis=0), Q.mean(axis=0)
    H = (P - cp).T @ (Q - cq)                 # (3, 3) cross-covariance, sum of p_i q_i^T
    U, S, Vt = np.linalg.svd(H)
    d = np.sign(np.linalg.det(Vt.T @ U.T))    # +1 for a rotation, -1 for a reflection
    R = Vt.T @ np.diag([1.0, 1.0, d]) @ U.T   # flip the last singular direction if needed
    t = cq - R @ cp
    return R, t, S

# a known rigid motion: 30 degrees about the z axis, then a shift
a = np.deg2rad(30)
R_true = np.array([[np.cos(a), -np.sin(a), 0], [np.sin(a), np.cos(a), 0], [0, 0, 1]])
t_true = np.array([0.5, -1.0, 2.0])

P = rng.normal(size=(50, 3)) * [3.0, 1.0, 0.3]            # a flat-ish cloud, shape (50, 3)
Q = P @ R_true.T + t_true + 0.02 * rng.normal(size=P.shape)

R, t, S = kabsch(P, Q)
print("shapes:", P.shape, Q.shape, R.shape, t.shape, " singular values of H:", np.round(S, 1))
print("det R =", round(np.linalg.det(R), 6), "  R^T R = I:", np.allclose(R.T @ R, np.eye(3)))
print("rotation error (degrees):", round(np.degrees(np.arccos((np.trace(R.T @ R_true) - 1) / 2)), 3))
print("shift:", np.round(t, 3), "  true:", t_true)
print("rms residual:", round(np.sqrt(np.mean(np.sum((P @ R.T + t - Q) ** 2, axis=1))), 4))

# a mirrored target: the unconstrained answer would be a reflection, the correction keeps det = +1
Qm = Q * [-1, 1, 1]
U, _, Vt = np.linalg.svd((P - P.mean(0)).T @ (Qm - Qm.mean(0)))
print("mirrored target, plain V U^T has det", round(np.linalg.det(Vt.T @ U.T)))
Rm, _, _ = kabsch(P, Qm)
print("mirrored target, with the correction det R =", round(np.linalg.det(Rm)))
# prints: shapes: (50, 3) (50, 3) (3, 3) (3,)  singular values of H: [551.1  34.    3.1]
#         det R = 1.0   R^T R = I: True
#         rotation error (degrees): 0.156
#         shift: [ 0.5   -1.002  1.994]   true: [ 0.5 -1.   2. ]
#         rms residual: 0.0363
#         mirrored target, plain V U^T has det -1
#         mirrored target, with the correction det R = 1
`}</Code>
      <p>
        The rotation is recovered to 0.16 degrees from 2 percent noise. The three singular values of <M>{String.raw`H`}</M> (551, 34, 3.1) are all clearly above zero, so the fit is well determined; the cloud was made flat on purpose, and 3.1 is already small next to the others. For the mirrored target, the plain formula gives a reflection (determinant −1) and the correction forces a rotation, at the cost of a worse fit, which is the warning sign from lesson 03: if the error jumps, the two inputs disagree about handedness.
      </p>
      <InTheWild title="Kabsch inside ICP" field="Robotics">
        <p>
          Iterative closest point (Besl and McKay, 1992) aligns two 3D scans that are not yet matched. Each round pairs every point of one scan with its nearest neighbour in the other, solves for the best rotation and shift for those pairs, which is exactly the Kabsch step above, applies it and repeats. Each round can only lower the mean squared distance, so it converges to a local minimum, and that is why ICP needs a rough initial alignment.
        </p>
      </InTheWild>
      <Table label="One decomposition, four jobs">
        <thead>
          <tr>
            <th>Job</th>
            <th>What you take from the SVD</th>
            <th>What the singular values tell you</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Best rank-<M>{String.raw`k`}</M> copy</td>
            <td><M>{String.raw`U_k\Sigma_kV_k^\top`}</M></td>
            <td>Error is <M>{String.raw`\sigma_{k+1}`}</M></td>
          </tr>
          <tr>
            <td>Least squares, any <M>{String.raw`A`}</M></td>
            <td><M>{String.raw`V\Sigma^{+}U^\top\mathbf{b}`}</M></td>
            <td>Tiny <M>{String.raw`\sigma`}</M> amplify noise: cut them</td>
          </tr>
          <tr>
            <td>Best unit null vector</td>
            <td>Last row of <code>Vt</code></td>
            <td><M>{String.raw`\sigma_n`}</M> is the leftover <M>{String.raw`\lVert A\mathbf{h}\rVert`}</M></td>
          </tr>
          <tr>
            <td>Best rotation (Kabsch)</td>
            <td><M>{String.raw`V\,\mathrm{diag}(1,1,d)\,U^\top`}</M></td>
            <td>Near-zero last two: rotation not determined</td>
          </tr>
        </tbody>
      </Table>

      <ReadingPaper
        paper="Hartley, In Defense of the Eight-Point Algorithm (IEEE TPAMI, 1997)"
        href="https://www.csd.uoc.gr/~hy576/bibliography/i0580.pdf"
        read={[
          <>Section 2.2, <i>Linear Solution for the Fundamental Matrix</i>: the stacked matrix <M>{String.raw`A`}</M> with 9 columns, and the unit vector <M>{String.raw`\mathbf{f}`}</M> that minimizes <M>{String.raw`\lVert A\mathbf{f}\rVert`}</M>. This is this lesson's <M>{String.raw`A\mathbf{h}=0`}</M>.</>,
          <>Sections 3 and 4, <i>Transformation of the Input</i> and <i>Condition of the System of Equations</i>: why the answer changes when you move the origin, and why <M>{String.raw`A^\top A`}</M> is badly conditioned for raw pixels.</>,
          <>Section 5, <i>Normalizing Transformations</i> (5.1, Isotropic Scaling): the recipe of the <M>{String.raw`\sqrt{2}`}</M> scaling used in the code above.</>,
        ]}
        skip={[
          <>Section 2.3 and Section 6 (the rank-2 constraint on the fundamental matrix and how normalization affects it): a topic of its own, which matters once you need a valid fundamental matrix.</>,
          <>Sections 7.1 to 7.3 (the other algorithms and the many plots): read only the findings in 7.3.1 and 7.3.4, and the closing summary.</>,
        ]}
        notation={[
          [<M key="k1">{String.raw`A`}</M>, <M key="k2">{String.raw`A`}</M>, 'The stacked matrix with one row per equation (the paper has one row per point pair, we have two for a homography).'],
          [<M key="k3">{String.raw`\mathbf{f}`}</M>, <M key="k4">{String.raw`\mathbf{h}`}</M>, 'The 9-vector of unknowns, the entries of the fundamental matrix F (our homography H).'],
          [<M key="k5">{String.raw`\mathbf{u} = (u, v, 1)^\top,\ \mathbf{u}' = (u', v', 1)^\top`}</M>, <M key="k6">{String.raw`(x, y, 1),\ (u, v, 1)`}</M>, 'Matched points in homogeneous coordinates in the two images. The paper writes the constraint as u′ᵀ F u = 0.'],
          [<M key="k7">{String.raw`T`}</M>, <M key="k8">{String.raw`T_{\mathrm{src}}, T_{\mathrm{dst}}`}</M>, 'The normalizing transformation (translate the centroid to the origin, then scale), one per image.'],
        ]}
        keyFigure={<>Fig. 6 (in Section 7.3.1): the base-10 logarithm of the condition number of the system against the number of points, one curve without normalization and one with. The paper reports an improvement of roughly a factor of 10 to the power 8 for the house images, which matches the 4e8 against 2e3 we measured. Fig. 8 compares the normalized and unnormalized algorithms on the final result.</>}
        claims={[
          ['The unnormalized eight-point algorithm is ill-conditioned because of coordinate scale, not because the method is weak.', 'Sections 3 and 4 give the argument, and Fig. 6 shows the condition number drop with normalization.'],
          ['A normalized linear solution is nearly as good as the best iterative methods.', 'Experiments on five real image pairs against iterative and gradient-based methods (Section 7.3, Figs. 8 to 12), with the closing summary stating it performs almost as well while running about 20 times faster.'],
        ]}
      />

      <FurtherReading
        items={[
          { title: 'Multiple View Geometry in Computer Vision, chapter 4: Estimation, 2D projective transformations (Hartley and Zisserman, 2nd edition, 2004)', href: 'https://www.cambridge.org/core/product/identifier/9780511811685/type/book', why: 'The standard reference for the DLT (section 4.1) and for why normalization is not optional (section 4.4, Transformation invariance and normalization).' },
          { title: 'Numerical Linear Algebra, Lecture 5: More on the SVD (Trefethen and Bau, SIAM, 1997)', href: 'https://people.maths.ox.ac.uk/trefethen/text.html', why: 'A clean statement and proof of the low-rank approximation theorem, in both the 2-norm and the Frobenius norm.' },
          { title: 'numpy.linalg.pinv reference', href: 'https://numpy.org/doc/stable/reference/generated/numpy.linalg.pinv.html', why: 'Exactly what rcond cuts off, and the rtol alias added in NumPy 2.0.' },
        ]}
      />
      <Note label="Practical takeaway">
        <p>Never form <M>{String.raw`A^\top A`}</M> to solve a least-squares problem: call <code>lstsq</code> or <code>pinv</code>, which use the SVD, and print the singular values first. If the smallest are near noise level, set <code>rcond</code> (about 1e-6 for double-precision data with measurement noise) so that pure noise is not inverted. For any "best unit null vector" problem (homography, fundamental matrix, plane fit), stack the equations, normalize the points to a centroid at the origin and mean distance <M>{String.raw`\sqrt{2}`}</M>, and take the last row of <code>Vt</code>. For a rigid alignment of matched points, use Kabsch and check <code>det(R) = +1</code>.</p>
      </Note>

      <Checks>
        <Check q={<>A matrix has singular values 10, 3 and 0.001. You solve <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M> and <M>{String.raw`\mathbf{b}`}</M> has a little noise. Which direction of the solution is unreliable, and what do you do about it?</>}>
          <p>
            The third: its <M>{String.raw`\mathbf{v}_3`}</M> coefficient is <M>{String.raw`(\mathbf{u}_3^\top\mathbf{b})/0.001`}</M>, so noise along <M>{String.raw`\mathbf{u}_3`}</M> is multiplied by 1000, against 0.1 for the first direction and 0.33 for the second. Noise of 0.01 in <M>{String.raw`\mathbf{b}`}</M> along <M>{String.raw`\mathbf{u}_3`}</M> moves that coefficient by 10, while the other two move by 0.001 and 0.003. Cut the direction: set <code>rcond</code> a little above 0.001/10 = 1e-4 (for example 1e-3), so the solution keeps only the first two directions. You lose whatever true signal lay along <M>{String.raw`\mathbf{v}_3`}</M>, but the answer stops depending on the noise. If you must have that direction, get better measurements or add a prior.
          </p>
        </Check>
        <Check q="An image matrix has singular values that fall from 500 to 5 within the first 10 values and then slowly to 1. Is a rank-10 copy a good approximation, and what error does Eckart-Young promise?">
          <p>
            In the spectral norm the error is exactly <M>{String.raw`\sigma_{11}`}</M>, which sits at about 5 or a little below, against <M>{String.raw`\sigma_1 = 500`}</M>: a relative spectral error of 1 percent or less. So the strongest structure is captured. In the Frobenius norm the error is the root of the sum of squares of all the remaining values. If the 100 remaining values average around 3, that sum is about <M>{String.raw`\sqrt{100\cdot 9} = 30`}</M>, still small against <M>{String.raw`\lVert A\rVert_F \ge 500`}</M>. But the slow tail says the rest of the image is spread over many weak directions (texture or noise), so rank 10 is a good summary and a visibly smooth copy, not a faithful one.
          </p>
        </Check>
        <Check q={<>You stack 12 noisy point correspondences into a matrix <M>{String.raw`A`}</M> and solve <M>{String.raw`A\mathbf{h} = 0`}</M> with the SVD. What does the smallest singular value tell you about your data, and why can you not just require <M>{String.raw`\mathbf{h} = 0`}</M>?</>}>
          <p>
            Twelve pairs give a 24 by 9 matrix. If the matches were exact, <M>{String.raw`\sigma_9`}</M> would be 0 and <M>{String.raw`\mathbf{v}_9`}</M> an exact null vector. With noise <M>{String.raw`\sigma_9 = \lVert A\mathbf{v}_9\rVert`}</M> is the smallest achievable residual over unit vectors: it grows with the pixel noise and jumps if one match is wrong, so it is a data-quality check (compare it to <M>{String.raw`\sigma_8`}</M>, a ratio near 1 means the system is not close to a null space at all). <M>{String.raw`\mathbf{h} = 0`}</M> gives <M>{String.raw`A\mathbf{h} = 0`}</M> exactly for any <M>{String.raw`A`}</M>, so it says nothing about the data; fixing <M>{String.raw`\lVert\mathbf{h}\rVert = 1`}</M> removes that answer, and costs nothing because <M>{String.raw`H`}</M> is only defined up to scale.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
