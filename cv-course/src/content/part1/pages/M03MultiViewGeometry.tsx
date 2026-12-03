import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { Check, Checks, Code, Fig, FurtherReading, GoDeeper, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term, TryIt, Walk } from '../../../components'
import { laHref } from '../../laRoutes'
import { EpipolarExplorer } from '../widgets/m03EpipolarExplorer'
import { ClassicalVsLearnedFig, EpipolarGeometryFig, FourPosesFig, SfmPipelineFig, SlamFig, StereoRigFig } from '../widgets/m03Figures'

export default function M03MultiViewGeometry() {
  return (
    <div className="m03">
      <Refresher>
        <p>
          From <Link to="/course/01-image-formation#extrinsics-r-t">module 01</Link>: a 3D point lands on the pixel <M>{String.raw`x \simeq K[R \mid t]X`}</M>, the camera center is <M>{String.raw`C = -R^\top t`}</M>, and a pixel <Link to="/course/01-image-formation#back-projection-from-pixel-to-ray">back-projects to a ray</Link>, not a point. From <Link to="/course/02-classical-vision#homography">module 02</Link>: a homography relates two views of a plane, the DLT recipe (one linear equation per match, then the singular vector of the smallest singular value) fits it, <Link to="/course/02-classical-vision#ransac">RANSAC</Link> survives wrong matches, and coordinates are normalized before any DLT. This page reuses all four ideas for two views of a general scene.
        </p>
      </Refresher>
      <H3>Two views of one point</H3>
      <p>
        One camera loses depth: every point on a ray through the camera center lands on the same pixel. A second camera at a different position sees that ray as a <em>line</em>. Take a pixel <M>{String.raw`x_1`}</M> in image 1. The 3D point behind it lies somewhere on the ray from camera center <M>{String.raw`C_1`}</M> through <M>{String.raw`x_1`}</M>. Project that ray into image 2 and you get a line. The true match <M>{String.raw`x_2`}</M> must lie on it. That line is the <em><Term id="epipolar-line">epipolar line</Term></em>.
      </p>
      <p>
        The geometry is simple. The two camera centers and the 3D point span a plane, the <em><Term id="epipolar-plane">epipolar plane</Term></em>. It cuts each image plane in a line. The segment between the camera centers is the <em><Term id="baseline">baseline</Term></em>. Where the baseline pierces image 2 is the <em><Term id="epipole">epipole</Term></em> <M>{String.raw`e_2`}</M>, which is the image of camera 1's center; likewise <M>{String.raw`e_1`}</M> in image 1 is the image of camera 2's center. Every epipolar line in an image passes through that image's epipole, because every epipolar plane contains the baseline.
      </p>
      <Fig caption={<><strong>Epipolar geometry.</strong> The page is one epipolar plane (the plane through C1, C2 and X), so each image plane shows edge-on. The epipoles e1 and e2 are where the baseline meets the image planes, possibly outside the picture.</>}>
        <EpipolarGeometryFig />
      </Fig>
      <p>
        <strong>Why it matters.</strong> Without this, finding the match of a pixel is a search over a whole image: 2D. With the camera geometry known, the search collapses to a 1D scan along the epipolar line. That makes matching faster, and it removes most false matches: a candidate that is off the line cannot be right. The next section turns the picture into one matrix that gives the line directly.
      </p>
      <p>
        Before the math, play with it. The widget below shows two views of a small 3D point set. Camera 1 is <M>{String.raw`K[I \mid 0]`}</M>, camera 2 is <M>{String.raw`K[R \mid t]`}</M> with <M>{String.raw`X_2 = R X_1 + t`}</M>. Tap a point in view 1 (or pick it from the list): its epipolar line appears in view 2 and passes through the true match. Move camera 2 with the sliders for <M>{String.raw`t_x`}</M>, <M>{String.raw`t_z`}</M> and yaw. Play sweeps the yaw. Try these:
      </p>
      <ul>
        <li>Set <M>{String.raw`t_z = 0`}</M> and yaw to 0 (a stereo pair, camera 2 shifted sideways). The epipoles go to infinity and every epipolar line becomes horizontal, at the same row <M>{String.raw`v`}</M> as its point.</li>
        <li>Make <M>{String.raw`t_z`}</M> negative (camera 2 moves forward). The epipole appears in view 2 where camera 1's center projects, and the lines fan out from it like the rays of a forward-moving zoom.</li>
        <li>Raise "Shift x2 by" to move the match off the line: the readout's residual <M>{String.raw`x_2^\top F x_1`}</M> becomes nonzero and the distance to the line equals your shift (when the line is horizontal).</li>
      </ul>
      <EpipolarExplorer />
      <p>
        <strong>A worked case.</strong> For the stereo setup (<M>{String.raw`R = I`}</M>, <M>{String.raw`t = (-B, 0, 0)`}</M>, equal intrinsics with <M>{String.raw`f_x = f_y = f`}</M>), carrying the algebra through the next section gives <M>{String.raw`l_2 = F x_1 \propto (0,\; 1,\; -v)^\top`}</M>, that is, the line <M>{String.raw`v_2 = v_1`}</M>. Epipolar lines are the image rows. That is why rectified stereo matchers scan one row.
      </p>
      <h4>Two special cases</h4>
      <p>
        <strong>Pure rotation</strong> (<M>{String.raw`t = 0`}</M>). There is no baseline, so no parallax: the two views are related by the same <Term id="homography">homography</Term> <M>{String.raw`H = K_2 R K_1^{-1}`}</M> for every scene point regardless of depth. You can stitch a panorama, but you cannot recover depth. <M>{String.raw`E = [t]_\times R = 0`}</M> carries no information.
      </p>
      <p>
        <strong>Translation.</strong> With a baseline, points at different depths move by different amounts. That parallax is the depth signal. A <em>planar scene</em> is the special case in between: every point lies on a plane <M>{String.raw`n^\top X_1 = d`}</M>, and the views are related by the plane-induced homography <M>{String.raw`H = K_2 (R + t n^\top/d) K_1^{-1}`}</M> from <Link to="/course/02-classical-vision">module 02</Link>. All the matches obey <M>{String.raw`x_2 \simeq H x_1`}</M>, which satisfies the epipolar constraint for a whole family of matrices <M>{String.raw`F = [e_2]_\times H + e_2 v^\top`}</M> (any 3-vector <M>{String.raw`v`}</M>). So <M>{String.raw`F`}</M> is not determined by planar matches, and the <Term id="eight-point-algorithm">8-point algorithm</Term> returns an arbitrary member of that family. The fix is to estimate <M>{String.raw`H`}</M> instead and decompose it (<code>cv2.decomposeHomographyMat</code>), or to make sure the scene has depth.
      </p>
      <Code lang="python" file="plane_homography.py">{String.raw`
import cv2
import numpy as np

rng = np.random.default_rng(0)
K1 = np.array([[700., 0, 320], [0, 700., 240], [0, 0, 1]])
K2 = K1.copy()
R, _ = cv2.Rodrigues(np.array([0.02, -0.12, 0.01]))
t = np.array([-0.4, 0.02, 0.05])                                  # X2 = R X1 + t
n = np.array([0.0, 0.0, 1.0]); d = 5.0                            # plane n^T X1 = d: a wall 5 m in front of camera 1

# 1. Plane-induced homography, CONVENTIONS.md: H = K2 (R + t n^T / d) K1^-1
H = K2 @ (R + np.outer(t, n) / d) @ np.linalg.inv(K1)

# 2. Check it on 3D points that lie on the plane
X1 = np.c_[rng.uniform(-1.5, 1.5, 30), rng.uniform(-1, 1, 30), np.full(30, d)]
X2 = X1 @ R.T + t
proj = lambda K, X: (X @ K.T)[:, :2] / (X @ K.T)[:, 2:]
x1, x2 = proj(K1, X1), proj(K2, X2)
p = np.c_[x1, np.ones(30)] @ H.T
print("plane points: max transfer error (px):", np.abs(p[:, :2] / p[:, 2:] - x2).max())

# 3. findHomography on the same matches recovers it (up to scale)
H_est, _ = cv2.findHomography(x1, x2, 0)
print("H_est matches H up to scale:", np.allclose(H_est / H_est[2, 2], H / H[2, 2], atol=1e-6))

# 4. A point OFF the plane breaks it: this is parallax, and it is what encodes depth
Xo = np.array([[0.5, 0.2, 3.0]])
xo1, xo2 = proj(K1, Xo), proj(K2, Xo @ R.T + t)
po = np.c_[xo1, np.ones(1)] @ H.T
print("off-plane point: transfer error (px):", np.linalg.norm(po[0, :2] / po[0, 2] - xo2[0]).round(2))

# 5. Pure rotation: t = 0 gives H = K R K^-1 for every scene depth, no parallax
Hr = K2 @ R @ np.linalg.inv(K1)
q = np.c_[xo1, np.ones(1)] @ Hr.T
print("pure rotation, any depth: error (px):", np.linalg.norm(q[0, :2] / q[0, 2] - proj(K2, Xo @ R.T)[0]).round(8))
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>Camera 2 sits 0.4 m to the right of camera 1 (<M>{String.raw`t = (-0.4, 0.02, 0.05)`}</M>, so the center is at <M>{String.raw`-R^\top t`}</M>) and the plane is a wall 5 m ahead: <M>{String.raw`n = (0,0,1)`}</M>, <M>{String.raw`d = 5`}</M>.</Walk.Step>
        <Walk.Step><code>H = K2 @ (R + np.outer(t, n) / d) @ inv(K1)</code> is equation (8) of module 02. Thirty 3D points on the wall, projected into both cameras, transfer with a maximum error of 2e-13 px.</Walk.Step>
        <Walk.Step><code>cv2.findHomography</code> on the matches recovers the same matrix up to scale, which is the link between the physical formula and what you estimate from image pairs.</Walk.Step>
        <Walk.Step>A point 3 m from the camera (2 m in front of the wall) is transferred with a 36 px error. That error is parallax, and it is what encodes depth.</Walk.Step>
        <Walk.Step>With <M>{String.raw`t = 0`}</M> the formula reduces to <M>{String.raw`K_2 R K_1^{-1}`}</M> and the same off-plane point transfers with zero error.</Walk.Step>
      </Walk>

      <H3>The essential and fundamental matrices</H3>
      <p>
        Fix the convention first, because it is easy to get one sign wrong. Camera 1 is the reference, with <M>{String.raw`P_1 = K_1[I \mid 0]`}</M>. A point in camera-1 coordinates <M>{String.raw`X_1`}</M> maps to camera 2 as <M>{String.raw`X_2 = R X_1 + t`}</M>. So <M>{String.raw`[R \mid t]`}</M> is the pose of camera 2 relative to camera 1 as a world-to-camera transform, and the center of camera 2 in camera-1 coordinates is <M>{String.raw`C_2 = -R^\top t`}</M>, not <M>{String.raw`t`}</M>.
      </p>
      <p>
        The derivation takes three lines, and it is the one to remember. First, a reminder about two vector operations. The cross product <M>{String.raw`t \times v`}</M> is a vector perpendicular to both <M>t</M> and <M>v</M>. The triple product <M>{String.raw`a \cdot (t \times v)`}</M> is the signed volume of the box spanned by <M>a</M>, <M>t</M> and <M>v</M>, so it is zero exactly when the three vectors lie in one plane. Now the geometry. The three vectors <M>{String.raw`X_2`}</M>, <M>{String.raw`t`}</M> and <M>{String.raw`R X_1`}</M> are coplanar (that is the epipolar plane, and <M>{String.raw`X_2 = R X_1 + t`}</M>, so <M>{String.raw`X_2`}</M> is the sum of the other two). The box they span is flat, and the triple product vanishes: <M>{String.raw`X_2 \cdot (t \times R X_1) = 0`}</M>. Next, write "cross with <M>t</M>" as a matrix. The <Term id="cross-product-matrix">cross-product matrix</Term> <M>{String.raw`[t]_\times`}</M> is defined as the matrix that computes <M>{String.raw`t \times v`}</M> when multiplied by <M>v</M>: <M>{String.raw`t \times v = [t]_\times v`}</M>, with
      </p>
      <Math>{String.raw`[t]_\times = \begin{bmatrix} 0 & -t_z & t_y \\ t_z & 0 & -t_x \\ -t_y & t_x & 0 \end{bmatrix},`}</Math>
      <p>
        Written as a matrix, the operation can be multiplied with <M>R</M> into a single matrix. Last, replace each 3D point by its depth times its <Term id="normalized-coordinates">normalized coordinates</Term> <M>{String.raw`\hat x = K^{-1} x`}</M> (the pixel as an ideal camera with <M>K = I</M> would see it): <M>{String.raw`X_1 = Z_1 \hat x_1`}</M> and <M>{String.raw`X_2 = Z_2 \hat x_2`}</M>. The depths are nonzero scalars, so they factor out of the zero, and the unknown 3D point disappears from the equation. What is left is the <Term id="epipolar-constraint">epipolar constraint</Term> that links the two pixels of one match, with the <Term id="essential-matrix">essential matrix</Term> <M>E</M>:
      </p>
      <Math label="(1)">{String.raw`\hat x_2^\top E\, \hat x_1 = 0, \qquad E = [t]_\times R`}</Math>
      <p>
        Substituting <M>{String.raw`\hat x = K^{-1} x`}</M> gives the same constraint on raw pixels, with the <Term id="fundamental-matrix">fundamental matrix</Term> <M>F</M>:
      </p>
      <Math label="(2)">{String.raw`x_2^\top F\, x_1 = 0, \qquad F = K_2^{-\top} E\, K_1^{-1}`}</Math>
      <p>
        The epipolar line in image 2 of a pixel <M>{String.raw`x_1`}</M> is <M>{String.raw`l_2 = F x_1`}</M>, a 3-vector <M>{String.raw`(a, b, c)`}</M> for the line <M>{String.raw`a u + b v + c = 0`}</M>. In the other direction <M>{String.raw`l_1 = F^\top x_2`}</M>. The epipoles are null vectors: <M>{String.raw`F e_1 = 0`}</M> and <M>{String.raw`F^\top e_2 = 0`}</M>. Also <M>{String.raw`e_2 \simeq K_2 t`}</M>, the image of camera 1's center.
      </p>
      <p>
        <strong>Why <M>F</M> has rank 2, in words.</strong> A rank-3 matrix could send pixels to any line in image 2. But every epipolar line must pass through the epipole <M>{String.raw`e_2`}</M>, so the outputs <M>{String.raw`F x_1`}</M> are confined to the lines through one point: a smaller, 2D family. That is what rank 2 means here. The same fact shows up as <M>{String.raw`F e_1 = 0`}</M>: the pixel <M>{String.raw`e_1`}</M> is where camera 2's center appears, its back-projected ray is the baseline itself, and the baseline projects to the single point <M>{String.raw`e_2`}</M> in image 2, not to a line, so there is no epipolar line to return (the output is the zero vector).
      </p>
      <Note kind="key" label="Conventions in OpenCV">
        <p><code>cv2.findFundamentalMat(pts1, pts2)</code> returns an <M>{String.raw`F`}</M> with <M>{String.raw`x_2^\top F x_1 = 0`}</M>, in the same sense as above. <code>cv2.findEssentialMat(pts1, pts2, K)</code> returns <M>{String.raw`E`}</M> for the same direction, and <code>cv2.recoverPose(E, pts1, pts2, K)</code> returns <M>{String.raw`R, t`}</M> with <M>{String.raw`X_2 = R X_1 + t`}</M> and <M>{String.raw`\lVert t \rVert = 1`}</M>. Our course uses exactly these definitions. <code>cv2.computeCorrespondEpilines(pts, 1, F)</code> gives the lines in image 2 for points in image 1.</p>
      </Note>
      <p>
        <strong>Properties and degrees of freedom.</strong> <M>{String.raw`E`}</M> is the cross-product matrix times a rotation, so its singular values are <M>{String.raw`(s, s, 0)`}</M> with <M>{String.raw`s = \lVert t \rVert`}</M>: two equal and one zero. It has 5 degrees of freedom (3 for <M>{String.raw`R`}</M>, 3 for <M>{String.raw`t`}</M>, minus 1 for scale, since <M>{String.raw`E`}</M> is only defined up to scale). <M>{String.raw`F`}</M> has rank 2 and 7 degrees of freedom (9 entries, minus scale, minus the determinant constraint). The two missing degrees of freedom in <M>{String.raw`E`}</M> are the constraints that its two nonzero singular values are equal, which only holds in calibrated coordinates. <M>{String.raw`F`}</M> does not know <M>{String.raw`K`}</M>, so it cannot use them.
      </p>
      <p>
        <strong>Estimating them.</strong> Each match gives one linear equation in the 9 entries of <M>{String.raw`F`}</M>, since <M>{String.raw`x_2^\top F x_1`}</M> expands to
      </p>
      <Math>{String.raw`\begin{bmatrix} u_2 u_1 & u_2 v_1 & u_2 & v_2 u_1 & v_2 v_1 & v_2 & u_1 & v_1 & 1 \end{bmatrix} \mathbf{f} = 0`}</Math>
      <p>
        The <em>8-point algorithm</em> stacks eight or more rows into <M>{String.raw`A \mathbf f = 0`}</M>. Here is what the next step means. With noisy matches no <M>{String.raw`\mathbf f`}</M> makes every row exactly zero, so we look for the unit-length <M>{String.raw`\mathbf f`}</M> that makes <M>{String.raw`A\mathbf f`}</M> as small as possible (unit length rules out the useless answer <M>{String.raw`\mathbf f = 0`}</M>). Write <M>{String.raw`A = U S V^\top`}</M> (the <a href={laHref('/course/12a-svd')}>SVD</a>; see also <a href={laHref('/course/12b-using-the-svd')}>using the SVD</a>). The rows of <M>{String.raw`V^\top`}</M> are 9 perpendicular unit directions, and <M>{String.raw`A`}</M> stretches a vector along direction <M>i</M> by the singular value <M>{String.raw`s_i`}</M>. The direction that <M>{String.raw`A`}</M> stretches least, the one with the smallest singular value, is the last row of <M>{String.raw`V^\top`}</M> (<code>np.linalg.svd(A)[2][-1]</code>), and reshaped to 3 by 3 it is our estimate of <M>{String.raw`F`}</M>. Noise makes that matrix have three nonzero singular values, but a true <M>{String.raw`F`}</M> has rank 2, so we take the SVD of the 3 by 3 matrix too, set its smallest singular value to zero, and rebuild: the closest rank-2 matrix. Before all of this, <Term id="hartley-normalization">normalize</Term> the pixel coordinates (as for the homography): shift the points of each image to zero mean, scale so their mean distance from the origin is <M>{String.raw`\sqrt 2`}</M>, solve, then undo the two transforms. Without it the result is poor on real images, as the box below shows. With known <M>{String.raw`K`}</M>, the <em><Term id="five-point-algorithm">5-point algorithm</Term></em> estimates <M>{String.raw`E`}</M> directly from 5 matches, with up to 10 solutions. Because <Term id="ransac">RANSAC</Term>'s cost grows as <M>{String.raw`w^{-s}`}</M>, the smaller sample size matters: at <M>{String.raw`w = 0.5`}</M> and 99 percent confidence, 8 points need 1177 iterations and 5 points need only 146. In practice you call <code>cv2.findEssentialMat(..., method=cv2.RANSAC)</code> or <code>cv2.findFundamentalMat</code> and let it run inside RANSAC.
      </p>
      <GoesWrong
        title="Eight-point algorithm on raw pixels"
        symptom={<>You wrote the linear solve yourself, and <M>{String.raw`F`}</M> looks plausible: rank 2, the equation residual on the training matches is small. But the epipolar lines it predicts for new points miss their true matches by tens of pixels. In a synthetic run (1920 by 1080 image, 20 matches, 1 px noise) the true matches lay a median 12 px from their epipolar lines without normalization and under 1 px with it.</>}
        cause={<>A raw row of <M>A</M> mixes entries of size <M>{String.raw`u_2 u_1 \approx 10^6`}</M> with an entry equal to 1. The least stretched direction of such a lopsided matrix is dominated by rounding and by noise in the large columns, so a tiny change in the data swings the answer. Hartley's paper measures this as a condition number, ratio of largest to smallest stretch.</>}
        fix={<>Normalize each image's points (zero mean, mean distance <M>{String.raw`\sqrt 2`}</M>), solve, enforce rank 2, then undo with <M>{String.raw`F = T_2^\top F_n T_1`}</M>. Library calls such as <code>cv2.findFundamentalMat(..., cv2.FM_8POINT)</code> already normalize inside, so this bug lives in hand-written code. Always test the result on matches you did not fit: measure the point-to-line distance in pixels.</>}
      />
      <p>
        To score a match against <M>{String.raw`F`}</M>, <M>{String.raw`x_2^\top F x_1`}</M> alone is not in pixels. Use the <em>epipolar distance</em>, the distance from <M>{String.raw`x_2`}</M> to the line <M>{String.raw`F x_1`}</M>, or the <em><Term id="sampson-error">Sampson error</Term></em>, the first-order approximation of the geometric reprojection error:
      </p>
      <Math label="(3)">{String.raw`e_S = \frac{(x_2^\top F x_1)^2}{(F x_1)_1^2 + (F x_1)_2^2 + (F^\top x_2)_1^2 + (F^\top x_2)_2^2}`}</Math>
      <p>
        <code>findEssentialMat</code> and <code>findFundamentalMat</code> threshold something close to this, in pixels, with the <code>threshold</code> argument (typically 1 px).
      </p>
      <Code lang="python" file="epipolar_check.py">{String.raw`
import cv2
import numpy as np

rng = np.random.default_rng(0)
K = np.array([[800., 0, 320], [0, 800., 240], [0, 0, 1]])
R, _ = cv2.Rodrigues(np.array([0.0, 0.2, 0.0]))                  # yaw 11.5 degrees
t = np.array([-0.5, 0.0, 0.1])                                   # X2 = R X1 + t
skew = lambda v: np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]])

E = skew(t) @ R                                                  # E = [t]x R
F = np.linalg.inv(K).T @ E @ np.linalg.inv(K)                    # F = K^-T E K^-1
print("rank(F) =", np.linalg.matrix_rank(F), "  singular values of E:", np.linalg.svd(E)[1].round(4))

X1 = np.c_[rng.uniform(-2, 2, 50), rng.uniform(-1, 1, 50), rng.uniform(4, 9, 50)]
X2 = X1 @ R.T + t
proj = lambda X: (X @ K.T)[:, :2] / (X @ K.T)[:, 2:]
x1, x2 = proj(X1), proj(X2)
h1, h2 = np.c_[x1, np.ones(50)], np.c_[x2, np.ones(50)]
print("max |x2^T F x1| =", np.abs(np.einsum("ni,ij,nj->n", h2, F, h1)).max())

# Epipolar line in image 2: l2 = F x1 (cv2 returns it normalized as a, b, c with a^2 + b^2 = 1)
l2 = (F @ h1[0]); l2 /= np.hypot(l2[0], l2[1])
cv_l2 = cv2.computeCorrespondEpilines(x1[:1].reshape(-1, 1, 2).astype(np.float32), 1, F)[0, 0]
print("l2 mine :", l2.round(4), "\nl2 cv2  :", cv_l2.round(4), "(same up to sign)")
print("distance of the true match to l2 (px):", abs(l2 @ h2[0]).round(6))

# Eight-point estimate from pixels only, then compare with the truth
F8, _ = cv2.findFundamentalMat(x1, x2, cv2.FM_8POINT)
F8 /= np.linalg.norm(F8); Fn = F / np.linalg.norm(F)
print("F from 8 points matches truth up to sign and scale:", np.allclose(F8, Fn, atol=1e-4) or np.allclose(F8, -Fn, atol=1e-4))

# Epipoles: F e1 = 0 and F^T e2 = 0; e2 is the image of camera 1's centre, K t
e1 = np.linalg.svd(F)[2][-1]; e2 = np.linalg.svd(F.T)[2][-1]
print("e2 (pixels):", (e2[:2] / e2[2]).round(1), "  K t:", ((K @ t)[:2] / (K @ t)[2]).round(1))
print("e1 (pixels):", (e1[:2] / e1[2]).round(1))
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step><M>{String.raw`E = [t]_\times R`}</M> and <M>{String.raw`F = K^{-\top} E K^{-1}`}</M> are built straight from the definitions, with <M>{String.raw`R`}</M> a 0.2 rad yaw and <M>{String.raw`t = (-0.5, 0, 0.1)`}</M>. The rank of <M>{String.raw`F`}</M> is 2 and the singular values of <M>{String.raw`E`}</M> are (0.5099, 0.5099, 0), where 0.5099 is <M>{String.raw`\lVert t \rVert`}</M>.</Walk.Step>
        <Walk.Step>For 50 random 3D points, the largest <M>{String.raw`|x_2^\top F x_1|`}</M> is 8e-17: zero to machine precision. That check is worth running on any F you compute, because a sign slip gives a large number.</Walk.Step>
        <Walk.Step><M>{String.raw`l_2 = F x_1`}</M>, normalized so <M>{String.raw`a^2 + b^2 = 1`}</M>, equals what <code>cv2.computeCorrespondEpilines</code> returns, and the true match is 0 px from it.</Walk.Step>
        <Walk.Step><code>cv2.findFundamentalMat(x1, x2, cv2.FM_8POINT)</code> recovers the true <M>{String.raw`F`}</M> up to sign and scale from the 50 noise-free matches.</Walk.Step>
        <Walk.Step>The epipole <M>{String.raw`e_2`}</M> from the SVD of <M>{String.raw`F^\top`}</M> equals <M>{String.raw`K t`}</M> projected to pixels, (−3680, 240). It is far outside the 640 × 480 image because the baseline is nearly sideways, which is typical.</Walk.Step>
      </Walk>

      <ReadingPaper
        paper="In Defense of the Eight-Point Algorithm (Hartley, IEEE TPAMI 19(6), 1997)"
        href="https://doi.org/10.1109/34.601246"
        read={[
          <Fragment key="r1">Section 2 (Outline of the Eight-Point Algorithm), with 2.2 Linear Solution and 2.3 The Singularity Constraint: the whole algorithm of this page in two steps.</Fragment>,
          <Fragment key="r2">Section 5.1 (Isotropic Scaling): the normalization recipe, three numbered steps. Then the plots of Section 7.3, Figures 6 and 8, which are the entire evidence.</Fragment>,
          <Fragment key="r3">Section 8 (Conclusions) for the author's summary.</Fragment>,
        ]}
        skip={[
          <Fragment key="s1">Section 4 (Condition of the System of Equations) on a first read. It is the theory behind the fix and uses eigenvalue interlacing. Take its message: a badly scaled matrix makes the answer swing with tiny changes of the data.</Fragment>,
          <Fragment key="s2">Section 5.2 and Section 6 (non-isotropic scaling, scaling in stage 2) and Section 7.1, the catalogue of eight iterative competitors.</Fragment>,
        ]}
        notation={[
          [<M key="a">{String.raw`\mathbf u' \leftrightarrow \mathbf u`}</M>, <M key="a2">{String.raw`x_2 \leftrightarrow x_1`}</M>, 'a match, as homogeneous pixels; the paper writes u′ᵀ F u = 0'],
          [<M key="b">F</M>, <M key="b2">F</M>, 'the fundamental matrix, singular (rank 2)'],
          [<M key="c">A</M>, <M key="c2">A</M>, 'the matrix of equations, one row per match, with A f = 0'],
          [<M key="d">{String.raw`\mathbf f`}</M>, <M key="d2">{String.raw`\mathbf f`}</M>, 'the nine entries of F as a vector'],
          [<M key="e">{String.raw`T,\ T'`}</M>, <M key="e2">{String.raw`T_1,\ T_2`}</M>, 'the translate-and-scale transforms applied to image 1 and image 2'],
          ['"stage 1 / stage 2"', 'solve step / rank-2 step', 'the two steps of the algorithm; Figure 7 normalizes each separately'],
        ]}
        keyFigure={<p>Figure 8 (Section 7.3.3): five small plots, one per image pair (House, Statue, Museum, Calibration, Corridor). The horizontal axis is the number of matches N used to fit F, from 8 upward. The vertical axis is the average distance in pixels from the other points to their epipolar lines. Two curves per plot, unnormalized above and normalized below. Look at how far apart they are for few matches and for the noisier image pairs, and notice the Y scales differ between plots.</p>}
        claims={[
          ['Normalizing makes the linear system far better conditioned.', 'Figure 6 (House): on its log axis the condition number with normalization sits many orders of magnitude below the unnormalized one, for every number of matches.'],
          ['Normalized eight-point beats unnormalized on every image pair.', 'Figure 8: on House the unnormalized error stays around 7 to 11 px while the normalized one falls to about 1 px once N is about 12 or more.'],
          ['The normalized algorithm is close to the best iterative method.', 'Section 7.3.4 and Figure 9: "in all cases the normalized eight-point algorithm performs almost as well as the optimal algorithm" (minimizing point displacement).'],
        ]}
      />

      <H3>Recovering pose and triangulating</H3>
      <p>
        An <M>{String.raw`E`}</M> matrix holds the relative pose. Take its SVD, <M>{String.raw`E = U\,\mathrm{diag}(s, s, 0)\,V^\top`}</M>, with <M>{String.raw`U`}</M> and <M>{String.raw`V`}</M> rotations (flip a column's sign if a determinant is negative). With
      </p>
      <Math>{String.raw`W = \begin{bmatrix} 0 & -1 & 0 \\ 1 & 0 & 0 \\ 0 & 0 & 1 \end{bmatrix}`}</Math>
      <p>
        the pose is one of four combinations:
      </p>
      <Math label="(4)">{String.raw`R \in \{\,U W V^\top,\; U W^\top V^\top\,\}, \qquad t \in \{\,+u_3,\; -u_3\,\}`}</Math>
      <p>
        where <M>{String.raw`u_3`}</M> is the last column of <M>{String.raw`U`}</M>, the left null vector of <M>{String.raw`E`}</M>. Why four? <M>{String.raw`E`}</M> only fixes the baseline <em>line</em> (so <M>{String.raw`t`}</M> and <M>{String.raw`-t`}</M> both fit: the sign of <M>{String.raw`E`}</M> is arbitrary) and a rotation ambiguity about the baseline (the two rotations <M>{String.raw`R_a`}</M> and <M>{String.raw`R_b`}</M> differ by a 180 degree turn about it, the "twisted pair"). Only one combination puts the scene in front of both cameras.
      </p>
      <Fig wide caption={<><strong>The four decompositions.</strong> Triangles point along each camera's viewing direction. The triangulated point is in front of both cameras only in A. Reversing t (B) puts it behind both. Twisting camera 2 by 180 degrees about the baseline (C, D) puts it behind one.</>}>
        <FourPosesFig />
      </Fig>
      <p>
        The <em><Term id="cheirality-check">cheirality check</Term></em> (physical points have positive depth) picks the right one: triangulate a few matches with each candidate and keep the candidate whose points have <M>{String.raw`Z > 0`}</M> in both cameras. <code>cv2.recoverPose</code> does this for you and returns the number of points that passed.
      </p>
      <Code lang="python" file="four_candidates.py">{String.raw`
import numpy as np

rng = np.random.default_rng(1)
K = np.array([[800., 0, 320], [0, 800., 240], [0, 0, 1]])
c, s = np.cos(0.2), np.sin(0.2)
R_true = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])       # yaw 0.2 rad
t_true = np.array([-0.5, 0.0, 0.05])
skew = lambda v: np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]])
E = skew(t_true) @ R_true                                      # E = [t]x R

# E has singular values (s, s, 0).
print("singular values of E:", np.linalg.svd(E)[1].round(4))

# --- the four candidates -----------------------------------------------------
U, _, Vt = np.linalg.svd(E)
if np.linalg.det(U) < 0: U[:, 2] *= -1
if np.linalg.det(Vt) < 0: Vt[2] *= -1
W = np.array([[0, -1, 0], [1, 0, 0], [0, 0, 1]])
Ra, Rb = U @ W @ Vt, U @ W.T @ Vt
tu = U[:, 2]
cands = [(Ra, tu), (Ra, -tu), (Rb, tu), (Rb, -tu)]

# --- cheirality: triangulate one point with each candidate ------------------------
def triangulate(P1, P2, a, b):
    A = np.vstack([a[0] * P1[2] - P1[0], a[1] * P1[2] - P1[1], b[0] * P2[2] - P2[0], b[1] * P2[2] - P2[1]])
    X = np.linalg.svd(A)[2][-1]
    return X[:3] / X[3]

X1 = np.c_[rng.uniform(-1, 1, 20), rng.uniform(-1, 1, 20), rng.uniform(4, 8, 20)]
X2 = X1 @ R_true.T + t_true
pix = lambda X: (X @ K.T)[:, :2] / (X @ K.T)[:, 2:]
x1, x2 = pix(X1), pix(X2)
P1 = K @ np.hstack([np.eye(3), np.zeros((3, 1))])

print("\ncandidate  det(R)  in front of cam1  in front of cam2")
for i, (R, t) in enumerate(cands):
    P2 = K @ np.hstack([R, t[:, None]])
    Xs = np.array([triangulate(P1, P2, a, b) for a, b in zip(x1, x2)])
    z1 = (Xs[:, 2] > 0).sum()
    z2 = ((Xs @ R.T + t)[:, 2] > 0).sum()
    ok = " <- cheirality picks this" if z1 == 20 and z2 == 20 else ""
    print(f"   {i}       {np.linalg.det(R):+.0f}        {z1:2d}/20            {z2:2d}/20 {ok}")

best = cands[0]
for R, t in cands:
    P2 = K @ np.hstack([R, t[:, None]])
    Xs = np.array([triangulate(P1, P2, a, b) for a, b in zip(x1, x2)])
    if (Xs[:, 2] > 0).all() and ((Xs @ R.T + t)[:, 2] > 0).all():
        best = (R, t)
print("\nrotation matches truth:", np.allclose(best[0], R_true, atol=1e-6))
print("t / |t|:", best[1].round(4), " true t / |t|:", (t_true / np.linalg.norm(t_true)).round(4))
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>The singular values of <M>{String.raw`E`}</M> are (0.5025, 0.5025, 0), as predicted.</Walk.Step>
        <Walk.Step>The four candidates are <M>{String.raw`(R_a, u_3), (R_a, -u_3), (R_b, u_3), (R_b, -u_3)`}</M>, all proper rotations with <M>{String.raw`\det R = +1`}</M>. The columns of <code>U</code> and rows of <code>Vt</code> are sign-fixed first.</Walk.Step>
        <Walk.Step>Each candidate triangulates the same 20 matches. The first has 0 of 20 points in front of either camera. The second has 20 of 20 in front of both, so the cheirality test selects it. The third and fourth are mixed: 7 and 13, then 13 and 7, the twisted pair.</Walk.Step>
        <Walk.Step>The selected rotation equals the true one, and <M>{String.raw`t/\lVert t \rVert`}</M> equals the true direction (−0.995, 0, 0.0995).</Walk.Step>
      </Walk>
      <p>
        <strong>Scale.</strong> A photo pair of a dollhouse taken with a 1 cm baseline, 1 m away, has exactly the same pixels as a pair of a real house taken with a 1 m baseline, 100 m away. Multiply every 3D point and <M>{String.raw`t`}</M> by the same number and every ray, angle and pixel stays put. Two views contain angles, not lengths, so the scale ambiguity cannot be removed from the images alone. The translation is only a direction: <M>{String.raw`E`}</M> is defined up to scale, and so is <M>{String.raw`t`}</M>. Triangulate with <M>{String.raw`\lVert t \rVert = 1`}</M> and you get a 3D reconstruction that is correct up to one global scale factor. Fix it with any known metric quantity: the baseline of a calibrated rig, a known object length, or a metric depth from a sensor or a monocular depth model (<Link to="/course/08-depth-and-3d">module 08</Link>). The food case study fixes scale this way in <Link to="/deep/food/04-volume">from depth to volume</Link>.
      </p>
      <p>
        <strong><Term id="triangulation">Triangulation</Term>.</strong> Given <M>{String.raw`P_1`}</M>, <M>{String.raw`P_2`}</M> and a match <M>{String.raw`(x_1, x_2)`}</M>, find <M>{String.raw`X`}</M>. Each view gives <M>{String.raw`x \simeq P X`}</M>, which is two linear equations after eliminating the scale: with <M>{String.raw`p_i^\top`}</M> the rows of <M>{String.raw`P`}</M>,
      </p>
      <Math label="(5)">{String.raw`\begin{bmatrix} u_1 p_{1,3}^\top - p_{1,1}^\top \\ v_1 p_{1,3}^\top - p_{1,2}^\top \\ u_2 p_{2,3}^\top - p_{2,1}^\top \\ v_2 p_{2,3}^\top - p_{2,2}^\top \end{bmatrix} X = 0`}</Math>
      <p>
        Four equations, four unknowns up to scale: the right singular vector of the smallest singular value is the homogeneous <M>{String.raw`X`}</M> (the same recipe as for <M>F</M> above: the direction the stacked matrix stretches least). The picture behind it: each pixel defines a ray from its camera center, and with noise the two rays pass close to each other without touching, so we choose the point that is closest to both. This linear (DLT) result is then often refined by minimizing the reprojection error, a small nonlinear least squares. In OpenCV, <code>cv2.triangulatePoints(P1, P2, pts1, pts2)</code> takes the two 3 × 4 projection matrices and the points as <em>2 × N float</em> arrays (note: not N × 2), and returns a <em>4 × N homogeneous</em> array. Divide by the last row.
      </p>
      <GoesWrong
        title="cv2.triangulatePoints with N by 2 points, or without the division"
        symptom="No error is raised, but the output has the wrong shape (4 by 2 for 3 or for 500 matches) and the points are nonsense. If the shape is right but you skip the division, the 'points' are tiny numbers such as (-0.04, -0.02, -0.98) where the true point is (0.2, 0.1, 5.0)."
        cause={<>OpenCV reads the point arrays as 2 rows (the <M>u</M> values and the <M>v</M> values) by N columns. An N by 2 array is read as 2 points of N coordinates, and the function does not complain. Its output is homogeneous: the 4th row is the scale, not a coordinate.</>}
        fix={<>Pass <code>pts1.T</code> and <code>pts2.T</code> (2 by N, <code>float</code>), keep the output as <code>Xh</code> and compute <code>(Xh[:3] / Xh[3]).T</code>. Check the shape and that the median depth is positive and plausible. Remember the scale of the result is the scale of <M>t</M>, which is 1 if you took it from <code>recoverPose</code>.</>}
      />
      <p>
        <strong>When triangulation is good.</strong> The rays from two cameras intersect at an angle. A small baseline gives a small angle between the rays: a pixel error tilts each ray by a small angle, and when the rays are nearly parallel the point where they meet slides a long way along them. The result is a long thin uncertainty ellipsoid along the viewing ray, and noisy depth. The size is the stereo result of the next section, error about <M>{String.raw`Z^2/(f B)`}</M> times the pixel error: halve the baseline and the depth error doubles. A wide baseline gives accurate depth, but the appearance changes more, so matching is harder. SfM pipelines pick image pairs with enough parallax for exactly this reason.
      </p>
      <Code lang="python" file="two_view_pose.py">{String.raw`
import cv2
import numpy as np

rng = np.random.default_rng(0)

# --- 1. A synthetic scene and two cameras -----------------------------------
K = np.array([[800., 0, 320], [0, 800., 240], [0, 0, 1]])
X1 = np.c_[rng.uniform(-2, 2, 200), rng.uniform(-1.5, 1.5, 200), rng.uniform(4, 9, 200)]  # points in camera-1 coordinates

R_true, _ = cv2.Rodrigues(np.array([0.02, 0.15, -0.03]))      # camera 2 yawed about 8.6 degrees
t_true = np.array([[-0.8], [0.05], [0.1]])                    # X2 = R X1 + t   (metric: 0.81 m baseline)
X2 = X1 @ R_true.T + t_true.T

def project(K, X):
    p = X @ K.T
    return p[:, :2] / p[:, 2:]

x1 = project(K, X1) + rng.normal(0, 0.3, (200, 2))            # 0.3 px pixel noise
x2 = project(K, X2) + rng.normal(0, 0.3, (200, 2))
out = rng.random(200) < 0.2                                   # 20 percent wrong matches
x2[out] = rng.uniform([0, 0], [640, 480], (out.sum(), 2))

# --- 2. E with RANSAC, then the pose ----------------------------------------
E, mask = cv2.findEssentialMat(x1, x2, K, method=cv2.RANSAC, prob=0.999, threshold=1.0)
n_in, R, t, mask_pose = cv2.recoverPose(E, x1, x2, K, mask=mask.copy())
keep = mask.ravel() > 0
print(f"E inliers: {keep.sum()} of 200;  true outliers that slipped in: {int((out & keep).sum())} of {out.sum()}")
print("recoverPose points in front of both cameras:", n_in)

# R, t from recoverPose have the SAME meaning as ours: X2 = R X1 + t, with |t| = 1.
ang = np.degrees(np.arccos(np.clip((np.trace(R.T @ R_true) - 1) / 2, -1, 1)))
t_dir = (t_true / np.linalg.norm(t_true)).ravel()
print(f"rotation error {ang:.3f} deg;  t = {t.ravel().round(4)} (|t| = {np.linalg.norm(t):.3f}),  true direction {t_dir.round(4)}")

# --- 3. Epipolar constraint check: x2^T F x1 for inliers --------------------
F = np.linalg.inv(K).T @ E @ np.linalg.inv(K)
h1 = np.c_[x1, np.ones(200)]
h2 = np.c_[x2, np.ones(200)]
res = np.abs(np.einsum("ni,ij,nj->n", h2, F, h1))
print("median |x2^T F x1| inliers:", f"{np.median(res[mask.ravel() > 0]):.2e}", " outliers:", f"{np.median(res[out]):.2e}")

# --- 4. Triangulate with cv2.triangulatePoints -------------------------------
P1 = K @ np.hstack([np.eye(3), np.zeros((3, 1))])
P2 = K @ np.hstack([R, t])
good = keep
Xh = cv2.triangulatePoints(P1, P2, x1[good].T, x2[good].T)      # inputs 2xN, output 4xN homogeneous
Xe = (Xh[:3] / Xh[3]).T                                           # up to the scale of t (|t| = 1)

# Recover metric scale from one known length: the true baseline.
scale = np.linalg.norm(t_true)
Xm = Xe * scale
err = np.linalg.norm(Xm - X1[good], axis=1)
print(f"3D error after fixing scale with the 0.81 m baseline: median {np.median(err)*100:.1f} cm, 90th percentile {np.percentile(err, 90)*100:.1f} cm")

# Reprojection error of the triangulated points in both views
def reproj(P, X, x):
    p = np.c_[X, np.ones(len(X))] @ P.T
    return np.linalg.norm(p[:, :2] / p[:, 2:] - x, axis=1)
print("mean reprojection error (px):", round(float(reproj(P1, Xe, x1[good]).mean()), 3), round(float(reproj(P2, Xe, x2[good]).mean()), 3))
print("points with positive depth in both cameras:", int(((Xe[:, 2] > 0) & ((Xe @ R.T + t.T)[:, 2] > 0)).sum()), "of", int(good.sum()))
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>We synthesize 200 3D points 4 to 9 m ahead of camera 1, a camera-2 pose with a small yaw and a 0.81 m baseline, and project with <M>{String.raw`K`}</M>. Pixel noise is 0.3 px, and 20 percent of the matches in view 2 are replaced by random pixels.</Walk.Step>
        <Walk.Step><code>findEssentialMat(..., RANSAC, 0.999, 1.0)</code> keeps 156 matches, of which only 1 of the 43 planted outliers slipped in. <code>recoverPose</code> reports 156 points in front of both cameras.</Walk.Step>
        <Walk.Step>The recovered rotation is within 0.23 degrees of the truth. The translation has norm exactly 1.0 and the direction (−0.991, 0.078, 0.107) against the true (−0.990, 0.062, 0.124): a few degrees of error in the small components, which is normal for a modest baseline at 4 to 9 m.</Walk.Step>
        <Walk.Step>The median <M>{String.raw`|x_2^\top F x_1|`}</M> is 3e-4 for inliers and 0.12 for outliers: the residual separates them.</Walk.Step>
        <Walk.Step><code>triangulatePoints</code> with <code>x1[good].T</code> (2 × N) returns 4 × N. Dividing by the last row gives 3D points with <M>{String.raw`\lVert t \rVert = 1`}</M>. Multiplying by the true baseline 0.81 m gives metric points: median error 20 cm and 90th percentile 36 cm at 4 to 9 m depth, while the reprojection error is only 0.2 px. Small pixel errors turn into big depth errors at this range, as the stereo section quantifies.</Walk.Step>
      </Walk>
      <p>
        <strong>Localizing a new camera: PnP.</strong> Once you have 3D points, a new image needs no more two-view geometry. With 2D to 3D correspondences, <em><Term id="pnp">Perspective-n-Point</Term></em> solves for the pose directly: at least 3 points (with a fourth to disambiguate), in practice a RANSAC loop over minimal sets. <code>cv2.solvePnPRansac(X, x, K, dist)</code> returns <code>rvec</code> (Rodrigues) and <code>tvec</code> with <M>{String.raw`X_c = R X_w + t`}</M>, and the inliers. The camera center is <M>{String.raw`C = -R^\top t`}</M>. This is the step that grows an SfM model image by image.
      </p>
      <Code lang="python" file="pnp.py">{String.raw`
import cv2
import numpy as np

rng = np.random.default_rng(5)
K = np.array([[800., 0, 320], [0, 800., 240], [0, 0, 1]])
Xw = np.c_[rng.uniform(-1, 1, 60), rng.uniform(-1, 1, 60), rng.uniform(4, 7, 60)]   # known 3D map points (world frame)
rvec_true = np.array([0.05, -0.2, 0.02]); t_true = np.array([0.3, -0.1, 0.5])
x, _ = cv2.projectPoints(Xw, rvec_true, t_true, K, None)
x = x.reshape(-1, 2) + rng.normal(0, 0.5, (60, 2))
x[:12] = rng.uniform([0, 0], [640, 480], (12, 2))                                   # 20 percent bad 2D-3D matches

ok, rvec, tvec, inl = cv2.solvePnPRansac(Xw, x, K, None, reprojectionError=2.0, iterationsCount=200)
R, _ = cv2.Rodrigues(rvec)
C = -R.T @ tvec                                                                     # camera center in the world
print("inliers:", len(inl), " rvec error:", np.abs(rvec.ravel() - rvec_true).max().round(4), " t error:", np.abs(tvec.ravel() - t_true).max().round(4))
print("camera center C = -R^T t:", C.ravel().round(3))
`}</Code>
      <Walk>
        <Walk.Step>60 known 3D points are projected with a known pose and 0.5 px noise, and 12 of them are replaced by random pixels.</Walk.Step>
        <Walk.Step><code>solvePnPRansac</code> keeps 48 inliers (exactly the 48 clean points), recovers <code>rvec</code> within 0.001 rad and <code>tvec</code> within 5 mm. The camera center is printed as <M>{String.raw`-R^\top t`}</M>, not <M>{String.raw`t`}</M>.</Walk.Step>
      </Walk>

      <GoDeeper to="/course/07b-tracking-and-3d-from-motion#infinitesimal-versus-finite-triangulation">The advanced page compares triangulation from small motions with the finite two-view case used here.</GoDeeper>

      <H3>Stereo and disparity</H3>
      <p>
        Stereo is two-view geometry with the camera arrangement chosen to make matching easy. <em><Term id="stereo-rectification">Rectification</Term></em> warps both images (with two homographies) so that the optical axes become parallel, the image planes coplanar and the epipolar lines horizontal and at the same row. The epipoles go to infinity (the case from the widget with <M>{String.raw`t_z = 0`}</M> and no yaw). A match then has the same <M>{String.raw`v`}</M> in both images and differs only in <M>{String.raw`u`}</M>. <code>cv2.stereoRectify</code> computes the rectifying rotations and projection matrices from the calibration, and <code>cv2.initUndistortRectifyMap</code> with <code>cv2.remap</code> applies them.
      </p>
      <p>
        The horizontal shift is the <em><Term id="disparity">disparity</Term></em> <M>{String.raw`d = u_L - u_R`}</M> (positive for points in front of the rig). Similar triangles on the rig give depth directly:
      </p>
      <Math label="(6)">{String.raw`Z = \frac{f_x B}{d}`}</Math>
      <Fig caption={<><strong>A rectified rig from above.</strong> The two cameras are B apart and look up the page. A point at depth Z lands at uL in the left image and uR in the right. Similar triangles give d / B = f / Z.</>}>
        <StereoRigFig />
      </Fig>
      <p>
        Worked numbers: <M>{String.raw`f_x = 800`}</M> px and <M>{String.raw`B = 0.12`}</M> m give <M>{String.raw`f_x B = 96`}</M> px·m. A disparity of 24 px means <M>{String.raw`Z = 96/24 = 4`}</M> m, and 8 px means 12 m. Disparity is inversely proportional to depth, so near objects move a lot between the images and far ones barely move.
      </p>
      <p>
        <strong>Why far points are noisy.</strong> Differentiate <M>{String.raw`Z = f_x B / d`}</M>: <M>{String.raw`\mathrm{d}Z = -\frac{f_x B}{d^2}\,\mathrm{d}d = -\frac{Z^2}{f_x B}\,\mathrm{d}d`}</M>. A fixed disparity error therefore costs depth error that grows with <M>{String.raw`Z^2`}</M>. In plain terms: disparity shrinks like <M>{String.raw`1/Z`}</M>, so far points have only a few pixels of disparity and half a pixel is a large share of it. At 12 m the disparity below is 8 px and half a pixel is 6 percent of it; at 1 m it is 96 px and half a pixel is 0.5 percent.
      </p>
      <Table label="Depth error for a 0.5 px disparity error (f = 800 px, B = 0.12 m)">
        <thead><tr><th>Depth Z</th><th>Disparity d</th><th>Depth error</th></tr></thead>
        <tbody>
          <tr><td className="num">1 m</td><td className="num">96 px</td><td className="num">0.005 m</td></tr>
          <tr><td className="num">2 m</td><td className="num">48 px</td><td className="num">0.021 m</td></tr>
          <tr><td className="num">4 m</td><td className="num">24 px</td><td className="num">0.083 m</td></tr>
          <tr><td className="num">6 m</td><td className="num">16 px</td><td className="num">0.188 m</td></tr>
          <tr><td className="num">12 m</td><td className="num">8 px</td><td className="num">0.750 m</td></tr>
        </tbody>
      </Table>
      <p>
        To double the usable range at a given accuracy, double <M>{String.raw`f_x B`}</M>: a longer baseline or a longer focal length. A longer baseline has the same trade-off as before: more occlusion and a larger disparity search range.
      </p>
      <p>
        <strong>Finding disparity.</strong> <em><Term id="block-matching">Block matching</Term></em> slides a small window along the row and picks the shift with the lowest cost (sum of absolute differences). It is fast but noisy and fails on flat regions. <em><Term id="semi-global-matching">Semi-global matching</Term></em> (SGM, <code>cv2.StereoSGBM_create</code>) adds a smoothness prior: it aggregates the matching cost along 8 or 16 scanline directions with a small penalty <code>P1</code> for a 1 px disparity change and a larger <code>P2</code> for a jump, then takes the best disparity per pixel. It gives dense, smooth maps at a modest cost. Known failure cases: <em>occlusion</em> (a pixel visible to one camera only has no match), <em>textureless</em> regions (nothing to match) and repeated patterns. The standard check is the <em>left-right consistency</em> test: compute disparity both ways and drop pixels that disagree (<code>disp12MaxDiff</code> in SGBM).
      </p>
      <Code lang="python" file="stereo_sgbm.py">{String.raw`
import cv2
import numpy as np

rng = np.random.default_rng(0)
H, W = 240, 320
# Random-dot texture, and a disparity map: a background plane at 8 px with a raised box at 24 px.
tex = rng.integers(0, 256, (H, W + 40), dtype=np.uint8)
disp = np.full((H, W), 8, np.int32)
disp[80:170, 110:230] = 24

# Build the right image from the left: right(u - d) = left(u).  (d = u_left - u_right > 0)
left = tex[:, :W].copy()
right = np.zeros_like(left)
for v in range(H):
    for u in range(W):
        ur = u - disp[v, u]
        if 0 <= ur < W:
            right[v, ur] = left[v, u]
right[right == 0] = rng.integers(0, 256, (right == 0).sum(), dtype=np.uint8)   # fill disocclusions with texture

sgbm = cv2.StereoSGBM_create(minDisparity=0, numDisparities=48, blockSize=5,
                             P1=8 * 5 * 5, P2=32 * 5 * 5, uniquenessRatio=10,
                             disp12MaxDiff=1, mode=cv2.STEREO_SGBM_MODE_SGBM_3WAY)
d = sgbm.compute(left, right).astype(np.float32) / 16.0       # fixed point with 4 fractional bits

valid = d > 0
inner = (slice(20, H - 20), slice(60, W - 20))
mae = np.abs(d - disp)[inner][valid[inner]].mean()
print(f"valid pixels: {valid[inner].mean():.1%}   mean |d - d_true| = {mae:.2f} px")
print("median disparity on box:", float(np.median(d[100:150, 140:200])), " on background:", float(np.median(d[20:60, 80:300])))

# Depth from disparity: Z = fx * B / d
fx, B = 800.0, 0.12
for name, dd in [("background", 8.0), ("box", 24.0)]:
    print(f"{name}: d = {dd:4.1f} px  ->  Z = {fx * B / dd:.2f} m")
# Depth error for a 0.5 px disparity error: dZ = Z^2 / (fx B) * dd
for Z in (2.0, 6.0):
    print(f"Z = {Z} m: 0.5 px disparity error -> dZ = {Z**2 / (fx * B) * 0.5:.3f} m")
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>A random-dot texture is shifted by a known disparity map: 8 px on the background and 24 px on a raised box. Random dots have texture everywhere, so SGM has something to lock onto. The right image is built by moving each left pixel by <M>{String.raw`d = u_L - u_R`}</M>.</Walk.Step>
        <Walk.Step><code>numDisparities=48</code> must be a multiple of 16 and larger than the biggest disparity. <code>P1</code> and <code>P2</code> follow the usual <code>8 * block^2</code> and <code>32 * block^2</code> rule for gray images.</Walk.Step>
        <Walk.Step>OpenCV returns disparity in fixed point with 4 fractional bits, so you divide by 16. 97.1 percent of pixels are valid and the mean absolute error is 0.03 px. The box has median disparity 24 and the background 8.</Walk.Step>
        <Walk.Step><M>{String.raw`Z = f_x B/d`}</M> turns these into 4.0 m and 12.0 m. The last lines reproduce the table: 0.5 px at 2 m is 2.1 cm, at 6 m it is 18.8 cm.</Walk.Step>
      </Walk>
      <GoesWrong
        title="Using StereoSGBM output as pixels"
        symptom="Every object comes out about 16 times too close. A box that is 4 m away reads as 0.25 m, and the raw disparity array has values like 384 where you expected 24."
        cause={<><code>StereoSGBM.compute</code> returns an <code>int16</code> array in fixed point with 4 fractional bits: the value is the disparity times 16. Unmatched pixels hold the marker <code>(minDisparity - 1) * 16</code>, which is -16 when <code>minDisparity</code> is 0 and a positive 144 when it is 10, so a plain <code>d &gt; 0</code> test is not a valid-pixel mask in general.</>}
        fix={<>Convert once: <code>d = sgbm.compute(L, R).astype(np.float32) / 16.0</code>, mask the invalid pixels (<code>d &gt;= minDisparity</code>), then use <M>{String.raw`Z = f_x B / d`}</M> with <M>{String.raw`f_x`}</M> in pixels of the rectified image and <M>{String.raw`B`}</M> in meters. Feeding an unrectified pair gives garbage for a different reason: the match is not on the same row, so the search scans the wrong place.</>}
      />
      <p>
        <strong>Learned stereo and active sensing.</strong> Learned stereo networks (cost-volume networks, and recent transformer-based ones) replace the matcher and handle textureless and reflective regions better, while keeping the same rectified geometry and the same <M>{String.raw`Z = f_xB/d`}</M> afterwards. For scenes with nothing to match (a white wall), active sensors project their own texture: structured light and active-stereo depth cameras, or time-of-flight sensors, which measure range directly.
      </p>

      <H3>Structure from motion</H3>
      <p>
        <em><Term id="structure-from-motion">Structure from motion</Term></em> (SfM) reconstructs the 3D structure and all camera poses from an unordered collection of photos. The classic incremental pipeline chains the pieces from this module:
      </p>
      <Fig wide caption={<><strong>Incremental SfM.</strong> Features and matches are verified geometrically, a good initial pair seeds the model with E and triangulation, and the model then grows one image at a time: PnP registers the image, new points are triangulated and bundle adjustment refines everything.</>}>
        <SfmPipelineFig />
      </Fig>
      <p>
        Verification matters: each image pair is tested with RANSAC on <M>{String.raw`E`}</M>, <M>{String.raw`F`}</M> or <M>{String.raw`H`}</M>, and pairs without enough inliers are dropped, which removes most false matches before anything is built. The initial pair should have many inliers and a wide enough baseline. The loop then registers the next image (PnP on the points it shares with the model), triangulates points seen in two or more images, and refines.
      </p>
      <p>
        <strong><Term id="bundle-adjustment">Bundle adjustment</Term></strong> is the refinement. It minimizes the total reprojection error over all cameras <M>{String.raw`i`}</M> and 3D points <M>{String.raw`j`}</M> at once:
      </p>
      <Math label="(7)">{String.raw`\min_{\{K_i, R_i, t_i\},\, \{X_j\}} \;\sum_{(i,j)\,\text{observed}} \rho\Big( \big\lVert\, x_{ij} - \pi(K_i, R_i, t_i, X_j) \,\big\rVert^2 \Big)`}</Math>
      <p>
        Here <M>{String.raw`\pi`}</M> is the projection of module 01, and <M>{String.raw`\rho`}</M> is a robust loss (Huber or Cauchy) that stops a few bad tracks from distorting the result. A real problem has thousands of cameras and millions of points, but each point only appears in a few cameras, so the normal equations are sparse and are solved with Levenberg-Marquardt using the Schur complement trick (eliminate the points, solve a small camera system). Two details to know. First, the solution has <em>gauge freedom</em>: a global rotation, translation and scale (7 degrees of freedom) leave the error unchanged, so one camera is fixed and a scale is set by convention (the first baseline is 1, or a known length). Second, accuracy is measured in reprojection pixels, not in metric units, until scale is fixed externally.
      </p>
      <p>
        <strong>Tools.</strong> COLMAP is the standard open-source <em>incremental</em> SfM and multi-view stereo system. GLOMAP is a <em>global</em> SfM system: instead of adding images one at a time, it estimates all rotations and positions jointly from the pairwise geometry, which is faster on large sets. The output of SfM is a set of camera poses and a sparse point cloud. What comes next is dense reconstruction (multi-view stereo), or NeRF and Gaussian-splat training that start from the SfM poses; see <Link to="/course/08-depth-and-3d">module 08</Link>.
      </p>
      <Code lang="bash" file="colmap_cli.sh">{String.raw`# needs: COLMAP installed (https://colmap.github.io). Runs feature extraction, matching and incremental SfM.
# workspace/images/ holds the photos; results land in workspace/sparse/0 (cameras.bin, images.bin, points3D.bin)
colmap automatic_reconstructor \
    --workspace_path workspace \
    --image_path workspace/images \
    --quality medium \
    --dense 0`}</Code>
      <InTheWild title="The camera poses behind NeRF and Gaussian-splat datasets">
        <p>
          Most NeRF and 3D Gaussian splatting demos start from a folder of ordinary photos, and the poses come from the SfM above. The reference Gaussian splatting code expects COLMAP's output in the training folder (<code>images/</code> plus <code>sparse/0/</code> with <code>cameras.bin</code>, <code>images.bin</code> and <code>points3D.bin</code>), and ships a <code>convert.py</code> script that runs COLMAP on your raw photos to produce it. Nerfstudio's <code>ns-process-data</code> uses COLMAP and FFmpeg for the same reason: it needs the camera pose of every image. So when a splat looks like soup, check the SfM first: if COLMAP registered only part of the images, or placed them with a large reprojection error, the training treats the poses it was given as fixed and cannot repair them. The sparse point cloud is a by-product too: the 3D Gaussian splatting paper starts its Gaussians "from sparse points produced during camera calibration".
        </p>
      </InTheWild>
      <p>
        <strong>Failure modes.</strong> Drift: small errors accumulate along a long image sequence unless the end meets the start (loop closure: matching a late image to an early one and adding that constraint). Textureless scenes (white walls, glass) give no features, repetitive scenes (identical shelves, facades) give confident wrong matches that geometric verification may accept, and pure rotation gives no baseline. Check the reprojection error and the number of registered images, and look at the cloud.
      </p>

      <H3>SLAM in one page</H3>
      <p>
        <Term id="slam">SLAM</Term> (simultaneous localization and mapping) is SfM run online: images arrive one after another, you must know where the camera is <em>now</em>, and you keep a map as you go. It splits the work across threads of different speed.
      </p>
      <Fig wide caption={<><strong>A feature-based SLAM system.</strong> Tracking runs at frame rate. Local mapping and loop closing run in the background and edit a shared map.</>}>
        <SlamFig />
      </Fig>
      <p>
        The <em>tracking</em> thread (the visual odometry front end) matches the new frame to the map, estimates the pose with PnP and decides when to add a keyframe. <em>Local mapping</em> adds keyframes and points and runs a small bundle adjustment over the recent keyframes. <em><Term id="loop-closing">Loop closing</Term></em> uses place recognition (a bag of visual words or a learned global descriptor) to notice a revisited place, computes the transform between the two visits and spreads the correction over the trajectory with a pose-graph optimization. ORB-SLAM3 is the reference open-source design of this kind, with monocular, stereo, RGB-D and visual-inertial modes.
      </p>
      <p>
        <strong>Scale.</strong> A single camera cannot recover metric scale: a monocular SLAM map is correct up to one <Term id="scale-ambiguity">unknown scale</Term>, and the scale can also drift along the trajectory. Stereo cameras (known baseline), RGB-D cameras (measured depth) and inertial sensors (gravity and acceleration in metric units) fix it. DROID-SLAM is a learned system: a recurrent network updates dense optical flow and depth, with a differentiable bundle-adjustment layer inside, and it is more robust than hand-built front ends on difficult video, at the cost of GPU compute.
      </p>
      <Table label="Which tool when">
        <thead><tr><th>Situation</th><th>Use</th><th>Why</th></tr></thead>
        <tbody>
          <tr><td>Robot, headset or phone that needs its pose now</td><td>SLAM (visual or visual-inertial)</td><td>online, real time, loop closure</td></tr>
          <tr><td>A finished photo or video set to reconstruct</td><td>Offline SfM (COLMAP, GLOMAP)</td><td>global optimization, higher accuracy, no real-time limit</td></tr>
          <tr><td>A fixed camera such as a shelf or a conveyor</td><td>Calibrate once, no SLAM</td><td>the pose never changes, a one-off calibration is enough</td></tr>
        </tbody>
      </Table>

      <H3>Where learning takes over</H3>
      <p>
        Each stage of the classical pipeline has a learned replacement. <em>Learned local features and matchers</em> such as SuperPoint (detector and descriptor) with SuperGlue or LightGlue (a network that matches two sets of keypoints using attention), and dense matchers such as LoFTR (which skips the keypoint step), survive large viewpoint and illumination changes where SIFT's matches collapse. Replace the matches and the rest of the pipeline can stay as is.
      </p>
      <p>
        Geometry stays as the <em>verifier</em>. RANSAC on learned matches removes the wrong ones, and bundle adjustment on learned tracks gives poses you can audit with reprojection error. Learned matching is therefore a drop-in upgrade to the classical back end, as in the snippet below.
      </p>
      <Code lang="python" file="learned_matches.py">{String.raw`
# needs: pip install lightglue (github.com/cvg/LightGlue) and a GPU; weights download on first run
import cv2
import torch
from lightglue import LightGlue, SuperPoint
from lightglue.utils import load_image, rbd

device = "cuda" if torch.cuda.is_available() else "cpu"
extractor = SuperPoint(max_num_keypoints=2048).eval().to(device)
matcher = LightGlue(features="superpoint").eval().to(device)

image0 = load_image("shelf_a.jpg").to(device)       # tensors in [0, 1], shape (3, H, W)
image1 = load_image("shelf_b.jpg").to(device)
feats0 = extractor.extract(image0)
feats1 = extractor.extract(image1)
matches01 = matcher({"image0": feats0, "image1": feats1})
feats0, feats1, matches01 = [rbd(x) for x in (feats0, feats1, matches01)]   # drop the batch dimension

matches = matches01["matches"]                       # (M, 2) indices into the keypoint lists
pts0 = feats0["keypoints"][matches[:, 0]].cpu().numpy()
pts1 = feats1["keypoints"][matches[:, 1]].cpu().numpy()

# The geometry stays classical: robust F with RANSAC (here MAGSAC) on the learned matches.
F, inliers = cv2.findFundamentalMat(pts0, pts1, cv2.USAC_MAGSAC, 1.0, 0.999)
print(f"{len(pts0)} learned matches, {int(inliers.sum())} geometric inliers")
`}</Code>
      <p>
        <em>Feed-forward 3D</em> goes further and skips the pipeline. DUSt3R and its successor MASt3R regress a <em><Term id="pointmap">pointmap</Term></em> (a 3D coordinate for every pixel) for a pair of images in one pass, with poses and depth following from it. VGGT extends this to many images at once and outputs camera poses, depth, pointmaps and tracks in a single forward pass. They are fast, robust to low texture and few views, and need no calibration. What they give up is the audit trail (there is no reprojection error to check) and exact metric scale, and they can be slow or memory heavy for very many images. <Link to="/course/08-depth-and-3d">Module 08</Link> covers what they replace and what they still need.
      </p>
      <Fig wide caption={<><strong>Classical versus learned reconstruction.</strong> The same outputs (poses, depth, points) from three routes. Geometry (RANSAC, bundle adjustment) can wrap learned matching. A feed-forward network replaces the pipeline altogether.</>}>
        <ClassicalVsLearnedFig />
      </Fig>
      <Note kind="key" label="A practical rule">
        <p>Use learned matches plus classical geometry when you need accuracy you can audit (survey, metrology, calibration). Use feed-forward models when you need speed and robustness on hard inputs (few views, low texture, quick previews), then verify or refine with geometry when the result drives a decision.</p>
      </Note>
      <Note kind="key" label="In practice">
        <ul>
          <li>Pick the model from the scene and the motion. A general 3D scene with a moving camera needs <M>E</M> or <M>F</M>. A flat shelf front, or a camera that only rotates, needs a homography, and <M>F</M> from those matches is arbitrary.</li>
          <li>Normalize coordinates before any DLT you write yourself, and always check an estimated <M>F</M> in pixels on matches you did not fit (epipolar distance or Sampson error). Library functions normalize for you.</li>
          <li>State where the scale comes from before you report meters: a calibrated baseline, a known object, a depth sensor. Two views alone give none.</li>
          <li>For stereo, size the baseline for the farthest object you care about: depth error grows as <M>{String.raw`Z^2/(f_x B)`}</M>. Convert SGBM output (divide by 16) and rectify first.</li>
        </ul>
      </Note>

      <TryIt>
        <li>In the epipolar explorer, set tz to 0 and yaw to 0. Pick different points and read the line: it should be horizontal at the point's row. Now press Play to sweep the yaw and watch the epipole e2 move.</li>
        <li>Increase "Shift x2 by" to 6 px with the stereo setting. What does the residual x2ᵀ F x1 equal, and how does it relate to the distance to the line? (Hint: F is scaled to unit norm, so the residual is a scaled distance.)</li>
        <li>Make tx small (0.05) and watch the epipolar lines: as the baseline shrinks, the lines for all points become more alike. Why does a small baseline make depth from triangulation hard?</li>
        <li>In <code>two_view_pose.py</code> change the pixel noise from 0.3 to 1.5 and the baseline to 0.2. How do the rotation error and the median 3D error change?</li>
        <li>In <code>stereo_sgbm.py</code> change <code>blockSize</code> to 15 and look at the error near the box edges. What are you trading?</li>
      </TryIt>

      <GoDeeper to="/course/08a-differentiable-rendering#learned-structure-from-motion-scene-coordinate-regression">The advanced page shows how scene coordinate regression replaces matching with a network that predicts 3D points directly.</GoDeeper>

      <FurtherReading
        items={[
          { title: 'OpenCV tutorial: Epipolar Geometry', href: 'https://docs.opencv.org/4.x/da/de9/tutorial_py_epipolar_geometry.html', why: 'a short script that estimates F with findFundamentalMat and draws epipolar lines on real photos.' },
          { title: 'Structure-from-Motion Revisited (Schonberger and Frahm, CVPR 2016)', href: 'https://openaccess.thecvf.com/content_cvpr_2016/html/Schonberger_Structure-From-Motion_Revisited_CVPR_2016_paper.html', why: 'the paper behind COLMAP: the incremental pipeline of this page, with the engineering that makes it robust.' },
        ]}
      />

      <Checks>
        <Check q="Given E, why are there four candidate poses and how does the cheirality test pick one? What remains unknown about t?">
          <p><M>{String.raw`E`}</M> is defined only up to scale, including sign, so <M>{String.raw`t`}</M> and <M>{String.raw`-t`}</M> give the same <M>{String.raw`E`}</M>. The SVD also yields two rotations, <M>{String.raw`R_a`}</M> and <M>{String.raw`R_b`}</M>, that differ by a 180 degree rotation about the baseline. That gives 2 × 2 = 4 combinations. Triangulating a match with each shows that only one places the point in front of both cameras (<M>{String.raw`Z > 0`}</M> in both frames): the others put it behind one or both. What stays unknown is the length of <M>{String.raw`t`}</M>: two views only give its direction, so the reconstruction is correct up to one global scale. A known baseline, a reference object or metric depth fixes it.</p>
        </Check>
        <Check q="A stereo rig has f = 800 px and B = 0.12 m. What depth error follows from a 0.5 px disparity error at Z = 2 m and at Z = 6 m?">
          <p>Use <M>{String.raw`\mathrm{d}Z = Z^2\,\mathrm{d}d / (f B)`}</M> with <M>{String.raw`fB = 96`}</M> px·m. At 2 m: <M>{String.raw`4 \times 0.5 / 96 = 0.021`}</M> m, about 2 cm. At 6 m: <M>{String.raw`36 \times 0.5 / 96 = 0.1875`}</M> m, about 19 cm. Tripling the distance multiplies the error by 9, because the error grows as <M>{String.raw`Z^2`}</M>. The disparities are 48 px at 2 m and 16 px at 6 m, so the same half-pixel error is 1 percent of the disparity in one case and 3 percent in the other.</p>
        </Check>
        <Check q="Why does the 8-point algorithm fail for a purely planar scene, and what would you estimate instead?">
          <p>When all points lie on a plane, their matches satisfy <M>{String.raw`x_2 \simeq H x_1`}</M>, and every matrix of the form <M>{String.raw`[e_2]_\times H + e_2 v^\top`}</M> satisfies the epipolar constraint for them, for any vector <M>{String.raw`v`}</M>. The 8-point system <M>{String.raw`A f = 0`}</M> then has a null space of more than one dimension, so the solution is not unique and the result is arbitrary. Estimate the homography <M>{String.raw`H`}</M> instead (with RANSAC), then decompose it into <M>{String.raw`R`}</M>, <M>{String.raw`t/d`}</M> and the plane normal <M>{String.raw`n`}</M> with <code>cv2.decomposeHomographyMat</code> (which also returns candidate solutions and needs the cheirality check). Better still, include off-plane points.</p>
        </Check>
        <Check q="You move camera 2 forward along its optical axis (tx = 0, tz &lt; 0, no rotation). Where are the epipoles, and what do the epipolar lines look like?">
          <p>The baseline points along the optical axis, so both epipoles are at the principal point of their image (for <M>{String.raw`t = (0, 0, t_z)`}</M>, <M>{String.raw`e_2 = K t \simeq (c_x, c_y, 1)`}</M>). Epipolar lines are the radial lines through the principal point: points move toward or away from the center as the camera moves forward, which is the zoom-like motion of forward travel. The same radial structure is why forward motion is the hardest case for two-view depth near the center of the image: parallax there is zero.</p>
        </Check>
      </Checks>
    </div>
  )
}
