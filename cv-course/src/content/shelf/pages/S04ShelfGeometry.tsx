import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, M, Math, Note, Refresher, Term, TryIt, Walk } from '../../../components'
import RectifierWidget from '../widgets/RectifierWidget'
import '../shelf.css'

export default function S04ShelfGeometry() {
  return (
    <div className="shelf">
      <Refresher>
        <p>
          You need the planar-pose projection from <Link to="/course/01-1-the-camera-model#intrinsics-k">intrinsics K</Link> and <Link to="/course/01-1-the-camera-model#lens-distortion">lens distortion</Link>, and from <Link to="/course/02-1-filters-and-edges#gradients-and-edges">gradients and edges</Link>, <Link to="/course/02-2-features-and-homography#homography">homography</Link>, <Link to="/course/02-2-features-and-homography#ransac">RANSAC</Link> and <Link to="/course/02-2-features-and-homography#descriptors-sift-and-orb">descriptors</Link>. The boxes to place on the plane come from <Link to="/deep/shelf/02-dense-detection">chapter 02</Link>.
        </p>
      </Refresher>
      <H3>The shelf is a plane</H3>
      <p>
        Detection gives boxes in pixels. The business needs positions on the shelf: which <Term id="row-and-slot">row</Term>, which slot, how many millimetres from the bay edge. The bridge is geometry. The front of a shelf is close to a plane, and a photo of a plane is related to the plane itself by a 3x3 matrix, a <Term id="homography">homography</Term>. From <Link to="/course/01-1-the-camera-model#extrinsics-r-t">lesson 01.1</Link>, a world point <M>{String.raw`\mathbf{X}_w`}</M> projects as <M>{String.raw`\mathbf{x} \simeq K [R \mid \mathbf{t}] \mathbf{X}_w`}</M>. For points on the shelf plane <M>Z_w = 0</M> the third column of <M>R</M> drops out:
      </p>
      <Math label="(1)">{String.raw`\mathbf{x} \simeq K \begin{bmatrix} \mathbf{r}_1 & \mathbf{r}_2 & \mathbf{t} \end{bmatrix} \begin{bmatrix} X_w \\ Y_w \\ 1 \end{bmatrix} = H_{\text{plane}\to\text{img}} \begin{bmatrix} X_w \\ Y_w \\ 1 \end{bmatrix}`}</Math>
      <p>
        This is the planar-pose homography <M>{String.raw`H = K [\mathbf{r}_1\ \mathbf{r}_2\ \mathbf{t}]`}</M> used in calibration (<Link to="/course/02-2-features-and-homography#homography">lesson 02.2</Link>). It has 8 degrees of freedom: 9 entries up to scale. Shelf rectification goes the other way. We want to map image pixels to shelf coordinates, so we use the inverse, with the usual <M>{String.raw`\mathbf{x}' \simeq H \mathbf{x}`}</M> convention where <M>{String.raw`\mathbf{x}`}</M> is an image pixel and <M>{String.raw`\mathbf{x}'`}</M> is a point on the shelf plane in millimetres:
      </p>
      <Math label="(2)">{String.raw`\mathbf{x}' \simeq H \mathbf{x}, \qquad H = S \, \bigl( K [\mathbf{r}_1\ \mathbf{r}_2\ \mathbf{t}] \bigr)^{-1}, \qquad S = \operatorname{diag}(1000, 1000, 1)`}</Math>
      <p>
        <M>S</M> converts the metres of the pose to millimetres. You never need <M>K</M>, <M>R</M> or <M>{String.raw`\mathbf{t}`}</M> to find <M>H</M>: four point correspondences are enough, which is what the four bay corners give. The same idea connects two photos of the same shelf: the plane-induced homography <M>{String.raw`H = K_2 (R + \mathbf{t} \mathbf{n}^\top / d) K_1^{-1}`}</M> maps pixels of photo 1 to pixels of photo 2, and is what stitching estimates later in this chapter.
      </p>
      <p>
        What the plane buys you: positions in shelf units that are comparable across photos, cameras and visits. A 70 mm facing is 70 mm whether it was shot from 1.2 m or 2.5 m.
      </p>
      <GoesWrong
        title="Mapping the box center, not the point where the pack touches the shelf"
        symptom={<>Products land one slot to the side, always in the same direction for one photo, and the error grows with the camera angle. Slot assignments flip between two photos of the same bay.</>}
        cause={<>The homography holds only for points on the shelf plane. A pack front sits about 40 mm in front of the shelf edge, and its box center floats above the plane. Seen from 25 degrees, a point 40 mm off the plane appears shifted by <M>40 \tan 25^\circ \approx 19</M> mm along the shelf. Bulging shrink-wrap adds a few millimetres more.</>}
        fix={<>Map the bottom center of the front face, where the pack meets the shelf, and keep the shelf-edge points for the corners on the same plane. Budget the remaining millimetres into the slot-border tolerance.</>}
      />
      <GoesWrong
        title="Fitting H on raw pixels from a wide-angle phone lens"
        symptom={<>The four corners reproject perfectly, yet points along the middle of the bay are off. In a synthetic bay with <Term id="lens-distortion">barrel distortion</Term> (<M>k_1 = -0.35</M>), a corner-fitted homography misplaces test points by 15 to 26 mm, up to a quarter of a 100 mm slot. Rectified shelf edges look slightly bowed.</>}
        cause={<>A homography maps straight lines to straight lines. A wide-angle lens bends them, so no 3x3 matrix can fit all points, and four corners fit exactly while everything between them absorbs the error.</>}
        fix={<>Calibrate the camera once, then undistort the points (<code>cv2.undistortPoints</code> with <code>P=K</code>) or the image (<code>cv2.undistort</code>) before estimating <M>H</M>. In the same test the error drops to 0.0 mm. Calibrate on the photos your pipeline actually receives, since a camera app may already have corrected them.</>}
      />

      <H3>Finding shelf edges</H3>
      <p>
        To estimate <M>H</M> you need the four bay corners, and they come from the shelf edges: the long horizontal planks, and the vertical bay dividers. The classical route is edges, then lines, as in <Link to="/course/02-1-filters-and-edges#gradients-and-edges">lesson 02.1</Link>. Run Canny to get edge pixels, run a Hough transform to get lines as <M>(\rho, \theta)</M>, keep those whose normal is within 10 degrees of vertical (near-horizontal lines) as shelf edges and near-vertical lines as dividers, then cluster by position. Intersect the extreme horizontal edges with the extreme dividers to get corners.
      </p>
      <Code lang="python" file="hough_edges.py">{String.raw`
import cv2
import numpy as np

img = np.full((400, 640, 3), 120, np.uint8)
for y in (90, 200, 310):  # shelf edges, slightly tilted, each with a bright price-tag strip just below
    cv2.line(img, (0, y), (640, y + 8), (40, 40, 40), 3)
    cv2.line(img, (0, y + 14), (640, y + 22), (230, 230, 230), 6)
rng = np.random.default_rng(0)
for _ in range(60):  # product edges: short vertical segments
    x, y = int(rng.integers(10, 630)), int(rng.integers(0, 380))
    cv2.line(img, (x, y), (x, y + int(rng.integers(20, 60))), (200, 90, 50), 2)

gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
edges = cv2.Canny(gray, 60, 150)
# standard Hough: each line is (rho, theta); a line needs 150 edge pixels to vote for it
lines = cv2.HoughLines(edges, 1, np.pi / 180, 150).reshape(-1, 2)
rho, theta = lines[:, 0], lines[:, 1]
horizontal = np.abs(theta - np.pi / 2) < np.deg2rad(10)  # normal near vertical = line near horizontal
# for a near-horizontal line, y at the image centre is about rho / sin(theta)
y_mid = (rho - 320 * np.cos(theta)) / np.sin(theta)
y_h = np.sort(y_mid[horizontal])
groups = np.concatenate([[0], np.cumsum(np.diff(y_h) > 6)])  # merge duplicates within 6 px
print(f"{len(lines)} Hough lines, {horizontal.sum()} near-horizontal, {groups.max() + 1} distinct")
for g in range(groups.max() + 1):
    print(f"  line {g}: y = {y_h[groups == g].mean():.0f} px at the image centre")
# each shelf edge returns 3 lines (edge, tag top, tag bottom): keep the first line of each cluster of 3 and use the row spacing as a check
`}</Code>
      <p>
        On the synthetic image, three true shelf edges come back as 9 distinct lines: each edge returns three clusters, the edge itself and the top and bottom of the bright price-tag strip under it. This is the price-tag double-line failure in miniature. Fixes: keep only the first line of each cluster of three, reject lines whose neighbour spacing is under 20 px, or detect the tag strip as a texture and mask it before the Hough step. Other failure modes are product edges that align by chance, specular reflections on glossy shelf strips, and bays cropped by the photo so that a corner is outside it.
      </p>
      <p>
        The learned route is more robust on cluttered shelves: a small network that predicts bay-corner keypoints, or a segmentation of the shelf strip, followed by a line fit. Use both: box rows from the detector (next sections) are a cue that supports or contradicts the line hypotheses.
      </p>

      <H3>Rectifying with a homography</H3>
      <p>
        Given four clicked or detected corners and the planogram bay size, <code>cv2.findHomography</code> returns <M>H</M> by the <Term id="dlt">direct linear transform</Term> (DLT, Hartley-normalized) with an optional RANSAC loop when you have more than four noisy points. Choose the target rectangle from the planogram bay size (here 1200 x 750 mm) so the rectified aspect ratio is physical, not square. <code>cv2.warpPerspective</code> then produces the rectified image, and <code>cv2.perspectiveTransform</code> maps points such as box bottom centers.
      </p>
      <p>
        The widget below uses a synthetic bay with a known planar-pose homography (24 degrees of yaw, 6 of pitch, 2.1 m away), three rows and 12 slots of 100 mm. Drag a corner marker and watch the bottom panel: products are mapped through the estimated <M>H</M> and snapped to the nearest row and slot. Green means the product landed in its true slot, magenta means it did not.
      </p>
      <RectifierWidget />
      <p>
        With perfect corners every one of the 31 products lands in the right slot. With the bottom-left corner 16 px off, 3 products are wrong; at 24 px it is 9; at 40 px it is 19 (for a corner moved along the diagonal). The same error on the top-left corner breaks only 1 product at 24 px, so the corners are not equivalent. Errors are largest near the corner that moved and decay toward the opposite side, and in this bay the bottom-left is the most sensitive one. Try all four. Play perturbs the selected corner from 0 to 40 px along the diagonal, so you can watch the first wrong slot appear at the bay edge and then spread inward.
      </p>
      <Code lang="python" file="rectify.py">{String.raw`
import cv2
import numpy as np

np.set_printoptions(suppress=True, precision=4)

# Camera and shelf plane. Shelf coordinates are millimetres on the shelf front: x right, y down, Z_w = 0.
K = np.array([[640.0, 0, 320], [0, 640.0, 150], [0, 0, 1]])
yaw, pitch = np.deg2rad(24), np.deg2rad(6)
Ry = cv2.Rodrigues(np.array([0, yaw, 0.0]))[0]
Rx = cv2.Rodrigues(np.array([pitch, 0, 0.0]))[0]
R = Rx @ Ry  # world (shelf) to camera
bay = np.array([1.2, 0.75, 0.0])  # bay size in metres
t = -R @ (bay / 2) + np.array([0, 0, 2.1])  # bay centre 2.1 m in front of the camera

# Planar pose: x ~ K [r1 r2 t] (X_w, Y_w, 1). Columns r1, r2 of R, in metres.
H_plane_to_image = K @ np.column_stack([R[:, 0], R[:, 1], t])
H_mm_to_image = H_plane_to_image @ np.diag([0.001, 0.001, 1])

corners_mm = np.array([[0, 0], [1200, 0], [1200, 750], [0, 750]], np.float32)
clicked = cv2.perspectiveTransform(corners_mm[None], H_mm_to_image)[0].astype(np.float32)
print("bay corners in the image (px):\n", clicked.round(1))

# What the app does: four clicked corners + the planogram bay size -> H, image px -> shelf mm
H, _ = cv2.findHomography(clicked, corners_mm)
print("H (image px -> shelf mm), H[2,2] = 1:\n", (H / H[2, 2]).round(4))

# It is the inverse of K [r1 r2 t], up to scale and the mm/m factor
H_inv = np.linalg.inv(H_mm_to_image)
print("inv(K [r1 r2 t]) agrees up to scale:", np.allclose(H / H[2, 2], H_inv / H_inv[2, 2], atol=1e-6))

# Map a detection: bottom-centre of a box seen at pixel (330, 210)
foot = np.array([[[330.0, 210.0]]], np.float32)
print("bottom-centre (330, 210) px ->", cv2.perspectiveTransform(foot, H)[0, 0].round(1), "mm")

# Warp the photo itself to a rectified bay, 0.5 px per mm
photo = np.zeros((300, 640, 3), np.uint8)
cv2.fillPoly(photo, [clicked.astype(np.int32)], (90, 140, 200))
out = cv2.warpPerspective(photo, np.diag([0.5, 0.5, 1]) @ H, (600, 375))
print("rectified size:", out.shape, "filled share:", round(float((out.sum(2) > 0).mean()), 3))

# Check quality: reproject the corners, and rectify with 8 px of click error
print("corner reprojection error (px):", np.abs(cv2.perspectiveTransform(corners_mm[None], np.linalg.inv(H))[0] - clicked).max().round(6))
noisy = clicked + np.random.default_rng(0).normal(0, 8, clicked.shape).astype(np.float32)
Hn, _ = cv2.findHomography(noisy, corners_mm)
pts = np.array([[[330.0, 210.0]]], np.float32)
print("same foot point with noisy corners ->", cv2.perspectiveTransform(pts, Hn)[0, 0].round(1), "mm (shift", np.linalg.norm(cv2.perspectiveTransform(pts, Hn)[0, 0] - cv2.perspectiveTransform(pts, H)[0, 0]).round(1), "mm)")
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>The synthetic camera has <M>K</M> with <M>f = 640</M> px, a yaw of 24 degrees and a pitch of 6 degrees. <code>t = −R c + (0, 0, 2.1)</code> puts the bay center 2.1 m in front of the camera.</Walk.Step>
        <Walk.Step><code>H_plane_to_image = K @ [r1, r2, t]</code> is equation (1) in metres, and <code>H_mm_to_image</code> folds in the millimetre scaling.</Walk.Step>
        <Walk.Step>The four bay corners are projected with <code>cv2.perspectiveTransform</code> to get the "clicked" corners, as the app would receive them. <code>cv2.findHomography(clicked, corners_mm)</code> returns <code>H</code>.</Walk.Step>
        <Walk.Step>The check prints <code>True</code>: <code>H</code> equals the inverse of <code>K [r1 r2 t]</code> up to scale, which is equation (2). The numbers are the same <M>H</M> the widget shows: scale terms of about 5.0 mm per pixel in x and 4.0 in y, and perspective terms near <M>{String.raw`10^{-3}`}</M>.</Walk.Step>
        <Walk.Step>A foot point at pixel (330, 210) maps to (636, 572) mm: row 1 (the nearest baseline is 486 mm) and slot 6. Corner noise of 8 px standard deviation moves that point by 30 mm, a third of a slot.</Walk.Step>
      </Walk>
      <p>
        Check the quality of every <M>H</M> in production. Two cheap checks: the reprojection error of the corners (zero with exactly four points, so use more points or edge lines when you can), and a sanity check on the result: rectified shelf edges must be horizontal and the slot grid must match the planogram width within a tolerance. Reject the photo, or send it for review, when the check fails, rather than propagating a bad <M>H</M> into every slot.
      </p>

      <H3>From boxes to rows and slots</H3>
      <p>
        After mapping the bottom centers into shelf millimetres, assignment is arithmetic. A <strong>row</strong> is the nearest shelf baseline (or, without a planogram, a 1D cluster of <M>y</M> values with a gap larger than 80 mm). A <strong>slot</strong> is <M>{String.raw`\lfloor x / w_{\text{slot}} \rfloor`}</M> with the slot width from the planogram. Sort by <M>x</M> within a row.
      </p>
      <Code lang="python" file="rows_slots.py">{String.raw`
import numpy as np


def assign_rows(y_mm, row_baselines, tol=60):
    """Nearest shelf baseline; boxes farther than tol from every baseline are flagged (-1)."""
    d = np.abs(y_mm[:, None] - row_baselines[None, :])
    row = d.argmin(axis=1)
    row[d.min(axis=1) > tol] = -1
    return row


def assign_slots(x_mm, slot_w, n_slots):
    return np.clip(np.floor(x_mm / slot_w).astype(int), 0, n_slots - 1)


def cluster_rows_1d(y, gap=80):
    """No planogram baselines? Sort by y and start a new row where the gap exceeds "gap" mm."""
    order = np.argsort(y)
    labels = np.zeros(len(y), int)
    labels[order] = np.concatenate([[0], np.cumsum(np.diff(y[order]) > gap)])
    return labels


rng = np.random.default_rng(0)
baselines = np.array([236.0, 486.0, 736.0])
slot_w, n_slots = 100.0, 12

# bottom-centre points in shelf mm (what H gave us), with 6 mm of noise; some slots empty
feet = []
for r, yb in enumerate(baselines):
    for s in range(n_slots):
        if rng.random() > 0.2:
            feet.append((s * slot_w + slot_w / 2, yb))
feet = np.array(feet) + rng.normal(0, 6, (len(feet), 2))

row = assign_rows(feet[:, 1], baselines)
slot = assign_slots(feet[:, 0], slot_w, n_slots)
print("boxes:", len(feet), "| per row:", np.bincount(row).tolist())
print("rows from 1D clustering agree:", bool((cluster_rows_1d(feet[:, 1]) == row).all()))

# a 2-slot-wide product: width decides how many slots it covers
x1, x2 = 410.0, 590.0
first, last = int(x1 // slot_w), int((x2 - 1e-6) // slot_w)
print(f"a facing spanning {x1:.0f}-{x2:.0f} mm covers slots {first}..{last}")

# 40 mm of systematic x error (a bad corner) moves boxes near slot borders
shifted = assign_slots(feet[:, 0] + 40, slot_w, n_slots)
print("boxes whose slot changes with a 40 mm shift:", int((shifted != slot).sum()), "of", len(feet))
`}</Code>
      <p>
        Boxes that are two slots wide (a 180 mm pack from 410 to 590 mm) need an explicit rule: assign the box to every slot it covers (slots 4 and 5 here) and count it as one facing. Stacked facings, tall products that span two shelf rows, and corner displays also need rules written in the spec. Failure modes: boxes straddling two rows when the baseline estimate is off, partial rows at the top of a photo, and uneven spacing from gaps that move the boxes off the slot grid. The last line shows the sensitivity: a systematic 40 mm shift in <M>x</M>, from one bad corner, changes the slot of 3 of the 28 boxes, the ones whose centers sit within 40 mm of a slot border.
      </p>
      <Note kind="key" label="Design rule">
        <p>Snap on the bottom center and a tolerance. A box whose bottom center is within a few millimetres of a slot border is the one that flips under a small homography error, so mark it low-confidence and let the planogram alignment (<Link to="/deep/shelf/05-planogram-compliance">chapter 05</Link>) decide.</p>
      </Note>

      <H3>Multiple photos of one bay</H3>
      <p>
        A 4 m bay does not fit in one photo, so the rep takes several with about 30 percent overlap. To combine them, match local features between consecutive photos (SIFT, ORB, or learned matchers such as LightGlue; see <Link to="/course/02-2-features-and-homography#descriptors-sift-and-orb">lesson 02.2</Link>), estimate the homography between photos with <Term id="ransac">RANSAC</Term>, and map every detection into one frame, either the first photo's pixel frame or the shelf millimetre frame of the rectified bay.
      </p>
      <Code lang="python" file="stitch.py">{String.raw`
import cv2
import numpy as np

rng = np.random.default_rng(0)
# a textured "bay" 1000 x 300, photographed twice with about 30 percent overlap
bay = cv2.GaussianBlur(rng.integers(0, 255, (300, 1000), dtype=np.uint8), (0, 0), 1.5)
bay = cv2.normalize(bay, None, 0, 255, cv2.NORM_MINMAX)
for x in range(0, 1000, 50):
    cv2.rectangle(bay, (x + 3, 60), (x + 44, 240), int(rng.integers(40, 220)), -1)
    cv2.putText(bay, str(x // 50), (x + 10, 160), cv2.FONT_HERSHEY_SIMPLEX, 0.7, 255, 2)


def view(x0, tilt):
    """Second photo is rotated and scaled a little: a homography relative to the first."""
    crop = bay[:, x0:x0 + 640]
    M = cv2.getRotationMatrix2D((320, 150), tilt, 1.04)
    return cv2.warpAffine(crop, M, (640, 300))


A, B = view(0, 0), view(450, 3)
orb = cv2.ORB_create(2000)
ka, da = orb.detectAndCompute(A, None)
kb, db = orb.detectAndCompute(B, None)
matches = cv2.BFMatcher(cv2.NORM_HAMMING).knnMatch(db, da, k=2)
good = [m for m, n in (p for p in matches if len(p) == 2) if m.distance < 0.75 * n.distance]
src = np.float32([kb[m.queryIdx].pt for m in good])
dst = np.float32([ka[m.trainIdx].pt for m in good])
H, inl = cv2.findHomography(src, dst, cv2.RANSAC, 3.0)  # B pixels -> A pixels
print(f"{len(good)} ratio-test matches, {int(inl.sum())} RANSAC inliers ({inl.mean():.0%})")

# merge detections: boxes seen in both photos land at the same place in A's frame
boxes_A = np.array([[500, 80, 540, 240], [550, 80, 590, 240]], np.float32)  # in the overlap, photo A
centres_B = cv2.perspectiveTransform(np.array([[[48.0, 160.0], [98.0, 160.0], [150.0, 160.0]]], np.float32), H)[0]
cA = np.stack([(boxes_A[:, 0] + boxes_A[:, 2]) / 2, (boxes_A[:, 1] + boxes_A[:, 3]) / 2], 1)
d = np.linalg.norm(cA[:, None] - centres_B[None], axis=2)
dup = d.min(axis=0) < 20  # same place (and, in the real pipeline, same SKU) means the same facing
print("photo B detections mapped into A:", centres_B.round(0).tolist())
print("duplicates of A's boxes:", dup.tolist(), "-> count each once")
`}</Code>
      <p>
        On the synthetic bay, the ratio test keeps 336 matches and RANSAC keeps 172 inliers, 51 percent. How many RANSAC iterations does that need? With inlier ratio 0.51 and a sample of 4 points, <M>{String.raw`\lceil \ln(1 - 0.99) / \ln(1 - 0.51^4) \rceil = 66`}</M> iterations for 99 percent confidence (with 0.5 it is 72), which is why OpenCV's default is fast.
      </p>
      <p>
        <strong>De-duplication.</strong> A facing in the overlap is detected in both photos. Map both detections to a common frame and merge those whose rectified positions are within a small distance (here 20 px) and whose SKUs agree. In the snippet the first two detections from photo B coincide with photo A's two boxes, so they are marked duplicates, and the third is new. Without this step an overlap of 20 percent of the bay would double-count about one in five facings.
      </p>
      <p>
        Repetitive shelf texture is the enemy: a row of identical packs produces many ratio-test survivors that are wrong by one pack width. RANSAC removes most of them, but when the overlap is mostly repeated packs, add constraints: the shelf edges must stay horizontal after warping, and the scale between photos must be near 1. If the homography fails these, fall back to stitching on shelf edges and bay dividers or ask the rep to retake with more overlap on distinctive items.
      </p>

      <TryIt>
        <li>In the rectifier, select the bottom-left corner and set Perturb to 24. How many products are wrong? Switch to the top-left corner. Which corner error is more harmful in this bay, and where on the bay do the wrong products sit?</li>
        <li>Drag two opposite corners by 15 px in the same direction (all four as a shift). Does the slot assignment break? What does that say about errors that move the whole quad versus errors that shear it?</li>
        <li>In <code>rectify.py</code> change <code>yaw</code> from 24 to 5 degrees. What happens to the second row of H (the perspective terms) and to the sensitivity of the foot point to corner noise?</li>
        <li>In <code>stitch.py</code> change the second view's offset from 450 to 700 px (less overlap). What happens to the inlier count?</li>
      </TryIt>

      <Note kind="key" label="In practice">
        <ul>
          <li>Undistort first, then estimate H, then map only points that sit on the shelf plane (pack bottom centers).</li>
          <li>Take the target rectangle from the planogram bay size so rectified units are millimetres, not a square.</li>
          <li>Check every H (horizontal shelf edges, slot grid against the planogram) and route failures to review.</li>
          <li>Flag boxes within a few millimetres of a slot border as low confidence.</li>
        </ul>
      </Note>
      <FurtherReading
        items={[
          { title: 'OpenCV tutorial: "Basic concepts of the homography explained with code"', href: 'https://docs.opencv.org/4.x/d9/dab/tutorial_homography.html', why: 'Short code-first account of plane-induced homographies, perspective correction and stitching with the same functions used here.' },
          { title: 'OpenCV tutorial: "Camera Calibration"', href: 'https://docs.opencv.org/4.x/dc/dbb/tutorial_py_calibration.html', why: 'How to get the K and distortion coefficients that the undistort step needs.' },
        ]}
      />
      <Checks>
        <Check q="Why does a homography suffice for a shelf front but not for a whole aisle photographed from a corner?">
          <p>A homography relates two views of one plane. The shelf front is nearly one plane, so rows, slots and distances in the shelf plane are all captured by one <M>H</M>. A photo from the end of an aisle sees two (or more) different planes, the left and right shelf runs, and the floor, each with its own homography.</p>
          <p>The photo also contains depth structure that no single plane explains. You would need one <M>H</M> per bay, estimated from each bay's own corners, plus a way to assign each detection to a bay. For a whole aisle, this is why capture guidance asks for one bay at a time.</p>
        </Check>
        <Check q="You rectify with four clicked corners that are each off by 10 pixels. Which slot positions suffer most, and how would you detect the problem?">
          <p>Errors are largest near the corners that moved and decay toward the opposite side, so the outer slots in the rows nearest the bad corner suffer first. In the widget, a 12 px error on any single corner still leaves all 31 products right, and a 16 px error on the bottom-left corner already breaks 3. Ten pixels on all four corners at once can be much worse than ten on one, if the errors are not consistent, because they shear the quad. At about 3.5 to 5 mm per pixel, 10 px is 35 to 50 mm, which is half a 100 mm slot.</p>
          <p>Detect it with the checks above: the rectified shelf edges are no longer horizontal, the slot grid drifts relative to the product edges, and boxes pile up near slot borders (a histogram of box bottom centers modulo the slot width should be centered, so a smeared or shifted histogram signals an error).</p>
        </Check>
        <Check q="Two photos of one bay overlap by 20 percent. How do you avoid double-counting the facings in the overlap?">
          <p>Estimate the homography between the photos from matched features with RANSAC, map the second photo's detections into the first photo's frame (or both into shelf millimetres), and merge detections that land within a small distance of each other with the same SKU. Count each merged group once. Merge by position <em>and</em> SKU: two different SKUs in adjacent slots are neighbours, not duplicates.</p>
          <p>Verify on a bay where you know the answer: photograph a bay twice with 20 percent overlap, count by hand, and check that the merged count equals the hand count. In the snippet, two of three photo-B detections merge with photo-A boxes.</p>
        </Check>
      </Checks>
    </div>
  )
}
