import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, M, Math, Note, ReadingPaper, Refresher, Table, Term, TryIt, Walk } from '../../../components'
import { HungarianFigure } from '../widgets/M05Figures'
import { NmsPlayground } from '../widgets/M05NmsPlayground'
import '../widgets/m45.css'

export default function M05_1HowDetectorsWork() {
  return (
    <div className="m05">
      <Refresher>
        <p>
          Detection sits on the backbone and feature pyramid of <Link to="/course/04-1-convolutional-networks#receptive-fields-and-feature-pyramids">lesson 04.1</Link>: every box comes from a feature map whose cells have a stride and a receptive field. Pixel coordinates follow <Link to="/course/01-1-the-camera-model#intrinsics-k">lesson 01.1</Link>: <M>{String.raw`(u, v)`}</M> with the origin at the top-left. Classification metrics from lesson 04.1 (accuracy, top-k) do not carry over, because a detector's output is a set, so this lesson builds its own.
        </p>
      </Refresher>
      <H3>The detection problem</H3>
      <p>
        A classifier answers "what is in this image". A detector answers "what is where, and how many": a variable-size set of tuples <M>{String.raw`(x_1, y_1, x_2, y_2, \text{class}, \text{score})`}</M>.
        The size of the set changes from image to image, which is what makes detection awkward for a fixed-size network output and explains most of the machinery in this lesson.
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
        Where it sits in the pipeline: a <strong>backbone</strong> (lesson <Link to="/course/04-1-convolutional-networks">04.1</Link>) makes feature maps, a <strong><Term id="neck-and-head">neck</Term></strong> (the FPN from lesson 04.1) mixes scales,
        a <strong>head</strong> predicts classes and boxes at each location or query, and <strong>postprocessing</strong> (NMS, score threshold) turns raw predictions into the final list. This lesson follows that order up to postprocessing; <Link to="/course/05-2-measuring-and-counting">the next lesson</Link> measures and counts.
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
          <code>YOLO("yolo26n.pt")</code> loads the nano model with COCO weights. Fine-tuning from it converges far faster than <code>yolo26n.yaml</code> (random init). Use <code>imgsz</code> at or above the size you will deploy at; for small products, higher is better (see <Link to="/course/05-2-measuring-and-counting#small-and-dense-objects">small and dense objects</Link>).
        </Walk.Step>
        <Walk.Step>
          <code>conf=0.25</code> is the score threshold for prediction. It is a product decision, not a model constant: <Link to="/course/05-2-measuring-and-counting#measuring-detectors-precision-recall-map">the precision-recall section</Link> shows how to choose it. <code>result.boxes.xyxy</code> is already in pixels.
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
          'Section 2.4 (Limitations of YOLO): it states honestly why one cell with two boxes fails on groups of small objects, the same problem the next lesson returns to under dense scenes.',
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
          Lower the score threshold before NMS too far and you feed it thousands of boxes. This is a real reason to prefer NMS-free heads for shipping (lesson <Link to="/course/11-shipping-vision">11</Link>).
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

      <Note kind="key" label="In practice">
        <ul>
          <li>Convert to xyxy pixels at the boundary, and test the letterbox round trip on one image with a known box before trusting any exported model.</li>
          <li>For crowded scenes, tune the NMS threshold on packed images, not on mAP. If neighbors keep being deleted, change the suppression method (Soft-NMS, WBF, an NMS-free head) rather than the model.</li>
          <li>Pick the detector family from the deployment runtime: YOLO is the safe export, and NMS-free heads remove a latency-sensitive op.</li>
        </ul>
      </Note>

      <TryIt>
        <li>In the NMS playground choose "two touching objects" and sweep the IoU threshold from 0.3 to 0.7. At which values do you lose a real object, and at which do duplicates survive? Is there a threshold that gets it right?</li>
        <li>Drag two boxes of the same object apart with the tags until their IoU is about 0.5, then change the threshold by 0.05 and see the decision flip.</li>
      </TryIt>

      <FurtherReading
        items={[
          { title: 'You Only Look Once: Unified, Real-Time Object Detection', href: 'https://arxiv.org/abs/1506.02640', why: 'a short paper that states detection as one regression from image to boxes, and a good first paper to read.' },
          { title: 'End-to-End Object Detection with Transformers (DETR)', href: 'https://arxiv.org/abs/2005.12872', why: 'the set-prediction and Hungarian matching idea from this lesson, in its original form.' },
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
        <Check q="A DETR-style model with 100 queries runs on an image with 7 products. What do the other 93 queries output, and why can the model skip NMS?">
          <p>
            Training matches each product to exactly one query with Hungarian matching. The 93 unmatched queries are trained to predict the "no object" class, so at inference their scores are low and they drop out at the score threshold.
          </p>
          <p>
            Duplicates are discouraged during training: a second query that fires on an already matched product is unmatched, so it is penalized. The model learns to produce one box per object, so there is nothing for NMS to remove.
          </p>
        </Check>
        <Check q="You export a YOLO model and, on a 1920 x 1080 frame at imgsz 640, every box is about 420 px too low. Before touching the model, what do you check, and why is the error constant rather than proportional to box size?">
          <p>
            Check the postprocessing: the frame was letterboxed (scaled by 1/3, then padded with 140 gray rows top and bottom) and the code divided by the scale without subtracting the padding. The padding is a fixed offset in the network frame, so after dividing by the scale it becomes a fixed offset of 140 / r = 420 px in the original frame, whatever the object size.
          </p>
          <p>
            Fix it by subtracting <M>{String.raw`p_y`}</M> before dividing by <M>r</M>, then verify the round trip on one image with a known box.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
