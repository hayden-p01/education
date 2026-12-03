import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term, TryIt, Walk } from '../../../components'
import { EquivarianceChecker } from '../widgets/a04a/EquivarianceChecker'
import { CommutingFig, FeatureTypesFig, GroupFig, RotationAxisFig } from '../widgets/a04a/Figs'
import { SteerablePlayground } from '../widgets/a04a/SteerablePlayground'
import { SymmetryPicker } from '../widgets/a04a/SymmetryPicker'
import '../styles/a04a.css'

export default function A04aSymmetryAndEquivariance() {
  return (
    <div className="a04a">
      <Refresher>
        <p>
          Module 04 showed that a convolutional layer slides one learned kernel over every position (<Link to="/course/04-1-convolutional-networks#from-hand-made-filters-to-learned-ones">from hand-made filters to learned ones</Link>), and module 02 separated correlation from convolution (<Link to="/course/02-1-filters-and-edges#correlation-versus-convolution">correlation versus convolution</Link>). Lesson <Link to="/course/02a-1-fourier-and-aliasing#sampling-and-aliasing">02A</Link> explained why strided layers sample without a low-pass, which matters in the first section here. Optional, not required.
        </p>
      </Refresher>
      <p>
        A plate of food photographed from above has no up: the same pasta appears rotated by any angle, depending on how the phone was held. A shelf photo does have an up, because cans stand on shelves. And a person who falls turns from vertical to horizontal, which is the very thing a fall detector must see. Three kinds of picture, three different answers to the same question: <b>which changes of the input should change the output, and which should not?</b> This lesson gives names to the answers, shows that a CNN already respects one symmetry exactly (shifting), and asks when it pays to build in more, such as rotation, instead of leaving the network to learn it from augmented data.
      </p>

      <H3>Equivariance and invariance</H3>
      <p>
        Pick a transformation <M>T</M> of the input, for instance shifting the image 5 pixels to the right. A layer <M>{String.raw`\Phi`}</M> is <Term id="sym-equivariance">equivariant</Term> to <M>T</M> if transforming the input and then applying the layer gives the same result as applying the layer and then transforming the output. It is <Term id="sym-invariance">invariant</Term> if the output does not change at all.
      </p>
      <Math label="(1)">{String.raw`\text{equivariant: } \Phi(T x) = T' \Phi(x) \qquad\qquad \text{invariant: } \Phi(T x) = \Phi(x)`}</Math>
      <p>
        <M>{String.raw`T'`}</M> is the matching transformation in the output space. For a feature map that is the same shift. For a layer that changes the number of channels it may be a different action, as the next sections show.
      </p>
      <CommutingFig />
      <p>
        Which one you want depends on the task. A segmentation mask or a detection box should be equivariant to shifts: move the cat in the image and its mask moves with it. A class label should be invariant: a cat is a cat wherever it sits. A typical network is equivariant in its early layers and becomes invariant at the end, where a global pooling throws the position away. Counting shelf items is an invariant task in position (the total does not change when everything shifts) but needs equivariant features to find each item.
      </p>
      <h4>Convolution is translation-equivariant</h4>
      <p>
        <b>Result.</b> Convolution commutes with shifts, and nothing else that is linear and shift-commuting exists. <b>Intuition.</b> A convolutional layer applies the same kernel at every position, so it cannot know where it is. Move the input and the same responses appear, moved. This is why a CNN does not need a separate weight for every position, and why one parameter set works across the whole image.
      </p>
      <h4>Derivation: shifting the input shifts the output</h4>
      <p>
        Let <M>{String.raw`(T_s f)(x) = f(x - s)`}</M> shift a signal by <M>s</M>, and <M>{String.raw`(f * h)(x) = \sum_y f(y)\, h(x - y)`}</M>. Whether the kernel is flipped (convolution) or not (correlation, as in deep learning libraries) does not change the argument.
      </p>
      <Walk>
        <Walk.Step>
          Write the convolution of the shifted input:
          <Math>{String.raw`((T_s f) * h)(x) = \sum_y f(y - s)\, h(x - y)`}</Math>
        </Walk.Step>
        <Walk.Step>
          Change the summation variable to <M>{String.raw`y' = y - s`}</M>. As <M>y</M> runs over every position so does <M>{String.raw`y'`}</M>, and <M>{String.raw`x - y = x - s - y'`}</M>:
          <Math>{String.raw`= \sum_{y'} f(y')\, h\big((x - s) - y'\big) = (f * h)(x - s) = \big(T_s (f * h)\big)(x)`}</Math>
          So <M>{String.raw`(T_s f) * h = T_s (f * h)`}</M>. That is equation (1) with <M>{String.raw`T' = T`}</M>.
        </Walk.Step>
        <Walk.Step>
          The converse is why sharing weights is not a choice. Let <M>W</M> be any linear map that commutes with every shift. Write an input as a sum of single-pixel spikes, <M>{String.raw`f = \sum_y f(y)\, T_y \delta_0`}</M>. Then
          <Math>{String.raw`W f = \sum_y f(y)\, W T_y \delta_0 = \sum_y f(y)\, T_y (W\delta_0) = f * h, \qquad h := W\delta_0`}</Math>
          Every shift-equivariant linear layer is a convolution, with the kernel equal to the layer's response to one spike.
        </Walk.Step>
      </Walk>
      <p>
        This is the same fact that appeared in <Link to="/course/02a-1-fourier-and-aliasing#the-convolution-theorem">02A</Link> in disguise: Fourier modes are the eigenvectors of every shift-invariant operator. Here we phrase it for any transformation, so that we can ask the same question about rotations.
      </p>
      <h4>What breaks it in practice</h4>
      <p>
        The proof assumed an infinite signal and a stride of one. Real layers break both. Padding adds a border that does not move with the content, so equivariance holds away from the edges. Stride is worse. A stride-2 layer only computes outputs at every second position, so shifting the input by 1 pixel gives an output that no shift of the original output can match. A shift by 2 pixels is fine. This is the sampling problem of <Link to="/course/02a-1-fourier-and-aliasing#sampling-and-aliasing">02A</Link>: a strided layer is a sampler with no prior low-pass.
      </p>
      <Code lang="python" file="a04a_shift_equivariance.py">{String.raw`
import torch
import torch.nn as nn
import torch.nn.functional as F

torch.manual_seed(0)
x = torch.randn(1, 1, 32, 32)                                  # (N, C, H, W)
w = torch.randn(4, 1, 3, 3)                                    # (C_out, C_in, k, k)

def conv(x, stride=1):
    # circular padding makes a shift exact; zero padding would only break it at the borders
    return F.conv2d(F.pad(x, (1, 1, 1, 1), mode="circular"), w, stride=stride)

def shift(t, s):                                               # move content s pixels to the right
    return torch.roll(t, shifts=s, dims=-1)

for stride in (1, 2):
    for s in (2, 3):
        a = conv(shift(x, s), stride)                          # layer(T(x))
        b = conv(x, stride)                                    # layer(x)
        # T acts on the output grid: s pixels in the input is s / stride pixels in the output
        if s % stride == 0:
            err = (a - shift(b, s // stride)).abs().max().item()
            print(f"stride {stride}, shift {s}: out {tuple(a.shape)}  max |layer(T x) - T layer(x)| = {err:.1e}")
        else:
            best = min((a - shift(b, k)).abs().max().item() for k in range(16))
            print(f"stride {stride}, shift {s}: out {tuple(a.shape)}  no output shift matches, best error = {best:.2f}")

# Global average pooling after a stride-1 conv is shift-invariant.
g = lambda t: conv(t).mean(dim=(-1, -2))
print("pooled output changes by", (g(shift(x, 5)) - g(x)).abs().max().item())

# prints:
# stride 1, shift 2: out (1, 4, 32, 32)  max |layer(T x) - T layer(x)| = 0.0e+00
# stride 1, shift 3: out (1, 4, 32, 32)  max |layer(T x) - T layer(x)| = 1.9e-06
# stride 2, shift 2: out (1, 4, 16, 16)  max |layer(T x) - T layer(x)| = 0.0e+00
# stride 2, shift 3: out (1, 4, 16, 16)  no output shift matches, best error = 14.34
# pooled output changes by 2.2351741790771484e-08
`}</Code>
      <p>
        With stride 1 any shift works (the 1.9e-06 is float rounding). With stride 2 a shift by 2 maps to a shift by 1 on the half-size grid and matches exactly, but a shift by 3 matches no output shift: the best error is 14.34, on outputs of order 1. The pooled output, a mean over all positions after a stride-1 convolution, changes by 2e-08: invariance by pooling. Max and average pools with stride inherit the stride problem, which is the point of the BlurPool paper in 02A.
      </p>
      <GoesWrong
        title="A shift test that only tries even shifts"
        symptom={<>The network looks shift-equivariant in your unit test but its predictions flicker when the camera moves one pixel.</>}
        cause={<>The test shifted by 2 or 4 pixels, which are multiples of the network's total stride, where a strided CNN is exactly equivariant. A shift of 1 or 3 pixels lands between the sampling positions.</>}
        fix={<>Test odd shifts too, on the full network, and compare the final logits. If they move, add an anti-aliasing blur before the strides or use augmentation with random shifts and crops.</>}
      />
      <h4>Built in or learned</h4>
      <p>
        There are two ways to make a network respect a symmetry. You can <em>build it in</em>: design the layers so the property holds exactly, as convolution does for shifts. Or you can <em>learn it</em>: show the network rotated and flipped copies (data augmentation, module 04) and hope it approximates the property. Building in costs design effort and sometimes compute, but the property then holds on every input, including ones the data never showed, and the network does not spend capacity relearning the same filter at every orientation. Augmentation is easy and works with any model, but it only gives approximate equivariance, it needs the augmented data to cover the cases, and the network has to store the extra variety in its weights.
      </p>
      <p>
        Shifts are in the lucky position that everyone builds them in. The rest of this lesson is about the others, and the answer depends on whether the symmetry is a true property of your data. A food plate photographed from above looks like another valid photo when you rotate it, so the label (carbonara) does not change, and rotation equivariance fits. A shelf photo rotated by 90 degrees looks like no real shelf photo, so you gain nothing from it. And for a fall detector rotation invariance would be a bug: a person turned by 90 degrees is a person lying down, so the label should change. The widget in the last section lets you try all three.
      </p>

      <H3>Groups and representations: the minimum vocabulary</H3>
      <p>
        Two words from algebra give you precision for the rest. You do not need group theory, only these definitions.
      </p>
      <p>
        A <Term id="sym-group">group</Term> is a set of transformations that you can compose (do one after another) and undo, where doing nothing is one of them. The shifts of an image form a group. So do the four turns by 0, 90, 180 and 270 degrees, called <Term id="sym-c4">C4</Term>. Add the left-right mirror and you get eight transformations, D4 (the symmetries of a square). All rotations by any angle form another group, and so do all rotations plus mirrors.
      </p>
      <GroupFig />
      <Note kind="key" label="Quick refresher: a rotation as a matrix">
        <p>
          A turn by angle <M>{String.raw`\alpha`}</M> acts on a 2D point as <M>{String.raw`R_\alpha = \begin{bmatrix} \cos\alpha & -\sin\alpha \\ \sin\alpha & \cos\alpha \end{bmatrix}`}</M>. For <M>{String.raw`\alpha = 90^\circ`}</M> this is <M>{String.raw`\begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}`}</M>: the point <M>{String.raw`(1, 0)`}</M> goes to <M>{String.raw`(0, 1)`}</M>. Applying it twice gives <M>{String.raw`-I`}</M>, which is a 180 degree turn. With image axes (<M>y</M> pointing down) the same matrix turns clockwise on screen.
        </p>
      </Note>
      <p>
        A <Term id="sym-group-action">group action</Term> says how each element moves an image: the turned image is <M>{String.raw`(g \cdot x)(p) = x(g^{-1} p)`}</M>, where you look up each new pixel in the old picture at the point that maps to it. The inverse appears so that composing two actions matches composing the transformations.
      </p>
      <p>
        The second word is about features. When the input turns, what happens to a feature computed from it? It depends on what the feature <em>is</em>, and the answer is the feature's <Term id="sym-representation">representation</Term> (its type): the rule for how it changes under each group element.
      </p>
      <FeatureTypesFig />
      <p>
        A scalar, such as a blob score or a brightness, only moves to its new position: its rule is "multiply by 1". A vector, such as an image gradient or a flow vector, moves and also turns: its rule is "multiply by the rotation matrix". An orientation field made of four channels, one per direction in C4, moves, and the active channel changes to the next: its rule is a cyclic shift of the four channel values, the matrix <M>{String.raw`\begin{bmatrix} 0&0&0&1 \\ 1&0&0&0 \\ 0&1&0&0 \\ 0&0&1&0 \end{bmatrix}`}</M> acting on the channel vector.
      </p>
      <p>
        <b>Result.</b> An equivariant layer maps features of one type to features of another type, and the type is part of the layer's specification: you must declare the type of every feature map. <b>Intuition.</b> A layer cannot be told "be rotation equivariant" in the abstract, only "this input behaves like a scalar and this output must behave like four orientation channels". That is also why libraries for equivariant networks ask you to name the type of every tensor.
      </p>

      <H3>Group convolutions</H3>
      <p>
        Here is the recipe for C4. An ordinary convolution looks for one pattern at every position. To look for a pattern at <em>every orientation</em> too, correlate the input with each of the four turned copies of the kernel. The four results are stacked, so the output gains a new axis of length 4: the rotation axis. This first layer is the <Term id="sym-lifting-layer">lifting layer</Term>, because it lifts a plain image to a feature map with an orientation axis. Writing <M>{String.raw`\psi_r`}</M> for the kernel turned by <M>{String.raw`r \cdot 90^\circ`}</M>:
      </p>
      <Math label="(2)">{String.raw`y_r(u, v) = (x \star \psi_r)(u, v), \qquad r = 0, 1, 2, 3`}</Math>
      <p>
        <b>Result.</b> Turn the input by 90 degrees. Then every orientation map turns by 90 degrees <em>and</em> the stack shifts by one slot along the rotation axis (Cohen and Welling, 2016). <b>Intuition.</b> The kernel that used to match the pattern at 0 degrees now has to be turned 90 degrees to match it, so the response moves to the next channel. The network remembers which turn of the kernel fired.
      </p>
      <RotationAxisFig />
      <p>
        In the figure the bottom maps for channel <M>r</M> are the turned top maps from channel <M>{String.raw`r-1`}</M>. A plain convolution would give four unrelated maps; the lifting layer gives a structured stack whose behaviour under rotation you can write down. The checker below makes the same comparison numerically. Choose a transform (a circular shift, or a quarter turn) and a layer, and look at the difference between <M>{String.raw`\text{layer}(Tx)`}</M> and <M>{String.raw`T\,\text{layer}(x)`}</M>.
      </p>
      <EquivarianceChecker />
      <TryIt label="Things to try">
        <li>Plain convolution with a shift: the difference is 0, equivariant. Change the transform to rotate: the difference is large. A plain convolution with an asymmetric kernel is not rotation-equivariant.</li>
        <li>Lifting convolution with rotate by 90: the verdict is equivariant, and the note says the rotation also shifts the orientation channels. Look at the difference panels: they are all dark.</li>
        <li>Lifting plus max over orientations: the single output map is equivariant to rotation <em>without</em> a channel shift, because the max over the axis removes it. Global max at the bottom is the same before and after: invariant.</li>
      </TryIt>
      <Code lang="python" file="a04a_c4_lifting.py">{String.raw`
import torch
import torch.nn.functional as F

torch.manual_seed(0)
x = torch.randn(1, 1, 16, 16)                                  # (N, C, H, W)
k = torch.randn(1, 1, 3, 3)
# Lifting layer: the same kernel rotated by 0, 90, 180, 270 degrees -> 4 orientation channels.
bank = torch.cat([torch.rot90(k, r, dims=(-2, -1)) for r in range(4)])   # (4, 1, 3, 3)

def lift(x):
    return F.conv2d(F.pad(x, (1, 1, 1, 1), mode="circular"), bank)        # (N, 4, H, W)

def rot(t, q=1):
    return torch.rot90(t, q, dims=(-2, -1))

y = lift(x)
y_rot = lift(rot(x))                                           # layer(T x)
print("shapes", tuple(x.shape), "->", tuple(y.shape))
# T(layer(x)): rotate every map AND shift the orientation axis by one place.
pred = torch.roll(rot(y), shifts=1, dims=1)
print("rotate input by 90: |layer(T x) - (rotate maps, roll channels)| =", (y_rot - pred).abs().max().item())
print("without rolling the channels:", (y_rot - rot(y)).abs().max().item())
# Pool over orientations, then over space: invariant to 90 degree rotation.
inv = lambda t: lift(t).amax(dim=1).amax(dim=(-1, -2))
print("invariant feature before/after rotation:", inv(x).item(), inv(rot(x)).item())

# prints:
# shapes (1, 1, 16, 16) -> (1, 4, 16, 16)
# rotate input by 90: |layer(T x) - (rotate maps, roll channels)| = 1.430511474609375e-06
# without rolling the channels: 6.383842468261719
# invariant feature before/after rotation: 6.943707466125488 6.943706512451172
`}</Code>
      <p>
        The comparison is exact up to float rounding (1.4e-06) only when the stack is rolled by one channel; without the roll the error is 6.4. The invariant feature, a max over orientations then over positions, is the same before and after the turn (6.9437 against 6.9437). Shapes: <code>(1, 1, 16, 16)</code> in, <code>(1, 4, 16, 16)</code> out.
      </p>
      <h4>Deeper layers and the cost</h4>
      <p>
        After the lifting layer the feature maps live on both positions and orientations, and the next layer must respect both. Its filters also have an orientation axis, they are turned <em>and</em> their orientation channels are cyclically shifted, then summed over positions and orientations. This is the group correlation of the original paper, and the structure repeats up the network. Nonlinearities such as ReLU applied per entry, and pooling over positions, keep equivariance, so they can be used as usual.
      </p>
      <p>
        The price is bookkeeping. Count for one layer with <M>C</M> input and <M>C</M> output channels, kernel <M>{String.raw`k \times k`}</M> and C4. Every channel becomes 4 orientation maps, so activations are 4 times larger. A filter connects <M>{String.raw`4C`}</M> input maps to <M>{String.raw`4C`}</M> output maps but is shared across the four turns, so parameters are 4 times larger. Each of <M>{String.raw`4C`}</M> output maps at each position sums over <M>{String.raw`4C`}</M> input maps times <M>k^2</M>, which is 16 times the multiply-adds of the plain layer. The usual fix is to make the layers narrower. At width <M>{String.raw`C/2`}</M> the parameter count matches the plain network, activations are twice as large and compute is four times. This is the budget to expect for C4, and it is also why published results often compare at equal parameter count.
      </p>
      <p>
        Pooling over the orientation axis at the end gives an invariant output, and stopping earlier keeps the orientation. A segmentation network wants to keep it, since the mask must turn with the picture. A classifier can pool all the way.
      </p>
      <ReadingPaper
        paper="Group Equivariant Convolutional Networks (Cohen and Welling, 2016)"
        href="https://arxiv.org/abs/1602.07576"
        read={[
          <><b>Section 1</b> (Introduction) and <b>Section 2</b> (Structured and Equivariant Representations): the motivation, in plain words, with the equivariance equation as Eq. 1.</>,
          <><b>Section 4.2</b> (the group p4) and <b>Figure 1</b>: the feature map on p4 and what happens when you rotate it. This is the stack of this lesson.</>,
          <><b>Section 6.1</b> (G-equivariant correlation): Eq. 10 is the lifting layer, Eq. 11 the layers above it.</>,
          <><b>Section 8</b> (Experiments), Tables 1 and 2: the numbers.</>,
        ]}
        skip={[
          <>Section 3 (Related Work) on a first pass.</>,
          <>Section 4.4 (functions on groups) and Section 5 (equivariance properties of CNNs) can wait: they define the notation formally.</>,
          <>Section 7 (efficient implementation) and Appendices A to C: the implementation by transforming filters, derivations and gradients.</>,
        ]}
        notation={[
          [<M key="a">{String.raw`\mathbb{Z}^2`}</M>, 'pixel grid', 'integer positions, also the group of shifts'],
          [<M key="b">{String.raw`p4`}</M>, 'C4 plus shifts', 'shifts combined with 90 degree turns'],
          [<M key="c">{String.raw`p4m`}</M>, 'D4 plus shifts', 'p4 plus mirror images, 8 turns and mirrors'],
          [<M key="d">{String.raw`L_g f`}</M>, <M key="d2">{String.raw`g \cdot x`}</M>, 'the transformed signal'],
          [<M key="e">{String.raw`[f \star \psi](g)`}</M>, <M key="e2">{String.raw`y_r(u, v)`}</M>, 'correlation over the group: one value per group element g = (r, u, v)'],
        ]}
        keyFigure={<>Figure 1: a p4 feature map and its rotation by r. Look at the four squares. After the turn, each square is rotated and its place in the cycle has moved, which is equation (1) with the cyclic shift as <M>{String.raw`T'`}</M>.</>}
        claims={[
          ['Group convolution reduces error on rotated digits.', 'Rotated MNIST test error: planar CNN 5.03 percent, P4CNN 2.28 percent (Table 1).'],
          ['The gain holds on natural images at equal parameter count.', 'CIFAR-10, ResNet44: 9.45 percent for the plain network against 6.46 percent for the p4m version, with 2.64M against 2.62M parameters (Table 2).'],
          ['Adding mirrors on top of turns helps further, with fewer parameters.', 'CIFAR-10, All-CNN: plain 9.44 percent with 1.37M parameters, p4 8.84 percent with 1.37M, p4m 7.59 percent with 1.22M (Table 2).'],
        ]}
      />

      <H3>Steerable filters</H3>
      <p>
        C4 handles four directions. What about a filter at 37 degrees? Try the trick from classical vision first. An oriented edge filter at any angle is a fixed mix of just two filters. Take a Gaussian <M>{String.raw`G(x, y)`}</M> and its two derivatives <M>{String.raw`G_x = \partial G/\partial x`}</M> and <M>{String.raw`G_y = \partial G/\partial y`}</M>. The derivative along a direction <M>{String.raw`\alpha`}</M> is the dot product of the gradient with the direction vector <M>{String.raw`(\cos\alpha, \sin\alpha)`}</M>:
      </p>
      <Math label="(3)">{String.raw`G_\alpha = \cos\alpha\, G_x + \sin\alpha\, G_y`}</Math>
      <p>
        <b>Result.</b> The response of an image to the edge filter at <em>any</em> angle is a weighted sum of two responses, <M>{String.raw`\cos\alpha\,(I \star G_x) + \sin\alpha\,(I \star G_y)`}</M>, so two convolutions give every orientation (Freeman and Adelson, 1991). Such a family is a <Term id="sym-steerable-filter">steerable filter</Term>. <b>Intuition.</b> The Gaussian looks the same from every direction, so turning a derivative of it only changes how its two basis pieces are mixed.
      </p>
      <Code lang="python" file="a04a_steerable.py">{String.raw`
import numpy as np
from scipy.signal import fftconvolve

sigma = 2.0
r = np.arange(-8, 9)
X, Y = np.meshgrid(r, r)                                       # X grows right, Y grows down (image axes)
g = np.exp(-(X**2 + Y**2) / (2 * sigma**2))
Gx, Gy = X / sigma**2 * g, Y / sigma**2 * g                    # the two basis filters: Gaussian derivatives, sign set so brighter-to-the-right is positive

def direct(alpha):
    """Derivative of the Gaussian along direction alpha, written down directly."""
    return (X * np.cos(alpha) + Y * np.sin(alpha)) / sigma**2 * g

# An image with one straight edge whose gradient points at 30 degrees.
n = 96
V, U = np.mgrid[0:n, 0:n]
theta = np.deg2rad(30)
img = ((U - n / 2) * np.cos(theta) + (V - n / 2) * np.sin(theta) > 0).astype(float)

rx = fftconvolve(img, Gx[::-1, ::-1], mode="same")             # two correlations, done once
ry = fftconvolve(img, Gy[::-1, ::-1], mode="same")
print("basis responses", rx.shape, ry.shape)
c = (n // 2, n // 2)                                           # a pixel on the edge
for deg in (0, 30, 60, 90):
    a = np.deg2rad(deg)
    steered = np.cos(a) * rx + np.sin(a) * ry                  # no new convolution needed
    full = fftconvolve(img, direct(a)[::-1, ::-1], mode="same")
    print(f"alpha={deg:3d}: response on the edge {steered[c]:6.3f}, max |steered - direct| = {np.abs(steered - full).max():.1e}")

# prints:
# basis responses (96, 96) (96, 96)
# alpha=  0: response on the edge  4.287, max |steered - direct| = 0.0e+00
# alpha= 30: response on the edge  5.006, max |steered - direct| = 2.0e-15
# alpha= 60: response on the edge  4.385, max |steered - direct| = 1.8e-15
# alpha= 90: response on the edge  2.588, max |steered - direct| = 1.8e-15
`}</Code>
      <p>
        The steered response matches the directly turned filter to 2e-15 for every angle, and for an edge whose gradient points at 30 degrees the response peaks at 30 degrees (5.006), against 4.287 at 0 and 2.588 at 90. One convolution pair, no matter how many angles you evaluate.
      </p>
      <h4>Derivation: turning a harmonic filter multiplies it by a phase</h4>
      <p>
        Equation (3) is the first of a family. In polar coordinates <M>{String.raw`(r, \theta)`}</M> a filter with <Term id="sym-circular-harmonics">circular harmonic</Term> order <M>k</M> is
      </p>
      <Math>{String.raw`\psi_k(r, \theta) = R(r)\, e^{i k \theta}`}</Math>
      <Walk>
        <Walk.Step>
          Turn the filter by <M>{String.raw`\alpha`}</M>. The new filter at angle <M>{String.raw`\theta`}</M> is the old one at <M>{String.raw`\theta - \alpha`}</M>:
          <Math>{String.raw`\psi_k(r, \theta - \alpha) = R(r)\, e^{i k (\theta - \alpha)}`}</Math>
        </Walk.Step>
        <Walk.Step>
          Pull out the part that does not depend on <M>{String.raw`\theta`}</M>:
          <Math>{String.raw`= e^{-ik\alpha}\; \psi_k(r, \theta)`}</Math>
          Turning a harmonic filter does not change its shape, only multiplies it by the phase <M>{String.raw`e^{-ik\alpha}`}</M>. Harmonics are the eigenfunctions of rotation, as Fourier modes are of shifts.
        </Walk.Step>
        <Walk.Step>
          A real filter is the real part. Its two parts <M>{String.raw`\mathrm{Re}\,\psi_k`}</M> and <M>{String.raw`\mathrm{Im}\,\psi_k`}</M> then steer like <M>{String.raw`\cos(k\alpha)\,\mathrm{Re}\,\psi_k + \sin(k\alpha)\,\mathrm{Im}\,\psi_k`}</M>, and for <M>{String.raw`k = 1`}</M> with <M>{String.raw`R(r) = r\,e^{-r^2/2\sigma^2}`}</M> this is exactly equation (3).
        </Walk.Step>
      </Walk>
      <p>
        Try it. The playground builds the filter at the angle you choose from just the two basis filters of order <M>k</M> and measures its response to an edge or a line. The curve shows the response for every filter angle. Its peak sits where the filter lines up with the pattern.
      </p>
      <SteerablePlayground />
      <TryIt label="Things to try">
        <li>Order 1, edge direction 30: sweep the filter angle. The response is a smooth cosine, strongest near 30 degrees, and the two basis responses c and s are all you need to draw it.</li>
        <li>Check the second readout line: the steered filter equals the directly rotated one to about 1e-16, so steering is exact, not an approximation.</li>
        <li>Switch to order 2: the test image becomes a line and the curve repeats twice per turn, because a line looks the same turned by 180 degrees. Order 3 repeats three times.</li>
      </TryIt>
      <p>
        <b>Result.</b> A steerable CNN builds each filter from harmonic basis filters with learned coefficients, so that turning the input by any angle corresponds to a known mixing of the output channels (Cohen and Welling, 2017; Weiler and Cesa, 2019, NeurIPS). <b>Intuition.</b> A group convolution with C4 stores four turned copies of a filter. A steerable CNN stores the coefficients of a few harmonics, and the filter at every angle follows, so the group can be all rotations or all rotations with mirrors, not only 90 degree turns. There is a catch from <Link to="/course/02a-1-fourier-and-aliasing#sampling-and-aliasing">02A</Link>: on a pixel grid, a high-order harmonic is a fast-changing angular pattern, and a small filter cannot hold it without aliasing. Practical libraries therefore limit the harmonic order to what the filter size can carry, and turning by angles that are not multiples of 90 degrees is only approximately equivariant after sampling.
      </p>
      <InTheWild title="Rotation-equivariant CNNs in digital pathology">
        <p>
          Veeling, Linmans, Winkens, Cohen and Welling (MICCAI 2018, arXiv 1806.03962) built rotation- and reflection-equivariant CNNs for detecting lymph node metastases in histology slides. A tissue slice on a microscope has no canonical up, and the authors report that exploiting the rotation symmetry significantly improves tumor detection. They also released a smaller derived dataset for fair comparison, which became the PatchCamelyon (PCam) benchmark.
        </p>
      </InTheWild>

      <H3>In practice: augment or build in</H3>
      <p>
        <b>Default to augmentation.</b> It is simple, works with any backbone including transformers, handles imperfect symmetries (a small tilt is common and a 90 degree turn is not), and costs nothing at inference. Add flips and small rotations to your training pipeline first, in the shape the data really varies. Reach for built-in equivariance when two things hold: the symmetry is exact in the world, and data or compute is scarce enough that learning it hurts.
      </p>
      <SymmetryPicker />
      <TryIt label="Things to try">
        <li>Person scene, rotate by 90 degrees: the stick figure is lying and the label changes. A rotation-invariant model could not tell this from standing, which is the error a fall detector cannot make.</li>
        <li>Food plate, any rotation and mirror: the label is unchanged and every rotation is a view that real photos produce.</li>
        <li>Shelf, rotate by 90: the view never occurs. With a mirror and no rotation the view is plausible, apart from mirrored text.</li>
      </TryIt>
      <Table>
        <thead><tr><th>Data</th><th>Symmetry present</th><th>Choice</th><th>Why, and when the gain is largest</th></tr></thead>
        <tbody>
          <tr><td>Aerial and satellite images</td><td>rotation and mirror (no canonical up)</td><td>build in C4 or D4, or augment</td><td>every orientation is a real view; gain is largest with few labels</td></tr>
          <tr><td>Microscopy</td><td>rotation and mirror</td><td>build in</td><td>no preferred direction under the lens</td></tr>
          <tr><td>Medical slides (histology)</td><td>rotation and mirror</td><td>build in</td><td>the pathology case above reports significant gains</td></tr>
          <tr><td>Top-down food plates</td><td>rotation</td><td>augment first, build in if data is scarce</td><td>the plate has no up, but the table plane and the phone's tilt add structure</td></tr>
          <tr><td>Natural upright photos</td><td>mirror only</td><td>augment with flips</td><td>gravity breaks rotation; mirrored cars and cats are fine</td></tr>
          <tr><td>Shelf photos</td><td>mirror, small tilt</td><td>augment with flips and few degrees of rotation</td><td>products stand upright; mirrored text breaks reading labels</td></tr>
          <tr><td>Documents and text</td><td>none usable</td><td>do not build in; flips change the text</td><td>mirrored text is not text</td></tr>
          <tr><td>Fall detection on a fixed camera</td><td>mirror only</td><td>flips, never invariance to rotation</td><td>lying and standing differ by a rotation</td></tr>
        </tbody>
      </Table>
      <GoesWrong
        title="Rotation invariance on the fall detector"
        symptom={<>Someone lying on the floor scores like someone standing. The model is accurate on object categories but cannot separate a fall from a person walking, and tuning the threshold does not help.</>}
        cause={<>The backbone or the augmentation made the features invariant to rotation, so a body turned by 90 degrees looks the same as upright. The label depends on the rotation, so invariance throws away the signal. The fall case study chapter <Link to="/deep/fall/02-pose-and-tracking#lying-down-is-not-falling">lying down is not falling</Link> covers the same distinction from the pose side.</>}
        fix={<>Keep orientation in the features. Use flips (mirror) and small tilts for augmentation, and if you use an equivariant backbone, stop pooling over rotations before the head, so the classifier can see the orientation.</>}
      />
      <h4>Budget and tooling</h4>
      <p>
        For C4 or D4 on a natural-size network budget about 2 to 4 times the memory and compute at equal parameter count, from the count above, and watch for operations that are not fused or not supported by your export path, since the stacked orientation axis is an extra tensor dimension. The escnn library (Cesa, Lang and Weiler, ICLR 2022) provides C4, D4 and continuous-rotation layers on top of PyTorch. Expect to train from scratch or find an equivariant checkpoint, since a pretrained plain backbone does not transfer into an equivariant layer directly.
      </p>
      <p>
        <b>Test equivariance numerically</b> before you trust a claim. Rotate the input, rotate the output back (and shift the channel axis if the layer has one), and compare with the original output. The comparison in the Python above is a template. A tolerance of 1e-5 in float32 is typical, and on a pixel grid the check for rotations by angles other than multiples of 90 degrees is only approximate. Check odd shifts as well as even ones.
      </p>
      <p>
        <b>Running examples, in one line each.</b> For food portions seen from above, start with rotation augmentation and consider a C4 or D4 backbone if the training set is small. For shelves, use flips and small tilts, not equivariance. For fall detection, keep orientation and build in nothing beyond the mirror.
      </p>
      <FurtherReading
        items={[
          { title: 'Cohen and Welling, "Group Equivariant Convolutional Networks" (2016)', href: 'https://arxiv.org/abs/1602.07576', why: 'The original paper, with the rotation-axis picture in Figure 1.' },
          { title: 'Veeling et al., "Rotation Equivariant CNNs for Digital Pathology" (MICCAI 2018)', href: 'https://arxiv.org/abs/1806.03962', why: 'A short application paper showing when building in the symmetry pays off.' },
          { title: 'Weiler and Cesa, "General E(2)-Equivariant Steerable CNNs" (2019)', href: 'https://arxiv.org/abs/1911.08251', why: 'The full theory of steerable CNNs for any angle, with the library behind escnn.' },
        ]}
      />
      <Checks>
        <Check q="Derive the one-line argument that shifting the input to a convolution shifts the output.">
          <p>Write <M>{String.raw`((T_s f) * h)(x) = \sum_y f(y - s)\, h(x - y)`}</M>. Substituting <M>{String.raw`y' = y - s`}</M> gives <M>{String.raw`\sum_{y'} f(y')\, h((x - s) - y') = (f * h)(x - s)`}</M>, the output shifted by <M>s</M>. The kernel never depends on the position, which is why weight sharing is exactly what makes a layer equivariant.</p>
        </Check>
        <Check q="You train a satellite-image segmenter with C4 filters. Roughly how much more memory per layer, and what do you do to keep the budget?">
          <p>With the same number of channels every channel becomes four orientation maps, so activations are about 4 times larger, parameters 4 times, and multiply-adds about 16 times. To keep the budget, shrink the width by about 2 (the square root of the group size), which brings parameters back to the original, activation memory to about 2 times and compute to about 4 times. If memory is still too high, use C4 only in the early layers or pool over the orientation axis earlier.</p>
        </Check>
        <Check q="A pedestrian detector on dashcam images: should you build in rotation equivariance? Give a reason and what you would do instead.">
          <p>No. A dashcam has a fixed up: the road is at the bottom and pedestrians stand upright, so the image is not symmetric under large rotations and those views never occur. Equivariance would spend capacity and compute on views you never see, and an invariant model would lose the cue that a pedestrian is upright. Use horizontal flips (a mirrored street scene is still a plausible view) and small rotations of a few degrees for camera tilt, plus the usual scale and color augmentation.</p>
        </Check>
      </Checks>
    </div>
  )
}
