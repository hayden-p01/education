import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term } from '../../../components'
import { DimensionBound } from '../widgets/a1/DimensionBound'
import { Hyperplanes } from '../widgets/a1/Hyperplanes'
import { PcaVsRandom } from '../widgets/a1/PcaVsRandom'
import { ProjectCloud } from '../widgets/a1/ProjectCloud'
import '../styles/a1.css'

const row = (paper: ReactNode, lesson: ReactNode, meaning: ReactNode): [ReactNode, ReactNode, ReactNode] => [paper, lesson, meaning]

export default function A1RandomProjections() {
  return (
    <div className="a1">
      <Refresher>
        <p>
          From <Link to="/course/06-dot-products-and-projection#what-the-dot-product-measures">lesson 06</Link>: the dot product <M>{String.raw`\mathbf{u}^\top\mathbf{v}`}</M> adds up products of matching entries, <M>{String.raw`\lVert\mathbf{x}\rVert^{2} = \mathbf{x}^\top\mathbf{x}`}</M>, and the distance between two points is the length of their difference. That lesson also showed that two random directions in <M>{String.raw`d`}</M> dimensions have a cosine of spread about <M>{String.raw`1/\sqrt{d}`}</M>; the <Link to="/course/06-dot-products-and-projection#cosine-similarity-and-its-traps">cosine-spread widget</Link> there shows the same effect this lesson puts to work. For contrast, <Link to="/course/13-pca-and-low-rank#the-direction-of-most-variance">lesson 13</Link> shrinks dimension by looking at the data. Here we use no training at all.
        </p>
      </Refresher>

      <p>
        A shelf detector turns every product crop into 768 numbers, and the SKU catalogue holds 100,000 of them. Comparing one crop against all of them touches 77 million numbers. Could you multiply every vector by one random matrix down to a few hundred dimensions and still trust the distances between them, and how few dimensions are enough? The surprise is that a random matrix, chosen without looking at the data, works. This lesson shows why, gives the number of dimensions you need, compares the idea with PCA, and ends with a cousin that turns each vector into a few dozen bits.
      </p>

      <H3>Why a random matrix keeps distances</H3>
      <p>
        Take a matrix <M>{String.raw`G`}</M> with <M>{String.raw`k`}</M> rows and <M>{String.raw`d`}</M> columns whose entries are independent random numbers. Each row is a random direction in <M>{String.raw`\mathbb{R}^d`}</M>, and the product <M>{String.raw`G\mathbf{x}`}</M> lists the dot product of <M>{String.raw`\mathbf{x}`}</M> with each of those directions. We call the map <M>{String.raw`\mathbf{y} = \tfrac{1}{\sqrt{k}}G\mathbf{x}`}</M> a <Term id="random-projection">random projection</Term>. It sends a vector in <M>{String.raw`\mathbb{R}^d`}</M> to a shorter vector in <M>{String.raw`\mathbb{R}^k`}</M>. The claim to test is that the length of <M>{String.raw`\mathbf{y}`}</M> is close to the length of <M>{String.raw`\mathbf{x}`}</M>.
      </p>
      <h4>One vector by hand</h4>
      <p>
        Take <M>{String.raw`\mathbf{x} = (3,4)`}</M>, so <M>{String.raw`\lVert\mathbf{x}\rVert^{2} = 9 + 16 = 25`}</M>, and let one row of <M>{String.raw`G`}</M> have entries <M>{String.raw`\pm 1`}</M>. There are four possible rows. For <M>{String.raw`\mathbf{g} = (1,1)`}</M> the dot product is <M>{String.raw`3 + 4 = 7`}</M>, so its square is 49. For <M>{String.raw`(-1,-1)`}</M> it is also 49. For <M>{String.raw`(1,-1)`}</M> it is <M>{String.raw`3 - 4 = -1`}</M>, square 1, and for <M>{String.raw`(-1,1)`}</M> the square is 1 again. One row alone is a poor ruler: its squared output is 49 or 1, never 25. But the four rows are equally likely, and the average square is <M>{String.raw`(49 + 49 + 1 + 1)/4 = 25`}</M>, exactly <M>{String.raw`\lVert\mathbf{x}\rVert^{2}`}</M>.
      </p>
      <p>
        Now use <M>{String.raw`k = 4`}</M> rows at once, say <M>{String.raw`(1,1),(1,1),(1,1),(1,-1)`}</M>, and divide by <M>{String.raw`\sqrt{k} = 2`}</M>. The dot products are 7, 7, 7 and <M>{String.raw`-1`}</M>. The squared length of <M>{String.raw`\mathbf{y}`}</M> is <M>{String.raw`(49+49+49+1)/4 = 37`}</M>. That is 48 percent too long, because this draw happened to repeat the row <M>{String.raw`(1,1)`}</M>. Four rows are too few to average out the luck. The code at the end of this section repeats the experiment 20,000 times for several <M>{String.raw`k`}</M> and shows how the spread shrinks.
      </p>
      <Note kind="key" label="Quick refresher: Gaussians and averages">
        <p>
          A Gaussian variable <M>{String.raw`g \sim N(0,1)`}</M> is a bell-curve random number with mean 0 and variance 1, so about 68 percent of draws fall within <M>{String.raw`\pm 1`}</M>. The expectation <M>{String.raw`\mathbb{E}[\cdot]`}</M> is the average over many repeated draws, so <M>{String.raw`\mathbb{E}[g] = 0`}</M> and <M>{String.raw`\mathbb{E}[g^{2}] = 1`}</M>. For two independent draws the product has average zero: <M>{String.raw`\mathbb{E}[g_1 g_2] = \mathbb{E}[g_1]\,\mathbb{E}[g_2] = 0`}</M>. Variances of independent terms add, and the average of <M>{String.raw`k`}</M> independent copies has its variance divided by <M>{String.raw`k`}</M>. Entries <M>{String.raw`\pm 1`}</M> with equal probability also have mean 0 and variance 1, which is why a sign matrix (Achlioptas 2003) works almost as well.
        </p>
      </Note>
      <Note kind="question">
        <p>One row gives a squared length that is right on average but far off in a single draw. Averaging <M>{String.raw`k`}</M> independent rows should tighten it. By how much: like <M>{String.raw`1/k`}</M>, like <M>{String.raw`1/\sqrt{k}`}</M>, or slower?</p>
      </Note>
      <h4>Derivation: the projected length is right on average, and how tight it is</h4>
      <Math>{String.raw`y = \mathbf{g}^\top\mathbf{x} = \sum_{j=1}^{d} g_j x_j, \qquad \mathbb{E}[y^{2}] = \sum_{j}\sum_{l} x_j x_l\,\mathbb{E}[g_j g_l]`}</Math>
      <p>Square the sum and average term by term. For <M>{String.raw`j \ne l`}</M> the two entries are independent, so <M>{String.raw`\mathbb{E}[g_j g_l] = 0`}</M>. For <M>{String.raw`j = l`}</M> it is <M>{String.raw`\mathbb{E}[g_j^{2}] = 1`}</M>.</p>
      <Math>{String.raw`\mathbb{E}[y^{2}] = \sum_j x_j^{2} = \lVert\mathbf{x}\rVert^{2} \quad\Longrightarrow\quad \mathbb{E}\left[\left\lVert \tfrac{1}{\sqrt{k}}G\mathbf{x}\right\rVert^{2}\right] = \frac{1}{k}\sum_{i=1}^{k}\mathbb{E}[y_i^{2}] = \lVert\mathbf{x}\rVert^{2}`}</Math>
      <p>The <M>{String.raw`k`}</M> rows are independent, so the squared length of <M>{String.raw`\mathbf{y}`}</M> is the average of <M>{String.raw`k`}</M> copies of <M>{String.raw`y_i^{2}`}</M>. That average is where the factor <M>{String.raw`1/\sqrt{k}`}</M> in the scale of <M>{String.raw`G`}</M> comes from.</p>
      <p>For the spread, a sum of independent Gaussians is Gaussian, so <M>{String.raw`y \sim N(0,\lVert\mathbf{x}\rVert^{2})`}</M> and <M>{String.raw`y^{2} = \lVert\mathbf{x}\rVert^{2} z^{2}`}</M> with <M>{String.raw`z \sim N(0,1)`}</M>. The variance of <M>{String.raw`z^{2}`}</M> is 2, so <M>{String.raw`\operatorname{Var}(y^{2}) = 2\lVert\mathbf{x}\rVert^{4}`}</M>. Averaging <M>{String.raw`k`}</M> independent copies divides the variance by <M>{String.raw`k`}</M>:</p>
      <Math>{String.raw`\frac{\text{std of }\lVert\mathbf{y}\rVert^{2}}{\lVert\mathbf{x}\rVert^{2}} = \sqrt{\frac{2}{k}}`}</Math>
      <p>With <M>{String.raw`k = 4`}</M> that is 71 percent, in line with the 48 percent miss we drew by hand. With <M>{String.raw`k = 200`}</M> it is 10 percent, and with <M>{String.raw`k = 800`}</M> it is 5 percent. The insight: the whole lemma is a law of averages for one vector. Nothing in the calculation mentions how many dimensions <M>{String.raw`\mathbf{x}`}</M> lives in.</p>
      <p>
        <b>Result.</b> The squared length of a random projection is not just right on average; it sits close to its average with high probability, a fact called <Term id="concentration-of-measure">concentration of measure</Term>. <b>Intuition.</b> A sum of many independent small contributions rarely strays far from its mean, the same reason the cosine of two random vectors in lesson 06 clusters tightly around zero when <M>{String.raw`d`}</M> is large.
      </p>
      <p>
        Linearity extends this from one vector to every pair at once. The projected distance between <M>{String.raw`\mathbf{x}`}</M> and <M>{String.raw`\mathbf{z}`}</M> is <M>{String.raw`\lVert G\mathbf{x} - G\mathbf{z}\rVert/\sqrt{k} = \lVert G(\mathbf{x}-\mathbf{z})\rVert/\sqrt{k}`}</M>, the projected length of the single vector <M>{String.raw`\mathbf{x}-\mathbf{z}`}</M>. So whatever holds for the length of one vector holds for the distance of each pair. Try it below. The cloud has 60 points in 300 dimensions, so 1,770 pairs. Drag <M>{String.raw`k`}</M> from 2 upward, or press Step.
      </p>
      <ProjectCloud />
      <p>
        At <M>{String.raw`k = 2`}</M> the dots are a scatter with little relation to the diagonal. As <M>{String.raw`k`}</M> grows they tighten into a band around the line projected distance equals original distance, and the dashed lines (a 10 percent error in squared distance) hold most of the dots once <M>{String.raw`k`}</M> reaches 150 to 200. Switch to the sign matrix and the picture barely changes. Press "Redraw G" to see that the band belongs to random matrices in general, not to one lucky draw.
      </p>
      <h4>Running example: shelf counting with 768-d SKU embeddings</h4>
      <p>
        The shelf detector embeds each crop into 768 numbers, and the catalogue holds 100,000 SKU embeddings. Draw one random <M>{String.raw`256 \times 768`}</M> matrix <M>{String.raw`G`}</M> and project the catalogue and every incoming crop with it. Distances move by a few percent, the nearest-SKU ranking is almost unchanged, and each stored vector shrinks from 768 to 256 numbers, so the index is three times smaller and each comparison three times cheaper. The only rule is that the same <M>{String.raw`G`}</M> has to be used for both.
      </p>
      <GoesWrong
        title="Forgetting the scale, or using two different matrices"
        symptom={<>Projected distances are about <M>{String.raw`\sqrt{k}`}</M> times too large, or queries match nothing in a catalogue that was projected last week.</>}
        cause={<>The factor <M>{String.raw`1/\sqrt{k}`}</M> was dropped (the code below shows a mean distance ratio of 14.1 for <M>{String.raw`k = 200`}</M>, and <M>{String.raw`\sqrt{200} = 14.1`}</M>), or the query and the index were projected with different random matrices, for example because a new seed was drawn on restart. Coordinate <M>{String.raw`i`}</M> of one matrix has no relation to coordinate <M>{String.raw`i`}</M> of another.</>}
        fix="Store the seed, or better the matrix itself, next to the index. Unit-test that the ratio of projected length to original length is within a few percent of 1 on a handful of real vectors, and test the query path as well as the build path."
      />
      <Code lang="python" file="expected_length.py">{String.raw`
import numpy as np

x = np.array([3.0, 4.0])
print("||x||^2 =", x @ x)

# The hand example: four sign rows, k = 4, scaled by 1/sqrt(k)
G = np.array([[1, 1], [1, 1], [1, 1], [1, -1]], dtype=float)
y = G @ x / np.sqrt(4)
print("G", G.shape, "y", y.shape, "||y||^2 =", y @ y)

# Many random draws of a k x 2 Gaussian G: the average of ||y||^2 is ||x||^2
rng = np.random.default_rng(0)
for k in (4, 16, 64, 256):
    G = rng.standard_normal((20000, k, 2))      # 20000 draws of a (k, 2) matrix
    y = (G @ x) / np.sqrt(k)                    # (20000, k)
    L = (y**2).sum(axis=1)                      # (20000,) squared lengths
    print(f"k={k:3d}  mean {L.mean():6.2f}  relative std {L.std() / 25:.3f}  sqrt(2/k) {np.sqrt(2 / k):.3f}")
`}</Code>
      <p>
        The mean of <M>{String.raw`\lVert\mathbf{y}\rVert^{2}`}</M> is 25 for every <M>{String.raw`k`}</M>, and the relative standard deviation matches <M>{String.raw`\sqrt{2/k}`}</M>: 0.70 against 0.71 at <M>{String.raw`k = 4`}</M>, and 0.088 against 0.088 at <M>{String.raw`k = 256`}</M>. The hand draw of 37 is one unlucky member of the <M>{String.raw`k = 4`}</M> family.
      </p>

      <H3>The Johnson-Lindenstrauss lemma</H3>
      <p>
        One pair is not the goal. A catalogue has <M>{String.raw`n`}</M> points and about <M>{String.raw`n^{2}/2`}</M> pairs, and we want all of them to survive the same random matrix. Each pair fails with some small probability, and failures add up. How small must each be, and how does that fix the number of rows?
      </p>
      <p>
        The <Term id="johnson-lindenstrauss-lemma">Johnson-Lindenstrauss lemma</Term> answers it. In the form proved by Dasgupta and Gupta (2003, Theorem 2.1): for any <M>{String.raw`0 < \varepsilon < 1`}</M> and any integer <M>{String.raw`n`}</M>, let <M>{String.raw`k`}</M> satisfy equation (2.1). Then for any set of <M>{String.raw`n`}</M> points in <M>{String.raw`\mathbb{R}^d`}</M> there is a map <M>{String.raw`f`}</M> to <M>{String.raw`\mathbb{R}^k`}</M> that keeps every squared pairwise distance within a factor <M>{String.raw`1 \pm \varepsilon`}</M>. The amount <M>{String.raw`\varepsilon`}</M> is the <Term id="distortion">distortion</Term> you accept.
      </p>
      <Math label="(2.1)">{String.raw`k \;\ge\; \frac{4\ln n}{\varepsilon^{2}/2 - \varepsilon^{3}/3} \quad\Longrightarrow\quad (1-\varepsilon)\lVert \mathbf{x}-\mathbf{z} \rVert^{2} \le \lVert f(\mathbf{x}) - f(\mathbf{z}) \rVert^{2} \le (1+\varepsilon)\lVert \mathbf{x}-\mathbf{z} \rVert^{2}`}</Math>
      <p>
        Read the formula before trusting it. The number of points <M>{String.raw`n`}</M> enters only through <M>{String.raw`\ln n`}</M>, the accepted error only through <M>{String.raw`1/\varepsilon^{2}`}</M>, and the original dimension <M>{String.raw`d`}</M> not at all. By hand, take <M>{String.raw`n = 10^{6}`}</M> and <M>{String.raw`\varepsilon = 0.1`}</M>. First <M>{String.raw`4\ln n = 4 \times 13.816 = 55.26`}</M>. The denominator is <M>{String.raw`0.1^{2}/2 - 0.1^{3}/3 = 0.005 - 0.000333 = 0.004667`}</M>. So <M>{String.raw`k \ge 55.26/0.004667 = 11{,}841`}</M>. For <M>{String.raw`\varepsilon = 0.2`}</M> the denominator is <M>{String.raw`0.02 - 0.00267 = 0.01733`}</M> and <M>{String.raw`k \ge 3{,}188`}</M>. Halving <M>{String.raw`\varepsilon`}</M> costs a factor of about 3.9, close to the 4 that <M>{String.raw`1/\varepsilon^{2}`}</M> predicts. Multiplying <M>{String.raw`n`}</M> by 1,000 (from <M>{String.raw`10^{3}`}</M> to <M>{String.raw`10^{6}`}</M>) only doubles <M>{String.raw`k`}</M>, because <M>{String.raw`\ln 10^{6} = 2\ln 10^{3}`}</M>.
      </p>
      <h4>Derivation: where the logarithm comes from</h4>
      <p>
        The paper (Section 2) proves one-vector tail bounds in Lemma 2.2 and then takes a union bound. Apply the lemma to the difference vector of one pair. A projected squared length that is too small by a factor <M>{String.raw`1-\varepsilon`}</M>, or too large by <M>{String.raw`1+\varepsilon`}</M>, has probability at most
      </p>
      <Math>{String.raw`\Pr[\text{too small}] \le e^{-k\varepsilon^{2}/4}, \qquad \Pr[\text{too large}] \le e^{-k(\varepsilon^{2}/2 - \varepsilon^{3}/3)/2}`}</Math>
      <p>If <M>{String.raw`k`}</M> obeys (2.1), the exponent of the second bound is at least <M>{String.raw`2\ln n`}</M>, and the first is at least as large. So each side fails with probability at most <M>{String.raw`e^{-2\ln n} = 1/n^{2}`}</M>, and one pair fails with probability at most <M>{String.raw`2/n^{2}`}</M>.</p>
      <p>There are <M>{String.raw`\binom{n}{2} = n(n-1)/2`}</M> pairs, and the chance that at least one fails is at most the sum of the individual chances, the <Term id="union-bound">union bound</Term>:</p>
      <Math>{String.raw`\Pr[\text{some pair fails}] \;\le\; \frac{n(n-1)}{2}\cdot\frac{2}{n^{2}} \;=\; 1 - \frac{1}{n}`}</Math>
      <p>
        So one random draw succeeds for all pairs with probability at least <M>{String.raw`1/n`}</M>. The insight: a failure probability that shrinks like <M>{String.raw`e^{-ck}`}</M> beats a number of pairs that grows like <M>{String.raw`n^{2}`}</M> as soon as <M>{String.raw`k`}</M> is of the order of <M>{String.raw`\ln n`}</M>, because <M>{String.raw`\ln n^{2} = 2\ln n`}</M>. The paper's guarantee of <M>{String.raw`1/n`}</M> per draw is deliberately weak, and the authors repeat the draw <M>{String.raw`O(n)`}</M> times to get a constant success probability. In practice the failure chance is much smaller, and you simply measure the distortion on your own data.
      </p>
      <p>
        <b>Result.</b> The map in Theorem 2.1 is <M>{String.raw`\sqrt{d/k}`}</M> times the orthogonal projection onto a random <M>{String.raw`k`}</M>-dimensional subspace. A <M>{String.raw`k \times d`}</M> matrix of independent Gaussian entries scaled by <M>{String.raw`1/\sqrt{k}`}</M> does the same job; the paper's Section 3 notes that Indyk and Motwani used this version and that Achlioptas showed <M>{String.raw`\pm 1`}</M> entries give the same bound for <M>{String.raw`k`}</M>. <b>Intuition.</b> A random matrix is just a cheaper way to pick random directions, and the argument only needs that each pair sees a random direction.
      </p>
      <p>
        The bound is a worst-case promise, so it is generous. Slide <M>{String.raw`n`}</M> and <M>{String.raw`\varepsilon`}</M> below, then compare the bound for 100 points (dashed) with the distortion that random projections actually produce on 100 points in 400 dimensions (magenta).
      </p>
      <DimensionBound />
      <p>
        For <M>{String.raw`n = 100`}</M> and <M>{String.raw`\varepsilon = 0.2`}</M> the bound asks for 1,062 dimensions, but this cloud already reaches a worst error of 20 percent near <M>{String.raw`k = 370`}</M>, about three times fewer. The gap grows when you only need approximate neighbour rankings instead of every pair, and when your data lies near a lower-dimensional shape. Treat the formula as an upper bound for planning and measure on your own embeddings.
      </p>
      <Code lang="python" file="jl_test.py">{String.raw`
import numpy as np
from scipy.spatial.distance import pdist
from sklearn.random_projection import GaussianRandomProjection, johnson_lindenstrauss_min_dim

rng = np.random.default_rng(0)
n, d = 1000, 2000
X = rng.standard_normal((n, d))
d0 = pdist(X)                                    # (n*(n-1)/2,) original pair distances
print("X", X.shape, "pairs", d0.shape)

for kind in ("gaussian", "sign"):
    for k in (50, 200, 800):
        G = rng.standard_normal((k, d)) if kind == "gaussian" else rng.choice([-1.0, 1.0], size=(k, d))
        Y = X @ G.T / np.sqrt(k)                 # (n, k), note the 1/sqrt(k)
        r = pdist(Y) / d0                        # distance ratios
        out = np.mean(np.abs(r**2 - 1) > 0.1)    # squared-distance error beyond 10 percent
        print(f"{kind:8s} k={k:3d} Y{Y.shape} ratio min {r.min():.3f} max {r.max():.3f} mean {r.mean():.3f} outside 10%: {out:.3f}")

# The classic bug: forget the scale
Y_bad = X @ rng.standard_normal((200, d)).T
print("no scale: mean ratio", (pdist(Y_bad) / d0).mean().round(2), " sqrt(200) =", np.sqrt(200).round(2))

# The lemma's bound and sklearn's version of the same formula
for eps in (0.5, 0.2, 0.1):
    print("eps", eps, "n=1e6 needs k =", johnson_lindenstrauss_min_dim(1_000_000, eps=eps))
k_formula = int(4 * np.log(1e6) / (0.1**2 / 2 - 0.1**3 / 3))
print("by hand", k_formula, " sklearn", johnson_lindenstrauss_min_dim(1_000_000, eps=0.1))

# sklearn's projector stores G / sqrt(k) in components_
proj = GaussianRandomProjection(n_components=200, random_state=0).fit(X)
print("components_", proj.components_.shape, "entry std", proj.components_.std().round(4), "1/sqrt(200) =", (1 / np.sqrt(200)).round(4))
print("transform", proj.transform(X).shape)
`}</Code>
      <p>
        With 1,000 points and <M>{String.raw`d = 2000`}</M>, the Gaussian and sign matrices behave the same: the distance ratios span 0.56 to 1.47 at <M>{String.raw`k = 50`}</M>, 0.76 to 1.26 at <M>{String.raw`k = 200`}</M> and 0.88 to 1.12 at <M>{String.raw`k = 800`}</M>. The formula for the same <M>{String.raw`n`}</M> and <M>{String.raw`\varepsilon = 0.1`}</M> would ask for 5,920 dimensions, so the measured need is several times smaller. scikit-learn exposes the formula as <code>johnson_lindenstrauss_min_dim</code>; its source is exactly <code>4 * np.log(n) / (eps**2 / 2 - eps**3 / 3)</code> cast to an integer, and it returns 11,841 for <M>{String.raw`n = 10^{6}`}</M> and <M>{String.raw`\varepsilon = 0.1`}</M>, the number we computed by hand. <code>GaussianRandomProjection</code> stores <M>{String.raw`G/\sqrt{k}`}</M> as <code>components_</code>, so the scale is built in.
      </p>

      <H3>Random projection versus PCA</H3>
      <p>
        PCA also shrinks dimension, so why not use it? PCA (<Link to="/course/13-pca-and-low-rank#pca-is-the-svd-of-centered-data">lesson 13</Link>) looks at the data, finds the directions along which it varies most, and keeps those. A random projection never looks. Which is better depends on what you need to keep.
      </p>
      <h4>Two points by hand</h4>
      <p>
        Take the points <M>{String.raw`\mathbf{a} = (4,1)`}</M> and <M>{String.raw`\mathbf{b} = (-4,-1)`}</M> in the plane, so <M>{String.raw`\lVert\mathbf{a}-\mathbf{b}\rVert = \lVert(8,2)\rVert = 8.25`}</M>, and reduce to <M>{String.raw`k = 1`}</M>. The data lies along the direction <M>{String.raw`(0.970, 0.243)`}</M>. PCA picks exactly that direction, and <M>{String.raw`(8,2)`}</M> projects to length 8.25, a ratio of 1.00. A random unit direction, say <M>{String.raw`\mathbf{u} = (0.6,-0.8)`}</M>, gives <M>{String.raw`\mathbf{u}^\top(8,2) = 4.8 - 1.6 = 3.2`}</M>. Rescale by <M>{String.raw`\sqrt{d/k} = \sqrt{2}`}</M> to get 4.53, a ratio of 0.55. Another random direction could overshoot instead. In two dimensions with one output, a random direction is a poor guess. The lemma only promises that with enough rows (hundreds) and the right scale, the ratios cluster near 1 for every pair at once.
      </p>
      <p>
        <b>Result.</b> PCA is the best linear compression for the data it saw, in the sense of kept variance and reconstruction error (lesson 13). A random projection gives up that optimality in exchange for a promise that needs no assumptions about the data. <b>Intuition.</b> PCA bets that the data lies near a low-dimensional sheet and throws the rest away. Random projection bets on nothing, so it must keep a little of every direction, which costs more dimensions but cannot be fooled.
      </p>
      <Table label="Random projection versus PCA">
        <thead>
          <tr>
            <th></th>
            <th>Random projection</th>
            <th>PCA</th>
          </tr>
        </thead>
        <tbody>
          <tr><th scope="row">Needs training data</th><td>No, draw the matrix once</td><td>Yes, fit on a sample</td></tr>
          <tr><th scope="row">Cost to fit</th><td>None beyond random numbers</td><td>An SVD or eigendecomposition of the data</td></tr>
          <tr><th scope="row">Preserves</th><td>All pairwise distances, about</td><td>The directions of largest variance</td></tr>
          <tr><th scope="row">Guarantee</th><td>Johnson-Lindenstrauss for any data, once <M>{String.raw`k \sim \ln n/\varepsilon^{2}`}</M></td><td>Optimal kept variance for the fitted data, none for new data far from it</td></tr>
          <tr><th scope="row">New data later</th><td>Works as is, with the same matrix</td><td>Works if it looks like the training data</td></tr>
          <tr><th scope="row">Interpretable axes</th><td>No, every output mixes everything</td><td>Yes, ordered by variance</td></tr>
          <tr><th scope="row">Best use</th><td>Streaming or huge data, cheap first step, hashing</td><td>A few meaningful axes, best reconstruction, denoising</td></tr>
        </tbody>
      </Table>
      <p>
        Now see both on a cloud with a known structure: 80 points in 3D near a tilted plane, projected to 1 or 2 dimensions. The right-hand panel shows the random version scaled by <M>{String.raw`\sqrt{3/k}`}</M> as the lemma prescribes; the PCA panel is not rescaled because PCA is already a projection onto the best subspace. Cyan and magenta dots mark the two sides of the plane's main axis so you can follow points between panels.
      </p>
      <PcaVsRandom />
      <p>
        With the structured cloud and <M>{String.raw`k = 2`}</M>, PCA keeps nearly all of the variance and its distances are almost exact (ratios just under 1, since it only drops the thin noise direction). A random plane keeps noticeably less, and how much varies from draw to draw (use the Random draw slider). Tick "Round cloud": PCA now has nothing to find, its kept variance falls to about the level of a random choice, and its advantage disappears. The structure was PCA's whole edge.
      </p>
      <Code lang="python" file="random_vs_pca.py">{String.raw`
import numpy as np
from scipy.spatial.distance import pdist

rng = np.random.default_rng(0)
n, d, r, k = 500, 100, 5, 5
basis = np.linalg.qr(rng.standard_normal((d, r)))[0]               # (d, r) orthonormal
X = rng.standard_normal((n, r)) @ (3 * basis.T) + 0.3 * rng.standard_normal((n, d))   # near a 5-d sheet
Xc = X - X.mean(axis=0)
print("X", X.shape)

d0 = pdist(Xc)
def report(name, Y, scale=1.0):
    ratio = scale * pdist(Y) / d0
    print(f"{name:20s} Y{Y.shape}  distance ratio min {ratio.min():.3f} max {ratio.max():.3f}")

# PCA: top k right singular vectors, no rescale
U, S, Vt = np.linalg.svd(Xc, full_matrices=False)
Y_pca = Xc @ Vt[:k].T
print("variance kept by PCA:", ((S[:k]**2).sum() / (S**2).sum()).round(3))
report("PCA to k=5", Y_pca)

# Random: Gaussian G, scaled by 1/sqrt(k)
G = rng.standard_normal((k, d))
report("random to k=5", Xc @ G.T / np.sqrt(k))
Y40 = Xc @ rng.standard_normal((40, d)).T / np.sqrt(40)
report("random to k=40", Y40)

# Round data: no structure, PCA has nothing to find
Z = rng.standard_normal((n, d))
Zc = Z - Z.mean(axis=0)
U, S, Vt = np.linalg.svd(Zc, full_matrices=False)
print("round data, variance kept by PCA at k=5:", ((S[:5]**2).sum() / (S**2).sum()).round(3), " (5/100 = 0.05)")
`}</Code>
      <p>
        Here 500 points in 100 dimensions lie near a 5-dimensional sheet. PCA to <M>{String.raw`k = 5`}</M> keeps 84 percent of the variance with distance ratios from 0.15 to 0.99. A random matrix with the same <M>{String.raw`k = 5`}</M> is far worse, with ratios from 0.08 to 2.5, but at <M>{String.raw`k = 40`}</M> it already holds 0.53 to 1.32 with no look at the data. On round data in the last line, PCA keeps 9.8 percent in five directions against the 5 percent that five of the 100 axes would give; the excess over 5 percent is sampling noise in a finite sample, not structure.
      </p>
      <p>
        The two combine. A cheap random projection to a few hundred or thousand dimensions first, then an exact SVD in the smaller space, is the idea behind randomized SVD (<Link to="/advanced/randomized-svd#find-the-range-then-factor">lesson A4</Link>). Use PCA when you want a few axes you can name, or the best reconstruction. Use random projection when the data arrives in a stream, is too large to decompose, or when you have to start before you can fit anything.
      </p>

      <H3>Hashing for nearest neighbours</H3>
      <p>
        Even at 256 dimensions, comparing a query against 100,000 catalogue vectors is 25 million multiplications. Can we avoid looking at most of the catalogue? The idea of <Term id="locality-sensitive-hashing">locality-sensitive hashing</Term> (LSH) is to hash every vector into a bucket so that similar vectors land in the same bucket with high probability and dissimilar ones rarely do. A query is hashed and compared only with its bucket mates.
      </p>
      <h4>One random line by hand</h4>
      <p>
        <Term id="simhash">SimHash</Term> (random-hyperplane hashing, Charikar 2002) builds a hash from the sign of one dot product. Draw a random vector <M>{String.raw`\mathbf{r}`}</M> and store one bit per vector: 1 if <M>{String.raw`\mathbf{r}^\top\mathbf{x} \ge 0`}</M>, else 0. In the plane, <M>{String.raw`\mathbf{r}`}</M> is the normal of a line through the origin, and the bit says which side of the line <M>{String.raw`\mathbf{x}`}</M> is on. Take <M>{String.raw`\mathbf{x} = (1,0)`}</M> and <M>{String.raw`\mathbf{z} = (1,1)/\sqrt{2}`}</M>, 45 degrees apart. Check four random normals. <M>{String.raw`\mathbf{r} = (1,0)`}</M> gives <M>{String.raw`\mathbf{r}^\top\mathbf{x} = 1`}</M> and <M>{String.raw`\mathbf{r}^\top\mathbf{z} = 0.71`}</M>: both positive, same bit. <M>{String.raw`\mathbf{r} = (-1,0)`}</M>: both negative, same bit. <M>{String.raw`\mathbf{r} = (-1, 2)`}</M> gives <M>{String.raw`-1`}</M> for <M>{String.raw`\mathbf{x}`}</M> and <M>{String.raw`(-1+2)/\sqrt{2} = +0.71`}</M> for <M>{String.raw`\mathbf{z}`}</M>: different bits. <M>{String.raw`\mathbf{r} = (1,-2)`}</M>: <M>{String.raw`+1`}</M> against <M>{String.raw`-0.71`}</M>, different bits again.
      </p>
      <p>
        Two of four, but four hand-picked normals are a poor sample. Which normals separate <M>{String.raw`\mathbf{x}`}</M> from <M>{String.raw`\mathbf{z}`}</M>? The normal at angle <M>{String.raw`\varphi`}</M> gives <M>{String.raw`\mathbf{x}`}</M> a positive sign for <M>{String.raw`\varphi`}</M> between <M>{String.raw`-90^\circ`}</M> and <M>{String.raw`90^\circ`}</M>, and <M>{String.raw`\mathbf{z}`}</M> a positive sign between <M>{String.raw`-45^\circ`}</M> and <M>{String.raw`135^\circ`}</M>. The signs differ only for normals in <M>{String.raw`(-90^\circ,-45^\circ)`}</M> and in <M>{String.raw`(90^\circ,135^\circ)`}</M>: two wedges of 45 degrees out of 360, a fraction of <M>{String.raw`90/360 = 1/4`}</M>. And <M>{String.raw`\theta/\pi = 45/180 = 1/4`}</M>.
      </p>
      <Math>{String.raw`\Pr\left[\operatorname{sign}(\mathbf{r}^\top \mathbf{x}) \ne \operatorname{sign}(\mathbf{r}^\top \mathbf{z})\right] = \frac{\theta(\mathbf{x}, \mathbf{z})}{\pi}`}</Math>
      <p>
        <b>Result.</b> The same formula holds in any dimension, because two vectors span a plane and a random hyperplane meets that plane in a uniformly random line. <b>Intuition.</b> A close pair is separated by few random lines, a far pair by many, so the fraction of differing bits among <M>{String.raw`m`}</M> bits estimates <M>{String.raw`\theta/\pi`}</M>, hence the angle and the cosine. Move the angle and the bit count below.
      </p>
      <Hyperplanes />
      <p>
        With 8 lines the estimate jumps around; with 200 it settles near <M>{String.raw`\theta/\pi`}</M>. The error of a fraction estimated from <M>{String.raw`m`}</M> coin flips shrinks like <M>{String.raw`1/\sqrt{m}`}</M>, the same scaling as before. A signature of 64 to 256 bits is stored as 8 to 32 bytes, and two signatures are compared with one XOR and a popcount (a count of set bits). The <Term id="hamming-distance">Hamming distance</Term>, the number of differing bits, is the cheap distance this gives.
      </p>
      <Code lang="python" file="simhash.py">{String.raw`
import numpy as np

rng = np.random.default_rng(0)
n, d, nq = 20000, 128, 200

# A database with some structure: 400 topics, items are noisy copies of a topic direction
topics = rng.standard_normal((400, d))
X = topics[rng.integers(0, 400, n)] + 0.9 * rng.standard_normal((n, d))
X /= np.linalg.norm(X, axis=1, keepdims=True)
# Queries: perturbed copies of database items, so real neighbours exist
src = rng.choice(n, nq, replace=False)
Q = X[src] + 0.6 * rng.standard_normal((nq, d)) / np.sqrt(d)
Q /= np.linalg.norm(Q, axis=1, keepdims=True)
print("X", X.shape, "Q", Q.shape)

true_top = np.argsort(-(Q @ X.T), axis=1)[:, :10]          # exact cosine search, (nq, 10)

def signatures(A, R):
    return (A @ R.T) > 0                                   # (rows, bits) booleans

def hamming(SQ, SX):
    bits = SQ.shape[1]
    agree = (2.0 * SQ - 1) @ (2.0 * SX - 1).T              # +1 per equal bit, -1 per different bit
    return (bits - agree) / 2                              # (nq, n) Hamming distances

def recall(order):
    return np.mean([len(set(a[:10]) & set(t)) / 10 for a, t in zip(order, true_top)])

for bits in (64, 256):
    R = rng.standard_normal((bits, d))
    SX, SQ = signatures(X, R), signatures(Q, R)
    print(f"{bits:3d} bits: packed signatures {np.packbits(SX, axis=1).shape} (bytes per item {bits // 8})")
    ham = hamming(SQ, SX)
    order = np.argsort(ham, axis=1)[:, :100]               # shortlist of 100 by Hamming distance
    top10 = order[:, :10]
    # re-rank the shortlist with exact cosine
    exact = np.take_along_axis(Q @ X.T, order, axis=1)
    rerank = np.take_along_axis(order, np.argsort(-exact, axis=1), axis=1)
    i, j = rng.integers(0, n, 5000), rng.integers(0, n, 5000)
    est = np.pi * (SX[i] != SX[j]).mean(axis=1)
    true = np.arccos(np.clip((X[i] * X[j]).sum(axis=1), -1, 1))
    print(f"        mean angle error {np.degrees(np.abs(est - true).mean()):.1f} deg (mean true angle {np.degrees(true.mean()):.0f} deg)")
    print(f"        recall@10 Hamming only {recall(top10):.3f}, Hamming shortlist 100 then exact re-rank {recall(rerank):.3f}")

# Ties with the narrow-cone trap from lesson 06: add a big shared offset, then compare
off = rng.standard_normal(d); off /= np.linalg.norm(off)
Xc = X + 3.0 * off; Xc /= np.linalg.norm(Xc, axis=1, keepdims=True)
S = signatures(Xc, rng.standard_normal((64, d)))
print("with a shared offset: mean cosine", (Xc[:500] @ Xc[:500].T).mean().round(2), " fraction of bits equal to the majority:", np.maximum(S.mean(axis=0), 1 - S.mean(axis=0)).mean().round(2))
`}</Code>
      <p>
        On 20,000 vectors in 128 dimensions, 64 bits estimate the angle to within 8.9 degrees on average and 256 bits to within 4.5, roughly the halving that a four times larger <M>{String.raw`m`}</M> predicts. The recall at 10 of Hamming search alone is only 0.25 and 0.52, so SimHash is a coarse filter, not an answer. The usual pattern is to take a shortlist of 100 by Hamming distance and re-rank it with the exact cosine, which brings recall at 10 to 0.58 with 64 bits and 0.99 with 256 bits, while computing exact distances for only 100 of the 20,000 vectors.
      </p>
      <GoesWrong
        title="Hashing embeddings that all point the same way"
        symptom="Almost all signatures look alike, Hamming distances are small for every pair, and the shortlist has no relation to the true neighbours."
        cause={<>The embeddings share a large common component, the narrow cone of <Link to="/course/06-dot-products-and-projection#cosine-similarity-and-its-traps">lesson 06</Link>. Every random line puts almost all vectors on the same side, so the bits carry little information. The last line of the code above shows it: with a shared offset the mean cosine is 0.9 and on average 90 percent of the vectors agree on each bit, instead of about 50.</>}
        fix="Subtract the mean embedding (and, if needed, remove a few top directions) before hashing, as in lesson 06, and store the mean with the index. Then check the bit balance: each bit should be 1 for about half the items."
      />
      <InTheWild title="Near-duplicate web pages at crawl scale" field="Search">
        <p>
          Manku, Jain and Das Sarma (WWW 2007) applied Charikar's fingerprinting technique, the idea behind SimHash, to a repository of 8 billion web pages. They found that 64-bit fingerprints with a Hamming distance threshold of 3 bits worked well to flag near-duplicate pages, and gave an algorithm to find all stored fingerprints within a few bits of a query. Modern vector databases mostly use graph or product-quantization indexes, but random-hyperplane hashing is still the simplest scheme with a clean collision guarantee.
        </p>
      </InTheWild>
      <InTheWild title="Random projection transformers in scikit-learn" field="Machine learning">
        <p>
          scikit-learn's <code>GaussianRandomProjection</code> and <code>SparseRandomProjection</code> reduce features before a model or an index. With <code>n_components="auto"</code> they pick <M>{String.raw`k`}</M> from the Johnson-Lindenstrauss formula using <code>eps</code> (default 0.1), and the docs warn that the bound can be very conservative. The sparse version fills most entries with zero, by default keeping a fraction <M>{String.raw`1/\sqrt{d}`}</M> of them following Ping Li et al.; Achlioptas's original sparse matrix used density 1/3. Sparse entries make the projection of high-dimensional sparse inputs, such as text features, much cheaper.
        </p>
      </InTheWild>

      <ReadingPaper
        paper="Dasgupta and Gupta, An elementary proof of a theorem of Johnson and Lindenstrauss (Random Structures and Algorithms 22(1), 2003)"
        href="https://doi.org/10.1002/rsa.10073"
        read={[
          'Section 1, Introduction (page 1): the list of uses (nearest neighbours, learning mixtures of Gaussians, databases) and the history of simpler proofs.',
          'Section 2, Theorem 2.1 and condition (2.1): the statement of this lesson, including the remark that the map can be found in randomized polynomial time.',
          'The three paragraphs after the theorem: the plan of the proof (the squared length of a projected unit vector concentrates, then a union bound) and the trick of projecting a random unit vector onto the first k coordinates.',
          'Lemma 2.2, parts (a) and (b), and the proof of Theorem 2.1 on page 62: where the failure probability 2/n² per pair and the union bound 1 − 1/n appear.',
          'Section 3, Discussion: how the Gaussian matrix of Indyk and Motwani and the plus-or-minus-one matrix of Achlioptas relate to this proof.',
        ]}
        skip={[
          'The proofs of Lemma 2.2(a) and (b), including equation (2.2): a moment-generating-function (Chernoff-style) bound with calculus. Skim the shape of the argument; the lesson used only its conclusion.',
          'The reference list: useful for history, not for a first pass.',
        ]}
        notation={[
          row(<M>{String.raw`V,\ n`}</M>, <M>{String.raw`n`}</M>, 'the set of points and their count'),
          row(<M>{String.raw`\mathbf{u},\mathbf{v}\in V`}</M>, <M>{String.raw`\mathbf{x},\mathbf{z}`}</M>, 'two of the points'),
          row(<M>{String.raw`f(\mathbf{v})`}</M>, <M>{String.raw`\tfrac{1}{\sqrt{k}}G\mathbf{x}`}</M>, 'the map; the paper projects onto a random k-dimensional subspace and rescales by the square root of d over k, the lesson uses a Gaussian matrix'),
          row(<M>{String.raw`\varepsilon`}</M>, <M>{String.raw`\varepsilon`}</M>, 'allowed distortion of squared distance'),
          row(<M>{String.raw`X_1,\dots,X_d \sim N(0,1)`}</M>, 'entries of a row of G', 'independent Gaussians; dividing by their norm gives a uniformly random unit vector'),
          row(<M>{String.raw`L = \lVert Z\rVert^{2},\ \mu = k/d`}</M>, 'squared projected length of a unit vector', 'the quantity Lemma 2.2 controls, and its mean'),
          row(<M>{String.raw`\beta`}</M>, <M>{String.raw`1\mp\varepsilon`}</M>, 'the factor by which L is allowed to fall below or exceed its mean'),
        ]}
        keyFigure={
          <p>
            The paper has no figures. The one thing to find is Theorem 2.1 with equation (2.1), and then the computation on page 62 that turns Lemma 2.2 into "at most 1/n² per side". Watch for <M>{String.raw`\ln n`}</M> in the condition: it is the price of the union bound over pairs, and it is the only place the number of points appears.
          </p>
        }
        claims={[
          ['Every set of n points can be mapped into k dimensions with all squared distances within 1 ± ε once k ≥ 4(ε²/2 − ε³/3)⁻¹ ln n, with a short proof.', 'Lemma 2.2 (the projected squared length of a unit vector is concentrated, proved with a Chernoff-style bound) plus a union bound over all pairs, Section 2. A proof, not an experiment.'],
          ['The constant is as good as or better than earlier proofs.', 'The text compares with Frankl and Maehara (larger constant) and says Indyk and Motwani and Achlioptas obtain essentially the same bounds, Sections 2 and 3.'],
          ['The map can be found in randomized polynomial time.', 'One draw succeeds with probability at least 1/n, so repeating O(n) times gives a constant success probability, proof of Theorem 2.1.'],
          ['A Gaussian matrix, and also a plus-or-minus-one matrix, can replace the random subspace.', 'Discussed in Section 3 with references to Indyk and Motwani and to Achlioptas; this paper does not re-prove them.'],
        ]}
      />

      <FurtherReading
        items={[
          { title: 'Similarity estimation techniques from rounding algorithms (Charikar, STOC 2002)', href: 'https://doi.org/10.1145/509907.509965', why: 'The source of random-hyperplane hashing for cosine similarity; the collision probability 1 minus the angle over pi is the idea of the last section.' },
          { title: 'Detecting near-duplicates for web crawling (Manku, Jain and Das Sarma, WWW 2007)', href: 'https://archives.iw3c2.org/www2007/paper215.php.html', why: 'Shows what 64-bit signatures and Hamming search do at 8 billion pages, and how to search by bit distance quickly.' },
          { title: 'Random projection, scikit-learn user guide', href: 'https://scikit-learn.org/stable/modules/random_projection.html', why: 'The Johnson-Lindenstrauss bound and the Gaussian and sparse projectors, with a worked embedding example in a few screens.' },
        ]}
      />

      <Note label="Practical takeaway">
        <p>
          To shrink or index embeddings without fitting anything, draw one Gaussian matrix, scale it by <M>{String.raw`1/\sqrt{k}`}</M>, store it with the index, and use it for both build and query. Start at <M>{String.raw`k`}</M> between 128 and 512, measure the worst and mean distance ratio and the recall at 10 on your own data, and grow <M>{String.raw`k`}</M> only if that fails; the lemma's number (thousands) is a ceiling, not a default. Pick PCA when the data has structure you want to keep or name, random projection when you cannot fit first, and SimHash with a 100-item exact re-rank when you need hash-table speed, after centering the embeddings.
        </p>
      </Note>

      <Checks>
        <Check q="You project 100,000 SKU embeddings from 768 to 256 dimensions with a Gaussian matrix. Why must the query embedding use the same matrix, and what scale factor keeps lengths unchanged on average?">
          <p>Output coordinate <M>{String.raw`i`}</M> means "the dot product with row <M>{String.raw`i`}</M> of <M>{String.raw`G`}</M>". A different matrix has different rows, so coordinate <M>{String.raw`i`}</M> of the query would measure a different direction than coordinate <M>{String.raw`i`}</M> of the stored vectors, and distances between a query and a catalogue vector would be meaningless even when they are the same product. The scale is <M>{String.raw`1/\sqrt{k} = 1/\sqrt{256} = 1/16`}</M> for unit-variance entries: each squared output has mean <M>{String.raw`\lVert\mathbf{x}\rVert^{2}`}</M>, the squared length adds 256 of them, and dividing by 16 turns that sum into an average. Without it lengths come out 16 times too large.</p>
        </Check>
        <Check q="The lemma needs more dimensions when ε is halved. By what factor, and why is the original dimension absent from the bound?">
          <p>About 4, since <M>{String.raw`k \propto 1/\varepsilon^{2}`}</M>; precisely, for <M>{String.raw`n = 10^{6}`}</M> it goes from 11,841 at <M>{String.raw`\varepsilon = 0.1`}</M> to about 45,700 at 0.05, a factor of 3.9. The original dimension <M>{String.raw`d`}</M> is absent because the argument works pair by pair on a single difference vector: the chance that its projected squared length misses the mean by <M>{String.raw`\varepsilon`}</M> depends on <M>{String.raw`k`}</M> and <M>{String.raw`\varepsilon`}</M> (an average of <M>{String.raw`k`}</M> independent terms), not on how many coordinates the vector has. Only the number of pairs, through <M>{String.raw`\ln n`}</M>, matters afterwards.</p>
        </Check>
        <Check q="Two SimHash signatures of 128 bits differ in 32 positions. What angle and cosine do you estimate, and why would PCA be a poor replacement for this use?">
          <p>The fraction of differing bits is <M>{String.raw`32/128 = 0.25`}</M>, which estimates <M>{String.raw`\theta/\pi`}</M>, so <M>{String.raw`\theta \approx 0.25\pi = 45^\circ`}</M> and the cosine is <M>{String.raw`\cos 45^\circ \approx 0.71`}</M>. The standard error of a fraction from 128 independent bits is about <M>{String.raw`\sqrt{0.25 \times 0.75/128} = 0.038`}</M>, which is about 7 degrees. PCA gives a handful of ordered real-valued axes fitted to one dataset, not many independent random directions, so there is no collision probability tied to the angle, no bit signature, and no guarantee for items added later; its few fixed directions would also leave many close pairs unseparated.</p>
        </Check>
      </Checks>
    </div>
  )
}
