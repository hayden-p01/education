import { Link } from 'react-router-dom'
import { Check, Checks, Code, Fig, FurtherReading, GoesWrong, H3, M, Math, Note, Refresher, Table, Term, TryIt, Walk } from '../../../components'
import ScaleRefWidget from '../widgets/ScaleRefWidget'

function SameImageFigure() {
  return (
    <svg viewBox="0 0 640 190" role="img" aria-label="Two cameras on the same ray through the pinhole: a small plate near the camera and a plate twice as large twice as far away project to the same image segment.">
      <line className="s-line" x1={40} y1={100} x2={400} y2={100} />
      <line className="s-lineacc" x1={40} y1={100} x2={360} y2={72} />
      <line className="s-lineacc" x1={40} y1={100} x2={360} y2={128} />
      <line className="s-lineheat" x1={200} y1={86} x2={200} y2={114} />
      <line className="s-lineheat" x1={360} y1={72} x2={360} y2={128} />
      <line className="s-line" x1={75} y1={96.9} x2={75} y2={103.1} />
      <circle className="s-accf" cx={40} cy={100} r={4} />
      <text className="t t-s" x={20} y={130}>pinhole</text>
      <text className="t t-s" x={62} y={90}>image</text>
      <text className="t t-s mid" x={200} y={140}>Z = 0.4 m, 26 cm plate</text>
      <text className="t t-s mid" x={380} y={160}>Z = 0.8 m, 52 cm plate</text>
    </svg>
  )
}

export default function D03MetricScale() {
  return (
    <div className="food">
      <Refresher>
        <p>
          This chapter needs the intrinsics <Link to="/course/01-1-the-camera-model#intrinsics-k">K</Link> and <Link to="/course/01-2-calibration-and-back-projection#back-projection-from-pixel-to-ray">back-projection</Link> of lessons 01.1 and 01.2, the <Link to="/course/02-2-features-and-homography#homography">homography</Link> and <Link to="/course/02-2-features-and-homography#ransac">RANSAC</Link> of lesson 02.2, and <Link to="/course/08-1-depth-and-point-clouds#making-depth-metric">metric depth</Link> from lesson 08.1. From chapter 01, remember that <Link to="/deep/food/01-problem-and-error-budget#where-the-error-comes-from">scale enters volume cubed</Link>.
        </p>
      </Refresher>
      <H3>Why one photo has no scale</H3>
      <p>
        A small plate near the camera and a plate twice as large twice as far away give the same image. This is the <Term id="scale-ambiguity">scale ambiguity</Term>. The projection <M>{String.raw`\mathbf{x} \simeq K\,[R \mid \mathbf{t}]\,\mathbf{X}`}</M> divides by depth, so multiplying the whole scene by any factor leaves every pixel unchanged (<Link to="/course/01-1-the-camera-model#the-pinhole-model">lesson 01.1</Link>).
      </p>
      <Fig caption={<><strong>The scale ambiguity.</strong> Both plates fill the same image segment. A photo alone cannot tell a 26 cm plate at 0.4 m from a 52 cm plate at 0.8 m, and their volumes differ by 8 times.</>}>
        <SameImageFigure />
      </Fig>
      <p>
        Scale needs one extra source: a known camera height, a known object, a metric depth network, or a depth sensor. The size of a pixel on a fronto-parallel plane at depth <M>Z</M> is <M>{String.raw`Z/f`}</M>, so everything in this chapter is a way to get <M>Z</M> or the equivalent:
      </p>
      <Math>{String.raw`\text{mm per pixel} \approx \frac{Z}{f}, \qquad \text{or, with a reference of true length } L \text{ spanning } \ell \text{ pixels:}\quad s = \frac{L}{\ell}`}</Math>

      <H3>Intrinsics from the phone</H3>
      <p>
        You need <M>K</M> before depth turns into millimeters. Sources, from best to worst: the AR framework's reported intrinsics for the frame, a calibration with a ChArUco board using <code>cv2.calibrateCamera</code>, and EXIF. EXIF usually stores a 35 mm <Term id="equivalent-focal-length">equivalent focal length</Term>, which needs converting. That equivalent is defined on the 43.27 mm frame diagonal, so the conversion uses the image diagonal in pixels, not the width over 36 mm. For a 4:3 phone image the difference is 3.8% in length and 12.5% in volume.
      </p>
      <Code lang="python" file="intrinsics.py">{String.raw`
import math
import numpy as np

def fx_from_equiv(f35_mm, width_px, height_px):
    """Focal length in pixels from the 35 mm equivalent, which is defined on the 43.27 mm frame diagonal."""
    diag_px = math.hypot(width_px, height_px)
    return f35_mm * diag_px / 43.27

W, H = 4032, 3024
fx = fx_from_equiv(26.0, W, H)
print(f"fx = {fx:.0f} px  (naive 36 mm width formula: {26.0 * W / 36:.0f} px, off by {26.0 * W / 36 / fx - 1:+.1%})")
K = np.array([[fx, 0, (W - 1) / 2], [0, fx, (H - 1) / 2], [0, 0, 1]])
print("HFOV (deg):", round(math.degrees(2 * math.atan(W / (2 * fx))), 1))

# Digital zoom z x = center crop then resize back: the effective focal length scales by z.
for z in (1.0, 2.0):
    print(f"zoom {z}x: fx = {fx * z:.0f} px")

# A 25 cm plate at 400 mm: pixels across, and the mm covered by one pixel.
Z = 400.0
print(f"plate spans {250 / (Z / fx):.0f} px, one pixel = {Z / fx:.3f} mm")
# If you used the wrong fx (the 36 mm formula), every length is wrong by the same factor and volume by its cube:
wrong = 26.0 * W / 36
print(f"wrong fx -> length {fx / wrong - 1:+.1%}, volume {(fx / wrong) ** 3 - 1:+.1%}")
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>The diagonal of a 4032 x 3024 image is 5040 px, so <M>{String.raw`f_x = 26 \cdot 5040 / 43.27 = 3028`}</M> px. The 36 mm width formula gives 2912 px.</Walk.Step>
        <Walk.Step>Using the smaller focal length makes a pixel look larger, so lengths are 4.0% too long and volume is 12.5% too large. That is one wrong line of code costing more than your whole segmentation error.</Walk.Step>
        <Walk.Step>Digital zoom crops and resizes, so the effective focal length scales by the zoom factor. At 2x, <M>{String.raw`f_x`}</M> is 6057 px, not 3028.</Walk.Step>
      </Walk>
      <GoesWrong
        title="The EXIF focal length used as if it were pixels"
        symptom="Lengths and volumes are wrong by a huge factor or by a stubborn 12%. Using the 26 mm tag as f_x gives 15.4 mm per pixel at 0.40 m instead of 0.13 mm, a factor of 116. Using width times 26 over 36 instead of the diagonal formula looks right but leaves volume 12.5% too large."
        cause={<>EXIF stores focal lengths in millimeters, never in pixels: <code>FocalLength</code> is the real lens, a few millimeters on a phone, and <code>FocalLengthIn35mmFilm</code> is the equivalent defined on the 43.27 mm frame diagonal. Neither is <M>{String.raw`f_x`}</M>.</>}
        fix={<>Convert with <code>fx_from_equiv</code> above, which uses the image diagonal, and treat a missing or zero <code>FocalLengthIn35mmFilm</code> as unknown. Validate on a photo of a card of known size before you trust a device model.</>}
      />
      <GoesWrong
        title="K not rescaled when the app downsizes the photo"
        symptom="Mask areas in mm² come out 16 times too small for a 4x downsize, the back-projected point cloud looks squeezed sideways, and every gram value is far too low."
        cause={<>The intrinsics belong to one pixel grid. A depth or segmentation model ran on a 1008 px wide copy of a 4032 px photo, but the code kept the full-resolution <M>{String.raw`f_x`}</M> and <M>{String.raw`c_x`}</M>. A resize by factor <M>a</M> scales <M>{String.raw`f_x, f_y, c_x, c_y`}</M> by <M>a</M>, and a crop shifts the principal point.</>}
        fix="Store K together with the image size it was computed for, rescale it whenever a tensor is resized or cropped, and assert that mask, depth and K refer to the same height and width before back-projecting."
      />
      <p>
        What shifts the effective <M>K</M>: digital zoom, a crop to a different aspect ratio, video stabilization, portrait modes, lens correction in the camera pipeline, and switching between the main and ultra-wide lens. If you only have EXIF, check the zoom tag and the image size against the sensor's native size, and prefer the platform's per-frame intrinsics when you can get them. The principal point and distortion matter little for food (a small shift at the image center) and are cheap to check with one calibration per device model.
      </p>

      <H3>Reference objects</H3>
      <p>
        An object of known size in the scene gives scale without any depth model: a credit card, a coin, a printed marker, a standard plate, even a thumb (poorly). A bank card is a good choice because everyone has one and its size is standardized: ISO/IEC 7810 ID-1, 85.60 x 53.98 mm. A printed ArUco marker is better because it is detected reliably and gives subpixel corners, and it gives pose as well.
      </p>
      <p>
        Do not use a single "pixels per millimeter" number across the image. A plane seen at an angle has a different scale at every pixel. Use the <Term id="homography">homography</Term> of the reference plane (<Link to="/course/02-2-features-and-homography#homography">lesson 02.2</Link>): map the four detected corners to the metric rectangle, then measure anything on that plane in millimeters. The script draws a card in perspective, finds its corners with <code>findContours</code> and <code>approxPolyDP</code>, and prints the scale.
      </p>
      <Code lang="python" file="card_scale.py">{String.raw`
import cv2
import numpy as np

CARD_W, CARD_H = 85.60, 53.98          # ISO/IEC 7810 ID-1, millimeters

# 1) Draw a synthetic card in perspective (stands in for a phone photo).
img = np.full((480, 640, 3), 40, np.uint8)
quad = np.array([[250, 190], [455, 205], [470, 300], [235, 285]], np.int32)   # TL, TR, BR, BL (approx)
cv2.fillConvexPoly(img, quad, (230, 230, 230))
cv2.circle(img, (160, 380), 70, (90, 120, 200), -1)                          # a "plate" blob, not a card

# 2) Find the card: threshold, contours, 4-corner polygon.
gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
_, bw = cv2.threshold(gray, 150, 255, cv2.THRESH_BINARY)
cnts, _ = cv2.findContours(bw, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
best = None
for c in cnts:
    poly = cv2.approxPolyDP(c, 0.02 * cv2.arcLength(c, True), True)
    if len(poly) == 4 and cv2.isContourConvex(poly) and cv2.contourArea(poly) > 2000:
        best = poly.reshape(4, 2).astype(np.float32)
assert best is not None

# 3) Order corners TL, TR, BR, BL, and make sure the long side maps to the long side.
s, d = best.sum(1), np.diff(best, axis=1).ravel()
corners = np.array([best[s.argmin()], best[d.argmin()], best[s.argmax()], best[d.argmax()]], np.float32)
if np.linalg.norm(corners[0] - corners[1]) < np.linalg.norm(corners[1] - corners[2]):
    corners = np.roll(corners, -1, axis=0)           # long edge first

# 4) Homography from pixels to millimeters on the card plane.
mm = np.array([[0, 0], [CARD_W, 0], [CARD_W, CARD_H], [0, CARD_H]], np.float32)
H_px2mm = cv2.getPerspectiveTransform(corners, mm)
H2, _ = cv2.findHomography(corners, mm)              # same thing, usable with more than 4 points
assert np.allclose(H_px2mm / H_px2mm[2, 2], H2 / H2[2, 2], atol=1e-4)

def mm_per_px(H, u, v, d=0.5):
    """sqrt(|det J|) of the pixel to mm map at (u, v)."""
    f = lambda p: cv2.perspectiveTransform(np.array([[p]], np.float32), H)[0, 0]
    ju = (f((u + d, v)) - f((u - d, v))) / (2 * d)
    jv = (f((u, v + d)) - f((u, v - d))) / (2 * d)
    return float(np.sqrt(abs(ju[0] * jv[1] - ju[1] * jv[0])))

cx, cy = corners.mean(0)
print("corners px:", corners.round(1).tolist())
print(f"mm per pixel at card centre : {mm_per_px(H_px2mm, cx, cy):.4f}")
print(f"mm per pixel 150 px lower   : {mm_per_px(H_px2mm, cx, cy + 150):.4f}  (scale changes across the image)")

# 5) Measure something: the width of a 60 px wide patch placed on the card plane, in mm.
p = cv2.perspectiveTransform(np.array([[[300, 240], [360, 240]]], np.float32), H_px2mm)[0]
print(f"60 px segment on the card plane = {np.linalg.norm(p[1] - p[0]):.2f} mm")

# 6) Sensitivity: move one corner by 1 px and see how the scale at the centre moves.
c2 = corners.copy(); c2[0] += (1, 0)
H_b = cv2.getPerspectiveTransform(c2, mm)
e = mm_per_px(H_b, cx, cy) / mm_per_px(H_px2mm, cx, cy) - 1
print(f"1 px corner error -> length error {e:+.3%}, volume error about {3 * e:+.3%}")
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>Threshold, find external contours and keep a convex four-point polygon of reasonable area. In a real photo add a check that the aspect ratio of the rectified quad is near 1.586.</Walk.Step>
        <Walk.Step>Order the corners (top-left has the smallest sum, top-right the smallest difference) and make the long edge map to the long edge. A swapped order silently gives a rotated, wrong homography.</Walk.Step>
        <Walk.Step><code>getPerspectiveTransform</code> uses exactly four points. <code>findHomography</code> takes more, with optional RANSAC, and gives the same result here.</Walk.Step>
        <Walk.Step><code>mm_per_px</code> is the square root of the Jacobian determinant of the map at a pixel. It reads 0.469 mm/px at the card and 0.350 mm/px 150 px lower: perspective changes scale by 25% across the card's neighbourhood.</Walk.Step>
        <Walk.Step>A 1 px corner error moves the scale by only 0.07% here, because the card spans 200 px. A smaller or more distant card amplifies the same pixel error.</Walk.Step>
      </Walk>
      <p>
        <strong>Error propagation.</strong> A corner error of <M>{String.raw`\delta`}</M> pixels on an edge of <M>{String.raw`\ell`}</M> pixels is a relative scale error of about <M>{String.raw`\delta/\ell`}</M>, which becomes <M>{String.raw`3\delta/\ell`}</M> in volume. With an edge of 200 px and 1 px, that is 0.5% in length and 1.5% in volume. At 100 px the card costs 3% in volume. Longer references and subpixel corners both help. The widget below runs the same propagation with a seeded random generator over 200 trials: move and tilt the card, add noise to its corners, and watch the spread of the recovered scale at the plate.
      </p>
      <ScaleRefWidget />
      <p>
        Two things to see in the widget. First, the homography is evaluated at the plate, away from the card, so it extrapolates: four noisy corners constrain the plane tilt poorly, and the spread of the scale at the plate can exceed the spread of the scale measured at the card itself. Keep the card close to the food, or use a larger reference. Second, the single-number estimate from the long edges ignores perspective and carries a bias of a percent or more when the card and the plate are at different depths in the image.
      </p>
      <GoesWrong
        title="A reference card that is tilted or lifted"
        symptom="Millimeters per pixel from the card disagree with the table, and volume is biased by a constant. A card resting on a plate rim 15 mm above the table, at 0.40 m, makes lengths 3.75% too short and volume about 10.8% too low."
        cause={<>The homography measures only the plane the card lies on. Scale in millimeters per pixel grows with depth, so a card 15 mm closer to the camera reads a smaller scale than the table where the food sits.</>}
        fix={<>Put the card flat on the table, next to the plate, and detect it on the same plane that you fit in <Link to="/deep/food/04-volume">chapter 04</Link>. Reject a card whose plane normal differs from the table normal by more than a few degrees.</>}
      />
      <p>
        The marker version uses the <code>cv2.aruco.ArucoDetector</code> API (OpenCV 4.7 and later). The script generates its own marker with <code>generateImageMarker</code> so it runs offline, warps it into a scene, detects it with subpixel refinement, and converts a mask area in pixels to square centimeters. It also prints the sensitivity to a one-pixel corner error.
      </p>
      <Code lang="python" file="aruco_scale.py">{String.raw`
import cv2
import numpy as np

MARKER_MM = 40.0                                   # printed side length of the black square
aruco = cv2.aruco
dic = aruco.getPredefinedDictionary(aruco.DICT_4X4_50)

# Generate the marker offline, paste it into a "photo" under a perspective warp.
marker = aruco.generateImageMarker(dic, 7, 200)    # 200 px, id 7, no white border yet
marker = cv2.copyMakeBorder(marker, 20, 20, 20, 20, cv2.BORDER_CONSTANT, value=255)
scene = np.full((480, 640), 120, np.uint8)
src = np.float32([[0, 0], [239, 0], [239, 239], [0, 239]])
dst = np.float32([[300, 140], [470, 160], [480, 330], [290, 300]])
Hw = cv2.getPerspectiveTransform(src, dst)
scene = cv2.warpPerspective(marker, Hw, (640, 480), dst=scene, borderMode=cv2.BORDER_TRANSPARENT)

params = aruco.DetectorParameters()
params.cornerRefinementMethod = aruco.CORNER_REFINE_SUBPIX
det = aruco.ArucoDetector(dic, params)
corners, ids, _ = det.detectMarkers(scene)
assert ids is not None and int(np.ravel(ids)[0]) == 7
c = np.asarray(corners[0]).reshape(4, 2).astype(np.float32)    # TL, TR, BR, BL of the black square

metric = np.float32([[0, 0], [MARKER_MM, 0], [MARKER_MM, MARKER_MM], [0, MARKER_MM]])
H, _ = cv2.findHomography(c, metric)

def mm_per_px(H, p, d=0.5):
    f = lambda q: cv2.perspectiveTransform(np.array([[q]], np.float32), H)[0, 0]
    ju = (f((p[0] + d, p[1])) - f((p[0] - d, p[1]))) / (2 * d)
    jv = (f((p[0], p[1] + d)) - f((p[0], p[1] - d))) / (2 * d)
    return float(np.sqrt(abs(ju[0] * jv[1] - ju[1] * jv[0])))

ctr = c.mean(0)
s0 = mm_per_px(H, ctr)
print("marker side in px (mean):", np.mean([np.linalg.norm(c[i] - c[(i + 1) % 4]) for i in range(4)]).round(2))
print(f"mm per pixel: {s0:.4f}   pixels per mm: {1 / s0:.3f}")

# Convert a mask area measured in pixels to square centimeters (valid on the marker's plane).
mask_area_px = 18_000
print(f"mask area {mask_area_px} px -> {mask_area_px * s0**2 / 100:.1f} cm^2 (centre scale)")

# Sensitivity to a one-pixel corner error, averaged over the four corners.
errs = []
for i in range(4):
    for dx, dy in [(1, 0), (0, 1), (-1, 0), (0, -1)]:
        c2 = c.copy(); c2[i] += (dx, dy)
        H2, _ = cv2.findHomography(c2, metric)
        errs.append(mm_per_px(H2, ctr) / s0 - 1)
rms = float(np.sqrt(np.mean(np.square(errs))))
print(f"1 px corner error -> scale error rms {rms:.3%}, volume error about {3 * rms:.3%}")
`}</Code>
      <p>
        The marker is 145 px on a side, 0.277 mm per pixel, so an area of 18,000 px is 13.8 cm squared. A 1 px error at a corner, averaged over the four corners and four directions, costs 0.18% of scale and about 0.5% of volume. Note that this area conversion holds only on the marker's plane; food standing above the plane needs the height map of the next chapter.
      </p>

      <H3>Metric depth models</H3>
      <p>
        A monocular <Term id="metric-depth">metric depth</Term> network predicts depth in real units from one image (<Link to="/course/08-1-depth-and-point-clouds#making-depth-metric">lesson 08.1</Link>). Examples are Depth Pro, UniDepth, Metric3D v2, the metric variants of Depth Anything V2 and Depth Anything 3. They remove the need for a <Term id="reference-object">reference object</Term> but inherit a bias from their training cameras and scenes, and they read close-range food on a table, an unusual regime for many of them, with errors that you must measure rather than assume.
      </p>
      <p>
        A relative model (depth up to an unknown affine map) plus an anchor is a robust alternative. Fit <M>{String.raw`1/Z = a\,d + b`}</M> from the model output <M>d</M> to a handful of pixels with known metric depth, such as reference corners, sensor samples or table-plane points. The least-squares fit is in disparity space because that is where relative models are closest to linear.
      </p>
      <Code lang="python" file="depth_align.py">{String.raw`
import numpy as np

rng = np.random.default_rng(3)

# Ground truth metric depth (mm) of a table seen at an angle, plus a mound.
H, W = 48, 64
v, u = np.mgrid[:H, :W]
true_depth = 400 + 1.8 * (v - 24) + 0.4 * (u - 32)
true_depth[18:30, 24:40] -= 30                       # food, 30 mm above the table

# A relative (affine-invariant) model output: disparity-like, wrong scale and shift, a bit of noise.
rel = (1.0 / true_depth) * 1000 * 0.37 + 0.12 + rng.normal(0, 0.002, true_depth.shape)

# Anchor points: a handful of pixels with known metric depth (reference object corners, sensor holes, plane points).
idx = rng.choice(H * W, 40, replace=False)
anchor_rel = rel.ravel()[idx]
anchor_Z = true_depth.ravel()[idx]

# Fit in disparity space: 1/Z = a * rel + b by least squares.
A = np.stack([anchor_rel, np.ones_like(anchor_rel)], 1)
(a, b), *_ = np.linalg.lstsq(A, 1.0 / anchor_Z, rcond=None)
Z_hat = 1.0 / (a * rel + b)

err = Z_hat - true_depth
print(f"a = {a:.4f}, b = {b:.5f}")
print(f"depth MAE {np.abs(err).mean():.2f} mm, max {np.abs(err).max():.2f} mm")

# Scale-only alignment (no shift) is what a single reference gives you. See the damage.
s = np.median(anchor_Z * anchor_rel)
Z_s = s / rel
print(f"scale only: depth MAE {np.abs(Z_s - true_depth).mean():.2f} mm")

# Robust version: iterate with a trimmed fit so bad anchors (dark or shiny pixels) do not win.
bad = rng.choice(len(idx), 6, replace=False)
anchor_bad = anchor_Z.copy(); anchor_bad[bad] += rng.normal(0, 60, 6)
keep = np.ones(len(idx), bool)
for _ in range(5):
    (a2, b2), *_ = np.linalg.lstsq(A[keep], 1.0 / anchor_bad[keep], rcond=None)
    r = np.abs(1.0 / (a2 * anchor_rel + b2) - anchor_bad)
    keep = r < max(8.0, 2.5 * np.median(r))
Z2 = 1.0 / (a2 * rel + b2)
print(f"with 6 corrupted anchors and trimming: MAE {np.abs(Z2 - true_depth).mean():.2f} mm, kept {keep.sum()} of {len(idx)}")
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>The synthetic table is a tilted plane at about 400 mm with a 30 mm mound. The relative output has the wrong scale, a shift and noise.</Walk.Step>
        <Walk.Step>Forty anchors solve for scale <code>a</code> and shift <code>b</code>. The aligned depth has an MAE of 0.70 mm. A scale-only fit without the shift is 2.75 mm, four times worse: relative models rarely have zero offset.</Walk.Step>
        <Walk.Step>With 6 of 40 anchors corrupted by 60 mm noise, a trimmed refit keeps 36 anchors and returns to an MAE of 0.69 mm. Anchors from dark or shiny pixels are the usual source of bad ones.</Walk.Step>
      </Walk>
      <p>This is the standard way to load a metric model with Hugging Face transformers. It needs weights, so it is compile-checked only. Check the output units on the model card and verify on a known distance.</p>
      <Code lang="python" file="depth_anything_metric.py">{String.raw`
# needs: pip install transformers torch pillow (downloads the model on first run; check the model card for output units)
import numpy as np
import torch
from PIL import Image
from transformers import AutoImageProcessor, AutoModelForDepthEstimation

name = "depth-anything/Depth-Anything-V2-Metric-Indoor-Large-hf"
proc = AutoImageProcessor.from_pretrained(name)
model = AutoModelForDepthEstimation.from_pretrained(name).eval()

img = Image.open("plate.jpg").convert("RGB")
with torch.no_grad():
    pred = model(**proc(images=img, return_tensors="pt")).predicted_depth      # (1, h, w)
depth = torch.nn.functional.interpolate(pred.unsqueeze(1), size=img.size[::-1], mode="bicubic", align_corners=False)[0, 0].numpy()

# Sanity check on the table: depth along the bottom rows should change smoothly with the camera tilt.
print("median depth", float(np.median(depth)), "(check the model card for units, then verify on a known distance)")
`}</Code>
      <p>Checks before you trust it: compare depth on a known flat area, run it on a few plates with a measured camera height and compare, and watch for bias at close range and on dark or shiny food.</p>

      <H3>Phone depth sensors</H3>
      <p>
        Some phones have LiDAR or time-of-flight depth, others derive depth from two lenses (stereo) or from dual-pixel sensors, and AR frameworks expose platform depth APIs that fuse these with motion. They share three traits: resolution well below the RGB image, noise and range that vary by device, and holes on dark, shiny or transparent surfaces.
      </p>
      <p>
        To use sensor depth with a mask, align it to the RGB frame: resample the low-resolution depth to the image grid (nearest or guided upsampling, not bicubic across edges), compensate timing differences between frames, and fill holes. Treat the conversion as <M>{String.raw`X = Z\,K^{-1}(u, v, 1)^\top`}</M> with the intrinsics of the depth camera, not the color camera, unless the platform has already registered them.
      </p>
      <p>
        The design question is whether to depend on a sensor, which limits the set of supported devices, or on a model that runs everywhere. Common answer: use the sensor when present, a metric model plus a reference otherwise, and the same height-map code afterward.
      </p>

      <H3>The table plane</H3>
      <p>
        A flat table is a free scale source. Every table pixel lies on one plane, so a plane fit gives you tilt and the camera height <M>{String.raw`c`}</M> (in <M>{String.raw`\mathbf{n}^\top\mathbf{X} + c = 0`}</M> with the camera at the origin, <M>c</M> is the camera's distance to the table). If you know the camera height (a phone stand at 400 mm), a relative model fitted to a plane at height 0.52 in its own units has scale <M>{String.raw`400/0.52 = 770`}</M> mm per unit. Fit the plane with RANSAC on back-projected depth points (<Link to="/course/02-2-features-and-homography#ransac">lesson 02.2</Link>), or with a homography if the table carries markers, and use it as an anchor for the depth model.
      </p>
      <p>
        Failure cases: tablecloth wrinkles that make the table not planar, plates on a stand, a tilted capture where the table fills only a strip of the image, and food or hands in the fit region. The RANSAC plane fit and the height map are in <Link to="/deep/food/04-volume">chapter 04</Link>.
      </p>
      <Table label="Scale sources compared">
        <thead>
          <tr><th>Source</th><th>Needs</th><th>Typical failure</th><th>Scale error enters as</th></tr>
        </thead>
        <tbody>
          <tr><td>Intrinsics + known height</td><td>K, stand</td><td>Wrong K, wrong height</td><td>Height error, cubed</td></tr>
          <tr><td>Reference card or marker</td><td>Object in view, same plane</td><td>Small, tilted or occluded</td><td>Corner error over edge length, cubed</td></tr>
          <tr><td>Metric depth network</td><td>Weights, domain match</td><td>Bias at close range, dark food</td><td>Depth bias, cubed</td></tr>
          <tr><td>Depth sensor</td><td>Supported phone</td><td>Holes, low resolution</td><td>Sensor noise</td></tr>
        </tbody>
      </Table>

      <TryIt>
        <li>In the widget, set noise to 2 px and tilt to 0. Move the card to the image edge with x = 150. How does the spread change compared with the middle?</li>
        <li>Tilt the card by 20 degrees with noise at 0. Read the bias and the spread, then say why no number of repeated trials removes the bias.</li>
        <li>In <code>aruco_scale.py</code>, shrink the destination quad to a 100 px square and see the sensitivity to a 1 px corner error grow.</li>
      </TryIt>
      <Note kind="key" label="In practice">
        <ul>
          <li>Take K from the platform's per-frame intrinsics when you can. From EXIF, convert with the image diagonal, and rescale K whenever the image is resized or cropped.</li>
          <li>A flat card or marker next to the plate is the cheapest scale source. Make its edge long in pixels, because a 1 px corner error on a 200 px edge costs 1.5% of volume.</li>
          <li>Measure a metric depth model's bias on your own capture setup, then anchor it with the table plane or a reference.</li>
          <li>Use the depth sensor where the phone has one and a model plus anchor elsewhere, so the height-map code afterward stays the same.</li>
        </ul>
      </Note>
      <FurtherReading
        items={[
          { title: 'Depth Pro: Sharp Monocular Metric Depth in Less Than a Second (Bochkovskii et al., ICLR 2025)', href: 'https://arxiv.org/abs/2410.02073', why: 'a metric depth model that also estimates the focal length from the image, which is the missing piece when EXIF is absent.' },
        ]}
      />

      <Checks>
        <Check q="A user's phone has digital zoom on. How does that change K, and what would you do if you only have EXIF?">
          <p>A 2x digital zoom crops the center half and resizes, which doubles <M>{String.raw`f_x`}</M> and <M>{String.raw`f_y`}</M> (and moves the principal point to the new center). Using the unzoomed K gives lengths 2x too large, volume 8x too large. With EXIF only, read the digital zoom ratio tag if present, compare the image size and the focal-length tag with the camera's native values, and scale the focal length by the ratio. If you cannot tell, ask the user to turn zoom off or place a reference object.</p>
        </Check>
        <Check q="A card edge is 200 pixels long and your corner error is 1 pixel. What is the scale error in length, and in volume?">
          <p>Relative length error is about 1/200 = 0.5%. Volume scales with the cube, so about 1.5% (exactly 1.005 cubed minus 1 is 1.5%). That is small next to density spread, but if the card shrinks to 100 px (farther away or smaller), the same pixel gives 1% in length and 3% in volume.</p>
        </Check>
        <Check q="When would you trust a metric depth model alone, and when anchor it with the table plane or a reference?">
          <p>Trust it alone only after you have measured its error on your own capture setup (distance, devices, plate types) and found it small next to the other terms in the budget, and when asking for a reference would hurt the product. Otherwise anchor it: a <Term id="table-plane">table plane</Term> at known camera height or a reference card corrects the global scale, which is the term that gets cubed, while the model supplies the shape. A good compromise is to anchor when a reference or plane is visible and fall back to the raw model with a wider interval when not.</p>
        </Check>
      </Checks>
    </div>
  )
}
