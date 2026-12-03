import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, M, Math, Note, ReadingPaper, Refresher, Table, Term, TryIt, Walk } from '../../../components'
import TilingPlanner from '../widgets/TilingPlanner'
import '../shelf.css'

export default function S02DenseDetection() {
  return (
    <div className="shelf">
      <Refresher>
        <p>
          You need the detector family and the stride and feature-map picture from <Link to="/course/05-1-how-detectors-work#from-two-stage-to-one-stage">lesson 05.1</Link>, greedy NMS and IoU from <Link to="/course/05-1-how-detectors-work#non-maximum-suppression">non-maximum suppression</Link>, the small-object advice in <Link to="/course/05-2-measuring-and-counting#small-and-dense-objects">small and dense objects</Link>, and the density-map idea from <Link to="/course/05-2-measuring-and-counting#counting-detect-and-count-versus-density-maps">counting</Link>. The count target and the held-out stores come from <Link to="/deep/shelf/01-problem-and-data#datasets-and-data-volume">chapter 01</Link>.
        </p>
      </Refresher>
      <H3>Why shelves are hard for detectors</H3>
      <p>
        A shelf photo can hold 100 to 300 facings, touching each other, most of them nearly identical. Detectors in <Link to="/course/05-1-how-detectors-work">lesson 05.1</Link> were designed and benchmarked on scenes with a handful of large, separated objects. Three of their defaults work against you here.
      </p>
      <p>
        <strong>Scale.</strong> Take the running example of this chapter: a 2 m bay photographed at 4032 x 3024 px, so a facing 70 to 105 mm wide is 140 to 210 px wide. A detector run at 640 px input sees the photo shrunk by 640 / 4032 = 0.159, and the narrowest facing becomes 22 px wide. A detector with a stride-8 feature map has about 2.8 cells across that facing. It has barely any signal about the pack front, and two touching facings share cells. Cut the photo into 1280 px tiles and shrink each to 640, and the same facing is 55 px; the next section shows how.
      </p>
      <p>
        <strong><Term id="dense-detection">Density</Term>.</strong> Standard training caps detections per image (a few hundred in many pipelines) and assigns anchors or queries assuming objects are sparse. With 250 objects, a fixed number of queries or a low <code>max_det</code> silently truncates the answer, and you will see a count that never exceeds a round number.
      </p>
      <p>
        <strong>Repetition.</strong> A row of identical bottles has a periodic texture. A box that straddles two neighbours looks like a plausible facing, because the pack front pattern repeats every width. The detector's score is high for the correct box and for the box shifted by one half width, which is why a shelf detector's real job is localization, not classification. The classes barely differ: it is one class, "facing". Identity comes later (<Link to="/deep/shelf/03-sku-recognition">chapter 03</Link>).
      </p>
      <Note kind="key" label="Key idea">
        <p>On a shelf the quantity to protect is the count, and count errors come from three places: facings too small to see (resolution), true neighbours deleted (NMS), and objects cut by tile seams (tiling). The next three sections take them in turn.</p>
      </Note>

      <H3>Resolution and tiling</H3>
      <p>
        If one pass is too coarse, run the detector at native resolution on overlapping tiles, as in SAHI (sliced aided hyper inference). Pick a tile size <M>t</M> (for example 1280 px), an overlap <M>o</M>, and slide the window with stride <M>t - o</M>. The number of tiles per axis is
      </p>
      <Math label="(1)">{String.raw`n = \left\lceil \frac{L - o}{t - o} \right\rceil, \qquad N_{\text{tiles}} = n_x \, n_y`}</Math>
      <p>
        For the 4032 x 3024 photo with <M>t = 1280</M> and <M>o = 448</M>: <M>n_x = \lceil 3584 / 832 \rceil = 5</M> and <M>n_y = \lceil 2576 / 832 \rceil = 4</M>, so 20 tiles. With a 640 px model input, each tile is downscaled by 2 and costs the same as one full-photo pass, so the work is 20 times a single 640 pass. If you run the model at 1280 instead, each pass costs 4 times the pixels. Relative compute grows with the tile count, and the planner below shows it directly.
      </p>
      <p>
        <strong>The <Term id="tile-overlap">overlap rule</Term>.</strong> A facing is detected whole if it lies entirely inside at least one tile. A box of size <M>b</M> along an axis is whole in some tile when <M>b \le o</M>, because then at least one tile start places it fully inside. So overlap must be at least the largest facing in both directions. In this shelf the widest facing is 210 px and the tallest is 414 px. An overlap of 256 fixes the x seams but not the y seams, because tall facings are cut by the horizontal tile borders. That is a very common bug: engineers size the overlap by width and forget height.
      </p>
      <TilingPlanner />
      <p>
        Play sweeps the overlap from 0 to 640 px. Watch the magenta boxes ("lost"): these are facings that are not whole in any tile, so every tile sees a fragment. They vanish once the overlap passes 414 px at 1280 tiles. Cyan boxes are whole in one tile but fragmented by another; the merge step must drop the fragment. Green boxes are whole in two tiles, so they are duplicated and need a merge.
      </p>
      <p>
        <strong><Term id="seam-merging">Seam merging</Term>.</strong> The merge step is three operations: shift each tile's boxes into photo coordinates, drop boxes that touch an interior tile border (they were probably cut), then run NMS to remove duplicates from overlap regions. Dropping border boxes is safe only when overlap guarantees the object is whole in another tile, which is exactly the rule above. The code simulates a detector that sees the visible part of each object, so you can watch the failure and the fix with real counts.
      </p>
      <Code lang="python" file="tile_merge.py">{String.raw`
import numpy as np
import torch
from torchvision.ops import nms

W, H = 4032, 3024
rng = np.random.default_rng(0)


def make_shelf():
    """Ground-truth facings: 4 rows, widths 110-210 px, heights 260-420 px."""
    boxes = []
    for r in range(4):
        y_base = 650 + r * 640
        x = 40
        while x < W - 250:
            w, h = int(rng.integers(110, 211)), int(rng.integers(260, 421))
            if rng.random() > 0.08:  # 8 percent of slots are empty
                boxes.append([x, y_base - h, x + w, y_base])
            x += w + int(rng.integers(2, 8))
    return np.array(boxes, float)


def starts(length, tile, stride):
    if length <= tile:
        return [0]
    s = list(range(0, length - tile + 1, stride))
    if s[-1] + tile < length:
        s.append(length - tile)  # last tile is pushed back inside the image
    return s


def tile_grid(tile, overlap):
    stride = tile - overlap
    return [(x, y, min(x + tile, W), min(y + tile, H))
            for y in starts(H, tile, stride) for x in starts(W, tile, stride)]


def fake_detector(tile_box, gt):
    """Stand-in for a detector run on one tile: it sees the clipped part of each
    object, fires if at least 35 percent is visible, and scores by visible share."""
    x0, y0, x1, y1 = tile_box
    out = []
    for b in gt:
        cx1, cy1 = max(b[0], x0), max(b[1], y0)
        cx2, cy2 = min(b[2], x1), min(b[3], y1)
        if cx2 <= cx1 or cy2 <= cy1:
            continue
        vis = (cx2 - cx1) * (cy2 - cy1) / ((b[2] - b[0]) * (b[3] - b[1]))
        if vis >= 0.35:
            jit = rng.normal(0, 1.5, 4)
            out.append([cx1 + jit[0], cy1 + jit[1], cx2 + jit[2], cy2 + jit[3], 0.5 + 0.5 * vis ** 2])
    return np.array(out).reshape(-1, 5)


def sliced_detect(gt, tile, overlap, iou_thr=0.5, edge=3):
    kept = []
    for t in tile_grid(tile, overlap):
        d = fake_detector(t, gt)
        if len(d) == 0:
            continue
        # a box touching an interior tile border was probably cut: drop it
        cut = ((d[:, 0] <= t[0] + edge) & (t[0] > 0)) | ((d[:, 1] <= t[1] + edge) & (t[1] > 0)) \
            | ((d[:, 2] >= t[2] - edge) & (t[2] < W)) | ((d[:, 3] >= t[3] - edge) & (t[3] < H))
        kept.append(d[~cut])  # coordinates are already in full-image pixels
    d = np.concatenate(kept)
    keep = nms(torch.tensor(d[:, :4], dtype=torch.float32), torch.tensor(d[:, 4], dtype=torch.float32), iou_thr)
    return d[keep.numpy(), :4]


gt = make_shelf()
print(f"ground truth facings: {len(gt)}, widest {np.ptp(gt[:, [0, 2]], axis=1).max():.0f} px, tallest {np.ptp(gt[:, [1, 3]], axis=1).max():.0f} px")
print("tile overlap  tiles  cost  detected  missed  duplicates")
for overlap in (0, 128, 256, 448):
    tiles = len(tile_grid(1280, overlap))
    det = sliced_detect(gt, 1280, overlap)
    # a GT box counts as found if some detection overlaps it with IoU > 0.5
    ious = np.array([[max(0, min(a[2], b[2]) - max(a[0], b[0])) * max(0, min(a[3], b[3]) - max(a[1], b[1])) /
                      ((a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) -
                       max(0, min(a[2], b[2]) - max(a[0], b[0])) * max(0, min(a[3], b[3]) - max(a[1], b[1])))
                      for b in det] for a in gt])
    found = (ious > 0.5).any(axis=1).sum()
    dup = len(det) - (ious.max(axis=0) > 0.5).sum() + ((ious > 0.5).sum(axis=0) > 1).sum()
    print(f"{overlap:>10} {tiles:>6} {tiles:>4}x {len(det):>9} {len(gt) - found:>7} {len(det) - found:>11}")
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step><code>make_shelf</code> creates 84 ground-truth facings, 110 to 210 px wide and 260 to 420 px tall, in four rows, with some empty slots.</Walk.Step>
        <Walk.Step><code>starts</code> and <code>tile_grid</code> build the tile origins. The last tile is pushed back inside the photo instead of being smaller, so every tile has the same scale.</Walk.Step>
        <Walk.Step><code>fake_detector</code> stands in for a model. It fires on an object if at least 35 percent is visible in the tile and returns the clipped box, which is how real detectors behave at borders.</Walk.Step>
        <Walk.Step><code>sliced_detect</code> flags a box as cut if it touches a tile border that is not the photo border, drops it, then calls <code>torchvision.ops.nms</code> at IoU 0.5 to merge the duplicates in the overlaps.</Walk.Step>
        <Walk.Step>The table is the result: with overlap 0, 128 or 256 about a quarter of the facings are lost (28, 21 and 20 of 84), because the tall ones are cut by the y seams. At overlap 448 (above 414) nothing is missed and the count is exact, for 20 tiles instead of 12.</Walk.Step>
      </Walk>
      <GoesWrong
        title="Tiles without enough overlap cut products in half"
        symptom={<>The count is about a quarter low and the missing facings sit in lines at the tile borders. In the run above, overlaps of 0, 128 and 256 px lose 28, 21 and 20 of 84 facings. Without the merge step, a facing seen whole in two tiles is counted twice.</>}
        cause={<>A facing taller or wider than the overlap is whole in no tile. Every tile sees a fragment, and the fragments are dropped as cut boxes or never reach the score threshold. Overlap was sized by width and the tall facings were forgotten.</>}
        fix={<>Set the overlap above the largest facing in both directions (here 448 px against a 414 px tall facing), drop boxes that touch an interior tile border, then run NMS over the merged boxes. Plot missed boxes against tile borders to confirm the cause.</>}
      />
      <p>
        The same pipeline in production uses the SAHI library with your trained weights. Cost is linear in tiles, so also consider one extra full-photo pass at low resolution for very large facings (a bulk display or an end cap), and merge its boxes with the same NMS. Train with the same tiling so the scale distribution at training matches inference: crop 1280 px tiles from your labeled photos rather than resizing whole photos.
      </p>
      <Code lang="python" file="sahi_infer.py">{String.raw`
# needs: pip install sahi ultralytics  (and your trained weights, here best.pt)
from sahi import AutoDetectionModel
from sahi.predict import get_sliced_prediction

detection_model = AutoDetectionModel.from_pretrained(
    model_type="ultralytics", model_path="best.pt", confidence_threshold=0.25, device="cuda:0",
)
result = get_sliced_prediction(
    "bay.jpg", detection_model,
    slice_height=1280, slice_width=1280,
    overlap_height_ratio=0.35, overlap_width_ratio=0.35,  # 448 px, larger than the tallest facing
    postprocess_type="NMS", postprocess_match_metric="IOU", postprocess_match_threshold=0.5,
)
boxes = [(p.bbox.minx, p.bbox.miny, p.bbox.maxx, p.bbox.maxy, p.score.value) for p in result.object_prediction_list]
print(len(boxes), "facings")
`}</Code>
      <p>
        The arguments follow the SAHI docs: <code>AutoDetectionModel.from_pretrained</code> with <code>model_type="ultralytics"</code>, then <code>get_sliced_prediction</code> with slice sizes and overlap ratios. The overlap ratio is a fraction of the slice, so 0.35 of 1280 is 448 px.
      </p>

      <H3>Crowded-scene NMS</H3>
      <p>
        Greedy NMS (<Link to="/course/05-1-how-detectors-work#non-maximum-suppression">lesson 05.1</Link>) keeps the highest-scoring box and deletes every other box whose IoU with it exceeds <M>\tau</M>. On a shelf, legitimate neighbours overlap: shelf-edge shadows, a price-tag lip, or boxes that include a neighbour's edge can give IoU 0.3 to 0.5 between two real facings. Set <M>\tau</M> too low and NMS deletes the second facing. Set it too high and true duplicates (the same facing scored twice, from two tiles or two anchors) survive. This trade-off is the main failure of shelf counting, and it is a count error, not a ranking error.
      </p>
      <p>
        The script builds ten real facings whose boxes overlap by 60 px (IoU 0.43) plus five true duplicates shifted by 3 px (IoU 0.89), and runs several remedies.
      </p>
      <Code lang="python" file="crowded_nms.py">{String.raw`
import numpy as np
import torch
from torchvision.ops import nms, box_iou

# ten neighbouring facings, 100 px wide, whose boxes overlap by 60 px (IoU ~ 0.43)
# because each box also includes a shadow and the price-tag lip
true_boxes = np.array([[i * 40, 0, i * 40 + 100, 100] for i in range(10)], float)
scores = np.linspace(0.9, 0.8, 10)
# plus 5 genuine duplicates: the same facing detected twice, shifted by 3 px
dups = true_boxes[::2] + 3
boxes = np.concatenate([true_boxes, dups])
conf = np.concatenate([scores, scores[::2] - 0.05])
print(f"IoU of true neighbours: {box_iou(torch.tensor(true_boxes[:1]), torch.tensor(true_boxes[1:2])).item():.2f}")
print(f"truth: 10 facings, input: {len(boxes)} boxes")


def soft_nms(b, s, sigma=0.5, score_thr=0.3):
    b, s = b.copy(), s.copy()
    keep = []
    while len(b):
        i = s.argmax()
        keep.append(b[i])
        iou = box_iou(torch.tensor(b[i:i + 1]), torch.tensor(b)).numpy()[0]
        s = s * np.exp(-(iou ** 2) / sigma)  # Gaussian decay instead of deletion
        s[i] = 0
        m = s > score_thr
        b, s = b[m], s[m]
    return np.array(keep)


for thr in (0.3, 0.5, 0.7):
    k = nms(torch.tensor(boxes), torch.tensor(conf), thr)
    print(f"greedy NMS iou={thr}: {len(k)} boxes kept")
print(f"soft-NMS gaussian: {len(soft_nms(boxes, conf))} boxes kept")
`}</Code>
      <p>
        With <M>\tau = 0.3</M> greedy NMS keeps only 5 boxes: it deletes real neighbours. At 0.5 and 0.7 it keeps 10, the right answer, because the duplicates have IoU 0.89. Soft-NMS replaces deletion with a score decay, <M>{String.raw`s_i \leftarrow s_i \, e^{-\text{IoU}^2 / \sigma}`}</M>, so a neighbour with IoU 0.43 loses only about a third of its score and stays above the 0.3 cut, while a duplicate with IoU 0.89 is crushed. It also keeps 10 here without a hard threshold to tune.
      </p>
      <GoesWrong
        title="An NMS threshold tuned on sparse scenes deletes the neighbours"
        symptom={<>Counts stay a few percent low on the densest bays, and a plot of predicted count against true count bends below the diagonal as density rises. In the script above, true neighbours at IoU 0.43 reduce 10 facings to 5 at <M>\tau = 0.3</M>.</>}
        cause={<>Boxes that include a shadow or a price-tag lip overlap their neighbours. Greedy NMS treats any overlap above <M>\tau</M> as a duplicate, so the lower-scored real facing is deleted. Mean average precision hides this because it ranks boxes and does not count them.</>}
        fix={<>Choose <M>\tau</M> by count error on held-out dense bays, not by mAP. Raise it to 0.5 to 0.7 for in-tile NMS, try soft-NMS, or use an NMS-free model with enough queries. Keep a separate, tighter threshold only for duplicates across tile seams.</>}
      />
      <Table label="Remedies for crowded-scene NMS">
        <thead>
          <tr><th>Remedy</th><th>What it does</th><th>Watch out for</th></tr>
        </thead>
        <tbody>
          <tr><td>Higher IoU threshold (0.5 to 0.7)</td><td>keeps overlapping neighbours</td><td>duplicates with lower IoU survive: add a box-quality score</td></tr>
          <tr><td>Soft-NMS</td><td>decays scores instead of deleting</td><td>one more parameter (sigma), and a final score cut</td></tr>
          <tr><td>Learned duplicate removal</td><td>a small network decides which boxes are duplicates</td><td>extra training, extra latency</td></tr>
          <tr><td>NMS-free detectors (DETR variants, YOLOv10, YOLO26)</td><td>one-to-one assignment at training removes duplicates inside the model</td><td>number of queries or max detections must exceed your densest bay</td></tr>
        </tbody>
      </Table>
      <p>
        To find out where NMS breaks for you, plot predicted count against ground-truth count per bay, binned by density. A healthy detector hugs the diagonal. A broken NMS threshold bends below it as density rises, because crowded bays lose more neighbours. Duplicate removal across tile seams is a second NMS problem with different statistics: the duplicates there are near-exact (same object, same tile-independent box), so a threshold of 0.5 to 0.6 is usually fine at seams and only the in-tile neighbours need care.
      </p>

      <ReadingPaper
        paper="Precise Detection in Densely Packed Scenes (Goldman et al., CVPR 2019)"
        href="https://arxiv.org/abs/1904.00853"
        read={[
          <><b>Section 1</b> and <b>Figure 1</b>: the problem in one picture. A standard detector (RetinaNet) draws overlapping, misfit boxes on a packed shelf, which is the failure this section describes.</>,
          <><b>Section 3</b> (3.1 to 3.3) with <b>Figure 2</b>: the whole method is a base detector, a layer that predicts how good each box is, and a merge step that replaces NMS.</>,
          <><b>Section 4</b> and <b>Table 1</b>: how the SKU-110K benchmark compares with other detection datasets in objects per image.</>,
        ]}
        skip={[
          <>Equations 6 to 10 in Section 3.3 on a first pass: the EM updates are standard Gaussian-mixture fitting, and the picture in Figure 3 carries the idea.</>,
          <>Section 5.3 (CARPK and PUCPR+): car-counting benchmarks, not shelves.</>,
        ]}
        notation={[
          [<M key="c">{String.raw`c^{iou}`}</M>, 'box-quality score', 'the Soft-IoU layer predicts the IoU between a box and its ground truth, a number in [0, 1]'],
          [<M key="a">{String.raw`\alpha_i`}</M>, 'score weight of box i', 'box i\'s quality score divided by the sum over all boxes'],
          ['Gaussian per detection', 'box as a blob', 'each box becomes a 2D Gaussian centred on the box, with spread set by its width and height'],
          [<M key="k">K</M>, 'final count', 'components kept in the merged mixture, one per detected object'],
          ['IoU', 'IoU', 'same intersection over union as module 05'],
        ]}
        keyFigure={<>Figure 3: the merge step drawn as heat maps. Many overlapping boxes around one facing add up to one blob and are fitted by one ellipse, while neighbouring facings stay separate blobs. Look at how a pile of boxes on a single pack collapses to one ellipse: that is duplicate removal without a hand-set IoU threshold.</>}
        claims={[
          ['Predicting box quality and merging with EM beats a standard detector on dense shelves.', 'Table 3: AP 0.492 against 0.455 for RetinaNet, and AP at IoU 0.75 of 0.556 against 0.389.'],
          ['The count improves too, not only the boxes.', 'Table 3: count MAE 14.5 against 16.6 for RetinaNet. The base detector plus merge step without the quality layer is worse (MAE 24.0), so both parts matter.'],
          ['SKU-110K is large and very dense.', 'Section 4: 11,762 images, 147.4 objects per image on average, with 8,233 images for training, 588 for validation and 2,941 for testing.'],
        ]}
      />

      <H3>Choosing and training the detector</H3>
      <p>
        Candidates are the YOLO family from Ultralytics (YOLO11, YOLO26), RT-DETR, D-FINE and RF-DETR. Do not choose on COCO mAP. Choose on <strong>small-object recall at your resolution</strong> and <strong>latency on the target device</strong>, measured on a held-out set of stores. A model that is 2 points better on COCO but 30 percent slower per tile costs 30 percent more per photo with 20 tiles each.
      </p>
      <p>
        The recipe: pretrain on SKU-110K to learn what a facing looks like, then fine-tune on your in-domain photos. Train one class, "facing". Folding SKU identity into the detector would multiply classes by thousands and force a retrain at every catalog change. Training choices that matter on shelves: train at the tile size you infer at (1280), keep mosaic and scale augmentation (they create denser, smaller scenes), raise the maximum detections per image above your densest bay, and for anchor-based models check that anchors or strides fit 20 to 40 px boxes.
      </p>
      <Code lang="python" file="train_yolo.py">{String.raw`
# needs: pip install ultralytics  (downloads pretrained weights on first run; train on a GPU)
from ultralytics import YOLO

# shelf.yaml: path/train/val image folders and one class: {0: facing}
model = YOLO("yolo26n.pt")  # YOLO26 is NMS-free end to end; "yolo11n.pt" works the same way and keeps NMS
model.train(
    data="shelf.yaml",
    imgsz=1280,      # train at the tile size you will infer at
    epochs=100,
    batch=8,
    single_cls=True,  # detector says "facing"; the SKU comes from chapter 03
    mosaic=1.0,       # four photos in one: more small, crowded objects per batch
    scale=0.5,        # random zoom, keeps the size distribution wide
    close_mosaic=10,  # last 10 epochs without mosaic, so they match real photos
)
metrics = model.val(data="shelf.yaml", imgsz=1280, max_det=600, conf=0.25)  # raise max_det above your densest bay
print(metrics.box.map50)
`}</Code>
      <p>
        The arguments are standard Ultralytics training arguments (<code>data</code>, <code>imgsz</code>, <code>epochs</code>, <code>batch</code>, <code>mosaic</code>, <code>scale</code>, <code>close_mosaic</code>, <code>single_cls</code>), checked against the current Ultralytics docs, where <code>YOLO("yolo26n.pt")</code> is the documented pretrained entry point. Weights download on first run and training needs a GPU, so this block is only compile-checked here.
      </p>
      <p>
        <strong>Threshold selection.</strong> The confidence threshold that maximizes F1 or mAP is not the one that minimizes count error. Pick it on a validation set of stores by sweeping the threshold and computing <Term id="count-mae">count MAE</Term> per bay (next section). Often the best count threshold is lower than the F1-optimal one, because a missed facing and a false facing cancel in the count, but a false facing at the cost of a missed one does not cancel in the planogram comparison later, so look at both.
      </p>

      <H3>Density maps as a cross-check</H3>
      <p>
        A density map regresses, for each pixel, how much of an object sits there, such that the integral over the map is the count (CSRNet is the classic example). Ground truth is made by placing a Gaussian at each box center, normalized to integrate to 1:
      </p>
      <Math label="(2)">{String.raw`\text{count} = \sum_{x, y} D(x, y), \qquad D = \sum_{i=1}^{N} \mathcal{N}(\mathbf{c}_i, \sigma^2 I)`}</Math>
      <p>
        It never replaces the detector, because it gives no boxes and so cannot feed recognition or geometry. Its value is as a second opinion that fails differently. It handles heavy occlusion, where boxes would be ambiguous, but it blurs counts for objects of very different sizes. Use the disagreement as a flag: if the detector count and the density count differ by more than a tolerance, send the photo to review or to the active-learning queue.
      </p>
      <Code lang="python" file="density_check.py">{String.raw`
import numpy as np
from scipy.ndimage import gaussian_filter

rng = np.random.default_rng(2)
H, W = 300, 600
centers = np.stack([rng.uniform(10, H - 10, 112), rng.uniform(10, W - 10, 112)], 1).astype(int)

# ground-truth density map: one unit impulse per box centre, blurred
# with a Gaussian that integrates to 1, so the sum is the count
D = np.zeros((H, W))
for r, c in centers:
    D[r, c] += 1.0
D = gaussian_filter(D, sigma=6, mode="constant")
print(f"count from density map: {D.sum():.2f} (true {len(centers)})")

detector_count = 94
density_count = D.sum() * 0.97  # a regressor is never exact
rel = abs(detector_count - density_count) / density_count
print(f"detector {detector_count}, density {density_count:.1f}, disagreement {rel:.1%}")
print("flag for review" if rel > 0.10 else "ok")
`}</Code>
      <p>
        The ground-truth density map integrates to 111.89 for 112 centers (the small loss comes from points near the border and the Gaussian tails). A detector reporting 94 against a density estimate of 108.5 disagrees by 13 percent, over the 10 percent flag. The first thing to inspect is the tile seams and the NMS threshold, then glare regions.
      </p>

      <H3>Evaluating counts</H3>
      <p>
        mAP, precision and recall describe detection quality. The business metric is the count per bay. Report <strong>count MAE</strong>, the <strong>signed bias</strong> (a detector that undercounts every dense bay by 3 has an MAE of 3 and a bias of −3, and the bias tells you which way to fix it), and the <strong>share of bays within the agreed tolerance</strong> from <Link to="/deep/shelf/01-problem-and-data">chapter 01</Link>.
      </p>
      <Math label="(3)">{String.raw`\text{MAE} = \frac{1}{N} \sum_{i=1}^{N} \left| \hat{c}_i - c_i \right|, \qquad \text{bias} = \frac{1}{N} \sum_{i=1}^{N} \left( \hat{c}_i - c_i \right)`}</Math>
      <Code lang="python" file="count_mae.py">{String.raw`
import numpy as np

rng = np.random.default_rng(1)
n_bays = 60
gt = rng.integers(15, 130, n_bays)
# detector error grows with crowding: it undercounts dense bays
bias = -0.04 * (gt - 15) / 115 * gt
pred = np.round(gt + bias + rng.normal(0, 0.03 * gt)).astype(int)

err = pred - gt
mae = np.abs(err).mean()
rel = np.abs(err) / gt
print(f"count MAE = {mae:.2f} facings, signed bias = {err.mean():+.2f}, MAPE = {100 * rel.mean():.1f}%")
tol = 0.05  # the customer agreed on +-5 percent per bay
print(f"bays within {tol:.0%}: {(rel <= tol).mean():.0%}")

for lo, hi in ((0, 40), (40, 80), (80, 200)):
    m = (gt >= lo) & (gt < hi)
    print(f"  {lo:>3}-{hi:<3} facings: {m.sum():>2} bays, MAE {np.abs(err[m]).mean():.2f}, bias {err[m].mean():+.2f}")
worst = np.argsort(-np.abs(err))[:3]
print("bays to review first (index, gt, pred):", [(int(i), int(gt[i]), int(pred[i])) for i in worst])
`}</Code>
      <p>
        Over the 60 synthetic bays the MAE is 2.22 facings with a bias of −1.95 (it undercounts) and 82 percent of bays are inside ±5 percent. The density buckets show why you slice: bays with fewer than 40 facings have MAE 0.31, but bays above 80 have 4.00 and a bias of −3.91. A pooled MAE of 2.2 would hide that the dense bays are the ones failing.
      </p>
      <p>
        The error-analysis workflow is mechanical. Sort bays by absolute count error, open the worst in FiftyOne with ground truth and predictions overlaid, and give each a cause label (seam, NMS, glare, tag, occlusion, label error). The histogram of causes tells you what to fix first. Break results down by crowding level, store and capture type, always on held-out stores.
      </p>

      <TryIt>
        <li>Open the tiling planner with the default 4032 px photo and 1280 tiles. Find the smallest overlap, in steps of 32 px, where "lost" drops to zero. Compare it with the tallest facing printed in the readout.</li>
        <li>Change the model input to 960 and the tile size to 1920. What happens to the compute and to the smallest facing width in model pixels? Which setting gives more pixels per facing per unit of compute?</li>
        <li>In <code>crowded_nms.py</code> change the neighbour spacing from 40 to 30 px (IoU about 0.54). Which thresholds still keep all 10 facings, and does soft-NMS?</li>
        <li>In <code>tile_merge.py</code> set the tile size to 1024. How many tiles does an overlap of 448 give, and what is the new compute relative to 1280?</li>
      </TryIt>

      <Note kind="key" label="In practice">
        <ul>
          <li>Judge a detector by small-object recall at your resolution and by count error on held-out dense bays, not by COCO mAP.</li>
          <li>Size tile overlap above the largest facing in both directions, and train at the tile size you infer at.</li>
          <li>Pick the NMS threshold on count error, and test it on the densest bays first.</li>
          <li>Run a density-map or second-opinion count and send photos where the two disagree to review.</li>
        </ul>
      </Note>
      <FurtherReading
        items={[
          { title: 'Akyon, Altinuc and Temizel, "Slicing Aided Hyper Inference and Fine-tuning for Small Object Detection" (SAHI)', href: 'https://arxiv.org/abs/2202.06934', why: 'The tiling recipe used here, with experiments on how overlap and slice size change small-object recall.' },
          { title: 'Bodla et al., "Soft-NMS: Improving Object Detection With One Line of Code"', href: 'https://arxiv.org/abs/1704.04503', why: 'The original paper for the score-decay idea behind the crowded-scene remedy.' },
        ]}
      />
      <Checks>
        <Check q="Your overlap is smaller than the largest facing. What error appears at tile seams and how would you detect it in the data?">
          <p>Facings wider (or taller) than the overlap are not whole in any tile, so every tile sees only a fragment and the merge step drops them as cut boxes or counts them twice as halves. The count drops, and the missing boxes line up on a regular grid at the seam positions, spaced by the stride <M>t - o</M>.</p>
          <p>To detect it, plot the x and y positions of the missed ground-truth boxes (or of the count errors per bay) against the tile borders. A histogram of missed boxes with spikes at <M>k (t - o)</M> is the signature. In the example, overlap 256 against a 414 px tall facing missed 20 of 84 facings, all near horizontal seams.</p>
        </Check>
        <Check q="Detector count is 112 and the density-map count is 140. List three causes and what you would inspect first.">
          <p>The gap is 28 facings or 20 percent of the density count. Three plausible causes: NMS deleting true neighbours in a crowded region (the detector undercounts), a region of glare or a shadowed lower shelf where the detector scores fall below the threshold, and the density model overcounting on texture that is not a product (price-tag strips, repeated shelf edges).</p>
          <p>Inspect first the spatial map of the density minus detector disagreement: if it concentrates at tile seams, suspect overlap or merging; if in the densest rows, suspect NMS; if on a strip along the shelf edge, suspect the density model counting tags. A quick test is to rerun the detector with a higher NMS threshold and see how many boxes come back.</p>
        </Check>
        <Check q="Why might mAP improve while per-bay count MAE gets worse after you raise the NMS IoU threshold?">
          <p>Raising the threshold keeps more boxes. In ranked evaluation, extra low-scored duplicates add to recall without hurting average precision much, because AP weights precision at the high-score end of the ranking and the extra boxes are scored low. So mAP can go up.</p>
          <p>The count, however, takes every box above the confidence threshold. Duplicates that survive at a higher IoU threshold are counted, so a bay with 10 true facings and 3 surviving duplicates counts 13, an error of +3. mAP is a ranking metric and count MAE is a thresholded cardinality metric, which is why this chapter tunes the threshold on count error.</p>
        </Check>
        <Check q="A 4032 x 3024 photo with 1280 tiles and 640 px model input: what is the effective downscale and the smallest facing width in model pixels if the narrowest facing is 110 px?">
          <p>Each tile is resized from 1280 to 640 px, so the downscale is 2 and the narrowest facing becomes 55 px. A single pass over the full photo downscales by 4032 / 640 = 6.3 and the same facing is 17 px. Tiling buys 3.2 times more pixels per facing. The price is 20 tiles at overlap 448, so 20 times the compute of one 640 pass.</p>
        </Check>
      </Checks>
    </div>
  )
}
