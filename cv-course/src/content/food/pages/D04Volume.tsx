import { Link } from 'react-router-dom'
import { Check, Checks, Code, Fig, FurtherReading, GoesWrong, H3, M, Math, Note, Refresher, Table, Term, TryIt, Walk } from '../../../components'
import HeightMapWidget from '../widgets/HeightMapWidget'

function PlaneFigure() {
  return (
    <svg viewBox="0 0 640 230" role="img" aria-label="Side view: a camera looks down at food on a table. The true table plane, a fitted plane tilted by two degrees about a point behind the food, and the height h of a surface point above the plane along the normal n.">
      <line className="s-line" x1={60} y1={180} x2={600} y2={180} />
      <line className="s-lineheat s-dash" x1={60} y1={196} x2={600} y2={164} />
      <path className="s-acc" d="M220 180 Q330 64 440 180 Z" />
      <circle className="s-accf" cx={330} cy={20} r={5} />
      <text className="t t-s" x={342} y={24}>camera, optical axis down</text>
      <line className="s-lineacc" x1={330} y1={20} x2={330} y2={180} />
      <line className="s-lineacc s-dash" x1={330} y1={20} x2={256} y2={152} />
      <line className="s-line" x1={330} y1={180} x2={330} y2={122} />
      <text className="t t-s" x={338} y={150}>h</text>
      <text className="t t-s" x={70} y={172}>true plane, h = 0</text>
      <text className="t t-heat" x={70} y={214}>fitted plane, tilted: wrong h everywhere</text>
      <circle className="s-heatf" cx={540} cy={172} r={4} />
      <text className="t t-s mid" x={540} y={156}>pivot</text>
      <text className="t t-s end" x={630} y={196}>error grows with distance from the pivot</text>
    </svg>
  )
}

export default function D04Volume() {
  return (
    <div className="food">
      <Refresher>
        <p>
          Volume starts from the metric depth of <Link to="/deep/food/03-metric-scale#the-table-plane">chapter 03</Link> and the back-projection <M>{String.raw`X = Z\,K^{-1}(u,v,1)^\top`}</M> of <Link to="/course/01-2-calibration-and-back-projection#back-projection-from-pixel-to-ray">lesson 01.2</Link>. The plane fit uses <Link to="/course/02-2-features-and-homography#ransac">RANSAC</Link>, and the depth side is <Link to="/course/08-1-depth-and-point-clouds#point-clouds-and-meshes">point clouds</Link> from lesson 08.1. The last section uses the views of <Link to="/course/03-2-stereo-sfm-and-slam#structure-from-motion">structure from motion</Link>.
        </p>
      </Refresher>
      <H3>Fitting the plate or table plane</H3>
      <p>
        Volume is measured above a reference surface, so first get that surface. <Term id="back-projection">Back-project</Term> each metric depth value to a camera-frame point with <M>{String.raw`\mathbf{X} = Z\,K^{-1}(u, v, 1)^\top`}</M> (<Link to="/course/01-2-calibration-and-back-projection#back-projection-from-pixel-to-ray">lesson 01.2</Link>), take the points around the food (table pixels outside a margin around the mask, or the plate rim), and fit a plane <M>{String.raw`\mathbf{n}^\top\mathbf{X} + c = 0`}</M> with unit normal <M>{String.raw`\mathbf{n}`}</M> pointing toward the camera side. <Term id="ransac">RANSAC</Term> makes this robust to the food and a hand in the region (<Link to="/course/02-2-features-and-homography#ransac">lesson 02.2</Link>): sample three points, build a plane, count points within a threshold of a few millimeters, keep the best, then refit by least squares on the inliers.
      </p>
      <p>
        Which plane: the table is flat and large and gives the best fit, but a plate is raised a few millimeters above it and the food sits on the plate floor. If the plate is thick or sits on a stand, fit the plate rim and floor instead. Re-fit per photo; do not reuse a plane from a previous capture.
      </p>
      <GoesWrong
        title="The table plane fitted with the food in it"
        symptom="Table pixels around the plate read negative height, and volume is far too low. In the synthetic cap scene below, a least-squares fit over every pixel puts the plane 4.8 mm too high and volume reads 23.6% low, with no visible tilt."
        cause={<>The food pulls the plane toward the camera. A least-squares fit has no way to ignore it, and RANSAC with a loose threshold (40 mm here) counts the food as inliers. A tight threshold (5 mm) recovers the table and gives 0.6% error.</>}
        fix="Fit only on pixels outside a dilated mask, use a threshold of a few millimeters, refit on the inliers, and check that the median height of the table ring is near zero. A table ring with every pixel below zero means the plane is wrong."
      />
      <Fig caption={<><strong>Why tilt matters.</strong> The plane is defined by points away from the food, so a small angular error pivots about them. Food a distance <M>d</M> from the pivot gets a height error of about <M>{String.raw`d\tan\theta`}</M>, added to every pixel.</>}>
        <PlaneFigure />
      </Fig>
      <p>
        Tilt is the dominant geometric error. A 1 degree error over a 25 cm plate is 4.4 mm at the far edge of the plate (<M>{String.raw`250\tan 1^\circ`}</M>), and 1.6 mm at 90 mm from the pivot. That is a 5% error on a 30 mm pile of food and it adds to every pixel of the mask.
      </p>

      <H3>From depth to a height map</H3>
      <p>
        Height above the plane is the signed distance:
      </p>
      <Math label="(1)">{String.raw`h(u, v) = \mathbf{n}^\top \mathbf{X}(u, v) + c`}</Math>
      <p>
        Positive means above the plane (toward the camera). Render <M>h</M> as an image aligned to the mask. Clean up: a small median filter, clip negative heights to zero (or inspect them: a lot of negative height means a bad plane), and handle holes and edge artifacts where depth is smeared across a boundary. Sanity checks: flat plate areas read near zero with a spread equal to your depth noise, and a known object (a banana at about 3.5 cm thick) reads plausibly.
      </p>

      <H3>Integrating volume</H3>
      <p>
        Each pixel looks at a patch of the scene. On a fronto-parallel surface at depth <M>Z</M>, the patch is <M>{String.raw`(Z/f_x)(Z/f_y)`}</M>. If the surface is tilted, divide by the cosine of the angle between the viewing ray and the surface normal. With unit viewing ray <M>{String.raw`\hat{\mathbf{r}}`}</M> the footprint is
      </p>
      <Math label="(2)">{String.raw`A(u,v) = \frac{Z^2}{f_x f_y}\,\frac{\hat r_z}{|\mathbf{n}\cdot\hat{\mathbf{r}}|}, \qquad V \approx \sum_{(u,v)\in\text{mask}} h(u,v)\,A(u,v)`}</Math>
      <p>
        The factor <M>{String.raw`\hat r_z`}</M> is 1 on the optical axis and about 0.93 at the corner of a 35 degree wide image, so the course convention omits it on-axis. Using <M>Z</M> at each pixel, not one value, matters because food is nearer the camera than the plate: a 40 mm pile at 380 mm changes the footprint by 20%.
      </p>
      <p>
        <strong>A bias you should know about.</strong> Equation (2) assigns each pixel the footprint at the surface, but the volume you want is height times the area the column occupies on the base plane. For overhead views of a dome these differ, because the cell that a pixel covers on the surface projects to a different base area (a perspective, not a pixel, effect). On a synthetic cap, equation (2) reads low by about 0.7 times the ratio of food height to camera distance. <Term id="volume-integration">Integrating</Term> the base-plane area of each pixel cell (project the points onto the plane, take the cross product of neighbouring points) removes it. The two integrals agree on a flat surface, so check with a known shape.
      </p>
      <GoesWrong
        title="Pixel footprint taken on the food's top surface"
        symptom="A dome of known volume reads low, and the shortfall grows with height over distance: 2.7% low at h/Z of 0.04, 6.4% at 0.09, 9.6% at 0.13 in the script below. Heights and the plane are fine."
        cause={<>The footprint <M>{String.raw`(Z/f_x)(Z/f_y)`}</M> at the top surface is not the base area the food column stands on. The surface point sits at a different lateral position than the ray's hit on the table, so the cell is mis-sized.</>}
        fix={<>Sum <M>h</M> times the base-plane area of each pixel cell: project the points onto the plane and take the cross product of neighbouring points, as <code>v_mesh</code> does. Test on a known cap or box before you trust a volume. Moving the camera farther only shrinks the bias.</>}
      />
      <HeightMapWidget />
      <p>
        The widget renders a 64 x 48 depth map by ray casting a spherical cap (base radius 60 mm, height 35 mm) with <M>{String.raw`f = 100`}</M> px and the camera 380 mm away. The analytic volume is <M>{String.raw`V = \pi h (3a^2 + h^2)/6 = 220.4`}</M> mL. The plane slider tilts the true plane about a table point 90 mm behind the food. The camera angle slider changes from overhead to oblique. The RANSAC option fits the plane from noisy table pixels around the mask instead.
      </p>
      <p>The script reproduces the same scene in NumPy and checks every number against the analytic cap. It prints the footprint and mesh volumes, a Monte Carlo interval with RANSAC, the bias versus h / Z, and a tilt sweep.</p>
      <Code lang="python" file="plane_volume.py">{String.raw`
import numpy as np

W, H, F = 64, 48, 100.0
K = np.array([[F, 0, (W - 1) / 2], [0, F, (H - 1) / 2], [0, 0, 1]])
Kinv = np.linalg.inv(K)

def look_at(C, target, up=(0, 0, 1.0)):
    z = target - C; z /= np.linalg.norm(z)
    x = np.cross(-np.asarray(up), z); x /= np.linalg.norm(x)
    y = np.cross(z, x)
    R = np.stack([x, y, z])
    return R, -R @ C                                   # X_c = R X_w + t

def render_cap(a, h, pitch_deg, dist=380.0):
    """Ray-cast the depth map Z (camera-frame depth, mm) of a spherical cap resting on the table z = 0."""
    p = np.radians(pitch_deg)
    tgt = np.array([0, 0, h / 2])
    C = tgt + dist * np.array([0, -np.cos(p), np.sin(p)])
    R, t = look_at(C, tgt)
    u, v = np.meshgrid(np.arange(W), np.arange(H))
    rays_c = np.stack([u, v, np.ones_like(u)], -1) @ Kinv.T        # z = 1 rays, so ray parameter = depth
    rays_w = rays_c @ R                                            # R^T d
    Rs = (a * a + h * h) / (2 * h)
    oc = C - np.array([0, 0, h - Rs])
    A = (rays_w ** 2).sum(-1); B = rays_w @ oc; Cc = oc @ oc - Rs * Rs
    disc = B * B - A * Cc
    s_sph = (-B - np.sqrt(np.maximum(disc, 0))) / A
    hit = (disc > 0) & (s_sph > 0) & (C[2] + s_sph * rays_w[..., 2] >= 0)
    Z = np.where(hit, s_sph, -C[2] / rays_w[..., 2])
    return Z, hit, R, t

def backproject(Z):
    u, v = np.meshgrid(np.arange(W), np.arange(H))
    return np.stack([u, v, np.ones_like(u)], -1) @ Kinv.T * Z[..., None]   # X = Z K^-1 (u, v, 1)

def ransac_plane(P, thresh=2.0, iters=200, seed=0):
    """Plane n.X + c = 0 with unit n; returns the LS refit on the best inlier set. n points toward the camera (-z side)."""
    rng = np.random.default_rng(seed)
    best = None
    for _ in range(iters):
        p = P[rng.choice(len(P), 3, replace=False)]
        n = np.cross(p[1] - p[0], p[2] - p[0])
        if np.linalg.norm(n) < 1e-9:
            continue
        n /= np.linalg.norm(n)
        inl = np.abs(P @ n - p[0] @ n) < thresh
        if best is None or inl.sum() > best.sum():
            best = inl
    Q = P[best]; m = Q.mean(0)
    n = np.linalg.svd(Q - m)[2][-1]                    # smallest singular vector
    if n @ (-m) < 0:                                   # camera is at the origin; orient n toward it
        n = -n
    return n, -n @ m, best.sum()

def volume(Z, mask, n, c):
    X = backproject(Z)
    h = X @ n + c                                      # signed height above the plane
    r = X / np.linalg.norm(X, axis=-1, keepdims=True)  # unit viewing ray
    A = (Z / F) ** 2 * r[..., 2] / np.abs(r @ n)       # footprint, tilt-corrected
    v_foot = np.clip(h, 0, None)[mask] @ A[mask]
    # mesh version: horizontal area of each pixel cell from the points projected onto the plane
    P = X - h[..., None] * n
    du = (np.roll(P, -1, 1) - np.roll(P, 1, 1)) / 2
    dv = (np.roll(P, -1, 0) - np.roll(P, 1, 0)) / 2
    A_mesh = np.linalg.norm(np.cross(du, dv), axis=-1)
    v_mesh = np.clip(h, 0, None)[mask] @ A_mesh[mask]
    return v_foot, v_mesh

a, hh = 60.0, 35.0
V_true = np.pi * hh * (3 * a * a + hh * hh) / 6
print(f"analytic cap volume: {V_true / 1000:.1f} mL")

rng = np.random.default_rng(5)
for pitch in (90, 70):
    Z, mask, R, t = render_cap(a, hh, pitch)
    n_true = R @ np.array([0, 0, 1.0])
    # clean run with the true plane
    c_true = -n_true @ t
    vf, vm = volume(Z, mask, n_true, c_true)
    print(f"pitch {pitch}: clean footprint {vf / 1000:6.1f} mL ({vf / V_true - 1:+.1%}), mesh {vm / 1000:6.1f} mL ({vm / V_true - 1:+.1%})")

# Noisy run: fit the plane from table pixels, repeat 100 times, report an interval.
Z, mask, R, t = render_cap(a, hh, 70)
from scipy.ndimage import binary_dilation
ring = ~binary_dilation(mask, iterations=3)             # table pixels: outside the cap, with a margin
vols, tilts = [], []
n_true = R @ np.array([0, 0, 1.0])
for k in range(100):
    Zn = Z + rng.normal(0, 2.0, Z.shape)               # 2 mm depth noise
    P = backproject(Zn)[ring]
    n, c, ninl = ransac_plane(P, thresh=5.0, seed=k)
    vf, vm = volume(Zn, mask, n, c)
    vols.append(vf); tilts.append(np.degrees(np.arccos(np.clip(n @ n_true, -1, 1))))
vols = np.array(vols) / 1000
lo, hi = np.percentile(vols, [5, 95])
print(f"noise 2 mm, pitch 70: plane tilt error {np.mean(tilts):.2f} deg, volume {vols.mean():.1f} mL, 90% interval [{lo:.1f}, {hi:.1f}] mL")

# Footprint bias versus h / Z (overhead camera, clean depth, true plane): it grows with how tall the food is relative to the distance.
print("dist  h   h/Z   footprint  mesh")
for dist in (380, 600):
    for h_ in (15, 35, 50):
        Zc, mk, Rc, tc = render_cap(a, h_, 90, dist=dist)
        nc = Rc @ np.array([0, 0, 1.0])
        vf, vm = volume(Zc, mk, nc, -nc @ tc)
        Vt = np.pi * h_ * (3 * a * a + h_ * h_) / 6
        print(f"{dist:4d} {h_:3d} {h_ / dist:5.3f}  {vf / Vt - 1:+8.1%} {vm / Vt - 1:+6.1%}")

# Plane tilt error: rotate the true normal about the camera x axis, pivoting on a table point 90 mm behind the food.
def rot_x(n, deg):
    a_ = np.radians(deg); c_, s_ = np.cos(a_), np.sin(a_)
    return np.array([n[0], c_ * n[1] - s_ * n[2], s_ * n[1] + c_ * n[2]])

Z, mask, R, t = render_cap(a, hh, 90)
n_true = R @ np.array([0, 0, 1.0])
pivot_c = R @ np.array([0, 90.0, 0]) + t
print("tilt   volume   error")
for deg in (-2, -1, 0, 1, 2):
    n_t = rot_x(n_true, deg)
    vf, _ = volume(Z, mask, n_t, -n_t @ pivot_c)
    print(f"{deg:+4d}  {vf / 1000:7.1f} mL  {vf / V_true - 1:+.1%}")
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step><code>render_cap</code> ray-casts the sphere and the table. Rays have <code>z = 1</code> in the camera frame, so the ray parameter is the camera-frame depth, which is what a depth map stores (not the range to the camera center).</Walk.Step>
        <Walk.Step><code>ransac_plane</code> samples three points, scores inliers by distance to the plane, and refits with an SVD on the best set. The normal is oriented toward the camera at the origin.</Walk.Step>
        <Walk.Step><code>volume</code> builds the signed height, the tilt-corrected footprint (<code>v_foot</code>) and the base-plane mesh area (<code>v_mesh</code>). The mesh version lands within 0.2% of 220.4 mL at both camera angles. The footprint version is 6.4% low.</Walk.Step>
        <Walk.Step>With 2 mm of depth noise and 100 random draws, the fitted plane is within 0.05 degrees of the truth and the 90% interval is 204.0 to 206.9 mL. The interval is narrow because the fit uses hundreds of pixels, and it does not contain the truth: noise is not the main error here, bias is. Report intervals from Monte Carlo and also test against known shapes.</Walk.Step>
        <Walk.Step>The bias table shows the footprint error grows with h/Z: 2.7% at 0.039, 6.4% at 0.092, 9.6% at 0.132. Moving the camera from 380 to 600 mm drops the 35 mm case from 6.4% to 4.1%.</Walk.Step>
        <Walk.Step>The tilt sweep: each degree moves the volume by about 16 mL (7%). The error at 0 degrees is -6.4% and +1 degree gives +0.8%: two errors cancelled. Do not trust a good result that comes from compensating errors.</Walk.Step>
      </Walk>
      <p>
        Uncertainty: propagate depth noise and plane tilt by Monte Carlo (resample the noise, refit the plane, re-integrate) and report an interval from the percentiles. Compare with a voxel or mesh integration of the point cloud, which does not need the footprint approximation.
      </p>
      <GoesWrong
        title="Metric depth on reflective plates and glossy sauces"
        symptom="The height map has holes, spikes or a smooth wrong dome on a shiny sauce, a glass bowl or a glazed plate, and two photos of the same plate give volumes that differ by tens of percent."
        cause="Depth sensors lose the return from dark, specular and transparent surfaces, and a monocular network reads a reflection as if it were geometry behind the surface. These regions are often where heights are largest."
        fix="Mark pixels with holes, impossible slopes or disagreement between frames as low confidence. Fill them from the plane or a class shape prior, cap heights per class, widen the interval instead of integrating them as exact, and ask for a retake at another angle."
      />

      <H3>The hidden underside</H3>
      <p>
        A single view sees only the top surface. The <Term id="height-map">height map</Term> assumes the food is solid from the plane up to the surface, so it overestimates hollow or domed shapes (a muffin with a cavity, a bowl of food with air gaps) and cannot see anything under an overhang or under other food (rice under a chicken breast). Foods with air, such as salad and bread, have a visible volume that is not their mass story.
      </p>
      <p>
        Priors fix part of it: shape templates per class (cylinder, dome, flat disc), symmetry completion (mirror the visible side), and learned volume priors from weighed data. A cheap, strong prior is a per-class correction factor learned from weighed meals, which also absorbs the density error: <M>{String.raw`m = k_{\text{class}}\,V_{\text{visible}}`}</M>.
      </p>

      <H3>Multi-view and video capture</H3>
      <p>
        Two or more views from a short phone sweep add information a single view cannot have (<Link to="/course/03-2-stereo-sfm-and-slam#structure-from-motion">lesson 03.2</Link>). Structure from motion, or a feed-forward model such as VGGT or DUSt3R, gives consistent geometry up to scale. You fix the scale with a reference object or the tracked phone pose from an AR framework. Fusing depth from several frames reduces noise (averaging <M>N</M> independent frames cuts random noise by <M>{String.raw`\sqrt{N}`}</M>, not systematic bias) and fills occlusions, so you see the side of a dome that one view hides.
      </p>
      <Table label="Single view versus capture sweep">
        <thead>
          <tr><th></th><th>Single photo</th><th>Short sweep or video</th></tr>
        </thead>
        <tbody>
          <tr><td>User effort</td><td>One tap</td><td>Move the phone around, 3 to 5 s</td></tr>
          <tr><td>Occlusion</td><td><Term id="hidden-underside">Hidden</Term> underside and far side</td><td>Visible sides recovered</td></tr>
          <tr><td>Scale</td><td>Reference, depth model or sensor</td><td>Reference or tracked pose, then consistent</td></tr>
          <tr><td>Failure</td><td>Tilt and bias</td><td>Motion blur, moving food, bad guidance</td></tr>
        </tbody>
      </Table>
      <p>Capture guidance is part of the system: show an overlay for the target distance and angle, ask the user to keep the whole plate in view, and reject blurred frames.</p>

      <TryIt>
        <li>Set depth noise to 0 and the camera angle to 90. Sweep the tilt with Play. At what tilt does the footprint volume equal the analytic volume? Is that a good plane?</li>
        <li>Switch to the RANSAC plane at 4 mm noise, then lower the camera angle to 45. What changes in the heat view and the tilt error?</li>
        <li>In <code>plane_volume.py</code>, set <code>dist</code> to 800 and print the footprint bias. Does it match <M>{String.raw`0.7\,h/Z`}</M>?</li>
      </TryIt>
      <Note kind="key" label="In practice">
        <ul>
          <li>Fit the plane away from the food, re-fit it for every photo, and print the median height of the table ring as a health check.</li>
          <li>Validate the integration on a known shape (a cap, a box) before any real plate, because tilt and footprint errors can cancel and look like a good result.</li>
          <li>Report an interval from Monte Carlo over depth noise and plane fit, and widen it on shiny or dark regions.</li>
          <li>Pair single-photo volume with a per-class correction from weighed meals, and ask for a short sweep when the item hides its own underside.</li>
        </ul>
      </Note>
      <FurtherReading
        items={[
          { title: 'Im2Calories: Towards an Automated Mobile Vision Food Diary (Meyers et al., ICCV 2015)', href: 'https://openaccess.thecvf.com/content_iccv_2015/papers/Meyers_Im2Calories_Towards_an_ICCV_2015_paper.pdf', why: 'a predicted depth map turned into food volume and then calories, with volume error measured per meal.' },
        ]}
      />

      <Checks>
        <Check q="How does a 2 degree tilt error in the plane normal change the height of food 10 cm from the plane center?">
          <p>The height error is the distance times the tangent of the angle: <M>{String.raw`100\tan 2^\circ = 3.5`}</M> mm. It is positive on one side of the pivot and negative on the other. On a 30 mm pile that is 12%, and over a 12 cm wide mask it changes volume by roughly 3.5 mm times the mask area when the mask sits off the pivot, tens of milliliters.</p>
        </Check>
        <Check q="Why does the footprint formula use Z at each pixel instead of one value for the whole plate?">
          <p>Pixel size grows linearly with depth, so area grows with <M>{String.raw`Z^2`}</M>. A pixel on a 40 mm pile at Z = 340 mm covers (340/100)^2 = 11.6 mm^2 and one on the plate at 380 mm covers 14.4 mm^2, 24% more. Using one value would misweight tall food, which is nearer, and a tilted camera has a different Z across the plate.</p>
        </Check>
        <Check q="Name one food class where the height map overestimates volume and one where it underestimates, and say what you would do about each.">
          <p>Overestimates: a hollow muffin, a bread bowl or any domed food with a cavity, because the map assumes solid food down to the plate. Use a shape prior or a per-class correction factor. Underestimates: rice under a chicken breast, or anything under an overhang, because the camera never sees it. Use a second view, or a prior that adds the hidden item's typical volume once the label says both are present.</p>
        </Check>
      </Checks>
    </div>
  )
}
