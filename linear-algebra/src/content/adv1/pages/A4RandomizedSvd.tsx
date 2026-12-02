import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Term } from '../../../components'
import { Oversampling } from '../widgets/a4/Oversampling'
import { PowerIter } from '../widgets/a4/PowerIter'
import { SketchLS } from '../widgets/a4/SketchLS'
import { TwoStage } from '../widgets/a4/TwoStage'
import { PipelineFig } from '../widgets/a4/figures'
import '../styles/a4.css'

const row = (paper: ReactNode, lesson: ReactNode, meaning: ReactNode): [ReactNode, ReactNode, ReactNode] => [paper, lesson, meaning]

export default function A4RandomizedSvd() {
  return (
    <div className="a4">
      <Refresher>
        <p>
          From <Link to="/course/13-pca-and-low-rank#pca-is-the-svd-of-centered-data">lesson 13</Link>: PCA is the SVD of centered data, and the top <M>{String.raw`k`}</M> singular triplets give the best rank-<M>{String.raw`k`}</M> approximation <M>{String.raw`A_k`}</M> (Eckart-Young, proved in <Link to="/advanced/why-spectral-and-svd#eckart-young-why-truncation-is-optimal">lesson A2</Link>), whose error is <M>{String.raw`\lVert A - A_k \rVert_2 = \sigma_{k+1}`}</M>. From <Link to="/advanced/random-projections#why-a-random-matrix-keeps-distances">lesson A1</Link>: a random Gaussian matrix keeps lengths and distances nearly intact. From <Link to="/course/06-dot-products-and-projection#projection-onto-a-subspace">lesson 06</Link> and <Link to="/course/08-orthogonal-matrices#gram-schmidt-and-qr-straightening-a-basis">lesson 08</Link>: <M>{String.raw`QQ^\top`}</M> projects onto the span of an orthonormal <M>{String.raw`Q`}</M>, and QR produces such a <M>{String.raw`Q`}</M> from any set of columns.
        </p>
      </Refresher>

      <p>
        Your shelf-counting system stores a catalogue of 200,000 SKU embeddings, each of dimension 768, as a matrix <M>{String.raw`A`}</M> with one row per SKU. You want the top 50 principal directions, to compress the catalogue and every query embedding from the detector. A full SVD of a 200,000 by 768 matrix is slow, and you only want 50 of its 768 directions. Can you get those 50, almost exactly, from a handful of random matrix products? And when does the shortcut fail? This lesson answers both, and the answer rests on one picture from lesson A1: random vectors are not special directions, so they rarely miss anything important.
      </p>

      <H3>Find the range, then factor</H3>
      <Note kind="question">
        <p>Take three random combinations of the columns of a large matrix. Do they point roughly along the directions where the matrix does most of its work, or in directions that have nothing to do with it?</p>
      </Note>
      <p>
        Start with the smallest example that shows the idea. Let <M>{String.raw`A = \operatorname{diag}(3, 1, 0.1)`}</M>, so its singular values are 3, 1 and 0.1, and suppose we want a rank-2 approximation, <M>{String.raw`k = 2`}</M>. The best possible rank-2 error is <M>{String.raw`\sigma_3 = 0.1`}</M>. We cannot see the two best directions without an SVD, so we try random ones. Draw a <M>{String.raw`3 \times 2`}</M> matrix <M>{String.raw`\Omega`}</M> (here with simple entries, standing in for Gaussian ones) and multiply:
      </p>
      <Math>{String.raw`\Omega = \begin{bmatrix} 1 & 0 \\ 1 & 1 \\ 1 & -1 \end{bmatrix}, \qquad Y = A\Omega = \begin{bmatrix} 3 & 0 \\ 1 & 1 \\ 0.1 & -0.1 \end{bmatrix}`}</Math>
      <p>
        The two columns of <M>{String.raw`Y`}</M> are two random combinations of the columns of A. They are not orthogonal, so we straighten them with Gram-Schmidt (lesson 08). The first column has length <M>{String.raw`\sqrt{9 + 1 + 0.01} = 3.164`}</M>, so <M>{String.raw`\mathbf{q}_1 = (0.948,\ 0.316,\ 0.032)^\top`}</M>. The second column has component <M>{String.raw`0.313`}</M> along <M>{String.raw`\mathbf{q}_1`}</M>; removing it leaves <M>{String.raw`(-0.297,\ 0.901,\ -0.110)^\top`}</M> of length 0.955, so <M>{String.raw`\mathbf{q}_2 = (-0.311,\ 0.943,\ -0.115)^\top`}</M>. Stack them as <M>{String.raw`Q = [\mathbf{q}_1\ \mathbf{q}_2]`}</M>, a <M>{String.raw`3 \times 2`}</M> matrix whose span is a plane close to the plane of the two big directions. Now shrink A onto that plane:
      </p>
      <Math>{String.raw`B = Q^\top A = \begin{bmatrix} 2.845 & 0.316 & 0.003 \\ -0.932 & 0.943 & -0.012 \end{bmatrix}`}</Math>
      <p>
        B is only <M>{String.raw`2 \times 3`}</M>, and its singular values are 2.993 and 0.995, within 1 percent of A&apos;s 3 and 1. Taking its SVD costs almost nothing. The error left behind is <M>{String.raw`\lVert A - QQ^\top A \rVert_2 = 0.243`}</M>, about 2.4 times the optimum 0.1. That is the price of using exactly <M>{String.raw`k = 2`}</M> random columns, and the next section shows how to shrink it.
      </p>
      <p>
        Now the general statement. The scheme has two stages. Stage A, the <Term id="range-finder">range finder</Term>, multiplies A by a random <M>{String.raw`n \times \ell`}</M> matrix <M>{String.raw`\Omega`}</M> with <M>{String.raw`\ell = k + p`}</M> columns to form the <Term id="sketching">sketch</Term> <M>{String.raw`Y = A\Omega`}</M>, then orthonormalizes Y by QR to get <M>{String.raw`Q`}</M>, whose columns span a subspace close to the range (column space) of A. Stage B forms the small matrix <M>{String.raw`B = Q^\top A`}</M> of shape <M>{String.raw`\ell \times n`}</M>, takes its SVD, and lifts the left factor back. Together they are the <Term id="randomized-svd">randomized SVD</Term>.
      </p>
      <Math>{String.raw`Y = A\Omega, \quad Y = QR, \quad B = Q^\top A = \tilde{U}\Sigma V^\top, \quad A \approx QQ^\top A = (Q\tilde{U})\,\Sigma\,V^\top`}</Math>
      <PipelineFig />
      <p>
        The widget runs these stages on points that lie near a plane in 3D. Each column of A is one point, so A is <M>{String.raw`3 \times 36`}</M>, and the range of A is the plane that the points almost fill. Press Step to go through the four stages: draw Ω, form the sketch (the two arrows are random combinations of all 36 points), orthonormalize into the cyan plane, and compare with the true best plane (dashed lime).
      </p>
      <TwoStage />
      <p>
        Leave the spread at 0.5 and step through draw 4: the cyan plane lands within about 5 degrees of the true one, and the error is only 1.05 times the optimum. Now move to draw 3: the plane tilts by about 88 degrees and the error is 3.2 times the optimum, because both random combinations happened to be nearly parallel. With exactly <M>{String.raw`k`}</M> columns the scheme is fragile, and that is the point of the next section. Raise the spread to 1.6 and draws 1 to 6 give angles between 30 and 80 degrees: σ₂ and σ₃ are then 9.0 and 6.7, so the data has no clear top-2 plane and no method can find one.
      </p>
      <Note kind="key" label="Rows or columns?">
        <p>The picture above puts one point in each column, so the range of A is the plane. A data matrix such as the catalogue has one row per sample, and PCA wants the directions in feature space, which are the right singular vectors, the rows of <M>{String.raw`V^\top`}</M>. The same scheme still works: Stage A finds <M>{String.raw`Q`}</M> in <M>{String.raw`\mathbb{R}^{m}`}</M>, and the small SVD of B, which is <M>{String.raw`\ell \times n`}</M>, returns V directly. Libraries may transpose A internally for speed, and the results are the same.</p>
      </Note>
      <h4>Running example: top 50 directions of the SKU catalogue</h4>
      <p>
        With <M>{String.raw`m = 200{,}000`}</M>, <M>{String.raw`n = 768`}</M>, <M>{String.raw`k = 50`}</M> and <M>{String.raw`p = 10`}</M>, the sketch has <M>{String.raw`\ell = 60`}</M> columns. Ω is <M>{String.raw`768 \times 60`}</M>, Y and Q are <M>{String.raw`200000 \times 60`}</M>, and B is <M>{String.raw`60 \times 768`}</M>, so the SVD in Stage B is a tiny problem. The two big products, AΩ and QᵀA, cost about <M>{String.raw`2mn\ell \approx 1.8 \times 10^{10}`}</M> operations each, against roughly <M>{String.raw`mn^2 \approx 1.2 \times 10^{11}`}</M> multiply-adds (times a constant of several) for a full thin SVD. The gain is of order <M>{String.raw`n/\ell`}</M>, here about 10, and it grows with n. The right singular vectors in V are the PCA basis (lesson 13), and the same basis compresses query embeddings from the detector. The larger benefit is structural: every step is a matrix product or a thin QR, which run fast on GPUs and need only a few passes over A when it does not fit in memory.
      </p>
      <GoesWrong
        title="Different random matrix, or not enough columns"
        symptom={<>The singular vectors differ between runs, or the top singular values look right but the approximation error is far above <M>{String.raw`\sigma_{k+1}`}</M>.</>}
        cause="The random seed was not fixed (variation at the noise level of the method is normal), or the sketch had exactly k columns with no oversampling, which is the fragile case in the widget above."
        fix="Fix random_state so results are reproducible, add 5 to 10 oversampling columns, and compare against an exact SVD on a small subsample before trusting the numbers."
      />

      <H3>Why a few random vectors capture the range</H3>
      <Note kind="question">
        <p>If A has rank exactly 3, how many random combinations of its columns do you need before you span its whole column space? And what changes when A is only close to rank 3?</p>
      </Note>
      <p>
        Suppose A has rank exactly k, so <M>{String.raw`A = U\Sigma V^\top`}</M> with k nonzero singular values. Then <M>{String.raw`A\Omega = U(\Sigma V^\top\Omega)`}</M>. The matrix <M>{String.raw`V^\top\Omega`}</M> is <M>{String.raw`k \times \ell`}</M> with random Gaussian entries, and a random <M>{String.raw`k \times \ell`}</M> matrix with <M>{String.raw`\ell \ge k`}</M> has rank k with probability one. So the columns of Y span the same k-dimensional space as the columns of U, which is the range of A. No special direction was needed: a random matrix is, with probability one, not aligned with the one directions that would make it lose a dimension. The hand example agrees. Had the third singular value been exactly 0, the two columns of Y would span the whole range and the error would be 0.
      </p>
      <p>
        Real matrices are only close to rank k. Split A into the part we want, <M>{String.raw`A_k`}</M>, and a tail <M>{String.raw`A - A_k`}</M> with norm <M>{String.raw`\sigma_{k+1}`}</M>. Then <M>{String.raw`Y = A_k\Omega + (A - A_k)\Omega`}</M>: the first term lies in the range we want, and the second leaks in noise from the tail. With exactly k columns the noise can tilt the sketch (the 2.4 in the hand example). <Term id="oversampling">Oversampling</Term> takes <M>{String.raw`\ell = k + p`}</M> columns, with p around 5 to 10. The extra columns give the sketch room: even if the noise bends a few columns, the span still contains good approximations to the top k directions. Stage B then keeps only the top k of the <M>{String.raw`\ell`}</M> singular triplets of B.
      </p>
      <p>
        The next widget measures this. A fixed 50 by 30 matrix has a spectrum you choose. For each p from 0 to 20 it runs the whole scheme with 10 different random Ω and plots the final rank-k error divided by the best possible error <M>{String.raw`\sigma_{k+1}`}</M>, so 1 is perfect. Each dot is one draw, each short bar a median, and the highlighted column is the p you set.
      </p>
      <Oversampling />
      <p>
        Take the fast-decay spectrum with k = 5. At p = 0 the median ratio is 2.8 and the worst of ten draws is 6.2. At p = 2 the median is already 1.03, and from p = 5 on the ratio is 1.00 to two decimals. Now switch to the noisy plateau, where singular values 6 and beyond sit near 0.33 against 1.0 to 0.6 for the top five: oversampling still helps, but slowly, and even p = 10 leaves a median of 1.5. The plateau is the case that needs the next section.
      </p>
      <h4>Derivation: why the small SVD gives the SVD of A</h4>
      <p>Suppose the columns of Q are orthonormal and span the range of A. Then a projection changes nothing:</p>
      <Math>{String.raw`A = QQ^\top A = Q B`}</Math>
      <p>Step 1: QQᵀ projects onto the range of Q (lesson 06), and every column of A already lies in that range, so projecting does not move it. Write the small SVD <M>{String.raw`B = \tilde{U}\Sigma V^\top`}</M>.</p>
      <Math>{String.raw`A = Q\tilde{U}\,\Sigma\,V^\top = U\Sigma V^\top, \qquad U := Q\tilde{U}`}</Math>
      <p>Step 2: <M>{String.raw`U`}</M> has orthonormal columns, because <M>{String.raw`U^\top U = \tilde{U}^\top Q^\top Q\,\tilde{U} = \tilde{U}^\top\tilde{U} = I`}</M>. So this is an SVD of A, with the same Σ and V as the small one.</p>
      <Math>{String.raw`A - QQ^\top A = (I - QQ^\top)A \quad\text{is exactly the error when } Q \text{ only nearly spans the range}`}</Math>
      <p>Step 3: if Q misses part of the range, the only thing lost is what the projector drops, and Stage B introduces no further error. Insight: the hard part is finding the subspace. Once you have it, the rest is an exact computation on a small matrix, and all the approximation lives in the single quantity <M>{String.raw`\lVert (I - QQ^\top)A \rVert_2`}</M>.</p>
      <p>
        <b>Result.</b> For a Gaussian Ω with <M>{String.raw`k \ge 2`}</M> and <M>{String.raw`p \ge 2`}</M>, Halko, Martinsson and Tropp prove (Theorem 1.1 of the paper) that <M>{String.raw`\mathbb{E}\,\lVert A - QQ^\top A \rVert_2 \le \big[1 + \tfrac{4\sqrt{k+p}}{p-1}\sqrt{\min\{m,n\}}\big]\,\sigma_{k+1}`}</M>. A companion bound holds with probability at least <M>{String.raw`1 - 6p^{-p}`}</M>, which is about 0.998 at p = 5 and 1 minus 6e-10 at p = 10. <b>Intuition.</b> The bracket shrinks as p grows, so oversampling buys both a smaller error and a smaller chance of failure, and the failure probability falls faster than any power of p. The factor <M>{String.raw`\sqrt{\min\{m,n\}}`}</M> is a worst-case guarantee and is very loose: in the widget the ratio is 1.00 to 1.1, not in the hundreds. The error is measured in the spectral norm (<Link to="/advanced/matrix-norms#the-spectral-norm-is-the-largest-stretch">lesson A3</Link>), and <M>{String.raw`\sigma_{k+1}`}</M> is the smallest error any rank-k matrix can reach.
      </p>
      <p>The next block builds a 2000 by 500 matrix with singular values <M>{String.raw`0.7^i`}</M>, runs the scheme in a dozen lines, prints every shape, and compares with the exact SVD. The timings will differ on your machine, and the gap grows with the size of A.</p>
      <Code lang="python" file="rsvd.py">{String.raw`import time
import numpy as np

rng = np.random.default_rng(0)
m, n, k, p = 2000, 500, 10, 10
# a matrix with exponentially decaying singular values: sigma_i = 0.7**i
U0, _ = np.linalg.qr(rng.standard_normal((m, n)))      # (2000, 500)
V0, _ = np.linalg.qr(rng.standard_normal((n, n)))      # (500, 500)
sigma = 0.7 ** np.arange(n)                            # (500,)
A = (U0 * sigma) @ V0.T                                # (2000, 500)

t0 = time.perf_counter()
Omega = rng.standard_normal((n, k + p))                # (500, 20)
Y = A @ Omega                                          # (2000, 20)
Q, _ = np.linalg.qr(Y)                                 # (2000, 20)
B = Q.T @ A                                            # (20, 500)
Ut, S, Vt = np.linalg.svd(B, full_matrices=False)      # (20, 20), (20,), (20, 500)
U = Q @ Ut                                             # (2000, 20)
t_rand = time.perf_counter() - t0
print("shapes:", Omega.shape, Y.shape, Q.shape, B.shape, U.shape)

t0 = time.perf_counter()
s_exact = np.linalg.svd(A, compute_uv=False)
t_exact = time.perf_counter() - t0

rel = np.abs(S[:k] - s_exact[:k]) / s_exact[:k]
print("max relative error of the top 10 singular values: %.1e" % rel.max())
Ak = (U[:, :k] * S[:k]) @ Vt[:k]                       # rank-10 approximation
err = np.linalg.norm(A - Ak, 2)
print("spectral error %.3e   sigma_{k+1} = %.3e   ratio %.2f" % (err, s_exact[k], err / s_exact[k]))
print("orthonormal columns of U: %.1e" % np.abs(U.T @ U - np.eye(k + p)).max())
print("time: randomized %.3f s, exact %.3f s" % (t_rand, t_exact))
# prints:
# shapes: (500, 20) (2000, 20) (2000, 20) (20, 500) (2000, 20)
# max relative error of the top 10 singular values: 5.4e-04
# spectral error 2.825e-02   sigma_{k+1} = 2.825e-02   ratio 1.00
# orthonormal columns of U: 3.6e-15
# time: randomized 0.010 s, exact 0.245 s`}</Code>

      <H3>Power iterations for slowly decaying spectra</H3>
      <Note kind="question">
        <p>Your singular values start at 1 and then sink only to 0.5, with nothing like a gap. A random sketch is dominated by the tail. How can you make the strong directions win without computing an SVD?</p>
      </Note>
      <p>
        When the singular values decay slowly, <M>{String.raw`(A - A_k)\Omega`}</M> is large, because the tail has many singular values of comparable size. The sketch Y then contains almost as much tail as signal, and its span is a poor approximation of the top k directions. The fix is to make the gap between strong and weak directions bigger before sketching. Write <M>{String.raw`A = U\Sigma V^\top`}</M>. Then <M>{String.raw`AA^\top = U\Sigma^2U^\top`}</M>, and so
      </p>
      <Math>{String.raw`(AA^\top)^{q} A = U\,\Sigma^{2q+1}V^\top, \qquad Y = (AA^\top)^{q}A\,\Omega, \qquad \sigma_i(Y) \propto \sigma_i(A)^{2q+1}`}</Math>
      <p>
        The singular vectors are unchanged and each singular value is raised to the power 2q + 1. Take two directions with singular values 1 and 0.5. Their ratio is 2 at q = 0, but after one iteration (q = 1) it is <M>{String.raw`(1/0.5)^3 = 8`}</M>, and after two it is <M>{String.raw`2^5 = 32`}</M>. The tail has been pushed down relative to the top, so the sketch aligns with the strong directions. This is exactly how power iteration sharpens the top eigenvector in <Link to="/course/10b-eigenvalues-in-action#powers-and-dynamics">lesson 10B</Link>, applied to the matrix <M>{String.raw`AA^\top`}</M> and to several vectors at once.
      </p>
      <Note kind="key" label="Quick refresher: double precision">
        <p>A float64 number carries about 16 significant digits, and the gap between 1 and the next number is about 2.2e-16. So 1 + 1e-17 equals 1 exactly: anything more than 16 orders of magnitude smaller than the biggest entry in a vector is lost.</p>
      </Note>
      <p>
        That refresher is the catch. Raising singular values to the power 2q + 1 can spread them over many orders of magnitude. If the second direction is 1e-4 of the first, then at q = 2 it is <M>{String.raw`(10^{-4})^5 = 10^{-20}`}</M> of the first, below round-off, and every column of Y is the top direction plus rounding noise. The fix is to re-orthonormalize with QR after each multiplication by A or Aᵀ, which resets the scale at every step. The paper&apos;s Algorithm 4.3 is the plain version, and Algorithm 4.4, subspace iteration, is the one with QR between steps. The widget below shows both. Bars are the effective spectrum <M>{String.raw`(\sigma_i/\sigma_1)^{2q+1}`}</M> on a log scale, with the dashed line at round-off. The dots are errors over 10 random Ω, for q from 0 to 4.
      </p>
      <PowerIter />
      <p>
        Start on the plateau spectrum (five strong values, then a flat tail near 0.33): at q = 0 the median ratio is about 2.0, at q = 1 it is 1.05, and by q = 2 it is 0.99, about 1 to within the power-iteration accuracy. One extra pass to each side of A removed almost all of the excess error. Now pick the wide-range spectrum, where the singular values fall by a factor 10 every 1.5 steps. With QR on, the ratio stays at 1.00 for every q. Switch QR off and watch the bars: at q = 3 the tail of the effective spectrum falls below the round-off line, and the median ratio rises to about 4 at q = 3 and about 20 at q = 4.
      </p>
      <GoesWrong
        title="Power iterations without re-orthonormalizing"
        symptom={<>The approximation gets worse, not better, as you raise the number of power iterations, and the smaller singular vectors come out as noise.</>}
        cause={<>Computing <M>{String.raw`(AA^\top)^q A\Omega`}</M> directly makes every column of the sketch collapse onto the top singular direction, and the other directions fall below double-precision round-off.</>}
        fix={<>Orthonormalize with QR (or LU, which is cheaper) between each multiplication. In scikit-learn, <code>power_iteration_normalizer</code> defaults to <code>&quot;auto&quot;</code>, which applies no normalization for <code>n_iter</code> up to 2 and LU after that. Keep q small, 1 or 2 in most cases.</>}
      />
      <p>
        <b>Result.</b> Halko, Martinsson and Tropp show (Theorem 1.2) that with q power iterations and 2k samples the expected error of the rank-2k factorization is at most <M>{String.raw`\big[1 + 4\sqrt{2\min\{m,n\}/(k-1)}\big]^{1/(2q+1)}\sigma_{k+1}`}</M>. For the catalogue, <M>{String.raw`\min\{m,n\} = 768`}</M> and <M>{String.raw`k = 50`}</M>, the bracket is about 23.4. At q = 0 that is the guaranteed factor, at q = 1 it falls to <M>{String.raw`23.4^{1/3} \approx 2.9`}</M>, and at q = 2 to <M>{String.raw`23.4^{1/5} \approx 1.9`}</M>. <b>Intuition.</b> Each iteration takes a root of the worst-case factor, so a couple of iterations push the error close to the optimum even when the guarantee at q = 0 is loose. The price is 2q extra products with A or Aᵀ, which matters when A is stored on disk and every product is a full read. scikit-learn&apos;s documentation advises to increase <code>n_oversamples</code> before <code>n_iter</code> for this reason.
      </p>
      <p>The block below uses a matrix with a strong top 10 and a slowly decaying tail, and then the wide-range matrix, with and without QR between steps.</p>
      <Code lang="python" file="power.py">{String.raw`import numpy as np

rng = np.random.default_rng(1)
m, n, k, p = 1000, 300, 10, 5
U0, _ = np.linalg.qr(rng.standard_normal((m, n)))
V0, _ = np.linalg.qr(rng.standard_normal((n, n)))
sigma = np.concatenate([np.linspace(1.0, 0.6, k), 0.5 * np.linspace(1, 0.3, n - k)])   # strong top, slowly decaying tail
A = (U0 * sigma) @ V0.T                                # (1000, 300)

def rsvd_error(A, k, p, q, stable, seed):
    r = np.random.default_rng(seed)
    Y = A @ r.standard_normal((A.shape[1], k + p))     # (1000, 15)
    for _ in range(q):
        if stable:
            Y, _ = np.linalg.qr(Y)                     # re-orthonormalize between multiplications
            Z, _ = np.linalg.qr(A.T @ Y)
            Y = A @ Z
        else:
            Y = A @ (A.T @ Y)                          # plain (A A^T)^q A Omega
    Q, _ = np.linalg.qr(Y)
    B = Q.T @ A
    Ut, S, Vt = np.linalg.svd(B, full_matrices=False)
    Ak = (Q @ Ut[:, :k] * S[:k]) @ Vt[:k]
    return np.linalg.norm(A - Ak, 2)

print("sigma_{k+1} =", round(sigma[k], 3))
for q in range(4):
    errs = [rsvd_error(A, k, p, q, True, s) for s in range(5)]
    print("q=%d  error/sigma_{k+1} = %.2f" % (q, np.median(errs) / sigma[k]))

# the same with a spectrum that spans many orders of magnitude: now round-off matters
sig2 = 10.0 ** (-np.arange(n) / 1.5)
A2 = (U0 * sig2) @ V0.T
for stable in (True, False):
    errs = [rsvd_error(A2, 5, 5, 4, stable, s) for s in range(5)]
    print("q=4, QR between steps = %-5s error/sigma_{k+1} = %.2e" % (stable, np.median(errs) / sig2[5]))
# prints:
# sigma_{k+1} = 0.5
# q=0  error/sigma_{k+1} = 1.82
# q=1  error/sigma_{k+1} = 1.41
# q=2  error/sigma_{k+1} = 1.16
# q=3  error/sigma_{k+1} = 1.06
# q=4, QR between steps = True  error/sigma_{k+1} = 1.00e+00
# q=4, QR between steps = False error/sigma_{k+1} = 2.15e+01`}</Code>
      <InTheWild title="Randomized SVD in PCA libraries" field="Machine learning libraries">
        <p>
          scikit-learn&apos;s <code>PCA(n_components=k, svd_solver=&quot;randomized&quot;)</code> runs this scheme, with <code>n_oversamples</code> (default 10) for p and <code>iterated_power</code> for q (default <code>&quot;auto&quot;</code>, which <code>randomized_svd</code> reads as 7 when k is below a tenth of the smaller dimension and 4 otherwise). The function underneath is <code>sklearn.utils.extmath.randomized_svd(M, n_components, *, n_oversamples=10, n_iter=&quot;auto&quot;, random_state=None)</code>, and it returns <code>U, S, Vt</code>, with <code>Vt</code> equal to <M>{String.raw`V^\top`}</M>. PyTorch&apos;s <code>torch.svd_lowrank(A, q=6, niter=2)</code> uses the same idea, and its third output is <M>{String.raw`V`}</M> itself, so the approximation is <code>U @ diag(S) @ V.T</code>. Its documentation suggests <code>q = k + 5..10</code> for large low-rank matrices and recommends the exact <code>torch.linalg.svd</code> for dense matrices that fit, since that is about 10 times faster, keeping <code>svd_lowrank</code> for huge sparse ones.
        </p>
      </InTheWild>
      <Code lang="python" file="libs.py">{String.raw`import numpy as np
import torch
from sklearn.decomposition import PCA
from sklearn.utils.extmath import randomized_svd

rng = np.random.default_rng(0)
N, D, k = 5000, 256, 20
X = rng.standard_normal((N, 30)) @ rng.standard_normal((30, D)) + 0.1 * rng.standard_normal((N, D))   # (5000, 256)
Xc = X - X.mean(axis=0)                                 # PCA centers the data first

U, S, Vt = randomized_svd(Xc, n_components=k, n_oversamples=10, n_iter=4, random_state=0)
print("sklearn randomized_svd:", U.shape, S.shape, Vt.shape)          # Vt is V^T, like numpy

S_exact = np.linalg.svd(Xc, compute_uv=False)
print("top-20 singular values agree to %.1e (relative)" % np.max(np.abs(S - S_exact[:k]) / S_exact[:k]))

pca = PCA(n_components=k, svd_solver="randomized", iterated_power=4, n_oversamples=10, random_state=0).fit(X)
print("PCA components_:", pca.components_.shape)                       # rows are directions, like Vt
print("same subspace as randomized_svd:", np.allclose(np.abs(pca.components_ @ Vt.T), np.eye(k), atol=1e-6))

Xt = torch.tensor(Xc, dtype=torch.float64)
Ut, St, Vtorch = torch.svd_lowrank(Xt, q=k + 10, niter=2)
print("torch.svd_lowrank:", tuple(Ut.shape), tuple(St.shape), tuple(Vtorch.shape))   # V is (D, q), not V^T
rank_q = (Ut * St) @ Vtorch.T                              # U diag(S) V^T: use V.T, not V
Uf, Sf, Vf = np.linalg.svd(Xc, full_matrices=False)
best = (Uf[:, :k + 10] * Sf[:k + 10]) @ Vf[:k + 10]       # exact rank-30 truncation
print("rank-30 error, svd_lowrank vs exact: %.4f vs %.4f" % (torch.linalg.norm(Xt - rank_q).item(), np.linalg.norm(Xc - best)))
# prints:
# sklearn randomized_svd: (5000, 20) (20,) (20, 256)
# top-20 singular values agree to 1.1e-15 (relative)
# PCA components_: (20, 256)
# same subspace as randomized_svd: True
# torch.svd_lowrank: (5000, 30) (30,) (256, 30)
# rank-30 error, svd_lowrank vs exact: 105.9257 vs 105.9257`}</Code>

      <H3>Sketching least squares</H3>
      <Note kind="question">
        <p>You are fitting a model to 10 million rows with 100 features. Could a random 1,000-row summary of the problem give almost the same residual as the full fit?</p>
      </Note>
      <p>
        Lesson 07 solved <M>{String.raw`\min_{\mathbf{x}} \lVert A\mathbf{x} - \mathbf{b} \rVert`}</M>. When A is very tall (<M>{String.raw`m \gg n`}</M>), every solve touches all m rows. Sketching replaces the problem with a smaller one: pick a short random matrix S of shape <M>{String.raw`s \times m`}</M>, with <M>{String.raw`n \ll s \ll m`}</M>, and solve <M>{String.raw`\min_{\mathbf{x}} \lVert SA\mathbf{x} - S\mathbf{b} \rVert`}</M>, which has only s rows. A hand example: fit <M>{String.raw`\mathbf{b} \approx c\,\mathbf{a}`}</M> with <M>{String.raw`\mathbf{a} = (1, 2, 3, 4)^\top`}</M> and <M>{String.raw`\mathbf{b} = (2, 3, 7, 7)^\top`}</M>. The exact answer is <M>{String.raw`c = \mathbf{a}^\top\mathbf{b}/\mathbf{a}^\top\mathbf{a} = 57/30 = 1.9`}</M>, with squared residual 2.70. Now sketch the four rows down to two by adding rows 1 and 3, and rows 2 and 4 (each row of the data goes into exactly one output row, a sparse sketch):
      </p>
      <Math>{String.raw`S\mathbf{a} = (1+3,\ 2+4) = (4, 6), \quad S\mathbf{b} = (2+7,\ 3+7) = (9, 10), \quad \hat{c} = \frac{4\cdot 9 + 6\cdot 10}{4^2 + 6^2} = \frac{96}{52} \approx 1.846`}</Math>
      <p>
        The sketched answer is close to 1.9. Its residual on the full data is 2.79 against 2.70, so the residual norm is only 1.6 percent above optimal, and we solved a two-row problem. Why should that work in general? The residual vector <M>{String.raw`A\mathbf{x} - \mathbf{b}`}</M> always lies in the span of the n columns of A together with b, a subspace of dimension at most <M>{String.raw`n + 1`}</M>. Whatever we compare, we compare vectors inside this one small subspace, and A1&apos;s random projection keeps the length of every vector in a fixed low-dimensional subspace within a factor <M>{String.raw`1 \pm \varepsilon`}</M> once S has a few times <M>{String.raw`n/\varepsilon^2`}</M> rows. A matrix S with that property is a <Term id="subspace-embedding">subspace embedding</Term>.
      </p>
      <p>
        <b>Result.</b> If S is a subspace embedding for span(A, b) with distortion ε, the sketched solution <M>{String.raw`\hat{\mathbf{x}}`}</M> satisfies <M>{String.raw`\lVert A\hat{\mathbf{x}} - \mathbf{b} \rVert \le \tfrac{1+\varepsilon}{1-\varepsilon}\min_{\mathbf{x}} \lVert A\mathbf{x} - \mathbf{b} \rVert`}</M>. <b>Intuition.</b> Lengths in the subspace change by at most <M>{String.raw`1 \pm \varepsilon`}</M>, so the sketched residual of any x is within that factor of the true one. The sketched minimizer is no worse than the true minimizer on the sketch, which gives <M>{String.raw`(1-\varepsilon)\lVert A\hat{\mathbf{x}} - \mathbf{b} \rVert \le \lVert S(A\hat{\mathbf{x}} - \mathbf{b}) \rVert \le \lVert S(A\mathbf{x}^* - \mathbf{b}) \rVert \le (1+\varepsilon)\lVert A\mathbf{x}^* - \mathbf{b} \rVert`}</M>. For a Gaussian S, <M>{String.raw`\varepsilon \approx \sqrt{(n+1)/s}`}</M>. For 10 million rows and 100 columns, s = 1,000 gives ε near 0.3, so the worst-case guarantee is about a factor 1.9, and s = 10,000 gives ε near 0.1 and a factor 1.2. In practice the residual is much closer to optimal than the guarantee, because the noise in b dominates it: a good rule of thumb for Gaussian sketches is a squared-residual ratio near <M>{String.raw`1 + n/(s-n)`}</M>, which matches the run below (1.054 predicted, 1.055 measured at s = 500 and n = 50).
      </p>
      <p>
        The widget fits a line, so <M>{String.raw`n = 2`}</M> (a column of ones and a column of x), to 2,000 noisy points. Slide s from 3 to 96 and compare the exact fit (cyan) with the sketched fit (dashed magenta). The lower plot repeats the experiment for ten random sketches at every size, with a median bar, so you see the spread as well as the typical value. Switch between a dense Gaussian sketch and a sparse one in which each row of the data goes to one random output row with a random sign (a <Term id="countsketch">CountSketch</Term>).
      </p>
      <SketchLS />
      <p>
        With the Gaussian sketch, the median ratio is about 1.18 at s = 8 and within 2 percent of 1 at s = 32, and single draws at small s can be noticeably worse than the median. Watch the dots in a column fan out to the left and tighten to the right.
      </p>
      <GoesWrong
        title="Trusting the coefficients of a sketched fit"
        symptom={<>The sketched loss is 5 percent above the exact loss, which looks fine, but the fitted coefficients differ noticeably from the exact ones and change from seed to seed.</>}
        cause="The guarantee is about the residual, not about x. When the columns of A are nearly dependent, many different x give almost the same residual, so the sketched x can be far from the exact one."
        fix="If you need the coefficients, use the sketch as a preconditioner instead: take R from a QR of SA, and run an iterative solver such as LSQR on A R^{-1}, which converges in a few iterations to the exact answer. Report coefficient error as well as residual in your checks."
      />
      <p>
        The block uses 100,000 rows and 50 columns. A dense Gaussian sketch with s = 500 has 50 million entries, so it is applied in blocks of columns and never stored. Note the timings: with only 50 columns the dense sketch costs more than the exact solve, and only the sparse sketch wins. Sketching pays when A is much larger, sparse, or distributed.
      </p>
      <Code lang="python" file="sketch_solve.py">{String.raw`import time
import numpy as np
import scipy.sparse as sp

rng = np.random.default_rng(0)
m, n, s = 100_000, 50, 500
A = rng.standard_normal((m, n))                         # (100000, 50)
x_true = rng.standard_normal(n)
b = A @ x_true + 0.5 * rng.standard_normal(m)           # (100000,)

t0 = time.perf_counter()
x_exact = np.linalg.lstsq(A, b, rcond=None)[0]
t_exact = time.perf_counter() - t0
r_exact = np.linalg.norm(A @ x_exact - b)

# dense Gaussian sketch S (500 x 100000), applied one block of columns at a time so that S is never stored whole
t0 = time.perf_counter()
SA = np.zeros((s, n)); Sb = np.zeros(s)
for lo in range(0, m, 10_000):
    Sblk = rng.standard_normal((s, 10_000)) / np.sqrt(s)
    SA += Sblk @ A[lo:lo + 10_000]
    Sb += Sblk @ b[lo:lo + 10_000]
x_g = np.linalg.lstsq(SA, Sb, rcond=None)[0]
t_g = time.perf_counter() - t0

# sparse CountSketch: each column of S has a single +-1 in a random row, so S A costs one pass over A
t0 = time.perf_counter()
S2 = sp.csr_matrix((rng.choice([-1.0, 1.0], m), (rng.integers(0, s, m), np.arange(m))), shape=(s, m))
x_c = np.linalg.lstsq(S2 @ A, S2 @ b, rcond=None)[0]
t_c = time.perf_counter() - t0

print("shapes: A", A.shape, " SA", SA.shape, " Sb", Sb.shape)
for name, x, t in [("exact", x_exact, t_exact), ("Gaussian sketch", x_g, t_g), ("CountSketch", x_c, t_c)]:
    print("%-16s residual ratio %.4f   coefficient error %.3f   time %.2f s" % (name, np.linalg.norm(A @ x - b) / r_exact, np.linalg.norm(x - x_exact), t))
# prints:
# shapes: A (100000, 50)  SA (500, 50)  Sb (500,)
# exact            residual ratio 1.0000   coefficient error 0.000   time 0.42 s
# Gaussian sketch  residual ratio 1.0547   coefficient error 0.167   time 2.49 s
# CountSketch      residual ratio 1.0655   coefficient error 0.184   time 0.07 s`}</Code>
      <InTheWild title="Sketch-based least-squares solvers" field="Scientific computing">
        <p>
          Blendenpik (Avron, Maymounkov and Toledo, SIAM Journal on Scientific Computing, 2010) mixes and samples the rows at random, takes the QR factor R of the small sample as a preconditioner, and runs LSQR on the original problem. It solves dense, highly overdetermined least-squares problems faster than LAPACK&apos;s QR-based solvers, with similar residuals. LSRN (Meng, Saunders and Mahoney, SIAM Journal on Scientific Computing, 2014) does the same with a random normal projection, an SVD of the small sketch, and an iterative solver (LSQR or Chebyshev iteration) that converges in a few iterations, and it handles rank-deficient and sparse problems. In both, the sketch buys speed and the iteration restores accuracy.
        </p>
      </InTheWild>

      <ReadingPaper
        paper="Halko, Martinsson and Tropp, Finding structure with randomness (SIAM Review, 2011)"
        href="https://arxiv.org/abs/0909.4061"
        read={[
          'Section 1.1 to 1.3: the problem, the two-stage framework and the intuition for random sampling. Section 1.3.3 states the proto-algorithm in three lines: draw Ω, form Y = AΩ, orthonormalize.',
          'Section 1.5, Theorem 1.1, then Section 1.6, Theorem 1.2 and the prototype for randomized SVD: the error bounds of this lesson, and the six-step recipe with power iterations.',
          'Algorithm 4.1 (Randomized Range Finder), Algorithm 4.3 (Randomized Power Iteration), Algorithm 4.4 (Randomized Subspace Iteration, with QR between steps) and Algorithm 5.1 (Direct SVD, which is Stage B).',
          'Section 4.2, the number of samples required, and Section 4.3, a posteriori error estimation: how to choose ℓ and check an approximation without the exact SVD.',
          'Section 6.1 to 6.3 on computational costs, for dense, fast-product and out-of-core matrices.',
        ]}
        skip={[
          'Section 2 (related work and history) and Section 3 (preliminaries, which this course covers): skim only if you want the context.',
          'Sections 5.2 to 5.5: postprocessing by row extraction, for Hermitian and positive semidefinite matrices, and single-pass methods. Come back when you need one.',
          'Part III, Sections 8 to 11: the probabilistic proofs for Gaussian and structured (SRFT) test matrices. They are the evidence for the bounds, not needed to use the method.',
        ]}
        notation={[
          row(<M>{String.raw`A^{*}`}</M>, <M>{String.raw`A^\top`}</M>, 'conjugate transpose; the paper allows complex matrices, we use real ones'),
          row(<M>{String.raw`\Omega,\ Y = A\Omega`}</M>, <M>{String.raw`\Omega,\ Y = A\Omega`}</M>, 'the random test matrix (n × ℓ) and the sketch (m × ℓ)'),
          row(<M>{String.raw`k,\ p,\ \ell = k + p`}</M>, <M>{String.raw`k,\ p,\ \ell = k + p`}</M>, 'target rank, oversampling and the number of samples'),
          row(<M>{String.raw`Q,\ B = Q^{*}A`}</M>, <M>{String.raw`Q,\ B = Q^\top A`}</M>, 'orthonormal basis of the sketch and the small matrix of Stage B'),
          row(<M>{String.raw`q`}</M>, <M>{String.raw`q`}</M>, 'the number of power (or subspace) iterations'),
          row(<M>{String.raw`\lVert A - QQ^{*}A \rVert`}</M>, <M>{String.raw`\lVert A - QQ^\top A \rVert_2`}</M>, 'the error of Stage A, in the spectral norm; the paper writes the norm without a subscript'),
        ]}
        keyFigure={
          <p>
            Algorithm 4.1 with Theorem 1.1. Algorithm 4.1 is the whole of Stage A in three steps (draw an n × ℓ Gaussian Ω, form Y = AΩ, orthonormalize Y into Q). Theorem 1.1 says what you get: the expected error is at most a bracket times <M>{String.raw`\sigma_{k+1}`}</M>, and the bracket contains <M>{String.raw`p-1`}</M> in the denominator, which is why oversampling matters. Then read Algorithm 4.4 to see the one change that makes it work on slowly decaying spectra.
          </p>
        }
        claims={[
          ['Randomization gives low-rank approximations that are often faster, more accurate and more robust than classical algorithms, and need only a constant number of passes over data stored out of core.', 'The complexity analysis in Section 1.4 and Section 6, and the numerical experiments in Section 7, including a large sparse noisy matrix from image processing and eigenfaces.'],
          ['With a small oversampling p, the error is within a modest factor of the best possible rank-k error, and fails with probability falling like p^(-p).', 'Theorem 1.1 and its probability form in Section 1.5, proved for Gaussian test matrices in Section 10.'],
          ['Power iterations repair slowly decaying spectra, shrinking the error factor to its 1/(2q+1) power.', 'Theorem 1.2 in Section 1.6, with the analysis of the power scheme in Section 10.4 and Algorithms 4.3 and 4.4.'],
        ]}
      />

      <FurtherReading
        items={[
          { title: 'Halko, Martinsson and Tropp, Finding structure with randomness (arXiv 0909.4061)', href: 'https://arxiv.org/abs/0909.4061', why: 'The standard reference, written for practitioners; Sections 1 and 4 to 5 need no proofs.' },
          { title: 'Martinsson and Tropp, Randomized Numerical Linear Algebra: Foundations and Algorithms (arXiv 2002.01387)', href: 'https://arxiv.org/abs/2002.01387', why: 'The modern survey, also covering sketching for least squares and the techniques that proved reliable in practice.' },
          { title: 'Woodruff, Sketching as a Tool for Numerical Linear Algebra (arXiv 1411.4357)', href: 'https://arxiv.org/abs/1411.4357', why: 'The sketch-and-solve and subspace-embedding story for regression in one survey; skim the first chapters.' },
        ]}
      />

      <Note label="Practical takeaway">
        <p>
          For a large matrix where you need only the top <M>{String.raw`k`}</M> singular triplets, use the randomized scheme (<code>PCA(svd_solver=&quot;randomized&quot;)</code>, <code>randomized_svd</code> or <code>torch.svd_lowrank</code>) with <M>{String.raw`p = 10`}</M> oversampling columns, add one or two power iterations (with QR or LU between them) if the spectrum is flat, and check the error against an exact SVD on a subsample. Fix the seed in tests. For a tall least-squares problem, sketch to about 10 to 100 times n rows with a sparse sketch, and precondition an iterative solver with the sketch if you need accurate coefficients and not just a small residual.
        </p>
      </Note>

      <Checks>
        <Check q={<>Why does a random <M>{String.raw`n \times (k+p)`}</M> matrix not need to know anything about A to find its top-k range, and what does the extra p buy you?</>}>
          <p>If A has rank k, then <M>{String.raw`A\Omega = U(\Sigma V^\top\Omega)`}</M> and <M>{String.raw`V^\top\Omega`}</M> is a random <M>{String.raw`k \times \ell`}</M> matrix, which has rank k with probability one, so the sketch spans the whole range. A random matrix is not aligned with any particular direction, so it is very unlikely to lose one of the range directions. For a matrix that is only near rank k, the tail <M>{String.raw`(A - A_k)\Omega`}</M> leaks noise into the sketch. With exactly k columns that noise can tilt the span (the error was 2.4 times optimal in the hand example, and up to 6 times in the widget). Extra columns give the span room to contain the top k directions despite the noise: by p = 5 or 10 the ratio is about 1 for a fast-decaying spectrum, and the failure probability falls like <M>{String.raw`p^{-p}`}</M>.</p>
        </Check>
        <Check q="Your embedding matrix has a nearly flat singular-value spectrum and the randomized SVD error is large. What do you change, what does it cost, and why do you re-orthonormalize between multiplications?">
          <p>Add one or two power iterations, so the sketch is built from <M>{String.raw`(AA^\top)^q A\Omega`}</M> with singular values <M>{String.raw`\sigma_i^{2q+1}`}</M>. Two directions at 1 and 0.5 go from a ratio of 2 to 8 at q = 1 and 32 at q = 2. The cost is 2q more products with A or Aᵀ, which means 2q more passes over the data, so it matters most for matrices on disk. Re-orthonormalize because the powers spread the effective singular values over many orders of magnitude. Without QR, every column collapses onto the top direction and the smaller ones fall below double-precision round-off (1e-16 relative), and the error gets worse as q grows (about 20 times optimal at q = 4 in the widget). If increasing q is expensive, first try more oversampling, as scikit-learn advises.</p>
        </Check>
        <Check q={<>Least squares with <M>{String.raw`10^{7}`}</M> rows and 100 columns: roughly how many rows should the sketched problem have, and what guarantee do you get about the residual?</>}>
          <p>The residual lives in a subspace of dimension at most <M>{String.raw`n + 1 = 101`}</M>, and a Gaussian sketch with s rows distorts lengths in it by about <M>{String.raw`\varepsilon \approx \sqrt{101/s}`}</M>. With s = 1,000, ε is about 0.32 and the worst-case guarantee is <M>{String.raw`(1+\varepsilon)/(1-\varepsilon) \approx 1.9`}</M> times the optimal residual. With s = 10,000, ε is about 0.1 and the factor is about 1.2. In practice the squared-residual ratio is near <M>{String.raw`1 + n/(s-n)`}</M>, so s = 1,000 gives a residual about 5 percent above optimal. Use a sparse sketch so applying it is one pass over the rows. The guarantee covers the residual only, not the coefficients, so use the sketch as a preconditioner if you need those.</p>
        </Check>
      </Checks>
    </div>
  )
}
