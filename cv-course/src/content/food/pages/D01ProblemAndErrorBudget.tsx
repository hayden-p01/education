import { Link } from 'react-router-dom'
import { Check, Checks, Code, Fig, FurtherReading, GoesWrong, H3, M, Math, Note, Refresher, Table, Term, TryIt, Walk, useUid } from '../../../components'
import ErrorBudgetWidget from '../widgets/ErrorBudgetWidget'

const STEPS = [
  ['1 Find and name', 'masks + labels', 'ch. 02'],
  ['2 Metric scale', 'mm per pixel, K', 'ch. 03'],
  ['3 Height map', 'h above the plane', 'ch. 04'],
  ['4 Integrate', 'volume V in mL', 'ch. 04'],
  ['5 Density', 'rho from a table', 'ch. 05'],
  ['6 Sum', 'grams, kcal, macros', 'ch. 05'],
]

function PipelineFigure() {
  const uid = useUid()
  const pos = (i: number) => ({ x: 14 + (i % 3) * 208, y: i < 3 ? 14 : 124 })
  return (
    <svg viewBox="0 0 640 200" role="img" aria-label="Six boxes: find and name items, metric scale, height map, integrate volume, density, sum to grams. Each box lists the artifact it passes on and the chapter that covers it.">
      <defs>
        <marker id={`${uid}a`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={7} markerHeight={7} orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" className="ah-acc" />
        </marker>
      </defs>
      {STEPS.map(([t, a, c], i) => {
        const p = pos(i)
        return (
          <g key={t}>
            <rect className={i < 2 ? 's-acc' : i < 4 ? 's-ok' : 's-heat'} x={p.x} y={p.y} width={190} height={62} rx={6} />
            <text className="t t-b" x={p.x + 12} y={p.y + 24}>{t}</text>
            <text className="t t-s" x={p.x + 12} y={p.y + 42}>{a}</text>
            <text className="t t-s end" x={p.x + 180} y={p.y + 56}>{c}</text>
          </g>
        )
      })}
      {[0, 1, 3, 4].map((i) => (
        <line key={i} className="s-lineacc" x1={pos(i).x + 190} y1={pos(i).y + 31} x2={pos(i).x + 208 - 3} y2={pos(i).y + 31} markerEnd={`url(#${uid}a)`} />
      ))}
      <path className="s-lineacc s-none" d="M620 45 L632 45 L632 100 L109 100 L109 121" markerEnd={`url(#${uid}a)`} />
    </svg>
  )
}

export default function D01ProblemAndErrorBudget() {
  return (
    <div className="food">
      <Refresher>
        <p>
          This chapter leans on the camera model of <Link to="/course/01-1-the-camera-model#the-pinhole-model">lesson 01.1</Link>: a pixel covers <M>{String.raw`Z/f_x`}</M> millimeters at depth <M>Z</M>, where <M>{String.raw`f_x`}</M> is the focal length in pixels from <Link to="/course/01-1-the-camera-model#intrinsics-k">the intrinsics K</Link>. It also uses the map of <Link to="/course/00-the-map#how-the-case-studies-use-the-map">module 00</Link> that places food portions next to the other case studies.
        </p>
      </Refresher>
      <H3>From photo to grams</H3>
      <p>
        A food-portion feature takes one phone photo and returns grams and nutrients per item. You cannot read grams off pixels, so the work splits into six steps. Per item, the core relation is <M>{String.raw`m = \rho \, V`}</M>, mass equals density times volume, and nutrients follow as <M>{String.raw`m \times`}</M> nutrient per gram. Everything before the multiplication exists to produce <M>V</M> in milliliters.
      </p>
      <Fig caption={<><strong>The pipeline and what each step hands on.</strong> Cyan steps are mostly learned perception, lime steps are geometry, magenta steps are lookup and bookkeeping. The chapter column says where the step lives in this case study.</>}>
        <PipelineFigure />
      </Fig>
      <p>
        Two steps are learned and carry model risk: segmentation and naming (lessons <Link to="/course/06-1-segmentation-models">06.1</Link> and <Link to="/course/06-2-segment-anything">06.2</Link>, <Link to="/course/09-vision-language-models">module 09</Link>) and, if you use one, a metric depth network (<Link to="/course/08-1-depth-and-point-clouds#making-depth-metric">lesson 08.1</Link>). Two are plain geometry that you can unit test: fitting the plane and summing height times footprint. The remaining two are tables. That split matters for debugging. A geometry step has a formula for its error, a learned step needs a validation set.
      </p>
      <p>
        A phone photo is the right input because everyone owns one and takes it at the table. It is also a hard one: a single viewpoint, no scale, and the underside of the food is invisible. The camera model of <Link to="/course/01-1-the-camera-model#intrinsics-k">lesson 01.1</Link> sets what you can recover. A 4032 px wide photo from a lens with a 26 mm equivalent focal length (a 36 mm wide frame) has <M>{String.raw`f_x \approx 4032 \cdot 26 / 36 \approx 2912`}</M> px. At 0.40 m from the plate, one pixel covers <M>{String.raw`Z / f_x = 400 / 2912 \approx 0.14`}</M> mm. A 25 cm plate spans about 1800 px, so resolution is not your problem. Scale is.
      </p>

      <H3>Where the error comes from</H3>
      <p>Each step has its own dominant failure. List them before you build, because each one points to a test.</p>
      <ul>
        <li><strong>Area.</strong> Mask boundaries, shadows read as food, garnish, and items that touch. A mask 2 px too small on a 300 px wide item is a 1.3% error in width and about 2.7% in area.</li>
        <li><strong>Height and depth.</strong> Depth model noise, a tilted plane fit, specular sauces and dark food where depth networks guess. Heights are small differences of large depths, so a 5 mm depth error on a 30 mm pile is 17%.</li>
        <li><strong>Scale.</strong> A wrong focal length (digital zoom, a crop), a wrong reference size, or a bias in a metric depth model. Scale enters volume cubed. At 0.40 m a 3% distance error is 12 mm.</li>
        <li><strong>Density.</strong> The same food weighs differently by preparation: loose rice versus rice packed in a bowl, leafy salad versus wet salad. This one is not a vision error and no better camera fixes it.</li>
        <li><strong>Hidden geometry.</strong> The underside, food under other food, air pockets. A height map assumes solid food down to the plate.</li>
        <li><strong>Naming.</strong> A wrong label picks the wrong density and the wrong nutrition entry. Mistaking mashed potato for cauliflower mash changes both.</li>
      </ul>
      <Note kind="warn" label="Scale is cubed">
        <p>If pixels are the only thing you measure, a length error of <M>s</M> scales an area by <M>{String.raw`(1+s)^2`}</M> and a height by <M>{String.raw`(1+s)`}</M>, so a volume by <M>{String.raw`(1+s)^3`}</M>. A 3% scale error is a 9.3% volume error, before any other source.</p>
      </Note>

      <H3>An error budget</H3>
      <p>
        An <Term id="error-budget">error budget</Term> turns the list above into numbers. Write the mass as a product of factors, each carrying a relative error. For small independent relative errors, the relative errors of a product add in quadrature:
      </p>
      <Math label="(1)">{String.raw`\frac{\sigma_m}{m} \approx \sqrt{\sigma_A^2 + \sigma_h^2 + (3\sigma_s)^2 + \sigma_\rho^2}`}</Math>
      <p>
        Here <M>{String.raw`\sigma_A`}</M> and <M>{String.raw`\sigma_h`}</M> are the errors of area and height that remain once scale is accounted for (mask, depth noise, plane tilt), <M>{String.raw`\sigma_s`}</M> is the relative error of a length, and <M>{String.raw`\sigma_\rho`}</M> is the density spread. Scale appears once, as <M>{String.raw`3\sigma_s`}</M>. If you instead measured the area and the height with the scale error already inside them, you would use <M>{String.raw`\sqrt{\sigma_A^2 + \sigma_h^2 + \sigma_\rho^2}`}</M> and add no separate scale term. Doing both counts scale twice.
      </p>
      <p>
        <strong>Worked example.</strong> Take 10% area, 8% height, 3% scale and 15% density. The terms are 10%, 8%, 9% and 15%. Their squares are 100, 64, 81 and 225, which sum to 470, so the total is <M>{String.raw`\sqrt{470} \approx 21.7\%`}</M>. Density dominates with 48% of the variance. Removing it entirely gives <M>{String.raw`\sqrt{245} = 15.7\%`}</M>. Halving it gives 17.4%. Removing the scale term gives only 19.7%: at 3%, scale is cheap to ignore, but at 8% it contributes 24%, more than any other term. The point of the exercise is the ranking, not the third digit.
      </p>
      <GoesWrong
        title="Adding shared errors in quadrature"
        symptom={<>The budget says a 3% focal-length error costs 6.7% of mass, but weighed plates are off by 9% when the phone's <M>{String.raw`f_x`}</M> is 3% wrong. The budget looks healthy and the product drifts.</>}
        cause={<>Quadrature assumes independent errors. Area and height share one scale error <M>s</M>: they scale as <M>{String.raw`2s`}</M> and <M>{String.raw`s`}</M> and move together. Combined in quadrature they give <M>{String.raw`\sqrt{5}\,s = 6.7\%`}</M>, while the true effect is <M>{String.raw`2s + s = 3s = 9\%`}</M>. A shadow that grows the mask and raises the apparent height links area and height in the same way.</>}
        fix={<>Keep scale as its own term <M>{String.raw`3\sigma_s`}</M> outside area and height, as in equation (1). For other shared causes, draw one random number and use it in both factors, as <code>error_budget_mc.py</code> does. The widget below shows the gap.</>}
      />
      <ErrorBudgetWidget />
      <p>
        Check the formula by simulation. This script draws the four errors, builds the mass ratio exactly (with the cube), and compares the spread to equation (1).
      </p>
      <Code lang="python" file="error_budget_mc.py">{String.raw`
import numpy as np

rng = np.random.default_rng(0)
N = 200_000

# One-sigma relative errors of each step (fractions).
sig = dict(area=0.10, height=0.08, scale=0.03, density=0.15)

# Scale-free errors on mask area and on height, plus a linear scale error s.
# A pixel-measured area scales like s^2, a height like s, so the volume scales like s^3.
a = rng.normal(0, sig["area"], N)
h = rng.normal(0, sig["height"], N)
s = rng.normal(0, sig["scale"], N)
rho = rng.normal(0, sig["density"], N)

mass_ratio = (1 + a) * (1 + h) * (1 + s) ** 3 * (1 + rho)
err = mass_ratio - 1

quad = np.sqrt(sig["area"]**2 + sig["height"]**2 + (3 * sig["scale"])**2 + sig["density"]**2)
print(f"quadrature formula : {quad:6.3f}")
print(f"Monte Carlo std    : {err.std():6.3f}")
print(f"Monte Carlo bias   : {err.mean():+6.4f}   (cube makes a small positive bias)")

# What each source costs: set one source to zero and look at the total.
for k in sig:
    v = {**sig, k: 0.0}
    q = np.sqrt(v["area"]**2 + v["height"]**2 + (3 * v["scale"])**2 + v["density"]**2)
    print(f"  without {k:7s}: {q:6.3f}")

# Correlation trap: if you fold scale into area (2s) and height (s) and then treat them
# as independent, you undercount. They share one s, so they add linearly: 2s + s = 3s.
naive = np.sqrt((2 * sig["scale"])**2 + sig["scale"]**2)
print(f"scale only, naive independent: {naive:.4f}   correct: {3 * sig['scale']:.4f}")
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>The four errors are independent Gaussians. <code>mass_ratio</code> multiplies the factors with the exact cube, not the linearised <code>3 s</code>.</Walk.Step>
        <Walk.Step>The Monte Carlo std (0.219) lands within 1% of the formula (0.217). The small positive bias of 0.3% is the nonlinearity of the cube and the product: a Gaussian <code>s</code> gives a skewed <code>(1 + s)^3</code>.</Walk.Step>
        <Walk.Step>The ablation loop zeroes one source at a time. Density is worth 6 points, scale 2 points at this setting, which is the ranking the widget shows.</Walk.Step>
        <Walk.Step>The last line repeats the correlation trap: independent <code>2s</code> and <code>s</code> give 6.7% for <code>s = 3%</code>, against the correct 9.0%.</Walk.Step>
      </Walk>
      <p>
        Use the budget to decide where to spend effort. If density leads, a better depth model gains almost nothing: build a class-level density correction from weighed meals. If scale leads, add a reference object or anchor the depth model. If area and height lead, work on masks and the plane fit (<Link to="/deep/food/04-volume">chapter 04</Link>).
      </p>

      <H3>Datasets and ground truth</H3>
      <p>
        Public data covers parts of the problem and none of it covers your cameras. <strong><Term id="nutrition5k">Nutrition5k</Term></strong> (Google, CVPR 2021) is the main public resource for portion estimation: its repository lists scans of 5,006 plates from Google cafeterias, with overhead RGB-D images, four side-angle videos per plate, a per-ingredient list with mass, and total mass, calories, fat, protein and carbohydrate labels. <strong><Term id="food-101">Food-101</Term></strong> has 101 dish classes and only a class label per image, so it trains a namer, not a weigher. <strong><Term id="foodseg103">FoodSeg103</Term></strong> has pixel masks for ingredients and no mass. Choose a dataset by which step of the <Term id="food-pipeline">pipeline</Term> it can supervise.
      </p>
      <p>
        Ground truth has its own noise. A kitchen scale is accurate to a gram or so but gives the weight of an item only if you weigh it alone, so ingredient labels come from weighing as the plate is built. Volume ground truth comes from 3D scans or water displacement, each with a few percent of error. Nutrients come from recipe lookup, which carries the density-like spread of the database itself. A model that matches labels to 5% has not necessarily measured the food to 5%.
      </p>
      <p>
        Dataset gaps also bite: staged cafeteria plates versus home plates, one cuisine mix, one camera height. Build a validation set of your own from real use early: 100 meals, weighed per item, from the phones and tables your users have.
      </p>
      <GoesWrong
        title="Test plates that also appear in training"
        symptom="Held-out error looks excellent, and weighed plates from real users are much worse. Retakes of one plate and near-identical frames score almost perfectly."
        cause={<>The split was made by image or by frame. Meals are often photographed several times, and in Nutrition5k each plate is scanned again after every added item, so one plate appears as many near-copies. Nutrition5k keeps all scans of an incremental plate on one side of its split for this reason (Section 3.5 of the paper).</>}
        fix={<>Split by plate, then by meal, user and device, so no food or camera setup is in both sets. <Link to="/deep/food/05-grams-and-evaluation#end-to-end-evaluation">Chapter 05</Link> covers the evaluation.</>}
      />

      <H3>What accuracy is useful</H3>
      <p>
        Set the target from the product, not from the model. People estimate portions by eye with errors that are commonly large, and a tracker that is consistently within 15 to 20% per meal is useful for trends. Clinical dosing, such as insulin from carbohydrates, needs far tighter and calibrated intervals, and a photo estimate alone should not drive it.
      </p>
      <p>
        <strong><Term id="bias-versus-variance">Bias versus variance</Term>.</strong> Random error averages out: a 20% per-meal error with independent meals shrinks to about <M>{String.raw`20\%/\sqrt{21} \approx 4.4\%`}</M> on a week of 21 meals. A 10% bias does not shrink at all. For a diet tracker a small constant bias beats nothing but is worse than the same size of noise, because the user sees a drifting trend. Measure bias separately from MAE.
      </p>
      <Table label="Metrics to fix before building">
        <thead>
          <tr><th>Metric</th><th>Definition</th><th>Why</th></tr>
        </thead>
        <tbody>
          <tr><td>MAE (g)</td><td>mean of |pred - true|</td><td>Absolute scale of mistakes, dominated by large dishes</td></tr>
          <tr><td>MAPE (%)</td><td>mean of |pred - true| / true</td><td>Comparable across portion sizes, unstable for tiny items</td></tr>
          <tr><td>Bias (g, %)</td><td>mean of pred - true</td><td>What does not average out over a week</td></tr>
          <tr><td>Per class</td><td>the above per food class</td><td>Salad and rice fail differently</td></tr>
          <tr><td>Per item and per meal</td><td>score items, then summed meals</td><td>Item errors partly cancel in a meal total</td></tr>
        </tbody>
      </Table>

      <TryIt>
        <li>In the calculator, set area 10, height 8, density 15 and sweep the scale from 0 to 10 with Play. At which scale error does the scale bar overtake the density bar?</li>
        <li>Set scale to 10% and read the exact cube against <M>{String.raw`3s`}</M>. How much does linearising understate it?</li>
        <li>In <code>error_budget_mc.py</code>, make <code>area</code> and <code>height</code> share one random draw (correlation 1) and see how the std changes.</li>
      </TryIt>
      <Note kind="key" label="In practice">
        <ul>
          <li>Write the error budget before you build. Spend effort on the largest term, which is usually density, not on a better depth model.</li>
          <li>Keep scale as its own cubed term, and add a reference object or a depth anchor when it leads.</li>
          <li>Collect about 100 weighed meals from your users' phones early, and report bias next to MAE.</li>
          <li>Set the target from the product: 15 to 20% per meal is useful for trends, and it is not accurate enough to dose insulin.</li>
        </ul>
      </Note>
      <FurtherReading
        items={[
          { title: 'Nutrition5k dataset repository (Google Research)', href: 'https://github.com/google-research-datasets/Nutrition5k', why: 'the README lists what each scan contains and how to download it, which tells you which pipeline steps the data can supervise.' },
          { title: 'Im2Calories: Towards an Automated Mobile Vision Food Diary (Meyers et al., ICCV 2015)', href: 'https://openaccess.thecvf.com/content_iccv_2015/papers/Meyers_Im2Calories_Towards_an_ICCV_2015_paper.pdf', why: 'an early end-to-end photo to calories pipeline, and an honest account of how its errors accumulate.' },
        ]}
      />

      <Checks>
        <Check q="With the budget formula, what scale error equals a 10% density error in effect on mass, assuming everything else is zero?">
          <p>Scale enters as <M>{String.raw`3\sigma_s`}</M>, so you need <M>{String.raw`3\sigma_s = 10\%`}</M>, giving <M>{String.raw`\sigma_s = 3.3\%`}</M>. A 3.3% error in length, about 13 mm at 0.40 m or a 3.3% error in a reference card edge, costs as much as a 10% density spread. Using the exact cube, 3.2% gives 10%.</p>
        </Check>
        <Check q="Why would an error that is small per meal but always positive be worse for a diet-tracking product than a larger random error?">
          <p>Independent random errors shrink with the square root of the number of meals: 20% per meal is about 4.4% over 21 meals. A bias does not shrink. A constant +8% adds 8% to the weekly total however many meals you log, and it shifts trends the user acts on. Random noise only loosens each single number.</p>
        </Check>
        <Check q="Which two steps in the pipeline would you test first on your own phone photos, and why?">
          <p>Test scale (intrinsics, reference or metric depth) and naming. Scale enters cubed, so a few percent there becomes 10% of volume, and it varies by phone, zoom and lens switching, which a public dataset cannot cover. Naming is the step where a single wrong label breaks density and nutrition together. Both are cheap to check with 30 weighed plates, and neither shows up in segmentation IoU.</p>
        </Check>
      </Checks>
    </div>
  )
}
