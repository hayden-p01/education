import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoDeeper, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term, TryIt, Walk } from '../../../components'
import { TokenBudget } from '../widgets/m09Budget'
import { WiringFig } from '../widgets/m09Figs'

export default function M09VisionLanguageModels() {
  return (
    <div className="m09">
      <Refresher>
        <p>
          A VLM starts from a contrastively trained image encoder: <Link to="/course/04-2-transformers-and-pretraining#clip-and-image-text-embeddings">CLIP and image-text embeddings</Link> in lesson 04.2, on top of the <Link to="/course/04-2-transformers-and-pretraining#vision-transformers">patch tokens of a vision transformer</Link>. The grounding section reuses boxes and IoU from <Link to="/course/05-1-how-detectors-work#the-detection-problem">lesson 05.1</Link>, and the last section compares a VLM with the detectors from <Link to="/course/05-2-measuring-and-counting#open-vocabulary-detection">open-vocabulary detection</Link>.
        </p>
      </Refresher>
      <H3>Wiring an encoder to an LLM</H3>
      <p>
        A <Term id="vision-language-model">vision-language model</Term> (VLM) is a language model that can read images. The standard recipe has three parts. A vision transformer pretrained with a contrastive objective (CLIP, SigLIP or SigLIP 2, see <Link to="/course/04-2-transformers-and-pretraining#clip-and-image-text-embeddings">lesson 04.2</Link>) turns an image into a grid of patch embeddings. A <em><Term id="projector">projector</Term></em> maps those embeddings into the LLM's embedding space. The LLM then reads them as ordinary tokens (<Term id="visual-token">visual tokens</Term>) next to the text prompt and writes the answer.
      </p>
      <WiringFig />
      <p>The projector is where designs differ:</p>
      <Table>
        <thead><tr><th>Projector</th><th>How it works</th><th>Example</th></tr></thead>
        <tbody>
          <tr><td>MLP</td><td>a small per-token network; every patch becomes one LLM token (after merging)</td><td>LLaVA, LLaVA-OneVision, Qwen2.5-VL and Qwen3-VL (with patch merging)</td></tr>
          <tr><td>Q-Former</td><td>a fixed set of learned query vectors cross-attends to the image features, so the token count is fixed whatever the resolution</td><td>BLIP-2</td></tr>
          <tr><td>Cross-attention layers</td><td>image features are not tokens in the sequence; gated cross-attention layers inside the LLM read them</td><td>Flamingo</td></tr>
        </tbody>
      </Table>
      <p>
        Most open models you can use today, such as LLaVA-OneVision, Qwen2.5-VL, Qwen3-VL, InternVL and PaliGemma 2, put visual tokens directly in the sequence. That makes the token count the main cost knob. For a ViT with patch size <M>{String.raw`p`}</M> (14 or 16 px), an <M>{String.raw`H \times W`}</M> image gives <M>{String.raw`(H/p)(W/p)`}</M> patches. Merging neighboring patches, with a 2 by 2 merge or an equivalent pixel-shuffle step, divides that by <M>{String.raw`m^2`}</M>. <Term id="dynamic-tiling">Dynamic tiling</Term> cuts a large image into tiles plus a low-resolution thumbnail, and each tile pays the full price.
      </p>
      <Math label="(1)">{String.raw`N_{\text{visual}} = \text{tiles} \times \frac{(H/p)(W/p)}{m^2}`}</Math>
      <p>
        Worked example. A 448 by 448 tile with <M>{String.raw`p = 14`}</M> gives <M>{String.raw`32 \times 32 = 1024`}</M> patches, and a 2 by 2 merge brings that to <M>{String.raw`256`}</M> tokens. A 12 megapixel photo (4032 by 3024) cut into a 4 by 3 grid of such tiles plus a thumbnail costs <M>{String.raw`13 \times 256 = 3328`}</M> tokens. For a 7B-parameter LLM, the prefill cost of those tokens is about <M>{String.raw`2 P N = 2 \cdot 7\times 10^9 \cdot 3328 \approx 47`}</M> TFLOP, before the encoder and the text. That is 13 times the single-tile cost, and the visual tokens also take 10% of a 32k context, plus memory for their KV cache. A 4K photo is not free.
      </p>
      <TokenBudget />
      <Note kind="key" label="What to try">
        <ul>
          <li>Pick "tiles + thumbnail" and press Play. Tokens jump each time the grid gets one more tile, not smoothly.</li>
          <li>Switch to "native, pixel cap" and sweep. Tokens grow with area until the cap, then stay flat: the image is downscaled instead.</li>
          <li>Compare 1 MP native with the 448 single resize. Which keeps a 12 px label readable?</li>
        </ul>
      </Note>
      <Code lang="python" file="token_count.py">{String.raw`
import math

def tile_grid(W, H, max_tiles):
    """Grid (cols, rows) with cols*rows <= max_tiles whose aspect ratio is closest to the image."""
    best, best_d = (1, 1), float("inf")
    for c in range(1, max_tiles + 1):
        for r in range(1, max_tiles // c + 1):
            d = abs(math.log((W / H) / (c / r)))
            if d < best_d - 1e-9 or (abs(d - best_d) < 1e-9 and c * r > best[0] * best[1]):
                best, best_d = (c, r), d
    return best

def tokens_resize(side, p, m):
    """Single resize to side x side."""
    return (side // p) ** 2 // m**2

def tokens_tiles(W, H, side, p, m, max_tiles=12):
    """Fixed tiles plus one thumbnail (the thumbnail is skipped for a single tile)."""
    c, r = tile_grid(W, H, max_tiles)
    n = c * r
    return (n + (n > 1)) * tokens_resize(side, p, m), (c, r)

def tokens_native(W, H, p, m, max_pixels):
    """Native resolution: shrink to the pixel cap, round each side down to a multiple of p*m."""
    unit = p * m
    s = min(1.0, math.sqrt(max_pixels / (W * H)))
    w, h = max(unit, int(W * s) // unit * unit), max(unit, int(H * s) // unit * unit)
    return (w // p) * (h // p) // m**2, (w, h)

W, H, p, m = 4032, 3024, 14, 2                                       # a 12 MP phone photo
P_llm, ctx = 7e9, 32768
n_resize = tokens_resize(448, p, m)
n_tiles, grid = tokens_tiles(W, H, 448, p, m)
n_native, wh = tokens_native(W, H, p, m, 1_003_520)
print(f"resize 448 : {n_resize:5d} tokens")
print(f"tiles 448  : {n_tiles:5d} tokens, grid {grid} + thumbnail")
print(f"native 1 MP: {n_native:5d} tokens, processed at {wh}")
for name, n in [("resize", n_resize), ("tiles", n_tiles), ("native", n_native)]:
    print(f"{name:7s} share of {ctx} ctx: {100 * n / ctx:5.1f}%   prefill 2*P*N = {2 * P_llm * n / 1e12:6.1f} TFLOP")
`}</Code>
      <Walk>
        <Walk.Step><code>tile_grid</code> picks the grid whose aspect ratio is closest to the image, on a log scale so 2:1 and 1:2 are equally far from 1:1. Ties go to more tiles. This mimics the dynamic-tiling idea, not any one model's exact rule.</Walk.Step>
        <Walk.Step><code>tokens_native</code> shrinks the image to the pixel cap and rounds each side down to a multiple of <code>p * m</code> (28 for 14 px patches merged 2 by 2), because a merge group must cover whole patches.</Walk.Step>
        <Walk.Step>The last loop prints share of context and <code>2 P N</code>. These are illustrative formulas. Real models differ in the thumbnail rule, special tokens, caps and in attention cost, so use them for scaling intuition, not for a budget.</Walk.Step>
      </Walk>

      <H3>Training stages</H3>
      <p>
        A VLM is usually trained in stages, and each stage changes different weights.
      </p>
      <ul>
        <li><strong>Stage 1, alignment.</strong> Freeze the vision encoder and the LLM. Train only the projector on image-caption pairs, so image tokens land in a region of embedding space the LLM can read. It is cheap and the model cannot follow instructions yet.</li>
        <li><strong><Term id="instruction-tuning">Stage 2</Term>, instruction tuning.</strong> Unfreeze the LLM (often with LoRA, which trains small low-rank updates) and train on conversations, visual question answering, OCR, grounding and reasoning data. Much of it is generated with other LLMs, which is also where some of the model's quirks come from.</li>
        <li><strong>Later stages.</strong> Continue at higher resolution, add video, and tune with preference data. The data mix shapes behavior more than architecture: a model trained with lots of document data reads receipts, one with box annotations can ground.</li>
      </ul>
      <p>
        Smaller encoder-decoder models such as Florence-2 and PaliGemma 2 take a different approach: a task prefix or token in the prompt selects the task (caption, detect, segment, OCR), and fine-tuning for your own task is straightforward. They are less chatty, much cheaper and easier to fine-tune than a general assistant model, so they are a good starting point for a narrow task.
      </p>
      <Code lang="python" file="vlm_infer.py">{String.raw`
# needs: pip install transformers accelerate torch pillow (downloads several GB of weights on first run)
# Class names follow the current Hugging Face docs for Qwen2.5-VL and Qwen3-VL; check them against your installed version.
import torch
from PIL import Image
from transformers import AutoModelForImageTextToText, AutoProcessor

MODEL = "Qwen/Qwen2.5-VL-3B-Instruct"        # or a Qwen3-VL checkpoint: same auto classes
model = AutoModelForImageTextToText.from_pretrained(MODEL, dtype="auto", device_map="auto")

# min_pixels / max_pixels bound the visual token count: tokens = pixels / (14 * 14 * 4) for 14-px patches merged 2x2.
processor = AutoProcessor.from_pretrained(MODEL, min_pixels=256 * 28 * 28, max_pixels=1280 * 28 * 28)

image = Image.open("shelf.jpg").convert("RGB")
messages = [{
    "role": "user",
    "content": [
        {"type": "image", "image": image},
        {"type": "text", "text": 'List the products you can read as JSON: [{"name": str, "price": float}]. JSON only.'},
    ],
}]
inputs = processor.apply_chat_template(
    messages, add_generation_prompt=True, tokenize=True, return_dict=True, return_tensors="pt"
).to(model.device)
print("prompt tokens (text + visual):", inputs["input_ids"].shape[1])

with torch.no_grad():
    out = model.generate(**inputs, max_new_tokens=256, do_sample=False)
reply = processor.batch_decode(out[:, inputs["input_ids"].shape[1]:], skip_special_tokens=True)[0]
print(reply)
`}</Code>
      <Note kind="warn" label="Needs weights, checked against current docs">
        <p>This snippet downloads a model, so it is only compile-checked here. The class names follow the Hugging Face docs for Qwen2.5-VL and Qwen3-VL at the time of writing. Qwen3-VL also has its own class (<code>Qwen3VLForConditionalGeneration</code>), and <code>AutoModelForImageTextToText</code> loads either. <code>min_pixels</code> and <code>max_pixels</code> in the processor are the pixel cap from the widget above.</p>
      </Note>
      <ReadingPaper
        paper="Visual Instruction Tuning, the LLaVA paper (Liu, Li, Wu and Lee, NeurIPS 2023)"
        href="https://arxiv.org/abs/2304.08485"
        read={[
          'Section 4.1 (Architecture) with Figure 1 and Equation 1: a CLIP ViT-L/14 encoder, one trainable matrix W, and the Vicuna LLM. About half a page, and it is this lesson\'s first section in miniature.',
          'Section 4.2 (Training): the two stages above, with what is frozen and what is trained in each.',
          'Section 3 (data generation): how a text-only GPT-4 was given captions and boxes in place of the image and asked to write conversations. This is where the "quirks from LLM-made data" come from.',
        ]}
        skip={[
          'Section 2 (related work) and Section 5.2 (ScienceQA) with Tables 7 and 8, until you need a benchmark comparison.',
          'The appendices (prompts, example conversations, training hyperparameters) until you want to reproduce the data.',
        ]}
        notation={[
          [<M key="a">{String.raw`X_v`}</M>, 'image', 'the input image'],
          [<M key="b">{String.raw`Z_v = g(X_v)`}</M>, 'patch embeddings', 'grid features from the frozen vision encoder g'],
          [<M key="c">{String.raw`W`}</M>, 'projector', 'one trainable linear layer here; the table above shows the MLPs that replaced it in later models'],
          [<M key="d">{String.raw`H_v = W Z_v`}</M>, 'visual tokens', 'projected features with the LLM embedding width, the N_visual tokens of equation (1) above'],
          [<M key="e">{String.raw`X_q,\ X_a`}</M>, 'prompt, answer', 'the instruction and the response in a training conversation'],
          [<M key="f">{String.raw`\theta = \{W, \phi\}`}</M>, 'trainable weights', 'stage 1 trains W only, stage 2 trains W and the LLM weights phi'],
        ]}
        keyFigure={
          <p>
            Figure 1 together with Equation 1: follow one image from <M>{String.raw`X_v`}</M> to <M>{String.raw`H_v`}</M>, then find where <M>{String.raw`H_v`}</M> joins the language tokens. Then read the first lines of Section 4.2 and mark which of the three blocks (encoder, <M>{String.raw`W`}</M>, LLM) is trainable in stage 1 and stage 2.
          </p>
        }
        claims={[
          ['Instruction data made by a text-only GPT-4 is enough to teach an image-chat model.', '158K samples (58K conversations, 23K detailed descriptions, 77K reasoning). On LLaVA-Bench (COCO) the model reaches 85.1% of text-only GPT-4 that sees captions and boxes (Table 4).'],
          ['Instruction tuning matters more than alignment alone.', 'Table 4: with no instruction tuning the relative score is 21.5, against 85.1 for the full data.'],
          ['It also holds up on a science benchmark.', 'ScienceQA accuracy 90.92% alone, and 92.53% when GPT-4 arbitrates between its answer and the model\'s, a new best at the time (abstract and Table 7).'],
        ]}
      />

      <H3>Grounding and pointing</H3>
      <p>
        <Term id="visual-grounding">Grounding</Term> means tying words to places. In a VLM it is done as text. The model writes a box as numbers (<code>[x1, y1, x2, y2]</code> in JSON), as special location tokens (PaliGemma 2 and Florence-2 add tokens such as <code>&lt;loc0123&gt;</code> for binned coordinates), or as a point (Molmo answers pointing prompts with coordinates for each instance). Which task the model does is set by the prompt: phrase grounding ("the red can"), referring expressions ("the can to the left of the bottle") or open detection ("all cans").
      </p>
      <p>
        The bugs are in parsing and conventions. Qwen3-VL's docs use coordinates in a relative grid (0 to 1000), while other models emit absolute pixels of the resized image, or normalized 0 to 1 values, or order the corners differently (y first in some location-token formats). The model card tells you which. A parser that assumes pixels on a relative reply gives boxes that are off by the ratio of image size to 1000, and often fall outside the image. Reject boxes outside the image instead of clipping them silently.
      </p>
      <GoesWrong
        title="A box in the model's coordinate frame, read as pixels"
        symptom={<>Every box is a small square near the top-left corner, or the boxes are the right shape but shifted and too small. In a check on a 4032 by 3024 photo, the reply <code>[500, 400, 600, 500]</code> on a 0 to 1000 grid is a 403 by 302 px box centred in the frame. Read as pixels it is a 100 by 100 px box in the corner, with IoU 0.0 against the right one. Nothing raises an error.</>}
        cause={<>The reply is in a frame you did not apply. Some models answer on a 0 to 1000 grid or 0 to 1, others in pixels of the <em>resized</em> image the encoder saw (not your original), and the processor may have downscaled your photo silently. Qwen2.5-VL used absolute pixels, and Qwen3-VL went back to a relative 0 to 1000 grid, so swapping checkpoints changes the convention.</>}
        fix={<>Read the model card for the frame, convert with the <em>original</em> width and height (<code>x_px = x / 1000 * W</code>), and keep the resized size from the processor if the model answers in pixels. Assert <code>0 &lt;= x1 &lt; x2 &lt;= W</code> as <code>parse_boxes</code> does, and draw five parsed boxes on one image whenever you change model or processor settings.</>}
      />
      <Code lang="python" file="grounding_parse.py">{String.raw`
import json, re
import numpy as np

# Raw model replies for "locate every can". Two coordinate conventions appear in practice.
reply_rel = '[{"bbox_2d": [100, 200, 300, 600], "label": "can"}, {"bbox_2d": [500, 180, 700, 590], "label": "can"}]'  # 0..1000 grid
reply_abs = '[{"bbox_2d": [320, 480, 960, 1440], "label": "can"}]'                                                      # absolute pixels
W, H = 3200, 2400

def parse_boxes(text, W, H, coords="relative1000"):
    """Parse JSON boxes and return (x1, y1, x2, y2) in pixels. Raises on bad geometry instead of guessing."""
    m = re.search(r"\[.*\]", text, re.S)
    items = json.loads(m.group(0))
    boxes = []
    for it in items:
        x1, y1, x2, y2 = it["bbox_2d"]
        if coords == "relative1000":
            x1, x2, y1, y2 = x1 / 1000 * W, x2 / 1000 * W, y1 / 1000 * H, y2 / 1000 * H
        if not (0 <= x1 < x2 <= W and 0 <= y1 < y2 <= H):
            raise ValueError(f"box outside the image: {(x1, y1, x2, y2)}")
        boxes.append((x1, y1, x2, y2))
    return boxes

def iou(a, b):
    ix = max(0, min(a[2], b[2]) - max(a[0], b[0]))
    iy = max(0, min(a[3], b[3]) - max(a[1], b[1]))
    inter = ix * iy
    return inter / ((a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - inter)

pred = parse_boxes(reply_rel, W, H)
print("pixel boxes:", [tuple(round(v) for v in b) for b in pred])

truth = [(330, 470, 950, 1450), (1580, 420, 2260, 1400)]
print("IoU of first box vs truth:", round(iou(pred[0], truth[0]), 3))

# Pointing as a counting aid: one point per instance, scored with a point-in-mask test.
masks = [np.zeros((H, W), bool) for _ in truth]
for m_, b in zip(masks, truth):
    m_[b[1]:b[3], b[0]:b[2]] = True
points = [(640, 960), (1900, 900), (1900, 905), (3000, 2200)]         # duplicate on object 2, one miss
hit = set()
for x, y in points:
    for k, m_ in enumerate(masks):
        if m_[y, x]:
            hit.add(k)
print(f"points: {len(points)}, objects found: {len(hit)}/{len(truth)}, naive count {len(points)} vs truth {len(truth)}")

# The classic bug: reading relative coordinates as pixels.
try:
    parse_boxes(reply_abs, W, H, coords="relative1000")
except ValueError as e:
    print("wrong convention caught:", e)
`}</Code>
      <Walk>
        <Walk.Step><code>parse_boxes</code> pulls the JSON array out of the reply, converts relative coordinates to pixels with the <em>original</em> image size and raises on any box that is empty or outside the image.</Walk.Step>
        <Walk.Step>IoU against a ground-truth box is the same measure as in <Link to="/course/05-1-how-detectors-work#the-detection-problem">lesson 05.1</Link>. Here 0.95 means the VLM box is close.</Walk.Step>
        <Walk.Step>The point test uses a mask per object. Four points hit two objects: one is a duplicate on the second can and one lands on nothing. A count from <code>len(points)</code> would say 4. Counting objects hit (and deduplicating) says 2.</Walk.Step>
        <Walk.Step>The last lines feed the same reply in the wrong convention, and the range check catches it.</Walk.Step>
      </Walk>
      <p>
        Compared with a detector such as Grounding DINO, which has a dedicated box head and returns scored boxes in one pass, a VLM makes boxes token by token. It is slower, gives no per-box confidence, and may skip instances, but it takes arbitrary phrases and can reason about the scene. For counting, asking for one point per instance and counting points often works better than asking "how many?", because each point is a checkable claim. It still misses objects in dense scenes, so it is a first pass to verify, not a counter you can trust.
      </p>
      <Code lang="python" file="florence_grounding.py">{String.raw`
# needs: pip install transformers accelerate torch pillow (Florence-2 weights, about 0.5 GB for the base model)
from PIL import Image
from transformers import AutoProcessor, Florence2ForConditionalGeneration

MODEL = "florence-community/Florence-2-base"
model = Florence2ForConditionalGeneration.from_pretrained(MODEL, device_map="auto")
processor = AutoProcessor.from_pretrained(MODEL)

image = Image.open("shelf.jpg").convert("RGB")
# Florence-2 is prompted with a task token; phrase grounding appends the phrase.
prompt = "<CAPTION_TO_PHRASE_GROUNDING>red soda can"
inputs = processor(text=prompt, images=image, return_tensors="pt").to(model.device)
ids = model.generate(**inputs, max_new_tokens=256, num_beams=3)
text = processor.batch_decode(ids, skip_special_tokens=False)[0]

# post_process_generation converts location tokens back to pixel boxes using the image size.
parsed = processor.post_process_generation(text, task="<CAPTION_TO_PHRASE_GROUNDING>", image_size=image.size)
print(parsed)    # {'<CAPTION_TO_PHRASE_GROUNDING>': {'bboxes': [[x1, y1, x2, y2], ...], 'labels': [...]}}
`}</Code>

      <GoDeeper to="/course/10e-2-generative-policies#vision-language-action-models">The advanced page shows how grounding and pointing extend to vision-language-action models that output robot actions.</GoDeeper>

      <H3>OCR-free reading</H3>
      <p>
        Donut showed that a model can read documents straight from pixels, with no separate OCR engine. Modern VLMs inherit the skill from OCR-heavy instruction data: they read nutrition labels, price tags, receipts and charts, and can return the result as structured JSON.
      </p>
      <p>
        What limits them is resolution. Text height after resizing decides whether a label is legible. As a rule of thumb you want letters at least about 10 px tall in the image the encoder sees. A price tag with 12 px letters in a 4032 px wide photo falls to about 1.3 px when the photo is squashed to 448 px (a factor of 9), which is unreadable, and a native-resolution mode with a 1 MP cap (each side divided by 3.5) leaves it at 3.5 px, still unreadable. Even a 4 MP cap leaves only about 7 px. Cropping the tag and sending only the crop keeps all 12 px and is the cheapest fix.
      </p>
      <Note kind="key" label="A hybrid option">
        <p>For strict accuracy on small text (a batch code, a serial number), use a classic OCR engine for transcription and an LLM for structure: map "RICE 1.99 2 x" to <code>{'{"item": "rice", "price": 1.99, "qty": 2}'}</code>. The OCR engine does not hallucinate characters that are not there, and it gives you character boxes to check against.</p>
      </Note>
      <GoesWrong
        title="Small text lost to the processor's downscale"
        symptom={<>Prices and batch codes come back fluent and confident but wrong, or with digits dropped, while large text on the same photo is read perfectly. There is no error and no warning.</>}
        cause={<>The processor shrinks the image to its pixel cap before the encoder sees it. With <code>max_pixels = 1280 * 28 * 28</code>, the cap in <code>vlm_infer.py</code>, a 4032 by 3024 photo shrinks by 0.29 per side, so 12 px letters become 3.4 px. The model cannot read them and writes a likely string instead.</>}
        fix={<>Compute the letter height after resizing before you trust a read-out (aim for 10 px or more). Crop to the tag or label and send the crop, raise <code>max_pixels</code> only when the token budget allows it, and check numbers against an OCR engine when an error is costly.</>}
      />
      <InTheWild title="Be My AI: a photo, a prompt and a follow-up question">
        <p>
          Be My Eyes, an app for blind and low-vision users, announced Be My AI in 2023, built on OpenAI's GPT-4 image-to-text model. The user sends a photo and gets a written description, then asks follow-up questions about the same photo. It is the wiring of this module in a product: an image encoder, a language model, and a prompt that tells the model how to describe. It also shows why the failure modes below matter. Users point it at packaging and signs, which are the small-text and hallucination cases, so its answers are help to check and not proof.
        </p>
      </InTheWild>

      <H3>Zero-shot, few-shot or fine-tune</H3>
      <p>
        You have a ladder of options, and you should start on the lowest rung that works. Prompt zero-shot first. If answers are inconsistent, add a few labeled examples to the prompt (<Term id="in-context-learning">few-shot</Term>). If you still miss the bar and have labeled data, fine-tune with LoRA. If you need speed, cost or on-device deployment, distill: use the VLM to label a large unlabeled set, review a sample by hand, and train a YOLO-family or RT-DETR model on those labels, as in <Link to="/course/05-1-how-detectors-work#from-two-stage-to-one-stage">lesson 05.1</Link>. This connects to model-assisted labeling in <Link to="/course/11-shipping-vision">module 11</Link>.
      </p>
      <Table>
        <thead><tr><th>Option</th><th>Labeled data needed</th><th>Latency</th><th>Cost per image</th><th>Runs on device</th><th>Main risk</th></tr></thead>
        <tbody>
          <tr><td>Zero-shot prompt</td><td>none (a small eval set)</td><td>hundreds of ms to seconds</td><td>highest</td><td>rarely</td><td>inconsistent answers, drift between model versions</td></tr>
          <tr><td>Few-shot prompt</td><td>a handful of examples</td><td>higher (more tokens)</td><td>higher</td><td>rarely</td><td>examples bias the answer; context cost</td></tr>
          <tr><td>LoRA fine-tune</td><td>hundreds to thousands</td><td>like zero-shot</td><td>like zero-shot</td><td>small models only</td><td>overfitting, forgetting, needs retraining as the task changes</td></tr>
          <tr><td>Distill into a detector</td><td>unlabeled images + a reviewed sample</td><td>tens of ms or less</td><td>lowest</td><td>yes</td><td>inherits the VLM's label errors; fixed classes</td></tr>
          <tr><td>Open-vocabulary detector</td><td>none (text prompts)</td><td>tens to hundreds of ms</td><td>low to medium</td><td>some (YOLO-World, YOLOE)</td><td>weaker on fine-grained or unusual categories</td></tr>
        </tbody>
      </Table>
      <p>
        Open-vocabulary detectors (Grounding DINO, OWLv2, YOLO-World, YOLOE) are a middle option: text prompts, a real box head with scores, and much lower latency than a VLM. Decide from what you have and what an error costs: how much labeled data, the latency and cost budget per image, privacy and on-device needs, how stable the task is, and how bad a wrong answer is.
      </p>

      <H3>Failure modes</H3>
      <p>
        VLMs fail in characteristic ways. Know them before you design the pipeline.
      </p>
      <ul>
        <li><strong><Term id="vlm-hallucination">Hallucinated objects</Term>.</strong> The model names things that are not in the image. <strong>POPE</strong> (Polling-based Object Probing Evaluation) measures it: for each image it asks yes/no questions like "Is there a {'{object}'} in the image?" about objects that are present, and about objects that are absent, sampled randomly, from the most popular categories, or from those that most often co-occur with the present ones (the adversarial split). A model that says "yes" too often scores badly on the absent ones. Report accuracy, F1 and the yes-rate. Leading prompts ("Where is the fork?") raise the hallucination rate.</li>
        <li><strong>Counting.</strong> Accuracy falls past a handful of items and with clutter. Pointing helps, a detector helps more.</li>
        <li><strong>Spatial relations.</strong> Left and right, behind, which is bigger. Also small text and small objects after downsampling.</li>
        <li><strong>Inconsistency.</strong> The same image with a rephrased question gives a different answer, and there is no calibrated confidence. Format drift (prose around the JSON, a field missing) breaks parsers.</li>
      </ul>
      <Table>
        <thead><tr><th>Failure</th><th>Mitigation</th></tr></thead>
        <tbody>
          <tr><td>Hallucinated objects</td><td>neutral prompts, ask to "list what you see" before yes/no, verify with a detector</td></tr>
          <tr><td>Wrong counts</td><td>ask for one point or box per instance, count, then cross-check with a detector (<Link to="/course/05-2-measuring-and-counting#counting-detect-and-count-versus-density-maps">lesson 05.2</Link>)</td></tr>
          <tr><td>Small text lost</td><td>higher max pixels, tiling, or crop and re-ask</td></tr>
          <tr><td>Format drift</td><td>constrained decoding or a schema in the prompt, plus validation and one retry</td></tr>
          <tr><td>Prompt sensitivity</td><td>ask the same question in 2 or 3 phrasings, flag disagreement for review</td></tr>
        </tbody>
      </Table>
      <GoesWrong
        title="A hallucinated object counted as a detection"
        symptom={<>A shelf audit lists a product that is not on the shelf, or reports 14 cans where a person counts 11. The extra items read as plausible, repeat across images of the same store, and carry no score you could threshold.</>}
        cause={<>A VLM writes the most likely continuation of the prompt, and "list the products" or "where is the fork?" presupposes that they exist. A box or a count in the reply is text, not a measurement, and the model has no per-item confidence.</>}
        fix={<>Treat every item as a claim to verify. Crop each claimed item and ask a neutral yes/no question, or confirm it with a detector from <Link to="/course/05-1-how-detectors-work">lesson 05.1</Link>, and count only what survives. Build a POPE-style probe set from your own images (objects you know are absent) and track the yes-rate on it next to accuracy.</>}
      />

      <H3>Evaluating a VLM on your task</H3>
      <p>
        Public benchmarks do not predict your task. Build an eval set from real images, tagged with slices such as lighting, device, distance and rare cases, so you can see where it fails and not just the average. Ask for structured output (JSON against a schema), validate it, and count a parse failure as a wrong answer, because in production it is one. Choose metrics by output type: exact match or F1 for labels, MAE for counts, IoU for boxes. Run each prompt a few times at your production temperature to see the variance, compare against a simple non-VLM baseline, and report cost and latency next to accuracy.
      </p>
      <Code lang="python" file="eval_harness.py">{String.raw`
import json, math, re
from collections import defaultdict

# A toy eval set: image id, slice tag, ground truth.
DATA = [
    {"id": "a1", "slice": "bright",  "truth": {"label": "pasta", "count": 3}},
    {"id": "a2", "slice": "bright",  "truth": {"label": "salad", "count": 1}},
    {"id": "b1", "slice": "dim",     "truth": {"label": "rice",  "count": 5}},
    {"id": "b2", "slice": "dim",     "truth": {"label": "soup",  "count": 2}},
    {"id": "c1", "slice": "clutter", "truth": {"label": "pizza", "count": 8}},
    {"id": "c2", "slice": "clutter", "truth": {"label": "salad", "count": 4}},
]

FENCE = chr(96) * 3                                                   # a markdown code fence, three backticks

# Stub model: replaces the real VLM call. It returns raw text, and sometimes breaks the format.
CANNED = {
    "a1": '{"label": "pasta", "count": 3}',
    "a2": FENCE + 'json\n{"label": "salad", "count": 1}\n' + FENCE,    # fenced JSON
    "b1": '{"label": "rice", "count": "five"}',                       # wrong type
    "b2": 'The image shows soup. {"label": "soup", "count": 2}',      # prose around the JSON
    "c1": '{"label": "pizza", "count": 5}',                           # undercount in clutter
    "c2": '{"label": "salad"}',                                       # missing field
}
def stub_model(image_id, prompt):
    return CANNED[image_id]

SCHEMA = {"label": str, "count": int}

def parse_json(text):
    """Pull the first JSON object out of a model reply. Returns (obj, error)."""
    m = re.search(r"\{.*\}", text, re.S)
    if not m:
        return None, "no_json"
    try:
        return json.loads(m.group(0)), None
    except json.JSONDecodeError:
        return None, "bad_json"

def validate(obj, schema=SCHEMA):
    for k, typ in schema.items():
        if k not in obj:
            return f"missing:{k}"
        if not isinstance(obj[k], typ) or isinstance(obj[k], bool):
            return f"type:{k}"
    return None

PROMPT = 'Reply with JSON only: {"label": <string>, "count": <integer>}'
rows, errors = [], defaultdict(int)
for ex in DATA:
    raw = stub_model(ex["id"], PROMPT)
    obj, err = parse_json(raw)
    err = err or validate(obj)
    if err:
        errors[err] += 1                                              # a parse or schema failure counts as a wrong answer
        rows.append((ex["slice"], False, None))
        continue
    rows.append((ex["slice"], obj["label"] == ex["truth"]["label"], abs(obj["count"] - ex["truth"]["count"])))

n = len(DATA)
fail = sum(errors.values())
print(f"format failures: {fail}/{n} = {100 * fail / n:.0f}%  {dict(errors)}")

per = defaultdict(lambda: {"n": 0, "label_ok": 0, "ae": []})
for sl, ok, ae in rows:
    per[sl]["n"] += 1
    per[sl]["label_ok"] += ok
    if ae is not None:
        per[sl]["ae"].append(ae)
print(f"{'slice':8s} {'n':>2s} {'label acc':>9s} {'count MAE':>9s}")
for sl, s in per.items():
    mae = sum(s["ae"]) / len(s["ae"]) if s["ae"] else float("nan")
    print(f"{sl:8s} {s['n']:2d} {s['label_ok'] / s['n']:9.2f} {mae:9.2f}")
overall = sum(r[1] for r in rows) / n
print(f"overall label accuracy (failures count as wrong): {overall:.2f}")
`}</Code>
      <Walk>
        <Walk.Step><code>stub_model</code> stands in for the VLM call and returns canned text that breaks the format in four ways: fenced code, prose around the JSON, a string where an int is required and a missing field. Swap it for the real call and nothing else changes.</Walk.Step>
        <Walk.Step><code>parse_json</code> extracts the first <code>{'{...}'}</code> object, and <code>validate</code> checks required keys and types (bool is rejected as an int). The two error counts that come out, <code>type:count</code> and <code>missing:count</code>, are format failures.</Walk.Step>
        <Walk.Step>Failures count as wrong answers in every metric, so the label accuracy on the "dim" slice drops to 0.50 even though the model named the label right in one of its failures. The "clutter" slice shows a count MAE of 3.0, which a global average would hide.</Walk.Step>
      </Walk>

      <Note kind="key" label="In practice">
        <ul>
          <li>Budget visual tokens first: tiles, pixel cap and merge factor set both cost and what text stays readable.</li>
          <li>Parse model output as untrusted text. Convert coordinates with the right frame, validate geometry and schema, and count a parse failure as an error.</li>
          <li>Use a VLM where its flexibility pays (open prompts, audits, labeling), and distill or hand off to a detector when you need speed, scores or a count you can defend.</li>
          <li>Evaluate on your own slices, with absent-object probes, before you trust a public benchmark number.</li>
        </ul>
      </Note>

      <FurtherReading
        items={[
          { title: 'Visual Instruction Tuning (LLaVA)', href: 'https://arxiv.org/abs/2304.08485', why: 'the shortest path from an encoder and an LLM to a working VLM; Section 4 is the whole recipe.' },
          { title: 'Vision Language Models Explained (Hugging Face blog)', href: 'https://huggingface.co/blog/vlms', why: 'a readable tour of architectures, grounding and benchmarks, with code for inference and fine-tuning.' },
          { title: 'Evaluating Object Hallucination in Large Vision-Language Models (POPE)', href: 'https://arxiv.org/abs/2305.10355', why: 'the polling method used in the failure-modes section, short and easy to copy for your own probe set.' },
        ]}
      />

      <Checks>
        <Check q="Your app sends 12-megapixel photos to a VLM and latency is too high. Which levers cut visual tokens, and which of them hurt reading small text?">
          <p>Levers: lower the pixel cap or the tile count, use a smaller tile side, skip the thumbnail, raise the merge factor (3 by 3 instead of 2 by 2 cuts tokens 2.25 times), or crop to the region of interest before sending. Every global downscale hurts small text: at 4032 px wide, cutting to 1 MP shrinks letters about 3.5 times, and a single 448 resize shrinks them about 9 times. A higher merge factor hurts less than downscaling but still blurs fine strokes. Cropping keeps the letters at full resolution, so detect the text region first and send crops. That is usually the best latency-to-accuracy trade.</p>
        </Check>
        <Check q="You need to count cans on shelves at 30 FPS on a device. Walk through the prompt, fine-tune and distill options and pick one with reasons.">
          <p>30 FPS leaves about 33 ms per frame, and a VLM needs hundreds of ms to seconds on server hardware, so prompting or fine-tuning a VLM is out for the loop itself, even though both are good for prototyping. Distillation fits: use a VLM or an open-vocabulary detector to label a large pile of shelf images, review a sample (and correct systematic errors such as missed cans in clutter), train a YOLO-family or RT-DETR detector on the result, and count boxes after NMS. Keep the VLM for offline audits of the detector's labels. An open-vocabulary detector is the intermediate step to get labels quickly.</p>
        </Check>
        <Check q="A VLM scores well on a public benchmark but misses a third of the items on your food photos. What would you add to the eval set to find out why?">
          <p>Slices that match the real conditions: dim light, clutter and overlapping items, camera distance and angle, phone models, rare and mixed dishes, and plates with many small items. Track format failures separately from wrong answers, and score items found (recall) separately from naming them, because missing an item and misnaming it have different fixes. Include paired images that differ in one factor, for example the same plate at two resolutions, to find out whether the tokens budget is the cause. Also run each image several times: if the answers differ between runs, part of the miss is variance.</p>
        </Check>
        <Check q="A 1920 by 1080 frame goes to a native-resolution model with 14 px patches, a 2 by 2 merge and no cap. How many visual tokens, and what does a 1 MP cap change?">
          <p>Each side rounds down to a multiple of 28: 1920 becomes 1904 and 1080 becomes 1064. That is <M>{String.raw`(1904/14)(1064/14)/4 = 136 \cdot 76 / 4 = 2584`}</M> tokens. The frame has 2.07 MP, so a 1 MP cap scales each side by <M>{String.raw`\sqrt{1.0/2.07} \approx 0.70`}</M>, and after rounding to multiples of 28 the frame is 1316 by 728, which is 94 by 52 patches before merging and 1222 tokens, about half as many. Letters shrink by about 30% in each direction.</p>
        </Check>
      </Checks>

      <TryIt>
        <li>In the token widget, set 4032 px, 4:3, tiles with 448 tiles and merge 2. Then change only the merge factor to 3 and note the token count and the context share.</li>
        <li>Run <code>token_count.py</code> with <code>p = 16</code> and compare. Which strategy is most sensitive to the patch size?</li>
        <li>In <code>eval_harness.py</code>, add a third slice and a canned reply that returns a count as <code>"3"</code> (string). Does validation catch it? Should it be fixed with a retry or counted as a failure?</li>
        <li>In <code>grounding_parse.py</code>, make the model return normalized 0 to 1 coordinates and add a third convention to <code>parse_boxes</code>.</li>
      </TryIt>
    </div>
  )
}
