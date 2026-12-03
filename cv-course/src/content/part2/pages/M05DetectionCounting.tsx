import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term, TryIt, Walk } from '../../../components'
import { HungarianFigure, SahiFigure } from '../widgets/M05Figures'
import { NmsPlayground } from '../widgets/M05NmsPlayground'
import { PrCurveBuilder } from '../widgets/M05PrCurve'
import '../widgets/m45.css'

export default function M05DetectionCounting() {
  return (
    <div className="m05">
      <Refresher>
        <p>
          Detection sits on the backbone and feature pyramid of <Link to="/course/04-learning-to-see#receptive-fields-and-feature-pyramids">module 04</Link>: every box comes from a feature map whose cells have a stride and a receptive field. Pixel coordinates follow <Link to="/course/01-image-formation#intrinsics-k">module 01</Link>: <M>{String.raw`(u, v)`}</M> with the origin at the top-left. Classification metrics from module 04 (accuracy, top-k) do not carry over, because a detector's output is a set, so this page builds its own.
        </p>
      </Refresher>
      <H3>The detection problem</H3>
      <p>
        A classifier answers "what is in this image". A detector answers "what is where, and how many": a variable-size set of tuples <M>{String.raw`(x_1, y_1, x_2, y_2, \text{class}, \text{score})`}</M>.
        The size of the set changes from image to image, which is what makes detection awkward for a fixed-size network output and explains most of the machinery in this module.
      </p>
      <p>
        <strong><Term id="bounding-box">Box formats</Term></strong> cause more bugs than any model. The same box has three common spellings. Take a box with corners (100, 50) and (300, 250) on a 640 x 480 image:
      </p>
      <Table label="Box formats">
        <thead>
          <tr>
            <th>Format</th>
            <th>Meaning</th>
            <th>Our box</th>
            <th>Used by</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>xyxy</td>
            <td>left, top, right, bottom (pixels)</td>
            <td className="num">100, 50, 300, 250</td>
            <td>torchvision, Pascal VOC, this course</td>
          </tr>
          <tr>
            <td>xywh</td>
            <td>left, top, width, height (pixels)</td>
            <td className="num">100, 50, 200, 200</td>
            <td>COCO annotations</td>
          </tr>
          <tr>
            <td>cxcywh, normalized</td>
            <td>center x, center y, width, height, each divided by image width or height</td>
            <td className="num">0.3125, 0.3125, 0.3125, 0.4167</td>
            <td>YOLO label files, DETR outputs</td>
          </tr>
        </tbody>
      </Table>
      <p>
        Two classic mistakes: dividing a normalized height by the image <em>width</em>, and feeding xywh to code that expects xyxy (the "box" then has the wrong size and IoU silently collapses).
        Convert once at the boundary and keep xyxy in pixels inside your code.
      </p>
      <p>
        <strong><Term id="iou">Intersection over union</Term></strong> is how detection compares boxes:
      </p>
      <Math label="(1)">{String.raw`\mathrm{IoU}(A, B) = \frac{|A \cap B|}{|A \cup B|} = \frac{|A \cap B|}{|A| + |B| - |A \cap B|}`}</Math>
      <p>
        Boxes A = (0, 0, 100, 100) and B = (50, 0, 150, 100) overlap in a 50 x 100 strip: intersection 5,000, union 10,000 + 10,000 - 5,000 = 15,000, so IoU = 1/3. IoU is scale-free but it is harsh on small objects.
        Shift a 100 x 100 box by 3 px and IoU is 0.94. Shift a 10 x 10 box by 3 px and it drops to 0.54 (intersection 7 x 10 = 70, union 130). One pixel of annotation noise on a 10 px product is enough to turn a correct detection into a miss at IoU 0.5 or 0.75.
        IoU is used three ways: to match predictions to ground truth (evaluation), to suppress duplicates (NMS), and, in smoothed form, as a training loss. Plain IoU gives zero gradient for disjoint boxes, so the losses add a term:
        GIoU subtracts the share of the smallest enclosing box <M>{String.raw`C`}</M> not covered by the union, <M>{String.raw`\mathrm{GIoU} = \mathrm{IoU} - |C \setminus (A \cup B)| / |C|`}</M>, DIoU adds a normalized center-distance penalty, and CIoU adds an aspect-ratio term.
      </p>
      <p>
        How does a network enumerate candidates? Three ways. <strong><Term id="anchor-box">Anchors</Term></strong>: fixed template boxes (several sizes and aspect ratios) at every feature-map cell, with the net predicting a class and an offset for each (<Term id="two-stage-detector">Faster R-CNN</Term>, older YOLOs, RetinaNet).
        <strong><Term id="anchor-free-detection">Anchor-free</Term> centers</strong>: each cell predicts whether it is the center of an object and the distances to its four sides (FCOS, CenterNet, YOLOv8 and later). <strong>Queries</strong>: a fixed set of learned vectors that each ask the image "is there an object for me" (DETR).
      </p>
      <p>
        Dense enumeration creates a class-imbalance problem. A 640 x 640 image with strides 8, 16 and 32 has 80 x 80 + 40 x 40 + 20 x 20 = 8,400 candidate cells, of which perhaps 5 to 50 contain objects. If every cell counts equally, background easy negatives swamp the loss.
        Focal loss, <M>{String.raw`\mathrm{FL} = -\alpha (1 - p_t)^{\gamma} \log p_t`}</M> with <M>{String.raw`\gamma = 2`}</M>, multiplies each term by <M>{String.raw`(1 - p_t)^2`}</M>: an easy negative with <M>{String.raw`p_t = 0.99`}</M> is scaled by 0.0001, a hard one with <M>{String.raw`p_t = 0.1`}</M> by 0.81.
        Modern detectors also use smarter label assignment, which decides which cells count as positives for each object.
      </p>
      <p>
        Where it sits in the pipeline: a <strong>backbone</strong> (module <Link to="/course/04-learning-to-see">04</Link>) makes feature maps, a <strong><Term id="neck-and-head">neck</Term></strong> (the FPN from module 04) mixes scales,
        a <strong>head</strong> predicts classes and boxes at each location or query, and <strong>postprocessing</strong> (NMS, score threshold) turns raw predictions into the final list. The rest of this page follows that order.
      </p>

      <H3>From two-stage to one-stage</H3>
      <p>
        <strong>Faster R-CNN</strong> is the two-stage reference. A region proposal network (RPN) slides over the feature map and proposes about a thousand boxes that might contain an object. Each proposal is cropped from the feature map (RoI pooling or RoIAlign) at a fixed size
        and a second head classifies it and refines the box. It is accurate and handles many classes well, but it runs two stages and is slower, so it is the baseline you compare against more than the model you deploy on an edge box.
      </p>
      <p>
        <strong><Term id="one-stage-detector">One-stage</Term></strong> detectors predict boxes and classes densely in one pass, with no proposal step. The YOLO family (YOLOv8, YOLO11, and from Ultralytics, YOLO26) uses a backbone, an FPN-style neck, and a decoupled head with separate branches for class and box,
        anchor-free predictions, and task-aligned label assignment that picks as positives the cells whose class score and box quality are both good. They come in sizes n, s, m, l and x, so you pick a point on the speed-accuracy curve instead of redesigning the model.
      </p>
      <Note kind="key" label="NMS-free is now mainstream">
        <p>
          Classic one-stage heads train with one-to-many assignment: several cells are positives for each object. That gives a rich training signal but produces duplicate predictions at inference, so you need NMS afterward.
          YOLOv10 introduced NMS-free training with an extra one-to-one head, and YOLO26 (Ultralytics, January 2026) is end-to-end and NMS-free: the exported model outputs final detections directly. This removes a sequential, hard-to-accelerate step and the threshold you had to tune for it.
          The trade-offs are slightly harder training and, in very crowded scenes, a model that must learn to suppress duplicates internally. Check on your own crowded data before assuming it is a free win.
        </p>
      </Note>
      <p>
        The Ultralytics API covers training, prediction and export in a few lines. The snippet needs the package and downloads weights, so it is shown but not run here.
      </p>
      <Code lang="python" file="yolo_train.py">{String.raw`
# needs: pip install "ultralytics>=8.4.0" (downloads yolo26n.pt on first run; training wants a GPU for real data)
from pathlib import Path
from ultralytics import YOLO

# Dataset in YOLO format:   datasets/shelf/images/{train,val}/*.jpg
#                           datasets/shelf/labels/{train,val}/*.txt   one line per box: class cx cy w h  (normalized 0-1)
root = Path("datasets/shelf").resolve()
Path("shelf.yaml").write_text(
    f"path: {root}\ntrain: images/train\nval: images/val\nnames:\n  0: product\n"
)

model = YOLO("yolo26n.pt")                      # n, s, m, l, x sizes; start from COCO weights
model.train(data="shelf.yaml", epochs=50, imgsz=960, batch=16, patience=15)

metrics = model.val()                           # runs on the val split
print("mAP50-95:", metrics.box.map, " mAP50:", metrics.box.map50)

results = model.predict("datasets/shelf/images/val/img_0007.jpg", conf=0.25, imgsz=960)
r = results[0]
print("confidence threshold used: 0.25")
for xyxy, conf, cls in zip(r.boxes.xyxy.tolist(), r.boxes.conf.tolist(), r.boxes.cls.tolist()):
    print(f"{r.names[int(cls)]:8s} {conf:.2f}  " + " ".join(f"{v:.0f}" for v in xyxy))

model.export(format="onnx")                     # YOLO26 is end-to-end, so the export has no NMS step to bolt on
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>
          The dataset is YOLO format: one text file of <code>class cx cy w h</code> (normalized) per image. The YAML names the folders and classes. This is the cxcywh-normalized format from the table above.
        </Walk.Step>
        <Walk.Step>
          <code>YOLO("yolo26n.pt")</code> loads the nano model with COCO weights. Fine-tuning from it converges far faster than <code>yolo26n.yaml</code> (random init). Use <code>imgsz</code> at or above the size you will deploy at; for small products, higher is better (see the small-objects section).
        </Walk.Step>
        <Walk.Step>
          <code>conf=0.25</code> is the score threshold for prediction. It is a product decision, not a model constant: the PR section below shows how to choose it. <code>result.boxes.xyxy</code> is already in pixels.
        </Walk.Step>
        <Walk.Step>
          Export to ONNX (or TensorRT, Core ML, OpenVINO) in one call. For an NMS-free model there is no separate NMS op to add to the runtime graph.
        </Walk.Step>
      </Walk>
      <GoesWrong
        title="Boxes shifted after a raw ONNX or TensorRT export"
        symptom="Every box sits too low or too far right by a constant amount, and the error does not shrink on large objects. On a 1920 x 1080 shelf frame the boxes land hundreds of pixels below the products."
        cause={<>Inference at a square size such as 640 uses <Term id="letterbox">letterboxing</Term>: the frame is scaled by <M>{String.raw`r = \min(640/1920, 640/1080) = 1/3`}</M> to 640 x 360 and padded with 140 gray rows on top and bottom. The model's boxes live in that padded frame. Dividing by <M>r</M> alone leaves the padding in: a box whose top edge is at <M>{String.raw`v = 500`}</M> comes back at <M>{String.raw`920`}</M>, an error of <M>{String.raw`140 / r = 420`}</M> px. The Ultralytics predict call undoes this for you, a hand-written pre and postprocess around an exported model does not.</>}
        fix={<>Keep the scale and the pad from preprocessing and invert both: <M>{String.raw`u = (u_{\text{net}} - p_x)/r`}</M>, <M>{String.raw`v = (v_{\text{net}} - p_y)/r`}</M>, then clip to the frame. Test with one image where you know a box in the original frame and assert the round trip to within a pixel.</>}
      />
      <ReadingPaper
        paper="You Only Look Once: Unified, Real-Time Object Detection (Redmon, Divvala, Girshick and Farhadi, CVPR 2016)"
        href="https://arxiv.org/abs/1506.02640"
        read={[
          'Section 2.1 (Network Design) with Figure 2: the image is cut into an S x S grid, and each cell predicts boxes and one class. Everything modern one-stage detectors do starts from this.',
          'Section 2.4 (Limitations of YOLO): it states honestly why one cell with two boxes fails on groups of small objects, the same problem this page returns to under dense scenes.',
          'Section 4.2 (VOC 2007 Error Analysis) with Figure 4: YOLO makes more localization errors than Fast R-CNN but fewer background errors.',
        ]}
        skip={[
          'Section 2.2 (Training), including the multi-part loss in Equation 3, until you want to reimplement it. Modern code replaces it.',
          'Sections 4.4 and 4.5 (VOC 2012 and artwork results) and Section 5 (a camera demo), which show breadth, not mechanism.',
        ]}
        notation={[
          ['S, S x S grid', 'feature map of H/stride by W/stride cells', 'each cell is responsible for objects whose center falls inside it; the paper uses 7 x 7'],
          ['B', 'boxes per cell', 'the paper uses B = 2; anchor-based successors use several shapes per cell'],
          ['C', 'number of classes', 'the paper uses C = 20 (Pascal VOC); the class probabilities are shared by the cell'],
          [<M key="a">{String.raw`(x, y, w, h)`}</M>, 'cxcywh, normalized', 'box center relative to the cell, size relative to the image, like the YOLO label files in the table above'],
          ['confidence', 'score', 'the paper defines it as Pr(Object) times the IoU with the true box'],
          [<M key="b">{String.raw`\lambda_{\text{coord}}, \lambda_{\text{noobj}}`}</M>, 'loss weights', 'the paper sets 5 and 0.5 so that the many empty cells do not swamp the loss'],
        ]}
        keyFigure={
          <p>
            Figure 2 (The Model). Find the output tensor, <M>{String.raw`7 \times 7 \times 30`}</M>: 30 is <M>{String.raw`B \cdot 5 + C = 2 \cdot 5 + 20`}</M>. Then check against the table in this lesson: each cell is one candidate location, and the two boxes share a single class guess, which is the root of the small-group failure in Section 2.4.
          </p>
        }
        claims={[
          ['Real-time detection at useful accuracy.', 'Table 1 (VOC 2007): YOLO 63.4 mAP at 45 fps, Fast YOLO 52.7 mAP at 155 fps, against Faster R-CNN VGG-16 at 73.2 mAP and 7 fps.'],
          ['Fewer false detections on background than a proposal-based detector.', 'Section 4.2: 13.6 percent of Fast R-CNN top detections are background false positives, and Fast R-CNN is almost 3 times more likely to predict background than YOLO.'],
        ]}
      />

      <H3>Non-maximum suppression</H3>
      <p>
        A dense detector fires at many neighboring cells for the same object, because all of them see most of it. One cereal box comes out as five boxes, scores 0.93, 0.79, 0.71, 0.62, 0.54, all at IoU 0.6 to 0.8 with each other.
        You want one. <strong><Term id="nms">Greedy NMS</Term></strong> does it in four lines: sort by score, keep the best box, delete every other box whose IoU with it exceeds <M>{String.raw`\tau`}</M>, repeat with what remains.
      </p>
      <p>
        Per-class NMS runs the loop inside each class (<code>batched_nms</code> in torchvision), so a "cup" box cannot suppress a "bottle" box. Class-agnostic NMS suppresses across classes, which is right when classes are mutually exclusive and one object should have one label.
        The playground runs the loop one decision at a time. Press Step, read the IoU of every remaining box against the one just kept, drag a score tag to move a box and watch its IoU change, and switch to the two-touching-objects scene.
      </p>
      <NmsPlayground />
      <p>
        The threshold is a trade-off between two errors. A high <M>{String.raw`\tau`}</M> (0.7) keeps duplicates: two boxes at IoU 0.65 are both kept, and you count one object twice. A low <M>{String.raw`\tau`}</M> (0.3) deletes true neighbors:
        in a crowd two real objects at IoU 0.4 lose one of them. Neither fixes crowded scenes. The usual fixes are <strong><Term id="soft-nms">Soft-NMS</Term></strong> (decay the score of overlapping boxes by <M>{String.raw`e^{-\mathrm{IoU}^2/\sigma}`}</M> instead of deleting them),
        <strong><Term id="weighted-boxes-fusion">Weighted Boxes Fusion</Term></strong> (average the coordinates of a cluster, weighted by score, which also helps when merging several models or tiles), and detectors that learn to suppress duplicates themselves (DETR, YOLOv10 and YOLO26).
      </p>
      <GoesWrong
        title="The shelf count drops exactly where products are packed"
        symptom="The detector's boxes look right on a loose shelf, but the count is low on the packed rows, and the shortfall grows with density. Lowering the score threshold does not bring the items back."
        cause={<>The items are real neighbors, not duplicates, and their boxes overlap. Ten 100 px wide boxes whose centers are 40 px apart have IoU 0.43 with each neighbor. Greedy NMS at <M>{String.raw`\tau = 0.3`}</M> keeps 5 of the 10, and at 0.5 or 0.7 keeps all 10 (checked with <code>torchvision.ops.nms</code>). A default tuned on sparse COCO scenes is too strict here.</>}
        fix={<>Plot count against <M>{String.raw`\tau`}</M> on a few packed images with known counts and pick the value where the count is flat. If no value works, use Soft-NMS, an NMS-free head, or tiling with a merge step. Re-check after every model swap, since the IoU between neighbors depends on how tight the boxes are.</>}
      />
      <Code lang="python" file="nms_ops.py">{String.raw`
import torch
from torchvision.ops import box_iou, nms, batched_nms

# xyxy boxes in pixels. Three duplicates of object 0 (class 0), two heavily overlapping boxes 3 and 4,
# and one box of class 1 that sits on top of object 0.
boxes = torch.tensor([
    [100., 100., 200., 220.],   # 0  score 0.95
    [104.,  98., 206., 224.],   # 1  score 0.90, near-duplicate of 0
    [ 96., 106., 196., 214.],   # 2  score 0.60, near-duplicate of 0
    [300., 110., 390., 230.],   # 3  score 0.88
    [318., 114., 408., 234.],   # 4  score 0.70, IoU 0.63 with box 3
    [102., 102., 198., 218.],   # 5  score 0.80, class 1, same place as 0
])
scores = torch.tensor([0.95, 0.90, 0.60, 0.88, 0.70, 0.80])
labels = torch.tensor([0, 0, 0, 0, 0, 1])

iou = box_iou(boxes, boxes)
print("IoU(0,1) =", round(iou[0, 1].item(), 3), " IoU(0,2) =", round(iou[0, 2].item(), 3), " IoU(3,4) =", round(iou[3, 4].item(), 3))

for tau in (0.3, 0.5, 0.7, 0.9):
    keep = nms(boxes, scores, iou_threshold=tau)          # class-agnostic, returns indices sorted by score
    print(f"nms tau={tau}: keep {keep.tolist()}")

keep = batched_nms(boxes, scores, labels, iou_threshold=0.5)   # NMS inside each class only
print("batched_nms tau=0.5:", keep.tolist(), "(box 5 survives: different class)")

# The same loop in NumPy, to see what nms() does.
def greedy_nms(boxes, scores, tau):
    order = scores.argsort(descending=True).tolist()
    keep = []
    while order:
        i = order.pop(0)                  # best remaining box
        keep.append(i)
        order = [j for j in order if box_iou(boxes[i:i+1], boxes[j:j+1]).item() <= tau]   # drop IoU > tau
    return keep

print("hand-written loop:", greedy_nms(boxes, scores, 0.5), "(class-agnostic)")
print("matches torchvision:", greedy_nms(boxes, scores, 0.5) == nms(boxes, scores, 0.5).tolist())

# Soft-NMS (Gaussian): decay the score of overlapping boxes instead of deleting them.
def soft_nms(boxes, scores, sigma=0.5, min_score=0.1):
    scores = scores.clone()
    idx = list(range(len(scores)))
    out = []
    while idx:
        m = max(idx, key=lambda i: scores[i].item())
        idx.remove(m)
        if scores[m] < min_score:
            break
        out.append((m, round(scores[m].item(), 3)))
        for j in idx:
            ov = box_iou(boxes[m:m+1], boxes[j:j+1]).item()
            scores[j] *= torch.exp(torch.tensor(-(ov ** 2) / sigma))
    return out

print("soft-NMS (index, decayed score):", soft_nms(boxes, scores))
`}</Code>
      <Code lang="text" file="output">{String.raw`
IoU(0,1) = 0.864  IoU(0,2) = 0.834  IoU(3,4) = 0.63
nms tau=0.3: keep [0, 3]
nms tau=0.5: keep [0, 3]
nms tau=0.7: keep [0, 3, 4]
nms tau=0.9: keep [0, 1, 3, 4, 2]
batched_nms tau=0.5: [0, 3, 5] (box 5 survives: different class)
hand-written loop: [0, 3] (class-agnostic)
matches torchvision: True
soft-NMS (index, decayed score): [(0, 0.95), (3, 0.88), (4, 0.316), (1, 0.202)]
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>
          <code>box_iou</code> returns the full pairwise IoU matrix. Boxes 0, 1 and 2 are near-duplicates of one object, boxes 3 and 4 of another.
        </Walk.Step>
        <Walk.Step>
          <code>nms</code> returns kept indices sorted by score. Sweep <code>tau</code>: box 4 overlaps box 3 at IoU 0.63, so it is deleted at 0.5 and survives at 0.7, and at 0.9 every duplicate survives.
        </Walk.Step>
        <Walk.Step>
          <code>batched_nms</code> takes the labels and never compares boxes of different classes, so box 5 (class 1, same place as box 0) survives. The hand-written loop reproduces <code>nms</code> exactly.
        </Walk.Step>
        <Walk.Step>
          Soft-NMS prints the decayed scores: box 4, the heavily overlapping neighbor of box 3, drops from 0.70 to 0.32, and the near-duplicates of box 0 fall to 0.20 or vanish below the minimum. Nothing is deleted outright, so a real neighbor with a high enough score would still pass a threshold.
        </Walk.Step>
      </Walk>
      <Note kind="warn" label="NMS costs latency">
        <p>
          NMS is sequential (each decision depends on the previous one) and its cost grows with the number of candidates. On a GPU it is a small kernel but a hard synchronization point, and on many edge runtimes it falls back to the CPU or is missing entirely.
          Lower the score threshold before NMS too far and you feed it thousands of boxes. This is a real reason to prefer NMS-free heads for shipping (module <Link to="/course/11-shipping-vision">11</Link>).
        </p>
      </Note>

      <H3>DETR and set prediction</H3>
      <p>
        DETR treats detection as predicting a set. A backbone and a transformer encoder produce image tokens, and a transformer decoder takes a fixed number of learned <Term id="detr">object queries</Term> (100 or 300) that attend to those tokens.
        Each query outputs one box and one class distribution that includes a "no object" class. There are no anchors and no NMS.
      </p>
      <p>
        Training needs a rule for which query is responsible for which ground-truth object. DETR uses <Term id="hungarian-matching">Hungarian</Term> matching: compute a cost for every (query, object) pair as a weighted sum of a class term (negative probability of the right class), an L1 box distance and a GIoU term,
        then find the one-to-one assignment with the lowest total cost. Matched queries are trained to predict their object. Unmatched queries are trained to say "no object". Because each object is claimed by exactly one query, a second query that also fires on it is penalized,
        so the model learns not to produce duplicates and no NMS is needed.
      </p>
      <HungarianFigure />
      <Code lang="python" file="hungarian.py">{String.raw`
import numpy as np
from scipy.optimize import linear_sum_assignment

# cost[i, j]: matching cost of query i to ground-truth object j (class + L1 + GIoU terms in DETR)
cost = np.array([
    [0.4, 2.1, 2.5],
    [1.1, 1.9, 2.2],
    [2.0, 0.5, 1.8],
    [1.7, 0.9, 2.4],
    [2.6, 2.2, 0.3],
    [2.3, 1.5, 0.8],
])
rows, cols = linear_sum_assignment(cost)           # rectangular: 6 queries, 3 objects
for i, j in zip(rows, cols):
    print(f"query {i + 1} -> object {'ABC'[j]}  cost {cost[i, j]}")
print("unmatched queries (trained to predict 'no object'):", sorted(set(range(6)) - set(rows.tolist())))
print("total cost:", round(cost[rows, cols].sum(), 2))

# Greedy per-object choice would give both query 3 and query 4 to object B:
print("each object's cheapest query:", cost.argmin(0) + 1, "(not one-to-one when objects share a favorite)")
`}</Code>
      <Code lang="text" file="output">{String.raw`
query 1 -> object A  cost 0.4
query 3 -> object B  cost 0.5
query 5 -> object C  cost 0.3
unmatched queries (trained to predict 'no object'): [1, 3, 5]
total cost: 1.2
each object's cheapest query: [1 3 5] (not one-to-one when objects share a favorite)
`}</Code>
      <p>
        The original DETR was slow to converge (around 500 epochs on COCO) and weak on small objects because attention over a single stride-32 map is coarse and diffuse at the start of training.
        Deformable DETR fixes both with sparse, multi-scale attention: each query attends to a few sampling points around a reference point on several feature levels. Denoising training adds noisy ground-truth queries so the matching stabilizes early.
        Real-time variants followed: RT-DETR (an efficient hybrid encoder), D-FINE (refined box distributions) and RF-DETR (a DETR with a DINOv2 backbone from Roboflow). On a GPU they compete with the YOLO family on speed and accuracy, and they have no NMS to tune.
        If your deployment runtime has trouble with transformers, a YOLO model is still the safer export.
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
        Small objects fail for compounding reasons. After a stride-32 backbone, a 24 x 24 px product covers less than one feature cell. Its features are diluted with background, shallow high-resolution maps are semantically weak, and, as computed earlier, IoU is very sensitive to a pixel of shift.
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
        CSRNet is the classic model: a VGG front end for features plus dilated convolutions (the large receptive fields of module <Link to="/course/04-learning-to-see">04</Link>, without losing resolution), trained with a pixel-wise loss on the map.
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
        A closed-set detector knows the classes it was trained on. An open-vocabulary detector takes the class names as text at inference. Training aligns region features with text embeddings from a CLIP-style text encoder (module <Link to="/course/04-learning-to-see">04</Link>),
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
          <li>Convert to xyxy pixels at the boundary, and test the letterbox round trip on one image with a known box before trusting any exported model.</li>
          <li>For counting, tune the NMS threshold and the score threshold on packed images with true counts, not on mAP. If neighbors keep being deleted, change the suppression method rather than the model.</li>
          <li>Quote every metric with its protocol (IoU thresholds, detection cap). Choose the operating point from the PR curve or the count-versus-threshold curve on deployment data.</li>
          <li>Use tiling plus an overlap-aware merge for small objects, a density map as a cross-check, and an open-vocabulary model to bootstrap labels, not to ship.</li>
        </ul>
      </Note>

      <TryIt>
        <li>In the NMS playground choose "two touching objects" and sweep the IoU threshold from 0.3 to 0.7. At which values do you lose a real object, and at which do duplicates survive? Is there a threshold that gets it right?</li>
        <li>Drag two boxes of the same object apart with the tags until their IoU is about 0.5, then change the threshold by 0.05 and see the decision flip.</li>
        <li>In the PR builder slide the threshold from 0.95 down to 0.05. Where is precision still 1.00, and how many TPs do you gain for each FP you accept below 0.4? Find the threshold where precision and recall are closest.</li>
        <li>In <code>map_numpy.py</code> change the noise in the detections from 3 to 12 pixels and watch AP50 versus AP@[.5:.95].</li>
      </TryIt>

      <FurtherReading
        items={[
          { title: 'You Only Look Once: Unified, Real-Time Object Detection', href: 'https://arxiv.org/abs/1506.02640', why: 'a short paper that states detection as one regression from image to boxes, and a good first paper to read.' },
          { title: 'End-to-End Object Detection with Transformers (DETR)', href: 'https://arxiv.org/abs/2005.12872', why: 'the set-prediction and Hungarian matching idea from this page, in its original form.' },
          { title: 'COCO detection evaluation metrics', href: 'https://cocodataset.org/#detection-eval', why: 'the exact definition of the twelve numbers behind mAP@[.5:.95], including the detection cap.' },
        ]}
      />

      <Checks>
        <Check q="Two boxes of the same product overlap with IoU 0.6 in a crowded shelf photo. What does greedy NMS at 0.5 do, and what are two ways to avoid losing the real second box?">
          <p>
            Greedy NMS keeps the higher-scoring box and deletes the other, because 0.6 is above 0.5. If the two boxes are really two adjacent products (not duplicates), you just lost one and the count is short by one for every such pair.
          </p>
          <p>
            Two ways out: raise <M>{String.raw`\tau`}</M> (for example to 0.7, accepting more duplicates, which you then handle with a score or size rule), or use Soft-NMS, which only decays the neighbor's score so it can still pass the threshold. You can also switch to an NMS-free or DETR-style head that learned to separate neighbors, or tile and fuse boxes instead of hard suppression.
          </p>
        </Check>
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
