import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InTheWild, M, Note, ReadingPaper, Refresher, Table, Term, TryIt, Walk } from '../../../components'
import '../widgets/m67.css'

const SAM2_PY = String.raw`
# needs: pip install git+https://github.com/facebookresearch/sam2.git  (and downloads the checkpoint from Hugging Face on first run)
import numpy as np
import torch
from sam2.sam2_image_predictor import SAM2ImagePredictor

image = np.zeros((480, 640, 3), np.uint8)              # replace with an RGB photo, shape (H, W, 3), uint8
boxes = np.array([[100, 120, 260, 300], [300, 150, 520, 400]], np.float32)   # x1, y1, x2, y2 from any detector

predictor = SAM2ImagePredictor.from_pretrained("facebook/sam2-hiera-large")
with torch.inference_mode():                           # on CUDA add: torch.autocast("cuda", dtype=torch.bfloat16)
    predictor.set_image(image)                         # the heavy image encoder runs once here
    for box in boxes:                                  # the light prompt encoder + decoder run once per prompt
        masks, scores, _ = predictor.predict(box=box, multimask_output=False)
        m = masks[0].astype(bool)                      # (H, W) binary mask
        print(box.tolist(), "score", float(scores[0]), "area", int(m.sum()), "px")
`

const SAM3_PY = String.raw`
# needs: SAM 3 installed from github.com/facebookresearch/sam3 and a Hugging Face login with access to the gated checkpoints
from PIL import Image
from sam3.model_builder import build_sam3_image_model
from sam3.model.sam3_image_processor import Sam3Processor

model = build_sam3_image_model()
processor = Sam3Processor(model)
state = processor.set_image(Image.open("plate.jpg"))
out = processor.set_text_prompt(state=state, prompt="apple")       # a short noun phrase
masks, boxes, scores = out["masks"], out["boxes"], out["scores"]   # one entry per matching instance
print(len(scores), "instances of 'apple'")
`

const MEASURE_PY = String.raw`
import cv2
import numpy as np

# A noisy synthetic mask: two blobs, a speckle and a hole.
rng = np.random.default_rng(0)
mask = np.zeros((240, 320), np.uint8)
cv2.ellipse(mask, (90, 120), (50, 35), 20, 0, 360, 1, -1)
cv2.circle(mask, (230, 110), 30, 1, -1)
mask[rng.random(mask.shape) > 0.9985] = 1             # salt: isolated pixels
cv2.circle(mask, (90, 120), 6, 0, -1)                  # a hole inside blob 1

# Clean: close the hole, then drop components smaller than 50 px.
k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))
clean = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, k)
n, labels, stats, cents = cv2.connectedComponentsWithStats(clean, connectivity=8)
keep = np.zeros_like(clean)
for i in range(1, n):
    if stats[i, cv2.CC_STAT_AREA] >= 50:
        keep[labels == i] = 1
print("pixels before/after cleaning:", int(mask.sum()), int(keep.sum()))

contours, _ = cv2.findContours(keep, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
fx, Z = 800.0, 0.60                                      # focal length (px), distance to the plane (m)
m_per_px = Z / fx                                        # fronto-parallel pixel footprint
for c in sorted(contours, key=cv2.contourArea, reverse=True):
    area_px = cv2.contourArea(c)
    M = cv2.moments(c)
    cx, cy = M["m10"] / M["m00"], M["m01"] / M["m00"]
    (rx, ry), (w, h), ang = cv2.minAreaRect(c)
    hull_area = cv2.contourArea(cv2.convexHull(c))
    print(f"area {area_px:7.1f} px  centroid ({cx:5.1f}, {cy:5.1f})  solidity {area_px / hull_area:.3f}  "
          f"rect {max(w, h):.0f}x{min(w, h):.0f} px  physical area {area_px * m_per_px ** 2 * 1e4:.1f} cm^2")
`

export default function M06_2SegmentAnything() {
  return (
    <div className="m06">
      <Refresher>
        <p>
          This lesson uses the three label types and the metrics from <Link to="/course/06-1-segmentation-models#three-kinds-of-segmentation">lesson 06.1</Link> (instance masks, <Link to="/course/06-1-segmentation-models#losses-and-metrics">IoU and the measurement-error warning</Link>), and the stand-in sandbox there for how positive and negative points steer a mask. Detector boxes come from <Link to="/course/05-1-how-detectors-work#the-detection-problem">lesson 05.1</Link>, and mask cleanup builds on <Link to="/course/02-1-filters-and-edges#morphology-and-connected-components">morphology and connected components</Link>.
        </p>
      </Refresher>
      <p>
        This lesson answers two questions. Can one model segment anything you point at, without training on your classes? And once you have a mask, how do you turn it into the count, area or weight that the product actually needs?
      </p>
      <H3>Segment Anything: SAM, SAM 2, SAM 3</H3>
      <p>
        <strong><Term id="sam">SAM</Term></strong> turned segmentation into a promptable service. It has three parts. A heavy ViT <em>image encoder</em> runs once per image and produces an embedding. A light <em>prompt encoder</em> turns points, boxes or a rough mask into tokens. A fast <em>mask decoder</em> combines the two and returns masks in milliseconds, so interactive clicking works on a laptop after the one slow encoder pass. Because a single click is ambiguous (a click on a shirt could mean the shirt or the person), the decoder returns several candidate masks with predicted quality scores. SAM was trained on SA-1B, over a billion masks on 11 million images, produced with a model-in-the-loop data engine in which annotators and the model improved each other.
      </p>
      <p>
        <strong><Term id="sam-2">SAM 2</Term></strong> adds video. It keeps a <em>streaming memory</em> of embeddings and masks from past frames, and cross-attends to it on each new frame. You prompt one frame (a click or a box) and the object is carried through the clip, and later corrections on any frame update the memory. <strong>SAM 3</strong> (Meta, November 2025, "Segment Anything with Concepts") changes what a prompt can be. Instead of pointing at one object, you give a short noun phrase such as "apple" or image exemplars, and it returns <em>all</em> matching instances with IDs, in images and in video. It combines a detector with a memory-based video tracker on a shared backbone, and the detector has a presence head that first decides whether the concept is in the image at all. SAM 3 checkpoints are gated on Hugging Face. Lightweight variants for edge devices include MobileSAM and EfficientSAM.
      </p>
      <p>
        Using these models well comes down to prompt design. Positive points say "this", negative points say "not that" (as in the sandbox). A box from a detector is usually the most reliable prompt because it fixes the object extent and removes the ambiguity. Several points on the same object stabilize thin shapes. The outputs are <em>class-agnostic</em>: a mask comes without a name, so something else has to say what it is. They still fail on thin structures (forks, wires), transparent items (glasses), fine boundaries such as hair, and objects that are very small in the image.
      </p>
      <p>The most common production pipeline therefore chains models: a detector or an <Term id="open-vocabulary-detection">open-vocabulary detector</Term> (Grounding DINO, OWLv2, <Link to="/course/05-2-measuring-and-counting#open-vocabulary-detection">lesson 05.2</Link>) proposes named boxes, SAM turns each box into a mask, and a classifier or VLM refines the name.</p>
      <div className="flow">
        <span className="st">photo</span><span className="ar">→</span>
        <span className="st">detector: named boxes</span><span className="ar">→</span>
        <span className="st">SAM: one mask per box</span><span className="ar">→</span>
        <span className="st">clean + measure</span><span className="ar">→</span>
        <span className="st">grams, counts, areas</span>
      </div>
      <Code lang="python" file="sam2_boxes.py">{SAM2_PY}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step><code>SAM2ImagePredictor.from_pretrained</code> loads a SAM 2 checkpoint from Hugging Face. It needs the <code>sam2</code> package and a download, so the snippet is not run in this course's CPU environment.</Walk.Step>
        <Walk.Step><code>set_image</code> runs the heavy encoder once. Every prompt after that reuses the cached embedding, which is why prompting many boxes on one photo is cheap.</Walk.Step>
        <Walk.Step><code>predict(box=..., multimask_output=False)</code> returns one mask per box. With a box prompt the ambiguity is small enough that a single mask is the right choice. For a single point prompt use <code>multimask_output=True</code> and keep the highest-scoring candidate.</Walk.Step>
        <Walk.Step>The area in pixels comes straight from the boolean mask. The next section turns it into physical units.</Walk.Step>
      </Walk>
      <GoesWrong
        title="A box prompt in the wrong coordinate frame"
        symptom="SAM returns a small blob, a fragment of the product, or a mask of the wrong object, although the detector's box looks right when you draw it on the thumbnail."
        cause={<>The detector ran on a 640 x 360 copy of a 1920 x 1080 photo, and its box (266, 140, 333, 207) is in that small frame. SAM was given the full-size image, so the box lands near the upper-left corner and is one third the width and height of the object, 11 percent of its area. The same happens with a letterboxed detector input (see <Link to="/course/05-1-how-detectors-work">lesson 05.1</Link>) or a crop.</>}
        fix={<>Pass the image and the prompt in the same frame. Either scale the box to the image given to <code>set_image</code> (multiply by 1920 / 640 = 3 here, and remove letterbox padding first) or give SAM the resized image. Draw the prompt box on the exact array passed to <code>set_image</code> before you predict.</>}
      />
      <p>With SAM 3 the same job can start from a word instead of boxes. The image processor takes a text prompt, and the number of returned masks is the count.</p>
      <Code lang="python" file="sam3_text.py">{SAM3_PY}</Code>
      <p>
        For video, SAM 2 and SAM 3 expose a session API: you start a session on a clip, add a prompt on any frame (a click or box in SAM 2, additionally a text phrase in SAM 3), and propagate through the frames. In SAM 2 these are the <code>add_new_points_or_box</code> and <code>propagate_in_video</code> calls on its video predictor.
      </p>
      <InTheWild title="Promptable segmentation in consumer and science tools">
        <p>
          Meta's July 2024 SAM 2 announcement says the original Segment Anything model inspired new image editing tools in its apps, such as Backdrop and Cutouts on Instagram: a tap on a subject gives a mask, and the mask lifts the subject off its background. The same post reports SAM used in marine science to segment sonar images and analyze coral reefs, and in segmenting cellular images. The pattern is the one in this section: a person supplies a cheap prompt, the model supplies the boundary, and a human can correct it with another click.
        </p>
      </InTheWild>
      <ReadingPaper
        paper="Segment Anything (Kirillov et al., ICCV 2023)"
        href="https://arxiv.org/abs/2304.02643"
        read={[
          'Section 3 (Segment Anything Model) with Figures 3 and 4: the three-part design (image encoder, prompt encoder, mask decoder) and why one ambiguous click returns several masks.',
          'Section 4 (Data Engine) and Section 5 (Dataset): skim how annotators and the model improved each other in three stages, ending in SA-1B.',
          'Section 7.1 (zero-shot single point valid mask evaluation) with Figure 9: the clearest test of what the model can do without training on the target data.',
        ]}
        skip={[
          'Section 6 (responsible AI analysis) and the appendices until you need training details or fairness numbers.',
          'The other zero-shot transfer experiments in Section 7 (edge detection in Figure 10, text-to-mask in Figure 12), which are demonstrations rather than the core design.',
        ]}
        notation={[
          ['prompt (point, box, mask, text)', 'positive and negative points, a box', 'sparse prompts are points, boxes and text; a mask is a dense prompt'],
          ['image encoder', 'the heavy ViT run once per image', 'MAE-pretrained ViT-H, 1024 x 1024 input, 64 x 64 embedding'],
          ['mask decoder', 'the light decoder run per prompt', 'about 50 ms per prompt in a browser on a precomputed embedding'],
          ['valid mask', 'a plausible mask for the prompt', 'ambiguous prompts have several; the model predicts 3 and ranks them'],
          ['predicted IoU', 'mask quality score', 'a head that estimates each mask\'s IoU, used to rank the candidates'],
          ['mIoU', 'mean IoU', 'the metric of the single-point evaluation, averaged over datasets'],
        ]}
        keyFigure={
          <p>
            Figure 4 (the overview). Follow the arrows: the image goes through the encoder once, the prompt goes through its own light encoder, and the two meet in the decoder. Look at which box is expensive and which is cheap, because that asymmetry is the reason you can click interactively and why the code above calls <code>set_image</code> once and <code>predict</code> many times.
          </p>
        }
        claims={[
          ['One model gives good masks from a single click on datasets it was not trained on.', 'Section 7.1 and Figure 9: on 23 datasets, SAM beats the interactive baseline RITM on 16 by one click, and on all 23 when the best of its three masks is chosen by an oracle.'],
          ['A model-in-the-loop data engine can build a very large mask dataset.', 'Section 5: SA-1B has 1.1 billion masks on 11 million images, 99.1 percent of the masks generated fully automatically.'],
          ['Interactive use is feasible.', 'Section 3: the decoder takes about 50 ms per prompt on CPU in a web browser once the image embedding exists.'],
        ]}
      />

      <H3>From masks to measurements</H3>
      <p>
        A mask is rarely the product. The product is a number: a count, an area, a weight. Per-mask statistics are cheap with OpenCV: area (the pixel sum or <code>cv2.contourArea</code>), centroid (from image moments <M>{String.raw`m_{10}/m_{00},\ m_{01}/m_{00}`}</M>), orientation and elongation (<code>cv2.minAreaRect</code>), convex hull and <em><Term id="mask-to-measurement">solidity</Term></em> (area divided by hull area, near 1 for blobs and low for ragged masks), and the bounding box. Before measuring, clean the mask with the <Term id="morphology">morphology</Term> tools of <Link to="/course/02-1-filters-and-edges#morphology-and-connected-components">lesson 02.1</Link>: closing fills pinholes, opening removes speckle, and <Term id="connected-components">connected components</Term> with a minimum area drop stray pixels.
      </p>
      <Code lang="python" file="mask_measure.py">{MEASURE_PY}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>The synthetic mask has two blobs, salt noise and a hole. A 9 × 9 elliptical <code>MORPH_CLOSE</code> fills the hole, then <code>connectedComponentsWithStats</code> with a 50 px minimum drops isolated pixels (8,429 pixels become 8,376).</Walk.Step>
        <Walk.Step><code>findContours</code> with <code>RETR_EXTERNAL</code> returns outer contours only, so holes do not become separate objects. <code>contourArea</code> measures the polygon area, a half-pixel smaller than the pixel count at the boundary.</Walk.Step>
        <Walk.Step>The scale <M>{String.raw`Z / f_x = 0.60 / 800 = 0.00075`}</M> m per pixel assumes the object lies on a plane facing the camera. Squared, a pixel is <M>{String.raw`5.6 \times 10^{-7}`}</M> m², so the 5,508 px blob measures 31.0 cm².</Walk.Step>
        <Walk.Step>Solidity 0.98 and 0.96 say both blobs are nearly convex. A value like 0.6 would flag a ragged or merged mask worth rejecting before you trust its area.</Walk.Step>
      </Walk>
      <p>
        <strong>Pixels to metric.</strong> With a known scale (a ruler, a plate of known diameter) or a depth map and the <Term id="intrinsics">intrinsics</Term> <M>K</M> of <Link to="/course/01-1-the-camera-model#intrinsics-k">lesson 01.1</Link>, a pixel at depth <M>Z</M> covers <M>{String.raw`(Z/f_x)(Z/f_y)`}</M> of the surface. Summing that over a mask gives the area. Multiplying by a per-pixel height above a reference plane and summing gives a volume, <M>{String.raw`V \approx \sum h(u,v)\,A(u,v)`}</M>. A tilted surface needs a correction by the angle between the surface normal and the viewing ray. This is the core of <Link to="/deep/food/02-finding-the-food">food segmentation</Link>, and the geometry is developed in <Link to="/course/08-1-depth-and-point-clouds#making-depth-metric">lesson 08.1</Link> and the food case study.
      </p>
      <Table label="Mask quality needed for each downstream use">
        <thead><tr><th>Use</th><th>What must be right</th><th>Tolerates</th></tr></thead>
        <tbody>
          <tr><td>Counting</td><td>One mask per object, no merges or splits</td><td>Sloppy boundaries: IoU of 0.5 to 0.7 per instance is enough</td></tr>
          <tr><td>Area</td><td>Boundary position</td><td>About 2 percent error per pixel of boundary error on a 100 px radius object</td></tr>
          <tr><td>Volume or weight</td><td>Boundary, plus depth or height under the mask</td><td>Very little: a boundary error multiplies by the height error</td></tr>
          <tr><td>Tracking, retrieval, cropping</td><td>Rough location and extent</td><td>Most mask errors</td></tr>
        </tbody>
      </Table>
      <p>
        Finally, masks over time. SAM 2 propagates a mask through a clip from one prompted frame, which gives per-frame masks for one object. To tie those masks to detections from a tracker (<Link to="/course/07-1-motion-and-tracking#multi-object-tracking">lesson 07.1</Link> covers tracking), match each propagated mask to a detection by the <Term id="mask-iou">IoU</Term> of the mask with the detection box, and let the track ID of the matched detection name the mask. Re-prompt when a mask drifts or the object reappears after a long occlusion.
      </p>

      <Note kind="key" label="In practice">
        <ul>
          <li>For little labeled data, chain a detector for named boxes with a promptable mask model, and keep prompts and image in one coordinate frame.</li>
          <li>Prefer a box prompt over a single point; add negative points only to cut away a neighbor that leaked in.</li>
          <li>Always clean masks (close, open, drop small components) and reject low-solidity ones before measuring.</li>
          <li>Pick the mask quality by the use: counting tolerates sloppy edges, area and volume do not. Convert pixels to metric only with a known scale or depth, and validate the final number against a measured truth.</li>
        </ul>
      </Note>

      <TryIt>
        <li>In <code>mask_measure.py</code>, dilate <code>keep</code> by one pixel with <code>cv2.dilate</code> before measuring. How much do the two areas change, and does the ratio match <M>{String.raw`2\delta / r`}</M>?</li>
        <li>Run the box example with a box scaled by the wrong factor (for example a 640 x 360 box on a 1920 x 1080 image). Which fraction of the object does the mask cover, and what does drawing the box on the array before <code>set_image</code> show you?</li>
      </TryIt>

      <FurtherReading
        items={[
          { title: 'Segment Anything', href: 'https://arxiv.org/abs/2304.02643', why: 'the promptable task, the three-part model and the data engine, in one readable paper.' },
          { title: 'SAM 2: Segment Anything in Images and Videos', href: 'https://arxiv.org/abs/2408.00714', why: 'the streaming memory that carries a mask through a clip.' },
        ]}
      />

      <Checks>
        <Check q="You need food masks from a phone photo with no training data. Sketch a pipeline using SAM or SAM 3, and name where it will still fail.">
          <p>Option A: SAM 3 with a noun phrase per expected food, or one generic phrase such as "food", returns instance masks directly with IDs. Option B: an open-vocabulary detector (Grounding DINO or OWLv2) gives named boxes, SAM 2 turns each box into a mask, and a classifier or VLM names the item. Then clean masks with morphology, remove overlaps by score, and convert area to physical units using a plate of known size or a depth map. It will still fail on foods with no crisp boundary (soups, sauces, rice piled against rice), on items stacked or hidden under others (the mask covers only the visible part, so volume is underestimated), on transparent or glossy containers, and on shadows or reflections taken as food.</p>
        </Check>
        <Check q="You prompt SAM with a single point on a person's shirt and get a mask of only the shirt. What do you change to get the whole person, and why does that work?">
          <p>A single click is ambiguous: shirt, upper body and person are all valid masks, which is why the decoder returns several candidates with predicted quality scores. Either pick the candidate that covers the person (use <code>multimask_output=True</code> and choose by score or by size), or remove the ambiguity with a prompt that fixes the extent: a box around the whole person, or extra positive points on the legs and head. A box from a detector is the most reliable choice because it states the object extent directly.</p>
        </Check>
        <Check q="A mask of a round plate has a pixel radius of 150 px and a 2 px boundary error. About how much does the area change, and what do you check before converting it to cm^2?">
          <p>The relative area error is about <M>{String.raw`2\delta / r = 4 / 150 \approx 2.7`}</M> percent. Before converting, check that the scale is valid: <M>{String.raw`Z / f_x`}</M> meters per pixel only holds if the plate faces the camera at known distance Z, and a tilted plate needs the normal-angle correction. Also confirm the mask is clean (no holes, no merged neighbors; solidity near 1 for a round plate). Then compare the final area against a measured value, because the mask IoU alone does not tell you the error of the number.</p>
        </Check>
      </Checks>
    </div>
  )
}
