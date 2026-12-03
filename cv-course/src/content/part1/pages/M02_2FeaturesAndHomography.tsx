import { Link } from 'react-router-dom'
import { Check, Checks, Code, Fig, FurtherReading, GoDeeper, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term, TryIt, Walk } from '../../../components'
import { laHref } from '../../laRoutes'
import { HomographyLab } from '../widgets/m02HomographyLab'
import { StructureTensorFig } from '../widgets/m02IntuitionFigs'
import { DescriptorFig, HarrisFig } from '../widgets/m02Figures'

export default function M02_2FeaturesAndHomography() {
  return (
    <div className="m02">
      <Refresher>
        <p>
          Image gradients and Sobel responses from <Link to="/course/02-1-filters-and-edges#gradients-and-edges">gradients and edges</Link> feed the corner detector, and Gaussian blur from <Link to="/course/02-1-filters-and-edges#filters-blur-sharpen-denoise">filters</Link> builds scale space. The homography section uses homogeneous coordinates (a pixel as <M>(u, v, 1)</M>, equal up to scale) from <Link to="/course/01-1-the-camera-model#homogeneous-coordinates">lesson 01.1</Link> and the matrix <M>K</M> from <Link to="/course/01-1-the-camera-model#intrinsics-k">intrinsics</Link>. The DLT step needs the SVD, refreshed in the <a href={laHref('/course/12a-svd')}>linear algebra course</a>.
        </p>
      </Refresher>
      <p>
        How do you find the same physical point in two photos, and how do you turn a set of imperfect matches into a geometric relation you can trust? This lesson takes you from corners and descriptors to a homography estimated with RANSAC.
      </p>
      <H3>Corners and keypoints</H3>
      <p>
        To match a point across two images you need a point that can be found again. Slide a small window around an image and ask how much its content changes. In a flat region, nothing changes in any direction. On an edge, nothing changes when you slide <em>along</em> the edge: this is the <em><Term id="aperture-problem">aperture problem</Term></em>, an edge pins down its position in only one direction. At a corner, the window changes whichever way it slides. Corners make good <Term id="keypoint">keypoints</Term>.
      </p>
      <p>
        The <em><Term id="structure-tensor">structure tensor</Term></em> measures this. Sum the products of gradients over a window <M>w</M>:
      </p>
      <Math label="(5)">{String.raw`M = \sum_{(u,v) \in w} \begin{bmatrix} I_u^2 & I_u I_v \\ I_u I_v & I_v^2 \end{bmatrix}`}</Math>
      <p>
        A picture makes <M>M</M> concrete. Take every pixel in the window and plot its gradient <M>(G_u, G_v)</M> as a dot. <M>M</M> summarizes the spread of that cloud of dots. Its two eigenvalues say how much the gradients vary along the cloud's two principal directions (an eigenvector of <M>M</M> is a direction that <M>M</M> only stretches, and the eigenvalue is the stretch). In a flat window every dot sits at the origin. At an edge all gradients point across the edge, so the dots lie on one line: the gradient varies in one direction only, which is the aperture problem again. At a corner there are two edge directions, and the cloud spreads along two lines.
      </p>
      <Fig caption={<><strong>Gradient clouds.</strong> Each dot is the gradient of one pixel in the window above it. The eigenvalues of <M>M</M> measure the spread along the cloud's two principal directions.</>}>
        <StructureTensorFig />
      </Fig>
      <p>
        So the eigenvalues <M>{String.raw`\lambda_1 \ge \lambda_2`}</M> of <M>M</M> are the squared gradient strengths along those two directions. Flat: both small. Edge: one large, one near zero. Corner: both large. <Term id="harris-corner">Harris</Term> avoids the eigen-decomposition with the response
      </p>
      <Math label="(6)">{String.raw`R = \det(M) - k\,\operatorname{trace}(M)^2 = \lambda_1 \lambda_2 - k(\lambda_1 + \lambda_2)^2, \qquad k \approx 0.04 \text{ to } 0.06`}</Math>
      <p>
        Worked numbers. A vertical edge in the window gives <M>{String.raw`M = \begin{bmatrix}10000 & 0\\0 & 100\end{bmatrix}`}</M>: det = 1e6, trace = 10100, so <M>{String.raw`R = 10^6 - 0.04 \cdot 1.02 \cdot 10^8 \approx -3.1 \cdot 10^6`}</M>, strongly negative. A corner gives <M>{String.raw`M = \begin{bmatrix}9000 & 2000\\2000 & 6000\end{bmatrix}`}</M>: det = 5.0e7, trace = 15000, so <M>{String.raw`R = 5.0 \cdot 10^7 - 0.04 \cdot 2.25 \cdot 10^8 = 4.1 \cdot 10^7`}</M>, strongly positive. A flat patch gives <M>{String.raw`R \approx 0`}</M>.
      </p>
      <Fig caption={<><strong>The eigenvalue plane.</strong> The Harris response is positive in the cone between the two rays (both eigenvalues large and comparable), negative along the axes (edges) and near zero at the origin (flat). Shi-Tomasi uses the simpler rule: keep points whose <em>smaller</em> eigenvalue exceeds a threshold, the dashed L.</>}>
        <HarrisFig />
      </Fig>
      <p>
        <code>cv2.goodFeaturesToTrack</code> implements Shi-Tomasi, with a quality level relative to the best corner and a minimum distance between corners. <em>FAST</em> skips derivatives entirely: a pixel is a corner if 9 or more contiguous pixels on a 16-pixel circle around it are all brighter or all darker than it by a threshold. It is extremely cheap, which is why <Term id="orb">ORB</Term> builds on it.
      </p>
      <p>
        These detectors are not scale-invariant: a corner at one zoom level is a smooth curve at another. <Term id="sift">SIFT</Term> detects keypoints in <em>scale space</em>: blur the image with a ladder of Gaussians <M>{String.raw`\sigma, k\sigma, k^2\sigma, \ldots`}</M> and subtract neighbors to get the difference of Gaussians, <M>{String.raw`D = G_{k\sigma} * I - G_\sigma * I`}</M>. This approximates the scale-normalized Laplacian of Gaussian, a band-pass filter that responds to blobs of one particular size. Keypoints are the extrema of <M>D</M> across both space and scale, so each keypoint comes with a scale.
      </p>
      <Code lang="python" file="harris_demo.py">{String.raw`
import cv2
import numpy as np

img = np.zeros((100, 100), np.uint8)
cv2.rectangle(img, (30, 30), (70, 70), 255, -1)
f = img.astype(np.float32)

# Harris by hand: R = det(M) - k trace(M)^2, with M summed over a Gaussian window.
ix = cv2.Sobel(f, cv2.CV_32F, 1, 0, ksize=3)
iy = cv2.Sobel(f, cv2.CV_32F, 0, 1, ksize=3)
w = lambda a: cv2.GaussianBlur(a, (0, 0), 1.5)
a, b, c = w(ix * ix), w(ix * iy), w(iy * iy)
k = 0.04
R = (a * c - b * b) - k * (a + c) ** 2

print("R at corner (30,30):", f"{R[30, 30]:.2e}")
print("R on top edge (30,50):", f"{R[30, 50]:.2e}   (negative: one large eigenvalue)")
print("R in flat area (50,50):", f"{R[50, 50]:.2e}")
ys, xs = np.where(R > 0.3 * R.max())
print("pixels above 0.3 Rmax cluster near corners:", sorted({(int(round(y / 10) * 10), int(round(x / 10) * 10)) for y, x in zip(ys, xs)}))

# OpenCV equivalents
H = cv2.cornerHarris(f, 3, 3, k)
print("cv2.cornerHarris max at:", np.unravel_index(H.argmax(), H.shape))
pts = cv2.goodFeaturesToTrack(img, maxCorners=4, qualityLevel=0.1, minDistance=10)
print("Shi-Tomasi corners:", sorted(map(tuple, pts.reshape(-1, 2).astype(int).tolist())))
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>The image is one white square. <code>a, b, c</code> are the window-summed products <M>{String.raw`I_u^2, I_u I_v, I_v^2`}</M> (a Gaussian window instead of a box), the three distinct entries of <M>M</M>.</Walk.Step>
        <Walk.Step>The response at a square corner is +5.4e10, on a straight edge it is −9.9e9 and in the flat interior it is exactly 0.</Walk.Step>
        <Walk.Step>Thresholding at 0.3 of the maximum leaves four clusters, at the four corners. <code>cv2.cornerHarris</code> and <code>cv2.goodFeaturesToTrack</code> find the same four points.</Walk.Step>
      </Walk>

      <H3>Descriptors: SIFT and ORB</H3>
      <p>
        A keypoint says <em>where</em>. A <Term id="feature-descriptor">descriptor</Term> says <em>what it looks like</em>, as a fixed-length vector, so that the same physical point gets similar vectors in two photos. Good descriptors are invariant to the things that change between photos (scale, in-plane rotation, brightness) and discriminative enough that different points get different vectors.
      </p>
      <p>
        <strong>SIFT</strong> takes the patch at the keypoint's scale, estimates a dominant orientation from a histogram of gradient directions, and rotates the patch to it. It then splits the patch into a 4 × 4 grid and, in each cell, builds an 8-bin histogram of gradient orientations weighted by magnitude. That is <M>{String.raw`4 \times 4 \times 8 = 128`}</M> numbers, normalized to resist brightness changes. Descriptors are compared with L2 distance. Gradients, not raw intensities, make it robust to brightness shifts, and the histograms tolerate small misregistration.
      </p>
      <p>
        <strong>ORB</strong> pairs an oriented FAST detector with <em>rotated BRIEF</em>: 256 pairs of pixel locations are sampled in the patch (rotated by the keypoint angle), and each pair contributes one bit, whether the first pixel is darker than the second. The result is a 256-bit string, 32 bytes. Comparison is <Term id="hamming-distance">Hamming distance</Term>: XOR two strings and count the 1 bits, a handful of integer instructions. ORB is much faster than SIFT and small enough to index millions of descriptors, at some cost in robustness to large viewpoint and scale changes.
      </p>
      <Fig caption={<><strong>Two ways to describe a patch.</strong> SIFT summarizes gradient directions in a grid (128 floats, 512 bytes). ORB records the outcome of 256 intensity comparisons (32 bytes).</>}>
        <DescriptorFig />
      </Fig>
      <Table label="SIFT versus ORB">
        <thead><tr><th></th><th>SIFT</th><th>ORB</th></tr></thead>
        <tbody>
          <tr><td>Descriptor</td><td>128 floats (512 B)</td><td>256 bits (32 B)</td></tr>
          <tr><td>Distance</td><td>L2 (<code>cv2.NORM_L2</code>)</td><td>Hamming (<code>cv2.NORM_HAMMING</code>)</td></tr>
          <tr><td>Scale invariance</td><td>yes, DoG scale space</td><td>yes, image pyramid</td></tr>
          <tr><td>Speed</td><td>slower</td><td>much faster</td></tr>
          <tr><td>Robustness</td><td>higher</td><td>a little lower</td></tr>
          <tr><td>Create</td><td><code>cv2.SIFT_create()</code></td><td><code>cv2.ORB_create(nfeatures=1000)</code></td></tr>
        </tbody>
      </Table>
      <p>
        <strong>Matching.</strong> The brute-force matcher (<code>cv2.BFMatcher</code>) compares every descriptor in image 1 with every one in image 2. FLANN replaces it with an approximate nearest-neighbor index for large sets. Taking the nearest neighbor alone produces many false matches, because a keypoint in image 1 may simply not exist in image 2. <em>Lowe's <Term id="lowe-ratio-test">ratio test</Term></em> asks whether the best match is clearly better than the second best: keep it only if <code>best.distance &lt; 0.75 * second.distance</code>. A true match has one good neighbor; a false one has several equally mediocre ones. Alternatively, <code>crossCheck=True</code> keeps pairs that are each other's nearest neighbor, but then you cannot use <code>knnMatch</code> with <M>{String.raw`k = 2`}</M>.
      </p>
      <Code lang="python" file="descriptors.py">{String.raw`
import cv2
import numpy as np

rng = np.random.default_rng(0)
img = np.full((300, 400), 100, np.uint8)
for _ in range(150):
    x, y = int(rng.integers(0, 380)), int(rng.integers(0, 280))
    cv2.rectangle(img, (x, y), (x + int(rng.integers(6, 30)), y + int(rng.integers(6, 30))), int(rng.integers(20, 240)), -1)
img = cv2.GaussianBlur(img, (0, 0), 1.0)
# second view: rotated 30 degrees and scaled 0.8, brightness +20
M = cv2.getRotationMatrix2D((200, 150), 30, 0.8)
img2 = cv2.convertScaleAbs(cv2.warpAffine(img, M, (400, 300), borderValue=100), alpha=1.0, beta=20)

sift = cv2.SIFT_create()
orb = cv2.ORB_create(nfeatures=800)
ks, ds = sift.detectAndCompute(img, None)
ko, do = orb.detectAndCompute(img, None)
print("SIFT descriptor:", ds.shape, ds.dtype, f"-> {ds[0].nbytes} bytes each")
print("ORB  descriptor:", do.shape, do.dtype, f"-> {do[0].nbytes} bytes each = {do.shape[1] * 8} bits")

# Hamming distance by hand: XOR then popcount
a, b = do[0], do[1]
print("Hamming(0,1) by hand:", int(np.unpackbits(a ^ b).sum()), " cv2:", int(cv2.norm(a, b, cv2.NORM_HAMMING)))

def ratio_matches(det, norm):
    k1, d1 = det.detectAndCompute(img, None)
    k2, d2 = det.detectAndCompute(img2, None)
    knn = cv2.BFMatcher(norm).knnMatch(d1, d2, k=2)
    good = []
    for m, n in knn:
        if m.distance < 0.75 * n.distance:                 # Lowe's ratio test
            good.append(m)
    # ground truth: where does keypoint i of image 1 land under the known warp?
    p1 = np.float32([k1[m.queryIdx].pt for m in good])
    p2 = np.float32([k2[m.trainIdx].pt for m in good])
    pred = cv2.transform(p1.reshape(-1, 1, 2), M).reshape(-1, 2)
    correct = np.linalg.norm(pred - p2, axis=1) < 3
    return len(knn), len(good), int(correct.sum())

for name, det, norm in [("SIFT", sift, cv2.NORM_L2), ("ORB", orb, cv2.NORM_HAMMING)]:
    n, g, c = ratio_matches(det, norm)
    print(f"{name:4s}: {n} queries, {g} pass the ratio test, {c} of them land within 3 px of the true position ({c / max(g, 1):.0%})")
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>The second image is the first rotated by 30 degrees, scaled by 0.8 and brightened by 20 levels, using a known affine warp <code>M</code>.</Walk.Step>
        <Walk.Step>The shapes confirm the sizes: SIFT gives 339 rows of 128 float32 values (512 bytes each), ORB gives 783 rows of 32 <code>uint8</code> (256 bits). The Hamming distance computed by hand with XOR and bit counting agrees with <code>cv2.norm(..., NORM_HAMMING)</code>.</Walk.Step>
        <Walk.Step><code>knnMatch(d1, d2, k=2)</code> returns the two nearest neighbors per query, which the ratio test needs. 248 SIFT matches and 388 ORB matches pass at 0.75.</Walk.Step>
        <Walk.Step>Because we know the warp, we can grade the matches: 246 of 248 SIFT matches (99 percent) and 377 of 388 ORB matches (97 percent) land within 3 px of the true position. The ratio test removes most wrong matches but not all, which is why the next steps (homography and RANSAC) exist.</Walk.Step>
      </Walk>
      <p>
        Learned features (SuperPoint with LightGlue) beat both when the view changes a lot or the lighting differs; <Link to="/course/03-2-stereo-sfm-and-slam#where-learning-takes-over">lesson 03.2</Link> covers where.
      </p>

      <ReadingPaper
        paper="Distinctive Image Features from Scale-Invariant Keypoints (Lowe, IJCV 60(2), 2004)"
        href="https://www.cs.ubc.ca/~lowe/papers/ijcv04.pdf"
        read={[
          <>Section 3 (scale-space extrema): Figure 1 (a ladder of Gaussians and their differences) and Figure 2 (a point compared with its 26 neighbors across space and scale), which is the DoG idea of this page.</>,
          <>Sections 5 and 6.1: the 36-bin orientation histogram and Figure 7, the 4 × 4 grid of 8-bin gradient histograms that makes the 128 numbers.</>,
          <>Section 7.1 with Figure 11: why the distance ratio, not the distance itself, separates right matches from wrong ones.</>,
        ]}
        skip={[
          <>Section 2 (related research) and Section 4 (sub-pixel localization and edge rejection) until you need them.</>,
          <>Sections 7.2 to 7.4 and 8 (nearest-neighbor indexing, Hough clustering, affine pose, recognition examples): they build an object recognizer on top of the features, and this course uses RANSAC instead.</>,
        ]}
        notation={[
          [<M key="a">{String.raw`(x, y)`}</M>, <M key="a2">{String.raw`(u, v)`}</M>, 'pixel coordinates; the paper writes column then row as x, y'],
          [<M key="b">{String.raw`L(x, y, \sigma)`}</M>, <M key="b2">{String.raw`G_\sigma * I`}</M>, 'the image blurred with a Gaussian of scale sigma'],
          [<M key="c">{String.raw`D(x, y, \sigma)`}</M>, <M key="c2">{String.raw`G_{k\sigma} * I - G_\sigma * I`}</M>, 'difference of Gaussians, whose extrema in space and scale are the keypoints'],
          [<M key="d">{String.raw`m(x, y),\ \theta(x, y)`}</M>, <M key="d2">{String.raw`\lVert \nabla I \rVert,\ \theta`}</M>, 'gradient magnitude and orientation, from pixel differences of L (equation 4 of lesson 02.1)'],
          ['r, n', '8, 4', 'orientation bins per histogram and the n × n grid of histograms; descriptor size is r n² = 128'],
        ]}
        keyFigure={<p>Figure 11 (Section 7.1). It plots, for correct and incorrect matches, how often each ratio of closest to second-closest distance occurs. Look at how little the two curves overlap below about 0.8: that gap is the whole reason the ratio test works. This page uses 0.75, a common OpenCV value, a little stricter than the paper's 0.8.</p>}
        claims={[
          ['Rejecting matches whose distance ratio is above 0.8 removes 90% of the false matches and loses fewer than 5% of the correct ones.', 'Section 7.1 and Figure 11: a database of 40,000 keypoints, a 30 degree depth rotation and 2% image noise.'],
          ['A 4 × 4 grid with 8 orientations is the best descriptor size.', 'Figure 8 (Section 6.2): correct nearest-neighbor matches rise up to that size and then fall, for a 50 degree viewpoint change with 4% noise.'],
          ['Matching stays above 50% accuracy out to a 50 degree change of viewpoint.', 'Section 6.3 and Figure 9, for a plane rotated in depth.'],
        ]}
      />

      <GoDeeper to="/course/07b-tracking-and-3d-from-motion#sparse-correspondence-and-invariant-descriptors">The advanced page explains what makes a descriptor invariant and connects sparse matching to dense motion estimation.</GoDeeper>

      <H3>Homography</H3>
      <p>
        A <em><Term id="homography">homography</Term></em> is the 3 × 3 matrix that maps pixels of one image to pixels of another when the two images see the same <em>plane</em>, or when the camera only rotates. In homogeneous coordinates, <M>{String.raw`\mathbf{x}' \simeq H \mathbf{x}`}</M>, with <M>{String.raw`\simeq`}</M> meaning equal up to a nonzero scale. Scale does not matter, so <M>H</M> has 9 − 1 = 8 degrees of freedom. Setting <M>{String.raw`H_{33} = 1`}</M> fixes the scale when that entry is nonzero.
      </p>
      <Math label="(7)">{String.raw`\begin{bmatrix} u' \\ v' \\ 1 \end{bmatrix} \simeq \begin{bmatrix} h_1 & h_2 & h_3 \\ h_4 & h_5 & h_6 \\ h_7 & h_8 & h_9 \end{bmatrix} \begin{bmatrix} u \\ v \\ 1 \end{bmatrix}, \qquad u' = \frac{h_1 u + h_2 v + h_3}{h_7 u + h_8 v + h_9}, \quad v' = \frac{h_4 u + h_5 v + h_6}{h_7 u + h_8 v + h_9}`}</Math>
      <p>
        Where does it come from? Following <Link to="/course/01-1-the-camera-model">lesson 01.1</Link>, a world plane <M>{String.raw`n^\top X_1 = d`}</M> (unit normal <M>n</M> in camera-1 coordinates, distance <M>{String.raw`d > 0`}</M>) seen by two cameras with <M>{String.raw`X_2 = R X_1 + t`}</M> induces
      </p>
      <Math label="(8)">{String.raw`H = K_2 \Big( R + \frac{t\, n^\top}{d} \Big) K_1^{-1}`}</Math>
      <p>
        For a camera that only rotates (<M>{String.raw`t = 0`}</M>) this reduces to <M>{String.raw`H = K_2 R K_1^{-1}`}</M> for any scene depth, which is why you can stitch a panorama from a rotating phone. For a planar target at <M>{String.raw`Z_w = 0`}</M> seen by one camera, <M>{String.raw`H = K[r_1\; r_2\; t]`}</M>, the matrix Zhang's calibration uses.
      </p>
      <Note kind="warn" label="Convention check">
        <p>Equation (8) is the course convention: points map from image 1 to image 2, <M>{String.raw`X_2 = R X_1 + t`}</M>, and the plane is <M>{String.raw`n^\top X_1 = d`}</M>. Some references write <M>{String.raw`R - t n^\top/d`}</M> because they define the plane as <M>{String.raw`n^\top X + d = 0`}</M>. The sign follows the plane convention, so check which one a source uses.</p>
      </Note>
      <p>
        <strong>Estimating H: the <Term id="dlt">DLT</Term>.</strong> Each correspondence <M>{String.raw`(x, y) \to (u, v)`}</M> gives two linear equations in the 9 entries of <M>H</M>, after clearing the denominator:
      </p>
      <Math>{String.raw`\begin{bmatrix} -x & -y & -1 & 0 & 0 & 0 & ux & uy & u \\ 0 & 0 & 0 & -x & -y & -1 & vx & vy & v \end{bmatrix} \mathbf{h} = \mathbf{0}`}</Math>
      <p>
        Four pairs give 8 equations, exactly enough for 8 unknowns up to scale. Stack them into <M>{String.raw`A\mathbf{h} = 0`}</M> and take the singular vector of <M>A</M> with the smallest singular value (the last row of <M>{String.raw`V^\top`}</M> in the SVD). With more than four pairs the same SVD gives the least-squares solution. <em><Term id="hartley-normalization">Normalize the coordinates</Term> first</em> (shift to zero mean, scale so the mean distance from the origin is <M>{String.raw`\sqrt{2}`}</M>), because raw pixel coordinates up to 4000 make <M>A</M> badly conditioned.
      </p>
      <Note kind="key" label="Result and intuition: the smallest singular vector">
        <p>
          <strong>Result.</strong> The best <M>{String.raw`\mathbf{h}`}</M> is the last column of <M>V</M> in <M>{String.raw`A = U \Sigma V^\top`}</M>. <strong>Intuition.</strong> We want <M>{String.raw`A\mathbf{h} = 0`}</M>, but noisy matches make that impossible, so we ask for the unit vector (<M>{String.raw`\lVert\mathbf{h}\rVert = 1`}</M>, which rules out the useless answer <M>{String.raw`\mathbf{h} = 0`}</M>) for which <M>{String.raw`\lVert A\mathbf{h}\rVert`}</M> is as small as possible. The SVD finds it directly: <M>A</M> stretches space by the singular values in <M>{String.raw`\Sigma`}</M> along the perpendicular directions in the columns of <M>V</M>, and the direction stretched least is the one for the smallest singular value. That stretch is the leftover error. With four exact pairs it is 0 and <M>{String.raw`\mathbf{h}`}</M> solves the equations exactly. Refreshers: <a href={laHref('/course/12a-svd')}>the SVD</a>, <a href={laHref('/course/12b-using-the-svd')}>using the SVD</a> (this exact homogeneous least-squares problem) and <a href={laHref('/course/07-least-squares')}>least squares</a>.
        </p>
      </Note>
      <GoesWrong
        title="A homography fitted on raw pixel coordinates"
        symptom={<>A hand-written DLT works on your 640 × 480 test image and drifts on a 4000 × 3000 photo. Example: 12 matches inside a 300 px patch of a 4000 × 3000 image, 0.3 px of noise. The condition number of <M>A</M> is 4.9e10 on raw pixels and 840 after normalization, and the median error inside the patch is 2.1 px against 0.2 px.</>}
        cause={<>The columns of <M>A</M> mix entries of size 1, about 4000 (a pixel coordinate) and about 16,000,000 (a product of two coordinates). The SVD then treats the large columns as the only information and the small ones as noise.</>}
        fix={<>Normalize both point sets first (zero mean, mean distance <M>{String.raw`\sqrt{2}`}</M>), solve, then undo it as <code>dlt()</code> below does. <code>cv2.findHomography</code> already does this internally (0.26 px on the same data), so the bug appears in your own DLT, or in code ported from a paper's pseudocode.</>}
      />
      <p>
        With a perfect set of matches that is the whole story: <code>cv2.getPerspectiveTransform</code> for exactly 4 points, <code>cv2.findHomography</code> for more, and <code>cv2.warpPerspective(img, H, size)</code> to map a source image forward with <M>H</M>. Real matches contain outliers, and a least-squares fit to them is garbage. The next section fixes that. Uses: rectifying a shelf bay so products become rectangles, document scanning, panorama stitching, and mapping ground-plane pixels to a floor plan.
      </p>
      <Code lang="python" file="homography_dlt.py">{String.raw`
import cv2
import numpy as np

# Four correspondences: a 100x60 rectangle seen as a skewed quadrilateral.
src = np.array([[0, 0], [100, 0], [100, 60], [0, 60]], float)
dst = np.array([[12, 8], [110, 20], [98, 80], [5, 70]], float)

def dlt(src, dst):
    # Hartley normalization: centre at 0, mean distance sqrt(2)
    def norm_T(p):
        c = p.mean(0); s = np.sqrt(2) / np.linalg.norm(p - c, axis=1).mean()
        return np.array([[s, 0, -s * c[0]], [0, s, -s * c[1]], [0, 0, 1]])
    Ts, Td = norm_T(src), norm_T(dst)
    ps = (np.c_[src, np.ones(len(src))] @ Ts.T)[:, :2]
    pd = (np.c_[dst, np.ones(len(dst))] @ Td.T)[:, :2]
    rows = []
    for (x, y), (u, v) in zip(ps, pd):
        rows.append([-x, -y, -1, 0, 0, 0, u * x, u * y, u])      # two equations per pair
        rows.append([0, 0, 0, -x, -y, -1, v * x, v * y, v])
    A = np.array(rows)
    h = np.linalg.svd(A)[2][-1]                                  # last right singular vector
    H = np.linalg.inv(Td) @ h.reshape(3, 3) @ Ts                 # undo the normalization
    return H / H[2, 2]

H = dlt(src, dst)
H_cv = cv2.getPerspectiveTransform(src.astype(np.float32), dst.astype(np.float32))
print("H (DLT):\n", np.round(H, 4))
print("max |H_dlt - H_cv2| =", float(np.abs(H - H_cv / H_cv[2, 2]).max()))

# Transfer the four points and check the residual.
p = np.c_[src, np.ones(4)] @ H.T
print("reprojection error (px):", np.abs(p[:, :2] / p[:, 2:] - dst).max())

# Rectify: warp a synthetic photo so the quadrilateral becomes an upright 100x60 rectangle.
photo = np.zeros((100, 130), np.uint8)
cv2.fillConvexPoly(photo, dst.astype(np.int32), 180)
Hinv = np.linalg.inv(H)                                           # photo -> rectified
rect = cv2.warpPerspective(photo, Hinv, (100, 60))
print("rectified mean value:", round(float(rect.mean()), 1), "(180 means the quad fills the output)")
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>The four source corners are a 100 × 60 rectangle. The destination is a skewed quadrilateral.</Walk.Step>
        <Walk.Step><code>norm_T</code> builds the Hartley normalization. Each pair adds the two rows of the matrix above to <code>A</code>, and <code>np.linalg.svd(A)[2][-1]</code> is the singular vector of the smallest singular value. The final line undoes the normalization (<M>{String.raw`H = T_d^{-1} H_n T_s`}</M>).</Walk.Step>
        <Walk.Step>The result is <M>{String.raw`H \approx \begin{bmatrix}1.006 & -0.112 & 12\\0.125 & 1.100 & 8\\0.0002 & 0.0009 & 1\end{bmatrix}`}</M>, equal to <code>cv2.getPerspectiveTransform</code> to 1e-14, with reprojection error 3e-14.</Walk.Step>
        <Walk.Step>Warping with <M>{String.raw`H^{-1}`}</M> maps the photo back to an upright 100 × 60 rectangle. The mean of the output is 179.4, so the quadrilateral fills almost the whole output.</Walk.Step>
      </Walk>
      <p>
        Now try it yourself. In the first mode the photo shows a shelf whose product rectangles are drawn in perspective. Drag the four corner handles onto the corners of the bay: the rectified view on the right updates through the DLT, and the dashed boxes are the target. The sliders and the arrow keys do the same without a mouse. Play glides the handles to the true corners. In the second mode the lab generates matches between two views related by a known <M>H</M>, adds the outlier fraction you choose, and runs <Term id="ransac">RANSAC</Term> step by step (more on that in the next section).
      </p>
      <HomographyLab />
      <p>
        See the same idea applied to a real store in <Link to="/deep/shelf/04-shelf-geometry">shelf geometry</Link>, and the plane-induced form again in <Link to="/course/03-1-two-view-geometry#two-views-of-one-point">lesson 03.1</Link>.
      </p>
      <InTheWild title="Panorama stitching in OpenCV">
        <p>
          <code>cv2.Stitcher.create()</code> in its default panorama mode is this page's pipeline plus a few steps. In the OpenCV 4.x source, the default feature finder is ORB. The matcher, <code>BestOf2NearestMatcher</code>, keeps a match only when its distance is below 0.7 times the second-best distance (its <code>match_conf</code> of 0.3), then fits a homography between each overlapping pair with <code>findHomography</code> and RANSAC. A rotating camera is the pure-rotation case of the plane homography above, so the pairwise <M>H</M> is exact for any scene depth. The stitcher then refines the rotation of every image at once with bundle adjustment (<Link to="/course/03-2-stereo-sfm-and-slam#structure-from-motion">lesson 03.2</Link>), warps the images onto a sphere, chooses seams with a graph cut and blends with multi-band blending. Its <code>SCANS</code> mode swaps the homography for an affine model, for flat documents moved under a fixed camera.
        </p>
      </InTheWild>

      <H3>RANSAC</H3>
      <p>
        Least squares gives every point a vote proportional to its squared error, so a handful of gross mismatches can drag the fit anywhere. RANSAC (random sample consensus) inverts the logic: find the model that the <em>most points agree with</em>, and ignore the rest.
      </p>
      <Walk>
        <Walk.Step><strong>Sample</strong> a minimal set of matches, 4 for a homography.</Walk.Step>
        <Walk.Step><strong>Fit</strong> the model to that sample (the DLT above). Skip degenerate samples, for example 3 collinear points.</Walk.Step>
        <Walk.Step><strong>Count inliers</strong>: matches whose transfer error <M>{String.raw`\lVert H x - x' \rVert`}</M> is below a pixel threshold (3 px is typical).</Walk.Step>
        <Walk.Step><strong>Keep</strong> the model with the most inliers so far.</Walk.Step>
        <Walk.Step>After the loop, <strong>refit</strong> on all inliers of the best model with least squares.</Walk.Step>
      </Walk>
      <p>
        How many iterations? A quick probability refresher: if the draws are independent, the probability that all of them have some property is the product of the probabilities, as with several coin flips that must all land heads. Call <M>w</M> the inlier ratio, the fraction of matches that are <Term id="inlier">inliers</Term>. One match is an inlier with probability <M>w</M>, so one random sample of size <M>s</M> is all inliers with probability <M>{String.raw`w \cdot w \cdots w = w^s`}</M> (for <M>w = 0.5</M> and <M>s = 4</M>, one sample in 16; drawing without replacement from hundreds of matches is close enough to independent). After <M>N</M> iterations, the chance that every sample contained at least one outlier is <M>{String.raw`(1 - w^s)^N`}</M>. Demanding that this be at most <M>{String.raw`1 - p`}</M> gives
      </p>
      <Math label="(9)">{String.raw`N = \frac{\log(1 - p)}{\log(1 - w^s)}`}</Math>
      <p>
        With <M>{String.raw`p = 0.99`}</M>, <M>{String.raw`w = 0.5`}</M> and <M>{String.raw`s = 4`}</M>: <M>{String.raw`w^s = 0.0625`}</M>, <M>{String.raw`\log(0.01)/\log(0.9375) = 71.4`}</M>, so <strong>72 iterations</strong>. The count explodes as the inlier ratio drops, which is why the lab shows N live.
      </p>
      <Table label="Iterations for 99% confidence, s = 4 (homography) and s = 3 (affine)">
        <thead><tr><th>Inlier ratio w</th><th>N (s = 4)</th><th>N (s = 3)</th></tr></thead>
        <tbody>
          <tr><td className="num">0.9</td><td className="num">5</td><td className="num">4</td></tr>
          <tr><td className="num">0.7</td><td className="num">17</td><td className="num">11</td></tr>
          <tr><td className="num">0.6</td><td className="num">34</td><td className="num">19</td></tr>
          <tr><td className="num">0.5</td><td className="num">72</td><td className="num">35</td></tr>
          <tr><td className="num">0.3</td><td className="num">567</td><td className="num">169</td></tr>
          <tr><td className="num">0.2</td><td className="num">2876</td><td className="num">574</td></tr>
        </tbody>
      </Table>
      <p>
        You do not know <M>w</M> in advance. Practical implementations use an <em>adaptive</em> <M>N</M>: start with a large cap, and each time a better model is found, recompute <M>w</M> from its inlier count and shrink <M>N</M>. OpenCV's <code>findHomography</code> works this way, with <code>maxIters</code> capping it (2000 by default) and <code>confidence</code> set to 0.995. Variants improve on plain inlier counting. <em>MSAC</em> scores inliers by their error instead of a flat 1. <em>MAGSAC</em> marginalizes over the noise scale so the threshold matters less (<code>cv2.USAC_MAGSAC</code> selects it). <em>PROSAC</em> samples from the best-ranked matches first, which finds good models in far fewer iterations when matches are sorted by ratio-test quality. OpenCV's method flags are <code>cv2.RANSAC</code>, <code>cv2.LMEDS</code>, <code>cv2.RHO</code> and the USAC family.
      </p>
      <Note kind="warn" label="Failure modes">
        <p><strong>Degenerate samples.</strong> Three collinear points fit many homographies equally; the lab and every library reject them. <strong>Wrong threshold.</strong> Too tight (below the real noise) throws away true inliers, too loose lets wrong matches vote. A threshold of 1 to 3 px at full resolution is typical, and it scales with image size. <strong>Wrong plane.</strong> If a shelf photo also shows the floor and the ceiling, a homography fits one plane, and RANSAC may lock onto whichever has the most matches. The inlier ratio then looks fine while the geometry is wrong, so check where the inliers are.</p>
      </Note>
      <p>
        Below is the whole pipeline on a synthetic textured image warped by a known <M>H</M>: SIFT and ORB, <code>knnMatch</code> with the ratio test, <code>cv2.findHomography</code> with RANSAC at 3 px, and a comparison against the true <M>H</M>. The second snippet is RANSAC written out by hand with NumPy, on matches where 40 percent are replaced by random points.
      </p>
      <Code lang="python" file="match_h.py">{String.raw`
import cv2
import numpy as np

rng = np.random.default_rng(0)

# 1. A synthetic textured "shelf" image: random blobs and rectangles.
W, Hh = 480, 360
img = np.full((Hh, W), 90, np.uint8)
for _ in range(220):
    x, y = int(rng.integers(0, W)), int(rng.integers(0, Hh))
    w, h = int(rng.integers(8, 40)), int(rng.integers(8, 40))
    cv2.rectangle(img, (x, y), (x + w, y + h), int(rng.integers(20, 240)), -1 if rng.random() < 0.6 else 2)
img = cv2.GaussianBlur(img, (0, 0), 1.0)

# 2. Warp it with a KNOWN homography: rotation, scale and perspective.
c, s = np.cos(np.radians(12)), np.sin(np.radians(12))
H_true = np.array([[1.1 * c, -1.1 * s, 30],
                   [1.1 * s,  1.1 * c, -20],
                   [4e-4,    -2e-4,      1]], np.float64)
warped = cv2.warpPerspective(img, H_true, (W, Hh), borderValue=90)

def run(name, det, norm):
    k1, d1 = det.detectAndCompute(img, None)
    k2, d2 = det.detectAndCompute(warped, None)
    bf = cv2.BFMatcher(norm)                    # no crossCheck: knnMatch needs k=2
    knn = bf.knnMatch(d1, d2, k=2)
    good = [m for m, n in (p for p in knn if len(p) == 2) if m.distance < 0.75 * n.distance]
    src = np.float32([k1[m.queryIdx].pt for m in good]).reshape(-1, 1, 2)
    dst = np.float32([k2[m.trainIdx].pt for m in good]).reshape(-1, 1, 2)
    H, mask = cv2.findHomography(src, dst, cv2.RANSAC, 3.0)
    # error of the estimate: map the four image corners with both H's
    corners = np.float32([[0, 0], [W, 0], [W, Hh], [0, Hh]]).reshape(-1, 1, 2)
    err = np.linalg.norm(cv2.perspectiveTransform(corners, H) - cv2.perspectiveTransform(corners, H_true), axis=2)
    print(f"{name:5s} keypoints {len(k1)}/{len(k2)}  ratio-test matches {len(good)}  "
          f"RANSAC inliers {int(mask.sum())} ({mask.mean():.0%})  corner error {err.mean():.2f} px")
    return H

run("SIFT", cv2.SIFT_create(nfeatures=1000), cv2.NORM_L2)
H = run("ORB", cv2.ORB_create(nfeatures=1000), cv2.NORM_HAMMING)

# 3. Warp image 1 into image 2's frame with the estimate and compare to image 2.
back = cv2.warpPerspective(img, H, (W, Hh), borderValue=90)
valid = cv2.warpPerspective(np.full_like(img, 255), H_true, (W, Hh)) > 0
print("mean |warp(img, H_est) - warped| inside overlap:", round(float(np.abs(back.astype(int) - warped.astype(int))[valid].mean()), 2))
print("H_true / H_true[2,2]:\n", np.round(H_true, 5))
print("H_est  / H_est[2,2]:\n", np.round(H / H[2, 2], 5))
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>A seeded random scene of rectangles is blurred, and <code>H_true</code> (12 degree rotation, 1.1 scale, a bit of perspective) generates the second image.</Walk.Step>
        <Walk.Step>BFMatcher is created without <code>crossCheck</code> because <code>knnMatch(k=2)</code> needs it off. <code>NORM_L2</code> goes with SIFT and <code>NORM_HAMMING</code> with ORB.</Walk.Step>
        <Walk.Step><code>cv2.findHomography(src, dst, cv2.RANSAC, 3.0)</code> returns <M>H</M> and a mask of inliers. Note the order: <code>src</code> is image 1 and the result maps it to image 2, matching our convention.</Walk.Step>
        <Walk.Step>Results: SIFT keeps 518 matches and RANSAC accepts 485 (94 percent), with a mean error of 0.14 px at the four image corners. ORB keeps 461 and accepts 439 (95 percent), error 0.66 px. The estimated matrix agrees with the true one to two or three significant digits in every entry.</Walk.Step>
        <Walk.Step>The final line warps image 1 with the estimate and compares to image 2 inside the overlap: a mean absolute gray difference of 0.96.</Walk.Step>
      </Walk>
      <Code lang="python" file="ransac_from_scratch.py">{String.raw`
import math
import numpy as np
import cv2

def iterations(p, w, s):
    return math.ceil(math.log(1 - p) / math.log(1 - w ** s))

print("N(p=0.99, w=0.5, s=4) =", iterations(0.99, 0.5, 4))
print("N(p=0.99, w=0.6, s=4) =", iterations(0.99, 0.6, 4))
print("N(p=0.99, w=0.3, s=4) =", iterations(0.99, 0.3, 4))
print("N(p=0.99, w=0.6, s=3) =", iterations(0.99, 0.6, 3), "(affine, 3 pairs)")

# Synthetic matches: 200 pairs under a known H, 40 percent replaced by random outliers.
rng = np.random.default_rng(3)
H_true = np.array([[1.05, 0.10, 12], [-0.08, 0.98, -7], [2e-4, 1e-4, 1]])
src = rng.uniform(0, 400, (200, 2))
hom = np.c_[src, np.ones(200)] @ H_true.T
dst = hom[:, :2] / hom[:, 2:]
dst += rng.normal(0, 0.5, dst.shape)
bad = rng.random(200) < 0.4
dst[bad] = rng.uniform(0, 400, (bad.sum(), 2))

def fit_h(a, b):
    return cv2.getPerspectiveTransform(a.astype(np.float32), b.astype(np.float32))

def transfer_error(H, a, b):
    p = np.c_[a, np.ones(len(a))] @ H.T
    return np.linalg.norm(p[:, :2] / p[:, 2:] - b, axis=1)

w = 1 - bad.mean()
N = iterations(0.99, w, 4)
best, best_in = None, np.zeros(200, bool)
for _ in range(N):
    idx = rng.choice(200, 4, replace=False)
    try:
        H = fit_h(src[idx], dst[idx])
    except cv2.error:
        continue
    inl = transfer_error(H, src, dst) < 3.0
    if inl.sum() > best_in.sum():
        best, best_in = H, inl
H_ref, _ = cv2.findHomography(src[best_in], dst[best_in], 0)          # refit on all inliers
print(f"true inlier ratio {w:.2f}, N = {N}, best consensus {best_in.sum()} points, "
      f"{(best_in & ~bad).sum()} of them true inliers")
print("refit error on all true inliers (px): ", round(float(transfer_error(H_ref, src[~bad], dst[~bad]).mean()), 2))
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>Equation (9) in four lines: 72 for <M>{String.raw`w = 0.5`}</M>, 34 for 0.6, 567 for 0.3, and only 19 for an affine model that needs 3 pairs at <M>{String.raw`w = 0.6`}</M>.</Walk.Step>
        <Walk.Step>200 matches, 40 percent replaced by uniform noise, so the true inlier ratio is 0.62 and the formula gives <M>{String.raw`N = 28`}</M>. The loop draws 4 pairs, fits with <code>getPerspectiveTransform</code>, and keeps the largest consensus set: 102 points, all of them true inliers.</Walk.Step>
        <Walk.Step>The final refit on those 102 points with plain least squares (<code>method=0</code>) gives a mean error of 0.62 px on the true inliers, close to the 0.5 px noise we added. That refit is what makes the answer accurate; the best 4-point model alone would be noisier.</Walk.Step>
      </Walk>

      <Note kind="key" label="In practice">
        <ul>
          <li>Choose the descriptor with its distance: SIFT with L2, ORB with Hamming. Apply the ratio test (0.7 to 0.8) before anything else, and expect some wrong matches to survive it.</li>
          <li>Never fit a homography to raw matches. Use RANSAC with a pixel threshold of 1 to 3 px at your image size, then refit on the inliers, and check where the inliers lie in the image.</li>
          <li>Normalize coordinates in any DLT you write yourself, and prefer <code>cv2.findHomography</code> when you can.</li>
          <li>Plan for the failure case: when a view change is large or the texture is repetitive, matches and inlier ratios collapse, and learned matchers are the next step.</li>
        </ul>
      </Note>

      <TryIt>
        <li>In the homography lab, drag one handle far off and watch the rectified shelf bend. Then switch to RANSAC mode, raise the outlier fraction to 70 percent and press Play. Does the best model after 60 iterations contain mostly true inliers? Compare with the iteration count N in the readout.</li>
        <li>In <code>match_h.py</code> change the ratio test from 0.75 to 0.95 and the RANSAC threshold from 3.0 to 0.3. How do the inlier counts change, and why?</li>
      </TryIt>

      <FurtherReading
        items={[
          { title: 'Fischler and Bolles, Random Sample Consensus (Communications of the ACM, 1981)', href: 'https://www.sri.com/publication/artificial-intelligence-pubs/random-sample-consensus-a-paradigm-for-model-fitting-with-applications-to-image-analysis-and-automated-cartography/', why: 'the original RANSAC paper; short, and the first pages already contain the whole idea.' },
          { title: 'OpenCV tutorial: Feature Matching + Homography to find Objects', href: 'https://docs.opencv.org/4.x/d1/de0/tutorial_py_feature_homography.html', why: 'this page\'s pipeline in about thirty lines on real photos, with the inlier mask drawn.' },
        ]}
      />

      <Checks>
        <Check q="You match ORB features across two shelf photos and 40 percent of matches are wrong. How many RANSAC iterations does a 99 percent confidence need for a homography, and what changes if you drop to an affine-only model?">
          <p>The inlier ratio is <M>{String.raw`w = 0.6`}</M> and <M>{String.raw`s = 4`}</M>, so <M>{String.raw`w^4 = 0.1296`}</M> and <M>{String.raw`N = \log 0.01 / \log(1 - 0.1296) = 33.3`}</M>, which rounds up to 34 iterations. An affine model has 6 degrees of freedom and needs only 3 pairs (not 4): <M>{String.raw`w^3 = 0.216`}</M>, <M>{String.raw`N = 18.5`}</M>, so 19 iterations, almost half. The catch is that an affine map cannot represent perspective, so on a shelf photo taken at an angle the inliers shrink and the fit is biased, which can cost more than the iterations it saves.</p>
        </Check>
        <Check q="A Harris response is large along an edge but not at a corner on your image. What is the likely cause in the structure tensor, and which parameter would you check?">
          <p>A large positive response needs both eigenvalues of <M>M</M> large. If an edge scores high, the window is probably too small or the gradient estimate too noisy: with a tiny window the products <M>{String.raw`I_u^2, I_uI_v, I_v^2`}</M> do not average out, so noise inflates the second eigenvalue. Another cause is a <M>k</M> that is too small (0.04 to 0.06 is normal; at <M>{String.raw`k = 0`}</M> the response is just <M>{String.raw`\det M`}</M>, which is large for any strongly textured patch). Check the window size or Gaussian window <M>{String.raw`\sigma`}</M> (increase it), the Sobel aperture, and <M>k</M>. Also check that the image is not saturated or blocky from heavy compression.</p>
        </Check>
        <Check q="With the ratio test at 0.75, 97 percent of your ORB matches are correct. Why do you still run RANSAC before trusting a homography, and what does the ratio test do that a plain distance threshold does not?">
          <p>A plain distance threshold treats every keypoint alike, but some keypoints (repeated shelf labels, a grid of identical bottles) have many equally close candidates, so a small distance does not mean a unique match. The ratio test compares the best match with the second best, so it rejects exactly those ambiguous keypoints. It still passes some wrong matches, and a least-squares fit gives every one of them a vote proportional to its squared error, so even 3 percent of gross errors can pull the homography away. RANSAC scores the model by how many matches agree, not by a sum of squared errors, so the outliers cannot move it, and the final refit on inliers restores accuracy.</p>
        </Check>
      </Checks>
    </div>
  )
}
