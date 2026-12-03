import { Link } from 'react-router-dom'
import { Check, Checks, Code, Fig, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term } from '../../../components'
import { EncodingWidget } from '../widgets/a08a/EncodingWidget'
import { CameraFramesFig, ScrFig, SphereTraceFig } from '../widgets/a08a/Figs'
import { RayWidget } from '../widgets/a08a/RayWidget'
import { SplatWidget } from '../widgets/a08a/SplatWidget'
import '../styles/a08a.css'

export default function A08aDifferentiableRendering() {
  return (
    <div className="a08a">
      <Refresher>
        <p>
          From <Link to="/course/08-2-neural-3d#neural-radiance-fields">lesson 08.2</Link> you need the NeRF sum <M>{String.raw`\sum_i T_i \alpha_i \mathbf c_i`}</M> along a ray and the idea that a 3D Gaussian scene is rendered by projecting and blending (<Link to="/course/08-2-neural-3d#3d-gaussian-splatting">3D Gaussian Splatting</Link>). From <Link to="/course/03-2-stereo-sfm-and-slam#structure-from-motion">lesson 03.2</Link>, you need camera poses <M>{String.raw`X_c = R X_w + \mathbf t`}</M> and what structure from motion produces. This page asks where those formulas come from and why gradient descent can train them.
        </p>
      </Refresher>
      <p>
        You photograph a plate of food from twenty positions around the table, or walk a phone along a store shelf. Camera poses for each photo are known. You now want a scene model that renders the plate or the shelf from a view you never captured, and that you can fit with gradient descent by asking one thing: do the rendered pixels match the photos? Two ingredients make that work. The scene must be stored so that small changes of its parameters change the rendered pixels smoothly. And the renderer must be a chain of differentiable operations, so that the error reaches the parameters. This lesson builds both, from the camera ray up to the Gaussian rasteriser, and ends with the point where learning enters structure from motion itself.
      </p>

      <H3>Surfaces versus fields</H3>
      <p>
        A <b>surface</b> representation stores the boundary: a triangle mesh, or a <Term id="signed-distance-function">signed distance function</Term> (SDF), a function <M>{String.raw`f(\mathbf x)`}</M> that returns the distance from <M>{String.raw`\mathbf x`}</M> to the nearest surface, positive outside and negative inside. The surface is the zero level set <M>{String.raw`f = 0`}</M>. A <b>field</b> representation stores a quantity everywhere in space instead: occupancy, or a density <M>{String.raw`\sigma`}</M> that says how much a point blocks light. There is no sharp boundary, only a fog that is thick where the object is.
      </p>
      <p>
        Why does it matter for differentiation? Imagine a mesh of one red cube on a white background and ask how pixel (200, 120) changes when a vertex moves by 0.1 mm. For almost every pixel the answer is zero: the pixel is inside the cube or outside it, and a small move changes nothing. At the silhouette the pixel flips from white to red in one jump. A gradient that is zero nearly everywhere and undefined at the edge cannot guide an optimiser. A density field has no such jump. Moving some fog by 0.1 mm changes the colour of every ray through it by a small amount, so every nearby pixel gives gradient information. Fields trade exactness (blurry surfaces, fog in empty space) for gradients that exist everywhere. Meshes give the exact surface that CAD, collision and measurement need, and need special treatment at silhouettes to be differentiable.
      </p>
      <h4>Rays in course notation</h4>
      <p>
        Every renderer here starts from a ray per pixel. With the course convention <M>{String.raw`X_c = R X_w + \mathbf t`}</M>, the camera centre is <M>{String.raw`C = -R^\top \mathbf t`}</M> (remember that <M>{String.raw`\mathbf t`}</M> is not the position). A pixel <M>{String.raw`\tilde{\mathbf u} = (u, v, 1)^\top`}</M> looks along the camera-frame direction <M>{String.raw`K^{-1}\tilde{\mathbf u}`}</M>, which is <M>{String.raw`R^\top K^{-1}\tilde{\mathbf u}`}</M> in world coordinates. So the ray is
      </p>
      <Math label="(1)">{String.raw`\mathbf r(s) = -R^\top \mathbf t + s\, R^\top K^{-1} \tilde{\mathbf u}, \qquad s > 0`}</Math>
      <p>
        and <M>s</M> is the distance (up to the length of <M>{String.raw`K^{-1}\tilde{\mathbf u}`}</M>) along it. NeRF codebases do not store <M>[R \mid \mathbf t]</M>. They store a <b>camera-to-world</b> matrix in the OpenGL or Blender convention: x right, y up, and the camera looks along <M>-z</M> (the nerfstudio data conventions page says this is also the original NeRF convention). Our OpenCV convention has y down and z forward. To convert, flip the camera's y and z axes and then invert.
      </p>
      <Fig caption={<><strong>The same camera in two conventions.</strong> Cyan is x, green is y, magenta is z. Only x agrees. Forgetting the flip puts the scene behind the camera.</>}>
        <CameraFramesFig />
      </Fig>
      <Code lang="python" file="opengl_to_opencv.py">{String.raw`
import numpy as np

# Pose conventions. NeRF-style files store a camera-to-world matrix in an OpenGL/Blender frame:
# x right, y up, the camera looks along -z. This course uses OpenCV: x right, y down, z forward, X_c = R X_w + t.
rng = np.random.default_rng(0)
Q, _ = np.linalg.qr(rng.normal(size=(3, 3)))
Rcw_cv = Q * np.sign(np.linalg.det(Q))                     # camera-to-world rotation in the OpenCV frame
C = np.array([1.0, 2.0, -3.0])                             # camera centre in the world
FLIP = np.diag([1.0, -1.0, -1.0])                          # OpenGL axes <-> OpenCV axes (flip y and z)

c2w_gl = np.eye(4); c2w_gl[:3, :3] = Rcw_cv @ FLIP; c2w_gl[:3, 3] = C   # what a transforms.json would hold

def to_opencv(c2w_gl):
    """camera-to-world in OpenGL axes -> (R, t) world-to-camera in OpenCV axes."""
    c2w = c2w_gl.copy()
    c2w[:3, :3] = c2w[:3, :3] @ FLIP                       # flip the camera's y and z axes
    w2c = np.linalg.inv(c2w)                               # invert: world-to-camera
    return w2c[:3, :3], w2c[:3, 3]

R, t = to_opencv(c2w_gl)
print("R^T R = I:", np.allclose(R.T @ R, np.eye(3)), " det R =", round(np.linalg.det(R), 3))
print("centre -R^T t recovers C:", np.allclose(-R.T @ t, C))

fx, cx, cy = 800.0, 320.0, 240.0
K = np.array([[fx, 0, cx], [0, fx, cy], [0, 0, 1.0]])
X = C + Rcw_cv @ np.array([0.2, -0.1, 2.0])                # a point 2 m in front of the camera
u = K @ (R @ X + t); print("pixel with the correct conversion:", (u[:2] / u[2]).round(1), " depth Z =", u[2].round(2))
R_bad, t_bad = np.linalg.inv(c2w_gl)[:3, :3], np.linalg.inv(c2w_gl)[:3, 3]   # forgot the flip
ub = K @ (R_bad @ X + t_bad); print("pixel without the flip:", (ub[:2] / ub[2]).round(1), " depth Z =", ub[2].round(2), "(negative: behind the camera)")

# prints:
# R^T R = I: True  det R = 1.0
# centre -R^T t recovers C: True
# pixel with the correct conversion: [400. 200.]  depth Z = 2.0
# pixel without the flip: [240. 200.]  depth Z = -2.0 (negative: behind the camera)
`}</Code>
      <GoesWrong
        title="The OpenGL versus OpenCV frame flip"
        symptom={<>You load poses from a NeRF-style <code>transforms.json</code> into code that uses OpenCV conventions. Training loss never drops, renders are a smear, or the orbit looks mirrored. Projecting known points gives negative depth.</>}
        cause={<>A camera-to-world matrix with OpenGL axes was used as if it had OpenCV axes (y and z flipped), or it was inverted without the flip. Rays then point away from the scene, so the optimiser has nothing consistent to fit.</>}
        fix={<>Convert once at load time: multiply the rotation block by <code>diag(1, -1, -1)</code> on the right, then invert to get <M>[R \mid \mathbf t]</M>. Add a one-line test that projects the scene centre into every camera and asserts positive depth, as the script does.</>}
      />
      <h4>Sphere tracing a signed distance function</h4>
      <p>
        To render an SDF you walk along ray (1) until you hit the surface. Stepping by a fixed small amount is slow and can skip thin parts. <Term id="sphere-tracing">Sphere tracing</Term> (Hart, 1996) uses the SDF itself to choose the step. <b>Result.</b> For a 1-Lipschitz SDF (its gradient has length at most 1, as for a true distance), step along the ray by <M>{String.raw`f(\mathbf x)`}</M>; for an <M>L</M>-Lipschitz function, step by <M>{String.raw`f(\mathbf x)/L`}</M>. <b>Intuition.</b> The value <M>f(\mathbf x)</M> says that the nearest surface is at least that far away, so the ball of that radius around <M>\mathbf x</M> cannot contain the surface and the step is safe. A larger step might jump through a thin wall.
      </p>
      <Fig caption={<><strong>Sphere tracing in 2D.</strong> Each grey circle is the safe ball at a step. The steps are large in open space and shrink geometrically as the ray approaches a circle, so the loop ends in a handful of evaluations.</>}>
        <SphereTraceFig />
      </Fig>
      <p>
        A learned SDF is only approximately a distance. If its gradient norm near the surface is 1.4, then <M>{String.raw`f`}</M> can be up to 1.4 times the true distance, and a plain step can overshoot into the object. Dividing the step by 1.4 restores safety, at the cost of more steps.
      </p>

      <H3>Grids, neural fields and hybrids</H3>
      <p>
        A field must be stored somewhere. The simplest idea is a coordinate network: an MLP that takes a position <M>{String.raw`\mathbf x`}</M> and returns density and colour. Plain MLPs have a quirk called <Term id="spectral-bias">spectral bias</Term>: trained by gradient descent, they fit slow, smooth variations first and sharp detail very slowly. For a scene that means a blurry result. The fix used by NeRF is to feed the network a richer input. A <Term id="positional-encoding">positional encoding</Term> lifts each coordinate <M>x</M> to a vector of sines and cosines at doubling frequencies,
      </p>
      <Math label="(2)">{String.raw`\gamma(x) = \big(\sin(2^k \pi x),\ \cos(2^k \pi x)\big)_{k=0}^{L-1}`}</Math>
      <p>
        so a high-frequency detail is a simple (nearly linear) function of the new inputs. <b>Result.</b> Adding levels extends the highest frequency the model can express, doubling it with each level. <b>Intuition.</b> You hand the network the sines it would otherwise have to discover. The widget fits a signal with components at 1, 4 and 16 cycles plus one sharp bump. Each time the levels reach a frequency that the signal contains, the error drops, and the bump needs more levels still. (The widget uses a linear fit on the encoded features to isolate what the encoding can express. A real MLP additionally pays in training time for the high frequencies, which is the spectral bias.)
      </p>
      <p>
        Encodings are cheap, but the MLP behind them is slow, because every pixel needs hundreds of network queries. The other route stores features in a grid and looks them up. A dense 3D grid is fast but memory grows with the cube of the resolution. Instant-NGP (Müller et al., 2022) keeps a <Term id="hash-grid">multiresolution hash grid</Term>: <M>L</M> grids whose resolution grows geometrically, <M>{String.raw`N_\ell = \lfloor N_{\min}\, b^{\ell} \rfloor`}</M>, each storing a small feature vector per vertex, but in a table of fixed size <M>T</M>. A vertex index is hashed into the table. Fine levels have far more vertices than slots, so several vertices share a slot (a collision).
      </p>
      <p>
        <b>Result.</b> Memory is bounded by <M>{String.raw`L\,T`}</M> features whatever the resolution, and a lookup is a hash plus an interpolation. <b>Intuition.</b> Collisions cost less than you would expect. Most vertices of a fine grid sit in empty space and carry no useful signal, and the gradient pushes shared slots toward values that work for the vertices that matter. The paper's abstract says the multiresolution structure also lets the network disambiguate collisions. The second mode of the widget shows this: shrinking the table creates many shared slots, yet the error stays at its floor until the table gets quite small.
      </p>
      <EncodingWidget />
      <p>
        Triplanes (from EG3D, 2022) take another middle route: three 2D feature planes (xy, xz and yz) whose features are summed at a point and decoded by a small network. Plenoxels (2022) and TensoRF (2022) factor a 3D grid into sparse or low-rank pieces. All of these are the same trade among capacity, speed and editability: a pure MLP is compact and smooth, a pure grid is fast and bulky, and grids or planes plus a small decoder sit between them.
      </p>

      <H3>Volume rendering from first principles</H3>
      <p>
        Take a ray through fog with a few glowing patches. How bright does the ray look to the camera, and how does that depend on the fog? This is the question NeRF's formula answers. Start with what happens to light. Let <M>{String.raw`\sigma(s)`}</M> be the density along the ray: the fraction of light absorbed per unit length at distance <M>s</M>. Let <M>{String.raw`T(s)`}</M> be the <Term id="volume-transmittance">transmittance</Term>: the fraction of light from the far end that survives to the camera.
      </p>
      <Note kind="key" label="Quick refresher: separation of variables">
        <p>
          To solve <M>{String.raw`dT/ds = -\sigma(s)\,T`}</M>, move all the <M>T</M> to one side: <M>{String.raw`dT/T = -\sigma(s)\,ds`}</M>. Integrate both sides: <M>{String.raw`\ln T = -\int \sigma\,ds`}</M>. For a constant <M>{String.raw`\sigma = 0.5`}</M> over 2 units, <M>{String.raw`T = e^{-1} \approx 0.37`}</M>: a bit more than a third of the light survives.
        </p>
      </Note>
      <h4>Derivation: from the absorption ODE to the quadrature</h4>
      <Math>{String.raw`\begin{aligned}
\frac{dT}{ds} &= -\sigma(s)\,T(s), \quad T(0) = 1 && \text{a thin slab removes a fraction } \sigma\,ds \text{ of what arrives} \\
T(s) &= \exp\!\Big(-\!\int_0^s \sigma(u)\,du\Big) && \text{separate the variables and integrate} \\
C &= \int_0^{S} T(s)\,\sigma(s)\,\mathbf c(s)\,ds && \text{a slab at } s \text{ emits } \sigma\,\mathbf c\,ds \text{ and that light survives with probability } T(s)
\end{aligned}`}</Math>
      <p>
        Now split the ray into <M>N</M> intervals of length <M>{String.raw`\delta_i`}</M> and hold <M>{String.raw`\sigma_i, \mathbf c_i`}</M> constant on each. Inside interval <M>i</M>, <M>{String.raw`T(s) = T_i\, e^{-\sigma_i (s - s_i)}`}</M> where <M>{String.raw`T_i`}</M> is the transmittance at its start. The integral over this one interval is exact:
      </p>
      <Math label="(3)">{String.raw`\int_{s_i}^{s_i+\delta_i} T_i\, e^{-\sigma_i (s-s_i)}\,\sigma_i\,\mathbf c_i\, ds = T_i\,\mathbf c_i\,\big(1 - e^{-\sigma_i \delta_i}\big) = T_i\,\alpha_i\,\mathbf c_i`}</Math>
      <p>
        with <M>{String.raw`\alpha_i = 1 - e^{-\sigma_i\delta_i}`}</M>, the opacity of this slab on its own. The transmittance after it is <M>{String.raw`T_{i+1} = T_i e^{-\sigma_i\delta_i} = T_i(1-\alpha_i)`}</M>. Summing the intervals gives the sum from module 08:
      </p>
      <Math label="(4)">{String.raw`C = \sum_{i=1}^{N} T_i\,\alpha_i\,\mathbf c_i, \qquad T_i = \prod_{j<i}(1 - \alpha_j)`}</Math>
      <p>
        <b>Intuition.</b> Each sample contributes what survives to reach it, <M>{String.raw`T_i`}</M>, times what it absorbs, <M>{String.raw`\alpha_i`}</M>, times its colour. Two facts follow. The weights <M>{String.raw`T_i\alpha_i = T_i - T_{i+1}`}</M> telescope, so they sum to <M>{String.raw`1 - T_{N+1}`}</M>: whatever light is not absorbed leaves through the back, and a weight near 1 on one sample means a surface. The weights also form a distribution along the ray, which NeRF uses to place a second round of samples where the surface is. Check the arithmetic on three samples with <M>{String.raw`\sigma = (0.5, 2, 1)`}</M> and <M>{String.raw`\delta = 1`}</M>: opacities 0.393, 0.865 and 0.632, transmittances 1, 0.607 and 0.082, weights 0.393, 0.524 and 0.052, which sum to 0.970 and <M>{String.raw`1 - T_4 = 1 - 0.030`}</M> agrees.
      </p>
      <p>
        <b>Gradients.</b> Differentiate (4) with respect to the opacity of sample <M>i</M>. The sample itself adds <M>{String.raw`T_i \mathbf c_i`}</M>, and every sample behind it loses a factor <M>{String.raw`(1-\alpha_i)`}</M>. The result is
      </p>
      <Math label="(5)">{String.raw`\frac{\partial C}{\partial \alpha_i} = T_i\,\big(\mathbf c_i - \mathbf c_{\text{behind } i}\big), \qquad \mathbf c_{\text{behind } i} = \sum_{k>i}\alpha_k \mathbf c_k \prod_{i<j<k}(1-\alpha_j)`}</Math>
      <p>
        Read it as an argument. Raising the opacity of sample <M>i</M> helps if sample <M>i</M> is brighter than what it hides, and hurts if it is darker, scaled by how much light reaches it. So the gradient for one sample depends on every sample behind it, and a sample that sits behind a thick front surface gets almost no gradient at all (small <M>T_i</M>). That is why NeRF training concentrates on the first surface a ray meets. Play with it below: the bright front bump hides a darker back bump, and the ray sees little of the back once the front is dense.
      </p>
      <RayWidget />
      <Note kind="key" label="What to try">
        <ul>
          <li>Start with N = 8 and compare the cyan and green brightness bars. Drag N up to 64 and watch the error shrink as the bars meet.</li>
          <li>Set the front bump width to 0.01 and N to 8. The bump falls between samples and the front surface disappears from the render. Turn on jitter and the sample positions change: a sample may now catch it.</li>
          <li>Raise the front density to 14 and see the transmittance collapse to 0 behind it. The weights of the back samples vanish.</li>
        </ul>
      </Note>
      <Code lang="python" file="volume_quadrature.py">{String.raw`
import math
import torch

# One ray from s=0 to s=1 through a Gaussian density bump. The colour is constant, so the exact answer is
# C = c (1 - exp(-tau)), tau = integral of sigma ds, which has a closed form with erf.
a, m, w, c = 6.0, 0.5, 0.08, 0.9
tau_exact = a * w * math.sqrt(math.pi / 2) * (math.erf((1 - m) / (w * math.sqrt(2))) - math.erf((0 - m) / (w * math.sqrt(2))))
C_exact = c * (1 - math.exp(-tau_exact))
print(f"exact: tau = {tau_exact:.4f}, C = {C_exact:.4f}")

def render(sigma, delta, color):
    """C = sum_i T_i alpha_i c_i with alpha_i = 1 - exp(-sigma_i delta_i), T_i = prod_{j<i} (1 - alpha_j)."""
    alpha = 1 - torch.exp(-sigma * delta)                                  # (N,)
    T = torch.cumprod(torch.cat([torch.ones(1), 1 - alpha[:-1]]), dim=0)   # (N,) light surviving to sample i
    return (T * alpha * color).sum(), T * alpha

for N in (4, 8, 32, 128):
    s = (torch.arange(N) + 0.5) / N                                        # midpoints, (N,)
    sigma = a * torch.exp(-0.5 * ((s - m) / w) ** 2)
    C, weights = render(sigma, torch.full((N,), 1 / N), torch.full((N,), c))
    if N == 4: print("shapes: s", tuple(s.shape), "sigma", tuple(sigma.shape), "weights", tuple(weights.shape), "C", tuple(C.shape))
    print(f"N={N:3d}: C = {C.item():.4f}, error {abs(C.item() - C_exact):.2e}, sum of weights {weights.sum().item():.4f}")

# Gradient of C with respect to one sample's density, by autograd and by the formula
# dC/dsigma_k = delta_k * T_{k+1} * (c_k - colour of everything behind k).
N = 32
s = (torch.arange(N) + 0.5) / N
sigma = (a * torch.exp(-0.5 * ((s - m) / w) ** 2)).requires_grad_(True)
color = torch.where(s < 0.5, torch.tensor(0.9), torch.tensor(0.2))         # bright front half, dark back half
delta = torch.full((N,), 1 / N)
C, weights = render(sigma, delta, color)
C.backward()
for k in (10, 14, 17, 20):
    T_next = torch.exp(-(sigma[: k + 1] * delta[: k + 1]).sum()).detach()          # T_{k+1}
    behind = (weights[k + 1:].detach() * color[k + 1:]).sum() / T_next              # colour of what sample k hides
    formula = delta[k] * T_next * (color[k] - behind)
    print(f"sample {k}: autograd {sigma.grad[k].item():+.5f}, formula {formula.item():+.5f}")

# prints:
# exact: tau = 1.2032, C = 0.6298
# shapes: s (4,) sigma (4,) weights (4,) C ()
# N=  4: C = 0.5286, error 1.01e-01, sum of weights 0.5873
# N=  8: C = 0.6296, error 2.00e-04, sum of weights 0.6995
# N= 32: C = 0.6298, error 3.00e-08, sum of weights 0.6998
# N=128: C = 0.6298, error 3.00e-08, sum of weights 0.6998
# sample 10: autograd +0.01386, formula +0.01386
# sample 14: autograd +0.01386, formula +0.01386
# sample 17: autograd +0.00188, formula +0.00188
# sample 20: autograd +0.00188, formula +0.00188
`}</Code>
      <p>
        The script uses a constant colour so the integral has a closed form through the error function, then checks the quadrature, then the gradient. With 8 midpoint samples the error is already 2e-4, and the sum of weights is the exact <M>{String.raw`1 - e^{-\tau}`}</M>. The gradient lines compare autograd with equation (5). The gradient is the same for samples 10 and 14 because both sit in the bright front half and see the same dark half behind them; it drops for samples in the dark half, whose colour matches what is behind them.
      </p>

      <H3>Gaussian splatting as differentiable rasterization</H3>
      <p>
        NeRF casts a ray per pixel and queries the field many times along it. 3D Gaussian Splatting (Kerbl, Kopanas, Leimkühler and Drettakis, 2023) turns this around: the scene is a list of 3D Gaussians (a <Term id="gaussian-splat">splat</Term> scene), and each one is projected to the screen and blended. A Gaussian stores a mean <M>{String.raw`\boldsymbol\mu`}</M>, a covariance, an opacity and a view-dependent colour. The covariance is built as
      </p>
      <Math label="(6)">{String.raw`\Sigma = Q\,S\,S^\top Q^\top`}</Math>
      <p>
        from a rotation <M>Q</M> and per-axis scales <M>S</M> (the paper calls the rotation <M>R</M>; we use <M>Q</M> because <M>R</M> is the camera rotation here). Building it this way guarantees <M>\Sigma</M> stays a valid covariance (symmetric, positive semi-definite) while the optimiser freely changes <M>Q</M> and <M>S</M>.
      </p>
      <p>
        To draw a Gaussian you need its footprint on the screen. A perspective projection is not linear, so a projected 3D Gaussian is not exactly a 2D Gaussian. The paper's answer is to linearise the projection at the Gaussian's centre. <b>Result.</b> With <M>W</M> the world-to-camera rotation and <M>J</M> the Jacobian of the perspective projection at the centre, the screen covariance is
      </p>
      <Math label="(7)">{String.raw`\Sigma' = J\,W\,\Sigma\,W^\top J^\top, \qquad J = \begin{bmatrix} f_x/z & 0 & -f_x x/z^2 \\ 0 & f_y/z & -f_y y/z^2 \end{bmatrix}`}</Math>
      <p>
        <b>Intuition.</b> A Jacobian is the best local linear map, and a linear map sends a Gaussian to a Gaussian. Near the centre the true projection is almost linear, so the ellipse is nearly exact. Look at the size: on the optical axis <M>J</M> reduces to <M>f/z</M> on the diagonal, so a Gaussian of standard deviation 0.1 m at 4 m with <M>f = 800</M> px has radius <M>800 \cdot 0.1/4 = 20</M> px, and 40 px at 2 m. Halving the distance doubles the radius, which is just the pinhole camera again.
      </p>
      <Note kind="key" label="Quick refresher: Jacobian as a local linear map">
        <p>
          For a map <M>g</M> from 3D to 2D, the Jacobian <M>J</M> at a point is the 2 by 3 matrix of partial derivatives, and <M>{String.raw`g(\mathbf p + \mathbf e) \approx g(\mathbf p) + J\mathbf e`}</M> for small <M>\mathbf e</M>. A random offset <M>\mathbf e</M> with covariance <M>\Sigma</M> then has image covariance <M>{String.raw`J\Sigma J^\top`}</M>. That is equation (7) with the view rotation <M>W</M> applied first.
        </p>
      </Note>
      <SplatWidget />
      <p>
        In projection mode, move the Gaussian close to the camera or far to the side and watch the share of exact samples inside the cyan ellipse drift away from 86%. The linearisation is only good while the Gaussian is small compared with its distance. That is why 3DGS can fail on thin or very close Gaussians: the ellipse is wrong at the places where they matter most.
      </p>
      <p>
        Rendering sorts Gaussians by depth and blends them front to back. At a pixel, Gaussian <M>i</M> has opacity <M>{String.raw`\alpha_i = o_i\exp\!\big(-\tfrac12(\mathbf p-\boldsymbol\mu_i')^\top \Sigma_i'^{-1}(\mathbf p-\boldsymbol\mu_i')\big)`}</M>, where <M>{String.raw`o_i`}</M> is its learned opacity and <M>{String.raw`\boldsymbol\mu_i'`}</M> its projected centre, and the pixel colour is exactly sum (4): <M>{String.raw`C = \sum_i \mathbf c_i \alpha_i \prod_{j<i}(1-\alpha_j)`}</M>. So the gradient (5) applies unchanged, and gradients flow to opacity, colour, mean and covariance. The order matters, as the composite mode of the widget shows: swap the front-to-back order and both the colour and the gradients change, because the splat in front hides the others. A tile-based rasteriser (sort once per 16 by 16 pixel tile, blend in order) makes this fast on a GPU. Training also adds and removes Gaussians. It starts from the sparse points of structure from motion, clones or splits Gaussians where the positional gradient is large, and prunes nearly transparent ones.
      </p>
      <ReadingPaper
        paper="3D Gaussian Splatting for Real-Time Radiance Field Rendering (Kerbl, Kopanas, Leimkühler, Drettakis; ACM Transactions on Graphics, 2023)"
        href="https://arxiv.org/abs/2308.04079"
        read={[
          <><b>Fig. 2 (the overview) and Section 3, Overview:</b> start here. Optimisation begins from the sparse SfM point cloud and creates a set of 3D Gaussians.</>,
          <><b>Section 4, Differentiable 3D Gaussian Splatting:</b> Eq. 4 to 6, the Gaussian, the projected covariance and the covariance built from rotation and scale. This page's equations (6) and (7).</>,
          <><b>Section 5, Optimization with Adaptive Density Control:</b> 5.1 for the loss (Eq. 7), 5.2 with Fig. 4 for cloning and splitting.</>,
          <><b>Section 6, Fast Differentiable Rasterizer:</b> the tile-based sort and blend that make it real time.</>,
          <><b>Section 7.2 and 7.4:</b> Table 1 for what quality and speed to expect, and Limitations with Figs. 11 and 12 for the failure cases.</>,
        ]}
        skip={[
          <>Section 2, Related Work: useful later as a map of NeRF and point-based methods.</>,
          <>Appendices A to C: the hand-derived gradients and rasteriser details. The gradients are what an autograd framework computes for you; read them only if you plan to write a CUDA kernel.</>,
          <>Section 7.3, Ablations, and the per-scene tables (Appendix D): return once you know which design choice you doubt.</>,
        ]}
        notation={[
          [<M key="p">{String.raw`\boldsymbol\mu`}</M>, <M key="l">{String.raw`\boldsymbol\mu`}</M>, 'Gaussian centre in the world'],
          [<M key="p">{String.raw`\Sigma,\ \Sigma'`}</M>, <M key="l">{String.raw`\Sigma,\ \Sigma'`}</M>, '3D covariance and its 2D screen covariance'],
          [<M key="p">{String.raw`R,\ S`}</M>, <M key="l">{String.raw`Q,\ S`}</M>, 'rotation and scales that build the covariance (our R is the camera rotation)'],
          [<M key="p">{String.raw`W,\ J`}</M>, <M key="l">{String.raw`W,\ J`}</M>, 'viewing transform and the Jacobian of the projection at the centre'],
          [<M key="p">{String.raw`\alpha`}</M>, <M key="l">{String.raw`o_i`}</M>, 'learned opacity of a Gaussian (the per-pixel alpha is this times the 2D Gaussian value)'],
          [<M key="p">{String.raw`\sigma,\ \delta,\ T`}</M>, <M key="l">{String.raw`\sigma,\ \delta,\ T`}</M>, 'NeRF-style density, spacing and transmittance of Eq. 1 to 2'],
        ]}
        keyFigure={<>Fig. 2, the overview, read together with Eq. 5 and 6. The loop is: render with the tile-based rasteriser, compare with a training photo, back-propagate, then occasionally densify or prune the Gaussians. Notice that nothing in the loop is a neural network. The parameters are the Gaussians themselves.</>}
        claims={[
          ['Quality matches the best slow NeRF while rendering in real time at 1080p.', <>Table 1: on Mip-NeRF360, 3DGS after 30K iterations reaches PSNR 27.21, SSIM 0.815 and LPIPS 0.214 at 134 FPS, against the baseline Mip-NeRF360 that trains for 48 hours and renders at about 0.06 FPS. The paper states at least 30 FPS at 1080p.</>],
          ['Training is minutes, not days.', <>Table 1: about 42 minutes at 30K iterations on Mip-NeRF360 (41m33s), on an NVIDIA A6000. The 7K-iteration version takes about 6 minutes at similar speed.</>],
          ['The cost is memory and a weaker surface.', <>Table 1 lists 734 MB for a Mip-NeRF360 scene, and Section 7.4 discusses artefacts: floaters and low detail where views are sparse.</>],
        ]}
      />
      <InTheWild title="Phone capture apps that ship splats">
        <p>
          NeRF and 3D Gaussian splatting reached phones. Scaniverse, from Niantic Spatial, lists Gaussian splats among its capture outputs and exports them as SPZ (an open-source format that Niantic says cuts file size by about 90%) or PLY. Polycam offers Gaussian splats as a processing option in its Object Mode and exposes the same through a Reconstruction API that takes a set of photos. In both, a person circles an object with a phone and gets a model that can be viewed from any angle. Under the hood is the loop of this lesson: camera poses from structure from motion, then optimisation of Gaussians against the photos.
        </p>
      </InTheWild>
      <GoesWrong
        title="Wrong poses make floaters"
        symptom={<>The training views look sharp but novel views contain translucent blobs hanging in the air near the cameras ("floaters"), double edges, and a gap between training and held-out PSNR.</>}
        cause={<>The renderer can only explain photos with the poses it is given. If poses are off by a pixel or two, or a person moves through the scene, no static scene fits all views. The optimiser reduces the loss by putting density or Gaussians in front of individual cameras that explain only that camera's picture.</>}
        fix={<>Check the SfM reprojection error and the number of registered images before training. Drop blurry frames and mask moving objects. Hold out every eighth photo and watch held-out error, not training error. The 3DGS paper lists floaters as a failure case under sparse views.</>}
      />
      <GoesWrong
        title="A splat of the plate in the wrong units"
        symptom={<>The rendered plate looks right, but the volume you integrate from the reconstruction is off by a large factor that differs from capture to capture.</>}
        cause={<>Structure from motion fixes the scene only up to a global scale. A NeRF or a splat inherits whatever units SfM chose. A scale error <M>e</M> becomes a volume error of about <M>3e</M>: 5% in length is about 16% in volume, as in <Link to="/course/08-1-depth-and-point-clouds#making-depth-metric">lesson 08.1</Link>.</>}
        fix={<>Put a reference of known size in the capture (a credit card is 85.6 mm wide), or use poses from the phone's own tracking, and rescale before measuring anything. See <Link to="/deep/food/03-metric-scale">food chapter 03</Link>.</>}
      />

      <H3>Learned structure from motion: scene coordinate regression</H3>
      <p>
        Everything above assumed known camera poses, and they come from structure from motion: match features, verify, triangulate, adjust (<Link to="/course/03-2-stereo-sfm-and-slam#structure-from-motion">lesson 03.2</Link>). <Term id="scene-coordinate-regression"><b>Scene coordinate regression</b></Term> replaces the matching with learning. A network takes an image patch around pixel <M>{String.raw`\mathbf u`}</M> and predicts the 3D position <M>{String.raw`\mathbf Y`}</M> of that scene point in a fixed scene frame. The map of the scene is the network's weights. No database of images or descriptors is stored.
      </p>
      <Fig caption={<><strong>Scene coordinate regression.</strong> The network is trained per scene. At test time every pixel gives a 2D to 3D pair, and many pairs fix the camera pose.</>}>
        <ScrFig />
      </Fig>
      <p>
        How does a set of 2D to 3D pairs give a pose? That is the Perspective-n-Point problem (PnP): given at least four points whose 3D positions and pixels are known, find the <M>R, \mathbf t</M> that make the points project onto their pixels. Some of the network's predictions are wrong, so PnP runs inside RANSAC, as in module 02: draw a minimal set of pairs, solve for a pose, count the pairs whose reprojection error is small, repeat. The training loss is the same reprojection error, which needs only poses, not depth:
      </p>
      <Math label="(8)">{String.raw`\ell(\mathbf u, \mathbf Y) = \big\|\mathbf u - \pi\big(K(R\mathbf Y + \mathbf t)\big)\big\|`}</Math>
      <p>
        The RANSAC step picks the best hypothesis by an argmax, which has no gradient. DSAC (CVPR 2017) replaces the argmax by sampling a hypothesis with probability that grows with its score, so the pose error can be trained through; DSAC* (TPAMI) is the refined version. This is the same differentiability theme as the rest of the lesson: find the one hard, discrete step and replace it with a smooth one.
      </p>
      <p>
        Two later systems make this practical. ACE (Accelerated Coordinate Encoding, Brachmann, Cavallari and Prisacariu, CVPR 2023) splits the network into a scene-agnostic backbone and a small scene-specific head. It trains the head on RGB images with poses, and its abstract claims accuracy equal to slower methods in under five minutes. ACE0 (Brachmann et al., ECCV 2024) removes the need for poses: it treats incremental structure from motion as repeatedly training and using a relocalizer, registers a few images, trains, relocalises more images with the model, and repeats. The authors report poses with an accuracy close to feature-based SfM, with no pose priors. ACE-G (Bruns et al., ICCV 2025) targets the weak point of per-scene training, generalisation: a generic transformer is pre-trained on tens of thousands of scenes and a small per-scene map code is fitted afterwards.
      </p>
      <Table label="Matching versus regression SfM">
        <thead>
          <tr><th>Approach</th><th>Needs image pairs</th><th>Needs known poses</th><th>Per-scene training</th><th>Generalises to a new scene</th></tr>
        </thead>
        <tbody>
          <tr><td>COLMAP-style matching</td><td>yes, features matched between pairs</td><td>no</td><td>no (it optimises, it does not train)</td><td>yes</td></tr>
          <tr><td>ACE</td><td>no</td><td>yes, for mapping</td><td>yes, minutes</td><td>no, one map per scene</td></tr>
          <tr><td>ACE0</td><td>no</td><td>no</td><td>yes, incremental</td><td>no</td></tr>
          <tr><td>Feed-forward (DUSt3R, VGGT)</td><td>images in one pass</td><td>no</td><td>no, trained offline once</td><td>yes, accuracy may be lower</td></tr>
        </tbody>
      </Table>
      <p>
        Scene coordinate regression gives you a compact map and no matching database, at the price of per-scene training. Feed-forward models (<Link to="/course/08-2-neural-3d#feed-forward-3d-dust3r-mast3r-and-vggt">lesson 08.2</Link>, and <Link to="/course/10d-3d-from-generative-priors">10D</Link>) skip training and cope with few views, and may be less accurate.
      </p>

      <H3>In practice: choosing a scene representation</H3>
      <p>
        Pick by the deliverable first. Do you need photoreal novel views, an editable asset, a mesh for a simulator, or a quick preview from a few images? Then check the inputs: how many photos, how good the poses are, whether the scene is static.
      </p>
      <Table label="Decision table">
        <thead>
          <tr><th></th><th>NeRF-style fields</th><th>3D Gaussian splatting</th><th>Meshes and SDFs</th><th>Feed-forward models</th></tr>
        </thead>
        <tbody>
          <tr><td>Input</td><td>Many posed photos</td><td>Many posed photos, plus SfM points</td><td>Posed photos, or depth</td><td>A few images, no poses</td></tr>
          <tr><td>Output</td><td>A field that renders views</td><td>A cloud of Gaussians that renders views</td><td>A surface with exact geometry</td><td>Pointmaps or Gaussians in one pass</td></tr>
          <tr><td>Speed</td><td>Hash grids train in minutes; MLP-based rendering is slow</td><td>Minutes to train, real-time rendering</td><td>Depends on the extraction</td><td>Seconds, no training</td></tr>
          <tr><td>Editability</td><td>Hard to edit</td><td>Edit as a point set; surfaces are hard to extract</td><td>Best: collision, CAD export, measuring</td><td>Limited</td></tr>
        </tbody>
      </Table>
      <p>
        Defaults. Use 3D Gaussian splatting for fast, photoreal viewing of a captured scene, such as a digital twin of a store shelf that a customer will walk through. Use NeRF-style fields when you want smooth gradients or a compact representation, for example when the field is a component inside a larger differentiable system. Use meshes or SDFs when you need collision, editing or measuring, which is the food-volume case: render the splat to look at it, but measure on a surface or a depth map. Use a feed-forward model when you have few views or no time to train.
      </p>
      <p>
        Whichever you choose, check three things before training. First the pose source and the camera convention, because wrong poses and a flipped OpenGL frame cause most failures. Second the scale, which SfM leaves arbitrary. Third whether the scene is static, because moving people and shelves being restocked during the capture become floaters.
      </p>
      <FurtherReading
        items={[
          { title: '3D Gaussian Splatting for Real-Time Radiance Field Rendering', href: 'https://arxiv.org/abs/2308.04079', why: 'The method in the original words; read Sections 3 to 6 with equations (6) and (7) beside you.' },
          { title: 'NeRF: Representing Scenes as Neural Radiance Fields for View Synthesis', href: 'https://arxiv.org/abs/2003.08934', why: 'Section 4 is the volume rendering derivation of this page, and Section 5 covers positional encoding and hierarchical sampling.' },
          { title: 'Accelerated Coordinate Encoding: Learning to Relocalize in Minutes using RGB and Poses', href: 'https://arxiv.org/abs/2305.14059', why: 'The shortest route into scene coordinate regression and why it can train in minutes.' },
        ]}
      />
      <Checks>
        <Check q="A learned SDF has gradient norm 1.4 near the surface. Can plain sphere tracing overshoot? Give the step that fixes it.">
          <p>Yes. A 1.4-Lipschitz function can read up to 1.4 times the true distance, so stepping by <M>f</M> can pass through the surface. Step by <M>f/1.4</M> instead. At a point with true distance 1 m the reading is 1.4, the plain step would move 1.4 m and overshoot by 0.4 m, and the corrected step moves exactly 1 m.</p>
        </Check>
        <Check q="Compute the weights for N = 3 samples with sigma = (0.5, 2, 1) and delta = 1, and check that they sum to 1 minus T_4.">
          <p>Opacities <M>{String.raw`\alpha = 1 - e^{-\sigma\delta} = (0.393, 0.865, 0.632)`}</M>. Transmittances <M>{String.raw`T = (1,\ 0.607,\ 0.607 \cdot 0.135 = 0.082)`}</M>. Weights <M>{String.raw`T\alpha = (0.393, 0.524, 0.052)`}</M>, summing to 0.970. And <M>{String.raw`T_4 = 0.082 \cdot e^{-1} = 0.030 = e^{-3.5}`}</M>, so <M>{String.raw`1 - T_4 = 0.970`}</M>. They match because <M>{String.raw`T_i\alpha_i = T_i - T_{i+1}`}</M> telescopes.</p>
        </Check>
        <Check q="A Gaussian with isotropic standard deviation 0.1 m sits 4 m away, f = 800 px. Estimate its projected radius in pixels, and say what changes at 2 m.">
          <p>On the optical axis <M>J</M> has <M>f/z</M> on its diagonal, so the projected standard deviation is <M>f\sigma/z = 800 \cdot 0.1/4 = 20</M> px. At 2 m it is 40 px, because the radius scales as <M>1/z</M>, and the area on screen grows fourfold. Off axis the ellipse stretches, and for a Gaussian large relative to its distance the linearisation becomes inexact.</p>
        </Check>
      </Checks>
    </div>
  )
}
