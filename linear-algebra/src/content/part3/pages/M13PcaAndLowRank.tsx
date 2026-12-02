import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoDeeper, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term } from '../../../components'
import { PcaCloud } from '../widgets/m13/PcaCloud'
import { ScreeRank } from '../widgets/m13/ScreeRank'
import { WrongAxis } from '../widgets/m13/WrongAxis'
import { LoraFig } from '../widgets/m13/figures'
import '../styles/m13.css'

export default function M13PcaAndLowRank() {
  return (
    <div className="m13">
      <Refresher>
        <ul>
          <li>
            From <Link to="/course/11-symmetric-matrices#covariance-matrices-and-their-square-roots">lesson 11</Link>: the covariance matrix <M>{String.raw`C`}</M> is symmetric, its top eigenvector is the long axis of the data ellipse, and its eigenvalue is the variance along that axis.
          </li>
          <li>
            From <Link to="/course/12a-svd#every-matrix-is-rotate-stretch-rotate">lesson 12A</Link>: <M>{String.raw`A = U\Sigma V^\top`}</M>, and the right singular vectors of <M>{String.raw`X`}</M> are the eigenvectors of <M>{String.raw`X^\top X`}</M>.
          </li>
          <li>
            From <Link to="/course/12b-using-the-svd#low-rank-the-eckart-young-theorem">lesson 12B</Link>: the first <M>{String.raw`k`}</M> rank-1 pieces are the best rank-<M>{String.raw`k`}</M> approximation (Eckart-Young), and the squared error is the sum of the dropped squared singular values.
          </li>
        </ul>
      </Refresher>

      <p>
        A fall detector runs a pose model on every frame and gets a few dozen numbers per person. A shelf model gives each crop an embedding with hundreds of numbers. Most of those numbers move together: the head, the hips and the feet of a standing person all follow one body axis, and two similar products have almost the same embedding. So the data may live near a flat sheet with far fewer dimensions than the ones you store. How do you find that sheet, and how do you decide how many dimensions it needs? This lesson answers with one tool, <Term id="principal-component-analysis">principal component analysis</Term>, which turns out to be the SVD of the centered data, and then follows the same low-rank idea from face images to the adapters that fine-tune large language models.
      </p>

      <H3>The direction of most variance</H3>
      <p>
        Picture a tilted oval cloud of points whose average sits at the origin. Lay a line through the origin and drop every point straight onto it. Each point leaves a shadow, and the shadows have a spread. Turn the line and the spread changes: it is small when the line points across the cloud and large when it points along it. We want the line with the biggest spread, because it keeps the most of what makes the points different from one another.
      </p>
      <Note kind="key" label="Quick refresher: variance and covariance">
        <p>The variance of numbers <M>{String.raw`t_1,\dots,t_n`}</M> with mean zero is the average squared value, <M>{String.raw`\tfrac{1}{n-1}\sum_i t_i^2`}</M>. We divide by <M>{String.raw`n-1`}</M> instead of <M>{String.raw`n`}</M>, as <code>np.cov</code> and scikit-learn do; for large <M>{String.raw`n`}</M> it makes no difference. The covariance of two features is the average of the products of their deviations from the mean. The covariance matrix <M>{String.raw`C`}</M> collects all of them: variances on the diagonal, covariances off it. For centered data stored as the rows of <M>{String.raw`X`}</M> (shape <M>{String.raw`n \times d`}</M>), <M>{String.raw`C = X^\top X/(n-1)`}</M>.</p>
      </Note>
      <h4>By hand: four points</h4>
      <p>
        Take four centered points <M>{String.raw`(2,2),\ (-2,-2),\ (1,-1),\ (-1,1)`}</M>. Their coordinates add to zero in each column, so the mean is the origin. Project onto the x axis, the shadows are <M>{String.raw`2,-2,1,-1`}</M>, with variance <M>{String.raw`(4+4+1+1)/3 = 3.33`}</M>. Now project onto the diagonal direction <M>{String.raw`(1,1)/\sqrt{2}`}</M>. The first point casts a shadow of <M>{String.raw`4/\sqrt{2} = 2.83`}</M>, the second <M>{String.raw`-2.83`}</M>, and the last two land exactly at 0. The variance is <M>{String.raw`(8+8)/3 = 5.33`}</M>, much bigger. On the other diagonal <M>{String.raw`(1,-1)/\sqrt{2}`}</M> the shadows are <M>{String.raw`0,0,1.41,-1.41`}</M> and the variance is <M>{String.raw`4/3 = 1.33`}</M>. The covariance matrix is
      </p>
      <Math>{String.raw`C = \frac{1}{3}\begin{bmatrix} 10 & 6 \\ 6 & 10 \end{bmatrix}, \qquad \lambda_1 = \tfrac{16}{3} = 5.33 \text{ along } \tfrac{1}{\sqrt2}\begin{bmatrix}1\\1\end{bmatrix}, \quad \lambda_2 = \tfrac{4}{3} = 1.33 \text{ along } \tfrac{1}{\sqrt2}\begin{bmatrix}1\\-1\end{bmatrix}`}</Math>
      <p>
        The best line has variance 5.33, which is exactly the top eigenvalue, and the worst line, 90 degrees away, has the other eigenvalue. Notice too that <M>{String.raw`5.33 + 1.33 = 6.67`}</M>, the same total as <M>{String.raw`3.33 + 3.33`}</M> from the x and y axes: the total variance does not depend on which perpendicular pair of lines you use.
      </p>
      <Note kind="question" label="Predict first">
        <p>You will spin a line through a tilted cloud with long spread 2 and short spread 0.7. At which angle will the shadow variance peak, and what will its value be? What will it be 90 degrees away?</p>
      </Note>
      <PcaCloud />
      <p>
        Play the widget, or drag the angle slider. The variance curve underneath has one peak and one valley, 90 degrees apart, and the peak sits at the dashed magenta line, the long axis of the cloud. Switch on "Snap to the best line" and the readout reports the top eigenvalue <M>{String.raw`\lambda_1`}</M>. Change the tilt and the whole picture rotates with it; make the short spread equal to the long one and the curve goes flat, because a round cloud has no preferred direction.
      </p>
      <p>
        There is a second view of the same answer. For each point, its squared length equals its squared shadow plus its squared distance to the line (Pythagoras). The sum of squared lengths is fixed, so a line that maximizes the shadow spread also minimizes the leftover distance. In the readout, "shadow + leftover" stays constant while you turn the line. The best line is therefore also the best 1D approximation of the cloud.
      </p>
      <h4>Derivation: maximum variance is the top eigenvector</h4>
      <Math>{String.raw`t_i = \mathbf{u}^\top \mathbf{x}_i, \qquad \operatorname{var}(t) = \frac{1}{n-1}\sum_i \mathbf{u}^\top\mathbf{x}_i\mathbf{x}_i^\top\mathbf{u} = \mathbf{u}^\top C\,\mathbf{u}`}</Math>
      <p>Step 1: the shadow of <M>{String.raw`\mathbf{x}_i`}</M> on a unit vector <M>{String.raw`\mathbf{u}`}</M> is <M>{String.raw`t_i = \mathbf{u}^\top\mathbf{x}_i`}</M>, and the shadows have mean zero because the data does. Step 2: their variance is the average of <M>{String.raw`t_i^2 = \mathbf{u}^\top\mathbf{x}_i\mathbf{x}_i^\top\mathbf{u}`}</M>, and pulling <M>{String.raw`\mathbf{u}`}</M> out of the sum leaves <M>{String.raw`\mathbf{u}^\top C\mathbf{u}`}</M>.</p>
      <Math>{String.raw`C = Q\Lambda Q^\top,\ \ \mathbf{y} = Q^\top\mathbf{u}\ \Rightarrow\ \mathbf{u}^\top C\,\mathbf{u} = \sum_j \lambda_j\, y_j^2, \qquad \sum_j y_j^2 = 1`}</Math>
      <p>Step 3: write <M>{String.raw`C`}</M> with the spectral theorem from <Link to="/course/11-symmetric-matrices">lesson 11</Link>. Rotating <M>{String.raw`\mathbf{u}`}</M> into the eigenvector basis gives <M>{String.raw`\mathbf{y}`}</M>, which is still a unit vector. Step 4: the variance is a weighted average of the eigenvalues with weights <M>{String.raw`y_j^2`}</M> that add to 1, so it cannot exceed the largest eigenvalue, and it equals <M>{String.raw`\lambda_1`}</M> only when all the weight sits on the first eigenvector.</p>
      <Math>{String.raw`\max_{\lVert\mathbf{u}\rVert = 1} \mathbf{u}^\top C \mathbf{u} = \lambda_1, \quad \text{reached at } \mathbf{u} = \mathbf{q}_1`}</Math>
      <p>
        The insight: "most spread" has become an eigenvector problem. The next best direction, with the constraint of being perpendicular to the first, is <M>{String.raw`\mathbf{q}_2`}</M>, then <M>{String.raw`\mathbf{q}_3`}</M>, and so on. These are the <Term id="principal-component">principal components</Term>, and the eigenvalue <M>{String.raw`\lambda_i`}</M> is the variance along component <M>{String.raw`i`}</M>.
      </p>
      <p>
        Check it numerically. The code below builds 300 points, sweeps the line angle from 0 to 179 degrees, and compares the best angle with the top eigenvector of <code>np.cov</code>. Note the shapes: each column of <code>U</code> is one unit vector, so <code>Xc @ U</code> holds the shadows of all 300 points on all 180 lines at once. (<code>np.cov</code> expects variables in rows, hence the transpose.)
      </p>
      <Code lang="python" file="spin_line.py">{String.raw`
import numpy as np

rng = np.random.default_rng(0)
# 300 points: spread 3 along one axis, 1 along the other, tilted by 30 degrees
t = np.deg2rad(30)
R = np.array([[np.cos(t), -np.sin(t)], [np.sin(t), np.cos(t)]])
X = (rng.standard_normal((300, 2)) * [3.0, 1.0]) @ R.T      # shape (300, 2): one sample per row
Xc = X - X.mean(axis=0)                                      # center first
print("Xc shape:", Xc.shape)

angles = np.deg2rad(np.arange(0, 180))                       # (180,)
U = np.stack([np.cos(angles), np.sin(angles)])               # (2, 180): one unit vector per column
shadows = Xc @ U                                             # (300, 180): shadow lengths on every line
var = shadows.var(axis=0, ddof=1)                            # (180,): variance of the shadows per angle
best = np.argmax(var)
print("best line angle (deg):", best, " variance:", round(var[best], 3))

C = np.cov(Xc.T)                                             # (2, 2) covariance
w, V = np.linalg.eigh(C)                                     # ascending eigenvalues
top = V[:, -1]
ang = np.degrees(np.arctan2(top[1], top[0])) % 180
print("top eigenvector angle (deg):", round(ang, 1), " lambda_1:", round(w[-1], 3))
print("variance at 90 deg to the best line:", round(var[(best + 90) % 180], 3), " lambda_2:", round(w[0], 3))
`}</Code>
      <h4>Running example: the body axis in fall detection</h4>
      <p>
        Treat one person's keypoints in one frame as a 2D cloud. Take seven points of a standing person: head <M>{String.raw`(0,10)`}</M>, shoulders <M>{String.raw`(\pm1.5, 8)`}</M>, hips <M>{String.raw`(\pm1, 4)`}</M>, feet <M>{String.raw`(\pm1, 0)`}</M>. Their covariance has <M>{String.raw`\lambda_1 = 15.8`}</M> and <M>{String.raw`\lambda_2 = 1.4`}</M>, so the first component carries 92 percent of the variance, and it points straight up (90 degrees). Now lay the same person down: the numbers 15.8 and 1.4 do not change, since rotating a cloud cannot change its variances, but the first component now points at 0 degrees. The explained fraction tells you how stretched the pose is, and the angle of the first component tells you which way the body lies. A sudden swing of that angle from vertical to horizontal over a few frames is one cheap feature to hand to a temporal classifier. It is a feature, not a fall detector: a person bending to tie a shoe makes a swing too.
      </p>
      <GoDeeper to="/advanced/randomized-svd#find-the-range-then-factor">The advanced lesson on randomized SVD (A4) shows how to get the top components of a matrix too big for a full SVD by finding its range with random probes first.</GoDeeper>

      <H3>PCA is the SVD of centered data</H3>
      <p>
        You now know what PCA computes. How do you compute it for 1000 features and a million rows, and what does it have to do with the SVD of lesson 12? Set up the data as a matrix <M>{String.raw`X`}</M> of shape <M>{String.raw`n \times d`}</M> with one sample per row and the mean of every column subtracted. NumPy and scikit-learn use this layout; many textbooks put samples in columns, which swaps the roles of <M>{String.raw`U`}</M> and <M>{String.raw`V`}</M>.
      </p>
      <h4>By hand: the same four points</h4>
      <p>
        Stack the four points as rows. Then <M>{String.raw`X^\top X`}</M> is the covariance matrix times <M>{String.raw`n-1 = 3`}</M>, which is <M>{String.raw`\begin{bmatrix}10&6\\6&10\end{bmatrix}`}</M>. Its eigenvalues are 16 and 4, so the singular values of <M>{String.raw`X`}</M> are <M>{String.raw`\sigma_1 = 4`}</M> and <M>{String.raw`\sigma_2 = 2`}</M>, and its right singular vectors are <M>{String.raw`\mathbf{v}_1 = (1,1)/\sqrt2`}</M> and <M>{String.raw`\mathbf{v}_2 = (1,-1)/\sqrt2`}</M>. The variances are <M>{String.raw`\sigma_i^2/(n-1) = 16/3,\ 4/3`}</M>, the same 5.33 and 1.33 as before. The coordinates of each point along the new axes, its <Term id="pca-scores">scores</Term>, are the rows of <M>{String.raw`XV`}</M>:
      </p>
      <Math>{String.raw`XV = \begin{bmatrix} 2&2\\-2&-2\\1&-1\\-1&1 \end{bmatrix}\frac{1}{\sqrt2}\begin{bmatrix}1&1\\1&-1\end{bmatrix} = \begin{bmatrix} 2.83 & 0\\ -2.83 & 0\\ 0 & 1.41\\ 0 & -1.41 \end{bmatrix}`}</Math>
      <p>
        The first column is 4 times the unit vector <M>{String.raw`(0.71, -0.71, 0, 0)`}</M> and the second is 2 times <M>{String.raw`(0, 0, 0.71, -0.71)`}</M>. Those unit vectors are the first two columns of <M>{String.raw`U`}</M>, and the factors 4 and 2 are <M>{String.raw`\sigma_1,\sigma_2`}</M>. So the scores are <M>{String.raw`U\Sigma`}</M>.
      </p>
      <Note kind="question" label="Predict first">
        <p>If <M>{String.raw`X = U\Sigma V^\top`}</M>, what does <M>{String.raw`X^\top X`}</M> equal in terms of <M>{String.raw`U`}</M>, <M>{String.raw`\Sigma`}</M> and <M>{String.raw`V`}</M>? Which factor drops out, and why?</p>
      </Note>
      <h4>Derivation: PCA from the SVD in one line</h4>
      <Math>{String.raw`X^\top X = (U\Sigma V^\top)^\top (U\Sigma V^\top) = V\Sigma U^\top U\,\Sigma V^\top = V\Sigma^2 V^\top`}</Math>
      <p>Step 1: transpose a product by reversing the order, so <M>{String.raw`(U\Sigma V^\top)^\top = V\Sigma U^\top`}</M>. Step 2: <M>{String.raw`U^\top U = I`}</M> because the columns of <M>{String.raw`U`}</M> are orthonormal, so the <M>{String.raw`U`}</M> factors cancel and only <M>{String.raw`V\Sigma^2V^\top`}</M> remains.</p>
      <Math>{String.raw`C = \frac{X^\top X}{n-1} = V\,\frac{\Sigma^2}{n-1}\,V^\top, \qquad \lambda_i = \frac{\sigma_i^2}{n-1}, \qquad \text{scores } XV = U\Sigma`}</Math>
      <p>Step 3: divide by <M>{String.raw`n-1`}</M>. This is the spectral decomposition of <M>{String.raw`C`}</M>, with eigenvectors in the columns of <M>{String.raw`V`}</M> and eigenvalues <M>{String.raw`\sigma_i^2/(n-1)`}</M>. Step 4: multiplying <M>{String.raw`X = U\Sigma V^\top`}</M> on the right by <M>{String.raw`V`}</M> gives the scores. The insight: the principal axes are the right singular vectors of the centered data matrix, and you never need to build <M>{String.raw`C`}</M>.</p>
      <p>
        Keeping the first <M>{String.raw`k`}</M> columns of the scores and projecting back is exactly the rank-<M>{String.raw`k`}</M> approximation of <Link to="/course/12b-using-the-svd#low-rank-the-eckart-young-theorem">lesson 12B</Link>. It also explains why the SVD route is preferred. Building <M>{String.raw`X^\top X`}</M> squares the singular values, so it squares the condition number: if the largest and smallest singular values differ by a factor of 10<sup>8</sup>, the matrix you diagonalize has entries that differ by 10<sup>16</sup>, which is the limit of float64 precision. The SVD of <M>{String.raw`X`}</M> itself keeps the factor at 10<sup>8</sup>. And when <M>{String.raw`d`}</M> is large, <M>{String.raw`C`}</M> has <M>{String.raw`d^2`}</M> entries, while the thin SVD of <M>{String.raw`X`}</M> only ever stores <M>{String.raw`n \times d`}</M>.
      </p>
      <Code lang="python" file="pca_three_routes.py">{String.raw`
import numpy as np
from sklearn.decomposition import PCA

rng = np.random.default_rng(1)
n, d = 200, 5
X = rng.standard_normal((n, d)) @ rng.standard_normal((d, d)) + 10.0   # (200, 5), mean far from 0
Xc = X - X.mean(axis=0)

# Route 1: eigendecomposition of the covariance matrix
w, V = np.linalg.eigh(np.cov(X.T))
w, V = w[::-1], V[:, ::-1]                                   # eigh is ascending: flip to descending

# Route 2: SVD of the centered data (no covariance matrix formed)
U, S, Vt = np.linalg.svd(Xc, full_matrices=False)            # U (200, 5), S (5,), Vt (5, 5)

# Route 3: scikit-learn
pca = PCA(n_components=d, svd_solver="full").fit(X)           # it centers X for us (does not scale)

print("shapes:", U.shape, S.shape, Vt.shape, pca.components_.shape)
print("variances, eigh:   ", np.round(w, 4))
print("variances, S^2/(n-1):", np.round(S**2 / (n - 1), 4))
print("variances, sklearn:", np.round(pca.explained_variance_, 4))
# axes agree up to sign: |cosine| between corresponding axes should be 1
print("|cos| eigh vs svd:    ", np.round(np.abs(np.sum(V.T * Vt, axis=1)), 6))
print("|cos| sklearn vs svd: ", np.round(np.abs(np.sum(pca.components_ * Vt, axis=1)), 6))
# scores: sklearn transform equals U * S (up to the sign of each column)
scores = pca.transform(X)
print("scores vs U*S max diff:", np.abs(np.abs(scores) - np.abs(U * S)).max().round(10))
print("mean_ equals column mean:", np.allclose(pca.mean_, X.mean(axis=0)))

# Plane fit: the smallest right singular vector is the normal
pts = rng.uniform(-1, 1, (500, 2))
normal_true = np.array([1.0, 2.0, 2.0]) / 3.0
basis = np.linalg.svd(np.eye(3) - np.outer(normal_true, normal_true))[0][:, :2]   # (3, 2) spans the plane
P = pts @ basis.T + 0.01 * rng.standard_normal((500, 3)) + [0.0, 0.0, 5.0]
_, S3, Vt3 = np.linalg.svd(P - P.mean(axis=0), full_matrices=False)
print("plane normal:", np.round(Vt3[-1] * np.sign(Vt3[-1][0]), 3), " true:", np.round(normal_true, 3))
print("singular values:", np.round(S3, 2))
`}</Code>
      <p>
        All three routes give the same variances and the same axes up to sign, and scikit-learn's <code>transform</code> returns <M>{String.raw`U\Sigma`}</M> exactly. Two details to know. First, scikit-learn centers the data but does not rescale it, and <code>mean_</code> stores the column means so that new data can be centered the same way. Second, each axis is only defined up to sign, because <M>{String.raw`-\mathbf{v}`}</M> spans the same line, so compare axes by the absolute value of their cosine, not by equality. With the default <code>svd_solver="auto"</code> scikit-learn may pick a covariance-based solver for tall, thin data (more than 10 times as many rows as features and fewer than 1000 features), and its documentation notes this solver effectively doubles the condition number. For the equality above we ask for <code>"full"</code>.
      </p>
      <p>
        The last lines of the code use the other end of the spectrum. For 500 noisy 3D points on a tilted plane, the two big singular values (13.2 and 12.3) describe the spread inside the plane, and the tiny third one (0.22) measures the thickness. The right singular vector of the smallest singular value is the direction of least variance, which is the normal to the plane: the code recovers <M>{String.raw`(0.333, 0.667, 0.666)`}</M> against the true <M>{String.raw`(1,2,2)/3`}</M>.
      </p>
      <h4>Running example: the plate plane in food portion estimation</h4>
      <p>
        To estimate the volume of food on a plate you need the height of each pixel above the plate. Back-project the depth pixels on the table or the plate rim into 3D points, subtract their mean, and take the SVD of the centered <M>{String.raw`n \times 3`}</M> matrix. The last row of <M>{String.raw`V^\top`}</M> is the plane normal, the mean is a point on the plane, and the distance of any food point to the plane is its dot product with that normal after subtracting the mean. That distance is what the volume estimate integrates. Pick the rim points first (RANSAC is a common way to keep only the points that fit a plane), because the least-variance direction is easily bent by points that are not on the plane.
      </p>
      <InTheWild title="Surface normals from a point cloud" field="Vision">
        <p>Open3D's <code>estimate_normals</code> finds the neighbors of each point within a radius and, in the words of its tutorial, "calculates the principal axis of the adjacent points using covariance analysis". The normal is the direction of least variance of the neighborhood, exactly the plane fit above, done once per point. Because a principal axis has no sign, the tutorial notes that the orientation of a normal is ambiguous: Open3D tries to align it with an existing normal and otherwise guesses.</p>
      </InTheWild>
      <GoesWrong
        title="Forgetting to center before PCA"
        symptom="The first component explains almost all the variance, its direction points from the origin to the middle of the data cloud, and the other components look unrelated to the spread of the data."
        cause={<>Without subtracting the mean, <code>X.T @ X</code> is the second-moment matrix, and the mean offset dominates it. The biggest "variation" it sees is the distance of the whole cloud from the origin. In the code above, the data has mean 10 in every feature, so the uncentered first axis would just be the diagonal direction <M>{String.raw`(1,1,1,1,1)/\sqrt5`}</M>.</>}
        fix={<>Subtract <code>X.mean(axis=0)</code> before <code>np.linalg.svd</code>. Scikit-learn's <code>PCA</code> does this for you and keeps the mean in <code>mean_</code>. Store that mean and use it to center any new data the same way.</>}
      />
      <GoDeeper to="/advanced/why-spectral-and-svd#eckart-young-why-truncation-is-optimal">The advanced lesson (A2) proves Eckart-Young, which is exactly why the variance you drop equals the error you incur.</GoDeeper>

      <H3>How many components to keep</H3>
      <p>
        The SVD hands you all <M>{String.raw`d`}</M> components, sorted. Keeping <M>{String.raw`k`}</M> of them replaces each sample by <M>{String.raw`k`}</M> scores. How large must <M>{String.raw`k`}</M> be? The answer comes from what you lose. By Eckart-Young, the squared error of the best rank-<M>{String.raw`k`}</M> approximation is the sum of the dropped squared singular values, and those are also the dropped variances. So "fraction of variance kept" and "fraction of the data reconstructed" are the same number, the <Term id="explained-variance">explained variance</Term> ratio.
      </p>
      <p>
        In the four-point example the singular values are 4 and 2, so keeping one component keeps <M>{String.raw`16/(16+4) = 80\%`}</M> of the variance. Drop the second and the squared error is <M>{String.raw`\sigma_2^2 = 4`}</M> out of a total squared size <M>{String.raw`\lVert X\rVert_F^2 = 8+8+2+2 = 20`}</M>, which is 20 percent: kept plus error is 100 percent.
      </p>
      <Math>{String.raw`\mathrm{EVR}_k = \frac{\sum_{i \le k} \sigma_i^2}{\sum_i \sigma_i^2}, \qquad \frac{\lVert X - X_k\rVert_F^2}{\lVert X\rVert_F^2} = 1 - \mathrm{EVR}_k`}</Math>
      <p>
        Plot the squared singular values from left to right and you get a <Term id="scree-plot">scree plot</Term>, named after the rubble at the foot of a cliff. A sharp elbow says the data has a few real directions and a floor of noise; the cut goes at the elbow, or where the running total passes a target such as 95 percent. There is no law of nature behind the target. It is a trade between size and fidelity, and when a downstream task exists (a classifier, a search index) the honest way to pick <M>{String.raw`k`}</M> is to try several values and measure that task.
      </p>
      <Note kind="question" label="Predict first">
        <p>You will look at a smooth 32 by 32 image, the same image with noise added, and pure noise. Which needs the fewest components to keep 95 percent of the variance, and which needs almost all of them?</p>
      </Note>
      <ScreeRank />
      <p>
        With the smooth scene, a handful of components reach 95 percent, and the rebuilt image at rank 4 already looks like the original. Add noise and the first few components still carry the scene, but a long flat tail of small singular values appears: that tail is the noise, spread evenly over all directions. Pure noise has no elbow at all. Also try turning off "Center the columns first": the first component then mostly encodes the average brightness of each column, which is the centering mistake from the previous section showing up in a picture.
      </p>
      <p>
        The code below does the same on the 8 by 8 digit images that ship with scikit-learn. It fits PCA on the training split only, reads off the number of components for 80, 90 and 95 percent, and measures the error on the held-out digits. The held-out error is close to <M>{String.raw`1 - \mathrm{EVR}`}</M>, which is the point of the section.
      </p>
      <Code lang="python" file="digits_rank.py">{String.raw`
import numpy as np
from sklearn.datasets import load_digits
from sklearn.decomposition import PCA
from sklearn.model_selection import train_test_split

X, y = load_digits(return_X_y=True)                # X: (1797, 64) pixels in 0..16
Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.25, random_state=0)
print("train, test:", Xtr.shape, Xte.shape)

pca = PCA().fit(Xtr)                               # fit on TRAIN only
cum = np.cumsum(pca.explained_variance_ratio_)
for target in (0.80, 0.90, 0.95):
    k = int(np.searchsorted(cum, target) + 1)
    p = PCA(n_components=k).fit(Xtr)
    err = np.linalg.norm(Xte - p.inverse_transform(p.transform(Xte))) ** 2 / np.linalg.norm(Xte - Xtr.mean(0)) ** 2
    print(f"{target:.0%} variance: k = {k:2d}   relative test error = {err:.3f}")

# the same numbers by hand from the singular values of the centered train data
S = np.linalg.svd(Xtr - Xtr.mean(axis=0), compute_uv=False)
print("EVR from S, first 3:", np.round(S[:3] ** 2 / np.sum(S ** 2), 4))
print("EVR from sklearn:   ", np.round(pca.explained_variance_ratio_[:3], 4))
`}</Code>
      <p>
        Two practical rules go with the cutoff. First, units: PCA follows variance, so a feature measured in large numbers wins. Take a distance in meters (spread about 1) and a mass in grams (spread about 500). Their variances are 1 and 250,000, so the first component is essentially the mass axis and carries 250000/250001 = 99.9996 percent of the variance, whatever the data means. Standardize first (subtract the mean and divide by the standard deviation of each feature) unless the features share a unit, as pixels do. Second, <Term id="whitening">whitening</Term> divides each score by its standard deviation so that every kept direction has variance 1. That helps methods that assume equal scales, but it amplifies the weak directions, which are the noisiest, so whiten only when a measured result says it helps.
      </p>
      <GoesWrong
        title="PCA fitted on the test set"
        symptom="Validation scores look excellent, then drop once the model sees new data in production, or the projected features of the same sample change from batch to batch."
        cause="PCA was fitted (mean, axes and component count) on train and test data together, or it was refitted on every new batch. The test set leaked into the projection, and in the refit case the axes move between batches."
        fix={<>Fit PCA on the training set only, as in the code above. Store the mean and the first <M>{String.raw`k`}</M> rows of <M>{String.raw`V^\top`}</M>, and apply that fixed projection to everything else. In scikit-learn, put the scaler and the <code>PCA</code> inside a <code>Pipeline</code> so cross-validation refits them on each training fold.</>}
      />

      <H3>Low rank is everywhere: from eigenfaces to LoRA</H3>
      <p>
        The scree plot above is a general test: how fast do the singular values of a matrix fall? A matrix of independent random numbers has no preferred directions, so its singular values stay about equal. A photo, a table of ratings, a smooth function sampled on a grid or a trained weight matrix is built from a few repeated patterns, and its singular values collapse after a few. The collapse is the structure, and low rank means three practical things: compression (store the factors, not the matrix), denoising (the tail is noise) and fast products.
      </p>
      <h4>By hand: a rank-1 matrix</h4>
      <p>
        The smallest example is an outer product. With a column <M>{String.raw`\mathbf{b} = (1,2)^\top`}</M> and a row <M>{String.raw`\mathbf{a}^\top = (3,1,2)`}</M>, the product has rank 1:
      </p>
      <Math>{String.raw`\mathbf{b}\,\mathbf{a}^\top = \begin{bmatrix}1\\2\end{bmatrix}\begin{bmatrix}3&1&2\end{bmatrix} = \begin{bmatrix}3&1&2\\6&2&4\end{bmatrix}`}</Math>
      <p>
        Six entries are described by 5 numbers, and for a 1000 by 1000 matrix it would be 2,000 numbers instead of a million. The second row is twice the first, which is what rank 1 looks like. Multiplying by a vector is cheap too: for <M>{String.raw`\mathbf{x} = (1,1,1)^\top`}</M>, first compute <M>{String.raw`\mathbf{a}^\top\mathbf{x} = 6`}</M> (one number), then scale <M>{String.raw`\mathbf{b}`}</M> by it to get <M>{String.raw`(6,12)^\top`}</M>. The big matrix is never formed.
      </p>
      <h4>LoRA: a low-rank update to a frozen weight</h4>
      <p>
        <Term id="lora">LoRA</Term> (low-rank adaptation) applies this to fine-tuning. A pretrained layer has a weight <M>{String.raw`W`}</M> with <M>{String.raw`d \cdot d`}</M> entries. Instead of training all of them, freeze <M>{String.raw`W`}</M> and train a thin product <M>{String.raw`BA`}</M> that is added to it. With the tiny matrices above, <M>{String.raw`W = \begin{bmatrix}1&0&0\\0&1&0\end{bmatrix}`}</M> becomes <M>{String.raw`W + \mathbf{b}\mathbf{a}^\top = \begin{bmatrix}4&1&2\\6&3&4\end{bmatrix}`}</M>: every entry may have changed, but the change has rank 1.
      </p>
      <Math>{String.raw`W' = W + \frac{\alpha}{r}\,B A, \qquad B:\ \text{out}\times r, \quad A:\ r\times\text{in}`}</Math>
      <LoraFig />
      <p>
        With <M>{String.raw`d = 4096`}</M> and <M>{String.raw`r = 8`}</M>, the update has <M>{String.raw`2 \cdot 4096 \cdot 8 = 65{,}536`}</M> trainable numbers instead of about 16.8 million, a factor of 256, and the code below confirms the count. Three details make it work. <M>{String.raw`B`}</M> starts at zero (and <M>{String.raw`A`}</M> at small random numbers), so training begins exactly at the pretrained model. The scale <M>{String.raw`\alpha/r`}</M> keeps the size of the update from changing when you change the rank. And at inference you merge <M>{String.raw`W + (\alpha/r)BA`}</M> into one matrix, so the adapted model costs nothing extra to run. In PyTorch, <code>nn.Linear</code> stores <code>weight</code> as <code>(out, in)</code> and computes <code>x @ W.T + b</code>, so <M>{String.raw`A`}</M> is <code>(r, in)</code> and <M>{String.raw`B`}</M> is <code>(out, r)</code>. Whether a rank-8 update is enough is an empirical question for each task.
      </p>
      <Code lang="python" file="lora_spectra.py">{String.raw`
import numpy as np
import torch
from torch import nn

rng = np.random.default_rng(0)
n = 128
i = np.arange(n)
gauss = rng.standard_normal((n, n))
smooth = np.exp(-np.abs(i[:, None] - i[None, :]) / 30)               # exp(-|i-j|/30)
xx = np.linspace(0, 1, n)
photo = np.outer(np.sin(3 * xx), np.cos(2 * xx)) + np.outer(xx, 1 - xx) + 0.02 * rng.standard_normal((n, n))
for name, M in [("gaussian", gauss), ("exp kernel", smooth), ("smooth + noise", photo)]:
    s = np.linalg.svd(M, compute_uv=False)
    print(f"{name:15s}", np.round(s[:8] / s[0], 3))

class LoRALinear(nn.Module):
    def __init__(self, base: nn.Linear, r: int, alpha: float):
        super().__init__()
        self.base = base
        for p in self.base.parameters():
            p.requires_grad = False
        self.A = nn.Parameter(torch.randn(r, base.in_features) * 0.01)   # (r, in)
        self.B = nn.Parameter(torch.zeros(base.out_features, r))         # (out, r), zero at start
        self.scale = alpha / r
    def forward(self, x):
        return self.base(x) + self.scale * (x @ self.A.T) @ self.B.T
    def merged(self):
        out = nn.Linear(self.base.in_features, self.base.out_features)
        out.weight.data = self.base.weight.data + self.scale * self.B.data @ self.A.data
        out.bias.data = self.base.bias.data.clone()
        return out

torch.manual_seed(0)
big = LoRALinear(nn.Linear(4096, 4096), r=8, alpha=16)
trainable = sum(p.numel() for p in big.parameters() if p.requires_grad)
full = big.base.weight.numel()
print("d = 4096, r = 8: trainable", trainable, " full weight", full, " ratio", full // trainable)

base = nn.Linear(512, 512)                                               # a smaller layer for the checks below
lora = LoRALinear(base, r=8, alpha=16)
x = torch.randn(4, 512)                                                  # (batch, in)
print("output unchanged at init:", torch.allclose(lora(x), base(x)))
with torch.no_grad():
    lora.B.normal_(0, 0.01)                                              # pretend training moved B
    print("A shape", tuple(lora.A.shape), "B shape", tuple(lora.B.shape))
    print("max |lora - merged|:", (lora(x) - lora.merged()(x)).abs().max().item())
    dW = lora.scale * lora.B @ lora.A                                    # (512, 512)
    print("rank of the update:", torch.linalg.matrix_rank(dW).item())
`}</Code>
      <p>
        The first half of the output is the scree test on three 128 by 128 matrices. The Gaussian one is flat (its eighth singular value is still 87 percent of the first). The exponential kernel <M>{String.raw`\exp(-|i-j|/30)`}</M> decays quickly, and a smooth pattern plus a little noise collapses after one or two values. The second half shows the update has rank 8, the layer's output is unchanged at initialization, and merging changes the output by about <M>{String.raw`10^{-6}`}</M>, which is float32 rounding.
      </p>
      <ReadingPaper
        paper="LoRA: Low-Rank Adaptation of Large Language Models (Hu et al., arXiv 2106.09685, ICLR 2022)"
        href="https://arxiv.org/abs/2106.09685"
        read={[
          <>Abstract and Section 1 (Introduction), with Figure 1: the idea and the claimed savings in two pages.</>,
          <>Section 4.1 "Low-Rank-Parametrized Update Matrices": the method, in one equation and one paragraph about initialization and the <M>{String.raw`\alpha/r`}</M> scale.</>,
          <>Section 4.2 "Applying LoRA to Transformer": which weights get adapters (the attention projections) and what the savings mean for checkpoint size and memory.</>,
          <>Section 7.2 "What is the Optimal Rank r for LoRA?" and 7.3 "How Does the Adaptation Matrix ΔW Compare to W?": the evidence that the update is low rank, and what it does.</>,
        ]}
        skip={[
          <>Sections 5.2 to 5.5: the result tables for RoBERTa, DeBERTa, GPT-2 and GPT-3. Read one table later to see the format; the story is in the abstract.</>,
          <>Section 3 (why not adapters or prompt tuning) and Section 6 (related work): useful context once you know the method.</>,
          <>Appendices C and D (datasets, hyperparameters): look them up when you reproduce a result. Appendix G on subspace similarity only matters after you read 7.2.</>,
        ]}
        notation={[
          [<M key="a">{String.raw`W_0 \in \mathbb{R}^{d\times k}`}</M>, <M key="b">{String.raw`W`}</M>, 'the frozen pretrained weight; the paper writes d for outputs and k for inputs, PyTorch stores it as (out, in)'],
          [<M key="c">{String.raw`\Delta W = BA`}</M>, <M key="d">{String.raw`BA`}</M>, 'the learned update, a product of two thin matrices'],
          [<M key="e">{String.raw`B \in \mathbb{R}^{d\times r},\ A \in \mathbb{R}^{r\times k}`}</M>, <M key="f">{String.raw`B:\ \text{out}\times r,\ A:\ r\times\text{in}`}</M>, 'the only trained matrices; A is random Gaussian at the start and B is zero'],
          [<M key="g">r</M>, <M key="h">r</M>, 'the rank of the update, far smaller than d and k'],
          [<M key="i">{String.raw`\alpha`}</M>, <M key="j">{String.raw`\alpha`}</M>, <>a constant; the update is scaled by <M>{String.raw`\alpha/r`}</M></>],
        ]}
        keyFigure={<>Figure 1 ("Our reparametrization. We only train A and B.") next to the equation <M>{String.raw`h = W_0x + \Delta Wx = W_0x + BAx`}</M> in Section 4.1. Look at the shapes: x goes down two paths, one through the frozen <M>{String.raw`W_0`}</M> and one through the thin pair A then B, and the two outputs are added. Then read the sentence on initialization: with A Gaussian and B zero, <M>{String.raw`\Delta W = BA`}</M> is zero at the start of training.</>}
        claims={[
          ['LoRA matches or beats full fine-tuning on RoBERTa, DeBERTa, GPT-2 and GPT-3 with far fewer trainable parameters.', 'Benchmark tables in Sections 5.2 to 5.5, stated in the abstract.'],
          ['For GPT-3 175B, trainable parameters drop by about 10,000 times and GPU memory by about 3 times compared with fine-tuning with Adam.', 'Stated in the abstract. Section 4.2 attributes the memory saving to not storing optimizer state for the frozen weights, and the 10,000 times to the checkpoint size with r = 4 on two attention projections.'],
          ['There is no extra inference latency, because BA can be merged into W.', 'Argued in Section 4.1, compared with adapter layers in Section 3 and Appendix B.'],
          ['The needed update has a low "intrinsic rank": a very small r already works.', 'Section 7.2 and its rank table: on the datasets tested, rank as small as 1 suffices when adapting two attention weights of GPT-3. It is evidence on those tasks, not a law.'],
          ['The update amplifies directions that the pretrained weight does not emphasize.', 'Section 7.3, comparing ΔW with the singular directions of W (an amplification factor of about 21.5 at r = 4).'],
        ]}
      />
      <InTheWild title="LoRA fine-tuning" field="LLMs">
        <p>Hu et al. adapt the attention weights of GPT-3 175B with rank-<M>{String.raw`r`}</M> updates and report about 10,000 times fewer trainable parameters than full fine-tuning with Adam, and a checkpoint small enough to keep one per task. The same trick is now used to adapt vision-language models and diffusion models, so a base model can be shared and each task ships only its small <M>{String.raw`A`}</M> and <M>{String.raw`B`}</M>.</p>
      </InTheWild>
      <InTheWild title="Eigenfaces" field="Vision">
        <p>Turk and Pentland (Journal of Cognitive Neuroscience, 1991) flattened aligned face images into pixel vectors, centered them and took the principal components of the set. Reshaped back into images, the top components look like ghostly faces, the <Term id="eigenfaces">eigenfaces</Term>, and a face is described by a few coefficients on them: they recognize a person by comparing those coefficients with known individuals. Scikit-learn still ships a face-decomposition example built on the same idea.</p>
      </InTheWild>
      <InTheWild title="Compressing embeddings before a vector index" field="Search">
        <p>Fit PCA on a sample of your embedding vectors, keep the top components and store those coordinates. The FAISS index factory has this built in: the string <code>"PCA80,Flat"</code> reduces 128-dimensional vectors to 80 with PCA and then searches exhaustively. The index is smaller and faster; the price is a recall drop that you measure on your own queries, by the same "try several k and measure the task" rule as before.</p>
      </InTheWild>

      <H3>Where PCA misleads</H3>
      <p>
        PCA finds the directions of most variance. Most variance is not the same as most useful, and the gap is where it fails. Suppose the nuisance variation in your data is large (lighting, camera distance) and the signal you care about (which product is on the shelf) differs by a small amount along a direction of low variance. The first component will point along the nuisance and the useful one will be dropped as "small".
      </p>
      <Note kind="question" label="Predict first">
        <p>Two classes sit on either side of the cloud's short axis, 0.7 apart from the center, while the long axis has spread 1.5. Which principal axis will separate the classes? Then you add a single point far from the others: will PC1 move a little or a lot?</p>
      </Note>
      <WrongAxis />
      <p>
        With the defaults, PC1 runs along the long axis and the best 1D threshold on it classifies only 60 percent of the points correctly, barely better than a coin flip, while the same test on PC2 reaches about 98 percent. Now drag the outlier distance up. Variance counts squared distance, so one point at distance 6 swings PC1 from about 11 degrees to about 45 degrees, and the shadows on PC2 get less separable too (accuracy falls to about 90 percent). The cure for the first problem is a supervised method such as linear discriminant analysis, or simply keeping more components and letting the classifier decide. The cure for the second is to remove or down-weight outliers before PCA, or to use a robust variant.
      </p>
      <Table label="When PCA fails">
        <thead>
          <tr>
            <th>Situation</th>
            <th>What you see</th>
            <th>Why it happens</th>
            <th>What to try</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Low-variance signal</td>
            <td>The top components do not separate the classes; a later one does</td>
            <td>PCA ranks by variance, not by usefulness</td>
            <td>Keep more components, or use a supervised method such as LDA</td>
          </tr>
          <tr>
            <td>Curved structure</td>
            <td>A rolled-up sheet (a Swiss roll) needs many components</td>
            <td>PCA only finds flat subspaces</td>
            <td>Nonlinear methods: autoencoders, t-SNE, UMAP</td>
          </tr>
          <tr>
            <td>Outliers</td>
            <td>The first axis tilts toward a few far points</td>
            <td>Variance counts squared distance</td>
            <td>Clean or trim outliers, use a robust PCA</td>
          </tr>
          <tr>
            <td>Mixed units</td>
            <td>The first component is the feature with the biggest numbers</td>
            <td>Variance depends on the unit</td>
            <td>Standardize each feature first</td>
          </tr>
          <tr>
            <td>Near-equal eigenvalues</td>
            <td>Axes flip or rotate between runs or subsamples</td>
            <td>Any rotation inside a nearly round plane is almost as good; signs are arbitrary</td>
            <td>Do not interpret single axes; use the subspace spanned by the group</td>
          </tr>
        </tbody>
      </Table>

      <FurtherReading
        items={[
          {
            title: 'A Tutorial on Principal Component Analysis, Jonathon Shlens (arXiv 1404.1100, 2014)',
            href: 'https://arxiv.org/abs/1404.1100',
            why: 'PCA from the covariance and from the SVD, written for engineers, with the assumptions spelled out.',
          },
          {
            title: 'Introduction to Linear Algebra, 5th edition, Gilbert Strang, section 7.3 "Principal Component Analysis (PCA by the SVD)"',
            href: 'https://math.mit.edu/~gs/linearalgebra/ila5/indexila5.html',
            why: 'The link between PCA and the SVD in the same notation as lesson 12.',
          },
        ]}
      />

      <Note label="Practical takeaway">
        <p>Standardize features unless they share a unit, center on the training mean, and compute PCA with <code>PCA(svd_solver="full")</code> or the SVD of the centered data. Choose <M>{String.raw`k`}</M> from the cumulative variance (95 percent is a starting point), then confirm on your downstream metric, with PCA fitted inside the training fold. Before fine-tuning a big model, try a low-rank update with <M>{String.raw`r`}</M> of 4 to 16: it trains a small fraction of the parameters, and the smallest rank that works tells you how simple the change is.</p>
      </Note>

      <Checks>
        <Check q="You compute PCA on raw features with units of meters and milligrams. Which feature will dominate the first component, and what do you do about it?">
          <p>The milligram feature. A body measured as 1.8 m and 70,000,000 mg has spreads of about 0.1 and 10,000,000 in those units, so the variances differ by a factor of 10<sup>16</sup> and the first component is the mass axis whatever the data means. Standardize each feature (subtract its mean, divide by its standard deviation) so that both have variance 1, or convert to comparable units. Then the components reflect how the features move together rather than the size of their units.</p>
        </Check>
        <Check q="Your data matrix is 500 samples by 10,000 features. What is the largest number of nonzero principal components it can have, and why is the SVD route better than forming the covariance matrix?">
          <p>At most 499. Centering removes one dimension, since the 500 centered rows add to zero, so the centered matrix has rank at most <M>{String.raw`n-1 = 499`}</M>, and only that many singular values can be nonzero. The covariance matrix is 10,000 by 10,000, which is 100 million entries and squares the condition number, while the thin SVD of the 500 by 10,000 matrix only stores <M>{String.raw`500 \times 10{,}000`}</M> numbers and returns at most 500 components directly.</p>
        </Check>
        <Check q="A LoRA update with rank 4 gives no improvement over the base model, but a rank-64 update does. What does that suggest about the change the task needs, and what would you inspect in the learned update to check?">
          <p>It suggests the change the task needs has a higher intrinsic rank than 4: four directions are not enough room (a bad learning rate or scale <M>{String.raw`\alpha/r`}</M> is the other suspect, so check that first). To look, take <M>{String.raw`\Delta W = (\alpha/r)BA`}</M> from the rank-64 run and print its singular values, like the scree plot. If the spectrum falls off after 10 or 20 values, a middle rank should do; if it decays slowly, the task needs a genuinely high-rank change. The LoRA paper does a similar check in Section 7.2 by comparing the top singular directions of updates learned at different ranks.</p>
        </Check>
      </Checks>
    </div>
  )
}
