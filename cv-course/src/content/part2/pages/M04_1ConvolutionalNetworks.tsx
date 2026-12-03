import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoDeeper, GoesWrong, H3, M, Math, Note, ReadingPaper, Refresher, Term, TryIt, Walk } from '../../../components'
import { FpnFigure, ResidualFigure } from '../widgets/M04Figures'
import { ReceptiveFieldWidget } from '../widgets/M04ReceptiveField'
import '../widgets/m45.css'

export default function M04_1ConvolutionalNetworks() {
  return (
    <div className="m04">
      <Refresher>
        <p>
          This lesson builds on the hand-made filters of <Link to="/course/02-1-filters-and-edges#images-as-arrays-and-convolution">lesson 02.1</Link> (a kernel slid over an image) and on the <Link to="/course/02-1-filters-and-edges#gradients-and-edges">edge filters</Link> that a first CNN layer learns to imitate. It also uses the <Link to="/course/00-the-map#conventions-coordinates-tensors-and-units">tensor layout</Link> <code>(N, C, H, W)</code> and the RGB, 0 to 1, mean and std preprocessing from module 00.
        </p>
      </Refresher>
      <p>
        How does a network learn its own filters, how much of the image does each unit see, and why did one small trick (the skip connection) let networks go from 20 layers to hundreds? This lesson covers the convolutional half of the story. The <Link to="/course/04-2-transformers-and-pretraining">next lesson</Link> covers transformers, self-supervised pretraining and how to choose a backbone.
      </p>
      <H3>From hand-made filters to learned ones</H3>
      <p>
        In <Link to="/course/02-1-filters-and-edges">lesson 02.1</Link> you built filters by hand: a Gaussian to blur, a Sobel kernel to find edges, a Gabor to find texture at one orientation.
        A convolutional layer is the same operation with one change: the kernel values are parameters, and training chooses them. For one output channel <M>{String.raw`c'`}</M> the layer computes
      </p>
      <Math>{String.raw`y_{c'}(u, v) = b_{c'} + \sum_{c=1}^{C_{in}} \sum_{i,j} W_{c',c}(i, j)\, x_c(u + i,\; v + j)`}</Math>
      <p>
        followed by a nonlinearity such as ReLU. (Deep learning libraries compute this cross-correlation and call it convolution. With learned weights the flip does not matter.)
        In PyTorch the weights of <code>nn.Conv2d(C_in, C_out, k)</code> have shape <code>(C_out, C_in, k, k)</code> and the data has shape <code>(N, C, H, W)</code>: batch, channels, rows, columns.
      </p>
      <p>
        Weight sharing is the reason this works. The same <M>{String.raw`k \times k`}</M> kernel slides over every position, so the layer is translation equivariant (shift the input, the output shifts by the same amount)
        and the parameter count does not depend on image size. Take a 224 x 224 RGB image and a first layer that makes 64 maps at 112 x 112. A fully connected layer would need
        150,528 x 802,816, about 1.2 x 10<sup>11</sup> weights. The 7 x 7 convolution that ResNet uses needs 3 x 64 x 49 + 64 = 9,472.
      </p>
      <p>
        Stacked layers compose. Early layers respond to edges, color blobs and small textures. Middle layers combine them into corners, grids, fur, wheels. Late layers respond to parts and whole objects.
        Pooling and strided convolutions halve the resolution as you go up, which buys two things: each unit sees a larger part of the image (the next section quantifies this), and small shifts in the input
        change the output less, an approximate invariance. Classification wants that invariance. Localization wants the opposite, which is why detection and segmentation keep high-resolution features
        around (lessons <Link to="/course/05-1-how-detectors-work">05.1</Link> and <Link to="/course/06-1-segmentation-models">06.1</Link>).
      </p>
      <p>
        Training fits on one page. You pick a loss (cross-entropy for classification), an optimizer (SGD with momentum, or AdamW), and a schedule (a short warmup, then cosine decay).
        <Term id="batch-normalization">Batch normalization</Term> keeps activations well scaled so you can use large learning rates. Weight decay and <Term id="data-augmentation">data augmentation</Term> (random crops, flips, color jitter) regularize.
        The snippet below builds a three-layer CNN, prints the shape after each layer, and trains it for 60 steps on a synthetic task: is the bright bar horizontal or vertical?
      </p>
      <Code lang="python" file="tiny_cnn.py">{String.raw`
import torch
import torch.nn as nn

torch.manual_seed(0)

net = nn.Sequential(
    nn.Conv2d(3, 16, kernel_size=3, stride=1, padding=1),   # (N,16,64,64)
    nn.BatchNorm2d(16),
    nn.ReLU(),
    nn.Conv2d(16, 32, kernel_size=3, stride=2, padding=1),  # (N,32,32,32)
    nn.BatchNorm2d(32),
    nn.ReLU(),
    nn.Conv2d(32, 64, kernel_size=3, stride=2, padding=1),  # (N,64,16,16)
    nn.BatchNorm2d(64),
    nn.ReLU(),
    nn.AdaptiveAvgPool2d(1),                                # (N,64,1,1)
    nn.Flatten(),                                           # (N,64)
    nn.Linear(64, 2),                                       # (N,2)
)

x = torch.randn(8, 3, 64, 64)  # NCHW: batch, channels, height, width
for layer in net:
    x = layer(x)
    if isinstance(layer, (nn.Conv2d, nn.AdaptiveAvgPool2d, nn.Linear)):
        print(f"{layer.__class__.__name__:<18} -> {tuple(x.shape)}")

n_params = sum(p.numel() for p in net.parameters())
print("parameters:", n_params)
conv1 = net[0]
print("conv1 weight shape (out, in, kH, kW):", tuple(conv1.weight.shape))

# Task: is the bright bar horizontal or vertical? (class 0 = horizontal, 1 = vertical)
def make_batch(n):
    imgs = torch.zeros(n, 3, 64, 64)
    labels = torch.randint(0, 2, (n,))
    for i in range(n):
        v0, u0 = (int(x) for x in torch.randint(4, 36, (2,)))
        if labels[i] == 0:
            imgs[i, :, v0:v0 + 3, u0:u0 + 24] = 1.0     # 3 x 24 horizontal bar
        else:
            imgs[i, :, v0:v0 + 24, u0:u0 + 3] = 1.0     # 24 x 3 vertical bar
    return imgs + 0.2 * torch.randn_like(imgs), labels

opt = torch.optim.AdamW(net.parameters(), lr=3e-3, weight_decay=1e-2)
loss_fn = nn.CrossEntropyLoss()
net.train()
for step in range(60):
    xb, yb = make_batch(32)
    loss = loss_fn(net(xb), yb)
    opt.zero_grad()
    loss.backward()
    opt.step()
    if step % 20 == 0 or step == 59:
        print(f"step {step:2d}  loss {loss.item():.3f}")

net.eval()
with torch.no_grad():
    xb, yb = make_batch(256)
    acc = (net(xb).argmax(1) == yb).float().mean().item()
print(f"held-out accuracy: {acc:.2f}")
`}</Code>
      <Code lang="text" file="output">{String.raw`
Conv2d             -> (8, 16, 64, 64)
Conv2d             -> (8, 32, 32, 32)
Conv2d             -> (8, 64, 16, 16)
AdaptiveAvgPool2d  -> (8, 64, 1, 1)
Linear             -> (8, 2)
parameters: 23938
conv1 weight shape (out, in, kH, kW): (16, 3, 3, 3)
step  0  loss 0.714
step 20  loss 0.286
step 40  loss 0.102
step 59  loss 0.053
held-out accuracy: 1.00
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>
          Each <code>Conv2d</code> with <code>stride=2, padding=1</code> halves height and width: 64 to 32 to 16. Channels grow 3 to 16 to 32 to 64, so the tensor holds about the same number of values at each stage while its meaning gets more abstract.
        </Walk.Step>
        <Walk.Step>
          <code>AdaptiveAvgPool2d(1)</code> averages each channel over all positions, so the classifier sees 64 numbers whatever the input size. This is also why a fully convolutional net accepts any image size.
        </Walk.Step>
        <Walk.Step>
          The conv weight has shape <code>(16, 3, 3, 3)</code>: 16 filters, each looking at 3 input channels through a 3 x 3 window. That is 16 x 27 + 16 = 448 parameters, the same whether the image is 64 px or 4,000 px wide.
        </Walk.Step>
        <Walk.Step>
          <code>make_batch</code> draws a 3 x 24 bar, horizontal or vertical, at a random position, and adds noise. The net must respond to orientation wherever the bar is. Filters in layer 1 become edge detectors of a given orientation and the global pooling then asks "was there one anywhere", which is exactly equivariance followed by invariance.
        </Walk.Step>
      </Walk>
      <Note kind="key" label="Why this beat hand-built features">
        <p>
          SIFT and HOG fix the features first and train a classifier second. A CNN optimizes both together against the task loss, so the filters bend to whatever distinguishes the classes in your data,
          including cues no one thought to design (a cereal box's color pairing, the texture of a dairy lid). The cost is that you now need labeled data or a good pretrained model, which this lesson and the next one are about.
        </p>
      </Note>

      <GoDeeper to="/course/04a-symmetry-and-equivariance#equivariance-and-invariance">The advanced page explains equivariance and invariance, why convolution is translation-equivariant, and when building in rotation equivariance pays off.</GoDeeper>

      <H3>Receptive fields and feature pyramids</H3>
      <p>
        The <Term id="receptive-field">receptive field</Term> of a unit is the patch of the input image it can depend on. Two numbers per layer track it: the receptive field size <M>{String.raw`r`}</M> (in input pixels) and the jump <M>{String.raw`j`}</M>,
        the distance in input pixels between two neighbouring units of that layer. Start at the input with <M>{String.raw`r_0 = 1`}</M>, <M>{String.raw`j_0 = 1`}</M>. A layer with kernel <M>{String.raw`k`}</M>, <Term id="stride">stride</Term> <M>{String.raw`s`}</M> and dilation <M>{String.raw`d`}</M> gives
      </p>
      <Math label="(1)">{String.raw`r_l = r_{l-1} + (k_l - 1)\, d_l\, j_{l-1}, \qquad j_l = j_{l-1}\, s_l`}</Math>
      <p>
        The kernel adds <M>{String.raw`(k-1)d`}</M> steps, and each step is <M>{String.raw`j_{l-1}`}</M> input pixels long because the layer below is already subsampled. Take three 3 x 3 convs with strides 1, 2, 1.
        Layer 1: <M>{String.raw`r = 1 + 2 \cdot 1 = 3`}</M>, <M>{String.raw`j = 1`}</M>. Layer 2: <M>{String.raw`r = 3 + 2 \cdot 1 = 5`}</M>, <M>{String.raw`j = 2`}</M>. Layer 3: <M>{String.raw`r = 5 + 2 \cdot 2 = 9`}</M>, <M>{String.raw`j = 2`}</M>.
        The stride in layer 2 is what makes layer 3 count double. Put dilation 2 on layer 3 and the last step is <M>{String.raw`2 \cdot 2 \cdot 2 = 8`}</M>, so <M>{String.raw`r = 13`}</M> with no extra weights.
      </p>
      <p>
        The widget below runs this recursion on a strip of 65 input cells. Pick a preset, change kernel, stride and dilation per layer, move the output unit and press Play to add layers one at a time.
        Watch the table: <M>{String.raw`r`}</M> grows slowly while <M>{String.raw`j = 1`}</M> and fast once strides appear.
      </p>
      <ReceptiveFieldWidget />
      <p>
        The theoretical receptive field is an upper bound. The pixels in the middle of it reach the unit through many more paths than the pixels at the edge, so the <em>effective</em> receptive field is Gaussian-shaped
        and noticeably smaller than <M>{String.raw`r`}</M> (Luo et al. measured this for deep nets). It grows with depth and shrinks the claim "this unit sees 200 px" to something closer to "this unit mostly looks at the central 80 px".
        You can check <M>{String.raw`r`}</M> yourself with autograd, as the snippet shows.
      </p>
      <Code lang="python" file="rf.py">{String.raw`
def receptive_field(layers):
    """layers: list of (k, s, d). Returns (r, j) after each layer."""
    r, j = 1, 1
    out = []
    for k, s, d in layers:
        r = r + (k - 1) * d * j   # grow by the dilated kernel, in input pixels
        j = j * s                 # distance between neighbouring units, in input pixels
        out.append((r, j))
    return out

stack = [(3, 1, 1), (3, 2, 1), (3, 1, 1)]
print("3x3 s1, 3x3 s2, 3x3 s1       :", receptive_field(stack))
stack_d = [(3, 1, 1), (3, 2, 1), (3, 1, 2)]
print("same, last conv dilation 2   :", receptive_field(stack_d))
resnet_stem = [(7, 2, 1), (3, 2, 1)]  # conv1 7x7/2 then maxpool 3x3/2
print("ResNet stem (7x7/2, pool 3/2):", receptive_field(resnet_stem))

# Check against autograd: which input pixels influence the center output?
import torch, torch.nn as nn
torch.manual_seed(0)
net = nn.Sequential(
    nn.Conv2d(1, 1, 3, 1, 1, bias=False),
    nn.Conv2d(1, 1, 3, 2, 1, bias=False),
    nn.Conv2d(1, 1, 3, 1, 1, bias=False),
)
for m in net:
    nn.init.constant_(m.weight, 1.0)
x = torch.ones(1, 1, 33, 33, requires_grad=True)
y = net(x)
c = y.shape[-1] // 2
y[0, 0, c, c].backward()
nz = (x.grad[0, 0] != 0).nonzero()
side = nz[:, 1].max() - nz[:, 1].min() + 1
print("output size:", tuple(y.shape), " measured receptive field:", int(side.item()))
`}</Code>
      <Code lang="text" file="output">{String.raw`
3x3 s1, 3x3 s2, 3x3 s1       : [(3, 1), (5, 2), (9, 2)]
same, last conv dilation 2   : [(3, 1), (5, 2), (13, 2)]
ResNet stem (7x7/2, pool 3/2): [(7, 2), (11, 4)]
output size: (1, 1, 17, 17)  measured receptive field: 9
`}</Code>
      <Note kind="key" label="Why it matters downstream">
        <p>
          A unit can only recognize things that fit inside its receptive field. ResNet-50's last stage has a receptive field above 400 px, so a 32 px product on a shelf is a tiny part of what it sees.
          Pick a stride-4 feature map for objects of 16 to 32 px, stride 8 for 32 to 64, stride 32 for the big ones. Resolution costs compute: halving the stride quadruples the positions.
          So small objects need high-resolution features (lesson <Link to="/course/05-2-measuring-and-counting#small-and-dense-objects">05.2</Link>) and large objects need large receptive fields.
        </p>
      </Note>
      <p>
        A <Term id="feature-pyramid">feature pyramid</Term> makes both available at once. The <Term id="backbone">backbone</Term> is a bottom-up pyramid: stages <M>{String.raw`C_2`}</M> to <M>{String.raw`C_5`}</M> at strides 4, 8, 16 and 32. Its problem is that the high-resolution maps are semantically weak
        (they are shallow) and the strong maps are coarse. A feature pyramid network (FPN) adds a top-down path: upsample the deepest map by 2, add a 1 x 1-projected copy of the next-shallower stage (the lateral connection),
        smooth with a 3 x 3 conv, and repeat. The result <M>{String.raw`P_2`}</M> to <M>{String.raw`P_5`}</M> has the same channel count at every level and strong semantics at every stride. Detection heads attach to those levels in
        lesson <Link to="/course/05-1-how-detectors-work">05.1</Link>, and segmentation decoders reuse them in lesson <Link to="/course/06-1-segmentation-models">06.1</Link>.
      </p>
      <FpnFigure />

      <H3>ResNet and the modern CNN</H3>
      <p>
        By 2015 people had noticed something odd: a 56-layer plain network trained <em>worse</em> than a 20-layer one, even on the training set. That is not overfitting. It is the degradation problem:
        extra layers should be able to copy their input and do no harm, but stacked nonlinear layers find the identity function hard to learn and gradients through many of them shrink.
        ResNet's answer is to make the identity the default. A <Term id="residual-connection">residual block</Term> computes
      </p>
      <Math label="(2)">{String.raw`y = x + F(x), \qquad \frac{\partial L}{\partial x} = \frac{\partial L}{\partial y}\left(I + \frac{\partial F}{\partial x}\right)`}</Math>
      <p>
        The block only learns the correction <M>{String.raw`F`}</M>. If the best thing to do is nothing, the weights of <M>{String.raw`F`}</M> go to zero. In the backward pass the identity term hands the gradient to <M>{String.raw`x`}</M> unchanged,
        so its scale does not drift exponentially however many blocks you stack. The figure shows both paths, and the code builds the block, a 1 x 1 / 3 x 3 / 1 x 1 bottleneck and a quick gradient experiment.
      </p>
      <ResidualFigure />
      <Code lang="python" file="resnet_block.py">{String.raw`
import torch
import torch.nn as nn
import torchvision

class BasicBlock(nn.Module):
    """ResNet-18/34 block: two 3x3 convs plus a shortcut. y = ReLU(x + F(x))."""
    def __init__(self, c_in, c_out, stride=1, residual=True):
        super().__init__()
        self.f = nn.Sequential(
            nn.Conv2d(c_in, c_out, 3, stride, 1, bias=False), nn.BatchNorm2d(c_out), nn.ReLU(inplace=True),
            nn.Conv2d(c_out, c_out, 3, 1, 1, bias=False), nn.BatchNorm2d(c_out),
        )
        # identity when the shape is unchanged, otherwise a 1x1 conv to match it
        self.shortcut = nn.Identity() if (stride == 1 and c_in == c_out) else nn.Sequential(
            nn.Conv2d(c_in, c_out, 1, stride, bias=False), nn.BatchNorm2d(c_out))
        self.residual = residual
        self.act = nn.ReLU(inplace=False)

    def forward(self, x):
        out = self.f(x)
        if self.residual:
            out = out + self.shortcut(x)      # y = x + F(x)
        return self.act(out)

class Bottleneck(nn.Module):
    """ResNet-50 block: 1x1 reduce, 3x3, 1x1 expand (x4)."""
    def __init__(self, c_in, c_mid, stride=1):
        super().__init__()
        c_out = 4 * c_mid
        self.f = nn.Sequential(
            nn.Conv2d(c_in, c_mid, 1, bias=False), nn.BatchNorm2d(c_mid), nn.ReLU(inplace=True),
            nn.Conv2d(c_mid, c_mid, 3, stride, 1, bias=False), nn.BatchNorm2d(c_mid), nn.ReLU(inplace=True),
            nn.Conv2d(c_mid, c_out, 1, bias=False), nn.BatchNorm2d(c_out),
        )
        self.shortcut = nn.Identity() if (stride == 1 and c_in == c_out) else nn.Sequential(
            nn.Conv2d(c_in, c_out, 1, stride, bias=False), nn.BatchNorm2d(c_out))
        self.act = nn.ReLU(inplace=True)

    def forward(self, x):
        return self.act(self.shortcut(x) + self.f(x))

count = lambda m: sum(p.numel() for p in m.parameters())
torch.manual_seed(0)

x = torch.randn(2, 64, 56, 56)
same = BasicBlock(64, 64)
down = BasicBlock(64, 128, stride=2)
print("same-shape block:", tuple(same(x).shape), " params:", count(same))
print("downsampling block:", tuple(down(x).shape), " params:", count(down))

# 3x3x256x256 x2 versus a bottleneck on 256 channels with a 64-channel middle
basic256, bott256 = BasicBlock(256, 256), Bottleneck(256, 64)
print(f"256-ch basic block: {count(basic256):,} params; bottleneck 256-64-256: {count(bott256):,} params")

# Gradient flow: how big is the gradient at the input of block 1 compared with block 40?
def grad_ratio(n, residual):
    blocks = nn.ModuleList(BasicBlock(16, 16, residual=residual) for _ in range(n))
    z = torch.randn(8, 16, 16, 16)
    acts = []
    for b in blocks:
        z = z.requires_grad_() if not z.requires_grad else z
        z.retain_grad()
        acts.append(z)
        z = b(z)
    z.pow(2).mean().backward()
    g = [a.grad.norm().item() for a in acts]
    return g[0] / g[-1]

print(f"|grad at block 1| / |grad at block 40|, plain   : {grad_ratio(40, False):.2e}")
print(f"|grad at block 1| / |grad at block 40|, residual: {grad_ratio(40, True):.2e}")

# Our block has the same parameter count as torchvision's.
tv = torchvision.models.resnet18(weights=None).layer1[0]
print("torchvision BasicBlock(64) params:", count(tv), " ours:", count(same))
`}</Code>
      <Code lang="text" file="output">{String.raw`
same-shape block: (2, 64, 56, 56)  params: 73984
downsampling block: (2, 128, 28, 28)  params: 230144
256-ch basic block: 1,180,672 params; bottleneck 256-64-256: 70,400 params
|grad at block 1| / |grad at block 40|, plain   : 3.55e+05
|grad at block 1| / |grad at block 40|, residual: 3.15e+01
torchvision BasicBlock(64) params: 73984  ours: 73984
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>
          <code>BasicBlock</code> is ResNet-18 and 34's block. When the stride or the channel count changes, the shortcut becomes a 1 x 1 convolution so that <code>x</code> and <code>F(x)</code> have the same shape and can be added.
        </Walk.Step>
        <Walk.Step>
          The bottleneck squeezes to a quarter of the channels with a 1 x 1 conv, does the 3 x 3 there, and expands back. For 256 channels this costs about 70 thousand weights instead of 1.2 million for two 3 x 3 convs at 256, which is how ResNet-50 stays deep without exploding in size.
        </Walk.Step>
        <Walk.Step>
          The gradient test stacks 40 blocks with and without the skip and compares the gradient norm at block 1 with the one at block 40. With default initialization the plain stack's gradient drifts by a factor of a few times 10<sup>5</sup> across the stack, and the residual stack's by about 30. (Plain nets can explode as well as vanish; either way the signal is unusable.) We also compare our block to torchvision's <code>resnet18</code> layer1: identical parameter count.
        </Walk.Step>
      </Walk>
      <p>
        ResNet is still the default baseline: every framework ships it, it exports cleanly to ONNX, TensorRT and Core ML, and a ResNet-50 trained with a modern recipe is hard to beat in accuracy per engineering hour.
        ConvNeXt shows how far a pure CNN goes when you copy the ViT era's habits: a 7 x 7 depthwise kernel, LayerNorm instead of BatchNorm, an inverted bottleneck (expand 4x in the middle), fewer activations, and the same long AdamW training recipe.
      </p>
      <p>
        For phones and edge boxes, the trick is the depthwise separable convolution used by MobileNet-style networks: a 3 x 3 conv per channel followed by a 1 x 1 conv that mixes channels.
        For 128 channels in and out, a dense 3 x 3 conv has 128 x 128 x 9 = 147,456 weights. Depthwise (128 x 9 = 1,152) plus pointwise (128 x 128 = 16,384) is 17,536, about 8.4 times fewer multiply-adds,
        for a small drop in accuracy. The trade is real: fewer FLOPs do not always mean lower latency, because depthwise layers are memory-bound on many accelerators. Measure on the target device (module <Link to="/course/11-shipping-vision">11</Link>).
      </p>
      <Note kind="warn" label="Always start from pretrained weights">
        <p>
          ImageNet-pretrained weights are one line away (<code>torchvision.models.resnet50(weights=...)</code>, or <code>timm.create_model(name, pretrained=True)</code> for hundreds of architectures).
          With a few thousand images, a pretrained backbone beats the same network trained from scratch by a wide margin and converges in a fraction of the time. Training from scratch is justified when your images are far from natural photos (microscopy, radar) and you have a lot of them.
        </p>
      </Note>

      <ReadingPaper
        paper="Deep Residual Learning for Image Recognition (He, Zhang, Ren and Sun, CVPR 2016)"
        href="https://arxiv.org/abs/1512.03385"
        read={[
          <Fragment key="r1">Section 3.1 and 3.2: the residual idea and its one equation, y = F(x) + x (Eq. 1), then the projection shortcut when shapes differ (Eq. 2). Figure 2 is the block.</Fragment>,
          <Fragment key="r2">Section 4.1: Figure 4 (training curves of plain and residual 18 and 34 layer nets) and Table 2. This is the degradation problem and its fix, in one picture.</Fragment>,
          <Fragment key="r3">Figure 3 and Table 1 for the architectures. Find the stem (7 x 7 conv, stride 2) and the four stages that the receptive field section counted.</Fragment>,
        ]}
        skip={[
          <Fragment key="s1">Section 4.2 (the 1202-layer CIFAR-10 experiment) and Section 4.3 (detection and COCO) until you need them.</Fragment>,
          <Fragment key="s2">The appendices on detection baselines, improvements and localization: they are Faster R-CNN engineering, which lesson 05.1 covers.</Fragment>,
        ]}
        notation={[
          [<M key="a">x</M>, <M key="a2">x</M>, 'the block input, passed straight through the shortcut'],
          [<M key="b">{String.raw`\mathcal{F}(\mathbf{x}, \{W_i\})`}</M>, <M key="b2">{String.raw`F(x)`}</M>, 'the residual: the stacked conv, BatchNorm and ReLU layers inside the block'],
          [<M key="c">{String.raw`\mathcal{H}(\mathbf{x})`}</M>, <M key="c2">y</M>, 'the mapping the block is meant to fit, which the paper rewrites as F(x) + x'],
          [<M key="d">{String.raw`W_s`}</M>, '1 x 1 conv on the shortcut', 'projection that matches channels or stride when the shapes differ'],
          [<M key="e">y</M>, <M key="e2">y</M>, 'the block output, before the final ReLU'],
        ]}
        keyFigure={
          <p>
            Figure 4. Compare the left panel (plain nets) with the right panel (ResNets). In the plain panel the 34-layer net has higher error than the 18-layer net during training too, so this is not overfitting. In the ResNet panel the order flips and the deeper net wins.
          </p>
        }
        claims={[
          ['Plain networks get worse with depth, even on the training set.', 'Figure 1 (CIFAR-10, 20 against 56 layers) and Table 2 (ImageNet plain nets, 10-crop top-1 error: 27.94 percent at 18 layers, 28.54 percent at 34).'],
          ['Residual nets stay cheap as they get deeper.', 'Table 1 and Figure 3: ResNet-152 costs 11.3 billion FLOPs, less than VGG-19 at 19.6 billion.'],
          ['Depth then pays off on ImageNet.', 'Table 4: ResNet-152 single model, 4.49 percent top-5 validation error. Table 5: an ensemble reaches 3.57 percent top-5 test error, first place in ILSVRC 2015 classification.'],
        ]}
      />

      <GoesWrong
        title="Feature-pyramid shapes break on odd input sizes"
        symptom={<>The network runs on your 640 x 640 training images, then crashes on a 200 x 200 crop with a shape error at the top-down merge: <code>The size of tensor a (13) must match the size of tensor b (14)</code>. Or it does not crash, and you silently resize or pad inside a custom layer and the lateral features sit one pixel off the upsampled ones.</>}
        cause={<>Each stride-2 convolution with kernel 3 and padding 1 turns a side of <code>n</code> into <code>floor((n - 1) / 2) + 1</code>. A side of 200 goes 100, 50, 25, 13, 7 down the stages, but upsampling the 7 by 2 gives 14, not 13. Only sides divisible by 32 survive the round trip, and the deepest stage has stride 32.</>}
        fix={<>Pad or resize the input to a multiple of the largest stride (32 for a ResNet FPN, more for deeper pyramids) before the backbone, and crop the output back afterwards. Detection libraries do this for you in their batching code. If you write your own top-down path, upsample to the lateral map's size (<code>F.interpolate(x, size=lateral.shape[-2:])</code>) instead of a fixed factor of 2.</>}
      />

      <Note kind="key" label="In practice">
        <ul>
          <li>Reach for a pretrained ResNet or ConvNeXt first. It is the baseline every other choice must beat, and it exports cleanly to ONNX, TensorRT and Core ML.</li>
          <li>Compute the receptive field and stride of the feature map you attach a head to, and compare them with the smallest and largest object you must find. The theoretical field is an upper bound; the effective one is smaller.</li>
          <li>For dense tasks, use an FPN or another pyramid so that every stride has strong semantics, and keep the input side a multiple of the largest stride.</li>
          <li>On edge hardware, count latency on the device, not FLOPs. Depthwise separable layers cut multiply-adds by about 8x but can be memory-bound.</li>
          <li>With small batches, check what BatchNorm is doing before you blame the architecture (the next lesson shows the failure).</li>
        </ul>
      </Note>

      <TryIt>
        <li>In the receptive field widget choose "3x3, all stride 1" and press Play. The field grows by 2 per layer. Now choose "3x3, dilation 1 2 4 8 1" and compare the field after 5 layers (it is 33 against 11).</li>
        <li>Set layers 1 to 3 to strides 1, 2, 1 and kernel 3. Confirm the table gives 9, then set layer 3 to dilation 2 and confirm 13, as in the first check question.</li>
        <li>In <code>resnet_block.py</code> change 40 blocks to 10 and 100. How does the plain stack's gradient ratio change, and does the residual stack's ratio stay modest?</li>
      </TryIt>

      <FurtherReading
        items={[
          { title: 'Computing Receptive Fields of Convolutional Neural Networks (Araujo, Norris and Sim, Distill 2019)', href: 'https://distill.pub/2019/computing-receptive-fields/', why: 'The recursion used above, with interactive diagrams and the effect of padding.' },
        ]}
      />
      <Checks>
        <Check q="Three 3×3 convs with stride 1, 2, 1 in sequence: what is the receptive field of an output unit on the input? How does adding dilation 2 to the last change it?">
          <p>
            Use <M>{String.raw`r_l = r_{l-1} + (k-1)\, d\, j_{l-1}`}</M> and <M>{String.raw`j_l = j_{l-1}\, s`}</M>. Layer 1: <M>{String.raw`r = 1 + 2 = 3`}</M>, <M>{String.raw`j = 1`}</M>. Layer 2 (stride 2): <M>{String.raw`r = 3 + 2 \cdot 1 = 5`}</M>, <M>{String.raw`j = 2`}</M>.
            Layer 3: <M>{String.raw`r = 5 + 2 \cdot 2 = 9`}</M>, <M>{String.raw`j = 2`}</M>. So an output unit sees 9 x 9 input pixels.
          </p>
          <p>
            With dilation 2 on layer 3 the kernel spans 5 taps instead of 3, adding <M>{String.raw`(3-1) \cdot 2 \cdot 2 = 8`}</M> instead of 4, so <M>{String.raw`r = 13`}</M>. The number of weights is unchanged, but the taps are spaced two units apart, so the unit samples the input more sparsely (gridding artifacts).
          </p>
        </Check>
        <Check q="Why does a residual block help very deep networks train, in terms of the gradient?">
          <p>
            For <M>{String.raw`y = x + F(x)`}</M> the Jacobian is <M>{String.raw`I + \partial F/\partial x`}</M>. The identity term carries the gradient from the output to the input unchanged, so across <M>{String.raw`n`}</M> blocks the product always contains a clean path of ones and cannot collapse to zero. A plain stack multiplies <M>{String.raw`n`}</M> Jacobians whose typical gain is not exactly 1, so the product grows or decays exponentially (in the experiment above, by a few times 10<sup>5</sup> over 40 blocks). The block also makes "do nothing" easy to learn: set the weights of <M>{String.raw`F`}</M> to zero.
          </p>
        </Check>
        <Check q="A stage maps 64 channels to 128 with a dense 3×3 conv. A colleague proposes a depthwise separable replacement to save compute on a phone. How many weights does each use, and why might the phone still not get 8x faster?">
          <p>
            Dense: 64 x 128 x 9 = 73,728 weights. Depthwise 3 x 3 (64 x 9 = 576) plus a 1 x 1 pointwise conv (64 x 128 = 8,192) is 8,768, about 8.4x fewer weights and multiply-adds.
          </p>
          <p>
            Speed depends on more than FLOPs. A depthwise layer does little arithmetic per byte it reads, so on many accelerators it is limited by memory bandwidth, not compute, and it adds one more layer to launch. The honest answer is to benchmark both on the target device, then decide.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
