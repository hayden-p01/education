import { Link } from 'react-router-dom'
import { Check, Checks, Code, Fig, FurtherReading, GoesWrong, H3, M, Note, Refresher, Table, Term, TryIt, Walk } from '../../../components'

function RimFigure() {
  // circular rim seen at elevation 60 degrees: minor/major = sin(60) = 0.866
  return (
    <svg viewBox="0 0 640 210" role="img" aria-label="Left: a plate seen from straight above is a circle. Right: seen at 60 degrees above the table it is an ellipse whose minor axis is 0.87 of the major axis.">
      <circle className="s-panel" cx={150} cy={105} r={90} />
      <circle className="s-box" cx={150} cy={105} r={62} />
      <ellipse className="s-acc" cx={110} cy={95} rx={28} ry={20} />
      <ellipse className="s-heat" cx={185} cy={118} rx={22} ry={16} />
      <text className="t t-s mid" x={150} y={205}>90 deg: b / a = 1</text>
      <ellipse className="s-panel" cx={470} cy={105} rx={120} ry={104} />
      <ellipse className="s-box" cx={470} cy={105} rx={83} ry={72} />
      <ellipse className="s-acc" cx={435} cy={98} rx={28} ry={17} />
      <ellipse className="s-heat" cx={500} cy={118} rx={22} ry={14} />
      <line className="s-line s-dash" x1={350} y1={105} x2={590} y2={105} />
      <line className="s-line s-dash" x1={470} y1={1} x2={470} y2={209} />
      <text className="t t-s mid" x={470} y={205}>60 deg: b / a = sin 60 = 0.87</text>
    </svg>
  )
}

export default function D02FindingTheFood() {
  return (
    <div className="food">
      <Refresher>
        <p>
          Masks come from the promptable models of <Link to="/course/06-2-segment-anything#segment-anything-sam-sam-2-sam-3">lesson 06.2</Link>, and turning a mask into a measurement is <Link to="/course/06-2-segment-anything#from-masks-to-measurements">its last section</Link>. Cleaning them uses <Link to="/course/02-1-filters-and-edges#morphology-and-connected-components">morphology and connected components</Link>. Naming uses <Link to="/course/04-2-transformers-and-pretraining#clip-and-image-text-embeddings">CLIP embeddings</Link> and the <Link to="/course/09-vision-language-models#wiring-an-encoder-to-an-llm">vision-language models</Link> of module 09. The goal is the item masks that <Link to="/deep/food/01-problem-and-error-budget#an-error-budget">the error budget</Link> calls area.
        </p>
      </Refresher>
      <H3>Plates, bowls and mixed dishes</H3>
      <p>
        First decide what an item is, because that is the unit you estimate. On a plate with a chicken breast, rice and beans, each separate food is an item and each gets a mask, a label and a volume. In a stew, a curry or a mixed salad the ingredients are not separable from above. Do not pretend otherwise: define the unit as "the dish" and give it a density for the mixture (a soup is nearly water, a chunky stew is not).
      </p>
      <p>
        The container helps. A round plate or bowl rim is a circle in the world and an ellipse in the image. A circle seen at elevation <M>{String.raw`\theta`}</M> above the table has axis ratio <M>{String.raw`b/a = \sin\theta`}</M>, so a rim ratio of 0.87 means about 60 degrees, and 1.0 means straight down. Fitting the rim with <code>cv2.fitEllipse</code> gives you an independent estimate of the camera angle, a size reference if the plate diameter is known (for example 26 cm for a dinner plate), and a good set of table-plane pixels for <Link to="/deep/food/04-volume">chapter 04</Link>.
      </p>
      <Fig caption={<><strong>The rim as a viewing-angle gauge.</strong> The same plate from straight above and from 60 degrees. The ellipse axis ratio is <M>{String.raw`\sin\theta`}</M>, so measuring it tells you the camera elevation.</>}>
        <RimFigure />
      </Fig>
      <p>Hard cases to plan for:</p>
      <ul>
        <li><strong>Sauces and pools of liquid.</strong> Thin and reflective. Volume is small, the mask is large, and the depth is unreliable.</li>
        <li><strong>Garnish.</strong> A few herbs add mask area but almost no mass. Exclude by class.</li>
        <li><strong>Overlap and stacking.</strong> A chicken breast lying on rice hides the rice beneath. The hidden part is a volume problem (<Link to="/deep/food/04-volume">chapter 04</Link>).</li>
        <li><strong>Dark plates and dark food.</strong> Low contrast hurts masks and depth together.</li>
      </ul>

      <H3>Promptable masks for food</H3>
      <p>
        Lessons <Link to="/course/06-1-segmentation-models">06.1</Link> and <Link to="/course/06-2-segment-anything">06.2</Link> cover the models. For food, the useful modes are: point or box prompts with <Term id="sam-2">SAM 2</Term> (a click on the rice returns a mask), automatic mask generation that returns every region and leaves you to filter, and noun-phrase prompts with SAM 3, which returns all instances that match a short phrase such as "rice" or "grilled chicken". The two-stage alternative is a detector first (Grounding DINO or a YOLO model gives boxes) and a segmenter second. If you have labeled food masks, a fine-tuned instance segmenter (Mask R-CNN, Mask2Former) is the most predictable choice for a closed set.
      </p>
      <p>
        SAM 2 with a click, in the image predictor API. With <code>multimask_output=True</code> it returns three candidates at different granularity (sub-part, part, whole), which suits food because "rice" may be one grain, a spoon-sized scoop or the whole pile. This needs weights and was only compile-checked.
      </p>
      <Code lang="python" file="sam_prompts.py">{String.raw`
# needs: pip install git+https://github.com/facebookresearch/sam2 (weights download from Hugging Face on first run)
import numpy as np
import torch
from PIL import Image
from sam2.sam2_image_predictor import SAM2ImagePredictor

img = np.array(Image.open("plate.jpg").convert("RGB"))             # your photo, RGB
predictor = SAM2ImagePredictor.from_pretrained("facebook/sam2-hiera-large")

with torch.inference_mode():
    predictor.set_image(img)                                       # runs the heavy image encoder once
    # one positive click on the rice, one negative click on the plate rim
    masks, scores, _ = predictor.predict(
        point_coords=np.array([[310, 420], [120, 80]]),
        point_labels=np.array([1, 0]),
        multimask_output=True,                                     # 3 candidates: sub-part, part, whole
    )
rice = masks[np.argmax(scores)].astype(bool)
print(rice.sum(), "pixels")
`}</Code>
      <p>SAM 3 takes noun phrases and returns every matching instance. It needs a CUDA GPU and gated checkpoints, so it is compile-checked here.</p>
      <Code lang="python" file="sam3_prompt.py">{String.raw`
# needs: SAM 3 from github.com/facebookresearch/sam3 (pip install -e .), gated checkpoints on Hugging Face, a CUDA GPU
from PIL import Image
from sam3.model_builder import build_sam3_image_model
from sam3.model.sam3_image_processor import Sam3Processor

model = build_sam3_image_model()
processor = Sam3Processor(model)

state = processor.set_image(Image.open("plate.jpg").convert("RGB"))
for phrase in ["rice", "grilled chicken", "green beans"]:
    out = processor.set_text_prompt(state=state, prompt=phrase)    # all instances matching the noun phrase
    masks, boxes, scores = out["masks"], out["boxes"], out["scores"]
    print(phrase, len(scores), "instances")
`}</Code>
      <p>
        Whatever model you use, raw masks need post-processing before they are items: opening and closing, then keeping one <Term id="connected-components">connected component</Term>. The script below stubs the model with synthetic masks that have the typical problems: a plate mask, specks on the boundary, and a duplicate fragment of one item. It cleans each mask with morphology and connected components, drops plate leaks and duplicates, resolves overlaps, and prints per-item area.
      </p>
      <Code lang="python" file="masks_to_items.py">{String.raw`
import cv2
import numpy as np

H, W = 240, 320
rng = np.random.default_rng(1)

# Stub for a promptable segmenter (SAM-style): returns a list of boolean masks.
# We fake three food items, a plate that SAM also returns, and one noisy over-split fragment.
def fake_segmenter(img):
    yy, xx = np.mgrid[:H, :W]
    plate = (xx - 160) ** 2 + (yy - 120) ** 2 < 105 ** 2
    rice = (xx - 120) ** 2 / 45 ** 2 + (yy - 125) ** 2 / 38 ** 2 < 1
    chicken = (xx - 205) ** 2 / 38 ** 2 + (yy - 110) ** 2 / 28 ** 2 < 1
    beans = (xx - 175) ** 2 / 30 ** 2 + (yy - 170) ** 2 / 14 ** 2 < 1
    chicken_frag = (xx - 222) ** 2 + (yy - 112) ** 2 < 12 ** 2     # duplicate of part of the chicken
    # add salt-and-pepper noise to the masks, as a real model leaves at borders
    out = []
    for m in (plate, rice, chicken, beans, chicken_frag):
        m = m.copy()
        flip = rng.random(m.shape) < 0.004
        out.append(np.logical_xor(m, flip))
    return out

img = np.zeros((H, W, 3), np.uint8)
masks = fake_segmenter(img)
names = ["plate", "rice", "chicken", "beans", "chicken_frag"]

def clean(mask, k=5):
    m = mask.astype(np.uint8) * 255
    ker = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, ker)     # remove isolated specks
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, ker)    # fill pinholes
    n, lab, stats, _ = cv2.connectedComponentsWithStats(m, connectivity=8)
    if n <= 1:
        return np.zeros_like(mask)
    big = 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA])  # keep the largest component
    return lab == big

masks = [clean(m) for m in masks]
areas = [int(m.sum()) for m in masks]
plate_area = areas[0]

items = []
for name, m, a in zip(names[1:], masks[1:], areas[1:]):
    # drop masks that are almost the whole plate (plate leak) or tiny
    if a > 0.8 * plate_area or a < 150:
        continue
    # drop a mask mostly covered by an already accepted, larger one (duplicate / fragment)
    dup = any((m & k["mask"]).sum() > 0.6 * a for k in items)
    if dup:
        print(f"drop {name}: overlaps an accepted item")
        continue
    items.append(dict(name=name, mask=m, area=a))

# Resolve overlaps between kept masks: the pixel goes to the item with the smaller area
# (small items are usually on top of large ones).
owner = np.full((H, W), -1)
order = sorted(range(len(items)), key=lambda i: -items[i]["area"])
for i in order:
    owner[items[i]["mask"]] = i

for i, it in enumerate(items):
    it["mask"] = owner == i
    it["area"] = int(it["mask"].sum())
    print(f"{it['name']:8s} area = {it['area']:5d} px   share of plate = {it['area'] / plate_area:5.1%}")
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step><code>fake_segmenter</code> stands in for SAM. Swap it for the list of boolean masks your model returns; nothing below depends on where they came from.</Walk.Step>
        <Walk.Step><code>clean</code> opens (removes specks), closes (fills pinholes), and keeps the largest 8-connected component. A mask must be one blob before you integrate over it.</Walk.Step>
        <Walk.Step>The plate and any mask covering more than 80% of the plate area are dropped. A mask that is more than 60% inside an accepted one is a duplicate or fragment (here <code>chicken_frag</code>).</Walk.Step>
        <Walk.Step>The ownership map assigns each contested pixel to exactly one item, so no pixel is counted in two volumes. Here smaller items are painted last because they are usually on top.</Walk.Step>
        <Walk.Step>The final areas, 5352, 3320 and 1298 px, are what the label step and the volume step receive. At about 0.14 mm per pixel (from <Link to="/deep/food/01-problem-and-error-budget">chapter 01</Link>) real masks are far larger. Work at reduced size for the model and map masks back.</Walk.Step>
      </Walk>
      <Note kind="warn" label="Rim and shadow pixels">
        <p>Masks near the plate rim and in shadow are where segmenters disagree. For a tall item the rim pixels carry the most height, so a mask that is too tight there costs volume fast. Check this with the sensitivity test at the end of the chapter.</p>
      </Note>
      <GoesWrong
        title="A mask that includes the plate rim"
        symptom="The height map shows a ring of positive height around the food and volume reads high, most of all for flat items. In a synthetic example a 25 mm dome of rice (335 mL) whose mask runs out to a plate rim 12 mm above the plate floor reads 410 mL, 22% too high."
        cause="A click near the edge returns a plate-sized region, or a mask was grown by dilation. The rim stands above the plate floor, so each rim pixel counts as food of that height."
        fix="Label the plate as its own class and subtract it, drop masks that cover most of the plate, and erode item masks away from the fitted rim ellipse before integrating. Plot the height map under each mask: a ring of constant height at the border is the signature."
      />

      <H3>Naming items: classifier, retrieval or VLM</H3>
      <p>Each mask becomes a crop and the crop needs a name. There are three designs, and they trade closed-set accuracy against flexibility.</p>
      <Table label="Naming designs">
        <thead>
          <tr><th>Design</th><th>Strength</th><th>Weakness</th><th>Cost per item</th></tr>
        </thead>
        <tbody>
          <tr><td>Crop classifier (Food-101-style classes)</td><td>Fast, calibrated on its classes</td><td>Closed set, weak on regional dishes</td><td>Milliseconds, on device</td></tr>
          <tr><td><Term id="embedding-retrieval">Embedding retrieval</Term> (CLIP or SigLIP against a gallery)</td><td>Open set, add a food by adding gallery items</td><td>Needs a good gallery, near-duplicate names confuse it</td><td>Milliseconds, on device</td></tr>
          <tr><td>VLM with structured output</td><td>Handles unusual dishes, can state preparation</td><td>Latency, can hallucinate, needs validation</td><td>Hundreds of ms to seconds, usually server</td></tr>
        </tbody>
      </Table>
      <p>Retrieval first. Embed the gallery text once, embed each crop at run time, and take the top-k by cosine similarity. This needs weights and was only compile-checked.</p>
      <Code lang="python" file="clip_retrieval.py">{String.raw`
# needs: pip install transformers torch (downloads openai/clip-vit-base-patch32 on first run)
import torch
from transformers import CLIPModel, CLIPProcessor

model = CLIPModel.from_pretrained("openai/clip-vit-base-patch32").eval()
proc = CLIPProcessor.from_pretrained("openai/clip-vit-base-patch32")

gallery = ["cooked white rice", "fried rice", "grilled chicken breast", "mashed potatoes", "green salad", "spaghetti with tomato sauce"]
with torch.no_grad():
    t = model.get_text_features(**proc(text=[f"a photo of {g}" for g in gallery], return_tensors="pt", padding=True))
    t = t / t.norm(dim=-1, keepdim=True)

def name_crop(pil_crop, k=3):
    with torch.no_grad():
        f = model.get_image_features(**proc(images=pil_crop, return_tensors="pt"))
        f = f / f.norm(dim=-1, keepdim=True)
    sim = (f @ t.T).squeeze(0)
    p = sim.mul(100).softmax(-1)                                   # CLIP's learned temperature is about 100
    top = p.topk(k)
    return [(gallery[i], round(float(s), 3)) for s, i in zip(top.values, top.indices)]
`}</Code>
      <p>
        A <Term id="vision-language-model">VLM</Term> (<Link to="/course/09-vision-language-models">module 09</Link>) is the fallback for items the gallery misses. Ask for JSON, validate it, and treat low confidence as a user question rather than an answer. The stub below runs as written and shows the wrapper that you keep whichever model you plug in.
      </p>
      <Code lang="python" file="vlm_naming.py">{String.raw`
import json

SCHEMA_PROMPT = """You see one cropped food item. Reply with JSON only:
{"name": str, "state": "raw"|"cooked"|"fried"|"baked"|"other", "confidence": 0..1, "alternatives": [str, str]}"""

def call_vlm(image_bytes: bytes, prompt: str) -> str:
    # Stub: swap in your VLM client (local Qwen-VL class model or a hosted API). Returns text.
    return '{"name": "fried rice", "state": "fried", "confidence": 0.62, "alternatives": ["cooked white rice", "pilaf"]}'

def name_item(image_bytes: bytes, min_conf: float = 0.7):
    raw = call_vlm(image_bytes, SCHEMA_PROMPT)
    try:
        d = json.loads(raw)
        assert isinstance(d["name"], str) and 0 <= float(d["confidence"]) <= 1
    except (json.JSONDecodeError, KeyError, AssertionError, ValueError):
        return {"status": "retry", "raw": raw}
    status = "auto" if d["confidence"] >= min_conf else "ask_user"
    return {"status": status, "top": [d["name"], *d["alternatives"]], **d}

print(name_item(b""))
`}</Code>
      <p>
        Uncertainty is part of the interface. Return the top-k with confidences, let the user confirm, and log every confirmation: it becomes labels. A VLM can also be distilled into a classifier once it has labeled enough of your traffic.
      </p>

      <H3>Food taxonomies and nutrition databases</H3>
      <p>
        A name is not yet an entry. "Chicken" must become a database item with a preparation state: raw, grilled, fried or breaded chicken differ in energy per 100 g and in density. Maintain a synonym map ("fries" to "french fries"), a state field and a portion unit table. Public food composition databases give energy and macronutrients per 100 g, and some list grams per cup or per piece, which is the bridge to density in <Link to="/deep/food/05-grams-and-evaluation">chapter 05</Link>.
      </p>
      <p>
        <Term id="food-taxonomy">Taxonomy</Term> design is a trade. Coarse classes ("rice dish") are easier to predict but hide a wide density spread, so they cost mass accuracy later. Fine classes ("basmati rice, boiled") are more accurate in grams and harder to predict. Choose the granularity where the density spread inside a class falls below the other errors in the budget, then check it with data.
      </p>

      <H3>Evaluating segmentation for volume</H3>
      <p>
        <Term id="mask-iou">Mask IoU</Term> is a proxy. What you care about is volume. Measure it directly: erode and dilate each mask by 1 and 2 px and recompute volume with your height map. The script shows why the answer depends on the shape. A straight-sided cake and a dome have the same footprint, but eroding the cake mask by 1 px loses 6% of its volume, and the dome only 1.6%, because the dome is low near its rim.
      </p>
      <Code lang="python" file="mask_sensitivity.py">{String.raw`
import cv2
import numpy as np

# Two items of the same footprint on a table, 1 px = 3 mm: a straight-sided cake (40 mm tall) and a flat dome.
H, W, MM = 160, 160, 3.0
yy, xx = np.mgrid[:H, :W]
r = np.hypot(xx - 80, yy - 80)
R = 30.0                                              # radius in pixels (90 mm)
height_cake = np.where(r < R, 40.0, 0.0)
height_dome = np.where(r < R, 40.0 * np.sqrt(np.clip(1 - (r / R) ** 2, 0, 1)), 0.0)   # ellipsoid cap, 40 mm high

def volume_ml(height, mask):
    return (height * mask).sum() * MM * MM / 1000.0    # mm^3 -> mL

mask = r < R
ker = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
for name, hmap in [("cake", height_cake), ("dome", height_dome)]:
    v0 = volume_ml(hmap, mask)
    row = [f"{name}: V = {v0:6.1f} mL"]
    for k in (-2, -1, 1, 2):
        m = mask.astype(np.uint8)
        m = cv2.dilate(m, ker, iterations=k) if k > 0 else cv2.erode(m, ker, iterations=-k)
        # a dilated mask also takes in table pixels, where the height map is about 0; keep their real height
        row.append(f"{k:+d}px {volume_ml(hmap, m > 0) / v0 - 1:+.1%}")
    print("  ".join(row))
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>Both items have a 30 px radius and a 40 mm peak height. One pixel is 3 mm, so the cake is 1011 mL and the dome 678 mL.</Walk.Step>
        <Walk.Step>Erosion removes rim pixels. The cake rim is at full height, so 2 px costs 11.8%. The dome rim is low, so 2 px costs 4.3%.</Walk.Step>
        <Walk.Step>Dilation adds nothing here because the true height outside the mask is zero. In a real photo the dilated ring includes shadow and plate rim where the height map is not zero, so test with your real depth.</Walk.Step>
      </Walk>
      <p>
        Track three things per item: mask IoU, boundary F-score, and this volume change. Score naming and segmentation separately so you know which step to fix: a perfect mask with the wrong label and a perfect label on a bad mask are different bugs.
      </p>

      <TryIt>
        <li>In <code>masks_to_items.py</code>, raise the speck probability from 0.004 to 0.02. Which step stops the specks from joining a mask, and what happens to the areas if you remove the opening?</li>
        <li>Change the dome in <code>mask_sensitivity.py</code> to a flat disc of height 10 mm. How does the 2 px erosion change?</li>
        <li>Fit an ellipse to a plate photo of your own with <code>cv2.fitEllipse</code> and compute <M>{String.raw`\arcsin(b/a)`}</M>. Compare with the camera angle you intended.</li>
      </TryIt>
      <Note kind="key" label="In practice">
        <ul>
          <li>Define the item before you segment: separable foods get masks, a stew gets one dish-level mask and one mixture density.</li>
          <li>Treat every raw mask as a proposal: clean it, drop plate leaks and duplicates, and give each pixel to one item.</li>
          <li>Return top-k names with confidences and ask the user when unsure. Log the confirmations, because they become labels.</li>
          <li>Score masks by volume change under 1 to 2 px of erosion, not by IoU alone, and score naming separately.</li>
        </ul>
      </Note>
      <FurtherReading
        items={[
          { title: 'SAM 2: Segment Anything in Images and Videos (Ravi et al., 2024)', href: 'https://arxiv.org/abs/2408.00714', why: 'the promptable model used in the click example, and how its prompts and multi-mask output work.' },
          { title: 'A Large-Scale Benchmark for Food Image Segmentation (Wu et al., 2021)', href: 'https://arxiv.org/abs/2105.05409', why: 'introduces FoodSeg103 and shows why ingredient-level food masks are hard.' },
        ]}
      />

      <Checks>
        <Check q="A bowl of curry with rice on one side: what are the items you would estimate, and why might the curry volume be harder than the rice volume?">
          <p>Two items: the rice and the curry. The curry is a liquid in a bowl, so its top surface is flat, its volume depends on the bowl's inner shape (which you do not see), and its density is that of a sauce with chunks. Rice stands as a pile whose top surface the height map does see, with a density you can look up. For the curry you would use the bowl rim and a bowl-shape prior rather than the height map alone.</p>
        </Check>
        <Check q="When would you choose embedding retrieval over a fixed-class classifier for naming?">
          <p>When the set of foods changes or is long-tailed: regional dishes, a menu that updates, restaurant-specific items. Retrieval grows by adding gallery examples with no retraining, and it returns similarities you can threshold. A fixed classifier is better when the classes are stable and you have many labeled crops per class, because it is trained on exactly your decision boundary.</p>
        </Check>
        <Check q="How could you measure whether a 2-pixel mask error matters for your volume estimate?">
          <p>Erode and dilate each predicted mask by 2 px, recompute the volume from the same height map, and report the relative change per class. In the cake and dome example, 2 px of erosion moves volume by 11.8% and 4.3%. If those changes are small next to your budget (for example 10% area), mask boundaries are not your bottleneck. If they are large, spend effort on boundary quality for tall items.</p>
        </Check>
      </Checks>
    </div>
  )
}
