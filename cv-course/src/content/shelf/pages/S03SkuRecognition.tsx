import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, M, Math, Note, Refresher, Table, Term, TryIt, Walk } from '../../../components'
import RetrievalDemo from '../widgets/RetrievalDemo'
import '../shelf.css'

export default function S03SkuRecognition() {
  return (
    <div className="shelf">
      <Refresher>
        <p>
          You need backbones and embeddings from <Link to="/course/04-2-transformers-and-pretraining#clip-and-image-text-embeddings">CLIP and image-text embeddings</Link> and <Link to="/course/04-2-transformers-and-pretraining#self-supervised-pretraining">self-supervised pretraining</Link>, open-vocabulary detection from <Link to="/course/05-2-measuring-and-counting#open-vocabulary-detection">lesson 05.2</Link>, the VLM trade-offs in <Link to="/course/09-vision-language-models#zero-shot-few-shot-or-fine-tune">module 09</Link>, generative data from <Link to="/course/10-generative-world-models#generative-models-as-data-engines">module 10</Link>, and the facing crops that <Link to="/deep/shelf/02-dense-detection">chapter 02</Link> produces.
        </p>
      </Refresher>
      <H3>Closed-set classification and its limits</H3>
      <p>
        The first idea is a classifier: crop each detected facing, run a backbone from <Link to="/course/04-2-transformers-and-pretraining#choosing-and-adapting-a-backbone">lesson 04.2</Link> (a ConvNeXt or a ViT), and put a linear head with one output per SKU on top. With a fixed catalog and enough crops per SKU (tens to hundreds), this is simple, fast and accurate, and it is the right answer when the catalog is a few dozen items that never change.
      </p>
      <p>Three things break it in a real store.</p>
      <ul>
        <li><strong>Every new product needs data and a retrain.</strong> A retailer with 3,000 SKUs and 200 launches a year retrains, re-validates and re-ships a model every few days.</li>
        <li><strong>Unknown items get forced into a known class.</strong> Softmax outputs sum to 1 by construction. Take an unseen product and three known classes with logits (2.0, 1.8, −1.0): the probabilities are 0.535, 0.438 and 0.027. The model reports "SKU 1, 54 percent" for a product it has never seen. A confidence threshold on this number is brittle: it moves with temperature, with the number of classes, and with training length. Calibration (temperature scaling fit on a validation set) helps the numbers match accuracy on known classes, but it does not teach the model what it does not know.</li>
        <li><strong>The <Term id="long-tail">long tail</Term>.</strong> In a catalog of thousands, most SKUs have only a handful of labeled crops. A classifier head overfits them or ignores them.</li>
      </ul>
      <GoesWrong
        title="A closed-set classifier forced to name a product it has never seen"
        symptom={<>A new flavour launches and the report shows the old flavour's facings rising, with a confident "SKU 1, 54 percent". Nothing in the logs says unknown, so the error looks like a genuine misplacement downstream.</>}
        cause={<>Softmax makes the class probabilities sum to 1, so some known class always wins. With logits (2.0, 1.8, −1.0) the probabilities are 0.535, 0.438 and 0.027 for a crop that matches none of the three.</>}
        fix={<>Add an explicit unknown outcome. Use retrieval with a similarity floor and a margin (below), calibrate on a validation set that includes unrelated and lookalike products, and send unknown crops to the catalog team.</>}
      />
      <p>
        These three problems share a cause: the classifier bakes the catalog into its weights. The fix is to move the catalog out of the weights and into a gallery you can edit, which is <Term id="embedding-retrieval">retrieval</Term>.
      </p>

      <H3>Embedding retrieval against a product gallery</H3>
      <p>
        Crop each facing and embed it with a backbone trained without a closed label set: a self-supervised model (DINOv2) or a vision-language model (SigLIP 2, CLIP). The embedding <M>{String.raw`\mathbf{q} \in \mathbb{R}^{d}`}</M> is a point on (or near) a sphere. A gallery stores a few reference embeddings <M>{String.raw`\mathbf{g}_j`}</M> per SKU. Recognition is nearest neighbour search by cosine similarity:
      </p>
      <Math label="(1)">{String.raw`s(\mathbf{q}, \mathbf{g}) = \frac{\mathbf{q}^\top \mathbf{g}}{\lVert \mathbf{q} \rVert \, \lVert \mathbf{g} \rVert} = \cos\theta`}</Math>
      <p>
        Cosine depends only on the angle <M>\theta</M> between the vectors, not on their lengths. If you L2-normalize every embedding once, cosine is just a dot product, which is how it is computed in practice. Two crops of the same SKU in different lighting should give an angle of 25 to 40 degrees (cosine 0.75 to 0.9) in a good embedding space, and two different SKUs should be much farther apart. The hard cases are lookalikes: two flavours of one brand can sit within 15 degrees of each other.
      </p>
      <p>
        Three rules turn a similarity list into a decision. <strong>Vote:</strong> take the top <M>k</M> gallery images and add up the similarity score for each SKU, so a SKU with three near matches beats a SKU with one. <strong>Unknown threshold <M>\tau</M>:</strong> if the best cosine is below <M>\tau</M>, answer "unknown". <strong>Margin:</strong> if the best cosine minus the best cosine of any other SKU is below <M>m</M>, answer "ambiguous" and return the top candidates instead of guessing. Play the widget: the query starts in Cola zero, crosses into its lookalike Cola classic (the margin collapses and the answer turns ambiguous), then travels into the empty sector, where the best cosine drops below <M>\tau</M> and the answer is unknown.
      </p>
      <RetrievalDemo />
      <p>
        The widget plots 2D points, so the cosine here is computed on 2D vectors and shows the geometry honestly: only the angle from the origin matters, and the point's distance from the origin does not. Drag a query along a ray and the cosines do not change. Real embeddings have 384 to 1024 dimensions, but the logic of the decision is identical.
      </p>
      <p>
        The code below makes the same decision on random embeddings with structure: 6 brands, 3 flavours each, flavours close to their brand direction, noisy crops, a gallery of 5 reference crops per SKU, and one SKU deliberately left out.
      </p>
      <Code lang="python" file="retrieval.py">{String.raw`
import numpy as np

rng = np.random.default_rng(0)
D = 64


def unit(x):
    return x / np.linalg.norm(x, axis=-1, keepdims=True)


# 6 brands x 3 flavours. Flavours of a brand share most of their direction, so they are lookalikes.
brands = unit(rng.normal(size=(6, D)))
sku_dir = unit(np.repeat(brands, 3, axis=0) + 0.6 * unit(rng.normal(size=(18, D))))
sku_name = [f"brand{b}-flavour{f}" for b in range(6) for f in range(3)]


def crops(sku, n, noise=0.5):
    """n noisy embeddings of one SKU (lighting, angle, blur); the noise vector has length about "noise"."""
    return unit(sku_dir[sku] + noise * rng.normal(size=(n, D)) / np.sqrt(D))


# the gallery has 5 reference crops for the first 16 SKUs; SKU 17 is "new" and not in it
known = list(range(17))
G = np.concatenate([crops(s, 5) for s in known])
G_sku = np.repeat(known, 5)


def classify(q, k=5, tau=0.6, margin=0.02):
    """Top-k similarity-weighted vote, then an unknown threshold and a margin rule."""
    sims = G @ q  # cosine, because every vector has unit length
    top = np.argsort(-sims)[:k]
    votes = np.zeros(len(sku_dir))
    for i in top:
        votes[G_sku[i]] += max(sims[i], 0)
    best = sims.max()
    # best similarity of any SKU other than the one holding the best match
    other = sims[G_sku != G_sku[sims.argmax()]].max()
    if best < tau:
        return "unknown", None
    if best - other < margin:
        return "ambiguous", int(votes.argmax())
    return "sku", int(votes.argmax())


tests = [(s, q) for s in known for q in crops(s, 20)]
new = [(17, q) for q in crops(17, 20)]  # the SKU that is not in the gallery
res = [(s, *classify(q)) for s, q in tests]
acc = np.mean([r[0] == r[2] for r in res if r[1] == "sku"])
print(f"known SKUs: {np.mean([r[1]=='sku' for r in res]):.0%} answered, accuracy on answered {acc:.1%}, "
      f"{np.mean([r[1]=='ambiguous' for r in res]):.0%} ambiguous, {np.mean([r[1]=='unknown' for r in res]):.0%} unknown")
res_new = [classify(q)[0] for _, q in new]
print(f"not in gallery: {np.mean([r=='unknown' for r in res_new]):.0%} unknown, "
      f"{np.mean([r=='ambiguous' for r in res_new]):.0%} ambiguous, {np.mean([r=='sku' for r in res_new]):.0%} forced into a wrong SKU")
stranger = unit(rng.normal(size=(40, D)))  # a product from a different category
print(f"unrelated product: {np.mean([classify(q)[0] == 'unknown' for q in stranger]):.0%} unknown")
for tau in (0.5, 0.7, 0.8, 0.9):
    ans = np.mean([classify(q, tau=tau)[0] != "unknown" for _, q in tests])
    unk = np.mean([classify(q, tau=tau)[0] == "unknown" for q in stranger])
    print(f"tau {tau}: known crops answered {ans:.0%}, unrelated crops rejected {unk:.0%}")
print("lookalike of the new SKU:", sku_name[17], "is close to", sku_name[15], "cos =", round(float(sku_dir[17] @ sku_dir[15]), 2))
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step><code>sku_dir</code> places each flavour near its brand direction plus a smaller private component. The cosine between sibling flavours comes out around 0.7 to 0.9: lookalikes.</Walk.Step>
        <Walk.Step><code>classify</code> takes the dot products with the gallery, votes over the top <code>k</code>, then applies the two gates. The margin compares the best match with the best match belonging to a different SKU.</Walk.Step>
        <Walk.Step>On the 17 known SKUs all answered crops are right (100 percent). On the SKU that is not in the gallery, the result is the honest failure: 15 percent unknown, 25 percent ambiguous, and 60 percent forced into a wrong sibling flavour. The lookalike is the case the thresholds cannot fully fix.</Walk.Step>
        <Walk.Step>A product from an unrelated category is rejected 100 percent of the time at <M>\tau = 0.6</M>. The threshold sweep shows why <M>\tau</M> is set from data: at 0.9 no known crop is answered. The usable range sits between where unrelated crops are rejected and where known crops stop being answered.</Walk.Step>
      </Walk>
      <p>
        <strong>Picking <M>\tau</M> and <M>m</M>.</strong> Build a validation set of real crops with three groups: known SKUs, lookalike new SKUs, and unrelated products. Sweep <M>\tau</M> and choose the lowest value that rejects the unrelated group at your target rate while answering the known group at your target rate. Then sweep <M>m</M> on known crops: it should send mostly wrong answers to "ambiguous" and few right ones.
      </p>
      <p>
        Here is the real embedding step. It needs weights, so it is only compile-checked here. DINOv2's CLS token (the first token of the last hidden state) is a standard global embedding, following the Hugging Face docs.
      </p>
      <Code lang="python" file="embed_dinov2.py">{String.raw`
# needs: pip install transformers torch pillow  (downloads facebook/dinov2-base weights on first run)
import numpy as np
import torch
from PIL import Image
from transformers import AutoImageProcessor, AutoModel

processor = AutoImageProcessor.from_pretrained("facebook/dinov2-base")
model = AutoModel.from_pretrained("facebook/dinov2-base").eval()


@torch.no_grad()
def embed(crops: list[Image.Image]) -> np.ndarray:
    """One L2-normalised vector per crop: the CLS token of the last layer."""
    inputs = processor(images=crops, return_tensors="pt")
    cls = model(**inputs).last_hidden_state[:, 0]  # (N, 768)
    return torch.nn.functional.normalize(cls, dim=-1).numpy()


# SigLIP 2 gives text-aligned embeddings that also work for retrieval:
#   from transformers import AutoModel, AutoProcessor
#   m = AutoModel.from_pretrained("google/siglip2-base-patch16-224")
#   p = AutoProcessor.from_pretrained("google/siglip2-base-patch16-224")
#   feats = m.get_image_features(**p(images=crops, return_tensors="pt"))
`}</Code>
      <h4>Gallery design</h4>
      <p>
        Put 3 to 10 images per SKU in the gallery: a front view, an angled view, and (the most valuable) a crop from a real store photo under store lighting. Match the crop style to the detector: if the detector crops include a bit of the shelf lip, the gallery crops must too, or you will measure a <Term id="domain-gap">domain gap</Term> between studio packshots and in-store crops. For storage, a flat index is enough for most catalogs: 5,000 SKUs times 8 images is 40,000 vectors of 768 dimensions, about 123 MB in float32, and a query costs 40,000 times 768 = 31 million multiply-adds, so 140 crops are 4.3 billion. That runs in tens of milliseconds on a GPU or about a second on a CPU. An approximate index (HNSW, IVF) matters once you pass hundreds of thousands of vectors, and then you trade recall for latency: measure retrieval recall against the flat index on your own gallery.
      </p>
      <GoesWrong
        title="A gallery of studio pack shots, queried with in-store crops"
        symptom={<>Retrieval is perfect on the catalog images and noticeably worse on real crops: right SKU ranked low, lookalikes winning, more "ambiguous" answers in dim or glare-heavy stores. The domain-gap snippet later in this chapter shows the shape of it: a gallery with only off-domain images for a SKU gives recall 1.00 at gap 0 but 0.82 at gap 2.0 and 0.58 at 2.5 on real photos.</>}
        cause={<>Studio images have flat light, no shelf lip, no neighbours and no glare, so their embeddings sit in a different region from crops cut by the detector. Validating on more studio images hides it.</>}
        fix={<>Add at least a few real in-store crops per SKU (the snippet recovers to 1.00 with 3), cut gallery crops the same way the detector does, and always measure on real crops from held-out stores.</>}
      />
      <p>
        <strong>Fine-tuning the embedding.</strong> When off-the-shelf features confuse similar packs, fine-tune with a metric-learning loss on shelf crops. The triplet loss pulls an anchor <M>a</M> toward a positive <M>p</M> (same SKU) and pushes it away from a negative <M>n</M> (a different SKU, ideally a lookalike) by a margin <M>\alpha</M>:
      </p>
      <Math label="(2)">{String.raw`\mathcal{L} = \max\bigl(0,\; d(a, p) - d(a, n) + \alpha\bigr), \qquad d(x, y) = 1 - \cos(x, y)`}</Math>
      <p>
        Mine hard negatives from the confusion list: the pairs that the current gallery confuses. Contrastive losses with in-batch negatives work too. After fine-tuning, re-embed the whole gallery (<Link to="/deep/shelf/06-shipping">chapter 06</Link>).
      </p>

      <H3>Open-vocabulary detectors and VLMs as recognizers</H3>
      <p>
        Open-vocabulary detectors (Grounding DINO, OWLv2, YOLO-World, YOLOE) take a text prompt or an image exemplar and return boxes for it. See <Link to="/course/05-2-measuring-and-counting#open-vocabulary-detection">lesson 05.2</Link> for how they work and <Link to="/course/09-vision-language-models">module 09</Link> for the language-vision alignment underneath. On a shelf they earn their place in two situations: <strong><Term id="cold-start">cold start</Term></strong>, when there is no labeled data yet and you want box proposals for "a bottle" or "a bag of chips" to pre-label a first set; and <strong>category-level labels</strong>, such as "beverage" versus "snack", where text prompts are enough. They are not a replacement for the gallery: a text prompt "cola classic 330 ml can" is a weak description of one specific package among fifty similar ones.
      </p>
      <Code lang="python" file="open_vocab.py">{String.raw`
# needs: pip install transformers torch pillow  (downloads google/owlv2-base-patch16-ensemble on first run)
import torch
from PIL import Image
from transformers import Owlv2ForObjectDetection, Owlv2Processor

processor = Owlv2Processor.from_pretrained("google/owlv2-base-patch16-ensemble")
model = Owlv2ForObjectDetection.from_pretrained("google/owlv2-base-patch16-ensemble").eval()

image = Image.open("shelf_crop.jpg").convert("RGB")  # your own photo
text_labels = [["a bottle of cola", "a bag of potato chips", "a price tag"]]
inputs = processor(text=text_labels, images=image, return_tensors="pt")
with torch.no_grad():
    outputs = model(**inputs)
target_sizes = torch.tensor([(image.height, image.width)])
results = processor.post_process_grounded_object_detection(
    outputs=outputs, target_sizes=target_sizes, threshold=0.2, text_labels=text_labels
)[0]
for box, score, label in zip(results["boxes"], results["scores"], results["text_labels"]):
    print(f"{label:24s} {score:.2f} {[round(v) for v in box.tolist()]}")
`}</Code>
      <p>
        This follows the OWLv2 usage in the Hugging Face docs: the processor takes text and image, the model returns logits and boxes, and <code>post_process_grounded_object_detection</code> converts them to pixel boxes with a score threshold. It needs weights and your own photo, so it is compile-checked only.
      </p>
      <p>
        <strong>VLMs as verifiers.</strong> A vision-language model (Qwen3-VL, InternVL, or a frontier proprietary VLM) can take a crop and the top three candidates and answer "which one is on the pack?". It is accurate on large print and bad at the same things humans find hard on a small crop: tiny text, size variants (330 ml versus 500 ml), and similar flavours. It is also slow and costs money per call. So route only the ambiguous crops: those whose retrieval margin is below a threshold. The script below shows the decision as a cost curve instead of a feeling.
      </p>
      <Code lang="python" file="route_vlm.py">{String.raw`
import numpy as np

rng = np.random.default_rng(0)
n = 5000
# retrieval margin per crop (best minus best other SKU). Most crops are easy, a tail is ambiguous.
margin = np.abs(rng.normal(0.12, 0.08, n))
# probability that top-1 is right grows with the margin
p_correct = 1 / (1 + np.exp(-(margin - 0.03) * 55))
top1_right = rng.random(n) < p_correct

vlm_acc_on_hard = 0.80   # assumption: a VLM picks the right candidate from the top 3 this often
vlm_cost, review_cost, wrong_cost = 0.003, 0.0, 0.50  # USD per crop; cost of one wrong SKU in a report
print("route if margin <  routed   accuracy   VLM cost/1000 crops   wrong-SKU cost/1000 crops")
for thr in (0.0, 0.02, 0.04, 0.06, 0.10):
    routed = margin < thr
    right = np.where(routed, rng.random(n) < vlm_acc_on_hard, top1_right)
    cost = routed.mean() * vlm_cost * 1000
    wrong = (1 - right.mean()) * wrong_cost * 1000
    print(f"{thr:>17.2f} {routed.mean():>8.1%} {right.mean():>10.1%} {cost:>20.2f} {wrong:>26.2f}")
`}</Code>
      <p>
        On 5,000 synthetic crops with the margin distribution shown, routing nothing gives 88.0 percent accuracy. Routing crops with margin below 0.04 (14 percent of crops) lifts accuracy to 94.1 percent for about 42 cents per thousand crops, and cuts the expected wrong-SKU cost from 60 to 29 per thousand. Routing 41 percent of crops <em>lowers</em> accuracy to 92.4 percent, because the VLM is assumed right only 80 percent of the time and the retrieval was right more often than that on the easy ones. The assumption (80 percent) is the number to measure: it is the accuracy of your VLM on your hard crops.
      </p>
      <Note kind="warn" label="Pitfall">
        <p>Treat a VLM answer as one vote, not a verdict. VLMs hallucinate brand names that look plausible, especially on blurry crops. Log every case where the VLM disagrees with retrieval, and review a sample weekly: that list is also your best source of gallery gaps and new hard negatives.</p>
      </Note>

      <H3>Adding a new product</H3>
      <p>
        Retrieval's main benefit is operational: a new product needs no retraining. The catalog team captures a handful of images (3 to 10), the system embeds them and adds them to the gallery under the product id, and a validation gate decides whether the new gallery version is released to stores. The product id (a barcode or internal id) is the key, with image sourcing and review as a normal workflow step: packshots from the manufacturer, a few in-store photos, a reviewer approving each crop.
      </p>
      <p>
        The gate has two checks. First, a conflict check: compare the new images with the existing gallery and flag any SKU with cosine above a threshold. Second, leave-one-out retrieval: each gallery image queries all the others, and the share of correct nearest neighbours per SKU shows which SKUs became harder after the addition. Then run a test photo set that contains the new SKU, with real shelf photos, before the gallery goes to stores.
      </p>
      <Code lang="python" file="gallery_add.py">{String.raw`
import numpy as np

rng = np.random.default_rng(1)
D = 64
unit = lambda x: x / np.linalg.norm(x, axis=-1, keepdims=True)

base = unit(rng.normal(size=(30, D)))
G = np.concatenate([unit(b + 0.6 * rng.normal(size=(5, D)) / np.sqrt(D)) for b in base])  # 30 SKUs x 5 images
G_sku = np.repeat(np.arange(30), 5)


def add_sku(G, G_sku, new_embs, sku_id, conflict_cos=0.75):
    """Gate a new SKU: compare its images with the existing gallery before release."""
    S = new_embs @ G.T
    nearest = G_sku[S.argmax(axis=1)]
    worst = S.max()
    report = {"sku": sku_id, "max_cos_to_existing": round(float(worst), 3),
              "closest_sku": int(np.bincount(nearest).argmax()), "conflict": bool(worst > conflict_cos)}
    return np.concatenate([G, new_embs]), np.concatenate([G_sku, np.full(len(new_embs), sku_id)]), report


def leave_one_out(G, G_sku):
    """Each gallery image queries all the others; counts how often the nearest image has the same SKU."""
    S = G @ G.T
    np.fill_diagonal(S, -1)
    nn = S.argmax(axis=1)
    hit = G_sku[nn] == G_sku
    return hit.mean(), {int(s): float(hit[G_sku == s].mean()) for s in np.unique(G_sku)}


# case 1: a clearly different product; case 2: a new flavour that is almost a copy of SKU 7
far = unit(rng.normal(size=D) + 0)
lookalike = unit(base[7] + 0.3 * rng.normal(size=D) / np.sqrt(D))
for name, direction in (("new brand", far), ("new flavour of SKU 7", lookalike)):
    emb = unit(direction + 0.6 * rng.normal(size=(4, D)) / np.sqrt(D))
    G2, s2, rep = add_sku(G, G_sku, emb, 30)
    overall, per = leave_one_out(G2, s2)
    print(name, rep, f"| leave-one-out {overall:.1%}, new SKU {per[30]:.0%}, SKU 7 {per[7]:.0%}")
`}</Code>
      <p>
        The new brand has a maximum cosine of 0.40 with anything in the gallery and leave-one-out stays at 100 percent. The new flavour that copies SKU 7 reaches a maximum cosine of 0.79 and trips the conflict flag. Leave-one-out confirms the cost: the new SKU gets 75 percent and SKU 7 itself drops from 100 to 80 percent. Both SKUs now need extra gallery images, a <Term id="fine-grained-recognition">fine-grained</Term> second stage, or planogram context (<Link to="/deep/shelf/05-planogram-compliance">chapter 05</Link>) before release.
      </p>

      <H3>Synthetic data for new and rare SKUs</H3>
      <p>
        A new product has the fewest real photos exactly when you need to recognize it: launch week. Rare SKUs have the same problem all year. Synthetic data, images you generate with software, is a way to fill that hole, and it ties this chapter to <Link to="/course/10-generative-world-models">module 10 on generative vision</Link>. It is a supplement, not a substitute, and the main discipline is how you validate it.
      </p>
      <h4>Copy-paste packshots onto shelf backgrounds</h4>
      <p>
        The cheapest generator needs no neural network. Take the manufacturer's packshot (clean, background removed), paste it many times onto real empty-shelf photos or onto real shelf photos where you cover other products, with random scale, small rotation, brightness gain and a soft shadow, and write the box labels for free because you placed every pack. The same trick is the copy-paste augmentation known from instance segmentation, applied with your own cutouts. The script below does this with synthetic stand-ins for packshots and backgrounds.
      </p>
      <Code lang="python" file="composite.py">{String.raw`
import os

import cv2
import numpy as np

rng = np.random.default_rng(3)
os.makedirs("synth", exist_ok=True)


def packshot(color, label, w=120, h=220):
    """Stand-in for a studio packshot: flat background, a colour band and a label, on a transparent canvas."""
    img = np.zeros((h, w, 4), np.uint8)
    img[..., :3] = color
    img[..., 3] = 255
    cv2.rectangle(img, (0, h // 2 - 25), (w, h // 2 + 25), (240, 240, 240, 255), -1)
    cv2.putText(img, label, (8, h // 2 + 8), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (30, 30, 30, 255), 2)
    return img


def shelf_background(h=640, w=960):
    """Plain shelf photo stand-in: wall gradient and horizontal planks."""
    bg = np.tile(np.linspace(90, 170, w, dtype=np.uint8), (h, 1))
    bg = np.dstack([bg, bg * 0.9, bg * 0.8]).astype(np.uint8)
    for y in (230, 440, 630):
        cv2.rectangle(bg, (0, y), (w, y + 10), (60, 70, 90), -1)
    return bg


def paste(bg, shot, x, y, scale, angle, gain):
    """Scale, rotate a little, change brightness, add a soft shadow, alpha-blend. Returns the box."""
    s = cv2.resize(shot, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
    h, w = s.shape[:2]
    M = cv2.getRotationMatrix2D((w / 2, h / 2), angle, 1.0)
    s = cv2.warpAffine(s, M, (w, h), flags=cv2.INTER_LINEAR, borderValue=(0, 0, 0, 0))
    a = (s[..., 3] / 255.0)[..., None]  # (h, w, 1) alpha
    shadow = cv2.GaussianBlur(a[..., 0], (0, 0), 6)[..., None]
    roi = bg[y:y + h, x:x + w].astype(float) * (1 - 0.35 * shadow)  # soft contact shadow
    rgb = np.clip(s[..., :3] * gain, 0, 255)
    bg[y:y + h, x:x + w] = (roi * (1 - a) + rgb * a).astype(np.uint8)
    ys, xs = np.nonzero(s[..., 3] > 128)
    return [x + xs.min(), y + ys.min(), x + xs.max(), y + ys.max()]


shots = {"rare-A": packshot((40, 90, 220), "A"), "rare-B": packshot((220, 160, 40), "B")}
labels = []
for n in range(200):
    bg = shelf_background()
    # sometimes darker overall, sometimes a colour cast: cheap lighting variety
    bg = np.clip(bg * rng.uniform(0.7, 1.15) + rng.uniform(-10, 10, 3), 0, 255).astype(np.uint8)
    boxes = []
    x = int(rng.integers(10, 40))
    for row_y in (230, 440):
        while x < 800:
            name = rng.choice(list(shots))
            sc = rng.uniform(0.6, 0.75)
            h = int(220 * sc)
            if x + int(120 * sc) + 10 >= 960:
                break
            b = paste(bg, shots[name], x, row_y - h, sc, rng.uniform(-3, 3), rng.uniform(0.75, 1.2))
            boxes.append((name, b))
            x += int(120 * sc) + int(rng.integers(0, 15))
        x = int(rng.integers(10, 40))
    cv2.imwrite(f"synth/{n:03d}.jpg", cv2.GaussianBlur(bg, (0, 0), rng.uniform(0, 1.2)))
    labels.append(boxes)
print(f"{len(labels)} synthetic photos, {np.mean([len(b) for b in labels]):.1f} labelled facings each")
name, box = labels[0][0]
print("first box:", str(name), [int(v) for v in box])
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step><code>paste</code> resizes the packshot by <code>scale</code>, rotates it by a few degrees, multiplies the pixels by a gain, subtracts a blurred contact shadow from the background, then alpha-blends. The returned box is the opaque pixel extent, so it is an exact label.</Walk.Step>
        <Walk.Step>The loop varies the background brightness and colour cast per photo, places packs along two planks with random gaps, and adds a final blur so the sharpness matches a phone photo.</Walk.Step>
        <Walk.Step>200 photos with about 18 labeled facings each come out in a second. The same labels train the detector (class "facing") and give crops for the gallery of the new SKU.</Walk.Step>
      </Walk>
      <h4>Generative variation: inpainting and image-to-image</h4>
      <p>
        Copy-paste gives you exact boxes but unrealistic lighting and flat packaging. A diffusion model (latent diffusion, as in <Link to="/course/10-generative-world-models">module 10</Link>) can add the variety. Two uses: <strong>inpainting</strong> regenerates a masked region, for example the wall and shelf background above the packs, under a prompt like "supermarket shelf, fluorescent lighting, glare", while the packs and their boxes stay untouched. <strong>Image-to-image</strong> starts from your composite and adds noise to a chosen strength, then denoises with a prompt, so a low strength (0.3 to 0.5) keeps the layout and changes lighting, texture and reflections, while a high strength rewrites the image and invalidates the labels. ControlNet-style conditioning can pin edges. The sketch below uses the diffusers inpainting pipeline as documented; it needs weights and a GPU.
      </p>
      <Code lang="python" file="inpaint_variants.py">{String.raw`
# needs: pip install diffusers transformers accelerate torch  (downloads an inpainting checkpoint; a GPU is strongly advised)
import numpy as np
import torch
from PIL import Image
from diffusers import AutoPipelineForInpainting
from diffusers.utils import load_image

pipe = AutoPipelineForInpainting.from_pretrained(
    "stable-diffusion-v1-5/stable-diffusion-inpainting", dtype=torch.float16, variant="fp16"
).to("cuda")

composite = load_image("synth/000.jpg").resize((512, 512))  # copy-paste photo from the previous snippet
mask = np.zeros((512, 512), np.uint8)
mask[40:200, :] = 255  # regenerate the wall and lighting above the first plank, keep the packs below
mask_img = Image.fromarray(mask)

variants = pipe(
    prompt="supermarket shelf, fluorescent store lighting, slight glare",
    image=composite, mask_image=mask_img, strength=0.6, num_images_per_prompt=4,
).images
for i, v in enumerate(variants):
    v.save(f"variant_{i}.jpg")  # the original boxes stay valid because only the background changed
`}</Code>
      <Note kind="warn" label="Keep the labels honest">
        <p>If the generator redraws the pack, the box is still valid but the pack art may now be wrong: letters melt, a logo changes colour, a flavour band shifts. For recognition, such an image teaches the wrong appearance. Mask the packs and regenerate only the context, or inspect samples and reject drifts. For fine-grained SKUs (flavour distinguished by small text) generative variants of the pack itself are especially risky.</p>
      </Note>
      <h4>The domain gap and how to validate</h4>
      <p>
        The risk is the <strong>domain gap</strong>: synthetic images differ from real photos in ways you cannot see but the model can, for example edges that are too clean, no sensor noise, or colours that real cameras never produce. A gallery or a detector trained on synthetic images may match synthetic queries perfectly and fail on real ones. The script puts numbers on this with random embeddings: synthetic embeddings are offset from real ones by a fixed gap vector, and SKU 0 has 20 synthetic images in the gallery.
      </p>
      <Code lang="python" file="domain_gap.py">{String.raw`
import numpy as np

rng = np.random.default_rng(2)
D = 64
unit = lambda x: x / np.linalg.norm(x, axis=-1, keepdims=True)

n_sku = 20
true_dir = unit(rng.normal(size=(n_sku, D)))
gap = unit(rng.normal(size=D))  # a fixed offset between synthetic renders and real photos: the domain gap


def real(s, n):
    return unit(true_dir[s] + 0.9 * rng.normal(size=(n, D)) / np.sqrt(D))


def synth(s, n, gap_size):
    return unit(true_dir[s] + gap_size * gap + 0.4 * rng.normal(size=(n, D)) / np.sqrt(D))


def recall(G, G_sku, Q, Q_sku):
    return float(np.mean(G_sku[(Q @ G.T).argmax(axis=1)] == Q_sku))


# SKU 0 is the new SKU. Every other SKU has 8 real reference photos.
others = np.concatenate([real(s, 8) for s in range(1, n_sku)])
others_sku = np.repeat(np.arange(1, n_sku), 8)
real_test = real(0, 60)        # held-out REAL photos of SKU 0
real_test_others = np.concatenate([real(s, 20) for s in range(1, n_sku)])
others_test_sku = np.repeat(np.arange(1, n_sku), 20)

print("gap | synthetic val (misleading) | real val, synthetic only | real val, 3 real + synthetic | other SKUs, real val")
for g in (0.0, 1.0, 1.5, 2.0, 2.5):
    syn = synth(0, 20, g)
    G = np.concatenate([others, syn])
    G_sku = np.concatenate([others_sku, np.zeros(20, int)])
    syn_val = recall(G, G_sku, synth(0, 60, g), np.zeros(60, int))  # tested on more synthetic photos
    real_val = recall(G, G_sku, real_test, np.zeros(60, int))
    G3 = np.concatenate([G, real(0, 3)])
    G3_sku = np.concatenate([G_sku, np.zeros(3, int)])
    mixed = recall(G3, G3_sku, real_test, np.zeros(60, int))
    other = recall(G3, G3_sku, real_test_others, others_test_sku)
    print(f"{g:>3} | {syn_val:>26.2f} | {real_val:>24.2f} | {mixed:>28.2f} | {other:>21.3f}")
`}</Code>
      <p>
        Read the first column: validated on more synthetic photos, recall is 1.00 at every gap size, so the validation looks perfect. Validated on real photos, a gallery that has only synthetic images for SKU 0 falls from 1.00 at gap 0 to 0.82 at gap 2.0 and 0.58 at gap 2.5. With three real photos added the recall returns to 1.00. This is the rule of the whole section:
      </p>
      <Note kind="key" label="The rule">
        <p>Train and index with synthetic data if it helps, but measure only on real photos from real stores. Keep a real-photo test set per new SKU (even 20 to 30 crops), never put synthetic images in validation or test, and report recall on the new SKU and the effect on its lookalike neighbours separately from the overall number.</p>
      </Note>
      <p>
        Practical advice: use synthetic images to bootstrap launch week, replace them as soon as real in-store crops arrive, and weight real images higher in the gallery. Check the side effect on other SKUs (the last column): synthetic points that sit between clusters can steal neighbours. Run the same leave-one-out check as above with the synthetic images included. Finally, the pipeline that handles real-photo collection, labeling and monitoring is in <Link to="/course/11-shipping-vision">module 11</Link>, and <Link to="/deep/shelf/06-shipping">chapter 06</Link> shows how confirmed in-store matches become new gallery images.
      </p>

      <H3>Fine-grained confusions</H3>
      <p>
        The residual errors are fine-grained: same brand, different flavour, size or variant. The difference lives in a small text region or a colour band, which a global embedding at 224 px compresses away. Report a confusion matrix at two levels: the group (brand and product line), where errors are rare, and the SKU, where the confusion concentrates. If group accuracy is 99 percent and SKU accuracy is 91 percent, the problem is exactly this, and a bigger backbone is not the first fix.
      </p>
      <Table label="Confusion triage">
        <thead>
          <tr><th>Confusion type</th><th>Signal that separates it</th><th>Fix</th></tr>
        </thead>
        <tbody>
          <tr><td>Flavour (same pack, different colour band or word)</td><td>a small text or colour region</td><td>higher-resolution crop, OCR on the label, second-stage classifier for the group</td></tr>
          <tr><td>Size (330 ml versus 500 ml)</td><td>box height and width in shelf millimetres, not pixels</td><td>use the rectified size from <Link to="/deep/shelf/04-shelf-geometry">chapter 04</Link> as a feature</td></tr>
          <tr><td>Regional pack (same product, local language)</td><td>text script, small regional marks</td><td>region as a gallery key, store-region filter</td></tr>
          <tr><td>Seasonal print (holiday sleeve)</td><td>the print, often dominating the pack</td><td>time-bounded gallery entries linked to the base SKU</td></tr>
          <tr><td>Facing orientation (side shown instead of the front)</td><td>aspect ratio and which side is visible</td><td>gallery images of the side and back views</td></tr>
        </tbody>
      </Table>
      <p>
        Remedies in order of cost: higher-resolution crops (crop from the original tile, not from the resized detection input); a second-stage fine-grained classifier per confusable group, trained only on that group; OCR on the label text for flavour words; colour or size cues; and shelf context from the planogram. The planogram says what is expected in this slot, so a low-margin choice between "orange" and "apple" is resolved by the slot's planned SKU, with the disagreement flagged. When the margin is small, return a <strong>candidate set</strong> instead of a single SKU and let <Link to="/deep/shelf/05-planogram-compliance">chapter 05</Link> resolve it by alignment.
      </p>

      <TryIt>
        <li>In the retrieval demo, set k = 1 and drag the query to the midpoint between the Cola classic and Cola zero clusters. Raise the margin slider until the answer turns ambiguous. How does that margin value relate to the angle between the two clusters?</li>
        <li>Press Play and read the decision at the start, at the moment the margin collapses, and at the end. Then raise the threshold to 0.99: what happens to known crops near a cluster center?</li>
        <li>In <code>domain_gap.py</code> change the real test photo noise from 0.9 to 0.5. Does synthetic-only recall still collapse at gap 2.5? What does that say about when synthetic data is safe?</li>
        <li>In <code>route_vlm.py</code> set <code>vlm_acc_on_hard</code> to 0.95. How does the best routing threshold move?</li>
      </TryIt>

      <Note kind="key" label="In practice">
        <ul>
          <li>Keep the catalog in an editable gallery, not in classifier weights, so a launch is a data change and not a retrain.</li>
          <li>Return unknown and ambiguous as first-class answers, with thresholds set on real lookalike and unrelated crops.</li>
          <li>Build the gallery from in-store crops cut the way the detector cuts them, and measure only on real photos.</li>
          <li>Spend a VLM call only on the low-margin crops, and measure the VLM's accuracy on those crops first.</li>
        </ul>
      </Note>
      <FurtherReading
        items={[
          { title: 'Oquab et al., "DINOv2: Learning Robust Visual Features without Supervision"', href: 'https://arxiv.org/abs/2304.07193', why: 'The source of the general-purpose image embeddings used for the gallery, with retrieval results.' },
          { title: 'Schroff, Kalenichenko and Philbin, "FaceNet: A Unified Embedding for Face Recognition and Clustering"', href: 'https://arxiv.org/abs/1503.03832', why: 'The classic account of triplet loss and hard-negative mining behind the fine-tuning paragraph.' },
        ]}
      />
      <Checks>
        <Check q="A new flavour launches next week with a pack nearly identical to an existing one. What is the process, from gallery entry to release gate?">
          <p>Source 5 to 10 images: manufacturer packshots, a few real photos at store lighting if you can get them before launch, and synthetic variants only as a supplement. Embed them, add them under the new product id, and run the conflict check against the existing gallery. A maximum cosine above your threshold (0.75 in the snippet) flags the lookalike pair.</p>
          <p>Then run leave-one-out retrieval to see the SKU-level damage: in the example the new SKU scored 75 percent and its twin dropped from 100 to 80 percent. Add images or a second-stage check for the pair, and put the group in the planogram-aided list. Release only after a real-photo test set containing the new SKU reaches the target recall, and keep a rollback to the previous gallery version.</p>
        </Check>
        <Check q="How do you pick the unknown threshold and the margin, and which data do you need to set them?">
          <p>You need real crops in three groups: known SKUs, lookalike new SKUs, and unrelated products. Sweep <M>\tau</M> and pick the lowest value that rejects the unrelated group at the target rate (in the snippet 0.5 already rejects 100 percent, while 0.9 answers no known crop). Then sweep the margin on the known crops and pick the value that sends most wrong answers to "ambiguous" while keeping the cost of extra review low.</p>
          <p>Both depend on the embedding model and the crop style, so reset them when either changes. Use held-out stores for these sets, because thresholds tuned on the stores you galleried from are optimistic.</p>
        </Check>
        <Check q="When is a VLM verifier worth its cost, and how do you decide which crops to send?">
          <p>It pays when three conditions hold: a meaningful share of wrong answers is concentrated in a small share of crops (the low-margin ones), the VLM is more accurate than retrieval on exactly those crops, and the price of a wrong SKU is larger than the price of a call. Send crops with margin below a threshold, plus crops where top-3 candidates are in a known confusable group.</p>
          <p>In the example routing 14 percent of crops raised accuracy from 88.0 to 94.1 percent for 42 cents per thousand crops, while routing 41 percent lowered it. Measure the VLM's accuracy on your own hard crops first: if it is no better than retrieval there, the verifier adds cost and no accuracy.</p>
        </Check>
        <Check q="You generate 500 synthetic photos of a new SKU. Your validation score on a held-out set of synthetic photos is 99 percent. What do you conclude, and what do you do next?">
          <p>Nothing about real stores. The synthetic validation set shares the generator's artifacts with the training set, so it measures how well the model learned the generator. In the domain-gap script the synthetic validation column reads 1.00 at every gap while real recall falls to 0.58.</p>
          <p>Collect 20 to 30 real crops of the new SKU in real stores, evaluate on them alone, and check the neighbours of its lookalikes for regressions. If real recall is poor, add real images to the gallery and lower the weight of the synthetic ones.</p>
        </Check>
      </Checks>
    </div>
  )
}
