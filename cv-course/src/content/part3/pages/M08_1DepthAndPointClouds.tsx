import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, M, Math, Note, Refresher, Table, Term, TryIt, Walk } from '../../../components'
import { DepthCloudViewer } from '../widgets/m08Viewer'
import { ScanlineFig } from '../widgets/m08Figs'

export default function M08_1DepthAndPointClouds() {
  return (
    <div className="m08">
      <Refresher>
        <p>
          Depth becomes 3D through the intrinsics <Link to="/course/01-1-the-camera-model#intrinsics-k">K</Link> and the <Link to="/course/01-2-calibration-and-back-projection#back-projection-from-pixel-to-ray">back-projected ray</Link> of lessons 01.1 and 01.2. The disparity of a <Link to="/course/03-2-stereo-sfm-and-slam#stereo-and-disparity">stereo pair</Link> and the camera poses from <Link to="/course/03-2-stereo-sfm-and-slam#structure-from-motion">structure from motion</Link> come from lesson 03.2. Depth here is always <M>Z</M> along the optical axis.
        </p>
      </Refresher>
      <p>
        This lesson asks how far one image or one sensor gets you toward a 3D measurement, and what you must anchor before you trust the numbers.
      </p>
      <H3>Depth from one image</H3>
      <p>
        A single image does not determine depth. Every point on a ray through the pixel projects to the same place, so the <Link to="/course/01-2-calibration-and-back-projection#back-projection-from-pixel-to-ray">back-projection geometry</Link> of lesson 01.2 leaves one unknown per pixel. A network fills it in with priors it learned from data: familiar object sizes, which object occludes which, texture getting finer with distance, and the ground plane rising toward the horizon. Models you will meet are MiDaS, Depth Anything V2 and Marigold, which reuses the prior of an image diffusion model.
      </p>
      <p>
        What the network outputs matters more than how good it looks. There are three kinds, and they allow different uses.
      </p>
      <Table>
        <thead><tr><th>Output</th><th>Correct up to</th><th>Can you measure with it?</th></tr></thead>
        <tbody>
          <tr><td><strong><Term id="relative-depth">Relative</Term></strong></td><td>any monotone function of depth</td><td>Ordering only: A is nearer than B.</td></tr>
          <tr><td><strong><Term id="affine-invariant-depth">Affine-invariant</Term></strong></td><td><M>{String.raw`d \approx s\, d_{\text{true}} + t`}</M></td><td>Shapes and ratios of differences, after you recover <M>{String.raw`s, t`}</M>.</td></tr>
          <tr><td><strong><Term id="metric-depth">Metric</Term></strong></td><td>nothing (meters)</td><td>Yes, if the model was right about scale.</td></tr>
        </tbody>
      </Table>
      <ScanlineFig />
      <p>
        Why do models output the middle kind? Training sets come from different sensors. Stereo rigs, LiDAR, structure from motion and synthetic renders each have their own scale and often an unknown offset. A loss that compares metric values directly would punish the network for a scale it cannot know. So MiDaS-style training uses a <Term id="scale-shift-invariant-loss">scale-and-shift-invariant loss</Term>: for every training image, solve for the best <M>{String.raw`s, t`}</M> first, then penalize what is left. The network learns shape; the units are left out on purpose. The practical consequence: the raw output of a relative model cannot be measured. A card that is 85 mm wide has no width in disparity units.
      </p>
      <GoesWrong
        title="Relative depth read as meters"
        symptom="The same plate gives different widths in two photos of one table. A mapping from model output to meters fitted on one image is wrong on the next: in a synthetic check, a point truly at 1.0 m came out at 1.45 m in the second image."
        cause={<>The scale <M>s</M> and shift <M>t</M> of an affine-invariant model are chosen by the network for each image, so no fixed formula turns its output into meters. The raw numbers are also inverse depth, so even the units of a difference are not meters.</>}
        fix={<>Treat the raw map as a shape. Anchor every image with its own fit of <M>(s, t)</M> (a reference card, a known plane, sparse LiDAR), spread over near and far points, or use a metric model and verify it against a known length in the scene.</>}
      />
      <Note kind="key" label="Depth versus disparity">
        <p>
          MiDaS and Depth Anything predict inverse depth (<Term id="disparity">disparity</Term>), where larger means nearer. The affine ambiguity lives in that space: <M>{String.raw`d \approx s \cdot \tfrac{1}{Z} + t`}</M>, not in <M>{String.raw`Z`}</M>. Fit and invert in the space the model predicts, as the code below does. Depth <M>{String.raw`Z`}</M> is always along the optical axis, never the range to the camera center (see the conventions in <Link to="/course/01-1-the-camera-model">lesson 01.1</Link>).
        </p>
      </Note>
      <h4>Aligning a relative map by least squares</h4>
      <p>
        Suppose you know the true depth <M>{String.raw`z_i`}</M> at a few pixels (LiDAR samples, a reference object, a plane). With the model's values <M>{String.raw`d_i`}</M> at the same pixels, find the scale and shift that minimize
      </p>
      <Math label="(1)">{String.raw`\min_{s,t}\; \sum_{i=1}^{n} \left( s\, d_i + t - z_i \right)^2`}</Math>
      <p>Setting both partial derivatives to zero gives two linear equations, the normal equations:</p>
      <Math>{String.raw`\begin{bmatrix} \sum d_i^2 & \sum d_i \\ \sum d_i & n \end{bmatrix} \begin{bmatrix} s \\ t \end{bmatrix} = \begin{bmatrix} \sum d_i z_i \\ \sum z_i \end{bmatrix}`}</Math>
      <p>The 2 by 2 system has a closed-form solution:</p>
      <Math>{String.raw`s = \frac{n \sum d_i z_i - \sum d_i \sum z_i}{n \sum d_i^2 - \left(\sum d_i\right)^2}, \qquad t = \bar z - s\, \bar d`}</Math>
      <p>
        Worked example with three anchors <M>{String.raw`(d, z) = (0.5, 1.5), (1.0, 2.5), (2.0, 4.5)`}</M>. Then <M>{String.raw`n = 3`}</M>, <M>{String.raw`\sum d = 3.5`}</M>, <M>{String.raw`\sum z = 8.5`}</M>, <M>{String.raw`\sum d^2 = 5.25`}</M>, <M>{String.raw`\sum dz = 12.25`}</M>. The denominator is <M>{String.raw`3 \cdot 5.25 - 3.5^2 = 3.5`}</M>, so <M>{String.raw`s = (3 \cdot 12.25 - 3.5 \cdot 8.5)/3.5 = 2`}</M> and <M>{String.raw`t = 8.5/3 - 2 \cdot 3.5/3 = 0.5`}</M>. The three points lie on a line, so the fit is exact. With real anchors the residuals tell you how far to trust the result.
      </p>
      <Note kind="warn" label="Needs two different d values">
        <p>The denominator is <M>{String.raw`n \sum d^2 - (\sum d)^2 = n^2 \operatorname{Var}(d)`}</M>. If every anchor has about the same <M>{String.raw`d`}</M> (all anchors on one flat patch), the system is singular: you can fit <M>{String.raw`s`}</M> or <M>{String.raw`t`}</M> but not both. Spread the anchors over near and far.</p>
      </Note>
      <Code lang="python" file="align_scale_shift.py">{String.raw`
import numpy as np

rng = np.random.default_rng(0)

# Ground truth: a 48x64 depth map of a tilted floor, in meters (Z along the optical axis).
H, W, fx, cx, cy = 48, 64, 56.0, 31.5, 23.5
v, u = np.mgrid[0:H, 0:W]
z_true = 1.6 / np.clip(0.34 + 0.0125 * (v - cy), 0.05, None)      # floor: Z = h / (a + b*(v-cy))

# A "relative" model: an unknown affine transform of true depth, plus noise.
s0, t0 = 2.0, 0.5
d = (z_true - t0) / s0 + rng.normal(0, 0.01, z_true.shape)

# Sparse anchors with known metric depth (say, 20 LiDAR samples) and two bad ones.
idx = rng.choice(H * W, 20, replace=False)
dz, zz = d.ravel()[idx].copy(), z_true.ravel()[idx].copy()
zz[:2] += 1.5                                                      # outliers

def fit_scale_shift(d, z):
    """min over s, t of sum (s d_i + t - z_i)^2 via the 2x2 normal equations."""
    n = len(d)
    A = np.array([[np.sum(d * d), np.sum(d)], [np.sum(d), n]])
    b = np.array([np.sum(d * z), np.sum(z)])
    return np.linalg.solve(A, b)                                   # (s, t)

s, t = fit_scale_shift(dz, zz)
print(f"plain LS with 2 outliers: s={s:.3f}, t={t:.3f}")

def ransac_scale_shift(d, z, iters=200, tol=0.05, seed=0):
    r = np.random.default_rng(seed)
    best, best_in = None, 0
    for _ in range(iters):
        i, j = r.choice(len(d), 2, replace=False)
        if abs(d[i] - d[j]) < 1e-6:
            continue
        s = (z[i] - z[j]) / (d[i] - d[j]); t = z[i] - s * d[i]
        inl = np.abs(s * d + t - z) < tol
        if inl.sum() > best_in:
            best, best_in = inl, inl.sum()
    return fit_scale_shift(d[best], z[best]), best_in

(s, t), n_in = ransac_scale_shift(dz, zz)
print(f"RANSAC then LS ({n_in}/20 inliers): s={s:.3f}, t={t:.3f}  (truth 2.0, 0.5)")

z_hat = s * d + t
print(f"median |Z error| after alignment: {np.median(np.abs(z_hat - z_true)):.4f} m")

# The same fit in disparity space: models like MiDaS output inverse depth up to scale and shift.
disp_true = 1.0 / z_true
disp_pred = (disp_true - 0.02) / 0.5                                # affine in disparity, not in depth
sd, td = fit_scale_shift(disp_pred.ravel()[idx[2:]], disp_true.ravel()[idx[2:]])
z_from_disp = 1.0 / np.clip(sd * disp_pred + td, 1e-3, None)
print(f"disparity-space fit: s={sd:.3f}, t={td:.3f}, median |Z error| {np.median(np.abs(z_from_disp - z_true)):.4f} m")
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>The synthetic "model output" <code>d</code> is the true depth passed through <code>(z - t0) / s0</code> plus noise, so we know the answer is <code>s = 2, t = 0.5</code>.</Walk.Step>
        <Walk.Step><code>fit_scale_shift</code> is equation (1) as the 2 by 2 normal equations, solved with <code>np.linalg.solve</code>. Two anchors are corrupted by 1.5 m, and plain least squares gets pulled away from the truth.</Walk.Step>
        <Walk.Step><code>ransac_scale_shift</code> samples two anchors, computes the exact line through them, counts anchors within 5 cm and refits on the largest inlier set. Two points define <M>{String.raw`s, t`}</M>, so the minimal sample is 2 (compare the 4-point homography in <Link to="/course/02-2-features-and-homography#homography">lesson 02.2</Link>).</Walk.Step>
        <Walk.Step>The last block repeats the fit in disparity space: the fake model is affine in <M>{String.raw`1/Z`}</M>, we fit against <code>1/z</code> and invert with <code>1 / (s d + t)</code>. The clip guards against <M>{String.raw`s d + t \le 0`}</M>, which would mean negative or infinite depth (typically sky).</Walk.Step>
      </Walk>
      <p>
        The failure modes of monocular depth are predictable. Glass and mirrors show the depth of what is behind or reflected, not of the surface. Sky has no valid depth, and relative models often put it at a plausible but arbitrary far value. Thin structures such as wires and chair legs are smeared into their background. Depth edges are blurry, which creates flying pixels when you back-project (next sections). Scenes unlike the training data, such as a close-up of food on a plate shot from 20 cm, can have the right ordering with a distorted shape.
      </p>
      <Code lang="python" file="depth_models.py">{String.raw`
# needs: pip install transformers torch pillow (downloads weights on first run)
import torch
from PIL import Image
from transformers import AutoImageProcessor, DepthProForDepthEstimation, pipeline

image = Image.open("table.jpg").convert("RGB")

# 1) Depth Anything V2 through the pipeline: relative (affine-invariant) depth, so align it before measuring.
pipe = pipeline("depth-estimation", model="depth-anything/Depth-Anything-V2-Small-hf")
out = pipe(image)
rel = out["predicted_depth"].squeeze().numpy()            # raw model output, not meters
print("relative depth:", rel.shape, float(rel.min()), float(rel.max()))

# 2) Depth Pro (Apple): metric depth and an estimated focal length from one image.
processor = AutoImageProcessor.from_pretrained("apple/DepthPro-hf")
model = DepthProForDepthEstimation.from_pretrained("apple/DepthPro-hf").eval()
inputs = processor(images=image, return_tensors="pt")
with torch.no_grad():
    outputs = model(**inputs)
post = processor.post_process_depth_estimation(outputs, target_sizes=[(image.height, image.width)])[0]
depth_m = post["predicted_depth"]                           # meters, Z along the optical axis
print("metric depth range (m):", float(depth_m.min()), float(depth_m.max()))
print("estimated focal length (px):", float(post["focal_length"]))
`}</Code>
      <Note kind="warn" label="Check the model card">
        <p>This snippet needs weights and was checked against the current Hugging Face docs for the <code>depth-estimation</code> pipeline and <code>DepthProForDepthEstimation</code>. Whether an output is relative or metric, and whether larger means nearer, is decided by the checkpoint. Read its card before you measure with it.</p>
      </Note>

      <H3>Making depth metric</H3>
      <p>
        There are two routes to meters. The first is a model trained to output metric depth directly: ZoeDepth, Metric3D v2, UniDepth, Depth Pro, and the metric variants of Depth Anything 3. Depth scale and focal length are entangled in a single image. A bigger lens with a farther object looks like a smaller lens with a nearer object. So these models either estimate the camera, as Depth Pro does with a focal length, or take intrinsics as an input or an internal prediction. If your camera is unusual, or you crop or resize without updating <M>{String.raw`K`}</M>, metric output can be off by a factor.
      </p>
      <p>
        The second route anchors a relative map. You need known depths at a few pixels, and several sources are common:
      </p>
      <ul>
        <li>a reference object of known size lying on the surface (a credit card is 85.6 mm wide);</li>
        <li>sparse LiDAR or time-of-flight samples, as on a phone;</li>
        <li>a table plane whose distance is known from the camera setup;</li>
        <li>sparse points from structure from motion (<Link to="/course/03-2-stereo-sfm-and-slam#structure-from-motion">lesson 03.2</Link>).</li>
      </ul>
      <p>
        Fit <M>{String.raw`(s, t)`}</M> as above, with RANSAC so a card detection that grabbed the wrong corner does not poison the fit. Both routes need a sanity check, because metric depth can still be wrong. Models have a training range (indoor scenes up to about 10 m, say), an indoor versus outdoor bias, and trouble with fisheye lenses or heavy crops.
      </p>
      <Note kind="key" label="Error propagation">
        <p>
          Scale errors compound. If the metric depth is too large by 5%, every back-projected coordinate (<M>{String.raw`X, Y, Z`}</M> all scale with <M>{String.raw`Z`}</M>) grows by 5%, so lengths are 5% too long, areas <M>{String.raw`1.05^2 \approx 1.10`}</M> and volumes <M>{String.raw`1.05^3 \approx 1.16`}</M>, about 15% too large. A food-portion app that wants volumes within 10% needs scale within about 3%. The food case study spends a whole chapter on this: <Link to="/deep/food/03-metric-scale">food chapter 03</Link>.
        </p>
      </Note>

      <GoesWrong
        title="Glass, mirrors and shiny plates give holes or wrong depth"
        symptom="A depth sensor returns holes on a glass plate or a steel tray, or a flat depth of the floor behind it, and the portion volume of that item comes out near zero or wildly off."
        cause={<>Structured-light, stereo and time-of-flight sensors assume that the light they see came from the first surface it hit. Glass passes the pattern through and a polished surface mirrors it, so the sensor reports no match, or the depth of a reflection. Intel's RealSense optical-filter note lists air-glass interfaces, clear coatings and reflections from shiny floors or glass doors as causes of holes and incorrect depth.</>}
        fix={<>Count valid depth pixels inside each object mask and flag items below, say, 90 percent. Fill small holes only from a fitted plane or neighbours you trust. Reduce glare with a polarizing filter or a matte reference layout, and do not apply a metric depth model's output to a reflective item without an independent length check.</>}
      />

      <H3>Point clouds and meshes</H3>
      <p>
        Once depth is metric, every pixel becomes a 3D point. With the intrinsics from <Link to="/course/01-1-the-camera-model#intrinsics-k">lesson 01.1</Link>, back-projection is
      </p>
      <Math label="(2)">{String.raw`\mathbf{X} = Z\, K^{-1} \begin{bmatrix} u \\ v \\ 1 \end{bmatrix}, \qquad X = \frac{(u - c_x) Z}{f_x},\quad Y = \frac{(v - c_y) Z}{f_y}`}</Math>
      <p>
        Take a 1600 by 1200 image with <M>{String.raw`f_x = f_y = 800`}</M> px and <M>{String.raw`(c_x, c_y) = (800, 600)`}</M>. A pixel at <M>{String.raw`(u, v) = (1000, 660)`}</M> with <M>{String.raw`Z = 0.9`}</M> m becomes <M>{String.raw`X = 200 \cdot 0.9 / 800 = 0.225`}</M> m, <M>{String.raw`Y = 60 \cdot 0.9/800 = 0.0675`}</M> m. One pixel at that depth covers <M>{String.raw`(Z/f_x)(Z/f_y) = (0.9/800)^2 \approx 1.27`}</M> mm². That pixel footprint is what the volume integral in the food case study sums.
      </p>
      <GoesWrong
        title="A K that does not match the image the model saw"
        symptom="The cloud is the right shape but the wrong size or skewed, and the error changes when you change the input resolution. With the 1600 by 1200 camera above resized to 800 by 600, pixel (500, 300) at 0.9 m back-projects to X = -0.619 m with the old K, against the correct -0.3375 m."
        cause={<>Resizing or cropping moves the pixels but not the numbers in K. Depth models that resize internally (many do, to a fixed input size) also return a map at their own resolution, so back-projecting it with the original K mixes two pixel grids.</>}
        fix={<>After a resize by factor <M>s</M>, use <M>f' = s f</M> and <M>c' = s (c + 0.5) - 0.5</M> (integer coordinates are pixel centers); after a crop, subtract the crop origin from <M>c_x, c_y</M>. Resize the depth map back to the image your K belongs to, or rescale K to the depth map, and check that the cloud of a known flat wall is flat.</>}
      />
      <p>
        The viewer below makes the equation visible. It holds a synthetic 64 by 48 depth map of a tilted floor, a 0.6 m box and a sphere. The "model" gives relative values whose true alignment is <M>{String.raw`s = 2, t = 0.5`}</M> m, and the true focal length is 56 px. Start from the wrong settings and watch what happens to the floor and the box, then use the fit button.
      </p>
      <DepthCloudViewer />
      <Note kind="key" label="What to try">
        <ul>
          <li>Set <M>{String.raw`t`}</M> to 0 and keep <M>{String.raw`s = 2`}</M>. The floor stops being flat and the box leans: a shift error changes the shape, not just the size.</li>
          <li>Set <M>{String.raw`s = 2.4`}</M> with <M>{String.raw`t = 0.6`}</M>, a pure 20% scale error. The shape is right and every length is 20% too long.</li>
          <li>Change <M>{String.raw`f_x`}</M> alone. Depth stays the same, so lateral coordinates scale and the cloud gets wider or narrower than its depth. The floor tilts.</li>
        </ul>
      </Note>
      <p>
        A depth map back-projected pixel by pixel is an <em><Term id="point-cloud">organized</Term></em> cloud: you still know which pixel each point came from, so neighbors are cheap to find and edges are easy to mask. After merging views or dropping points it becomes <em>unorganized</em>, an N by 3 array (plus colors) where neighbors need a k-d tree. Typical cleanup is voxel downsampling to a uniform density, normal estimation from local neighborhoods, and statistical outlier removal (drop points whose mean neighbor distance is far above average).
      </p>
      <Code lang="python" file="depth_to_cloud.py">{String.raw`
import numpy as np

H, W = 48, 64
fx = fy = 56.0
cx, cy = (W - 1) / 2, (H - 1) / 2
K = np.array([[fx, 0, cx], [0, fy, cy], [0, 0, 1.0]])

# Synthetic metric depth: a wall 4 m away with a 0.6 m wide box in front of it at 2.5 m, and invalid sky holes (0).
Z = np.full((H, W), 4.0)
box = np.zeros((H, W), bool)
half = 0.3 * fx / 2.5                                               # half width in pixels at 2.5 m
box[16:40, int(round(cx - half)):int(round(cx + half))] = True
Z[box] = 2.5
Z[:3] = 0.0                                                         # invalid pixels

def depth_to_points(Z, K, max_range=10.0, return_uv=False):
    """Back-project every valid pixel: X = Z K^-1 (u, v, 1)^T. Returns an N x 3 array in the camera frame."""
    H, W = Z.shape
    v, u = np.mgrid[0:H, 0:W]
    valid = np.isfinite(Z) & (Z > 0.05) & (Z < max_range)
    rays = np.stack([u[valid], v[valid], np.ones(valid.sum())], axis=0)   # 3 x N homogeneous pixels
    pts = (np.linalg.inv(K) @ rays * Z[valid]).T                          # N x 3
    return (pts, valid) if return_uv else pts

pts, valid = depth_to_points(Z, K, return_uv=True)
print("valid pixels:", valid.sum(), "of", H * W, " points shape:", pts.shape)

# Check against the known box: its pixel edges back-project to a 0.6 m width.
row = 28
us = np.where(box[row])[0]
left = np.linalg.inv(K) @ [us.min() - 0.5, row, 1] * 2.5
right = np.linalg.inv(K) @ [us.max() + 0.5, row, 1] * 2.5
print(f"box width from the cloud: {np.linalg.norm(right - left):.3f} m (truth 0.600, pixel quantization)")

# Depth is Z along the optical axis, not range. Range to a corner pixel is larger:
corner = depth_to_points(np.where(np.arange(H * W).reshape(H, W) == (H * W - 1), 4.0, 0.0), K)
print(f"corner: Z = 4.000 m, range = {np.linalg.norm(corner[0]):.3f} m")

# Mask flying pixels: points whose depth jumps by more than 10% against a neighbor.
def edge_mask(Z, rel=0.10):
    ok = Z > 0
    jump = np.zeros_like(ok)
    for dv, du in [(0, 1), (1, 0)]:
        a, b = Z[: H - dv, : W - du], Z[dv:, du:]
        j = np.abs(a - b) > rel * np.minimum(a, b)
        jump[: H - dv, : W - du] |= j
        jump[dv:, du:] |= j
    return ok & ~jump

keep = edge_mask(Z)
print("pixels kept after edge masking:", keep.sum())
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step><code>depth_to_points</code> builds the pixel grid with <code>np.mgrid</code> (v first, as NumPy indexes <code>[row, column]</code>), keeps pixels with finite depth in range, stacks <code>(u, v, 1)</code> and multiplies by <M>{String.raw`K^{-1}`}</M> and <M>{String.raw`Z`}</M>, which is equation (2) for all points at once.</Walk.Step>
        <Walk.Step>The check back-projects the left and right pixel <em>edges</em> (<code>±0.5</code> from the outermost box pixels) on one row. They are at the same depth, so their distance is the box width. It prints 0.58 m, not 0.60: the box edge is rounded to whole pixels, and one pixel at 2.5 m is 4.5 cm wide.</Walk.Step>
        <Walk.Step>The corner example shows depth versus range: at the corner pixel the range <code>‖X‖</code> is larger than <code>Z</code>. A model that outputs range needs dividing by the ray length before this code is correct.</Walk.Step>
        <Walk.Step><code>edge_mask</code> drops flying pixels. At a depth edge the network blends foreground and background, so a pixel lands between the box and the wall in 3D, floating in empty space. Comparing each depth with its right and lower neighbor and discarding jumps over 10% removes them.</Walk.Step>
      </Walk>
      <p>
        The Open3D calls for the same steps are short. Plane fitting with RANSAC finds the table, and ICP aligns two clouds by alternating nearest-neighbor matching and a rigid fit (it needs a rough starting pose, or it settles in a local minimum).
      </p>
      <Code lang="python" file="open3d_cleanup.py">{String.raw`
# needs: pip install open3d numpy
import numpy as np
import open3d as o3d

rng = np.random.default_rng(0)
table = np.c_[rng.uniform(-0.5, 0.5, (4000, 2)), rng.normal(0, 0.002, 4000)]       # z = 0 table
blob = rng.normal([0, 0, 0.04], [0.04, 0.04, 0.015], (800, 3))                      # food on it
pts = np.vstack([table, blob, rng.uniform(-1, 1, (50, 3))])                         # plus 50 outliers

pcd = o3d.geometry.PointCloud()
pcd.points = o3d.utility.Vector3dVector(pts)
pcd = pcd.voxel_down_sample(voxel_size=0.005)                                        # uniform density
pcd, _ = pcd.remove_statistical_outlier(nb_neighbors=20, std_ratio=2.0)              # drop floaters
pcd.estimate_normals(search_param=o3d.geometry.KDTreeSearchParamHybrid(radius=0.02, max_nn=30))

# RANSAC plane: returns (a, b, c, d) with ax + by + cz + d = 0 and the inlier indices.
(a, b, c, d), inliers = pcd.segment_plane(distance_threshold=0.005, ransac_n=3, num_iterations=500)
print("plane:", np.round([a, b, c, d], 3), "inliers:", len(inliers))

# ICP: align a shifted copy back onto the cloud (point-to-point, needs a rough starting pose).
moved = o3d.geometry.PointCloud(pcd)
moved.translate((0.02, -0.01, 0.0))
reg = o3d.pipelines.registration.registration_icp(
    moved, pcd, 0.05, np.eye(4), o3d.pipelines.registration.TransformationEstimationPointToPoint())
print("ICP fitness:", round(reg.fitness, 3), "translation found:", np.round(reg.transformation[:3, 3], 3))

# Poisson surface (needs consistent normals): returns a mesh and per-vertex densities.
mesh, dens = o3d.geometry.TriangleMesh.create_from_point_cloud_poisson(pcd, depth=8)
print("mesh triangles:", len(mesh.triangles))
`}</Code>
      <p>
        For a food-on-a-plate task you rarely need a <Term id="mesh">mesh</Term>. A table plane fitted to the points around the plate gives you a height for every pixel, and the volume is a sum of heights times pixel areas. Fitting that plane with an SVD is only a few lines and is exactly what the food chapters use.
      </p>
      <Code lang="python" file="plane_fit_svd.py">{String.raw`
import numpy as np

rng = np.random.default_rng(1)

# Table plane in camera coordinates: n.X + c = 0 with unit n pointing toward the camera side (up).
n_true = np.array([0.0, -np.cos(0.35), -np.sin(0.35)])               # y is down, so "up" is -y
c_true = 0.9
basis = np.linalg.svd(n_true[None])[2][1:]                           # two vectors spanning the plane
a, b = rng.uniform(-0.6, 0.6, (2, 400))
plane_pts = (-c_true * n_true) + a[:, None] * basis[0] + b[:, None] * basis[1]
plane_pts += rng.normal(0, 0.003, plane_pts.shape)                   # 3 mm depth noise

def fit_plane(P):
    """Least-squares plane through N x 3 points: normal = smallest right singular vector of centered points."""
    centroid = P.mean(axis=0)
    _, S, Vt = np.linalg.svd(P - centroid)
    n = Vt[2]
    c = -n @ centroid
    return n, c, S[2] / np.sqrt(len(P))                              # rms distance to the plane

n, c, rms = fit_plane(plane_pts)
if n @ n_true < 0:                                                   # sign: make n point toward the camera/food side
    n, c = -n, -c
print("normal error (deg):", np.degrees(np.arccos(np.clip(n @ n_true, -1, 1))).round(3), " c:", round(c, 4), " rms:", round(rms, 4))

# A food blob 4 cm tall sits on the plane. Signed height h = n.X + c for every point.
blob = plane_pts[:50] + 0.04 * n_true
h = blob @ n + c
print(f"blob mean height: {h.mean() * 100:.2f} cm (truth 4.00)")

# RANSAC plane fit when half the points are clutter.
clutter = rng.uniform(-1, 1, (400, 3)) + [0, 0, 1.0]
P = np.vstack([plane_pts, clutter])
best, best_in = None, 0
for _ in range(100):
    s = P[rng.choice(len(P), 3, replace=False)]
    nn = np.cross(s[1] - s[0], s[2] - s[0])
    if np.linalg.norm(nn) < 1e-9:
        continue
    nn /= np.linalg.norm(nn)
    inl = np.abs((P - s[0]) @ nn) < 0.01
    if inl.sum() > best_in:
        best, best_in = inl, inl.sum()
n2, c2, _ = fit_plane(P[best])
print("RANSAC inliers:", best_in, " normal error (deg):", np.degrees(np.arccos(abs(n2 @ n_true))).round(3))
`}</Code>
      <Walk>
        <Walk.Step>The plane is <M>{String.raw`n^\top X + c = 0`}</M> with unit <M>{String.raw`n`}</M>. Centering the points and taking the right singular vector with the smallest singular value gives the direction of least variance, which is the normal. <code>S[2] / sqrt(N)</code> is the RMS distance of the points to the plane.</Walk.Step>
        <Walk.Step>An SVD gives a normal with arbitrary sign. The sign is fixed by the convention in this course: <M>{String.raw`n`}</M> points toward the camera side where the food is, so heights above the table are positive.</Walk.Step>
        <Walk.Step><code>h = blob @ n + c</code> is the signed height <M>{String.raw`h = n^\top X + c`}</M> of each point. The 4 cm blob comes back as about 4 cm.</Walk.Step>
        <Walk.Step>The RANSAC loop draws three points per plane, counts points within 1 cm, and refits on the winner, so the 400 clutter points do not matter.</Walk.Step>
      </Walk>
      <Code lang="python" file="write_ply.py">{String.raw`
import numpy as np

def write_ply(path, pts, colors=None):
    """ASCII PLY: opens in MeshLab, CloudCompare and Open3D. pts N x 3 floats, colors N x 3 uint8 (optional)."""
    n = len(pts)
    header = ["ply", "format ascii 1.0", f"element vertex {n}",
              "property float x", "property float y", "property float z"]
    if colors is not None:
        header += ["property uchar red", "property uchar green", "property uchar blue"]
    header.append("end_header")
    with open(path, "w") as f:
        f.write("\n".join(header) + "\n")
        for i in range(n):
            row = f"{pts[i, 0]:.5f} {pts[i, 1]:.5f} {pts[i, 2]:.5f}"
            if colors is not None:
                row += f" {int(colors[i, 0])} {int(colors[i, 1])} {int(colors[i, 2])}"
            f.write(row + "\n")

# A 32 x 24 depth map of a slanted wall, back-projected and colored by depth.
H, W, f_, cx, cy = 24, 32, 28.0, 15.5, 11.5
v, u = np.mgrid[0:H, 0:W]
Z = 2.0 + 0.02 * u
pts = np.stack([(u - cx) * Z / f_, (v - cy) * Z / f_, Z], -1).reshape(-1, 3)
col = np.repeat(((Z.ravel() - Z.min()) / np.ptp(Z) * 255).astype(np.uint8)[:, None], 3, axis=1)
write_ply("wall.ply", pts, col)

with open("wall.ply") as fh:
    head = [next(fh).strip() for _ in range(3)]
print(head, "| vertices written:", len(pts))
# Read it back with numpy to check the round trip.
back = np.loadtxt("wall.ply", skiprows=10)
print("round trip max error:", float(np.abs(back[:, :3] - pts).max()))
`}</Code>
      <p>
        The PLY writer is a ten-line way to inspect any cloud in MeshLab or CloudCompare. When you want a surface instead of points, there are two standard routes. Poisson reconstruction fits a smooth watertight surface to points with normals (good for objects, wrong for open scenes, and it invents closed surfaces). TSDF fusion integrates many posed depth maps into a signed distance volume and extracts a mesh, which averages noise across views. A mesh is worth building when you need to render, collide or measure surface area. When the scene is a table seen from above, a height map is enough.
      </p>
      <Note kind="key" label="In practice">
        <ul>
          <li>Ask what a depth model outputs before you measure with it: relative, affine-invariant or metric, and depth or disparity. The checkpoint's card decides.</li>
          <li>Anchor every image with its own <M>(s, t)</M> fit from spread-out known depths, and use RANSAC so one bad anchor does not poison it.</li>
          <li>Keep K matched to the pixel grid of the depth map: update it on every resize or crop.</li>
          <li>Mask flying pixels and invalid depth before back-projecting, and validate the cloud against a known length or a flat wall.</li>
          <li>Budget scale error: volume errors are about three times the scale error.</li>
        </ul>
      </Note>

      <FurtherReading
        items={[
          { title: 'Depth Anything V2', href: 'https://arxiv.org/abs/2406.09414', why: 'a current monocular depth paper; read how it is trained and what its output means before you measure with it.' },
        ]}
      />

      <Checks>
        <Check q="A relative depth model gives disparity values on a plate scene. You know the table plane is flat and a card of known size lies on it. How would you recover metric depth, and which values would you fit?">
          <p>Work in disparity space, the space the model predicts. The card gives metric depth at a few pixels: its width <M>{String.raw`w`}</M> in meters and in pixels <M>{String.raw`w_{px}`}</M> gives <M>{String.raw`Z = f_x w / w_{px}`}</M>, so sample the model at the card's pixels and fit <M>{String.raw`s \cdot d + t \approx 1/Z`}</M> by least squares. A flat table adds more anchors without extra measuring: all table pixels must satisfy one plane, so you can run the fit with RANSAC and check that the plane residual is small after inverting. The card pixels alone sit at nearly one depth, which makes the system near-singular (you can find <M>{String.raw`s`}</M> or <M>{String.raw`t`}</M> but not both). That is why the table plane, spanning near and far, matters. Then invert, <M>{String.raw`Z = 1/(s d + t)`}</M>, back-project, and check the card's width in the cloud against 85.6 mm.</p>
        </Check>
        <Check q="Your back-projected point cloud looks correct but too narrow. Which intrinsic is probably wrong, and how does that differ from a wrong depth scale?">
          <p>A focal length that is too large. <M>{String.raw`X = (u - c_x) Z / f_x`}</M> shrinks as <M>{String.raw`f_x`}</M> grows while <M>{String.raw`Z`}</M> is unchanged, so the cloud is narrow compared with its depth. A wrong depth scale multiplies <M>{String.raw`X, Y, Z`}</M> by the same factor, so the shape is preserved and only the overall size is off. A wrong fx changes the aspect between lateral extent and depth. For a fixed relative depth the cloud looks "right" locally but is squashed. Also check that you scaled <M>{String.raw`f_x`}</M> when you resized the image (lesson 01.1).</p>
        </Check>
        <Check q="A 12 megapixel phone depth estimate has a 4% scale error. By how much is a portion volume off, and what does a 4% error in fx do instead?">
          <p>Scale error multiplies all three coordinates, so volume is off by <M>{String.raw`1.04^3 \approx 1.125`}</M>, about 12.5% too large. A 4% error in <M>{String.raw`f_x`}</M> and <M>{String.raw`f_y`}</M> scales only the lateral coordinates, so areas change by about <M>{String.raw`1.04^2`}</M> (8%) while heights are unchanged, so the volume error is about 8%, and the shape is distorted.</p>
        </Check>
      </Checks>

      <TryIt>
        <li>In the viewer, set <M>{String.raw`s = 2, t = 0.5`}</M> and <M>{String.raw`f_x = 56`}</M> with the Set truth button, read the box edge, then change one slider at a time by 10% and record the percent error in the box edge for <M>{String.raw`s`}</M>, <M>{String.raw`t`}</M> and <M>{String.raw`f_x`}</M>. Which one hurts the box edge least?</li>
        <li>Press Fit s, t to 24 anchors with a wrong <M>{String.raw`f_x`}</M>. Does the fit recover the right <M>{String.raw`s, t`}</M>? Why or why not?</li>
        <li>In <code>align_scale_shift.py</code>, increase the number of outlier anchors from 2 to 6 and find where RANSAC with a 5 cm tolerance stops winning.</li>
      </TryIt>
    </div>
  )
}
