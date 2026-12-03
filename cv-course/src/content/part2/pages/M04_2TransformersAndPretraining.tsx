import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoDeeper, GoesWrong, H3, InTheWild, M, Math, Note, Refresher, Table, Term, TryIt, Walk } from '../../../components'
import { ContrastiveFigure } from '../widgets/M04Figures'
import { PatchifyFigure } from '../widgets/M04Patchify'
import '../widgets/m45.css'

export default function M04_2TransformersAndPretraining() {
  return (
    <div className="m04">
      <Refresher>
        <p>
          Lesson <Link to="/course/04-1-convolutional-networks#from-hand-made-filters-to-learned-ones">04.1</Link> showed how a convolution learns its kernels and shares them across positions. You will reuse its <Link to="/course/04-1-convolutional-networks#receptive-fields-and-feature-pyramids">receptive fields and feature pyramids</Link> (here a transformer sees the whole image from layer one) and its <Link to="/course/04-1-convolutional-networks#resnet-and-the-modern-cnn">ResNet and ConvNeXt baselines</Link>, which the backbone chooser below compares against the newer models.
        </p>
      </Refresher>
      <p>
        If a convolution assumes locality and a transformer assumes almost nothing, where do good image features come from, and how do you pick one for a project with 500 labeled images? This lesson covers vision transformers, pretraining without labels, image-text embeddings, and a method for choosing and adapting a backbone.
      </p>
      <H3>Vision transformers</H3>
      <p>
        A <Term id="vision-transformer">vision transformer</Term> (ViT) throws away convolution's built-in locality and treats the image as a sequence. The pipeline is: cut the image into <M>{String.raw`P \times P`}</M> <Term id="vit-patch">patches</Term>, flatten each patch into a vector of length <M>{String.raw`3P^2`}</M>,
        project it with one linear layer to <M>{String.raw`D`}</M> dimensions, prepend a learned class (CLS) token, add a learned position embedding, and run the sequence through a stack of transformer encoder blocks.
        With <M>{String.raw`P = 16`}</M> on a 224 px image there are <M>{String.raw`(224/16)^2 = 196`}</M> patches, each a vector of <M>{String.raw`16 \cdot 16 \cdot 3 = 768`}</M> numbers, plus the CLS token: 197 tokens. The figure lets you change both numbers.
      </p>
      <PatchifyFigure />
      <p>
        Self-attention lets every token look at every other token. With queries, keys and values <M>{String.raw`Q, K, V \in \mathbb{R}^{N \times d}`}</M>,
      </p>
      <Math label="(3)">{String.raw`\mathrm{Attention}(Q, K, V) = \mathrm{softmax}\!\left(\frac{Q K^\top}{\sqrt{d}}\right) V, \qquad \text{cost } O(N^2 d)`}</Math>
      <p>
        The <M>{String.raw`N \times N`}</M> matrix is the problem. Moving from 224 px to 448 px at <M>{String.raw`P = 16`}</M> gives a 28 x 28 grid: 784 tokens, 4x more. The attention matrix goes from 197 x 197 = 38,809 entries to 785 x 785 = 616,225, 15.9x more,
        per head and per layer. That is why high-resolution tasks (detection, segmentation) use windowed attention as in Swin (attention inside 7 x 7 windows, shifted between layers, so cost is linear in <M>{String.raw`N`}</M>),
        merge or drop tokens, or use a larger patch.
      </p>
      <Code lang="python" file="vit_patch.py">{String.raw`
import torch
import torch.nn as nn

torch.manual_seed(0)
B, C, H, W, P, D = 2, 3, 224, 224, 16, 768

img = torch.randn(B, C, H, W)

# Patch embedding = a conv whose kernel and stride both equal the patch size.
patch_embed = nn.Conv2d(C, D, kernel_size=P, stride=P)
tokens = patch_embed(img)                  # (B, D, 14, 14)
print("after conv:", tuple(tokens.shape))
tokens = tokens.flatten(2).transpose(1, 2) # (B, 196, D)
print("tokens:", tuple(tokens.shape))

cls = nn.Parameter(torch.zeros(1, 1, D))
pos = nn.Parameter(torch.randn(1, 1 + (H // P) * (W // P), D) * 0.02)
x = torch.cat([cls.expand(B, -1, -1), tokens], dim=1) + pos
print("with CLS and position embedding:", tuple(x.shape))

# The same thing written as "cut, flatten, linear".
patches = img.unfold(2, P, P).unfold(3, P, P)                     # (B, C, 14, 14, P, P)
patches = patches.permute(0, 2, 3, 1, 4, 5).reshape(B, 196, C * P * P)
print("flattened patch vector length:", patches.shape[-1])         # 768 = 16*16*3
lin = nn.Linear(C * P * P, D)
with torch.no_grad():
    lin.weight.copy_(patch_embed.weight.reshape(D, -1))
    lin.bias.copy_(patch_embed.bias)
print("conv == linear on flattened patches:", torch.allclose(lin(patches), tokens, atol=1e-4))

# One attention layer, and what it costs.
attn = nn.MultiheadAttention(D, num_heads=12, batch_first=True)
out, w = attn(x, x, x, need_weights=True, average_attn_weights=False)
print("attention weights (B, heads, N, N):", tuple(w.shape))

for side in (224, 448, 896):
    n = (side // P) ** 2 + 1
    print(f"side {side:3d}: N = {n:5d} tokens, N^2 = {n*n:>9,} entries per head, {n*n/197**2:5.1f}x the 224 px case")
`}</Code>
      <Code lang="text" file="output">{String.raw`
after conv: (2, 768, 14, 14)
tokens: (2, 196, 768)
with CLS and position embedding: (2, 197, 768)
flattened patch vector length: 768
conv == linear on flattened patches: True
attention weights (B, heads, N, N): (2, 12, 197, 197)
side 224: N =   197 tokens, N^2 =    38,809 entries per head,   1.0x the 224 px case
side 448: N =   785 tokens, N^2 =   616,225 entries per head,  15.9x the 224 px case
side 896: N =  3137 tokens, N^2 = 9,840,769 entries per head, 253.6x the 224 px case
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>
          A <code>Conv2d</code> with <code>kernel_size = stride = 16</code> is the patch embedding: each output position sees exactly one non-overlapping patch, and the layer is the shared linear projection from 768 numbers to <code>D</code>.
        </Walk.Step>
        <Walk.Step>
          The <code>unfold</code> path cuts and flattens explicitly, and the check proves it equals the conv once the weights are copied across. Real code uses the conv because it is one fast kernel.
        </Walk.Step>
        <Walk.Step>
          The loop at the end prints the cost table: doubling the side multiplies tokens by 4 and attention entries by about 16.
        </Walk.Step>
      </Walk>
      <p>
        ViT versus CNN comes down to inductive bias. A conv assumes locality and weight sharing, so it learns well from little data. A ViT assumes almost nothing, so it needs more data or a good pretraining recipe,
        but it scales better, and global attention lets a patch in one corner use context from the other corner from the first layer. In practice you almost always fine-tune a pretrained ViT rather than train one.
        To use a ViT at a resolution it was not trained on, interpolate the position embeddings (bicubic, on the 2D grid) rather than relearning them.
        For dense tasks, hierarchical designs keep a pyramid: Swin builds one from windowed attention with patch merging, and ConvNeXt does it with convolutions. Both plug straight into the <Link to="/course/04-1-convolutional-networks#receptive-fields-and-feature-pyramids">feature pyramid</Link> from lesson 04.1.
      </p>

      <H3>Self-supervised pretraining</H3>
      <p>
        Labels are expensive and images are not. <Term id="self-supervised-learning">Self-supervised learning</Term> makes up a task that needs no labels and uses the learned features afterward. Two families dominate vision.
      </p>
      <p>
        <strong><Term id="masked-autoencoder">Masked autoencoders</Term> (MAE)</strong> hide about 75 percent of the patches, encode only the visible 25 percent with a ViT, and have a small decoder reconstruct the missing pixels.
        Skipping the masked tokens makes the encoder about 4x cheaper per image, and the high masking ratio forces the model to learn object structure instead of interpolating textures.
        MAE features fine-tune very well, but they are less useful frozen.
      </p>
      <p>
        <strong><Term id="dino">Self-distillation</Term> (DINO)</strong> feeds two different crops of one image to a student and a teacher network and asks the student to match the teacher's output distribution.
        The teacher is an exponential moving average of the student. Centering and sharpening the teacher's outputs prevents the trivial collapsed solution where everything maps to one vector.
        DINOv2 scales the recipe with a curated, deduplicated dataset and extra losses, and DINOv3 (Meta, 2025) scales the model and data much further and adds a Gram-matrix regularizer that keeps the dense, per-patch features sharp over long training.
      </p>
      <p>
        What you get is a frozen backbone with strong features at almost no cost: k-nearest-neighbor and linear classifiers on the CLS token are competitive with supervised training, and the per-patch features work as
        dense descriptors for segmentation, depth and correspondence. Projecting the patch features to their first three principal components and showing them as an RGB image typically paints the same object part the same color across different images.
        That is why DINO-family features are the first thing to try for retrieval, few-shot classification and matching (see <Link to="/deep/shelf/03-sku-recognition">SKU recognition</Link> and <Link to="/deep/food/02-finding-the-food">finding the food</Link>).
      </p>
      <Code lang="python" file="frozen_probe.py">{String.raw`
# needs: PyTorch, scikit-learn and internet on first run (torch.hub downloads the DINOv2 repo and ViT-S/14 weights, about 85 MB)
import numpy as np
import torch
from PIL import Image
from sklearn.decomposition import PCA
from sklearn.linear_model import LogisticRegression
from torchvision import transforms as T

device = "cuda" if torch.cuda.is_available() else "cpu"
model = torch.hub.load("facebookresearch/dinov2", "dinov2_vits14").eval().to(device)  # patch size 14, dim 384

prep = T.Compose([
    T.Resize((224, 224)),            # 224 / 14 = 16 patches per side
    T.ToTensor(),
    T.Normalize((0.485, 0.456, 0.406), (0.229, 0.224, 0.225)),
])

@torch.no_grad()
def features(pil_images):
    x = torch.stack([prep(im.convert("RGB")) for im in pil_images]).to(device)
    out = model.forward_features(x)
    cls = out["x_norm_clstoken"]            # (B, 384)  global descriptor
    patches = out["x_norm_patchtokens"]     # (B, 256, 384)  one vector per 14x14 patch
    return cls.cpu().numpy(), patches.cpu().numpy()

# train_imgs / test_imgs: lists of PIL images, train_y / test_y: integer labels (your 500 labeled products)
def linear_probe(train_imgs, train_y, test_imgs, test_y):
    ftr, _ = features(train_imgs)
    fte, _ = features(test_imgs)
    clf = LogisticRegression(max_iter=2000, C=1.0).fit(ftr, train_y)
    print("linear probe accuracy:", clf.score(fte, test_y))
    return clf

def pca_image(pil_image):
    """First three PCA components of the patch features, shown as an RGB image."""
    _, patches = features([pil_image])
    p = patches[0]                                       # (256, 384)
    comp = PCA(n_components=3).fit_transform(p)          # (256, 3)
    comp = (comp - comp.min(0)) / (comp.max(0) - comp.min(0) + 1e-8)
    return Image.fromarray((comp.reshape(16, 16, 3) * 255).astype(np.uint8)).resize((224, 224), Image.NEAREST)
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>
          <code>dinov2_vits14</code> is the small ViT with patch size 14, so a 224 px input gives a 16 x 16 grid of patch tokens, each a 384-dimensional vector. <code>forward_features</code> returns a dict with the CLS token and the patch tokens.
        </Walk.Step>
        <Walk.Step>
          <code>linear_probe</code> fits scikit-learn logistic regression on the CLS features. With a few hundred labeled images this trains in seconds on CPU and has no backbone to overfit.
        </Walk.Step>
        <Walk.Step>
          <code>pca_image</code> reduces the 256 patch vectors to three components, rescales each to 0 to 255 and reshapes to 16 x 16 x 3. Foreground parts get consistent colors, which is a quick way to see that the features carry object structure.
        </Walk.Step>
      </Walk>

      <GoDeeper to="/course/04b-representation-learning#self-distillation-and-the-dino-family">The advanced page derives self-distillation and explains how DINO avoids collapse without negative pairs.</GoDeeper>

      <H3>CLIP and image-text embeddings</H3>
      <p>
        <Term id="clip">CLIP</Term> trains two encoders, one for images and one for captions, so that a matching image and caption land close together in a shared <Term id="embedding">embedding space</Term>. Take a batch of <M>{String.raw`B`}</M> pairs,
        normalize the embeddings, and compute the <M>{String.raw`B \times B`}</M> matrix of scaled cosine similarities <M>{String.raw`z_{ij} = s\, \hat{x}_i \cdot \hat{y}_j`}</M> with a learned temperature <M>{String.raw`s`}</M> (started near 14, i.e. 1/0.07).
        The InfoNCE loss is a softmax cross-entropy across each row (given image <M>{String.raw`i`}</M>, find its text) and each column (given text <M>{String.raw`j`}</M>, find its image), with the diagonal as the target:
      </p>
      <Math label="(4)">{String.raw`\mathcal{L} = -\frac{1}{2B} \sum_{i=1}^{B} \left[ \log \frac{e^{z_{ii}}}{\sum_j e^{z_{ij}}} + \log \frac{e^{z_{ii}}}{\sum_j e^{z_{ji}}} \right]`}</Math>
      <p>
        SigLIP replaces the softmax with an independent sigmoid on each pair: label <M>{String.raw`+1`}</M> on the diagonal and <M>{String.raw`-1`}</M> elsewhere, loss <M>{String.raw`-\sum_{ij} \log \sigma(\ell_{ij}\, z_{ij})`}</M> with a learned bias <M>{String.raw`b`}</M> in <M>{String.raw`z`}</M>.
        There is no normalization over the batch, so you do not need huge batches gathered on one device and the loss scales more easily. SigLIP 2 adds more training objectives and improves dense features and localization.
      </p>
      <ContrastiveFigure />
      <Code lang="python" file="clip_losses.py">{String.raw`
import torch
import torch.nn.functional as F

torch.manual_seed(0)
B, D = 6, 32
img = F.normalize(torch.randn(B, D), dim=-1)
txt = F.normalize(img + 0.5 * torch.randn(B, D), dim=-1)   # matching pairs are similar

logit_scale = torch.tensor(1 / 0.07)                        # CLIP learns this; starts near 1/0.07
logits = logit_scale * img @ txt.T                           # (B, B), row i = image i against all texts
print("similarity diagonal:", (img * txt).sum(-1).numpy().round(2))

# CLIP / InfoNCE: cross-entropy over each row and each column, target = diagonal
target = torch.arange(B)
loss_i2t = F.cross_entropy(logits, target)
loss_t2i = F.cross_entropy(logits.T, target)
print(f"InfoNCE: {(loss_i2t + loss_t2i).item() / 2:.4f}")

# SigLIP: independent sigmoid per pair. +1 on the diagonal, -1 elsewhere. Learnable scale t and bias b.
t, b = torch.tensor(10.0), torch.tensor(-10.0)
z = t * img @ txt.T + b
labels = 2 * torch.eye(B) - 1
loss_sig = -F.logsigmoid(labels * z).sum() / B
print(f"sigmoid loss: {loss_sig.item():.4f}   ({B} positives, {B*B - B} negatives)")

# Zero-shot classification is the same matrix with class prompts as the texts.
prompts = F.normalize(torch.randn(4, D), dim=-1)            # 4 class prompt embeddings
probs = (logit_scale * img @ prompts.T).softmax(-1)
print("zero-shot probs shape:", tuple(probs.shape), " row sums:", probs.sum(-1).numpy().round(3))
`}</Code>
      <Code lang="text" file="output">{String.raw`
similarity diagonal: [0.22 0.5  0.19 0.47 0.53 0.35]
InfoNCE: 0.2345
sigmoid loss: 6.2436   (6 positives, 30 negatives)
zero-shot probs shape: (6, 4)  row sums: [1. 1. 1. 1. 1. 1.]
`}</Code>
      <p>
        <Term id="zero-shot-classification">Zero-shot</Term> classification is the same similarity matrix with your class names as the "captions": embed <em>"a photo of a cereal box"</em> and <em>"a photo of a bottle"</em>, then pick the highest-scoring prompt.
        The same embeddings power text-to-image and image-to-image retrieval, and the CLIP-style vision tower is the eye of many vision-language models (module <Link to="/course/09-vision-language-models">09</Link>)
        and of open-vocabulary detectors (lesson <Link to="/course/05-2-measuring-and-counting#open-vocabulary-detection">05.2</Link>).
      </p>
      <Code lang="python" file="zero_shot.py">{String.raw`
# needs: pip install open_clip_torch pillow  (downloads weights on first run, about 600 MB for ViT-B-32 laion2b)
import torch
import open_clip
from PIL import Image

model, _, preprocess = open_clip.create_model_and_transforms("ViT-B-32", pretrained="laion2b_s34b_b79k")
tokenizer = open_clip.get_tokenizer("ViT-B-32")
model.eval()

labels = ["a photo of a cereal box", "a photo of a bottle", "a photo of an empty shelf"]
image = preprocess(Image.open("shelf_crop.jpg").convert("RGB")).unsqueeze(0)
text = tokenizer(labels)

with torch.no_grad():
    f_img = model.encode_image(image)
    f_txt = model.encode_text(text)
    f_img = f_img / f_img.norm(dim=-1, keepdim=True)
    f_txt = f_txt / f_txt.norm(dim=-1, keepdim=True)
    probs = (100.0 * f_img @ f_txt.T).softmax(dim=-1)   # CLIP: softmax over the prompts

for lab, p in zip(labels, probs[0].tolist()):
    print(f"{p:.2f}  {lab}")

# SigLIP through transformers (sigmoid, not softmax, so scores are independent):
# needs: pip install transformers
#   from transformers import AutoModel, AutoProcessor
#   m = AutoModel.from_pretrained("google/siglip-base-patch16-224"); proc = AutoProcessor.from_pretrained("google/siglip-base-patch16-224")
#   inp = proc(text=labels, images=Image.open("shelf_crop.jpg"), padding="max_length", return_tensors="pt")
#   print(torch.sigmoid(m(**inp).logits_per_image))
`}</Code>
      <Note kind="warn" label="Where these models are weak">
        <p>
          Contrastive models know that "a shelf with bottles" matches a picture, but they are poor at counting ("three bottles" versus "five bottles"), spatial relations ("left of"), and fine-grained attributes (the flavor on a label).
          Results shift with prompt wording, so test two or three templates on a labeled set. And they inherit the biases of web-scale captions. Treat the score as a similarity, not a calibrated probability.
        </p>
      </Note>
      <InTheWild title="CLIP embeddings behind a dataset search engine">
        <p>
          Roboflow Universe, a public collection of computer vision datasets, runs its search on CLIP embeddings. According to Roboflow's write-up with Elastic (January 2025), it stores more than 100 million CLIP embeddings in Elasticsearch, so a text query like "forklift in a warehouse" retrieves images by meaning, with no tags needed. The query goes through the CLIP text encoder, each image went once through the image encoder, and retrieval is nearest-neighbor search in the shared space.
        </p>
      </InTheWild>

      <H3>Choosing and adapting a backbone</H3>
      <p>
        Choose from the problem. Name the task (classify, detect, segment, retrieve), the amount of labeled data, the latency budget and the hardware, and the license you can ship under. Then start from a strong pretrained model, not from scratch.
      </p>
      <Table label="Backbone chooser">
        <thead>
          <tr>
            <th>Backbone</th>
            <th>Strengths</th>
            <th>Data it needs</th>
            <th>Dense tasks</th>
            <th>Edge</th>
            <th>Typical use in this course</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>ResNet</td>
            <td>Simple, robust, exports everywhere</td>
            <td>Small with pretrained weights</td>
            <td>Good with FPN</td>
            <td>Very good</td>
            <td>Baseline classifier, detector backbone (shelf, falls)</td>
          </tr>
          <tr>
            <td>ConvNeXt</td>
            <td>CNN accuracy at ViT-era recipes</td>
            <td>Small to medium</td>
            <td>Very good</td>
            <td>Good</td>
            <td>Detector and segmentation backbone</td>
          </tr>
          <tr>
            <td>ViT (supervised)</td>
            <td>Scales, global context</td>
            <td>Medium to large, or pretrained</td>
            <td>Needs adapters or a pyramid</td>
            <td>Heavy at high resolution</td>
            <td>Classifier on cropped products</td>
          </tr>
          <tr>
            <td>Swin</td>
            <td>Hierarchical, windowed cost</td>
            <td>Medium</td>
            <td>Very good</td>
            <td>Moderate</td>
            <td>Segmentation and detection</td>
          </tr>
          <tr>
            <td>DINOv2 / DINOv3</td>
            <td>Frozen features, dense and retrieval</td>
            <td>Few labels (<Term id="linear-probe">linear probe</Term>)</td>
            <td>Excellent</td>
            <td>Small variants only</td>
            <td>SKU retrieval, food segments, matching</td>
          </tr>
          <tr>
            <td>CLIP / SigLIP</td>
            <td>Text-aligned, zero-shot</td>
            <td>None to few</td>
            <td>Weaker (SigLIP 2 better)</td>
            <td>Small variants only</td>
            <td>Open-vocabulary labels, VLM towers</td>
          </tr>
        </tbody>
      </Table>
      <p>
        Adapt in rungs and climb only when the rung below stops improving on a validation set that looks like deployment. Rung 1: frozen features plus a linear head (minutes, no risk of destroying the features).
        Rung 2: unfreeze the last stage or block. Rung 3: fine-tune everything, with a smaller learning rate for the backbone than for the new head (a factor of 10 is a good start)
        and layer-wise learning-rate decay so early layers move least. Rung 4: parameter-efficient methods such as <Term id="lora">LoRA</Term>, which freeze the weight <M>{String.raw`W`}</M> and learn a low-rank update <M>{String.raw`W + BA`}</M>
        with rank 8 instead of 768, or small adapter layers. They train few parameters, store a tiny file per task, and avoid forgetting.
      </p>
      <Code lang="python" file="adapt.py">{String.raw`
import torch
import torch.nn as nn
import torchvision

torch.manual_seed(0)
# weights=None keeps this offline. In a real project: weights=torchvision.models.ResNet50_Weights.IMAGENET1K_V2
model = torchvision.models.resnet50(weights=None)
model.fc = nn.Linear(model.fc.in_features, 12)   # new head for 12 product classes

def count(params):
    return sum(p.numel() for p in params)

# Rung 1: frozen backbone, train the head only (a linear probe).
for p in model.parameters():
    p.requires_grad = False
for p in model.fc.parameters():
    p.requires_grad = True
print(f"rung 1 trainable: {count(p for p in model.parameters() if p.requires_grad):,}")

# Rung 2: unfreeze the last stage too.
for p in model.layer4.parameters():
    p.requires_grad = True
print(f"rung 2 trainable: {count(p for p in model.parameters() if p.requires_grad):,}")

# Rung 3: everything trains, with layer-wise learning rates (small for early layers, large for the head).
for p in model.parameters():
    p.requires_grad = True
stages = [nn.ModuleList([model.conv1, model.bn1]), model.layer1, model.layer2, model.layer3, model.layer4, model.fc]
base_lr, decay = 1e-3, 0.5
groups = [{"params": s.parameters(), "lr": base_lr * decay ** (len(stages) - 1 - i)} for i, s in enumerate(stages)]
opt = torch.optim.AdamW(groups, weight_decay=0.05)
for i, g in enumerate(opt.param_groups):
    print(f"group {i}: lr {g['lr']:.2e}")
print(f"rung 3 trainable: {count(p for p in model.parameters() if p.requires_grad):,}")

# Rung 4 (sketch): LoRA freezes W and learns a low-rank update, W + B @ A, with rank r << d.
class LoRALinear(nn.Module):
    def __init__(self, base: nn.Linear, r=8, alpha=16):
        super().__init__()
        self.base, self.scale = base, alpha / r
        self.A = nn.Parameter(torch.randn(r, base.in_features) * 0.01)
        self.B = nn.Parameter(torch.zeros(base.out_features, r))   # zero init: starts equal to the base model
        for p in base.parameters():
            p.requires_grad = False
    def forward(self, x):
        return self.base(x) + self.scale * (x @ self.A.T @ self.B.T)

lin = nn.Linear(768, 768)
lora = LoRALinear(lin, r=8)
print("LoRA trainable:", count(p for p in lora.parameters() if p.requires_grad), "of", count(lora.parameters()), "(full layer: 590,592)")
x = torch.randn(4, 768)
print("starts identical to base:", torch.allclose(lora(x), lin(x)))
`}</Code>
      <Code lang="text" file="output">{String.raw`
rung 1 trainable: 24,588
rung 2 trainable: 14,989,324
group 0: lr 3.13e-05
group 1: lr 6.25e-05
group 2: lr 1.25e-04
group 3: lr 2.50e-04
group 4: lr 5.00e-04
group 5: lr 1.00e-03
rung 3 trainable: 23,532,620
LoRA trainable: 12288 of 602880 (full layer: 590,592)
starts identical to base: True
`}</Code>
      <GoesWrong
        title="Inference preprocessing differs from training"
        symptom={<>No error, and sensible-looking logits, but accuracy is clearly below the validation number you measured. A blue pixel, RGB (20, 60, 200), that should normalize to <code>[-1.78, -0.99, 1.68]</code> becomes <code>[1.31, -0.99, -1.46]</code> if BGR goes in as RGB, and <code>[85, 266, 887]</code> if you forget to divide by 255.</>}
        cause={<>The backbone learned on one exact recipe: RGB order, scale 0 to 1, a given mean and std, and a given resize. <code>cv2.imread</code> gives BGR, <code>cv2.resize</code> with <code>INTER_LINEAR</code> samples only 2 x 2 neighbours when it shrinks, while torchvision's <code>Resize</code> on a PIL image averages over the source footprint. On a noisy texture shrunk from 1000 to 224 px, <code>INTER_LINEAR</code> and <code>INTER_AREA</code> differ by 68 gray levels on average, so fine texture reaches the network very differently.</>}
        fix={<>Take the transform from the weights you load (<code>weights.transforms()</code> in torchvision, or the model card) and use it unchanged, in training and in the deployed service. Convert BGR to RGB once, at the camera boundary. Keep one golden image with a stored expected logit vector and run it in CI against the deployed pipeline.</>}
      />
      <GoesWrong
        title="Fine-tuning with BatchNorm in train mode on tiny batches"
        symptom={<>The loss is noisy, validation accuracy swings from epoch to epoch, and the model is worse in <code>eval()</code> than the training loss promised. With a batch of 2 images the normalized value of a channel is exactly +1 for one image and -1 for the other, whatever they contain.</>}
        cause={<>In train mode BatchNorm normalizes with the statistics of the current batch and updates its running averages from them. A few images give poor estimates, so the layer forgets the pretrained statistics, and the running averages used at inference no longer match what the weights saw.</>}
        fix={<>Use batches of at least a few tens of images per device, or sync statistics across GPUs. With small batches, keep the BatchNorm layers in <code>eval()</code> after calling <code>model.train()</code> (or swap in <code>torchvision.ops.FrozenBatchNorm2d</code>, as detection libraries do), or switch to a GroupNorm model.</>}
      />
      <p>
        Three more choices matter as much as the model. <strong>Resolution</strong>: train at the size you deploy, and check the smallest object you must find against the <Link to="/course/04-1-convolutional-networks#receptive-fields-and-feature-pyramids">receptive field and stride</Link>.
        <strong>Augmentation</strong>: match the deployment variation (lighting, blur, camera angle) and avoid augmentations that change the label (a vertical flip of text).
        <strong><Term id="class-imbalance">Class imbalance</Term></strong>: sample or weight classes so rare products are seen, and report per-class metrics.
        Most of all, evaluate on data that looks like where the model will run. A model validated on clean catalog photos can fail on shelf photos taken at an angle under store lighting.
      </p>
      <p>
        Defaults for the case studies: DINOv2 or SigLIP embeddings with a nearest-neighbor index for SKU retrieval in the <Link to="/deep/shelf/03-sku-recognition">shelf counter</Link>;
        a ResNet or ConvNeXt backbone (lesson <Link to="/course/04-1-convolutional-networks#resnet-and-the-modern-cnn">04.1</Link>) with an FPN inside the detector for dense shelf detection (<Link to="/deep/shelf/02-dense-detection">dense detection</Link>);
        and a pose backbone for people in the <Link to="/deep/fall/02-pose-and-tracking">fall detector</Link>.
      </p>

      <TryIt>
        <li>In the patchify figure set the image side to 448 and the patch to 16, then to 32. Compare the attention entries. What does a larger patch cost you in detail?</li>
        <li>In <code>clip_losses.py</code> change <code>logit_scale</code> from <code>1 / 0.07</code> to <code>1.0</code> and rerun. Before you do, predict what happens to the zero-shot probabilities (how peaked will each row be?) and why CLIP learns this scale instead of fixing it.</li>
      </TryIt>

      <FurtherReading
        items={[
          { title: 'torchvision: models and pre-trained weights', href: 'https://pytorch.org/vision/stable/models.html', why: 'Each weights entry lists the exact preprocessing it was trained with, and how to get it.' },
          { title: 'CS231n: transfer learning', href: 'https://cs231n.github.io/transfer-learning/', why: 'Short rules of thumb for when to freeze, fine-tune and set learning rates.' },
        ]}
      />
      <Checks>
        <Check q="A ViT with 16 px patches runs on 224 px input. You move to 448 px. How many tokens and how much attention cost do you get, and what are two ways to keep it affordable?">
          <p>
            At 224 px: 14 x 14 = 196 tokens (197 with CLS). At 448 px: 28 x 28 = 784 tokens (785 with CLS), 4x more. Attention scores per head and layer: 785<sup>2</sup> = 616,225 against 197<sup>2</sup> = 38,809, a factor of 15.9, roughly 16x. The MLP and projections grow only 4x, so total FLOPs rise by 4x to 16x depending on the depth balance; the attention memory is what hurts first.
          </p>
          <p>
            Two remedies: windowed attention as in Swin (cost linear in N), or larger patches and token merging or pruning (patch 32 at 448 px brings you back to 196 tokens, at the price of fine detail). Tiling the image (lesson <Link to="/course/05-2-measuring-and-counting#small-and-dense-objects">05.2</Link>) or fused attention kernels (which cut memory, not FLOPs) also help.
          </p>
        </Check>
        <Check q="You have 500 labeled images of retail products. Compare frozen DINOv2 features plus a linear head against fine-tuning a ResNet, and say which you try first and why.">
          <p>
            Try the frozen DINOv2 probe first. It needs one forward pass per image, a logistic regression that trains in seconds on CPU, and no hyperparameter search. With 500 images, fine-tuning a whole ResNet risks overfitting and needs augmentation, learning-rate tuning and a GPU. DINOv2 features are strong for fine-grained object similarity and also give you retrieval for free.
          </p>
          <p>
            Move to fine-tuning (partially, with a small backbone learning rate) only if the probe plateaus below your target on a validation set that matches deployment, for example because the domain is far from web photos. Also keep a ResNet in mind when the latency budget on the edge device rules out a ViT.
          </p>
        </Check>
        <Check q="You zero-shot classify shelf crops with CLIP using the prompts 'a photo of a cereal box' and 'a photo of a bottle', then softmax over the two scores. An empty-shelf crop still gets 0.93 for 'cereal box'. Why, and what would you change?">
          <p>
            A softmax over prompts forces the probabilities to sum to 1, so the best of the listed prompts always wins, even when none applies. The score only says "cereal box beats bottle", not "this is a cereal box". The empty shelf was simply not among the options.
          </p>
          <p>
            Add a prompt for the missing case ("a photo of an empty shelf"), or look at the raw cosine similarity and reject crops below a threshold tuned on a labeled set, or use a sigmoid-style (SigLIP) score that judges each prompt on its own. In all cases, treat the number as a similarity, not a calibrated probability.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
