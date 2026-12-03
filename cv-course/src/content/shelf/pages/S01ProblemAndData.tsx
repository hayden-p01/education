import { Link } from 'react-router-dom'
import { Check, Checks, Code, Fig, FurtherReading, GoesWrong, H3, Note, Refresher, Table, Term, TryIt, Walk, useUid } from '../../../components'
import '../shelf.css'

function PipelineFigure() {
  const uid = useUid()
  const stages = [
    { x: 8, title: '1 Detect', ch: 'chapter 02', out: 'boxes + scores', fail: 'missed box: false gap' },
    { x: 168, title: '2 Recognize', ch: 'chapter 03', out: 'SKU + similarity', fail: 'wrong SKU: false swap' },
    { x: 328, title: '3 Rectify', ch: 'chapter 04', out: '3x3 H, row and slot', fail: 'bad H: slots shift' },
    { x: 488, title: '4 Compare', ch: 'chapter 05', out: 'slot labels, report', fail: 'old plan: false alarm' },
  ]
  return (
    <Fig
      wide
      caption={
        <>
          <strong>The four stages of the shelf counter.</strong> Each box is a separate module with a typed output, so you can test it alone. The magenta line under each box is the typical failure, and it
          travels downstream: a missed box (stage 1) becomes a false gap in stage 4.
        </>
      }
    >
      <svg viewBox="0 0 640 250" role="img" aria-label="Four stages in a row: detect, recognize, rectify, compare, with the data each passes on and the typical failure under each.">
        <defs>
          <marker id={`${uid}a`} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={7} markerHeight={7} orient="auto">
            <path className="ah-acc" d="M0,0 L10,5 L0,10 z" />
          </marker>
        </defs>
        <rect className="s-pend" x={4} y={6} width={632} height={46} />
        <text className="t t-s" x={12} y={26}>input: one phone photo of a bay, or a fixed-camera frame</text>
        <text className="t t-s" x={12} y={44}>plus: planogram for this store and date, SKU gallery</text>
        {stages.map((s, i) => (
          <g key={s.title}>
            <rect className="s-acc" x={s.x} y={78} width={144} height={58} rx={6} />
            <text className="t t-b" x={s.x + 10} y={100}>{s.title}</text>
            <text className="t t-s" x={s.x + 10} y={120}>{s.ch}</text>
            {i < 3 && <line className="s-lineacc" x1={s.x + 144} y1={107} x2={s.x + 160} y2={107} markerEnd={`url(#${uid}a)`} />}
            <text className="t t-s" x={s.x + 2} y={158}>passes on:</text>
            <text className="t" x={s.x + 2} y={176} style={{ fontSize: 11 }}>{s.out}</text>
            <line className="s-lineheat" x1={s.x + 2} y1={192} x2={s.x + 142} y2={192} />
            <text className="t t-heat" x={s.x + 2} y={212} style={{ fontSize: 10.5 }}>{s.fail}</text>
          </g>
        ))}
        <text className="t t-s" x={12} y={240}>output: per bay, row and slot: SKU, facings, gaps, compliance, confidence</text>
      </svg>
    </Fig>
  )
}

export default function S01ProblemAndData() {
  return (
    <div className="shelf">
      <Refresher>
        <p>
          This chapter uses the task ladder from <Link to="/course/00-the-map#the-task-ladder">module 00</Link> to turn a business ask into a task, the lens and pinhole picture from <Link to="/course/01-1-the-camera-model#the-pinhole-model">lesson 01.1</Link> to reason about pixels per product, and the labeling and held-out evaluation habits from <Link to="/course/11-shipping-vision#data-first-collection-and-labeling">module 11</Link>.
        </p>
      </Refresher>
      <H3>What the retailer wants to know</H3>
      <p>
        "How many products are on the shelf?" sounds like one question. It is at least three, and a CV system can answer each of them with a different accuracy.
      </p>
      <ul>
        <li><strong><Term id="facing">Facings</Term>.</strong> The number of product fronts you can see on the shelf. A shelf with 12 cola bottles in a row has 12 facings if they are side by side and 1 facing if they are stacked behind each other.</li>
        <li><strong><Term id="sku">SKUs</Term>.</strong> The number of distinct products (stock keeping units). Those 12 bottles could be 3 SKUs: 6 classic, 4 zero, 2 cherry.</li>
        <li><strong>Gaps.</strong> Empty shelf space, measured in millimetres or in slots. A gap is where a product should be and is not.</li>
      </ul>
      <p>
        A photo gives you these three directly. It does not give you units. Depth hides stock: a facing with five packs behind it looks exactly like a facing with one pack behind it. So the counter reports facings and gaps, and you must say so to the customer on day one. "Out of stock" in this chapter means "the facing is empty", which is what a photo can show.
      </p>
      <GoesWrong
        title='The contract says "count products"'
        symptom={<>The dashboard shows 14 cola facings and the customer's own stock count says 56 bottles. They call it a 75 percent undercount, and every later accuracy review turns into an argument about the unit.</>}
        cause={<>A front photo shows one pack per facing. Packs stacked behind the front row are invisible, so no model, however good, can count units from this viewpoint.</>}
        fix={<>Pin the word to facings, SKUs or gaps in writing, and state an accuracy target for each. If the customer needs units, offer facings times the planned depth and label it an assumption, or propose a different sensor.</>}
      />
      <p>
        The business questions map onto those three counts. <strong><Term id="on-shelf-availability">On-shelf availability</Term></strong> needs gaps against the <Term id="planogram">planogram</Term>. <strong><Term id="share-of-shelf">Share of shelf</Term></strong> against a competitor needs facings per brand, or linear width per brand (<Link to="/deep/shelf/05-planogram-compliance">chapter 05</Link>). <strong><Term id="planogram-compliance">Planogram compliance</Term></strong> needs SKU per slot. <strong>Price-tag presence</strong> needs a second object class. Each has a different tolerance: a category manager can live with share of shelf within 2 points, but an on-shelf-availability alert for a single missing facing needs near-perfect gap detection.
      </p>
      <p>
        Turn the ask into a spec before you write any model code. A workable output record is one row per facing: <code>bay_id, row, slot, sku_id, facing_count, confidence</code>, plus a bay-level summary. Write the accuracy target per bay ("count within ±5 percent on 90 percent of bays"), the turnaround ("report within 10 minutes of upload") and what happens when confidence is low ("route to a human"). This is the task framing from <Link to="/course/00-the-map">module 00</Link>: you pick the lowest rung of the task ladder that answers the question. Counting facings is detection. Naming the SKU adds recognition. Telling a gap from a missed box adds geometry.
      </p>

      <H3>Capture: phone photos versus fixed cameras</H3>
      <p>
        Two capture styles dominate. A <strong>field rep with a phone</strong> photographs each bay on a visit. It is cheap to start, the photos are high resolution (12 MP and up), and the app can guide the shooter. But the viewpoint changes every time, glare and motion blur appear, and bays are sometimes cut off. <strong>Fixed shelf cameras</strong> give a repeatable viewpoint, so one calibrated homography per bay works and the model can specialise. They cost money to install, cover only a few metres of shelf per camera, and are blind between visits of the people who maintain them.
      </p>
      <Table label="Phone photos versus fixed cameras">
        <thead>
          <tr><th>Property</th><th>Phone photo</th><th>Fixed camera</th></tr>
        </thead>
        <tbody>
          <tr><td>Viewpoint</td><td>varies per shot, needs a homography each time</td><td>fixed, one homography per bay</td></tr>
          <tr><td>Resolution</td><td>12 MP, 4032 x 3024 typical</td><td>often 2 to 8 MP, lens fixed</td></tr>
          <tr><td>Frequency</td><td>per visit, weekly or less</td><td>every few minutes</td></tr>
          <tr><td>Cost</td><td>rep time, no hardware</td><td>installation per bay</td></tr>
          <tr><td>Main risks</td><td>blur, glare, partial bays, shooter variance</td><td>shoppers, lighting flicker, camera drift</td></tr>
        </tbody>
      </Table>
      <p>
        The number that decides whether detection works is <strong>pixels per product</strong>. Suppose a 2 m wide bay is photographed edge to edge at 4032 px wide. That is 2.0 px per millimetre on the shelf front. A 70 mm wide facing is then 140 px wide, plenty. But the detector will not see 4032 px. If you resize the photo to a 640 px model input, the scale is 640 / 4032 = 0.159 and the facing shrinks to 22 px. Chapter 02 shows why that is too small and how tiling fixes it. The sampling and pinhole story behind this is in <Link to="/course/01-1-the-camera-model#the-pinhole-model">lesson 01.1</Link>: a pixel on the sensor covers more shelf the farther you stand, so ask the rep to stand close enough that the pack fronts are at least 100 px wide in the original photo.
      </p>
      <p>
        Plan for the failure modes now, because each costs a label rule or an app feature later. Specular glare on shrink wrap hides the pack art. Shoppers walk through the frame. A wide-angle lens bends the shelf edges (barrel distortion from <Link to="/course/01-1-the-camera-model#lens-distortion">lesson 01.1</Link>). Fluorescent flicker bands the image. Price-tag strips run along the shelf edge and cover the bottom of the packs. For phone capture, put guidance in the app: a framing overlay, a blur check (variance of the Laplacian below a threshold means "retake"), and a coverage check that the whole bay is in view.
      </p>

      <H3>The label spec</H3>
      <p>
        The label spec is a short document that tells annotators what to draw. It is the most important artifact in the project because every model error that is a label inconsistency is invisible to loss curves. The core rule: <strong>one box per facing, tight on the visible product front, plus a SKU id from the catalog</strong>.
      </p>
      <p>
        Occlusion needs an explicit rule. A common one: label a facing if at least half of its front is visible, and set an <code>occluded</code> flag instead of deleting the box when it is partly hidden. Truncated boxes (cut by the photo edge) get a <code>truncated</code> flag. Price tags, shelf talkers and empty pegs are either a separate class or an ignore region. The particular choice matters less than applying it consistently, since a detector learns whatever the annotators did.
      </p>
      <Table label="Label spec checklist">
        <thead>
          <tr><th>Rule</th><th>Good example</th><th>Bad example</th></tr>
        </thead>
        <tbody>
          <tr><td>Box tightness</td><td>edges touch the visible pack front, shadow excluded</td><td>box includes the shelf lip or the neighbour's edge</td></tr>
          <tr><td>Occlusion threshold</td><td>half or more of the front visible: label, flag occluded</td><td>label only when 100 percent visible, or label guessed packs</td></tr>
          <tr><td>Price tags</td><td>separate class, or ignore region over the strip</td><td>tag included inside the product box</td></tr>
          <tr><td>SKU id source</td><td>catalog id (barcode or internal id) picked from a list</td><td>free-text name typed by the annotator</td></tr>
          <tr><td>Unknown product</td><td>class <code>unknown</code> with a note, queued for the catalog team</td><td>forced into the nearest known SKU</td></tr>
          <tr><td>Truncation</td><td>box clipped to the photo edge, flag truncated</td><td>box extended past the image or dropped</td></tr>
        </tbody>
      </Table>
      <p>
        Test the spec before labeling the dataset. Have two annotators label the same 50 images, then measure two things: box agreement as IoU (continuous coordinates, as in the course conventions) and SKU agreement on matched boxes. The snippet below does it on synthetic annotators who differ in one thing only, the occlusion threshold.
      </p>
      <Code lang="python" file="label_agreement.py">{String.raw`
import numpy as np


def iou(a, b):
    ix = max(0.0, min(a[2], b[2]) - max(a[0], b[0]))
    iy = max(0.0, min(a[3], b[3]) - max(a[1], b[1]))
    inter = ix * iy
    return inter / ((a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - inter)


def match(A, B, thr=0.5):
    """Greedy one-to-one matching of two annotators' boxes by IoU. Returns pairs and unmatched counts."""
    pairs, used = [], set()
    for i, a in enumerate(A):
        cand = [(iou(a["box"], b["box"]), j) for j, b in enumerate(B) if j not in used]
        if cand and max(cand)[0] >= thr:
            v, j = max(cand)
            pairs.append((i, j, v))
            used.add(j)
    return pairs, len(A) - len(pairs), len(B) - len(pairs)


rng = np.random.default_rng(0)
truth = [{"box": [i * 60.0, 0, i * 60.0 + 55, 100], "sku": i % 5, "visible": rng.uniform(0.2, 1.0)} for i in range(40)]


def annotate(visible_thr, jitter):
    out = []
    for t in truth:
        if t["visible"] >= visible_thr:  # the occlusion rule decides who labels what
            b = np.array(t["box"]) + rng.normal(0, jitter, 4)
            out.append({"box": b.tolist(), "sku": t["sku"] if rng.random() > 0.03 else (t["sku"] + 1) % 5})
    return out


A = annotate(0.5, 1.5)   # annotator 1: label if half is visible
B = annotate(0.35, 1.5)  # annotator 2 is more generous
pairs, only_a, only_b = match(A, B)
print(f"A: {len(A)} boxes, B: {len(B)} boxes; matched {len(pairs)}, only A {only_a}, only B {only_b}")
print(f"mean IoU of matched pairs {np.mean([p[2] for p in pairs]):.3f}")
print(f"SKU agreement on matched pairs {np.mean([A[i]['sku'] == B[j]['sku'] for i, j, _ in pairs]):.1%}")
print(f"count disagreement for this bay: {abs(len(A) - len(B))} facings ({abs(len(A) - len(B)) / len(A):.0%})")
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step><code>match</code> pairs boxes greedily by IoU with a 0.5 floor. Boxes without a partner are the disagreement: one annotator labeled a facing the other skipped.</Walk.Step>
        <Walk.Step><code>annotate</code> applies the occlusion rule (visible fraction at or above a threshold), adds box jitter, and swaps the SKU 3 percent of the time to mimic honest mistakes.</Walk.Step>
        <Walk.Step>The generous annotator labels more boxes. The count differs even though both followed "a" rule. That gap is a count bias baked into your training data, so write the threshold down.</Walk.Step>
      </Walk>
      <p>
        Tooling: label in CVAT or Label Studio, pre-label with a trained detector so annotators correct instead of draw, and keep the SKU field a dropdown fed from the catalog. Labeling practice, QA and version control for datasets are in <Link to="/course/11-shipping-vision">module 11</Link>.
      </p>

      <H3>Datasets and data volume</H3>
      <p>
        <strong><Term id="sku-110k">SKU-110K</Term></strong> is the public benchmark for dense retail detection: shelf images with class-agnostic boxes, many per image and very crowded. It is good for pretraining the box head, because it teaches the detector what a facing looks like. It says nothing about SKU identity, and it is not your stores, your lighting or your packaging. Treat it as a warm start, not as a test set.
      </p>
      <p>
        You need an in-domain set. For the test split, <strong><Term id="store-level-split">hold out whole stores</Term></strong>, not random images. Photos from the same store share lighting, fixtures and often the same bays on consecutive visits, so a random split leaks: the model looks good because it has memorized store-specific appearance. The snippet makes the leak visible with a model that can only memorize the store.
      </p>
      <Code lang="python" file="store_split.py">{String.raw`
import numpy as np
from sklearn.model_selection import GroupShuffleSplit

rng = np.random.default_rng(0)
n_img = 600
store = rng.integers(0, 30, n_img)  # 30 stores, 20 photos each on average
# store-specific appearance: a lighting offset the model can memorise
feature = rng.normal(0, 1, n_img) + 2.0 * np.sin(store)
target = (feature > 0).astype(int)


def nearest_store_mean_accuracy(train, test):
    """A 'model' that only memorises the average label of each store; it cannot generalise to new stores."""
    means = {s: target[train][store[train] == s].mean() for s in np.unique(store[train])}
    pred = np.array([means.get(s, 0.5) > 0.5 for s in store[test]])
    return float((pred == target[test]).mean())


idx = np.arange(n_img)
rng.shuffle(idx)  # a random image split
rand_train, rand_test = idx[: int(0.8 * n_img)], idx[int(0.8 * n_img):]
gss = GroupShuffleSplit(n_splits=1, test_size=0.2, random_state=0)
g_train, g_test = next(gss.split(idx, groups=store))
print("random image split: stores shared between train and test =", len(set(store[rand_train]) & set(store[rand_test])))
print("group split:        stores shared between train and test =", len(set(store[g_train]) & set(store[g_test])))
print(f"memorising model, random split accuracy {nearest_store_mean_accuracy(rand_train, rand_test):.2f}")
print(f"memorising model, store split accuracy  {nearest_store_mean_accuracy(g_train, g_test):.2f}")
`}</Code>
      <GoesWrong
        title="A random image split on shelf photos"
        symptom={<>Validation accuracy is high and stable, then the first new store gets a much worse count. In the snippet above a model that can only memorize each store's average scores 0.89 on a random split, where all 29 test stores also appear in training, and 0.36 on a split by store.</>}
        cause={<>Photos from one store share lighting, fixtures and often the same bay on consecutive visits. A random split puts near-copies of each test photo into training.</>}
        fix={<>Split by store (for example <code>GroupShuffleSplit</code> with the store id as the group), keep the test stores untouched until the end, and report the metric per store.</>}
      />
      <p>
        Volume rules of thumb, as starting points to check against your own learning curves: a few hundred to a few thousand labeled in-domain photos per store format for the box detector once you start from SKU-110K weights; for SKU recognition, a closed-set classifier wants tens to hundreds of crops per SKU, while retrieval works from 3 to 10 reference images per SKU (<Link to="/deep/shelf/03-sku-recognition">chapter 03</Link>). That asymmetry is why retrieval wins when the catalog has thousands of items and changes weekly.
      </p>
      <p>
        An <strong>active learning loop</strong> keeps labeling cheap: run the detector over new photos, find the ones where it is least certain or where the detector count and a density-map count disagree (<Link to="/deep/shelf/02-dense-detection">chapter 02</Link>), review them in FiftyOne, and label those first. Ten photos chosen this way teach more than a hundred random ones once the easy cases are solved.
      </p>

      <H3>The pipeline at a glance</H3>
      <p>
        The counter is four stages. Stage 1 detects facings (<Link to="/deep/shelf/02-dense-detection">chapter 02</Link>). Stage 2 recognizes the SKU of each crop (<Link to="/deep/shelf/03-sku-recognition">chapter 03</Link>). Stage 3 rectifies the photo to the shelf plane and snaps boxes into rows and slots (<Link to="/deep/shelf/04-shelf-geometry">chapter 04</Link>). Stage 4 compares the observed layout with the planogram and reports (<Link to="/deep/shelf/05-planogram-compliance">chapter 05</Link>). Chapter 06 covers running it in stores.
      </p>
      <PipelineFigure />
      <p>
        Errors compound downstream, and it helps to know how. A missed box (stage 1) is a hole in the row, which stage 4 reads as a gap, so the customer sees a false out-of-stock. A wrong SKU (stage 2) in a slot is a false misplacement. A homography that is off by 4 percent of the bay width (stage 3) shifts every box by half a slot at the far end, so slots go wrong in a block rather than one at a time.
      </p>
      <p>
        Keep the interfaces narrow and testable. Detector: <code>(N, 5)</code> array of box and score. Recognizer: per box, a ranked candidate list with similarities. Geometry: one 3x3 matrix and per-box row and slot. Compare: a list of per-slot labels. Each interface has a unit test with a synthetic input, which is how the Python snippets in this case study work.
      </p>
      <Note kind="key" label="Design rule">
        <p>Evaluate every stage with its own metric (recall at a fixed IoU, SKU top-1, slot assignment accuracy, compliance F1), and the whole system with count MAE per bay on held-out stores. A single end-to-end number hides which stage broke.</p>
      </Note>

      <TryIt>
        <li>In <code>label_agreement.py</code>, change the generous annotator's threshold from 0.35 to 0.5. What happens to "only B" and to the count disagreement? Now raise the box jitter to 6 px and watch the matched count fall when the IoU floor stays at 0.5.</li>
        <li>In <code>store_split.py</code>, set the store feature scale (<code>2.0 * np.sin(store)</code>) to 0. Does the gap between random and group splits close? Why?</li>
        <li>Write the one-paragraph spec for a customer who asks for "stock levels". What do you promise, and what do you refuse to promise?</li>
      </TryIt>

      <Note kind="key" label="In practice">
        <ul>
          <li>Write the unit (facing, SKU or gap) and a per-unit accuracy target into the contract before any modeling.</li>
          <li>Put numeric rules in the label spec (an occlusion threshold, a truncation flag) and measure two-annotator agreement on 50 images first.</li>
          <li>Split train and test by store, and start from SKU-110K weights rather than training the box head from scratch.</li>
          <li>Give each of the four stages its own metric and its own interface so a regression points at one stage.</li>
        </ul>
      </Note>
      <FurtherReading
        items={[
          { title: 'Goldman et al., "Precise Detection in Densely Packed Scenes" (CVPR 2019)', href: 'https://arxiv.org/abs/1904.00853', why: 'The paper that introduced SKU-110K. Section 4 explains how the benchmark was built and why it is hard; chapter 02 reads the method.' },
          { title: 'SKU-110K dataset and code', href: 'https://github.com/eg4000/SKU110K_CVPR19', why: 'The authors\' repository: download instructions, annotation format and the original detector.' },
        ]}
      />
      <Checks>
        <Check q="A customer asks for 'how many bottles are on the shelf'. Which of facings, SKUs or gaps can you deliver from one photo, and which can you not?">
          <p>You can deliver all three as long as the unit is the facing: 14 cola facings, 3 SKUs among them, and 2 gaps of one slot each. A photo shows the front row only, so you cannot deliver the number of bottles, which depends on depth. A facing with a stack of four behind it and one with a single bottle look the same.</p>
          <p>The honest deliverable is "facings and gaps", with a clear statement that units are out of scope. If the customer truly needs units, the options are a deeper-planogram estimate (facings times the planned depth, which is an assumption) or a different sensor.</p>
        </Check>
        <Check q="Why should the test split hold out whole stores rather than random images?">
          <p>Photos from one store share fixtures, lighting, aisle layout and often the same bays photographed on several visits. If images of one store land on both sides of the split, the model can score well by memorizing store-specific appearance, and your test accuracy overstates what a new store gets. In the snippet the memorizing model scores well on the random split and near chance on the store split.</p>
          <p>Production means new stores, so the test set must contain stores the model never saw. Report the metric per store, not pooled, to see the spread.</p>
        </Check>
        <Check q="Your occlusion rule says label a facing if half is visible. What happens to the count and to the box IoU when annotators disagree on that threshold?">
          <p>The count changes, because one annotator labels facings the other skips. In the snippet a 0.35 versus 0.5 threshold leaves several facings labeled by only one annotator, so a bay with 40 facings differs by several, which is far outside a ±5 percent target. This is a bias in the ground truth, not noise: a model trained on the generous labels will count high.</p>
          <p>Box IoU on matched pairs barely changes, because both annotators draw similar boxes for clearly visible facings. The damage is in the unmatched boxes, which is why you measure the count difference and the unmatched share, not only the mean IoU. The fix is a numeric threshold in the spec, a flag for borderline boxes, and a re-check of agreement on 50 images.</p>
        </Check>
      </Checks>
    </div>
  )
}
