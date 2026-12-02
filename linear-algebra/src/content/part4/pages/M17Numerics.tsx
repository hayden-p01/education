import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoDeeper, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term } from '../../../components'
import { Conditioning } from '../widgets/m17/Conditioning'
import { FloatSpacing } from '../widgets/m17/FloatSpacing'
import { EllipseFig } from '../widgets/m17/figures'
import '../styles/m17.css'

export default function M17Numerics() {
  return (
    <div className="m17">
      <Refresher>
        <ul>
          <li>
            From <Link to="/course/04-solving-ax-b#lu-elimination-saved-as-a-matrix">lesson 04</Link>: solving <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M> by elimination is an LU factorization plus two triangular solves, and a nearly singular <M>{String.raw`A`}</M> is the hard case.
          </li>
          <li>
            From <Link to="/course/12a-svd#every-matrix-is-rotate-stretch-rotate">lesson 12A</Link>: <M>{String.raw`A`}</M> sends the unit circle to an ellipse whose axis lengths are the singular values.
          </li>
          <li>
            From <Link to="/course/12b-using-the-svd#solving-ah-0">lesson 12B</Link>: the homography DLT stacks equations into a matrix and takes the smallest singular vector. Lesson 07 already showed that <Link to="/course/07-least-squares#solving-it-well">the normal equations square the condition number</Link>.
          </li>
        </ul>
      </Refresher>

      <p>
        A correct algorithm solves a 3×3 system and returns an answer that is wrong in the fourth digit. Is that the algorithm's fault, the data's, or the problem's? The answer decides what you do next: change the code, clean the input, or accept that the question was asking for something the arithmetic cannot deliver. This lesson gives you a number that says which one it is, three habits that avoid most trouble, and a feel for what a float can and cannot hold. The running example is a photo of a shelf: a homography maps the image to the shelf plane, and pixel coordinates near 1000 are exactly the kind of input that makes the arithmetic miserable.
      </p>

      <H3>Condition number: how much errors grow</H3>
      <p>
        Start with the smallest system that misbehaves. Take
      </p>
      <Math>{String.raw`\begin{bmatrix}1 & 1\\ 1 & 1.0001\end{bmatrix}\begin{bmatrix}x_1\\ x_2\end{bmatrix} = \begin{bmatrix}2\\ 2.0001\end{bmatrix}.`}</Math>
      <p>
        Subtract the first equation from the second: <M>{String.raw`0.0001\,x_2 = 0.0001`}</M>, so <M>{String.raw`x_2 = 1`}</M> and then <M>{String.raw`x_1 = 1`}</M>. Now change the second right-hand side from 2.0001 to 2.0002, a change of one part in 20,000. The same subtraction gives <M>{String.raw`0.0001\,x_2 = 0.0002`}</M>, so <M>{String.raw`x_2 = 2`}</M> and <M>{String.raw`x_1 = 0`}</M>. The answer moved from <M>{String.raw`(1, 1)`}</M> to <M>{String.raw`(0, 2)`}</M>. A relative change of <M>{String.raw`3.5\times10^{-5}`}</M> in <M>{String.raw`\mathbf{b}`}</M> produced a relative change of 1.0 in <M>{String.raw`\mathbf{x}`}</M>, an amplification of about 28,000. Nobody made a mistake here. The two equations describe two lines that are almost parallel, and almost parallel lines meet at a point that slides far when either line is nudged.
      </p>
      <Note kind="question" label="Predict first">
        <p>Before you open the widget: the lines are nudged by 2% of the size of <M>{String.raw`\mathbf{b}`}</M>. Which direction of nudge will move the crossing point most, and what happens when the lines are perpendicular?</p>
      </Note>
      <p>
        In the widget, the two lines are the rows of <M>{String.raw`A`}</M>, and the cyan and magenta dashed lines are the same lines after <M>{String.raw`\mathbf{b}`}</M> is nudged. At 90 degrees the crossing point barely moves, whatever the direction. Press Step to rotate the lines toward each other. The crossing point slides along the line of the short axis, and the ratio in the readout approaches a ceiling that is the condition number. Switch the nudge to the long axis and the ratio stays at 1 at every angle: a nudge in the direction the matrix stretches most is harmless. The damage comes only from nudges along the squeezed direction.
      </p>
      <Conditioning />
      <p>
        The picture from <Link to="/course/12a-svd#every-matrix-is-rotate-stretch-rotate">lesson 12A</Link> explains it. <M>{String.raw`A`}</M> sends the unit circle to an ellipse. To reach a target <M>{String.raw`\mathbf{b}`}</M> on the short axis, <M>{String.raw`\mathbf{x}`}</M> has to be large, because <M>{String.raw`A`}</M> shrinks that direction. So a small move of <M>{String.raw`\mathbf{b}`}</M> along the short axis needs a big move of <M>{String.raw`\mathbf{x}`}</M>. The ratio of the long axis to the short axis is the <Term id="condition-number">condition number</Term> <M>{String.raw`\kappa(A) = \sigma_{\max}/\sigma_{\min}`}</M>. For our 2×2 example the singular values are 2.00005 and 0.00005, so <M>{String.raw`\kappa = 40{,}002`}</M>, just above the 28,000 we measured, as it must be.
      </p>
      <EllipseFig />
      <p>
        <b>Result.</b> For any perturbation of the right-hand side,
      </p>
      <Math>{String.raw`\frac{\lVert \delta\mathbf{x}\rVert}{\lVert\mathbf{x}\rVert} \le \kappa(A)\,\frac{\lVert \delta\mathbf{b}\rVert}{\lVert\mathbf{b}\rVert}`}</Math>
      <p>
        and the bound is reached when <M>{String.raw`\mathbf{b}`}</M> lies along the long axis and the nudge along the short one. <b>Intuition.</b> The relative error in <M>{String.raw`\mathbf{x}`}</M> can be as large as <M>{String.raw`\kappa`}</M> times the relative error in <M>{String.raw`\mathbf{b}`}</M>. For a singular matrix <M>{String.raw`\sigma_{\min} = 0`}</M> and the bound is infinite, so near singular means large.
      </p>
      <p>
        The condition number belongs to the problem, not to the algorithm. The error in <M>{String.raw`\mathbf{b}`}</M> need not come from you: a measurement has noise, and storing <M>{String.raw`\mathbf{b}`}</M> in a float already rounds it by a relative <M>{String.raw`10^{-16}`}</M> (float64) or <M>{String.raw`10^{-7}`}</M> (float32). No algorithm can undo an error that was in the input before it ran. That gives a rule of thumb: you lose about <M>{String.raw`\log_{10}\kappa`}</M> decimal digits, out of about 16 in float64 and 7 in float32. The Hilbert matrix, a standard ill-conditioned example, lets you watch the rule at work. Each system below has the known answer of all ones, so the error is measurable.
      </p>
      <Code lang="python" file="hilbert_digits.py">{String.raw`
import numpy as np
from scipy.linalg import hilbert

# 1. Digits lost track log10(kappa). Hilbert matrices, float64, true solution = all ones.
print("n   cond(A)     rel. error   log10(cond)  digits kept")
for n in (4, 6, 8, 10, 12):
    A = hilbert(n)                                  # (n, n)
    x_true = np.ones(n)
    b = A @ x_true
    x = np.linalg.solve(A, b)
    err = np.linalg.norm(x - x_true) / np.linalg.norm(x_true)
    k = np.linalg.cond(A)
    print(f"{n:2d}  {k:9.2e}  {err:10.2e}  {np.log10(k):9.1f}  {-np.log10(err):9.1f}")

# 2. solve versus inv on the same system (n = 10)
A = hilbert(10); b = A @ np.ones(10)
x_solve = np.linalg.solve(A, b)
x_inv = np.linalg.inv(A) @ b
rel = lambda x: np.linalg.norm(A @ x - b) / np.linalg.norm(b)
print("relative residual  solve: %.1e   inv @ b: %.1e" % (rel(x_solve), rel(x_inv)))
print("||A @ inv(A) - I|| = %.1e" % np.linalg.norm(A @ np.linalg.inv(A) - np.eye(10)))

# 3. A^T A squares the condition number
rng = np.random.default_rng(0)
M = rng.normal(size=(40, 5)) @ np.diag([1, 1, 1, 1, 1e-3])      # (40, 5), one weak column
print("shapes", M.shape, (M.T @ M).shape)
print("cond(M) = %.3e   cond(M^T M) = %.3e   cond(M)^2 = %.3e" % (np.linalg.cond(M), np.linalg.cond(M.T @ M), np.linalg.cond(M) ** 2))
# prints: n   cond(A)     rel. error   log10(cond)  digits kept
# prints:  4   1.55e+04    3.12e-14        4.2       13.5
# prints:  6   1.50e+07    9.43e-11        7.2       10.0
# prints:  8   1.53e+10    8.31e-08       10.2        7.1
# prints: 10   1.60e+13    4.34e-04       13.2        3.4
# prints: 12   1.71e+16    6.68e-02       16.2        1.2
# prints: relative residual  solve: 1.1e-16   inv @ b: 1.1e-04
# prints: ||A @ inv(A) - I|| = 2.8e-04
# prints: shapes (40, 5) (5, 5)
# prints: cond(M) = 9.859e+02   cond(M^T M) = 9.720e+05   cond(M)^2 = 9.720e+05
`}</Code>
      <p>
        The last column of the table is about 3 digits kept for <M>{String.raw`\kappa = 1.6\times10^{13}`}</M>, close to the 16 − 13.2 = 2.8 that the rule predicts. At <M>{String.raw`n = 12`}</M> the condition number is about <M>{String.raw`10^{16}`}</M> and the answer is correct to one digit. The bound is a ceiling, so a given system can do slightly better than the rule, and the first rows do (13.5 digits kept against 11.8 predicted), but you cannot count on it.
      </p>
      <GoDeeper to="/advanced/matrix-norms#the-spectral-norm-is-the-largest-stretch">The advanced lesson defines the spectral norm as the largest stretch, which turns the condition number into a ratio of norms you can bound and estimate.</GoDeeper>

      <H3>Never invert explicitly</H3>
      <p>
        Suppose you need one answer, <M>{String.raw`\mathbf{x} = A^{-1}\mathbf{b}`}</M>. Do you need the whole inverse? No. Lesson 04 factored <M>{String.raw`A`}</M> into <M>{String.raw`LU`}</M> once, and then one forward and one backward triangular solve gave <M>{String.raw`\mathbf{x}`}</M>. <code>np.linalg.solve(A, b)</code> does exactly that, through the LAPACK routine <code>gesv</code>. <code>inv(A) @ b</code> first solves <M>{String.raw`n`}</M> systems, one for each column of the identity, to build <M>{String.raw`A^{-1}`}</M> as a matrix, then multiplies. That is more work, and every extra operation adds rounding. The code above already shows the cost on the Hilbert matrix with <M>{String.raw`n = 10`}</M>: the relative residual <M>{String.raw`\lVert A\mathbf{x} - \mathbf{b}\rVert / \lVert\mathbf{b}\rVert`}</M> is 1e-16 for <code>solve</code> and 1e-4 for <code>inv(A) @ b</code>, and <M>{String.raw`A A^{-1}`}</M> differs from the identity by about 3e-4. Both methods face the same <M>{String.raw`\kappa`}</M>, but <code>solve</code> returns an answer that fits the equations to working precision, while the inverse does not.
      </p>
      <p>
        <b>Result.</b> Use <code>solve</code> for one right-hand side. For many right-hand sides, factor once and reuse the factors (<code>scipy.linalg.lu_factor</code> and <code>lu_solve</code>, or Cholesky for a symmetric positive definite matrix, <Link to="/course/11-symmetric-matrices">lesson 11</Link>). In PyTorch use <code>torch.linalg.solve</code> rather than <code>torch.inverse</code>. <b>Intuition.</b> The inverse is an answer to a thousand questions you did not ask. Asking only the one you need is both cheaper and more accurate.
      </p>
      <p>
        Least squares has the same trap, in a quieter form. The textbook answer <M>{String.raw`\hat{\mathbf{x}} = (A^\top A)^{-1}A^\top\mathbf{b}`}</M> forms <M>{String.raw`A^\top A`}</M> first. <Link to="/course/07-least-squares#solving-it-well">Lesson 07</Link> showed the damage in float32 and on a degree-10 polynomial fit. Here is the reason in one line, worked on a matrix small enough to do by hand.
      </p>
      <h4>Derivation: why A<sup>T</sup>A squares the condition number</h4>
      <p>Take <M>{String.raw`A = \begin{bmatrix}1 & 0\\0 & 0.01\end{bmatrix}`}</M>. Its singular values are 1 and 0.01, so <M>{String.raw`\kappa(A) = 100`}</M>. Multiply:</p>
      <Math>{String.raw`A^\top A = \begin{bmatrix}1 & 0\\0 & 10^{-4}\end{bmatrix},\qquad \kappa(A^\top A) = \frac{1}{10^{-4}} = 10^{4} = \kappa(A)^2.`}</Math>
      <p>Now the general case. Write the SVD from <Link to="/course/12a-svd#where-the-svd-comes-from">lesson 12A</Link>, <M>{String.raw`A = U\Sigma V^\top`}</M>, with <M>{String.raw`U^\top U = I`}</M>.</p>
      <Math>{String.raw`A^\top A = V\Sigma^\top U^\top\, U\Sigma V^\top = V\,\Sigma^\top\Sigma\,V^\top = V\,\Sigma^2 V^\top.`}</Math>
      <p>This is already an SVD of <M>{String.raw`A^\top A`}</M> (rotate, scale, rotate back), so its singular values are the squares <M>{String.raw`\sigma_i^2`}</M>. Take the ratio of the largest to the smallest:</p>
      <Math>{String.raw`\kappa(A^\top A) = \frac{\sigma_{\max}^2}{\sigma_{\min}^2} = \kappa(A)^2.`}</Math>
      <p>The insight: forming <M>{String.raw`A^\top A`}</M> loses twice as many digits as the problem needs, before any solving starts. Part 3 of the first code listing confirms it on a random 40×5 matrix with one weak column: <M>{String.raw`\kappa(M) = 986`}</M>, <M>{String.raw`\kappa(M^\top M) = 9.72\times10^5`}</M>, and <M>{String.raw`\kappa(M)^2 = 9.72\times10^5`}</M>.</p>
      <p>
        To avoid the squaring, solve with a method that works on <M>{String.raw`A`}</M> directly. <code>np.linalg.lstsq</code> uses the SVD. QR (<Link to="/course/08-orthogonal-matrices#gram-schmidt-and-qr-straightening-a-basis">lesson 08</Link>) gives <M>{String.raw`R\hat{\mathbf{x}} = Q^\top\mathbf{b}`}</M>, where <M>{String.raw`R`}</M> has the same condition number as <M>{String.raw`A`}</M>. For a rank-deficient problem use the pseudo-inverse with a cutoff on small singular values (<Link to="/course/12b-using-the-svd#the-pseudo-inverse">lesson 12B</Link>), which <code>lstsq</code> and <code>np.linalg.pinv</code> do for you.
      </p>
      <GoesWrong
        title="np.linalg.inv producing garbage"
        symptom={<>A regression or pose solve returns wild coefficients that change a lot when one data point is removed, and <code>A @ np.linalg.inv(A)</code> is visibly not the identity. Sometimes the result contains infinities.</>}
        cause={<><M>{String.raw`A`}</M> is ill-conditioned, with a huge condition number from strongly correlated columns or unscaled features. Forming the explicit inverse, or <M>{String.raw`A^\top A`}</M>, throws away digits the data had.</>}
        fix={<>Print <code>np.linalg.cond(A)</code>. Replace the inverse with <code>np.linalg.solve</code> or <code>np.linalg.lstsq</code>, scale the columns, and check the relative residual and the float32 versus float64 difference.</>}
      />
      <GoDeeper to="/advanced/iterative-solvers#when-you-can-only-multiply">The advanced lesson solves systems when you can only multiply by A, with conjugate gradient and similar methods, so no inverse or factorization is ever formed.</GoDeeper>

      <H3>Normalize before you solve</H3>
      <p>
        Some ill-conditioning is not in the problem at all. It comes from the units you chose. Take the 2×2 matrix whose first column is measured in millions and whose second is a plain 1:
      </p>
      <Math>{String.raw`B = \begin{bmatrix}10^6 & 1\\ 2\times10^6 & 1\end{bmatrix}\quad\Rightarrow\quad \kappa(B) = 5\times10^{6}.`}</Math>
      <p>
        The ellipse is a needle: the first column is a million times longer than the second, so the short axis is tiny before any "real" difficulty arrives. Divide the first column by <M>{String.raw`10^6`}</M> and you get <M>{String.raw`\begin{bmatrix}1 & 1\\ 2 & 1\end{bmatrix}`}</M>, with <M>{String.raw`\kappa = 6.85`}</M>. Nothing about the underlying question changed, only the unit of the first unknown, and the condition number dropped by six orders of magnitude. Rescaling the columns, and centering them, rounds the needle off.
      </p>
      <Note kind="question" label="Predict first">
        <p>In the homography DLT of <Link to="/course/12b-using-the-svd#solving-ah-0">lesson 12B</Link>, each point pair contributes rows with entries such as <M>{String.raw`u`}</M>, <M>{String.raw`v`}</M>, <M>{String.raw`x u`}</M> and a plain 1. For pixels near 1000, how far apart will the sizes of these entries be, and what will that do to the singular values?</p>
      </Note>
      <p>
        The table has the answer for one pixel, <M>{String.raw`(u, v) = (900, 700)`}</M>, matched to <M>{String.raw`(x, y) = (920, 690)`}</M>. The first of its two DLT rows is <M>{String.raw`(-u, -v, -1, 0, 0, 0, xu, xv, x)`}</M>. On the right, the points of each image were shifted so that their centroid is the origin and scaled so that the average distance from it is <M>{String.raw`\sqrt2`}</M>. This is <Term id="hartley-normalization">Hartley normalization</Term>.
      </p>
      <Table label="Magnitudes in a DLT row">
        <thead>
          <tr>
            <th>Entry</th>
            <th>Raw pixels</th>
            <th>Normalized</th>
          </tr>
        </thead>
        <tbody>
          <tr><td><M>{String.raw`-u`}</M></td><td className="num">−900</td><td className="num">0.47</td></tr>
          <tr><td><M>{String.raw`-v`}</M></td><td className="num">−700</td><td className="num">−0.24</td></tr>
          <tr><td><M>{String.raw`-1`}</M></td><td className="num">−1</td><td className="num">−1</td></tr>
          <tr><td><M>{String.raw`x u`}</M></td><td className="num">828,000</td><td className="num">0.20</td></tr>
          <tr><td><M>{String.raw`x v`}</M></td><td className="num">644,000</td><td className="num">−0.10</td></tr>
          <tr><td><M>{String.raw`x`}</M></td><td className="num">920</td><td className="num">−0.42</td></tr>
        </tbody>
      </Table>
      <p>
        The raw entries run from 1 to 828,000, a range of about <M>{String.raw`10^6`}</M>. The normalized entries all sit between 0.1 and 1. The stacked matrix inherits that spread, so its singular values are spread too. The recipe is short: shift each point set to zero mean, scale it so the mean distance is <M>{String.raw`\sqrt2`}</M>, solve the DLT in those coordinates to get <M>{String.raw`\hat{H}`}</M>, and undo the change:
      </p>
      <Math>{String.raw`H = T'^{-1}\,\hat{H}\,T`}</Math>
      <p>
        Here <M>{String.raw`T`}</M> and <M>{String.raw`T'`}</M> are the 3×3 shift-and-scale matrices of the two images, so the first normalizes the source points and the second the target points. The code runs the experiment 200 times on 8 noisy point pairs, with float64 and 0.5 pixel of noise.
      </p>
      <Code lang="python" file="dlt_normalization.py">{String.raw`
import numpy as np

H_true = np.array([[0.9, 0.1, 40.0], [-0.05, 1.1, 25.0], [1e-4, 2e-4, 1.0]])   # (3, 3)

def warp(H, P):                       # P is (N, 2) pixels, returns (N, 2)
    q = np.c_[P, np.ones(len(P))] @ H.T
    return q[:, :2] / q[:, 2:]

def dlt(P, Q):
    # two rows per correspondence (u, v) -> (x, y); returns the stacked matrix A and H
    rows = []
    for (u, v), (x, y) in zip(P, Q):
        rows.append([-u, -v, -1, 0, 0, 0, x * u, x * v, x])
        rows.append([0, 0, 0, -u, -v, -1, y * u, y * v, y])
    A = np.array(rows)                                 # (2N, 9)
    _, S, Vh = np.linalg.svd(A)
    return A, S, Vh[-1].reshape(3, 3)

def normalizer(P):                    # Hartley: centroid to origin, mean distance sqrt(2)
    c = P.mean(axis=0)
    s = np.sqrt(2) / np.linalg.norm(P - c, axis=1).mean()
    return np.array([[s, 0, -s * c[0]], [0, s, -s * c[1]], [0, 0, 1.0]])

def one_trial(seed):
    rng = np.random.default_rng(seed)
    P = rng.uniform([600, 400], [1400, 1000], size=(8, 2))        # (8, 2) pixels, near 1000
    Q = warp(H_true, P) + rng.normal(scale=0.5, size=(8, 2))      # 0.5 px of noise
    test = rng.uniform([600, 400], [1400, 1000], size=(200, 2))
    truth = warp(H_true, test)
    A, S, H = dlt(P, Q)
    T, Tp = normalizer(P), normalizer(Q)
    An, Sn, Hn = dlt(warp(T, P), warp(Tp, Q))
    Hn = np.linalg.inv(Tp) @ Hn @ T                                # undo: H = T'^-1 H^ T
    err = lambda H_: np.linalg.norm(warp(H_, test) - truth, axis=1).mean()
    return A, An, S[0] / S[-1], Sn[0] / Sn[-1], S[-1], Sn[-1], err(H), err(Hn)

A, An, *_ = one_trial(0)
print("stacked matrix", A.shape)
print("one raw row   :", np.array2string(A[0], precision=0, suppress_small=True))
print("one normalized:", np.array2string(An[0], precision=2, suppress_small=True))

R = np.array([one_trial(s)[2:] for s in range(200)])               # (200, 6)
med = np.median(R, axis=0); p90 = np.percentile(R[:, 4:], 90, axis=0)
print("median cond            : raw %.1e   normalized %.1e" % (med[0], med[1]))
print("median smallest sigma  : raw %.1e   normalized %.1e" % (med[2], med[3]))
print("median test error (px) : raw %.2f   normalized %.2f" % (med[4], med[5]))
print("90th percentile (px)   : raw %.2f   normalized %.2f" % (p90[0], p90[1]))
# prints: stacked matrix (16, 9)
# prints: one raw row   : [ -1110.   -562.     -1.      0.      0.      0. 992688. 502685.    895.]
# prints: one normalized: [-0.03  0.36 -1.    0.    0.    0.    0.   -0.02  0.07]
# prints: median cond            : raw 1.3e+08   normalized 1.2e+03
# prints: median smallest sigma  : raw 2.9e-02   normalized 6.1e-03
# prints: median test error (px) : raw 0.83   normalized 0.55
# prints: 90th percentile (px)   : raw 2.42   normalized 0.99
`}</Code>
      <p>
        The condition number of the stacked matrix falls from about <M>{String.raw`10^8`}</M> to about <M>{String.raw`10^3`}</M>. Float64 has digits to spare, so the effect shows up as accuracy rather than failure: the median error on unseen points drops from 0.83 to 0.55 pixel, and the 90th percentile from 2.4 to 1.0. With a smaller image region or more noise the gap widens. The reason is that the SVD finds the vector that makes the stacked equations smallest, and without normalization the huge columns <M>{String.raw`xu`}</M> and <M>{String.raw`xv`}</M> dominate that sum, so the small entries are fitted last and worst.
      </p>
      <p>
        The same idea applies to every least-squares problem. Standardize features (zero mean, unit spread) before regression or gradient descent, so that the Hessian of <Link to="/course/16a-curvature-and-newton#why-gradient-descent-zig-zags">lesson 16A</Link> has a smaller condition number and the valley is rounder. It costs one line, and it can improve accuracy by orders of magnitude.
      </p>
      <InTheWild title="Hartley normalization" field="Vision">
        <p>
          Before the eight-point algorithm or a DLT, vision code translates the points to their centroid and scales them so the average distance is the square root of two, then maps the result back. Richard Hartley showed in 1997 that this one preprocessing step lets the eight-point algorithm for the fundamental matrix perform almost as well as the best iterative methods, while running about 20 times faster. The same two-line recipe is what you write before any DLT of your own.
        </p>
      </InTheWild>
      <ReadingPaper
        paper="In Defense of the Eight-Point Algorithm (Hartley, IEEE TPAMI 1997)"
        href="https://www.cse.unr.edu/~bebis/CS485/Handouts/hartley.pdf"
        read={[
          <>Section 2, the linear solution for the fundamental matrix: it sets up <M>{String.raw`A\mathbf{f} = \mathbf{0}`}</M> with the nine-entry rows of equation (3), the same stacked-matrix idea as our DLT.</>,
          <>Section 4 (the analysis of why scaling helps, with 4.1 on translation) and Section 5 (5.1 isotropic scaling): the argument and the recipe, about two pages.</>,
          <>Section 7.3.1 and Figure 6, the effect of normalization on the condition number, then Figure 8 and the Conclusions in Section 8.</>,
        ]}
        skip={[
          <>Section 5.2, non-isotropic scaling: Section 8 reports that it performs no better than the simple isotropic scaling.</>,
          <>The details of the other algorithms compared in Section 7.1 and 7.3.6, on a first pass.</>,
        ]}
        notation={[
          [<M key="k1">{String.raw`T,\ T'`}</M>, <M key="k2">{String.raw`T,\ T'`}</M>, 'The shift-and-scale transforms of the two images; the paper applies them to the point sets before solving.'],
          [<M key="k1">{String.raw`A\mathbf{f} = \mathbf{0}`}</M>, <M key="k2">{String.raw`A\mathbf{h} = \mathbf{0}`}</M>, 'The stacked equation matrix and the unknown entries. The paper solves for the fundamental matrix, we solve for a homography; the numerics are the same.'],
          [<M key="k1">{String.raw`\mathbf{u} = (u, v, 1)^\top`}</M>, <M key="k2">{String.raw`(u, v, 1)^\top`}</M>, 'A homogeneous image point. Scaling makes u, v and the 1 about the same size on average.'],
        ]}
        keyFigure={<>Figure 6: the base-10 logarithm of the condition number of the equation matrix against the number of points, without and with normalization. One curve sits far below the other. It is the same picture as our table, as a plot over many runs.</>}
        claims={[
          ['With normalized coordinates the eight-point algorithm performs almost as well as the best iterative algorithms, and runs about 20 times faster.', 'Section 8 and the comparisons in Figures 8 and 9 on five image pairs, including real images and a calibration jig.'],
          ['Without normalization the algorithm performs quite badly, with errors as large as 10 pixels.', 'The same figures, with the largest gaps for images with less accurate matches.'],
          ['Isotropic scaling is enough.', 'Figure 10: isotropic and non-isotropic scaling are almost indistinguishable.'],
        ]}
      />

      <H3>What a float can hold</H3>
      <p>
        So far the errors came from the data. Now ask where the other source lives: the numbers themselves. How many different numbers can a 32-bit float tell apart near one million? Not many. A <Term id="floating-point">float</Term> is binary scientific notation: a sign bit, an exponent that picks the power of two, and a <Term id="mantissa">mantissa</Term> that picks a point inside that power. The value is <M>{String.raw`(-1)^s \times 1.m \times 2^{e}`}</M>, where <M>{String.raw`1.m`}</M> means 1 followed by the mantissa bits as a binary fraction.
      </p>
      <p>
        Work it out for 16-bit half precision (float16), which has 1 sign bit, 5 exponent bits and 10 mantissa bits. Numbers between 1 and 2 have the form <M>{String.raw`1.m \times 2^0`}</M>, and the 10 mantissa bits give <M>{String.raw`2^{10} = 1024`}</M> evenly spaced values in that range. So the gap after 1 is <M>{String.raw`1/1024 = 9.77\times10^{-4}`}</M>. Between 2 and 4 there are again 1024 values, now spread over a range twice as wide, so the gap doubles. The gap is a fixed fraction of the number's size, not a fixed distance. This fraction at 1 is the <Term id="machine-epsilon">machine epsilon</Term>, and a single rounding changes a number by at most half of it, a relative error of about <M>{String.raw`\varepsilon/2`}</M>.
      </p>
      <p>
        The widget draws the representable numbers around a magnitude you choose. Pick float32 and magnitude 1 and add <M>{String.raw`3\times10^{-8}`}</M>: the exact sum falls between two ticks, nearer to 1, and is stored as 1. The addition vanished. Raise the magnitude to a million and the ticks are 0.0625 apart, so even adding 0.03 does nothing. Step the sweep up to see the gap grow with magnitude, and switch to bfloat16 to see how few ticks seven mantissa bits leave.
      </p>
      <FloatSpacing />
      <p>
        The formats you will meet are in the table. All four are stored as sign, exponent, mantissa; the table gives the bit counts as 1-8-23 style triples.
      </p>
      <Table label="Float formats">
        <thead>
          <tr>
            <th>Format</th>
            <th>Bits (S-E-M)</th>
            <th>Epsilon</th>
            <th>Largest finite</th>
            <th>Smallest normal</th>
            <th>Typical use</th>
          </tr>
        </thead>
        <tbody>
          <tr><td>float64</td><td className="num">1-11-52</td><td className="num">2.2e-16</td><td className="num">1.8e308</td><td className="num">2.2e-308</td><td>NumPy default, reference answers</td></tr>
          <tr><td>float32</td><td className="num">1-8-23</td><td className="num">1.2e-7</td><td className="num">3.4e38</td><td className="num">1.2e-38</td><td>PyTorch default, training and inference</td></tr>
          <tr><td>float16</td><td className="num">1-5-10</td><td className="num">9.8e-4</td><td className="num">65504</td><td className="num">6.1e-5</td><td>fast inference, mixed-precision training</td></tr>
          <tr><td><Term id="bfloat16">bfloat16</Term></td><td className="num">1-8-7</td><td className="num">7.8e-3</td><td className="num">3.4e38</td><td className="num">1.2e-38</td><td>training on newer accelerators</td></tr>
        </tbody>
      </Table>
      <p>
        The 1-5-10 and 1-8-7 layouts are in the <a href="https://docs.pytorch.org/docs/2.15/tensor_attributes.html" target="_blank" rel="noreferrer">PyTorch dtype table</a>; the others are the IEEE 754 binary64 and binary32 layouts, and every number in the table is what <code>torch.finfo</code> prints in the code below. The pair to remember is float16 against bfloat16: they are both 16 bits, but float16 spends them on precision (10 mantissa bits, a ceiling of 65504) and bfloat16 spends them on range (8 exponent bits, the same ceiling as float32).
      </p>
      <Note kind="question" label="Predict first">
        <p>Combine the last two sections. The relative error of a solution is about <M>{String.raw`\kappa\,\varepsilon`}</M>. In float16, <M>{String.raw`\varepsilon\approx10^{-3}`}</M>. Which condition numbers can float16 handle? What about float32 and float64? Decide before reading on.</p>
      </Note>
      <Math>{String.raw`\text{relative error of the result} \approx \kappa(A)\,\varepsilon_{\text{mach}}`}</Math>
      <p>
        With <M>{String.raw`\kappa = 1000`}</M> the product is about 1 in float16: the answer is noise. In float32 the error is <M>{String.raw`10^3\times1.2\times10^{-7} \approx 10^{-4}`}</M>, about four correct digits. In float64 it is <M>{String.raw`2\times10^{-13}`}</M>. A rough guide: float16 is safe only for <M>{String.raw`\kappa`}</M> below about 10, float32 for <M>{String.raw`\kappa`}</M> up to about <M>{String.raw`10^3`}</M> if you want four digits, and float64 up to about <M>{String.raw`10^{12}`}</M> for the same. This is also why the DLT of the previous section, with <M>{String.raw`\kappa\approx10^8`}</M>, should not be solved in float32 without normalizing: the product <M>{String.raw`10^8\times1.2\times10^{-7}`}</M> is about 12, which is no accuracy at all.
      </p>
      <p>
        The code prints the formats and then shows three consequences. Float32 cannot tell <M>{String.raw`1 + 10^{-8}`}</M> from 1. It cannot hold the integer 16,777,217 (that is <M>{String.raw`2^{24}+1`}</M>, one more than the 24 significant bits can express). And a running sum loses the small term once the sum is large: adding 0.1 a million times gives 256 in float16, because at 256 the gap is 0.25 and 0.1 is below half of it. Float32 ends near 100,958 instead of 100,000 (an error of nearly 1%), and bfloat16 gets stuck at 32 after 2000 additions. The fix is to accumulate in a wider format or to sum in pairs. <code>np.sum</code> does the second, and the code shows it recovering 100,000.01 in float32 where the running sum drifted by 1%.
      </p>
      <Code lang="python" file="float_formats.py">{String.raw`
import numpy as np
import torch

print("dtype      bits  eps         max          smallest normal")
for t in (torch.float64, torch.float32, torch.float16, torch.bfloat16):
    f = torch.finfo(t)
    print(f"{str(t):15s} {f.bits:2d}  {f.eps:.3e}  {f.max:.3e}  {f.smallest_normal:.3e}")

# Spacing is relative: the gap to the next float32 grows with the number
for v in (1.0, 1e3, 1e6, 1e9):
    print("float32 gap above %.0e: %.3g" % (v, np.spacing(np.float32(v))))

print("1 + 1e-8 == 1 in float32:", np.float32(1) + np.float32(1e-8) == np.float32(1))
print("float32(16777217) =", int(np.float32(16777217)))

# Adding 0.1 a million times, one value at a time, in each format
x = np.full(1_000_000, 0.1)
for dt in (np.float64, np.float32, np.float16):
    s = np.cumsum(x.astype(dt))[-1]               # sequential running sum in that dtype
    print("sum of 1e6 x 0.1 in %-8s = %s" % (dt.__name__, s))
sb = torch.zeros((), dtype=torch.bfloat16)
for _ in range(2000):
    sb = sb + torch.tensor(0.1, dtype=torch.bfloat16)
print("2000 x 0.1 in bfloat16 =", float(sb), "(exact 200)")

# Where you accumulate matters: the same float16 data, different accumulators
d16 = x.astype(np.float16)                        # each 0.1 is stored as 0.0999756
print("float16 data, float64 accumulator :", np.cumsum(d16, dtype=np.float64)[-1])
print("float32 data, np.sum (pairwise)   :", np.sum(x.astype(np.float32)))
# prints: dtype      bits  eps         max          smallest normal
# prints: torch.float64   64  2.220e-16  1.798e+308  2.225e-308
# prints: torch.float32   32  1.192e-07  3.403e+38  1.175e-38
# prints: torch.float16   16  9.766e-04  6.550e+04  6.104e-05
# prints: torch.bfloat16  16  7.812e-03  3.390e+38  1.175e-38
# prints: float32 gap above 1e+00: 1.19e-07
# prints: float32 gap above 1e+03: 6.1e-05
# prints: float32 gap above 1e+06: 0.0625
# prints: float32 gap above 1e+09: 64
# prints: 1 + 1e-8 == 1 in float32: True
# prints: float32(16777217) = 16777216
# prints: sum of 1e6 x 0.1 in float64  = 100000.00000133288
# prints: sum of 1e6 x 0.1 in float32  = 100958.34
# prints: sum of 1e6 x 0.1 in float16  = 256.0
# prints: 2000 x 0.1 in bfloat16 = 32.0 (exact 200)
# prints: float16 data, float64 accumulator : 99975.5859375
# prints: float32 data, np.sum (pairwise)   : 100000.01
`}</Code>
      <h4>Running example: exporting a model to float16</h4>
      <p>
        You export a keypoint or food-portion model to a float16 runtime and compare its outputs with the float32 original on the same images. Expect most outputs to differ around the third digit, since <M>{String.raw`\varepsilon\approx10^{-3}`}</M> per operation, and a few more when errors accumulate through many layers. That is normal and usually harmless: a keypoint that moves a tenth of a pixel or a portion that changes by a gram. The worrying case is a handful of images where the output jumps or turns into NaN. These are almost never rounding. They are an intermediate value that crossed 65504, or a sum that lost its small terms.
      </p>
      <GoesWrong
        title="float16 overflow"
        symptom={<>After exporting to fp16, outputs on some images are infinity or NaN while most images are fine. The float32 model never does this.</>}
        cause={<>float16 has a largest finite value of 65504. A large activation, a squared sum, or <code>exp</code> of a big logit exceeds it and becomes infinity, and the next operation turns it into NaN. PyTorch's AMP documentation notes the same effect in practice: models pretrained in bf16 often cannot run in the fp16 range of at most 65504.</>}
        fix={<>Run the export on the worst-case inputs, log the maximum absolute activation per layer in float32 and compare with 65504. Keep sums, softmax and normalization in float32, or use bfloat16, which has float32's range.</>}
      />
      <InTheWild title="fp16 versus bf16" field="Training">
        <p>
          Training in float16 needs <Term id="loss-scaling">loss scaling</Term>: PyTorch's automatic mixed precision documentation explains that gradient values with small magnitudes may not be representable in float16, so they flush to zero ("underflow") and the update is lost, and it prevents this by multiplying the loss by a scale factor and unscaling the gradients before the optimizer step. The same page notes that on CPU, bfloat16 mixed precision uses autocast alone, with no gradient scaler. The reason is in the table above: bfloat16 keeps float32's exponent range, so small gradients survive, and it pays with a mantissa of only 7 bits. The practical rule is float16 plus loss scaling, or bfloat16 with no scaling and a little less precision.
        </p>
      </InTheWild>

      <H3>Cancellation, stable formulas and sanity checks</H3>
      <p>
        Here is a small subtraction. In 7-digit arithmetic, <M>{String.raw`1.234568 - 1.234567 = 0.000001`}</M>. If each input carries an error in its last digit, the true difference could be anywhere from 0 to 0.000002, and you started with 7 digits and ended with none. This is <Term id="catastrophic-cancellation">catastrophic cancellation</Term>: the leading digits agree and cancel, and only the noisy trailing digits remain. The error of the inputs was tiny, and the result's relative error is huge.
      </p>
      <Note kind="question" label="Predict first">
        <p>For <M>{String.raw`x^2 + bx + c = 0`}</M> with <M>{String.raw`b = 10^8`}</M> and <M>{String.raw`c = 1`}</M>, the textbook formula is <M>{String.raw`x = (-b \pm\sqrt{b^2 - 4c})/2`}</M>. The square root is almost exactly <M>{String.raw`b`}</M>. Which of the two roots subtracts nearly equal numbers, and how could you get it without a subtraction?</p>
      </Note>
      <p>
        The root with <M>{String.raw`-b + \sqrt{b^2-4c}`}</M> does. The other root, <M>{String.raw`-b - \sqrt{b^2-4c}`}</M>, adds two numbers with the same sign and is fine. The product of the roots is <M>{String.raw`c`}</M>, so the small root is <M>{String.raw`c / (\text{big root})`}</M>. In float64 the naive formula returns <M>{String.raw`-7.45\times10^{-9}`}</M> where the truth is <M>{String.raw`-1.00\times10^{-8}`}</M>, a 25% error from an algorithm that is exactly correct on paper, and the rearranged one gets all digits. The same spirit runs through numerical libraries. <code>np.log1p(x)</code> computes <M>{String.raw`\log(1+x)`}</M> without forming <M>{String.raw`1+x`}</M>, which for <M>{String.raw`x = 10^{-12}`}</M> would round to 1.000000000001 and keep only 4 correct digits (the code shows <M>{String.raw`1.000089\times10^{-12}`}</M> against the true <M>{String.raw`1.0\times10^{-12}`}</M>). Softmax subtracts the largest logit before exponentiating, so no exponent is larger than 0. The <Term id="log-sum-exp">log-sum-exp</Term> trick is that shift: <M>{String.raw`\log\sum_i e^{z_i} = m + \log\sum_i e^{z_i - m}`}</M> with <M>{String.raw`m = \max_i z_i`}</M>.
      </p>
      <p>
        <b>Result.</b> Orthogonal methods are the stable ones. <b>Intuition.</b> An orthogonal matrix has <M>{String.raw`\kappa = 1`}</M> (<Link to="/course/08-orthogonal-matrices#maps-that-keep-lengths-and-angles">lesson 08</Link>): it keeps lengths, so it cannot amplify an error. QR and the SVD are built from orthogonal steps, which is why <code>lstsq</code> and QR beat the normal equations.
      </p>
      <p>
        One last trap is trusting the residual. A small <M>{String.raw`\lVert A\mathbf{x} - \mathbf{b}\rVert`}</M> says that <M>{String.raw`\mathbf{x}`}</M> solves a nearby problem exactly, not that <M>{String.raw`\mathbf{x}`}</M> is close to the true answer. The gap between the two is <M>{String.raw`\kappa`}</M> again. The last block of code ends with a small helper that prints the checks worth running on any solve. On a 6×6 matrix with two nearly equal columns it reports <M>{String.raw`\kappa = 6.5\times10^6`}</M>, a relative residual of 1.8e-10 (which looks excellent) and a float32 versus float64 gap of 2% (which tells the truth): the answer is good to about two digits in float32. The float32 and float64 comparison is the cheapest sensitivity probe there is. If the two disagree in the digits you care about, the problem is ill-conditioned.
      </p>
      <Code lang="python" file="stable_formulas.py">{String.raw`
import numpy as np

# 1. Quadratic x^2 + b x + c = 0 with b = 1e8, c = 1: roots are about -1e8 and -1e-8
b, c = 1e8, 1.0
d = np.sqrt(b * b - 4 * c)
naive_small = (-b + d) / 2                       # subtracts two nearly equal numbers
big = (-b - d) / 2                               # no cancellation: same signs add
stable_small = c / big                           # product of roots is c
print("small root naive : %.10e" % naive_small)
print("small root stable: %.10e   (true -1.0000000000e-08)" % stable_small)

# 2. log(1 + x) for tiny x
x = 1e-12
print("log(1 + x) = %.6e   log1p(x) = %.6e" % (np.log(1 + x), np.log1p(x)))

# 3. Softmax on logits near 1000, float32
z = np.array([1000.0, 1001.0, 1002.0], dtype=np.float32)
with np.errstate(over="ignore", invalid="ignore"):
    naive = np.exp(z) / np.exp(z).sum()
shifted = np.exp(z - z.max()); stable = shifted / shifted.sum()
print("softmax naive :", naive)
print("softmax shift :", stable)
with np.errstate(over="ignore"):
    print("exp(88.7) in float32 = %s, exp(88.8) = %s" % (np.exp(np.float32(88.7)), np.exp(np.float32(88.8))))
    print("exp(11.0) in float16 = %s, exp(11.1) = %s" % (np.exp(np.float16(11.0)), np.exp(np.float16(11.1))))

# 4. A sanity check helper for a solve
def check_solve(A, b):
    x64 = np.linalg.solve(A, b)
    x32 = np.linalg.solve(A.astype(np.float32), b.astype(np.float32)).astype(np.float64)
    print("cond(A)           : %.2e" % np.linalg.cond(A))
    print("relative residual : %.2e" % (np.linalg.norm(A @ x64 - b) / np.linalg.norm(b)))
    print("fp32 vs fp64 gap  : %.2e" % (np.linalg.norm(x32 - x64) / np.linalg.norm(x64)))
    print("all finite        :", bool(np.isfinite(x64).all()))

rng = np.random.default_rng(0)
A = rng.normal(size=(6, 6)); A[:, 5] = A[:, 4] + 1e-6 * rng.normal(size=6)   # two almost equal columns
print("A", A.shape)
check_solve(A, rng.normal(size=6))
# prints: small root naive : -7.4505805969e-09
# prints: small root stable: -1.0000000000e-08   (true -1.0000000000e-08)
# prints: log(1 + x) = 1.000089e-12   log1p(x) = 1.000000e-12
# prints: softmax naive : [nan nan nan]
# prints: softmax shift : [0.09003057 0.24472848 0.66524094]
# prints: exp(88.7) in float32 = 3.3259769e+38, exp(88.8) = inf
# prints: exp(11.0) in float16 = 5.987e+04, exp(11.1) = inf
# prints: A (6, 6)
# prints: cond(A)           : 6.48e+06
# prints: relative residual : 1.78e-10
# prints: fp32 vs fp64 gap  : 1.95e-02
# prints: all finite        : True
`}</Code>
      <p>
        Two last habits. Test floats with <code>np.allclose(a, b, rtol=..., atol=...)</code> and explicit tolerances, never <code>==</code>. And check <code>np.isfinite</code> on the results of any export or solve, because an infinity or NaN that appears in the middle of a pipeline is far cheaper to find at its source.
      </p>
      <InTheWild title="Log-sum-exp in softmax" field="LLMs">
        <p>
          Every softmax implementation worth using subtracts the maximum logit first. Without it, exp of a large logit overflows: in float32 <code>exp(88.8)</code> is already infinity, in float16 <code>exp(11.1)</code> is, and a row with logits near 1000 turns into NaN as the code above shows. The shifted form is the standard log-sum-exp identity (see <a href="https://en.wikipedia.org/wiki/LogSumExp" target="_blank" rel="noreferrer">the LogSumExp article</a>), and SciPy's <code>scipy.special.logsumexp</code> exists for the same reason: its documentation describes it as calculated in a numerically more stable way than <code>np.log(np.sum(np.exp(a)))</code>.
        </p>
      </InTheWild>

      <FurtherReading
        items={[
          {
            title: 'Trefethen and Bau, Numerical Linear Algebra (SIAM, 1997)',
            href: 'https://people.maths.ox.ac.uk/trefethen/text.html',
            why: 'The standard short treatment: Lecture 12 on conditioning and condition numbers, Lecture 13 on floating point arithmetic, Lecture 14 on stability.',
          },
          {
            title: 'Goldberg, What Every Computer Scientist Should Know About Floating-Point Arithmetic (1991)',
            href: 'https://docs.oracle.com/cd/E19957-01/806-3568/ncg_goldberg.html',
            why: 'Rounding, cancellation and why epsilon is relative, with the quadratic formula example worked out.',
          },
        ]}
      />

      <Note label="Practical takeaway">
        <p>
          Never form an inverse or <M>{String.raw`A^\top A`}</M> to solve a system: call <code>solve</code> or <code>lstsq</code>. Normalize inputs (Hartley normalization for point sets, zero mean and unit spread for features) before any solve. Print <code>np.linalg.cond(A)</code> and multiply by your format's epsilon to see how many digits you have left. Default to float32 for storage and float64 for solves, accumulate sums in float32 or wider, and when an fp16 export misbehaves, look for values past 65504 first.
        </p>
      </Note>

      <Checks>
        <Check q="You solve Ax = b where κ(A) = 1e8 in float32 and get a residual near 1e-7. How many correct digits can you expect in x, and what would change if you switch to float64?">
          <p>
            Expect none. The relative error is up to about <M>{String.raw`\kappa\,\varepsilon = 10^8\times1.2\times10^{-7}\approx12`}</M>, so the solution may be off by more than its own size. The small residual does not help: it says <M>{String.raw`\mathbf{x}`}</M> solves a nearby system, which is exactly what ill-conditioning allows. In float64, <M>{String.raw`\varepsilon = 2.2\times10^{-16}`}</M> gives <M>{String.raw`10^8\times2.2\times10^{-16}\approx2\times10^{-8}`}</M>, so about 7 or 8 correct digits.
          </p>
        </Check>
        <Check q="A colleague writes x = inv(A.T @ A) @ A.T @ b for a regression with strongly correlated columns. Give two separate reasons it can fail and a one-line replacement.">
          <p>
            First, forming <M>{String.raw`A^\top A`}</M> squares the condition number, and strongly correlated columns already make <M>{String.raw`\kappa(A)`}</M> large, so a mild matrix becomes unusable (our 40×5 example went from 986 to <M>{String.raw`9.7\times10^5`}</M>). Second, the explicit inverse adds more rounding than a solve and can leave a residual 12 orders of magnitude larger, as the Hilbert example showed. The replacement is <code>x = np.linalg.lstsq(A, b, rcond=None)[0]</code>, which works on <M>{String.raw`A`}</M> through the SVD and never forms either.
          </p>
        </Check>
        <Check q="Pixel coordinates near 1000 go straight into a DLT without normalization. Which entries of the stacked matrix dominate, what does that do to its singular values, and what does Hartley normalization change?">
          <p>
            The products <M>{String.raw`xu`}</M> and <M>{String.raw`xv`}</M>, about <M>{String.raw`10^6`}</M>, dominate the entries of 1 and of a few hundred. The columns differ in size by about six orders of magnitude, so the singular values are spread out: our run gave <M>{String.raw`\kappa\approx10^8`}</M>. Normalization shifts each point set to zero mean and scales the average distance to <M>{String.raw`\sqrt2`}</M>, which puts every entry between about 0.1 and 1 and brings <M>{String.raw`\kappa`}</M> down to about <M>{String.raw`10^3`}</M>. You undo it afterwards with <M>{String.raw`H = T'^{-1}\hat{H}\,T`}</M>.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
