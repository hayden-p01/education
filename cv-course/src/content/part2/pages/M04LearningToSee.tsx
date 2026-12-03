import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoDeeper, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term, TryIt, Walk } from '../../../components'
import { ContrastiveFigure, FpnFigure, ResidualFigure } from '../widgets/M04Figures'
import { PatchifyFigure } from '../widgets/M04Patchify'
import { ReceptiveFieldWidget } from '../widgets/M04ReceptiveField'
import '../widgets/m45.css'

export default function M04LearningToSee() {
  return (
    <div className="m04">
      <Refresher>
        <p>
          This page builds on the hand-made filters of <Link to="/course/02-classical-vision#images-as-arrays-and-convolution">module 02</Link> (a kernel slid over an image) and on the <Link to="/course/02-classical-vision#gradients-and-edges">edge filters</Link> that a first CNN layer learns to imitate. It also uses the <Link to="/course/00-the-map#conventions-coordinates-tensors-and-units">tensor layout</Link> <code>(N, C, H, W)</code> and the RGB, 0 to 1, mean and std preprocessing from module 00.
        </p>
      </Refresher>
      <H3>From hand-made filters to learned ones</H3>
      <p>
        In <Link to="/course/02-classical-vision">module 02</Link> you built filters by hand: a Gaussian to blur, a Sobel kernel to find edges, a Gabor to find texture at one orientation.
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
        around (module <Link to="/course/05-detection-counting">05</Link> and <Link to="/course/06-segmentation">06</Link>).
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
          including cues no one thought to design (a cereal box's color pairing, the texture of a dairy lid). The cost is that you now need labeled data or a good pretrained model, which the rest of this page is about.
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
          So small objects need high-resolution features (module <Link to="/course/05-detection-counting">05</Link>) and large objects need large receptive fields.
        </p>
      </Note>
      <p>
        A <Term id="feature-pyramid">feature pyramid</Term> makes both available at once. The <Term id="backbone">backbone</Term> is a bottom-up pyramid: stages <M>{String.raw`C_2`}</M> to <M>{String.raw`C_5`}</M> at strides 4, 8, 16 and 32. Its problem is that the high-resolution maps are semantically weak
        (they are shallow) and the strong maps are coarse. A feature pyramid network (FPN) adds a top-down path: upsample the deepest map by 2, add a 1 x 1-projected copy of the next-shallower stage (the lateral connection),
        smooth with a 3 x 3 conv, and repeat. The result <M>{String.raw`P_2`}</M> to <M>{String.raw`P_5`}</M> has the same channel count at every level and strong semantics at every stride. Detection heads attach to those levels in
        module <Link to="/course/05-detection-counting">05</Link>, and segmentation decoders reuse them in module <Link to="/course/06-segmentation">06</Link>.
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
          <Fragment key="s2">The appendices on detection baselines, improvements and localization: they are Faster R-CNN engineering, which module 05 covers.</Fragment>,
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
        For dense tasks, hierarchical designs keep a pyramid: Swin builds one from windowed attention with patch merging, and ConvNeXt does it with convolutions. Both plug straight into the FPN above.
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
        and of open-vocabulary detectors (module <Link to="/course/05-detection-counting">05</Link>).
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
        Three more choices matter as much as the model. <strong>Resolution</strong>: train at the size you deploy, and check the smallest object you must find against the receptive field and stride.
        <strong>Augmentation</strong>: match the deployment variation (lighting, blur, camera angle) and avoid augmentations that change the label (a vertical flip of text).
        <strong><Term id="class-imbalance">Class imbalance</Term></strong>: sample or weight classes so rare products are seen, and report per-class metrics.
        Most of all, evaluate on data that looks like where the model will run. A model validated on clean catalog photos can fail on shelf photos taken at an angle under store lighting.
      </p>
      <p>
        Defaults for the case studies: DINOv2 or SigLIP embeddings with a nearest-neighbor index for SKU retrieval in the <Link to="/deep/shelf/03-sku-recognition">shelf counter</Link>;
        a ResNet or ConvNeXt backbone with an FPN inside the detector for dense shelf detection (<Link to="/deep/shelf/02-dense-detection">dense detection</Link>);
        and a pose backbone for people in the <Link to="/deep/fall/02-pose-and-tracking">fall detector</Link>.
      </p>

      <TryIt>
        <li>In the receptive field widget choose "3x3, all stride 1" and press Play. The field grows by 2 per layer. Now choose "3x3, dilation 1 2 4 8 1" and compare the field after 5 layers (it is 33 against 11).</li>
        <li>Set layers 1 to 3 to strides 1, 2, 1 and kernel 3. Confirm the table gives 9, then set layer 3 to dilation 2 and confirm 13, as in the first check question.</li>
        <li>In the patchify figure set the image side to 448 and the patch to 16, then to 32. Compare the attention entries. What does a larger patch cost you in detail?</li>
        <li>In <code>resnet_block.py</code> change 40 blocks to 10 and 100. How does the plain stack's gradient ratio change, and does the residual stack's ratio stay modest?</li>
      </TryIt>

      <FurtherReading
        items={[
          { title: 'Computing Receptive Fields of Convolutional Neural Networks (Araujo, Norris and Sim, Distill 2019)', href: 'https://distill.pub/2019/computing-receptive-fields/', why: 'The recursion used above, with interactive diagrams and the effect of padding.' },
          { title: 'torchvision: models and pre-trained weights', href: 'https://pytorch.org/vision/stable/models.html', why: 'Each weights entry lists the exact preprocessing it was trained with, and how to get it.' },
          { title: 'CS231n: transfer learning', href: 'https://cs231n.github.io/transfer-learning/', why: 'Short rules of thumb for when to freeze, fine-tune and set learning rates.' },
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
        <Check q="A ViT with 16 px patches runs on 224 px input. You move to 448 px. How many tokens and how much attention cost do you get, and what are two ways to keep it affordable?">
          <p>
            At 224 px: 14 x 14 = 196 tokens (197 with CLS). At 448 px: 28 x 28 = 784 tokens (785 with CLS), 4x more. Attention scores per head and layer: 785<sup>2</sup> = 616,225 against 197<sup>2</sup> = 38,809, a factor of 15.9, roughly 16x. The MLP and projections grow only 4x, so total FLOPs rise by 4x to 16x depending on the depth balance; the attention memory is what hurts first.
          </p>
          <p>
            Two remedies: windowed attention as in Swin (cost linear in N), or larger patches and token merging or pruning (patch 32 at 448 px brings you back to 196 tokens, at the price of fine detail). Tiling the image (module <Link to="/course/05-detection-counting">05</Link>) or fused attention kernels (which cut memory, not FLOPs) also help.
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
        <Check q="Why does a residual block help very deep networks train, in terms of the gradient?">
          <p>
            For <M>{String.raw`y = x + F(x)`}</M> the Jacobian is <M>{String.raw`I + \partial F/\partial x`}</M>. The identity term carries the gradient from the output to the input unchanged, so across <M>{String.raw`n`}</M> blocks the product always contains a clean path of ones and cannot collapse to zero. A plain stack multiplies <M>{String.raw`n`}</M> Jacobians whose typical gain is not exactly 1, so the product grows or decays exponentially (in the experiment above, by a few times 10<sup>5</sup> over 40 blocks). The block also makes "do nothing" easy to learn: set the weights of <M>{String.raw`F`}</M> to zero.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
