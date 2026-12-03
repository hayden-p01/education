import { Link } from 'react-router-dom'
import { Check, Checks, Code, Fig, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term } from '../../../components'
import { BaselineWidget } from '../widgets/a07b/BaselineWidget'
import { DriftWidget } from '../widgets/a07b/DriftWidget'
import { OrientationFig, PipelineFig, RatioFig } from '../widgets/a07b/Figs'
import { FlowFromMotion } from '../widgets/a07b/FlowFromMotion'
import '../styles/a07b.css'

export default function A07bTrackingAnd3dFromMotion() {
  return (
    <div className="a07b">
      <Refresher>
        <p>
          You need three things from earlier. Keypoints, SIFT descriptors, the ratio test and RANSAC from <Link to="/course/02-2-features-and-homography#descriptors-sift-and-orb">lesson 02.2</Link>, though this page rebuilds them. Two-view geometry and triangulation from <Link to="/course/03-1-two-view-geometry#recovering-pose-and-triangulating">lesson 03.1</Link>: a pixel is a ray, two rays meet at a point. And optical flow, the per-pixel motion between two frames, from <Link to="/course/07a-optical-flow#brightness-constancy-and-the-motion-field">07A</Link>.
        </p>
      </Refresher>
      <p>
        A phone sweeps over a plate, a fall-detection camera watches a room, an associate photographs a shelf bay in three overlapping shots. In each case pixels move between frames, and you want something durable out of that motion: which pixel in frame 2 is the same physical point as this one in frame 1, where that point goes over the next two seconds, and how far away it is. This page connects three tools that answer these questions at different scales: sparse matches, long-term point tracks and dense flow. It then shows how pixel motion turns into camera pose and depth, and why the answer is precise only when the camera moves far enough.
      </p>

      <H3>Sparse correspondence and invariant descriptors</H3>
      <p>
        Start with the problem. Two photos of the same shelf bay, taken a step apart. You want pairs of pixels, one in each photo, that show the same physical spot. Comparing every pixel with every other is hopeless, because most pixels sit on flat, featureless regions (a wall, the side of a cereal box) where a hundred neighbours look identical. So the <b>sparse pipeline</b> works in four steps, and every step answers one question.
      </p>
      <Fig caption={<><strong>The sparse pipeline.</strong> Each stage throws away candidates, so what reaches the end is small and mostly right.</>}>
        <PipelineFig />
      </Fig>
      <p>
        <b>Detect.</b> A <Term id="sparse-keypoint">keypoint</Term> is a spot whose neighbourhood is distinctive: a corner, or a blob. The test is a thought experiment. Slide a small window around. On a flat wall nothing changes in any direction. On an edge nothing changes along the edge, so the position along it is ambiguous (the aperture problem from <Link to="/course/07a-optical-flow#brightness-constancy-and-the-motion-field">07A</Link>). At a corner the window changes whichever way you slide it, so the location is pinned down. Detectors such as the Harris corner measure exactly this (see <Link to="/course/02-2-features-and-homography#corners-and-keypoints">lesson 02.2</Link>), and SIFT adds a scale: it looks for blobs in a stack of progressively blurred images, so the same spot is found whether it occupies 10 or 30 pixels.
      </p>
      <p>
        <b>Describe.</b> A <Term id="local-descriptor">local descriptor</Term> turns the patch around a keypoint into a vector, so that the same physical point gets nearly the same vector in both photos. SIFT builds it from gradient directions: split the patch into a 4 by 4 grid, and in each cell count how much gradient points in each of 8 directions. That is <M>{String.raw`4 \times 4 \times 8 = 128`}</M> numbers. Gradients rather than raw intensities make it robust to brightness changes.
      </p>
      <p>
        <b>Match.</b> For each descriptor in photo 1, find the closest descriptor in photo 2 by Euclidean distance. The nearest neighbour can be wrong simply because the true partner is hidden or was not detected. Lowe's trick, the <Term id="lowe-ratio-test">ratio test</Term>, asks whether the best match is clearly better than the second best. If the distance to the nearest is under 0.75 times the distance to the second nearest, the match is distinctive and kept. If the two are about equally close, the descriptor is ambiguous (a row of identical packs, a repeated window) and the match is dropped.
      </p>
      <Fig caption={<><strong>The ratio test in descriptor space.</strong> Cyan is the query, green its nearest neighbour, magenta the second nearest. Left: the nearest is far closer, so we trust it. Right: two candidates are almost tied, so any pick is a coin flip.</>}>
        <RatioFig />
      </Fig>
      <p>
        <b>Verify.</b> Even after the ratio test some matches are wrong. The final filter uses geometry, not appearance. If the two photos show a rigid scene, the true matches must obey one consistent transformation: a homography for a plane, the epipolar constraint for a general scene. <Term id="geometric-verification">Geometric verification</Term> with RANSAC finds that transformation despite the bad matches. Pick the minimal number of matches that fix the model (4 for a homography), fit it, count how many other matches agree within a few pixels, and repeat. Keep the model with the most agreeing matches (the inliers). How many repeats? If a fraction <M>w</M> of the matches is correct and each trial draws <M>s</M> of them, a trial is clean with probability <M>{String.raw`w^s`}</M>, and reaching confidence <M>p</M> of at least one clean trial needs
      </p>
      <Math>{String.raw`N \ge \frac{\log(1-p)}{\log(1-w^s)}`}</Math>
      <p>
        trials. With half of the matches correct, <M>s=4</M> and <M>p = 0.99</M>, that is <M>\log 0.01 / \log(1 - 0.0625) \approx 72</M> trials. With only 20% correct it is about 2900. This is why the ratio test comes first: it raises <M>w</M> and makes RANSAC cheap. See <Link to="/course/02-2-features-and-homography#ransac">lesson 02.2</Link> for the full loop.
      </p>
      <h4>Why the descriptor survives rotation</h4>
      <p>
        Rotate the photo by 90 degrees and every gradient direction rotates with it. So the orientation histogram of the patch, a bar chart of how much gradient points in each 10-degree direction, does not change shape. Its bars only slide round the circle. That one observation gives a recipe for <Term id="rotation-invariant-descriptor">rotation invariance</Term>.
      </p>
      <Fig caption={<><strong>Aligning to the dominant orientation.</strong> Top: the orientation histogram of a patch, with its tallest bar in magenta. Middle: the same patch rotated by 90 degrees; the histogram is the same shape, shifted cyclically by nine bins. Bottom: after rotating each so the tallest bar is first, the two are identical.</>}>
        <OrientationFig />
      </Fig>
      <p>
        <b>Result.</b> Measure the dominant gradient orientation of the patch, rotate the patch to it before building the 128 numbers, and the descriptor no longer depends on in-plane rotation. <b>Intuition.</b> A rotation only shifts the histogram cyclically, and aligning to the peak cancels the shift. SIFT does exactly this, and also scales the patch by the detected scale, which is why the match below survives a 30 degree turn and a 0.8 zoom.
      </p>
      <Note kind="key" label="Quick refresher: invariant versus equivariant">
        <p>
          A function is <em>invariant</em> to a transformation if its output does not change: the descriptor of a rotated patch equals the descriptor of the original. It is <em>equivariant</em> if its output transforms along with the input: when the photo rotates, the detected keypoint positions rotate by the same amount. Detection is equivariant, description is invariant, and matching needs both. <Link to="/course/04a-symmetry-and-equivariance#equivariance-and-invariance">Lesson 04A</Link> makes this precise for learned layers. Hand-built invariance is also a limit: SIFT copes with modest viewpoint change but not with a large one, or with day versus night. Learned descriptors trade the hand-built invariances for invariances learned from data, which is why modern pipelines let you swap them in.
        </p>
      </Note>
      <Code lang="python" file="sift_match.py">{String.raw`
import cv2
import numpy as np

# Synthetic textured scene: blurred noise plus a few shapes, so SIFT finds corners and blobs.
rng = np.random.default_rng(0)
img = cv2.GaussianBlur(rng.integers(0, 255, (360, 480), dtype=np.uint8), (0, 0), 2.0)
img = cv2.normalize(img, None, 0, 255, cv2.NORM_MINMAX)
for _ in range(25):
    c = tuple(int(v) for v in rng.integers(40, [440, 320]))
    cv2.circle(img, c, int(rng.integers(6, 20)), int(rng.integers(0, 255)), -1)

# Second view: rotate by 30 degrees and scale by 0.8 about the image centre.
true_angle, true_scale = 30.0, 0.8
A = cv2.getRotationMatrix2D((240, 180), true_angle, true_scale)    # 2x3, maps image 1 -> image 2
img2 = cv2.warpAffine(img, A, (480, 360), borderValue=128)

sift = cv2.SIFT_create(nfeatures=800)
k1, d1 = sift.detectAndCompute(img, None)
k2, d2 = sift.detectAndCompute(img2, None)
print("keypoints:", len(k1), len(k2), " descriptors:", d1.shape, d1.dtype)       # (N, 128) float32

# Nearest and second-nearest neighbour for every descriptor, then Lowe's ratio test.
pairs = cv2.BFMatcher(cv2.NORM_L2).knnMatch(d1, d2, k=2)
good = [m for m, n in pairs if m.distance < 0.75 * n.distance]
print("matches before / after ratio test:", len(pairs), "/", len(good))

# Geometric verification: fit a similarity transform with RANSAC and count inliers.
p1 = np.float32([k1[m.queryIdx].pt for m in good])
p2 = np.float32([k2[m.trainIdx].pt for m in good])
M, inl = cv2.estimateAffinePartial2D(p1, p2, method=cv2.RANSAC, ransacReprojThreshold=3.0)
angle = -np.degrees(np.arctan2(M[1, 0], M[0, 0]))      # OpenCV angles are counter-clockwise on screen
scale = np.hypot(M[0, 0], M[1, 0])
print(f"RANSAC inliers: {int(inl.sum())}/{len(good)}, recovered rotation {angle:.2f} deg, scale {scale:.3f}")
print(f"truth: rotation {true_angle} deg, scale {true_scale}")

# prints:
# keypoints: 800 800  descriptors: (800, 128) float32
# matches before / after ratio test: 800 / 596
# RANSAC inliers: 596/596, recovered rotation 30.00 deg, scale 0.800
# truth: rotation 30.0 deg, scale 0.8
`}</Code>
      <p>
        Read the output top to bottom. 800 keypoints per image, 128 numbers each. The ratio test keeps 596 of the 800 candidate matches. RANSAC fits a similarity transform (rotation, scale and shift) and finds all 596 consistent, recovering 30.00 degrees and 0.800 exactly. This synthetic texture is friendly, with no repeated patterns and an exact transform. On a real shelf the interesting question is whether the inliers cover the overlap or cluster in one corner.
      </p>
      <InTheWild title="SIFT matches anchor poses in COLMAP">
        <p>
          COLMAP, the standard open-source structure-from-motion system from <Link to="/course/03-2-stereo-sfm-and-slam#structure-from-motion">lesson 03.2</Link>, extracts SIFT features by default. Its matching step is followed by geometric verification: only matches that pass it, the inlier matches, are used for reconstruction. The current documentation also lists learned extractors (ALIKED and LoMa) as options. Twenty-year-old ideas, rotation-normalised gradient histograms and a geometric check, still sit under most camera pose estimates that feed NeRF and Gaussian splatting training (<Link to="/course/08a-differentiable-rendering">08A</Link>).
        </p>
      </InTheWild>

      <H3>Point tracking</H3>
      <p>
        Sparse matching links two photos. A video has hundreds of frames, and for a fall detector or a food phone sweep you want one point followed through all of them. Optical flow (<Link to="/course/07a-optical-flow#raft-and-learned-flow">07A</Link>) gives the motion of every pixel between consecutive frames, so the obvious idea is to chain it: start at the query point, move it by the flow in frame 1, then by the flow in frame 2, and so on. This is <b>chained flow</b>, and it drifts.
      </p>
      <Note kind="key" label="Quick refresher: variance of a sum">
        <p>
          If each step has an independent random error with standard deviation <M>\sigma</M>, the variances add: after <M>n</M> steps the total error has variance <M>{String.raw`n\sigma^2`}</M> and standard deviation <M>{String.raw`\sigma\sqrt{n}`}</M>. Sixty steps of 0.3 px give <M>0.3\sqrt{60} \approx 2.3</M> px per axis. If instead every step shares the same small bias <M>\beta</M>, the errors add linearly: <M>n\beta</M>. A bias of 0.05 px per frame is invisible in any single pair and becomes 3 px after 60 frames. Flow estimators do have such biases, because they tend to under-estimate large motions.
        </p>
      </Note>
      <p>
        Two more problems. Each frame's flow carries random error that accumulates, as above. And when the point goes behind something, the flow at that pixel describes whatever is in front, so the chain follows the occluder and never comes back. In the widget below, the chained track in magenta follows the true path in white at first, wanders off as noise and bias accumulate, and is dragged away entirely during the occlusion. The cyan track instead compares the target against the original query appearance in every frame. Its per-frame error is larger (we model it at twice the flow noise), but it does not accumulate, it flags the occluded frames with a visibility flag, and it recovers afterwards.
      </p>
      <DriftWidget />
      <p>
        The task of following a queried point through a video, with a <Term id="point-tracking">visibility flag</Term> per frame, is called tracking any point (TAP). The benchmark that defined it is TAP-Vid (Doersch et al., NeurIPS 2022 Datasets and Benchmarks). A <Term id="track-drift">drifting</Term> chain scores badly on it because the position error compounds and the occlusion flag is missing. Modern trackers all anchor back to the query one way or another.
      </p>
      <Table label="Trackers compared">
        <thead>
          <tr><th>Method</th><th>How it limits drift</th><th>Notes</th><th>Year and venue</th></tr>
        </thead>
        <tbody>
          <tr><td>Chained flow</td><td>It does not: errors add up, occlusion breaks the chain</td><td>Cheap, fine for 2 to 5 frames</td><td>n/a</td></tr>
          <tr><td>TAPIR</td><td>A per-frame matching stage compares each frame with the query independently, then a refinement stage smooths the trajectory</td><td>Faster than real time on a modern GPU</td><td>ICCV 2023</td></tr>
          <tr><td>CoTracker / CoTracker3</td><td>Tracks many points jointly and models how they relate, which helps through occlusion</td><td>CoTracker3 trains on pseudo-labelled real videos instead of only synthetic data</td><td>ECCV 2024 / arXiv Oct 2024, ICCV 2025</td></tr>
          <tr><td>TAPNext</td><td>Casts tracking as next-token prediction: a causal model decodes the point position frame by frame</td><td>Online, low latency</td><td>ICCV 2025</td></tr>
        </tbody>
      </Table>
      <p>
        For a fall-detection pipeline the practical split is this. The box tracker from <Link to="/deep/fall/02-pose-and-tracking#tracking-through-occlusion">fall chapter 02</Link> keeps a person's identity through gaps, which is what you need to say "the same person is now on the floor". A point tracker on the hip or head adds something a box cannot: how fast that body part moved over the last second, with a flag for when it was hidden. It is a feature source, not an identity keeper.
      </p>
      <GoesWrong
        title="Integrating flow over a long clip"
        symptom={<>Points you track on a person's shirt look right for the first 10 frames and slide onto the background by frame 40. After the person walks behind a sofa, the points stay on the sofa.</>}
        cause={<>Each flow step adds random error, and a small systematic bias adds linearly. During the occlusion the flow belongs to the occluder, so the chain follows it. Nothing ever pulls the point back to the query.</>}
        fix={<>Do not integrate flow beyond a few frames. Use a tracker that matches against the query appearance each frame (TAPIR, CoTracker3, TAPNext), keep its visibility output, and discard positions where the flag says the point is hidden.</>}
      />

      <H3>Scene flow and flow-based reconstruction</H3>
      <p>
        Optical flow is the motion of pixels. <Term id="scene-flow">Scene flow</Term> is the motion of the 3D surface points that cause them. They are linked by the camera: scene flow, camera motion and depth together determine optical flow. If the scene is rigid and only the camera moves, then given depth <M>{String.raw`Z`}</M> at each pixel and the relative camera motion <M>{String.raw`[R \mid \mathbf t]`}</M>, you can predict the flow without looking at the second image. Call this the <Term id="induced-flow">induced flow</Term>. Run it backwards and you have a reconstruction method: choose depth and pose so that the induced flow matches the flow you measured.
      </p>
      <h4>Derivation: induced flow from depth and pose</h4>
      <p>Take the pixel <M>{String.raw`\mathbf x = (u, v)`}</M> in frame <M>i</M>, with homogeneous form <M>{String.raw`\tilde{\mathbf x} = (u, v, 1)^\top`}</M>, depth <M>{String.raw`Z`}</M>, and the convention <M>{String.raw`X_2 = R X_1 + \mathbf t`}</M> from the course conventions.</p>
      <Math>{String.raw`\begin{aligned}
\mathbf X_1 &= Z\, K^{-1}\tilde{\mathbf x} && \text{back-project the pixel to a 3D point in camera 1} \\
\mathbf X_2 &= R\,\mathbf X_1 + \mathbf t = Z\,R K^{-1}\tilde{\mathbf x} + \mathbf t && \text{move it into camera 2} \\
\mathbf x' &= \pi\!\big(K \mathbf X_2\big) && \text{reproject; } \pi \text{ divides by the third coordinate} \\
\mathbf f_{i\to j}(\mathbf x) &= \mathbf x' - \mathbf x && \text{flow is where it lands minus where it started}
\end{aligned}`}</Math>
      <p>
        Now divide the argument of <M>\pi</M> by <M>Z</M>, which <M>\pi</M> does not mind because it only keeps the ratios:
      </p>
      <Math label="(1)">{String.raw`\mathbf x' = \pi\!\Big(\underbrace{K R K^{-1}\tilde{\mathbf x}}_{\text{rotation, no depth}} \;+\; \underbrace{\tfrac{1}{Z}\,K\mathbf t}_{\text{translation, scaled by } 1/Z}\Big)`}</Math>
      <p>
        Depth appears only next to the translation. If <M>{String.raw`\mathbf t = 0`}</M> the depth is gone, and the flow is the rotation homography <M>{String.raw`H = K R K^{-1}`}</M> from <Link to="/course/03-1-two-view-geometry#two-views-of-one-point">lesson 03.1</Link>. For a pure sideways move <M>{String.raw`\mathbf t = (-b, 0, 0)`}</M> the second term is <M>{String.raw`(-f b / Z, 0, 0)`}</M>, so the flow is <M>{String.raw`-fb/Z`}</M> along <M>u</M>: nearer points move more. (The minus sign says the camera moved right and the scene slid left.)
      </p>
      <p>
        Two consequences. First, a pure rotation tells you nothing about depth, because every pixel moves the same way whatever its depth. Depth needs parallax, which only translation creates. Second, a wrong rotation estimate leaks into depth. Suppose the true motion is a 5 cm sideways move and your rotation estimate is off by one degree. At <M>f = 1000</M> px a one-degree error shifts every pixel by about <M>{String.raw`1000\tan 1^\circ \approx 17.5`}</M> px, and 5 cm at 3 m of depth produces <M>1000 \cdot 0.05 / 3 \approx 17</M> px of translation flow. The error is as large as the signal. The widget shows both parts and then the damage.
      </p>
      <FlowFromMotion />
      <Note kind="key" label="What to try">
        <ul>
          <li>Set move right and move forward to 0 and sweep yaw. The arrows are the same at every row, however the depth ramp is set. That is the rotation part of (1).</li>
          <li>Set yaw to 0 and move right to 10 cm. The arrows are longer in the near, bottom rows. Move forward instead and they fan out from the centre, the focus of expansion.</li>
          <li>Switch to depth error and raise the yaw error from 0 to 1 degree. The median depth error jumps from near 0 to tens of percent.</li>
        </ul>
      </Note>
      <p>
        <b>FlowMap</b> (Smith, Charatan, Tewari and Sitzmann; arXiv Apr 2024, 3DV 2025) turns equation (1) into a method. It takes off-the-shelf optical flow and point tracks between frames of a video, and finds camera poses, intrinsics and depth by gradient descent so that the induced flow matches. There are no feature matches and no RANSAC. The detail that makes it work is what is free to vary. Letting depth, pose and intrinsics all be free variables fails to converge. Instead, a depth network outputs depth, the relative pose between consecutive frames is computed from the depths in closed form (a weighted orthogonal Procrustes fit by SVD), and the intrinsics come from a soft selection over candidates. The only things trained are the depth network and a small weighting network. This is the same trade as everywhere in this course: parameterise the unknowns so that most of the structure is built in, and optimisation has far less to get wrong.
      </p>
      <ReadingPaper
        paper="FlowMap: High-Quality Camera Poses, Intrinsics, and Depth via Gradient Descent (Smith, Charatan, Tewari, Sitzmann)"
        href="https://arxiv.org/abs/2404.15259"
        read={[
          <><b>Fig. 1 and the Introduction:</b> the claim in one picture: video in, poses, intrinsics and depth out, supervised only by flow and tracks.</>,
          <><b>Section 3, Supervision via Camera-Induced Scene Flow:</b> Eq. 1 and Fig. 3. This is equation (1) of this page used as a loss.</>,
          <><b>Section 4, Parameterizing Depth, Pose, and Camera Intrinsics:</b> Fig. 2 (the pipeline), Eq. 2 (pose by Procrustes) and Eq. 3 (intrinsics by softmin). Read the sub-heading "Depth as the Only Free Variable in SfM".</>,
          <><b>Section 7, Ablations and Analysis:</b> Q1 and Q2 show why the parameterisation matters and why tracks reduce drift (Fig. 9).</>,
          <><b>Section 6.1 and 6.2:</b> Table 1 and Fig. 6 for what quality to expect.</>,
        ]}
        skip={[
          <>Section 2, Related Work: a survey of SfM, SLAM and differentiable rendering. Come back to it once the method is clear.</>,
          <>Section 5, Implementation and Optimization Details: except "Sequence Length and Drift", which says how long a clip can be.</>,
          <>Section 6.3 and the supplement (S1 to S5): the large-scale robustness study and extra ablations. Read them once you want to reproduce results.</>,
        ]}
        notation={[
          [<M key="p">{String.raw`u_i`}</M>, <M key="l">{String.raw`\mathbf x`}</M>, 'a pixel in frame i'],
          [<M key="p">{String.raw`\hat u_{ij},\ u_{ij}`}</M>, <M key="l">{String.raw`\mathbf x',\ \mathbf x + \mathbf f`}</M>, 'where the depth and pose say the pixel lands, and where the flow or track says it lands'],
          [<M key="p">{String.raw`D_i`}</M>, <M key="l">{String.raw`Z_i`}</M>, 'depth map of frame i, predicted by a network'],
          [<M key="p">{String.raw`P_{ij}`}</M>, <M key="l">{String.raw`[R_{ij} \mid \mathbf t_{ij}]`}</M>, 'relative pose from frame i to frame j'],
          [<M key="p">{String.raw`F_{ij}`}</M>, <M key="l">{String.raw`\mathbf f_{i\to j}`}</M>, 'optical flow from frame i to frame j'],
          [<M key="p">{String.raw`W`}</M>, 'weights', 'per-correspondence confidences from a small network, used in the Procrustes fit'],
        ]}
        keyFigure={<>Fig. 3 together with Eq. 1. Follow the arrows: unproject <M>{String.raw`u_i`}</M> using <M>{String.raw`D_i`}</M> and <M>{String.raw`K_i`}</M>, transform by <M>{String.raw`P_{ij}`}</M>, reproject to get <M>{String.raw`\hat u_{ij}`}</M>, and compare with the flow-or-track target. The loss is the distance between those two points. Check that every step is something you derived above, and that nothing in it needs a feature match.</>}
        claims={[
          ['Gradient descent on this loss gives poses and depth about as good as COLMAP for view synthesis, and clearly better than earlier gradient-based methods.', <>Table 1: 3D Gaussian splatting trained on the recovered cameras reaches PSNR 29.84 on MipNeRF 360 (COLMAP 29.95), 27.23 on LLFF (COLMAP 25.73), 27.00 on Tanks and Temples (COLMAP 26.74) and 31.11 on CO3D (COLMAP 25.17). COLMAP with multi-view stereo is better on MipNeRF 360 (31.03).</>],
          ['It is robust across many scenes.', <>Fig. 8, 420 CO3D scenes: mean absolute trajectory error 0.0056 for FlowMap, 0.0082 for DROID-SLAM and 0.0038 for a re-run of COLMAP, so COLMAP still has the lowest pose error.</>],
          ['The parameterisation is what makes it converge.', <>Section 3 and Fig. 9: treating depth, pose and intrinsics as free variables "empirically fails to converge to good poses and geometry".</>],
          ['Point tracks reduce drift on long sequences.', <>Section 7, Q2: switching tracks off moderately lowers view synthesis quality.</>],
        ]}
      />
      <p>
        The limits are in the paper's own discussion: it relies on off-the-shelf flow and tracking, it works on continuous video rather than unordered photo sets, and a 150-frame video takes about 20 minutes of optimisation. For a phone sweep over a plate, which is a short continuous video, it fits well. For three overlapping shelf photos taken a step apart, matching and RANSAC (the first section) is the better tool.
      </p>

      <H3>Infinitesimal versus finite triangulation</H3>
      <p>
        <Term id="parallax">Parallax</Term> is the way nearer points move more than far points when the camera translates. It is the one signal that carries depth, so the question is how much of it you have and how well you can measure it. The two classic regimes are two ends of the same idea. <b>Finite triangulation</b> (<Link to="/course/03-1-two-view-geometry#recovering-pose-and-triangulating">lesson 03.1</Link>) uses two distant views, intersects the two rays through the matched pixels, and reads off the point. <b>Infinitesimal triangulation</b> uses two nearly identical frames, so the second view is a small move of the first and the flow field is a measurement of parallax.
      </p>
      <p>
        Take the simplest rig: two cameras a distance <M>b</M> apart, called the <Term id="stereo-baseline">baseline</Term>, with parallel axes, looking at a point at depth <M>Z</M>. From equation (1) with a sideways move, the pixel shifts by <M>{String.raw`d = fb/Z`}</M> (we drop the sign and call it the disparity or flow magnitude). A camera with <M>f=1000</M> px that moves 2 cm sideways sees a point 2 m away shift by <M>1000 \cdot 0.02/2 = 10</M> px. Inverting gives depth, <M>{String.raw`Z = fb/d`}</M>.
      </p>
      <h4>Derivation: how flow noise becomes depth error</h4>
      <p>You never measure <M>d</M> exactly. Say the measurement has error <M>{String.raw`\sigma_u`}</M> pixels. Propagate it through <M>{String.raw`Z = fb/d`}</M>.</p>
      <Math>{String.raw`\begin{aligned}
\frac{dZ}{dd} &= -\frac{fb}{d^2} && \text{differentiate } Z = fb/d \\
&= -\frac{Z^2}{fb} && \text{substitute } d = fb/Z \\
\sigma_Z &\approx \Big|\frac{dZ}{dd}\Big|\,\sigma_u = \frac{Z^2}{f\,b}\,\sigma_u && \text{a small error in } d \text{ moves } Z \text{ by this much}
\end{aligned}`}</Math>
      <p>
        <b>Result.</b> <M>{String.raw`\sigma_Z \propto Z^2\sigma_u/(fb)`}</M>. <b>Intuition.</b> Depth error grows with the square of distance and shrinks with baseline. Far points barely move, so a fixed pixel error is a large depth error. With <M>f = 1000</M>, <M>Z = 2</M> m and <M>{String.raw`\sigma_u = 0.1`}</M> px, a 2 cm move gives <M>4 \cdot 0.1/20 = 0.02</M> m: 2 cm of depth error from a 2 cm move, a full 1% of the depth. A 20 cm baseline gives <M>0.002</M> m, ten times better, because the flow is ten times larger (100 px) for the same pixel noise. Python confirms it by simulation:
      </p>
      <Code lang="python" file="triangulation_numbers.py">{String.raw`
import numpy as np

# 1. Depth error versus baseline (infinitesimal triangulation, sideways move).
f, Z, sigma_u = 1000.0, 2.0, 0.1
rng = np.random.default_rng(0)
for b in (0.02, 0.20):
    d = f * b / Z                                    # true flow magnitude in pixels
    Z_hat = f * b / (d + rng.normal(0, sigma_u, 100_000))
    print(f"b={b:4.2f} m: flow {d:5.1f} px, empirical sigma_Z {Z_hat.std() * 1000:6.2f} mm, formula Z^2 sigma_u/(f b) {Z**2 * sigma_u / (f * b) * 1000:6.2f} mm")

# 2. Induced flow from depth and pose, and the depth-free rotation part.
K = np.array([[800., 0, 320], [0, 800., 240], [0, 0, 1]])
def induced_flow(u, v, Z, R, t):
    x = np.stack([u, v, np.ones_like(u)])            # (3, N) homogeneous pixels
    X1 = Z * (np.linalg.inv(K) @ x)                  # back-project with depth
    X2 = R @ X1 + t[:, None]                         # move: X2 = R X1 + t
    p = K @ X2
    return p[:2] / p[2] - x[:2]                      # reproject, subtract the start

v, u = np.mgrid[0:480:60, 0:640:80].astype(float)
u, v = u.ravel(), v.ravel()
yaw = np.radians(2.0)
R = np.array([[np.cos(yaw), 0, np.sin(yaw)], [0, 1, 0], [-np.sin(yaw), 0, np.cos(yaw)]])
for name, Zs in (("depth 1 m", np.full_like(u, 1.0)), ("depth 5 m", np.full_like(u, 5.0))):
    F = induced_flow(u, v, Zs, R, np.zeros(3))
    print(f"pure rotation, {name}: flow shape {F.shape}, mean flow {F.mean(1).round(2)}")
t = np.array([-0.05, 0, 0])                          # camera moves 5 cm to the right
F1 = induced_flow(u, v, np.full_like(u, 1.0), np.eye(3), t)
F5 = induced_flow(u, v, np.full_like(u, 5.0), np.eye(3), t)
print("pure translation, flow u at 1 m and 5 m:", F1[0].mean().round(1), F5[0].mean().round(1), "(f b / Z = 40.0 and 8.0)")

# 3. Drift of chained flow: random error versus a small systematic bias.
n, sig, bias = 60, 0.3, 0.05
walks = rng.normal(0, sig, (20_000, n)).sum(1)
print(f"random only: rms drift after {n} frames {walks.std():.2f} px (sigma sqrt(n) = {sig * np.sqrt(n):.2f})")
print(f"plus bias {bias} px/frame: {np.sqrt(walks.var() + (bias * n) ** 2):.2f} px")

# prints:
# b=0.02 m: flow  10.0 px, empirical sigma_Z  20.01 mm, formula Z^2 sigma_u/(f b)  20.00 mm
# b=0.20 m: flow 100.0 px, empirical sigma_Z   2.00 mm, formula Z^2 sigma_u/(f b)   2.00 mm
# pure rotation, depth 1 m: flow shape (2, 64), mean flow [29.42  0.03]
# pure rotation, depth 5 m: flow shape (2, 64), mean flow [29.42  0.03]
# pure translation, flow u at 1 m and 5 m: -40.0 -8.0 (f b / Z = 40.0 and 8.0)
# random only: rms drift after 60 frames 2.33 px (sigma sqrt(n) = 2.32)
# plus bias 0.05 px/frame: 3.80 px
`}</Code>
      <p>
        The second block of that script is equation (1) in code. The rotation-only flow is the same at depth 1 m and 5 m, and a 5 cm translation gives 40 px at 1 m and 8 px at 5 m, exactly <M>fb/Z</M>.
      </p>
      <p>
        If larger baselines are better, why not always use them? Because matching gets harder. At small baseline the two frames are nearly identical, the flow is a few pixels, and a local method finds it easily. As the baseline grows, the search range grows with it (10 px becomes 100 px), appearance changes with viewpoint, and occlusions appear. At some point the matcher's window is too small to contain the true match. Drag the baseline in the widget: the magenta depth error falls, the cyan search range rises, and a baseline beyond your matcher's window (shaded) simply fails. The best choice is the widest baseline your matcher still handles.
      </p>
      <BaselineWidget />
      <p>
        This is the food phone sweep in numbers. At <M>Z = 0.4</M> m, <M>f = 1000</M> px and 0.5 px of flow noise, a 10 cm sweep gives <M>0.4^2 \cdot 0.5/(1000 \cdot 0.1) \approx 0.8</M> mm of depth error. A 1 cm hand wobble gives 8 mm, and the meal you want to measure is 20 to 40 mm tall. Small motions give depth you cannot trust, which is why <Link to="/deep/food/03-metric-scale">food chapter 03</Link> asks for a deliberate sweep. These numbers assume you know the baseline b. Images alone do not give it, so depth from motion is fixed only up to a global factor, the same scale ambiguity as in module 03. A reference object or the phone's own motion tracking supplies the metric scale.
      </p>
      <GoesWrong
        title="Depth from a phone that only rotates"
        symptom={<>The depth map of a plate looks smooth and plausible but heights come out wrong, and change when you re-run the capture. Flow-based reconstruction reports huge uncertainty or an unstable pose.</>}
        cause={<>The user pivoted the phone in place instead of moving it sideways. Pure rotation produces flow that is independent of depth (equation 1), so there is no parallax. A small rotation error also leaks into depth, as in the widget.</>}
        fix={<>Ask for a translating sweep. Check for parallax before trusting depth: compare the flow after removing the best-fit rotation (a homography) with the noise level, and refuse the capture if the residual is under about a pixel.</>}
      />

      <H3>In practice: flow, tracks or matches</H3>
      <p>
        The three tools answer different questions, so pick by what you need out. Dense flow answers "how did every pixel move since the last frame". Long-term tracks answer "where did this point go over the whole clip, and was it visible". Sparse matches answer "which points in these two photos are the same, and what is the camera pose between them".
      </p>
      <Table label="Decision table">
        <thead>
          <tr><th></th><th>Dense flow</th><th>Long-term tracks</th><th>Sparse matches</th></tr>
        </thead>
        <tbody>
          <tr><td>Best for</td><td>Short-range motion cues, stabilisation, warping frames</td><td>Objects, body parts, points of interest, 4D reconstruction</td><td>Camera pose and mapping, stitching</td></tr>
          <tr><td>Output</td><td>A motion vector per pixel per frame pair</td><td>A trajectory and visibility flag per query point</td><td>Pairs of pixels with an inlier mask, then pose</td></tr>
          <tr><td>Drift</td><td>None for one pair, large if you chain it</td><td>Bounded: anchored to the query</td><td>None between the two images</td></tr>
          <tr><td>Cost</td><td>A network pass per frame pair, dense</td><td>A network pass per clip window, scales with the number of queries</td><td>Cheap on CPU for classical SIFT or ORB</td></tr>
          <tr><td>Typical failure</td><td>Large motions, occlusions, textureless regions</td><td>Fast motion blur, long occlusions, points on reflective surfaces</td><td>Repeated texture, low texture, wide viewpoint change</td></tr>
        </tbody>
      </Table>
      <p>
        Three rules follow. Never integrate flow over a long span yourself: use a tracker, or re-anchor to the query. Check for parallax before trusting depth from small motions, and prefer the widest baseline that your matcher still handles. And when tracks or flow do not give a stable pose, fall back to a mature pipeline. COLMAP uses sparse matches and bundle adjustment. A feed-forward model such as VGGT (<Link to="/course/08-2-neural-3d#feed-forward-3d-dust3r-mast3r-and-vggt">lesson 08.2</Link>) skips matching altogether.
      </p>
      <GoesWrong
        title="Repeated shelf packs give a confident wrong homography"
        symptom={<>Two photos of one bay stitch with a visible seam. The stitch shows one pack too many or too few, yet RANSAC reports hundreds of inliers.</>}
        cause={<>A row of identical packs makes descriptors almost identical. The ratio test drops most of them, but a few survive, and shifts of exactly one pack width are as geometrically consistent as the true shift. The inlier count measures consistency, not correctness.</>}
        fix={<>Require inliers to spread across the overlap, not cluster in one repeated row. Add non-repeating anchors (shelf edges, price labels, end caps), constrain the homography (shelf edges must stay horizontal), and check the shift against the expected 30% overlap. See <Link to="/deep/shelf/04-shelf-geometry#multiple-photos-of-one-bay">shelf chapter 04</Link>.</>}
      />
      <FurtherReading
        items={[
          { title: 'FlowMap: High-Quality Camera Poses, Intrinsics, and Depth via Gradient Descent', href: 'https://arxiv.org/abs/2404.15259', why: 'Read Sections 3 and 4 with equation (1) next to you; the paper is short on notation.' },
          { title: 'COLMAP tutorial', href: 'https://colmap.github.io/tutorial.html', why: 'Shows the feature extraction, matching with geometric verification and mapping steps that the sparse pipeline feeds.' },
          { title: 'TAP-Vid: A Benchmark for Tracking Any Point in a Video', href: 'https://arxiv.org/abs/2211.03726', why: 'Defines the point tracking task and how it is scored, which is the vocabulary all later trackers use.' },
        ]}
      />
      <Checks>
        <Check q="A camera moves 2 cm sideways, f = 1000 px, and a point sits 2 m away. Predict the flow, then the depth error for 0.1 px flow noise, and compare with a 20 cm baseline.">
          <p>The flow is <M>fb/Z = 1000 \cdot 0.02/2 = 10</M> px. The depth error is <M>Z^2\sigma_u/(fb) = 4 \cdot 0.1/20 = 0.02</M> m, 2 cm, which is 1% of the depth. With a 20 cm baseline the flow is 100 px and the error is <M>4 \cdot 0.1/200 = 0.002</M> m, 2 mm. Ten times the baseline gives ten times the precision, and costs ten times the search range for the matcher.</p>
        </Check>
        <Check q="Chained flow has a per-frame random error of 0.3 px and the clip has 60 frames. Estimate the drift, and say what you would use instead.">
          <p>Independent errors add in variance, so the standard deviation per axis is <M>0.3\sqrt{60} \approx 2.3</M> px, about 3.3 px radially. If the errors share a bias of only 0.05 px per frame, add <M>60 \cdot 0.05 = 3</M> px on top, which is why bias is worse than noise. A real occlusion breaks the chain completely. Use a tracker that matches against the query every frame (TAPIR, CoTracker3, TAPNext) and keep its visibility flag.</p>
        </Check>
        <Check q="Derive why the induced flow from a pure camera rotation does not depend on depth, and say what that means for recovering depth.">
          <p>Back-project, rotate, reproject: <M>{String.raw`\mathbf x' = \pi(K R\, Z K^{-1}\tilde{\mathbf x})`}</M>. The scalar <M>Z</M> multiplies the whole argument, and <M>\pi</M> divides by the third coordinate, so <M>Z</M> cancels and the flow is <M>{String.raw`\pi(K R K^{-1}\tilde{\mathbf x}) - \mathbf x`}</M>, the rotation homography. Depth only enters through the translation term <M>K\mathbf t/Z</M>. So a purely rotating camera carries no depth information, and a rotation estimate that is wrong by 1 degree creates about 17 px of flow at <M>f=1000</M>, which looks like parallax from a 5 cm move at 3 m.</p>
        </Check>
      </Checks>
    </div>
  )
}
