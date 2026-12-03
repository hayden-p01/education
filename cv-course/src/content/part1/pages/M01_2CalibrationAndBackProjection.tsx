import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { Check, Checks, Code, Fig, FurtherReading, GoesWrong, H3, M, Math as DMath, Note, ReadingPaper, Refresher, Term, TryIt, Walk, useUid } from '../../../components'
import { laHref } from '../../laRoutes'

/** Figure 3: Bayer mosaic and the sRGB transfer curve. */
function SensorFigure() {
  const cell = 30
  const x0 = 14
  const y0 = 36
  const color = (r: number, c: number) => (r % 2 === 0 ? (c % 2 === 0 ? 'R' : 'G') : c % 2 === 0 ? 'G' : 'B')
  const cls: Record<string, string> = { R: 's-heat', G: 's-ok', B: 's-acc' }
  const enc = (x: number) => (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055)
  const px = 340
  const py = 196
  const pw = 190
  const ph = 150
  const curve = Array.from({ length: 41 }, (_, i) => {
    const x = i / 40
    return `${i ? 'L' : 'M'}${(px + x * pw).toFixed(1)} ${(py - enc(x) * ph).toFixed(1)}`
  }).join(' ')
  return (
    <svg viewBox="0 0 640 280" role="img" aria-label="Left: a Bayer mosaic of red, green and blue sites with the 3 by 3 neighborhood used to interpolate one red site. Right: the sRGB transfer curve, which rises steeply near black, and two gray strips: equal steps of stored value, and equal steps of linear light.">
      <text className="t t-b" x={x0} y={22}>Bayer mosaic (RGGB)</text>
      {Array.from({ length: 6 }, (_, r) =>
        Array.from({ length: 6 }, (_, c) => {
          const k = color(r, c)
          return (
            <g key={`${r}-${c}`}>
              <rect className={cls[k]} x={x0 + c * cell} y={y0 + r * cell} width={cell} height={cell} />
              <text className="t t-b mid" x={x0 + c * cell + cell / 2} y={y0 + r * cell + 20}>{k}</text>
            </g>
          )
        }),
      )}
      <rect className="s-line" style={{ strokeWidth: 3, stroke: 'var(--fg)' }} x={x0 + cell} y={y0 + cell} width={3 * cell} height={3 * cell} />
      <text className="t t-s" x={x0} y={y0 + 6 * cell + 18}>The 3×3 window around the red site</text>
      <text className="t t-s" x={x0} y={y0 + 6 * cell + 34}>has 4 green neighbors and 4 blue diagonals.</text>
      <text className="t t-s" x={x0} y={y0 + 6 * cell + 50}>The sensor measured only one of 3 values.</text>
      <text className="t t-b" x={px - 30} y={22}>sRGB transfer curve</text>
      <line className="s-grid" x1={px} y1={py} x2={px + pw} y2={py} style={{ stroke: 'var(--line-strong)' }} />
      <line className="s-grid" x1={px} y1={py} x2={px} y2={py - ph} style={{ stroke: 'var(--line-strong)' }} />
      <line className="s-grid s-dash" x1={px} y1={py} x2={px + pw} y2={py - ph} />
      <path className="s-lineacc" d={curve} />
      <text className="t t-s" x={px + pw - 70} y={py + 16}>linear light</text>
      <text className="t t-s" x={px - 30} y={py - ph - 6}>stored value</text>
      <circle className="s-heatf" style={{ filter: 'none' }} cx={px + 0.214 * pw} cy={py - 0.5 * ph} r={4} />
      <text className="t t-s t-heat" x={px + 0.214 * pw + 8} y={py - 0.5 * ph + 14}>stored 0.5 = 0.21 linear</text>
      {Array.from({ length: 16 }, (_, i) => (
        <g key={i}>
          <rect x={px - 30 + i * 12.5} y={py + 30} width={12.5} height={12} fill="var(--fg)" opacity={i / 15} />
          <rect x={px - 30 + i * 12.5} y={py + 44} width={12.5} height={12} fill="var(--fg)" opacity={enc(i / 15)} />
        </g>
      ))}
      <text className="t t-s" x={px + 176} y={py + 40}>stored steps</text>
      <text className="t t-s" x={px + 176} y={py + 54}>light steps</text>
    </svg>
  )
}

/** Figure 4: a pixel is a ray. */
function RayFigure() {
  const uid = useUid()
  const slope = 28 / 90
  const ray = (x: number) => 120 + slope * (x - 60)
  const floor = (x: number) => 200 - 0.03 * (x - 60)
  const hit = 60 + 80 / (slope + 0.03)
  return (
    <svg viewBox="0 0 640 280" role="img" aria-label="A pixel on the image plane defines a ray from the camera center. Points at several distances along the ray all project to the same pixel. The depth Z, or the intersection with a known plane, picks one of them.">
      <defs>
        <marker id={`${uid}a`} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={7} markerHeight={7} orient="auto">
          <path className="ah-heat" d="M0 0 L10 5 L0 10 z" />
        </marker>
      </defs>
      <line className="s-grid s-dash" x1={10} y1={120} x2={620} y2={120} />
      <line className="s-line" x1={150} y1={70} x2={150} y2={190} />
      <text className="t t-s mid" x={150} y={62}>image plane</text>
      <line className="s-line" x1={60} y1={floor(60)} x2={620} y2={floor(620)} style={{ stroke: 'var(--muted)' }} />
      <text className="t t-s" x={440} y={floor(440) + 18}>known plane (table, shelf)</text>
      <line className="s-lineheat" x1={60} y1={120} x2={600} y2={ray(600)} markerEnd={`url(#${uid}a)`} />
      <circle className="s-accf" style={{ filter: 'none' }} cx={60} cy={120} r={4} />
      <text className="t t-s" x={46} y={110}>C</text>
      <circle className="s-accf" style={{ filter: 'none' }} cx={150} cy={ray(150)} r={4} />
      <text className="t t-acc t-b" x={98} y={ray(150) + 24}>(u, v)</text>
      {[0.7, 1.5].map((k) => {
        const x = 60 + (hit - 60) * k
        return <circle key={k} className="s-box" cx={x} cy={ray(x)} r={5} />
      })}
      <circle className="s-heatf" style={{ filter: 'none' }} cx={hit} cy={ray(hit)} r={6} />
      <text className="t t-heat t-b" x={hit + 10} y={ray(hit) - 10}>X = Z K⁻¹(u, v, 1)ᵀ</text>
      <line className="s-grid" x1={hit} y1={120} x2={hit} y2={ray(hit)} style={{ stroke: 'var(--muted)' }} />
      <line className="s-line" x1={60} y1={232} x2={hit} y2={232} />
      <text className="t t-b mid" x={(60 + hit) / 2} y={248}>Z</text>
      <text className="t t-s" x={60 + (hit - 60) * 0.7 - 12} y={ray(60 + (hit - 60) * 0.7) - 12}>λ = 0.7</text>
      <text className="t t-s" x={60 + (hit - 60) * 1.5 - 12} y={ray(60 + (hit - 60) * 1.5) + 24}>λ = 1.5</text>
    </svg>
  )
}

export default function M01_2CalibrationAndBackProjection() {
  return (
    <div className="m01">
      <Refresher>
        <p>
          Lesson 01.1 built the chain from world point to pixel: <Link to="/course/01-1-the-camera-model#homogeneous-coordinates">homogeneous coordinates</Link>, the matrix <M>{String.raw`K`}</M> in <Link to="/course/01-1-the-camera-model#intrinsics-k">Intrinsics K</Link> (and how a resize or crop changes it), the rigid transform in <Link to="/course/01-1-the-camera-model#extrinsics-r-t">Extrinsics</Link>, and the distortion model of <Link to="/course/01-1-the-camera-model#lens-distortion">Lens distortion</Link>. Calibration estimates exactly those numbers, and back-projection inverts the chain.
        </p>
      </Refresher>
      <p>
        How do you measure a camera's <M>{String.raw`K`}</M> and distortion from photos, what does a real pixel actually record, and how do you turn a pixel back into a ray in space?
      </p>
      <H3>Calibration in practice</H3>
      <p>
        Calibration estimates <M>{String.raw`K`}</M> and the distortion coefficients for a particular camera, by looking at a target of known geometry. The method used by <code>cv2.calibrateCamera</code> is Zhang's. Photograph a flat pattern whose corners have known planar coordinates <M>{String.raw`(X_w, Y_w, 0)`}</M>. Each view then satisfies <M>{String.raw`\mathbf x \simeq K[\mathbf r_1\ \mathbf r_2\ \mathbf t]\,(X_w, Y_w, 1)^\top`}</M>, because the third column of <M>{String.raw`R`}</M> multiplies <M>{String.raw`Z_w = 0`}</M>. That is a homography <M>{String.raw`H = K[\mathbf r_1\ \mathbf r_2\ \mathbf t]`}</M> per view, which you estimate from the corner matches (<Link to="/course/02-2-features-and-homography#homography">lesson 02.2</Link> builds that estimator).
      </p>
      <p>
        Each homography gives two equations on <M>{String.raw`K`}</M>. The reason is geometric. Since <M>{String.raw`H = K[\mathbf r_1\ \mathbf r_2\ \mathbf t]`}</M> up to scale, the vector <M>{String.raw`K^{-1}\mathbf h_1`}</M> is proportional to <M>{String.raw`\mathbf r_1`}</M> and <M>{String.raw`K^{-1}\mathbf h_2`}</M> to <M>{String.raw`\mathbf r_2`}</M>. Those two columns of a rotation are perpendicular and have the same length. Perpendicular means their dot product is zero, and with <M>{String.raw`B = K^{-\top} K^{-1}`}</M> that dot product is <M>{String.raw`\mathbf h_1^\top B\,\mathbf h_2`}</M>:
      </p>
      <DMath>{String.raw`\mathbf h_1^\top B\,\mathbf h_2 = 0, \qquad \mathbf h_1^\top B\,\mathbf h_1 = \mathbf h_2^\top B\,\mathbf h_2`}</DMath>
      <p>
        A homography has 8 free numbers and the pose uses 6 of them (3 rotation, 3 translation), so only 2 are left to constrain <M>{String.raw`K`}</M>. That is why every view adds exactly two equations. <M>{String.raw`B`}</M> is symmetric with 6 unknowns, so three views give 6 equations and solve it in closed form up to scale. Stack the equations into a matrix <M>{String.raw`V`}</M> with <M>{String.raw`V\mathbf b = 0`}</M>, where <M>{String.raw`\mathbf b`}</M> lists the 6 entries of <M>{String.raw`B`}</M>. Noise means no <M>{String.raw`\mathbf b`}</M> makes this exactly zero, so you take the unit vector that <M>{String.raw`V`}</M> shrinks the most: the right singular vector of the smallest singular value (the <a href={laHref('/course/12a-svd')}>SVD</a> lesson explains why). A Cholesky factorization of <M>{String.raw`B`}</M> then yields <M>{String.raw`K`}</M>.
      </p>
      <p>
        This closed form assumes no distortion, so it is only a starting point. A nonlinear least-squares refinement then adjusts <M>{String.raw`K`}</M>, the distortion coefficients and every view's pose together to minimize the <Term id="reprojection-error">reprojection error</Term>, the sum over all corners of the squared distance between the detected corner and the projected model point. Distortion enters here: the projection of each corner now includes equation (7), and the optimizer moves <M>{String.raw`k_1, k_2, \dots`}</M> (starting from zero) until the bent grid of projected corners lines up with the detected ones. Corners near the frame edge pin down these coefficients, because that is where <M>{String.raw`r`}</M> is large.
      </p>
      <h4>Targets and how many views</h4>
      <p>
        A <strong>checkerboard</strong> is easy to print, and its inner corners are detected to a fraction of a pixel, but the whole board must be visible. A <strong>ChArUco</strong> board (a checkerboard with ArUco markers in the white squares) identifies each corner by ID, so it works with the board partly out of frame or occluded, and it gets rid of the symmetry ambiguity of a plain checkerboard. Both give planar corners. For a good result take 15 to 30 views, tilt the board up to about 30 to 45 degrees in different directions (views that are all fronto-parallel make focal length and distance indistinguishable), fill the frame at different distances, and put corners in every region of the image, especially the corners of the frame where distortion is strongest.
      </p>
      <p>
        The code below simulates this exactly. It creates 14 views of a 10 × 7 checkerboard with a <em>known</em> <M>{String.raw`K`}</M> and distortion, uses <code>cv2.projectPoints</code> as the camera, adds 0.3 px of noise to each corner, and asks <code>cv2.calibrateCamera</code> to recover the parameters.
      </p>
      <Code lang="python" file="calibrate_synthetic.py">{String.raw`
import json
import numpy as np
import cv2

rng = np.random.default_rng(0)
W, H = 1280, 960
K_true = np.array([[900., 0, 645], [0, 905., 478], [0, 0, 1]])
dist_true = np.array([-0.28, 0.09, 0.0008, -0.0006, 0.0])

# A 10x7 inner-corner checkerboard with 40 mm squares: object points on Z_w = 0, in meters
cols, rows, sq = 10, 7, 0.04
obj = np.zeros((rows * cols, 3), np.float32)
obj[:, :2] = np.mgrid[0:cols, 0:rows].T.reshape(-1, 2) * sq

obj_pts, img_pts = [], []
while len(obj_pts) < 14:
    rvec = rng.uniform(-0.5, 0.5, 3) * [1, 1, 0.6]                       # tilted views, up to ~30 degrees
    tvec = np.array([-0.18, -0.12, 0.0]) + rng.uniform(-0.2, 0.2, 3) * [1, 1, 0] + [0, 0, rng.uniform(0.7, 1.2)]
    p, _ = cv2.projectPoints(obj, rvec, tvec, K_true, dist_true)         # the "camera": K, [R|t], distortion
    p = p.reshape(-1, 2) + rng.normal(0, 0.3, (len(obj), 2))             # 0.3 px detector noise
    if p[:, 0].min() < 5 or p[:, 1].min() < 5 or p[:, 0].max() > W - 5 or p[:, 1].max() > H - 5:
        continue                                                         # the board must be fully visible
    obj_pts.append(obj)
    img_pts.append(p.astype(np.float32).reshape(-1, 1, 2))

rms, K, dist, rvecs, tvecs = cv2.calibrateCamera(obj_pts, img_pts, (W, H), None, None, flags=cv2.CALIB_FIX_K3)
print(f"views: {len(obj_pts)}   RMS reprojection error: {rms:.3f} px   (noise sigma was 0.3 per axis)")
print("K recovered:\n", K.round(1))
print("K true:\n", K_true)
print("dist recovered (k1 k2 p1 p2 k3):", dist.ravel().round(4))
print("dist true     (k1 k2 p1 p2 k3):", dist_true)

# k1 and k2 trade off against each other, so compare the radial curve they produce, in pixels at the image corner
def radial(k, r):
    return 1 + k[0] * r**2 + k[1] * r**4
for r in (0.4, 0.7, 0.89):                                         # 0.89 = normalized distance of the image corner
    shift = 900 * r * abs(radial(dist.ravel(), r) - radial(dist_true, r))
    print(f"r = {r}: radial factor true {radial(dist_true, r):.4f}, recovered {radial(dist.ravel(), r):.4f}, difference ~ {shift:.2f} px")

# Per-view reprojection error
for i in range(3):
    proj, _ = cv2.projectPoints(obj_pts[i], rvecs[i], tvecs[i], K, dist)
    e = np.linalg.norm(proj.reshape(-1, 2) - img_pts[i].reshape(-1, 2), axis=1)
    print(f"view {i}: mean {e.mean():.3f} px, max {e.max():.3f} px")

# Camera center of view 0 in the board frame: C = -R^T t  (t is NOT the camera position)
R0, _ = cv2.Rodrigues(rvecs[0])
print("camera center in board coordinates (m):", (-R0.T @ tvecs[0]).ravel().round(3))

# Store K with the mode it belongs to, undistort a point set with the stored values
with open("camera_1280x960.json", "w") as f:
    json.dump({"image_size": [W, H], "K": K.tolist(), "dist": dist.ravel().tolist(), "rms_px": rms}, f)
newK, roi = cv2.getOptimalNewCameraMatrix(K, dist, (W, H), alpha=0)
print("alpha=0 new K fx:", round(float(newK[0, 0]), 1), " valid ROI:", roi)
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step><code>obj</code> holds the board's corners on the plane <M>{String.raw`Z_w = 0`}</M> in meters (40 mm squares). Every view re-uses it, which is why the target must be planar and rigid.</Walk.Step>
        <Walk.Step>Each view draws a random pose, projects the corners with the true <code>K_true</code> and <code>dist_true</code>, and adds Gaussian noise. Views where the board leaves the frame are skipped.</Walk.Step>
        <Walk.Step><code>cv2.calibrateCamera</code> returns the RMS reprojection error, <code>K</code>, the distortion vector, and per-view <code>rvecs</code> and <code>tvecs</code>. <code>CALIB_FIX_K3</code> holds <M>{String.raw`k_3`}</M> at zero, which is the right default for ordinary lenses: with a free <M>{String.raw`k_3`}</M> and a board that does not reach the frame corners, the fit can use it to explain noise.</Walk.Step>
        <Walk.Step>The radial-curve check at the end compares the <em>distortion function</em> instead of the individual coefficients. <M>{String.raw`k_1`}</M> and <M>{String.raw`k_2`}</M> trade off against each other, so judge them by the pixels they produce.</Walk.Step>
        <Walk.Step>Saving <code>K</code> and <code>dist</code> together with the image size to JSON stores the calibration with the camera mode it belongs to. <code>cv2.getOptimalNewCameraMatrix(..., alpha=0)</code> then gives the <M>{String.raw`K`}</M> of the undistorted image, with no black borders.</Walk.Step>
      </Walk>
      <p>
        The output reports about 0.41 px RMS, <M>{String.raw`f_x = 900.6`}</M> against the true 900, <M>{String.raw`f_y = 905.4`}</M> against 905, and <M>{String.raw`(c_x, c_y) = (648.6, 476.5)`}</M> against <M>{String.raw`(645, 478)`}</M>. Also <M>{String.raw`k_1 = -0.276`}</M> against -0.28. The distortion curve differs from the truth by 0.1 px at <M>{String.raw`r = 0.4`}</M> and 4 px at the corner (<M>{String.raw`r = 0.89`}</M>), where the board has the least coverage. The principal point is the weakest parameter and moves by a few pixels. Note that the RMS of 0.41 px is what you expect from noise of 0.3 px <em>per axis</em>: the RMS is over 2D distances, which is <M>{String.raw`0.3\sqrt{2} = 0.42`}</M>.
      </p>
      <p>
        The second snippet uses the current <code>cv2.aruco</code> API of OpenCV 4.7 and later (<code>CharucoBoard</code> and <code>CharucoDetector</code>). It renders a ChArUco board image, warps it with a homography to look like a camera view (the same homography idea as above), detects the corners and calibrates from them.
      </p>
      <Code lang="python" file="charuco_calibrate.py">{String.raw`
import numpy as np
import cv2

# OpenCV >= 4.7 aruco API: CharucoBoard + CharucoDetector
aruco = cv2.aruco
dictionary = aruco.getPredefinedDictionary(aruco.DICT_5X5_100)
board = aruco.CharucoBoard((7, 5), 0.040, 0.030, dictionary)            # 7x5 squares, 40 mm squares, 30 mm markers
board_img = board.generateImage((700, 500), marginSize=0, borderBits=1)  # 100 px per square

rng = np.random.default_rng(3)
W, H = 1280, 960
K_true = np.array([[1000., 0, 640], [0, 1000., 480], [0, 0, 1]])
dist_true = np.zeros(5)
detector = aruco.CharucoDetector(board)

all_obj, all_img = [], []
corners3d = board.getChessboardCorners()                                   # (24, 3) in meters, Z_w = 0
sz = np.array([0.28, 0.20, 0])                                             # board size in meters (7 x 5 squares)
quad_src = np.float32([[0, 0], [700, 0], [700, 500], [0, 500]])
quad_obj = np.array([[0, 0, 0], [sz[0], 0, 0], [sz[0], sz[1], 0], [0, sz[1], 0]], np.float32)

for i in range(10):
    rvec = rng.uniform(-0.45, 0.45, 3) * [1, 1, 0.5]
    tvec = np.array([-0.14, -0.10, 0.0]) + [0, 0, rng.uniform(0.55, 0.8)] + rng.uniform(-0.04, 0.04, 3) * [1, 1, 0]
    quad_px, _ = cv2.projectPoints(quad_obj, rvec, tvec, K_true, dist_true)
    Hm = cv2.getPerspectiveTransform(quad_src, quad_px.reshape(4, 2).astype(np.float32))
    view = cv2.warpPerspective(board_img, Hm, (W, H), borderValue=255)     # render the board as the camera sees it
    ch_corners, ch_ids, _, _ = detector.detectBoard(view)
    if ch_ids is None or len(ch_ids) < 8:
        continue
    obj_i, img_i = board.matchImagePoints(ch_corners, ch_ids)
    all_obj.append(obj_i)
    all_img.append(img_i)

print("views with enough ChArUco corners:", len(all_img), " corners in view 0:", len(all_img[0]))
rms, K, dist, rvecs, tvecs = cv2.calibrateCamera(all_obj, all_img, (W, H), None, None)
print(f"RMS reprojection error: {rms:.3f} px")
print("fx, fy, cx, cy recovered:", K[0, 0].round(1), K[1, 1].round(1), K[0, 2].round(1), K[1, 2].round(1), "  true: 1000 1000 640 480")
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step><code>CharucoBoard((7, 5), 0.040, 0.030, dictionary)</code> is 7 × 5 squares of 40 mm with 30 mm markers. <code>generateImage</code> renders it to pixels, with 100 px per square.</Walk.Step>
        <Walk.Step>Instead of a real photo, each view warps the board image with <code>cv2.getPerspectiveTransform</code> from the board's four corners to their projected pixels. That is a faithful stand-in for the camera and keeps the example self-contained.</Walk.Step>
        <Walk.Step><code>detector.detectBoard</code> returns the ChArUco corners with their IDs. <code>board.matchImagePoints</code> pairs them with the 3D board corners, which is the <code>(obj, img)</code> format <code>calibrateCamera</code> expects.</Walk.Step>
        <Walk.Step>The recovered focal length is within 0.5 px of 1000. The principal point is off by a few pixels: the board has only 24 inner corners and 10 views, so <M>{String.raw`c_y`}</M> is the weakest parameter. More views, more corners and sharper detection would shrink that.</Walk.Step>
      </Walk>
      <h4>Judging the result</h4>
      <p>
        <strong>Reprojection error</strong> is the RMS in pixels between detected corners and the model's projections, and it is the quality check. Well-done calibrations with sharp corners usually land below half a pixel. A low number alone can mislead: with few views, the optimizer has more freedom than data and can fit the noise, so the RMS drops while the <Term id="intrinsics">intrinsics</Term> drift. Look at the per-view errors for an outlier view, compare the focal length across two independent sets of views, and keep one set of views out of the fit to test on.
      </p>
      <Note kind="warn" label="Pitfalls">
        <ul>
          <li><strong>Autofocus and zoom change <M>{String.raw`K`}</M> between shots.</strong> Lock focus and zoom for the whole session, and calibrate at the setting you ship. Phones with autofocus change <M>{String.raw`f`}</M> slightly with the focus distance.</li>
          <li><strong><Term id="rolling-shutter">Rolling shutter</Term></strong> skews the board if it moves while the rows are read. Hold the board still, or use a <Term id="global-shutter">global shutter</Term>.</li>
          <li><strong>Coverage of the corners.</strong> Distortion is largest where it is least observed. Put the board in every part of the frame.</li>
          <li><strong>Store <M>{String.raw`K`}</M> with its camera mode.</strong> A calibration belongs to one resolution, crop and focus setting. Keep the image size beside it, and rescale with <Link to="/course/01-1-the-camera-model#intrinsics-k">the table in lesson 01.1</Link> when you change the resolution.</li>
        </ul>
      </Note>
      <GoesWrong
        title="Calibration views that are all nearly fronto-parallel"
        symptom={<>The RMS looks fine (0.42 px in every run below) but <M>{String.raw`f_x`}</M> is nonsense. In a simulation with true <M>{String.raw`f_x = 900`}</M> and 14 boards held exactly parallel to the sensor at different distances, five runs returned 348, 535, 557, 1170 and 5788. With tilts of up to about 3 degrees the spread over 20 runs was still 109 px, and with tilts up to about 30 degrees it was 2 px.</>}
        cause={<>Parallel boards at different distances differ only by a turn about the board's normal and a shift along it, so their homographies give the same two constraints on <M>{String.raw`K`}</M> as the first view (Zhang's Section 4 proves it). The data cannot tell a longer focal length from a larger distance.</>}
        fix={<>Tilt the board 30 to 45 degrees about different axes in different views, as in the list above. Check that <M>{String.raw`f_x`}</M> from two disjoint halves of your views agrees before you trust the result.</>}
      />
      <ReadingPaper
        paper="A Flexible New Technique for Camera Calibration (Zhang, 2000; technical report MSR-TR-98-71)"
        href="https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/tr98-71.pdf"
        read={[
          <Fragment key="r1">Sections 2.2 and 2.3: the homography of a plane at <M>{String.raw`Z = 0`}</M> (equation 2) and the two constraints (equations 3 and 4). This is the whole idea in one page.</Fragment>,
          <Fragment key="r2">Sections 3.1 to 3.3: the closed-form solution (equations 5 to 9), the maximum likelihood refinement (equation 10) and the radial distortion step (equations 11 to 14).</Fragment>,
          <Fragment key="r3">Section 4 (degenerate configurations) and Figure 3, which show why the views must be tilted.</Fragment>,
        ]}
        skip={[
          <Fragment key="s1">Section 2.4 (geometric interpretation with the absolute conic) and Section 5.3 (sensitivity to an imprecise pattern), until you need the projective geometry or have a bent board.</Fragment>,
          <Fragment key="s2">Appendix A (estimating the homography) and Appendix C (the nearest rotation matrix). Read Appendix B when you want the explicit formulas for <M>{String.raw`K`}</M> from <M>{String.raw`B`}</M>.</Fragment>,
        ]}
        notation={[
          [<M key="a">A</M>, <M key="a2">K</M>, 'the intrinsic matrix'],
          [<M key="b">{String.raw`\alpha, \beta`}</M>, <M key="b2">{String.raw`f_x, f_y`}</M>, 'focal lengths in pixels along u and v'],
          [<M key="c">{String.raw`\gamma`}</M>, <M key="c2">s</M>, 'skew, near zero for real cameras'],
          [<M key="d">{String.raw`(u_0, v_0)`}</M>, <M key="d2">{String.raw`(c_x, c_y)`}</M>, 'the principal point in pixels'],
          [<M key="e">{String.raw`A^{-\top} A^{-1}`}</M>, <M key="e2">{String.raw`B = K^{-\top} K^{-1}`}</M>, 'symmetric matrix whose 6 entries the views solve for; the paper stacks them into the vector b'],
          [<M key="f">{String.raw`k_1, k_2`}</M>, <M key="f2">{String.raw`k_1, k_2`}</M>, 'radial distortion on normalized coordinates (the paper has no p1, p2, k3)'],
        ]}
        keyFigure={
          <p>
            Equations 3 and 4 in Section 2.3. Read <M>{String.raw`\mathbf h_1^\top A^{-\top} A^{-1} \mathbf h_2 = 0`}</M> as "the vectors <M>{String.raw`A^{-1}\mathbf h_1`}</M> and <M>{String.raw`A^{-1}\mathbf h_2`}</M> are perpendicular", which is <M>{String.raw`\mathbf r_1 \perp \mathbf r_2`}</M> in disguise. Then look at Figure 3 for what happens when the planes are close to parallel.
          </p>
        }
        claims={[
          ['The method is accurate under realistic noise.', 'Section 5.1 and Figure 1, three simulated views: at noise sigma = 0.5 px the errors in alpha and beta are under 0.3 percent and the errors in u0 and v0 are around 1 pixel.'],
          ['It is stable on a real camera and improves with more images.', 'Table 1 (a 640 × 480 camera, 8 × 8 squares): alpha is 830.47 with 2 images (sigma 4.74) and 832.50 with 5 images (sigma 1.41); the final RMS for 5 images is 0.335 px. Table 2 repeats the fit on every set of 4 of the 5 images and alpha varies by only 2.90 (sample deviation).'],
          ['Tilt matters.', 'Figure 3: with 3 views, the error is smallest for angles around 45 degrees, and at 5 degrees 40 percent of the trials failed because the planes were almost parallel.'],
        ]}
      />

      <H3>Sensors, color and exposure</H3>
      <p>
        So far a pixel was a clean sample of a ray. Real pixels have a color pipeline and an exposure, and they produce several of the failures you will meet in data.
      </p>
      <h4>Bayer mosaic and demosaicing</h4>
      <p>
        Most sensors put a color filter over each photosite in a <Term id="bayer-mosaic">Bayer</Term> pattern (RGGB): half the sites are green, a quarter red, a quarter blue. A pixel therefore measures <em>one</em> of three values, and the other two are interpolated from neighbors, as the highlighted 3×3 window in the figure shows. Demosaicing is a guess, and it fails at sharp edges and fine repeated patterns, where it produces color fringes and moiré. Raw files keep the unprocessed mosaic, which is why raw is the better input for measurement: it is linear in light, and it avoids the demosaicing and tone-mapping choices of the camera's JPEG.
      </p>
      <Fig
        caption={
          <>
            <strong>Bayer mosaic and the sRGB curve.</strong> Left: each site records one color, so a red site needs 4 green neighbors and 4 blue diagonals to fill in the other two channels. Right: stored values are a nonlinear function of light. Half of the stored range, 0.5, is only 21 percent of the light. The strips show equal steps in stored value (top, perceptually even) and equal steps in light (bottom, almost all bright).
          </>
        }
        wide
      >
        <SensorFigure />
      </Fig>
      <h4>Rolling shutter</h4>
      <p>
        Most phone and consumer sensors read out row by row. A row is exposed at a slightly different time than the next, so fast motion skews vertical lines and the picture is not one pose of one camera. If a sensor takes 20 ms to read 3024 rows and an object moves 1000 px/s sideways, the top and bottom rows of the object differ by 20 px. This breaks the single-pose model of everything above, and it is a reason to prefer a <em>global shutter</em> for measurement on moving platforms or conveyor belts.
      </p>
      <h4>Gamma, sRGB and linear light</h4>
      <p>
        Stored pixel values are not proportional to light. The sRGB transfer function compresses highlights and spreads the shadows, because the eye is more sensitive in the dark and 8 bits are scarce:
      </p>
      <DMath>{String.raw`v = \begin{cases} 12.92\,c & c \le 0.0031308 \\ 1.055\,c^{1/2.4} - 0.055 & \text{otherwise} \end{cases}`}</DMath>
      <p>
        where <M>{String.raw`c`}</M> is <Term id="linear-light">linear light</Term> in [0, 1] and <M>{String.raw`v`}</M> the stored value. Physical operations (blending, blurring, resizing, averaging, and light-based augmentation) are only right in linear light. Average black and white: in stored values you get 0.5, in light you get 0.5, which as a stored value is 0.735. Blurring an edge in stored values leaves it too dark.
      </p>
      <Code lang="python" file="srgb_linear.py">{String.raw`
import numpy as np

def srgb_to_linear(c):
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)

def linear_to_srgb(c):
    return np.where(c <= 0.0031308, 12.92 * c, 1.055 * np.power(c, 1 / 2.4) - 0.055)

black, white = 0.0, 1.0                   # stored sRGB values
naive = (black + white) / 2               # average of the stored numbers
right = linear_to_srgb((srgb_to_linear(black) + srgb_to_linear(white)) / 2)
print(f"mean of stored values: {naive:.3f}   mean in linear light, re-encoded: {float(right):.3f}")
print("stored 0.5 corresponds to linear light:", round(float(srgb_to_linear(0.5)), 3))

# Blur a hard edge both ways: 1D box filter over a black/white step
step = np.r_[np.zeros(8), np.ones(8)]
k = np.ones(5) / 5
bad = np.convolve(step, k, mode="same")
good = linear_to_srgb(np.convolve(srgb_to_linear(step), k, mode="same"))
print("edge pixels, blur on stored values:", bad[6:10].round(3))
print("edge pixels, blur in linear light :", good[6:10].round(3))
`}</Code>
      <p>
        The blurred edge pixels are 0.2 to 0.8 when blurred on stored values and 0.49 to 0.91 when blurred in linear light, a visibly brighter transition. Most training pipelines do not linearize, and that is fine as long as train and test do the same thing. It matters when you measure light (a color, a brightness ratio) or mix real and rendered images. Dynamic range and clipping are the other limit: values at 255 are saturated and carry no information about how bright the scene really was.
      </p>
      <h4>Exposure and color</h4>
      <p>
        Three settings set exposure. <strong>Shutter time</strong> sets motion blur: an object at 600 px/s on a 1/60 s exposure smears over 10 px, and at 1/1000 s over 0.6 px. <strong>Aperture</strong> sets depth of field and light. <strong>ISO</strong> amplifies the signal after capture, so higher ISO is brighter but noisier. Short shutter plus high ISO is the standard trade for fast scenes, and it changes what the model sees: a detector trained on clean daylight images may fail on the noisy, high-gain images from the same camera at night. <strong><Term id="white-balance">White balance</Term></strong> rescales the channels so a neutral surface looks neutral under the scene's light. It differs between cameras and modes, which is why color models shift between phones and why color-critical tasks (ripeness, food) often include a reference card in the frame.
      </p>

      <H3>Back-projection: from pixel to ray</H3>
      <p>
        Now run the chain backwards. For a pixel <M>{String.raw`(u, v)`}</M> (after undistorting), the ray direction in camera coordinates is
      </p>
      <DMath label="(8)">{String.raw`\mathbf{d} = K^{-1} \begin{bmatrix} u \\ v \\ 1 \end{bmatrix} = \begin{bmatrix} (u - c_x)/f_x \\ (v - c_y)/f_y \\ 1 \end{bmatrix}`}</DMath>
      <p>
        and every point <M>{String.raw`\lambda \mathbf d`}</M> with <M>{String.raw`\lambda > 0`}</M> projects to that same pixel. Because <M>{String.raw`\mathbf d`}</M> has third component 1, the scale <M>{String.raw`\lambda`}</M> <em>is</em> the depth <M>{String.raw`Z`}</M>. A pixel plus a metric depth gives a 3D point:
      </p>
      <DMath label="(9)">{String.raw`X_c = Z\,K^{-1}(u, v, 1)^\top, \qquad X = \frac{(u - c_x)\,Z}{f_x},\quad Y = \frac{(v - c_y)\,Z}{f_y}`}</DMath>
      <Fig
        caption={
          <>
            <strong>A pixel is a ray.</strong> Every point <M>{String.raw`\lambda \mathbf d`}</M> on the magenta ray lands on the same pixel <M>{String.raw`(u, v)`}</M>, including the two outlined points, drawn at 0.7 and 1.5 times the distance of the plane hit. One extra piece of information selects one point: the depth <M>{String.raw`Z`}</M>, or the intersection with a plane whose position you know.
          </>
        }
      >
        <RayFigure />
      </Fig>
      <p>
        Equation (9) is the step behind food portion estimation: a depth network gives <M>{String.raw`Z`}</M> for every pixel, and this turns each into a 3D point (see <Link to="/deep/food">the food case study</Link> and <Link to="/course/08-1-depth-and-point-clouds">lesson 08.1</Link>). A pixel plus a <em>known plane</em> also gives a 3D point, by ray-plane intersection. For a plane <M>{String.raw`\mathbf n^\top X + c = 0`}</M>, the point on the ray <M>{String.raw`X = \lambda \mathbf d`}</M> satisfies <M>{String.raw`\lambda = -c / (\mathbf n^\top \mathbf d)`}</M>. This is the step behind shelf rectification and table-plane volume.
      </p>
      <Code lang="python" file="depth_to_points.py">{String.raw`
import numpy as np

H, W = 480, 640
fx = fy = 525.0
cx, cy = 319.5, 239.5
K = np.array([[fx, 0, cx], [0, fy, cy], [0, 0, 1]])

# A synthetic metric depth map: a tilted floor plus a box about 0.34 m wide standing at Z = 1.2 m
v, u = np.mgrid[0:H, 0:W].astype(np.float64)                  # v = row, u = column (img[v, u])
depth = 1.0 + 0.002 * v                                       # meters, Z along the optical axis
mask = (u > 260) & (u < 410) & (v > 180) & (v < 330)
depth[mask] = 1.2

# Vectorized back-projection: X = (u - cx) Z / fx,  Y = (v - cy) Z / fy,  Z
Z = depth
X = (u - cx) * Z / fx
Y = (v - cy) * Z / fy
pts = np.stack([X, Y, Z], axis=-1)                            # (H, W, 3) camera-frame points

box = pts[mask]                                               # (N, 3)
lo, hi = box.min(0), box.max(0)
print("masked pixels:", int(mask.sum()))
print("bbox min (m):", lo.round(3), " max (m):", hi.round(3), " size (m):", (hi - lo).round(3))

# The same thing with K^-1 for one pixel, as a check
p = np.array([335.0, 255.0, 1.0])
print("K^-1 (u,v,1) * Z:", (np.linalg.inv(K) @ p * depth[255, 335]).round(4), " grid:", pts[255, 335].round(4))

# Round trip: project back and compare with the pixel grid
uu = fx * pts[..., 0] / pts[..., 2] + cx
vv = fy * pts[..., 1] / pts[..., 2] + cy
print("round-trip max error (px):", float(max(np.abs(uu - u).max(), np.abs(vv - v).max())))

# Ray-plane intersection: floor plane n.X + d = 0 with n pointing up (y is down, so n = (0, -1, 0)), camera 1.5 m above it
n, d = np.array([0.0, -1.0, 0.0]), 1.5
ray = np.linalg.inv(K) @ np.array([320.0, 400.0, 1.0])        # direction, z component = 1
lam = -d / (n @ ray)
print("floor hit for pixel (320, 400): X =", (lam * ray).round(3), " (Z =", round(float(lam), 3), "m)")

# Error propagation: dZ = 2 cm at Z = 0.50 m, df/f = 1 percent, pixel offset 100 px from the center
Zm, du = 0.50, 100.0
Xm = du * Zm / fx
print(f"X = {Xm:.4f} m;  dX/X from dZ: {0.02 / Zm:.1%};  from df: 1.0%;  dX = {Xm * (0.02 / Zm + 0.01) * 100:.2f} cm worst case")
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step><code>np.mgrid[0:H, 0:W]</code> builds the pixel grid with <code>v</code> as the row index and <code>u</code> as the column, matching <code>img[v, u]</code>. The depth map is metric <M>{String.raw`Z`}</M> along the optical axis, as the conventions require.</Walk.Step>
        <Walk.Step>The three lines for <code>X</code>, <code>Y</code>, <code>Z</code> are equation (9), applied to all 307,200 pixels at once with no loop. <code>pts[mask]</code> then selects the 22,201 pixels of the box.</Walk.Step>
        <Walk.Step>The box measures 0.34 m wide: 149 px at depth 1.2 m with <M>{String.raw`f_x = 525`}</M> is <M>{String.raw`149 \cdot 1.2 / 525 = 0.34`}</M> m. The bounding box is the quantity you would use for sizes.</Walk.Step>
        <Walk.Step>The ray-plane example puts a floor 1.5 m below the camera. Pixel (320, 400) hits it 4.9 m ahead, so <M>{String.raw`Z = 4.907`}</M> and <M>{String.raw`Y = 1.5`}</M>.</Walk.Step>
        <Walk.Step>The last lines apply the error rule below to the 0.50 m example from the questions.</Walk.Step>
      </Walk>
      <h4>Scale ambiguity and error propagation</h4>
      <p>
        From one image, size and distance trade off: a coin at 0.3 m and a plate at 0.6 m can have the same pixel size. A metric answer needs one extra source: a depth map, a reference object of known size, or a plane at known distance. Given <M>{String.raw`Z`}</M>, errors in the inputs propagate to <M>{String.raw`X = (u - c_x) Z / f_x`}</M> roughly as
      </p>
      <DMath>{String.raw`\frac{\Delta X}{X} \approx \frac{\Delta Z}{Z} + \frac{\Delta f_x}{f_x}`}</DMath>
      <p>
        Relative depth error and relative focal error add. A 2 cm error at 0.50 m is 4 percent, and a 1 percent focal error adds one more percent. For a pixel 100 px off-center with <M>{String.raw`f_x = 525`}</M>, <M>{String.raw`X = 9.5`}</M> cm, so the total uncertainty is about 0.48 cm. Volumes cube the length scale, so a 5 percent error in each length becomes about 15 percent in volume. That is the main reason the food case study spends so much effort on scale.
      </p>
      <p>
        <strong>Moving a point between frames.</strong> <Term id="back-projection">Back-project</Term> in frame 1, move it with the pose, and project into frame 2: <M>{String.raw`X_2 = R X_1 + \mathbf t`}</M> and <M>{String.raw`\mathbf x_2 \simeq K_2 X_2`}</M>, with <M>{String.raw`X_1 = Z_1 K_1^{-1}\mathbf x_1`}</M>. This composition reappears in <Link to="/course/03-1-two-view-geometry">lesson 03.1</Link>, where the unknown depth <M>{String.raw`Z_1`}</M> becomes the line that defines the epipolar constraint.
      </p>


      <Note kind="key" label="In practice">
        <ul>
          <li>For metric answers from one image, budget the error: relative depth error plus relative focal error, and a cube of it for volumes.</li>
          <li>Calibrate with tilted boards at the shipping focus and zoom, check the per-view error, and compare <M>{String.raw`f_x`}</M> from two disjoint halves of your views before trusting the result.</li>
          <li>Measure light only in linear light or raw. For training, any consistent pipeline works, as long as train and test do the same thing.</li>
          <li>When a pixel must become a 3D point, decide where the missing scale comes from first: a depth map, a known plane or a reference object.</li>
        </ul>
      </Note>

      <TryIt>
        <li>In <code>calibrate_synthetic.py</code>, change the number of views from 14 to 4 and remove <code>CALIB_FIX_K3</code>. Compare the RMS with the error in <M>{String.raw`f_x`}</M> and <M>{String.raw`c_y`}</M>: does a low RMS mean a correct <M>{String.raw`K`}</M>?</li>
        <li>In <code>depth_to_points.py</code>, move the floor camera height from 1.5 m to 1.0 m and predict where pixel (320, 400) now hits the floor before you run it. Then change <code>fx</code> by 1 percent and compare the shift in <code>X</code> with the error rule above.</li>
      </TryIt>
      <FurtherReading
        items={[
          { title: 'Zhang, A Flexible New Technique for Camera Calibration (MSR-TR-98-71)', href: 'https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/tr98-71.pdf', why: 'the method behind cv2.calibrateCamera, with the degenerate cases and real-data tables.' },
          { title: 'OpenCV tutorial: Camera Calibration', href: 'https://docs.opencv.org/4.x/dc/dbb/tutorial_py_calibration.html', why: 'the standard checkerboard workflow with undistortion and the reprojection error check, in short code.' },
        ]}
      />

      <Checks>
        <Check q="A pixel has depth 0.50 m and an uncertainty of 2 cm. How does that propagate to its X coordinate, and what extra error does a 1 percent focal length error add?">
          <p>
            <M>{String.raw`X = (u - c_x) Z / f_x`}</M> is proportional to <M>{String.raw`Z`}</M>, so a relative depth error of <M>{String.raw`0.02 / 0.50 = 4\%`}</M> becomes a 4 percent error in <M>{String.raw`X`}</M>. A 1 percent focal length error adds 1 percent in the other direction of proportionality (<M>{String.raw`X \propto 1 / f_x`}</M>), for a worst case of 5 percent. For a pixel 100 px from the center with <M>{String.raw`f_x = 525`}</M>, <M>{String.raw`X = 100 \cdot 0.5 / 525 = 9.5`}</M> cm, so the depth term contributes 0.38 cm and the focal term 0.10 cm, about 0.48 cm in total. Note that <M>{String.raw`X`}</M> is smallest near the principal point and that the same depth error leaves a point on the optical axis (<M>{String.raw`u = c_x`}</M>) at exactly <M>{String.raw`X = 0`}</M>.
          </p>
        </Check>
        <Check q="A calibration reports 0.30 px RMS, but fx is 880 from the first 7 views and 940 from the last 7. What does that tell you, and what do you change?">
          <p>
            The RMS only says the model fits the corners it was given. Two halves of the same data disagreeing by 7 percent says the data does not pin down <M>{String.raw`f_x`}</M>: the optimizer can trade focal length against distance, or against the distortion terms, when the views are too similar. The usual causes are boards that are nearly fronto-parallel, too few views, or no corners near the frame edge. Retake 15 to 30 views with the board tilted 30 to 45 degrees about different axes and in every part of the frame, then check again that two disjoint halves agree. A low RMS alone is never the acceptance test.
          </p>
        </Check>
        <Check q="A pipeline downsizes a photo by averaging 2 × 2 blocks of stored sRGB values, then reads a surface's brightness from the result. Where is the error, and how do you fix it?">
          <p>
            Stored values are a nonlinear function of light, so averaging them is not averaging light. A block that is half black and half white averages to 0.5 stored, which is only 0.21 in linear light, while the true mean light is 0.5, which would be stored as 0.735. The result is too dark exactly at edges and in mixed regions. Fix it by decoding to linear light, averaging, and encoding again, or by working from raw. If the downsized image only feeds a network and train and test do the same thing, the shortcut is harmless, but a brightness or color measurement needs linear light.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
