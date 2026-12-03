import { Link } from 'react-router-dom'
import { Check, Checks, Code, Fig, FurtherReading, GoDeeper, GoesWrong, H3, InTheWild, M, Math, Note, Refresher, Table, Term, TryIt, Walk } from '../../../components'
import { ClassicalVsLearnedFig, SfmPipelineFig, SlamFig, StereoRigFig } from '../widgets/m03Figures'

export default function M03_2StereoSfmAndSlam() {
  return (
    <div className="m03">
      <Refresher>
        <p>
          From <Link to="/course/03-1-two-view-geometry#the-essential-and-fundamental-matrices">lesson 03.1</Link>: two views constrain a match to an epipolar line, <M>E</M> gives the relative pose up to scale, and <Link to="/course/03-1-two-view-geometry#recovering-pose-and-triangulating">triangulation and PnP</Link> turn matches and poses into 3D points and new camera poses. From <Link to="/course/02-2-features-and-homography#ransac">lesson 02.2</Link>: RANSAC removes wrong matches. This lesson puts those pieces into a stereo rig, a many-image pipeline and a moving camera.
        </p>
      </Refresher>
      <p>
        How do you turn the two-view building blocks into depth from a fixed rig, a full 3D reconstruction from many photos, and a live pose for a moving camera, and which parts can a network now replace?
      </p>
      <H3>Stereo and disparity</H3>
      <p>
        Stereo is two-view geometry with the camera arrangement chosen to make matching easy. <em><Term id="stereo-rectification">Rectification</Term></em> warps both images (with two homographies) so that the optical axes become parallel, the image planes coplanar and the epipolar lines horizontal and at the same row. The epipoles go to infinity (the case from the <Link to="/course/03-1-two-view-geometry#two-views-of-one-point">epipolar widget of lesson 03.1</Link> with <M>{String.raw`t_z = 0`}</M> and no yaw). A match then has the same <M>{String.raw`v`}</M> in both images and differs only in <M>{String.raw`u`}</M>. <code>cv2.stereoRectify</code> computes the rectifying rotations and projection matrices from the calibration, and <code>cv2.initUndistortRectifyMap</code> with <code>cv2.remap</code> applies them.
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
        <em><Term id="structure-from-motion">Structure from motion</Term></em> (SfM) reconstructs the 3D structure and all camera poses from an unordered collection of photos. The classic incremental pipeline chains the pieces from <Link to="/course/03-1-two-view-geometry">lesson 03.1</Link>:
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
        Here <M>{String.raw`\pi`}</M> is the projection of <Link to="/course/01-1-the-camera-model#the-pinhole-model">lesson 01.1</Link>, and <M>{String.raw`\rho`}</M> is a robust loss (Huber or Cauchy) that stops a few bad tracks from distorting the result. A real problem has thousands of cameras and millions of points, but each point only appears in a few cameras, so the normal equations are sparse and are solved with Levenberg-Marquardt using the Schur complement trick (eliminate the points, solve a small camera system). Two details to know. First, the solution has <em>gauge freedom</em>: a global rotation, translation and scale (7 degrees of freedom) leave the error unchanged, so one camera is fixed and a scale is set by convention (the first baseline is 1, or a known length). Second, accuracy is measured in reprojection pixels, not in metric units, until scale is fixed externally.
      </p>
      <p>
        <strong>Tools.</strong> COLMAP is the standard open-source <em>incremental</em> SfM and multi-view stereo system. GLOMAP is a <em>global</em> SfM system: instead of adding images one at a time, it estimates all rotations and positions jointly from the pairwise geometry, which is faster on large sets. The output of SfM is a set of camera poses and a sparse point cloud. What comes next is dense reconstruction (multi-view stereo), or NeRF and Gaussian-splat training that start from the SfM poses; see <Link to="/course/08-2-neural-3d">lesson 08.2</Link>.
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
        <em>Feed-forward 3D</em> goes further and skips the pipeline. DUSt3R and its successor MASt3R regress a <em><Term id="pointmap">pointmap</Term></em> (a 3D coordinate for every pixel) for a pair of images in one pass, with poses and depth following from it. VGGT extends this to many images at once and outputs camera poses, depth, pointmaps and tracks in a single forward pass. They are fast, robust to low texture and few views, and need no calibration. What they give up is the audit trail (there is no reprojection error to check) and exact metric scale, and they can be slow or memory heavy for very many images. <Link to="/course/08-2-neural-3d#feed-forward-3d-dust3r-mast3r-and-vggt">Lesson 08.2</Link> covers what they replace and what they still need.
      </p>
      <Fig wide caption={<><strong>Classical versus learned reconstruction.</strong> The same outputs (poses, depth, points) from three routes. Geometry (RANSAC, bundle adjustment) can wrap learned matching. A feed-forward network replaces the pipeline altogether.</>}>
        <ClassicalVsLearnedFig />
      </Fig>
      <Note kind="key" label="A practical rule">
        <p>Use learned matches plus classical geometry when you need accuracy you can audit (survey, metrology, calibration). Use feed-forward models when you need speed and robustness on hard inputs (few views, low texture, quick previews), then verify or refine with geometry when the result drives a decision.</p>
      </Note>

      <Note kind="key" label="In practice">
        <ul>
          <li>For stereo, size the baseline for the farthest object you care about: depth error grows as <M>{String.raw`Z^2/(f_x B)`}</M>. Convert SGBM output (divide by 16) and rectify first.</li>
          <li>After SfM, read the number of registered images and the mean reprojection error before you trust the cloud. A poor registration poisons every NeRF or splat trained on those poses.</li>
          <li>For repetitive or textureless scenes, expect confident wrong matches. Keep geometric verification on, and consider learned matchers.</li>
          <li>A moving monocular camera gives a map in arbitrary units that can drift. Add a stereo pair, depth or an IMU when you need meters, and do not use SLAM when a fixed camera needs only one calibration.</li>
        </ul>
      </Note>

      <TryIt>
        <li>In <code>stereo_sgbm.py</code> change <code>blockSize</code> to 15 and look at the error near the box edges. What are you trading?</li>
        <li>In <code>stereo_sgbm.py</code> change the box disparity from 24 to 60 while keeping <code>numDisparities=48</code>. What does the box region look like, and which parameter do you change?</li>
      </TryIt>

      <GoDeeper to="/course/08a-differentiable-rendering#learned-structure-from-motion-scene-coordinate-regression">The advanced page shows how scene coordinate regression replaces matching with a network that predicts 3D points directly.</GoDeeper>

      <FurtherReading
        items={[
          { title: 'Structure-from-Motion Revisited (Schonberger and Frahm, CVPR 2016)', href: 'https://openaccess.thecvf.com/content_cvpr_2016/html/Schonberger_Structure-From-Motion_Revisited_CVPR_2016_paper.html', why: 'the paper behind COLMAP: the incremental pipeline of this page, with the engineering that makes it robust.' },
        ]}
      />

      <Checks>
        <Check q="A stereo rig has f = 800 px and B = 0.12 m. What depth error follows from a 0.5 px disparity error at Z = 2 m and at Z = 6 m?">
          <p>Use <M>{String.raw`\mathrm{d}Z = Z^2\,\mathrm{d}d / (f B)`}</M> with <M>{String.raw`fB = 96`}</M> px·m. At 2 m: <M>{String.raw`4 \times 0.5 / 96 = 0.021`}</M> m, about 2 cm. At 6 m: <M>{String.raw`36 \times 0.5 / 96 = 0.1875`}</M> m, about 19 cm. Tripling the distance multiplies the error by 9, because the error grows as <M>{String.raw`Z^2`}</M>. The disparities are 48 px at 2 m and 16 px at 6 m, so the same half-pixel error is 1 percent of the disparity in one case and 3 percent in the other.</p>
        </Check>
        <Check q="Bundle adjustment: if you scale every 3D point and every camera translation by 10 and leave the rotations alone, what happens to the reprojection error, and what do you do about it?">
          <p>Nothing changes: every ray, angle and pixel stays put, so the cost is identical. The same holds for a global rotation or translation of the whole model. These 7 degrees of freedom (the gauge) make the minimum non-unique, so the solver fixes one camera and sets a scale by convention (first baseline 1, or a known length). Meters appear only when you bring an external measurement.</p>
        </Check>
        <Check q="COLMAP registers 40 of 120 photos of a supermarket aisle, and a splat trained on the poses looks like soup. What do you check first, and why?">
          <p>Identical shelves are a repetitive scene: they produce confident wrong matches, and pairs with few correct inliers get dropped, so many images never register. Look at the number of registered images, the mean reprojection error and the sparse cloud. Then add matching with more overlap or a learned matcher, shoot with enough parallax, and re-run before training. The splat cannot repair poses it was handed as fixed.</p>
        </Check>
      </Checks>
    </div>
  )
}
