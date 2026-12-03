import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoDeeper, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term, TryIt, Walk } from '../../../components'
import { DepthCloudViewer } from '../widgets/m08Viewer'
import { NerfRayFig, ScanlineFig, SplatFig } from '../widgets/m08Figs'

export default function M08DepthAnd3d() {
  return (
    <div className="m08">
      <Refresher>
        <p>
          Depth becomes 3D through the intrinsics <Link to="/course/01-image-formation#intrinsics-k">K</Link> and the <Link to="/course/01-image-formation#back-projection-from-pixel-to-ray">back-projected ray</Link> of module 01. The disparity of a <Link to="/course/03-multi-view-geometry#stereo-and-disparity">stereo pair</Link> and the camera poses from <Link to="/course/03-multi-view-geometry#structure-from-motion">structure from motion</Link> come from module 03. Depth here is always <M>Z</M> along the optical axis.
        </p>
      </Refresher>
      <H3>Depth from one image</H3>
      <p>
        A single image does not determine depth. Every point on a ray through the pixel projects to the same place, so the geometry from <Link to="/course/01-image-formation">module 01</Link> leaves one unknown per pixel. A network fills it in with priors it learned from data: familiar object sizes, which object occludes which, texture getting finer with distance, and the ground plane rising toward the horizon. Models you will meet are MiDaS, Depth Anything V2 and Marigold, which reuses the prior of an image diffusion model.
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
          MiDaS and Depth Anything predict inverse depth (<Term id="disparity">disparity</Term>), where larger means nearer. The affine ambiguity lives in that space: <M>{String.raw`d \approx s \cdot \tfrac{1}{Z} + t`}</M>, not in <M>{String.raw`Z`}</M>. Fit and invert in the space the model predicts, as the code below does. Depth <M>{String.raw`Z`}</M> is always along the optical axis, never the range to the camera center (see the conventions in <Link to="/course/01-image-formation">module 01</Link>).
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
        <Walk.Step><code>ransac_scale_shift</code> samples two anchors, computes the exact line through them, counts anchors within 5 cm and refits on the largest inlier set. Two points define <M>{String.raw`s, t`}</M>, so the minimal sample is 2 (compare the 4-point homography in <Link to="/course/02-classical-vision">module 02</Link>).</Walk.Step>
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
        <li>sparse points from structure from motion (<Link to="/course/03-multi-view-geometry">module 03</Link>).</li>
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
        Once depth is metric, every pixel becomes a 3D point. With the intrinsics from <Link to="/course/01-image-formation">module 01</Link>, back-projection is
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

      <H3>Neural radiance fields</H3>
      <p>
        A <Term id="nerf">neural radiance field</Term> stores a scene as a function. A coordinate MLP takes a 3D position <M>{String.raw`\mathbf{x}`}</M> and a viewing direction and returns a density <M>{String.raw`\sigma`}</M> (how much this point blocks light) and a color <M>{String.raw`\mathbf{c}`}</M>. Raw coordinates give a blurry result because MLPs favor low frequencies, so the input goes through a positional encoding, sines and cosines at geometrically growing frequencies: <M>{String.raw`\gamma(p) = (\sin(2^0 \pi p), \cos(2^0 \pi p), \dots, \sin(2^{L-1} \pi p), \cos(2^{L-1} \pi p))`}</M>.
      </p>
      <p>
        To render a pixel, cast the ray <M>{String.raw`\mathbf{r}(t) = \mathbf{o} + t\,\mathbf{d}`}</M> from the camera center through it, sample points along the ray, query the network at each and composite with <Term id="volume-rendering">volume rendering</Term>:
      </p>
      <Math label="(3)">{String.raw`C = \sum_i T_i \left(1 - e^{-\sigma_i \delta_i}\right) \mathbf{c}_i, \qquad T_i = \exp\!\Big(-\sum_{j<i} \sigma_j \delta_j\Big)`}</Math>
      <p>
        Here <M>{String.raw`\delta_i`}</M> is the spacing between samples. <M>{String.raw`\alpha_i = 1 - e^{-\sigma_i \delta_i}`}</M> is how opaque segment <M>{String.raw`i`}</M> is by itself, and <M>{String.raw`T_i`}</M> is the fraction of light that survived all the segments in front of it. Their product is the weight of sample <M>{String.raw`i`}</M>. Think of a ray through fog with two panes of glass. Density 8 over a 0.4 m slab gives <M>{String.raw`T = e^{-3.2} \approx 0.04`}</M> behind it, so a second slab of density 20 behind it gets total weight of only about 0.04. The first opaque thing wins.
      </p>
      <NerfRayFig />
      <Code lang="python" file="nerf_ray.py">{String.raw`
import numpy as np

# One ray through a toy density field: a soft red slab at t in [2.0, 2.4] in front of a green slab at t in [3.0, 3.5].
t = np.linspace(1.0, 4.0, 128)                                       # sample distances along the ray r(t) = o + t d
delta = np.diff(t, append=t[-1] + (t[1] - t[0]))                     # spacing delta_i
sigma = 8.0 * ((t > 2.0) & (t < 2.4)) + 20.0 * ((t > 3.0) & (t < 3.5))
rgb = np.where(((t > 2.0) & (t < 2.4))[:, None], [1.0, 0.1, 0.1], [0.1, 1.0, 0.1])

def render_ray(sigma, rgb, delta):
    """C = sum_i T_i (1 - exp(-sigma_i delta_i)) c_i,  T_i = exp(-sum_{j<i} sigma_j delta_j)."""
    tau = sigma * delta
    T = np.exp(-np.concatenate([[0.0], np.cumsum(tau)[:-1]]))        # transmittance before sample i
    alpha = 1.0 - np.exp(-tau)
    w = T * alpha                                                    # weight of each sample
    return (w[:, None] * rgb).sum(0), w, T

C, w, T = render_ray(sigma, rgb, delta)
print("pixel color:", C.round(3), " total opacity:", w.sum().round(3))
print("transmittance after red slab:", T[np.searchsorted(t, 2.45)].round(3))
print("expected depth along the ray:", ((w * t).sum() / w.sum()).round(3))

# Hierarchical sampling idea: the weights w are a distribution over t, so a second pass samples where w is large.
rng = np.random.default_rng(0)
fine = rng.choice(t, 16, p=w / w.sum())
print("fine samples fall in:", fine.min().round(2), "to", fine.max().round(2))

# With 4 evenly spaced samples (every 32nd) a thin slab can fall between samples and vanish, which is why NeRF samples coarse then fine.
C4, w4, _ = render_ray(sigma[::32], rgb[::32], delta[::32] * 32)
print("pixel color with 4 samples:", C4.round(3), " total opacity:", w4.sum().round(3))
`}</Code>
      <Walk>
        <Walk.Step><code>tau = sigma * delta</code> is the optical depth of each segment. The cumulative sum, shifted by one so that <code>T[i]</code> excludes segment <code>i</code> itself, is the exponent in <M>{String.raw`T_i`}</M>.</Walk.Step>
        <Walk.Step><code>w = T * alpha</code> is the weight in equation (3). The pixel color is the weighted sum of sample colors, and <code>w.sum()</code> is the total opacity. Weights summing to less than 1 mean some light passes through to the background.</Walk.Step>
        <Walk.Step>Dividing by <code>w.sum()</code> gives a distribution over <code>t</code>. The expected value is a depth estimate, and sampling from it is how NeRF's second, fine pass puts samples where the surface is.</Walk.Step>
        <Walk.Step>The last lines render with only 4 evenly spaced samples. The thin red slab falls between samples, the pixel turns green and the front surface vanishes. That is why original NeRF samples coarse then fine along each ray.</Walk.Step>
      </Walk>
      <p>
        Training minimizes the squared difference between rendered and photographed pixel colors over many rays. Everything in (3) is differentiable, so gradients reach the MLP weights. The practical setup is COLMAP poses (module 03) for every training photo, then hours of optimization for the original recipe, or minutes with Instant-NGP style multiresolution hash grids that replace most of the MLP with a learned lookup table.
      </p>
      <Note kind="warn" label="Limits">
        <p>NeRF needs many posed views, assumes a static scene (moving people leave ghosts), and produces <Term id="floater">floaters</Term> in empty space where few views constrain the density. Geometry extracted from the density field is noisy, and the original method renders slowly because every pixel needs hundreds of network queries.</p>
      </Note>

      <InTheWild title="Indoor NeRFs in Google Maps Immersive View">
        <p>
          Google's Immersive View shows the inside of restaurants and cafes, and the indoor views are NeRFs (Seefelder and Duckworth, Google Research, 2023). A photographer captures a venue with a DSLR in about an hour. Structure from motion recovers each photo's camera parameters. Google trains one model per venue, built on mip-NeRF 360 and conditioned on each photo's exposure (read from its metadata), which helps in dimly lit venues. The result is not served as a live NeRF: it is rendered to a 360 degree fly-through video, since real-time rendering is too resource-intensive to serve live. The capture rules are the limits above in practice: white balance and aperture fixed, and a frozen scene, with lighting changes and movement avoided.
        </p>
      </InTheWild>
      <ReadingPaper
        paper="NeRF: Representing Scenes as Neural Radiance Fields for View Synthesis (Mildenhall et al., ECCV 2020)"
        href="https://arxiv.org/abs/2003.08934"
        read={[
          <Fragment key="r1">Section 3 (the 5D function and its MLP) and Section 4 (Volume Rendering with Radiance Fields): the integral (1) and its sum (3) are this page's equation (3).</Fragment>,
          <Fragment key="r2">Section 5.1 (Positional encoding) with Figure 4, which shows the oversmoothed result without it, and the start of Section 5.2 on hierarchical sampling.</Fragment>,
          <Fragment key="r3">Section 6.4 (Ablation studies) and Table 2: one row per design choice, so you see what each part buys.</Fragment>,
        ]}
        skip={[
          <Fragment key="s1">Section 2 (related work) and the per-scene Tables 3 to 5 in the appendix, until you compare methods.</Fragment>,
          <Fragment key="s2">The appendix details of the network (Figure 7) and the extra comparisons, until you reimplement it.</Fragment>,
        ]}
        notation={[
          [<M key="a">{String.raw`F_\Theta`}</M>, 'the coordinate MLP', 'maps position and viewing direction to color and density'],
          [<M key="b">{String.raw`\sigma(\mathbf x)`}</M>, <M key="b2">{String.raw`\sigma_i`}</M>, 'volume density at a point or sample'],
          [<M key="c">{String.raw`T(t)`}</M>, <M key="c2">{String.raw`T_i`}</M>, 'transmittance: the chance the ray reaches this point'],
          [<M key="d">{String.raw`\gamma(p),\ L`}</M>, <M key="d2">{String.raw`\gamma(p)`}</M>, 'positional encoding; the paper uses L = 10 for position and L = 4 for direction'],
          [<M key="e">{String.raw`N_c,\ N_f`}</M>, 'samples per ray', 'coarse and fine samples (64 and 128), from hierarchical sampling'],
          [<M key="f">{String.raw`\hat C(\mathbf r)`}</M>, <M key="f2">C</M>, 'the rendered color of a ray, compared with the pixel in the loss'],
        ]}
        keyFigure={
          <p>
            Figure 2, the four panels (a) to (d): sample 5D coordinates along rays, run the MLP, composite with volume rendering, compare with the photograph. Then read Figure 4: the right-hand panel without positional encoding is visibly blurred, and the one without view dependence loses the shine on the bulldozer's tread.
          </p>
        }
        claims={[
          ['Higher quality than earlier view-synthesis methods.', 'Table 1: on Realistic Synthetic 360 the PSNR is 31.01 against 26.05 (NV), 24.88 (LLFF) and 22.26 (SRN); on real forward-facing scenes 26.50 against 24.13 for LLFF, though LLFF has the better LPIPS (0.212 against 0.250).'],
          ['Positional encoding and view dependence matter most.', 'Table 2: PSNR 31.01 for the full model, 28.77 without positional encoding, 27.66 without view dependence and 30.06 without hierarchical sampling.'],
          ['A scene fits in a small model, at the price of training time.', 'Section 6.3: 5 MB of weights against over 15 GB for LLFF on one scene. Section 5.3: about 1 to 2 days of training per scene on one V100.'],
        ]}
      />

      <GoDeeper to="/course/08a-differentiable-rendering#volume-rendering-from-first-principles">The advanced page derives the volume rendering integral that NeRF optimizes.</GoDeeper>

      <H3>3D Gaussian Splatting</H3>
      <p>
        <Term id="gaussian-splatting">3D Gaussian Splatting</Term> keeps the compositing idea and drops the network. The scene is millions of anisotropic 3D Gaussians. Each has a mean <M>{String.raw`\boldsymbol\mu`}</M>, a covariance <M>{String.raw`\Sigma = R S S^\top R^\top`}</M> built from a rotation and per-axis scales (so it stays positive semi-definite), an opacity and view-dependent color stored as spherical harmonics coefficients.
      </p>
      <p>
        Rendering is rasterization, not ray marching. Each Gaussian is projected to a 2D Gaussian on the screen. With <M>{String.raw`W`}</M> the world-to-camera rotation and <M>{String.raw`J`}</M> the Jacobian of the perspective projection at the Gaussian's camera-space mean <M>{String.raw`(x, y, z)`}</M>, the screen covariance is
      </p>
      <Math label="(4)">{String.raw`\Sigma' = J\, W\, \Sigma\, W^\top J^\top, \qquad J = \begin{bmatrix} f_x/z & 0 & -f_x x / z^2 \\ 0 & f_y/z & -f_y y / z^2 \end{bmatrix}`}</Math>
      <p>
        Gaussians are sorted by depth per screen tile and blended front to back. At a pixel <M>{String.raw`p`}</M>, Gaussian <M>{String.raw`i`}</M> contributes <M>{String.raw`\alpha_i = o_i \exp\!\big(-\tfrac12 (p - \mu'_i)^\top \Sigma_i'^{-1} (p - \mu'_i)\big)`}</M> and the pixel color is <M>{String.raw`C = \sum_i \mathbf{c}_i \alpha_i \prod_{j<i} (1 - \alpha_j)`}</M>. Compare with (3): it is the same sum, with <M>{String.raw`T_i = \prod_{j<i}(1 - \alpha_j)`}</M>. Splatting evaluates it in screen space with a sort, so it runs in real time on a GPU.
      </p>
      <SplatFig />
      <Code lang="python" file="gaussian_splat.py">{String.raw`
import numpy as np

# One 3D Gaussian seen by a pinhole camera. Sigma' = J W Sigma W^T J^T, with W the world-to-camera rotation
# and J the Jacobian of the perspective projection at the Gaussian's camera-space mean.
fx = fy = 100.0
cx, cy = 64.0, 48.0

def project_gaussian(mu_w, Sigma_w, R, t):
    mu_c = R @ mu_w + t
    x, y, z = mu_c
    J = np.array([[fx / z, 0, -fx * x / z**2],
                  [0, fy / z, -fy * y / z**2]])
    Sigma2 = J @ R @ Sigma_w @ R.T @ J.T
    uv = np.array([fx * x / z + cx, fy * y / z + cy])
    return uv, Sigma2, z

def make_sigma(scales, yaw):
    c, s = np.cos(yaw), np.sin(yaw)
    Rg = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])                # rotation of the Gaussian
    S = np.diag(scales)
    return Rg @ S @ S @ Rg.T                                         # Sigma = R S S^T R^T

R, t = np.eye(3), np.array([0.0, 0.0, 0.0])
H, W = 96, 128
v, u = np.mgrid[0:H, 0:W]

# Three Gaussians at different depths, each with its own color and opacity.
G = [
    dict(mu=[-0.15, 0.0, 3.0], sc=[0.25, 0.10, 0.10], yaw=0.3, col=[1, 0.2, 0.2], op=0.8),
    dict(mu=[0.00, 0.0, 2.0], sc=[0.08, 0.20, 0.08], yaw=0.0, col=[0.2, 1, 0.2], op=0.7),
    dict(mu=[0.15, 0.0, 4.0], sc=[0.30, 0.30, 0.10], yaw=0.0, col=[0.2, 0.2, 1], op=0.9),
]
proj = []
for g in G:
    uv, S2, z = project_gaussian(np.array(g["mu"]), make_sigma(g["sc"], g["yaw"]), R, t)
    proj.append((z, uv, S2, g))
proj.sort(key=lambda p: p[0])                                        # front to back

C = np.zeros((H, W, 3)); T = np.ones((H, W))                         # accumulated color and transmittance
for z, uv, S2, g in proj:
    d = np.stack([u - uv[0], v - uv[1]], -1)
    inv = np.linalg.inv(S2 + 0.3 * np.eye(2))                        # small low-pass term, as in the reference code
    power = -0.5 * np.einsum("hwi,ij,hwj->hw", d, inv, d)
    alpha = np.minimum(0.99, g["op"] * np.exp(power))
    C += (T * alpha)[..., None] * np.array(g["col"])                 # C += T alpha c
    T *= 1 - alpha                                                   # T *= (1 - alpha)
    print(f"z={z:.1f} mean pixel=({uv[0]:.1f}, {uv[1]:.1f}) 2D std along axes={np.sqrt(np.linalg.eigvalsh(S2)).round(2)}")
print("pixel at image center:", C[48, 64].round(3), " transmittance left:", T[48, 64].round(3))
`}</Code>
      <Walk>
        <Walk.Step><code>project_gaussian</code> is equation (4): build <M>{String.raw`J`}</M> from the camera-space mean, then <code>J @ R @ Sigma @ R.T @ J.T</code>. A Gaussian twice as far away gets a 2D covariance four times smaller (1/z² in each factor of J).</Walk.Step>
        <Walk.Step>The three Gaussians are sorted by <code>z</code>, nearest first. The loop keeps the running transmittance <code>T</code> and adds <code>T * alpha * color</code> to the pixel image before multiplying <code>T</code> by <code>1 - alpha</code>.</Walk.Step>
        <Walk.Step>The <code>0.3 * eye(2)</code> term is a small low-pass filter added to the covariance, so a Gaussian never shrinks below about a pixel and aliases.</Walk.Step>
      </Walk>
      <p>
        Training starts from the sparse COLMAP points, one Gaussian each. It optimizes means, scales, rotations, opacities and colors against a photometric loss, and every so often densifies (splits Gaussians in high-gradient regions) and prunes (removes nearly transparent ones). Compared with NeRF, you get real-time rendering and faster training, at the cost of larger storage (hundreds of megabytes for a scene) and surfaces that are harder to extract, because Gaussians are blobs, not a surface. That is why splatting is a view-synthesis tool first and a measuring tool second.
      </p>

      <GoDeeper to="/course/08a-differentiable-rendering#gaussian-splatting-as-differentiable-rasterization">The advanced page shows how a 3D Gaussian projects to a screen-space ellipse and why the rasterizer can be trained by gradient descent.</GoDeeper>

      <H3>Feed-forward 3D: DUSt3R, MASt3R and VGGT</H3>
      <p>
        COLMAP and NeRF both optimize per scene: match features, bundle-adjust poses, then fit. Feed-forward models replace that loop with one network pass trained on many scenes. <Term id="feed-forward-3d">DUSt3R</Term> takes two images and outputs a pointmap: for every pixel, a 3D point in a shared coordinate frame, with no known intrinsics or poses. Camera parameters can be recovered from the pointmaps afterward. For more than two views, a global alignment step merges pairs into one frame.
      </p>
      <p>
        MASt3R adds dense local features on top of pointmaps, so matches become much better and it can feed SfM-style pipelines. VGGT, a CVPR 2025 model, goes further: one forward pass over many views predicts camera parameters, depth maps, pointmaps and point tracks. Depth Anything 3, from ByteDance Seed (November 2025), targets the same any-view setting with a ray representation to predict depth and pose, and also ships monocular metric variants.
      </p>
      <p>
        Compared with COLMAP there is no iterative bundle adjustment, so these models run in seconds, work with few views and low texture, and do not fail when feature matching does. The costs are memory that grows with the number of views and a scale that is often not metric, so the same anchoring problem as above comes back. Their output is also a good initialization for splatting, replacing the sparse COLMAP points when SfM fails.
      </p>

      <GoDeeper to="/course/10d-3d-from-generative-priors#global-inference-feed-forward-reconstruction">The advanced page explains how a single forward pass infers a whole scene and where learned priors fill the gaps.</GoDeeper>

      <H3>Choosing a 3D method</H3>
      <p>
        Decide from the input you have (one image, a few images, a video, a sensor), the output you need (depth, cloud, mesh, novel views) and whether you need real units. Then look at what it costs to run (latency, memory, training time) and what it costs to trust: what check can you run on the scale?
      </p>
      <Table>
        <thead><tr><th>Method</th><th>Input</th><th>Output</th><th>Metric?</th><th>Speed</th></tr></thead>
        <tbody>
          <tr><td>Monocular relative depth</td><td>1 image</td><td>depth or disparity map</td><td>no</td><td>one forward pass</td></tr>
          <tr><td>Monocular metric depth</td><td>1 image (+ intrinsics)</td><td>depth map in meters</td><td>yes, if the model is right</td><td>one forward pass</td></tr>
          <tr><td>RGB-D sensor</td><td>sensor frame</td><td>depth map</td><td>yes (sensor-limited range, glass, sunlight)</td><td>real time</td></tr>
          <tr><td>COLMAP + NeRF</td><td>many photos</td><td>novel views, rough geometry</td><td>no (needs an anchor)</td><td>minutes to hours to train, slow render</td></tr>
          <tr><td>COLMAP + 3D Gaussian Splatting</td><td>many photos or a video</td><td>photoreal novel views</td><td>no (needs an anchor)</td><td>minutes to train, real-time render</td></tr>
          <tr><td>DUSt3R / MASt3R</td><td>2 or more unposed images</td><td>pointmaps, matches, poses</td><td>usually not</td><td>seconds</td></tr>
          <tr><td>VGGT</td><td>1 to many images</td><td>cameras, depth, pointmaps, tracks</td><td>usually not</td><td>one forward pass</td></tr>
        </tbody>
      </Table>
      <p>
        Rules of thumb. One phone photo and you need grams: metric monocular depth plus a plane or reference object, with an explicit scale check. Many photos and you need photoreal views: splatting. A few unposed views and you need geometry quickly: a feed-forward model, with an anchor if you need units.
      </p>

      <FurtherReading
        items={[
          { title: 'NeRF project page (Mildenhall et al.)', href: 'https://www.matthewtancik.com/nerf', why: 'the supplementary videos show what the PSNR numbers look like, which the paper itself asks you to watch.' },
          { title: 'Depth Anything V2', href: 'https://arxiv.org/abs/2406.09414', why: 'a current monocular depth paper; read how it is trained and what its output means before you measure with it.' },
          { title: 'Reconstructing indoor spaces with NeRF', href: 'https://research.google/blog/reconstructing-indoor-spaces-with-nerf/', why: 'a shipped NeRF pipeline, with the capture rules that make it work.' },
        ]}
      />

      <Checks>
        <Check q="A relative depth model gives disparity values on a plate scene. You know the table plane is flat and a card of known size lies on it. How would you recover metric depth, and which values would you fit?">
          <p>Work in disparity space, the space the model predicts. The card gives metric depth at a few pixels: its width <M>{String.raw`w`}</M> in meters and in pixels <M>{String.raw`w_{px}`}</M> gives <M>{String.raw`Z = f_x w / w_{px}`}</M>, so sample the model at the card's pixels and fit <M>{String.raw`s \cdot d + t \approx 1/Z`}</M> by least squares. A flat table adds more anchors without extra measuring: all table pixels must satisfy one plane, so you can run the fit with RANSAC and check that the plane residual is small after inverting. The card pixels alone sit at nearly one depth, which makes the system near-singular (you can find <M>{String.raw`s`}</M> or <M>{String.raw`t`}</M> but not both). That is why the table plane, spanning near and far, matters. Then invert, <M>{String.raw`Z = 1/(s d + t)`}</M>, back-project, and check the card's width in the cloud against 85.6 mm.</p>
        </Check>
        <Check q="Your back-projected point cloud looks correct but too narrow. Which intrinsic is probably wrong, and how does that differ from a wrong depth scale?">
          <p>A focal length that is too large. <M>{String.raw`X = (u - c_x) Z / f_x`}</M> shrinks as <M>{String.raw`f_x`}</M> grows while <M>{String.raw`Z`}</M> is unchanged, so the cloud is narrow compared with its depth. A wrong depth scale multiplies <M>{String.raw`X, Y, Z`}</M> by the same factor, so the shape is preserved and only the overall size is off. A wrong fx changes the aspect between lateral extent and depth. For a fixed relative depth the cloud looks "right" locally but is squashed. Also check that you scaled <M>{String.raw`f_x`}</M> when you resized the image (module 01).</p>
        </Check>
        <Check q="When would you choose Gaussian splatting over a feed-forward model like VGGT, and when the reverse?">
          <p>Choose splatting when you have many well-covered photos (or a video) and need photoreal novel views: it optimizes against the pixels, so view quality is far above what a single feed-forward pass gives, and it renders in real time afterward. Choose a feed-forward model when you have few views, little texture, no time for a per-scene optimization, or you only need cameras and geometry quickly, for example to check coverage while capturing or to initialize splatting. Neither gives metric scale on its own; for measurement you still need an anchor.</p>
        </Check>
        <Check q="A 12 megapixel phone depth estimate has a 4% scale error. By how much is a portion volume off, and what does a 4% error in fx do instead?">
          <p>Scale error multiplies all three coordinates, so volume is off by <M>{String.raw`1.04^3 \approx 1.125`}</M>, about 12.5% too large. A 4% error in <M>{String.raw`f_x`}</M> and <M>{String.raw`f_y`}</M> scales only the lateral coordinates, so areas change by about <M>{String.raw`1.04^2`}</M> (8%) while heights are unchanged, so the volume error is about 8%, and the shape is distorted.</p>
        </Check>
      </Checks>

      <TryIt>
        <li>In the viewer, set <M>{String.raw`s = 2, t = 0.5`}</M> and <M>{String.raw`f_x = 56`}</M> with the Set truth button, read the box edge, then change one slider at a time by 10% and record the percent error in the box edge for <M>{String.raw`s`}</M>, <M>{String.raw`t`}</M> and <M>{String.raw`f_x`}</M>. Which one hurts the box edge least?</li>
        <li>Press Fit s, t to 24 anchors with a wrong <M>{String.raw`f_x`}</M>. Does the fit recover the right <M>{String.raw`s, t`}</M>? Why or why not?</li>
        <li>In <code>align_scale_shift.py</code>, increase the number of outlier anchors from 2 to 6 and find where RANSAC with a 5 cm tolerance stops winning.</li>
        <li>In <code>nerf_ray.py</code>, double the density of the red slab and print the weight of the green one. In <code>gaussian_splat.py</code>, swap the draw order and see how the center pixel color changes.</li>
      </TryIt>
    </div>
  )
}
