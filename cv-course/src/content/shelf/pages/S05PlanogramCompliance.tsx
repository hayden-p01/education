import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, M, Math, Note, Refresher, Term, TryIt, Walk } from '../../../components'
import AlignFigure from '../widgets/AlignFigure'
import '../shelf.css'

export default function S05PlanogramCompliance() {
  return (
    <div className="shelf">
      <Refresher>
        <p>
          This chapter combines the three before it: facings from <Link to="/deep/shelf/02-dense-detection#evaluating-counts">chapter 02</Link> (and its count MAE), SKU calls with a margin from <Link to="/deep/shelf/03-sku-recognition#embedding-retrieval-against-a-product-gallery">chapter 03</Link>, and boxes in shelf millimetres from <Link to="/deep/shelf/04-shelf-geometry#from-boxes-to-rows-and-slots">chapter 04</Link>. Precision and recall for the gap rule come from <Link to="/course/05-2-measuring-and-counting#measuring-detectors-precision-recall-map">lesson 05.2</Link>.
        </p>
      </Refresher>
      <H3>What a planogram encodes</H3>
      <p>
        A <Term id="planogram">planogram</Term> is the retailer's plan for a bay. For each row it lists ordered slots, the SKU in each slot, and how many facings each SKU gets. Often it adds shelf height and the dimensions of each product. Formats vary (spreadsheets, vendor exports, XML from space-planning tools), so plan an import step that converts every source into one internal schema. The snippet uses a plain dict: rows of <code>(sku, facings)</code> pairs, plus the bay width and the slot width in millimetres.
      </p>
      <p>
        It is both a target and a prior. As a target, you compare the observed shelf against it. As a prior, it says which SKUs are plausible in a slot, which feeds back into <Link to="/deep/shelf/03-sku-recognition">chapter 03</Link>: if retrieval cannot tell orange juice from apple juice (cosines 0.79 and 0.81) and the slot expects orange, a small bonus for the planned SKU breaks the tie. You must still report the disagreement, because the bonus can hide a real misplacement. Use it to choose among candidates, not to overrule a confident observation.
      </p>
      <p>
        <strong>Versioning matters more than it looks.</strong> A planogram applies to a set of stores and a date range. The commonest false alarm in compliance reporting is comparing a photo against the previous version after a reset, which marks every swapped slot as wrong. Look up the version by store and photo date, and fail loudly if zero or more than one matches.
      </p>
      <Code lang="python" file="planogram.py">{String.raw`
from datetime import date

# one bay of one planogram, as a plain dict: rows of ordered slots, each slot a SKU and a number of facings
PLANOGRAMS = [
    {"id": "PG-12", "valid_from": date(2026, 9, 1), "valid_to": date(2026, 11, 30), "stores": {"S01", "S02"},
     "bay": {"width_mm": 1200, "slot_mm": 100,
             "rows": [[("COLA", 2), ("ZERO", 1), ("OJ", 1), ("APPL", 1), ("CHIP", 1), ("BBQ", 1), ("SOAP", 1)]]}},
    {"id": "PG-13", "valid_from": date(2026, 12, 1), "valid_to": date(2027, 2, 28), "stores": {"S01", "S02"},
     "bay": {"width_mm": 1200, "slot_mm": 100,
             "rows": [[("COLA", 2), ("ZERO", 1), ("APPL", 1), ("OJ", 1), ("CHIP", 1), ("BBQ", 1), ("SOAP", 1)]]}},
]


def planogram_for(store, day):
    """The version that applies to this store on this day: comparing against the wrong version is the commonest false alarm."""
    hit = [p for p in PLANOGRAMS if store in p["stores"] and p["valid_from"] <= day <= p["valid_to"]]
    assert len(hit) == 1, f"{len(hit)} planograms match"
    return hit[0]


def expand(row):
    """[('COLA', 2), ('ZERO', 1)] -> ['COLA', 'COLA', 'ZERO'] one entry per facing/slot."""
    return [sku for sku, n in row for _ in range(n)]


def rerank_with_prior(candidates, planned_sku, bonus=0.03):
    """candidates: [(sku, cosine)]. The planned SKU gets a small bonus; the result still shows both."""
    out = sorted(((s, c + (bonus if s == planned_sku else 0.0)) for s, c in candidates), key=lambda x: -x[1])
    return out, out[0][0] != max(candidates, key=lambda x: x[1])[0]  # changed by the prior?


pg_old, pg_new = planogram_for("S01", date(2026, 11, 20)), planogram_for("S01", date(2026, 12, 2))
print(pg_old["id"], expand(pg_old["bay"]["rows"][0]))
print(pg_new["id"], expand(pg_new["bay"]["rows"][0]))
planned = expand(pg_new["bay"]["rows"][0])[4]  # slot 4 expects OJ in the new version (APPL and OJ were swapped)
cands = [("APPL", 0.81), ("OJ", 0.79), ("CHIP", 0.20)]
ranked, changed = rerank_with_prior(cands, planned)
print("slot 4 expects", planned, "->", [(s, round(c, 2)) for s, c in ranked], "prior changed the answer:", changed)
`}</Code>
      <p>
        The new version swaps orange and apple juice. A photo taken on 20 November is compared with PG-12, a photo from 2 December with PG-13. In the new version slot 4 expects orange: the prior moves it from 0.79 to 0.82, above apple's 0.81, and the code reports that the prior changed the answer so a reviewer can see it.
      </p>

      <H3>Matching observed to planned layout</H3>
      <p>
        The observed row is a list of SKU calls in <M>x</M> order. The planned row is a list in slot order. Comparing slot by slot is fragile: if one product is missing in the middle, every later observed item shifts by one position and every later slot looks wrong. Instead treat the two lists as strings and align them, as in sequence alignment (Needleman-Wunsch) or the Levenshtein edit distance. Each alignment step is one of four things: a <strong>match</strong>, a <strong><Term id="sequence-alignment">substitution</Term></strong> (the wrong product is there), an <strong>insertion</strong> (an extra observed product that the plan does not have) or a <strong>deletion</strong> (a planned product that is missing). A swap of two neighbours is a fifth, cheaper step if you allow transposition. Let <M>o_i</M> be observed item <M>i</M> and <M>p_j</M> be planned item <M>j</M>:
      </p>
      <Math label="(1)">{String.raw`D[i][j] = \min\begin{cases} D[i-1][j-1] + \operatorname{sub}(o_i, p_j) \\ D[i-1][j] + \text{gap} \\ D[i][j-1] + \text{gap} \end{cases}`}</Math>
      <p>
        <M>D[i][j]</M> is the cheapest cost of aligning the first <M>i</M> observed items with the first <M>j</M> planned ones. The first row and column are <M>{String.raw`D[i][0] = i \cdot \text{gap}`}</M> and <M>{String.raw`D[0][j] = j \cdot \text{gap}`}</M>. After filling the table, trace back from <M>D[n][m]</M> to read off the operations. The figure runs the algorithm on a row of 8: it fills the table row by row, then traces back and draws the alignment between the two lanes.
      </p>
      <AlignFigure />
      <p>
        Pick the first row, "swap, extra and missing": the observed row has Apple before Orange (a swap, cost 1), a stray MINT facing (an extra item, cost 1) and the BBQ chips missing (cost 1), so <M>D[8][8] = 3</M>. A slot-by-slot comparison would call 4 of 8 slots wrong, while alignment reports three real problems. Pick the second row, "one product missing mid-row": the observed list has 7 items and the plan 8; alignment finds exactly one missing item and matches the other 7.
      </p>
      <p>
        <strong>Costs.</strong> The figure uses unit costs so the table is readable. In production, make the substitution cost depend on similarity: <M>{String.raw`\operatorname{sub}(o, p) = 1 - \cos(\mathbf{e}_o, \mathbf{e}_p)`}</M> or a small confusion-based cost for known lookalikes, so that mistaking Cola for Cola zero is cheap, and mistaking Cola for chips is not. Make the gap cost depend on the facing width of the missing item, so a missing wide product costs more than a missing narrow one. This makes the alignment robust to a few wrong SKU calls from stage 2.
      </p>
      <Code lang="python" file="align.py">{String.raw`
import numpy as np


def align(obs, plan, sim, gap=1.0):
    """Needleman-Wunsch / weighted Levenshtein between observed and planned SKU lists.
    Substitution cost is 1 - similarity, so a lookalike flavour is a cheap mistake and a different product is not."""
    n, m = len(obs), len(plan)
    D = np.zeros((n + 1, m + 1))
    D[:, 0] = np.arange(n + 1) * gap
    D[0, :] = np.arange(m + 1) * gap
    sub = lambda a, b: 0.0 if a == b else 1.0 - sim.get((a, b), sim.get((b, a), 0.0))
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            D[i, j] = min(D[i - 1, j - 1] + sub(obs[i - 1], plan[j - 1]), D[i - 1, j] + gap, D[i, j - 1] + gap)
    ops, i, j = [], n, m
    while i or j:
        if i and j and np.isclose(D[i, j], D[i - 1, j - 1] + sub(obs[i - 1], plan[j - 1])):
            ops.append(("match" if obs[i - 1] == plan[j - 1] else "wrong", obs[i - 1], plan[j - 1]))
            i, j = i - 1, j - 1
        elif i and np.isclose(D[i, j], D[i - 1, j] + gap):
            ops.append(("extra", obs[i - 1], None))
            i -= 1
        else:
            ops.append(("missing", None, plan[j - 1]))
            j -= 1
    return D[n, m], ops[::-1]


sim = {("COLA", "ZERO"): 0.9, ("OJ", "APPL"): 0.85, ("CHIP", "BBQ"): 0.9}
plan = ["COLA", "COLA", "ZERO", "OJ", "APPL", "CHIP", "BBQ", "SOAP"]
obs = ["COLA", "COLA", "ZERO", "APPL", "CHIP", "BBQ", "SOAP"]  # one OJ missing in the middle

cost, ops = align(obs, plan, sim)
print(f"alignment cost {cost:.2f}")
for op in ops:
    print("  ", op)

naive = sum(o != p for o, p in zip(obs, plan))
print(f"slot by slot: {naive} of {len(plan)} slots wrong; alignment: {sum(o[0] != 'match' for o in ops)} of {len(ops)} steps not a match")

# label per planned slot
labels = {}
j = 0
for kind, o, p in ops:
    if kind in ("match", "wrong", "missing"):
        labels[j] = {"match": "correct", "wrong": "misplaced", "missing": "missing"}[kind]
        j += 1
print("per slot:", [labels[k] for k in range(len(plan))])
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step><code>sub</code> returns 0 for equal SKUs and <code>1 − similarity</code> for a known lookalike pair. Unknown pairs cost 1.</Walk.Step>
        <Walk.Step>The double loop fills <code>D</code> with the three-way minimum from equation (1).</Walk.Step>
        <Walk.Step>The traceback walks from the end. A diagonal step with matching cost is a match or a wrong product, a step up is an extra observed item, and a step left is a missing planned item. Ties prefer the diagonal.</Walk.Step>
        <Walk.Step>On the row with one missing product, the cost is 1.00 and the only non-match is <code>("missing", None, "OJ")</code>. Slot by slot, 4 of 8 slots would be flagged.</Walk.Step>
        <Walk.Step>The last loop turns the alignment into per-slot labels: correct, misplaced, missing. Extra items attach to the gap between two slots. "Unknown" is a fifth label for observed items that retrieval refused to name.</Walk.Step>
      </Walk>
      <p>
        When recognition margin is low (<Link to="/deep/shelf/03-sku-recognition">chapter 03</Link> returns a candidate set), use the best-case substitution cost over the candidate set. An item that could be orange or apple, in a slot that expects orange, then costs 0 and is labeled "correct, low confidence". This is how the planogram resolves what the image cannot.
      </p>

      <H3>Out-of-stock and gap detection</H3>
      <p>
        A <strong>gap</strong> is an empty span along a row, in rectified shelf coordinates (<Link to="/deep/shelf/04-shelf-geometry">chapter 04</Link>), wider than a minimum facing, where the shelf back or a peg is visible. Measuring width in millimetres makes the rule portable: a gap of 110 mm in a row of 100 mm slots is one missing facing. A gap of 310 mm is three.
      </p>
      <GoesWrong
        title="Slot and gap widths measured in pixels"
        symptom={<>The same shelf is judged differently from the left and the right end of the bay. A gap that is one missing facing at the near end reads as "less than a slot" at the far end, so out-of-stock alerts appear on one side of every photo.</>}
        cause={<>Perspective changes the pixel width of a fixed object. In the synthetic bay of chapter 04 (24 degrees of yaw) a 100 mm slot is 22.7 px wide at the left end, 28.2 px in the middle and 34.6 px at the right end, so any single "one slot is N pixels" rule is wrong somewhere.</>}
        fix={<>Convert boxes and gaps to rectified shelf millimetres with the chapter 04 homography, and compare widths there against the planogram slot width. Keep the pixel image for display only.</>}
      />
      <Code lang="python" file="gaps.py">{String.raw`
import numpy as np


def find_gaps(boxes_mm, row_y_mm, bay_w_mm, min_gap_mm=60.0):
    """Empty spans along one row, in shelf millimetres. boxes_mm: (N, 2) arrays of [x1, x2] on this row."""
    xs = boxes_mm[np.argsort(boxes_mm[:, 0])]
    edges = [(0.0, 0.0)] + [tuple(b) for b in xs] + [(bay_w_mm, bay_w_mm)]
    gaps = []
    for (a1, a2), (b1, b2) in zip(edges[:-1], edges[1:]):
        if b1 - a2 >= min_gap_mm:
            gaps.append((a2, b1))
    return [(float(a), float(b)) for a, b in gaps]


def classify_gap(gap, planned_sku, det_score_near, density_in_gap, shelf_back_visible):
    """Combine the evidence into out-of-stock, probable detector miss, or unknown."""
    width = gap[1] - gap[0]
    if not shelf_back_visible or density_in_gap > 0.3:
        return "check: something fills the gap"  # density map sees texture, or the shelf back is hidden
    if det_score_near > 0.15:
        return "check: weak detection inside the gap"
    if planned_sku is None:
        return f"empty space ({width:.0f} mm), nothing planned"
    return f"out-of-stock: {planned_sku} ({width:.0f} mm)"


boxes = np.array([[0, 95], [100, 190], [200, 290], [400, 495], [500, 590], [700, 790], [800, 890]], float)
bay_w = 1200.0
g = find_gaps(boxes, 236.0, bay_w)
print("gaps (mm):", g)
planned = {100: "ZERO", 300: "OJ", 600: "APPL", 900: "CHIP"}  # planned slot starts
for a, b in g:
    sku = next((s for x0, s in planned.items() if a - 5 <= x0 < b), None)
    near = 0.3 if a > 800 else 0.05  # a faint detector blob near the second gap
    dens = 0.02 if a < 600 else 0.05
    print((int(a), int(b)), "->", classify_gap((a, b), sku, near, dens, True), "| slot capacity", int((b - a) // 100), "facings")
`}</Code>
      <p>
        The first two gaps (110 mm each) coincide with planned slots, no detector score, no density: they are reported as <Term id="out-of-stock">out-of-stock</Term> for Orange and Apple. The third gap, 310 mm wide at the end of the row, has a faint detector response inside it (score 0.3), so it is not declared out-of-stock but sent to check. This is the key distinction: <strong>true out-of-stock</strong> versus <strong>not detected</strong>. Evidence for a real gap: the shelf back is visible, the detector score near the gap is low, the density map is near zero inside it, and the planogram expects a product there. Evidence against: texture or color inside the gap, a weak detection, or a gap right next to a region of low image quality.
      </p>
      <GoesWrong
        title="Edge cases reported as stock-outs or products"
        symptom={<>Alerts for out-of-stock appear where a facing was only pulled forward, at bay ends next to a divider, or under dark shadows from the shelf above, and a shadow is sometimes counted as a dark product.</>}
        cause={<>The rule sees a hole or a dark blob in the front view. A pulled-forward facing leaves a hole behind it that looks like a gap from the side but not from the front. A bay-end gap can be the edge plus a divider.</>}
        fix={<>Put each of these cases, with a photo, in the test set before trusting the alerts, and send gaps next to a divider, a shadow or a weak detection to review.</>}
      />

      <H3>Share of shelf and facings</H3>
      <p>
        <Term id="share-of-shelf">Share of shelf</Term> is the brand's share of the space. By facings:
      </p>
      <Math label="(2)">{String.raw`\text{share}_{\text{facings}}(b) = \frac{\text{facings}(b)}{\sum_{b'} \text{facings}(b')}, \qquad \text{share}_{\text{width}}(b) = \frac{\sum_{i \in b} w_i}{\sum_i w_i}`}</Math>
      <p>
        When products have different widths, linear share (by millimetres) is fairer: a brand with four wide facings has more shelf than one with four narrow ones. Define the denominator before you compute anything: category, bay, store or chain. And handle unknown products explicitly. Dropping them from the denominator inflates every brand's share; leaving them in deflates it. Report both, or give bounds.
      </p>
      <Code lang="python" file="share.py">{String.raw`
import numpy as np
from collections import defaultdict

# detections already rectified: (brand, sku, width_mm); "unknown" is kept, not dropped
rows = {
    0: [("A", "A1", 90), ("A", "A1", 90), ("A", "A2", 90), ("B", "B1", 100), ("B", "B1", 100), ("unknown", "?", 95)],
    1: [("A", "A3", 140), ("B", "B2", 140), ("B", "B2", 140), ("C", "C1", 80), ("C", "C1", 80), ("C", "C1", 80)],
}
facings, width = defaultdict(int), defaultdict(float)
for items in rows.values():
    for brand, sku, w in items:
        facings[brand] += 1
        width[brand] += w
tf, tw = sum(facings.values()), sum(width.values())
print("brand  facings  share(facings)  width(mm)  share(width)")
for b in sorted(facings):
    print(f"{b:>7} {facings[b]:>7} {facings[b] / tf:>14.1%} {width[b]:>10.0f} {width[b] / tw:>12.1%}")

known_f = tf - facings["unknown"]
print(f"share of A excluding unknown from the denominator: {facings['A'] / known_f:.1%} (including: {facings['A'] / tf:.1%})")
lo, hi = facings["A"] / tf, (facings["A"] + facings["unknown"]) / tf
print(f"bounds on A if every unknown were A: {lo:.1%} to {hi:.1%}")
`}</Code>
      <p>
        With 12 facings (one unknown), brand A has 4 facings, a facing share of 33.3 percent and a width share of 33.5 percent. Brand B has the same facing share but 39.2 percent of the width, because its facings are wider. Dropping the unknown raises A to 36.4 percent. If the unknown product was A, its share would be 41.7 percent, so the honest report for A is a point value with the bounds 33.3 to 41.7 percent. Aggregate over bays and photos using the de-duplication from <Link to="/deep/shelf/04-shelf-geometry">chapter 04</Link>, so overlap regions do not count twice.
      </p>

      <H3>Reporting and confidence</H3>
      <p>
        A report that says "compliance 87 percent" is not enough. It should carry an uncertainty. Give each slot a confidence, the probability its label is right, from the detection score and the recognition margin: <M>{String.raw`p_{\text{slot}} \approx p_{\text{det}} \cdot p_{\text{rec}}`}</M>. Roll the slots up to a bay-level interval by simulation, as in the script.
      </p>
      <Code lang="python" file="confidence.py">{String.raw`
import numpy as np

rng = np.random.default_rng(0)
# per-slot probability that the report for the slot is right = detection score x recognition confidence
n_slots = 40
p_det = np.clip(rng.normal(0.96, 0.04, n_slots), 0.5, 1)
p_rec = np.clip(rng.normal(0.93, 0.08, n_slots), 0.4, 1)
p = p_det * p_rec

# bay-level expected errors and a Monte Carlo 90 percent interval on the number of correct slots
sims = (rng.random((20000, n_slots)) < p).sum(axis=1)
lo, hi = np.percentile(sims, [5, 95])
print(f"expected correct slots {p.sum():.1f} of {n_slots}; 90% interval {lo:.0f} to {hi:.0f}")

# review threshold from costs: review when expected cost of a wrong report exceeds the cost of a review
cost_review, cost_wrong = 1.0, 12.0  # in minutes of human time or money, your units
expected_wrong = (1 - p).sum()
print(f"expected wrong slots {expected_wrong:.2f}; review if > {cost_review / cost_wrong:.2f} -> {'REVIEW' if expected_wrong > cost_review / cost_wrong else 'auto-accept'}")
`}</Code>
      <p>
        For 40 slots the expected number of correct slots is 35.8, with a 90 percent interval of 33 to 39. That is the honest statement: "36 of 40 slots right, give or take 3". The expected number of wrong slots is 4.2.
      </p>
      <p>
        <strong><Term id="review-routing">Review routing</Term>.</strong> Send a bay to a human when the expected cost of a wrong report is larger than the cost of a review: <M>{String.raw`\mathbb{E}[\text{wrong slots}] \cdot c_{\text{wrong}} > c_{\text{review}}`}</M>. With a review costing 1 minute and a wrong slot 12 minutes of downstream cost (a replenishment mistake, a rep re-visit), the threshold on expected wrong slots is 1/12 = 0.08. The bay above has 4.2 expected wrong slots, so it is reviewed: with a threshold this low everything gets reviewed, so either the confidence is too pessimistic, the costs are off, or the pipeline is not accurate enough to run unattended. Tune the threshold on audited bays until review volume is manageable.
      </p>
      <p>
        What the report contains: the compliance percentage with its interval; a gap list with row, slot and width; misplaced SKUs with the expected and observed SKU; share of shelf with bounds; and photo thumbnails with overlays (boxes, SKUs, slot grid) so a manager can audit any line in one click.
      </p>

      <TryIt>
        <li>In the alignment figure, switch to "wrong product (substitution)" and press Step through the traceback. Which step type appears, and what is the distance?</li>
        <li>In <code>align.py</code>, delete the similarity entries and change the observed row so ZERO is called COLA. How does the cost change compared with calling it CHIP?</li>
        <li>In <code>gaps.py</code> set the density in the third gap to 0.0 and the near-score to 0.05. What is the label now?</li>
        <li>In <code>confidence.py</code> change <code>cost_wrong</code> to 100. What happens to the review decision, and what does it say about where to spend effort?</li>
      </TryIt>

      <Note kind="key" label="In practice">
        <ul>
          <li>Align observed and planned rows as sequences, with substitution costs from SKU similarity, so one missing product is one error.</li>
          <li>Work in rectified millimetres for every width, gap and share.</li>
          <li>Call a gap out-of-stock only when several signals agree, and route the rest to review.</li>
          <li>Report each number with an interval and the planogram version it was compared against.</li>
        </ul>
      </Note>
      <FurtherReading
        items={[
          { title: 'Jurafsky and Martin, "Speech and Language Processing", chapter 2: edit distance', href: 'https://web.stanford.edu/~jurafsky/slp3/2.pdf', why: 'A clear walk through minimum edit distance and its alignment traceback, the algorithm behind the matching step.' },
        ]}
      />
      <Checks>
        <Check q="One product is missing in the middle of a row. Why does naive slot-by-slot comparison mark the rest of the row wrong, and how does alignment fix it?">
          <p>Observed item <M>i</M> is compared with planned slot <M>i</M>. After a missing product every observed item sits one slot too early, so each is compared with the wrong planned SKU. In the snippet, 4 of 8 slots are flagged wrong when only one product is missing. A single gap turns into a cascade.</p>
          <p>Alignment allows a deletion step (cost 1): it skips the planned slot that has no observed partner and then returns to matching on the diagonal for every item after it. The result is one "missing" and seven matches, so a single real problem yields a single error.</p>
        </Check>
        <Check q="How do you tell a real out-of-stock from a missed detection?">
          <p>Combine four pieces of evidence: is the shelf back or a peg visible inside the gap (an empty shelf has a recognizable texture), is the detector score near the gap low or is there a weak response, does the density map integrate to near zero over the gap, and does the planogram expect a product there. If all four agree, report out-of-stock. If the detector has a weak response or the density map has mass, report "check" and route to review rather than alerting the store.</p>
          <p>Validate the rule against audited bays: count the false out-of-stock alerts per 1,000 bays and the true gaps you failed to flag, and set the thresholds from the cost of each. A false alert annoys a store manager, a missed gap loses sales, so they are not symmetric.</p>
        </Check>
        <Check q="Choose a review threshold for low-confidence bays. What costs enter the choice?">
          <p>Review a bay if the expected cost of a wrong report exceeds the cost of a review. The costs are: the human review time (1 minute in the example), the downstream cost of each wrong slot (12 minutes: a wrong replenishment, a rep revisit, a bad compliance score), and the volume you can staff. The threshold on expected wrong slots is <M>{String.raw`c_{\text{review}} / c_{\text{wrong}}`}</M> = 1/12 = 0.08.</p>
          <p>Then check the review volume. If that sends every bay to review, the confidence estimate is too pessimistic, or the pipeline needs improvement before it can run unattended. Calibrate the confidence on audited bays (does 90 percent confidence mean 90 percent right?) and re-pick the threshold. In practice you set it to hit a review budget, such as 10 percent of bays.</p>
        </Check>
      </Checks>
    </div>
  )
}
