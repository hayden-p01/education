import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoDeeper, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term, TryIt, Walk } from '../../../components'
import { NerfRayFig, SplatFig } from '../widgets/m08Figs'

export default function M08_2Neural3d() {
  return (
    <div className="m08">
      <Refresher>
        <p>
          Lesson 08.1 gave you <Link to="/course/08-1-depth-and-point-clouds#making-depth-metric">metric depth</Link> and <Link to="/course/08-1-depth-and-point-clouds#point-clouds-and-meshes">back-projected clouds</Link>, and showed why scale needs an anchor. Here the camera poses come from <Link to="/course/03-2-stereo-sfm-and-slam#structure-from-motion">structure from motion</Link>, built on the intrinsics <Link to="/course/01-1-the-camera-model#intrinsics-k">K</Link>.
        </p>
      </Refresher>
      <p>
        This lesson asks how to turn many photos into a scene you can render from new viewpoints, and when a network can skip the per-scene optimization.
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
        Training minimizes the squared difference between rendered and photographed pixel colors over many rays. Everything in (3) is differentiable, so gradients reach the MLP weights. The practical setup is COLMAP poses (<Link to="/course/03-2-stereo-sfm-and-slam#structure-from-motion">lesson 03.2</Link>) for every training photo, then hours of optimization for the original recipe, or minutes with Instant-NGP style multiresolution hash grids that replace most of the MLP with a learned lookup table.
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
        Compared with COLMAP there is no iterative bundle adjustment, so these models run in seconds, work with few views and low texture, and do not fail when feature matching does. The costs are memory that grows with the number of views and a scale that is often not metric, so the same anchoring problem from <Link to="/course/08-1-depth-and-point-clouds#making-depth-metric">lesson 08.1</Link> comes back. Their output is also a good initialization for splatting, replacing the sparse COLMAP points when SfM fails.
      </p>

      <GoDeeper to="/course/10d-3d-from-generative-priors#global-inference-feed-forward-reconstruction">The advanced page explains how a single forward pass infers a whole scene and where learned priors fill the gaps.</GoDeeper>

      <GoesWrong
        title="Blurry, ghosted splat from inconsistent poses"
        symptom="A splat or NeRF of a table scene looks sharp from some viewpoints and shows doubled edges, smeared texture and floaters from others. Training loss stalls above where a clean scene would reach."
        cause={<>Every training view must agree on one geometry. If SfM gave a few frames wrong poses (motion blur, low texture, a lens-distortion model that does not match the camera) or a person walked through the scene, no set of Gaussians or densities explains all views. The optimizer then spreads density around to satisfy conflicting photos, which shows up as floaters and ghosts.</>}
        fix={<>Before training, check how many images SfM registered and the reprojection error, drop blurry frames, undistort with the right camera model, lock exposure and white balance, and mask or avoid moving objects. Hold out a few views and compare against them, since a held-out view exposes bad poses that the training views hide.</>}
      />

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
          { title: 'Reconstructing indoor spaces with NeRF', href: 'https://research.google/blog/reconstructing-indoor-spaces-with-nerf/', why: 'a shipped NeRF pipeline, with the capture rules that make it work.' },
        ]}
      />

      <Checks>
        <Check q="A ray crosses a slab of density 8 and thickness 0.4 m, then a second slab of density 20. How much of the second slab's color can reach the pixel, and why can a thin slab disappear with few samples?">
          <p>Transmittance after the first slab is <M>{String.raw`e^{-8 \cdot 0.4} = e^{-3.2} \approx 0.04`}</M>, so the second slab gets at most about 4% weight: the first opaque thing wins. Volume rendering only sees the samples you query. With samples spaced wider than a thin slab, none may land inside it, so its density never enters the sum and the surface vanishes. That is why NeRF samples coarse first and then draws fine samples where the weights are large.</p>
        </Check>
        <Check q="When would you choose Gaussian splatting over a feed-forward model like VGGT, and when the reverse?">
          <p>Choose splatting when you have many well-covered photos (or a video) and need photoreal novel views: it optimizes against the pixels, so view quality is far above what a single feed-forward pass gives, and it renders in real time afterward. Choose a feed-forward model when you have few views, little texture, no time for a per-scene optimization, or you only need cameras and geometry quickly, for example to check coverage while capturing or to initialize splatting. Neither gives metric scale on its own; for measurement you still need an anchor.</p>
        </Check>
        <Check q="You train a splat from a phone video of a table. It looks sharp from some angles and ghosted from others. What do you check first, and why can training not fix it?">
          <p>Check the poses: how many frames SfM registered, the reprojection error, and whether frames are blurred or the camera model ignores lens distortion. Splatting optimizes Gaussians against the photos but takes the poses as given. If some poses are wrong, the views disagree about the geometry, and no set of Gaussians satisfies all of them, so the optimizer spreads opacity into floaters. Fix the poses or drop the bad frames, then retrain, and judge on held-out views.</p>
        </Check>
      </Checks>

      <TryIt>
        <li>In <code>nerf_ray.py</code>, double the density of the red slab and print the weight of the green one. In <code>gaussian_splat.py</code>, swap the draw order and see how the center pixel color changes.</li>
      </TryIt>
    </div>
  )
}
