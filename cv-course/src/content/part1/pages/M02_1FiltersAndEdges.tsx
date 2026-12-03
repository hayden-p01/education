import { Link } from 'react-router-dom'
import { Check, Checks, Code, Fig, FurtherReading, GoDeeper, GoesWrong, H3, M, Math, Note, Refresher, Table, Term, TryIt, Walk } from '../../../components'
import { KernelPlayground } from '../widgets/m02KernelPlayground'
import { FrequencyFig } from '../widgets/m02IntuitionFigs'
import { CannyFig, ConvWorkedFig, MorphFig, UnsharpFig } from '../widgets/m02Figures'

export default function M02_1FiltersAndEdges() {
  return (
    <div className="m02">
      <Refresher>
        <p>
          Pixels are <M>(u, v)</M> and arrays are indexed <code>img[v, u]</code>, as set in <Link to="/course/00-the-map#conventions-coordinates-tensors-and-units">module 00</Link>. The FFT remark in the separable-kernels section needs only the idea of frequency, which is explained from scratch in the blur section.
        </p>
      </Refresher>
      <p>
        How does an image become something you can compute with, and what does a small window of weights do to it? This lesson builds the filter toolkit (convolution, blur, gradients, edges, morphology) that the next lesson uses to find and match keypoints.
      </p>
      <H3>Images as arrays and convolution</H3>
      <p>
        A digital image is a sampled, quantized measurement of light. Sampling puts the scene on a grid of <M>{String.raw`H \times W`}</M> pixels, and quantization rounds each measurement to one of 256 levels (8 bits). In code the image is an array of shape <M>{String.raw`(H, W)`}</M> for gray or <M>{String.raw`(H, W, C)`}</M> for color, indexed <code>img[v, u]</code> (row first, as in the conventions of <Link to="/course/00-the-map#conventions-coordinates-tensors-and-units">module 00</Link>). A 4032 × 3024 photo with three channels is a <code>uint8</code> array of 4032 × 3024 × 3 = 36.6 MB, which is why the first thing a pipeline usually does is shrink it.
      </p>
      <p>
        A <em>neighborhood</em> is the small window of pixels around one pixel, and most of classical vision is a function of neighborhoods. The simplest family is linear filtering: replace each pixel by a weighted sum of its neighborhood. The weights form a small array called the <em><Term id="kernel">kernel</Term></em>. For a 3 × 3 kernel <M>k</M>, the output at pixel <M>(u, v)</M> is
      </p>
      <Math label="(1)">{String.raw`(I \star k)(u, v) = \sum_{i=-1}^{1} \sum_{j=-1}^{1} k(i, j)\, I(u + j,\; v + i)`}</Math>
      <p>
        That is a sliding dot product: lay the kernel on the image, multiply element by element, add up, write the result at the center. Slide one pixel and repeat. The figure shows one position with real numbers.
      </p>
      <Fig caption={<><strong>One step of a filter.</strong> The patch gets brighter to the right, so the Sobel x kernel (which subtracts the left column from the right column) returns 760. The same arithmetic with the kernel rotated by 180 degrees returns −760.</>}>
        <ConvWorkedFig />
      </Fig>
      <H3>Correlation versus convolution</H3>
      <p>
        Equation (1) is <em><Term id="cross-correlation">correlation</Term></em>: the kernel is used as written. True <em><Term id="convolution">convolution</Term></em> rotates the kernel by 180 degrees (flips rows and columns) first. For symmetric kernels such as a box or a Gaussian the two are identical. For an asymmetric kernel such as Sobel the sign flips, as the figure shows.
      </p>
      <GoesWrong
        title="filter2D is correlation, not convolution"
        symptom={<>You port a textbook kernel (or a Sobel kernel written for true convolution) to <code>cv2.filter2D</code> and the edge response has the opposite sign, or an asymmetric blur or shift moves the picture the wrong way. With the asymmetric kernel in <code>conv_demo.py</code> below, the value at one pixel is 305 where textbook convolution gives -123. Symmetric kernels (box, Gaussian) never show it.</>}
        cause={<><code>cv2.filter2D</code> uses the kernel as written (correlation). <code>torch.nn.Conv2d</code> does the same: the "convolution" in a CNN is correlation with learned weights, so a flipped kernel there only means different learned numbers.</>}
        fix={<>When a formula says convolution, pass the kernel flipped by 180 degrees: <code>k[::-1, ::-1]</code>. Test with a single bright pixel on black: convolution reproduces the kernel as written, correlation reproduces it flipped.</>}
      />
      <p>
        Play with it below. The image is 32 × 32 cells: a bright disk, a vertical step edge and Gaussian noise. The filtered result is computed in the browser as a correlation with border replicate, the way <code>cv2.filter2D(img, -1, k, borderType=cv2.BORDER_REPLICATE)</code> does it. Press Play to slide the kernel over every pixel, or click a pixel to jump there. The readout lists the 3 × 3 patch, the kernel and the dot product that becomes the output pixel.
      </p>
      <KernelPlayground />
      <p>
        Try Sobel x, then tick "Flip kernel": the edge response changes sign and cyan swaps with magenta. Try the Gaussian and then Sharpen and watch the noise: blur smooths it, sharpen amplifies it.
      </p>
      <H3>Separable kernels, borders and the FFT</H3>
      <p>
        A 2D kernel that is an outer product of two 1D kernels, <M>{String.raw`k = g\, h^\top`}</M>, is called <em><Term id="separable-kernel">separable</Term></em>. Filtering with it equals filtering the rows with <M>h</M> and then the columns with <M>g</M>. A <M>{String.raw`k \times k`}</M> kernel then costs <M>2k</M> multiplies per pixel instead of <M>{String.raw`k^2`}</M>. For the 11 × 11 Gaussian that <code>cv2.GaussianBlur</code> builds at <M>{String.raw`\sigma = 1.5`}</M>, that is 22 multiplies instead of 121. The 3 × 3 Gaussian <M>{String.raw`\tfrac{1}{16}\begin{bmatrix}1&2&1\\2&4&2\\1&2&1\end{bmatrix}`}</M> is <M>{String.raw`\tfrac14[1,2,1]^\top \cdot \tfrac14[1,2,1]`}</M>. In the playground, the readout says "separable: yes" for it and for the box, and "no" for the Laplacian: that matrix has rank 2, so it cannot be written as one outer product (a rank-2 kernel is a sum of two separable ones).
      </p>
      <p>
        The kernel hangs off the image at the edge, so you must decide what the missing pixels are. <code>BORDER_CONSTANT</code> (zero) darkens the border of a blur. <code>BORDER_REFLECT_101</code> mirrors the image without repeating the edge pixel and is the OpenCV default for most filters. <code>BORDER_REPLICATE</code> repeats the last pixel. With any of them the output keeps the input size ("same"). A "valid" output without padding shrinks to <M>{String.raw`(H-k+1) \times (W-k+1)`}</M>, which is how <code>Conv2d</code> behaves with <code>padding=0</code>.
      </p>
      <p>
        For very large kernels, the convolution theorem turns the sliding sum into a pointwise product of Fourier transforms, with a cost that does not depend on the kernel size. The OpenCV documentation says <code>filter2D</code> switches to a DFT-based algorithm for sufficiently large kernels, roughly 11 × 11 and up. You rarely write the <Term id="fft">FFT</Term> yourself, but you should know that a big blur is not <M>{String.raw`k^2`}</M> expensive.
      </p>
      <Code lang="python" file="conv_demo.py">{String.raw`
import cv2
import numpy as np

rng = np.random.default_rng(0)
img = rng.integers(0, 256, (8, 8)).astype(np.float32)

k = np.array([[1, 2, 0],
              [0, 0, 0],
              [0, 0, -1]], np.float32)          # deliberately asymmetric

# cv2.filter2D is correlation: the kernel is NOT flipped.
corr = cv2.filter2D(img, -1, k, borderType=cv2.BORDER_REPLICATE)

# Correlation by hand at pixel (3, 4): multiply the 3x3 patch by k and sum.
v, u = 3, 4
patch = img[v - 1:v + 2, u - 1:u + 2]
print("by hand      :", float((patch * k).sum()))
print("filter2D     :", float(corr[v, u]))

# True convolution = correlation with the kernel flipped in both axes.
conv = cv2.filter2D(img, -1, k[::-1, ::-1], borderType=cv2.BORDER_REPLICATE)
print("convolution  :", float(conv[v, u]), "(differs unless k is symmetric)")

# Separable kernel: outer product of two 1D kernels, same result, 2k instead of k*k multiplies.
g = cv2.getGaussianKernel(5, 1.0).astype(np.float32)   # 5x1 column
k2d = g @ g.T
a = cv2.filter2D(img, -1, k2d, borderType=cv2.BORDER_REPLICATE)
b = cv2.sepFilter2D(img, -1, g, g, borderType=cv2.BORDER_REPLICATE)
print("max |2D - separable| =", float(np.abs(a - b).max()))
print("multiplies per pixel: 2D =", k2d.size, " separable =", 2 * g.size)

# Border modes change only the pixels within k//2 of the edge.
for name, mode in [("zero", cv2.BORDER_CONSTANT), ("reflect", cv2.BORDER_REFLECT_101), ("replicate", cv2.BORDER_REPLICATE)]:
    box = cv2.filter2D(img, -1, np.full((3, 3), 1 / 9, np.float32), borderType=mode)
    print(f"{name:9s} corner pixel (0,0) = {box[0, 0]:.2f}   interior (4,4) = {box[4, 4]:.2f}")
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>The kernel is deliberately asymmetric (<code>[[1,2,0],[0,0,0],[0,0,-1]]</code>) so that correlation and convolution give different numbers. <code>filter2D</code> and the by-hand sum at pixel (3, 4) agree at 305, which shows that filter2D is correlation.</Walk.Step>
        <Walk.Step>Flipping the kernel with <code>k[::-1, ::-1]</code> gives true convolution: −123 at the same pixel.</Walk.Step>
        <Walk.Step><code>cv2.getGaussianKernel(5, 1.0)</code> returns a 5 × 1 column. Its outer product is the 5 × 5 kernel, and <code>sepFilter2D</code> applies the two 1D passes. The results differ by 3e-5 (float rounding), and the separable version uses 10 multiplies per pixel instead of 25.</Walk.Step>
        <Walk.Step>The border loop shows that the border mode changes only pixels within <M>{String.raw`k//2`}</M> of the edge. The corner pixel is 70.22 with zero padding, 162.56 with reflect and 165.56 with replicate. The interior pixel is 91.89 in all three.</Walk.Step>
      </Walk>

      <GoDeeper to="/course/02a-1-fourier-and-aliasing#the-convolution-theorem">The advanced page proves why convolution becomes multiplication in the Fourier domain and what that implies for filter design.</GoDeeper>

      <H3>Filters: blur, sharpen, denoise</H3>
      <p>
        Filters answer one of two questions: <em>remove what is small</em> (noise) or <em>keep what is edge</em> (structure). The box filter averages a window: simple, but it leaks and rings. The Gaussian filter weights the window by <M>{String.raw`e^{-(x^2+y^2)/2\sigma^2}`}</M>, which is smooth in both space and frequency and separable. Its single parameter <M>{String.raw`\sigma`}</M> (in pixels) sets the scale: features much smaller than <M>{String.raw`\sigma`}</M> vanish. A kernel of half-width <M>{String.raw`\lceil 3\sigma \rceil`}</M> captures 99.7 percent of the weights, so <code>cv2.GaussianBlur(img, (0, 0), 1.5)</code> builds an 11 × 11 kernel for you.
      </p>
      <p>
        Two words from signal processing explain what a blur removes. The <em><Term id="image-frequency">frequency</Term></em> of a pattern is how fast brightness changes as you move across pixels, with no Fourier transform needed: a slow wave that takes 32 pixels to repeat is low frequency, a wiggle that repeats every 4 pixels is high frequency. Every row of an image mixes both. A blur averages neighbors, so a fast wiggle, which goes up and down inside the window, cancels itself, while a slow wave barely changes. In the figure, a 5-pixel box blur keeps 38.5 of the 40 levels of the slow wave and cuts the 6-level wiggle to 1.2. A blur is therefore a <em>low-pass</em> filter (it passes slow, removes fast), and pixel noise, which changes randomly from one pixel to the next, is mostly high frequency. The unsharp mask below is the opposite, a <em>high-pass</em> filter.
      </p>
      <Fig caption={<><strong>Frequency on one image row.</strong> Top: brightness along a row, a slow wave plus a fast wiggle (gray), and the same row after a 5-pixel box blur (cyan). Bottom: the change from each pixel to the next. The blurred row has a smooth change; the raw row's change is jagged, because the wiggle swings it as much as the slow wave does (next section).</>}>
        <FrequencyFig />
      </Fig>
      <p>
        Linear filters spread noise instead of removing it. Salt-and-pepper noise is not small: a stuck pixel at 255 among pixels at 60 drags a 3 × 3 mean up by 22. The <em><Term id="median-filter">median filter</Term></em> replaces each pixel by the median of its window. An isolated outlier can never be the median, so it disappears, while a straight edge survives because half the window sits on each side. It is nonlinear, so it has no kernel and no convolution form. <code>cv2.medianBlur(img, 3)</code> needs odd sizes, and sizes above 5 are slow on large images.
      </p>
      <p>
        The <em><Term id="bilateral-filter">bilateral filter</Term></em> weights each neighbor by both its distance and its intensity difference:
      </p>
      <Math label="(2)">{String.raw`w(p, q) = \exp\!\Big(-\frac{\lVert p - q \rVert^2}{2\sigma_s^2}\Big) \exp\!\Big(-\frac{(I_p - I_q)^2}{2\sigma_r^2}\Big)`}</Math>
      <p>
        A neighbor across an edge differs a lot in intensity, so its weight is near zero and the edge does not bleed. Flat regions average normally. The price is cost (<M>{String.raw`d^2`}</M> data-dependent weights per pixel, so it is not separable) and artifacts: on gradual ramps it can create flat plateaus, and a large <M>{String.raw`\sigma_r`}</M> relaxes it back into a plain Gaussian.
      </p>
      <Table label="Smoothing filters compared">
        <thead><tr><th>Filter</th><th>Linear</th><th>Best for</th><th>Edges</th><th>OpenCV call</th></tr></thead>
        <tbody>
          <tr><td>Box</td><td>yes</td><td>fast approximate blur</td><td>smears</td><td><code>cv2.blur</code></td></tr>
          <tr><td>Gaussian</td><td>yes, separable</td><td>Gaussian noise, <Term id="scale-space">scale space</Term>, pre-smoothing</td><td>smears</td><td><code>cv2.GaussianBlur</code></td></tr>
          <tr><td>Median</td><td>no</td><td>salt-and-pepper, speckle</td><td>keeps well</td><td><code>cv2.medianBlur</code></td></tr>
          <tr><td>Bilateral</td><td>no</td><td>smoothing flat areas, cartoon look</td><td>keeps, can halo</td><td><code>cv2.bilateralFilter</code></td></tr>
        </tbody>
      </Table>
      <p>
        <em>Sharpening</em> adds back detail. The <Term id="unsharp-masking">unsharp mask</Term> takes the difference between the image and a blurred copy (a high-pass: the detail the blur removed) and adds a multiple of it:
      </p>
      <Math label="(3)">{String.raw`I_{\text{sharp}} = I + a\,(I - G_\sigma * I)`}</Math>
      <p>
        With <M>{String.raw`a = 0.8`}</M>, a step from 60 to 180 gets an undershoot just before the edge and an overshoot just after it, which the eye reads as crispness. The figure shows the three profiles.
      </p>
      <Fig caption={<><strong>Unsharp masking in one dimension.</strong> The blur turns the step into a ramp. Adding 0.8 times the difference pushes the dark side lower and the bright side higher, which steepens the edge.</>}>
        <UnsharpFig />
      </Fig>
      <Note kind="warn" label="Denoise first">
        <p>Sharpening and derivatives amplify noise, because a high-pass filter passes the noise's high frequencies along with the signal's. If you plan to take gradients (next section), smooth first. The Laplacian below shows how bad it gets.</p>
      </Note>
      <Code lang="python" file="filters.py">{String.raw`
import cv2
import numpy as np

rng = np.random.default_rng(1)
clean = np.full((128, 128), 60, np.uint8)
cv2.circle(clean, (64, 64), 36, 180, -1)
cv2.rectangle(clean, (8, 8), (40, 40), 110, -1)

def psnr(a, b):
    mse = np.mean((a.astype(np.float32) - b.astype(np.float32)) ** 2)
    return 10 * np.log10(255 ** 2 / mse)

# Gaussian noise
noisy = np.clip(clean + rng.normal(0, 20, clean.shape), 0, 255).astype(np.uint8)
# Salt and pepper noise
sp = clean.copy()
mask = rng.random(clean.shape)
sp[mask < 0.05] = 0
sp[mask > 0.95] = 255

print("noisy gaussian  PSNR:", round(psnr(noisy, clean), 1))
print("box 5x5         PSNR:", round(psnr(cv2.blur(noisy, (5, 5)), clean), 1))
print("gaussian s=1.5  PSNR:", round(psnr(cv2.GaussianBlur(noisy, (0, 0), 1.5), clean), 1))
print("bilateral       PSNR:", round(psnr(cv2.bilateralFilter(noisy, 9, 50, 5), clean), 1))
print("salt+pepper     PSNR:", round(psnr(sp, clean), 1))
print("  gaussian s=1.5 PSNR:", round(psnr(cv2.GaussianBlur(sp, (0, 0), 1.5), clean), 1))
print("  median 3x3     PSNR:", round(psnr(cv2.medianBlur(sp, 3), clean), 1))

# Unsharp mask: original + amount * (original - blurred)
blur = cv2.GaussianBlur(clean, (0, 0), 2.0)
sharp = cv2.addWeighted(clean, 1.8, blur, -0.8, 0)   # = clean + 0.8 * (clean - blur)
edge_row = clean[64, 24:34]
print("edge before:", edge_row.tolist())
print("edge after :", sharp[64, 24:34].tolist(), "(overshoot on both sides of the edge)")
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>The clean image is a flat 60 background with a disk at 180 and a square at 110. We add noise in two ways and score every result against the clean image with PSNR (higher is better).</Walk.Step>
        <Walk.Step>On Gaussian noise (σ = 20 gray levels, PSNR 22.2), a 5 × 5 box gets 28.2, the Gaussian 28.7 and the bilateral 33.7. The bilateral wins because it smooths the flat areas without eating the disk edge.</Walk.Step>
        <Walk.Step>On 10 percent salt-and-pepper noise (PSNR 15.3), the Gaussian only reaches 25.4 because it smears each speck into a blob. The 3 × 3 median reaches 33.8.</Walk.Step>
        <Walk.Step><code>cv2.addWeighted(clean, 1.8, blur, -0.8, 0)</code> is <M>{String.raw`I + 0.8(I - \text{blur})`}</M>. The printed edge row goes from 58, 55, 48, 35 before the edge to 234, 215, 199 after it: the undershoot and overshoot of the figure.</Walk.Step>
      </Walk>

      <H3>Gradients and edges</H3>
      <p>
        An edge is a place where intensity changes fast, so edge detection is derivative estimation. Finite differences approximate <M>{String.raw`\partial I/\partial u`}</M> and <M>{String.raw`\partial I/\partial v`}</M>. The Sobel kernels do that with built-in smoothing across the other direction (the <M>[1,2,1]</M> column in Sobel x), which makes them less noise-sensitive than a plain difference. The two responses <M>{String.raw`G_x, G_y`}</M> give the <Term id="image-gradient">gradient</Term> vector at every pixel:
      </p>
      <Math label="(4)">{String.raw`\lVert \nabla I \rVert = \sqrt{G_x^2 + G_y^2}, \qquad \theta = \operatorname{atan2}(G_y, G_x)`}</Math>
      <p>
        The magnitude says how strong the edge is, and the direction points across it toward the brighter side. On a step of height <M>h</M>, Sobel's magnitude is <M>4h</M>, so raw Sobel values are 4 times the gray jump (a jump from 60 to 180 gives 480). For the left edge of the rectangle in the code below the response is <M>{String.raw`G_x = 396,\; G_y = 0`}</M>, angle 0 degrees: the gradient points right, toward the bright rectangle.
      </p>
      <p>
        Why do derivatives amplify noise? A derivative measures how fast brightness changes, so it responds most to the fastest changes, which are the wiggles. In the bottom panel of the frequency figure the wiggle is only 6 gray levels on a 40-level wave and is hard to see in the signal. After taking pixel-to-pixel differences it swings the result by 6, almost as much as the slow wave (7.8). Noise that was minor in the image becomes comparable to the signal in its derivative. Blurring first removes the wiggle, which is why the cyan derivative is smooth, and why every edge detector smooths before it differentiates.
      </p>
      <GoesWrong
        title="Sobel on a uint8 image loses every edge that goes from bright to dark"
        symptom={<>You run <code>cv2.Sobel(img, -1, 1, 0)</code> on a bright square on black. The left edge shows up (as 255) and the right edge is exactly 0, so the detector finds 44 edge pixels where there are 88. Gradient magnitude and angle are then wrong on half the contours.</>}
        cause={<>With <code>ddepth=-1</code> the output has the input type, <code>uint8</code>, which cannot hold negative numbers. A bright-to-dark step has a negative response (here -800) and is clipped to 0, and the positive 800 on the left edge is clipped to 255.</>}
        fix={<>Ask for a signed float output, <code>cv2.Sobel(img, cv2.CV_32F, 1, 0)</code> (or <code>cv2.CV_16S</code>), compute magnitude and angle on that, and convert back with <code>cv2.convertScaleAbs</code> only for display. The same applies to <code>cv2.Laplacian</code> and any difference of two <code>uint8</code> images.</>}
      />
      <p>
        <strong><Term id="canny-edge-detector">Canny</Term></strong> turns the gradient into thin, connected, binary edges in five steps. (1) Smooth with a Gaussian to suppress noise. (2) Compute the gradient magnitude and direction. (3) <em>Non-maximum suppression</em>: keep a pixel only if its magnitude is at least that of its two neighbors along the gradient direction, which thins a band of strong pixels to a one-pixel ridge. (4) <em>Double threshold</em>: pixels above the high threshold are strong edges, pixels between low and high are weak candidates, the rest are dropped. (5) <em><Term id="hysteresis-thresholding">Hysteresis</Term></em>: keep a weak pixel only if a chain of weak pixels connects it to a strong one. This keeps faint stretches of a real contour and rejects isolated noise.
      </p>
      <Fig wide caption={<><strong>Canny in five panels</strong>, computed in your browser on a 36 × 36 synthetic image (rectangle, disk, noise). The strong pixels (cyan) seed the final edges. The weak pixels (magenta) survive only where they touch a strong chain.</>}>
        <CannyFig />
      </Fig>
      <p>
        In <code>cv2.Canny(img, lo, hi)</code> the thresholds are in gradient-magnitude units (by default <M>{String.raw`|G_x| + |G_y|`}</M> on 3 × 3 Sobel, so about 4 times the gray jump). A common rule is <code>hi = 2 to 3 × lo</code>. On the noisy image in the code below, <code>(10, 30)</code> returns 6603 edge pixels (mostly noise), <code>(50, 150)</code> returns 486, and <code>(150, 300)</code> returns 386, which keeps only the strong rectangle and disk contours. Too low a threshold gives edge confetti, too high breaks contours.
      </p>
      <p>
        The <em>Laplacian</em> <M>{String.raw`\nabla^2 I = I_{uu} + I_{vv}`}</M> is a second derivative, isotropic, with zero crossings at edges. It amplifies noise even more than a first derivative: on pure noise with σ = 8 the Laplacian output has a standard deviation of 35.6, and after a Gaussian blur it drops to 1.1. Smoothing first and then taking the Laplacian is the Laplacian of Gaussian (LoG), and it is why you always smooth first.
      </p>
      <p>
        Edges are still used in production. Document and shelf-edge detectors run Canny and then the Hough transform (<code>cv2.HoughLinesP</code>) to find straight segments, which give the lines for rectifying a bay (see <Link to="/deep/shelf/04-shelf-geometry">shelf geometry</Link>). Contour finding (the last section of this lesson) usually starts from an edge or threshold mask.
      </p>
      <Code lang="python" file="canny_demo.py">{String.raw`
import cv2
import numpy as np

img = np.zeros((120, 160), np.uint8)
cv2.rectangle(img, (30, 25), (110, 90), 200, -1)
cv2.circle(img, (125, 70), 18, 120, -1)
rng = np.random.default_rng(2)
img = np.clip(img + rng.normal(0, 8, img.shape), 0, 255).astype(np.uint8)

blur = cv2.GaussianBlur(img, (0, 0), 1.4)
gx = cv2.Sobel(blur, cv2.CV_32F, 1, 0, ksize=3)
gy = cv2.Sobel(blur, cv2.CV_32F, 0, 1, ksize=3)
mag = np.hypot(gx, gy)
ang = np.degrees(np.arctan2(gy, gx))
print("max gradient magnitude:", round(float(mag.max()), 1))
v, u = 57, 30          # pixel on the left edge of the rectangle
print(f"at (u={u}, v={v}): gx={gx[v, u]:.0f} gy={gy[v, u]:.0f} angle={ang[v, u]:.0f} deg (points toward brighter)")

for lo, hi in [(10, 30), (50, 150), (150, 300)]:
    e = cv2.Canny(img, lo, hi)
    print(f"Canny({lo:3d},{hi:3d}) edge pixels: {int((e > 0).sum())}")

# Laplacian amplifies noise: compare noise-only response with and without smoothing.
flat = np.clip(128 + rng.normal(0, 8, (120, 160)), 0, 255).astype(np.float32)
lap_raw = cv2.Laplacian(flat, cv2.CV_32F).std()
lap_smooth = cv2.Laplacian(cv2.GaussianBlur(flat, (0, 0), 1.4), cv2.CV_32F).std()
print("Laplacian std on pure noise: raw", round(float(lap_raw), 1), " after blur", round(float(lap_smooth), 1))

# Hough lines on the Canny edges
lines = cv2.HoughLinesP(cv2.Canny(img, 50, 150), 1, np.pi / 180, 30, minLineLength=30, maxLineGap=5)
print("Hough segments found:", 0 if lines is None else len(lines))
for x1, y1, x2, y2 in (lines.reshape(-1, 4) if lines is not None else [])[:6]:
    print("  segment", (int(x1), int(y1)), "->", (int(x2), int(y2)))
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>Smooth with σ = 1.4 first, then Sobel with <code>cv2.CV_32F</code> output so negative gradients are not clipped (a <code>uint8</code> output would lose every negative response).</Walk.Step>
        <Walk.Step>The probe at (u=30, v=57) sits on the rectangle's left edge: <M>{String.raw`G_x = 396`}</M>, <M>{String.raw`G_y = 0`}</M>, so the gradient points along +u.</Walk.Step>
        <Walk.Step>The three Canny calls show the effect of the thresholds on the same image: 6603, 486 and 386 edge pixels.</Walk.Step>
        <Walk.Step>The Laplacian check on pure Gaussian noise prints a standard deviation of 35.6 before smoothing and 1.1 after.</Walk.Step>
        <Walk.Step><code>HoughLinesP</code> with 30 votes and a minimum length of 30 returns five segments along the rectangle sides.</Walk.Step>
      </Walk>

      <GoDeeper to="/course/02a-2-pyramids-and-resizing#gaussian-and-laplacian-pyramids">The advanced page builds Gaussian and Laplacian pyramids and shows how they split an image into frequency bands.</GoDeeper>

      <H3>Morphology and connected components</H3>
      <p>
        Many pipelines end up with a <em>binary mask</em>: from a threshold, a background subtractor or a segmentation network. Masks have specks and pinholes. <em><Term id="morphology">Morphology</Term></em> cleans them with a small shape called a structuring element (a 3 × 3 square, a 5 × 5 ellipse). <em><Term id="erosion-dilation">Erosion</Term></em> keeps a pixel only if the whole structuring element fits inside the foreground. It shrinks objects and removes specks. <em>Dilation</em> sets a pixel if the element touches any foreground pixel. It grows objects and fills holes. Combinations: <em>opening</em> (erode, then dilate) removes specks and thin bridges while keeping the size of big objects. <em>Closing</em> (dilate, then erode) fills pinholes and small gaps. The <em>gradient</em> (dilate minus erode) outlines objects, and the <em>top-hat</em> (image minus opening) extracts small bright features.
      </p>
      <Fig caption={<><strong>Opening versus closing</strong> with a 3 × 3 element on a block that has a one-pixel hole, a one-pixel speck and a two-pixel speck. Opening removes both specks and keeps the hole. Closing fills the hole and keeps the specks.</>}>
        <MorphFig />
      </Fig>
      <p>
        You need a binary mask first. A <em>global</em> threshold picks one level for the whole image. <em><Term id="otsu-threshold">Otsu</Term>'s method</em> chooses it automatically by maximizing the variance between the foreground and background classes (<code>cv2.THRESH_OTSU</code>). <em>Adaptive</em> thresholding compares each pixel to its local mean, which survives uneven lighting (a shelf lit from one side, a page with a shadow).
      </p>
      <p>
        <em><Term id="connected-components">Connected components</Term></em> then labels each separate blob. <code>cv2.connectedComponentsWithStats</code> returns, per label, the bounding box, the area in pixels and the centroid. Connectivity matters: with 8-connectivity, diagonal neighbors join, with 4-connectivity they do not, so two squares touching at a corner are one object or two. <code>cv2.findContours</code> goes one step further and returns each blob's boundary as a polygon you can measure (<code>contourArea</code>, <code>arcLength</code>, <code>minAreaRect</code>). Typical uses: counting blobs, dropping regions below an area, and turning a semantic mask into separate instances with measurements (see <Link to="/course/06-2-segment-anything#from-masks-to-measurements">lesson 06.2</Link>).
      </p>
      <Code lang="python" file="morphology_blobs.py">{String.raw`
import cv2
import numpy as np

rng = np.random.default_rng(4)
# A grayscale scene: five bright blobs on a noisy background.
img = np.full((120, 200), 40, np.uint8)
for (x, y, r) in [(30, 30, 14), (80, 40, 10), (140, 35, 16), (60, 90, 12), (150, 90, 9)]:
    cv2.circle(img, (x, y), r, 200, -1)
img = np.clip(img + rng.normal(0, 25, img.shape), 0, 255).astype(np.uint8)

t_otsu, mask = cv2.threshold(img, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
print("Otsu threshold:", t_otsu, " foreground pixels:", int((mask > 0).sum()))
n0, _ = cv2.connectedComponents(mask, connectivity=8)
print("components before cleaning:", n0 - 1, "(background excluded)")

k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
clean = cv2.morphologyEx(mask, cv2.MORPH_OPEN, k)      # erode then dilate: removes specks
clean = cv2.morphologyEx(clean, cv2.MORPH_CLOSE, k)    # dilate then erode: fills pinholes

n, labels, stats, cent = cv2.connectedComponentsWithStats(clean, connectivity=8)
print("components after open+close:", n - 1)
for i in range(1, n):
    x, y, w, h, area = stats[i]
    print(f"  label {i}: area {area:4d}  bbox ({x},{y},{w},{h})  centroid ({cent[i][0]:.1f}, {cent[i][1]:.1f})")

# Contours give the same blobs as polygons, plus perimeter.
cnts, _ = cv2.findContours(clean, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
print("contours:", len(cnts), " areas:", sorted(int(cv2.contourArea(c)) for c in cnts))
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>Five bright disks on a dark background plus Gaussian noise (σ = 25). Otsu picks 120 without being told, and the foreground has 2426 pixels.</Walk.Step>
        <Walk.Step>Counting components on the raw mask gives 14 instead of 5, because the noise leaves specks. Opening with a 5 × 5 ellipse removes them and closing fills pinholes, leaving exactly 5 components.</Walk.Step>
        <Walk.Step>The stats table gives area, bounding box and centroid. For example label 1 has area 609 and its centroid is at (30.0, 30.0), the center of the disk we drew.</Walk.Step>
        <Walk.Step><code>findContours</code> with <code>RETR_EXTERNAL</code> returns the same 5 blobs as polygons. Their <code>contourArea</code> values are a little lower than the pixel counts, because the contour runs through pixel centers.</Walk.Step>
      </Walk>

      <Note kind="key" label="In practice">
        <ul>
          <li>Take gradients in <code>CV_32F</code>, and smooth first. A <code>uint8</code> output silently drops half the edges, and noise grows in every derivative.</li>
          <li>Pick the filter by the noise: Gaussian for Gaussian noise, median for salt-and-pepper, bilateral when edges must survive. Use <code>sepFilter2D</code> or <code>GaussianBlur</code> for big kernels, and set the border mode on purpose.</li>
          <li>Clean masks with opening and closing and count components with an area filter before you trust a blob count.</li>
        </ul>
      </Note>

      <TryIt>
        <li>In the kernel playground, type your own kernel: set the center to 0.5 and the eight neighbors to 0.0625 so the sum is 1 again. How does the blur compare with the box blur, and does the readout still say separable?</li>
        <li>Set the kernel to Sobel x and click a pixel on the disk's left edge. Predict the sign of the dot product, then tick the flip toggle and check.</li>
        <li>In <code>filters.py</code> change the bilateral <code>sigmaColor</code> from 50 to 200 and watch the PSNR fall toward the Gaussian's.</li>
      </TryIt>

      <FurtherReading
        items={[
          { title: 'Canny, A Computational Approach to Edge Detection (IEEE TPAMI 8(6), 1986)', href: 'https://doi.org/10.1109/TPAMI.1986.4767851', why: 'the original edge detector; the first sections explain why smoothing, thinning and two thresholds are the right design.' },
        ]}
      />

      <Checks>
        <Check q="Why is a 3×3 Gaussian applied as two 1D passes cheaper, and for which kernels does the trick fail?">
          <p>The 3 × 3 Gaussian is an outer product, <M>{String.raw`\tfrac14[1,2,1]^\top\cdot\tfrac14[1,2,1]`}</M>, so filtering rows and then columns equals the 2D filter. That costs 3 + 3 = 6 multiplies per pixel instead of 9, and the gap widens with size: 22 instead of 121 for an 11 × 11. The trick fails for any kernel that is not rank 1, such as the Laplacian <M>{String.raw`\begin{bmatrix}0&1&0\\1&-4&1\\0&1&0\end{bmatrix}`}</M> (rank 2, so it needs two separable terms), a general learned kernel, and nonlinear filters like the median and bilateral, which have no kernel at all.</p>
        </Check>
        <Check q="Why does cv2.filter2D with a Sobel x kernel give the opposite sign to a textbook convolution?">
          <p>Because <code>filter2D</code> computes correlation, not convolution. Correlation uses the kernel as written. Convolution flips it by 180 degrees. For an antisymmetric kernel like Sobel x, flipping turns <M>{String.raw`[-1, 0, 1]`}</M> into <M>{String.raw`[1, 0, -1]`}</M>, so the result changes sign: +760 becomes −760 in the worked figure. For symmetric kernels there is no difference.</p>
        </Check>
        <Check q="A thresholded mask of 5 bright disks gives 14 connected components. You apply opening, then closing, and get 5. Why does opening remove the extra 9, and what would closing alone have done?">
          <p>The extra components are small specks of noise. Opening erodes first: a speck smaller than the structuring element does not fit inside it, so it vanishes, and the dilation that follows only regrows what survived the erosion (the disks, back to their size). Closing alone dilates first, which makes each speck bigger and can merge it into a nearby disk, and then erodes, which cannot bring back a speck that has merged. So the count would stay near 14 or objects would be joined wrongly. Open to remove specks, then close to fill pinholes, and add an area filter on the component stats as a second guard.</p>
        </Check>
      </Checks>
    </div>
  )
}
