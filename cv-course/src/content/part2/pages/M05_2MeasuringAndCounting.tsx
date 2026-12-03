import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, Refresher, Table, Term, TryIt, Walk } from '../../../components'
import { SahiFigure } from '../widgets/M05Figures'
import { PrCurveBuilder } from '../widgets/M05PrCurve'
import '../widgets/m45.css'

export default function M05_2MeasuringAndCounting() {
  return (
    <div className="m05">
      <Refresher>
        <p>
          Lesson <Link to="/course/05-1-how-detectors-work">05.1</Link> built the pipeline: boxes and <Link to="/course/05-1-how-detectors-work#the-detection-problem">IoU</Link>, one-stage and query-based heads, and <Link to="/course/05-1-how-detectors-work#non-maximum-suppression">non-maximum suppression</Link> to remove duplicates. This lesson asks how to tell whether such a detector is good, and how to get a trustworthy count out of it.
        </p>
      </Refresher>
      <p>
        A detector that looks right on a few images can still fail on the images that matter. Which numbers tell you it is good, why do small and packed objects break it, and when is a count from boxes the wrong tool?
      </p>
      <H3>Measuring detectors: precision, recall, mAP</H3>
      <p>
        To score a detector you first match predictions to ground truth. Sort predictions by score. For each, find the unmatched ground-truth box of the same class with the highest IoU. If that IoU is at least the match threshold (0.5 for "AP50"), the prediction is a <strong>true positive</strong> (TP) and the ground-truth box is used up.
        Otherwise it is a <strong>false positive</strong> (FP), including duplicates of an already matched object. Ground-truth boxes nobody matched are <strong>false negatives</strong> (FN). Then
      </p>
      <Math label="(2)">{String.raw`\text{precision} = \frac{TP}{TP + FP}, \qquad \text{recall} = \frac{TP}{TP + FN}`}</Math>
      <p>
        Both depend on the score threshold. Keep only predictions with score at least <M>{String.raw`t`}</M> and you get one (recall, <Term id="precision-recall">precision</Term>) point. Sweep <M>{String.raw`t`}</M> from high to low and the points trace the precision-recall curve: at a high threshold precision is high and recall is low, and lowering it adds detections, raising recall and usually lowering precision.
        <strong><Term id="average-precision">Average precision</Term></strong> (AP) is the area under that curve. Interpolation details differ between benchmarks. COCO uses 101 recall points <M>{String.raw`r = 0, 0.01, \dots, 1`}</M> and the precision envelope <M>{String.raw`p_{\text{env}}(r) = \max_{r' \ge r} p(r')`}</M>, then AP is the mean of the envelope at those points.
        Build it in the widget: 40 toy detections, 24 ground-truth objects, matches at IoU 0.5 already decided.
      </p>
      <PrCurveBuilder />
      <p>
        <strong><Term id="map">mAP</Term></strong> averages AP over classes. COCO's headline number, mAP@[.5:.95], also averages over ten IoU thresholds 0.50, 0.55, ..., 0.95, which rewards tight boxes: a detector with sloppy boxes scores well at AP50 and poorly at AP75.
        COCO also reports AP for small, medium and large objects, and it caps the number of detections per image (100), which matters if you count hundreds of objects. The NumPy snippet implements matching and AP from scratch so you can read every step.
      </p>
      <Code lang="python" file="map_numpy.py">{String.raw`
import numpy as np

def iou_matrix(a, b):
    """a: (N,4), b: (M,4) xyxy -> (N,M) IoU, continuous coordinates."""
    x1 = np.maximum(a[:, None, 0], b[None, :, 0]); y1 = np.maximum(a[:, None, 1], b[None, :, 1])
    x2 = np.minimum(a[:, None, 2], b[None, :, 2]); y2 = np.minimum(a[:, None, 3], b[None, :, 3])
    inter = np.clip(x2 - x1, 0, None) * np.clip(y2 - y1, 0, None)
    area_a = (a[:, 2] - a[:, 0]) * (a[:, 3] - a[:, 1]); area_b = (b[:, 2] - b[:, 0]) * (b[:, 3] - b[:, 1])
    return inter / (area_a[:, None] + area_b[None, :] - inter)

def match(dets, scores, gts, iou_thr=0.5):
    """Greedy matching in score order. Returns tp flags aligned with detections sorted by score."""
    order = np.argsort(-scores)
    dets, scores = dets[order], scores[order]
    ious = iou_matrix(dets, gts) if len(gts) else np.zeros((len(dets), 0))
    used = np.zeros(len(gts), bool)
    tp = np.zeros(len(dets), bool)
    for i in range(len(dets)):
        if ious.shape[1] == 0:
            break
        cand = np.where(~used, ious[i], -1.0)       # only GT boxes not yet claimed
        j = int(cand.argmax())
        if cand[j] >= iou_thr:
            used[j] = True
            tp[i] = True
    return scores, tp

def average_precision(tp, n_gt):
    """COCO-style: precision envelope sampled at 101 recall points."""
    tpc, fpc = np.cumsum(tp), np.cumsum(~tp)
    recall = tpc / n_gt
    precision = tpc / (tpc + fpc)
    envelope = np.maximum.accumulate(precision[::-1])[::-1]           # monotone, non-increasing
    thresholds = np.linspace(0, 1, 101)
    idx = np.searchsorted(recall, thresholds, side="left")            # first detection reaching each recall
    q = np.zeros(101)
    ok = idx < len(envelope)
    q[ok] = envelope[idx[ok]]
    return q.mean(), recall, precision

rng = np.random.default_rng(0)
gts = np.array([[20, 20, 80, 90], [120, 30, 190, 110], [30, 140, 100, 210], [150, 150, 230, 220]], float)
dets = np.vstack([
    gts + rng.normal(0, 3, gts.shape),          # 4 good detections
    gts[:2] + rng.normal(0, 3, (2, 4)),         # 2 duplicates (FP once the GT is claimed)
    [[200, 20, 260, 70], [10, 220, 50, 250]],   # 2 background boxes
])
scores = np.array([0.95, 0.90, 0.60, 0.85, 0.80, 0.55, 0.70, 0.30])

s, tp = match(dets, scores, gts)
ap, recall, precision = average_precision(tp, len(gts))
print("sorted scores:", s.round(2).tolist())
print("TP flags     :", tp.astype(int).tolist())
print("precision    :", precision.round(2).tolist())
print("recall       :", recall.round(2).tolist())
print(f"AP50 = {ap:.3f}")

# COCO averages this over IoU thresholds 0.50, 0.55, ..., 0.95 (and over classes)
aps = [average_precision(match(dets, scores, gts, t)[1], len(gts))[0] for t in np.arange(0.5, 0.96, 0.05)]
print("AP per IoU threshold:", np.round(aps, 2).tolist())
print(f"AP@[.5:.95] = {np.mean(aps):.3f}")
`}</Code>
      <Code lang="text" file="output">{String.raw`
sorted scores: [0.95, 0.9, 0.85, 0.8, 0.7, 0.6, 0.55, 0.3]
TP flags     : [1, 1, 1, 0, 0, 1, 0, 0]
precision    : [1.0, 1.0, 1.0, 0.75, 0.6, 0.67, 0.57, 0.5]
recall       : [0.25, 0.5, 0.75, 0.75, 0.75, 1.0, 1.0, 1.0]
AP50 = 0.917
AP per IoU threshold: [0.92, 0.92, 0.92, 0.92, 0.92, 0.92, 0.92, 0.63, 0.33, 0.26]
AP@[.5:.95] = 0.764
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>
          <code>match</code> processes detections in score order. <code>np.where(~used, ious[i], -1)</code> hides ground-truth boxes already claimed, so a second detection of the same object becomes a false positive.
        </Walk.Step>
        <Walk.Step>
          <code>average_precision</code> builds cumulative TP and FP counts, so precision and recall are one number per prefix of the sorted list. The reversed cumulative max is the monotone envelope.
        </Walk.Step>
        <Walk.Step>
          <code>np.searchsorted</code> finds, for each of 101 recall levels, the first prefix that reaches it. Recall levels that are never reached get precision 0, which is how missed objects cost AP.
        </Walk.Step>
        <Walk.Step>
          The last lines recompute AP at IoU thresholds 0.50 to 0.95 and average them. As the threshold rises, small box errors flip matches to FP and AP falls.
        </Walk.Step>
      </Walk>
      <GoesWrong
        title="Your mAP does not match the paper's, with the same model"
        symptom="You evaluate a released checkpoint and get 0.92 where the model card says 0.76, or the reverse, and you cannot tell whether your pipeline or your data is at fault."
        cause={<>The two numbers are different metrics. Pascal VOC reports AP at a single IoU of 0.5. COCO's headline averages ten thresholds from 0.5 to 0.95. On the toy detections above the same predictions score AP50 = 0.917 and AP@[.5:.95] = 0.764. Other differences stack on top: the cap of 100 detections per image, the interpolation of the precision curve, and whether small, medium and large objects are pooled.</>}
        fix="Write the protocol next to every number you quote (metric, IoU thresholds, detection cap, dataset split). To compare with a paper, run the official evaluator (pycocotools for COCO) on your predictions in the same box format. Report AP50 and AP75 together so you can see whether the gap is box tightness."
      />
      <Note kind="warn" label="mAP is not your operating point">
        <p>
          A deployed system runs at one score threshold, not along the whole curve. Choose it from the PR curve and the cost of each error: for a safety alarm, pick the threshold that reaches the recall you need and accept the false alarms; for inventory counting, pick the point where FP and FN balance, since both bias the count.
          Detector scores are often poorly calibrated (a 0.9 is not right 90 percent of the time), classes need different thresholds, and the best threshold on your test set can drift when lighting or cameras change.
          Re-tune it on data from the real deployment.
        </p>
      </Note>

      <H3>Small and dense objects</H3>
      <p>
        Small objects fail for compounding reasons. After a stride-32 backbone, a 24 x 24 px product covers less than one feature cell. Its features are diluted with background, shallow high-resolution maps are semantically weak, and, as computed in <Link to="/course/05-1-how-detectors-work#the-detection-problem">the detection problem</Link>, IoU is very sensitive to a pixel of shift.
        Training data also contains few of them, so the loss barely sees them.
      </p>
      <p>
        The fixes follow from the causes. Raise the input resolution (a 24 px object becomes 48 px at 2x). Add a stride-4 (P2) head so small objects have their own fine-grained map. Use more anchors or queries so a dense cluster has enough candidates.
        Augment with mosaic (four images in one) and copy-paste so small instances show up often during training.
      </p>
      <p>
        The brute-force fix is <strong><Term id="sliced-inference">sliced inference</Term></strong>, as implemented by the SAHI library. Cut the high-resolution image into overlapping tiles, run the detector on each at its native scale, shift each tile's boxes by the tile offset <M>{String.raw`(x_0, y_0)`}</M> back into full-image coordinates, and merge them.
        The overlap matters: an object cut by a tile border gives a truncated box in one tile, so the overlap should be at least the size of your largest object. In the other tile it appears whole, and the merge must keep the whole box and drop the fragment. Seams are also where duplicate boxes appear, which is why the merge step is not optional.
      </p>
      <SahiFigure />
      <Code lang="python" file="sahi_tiles.py">{String.raw`
import numpy as np
import torch
from torchvision.ops import box_iou, nms

def tile_origins(size, tile, overlap):
    """Start offsets along one axis so tiles of length \`tile\` overlap by \`overlap\` (fraction) and cover \`size\`."""
    stride = int(tile * (1 - overlap))
    xs = list(range(0, max(size - tile, 0) + 1, stride))
    if xs[-1] + tile < size:
        xs.append(size - tile)            # last tile snaps to the border
    return xs

H, W, T, OV = 2000, 4000, 1000, 0.2
xs, ys = tile_origins(W, T, OV), tile_origins(H, T, OV)
print("x offsets:", xs, " y offsets:", ys, " tiles:", len(xs) * len(ys))

# Pretend detector: returns boxes in tile coordinates. One object straddles the right edge of the tile at x0 = 800 (x = 1800).
def detect(tile_x0, tile_y0):
    obj = np.array([1790., 400., 1850., 470.])                    # one object in full-image coordinates
    local = obj - np.array([tile_x0, tile_y0, tile_x0, tile_y0])
    inside = (local[0] < T) and (local[2] > 0) and (local[1] < T) and (local[3] > 0)
    if not inside:
        return np.zeros((0, 4)), np.zeros(0)
    clipped = np.clip(local, 0, T)                                # a tile only sees its own pixels
    visible = (clipped[2] - clipped[0]) * (clipped[3] - clipped[1]) / ((local[2] - local[0]) * (local[3] - local[1]))
    return clipped[None], np.array([0.9 * visible])               # cut objects get lower scores

all_boxes, all_scores = [], []
for y0 in ys:
    for x0 in xs:
        b, s = detect(x0, y0)
        for bb, ss in zip(b, s):
            all_boxes.append(bb + np.array([x0, y0, x0, y0]))     # shift back to full-image coordinates
            all_scores.append(ss)

boxes = torch.tensor(np.array(all_boxes), dtype=torch.float32)
scores = torch.tensor(all_scores, dtype=torch.float32)
print("raw detections from tiles:", [b.round().tolist() for b in boxes], scores.numpy().round(2).tolist())
print("raw detections (full-image coords):")
for b, c in zip(boxes.tolist(), scores.tolist()):
    print("  ", [round(v) for v in b], round(c, 2))

# Plain NMS compares IoU. The fragment is small, so its IoU with the whole box is low and NMS keeps both.
keep = nms(boxes, scores, 0.5)
print("IoU of fragment vs whole:", round(box_iou(boxes[:1], boxes[1:])[0, 0].item(), 2), "-> NMS keeps", len(keep), "boxes")

# SAHI merges with intersection over the SMALLER box (IOS) by default: a fragment inside a bigger box scores 1.0.
def ios(a, b):
    lt = np.maximum(a[:2], b[:2]); rb = np.minimum(a[2:], b[2:])
    inter = np.clip(rb - lt, 0, None).prod()
    return inter / min((a[2] - a[0]) * (a[3] - a[1]), (b[2] - b[0]) * (b[3] - b[1]))

order = scores.argsort(descending=True).tolist()
kept = []
for i in order:
    if all(ios(boxes[i].numpy(), boxes[k].numpy()) <= 0.5 for k in kept):
        kept.append(i)
print("IOS merge keeps:", [[round(v) for v in boxes[i].tolist()] for i in kept])
`}</Code>
      <Code lang="text" file="output">{String.raw`
x offsets: [0, 800, 1600, 2400, 3000]  y offsets: [0, 800, 1000]  tiles: 15
raw detections from tiles: [[1790.0, 400.0, 1800.0, 470.0], [1790.0, 400.0, 1850.0, 470.0]] [0.15000000596046448, 0.8999999761581421]
raw detections (full-image coords):
   [1790, 400, 1800, 470] 0.15
   [1790, 400, 1850, 470] 0.9
IoU of fragment vs whole: 0.17 -> NMS keeps 2 boxes
IOS merge keeps: [[1790, 400, 1850, 470]]
`}</Code>
      <Note kind="warn" label="Plain NMS does not merge fragments">
        <p>
          A fragment that is 10 px of a 60 px object has IoU 0.17 with the whole box, so IoU-based NMS at 0.5 keeps both and you count the object twice. The script above shows it. SAHI's default merge (GREEDYNMM) matches boxes by intersection over the smaller box (IOS),
          where a fragment inside the whole box scores 1.0 and is absorbed. Whichever tool you use, check what the match metric is and test an object that sits on a tile seam.
        </p>
      </Note>
      <p>
        With the library the whole pipeline is one call. Its defaults are the ones above: 20 percent overlap, a merge that combines overlapping boxes (<code>GREEDYNMM</code>) and matches them by IOS, and an extra full-image pass that catches large objects a tile would split.
        The call needs the package and your weights, so it is only syntax-checked here.
      </p>
      <Code lang="python" file="sahi_call.py">{String.raw`
# needs: pip install sahi ultralytics  (use your own fine-tuned weights, here "best.pt")
from sahi import AutoDetectionModel
from sahi.predict import get_sliced_prediction

model = AutoDetectionModel.from_pretrained(
    model_type="ultralytics", model_path="best.pt", confidence_threshold=0.25, device="cpu"
)
result = get_sliced_prediction(
    "shelf.jpg",
    model,
    slice_height=640, slice_width=640,
    overlap_height_ratio=0.2, overlap_width_ratio=0.2,
    postprocess_type="GREEDYNMM",       # merge, not just delete (the default)
    postprocess_match_metric="IOS",     # intersection over the smaller box (the default)
    postprocess_match_threshold=0.5,
)
print("objects after merge:", len(result.object_prediction_list))
for p in result.object_prediction_list[:5]:
    print(p.category.name, round(p.score.value, 2), p.bbox.to_xyxy())
`}</Code>
      <p>
        Crowded scenes such as SKU-110K, with thousands of identical products touching each other, break two assumptions at once: boxes overlap so heavily that standard NMS removes real neighbors, and annotators' boxes themselves overlap.
        Dense detection tricks (a custom NMS threshold per scene, learned duplicate removal, or NMS-free heads) are covered in the case study on <Link to="/deep/shelf/02-dense-detection">dense detection for shelves</Link>.
      </p>

      <H3>Counting: detect-and-count versus density maps</H3>
      <p>
        <strong><Term id="detect-and-count">Detect-and-count</Term></strong> is the obvious method: run the detector, apply NMS, and count the boxes with score above a threshold. It is simple, it is auditable (you can draw the boxes and a person can check), and it gives positions. It is also sensitive to the threshold,
        so a count of 183 at score 0.4 can become 205 at 0.25, and it fails when objects are tiny or touching, because the boxes merge or never get proposed.
      </p>
      <p>
        <strong><Term id="density-map">Density maps</Term></strong> skip boxes. A network predicts a map <M>{String.raw`D(x)`}</M> with one value per pixel such that the count in any region is the sum of <M>{String.raw`D`}</M> over it:
      </p>
      <Math label="(3)">{String.raw`\text{count} = \sum_{x} D(x)`}</Math>
      <p>
        The ground truth is built from point annotations (one click per object): put a unit impulse at each point and blur with a Gaussian, which preserves the sum. A map with 37 points sums to about 37 (slightly less if blobs are clipped by the border).
        CSRNet is the classic model: a VGG front end for features plus dilated convolutions (the large receptive fields of lesson <Link to="/course/04-1-convolutional-networks#receptive-fields-and-feature-pyramids">04.1</Link>, without losing resolution), trained with a pixel-wise loss on the map.
      </p>
      <Code lang="python" file="density_count.py">{String.raw`
import numpy as np
from scipy.ndimage import gaussian_filter

rng = np.random.default_rng(3)
H, W = 120, 160
n = 37
pts = np.c_[rng.integers(5, H - 5, n), rng.integers(5, W - 5, n)]       # (row, col) point annotations

# Ground truth density map: a unit impulse per object, blurred by a Gaussian. Blurring preserves the sum.
impulses = np.zeros((H, W), np.float64)
for r, c in pts:
    impulses[r, c] += 1.0
density = gaussian_filter(impulses, sigma=4.0, mode="constant")
print("annotated points:", n, "  density sum:", round(density.sum(), 3))   # about 37, a few Gaussians clipped at borders

# The count of any region is the sum of the map over it.
left, right = density[:, : W // 2].sum(), density[:, W // 2 :].sum()
print(f"left half {left:.2f}  right half {right:.2f}  total {left + right:.2f}")

# A model's prediction has errors that are fractional and local, and they partly cancel in the sum.
pred = density * rng.normal(1.0, 0.15, density.shape)      # 15 percent pixel-wise noise
print("predicted count:", round(pred.sum(), 2), " error:", round(pred.sum() - n, 2))

# MAE and RMSE over a set of images
true_counts = np.array([37, 52, 18, 90, 61])
pred_counts = np.array([35.2, 55.1, 18.9, 82.4, 63.0])
err = pred_counts - true_counts
print(f"MAE {np.abs(err).mean():.2f}  RMSE {np.sqrt((err ** 2).mean()):.2f}")
`}</Code>
      <Code lang="text" file="output">{String.raw`
annotated points: 37   density sum: 36.854
left half 19.03  right half 17.82  total 36.85
predicted count: 36.87  error: -0.13
MAE 3.08  RMSE 3.88
`}</Code>
      <p>
        The trade-offs. Point labels are several times cheaper than boxes. Density maps cope with crowds and tiny objects, and errors are fractional and spatially local: if one blob is 0.3 too high and another 0.3 too low, the total can still be right.
        But you get no identities, no sizes and no boxes, so you cannot say <em>which</em> item is missing, and the count is hard to audit. You measure it with the mean absolute error and root-mean-square error over images,
        <M>{String.raw`\mathrm{MAE} = \frac{1}{n}\sum |\hat c_i - c_i|`}</M> and <M>{String.raw`\mathrm{RMSE} = \sqrt{\frac{1}{n}\sum (\hat c_i - c_i)^2}`}</M>, and the RMSE punishes big misses more.
        In practice use both: density as a cross-check on detector counts (flag an image when they disagree by more than 10 percent), and in regions where boxes are unreliable.
      </p>
      <InTheWild title="Counting empty frames: MegaDetector on camera traps">
        <p>
          Wildlife camera traps shoot millions of frames, and most are empty (wind, shadows, a passing cloud). MegaDetector, built by the Microsoft AI for Good Lab, is a detector with three classes (animal, person, vehicle) that returns a box and a confidence for each. Researchers pick a confidence threshold and discard every frame with no detection above it, so people only review the frames that matter. This is the threshold trade-off of this section applied to a real workflow: the threshold is set for high recall, because a missed animal is a lost record and a false alarm only costs a glance. The project reports that it runs in more than 80 conservation programs, and gives about 5.5 hours per million images at 50 images per second on a GPU. The original method is described in Beery, Morris and Yang, "Efficient Pipeline for Camera Trap Image Review" (2019).
        </p>
      </InTheWild>

      <H3>Open-vocabulary detection</H3>
      <p>
        A closed-set detector knows the classes it was trained on. An open-vocabulary detector takes the class names as text at inference. Training aligns region features with text embeddings from a CLIP-style text encoder (lesson <Link to="/course/04-2-transformers-and-pretraining#clip-and-image-text-embeddings">04.2</Link>),
        so "a bottle of olive oil" is just another query vector.
      </p>
      <p>
        <strong><Term id="open-vocabulary-detection">Grounding DINO</Term></strong> is a DETR-style detector conditioned on text through cross-attention. <strong>OWL-ViT and OWLv2</strong> put a detection head on a CLIP vision transformer and score every patch's box against the text queries.
        <strong>YOLO-World and YOLOE</strong> bring the idea to the fast YOLO architecture: you give a vocabulary once, and the model runs at YOLO speed. The code below runs Grounding DINO and OWLv2 through Hugging Face transformers. It downloads weights, so it is only syntax-checked here.
      </p>
      <Code lang="python" file="open_vocab.py">{String.raw`
# needs: pip install transformers torch pillow  (downloads weights on first run)
import torch
from PIL import Image
from transformers import AutoProcessor, AutoModelForZeroShotObjectDetection

image = Image.open("shelf.jpg").convert("RGB")

# --- Grounding DINO: text prompt, classes separated by periods, lower case ---
model_id = "IDEA-Research/grounding-dino-tiny"
processor = AutoProcessor.from_pretrained(model_id)
model = AutoModelForZeroShotObjectDetection.from_pretrained(model_id).eval()

inputs = processor(images=image, text=[["a cereal box", "a bottle"]], return_tensors="pt")
with torch.no_grad():
    outputs = model(**inputs)
res = processor.post_process_grounded_object_detection(
    outputs, inputs.input_ids, threshold=0.4, text_threshold=0.3, target_sizes=[image.size[::-1]]
)[0]
for box, score, label in zip(res["boxes"], res["scores"], res["labels"]):
    print(f"{label:14s} {score:.2f}", [round(v) for v in box.tolist()])

# --- OWLv2: one box per image patch, scored against each text query ---
from transformers import Owlv2Processor, Owlv2ForObjectDetection

p2 = Owlv2Processor.from_pretrained("google/owlv2-base-patch16-ensemble")
m2 = Owlv2ForObjectDetection.from_pretrained("google/owlv2-base-patch16-ensemble").eval()
queries = [["a cereal box", "a bottle"]]
inp = p2(text=queries, images=image, return_tensors="pt")
with torch.no_grad():
    out = m2(**inp)
# OWLv2 pads the image to a square, so target_sizes must be the padded square side (max of h, w)
side = max(image.size)
res2 = p2.post_process_grounded_object_detection(out, target_sizes=torch.tensor([(side, side)]), threshold=0.2, text_labels=queries)[0]
for box, score, label in zip(res2["boxes"], res2["scores"], res2["text_labels"]):
    print(f"{label:14s} {score:.2f}", [round(v) for v in box.tolist()])
`}</Code>
      <Walk>
        <Walk.Step>
          Grounding DINO expects lower-case phrases. Two thresholds apply: <code>threshold</code> on box confidence and <code>text_threshold</code> on how well the box matches the phrase.
        </Walk.Step>
        <Walk.Step>
          OWLv2 scores one box per patch against each query and applies one threshold. It pads the image to a square before resizing, so the boxes come back relative to the padded square, not the original shape.
        </Walk.Step>
      </Walk>
      <p>
        Strengths: no labeling for a first pass, and a new product or hazard can be added by typing a phrase. Weaknesses: fine-grained names ("500 g oat cereal, blue box") and attributes, counting accuracy, threshold tuning per prompt, and speed (the big models are far slower than a small YOLO).
        The most valuable use is as an auto-labeler: run it over unlabeled images, review the boxes in a tool such as CVAT, and train a small closed-set detector on the cleaned result. Where it leads next: the language side in <Link to="/course/09-vision-language-models">module 09</Link>
        and naming individual products in <Link to="/deep/shelf/03-sku-recognition">SKU recognition</Link>.
      </p>
      <Table label="Detector families compared">
        <thead>
          <tr>
            <th>Family</th>
            <th>Needs NMS?</th>
            <th>Speed class</th>
            <th>Small and dense objects</th>
            <th>Label cost</th>
            <th>Typical use</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Faster R-CNN (two-stage)</td>
            <td>Yes</td>
            <td>Slow</td>
            <td>Good with FPN and high resolution</td>
            <td>Boxes</td>
            <td>Accuracy baseline, many classes</td>
          </tr>
          <tr>
            <td>YOLOv8, YOLO11</td>
            <td>Yes</td>
            <td>Very fast</td>
            <td>Good with high resolution or tiling</td>
            <td>Boxes</td>
            <td>Edge and real-time products</td>
          </tr>
          <tr>
            <td>YOLOv10, YOLO26</td>
            <td>No (end-to-end)</td>
            <td>Very fast</td>
            <td>Good; test on crowds</td>
            <td>Boxes</td>
            <td>Edge export without an NMS op</td>
          </tr>
          <tr>
            <td>DETR family (Deformable DETR, RT-DETR, D-FINE, RF-DETR)</td>
            <td>No</td>
            <td>Moderate to fast (GPU)</td>
            <td>Better with multi-scale attention</td>
            <td>Boxes</td>
            <td>GPU servers, strong fine-tuning</td>
          </tr>
          <tr>
            <td>Open vocabulary (Grounding DINO, OWLv2, YOLO-World, YOLOE)</td>
            <td>Varies by model</td>
            <td>Slow to fast</td>
            <td>Weaker, prompt-dependent</td>
            <td>None to few</td>
            <td>Auto-labeling, new classes on demand</td>
          </tr>
        </tbody>
      </Table>


      <Note kind="key" label="In practice">
        <ul>
          <li>For counting, tune the score threshold on packed images with true counts, not on mAP. Choose the operating point from the PR curve or the count-versus-threshold curve on deployment data.</li>
          <li>Quote every metric with its protocol (IoU thresholds, detection cap).</li>
          <li>Use tiling plus an overlap-aware merge for small objects, a density map as a cross-check, and an open-vocabulary model to bootstrap labels, not to ship.</li>
        </ul>
      </Note>

      <TryIt>
        <li>In the PR builder slide the threshold from 0.95 down to 0.05. Where is precision still 1.00, and how many TPs do you gain for each FP you accept below 0.4? Find the threshold where precision and recall are closest.</li>
        <li>In <code>map_numpy.py</code> change the noise in the detections from 3 to 12 pixels and watch AP50 versus AP@[.5:.95].</li>
      </TryIt>

      <FurtherReading
        items={[
          { title: 'COCO detection evaluation metrics', href: 'https://cocodataset.org/#detection-eval', why: 'the exact definition of the twelve numbers behind mAP@[.5:.95], including the detection cap.' },
        ]}
      />

      <Checks>
        <Check q="A detector has mAP@[.5:.95] of 0.40 but your application counts objects at a fixed score threshold. Why can the count still be wrong, and what do you plot to choose the threshold?">
          <p>
            mAP summarizes the whole precision-recall curve and rewards tight boxes at IoU up to 0.95. A counting application does not care about box tightness. It cares about one operating point, where the number of detections above the threshold must equal the number of objects. At that point FPs add to the count and FNs subtract from it, and the two may not cancel; the sign depends on the threshold. Calibration also shifts between datasets.
          </p>
          <p>
            Plot the PR curve (or better, predicted count versus true count against the threshold) on data from the real deployment, and pick the threshold where the count error is smallest. For the toy data in the widget, the point where precision and recall cross is a good start, because TP + FP = TP + FN there.
          </p>
        </Check>
        <Check q="For counting 200 tiny packed items per image, when would you prefer a density map over detect-and-count, and what do you lose?">
          <p>
            Prefer a density map when objects are so small or so touching that boxes cannot be separated reliably: a 200-item pile where each item is 8 px, or a crowd where NMS and annotation overlap break detection. Point labels are cheaper (one click per object, so 200 clicks per image), and the model's errors tend to cancel in the sum.
          </p>
          <p>
            You lose identities, sizes and boxes, so you cannot say which item is missing or verify the count visually, and a systematic bias (all blobs 3 percent too low) is invisible without ground-truth counts. Use detection for auditable counts and density as a cross-check.
          </p>
        </Check>
        <Check q="A model scores 0.8 AP50 but 0.35 AP75. What does that tell you, and what would you change?">
          <p>
            The model finds the objects (high AP50) but its boxes are loose, so many matches fail at the stricter IoU of 0.75. Look at box quality: higher input resolution, a better box loss (CIoU or GIoU), more training epochs, or a head at a finer stride. For counting, AP50 may be all you need.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
