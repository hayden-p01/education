import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, M, Math, Note, Refresher, Table, Term, TryIt, Walk } from '../../../components'
import { PromptToMaskSandbox } from '../widgets/m06Sandbox'
import { DiceIouFigure, UNetFigure } from '../widgets/m06Figures'
import '../widgets/m67.css'

const DICE_IOU_PY = String.raw`
import numpy as np

def dice(a, b, eps=1e-9):
    a, b = a.astype(bool), b.astype(bool)
    return 2 * (a & b).sum() / (a.sum() + b.sum() + eps)

def iou(a, b, eps=1e-9):
    a, b = a.astype(bool), b.astype(bool)
    return (a & b).sum() / ((a | b).sum() + eps)

def soft_dice_loss(p, g, eps=1e-6):
    """p: probabilities in [0, 1], g: binary ground truth, same shape."""
    inter = (p * g).sum()
    return 1 - (2 * inter + eps) / (p.sum() + g.sum() + eps)

H, W = 100, 100
gt = np.zeros((H, W), bool)
gt[40:60, 40:60] = True                  # 400 px object
pred = np.zeros((H, W), bool)
pred[44:64, 44:64] = True                # same size, shifted by (4, 4)

print("IoU  =", round(iou(pred, gt), 4))
print("Dice =", round(dice(pred, gt), 4))
j = iou(pred, gt)
print("2J/(1+J) =", round(2 * j / (1 + j), 4), "(equals Dice)")

# Pixel accuracy is misleading when the foreground is small.
pred_empty = np.zeros_like(gt)
print("pixel accuracy of 'all background':", (pred_empty == gt).mean())
print("Dice of 'all background':", round(dice(pred_empty, gt), 4))

# A tiny object: a 1 px boundary error moves IoU a lot.
small = np.zeros((H, W), bool); small[50:54, 50:54] = True     # 4x4 = 16 px
small_pred = np.zeros((H, W), bool); small_pred[51:55, 50:54] = True
big = np.zeros((H, W), bool); big[20:60, 20:60] = True         # 40x40 = 1600 px
big_pred = np.zeros((H, W), bool); big_pred[21:61, 20:60] = True
print("1 px shift, 4x4 object:  IoU =", round(iou(small_pred, small), 3))
print("1 px shift, 40x40 object: IoU =", round(iou(big_pred, big), 3))
print("soft Dice loss (perfect prob map):", round(float(soft_dice_loss(gt.astype(float), gt.astype(float))), 6))
`

const RLE_PY = String.raw`
import numpy as np

def rle_encode(mask):
    """COCO-style uncompressed RLE: column-major (Fortran) order, runs start with zeros."""
    flat = mask.astype(np.uint8).flatten(order="F")
    change = np.flatnonzero(np.diff(flat)) + 1
    bounds = np.concatenate([[0], change, [flat.size]])
    counts = np.diff(bounds).tolist()
    if flat[0] == 1:                 # the first run must be a run of zeros
        counts = [0] + counts
    return {"size": list(mask.shape), "counts": counts}

def rle_decode(rle):
    h, w = rle["size"]
    flat = np.zeros(h * w, np.uint8)
    pos, val = 0, 0
    for c in rle["counts"]:
        flat[pos:pos + c] = val
        pos += c
        val ^= 1
    return flat.reshape((h, w), order="F").astype(bool)

mask = np.zeros((6, 8), bool)
mask[1:4, 2:6] = True                # a 3 x 4 block = 12 px
rle = rle_encode(mask)
print(rle)
assert (rle_decode(rle) == mask).all()
print("area from RLE:", sum(rle["counts"][1::2]))   # odd positions are the runs of ones
big = np.zeros((1080, 1920), bool); big[300:700, 500:900] = True
print("1080p mask:", big.size, "bools ->", len(rle_encode(big)["counts"]), "run lengths")
`

const UNET_PY = String.raw`
import torch
import torch.nn as nn
import torch.nn.functional as F

def block(cin, cout):
    return nn.Sequential(
        nn.Conv2d(cin, cout, 3, padding=1), nn.BatchNorm2d(cout), nn.ReLU(inplace=True),
        nn.Conv2d(cout, cout, 3, padding=1), nn.BatchNorm2d(cout), nn.ReLU(inplace=True),
    )

class TinyUNet(nn.Module):
    def __init__(self, in_ch=3, n_classes=3, base=8):
        super().__init__()
        self.e1, self.e2, self.e3 = block(in_ch, base), block(base, 2 * base), block(2 * base, 4 * base)
        self.bott = block(4 * base, 8 * base)
        self.pool = nn.MaxPool2d(2)
        self.up3 = nn.ConvTranspose2d(8 * base, 4 * base, 2, stride=2)
        self.d3 = block(8 * base, 4 * base)          # 4b (up) + 4b (skip)
        self.up2 = nn.ConvTranspose2d(4 * base, 2 * base, 2, stride=2)
        self.d2 = block(4 * base, 2 * base)
        self.up1 = nn.ConvTranspose2d(2 * base, base, 2, stride=2)
        self.d1 = block(2 * base, base)
        self.head = nn.Conv2d(base, n_classes, 1)

    def forward(self, x, verbose=False):
        s1 = self.e1(x)                       # full resolution
        s2 = self.e2(self.pool(s1))           # 1/2
        s3 = self.e3(self.pool(s2))           # 1/4
        b = self.bott(self.pool(s3))          # 1/8
        d3 = self.d3(torch.cat([self.up3(b), s3], dim=1))
        d2 = self.d2(torch.cat([self.up2(d3), s2], dim=1))
        d1 = self.d1(torch.cat([self.up1(d2), s1], dim=1))
        if verbose:
            for name, t in [("enc1", s1), ("enc2", s2), ("enc3", s3), ("bottleneck", b), ("dec3", d3), ("dec2", d2), ("dec1", d1)]:
                print(f"{name:10s} {tuple(t.shape)}")
        return self.head(d1)

torch.manual_seed(0)
net = TinyUNet()
x = torch.randn(1, 3, 64, 96)
logits = net(x, verbose=True)
print("logits    ", tuple(logits.shape), "-> one score per class per pixel")
print("parameters:", sum(p.numel() for p in net.parameters()))

# One training step with cross-entropy on random labels, to show the loss shape.
y = torch.randint(0, 3, (1, 64, 96))
loss = F.cross_entropy(logits, y)
loss.backward()
print("cross-entropy at init:", round(loss.item(), 3), "(about ln 3 = 1.099)")
`

const MASKRCNN_PY = String.raw`
# needs: torchvision (installed) + downloads the COCO-trained weights on first run (about 170 MB)
import numpy as np
import torch
import torchvision
from torchvision.models.detection import maskrcnn_resnet50_fpn

model = maskrcnn_resnet50_fpn(weights="DEFAULT").eval()
img = torch.rand(3, 480, 640)                          # replace with a real photo: float RGB in [0, 1], shape (3, H, W)
with torch.no_grad():
    out = model([img])[0]                              # a list of images in, a list of dicts out

keep = out["scores"] > 0.5
boxes = out["boxes"][keep]                             # (N, 4) x1, y1, x2, y2 in pixels
labels = out["labels"][keep]                           # COCO category ids
masks = out["masks"][keep, 0] > 0.5                    # (N, H, W): the 28 x 28 mask logits were already pasted back to image size
for b, l, m in zip(boxes, labels, masks):
    print(int(l), b.round().tolist(), "area", int(m.sum()), "px")
`

const GROW_PY = String.raw`
import numpy as np
from collections import deque

def region_grow(img, positives, negatives, tol=0.12):
    """A toy stand-in for a promptable decoder (the widget above runs this logic). Not SAM."""
    h, w = img.shape
    ref = np.mean([img[v, u] for u, v in positives])
    prompts = [(u, v, True) for u, v in positives] + [(u, v, False) for u, v in negatives]
    def nearest_is_positive(u, v):
        d = [((pu - u) ** 2 + (pv - v) ** 2, not pos) for pu, pv, pos in prompts]
        return min(d)[1] is False
    mask = np.zeros((h, w), bool)
    q = deque()
    for u, v in positives:
        mask[v, u] = True
        q.append((u, v))
    while q:
        u, v = q.popleft()
        for du, dv in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            uu, vv = u + du, v + dv
            if 0 <= uu < w and 0 <= vv < h and not mask[vv, uu]:
                if abs(img[vv, uu] - ref) <= tol and nearest_is_positive(uu, vv):
                    mask[vv, uu] = True
                    q.append((uu, vv))
    return mask

# Two touching "apples" of almost the same brightness on a dark table.
yy, xx = np.mgrid[0:36, 0:48]
img = np.full((36, 48), 0.18)
a = (xx - 17.5) ** 2 + (yy - 18) ** 2 <= 7.2 ** 2
b = (xx - 28.5) ** 2 + (yy - 17) ** 2 <= 7.6 ** 2
img[a], img[b] = 0.84, 0.80
gt_a = a & ~b

for negs in ([], [(32, 17)]):
    m = region_grow(img, [(14, 18)], negs)
    iou = (m & gt_a).sum() / (m | gt_a).sum()
    print(f"negative points {negs}: area {m.sum():3d} px, IoU with apple A = {iou:.2f}")
`

export default function M06_1SegmentationModels() {
  return (
    <div className="m06">
      <Refresher>
        <p>
          Segmentation reuses the backbone and feature pyramid of <Link to="/course/04-1-convolutional-networks#receptive-fields-and-feature-pyramids">lesson 04.1</Link> and the detection ideas of lessons 05.1 and 05.2: <Link to="/course/05-1-how-detectors-work#the-detection-problem">IoU</Link> (now over pixels instead of boxes), <Link to="/course/05-2-measuring-and-counting#measuring-detectors-precision-recall-map">average precision</Link> and Hungarian matching. Mask cleanup uses <Link to="/course/02-1-filters-and-edges#morphology-and-connected-components">morphology and connected components</Link> from lesson 02.1.
        </p>
      </Refresher>
      <p>
        This lesson answers one question: how does a network decide which pixels belong to which thing, and how do you score the answer? It covers the three label types, the network families that produce them, and the losses and metrics that train and judge them. <Link to="/course/06-2-segment-anything">Lesson 06.2</Link> then shows promptable models and turns masks into measurements.
      </p>
      <H3>Three kinds of segmentation</H3>
      <p>
        Segmentation answers a question detection cannot: which pixels? There are three flavors, and the difference is not a detail. It decides whether you can count objects, whether you can separate two touching ones, and how you store the result.
      </p>
      <p>
        <strong><Term id="semantic-segmentation">Semantic segmentation</Term></strong> assigns one class to every pixel and nothing else. Two apples that touch are one blob of "apple" pixels, and there is no way to say how many apples there are. <strong><Term id="instance-segmentation">Instance segmentation</Term></strong> gives one binary mask per object, for "things" only (countable, with a clear shape: people, apples, boxes). Pixels that belong to no object are simply left out. <strong><Term id="panoptic-segmentation">Panoptic segmentation</Term></strong> combines both: every pixel gets a class, and every pixel that belongs to a thing also gets an instance ID. "Stuff" (table, floor, sky, plate) has a class but no instances.
      </p>
      <Table label="Three segmentation types compared">
        <thead>
          <tr><th>Type</th><th>Output</th><th>Stuff</th><th>Things</th><th>Can you count?</th><th>Use it for</th></tr>
        </thead>
        <tbody>
          <tr><td>Semantic</td><td>one <M>{String.raw`H \times W`}</M> class map</td><td>yes</td><td>merged per class</td><td>no</td><td>regions: plate, road, floor, lesion area</td></tr>
          <tr><td>Instance</td><td>N binary masks + class + score</td><td>no</td><td>one mask each</td><td>yes</td><td>countable objects, per-object measurements</td></tr>
          <tr><td>Panoptic</td><td>class map + instance ID map</td><td>yes</td><td>one segment each, no overlaps</td><td>yes</td><td>full scene parse, one label per pixel</td></tr>
        </tbody>
      </Table>
      <p>
        Storage matters once masks leave the notebook. A semantic result is an <M>{String.raw`H \times W`}</M> array of small integers (class IDs). A panoptic result packs both into one integer per pixel, commonly <M>{String.raw`\text{class} \times 1000 + \text{instance}`}</M>, so a pixel value of 2003 means class 2, instance 3. An instance result is a list of binary masks, and storing 50 masks of a 1080p image as raw booleans costs 50 × 2,073,600 bytes, about 104 MB. So datasets use <strong>polygons</strong> (a list of <M>{String.raw`(x, y)`}</M> vertices, compact but lossy at holes) or <strong><Term id="run-length-encoding">run-length encoding</Term></strong> (RLE).
      </p>
      <p>
        COCO's RLE walks the mask in <em>column-major</em> order and stores alternating run lengths, starting with a run of zeros. The code below implements it, so you can see why a 400 × 400 square in a 1080p mask is 801 numbers instead of two million booleans, and why a bug that scans row-major corrupts every mask.
      </p>
      <Code lang="python" file="rle.py">{RLE_PY}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>The mask is flattened with <code>order="F"</code> (column-major), which is what COCO and <code>pycocotools</code> expect. Flattening row-major would produce a valid-looking but wrong RLE.</Walk.Step>
        <Walk.Step><code>np.diff</code> finds where the value flips. The run lengths are the gaps between flips, and a mask that starts with a 1 gets a leading 0-length run so that even positions are always zeros.</Walk.Step>
        <Walk.Step>The toy 6 × 8 mask prints <code>[13, 3, 3, 3, 3, 3, 3, 3, 14]</code>: 13 zeros before the first column that contains the block, then alternating 3 ones and 3 zeros for each of the four block columns, ending with 14 zeros. The area is the sum of the odd-position runs, 12, without decoding.</Walk.Step>
        <Walk.Step>The 1080p example shows the payoff: 801 run lengths (one pair of runs per column of the 400-column square, plus one) stand in for 2,073,600 booleans.</Walk.Step>
      </Walk>
      <p>Which type to choose follows from the question you need answered. Use semantic for regions that have no count (plate, table, floor). Use instance when you count or measure individual objects, which is the shelf and food cases. Use panoptic when you want a complete, non-overlapping parse of a scene.</p>
      <Note kind="warn" label="Common trap">
        <p>A semantic model that scores 90 percent <Term id="mean-iou">mean IoU</Term> on "product" can still be useless for counting: a fully packed shelf is one big "product" region no matter how many items it holds. Metrics that reward region overlap say nothing about the separation you need. See the check questions at the end.</p>
      </Note>
      <h4>Try it: the same pixels, three labelings</h4>
      <p>
        The sandbox below uses a tiny synthetic scene (48 × 36 cells) with a plate and two apples that overlap. Use the Labels selector to regroup the same pixels: in <em>semantic</em> view both apples share one color and one label, in <em>instance</em> view only the apples are separated (stuff is grey), and in <em>panoptic</em> view the plate and table keep their class colors while each apple gets its own ID. Then click to place points and watch a mask grow.
      </p>
      <p>
        This is a <strong>stand-in</strong>, not <Term id="sam">SAM</Term>. Real promptable models (<Link to="/course/06-2-segment-anything#segment-anything-sam-sam-2-sam-3">lesson 06.2</Link>) run a large learned <Term id="encoder-decoder">encoder</Term> and decoder. The sandbox replaces them with a rule you can read in a minute: grow outward from positive points over cells of similar intensity, and give a cell to whichever prompt is nearest. It is honest enough to show the two things that matter about prompts. One positive point on an apple gives an ambiguous answer, because apple B is nearly the same brightness and touches apple A, so the mask leaks. A negative point on apple B resolves it.
      </p>
      <PromptToMaskSandbox />
      <p>
        The readout compares the mask against the ground-truth instance under your first positive point. With the initial point on apple A and no negative point you see the leak: the mask area is about double the apple and IoU is low. Add a negative point on apple B and the IoU rises to about 0.9. The same stand-in as code, so you can reuse it in a test:
      </p>
      <Code lang="python" file="region_grow.py">{GROW_PY}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>The reference intensity is the mean of the positive seed pixels. A cell qualifies if it is within <code>tol</code> of that reference, so tolerance plays the role of "how different may a pixel look and still be the same thing".</Walk.Step>
        <Walk.Step><code>nearest_is_positive</code> is the only place negative points act: a cell goes to the closest prompt in Euclidean distance, so a negative point carves out the half of the image nearer to it. A real decoder learns a far richer version of this.</Walk.Step>
        <Walk.Step>The queue is a breadth-first search. In the widget, the BFS depth of each cell is the frontier step you step through with Play.</Walk.Step>
        <Walk.Step>The printout compares against apple A with apple B excluded. Without the negative point the mask floods both apples (area 324 px, IoU 0.43). With it, the mask stops near the bisector (area 155 px, IoU 0.90).</Walk.Step>
      </Walk>

      <H3>Encoder-decoder networks</H3>
      <p>
        A classifier throws spatial layout away on purpose: after a stack of convolutions and pooling, a global average turns an image into one vector. For segmentation you need the opposite, a score for every pixel. The recipe that every dense-prediction network still follows is an <strong>encoder</strong> that shrinks the image while enriching features (a backbone from <Link to="/course/04-1-convolutional-networks">lesson 04.1</Link> or <Link to="/course/04-2-transformers-and-pretraining#choosing-and-adapting-a-backbone">04.2</Link>) and a <strong>decoder</strong> that grows the resolution back.
      </p>
      <p>
        <strong>FCN</strong> (fully convolutional network) was the first clean version. Replace the final fully connected layers of a classifier with 1 × 1 convolutions so the output is a coarse class map, then upsample it back to the input size. Coarse upsampling alone is blurry, since a 1/32 map has one cell per 32 × 32 pixels, so FCN added <em>skip connections</em>: add predictions from earlier, finer layers (1/16, 1/8) to the upsampled coarse ones. That is where the idea starts that deep features say what and shallow features say where.
      </p>
      <p>
        <strong><Term id="u-net">U-Net</Term></strong> makes the skip systematic. The encoder halves the resolution and doubles the channels at each stage. The decoder upsamples and, at each stage, <em>concatenates</em> the encoder feature map of the same resolution before more convolutions. The U-shape in the figure is the data flow. It is the workhorse for medical and small-data segmentation because it trains well from a few hundred images, and because concatenation preserves sharp boundaries.
      </p>
      <UNetFigure />
      <p>
        The code below builds that U-Net at toy scale and prints every feature map shape. Read the shapes against the figure: the skip concatenation is why a decoder block has <M>{String.raw`4b + 4b = 8b`}</M> input channels but only <M>{String.raw`4b`}</M> output channels.
      </p>
      <Code lang="python" file="tiny_unet.py">{UNET_PY}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step><code>block</code> is the unit that repeats everywhere: two 3 × 3 convolutions with batch norm and ReLU. <code>padding=1</code> keeps the spatial size, so shapes only change at the pool and up-convolution steps (the original U-Net used unpadded convolutions and cropped the skips, modern code pads).</Walk.Step>
        <Walk.Step>The encoder keeps <code>s1, s2, s3</code> for the skips and pools after each. The input 64 × 96 becomes 32 × 48, 16 × 24 and 8 × 12 at the bottleneck, with channels 8, 16, 32 and 64.</Walk.Step>
        <Walk.Step>Each decoder stage runs <code>ConvTranspose2d(…, 2, stride=2)</code>, which doubles height and width, then <code>torch.cat([up, skip], dim=1)</code> stacks them along channels.</Walk.Step>
        <Walk.Step>The 1 × 1 head maps the last feature map to one logit per class per pixel: output shape <code>(1, 3, 64, 96)</code>. The initial cross-entropy is close to <M>{String.raw`\ln 3`}</M> because an untrained network is nearly uniform over 3 classes.</Walk.Step>
      </Walk>
      <p>
        <strong>DeepLabv3+</strong> attacks a different problem: context at several scales without losing resolution. <em><Term id="atrous-convolution">Atrous</Term></em> (dilated) convolutions insert gaps between kernel taps, so a 3 × 3 kernel with dilation rate <M>r</M> covers <M>{String.raw`3 + 2(r-1)`}</M> pixels per side with the same 9 weights. For <M>{String.raw`r = 6`}</M> that is a 13 × 13 footprint. <strong>Atrous spatial pyramid pooling</strong> (ASPP) runs several rates in parallel (for example 6, 12 and 18 at output stride 16) plus global pooling, and fuses them, so one layer sees small and large context. A light decoder then upsamples by 4 and merges a low-level feature map for sharp edges.
      </p>
      <Table label="Practical choices for encoder-decoder segmenters">
        <thead><tr><th>Choice</th><th>Options</th><th>What to do</th></tr></thead>
        <tbody>
          <tr><td>Output stride</td><td>8, 16, 32</td><td>Stride 16 is the usual compromise: a 512 × 512 input gives a 32 × 32 feature map. Stride 8 helps thin structures and costs memory and time.</td></tr>
          <tr><td>Upsampling</td><td>bilinear versus transposed conv</td><td>Bilinear plus a convolution has no checkerboard artifacts and is the safe default. Transposed convolutions learn the upsampling but can show a grid pattern.</td></tr>
          <tr><td>Backbone</td><td>ResNet, ConvNeXt, Swin, DINOv2 features</td><td>Start with a pretrained backbone from <Link to="/course/04-2-transformers-and-pretraining#choosing-and-adapting-a-backbone">lesson 04.2</Link>. Frozen self-supervised features plus a small decoder is a strong baseline for little data.</td></tr>
          <tr><td>Class imbalance</td><td>weighted CE, <Term id="dice-loss">Dice</Term>, focal, crops</td><td>Use a loss that does not reward predicting background (next sections) and sample training crops that contain the rare class.</td></tr>
        </tbody>
      </Table>
      <GoesWrong
        title="Resizing a label mask like a photo"
        symptom="After you resize masks to the training size, a class that never appears in that region shows up along the boundary between two others, and the model learns a ghost class. Loss spikes appear on boundary pixels."
        cause={<>Bilinear or bicubic interpolation averages neighboring values, and class IDs are names, not quantities. A 1 next to a 3 averages to 2. In a quick check, an 8 x 8 map holding only classes 1 and 3 had IDs 1, 2 and 3 after a bilinear <code>cv2.resize</code> to 16 x 16, and only 1 and 3 with <code>INTER_NEAREST</code>. The same bug hits augmentation (rotation, scaling) when the mask goes through the image's interpolation mode.</>}
        fix={<>Resize and warp label maps with nearest-neighbor interpolation, always. Resize the image with bilinear or area interpolation, the mask with nearest. After any transform, assert that <code>np.unique(mask)</code> is a subset of the valid class IDs plus your ignore value.</>}
      />

      <H3>Mask R-CNN and instance masks</H3>
      <p>
        <Term id="mask-rcnn">Mask R-CNN</Term> gets instances by <em>detecting first and segmenting second</em>. It is Faster R-CNN (<Link to="/course/05-1-how-detectors-work#from-two-stage-to-one-stage">lesson 05.1</Link>) plus a small mask branch. Every detected box is handed to the branch, which predicts a binary mask inside the box. Because each mask is predicted separately for its own box, two touching objects get two masks, which a semantic network cannot do.
      </p>
      <p>
        The key piece is <strong>RoIAlign</strong>. The older RoIPool rounds a box to the feature grid, then rounds again when splitting it into bins. Both roundings shift the crop. A box edge at <M>{String.raw`x = 13.7`}</M> on a stride-16 feature map lands at <M>{String.raw`13.7 / 16 = 0.856`}</M> cells; rounding to cell 1 moves it by <M>0.144</M> cells, which is 2.3 pixels in the image. That is harmless for a box and ruinous for a mask whose boundary has to be right. RoIAlign never rounds. It samples the feature map by bilinear interpolation at regularly spaced points inside each bin, so the crop is aligned to the true box.
      </p>
      <p>
        The branch is a small FCN that outputs <M>{String.raw`K \times 28 \times 28`}</M> logits, one binary mask per class, and the loss is applied only to the channel of the true class. Classes do not compete for pixels, which works better than a per-pixel softmax over classes. At inference you take the channel of the predicted class, resize the 28 × 28 map to the box size, threshold at 0.5, and paste it into the image.
      </p>
      <p>
        Three limits follow from this design. <strong>Mask resolution is low:</strong> a 28 × 28 map stretched over a 280-pixel-wide box has one cell per 10 pixels, so edges are smooth but approximate. <strong>Mask quality depends on box quality:</strong> if the box cuts off part of the object, the mask cannot extend beyond it. <strong>Crowded overlap is hard:</strong> two heavily overlapping boxes both claim the shared pixels. YOLO segmentation heads take a different route for speed: they predict a few <em>prototype</em> masks for the whole image and per-object coefficients, and each mask is a linear combination of prototypes cropped to its box.
      </p>
      <Code lang="python" file="maskrcnn_tv.py">{MASKRCNN_PY}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step><code>weights="DEFAULT"</code> picks the best available COCO checkpoint for <code>maskrcnn_resnet50_fpn</code> and downloads it once. Without weights you would get random output.</Walk.Step>
        <Walk.Step>torchvision detection models take a <em>list</em> of RGB float tensors in <M>{String.raw`[0, 1]`}</M> and do their own normalization and resizing, which is why the input is not batched or standardized by hand.</Walk.Step>
        <Walk.Step>Each result dict has <code>boxes</code>, <code>labels</code>, <code>scores</code> and <code>masks</code>. The masks are already pasted back to full image size as probabilities of shape <code>(N, 1, H, W)</code>, so you threshold at 0.5 and drop the channel axis.</Walk.Step>
        <Walk.Step>The postprocessing you add yourself: filter by score, remove tiny connected components, and decide what to do with overlapping masks (keep both, or give each shared pixel to the higher score).</Walk.Step>
      </Walk>

      <H3>Query-based segmentation</H3>
      <p>
        <strong><Term id="mask2former">Mask2Former</Term></strong> follows the DETR idea (<Link to="/course/05-1-how-detectors-work#detr-and-set-prediction">lesson 05.1</Link>) but outputs masks. A fixed set of <M>Q</M> object queries (say 100) goes through a transformer decoder. Each query ends as an embedding <M>{String.raw`\mathbf{q}_i \in \mathbb{R}^{C}`}</M> that stands for one segment: one object, or one stuff region. A pixel decoder produces per-pixel embeddings <M>{String.raw`E(x) \in \mathbb{R}^{C}`}</M> at 1/4 resolution. The mask of query <M>i</M> is a dot product at every pixel:
      </p>
      <Math label="(1)">{String.raw`M_i(x) = \sigma\!\left(\mathbf{q}_i^{\top} E(x)\right), \qquad \text{class}_i = \operatorname{softmax}\!\left(W \mathbf{q}_i\right) \text{ over } K{+}1 \text{ classes (including "no object")}`}</Math>
      <p>
        Training needs to decide which query is responsible for which ground-truth segment, so it uses <strong>Hungarian matching</strong> on a cost that mixes class probability with a mask cost (Dice plus binary cross-entropy). With 100 queries and 2 apples in the image, 2 queries get matched to the apples and the other 98 are trained to predict "no object". The same architecture handles semantic, instance and panoptic output, and only the label assembly at the end differs. That unification is the reason to use it.
      </p>
      <p>
        <strong>Masked attention</strong> is what made it train quickly. In a normal cross-attention layer a query can attend to every pixel. In masked attention, a query attends only to pixels inside the foreground of its own mask prediction from the previous layer, so each query concentrates on a local region instead of searching the whole image from scratch.
      </p>
      <Table label="When to pick which family">
        <thead><tr><th>Family</th><th>Strength</th><th>Cost</th><th>Pick it when</th></tr></thead>
        <tbody>
          <tr><td>U-Net / DeepLab</td><td>Simple, fast, great with small data</td><td>Semantic only</td><td>One or a few classes, regions, medical-style data</td></tr>
          <tr><td>Mask R-CNN, YOLO-seg</td><td>Instances with boxes and scores</td><td>Low mask resolution, needs good boxes</td><td>Countable objects, real-time or edge</td></tr>
          <tr><td>Mask2Former</td><td>One model for all three label types</td><td>Heavier, slower than YOLO-style heads</td><td>Panoptic or mixed tasks, offline quality</td></tr>
          <tr><td>Promptable (SAM family)</td><td>Masks with no task training</td><td>Class-agnostic, needs prompts</td><td>No labels yet, labeling tools, mask from a given box</td></tr>
        </tbody>
      </Table>
      <p>For edge deployment the heavier models are usually distilled into a smaller student, or replaced by a detector plus a promptable mask model, which covers many cases without a custom segmentation head.</p>

      <H3>Losses and metrics</H3>
      <p>
        <strong>Pixel cross-entropy</strong> treats every pixel as an independent classification and averages the losses. That is also its weakness: if 2 percent of pixels are foreground, a network that predicts "background" everywhere gets 98 percent pixel accuracy and a small loss, and the gradient from the rare class is drowned. Two fixes are common. Reweight classes (weighted CE) or mine hard pixels (focal loss, which scales each pixel's loss by <M>{String.raw`(1 - p_t)^{\gamma}`}</M> so easy pixels contribute little). Or switch to an overlap loss.
      </p>
      <Math label="(2)">{String.raw`\mathrm{Dice} = \frac{2\,|A \cap B|}{|A| + |B|}, \qquad \mathrm{IoU} = \frac{|A \cap B|}{|A \cup B|}, \qquad \mathrm{Dice\ loss} = 1 - \frac{2\sum_x p_x g_x}{\sum_x p_x + \sum_x g_x}`}</Math>
      <p>
        The loss uses soft probabilities <M>p_x</M> and binary labels <M>g_x</M>. Because it divides by the total foreground, it measures overlap relative to object size, so a small object counts as much as a large one. Dice and IoU are related by <M>{String.raw`\mathrm{Dice} = 2J / (1 + J)`}</M> with <M>J</M> the IoU. For two 20 × 20 squares shifted by (4, 4), the intersection is <M>{String.raw`16 \times 16 = 256`}</M>, the union is <M>{String.raw`400 + 400 - 256 = 544`}</M>, IoU is 0.471 and Dice is 0.640. The relation is monotone, so the two rank models identically. People train with Dice because its gradient is better behaved for small foreground, and report IoU because it is the common currency of detection and COCO-style evaluation. Boundary-aware losses add a term that penalizes distance from the true contour, helping thin structures.
      </p>
      <DiceIouFigure />
      <Code lang="python" file="dice_iou.py">{DICE_IOU_PY}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step><code>dice</code> and <code>iou</code> work on boolean masks. The tiny <code>eps</code> avoids 0/0 when both masks are empty.</Walk.Step>
        <Walk.Step>The shifted squares reproduce the hand calculation: IoU 0.4706, Dice 0.64, and <M>{String.raw`2J/(1+J)`}</M> gives the same 0.64.</Walk.Step>
        <Walk.Step>"All background" scores 0.96 pixel accuracy on a 400-pixel object in 10,000 pixels and Dice 0. That is the case for never reporting pixel accuracy alone.</Walk.Step>
        <Walk.Step>A one-pixel shift costs a 4 × 4 object 40 percent of its IoU (0.6) and a 40 × 40 object only 5 percent (0.951). Boundary noise matters most on small objects.</Walk.Step>
        <Walk.Step><code>soft_dice_loss</code> is what you would backpropagate through: it uses probabilities, not thresholded masks.</Walk.Step>
      </Walk>
      <GoesWrong
        title="Two IoU numbers for one model"
        symptom="Your validation IoU is 0.55, a colleague's script reports 0.89 on the same predictions, and a paper's table matches neither."
        cause={<>The averaging differs. With two images, a large object at IoU 0.90 (900 of 1,000 union pixels) and a tiny one at 0.20 (2 of 10), the mean of per-image IoUs is 0.55, while summing intersections and unions over the dataset first gives 0.893. Per-image averaging weights every image equally and punishes small objects. Dataset-level (or per-class) accumulation weights every pixel equally and lets large objects dominate. Mean IoU adds a third choice: classes absent from an image can be skipped, counted as 0, or counted as 1.</>}
        fix="Decide the protocol before training and state it with the number: per-image or accumulated, per-class mean, how empty classes are treated, which label is ignored. For counting and measurement of small items, per-instance IoU or mask AP is the number that matches your use. Copy the evaluator of the benchmark when you compare with a paper."
      />
      <p>
        The metrics you will see: <strong>pixel accuracy</strong> (misleading, as above), <strong>mean IoU</strong> (IoU per class, then average), <strong>Dice</strong>, and <strong><Term id="boundary-iou">boundary IoU</Term></strong> (IoU restricted to a thin band around the contour, to expose edge errors that whole-mask IoU hides on large objects). For instances you report <strong>mask AP</strong>, the same average precision as in <Link to="/course/05-2-measuring-and-counting#measuring-detectors-precision-recall-map">lesson 05.2</Link> but with <Term id="mask-iou">mask IoU</Term> deciding a match. For panoptic you report <strong><Term id="panoptic-quality">panoptic quality</Term></strong>:
      </p>
      <Math label="(3)">{String.raw`\mathrm{PQ} = \underbrace{\frac{\sum_{(p,g) \in TP} \mathrm{IoU}(p, g)}{|TP|}}_{\text{SQ, segmentation quality}} \times \underbrace{\frac{|TP|}{|TP| + \tfrac12 |FP| + \tfrac12 |FN|}}_{\text{RQ, recognition quality}}`}</Math>
      <p>
        A predicted and a true segment match (a TP) when their IoU exceeds 0.5. Suppose a class has 5 true segments, the model finds 4 of them with IoUs 0.90, 0.80, 0.85 and 0.75, misses one (FN) and predicts one extra (FP). Then SQ is <M>{String.raw`3.30 / 4 = 0.825`}</M>, RQ is <M>{String.raw`4 / (4 + 0.5 + 0.5) = 0.8`}</M> and PQ is 0.66. SQ says "how good are the masks you found", RQ says "did you find the right things", and PQ keeps you from hiding a recognition problem behind pretty masks.
      </p>
      <Note kind="warn" label="Evaluate the measurement, not just the mask">
        <p>Labels have noise and boundaries are ambiguous: two annotators disagree by a pixel or two on most contours. For a downstream measurement that error propagates directly. For a disk of radius <M>r</M>, a boundary error of <M>\delta</M> pixels changes the area by about <M>{String.raw`2\delta / r`}</M>: 2 percent at <M>r = 100</M> px, 20 percent at <M>r = 10</M> px. A model with 0.92 IoU can still give a 15 percent error in grams. Whenever the mask feeds a number, report the error of that number against a measured truth.</p>
      </Note>

      <Note kind="key" label="In practice">
        <ul>
          <li>Pick the label type from the question: regions without a count need semantic, anything you count or measure needs instances.</li>
          <li>Treat label maps as categories: nearest-neighbor resizing, fixed class IDs, and a stated ignore value. Check <code>np.unique</code> after every transform.</li>
          <li>Write the metric protocol next to the number (per-image or dataset, per-class, empty classes), and for measurements report the error of the final number, not only IoU.</li>
          <li>Start from a pretrained backbone and a simple decoder; reach for Mask2Former only when you need panoptic output or one model for several label types.</li>
        </ul>
      </Note>

      <TryIt>
        <li>Leave the single positive point on apple A and the tolerance at 0.12. Read the IoU: the mask has leaked into apple B. Add one negative point inside apple B and watch the IoU jump. Then move the negative point close to the overlap and see where the mask boundary lands (the bisector between the two points).</li>
        <li>Remove all points, click once on the plate with tolerance 0.12, then raise the tolerance to 0.4. Does the mask stop at the apples? Why is a high tolerance a poor substitute for a better prompt?</li>
        <li>Press Play after placing a point and count frontier steps. Does a larger tolerance take more or fewer steps to cover the same object, and why?</li>
        <li>In <code>dice_iou.py</code>, change the shift from 4 to 1 and then 10 pixels and plot Dice against IoU. Check that Dice stays above IoU and equals <M>{String.raw`2J/(1+J)`}</M> every time.</li>
      </TryIt>

      <FurtherReading
        items={[
          { title: 'Mask R-CNN', href: 'https://arxiv.org/abs/1703.06870', why: 'detect first, segment second, and the RoIAlign argument you computed above.' },
          { title: 'U-Net: Convolutional Networks for Biomedical Image Segmentation', href: 'https://arxiv.org/abs/1505.04597', why: 'the skip-connection design behind the figure, written for small datasets.' },
          { title: 'Masked-attention Mask Transformer for Universal Image Segmentation', href: 'https://arxiv.org/abs/2112.01527', why: 'the Mask2Former paper: one query-based model for semantic, instance and panoptic output.' },
        ]}
      />

      <Checks>
        <Check q="A model labels all shelf pixels as &quot;product&quot; with 90 percent mIoU. Why can that still be useless for counting, and which segmentation type do you need?">
          <p>Semantic segmentation answers "is this pixel product?", not "which item is it?". On a packed shelf, neighboring items touch, so the product region is one connected blob and a high IoU on it is compatible with any number of items inside. Counting needs separation, so you need <strong>instance</strong> segmentation (or a detector), where every item gets its own mask or box. If you also need the shelf, price labels and empty gaps classified, <strong>panoptic</strong> adds those stuff regions. The metric to watch is then per-instance: mask AP or panoptic quality, and the count error itself.</p>
        </Check>
        <Check q="Dice and IoU are monotonically related. Why do people still choose Dice as a loss, and which would you report?">
          <p>With <M>{String.raw`\mathrm{Dice} = 2J/(1+J)`}</M> the two agree on which of two predictions is better, so ranking never changes. As losses they differ in gradient shape: Dice weights the overlap by the combined foreground size, which is more stable and often trains faster on small foreground, and soft Dice is smooth and easy to implement. The values differ (at IoU 0.5 the Dice is 0.667). For reporting I would give IoU because it is the standard in detection, mask AP and COCO tooling, and state it explicitly (or give both). The mask metric still needs to be paired with the error of the downstream number.</p>
        </Check>
        <Check q="A box edge sits at x = 13.7 on a stride-16 feature map. How far does RoIPool's rounding shift it in the image, and what does RoIAlign do instead?">
          <p>On the feature map the edge is at <M>{String.raw`13.7/16 = 0.856`}</M> cells. RoIPool rounds it to cell 1, a shift of 0.144 cells, which is <M>{String.raw`0.144 \times 16 = 2.3`}</M> pixels in the image. A second rounding when dividing the box into bins can add more. RoIAlign keeps the fractional coordinates and samples the feature map with bilinear interpolation at regular points inside each bin, so no shift is introduced and mask boundaries stay aligned.</p>
        </Check>
      </Checks>
    </div>
  )
}
