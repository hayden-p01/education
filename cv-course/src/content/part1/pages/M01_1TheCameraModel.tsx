import { Link } from 'react-router-dom'
import { Check, Checks, Code, Fig, FurtherReading, GoDeeper, GoesWrong, H3, InTheWild, M, Math as DMath, Note, Refresher, Table, Term, TryIt, Walk, useUid } from '../../../components'
import { laHref } from '../../laRoutes'
import { CameraPlayground } from '../widgets/m01CameraPlayground'
import { DistortionGrid } from '../widgets/m01DistortionGrid'

/** Figure 1: the projection chain as boxes. */
function ChainFigure() {
  const uid = useUid()
  const box = (x: number, y: number, title: string, sub: string, cls = 's-box') => (
    <g>
      <rect className={cls} x={x} y={y} width={170} height={58} rx={6} />
      <text className="t t-b mid" x={x + 85} y={y + 24}>{title}</text>
      <text className="t t-s mid" x={x + 85} y={y + 43}>{sub}</text>
    </g>
  )
  const arrow = (x1: number, y1: number, x2: number, y2: number, label: string, lx: number, ly: number) => (
    <g>
      <path className="s-lineacc" d={`M${x1} ${y1} L${x2} ${y2}`} markerEnd={`url(#${uid}a)`} />
      <text className="t t-s t-acc mid" x={lx} y={ly}>{label}</text>
    </g>
  )
  return (
    <svg viewBox="0 0 640 210" role="img" aria-label="The projection chain: a world point goes through rotation and translation to camera coordinates, is divided by Z to normalized coordinates, passes through lens distortion, and K maps it to pixels.">
      <defs>
        <marker id={`${uid}a`} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={7} markerHeight={7} orient="auto">
          <path className="ah-acc" d="M0 0 L10 5 L0 10 z" />
        </marker>
      </defs>
      {box(14, 14, 'world point', 'X_w = (X, Y, Z)')}
      {box(235, 14, 'camera frame', 'X_c = R X_w + t', 's-acc')}
      {box(456, 14, 'normalized', 'x = X_c/Z_c, y = Y_c/Z_c')}
      {arrow(184, 43, 233, 43, '[R | t]', 208, 34)}
      {arrow(405, 43, 454, 43, '÷ Z', 429, 34)}
      {box(456, 138, 'distorted', 'x_d, y_d (k1, k2, p1, p2)')}
      {box(235, 138, 'pixel', '(u, v) = K (x_d, y_d, 1)', 's-heat')}
      <path className="s-lineacc" d="M541 74 L541 136" markerEnd={`url(#${uid}a)`} />
      <text className="t t-s t-acc" x={549} y={110}>lens</text>
      {arrow(454, 167, 405, 167, 'K', 429, 158)}
      <text className="t t-s" x={14} y={170}>3D, meters</text>
      <text className="t t-s" x={14} y={186}>2D, pixels (the last box)</text>
    </svg>
  )
}

/** Figure 2: similar triangles in the pinhole camera. */
function PinholeFigure() {
  const O = 150
  const f = 120
  const Z = 410
  const Y = 90
  const yv = 150 - (Y * f) / Z
  const yr = 150 + (Y * f) / Z
  return (
    <svg viewBox="0 0 640 250" role="img" aria-label="Side view of a pinhole camera. A point at height Y and depth Z projects through the pinhole to height y = f Y / Z on the image plane at distance f. The real image plane behind the pinhole is inverted; the model uses a virtual plane in front.">
      <line className="s-grid s-dash" x1={10} y1={150} x2={620} y2={150} />
      <line className="s-line" x1={O + f} y1={90} x2={O + f} y2={210} />
      <line className="s-line s-dash" x1={O - f} y1={90} x2={O - f} y2={210} />
      <line className="s-lineheat" x1={O - f} y1={yr} x2={O + Z} y2={150 - Y} />
      <line className="s-grid" x1={O + Z} y1={150 - Y} x2={O + Z} y2={150} style={{ stroke: 'var(--muted)' }} />
      <line className="s-lineacc" x1={O + f} y1={yv} x2={O + f} y2={150} />
      <circle className="s-accf" style={{ filter: 'none' }} cx={O} cy={150} r={4} />
      <circle className="s-heatf" style={{ filter: 'none' }} cx={O + Z} cy={150 - Y} r={6} />
      <circle className="s-accf" style={{ filter: 'none' }} cx={O + f} cy={yv} r={4} />
      <circle className="s-heatf" style={{ filter: 'none' }} cx={O - f} cy={yr} r={4} />
      <text className="t t-s" x={O - 8} y={172}>pinhole</text>
      <text className="t t-s mid" x={O + f} y={84}>virtual image plane</text>
      <text className="t t-s" x={4} y={84}>real plane (inverted)</text>
      <text className="t t-heat t-b" x={O + Z + 10} y={150 - Y + 4}>(X, Y, Z)</text>
      <text className="t t-acc t-b" x={O + f + 8} y={(yv + 150) / 2 + 4}>y</text>
      <text className="t t-b" x={O + Z + 8} y={150 - Y / 2}>Y</text>
      <line className="s-line" x1={O} y1={196} x2={O + Z} y2={196} />
      <text className="t t-b mid" x={O + Z / 2} y={212}>Z</text>
      <line className="s-line" x1={O} y1={232} x2={O + f} y2={232} />
      <text className="t t-b mid" x={O + f / 2} y={246}>f</text>
      <text className="t" x={O + 190} y={236}>y / f = Y / Z, so y = f Y / Z</text>
    </svg>
  )
}

export default function M01_1TheCameraModel() {
  return (
    <div className="m01">
      <Refresher>
        <p>
          Lesson 00 fixed the conventions used here: pixels are <M>{String.raw`(u, v)`}</M> with <M>{String.raw`u`}</M> to the right and <M>{String.raw`v`}</M> down, images are indexed <code>img[v, u]</code>, and the camera frame has <M>{String.raw`x`}</M> right, <M>{String.raw`y`}</M> down and <M>{String.raw`z`}</M> forward (see <Link to="/course/00-the-map#conventions-coordinates-tensors-and-units">Conventions</Link>). This lesson also reads a matrix as a function that turns one vector into another. If that feels shaky, the linear algebra course has <a href={laHref('/course/02-matrix-as-function')}>a matrix is a function</a>.
        </p>
      </Refresher>
      <H3>The pinhole model</H3>
      <p>
        How does a 3D point in the world become a pixel, and which numbers does that take? Every camera in this course is described by one chain, and this lesson unpacks each arrow in it. A 3D point in world coordinates is moved into the camera's frame by a rigid transform, divided by its depth, bent by the lens, and finally mapped to pixels by the intrinsic matrix.
      </p>
      <Fig
        caption={
          <>
            <strong>The projection chain.</strong> The first two steps (<M>{String.raw`[R \mid \mathbf{t}]`}</M> and the division by <M>{String.raw`Z`}</M>) are geometry with no free choices. Lens distortion happens in the metric, normalized frame, and <M>{String.raw`K`}</M> is the last step because it describes the sensor: how many pixels per unit of the normalized plane, and where the optical axis hits the grid.
          </>
        }
      >
        <ChainFigure />
      </Fig>
      <DMath>{String.raw`X_w \xrightarrow{\;[R\mid \mathbf t]\;} (X_c, Y_c, Z_c) \xrightarrow{\;\div Z_c\;} (x, y) \xrightarrow{\;\text{distortion}\;} (x_d, y_d) \xrightarrow{\;K\;} (u, v)`}</DMath>
      <p>
        The core is the <Term id="pinhole-camera">pinhole</Term>. Light from a point passes through a single hole and lands on a plane a distance <M>{String.raw`f`}</M> behind it. Similar triangles give the whole story: a point at height <M>{String.raw`Y`}</M> and depth <M>{String.raw`Z`}</M> lands at height <M>{String.raw`y`}</M> on the plane with <M>{String.raw`y / f = Y / Z`}</M>.
      </p>
      <DMath label="(1)">{String.raw`x = f\,\frac{X}{Z}, \qquad y = f\,\frac{Y}{Z}`}</DMath>
      <Fig
        caption={
          <>
            <strong>Similar triangles.</strong> The real image plane sits behind the pinhole, and the image on it is upside down and mirrored. We model an equivalent <em>virtual</em> plane in front of the pinhole at the same distance <M>{String.raw`f`}</M>. It gives the same numbers without the flip, and it is what every formula in this course assumes.
          </>
        }
      >
        <PinholeFigure />
      </Fig>
      <p>
        Equation (1) already explains the main visual effects of perspective. <strong>Far objects shrink</strong>: with <M>{String.raw`f_x = 2912`}</M> px, a 1 m wide object spans 1456 px at <M>{String.raw`Z = 2`}</M> m and 728 px at 4 m. <strong>Parallel lines meet</strong>: lines with direction <M>{String.raw`(a, b, c)`}</M> in camera coordinates converge at the pixel <M>{String.raw`(f_x a / c + c_x,\; f_y b / c + c_y)`}</M>, their <Term id="vanishing-point">vanishing point</Term>, and lines parallel to the optical axis (<M>{String.raw`a = b = 0`}</M>) meet exactly at the <Term id="principal-point">principal point</Term>. <strong>Depth is lost</strong>: dividing by <M>{String.raw`Z`}</M> maps every point on a ray from the pinhole to the same pixel, so one image alone cannot tell you <M>{String.raw`Z`}</M>. <Link to="/course/01-2-calibration-and-back-projection#back-projection-from-pixel-to-ray">Lesson 01.2</Link> returns to that ambiguity.
      </p>
      <Note label="Why the pinhole model holds for a real lens">
        <p>
          A real camera replaces the hole with a lens, which gathers far more light. A thin lens focuses points at one distance exactly onto the sensor and slightly blurs the rest: the blur circle grows with the aperture diameter and with the distance from the focus plane. That blur is depth of field. A small aperture (a large f-number such as f/11) shrinks the blur and approaches the pinhole. For a lens focused at <M>{String.raw`Z`}</M>, rays still pass through one effective center, so geometry is unchanged: <em>in focus, the pinhole model with <M>{String.raw`f`}</M> equal to the lens <Term id="focal-length">focal length</Term> is accurate</em>, and the deviations are the distortions of the next sections. Focusing slightly changes the effective <M>{String.raw`f`}</M>, which is why <Term id="camera-calibration">calibration</Term> (<Link to="/course/01-2-calibration-and-back-projection#calibration-in-practice">lesson 01.2</Link>) is only valid for the focus setting it was done at.
        </p>
      </Note>

      <GoDeeper to="/course/02a-1-fourier-and-aliasing#images-as-signals-and-as-light-field-samples">The advanced page recasts the image as a sampled slice of the light field, which explains what the pinhole model throws away.</GoDeeper>

      <H3>Homogeneous coordinates</H3>
      <p>
        Division by <M>{String.raw`Z`}</M> is not linear, which makes chains of steps awkward. <Term id="homogeneous-coordinates">Homogeneous coordinates</Term> fix that. Append a 1: the pixel <M>{String.raw`(u, v)`}</M> becomes <M>{String.raw`(u, v, 1)`}</M>, and the rule is that <M>{String.raw`(u, v, 1)`}</M> and <M>{String.raw`(w u, w v, w)`}</M> are the <em>same point</em> for any nonzero <M>{String.raw`w`}</M>. Equality up to that scale is written <M>{String.raw`\simeq`}</M>. To get back to pixels, divide by the last coordinate.
      </p>
      <p>
        Why an extra 1? Scale a camera-frame point by any positive number and it slides along its ray through the pinhole, so it lands on the same pixel. A pixel is therefore not one 3D point but a whole ray, and a vector that is only defined up to scale is the right object to describe it. The scale you cannot recover is the depth <M>{String.raw`Z`}</M>, and dividing by the last coordinate is how you throw it away on purpose.
      </p>
      <p>
        The payoff is that both projection and rigid motion become matrix products, so any chain of steps collapses into one matrix. Projection of a camera-frame point is <M>{String.raw`\mathbf{x} \simeq K\,\mathbf{X}_c`}</M>: the third row of the product holds <M>{String.raw`Z`}</M>, and dividing by it is exactly the perspective division.
      </p>
      <p>
        A <strong><Term id="point-at-infinity">point at infinity</Term></strong> has last coordinate 0. It is a direction, not a place: <M>{String.raw`(1, 0, 0)`}</M> is "infinitely far to the right". A <strong>line</strong> <M>{String.raw`au + bv + c = 0`}</M> is the 3-vector <M>{String.raw`(a, b, c)`}</M>, and a point lies on it when their dot product is zero. Two operations then reduce to one cross product each: the line through two points is <M>{String.raw`\mathbf{l} = \mathbf{x}_1 \times \mathbf{x}_2`}</M>, and the intersection of two lines is <M>{String.raw`\mathbf{x} = \mathbf{l}_1 \times \mathbf{l}_2`}</M>. Parallel lines intersect at a point at infinity. The collection of all points at infinity is the <em>line at infinity</em> <M>{String.raw`(0, 0, 1)`}</M>, and the vanishing points of a plane's directions all lie on its image.
      </p>
      <Code lang="python" file="homogeneous.py">{String.raw`
import numpy as np

h = lambda u, v: np.array([u, v, 1.0])
# Line through two points = cross product; intersection of two lines = cross product
l1 = np.cross(h(0, 0), h(4, 4))          # y = x
l2 = np.cross(h(0, 4), h(4, 0))          # y = 4 - x
p = np.cross(l1, l2)
print("intersection:", p[:2] / p[2])

# Two parallel lines meet at a point at infinity (last coordinate 0)
l3 = np.cross(h(0, 1), h(4, 5))          # y = x + 1, parallel to l1
q = np.cross(l1, l3)
print("parallel lines meet at:", q, " (w = 0: a direction, not a point)")

# Rigid motion + projection as ONE matrix product
K = np.array([[500.0, 0, 320], [0, 500.0, 240], [0, 0, 1]])
c, s = np.cos(0.2), np.sin(0.2)
R = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
t = np.array([[0.1], [0.0], [0.5]])
P = K @ np.hstack([R, t])                # 3x4
Xw = np.array([0.3, -0.2, 3.0, 1.0])
x = P @ Xw
print("P X =", x.round(2), "-> pixel", (x[:2] / x[2]).round(2), "(divide by the last coordinate once, at the end)")
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>The two diagonals of a square are lines <M>{String.raw`y = x`}</M> and <M>{String.raw`y = 4 - x`}</M>. Each is one cross product of two homogeneous points, and their intersection is another cross product. Dividing by the last entry gives <code>(2, 2)</code>, the center.</Walk.Step>
        <Walk.Step>Lines <code>l1</code> and <code>l3</code> are parallel. Their cross product has last entry 0, so there is no finite intersection: the result <code>(-16, -16, 0)</code> is the direction <M>{String.raw`(1, 1)`}</M> up to scale.</Walk.Step>
        <Walk.Step><code>P = K @ [R | t]</code> is a single 3×4 matrix. Multiplying it with a homogeneous 4-vector gives <code>(1577, 711, 3.38)</code>, and the last entry is the depth <M>{String.raw`Z_c`}</M>. We divide once, at the end, to get the pixel <code>(466.4, 210.4)</code>.</Walk.Step>
      </Walk>
      <Note kind="warn" label="The numeric habit">
        <p>Divide by the last coordinate once, at the end, and check that it is not near zero. Dividing after every step is a common source of bugs. A last coordinate of zero means a point at infinity, and a negative one means the point is behind the camera.</p>
      </Note>

      <H3>Intrinsics K</H3>
      <p>
        The <Term id="intrinsics">intrinsic matrix</Term> collects the sensor-side numbers of the projection:
      </p>
      <DMath label="(2)">{String.raw`K = \begin{bmatrix} f_x & s & c_x \\ 0 & f_y & c_y \\ 0 & 0 & 1 \end{bmatrix}, \qquad u = f_x\frac{X}{Z} + c_x,\quad v = f_y\frac{Y}{Z} + c_y`}</DMath>
      <p>
        The focal lengths <M>{String.raw`f_x, f_y`}</M> are in <em>pixels</em>. The principal point <M>{String.raw`(c_x, c_y)`}</M> is where the optical axis meets the image, usually close to the center, and the skew <M>{String.raw`s`}</M> is 0 for every real camera in this course. With square pixels, <M>{String.raw`f_x = f_y`}</M>.
      </p>
      <h4>From millimeters to pixels</h4>
      <p>
        A lens datasheet gives a focal length in millimeters. A pixel focal length divides it by the pixel pitch: <M>{String.raw`f_x = f_{\text{mm}} \cdot W_{\text{px}} / w_{\text{sensor}}`}</M>, where <M>{String.raw`w_{\text{sensor}}`}</M> is the sensor width in mm. For example, a lens with <M>{String.raw`f = 5.2`}</M> mm on a sensor 7.0 mm wide that records 4032 columns has a pixel pitch of 7.0 / 4032 = 1.74 µm and <M>{String.raw`f_x = 5.2 \cdot 4032 / 7.0 \approx 2995`}</M> px.
      </p>
      <p>
        Phones and cameras rarely publish the sensor width. What they do publish, and write into the EXIF tag <code>FocalLengthIn35mmFilm</code>, is the <strong><Term id="equivalent-focal-length">35 mm-equivalent focal length</Term></strong>: the focal length a full-frame camera (36 × 24 mm, diagonal 43.27 mm) would need to see the same <Term id="field-of-view">field of view</Term>. It exists because it puts every camera on one scale, so "26 mm" means the same wide angle on any phone. By convention the equivalence matches the <em>diagonal</em> field of view. To get pixels, scale to the image's own aspect ratio <M>{String.raw`a : b`}</M>: the frame with diagonal 43.27 mm and that aspect has width <M>{String.raw`w_{\text{eq}} = 43.27\, a / \sqrt{a^2 + b^2}`}</M>, and
      </p>
      <DMath label="(3)">{String.raw`f_x \;=\; W_{\text{px}}\;\frac{f_{\text{eq}}}{w_{\text{eq}}}, \qquad w_{\text{eq}} = 36\ \text{mm for 3:2},\quad 34.6\ \text{mm for 4:3},\quad 37.7\ \text{mm for 16:9}`}</DMath>
      <p>
        A quick estimate uses 36 mm for every aspect. For a 4032 × 3024 phone photo with a 26 mm-equivalent lens that gives <M>{String.raw`f_x \approx 4032 \cdot 26 / 36 = 2912`}</M> px. Because the photo is 4:3, the diagonal rule is a little more accurate: <M>{String.raw`4032 \cdot 26 / 34.6 \approx 3029`}</M> px, 4 percent larger. Take either as a first guess and refine it by calibration.
      </p>
      <h4>A worked projection</h4>
      <p>
        Use the quick value <M>{String.raw`f_x = f_y = 2912`}</M> px, with the principal point at the image center <M>{String.raw`(c_x, c_y) = (2016, 1512)`}</M>. Project a point 0.2 m to the right, 0.1 m up (so <M>{String.raw`Y = -0.1`}</M>, because <M>{String.raw`y`}</M> points down) and 2.0 m in front of the camera, <M>{String.raw`(0.2, -0.1, 2.0)`}</M> in camera coordinates:
      </p>
      <DMath>{String.raw`u = 2912 \cdot \frac{0.2}{2.0} + 2016 = 2307.2, \qquad v = 2912 \cdot \frac{-0.1}{2.0} + 1512 = 1366.4`}</DMath>
      <p>
        The point lands at pixel <M>{String.raw`(2307.2,\ 1366.4)`}</M>: 291 px right of the center and 146 px above it. The horizontal field of view is <M>{String.raw`2\arctan\!\big(W / (2 f_x)\big) = 2\arctan(4032 / 5824) = 69.4^\circ`}</M>. With <M>{String.raw`f_x = 3029`}</M> the pixel would be <M>{String.raw`(2318.9, 1360.6)`}</M>, about 12 px away: the 4 percent focal length difference is a 4 percent change in the offset from the center. The code checks the same numbers with <code>cv2.projectPoints</code>.
      </p>
      <Code lang="python" file="phone_intrinsics.py">{String.raw`
import numpy as np
import cv2

W, H = 4032, 3024
f_eq = 26.0                                   # mm, 35 mm-equivalent focal length from EXIF
fx_quick = W * f_eq / 36.0                    # width-based shortcut
diag = np.hypot(36.0, 24.0)                   # full-frame diagonal, 43.27 mm
w_eq = diag * 4 / 5                           # width of a 4:3 crop with that diagonal, 34.61 mm
fx = W * f_eq / w_eq                          # diagonal-consistent value for a 4:3 image
print(f"fx quick (36 mm) = {fx_quick:.0f} px, fx 4:3 diagonal rule = {fx:.0f} px")

fx = fy = fx_quick                            # use the quick value in the worked example
cx, cy = W / 2, H / 2
K = np.array([[fx, 0, cx], [0, fy, cy], [0, 0, 1]])
X = np.array([0.2, -0.1, 2.0])                # camera frame, meters
u, v, w = K @ X                               # homogeneous result: (u*Z, v*Z, Z)
print("K @ X =", np.round([u, v, w], 1).tolist(), "-> pixel", (round(float(u / w), 1), round(float(v / w), 1)))

# Same point through OpenCV, with R = I, t = 0 and no distortion
pts, _ = cv2.projectPoints(X.reshape(1, 1, 3), np.zeros(3), np.zeros(3), K, None)
print("cv2.projectPoints:", pts.ravel().round(1))

FOV_x = 2 * np.degrees(np.arctan(W / (2 * fx)))
print(f"horizontal FOV = {FOV_x:.1f} deg")
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step><code>fx_quick</code> uses 36 mm. <code>w_eq</code> rebuilds the 4:3 width from the full-frame diagonal, <code>43.27 · 4/5 = 34.6</code> mm, and <code>fx</code> uses it.</Walk.Step>
        <Walk.Step><code>K @ X</code> returns the homogeneous pixel <code>(4614.4, 2732.8, 2.0)</code>. The last entry is <M>{String.raw`Z = 2.0`}</M>; dividing gives the pixel from the worked example.</Walk.Step>
        <Walk.Step><code>cv2.projectPoints</code> takes a Rodrigues vector and a translation (here both zero, so the point is already in the camera frame), <code>K</code>, and a distortion vector (<code>None</code> means no distortion). It agrees with the hand computation.</Walk.Step>
      </Walk>
      <h4>Zoom, crop and resize change K in a known way</h4>
      <p>
        Image operations change <M>{String.raw`K`}</M>. A resize by factor <M>{String.raw`a`}</M> scales pixel coordinates, so it scales <M>{String.raw`f_x, f_y, c_x, c_y`}</M> by <M>{String.raw`a`}</M>. A crop with top-left corner <M>{String.raw`(o_x, o_y)`}</M> moves the origin: <M>{String.raw`f`}</M> is unchanged and <M>{String.raw`c_x' = c_x - o_x`}</M>, <M>{String.raw`c_y' = c_y - o_y`}</M>. As matrices, resize is <M>{String.raw`K' = \mathrm{diag}(a_x, a_y, 1)\,K`}</M> and crop is <M>{String.raw`K' = \begin{bmatrix}1&0&-o_x\\0&1&-o_y\\0&0&1\end{bmatrix} K`}</M>.
      </p>
      <Table label="Image operations and K">
        <thead>
          <tr><th>Operation</th><th><M>{String.raw`f_x, f_y`}</M></th><th><M>{String.raw`c_x, c_y`}</M></th></tr>
        </thead>
        <tbody>
          <tr><td>Resize by <M>{String.raw`a`}</M></td><td><M>{String.raw`a f_x,\ a f_y`}</M></td><td><M>{String.raw`a c_x,\ a c_y`}</M></td></tr>
          <tr><td>Crop at <M>{String.raw`(o_x, o_y)`}</M></td><td>unchanged</td><td><M>{String.raw`c_x - o_x,\ c_y - o_y`}</M></td></tr>
          <tr><td>Digital 2× zoom (center crop, resize back)</td><td><M>{String.raw`2 f_x,\ 2 f_y`}</M></td><td>stays at the center</td></tr>
          <tr><td>Resize by <M>{String.raw`(a_x, a_y)`}</M></td><td><M>{String.raw`a_x f_x,\ a_y f_y`}</M></td><td><M>{String.raw`a_x c_x,\ a_y c_y`}</M></td></tr>
        </tbody>
      </Table>
      <Note kind="warn" label="One simplification, stated once">
        <p>
          With integer coordinates at pixel centers, the exact rule for a resize is <M>{String.raw`c_x' = a(c_x + 0.5) - 0.5`}</M>. The course uses <M>{String.raw`c_x' = a\,c_x`}</M> everywhere. The difference is at most half a pixel and can be ignored unless you are chasing sub-pixel accuracy at a big scale change.
        </p>
      </Note>
      <Code lang="python" file="k_under_crop_resize.py">{String.raw`
import numpy as np

def crop_resize(K, ox, oy, scale):
    """Crop with top-left (ox, oy), then resize by scale. Course convention cx' = scale * cx (not the +0.5 version)."""
    K2 = K.copy()
    K2[0, 2] -= ox
    K2[1, 2] -= oy
    S = np.diag([scale, scale, 1.0])
    return S @ K2

W, H = 4032, 3024
K = np.array([[2912.0, 0, 2016.0], [0, 2912.0, 1512.0], [0, 0, 1]])
# Center crop to half width and half height, then resize back to the original size (x2).
K_new = crop_resize(K, ox=W / 4, oy=H / 4, scale=2.0)
print(K_new)
# The crop zooms by 2: fx doubles, and the principal point stays at the new image center.

# Check with a point: pixel positions agree after the transform
X = np.array([0.2, -0.1, 2.0])
u = (K @ X)[:2] / X[2]
u_new = (K_new @ X)[:2] / X[2]
print("pixel before:", u, " after crop+resize:", u_new, " expected:", 2.0 * (u - [W / 4, H / 4]))
`}</Code>
      <p>
        The printed matrix has <M>{String.raw`f_x = 5824 = 2 \cdot 2912`}</M> and a principal point back at the center. The check below it applies the transformed <M>{String.raw`K`}</M> to the same 3D point and compares with the pixel you would get by cropping and resizing the original pixel by hand: they agree.
      </p>
      <GoesWrong
        title="Using the original K on a resized or cropped image"
        symptom={<>You shrink 4032 × 3024 phone photos by 4 for speed and back-project a pixel with the K of the full-size image. The point at <M>{String.raw`(0.2, -0.1, 2.0)`}</M> m comes back at <M>{String.raw`(-0.99, -0.80, 2.0)`}</M> m, on the wrong side of the optical axis, and the field of view computed from <M>{String.raw`f_x`}</M> and the new width is 19.6 degrees instead of 69.4.</>}
        cause={<><M>{String.raw`K`}</M> is in pixels. The pixel moved to (577, 342) in the small image, but <M>{String.raw`f_x, f_y, c_x, c_y`}</M> still describe a 4032 pixel wide one. Nothing crashes, because every number is still a plausible number.</>}
        fix={<>Rescale <M>{String.raw`K`}</M> with the table above whenever the image changes (crop first, then resize), and store the image size next to every <M>{String.raw`K`}</M>. Test the pipeline once with a point whose 3D position you know.</>}
      />
      <Note kind="warn" label="EXIF as a first guess, and when it is wrong">
        <p>
          The EXIF focal length is a good first guess for a phone photo, but check what the photo went through. <em>Digital zoom</em> and <em>portrait mode</em> crop, which changes <M>{String.raw`f_x`}</M> in pixels. <em>Multi-camera phones</em> switch between lenses, each with its own <M>{String.raw`K`}</M>, and sometimes report the wide lens even when the image came from a crop. <em>Video stabilization</em> crops by a varying amount. A pipeline that resizes images should also resize <M>{String.raw`K`}</M> with the table above, and a pipeline that stores <M>{String.raw`K`}</M> should store the image size with it.
        </p>
      </Note>
      <InTheWild title="Phones hand you K, with the image size attached">
        <p>
          You rarely need to guess <M>{String.raw`K`}</M> on a recent phone. Apple's AVFoundation gives <code>AVCameraCalibrationData.intrinsicMatrix</code>, a 3×3 matrix in pixels that is valid only for the image size in <code>intrinsicMatrixReferenceDimensions</code>, so you rescale it exactly as in the table above. ARKit exposes the same idea per frame as <code>ARCamera.intrinsics</code>. On Android, Camera2 reports <code>LENS_INTRINSIC_CALIBRATION</code> as the five numbers <M>{String.raw`[f_x, f_y, c_x, c_y, s]`}</M>, in the coordinates of the sensor's pre-correction active array, and the key may be null on some devices. Watch the origin. Apple measures the principal point from the top-left <em>corner</em> of the top-left pixel and Android puts the center of pixel <M>{String.raw`(x, y)`}</M> at <M>{String.raw`(x + 0.5,\ y + 0.5)`}</M>, while OpenCV puts that center at <M>{String.raw`(x, y)`}</M>. Subtract 0.5 from <M>{String.raw`c_x, c_y`}</M> to convert, a half pixel that matters only when you chase sub-pixel accuracy.
        </p>
      </InTheWild>
      <p>
        Now experiment. The playground below projects a cube with the same equations: it builds <M>{String.raw`K`}</M> from the sliders and <M>{String.raw`[R \mid \mathbf t]`}</M> from a yaw, a pitch and a camera position, and the readout shows both matrices. Sweep <M>{String.raw`f_x`}</M> with Play and watch the field of view in the top view narrow while the cube grows. Tick dolly zoom and the camera moves back as <M>{String.raw`f_x`}</M> grows, so the cube keeps its size while the perspective flattens.
      </p>
      <CameraPlayground />

      <H3>Extrinsics [R|t]</H3>
      <p>
        The <Term id="extrinsics">extrinsics</Term> place the camera in the world. A world point maps to camera coordinates by a rigid transform with a rotation and a translation:
      </p>
      <DMath label="(4)">{String.raw`X_c = R\,X_w + \mathbf{t}, \qquad R^\top R = I,\ \det R = +1`}</DMath>
      <p>
        To read a rotation matrix, look at its rows and columns. Row <M>{String.raw`i`}</M> of <M>{String.raw`R X_w`}</M> is the dot product of the world point with a fixed vector, that is, how far the point lies along one camera axis. So the three <em>rows</em> of <M>{String.raw`R`}</M> are the camera's <M>{String.raw`x`}</M>, <M>{String.raw`y`}</M> and <M>{String.raw`z`}</M> axes written in world coordinates, and the three <em>columns</em> are the world's axes written in camera coordinates. The conditions <M>{String.raw`R^\top R = I`}</M> and <M>{String.raw`\det R = +1`}</M> say these axes are perpendicular unit vectors forming a right-handed frame, so <M>{String.raw`R`}</M> can turn the frame but never stretch or mirror it. <Link to="/course/01-2-calibration-and-back-projection#calibration-in-practice">Calibration</Link> in the next lesson uses exactly this: the first two columns <M>{String.raw`\mathbf r_1, \mathbf r_2`}</M> are unit length and perpendicular.
      </p>
      <p>
        Six degrees of freedom: three for the rotation and three for the translation. <M>{String.raw`[R \mid \mathbf t]`}</M> is <em>world-to-camera</em>. The camera's own position in the world, its <Term id="camera-center">center</Term>, is the point that maps to the camera origin: <M>{String.raw`0 = R C + \mathbf t`}</M>, so
      </p>
      <DMath label="(5)">{String.raw`C = -R^\top \mathbf{t}`}</DMath>
      <GoesWrong
        title="Reading t as the camera position"
        symptom={<>Camera frusta or a camera path drawn in a 3D viewer sit in the wrong place. For the camera at <M>{String.raw`C = (1, 0, 0)`}</M> turned 30 degrees about <M>{String.raw`Y`}</M> (the example below), <M>{String.raw`\mathbf t = (-0.87, 0, 0.5)`}</M> puts it 1.9 m from where it stands. With <M>{String.raw`R = I`}</M> the camera is mirrored through the origin, so the bug can hide until the first rotated camera.</>}
        cause={<><M>{String.raw`\mathbf t`}</M> is where the world origin sits in the camera's frame, not where the camera sits in the world. The camera center is the point that maps to zero, <M>{String.raw`C = -R^\top \mathbf t`}</M>. The two agree only when <M>{String.raw`R = I`}</M> and <M>{String.raw`C = 0`}</M>.</>}
        fix={<>Convert with <M>{String.raw`C = -R^\top \mathbf t`}</M> (and <M>{String.raw`\mathbf t = -R C`}</M> going back). When you load poses from a dataset, check whether they are world-to-camera or camera-to-world before using them. Test with a world point straight ahead of the camera: it must get <M>{String.raw`Z_c > 0`}</M> and land on the principal point. With <M>{String.raw`C = (1, 0, 0)`}</M> and <M>{String.raw`R = I`}</M>, the point <M>{String.raw`(1, 0, 3)`}</M> becomes <M>{String.raw`(0, 0, 3)`}</M>, and that is the check.</>}
      />
      <p>
        <strong>Parametrizing R.</strong> A <Term id="rotation-matrix">rotation matrix</Term> has 9 numbers and 3 degrees of freedom, so optimizers and APIs use smaller forms. <em><Term id="axis-angle">Axis-angle</Term></em> (a vector <M>{String.raw`\omega`}</M> whose direction is the axis and whose length is the angle in radians) is what OpenCV uses in <code>rvec</code>, and <code>cv2.Rodrigues</code> converts both ways. <em><Term id="quaternion">Quaternions</Term></em> (4 numbers, unit length) interpolate smoothly and avoid gimbal lock, which is why graphics and SLAM code use them. <em><Term id="euler-angles">Euler angles</Term></em> (yaw, pitch, roll) appear only in the widgets of this course.
      </p>
      <p>
        The full projection multiplies everything into one 3×4 matrix, with 11 degrees of freedom: 5 from <M>{String.raw`K`}</M> (<M>{String.raw`f_x, f_y, c_x, c_y, s`}</M>) and 6 from the pose:
      </p>
      <DMath label="(6)">{String.raw`\mathbf{x} \simeq K\,[R \mid \mathbf{t}]\,\mathbf{X} = P\,\mathbf{X}, \qquad P \in \mathbb{R}^{3\times 4}`}</DMath>
      <Code lang="python" file="extrinsics.py">{String.raw`
import numpy as np
import cv2

K = np.array([[800., 0, 320], [0, 800., 240], [0, 0, 1]])

# A camera standing at C = (1, 0, 0) in the world, turned 30 degrees about the world Y axis (axis-angle vector omega)
omega = np.array([0.0, np.radians(30), 0.0])
R, _ = cv2.Rodrigues(omega)                 # world -> camera rotation, R^T R = I, det R = +1
C = np.array([1.0, 0.0, 0.0])
t = -R @ C                                  # because C = -R^T t  <=>  t = -R C
print("t =", t.round(4), "  is NOT the camera position C =", C)
print("check C = -R^T t:", (-R.T @ t).round(4), "  det R =", round(float(np.linalg.det(R)), 6))

P = K @ np.hstack([R, t[:, None]])          # 3x4 projection matrix P = K [R | t]
Xw = np.array([1.5, 0.2, 4.0, 1.0])         # a world point, homogeneous
x = P @ Xw
print("pixel from P:", (x[:2] / x[2]).round(2))

Xc = R @ Xw[:3] + t                         # the same thing in two steps
print("camera coordinates X_c = R X_w + t:", Xc.round(3), " Z > 0, so it is in front of the camera")
print("pixel from K X_c / Z:", ((K @ Xc)[:2] / Xc[2]).round(2))

# OpenCV <-> OpenGL camera axes: flip y and z
F = np.diag([1.0, -1.0, -1.0])
print("same point in OpenGL camera axes:", (F @ Xc).round(3))

# Many datasets store camera-to-world poses. Invert to get the course's [R | t]:
R_cw, C_cw = R.T, C                          # camera-to-world rotation and the camera position
R_back, t_back = R_cw.T, -R_cw.T @ C_cw
print("recovered [R | t] equals the original:", np.allclose(R_back, R) and np.allclose(t_back, t))
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step><code>cv2.Rodrigues</code> turns the axis-angle vector (30 degrees about the world Y axis) into <M>{String.raw`R`}</M>. We then <em>derive</em> <code>t = -R @ C</code> from the desired camera position, because <M>{String.raw`C = -R^\top \mathbf t`}</M> rearranges to that.</Walk.Step>
        <Walk.Step>The printed <code>t = (-0.866, 0, 0.5)</code> differs from <code>C = (1, 0, 0)</code>, as promised. The round trip <code>-R.T @ t</code> returns <code>C</code>.</Walk.Step>
        <Walk.Step>Two routes to the pixel agree: one matrix <code>P</code>, or <code>X_c = R X_w + t</code> followed by <code>K X_c / Z</code>. The camera-frame depth is 3.21 m, so the point is in front.</Walk.Step>
        <Walk.Step>OpenGL cameras look along −Z with Y up, so converting a camera-frame point to OpenGL axes is <code>diag(1, −1, −1)</code>. Many NeRF and Gaussian-splatting datasets store camera-to-world poses in that convention, so invert and flip before you use them here.</Walk.Step>
      </Walk>

      <H3>Lens distortion</H3>
      <p>
        A real lens bends rays slightly off the pinhole model, mostly by an amount that grows with distance from the optical axis. The standard OpenCV model works on <em><Term id="normalized-coordinates">normalized</Term></em> coordinates <M>{String.raw`(x, y) = (X/Z, Y/Z)`}</M> with <M>{String.raw`r^2 = x^2 + y^2`}</M>:
      </p>
      <DMath label="(7)">{String.raw`\begin{aligned} x_d &= x\,(1 + k_1 r^2 + k_2 r^4 + k_3 r^6) + 2 p_1 x y + p_2 (r^2 + 2x^2) \\ y_d &= y\,(1 + k_1 r^2 + k_2 r^4 + k_3 r^6) + p_1 (r^2 + 2y^2) + 2 p_2 x y \end{aligned}`}</DMath>
      <p>
        The radial terms <M>{String.raw`k_1, k_2, k_3`}</M> scale a point toward or away from the center. The sign of <M>{String.raw`k_1`}</M> sets the look: <M>{String.raw`k_1 < 0`}</M> shrinks points more the farther they are, so straight lines bow outward (<strong><Term id="barrel-distortion">barrel</Term></strong>), and <M>{String.raw`k_1 > 0`}</M> stretches the corners (<strong><Term id="pincushion-distortion">pincushion</Term></strong>). The tangential terms <M>{String.raw`p_1, p_2`}</M> come from the lens being slightly off-axis or tilted relative to the sensor and are usually tiny. OpenCV stores the coefficients as <M>{String.raw`(k_1, k_2, p_1, p_2, k_3)`}</M>.
      </p>
      <p>
        Take the image corner of a 640 × 480 picture with <M>{String.raw`f_x = 500`}</M>: normalized <M>{String.raw`(0.64, 0.48)`}</M>, so <M>{String.raw`r^2 = 0.64`}</M>. With <M>{String.raw`k_1 = -0.25`}</M> the radial factor is <M>{String.raw`1 - 0.25 \cdot 0.64 = 0.84`}</M>, so the corner point moves from radius 0.8 to 0.672, a shift of <M>{String.raw`0.8 \cdot 0.16 \cdot 500 = 64`}</M> px toward the center. That is a very visible effect, and it is why every geometric step needs it handled.
      </p>
      <DistortionGrid />
      <p>
        Drag <M>{String.raw`k_1`}</M> to see the grid change from barrel to pincushion. Increase <M>{String.raw`k_2`}</M> with <M>{String.raw`k_1`}</M> fixed to see the change concentrate near the corners, since <M>{String.raw`r^4`}</M> grows faster than <M>{String.raw`r^2`}</M>. Sweep <M>{String.raw`k_1`}</M> from -0.4 to 0.4 with Play. Past roughly <M>{String.raw`k_1 = -0.5`}</M> in this view the polynomial stops being monotonic and the grid folds back on itself, which is a sign the model is being pushed outside its valid range.
      </p>
      <h4>Where distortion sits in the chain</h4>
      <p>
        <Term id="lens-distortion">Distortion</Term> comes <em>after</em> the division by <M>{String.raw`Z`}</M> and <em>before</em> <M>{String.raw`K`}</M>. A lens bends rays in the camera's metric frame, and the sensor then samples the bent result on its pixel grid, so the sensor map <M>{String.raw`K`}</M> stays linear and last. A useful consequence: the coefficients <M>{String.raw`(k_1, \dots)`}</M> live in normalized units and do not change when you resize the image, while <M>{String.raw`K`}</M> does.
      </p>
      <p>
        Equation (7) maps ideal to distorted coordinates, but you usually need the reverse, because you hold distorted pixels and want ideal ones. That has no closed form. It is a numeric inverse, done by fixed-point iteration, and OpenCV provides it as <code>cv2.undistortPoints</code> for points, <code>cv2.undistort</code> for an image, or <code>cv2.initUndistortRectifyMap</code> followed by <code>cv2.remap</code> when you undistort many frames from the same camera (build the maps once).
      </p>
      <Code lang="python" file="distortion_chain.py">{String.raw`
import numpy as np
import cv2

K = np.array([[800., 0, 320], [0, 800., 240], [0, 0, 1]])
dist = np.array([-0.25, 0.08, 0.001, -0.0005, 0.0])      # OpenCV order: k1, k2, p1, p2, k3
k1, k2, p1, p2, k3 = dist

def distort(x, y):
    """The course model: radial + tangential terms on normalized coordinates."""
    r2 = x * x + y * y
    rad = 1 + k1 * r2 + k2 * r2**2 + k3 * r2**3
    xd = x * rad + 2 * p1 * x * y + p2 * (r2 + 2 * x * x)
    yd = y * rad + p1 * (r2 + 2 * y * y) + 2 * p2 * x * y
    return xd, yd

X = np.array([[0.9, 0.6, 2.0], [-0.5, 0.2, 1.5], [0.1, -0.3, 3.0]])   # camera-frame points, meters
x, y = X[:, 0] / X[:, 2], X[:, 1] / X[:, 2]                           # 1. divide by Z
xd, yd = distort(x, y)                                                # 2. distortion, still normalized
uv = np.c_[K[0, 0] * xd + K[0, 2], K[1, 1] * yd + K[1, 2]]            # 3. K last

ref, _ = cv2.projectPoints(X, np.zeros(3), np.zeros(3), K, dist)
print("by hand       :", uv.round(3).tolist())
print("cv2.projectPoints:", ref.reshape(-1, 2).round(3).tolist())
print("max difference (px):", float(np.abs(uv - ref.reshape(-1, 2)).max()))

# Undistorting pixels: cv2.undistortPoints returns normalized coordinates (P=None) or pixels (P=K)
und = cv2.undistortPoints(uv.reshape(-1, 1, 2), K, dist, P=K).reshape(-1, 2)
ideal = np.c_[K[0, 0] * x + K[0, 2], K[1, 1] * y + K[1, 2]]
print("undistortPoints recovers the pinhole pixel, max error (px):", float(np.abs(und - ideal).max()))
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>Steps 1 to 3 in the code are the chain in order: divide by <code>Z</code>, apply equation (7), then apply <code>K</code>. The result is identical to <code>cv2.projectPoints</code> with the same distortion vector, up to floating-point noise.</Walk.Step>
        <Walk.Step><code>cv2.undistortPoints(..., P=K)</code> removes the distortion and returns pixels. Without <code>P</code> it returns <em>normalized</em> coordinates, which is what geometry code like <code>findEssentialMat</code> wants.</Walk.Step>
        <Walk.Step>The recovered pixel matches the ideal pinhole pixel to 0.001 px, the tolerance of the default iteration count.</Walk.Step>
      </Walk>
      <Code lang="python" file="undistort_image.py">{String.raw`
import numpy as np
import cv2

W, H = 640, 480
K = np.array([[500., 0, 320], [0, 500., 240], [0, 0, 1]])
dist = np.array([-0.30, 0.10, 0.0, 0.0, 0.0])            # barrel, OpenCV order (k1, k2, p1, p2, k3)

# An "ideal" pinhole picture: a grid of straight lines
ideal = np.full((H, W), 255, np.uint8)
for u in range(0, W, 40):
    cv2.line(ideal, (u, 0), (u, H - 1), 0, 3)
for v in range(0, H, 40):
    cv2.line(ideal, (0, v), (W - 1, v), 0, 3)

# Make the distorted picture the camera would record. For every distorted pixel, undistortPoints says
# where it came from in the ideal picture (P=K keeps the result in pixels).
vv, uu = np.mgrid[0:H, 0:W].astype(np.float32)
pix = np.stack([uu, vv], -1).reshape(-1, 1, 2)
src = cv2.undistortPoints(pix, K, dist, P=K).reshape(H, W, 2)
distorted = cv2.remap(ideal, src[..., 0], src[..., 1], cv2.INTER_LINEAR, borderValue=255)

# Undistort it again, two equivalent ways
und1 = cv2.undistort(distorted, K, dist)
map1, map2 = cv2.initUndistortRectifyMap(K, dist, None, K, (W, H), cv2.CV_32FC1)   # build once, reuse per frame
und2 = cv2.remap(distorted, map1, map2, cv2.INTER_LINEAR)

inner = (slice(60, H - 60), slice(80, W - 80))
err = lambda a: float(np.abs(a[inner].astype(float) - ideal[inner]).mean())
print(f"mean |image - ideal| (gray levels), distorted: {err(distorted):.1f}, undistort: {err(und1):.1f}, remap: {err(und2):.1f}")
print("cv2.undistort vs remap with the precomputed map, max gray-level difference:", int(np.abs(und1.astype(int) - und2.astype(int)).max()))
p = cv2.undistortPoints(np.array([[[520., 240.]]], np.float32), K, dist, P=K).ravel()
print("pixel (520, 240), 200 px right of the center, undistorts to", p.round(1), "(a shift of", round(float(p[0] - 520), 1), "px outward)")
`}</Code>
      <p>
        This builds a distorted picture of a straight grid (so the example needs no input file), then restores it two ways. The mean error against the ideal grid drops from 61 to 7 gray levels, and the remainder is interpolation blur on 3 px lines, applied twice. <code>cv2.undistort</code> and the precomputed-map route differ by at most a few gray levels, because OpenCV stores maps with a fixed-point option.
      </p>
      <p>
        For wide-angle and fisheye lenses (roughly beyond 100 degrees of horizontal field of view) the polynomial in <M>{String.raw`r`}</M> is a poor fit, because the normalized coordinate <M>{String.raw`x = X/Z`}</M> goes to infinity as the angle approaches 90 degrees. The fisheye model works with the ray angle <M>{String.raw`\theta`}</M> instead: <M>{String.raw`\theta_d = \theta(1 + k_1\theta^2 + k_2\theta^4 + k_3\theta^6 + k_4\theta^8)`}</M>. OpenCV provides it as <code>cv2.fisheye</code>, with its own <code>calibrate</code>, <code>undistortImage</code> and <code>projectPoints</code>. Mixing the two models' coefficients is a silent bug.
      </p>
      <Note kind="warn" label="Why geometry code wants undistorted pixels">
        <p>
          Homographies, epipolar lines, triangulation and volume computations assume straight lines stay straight. At the corner of the example above, a 64 px error in position is a 64 px error in <M>{String.raw`u`}</M>, which at <M>{String.raw`Z = 1`}</M> m is 13 cm in <M>{String.raw`X`}</M>. Undistort first, then do geometry.
        </p>
      </Note>

      <Note kind="key" label="In practice">
        <ul>
          <li>Store <M>{String.raw`K`}</M> and the distortion coefficients with the image size and camera mode they were calibrated at, and rescale <M>{String.raw`K`}</M> whenever a pipeline resizes or crops.</li>
          <li>Undistort before any geometry (homographies, triangulation, plane intersection). The coefficients live in normalized units and survive a resize, <M>{String.raw`K`}</M> does not.</li>
          <li>Treat EXIF focal lengths and phone-supplied intrinsics as a first guess, and check the image size they refer to. Check pose files for direction (world-to-camera or camera-to-world) and for axis convention (OpenCV or OpenGL) before using them.</li>
        </ul>
      </Note>

      <TryIt>
        <li>In the camera playground, set yaw to 25° and sweep <M>{String.raw`f_x`}</M> from 250 to 1200. At which <M>{String.raw`f_x`}</M> does the highlighted vertex leave the 640 × 480 image, and what does the readout say about FOV at that moment?</li>
        <li>Turn on dolly zoom and sweep <M>{String.raw`f_x`}</M>. Watch the cube's size in the image stay roughly constant while the top view shows the camera moving back, then try to explain why the vanishing lines of the cube change.</li>
        <li>In the distortion grid, set <M>{String.raw`k_1 = -0.3`}</M> and then add <M>{String.raw`k_2 = +0.2`}</M>. Describe how the corners move relative to the middle of the edges, and compare the corner shift in the readout with <M>{String.raw`k_2 = 0`}</M>.</li>
      </TryIt>
      <FurtherReading
        items={[
          { title: 'Android Camera2: LENS_INTRINSIC_CALIBRATION', href: 'https://developer.android.com/reference/android/hardware/camera2/CameraCharacteristics#LENS_INTRINSIC_CALIBRATION', why: 'a clear official statement of the full projection chain, K, pose and distortion, including pixel-center conventions.' },
        ]}
      />

      <Checks>
        <Check q="Your phone photo is cropped to the center half and resized to the original width. How do fx, fy, cx and cy change?">
          <p>
            Cropping the center half in both dimensions moves the origin by <M>{String.raw`(o_x, o_y) = (W/4, H/4)`}</M>, so <M>{String.raw`c_x \to c_x - W/4`}</M> and <M>{String.raw`c_y \to c_y - H/4`}</M>, with <M>{String.raw`f_x, f_y`}</M> unchanged. Resizing back by <M>{String.raw`a = 2`}</M> then multiplies everything by 2. The result: <M>{String.raw`f_x' = 2 f_x`}</M>, <M>{String.raw`f_y' = 2 f_y`}</M>, <M>{String.raw`c_x' = 2(c_x - W/4)`}</M>, <M>{String.raw`c_y' = 2(c_y - H/4)`}</M>. For a principal point at the center (<M>{String.raw`c_x = W/2`}</M>) this gives <M>{String.raw`c_x' = W/2`}</M> again. For the 4032 × 3024 phone photo, <M>{String.raw`f_x = 2912`}</M> becomes 5824, which is a 2× digital zoom, and the field of view halves.
          </p>
        </Check>
        <Check q="Why does the pipeline apply distortion before K and not after? What breaks if you undistort with the wrong order?">
          <p>
            The lens bends rays in the camera's own metric frame, and <M>{String.raw`K`}</M> is a linear sensor map applied to whatever arrives. Equation (7) is therefore written on normalized coordinates, where <M>{String.raw`r`}</M> is in units of focal length and typical values are 0 to 1. If you apply the formula to pixel coordinates, <M>{String.raw`r^2`}</M> is on the order of <M>{String.raw`10^5`}</M> and <M>{String.raw`k_1 r^2`}</M> explodes, so the result is nonsense. The same holds in reverse: <code>cv2.undistortPoints</code> expects raw pixels together with <code>K</code> and does <M>{String.raw`K^{-1}`}</M> first. Giving it points that are already normalized, or giving a <code>K</code> that belongs to a resized image, shifts every point. As a bonus, distortion coefficients do not depend on image resolution, while <M>{String.raw`K`}</M> scales with it.
          </p>
        </Check>
        <Check q="A phone reports a 26 mm-equivalent focal length and saves 4000 × 3000 photos. What is fx, and how far off is the quick 36 mm estimate?">
          <p>
            The photo is 4:3, so the equivalent frame is <M>{String.raw`34.6`}</M> mm wide and <M>{String.raw`f_x = 4000 \cdot 26 / 34.6 \approx 3005`}</M> px. The quick estimate with 36 mm gives <M>{String.raw`4000 \cdot 26 / 36 = 2889`}</M>, which is 3.9 percent low. At 2 m depth and 0.5 m off-axis this is the difference between 750 px and 722 px of offset. Fine for a first guess, but calibrate when you measure.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
