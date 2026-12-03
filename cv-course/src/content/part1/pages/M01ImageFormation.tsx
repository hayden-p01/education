import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { Check, Checks, Code, Fig, FurtherReading, GoDeeper, GoesWrong, H3, InTheWild, M, Math as DMath, Note, ReadingPaper, Refresher, Table, Term, TryIt, Walk, useUid } from '../../../components'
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

export default function M01ImageFormation() {
  return (
    <div className="m01">
      <Refresher>
        <p>
          Module 00 fixed the conventions used here: pixels are <M>{String.raw`(u, v)`}</M> with <M>{String.raw`u`}</M> to the right and <M>{String.raw`v`}</M> down, images are indexed <code>img[v, u]</code>, and the camera frame has <M>{String.raw`x`}</M> right, <M>{String.raw`y`}</M> down and <M>{String.raw`z`}</M> forward (see <Link to="/course/00-the-map#conventions-coordinates-tensors-and-units">Conventions</Link>). This page also reads a matrix as a function that turns one vector into another. If that feels shaky, the linear algebra course has <a href={laHref('/course/02-matrix-as-function')}>a matrix is a function</a>.
        </p>
      </Refresher>
      <H3>The pinhole model</H3>
      <p>
        Every camera in this course is described by one chain, and the rest of the page unpacks each arrow in it. A 3D point in world coordinates is moved into the camera's frame by a rigid transform, divided by its depth, bent by the lens, and finally mapped to pixels by the intrinsic matrix.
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
        Equation (1) already explains the main visual effects of perspective. <strong>Far objects shrink</strong>: with <M>{String.raw`f_x = 2912`}</M> px, a 1 m wide object spans 1456 px at <M>{String.raw`Z = 2`}</M> m and 728 px at 4 m. <strong>Parallel lines meet</strong>: lines with direction <M>{String.raw`(a, b, c)`}</M> in camera coordinates converge at the pixel <M>{String.raw`(f_x a / c + c_x,\; f_y b / c + c_y)`}</M>, their <Term id="vanishing-point">vanishing point</Term>, and lines parallel to the optical axis (<M>{String.raw`a = b = 0`}</M>) meet exactly at the <Term id="principal-point">principal point</Term>. <strong>Depth is lost</strong>: dividing by <M>{String.raw`Z`}</M> maps every point on a ray from the pinhole to the same pixel, so one image alone cannot tell you <M>{String.raw`Z`}</M>. The last section of this page returns to that ambiguity.
      </p>
      <Note label="Why the pinhole model holds for a real lens">
        <p>
          A real camera replaces the hole with a lens, which gathers far more light. A thin lens focuses points at one distance exactly onto the sensor and slightly blurs the rest: the blur circle grows with the aperture diameter and with the distance from the focus plane. That blur is depth of field. A small aperture (a large f-number such as f/11) shrinks the blur and approaches the pinhole. For a lens focused at <M>{String.raw`Z`}</M>, rays still pass through one effective center, so geometry is unchanged: <em>in focus, the pinhole model with <M>{String.raw`f`}</M> equal to the lens <Term id="focal-length">focal length</Term> is accurate</em>, and the deviations are the distortions of the next sections. Focusing slightly changes the effective <M>{String.raw`f`}</M>, which is why <Term id="camera-calibration">calibration</Term> is only valid for the focus setting it was done at.
        </p>
      </Note>

      <GoDeeper to="/course/02a-signals-and-frequency#images-as-signals-and-as-light-field-samples">The advanced page recasts the image as a sampled slice of the light field, which explains what the pinhole model throws away.</GoDeeper>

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
        To read a rotation matrix, look at its rows and columns. Row <M>{String.raw`i`}</M> of <M>{String.raw`R X_w`}</M> is the dot product of the world point with a fixed vector, that is, how far the point lies along one camera axis. So the three <em>rows</em> of <M>{String.raw`R`}</M> are the camera's <M>{String.raw`x`}</M>, <M>{String.raw`y`}</M> and <M>{String.raw`z`}</M> axes written in world coordinates, and the three <em>columns</em> are the world's axes written in camera coordinates. The conditions <M>{String.raw`R^\top R = I`}</M> and <M>{String.raw`\det R = +1`}</M> say these axes are perpendicular unit vectors forming a right-handed frame, so <M>{String.raw`R`}</M> can turn the frame but never stretch or mirror it. The calibration section uses exactly this: the first two columns <M>{String.raw`\mathbf r_1, \mathbf r_2`}</M> are unit length and perpendicular.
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

      <H3>Calibration in practice</H3>
      <p>
        Calibration estimates <M>{String.raw`K`}</M> and the distortion coefficients for a particular camera, by looking at a target of known geometry. The method used by <code>cv2.calibrateCamera</code> is Zhang's. Photograph a flat pattern whose corners have known planar coordinates <M>{String.raw`(X_w, Y_w, 0)`}</M>. Each view then satisfies <M>{String.raw`\mathbf x \simeq K[\mathbf r_1\ \mathbf r_2\ \mathbf t]\,(X_w, Y_w, 1)^\top`}</M>, because the third column of <M>{String.raw`R`}</M> multiplies <M>{String.raw`Z_w = 0`}</M>. That is a homography <M>{String.raw`H = K[\mathbf r_1\ \mathbf r_2\ \mathbf t]`}</M> per view, which you estimate from the corner matches (module 02 builds that estimator).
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
          <li><strong>Store <M>{String.raw`K`}</M> with its camera mode.</strong> A calibration belongs to one resolution, crop and focus setting. Keep the image size beside it, and rescale with the table in the intrinsics section when you change the resolution.</li>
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
        Equation (9) is the step behind food portion estimation: a depth network gives <M>{String.raw`Z`}</M> for every pixel, and this turns each into a 3D point (see <Link to="/deep/food">the food case study</Link> and <Link to="/course/08-depth-and-3d">module 08</Link>). A pixel plus a <em>known plane</em> also gives a 3D point, by ray-plane intersection. For a plane <M>{String.raw`\mathbf n^\top X + c = 0`}</M>, the point on the ray <M>{String.raw`X = \lambda \mathbf d`}</M> satisfies <M>{String.raw`\lambda = -c / (\mathbf n^\top \mathbf d)`}</M>. This is the step behind shelf rectification and table-plane volume.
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
        <strong>Moving a point between frames.</strong> <Term id="back-projection">Back-project</Term> in frame 1, move it with the pose, and project into frame 2: <M>{String.raw`X_2 = R X_1 + \mathbf t`}</M> and <M>{String.raw`\mathbf x_2 \simeq K_2 X_2`}</M>, with <M>{String.raw`X_1 = Z_1 K_1^{-1}\mathbf x_1`}</M>. This composition reappears in <Link to="/course/03-multi-view-geometry">module 03</Link>, where the unknown depth <M>{String.raw`Z_1`}</M> becomes the line that defines the epipolar constraint.
      </p>

      <Note kind="key" label="In practice">
        <ul>
          <li>Store <M>{String.raw`K`}</M> and the distortion coefficients with the image size and camera mode they were calibrated at, and rescale <M>{String.raw`K`}</M> whenever a pipeline resizes or crops.</li>
          <li>Undistort before any geometry (homographies, triangulation, plane intersection). The coefficients live in normalized units and survive a resize, <M>{String.raw`K`}</M> does not.</li>
          <li>For metric answers from one image, budget the error: relative depth error plus relative focal error, and a cube of it for volumes. Calibrate with tilted boards at the shipping focus and zoom, and check the per-view error.</li>
          <li>Measure light only in linear light or raw. For training, any consistent pipeline works, as long as train and test do the same thing.</li>
        </ul>
      </Note>

      <TryIt>
        <li>In the camera playground, set yaw to 25° and sweep <M>{String.raw`f_x`}</M> from 250 to 1200. At which <M>{String.raw`f_x`}</M> does the highlighted vertex leave the 640 × 480 image, and what does the readout say about FOV at that moment?</li>
        <li>Turn on dolly zoom and sweep <M>{String.raw`f_x`}</M>. Watch the cube's size in the image stay roughly constant while the top view shows the camera moving back, then try to explain why the vanishing lines of the cube change.</li>
        <li>In the distortion grid, set <M>{String.raw`k_1 = -0.3`}</M> and then add <M>{String.raw`k_2 = +0.2`}</M>. Describe how the corners move relative to the middle of the edges, and compare the corner shift in the readout with <M>{String.raw`k_2 = 0`}</M>.</li>
        <li>In <code>calibrate_synthetic.py</code>, change the number of views from 14 to 4 and remove <code>CALIB_FIX_K3</code>. Compare the RMS with the error in <M>{String.raw`f_x`}</M> and <M>{String.raw`c_y`}</M>: does a low RMS mean a correct <M>{String.raw`K`}</M>?</li>
      </TryIt>
      <FurtherReading
        items={[
          { title: 'Zhang, A Flexible New Technique for Camera Calibration (MSR-TR-98-71)', href: 'https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/tr98-71.pdf', why: 'the method behind cv2.calibrateCamera, with the degenerate cases and real-data tables.' },
          { title: 'OpenCV tutorial: Camera Calibration', href: 'https://docs.opencv.org/4.x/dc/dbb/tutorial_py_calibration.html', why: 'the standard checkerboard workflow with undistortion and the reprojection error check, in short code.' },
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
        <Check q="A pixel has depth 0.50 m and an uncertainty of 2 cm. How does that propagate to its X coordinate, and what extra error does a 1 percent focal length error add?">
          <p>
            <M>{String.raw`X = (u - c_x) Z / f_x`}</M> is proportional to <M>{String.raw`Z`}</M>, so a relative depth error of <M>{String.raw`0.02 / 0.50 = 4\%`}</M> becomes a 4 percent error in <M>{String.raw`X`}</M>. A 1 percent focal length error adds 1 percent in the other direction of proportionality (<M>{String.raw`X \propto 1 / f_x`}</M>), for a worst case of 5 percent. For a pixel 100 px from the center with <M>{String.raw`f_x = 525`}</M>, <M>{String.raw`X = 100 \cdot 0.5 / 525 = 9.5`}</M> cm, so the depth term contributes 0.38 cm and the focal term 0.10 cm, about 0.48 cm in total. Note that <M>{String.raw`X`}</M> is smallest near the principal point and that the same depth error leaves a point on the optical axis (<M>{String.raw`u = c_x`}</M>) at exactly <M>{String.raw`X = 0`}</M>.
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
