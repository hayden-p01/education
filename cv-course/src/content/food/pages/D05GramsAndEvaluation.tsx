import { Link } from 'react-router-dom'
import { Check, Checks, Code, H3, M, Math, Note, Table, Term, TryIt, Walk } from '../../../components'

export default function D05GramsAndEvaluation() {
  return (
    <div className="food">
      <H3>Density and its spread</H3>
      <p>
        The last multiplication is <M>{String.raw`m = \rho\,V`}</M> with <M>{String.raw`\rho`}</M> in g/mL from a lookup keyed by the food name and its preparation state. The table value is a mean, and real portions scatter around it with packing, air, moisture and preparation. These numbers are illustrative; real values come from food <Term id="food-density">density</Term> tables and, better, from weighing your own portions:
      </p>
      <Table label="Illustrative densities (g/mL) and relative spread">
        <thead>
          <tr><th>Food</th><th>Density</th><th>Spread (1 sigma)</th></tr>
        </thead>
        <tbody>
          <tr><td>Cooked rice</td><td className="num">0.85</td><td className="num">8%</td></tr>
          <tr><td>Mashed potato</td><td className="num">1.05</td><td className="num">6%</td></tr>
          <tr><td>Grilled chicken</td><td className="num">1.05</td><td className="num">5%</td></tr>
          <tr><td>Cooked pasta</td><td className="num">0.65</td><td className="num">12%</td></tr>
          <tr><td>Green salad</td><td className="num">0.20</td><td className="num">35%</td></tr>
          <tr><td>Soup</td><td className="num">1.02</td><td className="num">2%</td></tr>
        </tbody>
      </Table>
      <p>
        Use the spread as an uncertainty term in the budget from <Link to="/deep/food/01-problem-and-error-budget">chapter 01</Link>, and report a range, not one gram value. For one item with independent volume and density errors:
      </p>
      <Math label="(1)">{String.raw`m = \rho\,V, \qquad \frac{\sigma_m}{m} \approx \sqrt{\frac{\sigma_V^2}{V^2} + \frac{\sigma_\rho^2}{\rho^2}}`}</Math>
      <p>
        For rice with 12% volume error and 8% density spread this gives <M>{String.raw`\sqrt{0.12^2 + 0.08^2} = 14.4\%`}</M>. The script samples both errors, prints the 5th to 95th percentile of mass, and then fits a per-class density correction from weighed data.
      </p>
      <Code lang="python" file="density_grams.py">{String.raw`
import numpy as np

# Illustrative densities in g/mL (mean, relative sigma). Real values come from food density tables
# and from weighing your own portions; the spread is the point, not the means.
DENSITY = {
    "cooked rice":      (0.85, 0.08),
    "mashed potato":    (1.05, 0.06),
    "grilled chicken":  (1.05, 0.05),
    "green salad":      (0.20, 0.35),
    "pasta, cooked":    (0.65, 0.12),
    "soup":             (1.02, 0.02),
}

rng = np.random.default_rng(0)

def grams(volume_ml, name, sigma_v=0.12, n=20_000):
    """Monte Carlo over volume and density; returns mean, 5th and 95th percentile of mass in grams."""
    rho_mu, rho_sig = DENSITY[name]
    v = volume_ml * (1 + rng.normal(0, sigma_v, n))
    rho = rho_mu * (1 + rng.normal(0, rho_sig, n))
    m = v * rho
    return m.mean(), *np.percentile(m, [5, 95])

print(f"{'food':16s} {'V mL':>6s} {'mean g':>7s} {'5%':>6s} {'95%':>6s} {'rel. width':>10s}")
for name, vol in [("cooked rice", 220), ("mashed potato", 150), ("grilled chicken", 120), ("green salad", 300), ("pasta, cooked", 250), ("soup", 300)]:
    m, lo, hi = grams(vol, name)
    print(f"{name:16s} {vol:6d} {m:7.1f} {lo:6.1f} {hi:6.1f} {(hi - lo) / m:10.1%}")

# Quadrature check for one item: sigma_m/m = sqrt(sigma_V^2 + sigma_rho^2)
sv, sr = 0.12, DENSITY["cooked rice"][1]
print(f"rice: quadrature {np.hypot(sv, sr):.3f}")

# Per-class density correction learned from weighed data: rho_hat = sum(m) / sum(V) per class.
true_rho = {"cooked rice": 0.92, "pasta, cooked": 0.58}          # what this kitchen really produces
for name, r in true_rho.items():
    V = rng.uniform(100, 350, 60)
    m = V * r * (1 + rng.normal(0, 0.04, 60))
    est = m.sum() / V.sum()
    print(f"{name}: table {DENSITY[name][0]:.2f}  fitted {est:.3f}  (kitchen truth {r})")
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step><code>DENSITY</code> holds (mean, relative sigma). <code>grams</code> multiplies a noisy volume by a noisy density 20,000 times and returns the mean and a 90% interval.</Walk.Step>
        <Walk.Step>220 mL of rice gives 187 g with a 5 to 95% range of 144 to 233 g, an interval 47% wide. Salad is far worse: 300 mL is 60 g with an interval wider than its mean. Salad is a case for a class prior, not for a better camera.</Walk.Step>
        <Walk.Step>The quadrature check prints 14.4%, and the half width of the simulated interval agrees (47.5% / 3.29 = 14.4%).</Walk.Step>
        <Walk.Step>The last block learns <code>rho = sum(m) / sum(V)</code> per class from 60 weighed portions. The table said 0.85 for rice, this kitchen gives 0.92, and the fit recovers 0.920. That 8% shift is bias that a table would never show.</Walk.Step>
      </Walk>
      <Note kind="warn" label="Learn corrections, not just means">
        <p>A per-class bias term fitted on your own weighed data removes systematic density error, and the spread that remains is the true uncertainty. Check each class separately: pooled data hides that rice is biased up and pasta down.</p>
      </Note>

      <H3>Direct regression to grams</H3>
      <p>
        A network can skip geometry and predict mass from the image or RGB-D directly. The Nutrition5k paper trains networks of this kind on its overhead RGB-D data, and the approach is attractive because it learns density and shape priors implicitly, with no scale step to maintain.
      </p>
      <p>
        The weaknesses are practical: scale and camera height are baked into the training data, so a capture from a different phone or distance is out of distribution and breaks silently, and errors are hard to explain to a user or a debugger. Hybrids get most of both: feed geometry features (the height map, the volume estimate, the scale) into a regressor as inputs, or learn a correction on top of the geometric estimate.
      </p>
      <Table label="Geometric pipeline versus direct regression">
        <thead>
          <tr><th></th><th>Needs scale</th><th>Labeled data needed</th><th>Explainability</th><th>Robust to new cameras</th><th>Typical failure</th></tr>
        </thead>
        <tbody>
          <tr><td>Geometric pipeline</td><td>Yes, explicit</td><td>Small: weighed items for density and validation</td><td>High: every step has a number</td><td>Yes if K and scale are right</td><td>Wrong scale, tilt, hidden volume</td></tr>
          <tr><td><Term id="direct-gram-regression">Direct regression</Term></td><td>No, implicit</td><td>Large: thousands of weighed plates in your capture setup</td><td>Low</td><td>No: breaks off distribution</td><td>Silent bias on new cameras or plates</td></tr>
          <tr><td>Hybrid</td><td>Yes, as a feature</td><td>Medium</td><td>Medium: geometry features inspectable</td><td>Mostly</td><td>Regressor ignores a bad feature</td></tr>
        </tbody>
      </Table>

      <H3>End-to-end evaluation</H3>
      <p>
        Metrics in grams and in percent: MAE, MAPE, bias, per-class errors, and the calibration of the reported interval (does a nominal 90% interval cover 90%?). Split the data by plate, meal, user and device, never by image, so the same meal is not in train and test. Do stage-wise ablations: replace one step with ground truth (an oracle mask, the true scale, the true density) and see how much error disappears. Compare the measured error with the budget from chapter 01. If measured error is far above the budget, some step has a bug.
      </p>
      <Code lang="python" file="evaluate.py">{String.raw`
import numpy as np

rng = np.random.default_rng(1)
classes = ["rice", "chicken", "salad", "pasta", "soup"]
bias = {"rice": 0.04, "chicken": -0.02, "salad": 0.25, "pasta": -0.08, "soup": 0.0}      # per-class systematic error
noise = {"rice": 0.10, "chicken": 0.09, "salad": 0.30, "pasta": 0.12, "soup": 0.07}

rows = []
for c in classes:
    for _ in range(60):
        true_g = rng.uniform(40, 350)
        pred = true_g * (1 + bias[c] + rng.normal(0, noise[c]))
        rows.append((c, int(rng.integers(0, 40)), true_g, pred))                         # (class, meal id, truth, prediction)
cls = np.array([r[0] for r in rows]); meal = np.array([r[1] for r in rows])
y = np.array([r[2] for r in rows]); p = np.array([r[3] for r in rows])

def report(y, p, tag):
    err = p - y
    mae = np.abs(err).mean()
    mape = (np.abs(err) / y).mean()
    bias_g = err.mean()
    bias_pct = (err / y).mean()
    print(f"{tag:10s} MAE {mae:6.1f} g   MAPE {mape:6.1%}   bias {bias_g:+6.1f} g ({bias_pct:+.1%})")

report(y, p, "all items")
for c in classes:
    k = cls == c
    report(y[k], p[k], c)

# Per meal: sum the items of each meal, then score the meal total.
tot_y = np.array([y[meal == m].sum() for m in np.unique(meal)])
tot_p = np.array([p[meal == m].sum() for m in np.unique(meal)])
report(tot_y, tot_p, "per meal")

# Interval calibration: pretend each prediction carries a 90% interval of +/- 1.645 * 12% of the prediction.
half = 1.645 * 0.12 * p
cover = (np.abs(p - y) < half).mean()
print(f"nominal 90% interval covers {cover:.1%} of items")

# Stage-wise ablation: replace one stage by the truth and see how much error disappears.
# Here we model prediction = truth * (1 + e_mask) * (1 + e_scale)^3 * (1 + e_density).
n = 4000
t = rng.uniform(40, 350, n)
e = dict(mask=rng.normal(0, 0.08, n), scale=rng.normal(0, 0.03, n), density=rng.normal(0, 0.12, n))
def mape(**off):
    q = t * (1 + (0 if off.get("mask") else e["mask"])) * (1 + (0 if off.get("scale") else e["scale"])) ** 3 * (1 + (0 if off.get("density") else e["density"]))
    return (np.abs(q - t) / t).mean()
print(f"full pipeline MAPE {mape():.1%}")
for k in e:
    print(f"  oracle {k:8s} -> {mape(**{k: True}):.1%}")
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>The synthetic table has five classes with different bias and noise. Overall MAE is 25.6 g and MAPE 13.3%, a single number that hides the structure.</Walk.Step>
        <Walk.Step>Per class: rice 7.0% and soup 6.3% MAPE, salad 33.2% with a +28.6% bias, pasta -8.0%. Salad is both noisy and biased and needs its own fix.</Walk.Step>
        <Walk.Step>Per meal, items are summed first. MAPE falls to 7.2% as random errors cancel, but the +3.2% bias remains. The meal total looks better than the items, which is why you score both.</Walk.Step>
        <Walk.Step>The nominal 90% interval of 12% of the prediction covers only 77.7% of items, because the real error is class dependent. The interval needs per-class widths.</Walk.Step>
        <Walk.Step>The ablation: the full pipeline is 13.3% MAPE. An oracle density brings it to 9.5%, an oracle mask to 11.8% and an oracle scale to 11.4%. Density has the most to give, as the budget predicted.</Walk.Step>
      </Walk>

      <H3>Shipping on a phone</H3>
      <p>
        Decide what runs where (<Link to="/course/11-shipping-vision">module 11</Link>). The segmenter and the depth model run on the device if they fit the latency budget, using a mobile runtime such as Core ML on iOS or LiteRT or ExecuTorch on Android, with quantization and a smaller input size. The VLM for unusual dishes runs on a server and is called only when the on-device namer is unsure. Plane fit and integration are a few milliseconds of NumPy-style math and run anywhere.
      </p>
      <p>
        Capture UX is half the accuracy. Guide the user to show the whole plate, hold still for a moment, include the reference when one is needed, and confirm the item names before showing grams. Reject blurred frames and photos from too close or too oblique an angle.
      </p>
      <p>
        Monitoring: log capture quality, confidence and every user correction, and use corrections as labels (with consent). Track the error budget in production as drift in correction rates per class and per device. Meal photos are personal: store the minimum, process on device when you can, and say what leaves the phone.
      </p>

      <H3>Where module 01 shows up</H3>
      <p>
        <Link to="/course/01-image-formation">Module 01</Link> sets the camera model: intrinsics and the pinhole give pixel footprints, back-projection <M>{String.raw`X = Z\,K^{-1}(u,v,1)^\top`}</M> gives 3D points, the plane fit gives the height, and a scale error enters volume cubed. Every geometric failure in this case study is a wrong entry in <M>K</M>, a wrong depth, or a wrong plane. The table maps each step to the course.
      </p>
      <Table label="Case study to course map">
        <thead>
          <tr><th>Step</th><th>Course concept</th><th>Module</th><th>The failure it explains</th></tr>
        </thead>
        <tbody>
          <tr><td>Intrinsics, scale</td><td>Pinhole model, K, field of view</td><td><Link to="/course/01-image-formation">01</Link></td><td>Wrong f from EXIF, zoom, crop: lengths and cubed volume</td></tr>
          <tr><td>Reference card or marker</td><td>Homography, RANSAC</td><td><Link to="/course/02-classical-vision">02</Link></td><td>Tilted or small reference, corner noise</td></tr>
          <tr><td>Multi-view capture</td><td>Epipolar geometry, SfM</td><td><Link to="/course/03-multi-view-geometry">03</Link></td><td>Scale ambiguity, occluded sides</td></tr>
          <tr><td>Masks</td><td>Promptable and instance segmentation</td><td><Link to="/course/06-segmentation">06</Link></td><td>Rim pixels, plate leaks, merged items</td></tr>
          <tr><td>Metric depth, plane</td><td>Depth, back-projection, plane fit</td><td><Link to="/course/08-depth-and-3d">08</Link></td><td>Tilt, depth bias, holes on dark food</td></tr>
          <tr><td>Naming</td><td>Vision-language models</td><td><Link to="/course/09-vision-language-models">09</Link></td><td>Wrong label, wrong density</td></tr>
          <tr><td>Shipping</td><td>Deployment, monitoring</td><td><Link to="/course/11-shipping-vision">11</Link></td><td>Latency, drift, privacy</td></tr>
        </tbody>
      </Table>

      <TryIt>
        <li>In <code>density_grams.py</code>, change sigma_v from 0.12 to 0.05 for the salad. Does the interval shrink much? What does that say about where to spend effort?</li>
        <li>In <code>evaluate.py</code>, correct the salad by subtracting its measured bias from its predictions and recompute the per-class MAPE and the interval coverage.</li>
        <li>Add a "device" column to the evaluation table and split the report by it. A good overall number can hide a device that is 10% biased.</li>
      </TryIt>

      <Checks>
        <Check q="Your pipeline's volume error is 12% and density spread is 15%. What is the expected mass error, and which would you work on first?">
          <p>In quadrature: <M>{String.raw`\sqrt{0.12^2 + 0.15^2} = \sqrt{0.0369} = 19.2\%`}</M>. Density holds 0.0225 / 0.0369 = 61% of the variance, volume 39%. Work on density first, by learning per-class corrections from weighed meals. Cutting volume error from 12% to 6% gives 16.2%, and halving density from 15% to 7.5% gives 14.2%.</p>
        </Check>
        <Check q="When would direct regression beat the geometric pipeline, and what data would you need to find out?">
          <p>When capture is controlled (same camera, height and plate type), when the foods defeat explicit geometry (soups, piles with hidden volume, mixed dishes), and when you have thousands of weighed plates from that setup. To find out, hold out whole devices and whole users, compare both methods on the same held-out plates, and also test on a few off-distribution captures (different distance, zoom). Direct regression usually wins in-distribution and loses outside it.</p>
        </Check>
        <Check q="A user retakes the same meal from a different distance and the grams differ by 25%. Which stage do you suspect first, and what test confirms it?">
          <p>Suspect scale. Mass goes with the cube of length, so a 25% difference is a length error of <M>{String.raw`1.25^{1/3} - 1 = 7.7\%`}</M>. Candidates are a wrong focal length at one distance (zoom or lens switching), a metric depth model that is biased with distance, or a plane fit that tilts differently. Test: put a reference card in both photos and compare millimeters per pixel at the plate from the card with what the pipeline assumed. If they differ, the scale step is wrong, and the stage-wise oracle scale ablation confirms the effect on grams.</p>
        </Check>
      </Checks>
    </div>
  )
}
