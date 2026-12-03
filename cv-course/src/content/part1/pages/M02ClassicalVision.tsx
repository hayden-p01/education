import { Link } from 'react-router-dom'
import { Check, Checks, Code, Fig, FurtherReading, GoDeeper, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term, TryIt, Walk } from '../../../components'
import { laHref } from '../../laRoutes'
import { KernelPlayground } from '../widgets/m02KernelPlayground'
import { HomographyLab } from '../widgets/m02HomographyLab'
import { FrequencyFig, StructureTensorFig } from '../widgets/m02IntuitionFigs'
import { CannyFig, ConvWorkedFig, DescriptorFig, HarrisFig, MorphFig, UnsharpFig } from '../widgets/m02Figures'

export default function M02ClassicalVision() {
  return (
    <div className="m02">
      <Refresher>
        <p>
          Pixels are <M>(u, v)</M> and arrays are indexed <code>img[v, u]</code>, as set in <Link to="/course/00-the-map#conventions-coordinates-tensors-and-units">module 00</Link>. The homography section uses homogeneous coordinates (a pixel as <M>(u, v, 1)</M>, equal up to scale) from <Link to="/course/01-image-formation#homogeneous-coordinates">module 01</Link> and the matrix <M>K</M> from <Link to="/course/01-image-formation#intrinsics-k">intrinsics</Link>. The DLT step needs the SVD, refreshed in the <a href={laHref('/course/12a-svd')}>linear algebra course</a>.
        </p>
      </Refresher>
      <H3>Images as arrays and convolution</H3>
      <p>
        A digital image is a sampled, quantized measurement of light. Sampling puts the scene on a grid of <M>{String.raw`H \times W`}</M> pixels, and quantization rounds each measurement to one of 256 levels (8 bits). In code the image is an array of shape <M>{String.raw`(H, W)`}</M> for gray or <M>{String.raw`(H, W, C)`}</M> for color, indexed <code>img[v, u]</code> (row first, as in the conventions of <Link to="/course/00-the-map">module 00</Link>). A 4032 × 3024 photo with three channels is a <code>uint8</code> array of 4032 × 3024 × 3 = 36.6 MB, which is why the first thing a pipeline usually does is shrink it.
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

      <GoDeeper to="/course/02a-signals-and-frequency#the-convolution-theorem">The advanced page proves why convolution becomes multiplication in the Fourier domain and what that implies for filter design.</GoDeeper>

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
        Edges are still used in production. Document and shelf-edge detectors run Canny and then the Hough transform (<code>cv2.HoughLinesP</code>) to find straight segments, which give the lines for rectifying a bay (see <Link to="/deep/shelf/04-shelf-geometry">shelf geometry</Link>). Contour finding (last section) usually starts from an edge or threshold mask.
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

      <GoDeeper to="/course/02a-signals-and-frequency#gaussian-and-laplacian-pyramids">The advanced page builds Gaussian and Laplacian pyramids and shows how they split an image into frequency bands.</GoDeeper>

      <H3>Corners and keypoints</H3>
      <p>
        To match a point across two images you need a point that can be found again. Slide a small window around an image and ask how much its content changes. In a flat region, nothing changes in any direction. On an edge, nothing changes when you slide <em>along</em> the edge: this is the <em><Term id="aperture-problem">aperture problem</Term></em>, an edge pins down its position in only one direction. At a corner, the window changes whichever way it slides. Corners make good <Term id="keypoint">keypoints</Term>.
      </p>
      <p>
        The <em><Term id="structure-tensor">structure tensor</Term></em> measures this. Sum the products of gradients over a window <M>w</M>:
      </p>
      <Math label="(5)">{String.raw`M = \sum_{(u,v) \in w} \begin{bmatrix} I_u^2 & I_u I_v \\ I_u I_v & I_v^2 \end{bmatrix}`}</Math>
      <p>
        A picture makes <M>M</M> concrete. Take every pixel in the window and plot its gradient <M>(G_u, G_v)</M> as a dot. <M>M</M> summarizes the spread of that cloud of dots. Its two eigenvalues say how much the gradients vary along the cloud's two principal directions (an eigenvector of <M>M</M> is a direction that <M>M</M> only stretches, and the eigenvalue is the stretch). In a flat window every dot sits at the origin. At an edge all gradients point across the edge, so the dots lie on one line: the gradient varies in one direction only, which is the aperture problem again. At a corner there are two edge directions, and the cloud spreads along two lines.
      </p>
      <Fig caption={<><strong>Gradient clouds.</strong> Each dot is the gradient of one pixel in the window above it. The eigenvalues of <M>M</M> measure the spread along the cloud's two principal directions.</>}>
        <StructureTensorFig />
      </Fig>
      <p>
        So the eigenvalues <M>{String.raw`\lambda_1 \ge \lambda_2`}</M> of <M>M</M> are the squared gradient strengths along those two directions. Flat: both small. Edge: one large, one near zero. Corner: both large. <Term id="harris-corner">Harris</Term> avoids the eigen-decomposition with the response
      </p>
      <Math label="(6)">{String.raw`R = \det(M) - k\,\operatorname{trace}(M)^2 = \lambda_1 \lambda_2 - k(\lambda_1 + \lambda_2)^2, \qquad k \approx 0.04 \text{ to } 0.06`}</Math>
      <p>
        Worked numbers. A vertical edge in the window gives <M>{String.raw`M = \begin{bmatrix}10000 & 0\\0 & 100\end{bmatrix}`}</M>: det = 1e6, trace = 10100, so <M>{String.raw`R = 10^6 - 0.04 \cdot 1.02 \cdot 10^8 \approx -3.1 \cdot 10^6`}</M>, strongly negative. A corner gives <M>{String.raw`M = \begin{bmatrix}9000 & 2000\\2000 & 6000\end{bmatrix}`}</M>: det = 5.0e7, trace = 15000, so <M>{String.raw`R = 5.0 \cdot 10^7 - 0.04 \cdot 2.25 \cdot 10^8 = 4.1 \cdot 10^7`}</M>, strongly positive. A flat patch gives <M>{String.raw`R \approx 0`}</M>.
      </p>
      <Fig caption={<><strong>The eigenvalue plane.</strong> The Harris response is positive in the cone between the two rays (both eigenvalues large and comparable), negative along the axes (edges) and near zero at the origin (flat). Shi-Tomasi uses the simpler rule: keep points whose <em>smaller</em> eigenvalue exceeds a threshold, the dashed L.</>}>
        <HarrisFig />
      </Fig>
      <p>
        <code>cv2.goodFeaturesToTrack</code> implements Shi-Tomasi, with a quality level relative to the best corner and a minimum distance between corners. <em>FAST</em> skips derivatives entirely: a pixel is a corner if 9 or more contiguous pixels on a 16-pixel circle around it are all brighter or all darker than it by a threshold. It is extremely cheap, which is why <Term id="orb">ORB</Term> builds on it.
      </p>
      <p>
        These detectors are not scale-invariant: a corner at one zoom level is a smooth curve at another. <Term id="sift">SIFT</Term> detects keypoints in <em>scale space</em>: blur the image with a ladder of Gaussians <M>{String.raw`\sigma, k\sigma, k^2\sigma, \ldots`}</M> and subtract neighbors to get the difference of Gaussians, <M>{String.raw`D = G_{k\sigma} * I - G_\sigma * I`}</M>. This approximates the scale-normalized Laplacian of Gaussian, a band-pass filter that responds to blobs of one particular size. Keypoints are the extrema of <M>D</M> across both space and scale, so each keypoint comes with a scale.
      </p>
      <Code lang="python" file="harris_demo.py">{String.raw`
import cv2
import numpy as np

img = np.zeros((100, 100), np.uint8)
cv2.rectangle(img, (30, 30), (70, 70), 255, -1)
f = img.astype(np.float32)

# Harris by hand: R = det(M) - k trace(M)^2, with M summed over a Gaussian window.
ix = cv2.Sobel(f, cv2.CV_32F, 1, 0, ksize=3)
iy = cv2.Sobel(f, cv2.CV_32F, 0, 1, ksize=3)
w = lambda a: cv2.GaussianBlur(a, (0, 0), 1.5)
a, b, c = w(ix * ix), w(ix * iy), w(iy * iy)
k = 0.04
R = (a * c - b * b) - k * (a + c) ** 2

print("R at corner (30,30):", f"{R[30, 30]:.2e}")
print("R on top edge (30,50):", f"{R[30, 50]:.2e}   (negative: one large eigenvalue)")
print("R in flat area (50,50):", f"{R[50, 50]:.2e}")
ys, xs = np.where(R > 0.3 * R.max())
print("pixels above 0.3 Rmax cluster near corners:", sorted({(int(round(y / 10) * 10), int(round(x / 10) * 10)) for y, x in zip(ys, xs)}))

# OpenCV equivalents
H = cv2.cornerHarris(f, 3, 3, k)
print("cv2.cornerHarris max at:", np.unravel_index(H.argmax(), H.shape))
pts = cv2.goodFeaturesToTrack(img, maxCorners=4, qualityLevel=0.1, minDistance=10)
print("Shi-Tomasi corners:", sorted(map(tuple, pts.reshape(-1, 2).astype(int).tolist())))
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>The image is one white square. <code>a, b, c</code> are the window-summed products <M>{String.raw`I_u^2, I_u I_v, I_v^2`}</M> (a Gaussian window instead of a box), the three distinct entries of <M>M</M>.</Walk.Step>
        <Walk.Step>The response at a square corner is +5.4e10, on a straight edge it is −9.9e9 and in the flat interior it is exactly 0.</Walk.Step>
        <Walk.Step>Thresholding at 0.3 of the maximum leaves four clusters, at the four corners. <code>cv2.cornerHarris</code> and <code>cv2.goodFeaturesToTrack</code> find the same four points.</Walk.Step>
      </Walk>

      <H3>Descriptors: SIFT and ORB</H3>
      <p>
        A keypoint says <em>where</em>. A <Term id="feature-descriptor">descriptor</Term> says <em>what it looks like</em>, as a fixed-length vector, so that the same physical point gets similar vectors in two photos. Good descriptors are invariant to the things that change between photos (scale, in-plane rotation, brightness) and discriminative enough that different points get different vectors.
      </p>
      <p>
        <strong>SIFT</strong> takes the patch at the keypoint's scale, estimates a dominant orientation from a histogram of gradient directions, and rotates the patch to it. It then splits the patch into a 4 × 4 grid and, in each cell, builds an 8-bin histogram of gradient orientations weighted by magnitude. That is <M>{String.raw`4 \times 4 \times 8 = 128`}</M> numbers, normalized to resist brightness changes. Descriptors are compared with L2 distance. Gradients, not raw intensities, make it robust to brightness shifts, and the histograms tolerate small misregistration.
      </p>
      <p>
        <strong>ORB</strong> pairs an oriented FAST detector with <em>rotated BRIEF</em>: 256 pairs of pixel locations are sampled in the patch (rotated by the keypoint angle), and each pair contributes one bit, whether the first pixel is darker than the second. The result is a 256-bit string, 32 bytes. Comparison is <Term id="hamming-distance">Hamming distance</Term>: XOR two strings and count the 1 bits, a handful of integer instructions. ORB is much faster than SIFT and small enough to index millions of descriptors, at some cost in robustness to large viewpoint and scale changes.
      </p>
      <Fig caption={<><strong>Two ways to describe a patch.</strong> SIFT summarizes gradient directions in a grid (128 floats, 512 bytes). ORB records the outcome of 256 intensity comparisons (32 bytes).</>}>
        <DescriptorFig />
      </Fig>
      <Table label="SIFT versus ORB">
        <thead><tr><th></th><th>SIFT</th><th>ORB</th></tr></thead>
        <tbody>
          <tr><td>Descriptor</td><td>128 floats (512 B)</td><td>256 bits (32 B)</td></tr>
          <tr><td>Distance</td><td>L2 (<code>cv2.NORM_L2</code>)</td><td>Hamming (<code>cv2.NORM_HAMMING</code>)</td></tr>
          <tr><td>Scale invariance</td><td>yes, DoG scale space</td><td>yes, image pyramid</td></tr>
          <tr><td>Speed</td><td>slower</td><td>much faster</td></tr>
          <tr><td>Robustness</td><td>higher</td><td>a little lower</td></tr>
          <tr><td>Create</td><td><code>cv2.SIFT_create()</code></td><td><code>cv2.ORB_create(nfeatures=1000)</code></td></tr>
        </tbody>
      </Table>
      <p>
        <strong>Matching.</strong> The brute-force matcher (<code>cv2.BFMatcher</code>) compares every descriptor in image 1 with every one in image 2. FLANN replaces it with an approximate nearest-neighbor index for large sets. Taking the nearest neighbor alone produces many false matches, because a keypoint in image 1 may simply not exist in image 2. <em>Lowe's <Term id="lowe-ratio-test">ratio test</Term></em> asks whether the best match is clearly better than the second best: keep it only if <code>best.distance &lt; 0.75 * second.distance</code>. A true match has one good neighbor; a false one has several equally mediocre ones. Alternatively, <code>crossCheck=True</code> keeps pairs that are each other's nearest neighbor, but then you cannot use <code>knnMatch</code> with <M>{String.raw`k = 2`}</M>.
      </p>
      <Code lang="python" file="descriptors.py">{String.raw`
import cv2
import numpy as np

rng = np.random.default_rng(0)
img = np.full((300, 400), 100, np.uint8)
for _ in range(150):
    x, y = int(rng.integers(0, 380)), int(rng.integers(0, 280))
    cv2.rectangle(img, (x, y), (x + int(rng.integers(6, 30)), y + int(rng.integers(6, 30))), int(rng.integers(20, 240)), -1)
img = cv2.GaussianBlur(img, (0, 0), 1.0)
# second view: rotated 30 degrees and scaled 0.8, brightness +20
M = cv2.getRotationMatrix2D((200, 150), 30, 0.8)
img2 = cv2.convertScaleAbs(cv2.warpAffine(img, M, (400, 300), borderValue=100), alpha=1.0, beta=20)

sift = cv2.SIFT_create()
orb = cv2.ORB_create(nfeatures=800)
ks, ds = sift.detectAndCompute(img, None)
ko, do = orb.detectAndCompute(img, None)
print("SIFT descriptor:", ds.shape, ds.dtype, f"-> {ds[0].nbytes} bytes each")
print("ORB  descriptor:", do.shape, do.dtype, f"-> {do[0].nbytes} bytes each = {do.shape[1] * 8} bits")

# Hamming distance by hand: XOR then popcount
a, b = do[0], do[1]
print("Hamming(0,1) by hand:", int(np.unpackbits(a ^ b).sum()), " cv2:", int(cv2.norm(a, b, cv2.NORM_HAMMING)))

def ratio_matches(det, norm):
    k1, d1 = det.detectAndCompute(img, None)
    k2, d2 = det.detectAndCompute(img2, None)
    knn = cv2.BFMatcher(norm).knnMatch(d1, d2, k=2)
    good = []
    for m, n in knn:
        if m.distance < 0.75 * n.distance:                 # Lowe's ratio test
            good.append(m)
    # ground truth: where does keypoint i of image 1 land under the known warp?
    p1 = np.float32([k1[m.queryIdx].pt for m in good])
    p2 = np.float32([k2[m.trainIdx].pt for m in good])
    pred = cv2.transform(p1.reshape(-1, 1, 2), M).reshape(-1, 2)
    correct = np.linalg.norm(pred - p2, axis=1) < 3
    return len(knn), len(good), int(correct.sum())

for name, det, norm in [("SIFT", sift, cv2.NORM_L2), ("ORB", orb, cv2.NORM_HAMMING)]:
    n, g, c = ratio_matches(det, norm)
    print(f"{name:4s}: {n} queries, {g} pass the ratio test, {c} of them land within 3 px of the true position ({c / max(g, 1):.0%})")
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>The second image is the first rotated by 30 degrees, scaled by 0.8 and brightened by 20 levels, using a known affine warp <code>M</code>.</Walk.Step>
        <Walk.Step>The shapes confirm the sizes: SIFT gives 339 rows of 128 float32 values (512 bytes each), ORB gives 783 rows of 32 <code>uint8</code> (256 bits). The Hamming distance computed by hand with XOR and bit counting agrees with <code>cv2.norm(..., NORM_HAMMING)</code>.</Walk.Step>
        <Walk.Step><code>knnMatch(d1, d2, k=2)</code> returns the two nearest neighbors per query, which the ratio test needs. 248 SIFT matches and 388 ORB matches pass at 0.75.</Walk.Step>
        <Walk.Step>Because we know the warp, we can grade the matches: 246 of 248 SIFT matches (99 percent) and 377 of 388 ORB matches (97 percent) land within 3 px of the true position. The ratio test removes most wrong matches but not all, which is why the next steps (homography and RANSAC) exist.</Walk.Step>
      </Walk>
      <p>
        Learned features (SuperPoint with LightGlue) beat both when the view changes a lot or the lighting differs; <Link to="/course/03-multi-view-geometry#where-learning-takes-over">module 03</Link> covers where.
      </p>

      <ReadingPaper
        paper="Distinctive Image Features from Scale-Invariant Keypoints (Lowe, IJCV 60(2), 2004)"
        href="https://www.cs.ubc.ca/~lowe/papers/ijcv04.pdf"
        read={[
          <>Section 3 (scale-space extrema): Figure 1 (a ladder of Gaussians and their differences) and Figure 2 (a point compared with its 26 neighbors across space and scale), which is the DoG idea of this page.</>,
          <>Sections 5 and 6.1: the 36-bin orientation histogram and Figure 7, the 4 × 4 grid of 8-bin gradient histograms that makes the 128 numbers.</>,
          <>Section 7.1 with Figure 11: why the distance ratio, not the distance itself, separates right matches from wrong ones.</>,
        ]}
        skip={[
          <>Section 2 (related research) and Section 4 (sub-pixel localization and edge rejection) until you need them.</>,
          <>Sections 7.2 to 7.4 and 8 (nearest-neighbor indexing, Hough clustering, affine pose, recognition examples): they build an object recognizer on top of the features, and this course uses RANSAC instead.</>,
        ]}
        notation={[
          [<M key="a">{String.raw`(x, y)`}</M>, <M key="a2">{String.raw`(u, v)`}</M>, 'pixel coordinates; the paper writes column then row as x, y'],
          [<M key="b">{String.raw`L(x, y, \sigma)`}</M>, <M key="b2">{String.raw`G_\sigma * I`}</M>, 'the image blurred with a Gaussian of scale sigma'],
          [<M key="c">{String.raw`D(x, y, \sigma)`}</M>, <M key="c2">{String.raw`G_{k\sigma} * I - G_\sigma * I`}</M>, 'difference of Gaussians, whose extrema in space and scale are the keypoints'],
          [<M key="d">{String.raw`m(x, y),\ \theta(x, y)`}</M>, <M key="d2">{String.raw`\lVert \nabla I \rVert,\ \theta`}</M>, 'gradient magnitude and orientation, from pixel differences of L (equation 4 here)'],
          ['r, n', '8, 4', 'orientation bins per histogram and the n × n grid of histograms; descriptor size is r n² = 128'],
        ]}
        keyFigure={<p>Figure 11 (Section 7.1). It plots, for correct and incorrect matches, how often each ratio of closest to second-closest distance occurs. Look at how little the two curves overlap below about 0.8: that gap is the whole reason the ratio test works. This page uses 0.75, a common OpenCV value, a little stricter than the paper's 0.8.</p>}
        claims={[
          ['Rejecting matches whose distance ratio is above 0.8 removes 90% of the false matches and loses fewer than 5% of the correct ones.', 'Section 7.1 and Figure 11: a database of 40,000 keypoints, a 30 degree depth rotation and 2% image noise.'],
          ['A 4 × 4 grid with 8 orientations is the best descriptor size.', 'Figure 8 (Section 6.2): correct nearest-neighbor matches rise up to that size and then fall, for a 50 degree viewpoint change with 4% noise.'],
          ['Matching stays above 50% accuracy out to a 50 degree change of viewpoint.', 'Section 6.3 and Figure 9, for a plane rotated in depth.'],
        ]}
      />

      <GoDeeper to="/course/07b-tracking-and-3d-from-motion#sparse-correspondence-and-invariant-descriptors">The advanced page explains what makes a descriptor invariant and connects sparse matching to dense motion estimation.</GoDeeper>

      <H3>Homography</H3>
      <p>
        A <em><Term id="homography">homography</Term></em> is the 3 × 3 matrix that maps pixels of one image to pixels of another when the two images see the same <em>plane</em>, or when the camera only rotates. In homogeneous coordinates, <M>{String.raw`\mathbf{x}' \simeq H \mathbf{x}`}</M>, with <M>{String.raw`\simeq`}</M> meaning equal up to a nonzero scale. Scale does not matter, so <M>H</M> has 9 − 1 = 8 degrees of freedom. Setting <M>{String.raw`H_{33} = 1`}</M> fixes the scale when that entry is nonzero.
      </p>
      <Math label="(7)">{String.raw`\begin{bmatrix} u' \\ v' \\ 1 \end{bmatrix} \simeq \begin{bmatrix} h_1 & h_2 & h_3 \\ h_4 & h_5 & h_6 \\ h_7 & h_8 & h_9 \end{bmatrix} \begin{bmatrix} u \\ v \\ 1 \end{bmatrix}, \qquad u' = \frac{h_1 u + h_2 v + h_3}{h_7 u + h_8 v + h_9}, \quad v' = \frac{h_4 u + h_5 v + h_6}{h_7 u + h_8 v + h_9}`}</Math>
      <p>
        Where does it come from? Following <Link to="/course/01-image-formation">module 01</Link>, a world plane <M>{String.raw`n^\top X_1 = d`}</M> (unit normal <M>n</M> in camera-1 coordinates, distance <M>{String.raw`d > 0`}</M>) seen by two cameras with <M>{String.raw`X_2 = R X_1 + t`}</M> induces
      </p>
      <Math label="(8)">{String.raw`H = K_2 \Big( R + \frac{t\, n^\top}{d} \Big) K_1^{-1}`}</Math>
      <p>
        For a camera that only rotates (<M>{String.raw`t = 0`}</M>) this reduces to <M>{String.raw`H = K_2 R K_1^{-1}`}</M> for any scene depth, which is why you can stitch a panorama from a rotating phone. For a planar target at <M>{String.raw`Z_w = 0`}</M> seen by one camera, <M>{String.raw`H = K[r_1\; r_2\; t]`}</M>, the matrix Zhang's calibration uses.
      </p>
      <Note kind="warn" label="Convention check">
        <p>Equation (8) is the course convention: points map from image 1 to image 2, <M>{String.raw`X_2 = R X_1 + t`}</M>, and the plane is <M>{String.raw`n^\top X_1 = d`}</M>. Some references write <M>{String.raw`R - t n^\top/d`}</M> because they define the plane as <M>{String.raw`n^\top X + d = 0`}</M>. The sign follows the plane convention, so check which one a source uses.</p>
      </Note>
      <p>
        <strong>Estimating H: the <Term id="dlt">DLT</Term>.</strong> Each correspondence <M>{String.raw`(x, y) \to (u, v)`}</M> gives two linear equations in the 9 entries of <M>H</M>, after clearing the denominator:
      </p>
      <Math>{String.raw`\begin{bmatrix} -x & -y & -1 & 0 & 0 & 0 & ux & uy & u \\ 0 & 0 & 0 & -x & -y & -1 & vx & vy & v \end{bmatrix} \mathbf{h} = \mathbf{0}`}</Math>
      <p>
        Four pairs give 8 equations, exactly enough for 8 unknowns up to scale. Stack them into <M>{String.raw`A\mathbf{h} = 0`}</M> and take the singular vector of <M>A</M> with the smallest singular value (the last row of <M>{String.raw`V^\top`}</M> in the SVD). With more than four pairs the same SVD gives the least-squares solution. <em><Term id="hartley-normalization">Normalize the coordinates</Term> first</em> (shift to zero mean, scale so the mean distance from the origin is <M>{String.raw`\sqrt{2}`}</M>), because raw pixel coordinates up to 4000 make <M>A</M> badly conditioned.
      </p>
      <Note kind="key" label="Result and intuition: the smallest singular vector">
        <p>
          <strong>Result.</strong> The best <M>{String.raw`\mathbf{h}`}</M> is the last column of <M>V</M> in <M>{String.raw`A = U \Sigma V^\top`}</M>. <strong>Intuition.</strong> We want <M>{String.raw`A\mathbf{h} = 0`}</M>, but noisy matches make that impossible, so we ask for the unit vector (<M>{String.raw`\lVert\mathbf{h}\rVert = 1`}</M>, which rules out the useless answer <M>{String.raw`\mathbf{h} = 0`}</M>) for which <M>{String.raw`\lVert A\mathbf{h}\rVert`}</M> is as small as possible. The SVD finds it directly: <M>A</M> stretches space by the singular values in <M>{String.raw`\Sigma`}</M> along the perpendicular directions in the columns of <M>V</M>, and the direction stretched least is the one for the smallest singular value. That stretch is the leftover error. With four exact pairs it is 0 and <M>{String.raw`\mathbf{h}`}</M> solves the equations exactly. Refreshers: <a href={laHref('/course/12a-svd')}>the SVD</a>, <a href={laHref('/course/12b-using-the-svd')}>using the SVD</a> (this exact homogeneous least-squares problem) and <a href={laHref('/course/07-least-squares')}>least squares</a>.
        </p>
      </Note>
      <GoesWrong
        title="A homography fitted on raw pixel coordinates"
        symptom={<>A hand-written DLT works on your 640 × 480 test image and drifts on a 4000 × 3000 photo. Example: 12 matches inside a 300 px patch of a 4000 × 3000 image, 0.3 px of noise. The condition number of <M>A</M> is 4.9e10 on raw pixels and 840 after normalization, and the median error inside the patch is 2.1 px against 0.2 px.</>}
        cause={<>The columns of <M>A</M> mix entries of size 1, about 4000 (a pixel coordinate) and about 16,000,000 (a product of two coordinates). The SVD then treats the large columns as the only information and the small ones as noise.</>}
        fix={<>Normalize both point sets first (zero mean, mean distance <M>{String.raw`\sqrt{2}`}</M>), solve, then undo it as <code>dlt()</code> below does. <code>cv2.findHomography</code> already does this internally (0.26 px on the same data), so the bug appears in your own DLT, or in code ported from a paper's pseudocode.</>}
      />
      <p>
        With a perfect set of matches that is the whole story: <code>cv2.getPerspectiveTransform</code> for exactly 4 points, <code>cv2.findHomography</code> for more, and <code>cv2.warpPerspective(img, H, size)</code> to map a source image forward with <M>H</M>. Real matches contain outliers, and a least-squares fit to them is garbage. The next section fixes that. Uses: rectifying a shelf bay so products become rectangles, document scanning, panorama stitching, and mapping ground-plane pixels to a floor plan.
      </p>
      <Code lang="python" file="homography_dlt.py">{String.raw`
import cv2
import numpy as np

# Four correspondences: a 100x60 rectangle seen as a skewed quadrilateral.
src = np.array([[0, 0], [100, 0], [100, 60], [0, 60]], float)
dst = np.array([[12, 8], [110, 20], [98, 80], [5, 70]], float)

def dlt(src, dst):
    # Hartley normalization: centre at 0, mean distance sqrt(2)
    def norm_T(p):
        c = p.mean(0); s = np.sqrt(2) / np.linalg.norm(p - c, axis=1).mean()
        return np.array([[s, 0, -s * c[0]], [0, s, -s * c[1]], [0, 0, 1]])
    Ts, Td = norm_T(src), norm_T(dst)
    ps = (np.c_[src, np.ones(len(src))] @ Ts.T)[:, :2]
    pd = (np.c_[dst, np.ones(len(dst))] @ Td.T)[:, :2]
    rows = []
    for (x, y), (u, v) in zip(ps, pd):
        rows.append([-x, -y, -1, 0, 0, 0, u * x, u * y, u])      # two equations per pair
        rows.append([0, 0, 0, -x, -y, -1, v * x, v * y, v])
    A = np.array(rows)
    h = np.linalg.svd(A)[2][-1]                                  # last right singular vector
    H = np.linalg.inv(Td) @ h.reshape(3, 3) @ Ts                 # undo the normalization
    return H / H[2, 2]

H = dlt(src, dst)
H_cv = cv2.getPerspectiveTransform(src.astype(np.float32), dst.astype(np.float32))
print("H (DLT):\n", np.round(H, 4))
print("max |H_dlt - H_cv2| =", float(np.abs(H - H_cv / H_cv[2, 2]).max()))

# Transfer the four points and check the residual.
p = np.c_[src, np.ones(4)] @ H.T
print("reprojection error (px):", np.abs(p[:, :2] / p[:, 2:] - dst).max())

# Rectify: warp a synthetic photo so the quadrilateral becomes an upright 100x60 rectangle.
photo = np.zeros((100, 130), np.uint8)
cv2.fillConvexPoly(photo, dst.astype(np.int32), 180)
Hinv = np.linalg.inv(H)                                           # photo -> rectified
rect = cv2.warpPerspective(photo, Hinv, (100, 60))
print("rectified mean value:", round(float(rect.mean()), 1), "(180 means the quad fills the output)")
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>The four source corners are a 100 × 60 rectangle. The destination is a skewed quadrilateral.</Walk.Step>
        <Walk.Step><code>norm_T</code> builds the Hartley normalization. Each pair adds the two rows of the matrix above to <code>A</code>, and <code>np.linalg.svd(A)[2][-1]</code> is the singular vector of the smallest singular value. The final line undoes the normalization (<M>{String.raw`H = T_d^{-1} H_n T_s`}</M>).</Walk.Step>
        <Walk.Step>The result is <M>{String.raw`H \approx \begin{bmatrix}1.006 & -0.112 & 12\\0.125 & 1.100 & 8\\0.0002 & 0.0009 & 1\end{bmatrix}`}</M>, equal to <code>cv2.getPerspectiveTransform</code> to 1e-14, with reprojection error 3e-14.</Walk.Step>
        <Walk.Step>Warping with <M>{String.raw`H^{-1}`}</M> maps the photo back to an upright 100 × 60 rectangle. The mean of the output is 179.4, so the quadrilateral fills almost the whole output.</Walk.Step>
      </Walk>
      <p>
        Now try it yourself. In the first mode the photo shows a shelf whose product rectangles are drawn in perspective. Drag the four corner handles onto the corners of the bay: the rectified view on the right updates through the DLT, and the dashed boxes are the target. The sliders and the arrow keys do the same without a mouse. Play glides the handles to the true corners. In the second mode the lab generates matches between two views related by a known <M>H</M>, adds the outlier fraction you choose, and runs <Term id="ransac">RANSAC</Term> step by step (more on that in the next section).
      </p>
      <HomographyLab />
      <p>
        See the same idea applied to a real store in <Link to="/deep/shelf/04-shelf-geometry">shelf geometry</Link>, and the plane-induced form again in <Link to="/course/03-multi-view-geometry#two-views-of-one-point">module 03</Link>.
      </p>
      <InTheWild title="Panorama stitching in OpenCV">
        <p>
          <code>cv2.Stitcher.create()</code> in its default panorama mode is this page's pipeline plus a few steps. In the OpenCV 4.x source, the default feature finder is ORB. The matcher, <code>BestOf2NearestMatcher</code>, keeps a match only when its distance is below 0.7 times the second-best distance (its <code>match_conf</code> of 0.3), then fits a homography between each overlapping pair with <code>findHomography</code> and RANSAC. A rotating camera is the pure-rotation case of the plane homography above, so the pairwise <M>H</M> is exact for any scene depth. The stitcher then refines the rotation of every image at once with bundle adjustment (<Link to="/course/03-multi-view-geometry#structure-from-motion">module 03</Link>), warps the images onto a sphere, chooses seams with a graph cut and blends with multi-band blending. Its <code>SCANS</code> mode swaps the homography for an affine model, for flat documents moved under a fixed camera.
        </p>
      </InTheWild>

      <H3>RANSAC</H3>
      <p>
        Least squares gives every point a vote proportional to its squared error, so a handful of gross mismatches can drag the fit anywhere. RANSAC (random sample consensus) inverts the logic: find the model that the <em>most points agree with</em>, and ignore the rest.
      </p>
      <Walk>
        <Walk.Step><strong>Sample</strong> a minimal set of matches, 4 for a homography.</Walk.Step>
        <Walk.Step><strong>Fit</strong> the model to that sample (the DLT above). Skip degenerate samples, for example 3 collinear points.</Walk.Step>
        <Walk.Step><strong>Count inliers</strong>: matches whose transfer error <M>{String.raw`\lVert H x - x' \rVert`}</M> is below a pixel threshold (3 px is typical).</Walk.Step>
        <Walk.Step><strong>Keep</strong> the model with the most inliers so far.</Walk.Step>
        <Walk.Step>After the loop, <strong>refit</strong> on all inliers of the best model with least squares.</Walk.Step>
      </Walk>
      <p>
        How many iterations? A quick probability refresher: if the draws are independent, the probability that all of them have some property is the product of the probabilities, as with several coin flips that must all land heads. Call <M>w</M> the inlier ratio, the fraction of matches that are <Term id="inlier">inliers</Term>. One match is an inlier with probability <M>w</M>, so one random sample of size <M>s</M> is all inliers with probability <M>{String.raw`w \cdot w \cdots w = w^s`}</M> (for <M>w = 0.5</M> and <M>s = 4</M>, one sample in 16; drawing without replacement from hundreds of matches is close enough to independent). After <M>N</M> iterations, the chance that every sample contained at least one outlier is <M>{String.raw`(1 - w^s)^N`}</M>. Demanding that this be at most <M>{String.raw`1 - p`}</M> gives
      </p>
      <Math label="(9)">{String.raw`N = \frac{\log(1 - p)}{\log(1 - w^s)}`}</Math>
      <p>
        With <M>{String.raw`p = 0.99`}</M>, <M>{String.raw`w = 0.5`}</M> and <M>{String.raw`s = 4`}</M>: <M>{String.raw`w^s = 0.0625`}</M>, <M>{String.raw`\log(0.01)/\log(0.9375) = 71.4`}</M>, so <strong>72 iterations</strong>. The count explodes as the inlier ratio drops, which is why the lab shows N live.
      </p>
      <Table label="Iterations for 99% confidence, s = 4 (homography) and s = 3 (affine)">
        <thead><tr><th>Inlier ratio w</th><th>N (s = 4)</th><th>N (s = 3)</th></tr></thead>
        <tbody>
          <tr><td className="num">0.9</td><td className="num">5</td><td className="num">4</td></tr>
          <tr><td className="num">0.7</td><td className="num">17</td><td className="num">11</td></tr>
          <tr><td className="num">0.6</td><td className="num">34</td><td className="num">19</td></tr>
          <tr><td className="num">0.5</td><td className="num">72</td><td className="num">35</td></tr>
          <tr><td className="num">0.3</td><td className="num">567</td><td className="num">169</td></tr>
          <tr><td className="num">0.2</td><td className="num">2876</td><td className="num">574</td></tr>
        </tbody>
      </Table>
      <p>
        You do not know <M>w</M> in advance. Practical implementations use an <em>adaptive</em> <M>N</M>: start with a large cap, and each time a better model is found, recompute <M>w</M> from its inlier count and shrink <M>N</M>. OpenCV's <code>findHomography</code> works this way, with <code>maxIters</code> capping it (2000 by default) and <code>confidence</code> set to 0.995. Variants improve on plain inlier counting. <em>MSAC</em> scores inliers by their error instead of a flat 1. <em>MAGSAC</em> marginalizes over the noise scale so the threshold matters less (<code>cv2.USAC_MAGSAC</code> selects it). <em>PROSAC</em> samples from the best-ranked matches first, which finds good models in far fewer iterations when matches are sorted by ratio-test quality. OpenCV's method flags are <code>cv2.RANSAC</code>, <code>cv2.LMEDS</code>, <code>cv2.RHO</code> and the USAC family.
      </p>
      <Note kind="warn" label="Failure modes">
        <p><strong>Degenerate samples.</strong> Three collinear points fit many homographies equally; the lab and every library reject them. <strong>Wrong threshold.</strong> Too tight (below the real noise) throws away true inliers, too loose lets wrong matches vote. A threshold of 1 to 3 px at full resolution is typical, and it scales with image size. <strong>Wrong plane.</strong> If a shelf photo also shows the floor and the ceiling, a homography fits one plane, and RANSAC may lock onto whichever has the most matches. The inlier ratio then looks fine while the geometry is wrong, so check where the inliers are.</p>
      </Note>
      <p>
        Below is the whole pipeline on a synthetic textured image warped by a known <M>H</M>: SIFT and ORB, <code>knnMatch</code> with the ratio test, <code>cv2.findHomography</code> with RANSAC at 3 px, and a comparison against the true <M>H</M>. The second snippet is RANSAC written out by hand with NumPy, on matches where 40 percent are replaced by random points.
      </p>
      <Code lang="python" file="match_h.py">{String.raw`
import cv2
import numpy as np

rng = np.random.default_rng(0)

# 1. A synthetic textured "shelf" image: random blobs and rectangles.
W, Hh = 480, 360
img = np.full((Hh, W), 90, np.uint8)
for _ in range(220):
    x, y = int(rng.integers(0, W)), int(rng.integers(0, Hh))
    w, h = int(rng.integers(8, 40)), int(rng.integers(8, 40))
    cv2.rectangle(img, (x, y), (x + w, y + h), int(rng.integers(20, 240)), -1 if rng.random() < 0.6 else 2)
img = cv2.GaussianBlur(img, (0, 0), 1.0)

# 2. Warp it with a KNOWN homography: rotation, scale and perspective.
c, s = np.cos(np.radians(12)), np.sin(np.radians(12))
H_true = np.array([[1.1 * c, -1.1 * s, 30],
                   [1.1 * s,  1.1 * c, -20],
                   [4e-4,    -2e-4,      1]], np.float64)
warped = cv2.warpPerspective(img, H_true, (W, Hh), borderValue=90)

def run(name, det, norm):
    k1, d1 = det.detectAndCompute(img, None)
    k2, d2 = det.detectAndCompute(warped, None)
    bf = cv2.BFMatcher(norm)                    # no crossCheck: knnMatch needs k=2
    knn = bf.knnMatch(d1, d2, k=2)
    good = [m for m, n in (p for p in knn if len(p) == 2) if m.distance < 0.75 * n.distance]
    src = np.float32([k1[m.queryIdx].pt for m in good]).reshape(-1, 1, 2)
    dst = np.float32([k2[m.trainIdx].pt for m in good]).reshape(-1, 1, 2)
    H, mask = cv2.findHomography(src, dst, cv2.RANSAC, 3.0)
    # error of the estimate: map the four image corners with both H's
    corners = np.float32([[0, 0], [W, 0], [W, Hh], [0, Hh]]).reshape(-1, 1, 2)
    err = np.linalg.norm(cv2.perspectiveTransform(corners, H) - cv2.perspectiveTransform(corners, H_true), axis=2)
    print(f"{name:5s} keypoints {len(k1)}/{len(k2)}  ratio-test matches {len(good)}  "
          f"RANSAC inliers {int(mask.sum())} ({mask.mean():.0%})  corner error {err.mean():.2f} px")
    return H

run("SIFT", cv2.SIFT_create(nfeatures=1000), cv2.NORM_L2)
H = run("ORB", cv2.ORB_create(nfeatures=1000), cv2.NORM_HAMMING)

# 3. Warp image 1 into image 2's frame with the estimate and compare to image 2.
back = cv2.warpPerspective(img, H, (W, Hh), borderValue=90)
valid = cv2.warpPerspective(np.full_like(img, 255), H_true, (W, Hh)) > 0
print("mean |warp(img, H_est) - warped| inside overlap:", round(float(np.abs(back.astype(int) - warped.astype(int))[valid].mean()), 2))
print("H_true / H_true[2,2]:\n", np.round(H_true, 5))
print("H_est  / H_est[2,2]:\n", np.round(H / H[2, 2], 5))
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>A seeded random scene of rectangles is blurred, and <code>H_true</code> (12 degree rotation, 1.1 scale, a bit of perspective) generates the second image.</Walk.Step>
        <Walk.Step>BFMatcher is created without <code>crossCheck</code> because <code>knnMatch(k=2)</code> needs it off. <code>NORM_L2</code> goes with SIFT and <code>NORM_HAMMING</code> with ORB.</Walk.Step>
        <Walk.Step><code>cv2.findHomography(src, dst, cv2.RANSAC, 3.0)</code> returns <M>H</M> and a mask of inliers. Note the order: <code>src</code> is image 1 and the result maps it to image 2, matching our convention.</Walk.Step>
        <Walk.Step>Results: SIFT keeps 518 matches and RANSAC accepts 485 (94 percent), with a mean error of 0.14 px at the four image corners. ORB keeps 461 and accepts 439 (95 percent), error 0.66 px. The estimated matrix agrees with the true one to two or three significant digits in every entry.</Walk.Step>
        <Walk.Step>The final line warps image 1 with the estimate and compares to image 2 inside the overlap: a mean absolute gray difference of 0.96.</Walk.Step>
      </Walk>
      <Code lang="python" file="ransac_from_scratch.py">{String.raw`
import math
import numpy as np
import cv2

def iterations(p, w, s):
    return math.ceil(math.log(1 - p) / math.log(1 - w ** s))

print("N(p=0.99, w=0.5, s=4) =", iterations(0.99, 0.5, 4))
print("N(p=0.99, w=0.6, s=4) =", iterations(0.99, 0.6, 4))
print("N(p=0.99, w=0.3, s=4) =", iterations(0.99, 0.3, 4))
print("N(p=0.99, w=0.6, s=3) =", iterations(0.99, 0.6, 3), "(affine, 3 pairs)")

# Synthetic matches: 200 pairs under a known H, 40 percent replaced by random outliers.
rng = np.random.default_rng(3)
H_true = np.array([[1.05, 0.10, 12], [-0.08, 0.98, -7], [2e-4, 1e-4, 1]])
src = rng.uniform(0, 400, (200, 2))
hom = np.c_[src, np.ones(200)] @ H_true.T
dst = hom[:, :2] / hom[:, 2:]
dst += rng.normal(0, 0.5, dst.shape)
bad = rng.random(200) < 0.4
dst[bad] = rng.uniform(0, 400, (bad.sum(), 2))

def fit_h(a, b):
    return cv2.getPerspectiveTransform(a.astype(np.float32), b.astype(np.float32))

def transfer_error(H, a, b):
    p = np.c_[a, np.ones(len(a))] @ H.T
    return np.linalg.norm(p[:, :2] / p[:, 2:] - b, axis=1)

w = 1 - bad.mean()
N = iterations(0.99, w, 4)
best, best_in = None, np.zeros(200, bool)
for _ in range(N):
    idx = rng.choice(200, 4, replace=False)
    try:
        H = fit_h(src[idx], dst[idx])
    except cv2.error:
        continue
    inl = transfer_error(H, src, dst) < 3.0
    if inl.sum() > best_in.sum():
        best, best_in = H, inl
H_ref, _ = cv2.findHomography(src[best_in], dst[best_in], 0)          # refit on all inliers
print(f"true inlier ratio {w:.2f}, N = {N}, best consensus {best_in.sum()} points, "
      f"{(best_in & ~bad).sum()} of them true inliers")
print("refit error on all true inliers (px): ", round(float(transfer_error(H_ref, src[~bad], dst[~bad]).mean()), 2))
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>Equation (9) in four lines: 72 for <M>{String.raw`w = 0.5`}</M>, 34 for 0.6, 567 for 0.3, and only 19 for an affine model that needs 3 pairs at <M>{String.raw`w = 0.6`}</M>.</Walk.Step>
        <Walk.Step>200 matches, 40 percent replaced by uniform noise, so the true inlier ratio is 0.62 and the formula gives <M>{String.raw`N = 28`}</M>. The loop draws 4 pairs, fits with <code>getPerspectiveTransform</code>, and keeps the largest consensus set: 102 points, all of them true inliers.</Walk.Step>
        <Walk.Step>The final refit on those 102 points with plain least squares (<code>method=0</code>) gives a mean error of 0.62 px on the true inliers, close to the 0.5 px noise we added. That refit is what makes the answer accurate; the best 4-point model alone would be noisier.</Walk.Step>
      </Walk>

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
        <em><Term id="connected-components">Connected components</Term></em> then labels each separate blob. <code>cv2.connectedComponentsWithStats</code> returns, per label, the bounding box, the area in pixels and the centroid. Connectivity matters: with 8-connectivity, diagonal neighbors join, with 4-connectivity they do not, so two squares touching at a corner are one object or two. <code>cv2.findContours</code> goes one step further and returns each blob's boundary as a polygon you can measure (<code>contourArea</code>, <code>arcLength</code>, <code>minAreaRect</code>). Typical uses: counting blobs, dropping regions below an area, and turning a semantic mask into separate instances with measurements (see <Link to="/course/06-segmentation">module 06</Link>).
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
          <li>Choose the descriptor with its distance: SIFT with L2, ORB with Hamming. Apply the ratio test (0.7 to 0.8) before anything else, and expect some wrong matches to survive it.</li>
          <li>Never fit a homography to raw matches. Use RANSAC with a pixel threshold of 1 to 3 px at your image size, then refit on the inliers, and check where the inliers lie in the image.</li>
          <li>Clean masks with opening and closing and count components with an area filter before you trust a blob count.</li>
        </ul>
      </Note>

      <TryIt>
        <li>In the kernel playground, type your own kernel: set the center to 0.5 and the eight neighbors to 0.0625 so the sum is 1 again. How does the blur compare with the box blur, and does the readout still say separable?</li>
        <li>Set the kernel to Sobel x and click a pixel on the disk's left edge. Predict the sign of the dot product, then tick the flip toggle and check.</li>
        <li>In the homography lab, drag one handle far off and watch the rectified shelf bend. Then switch to RANSAC mode, raise the outlier fraction to 70 percent and press Play. Does the best model after 60 iterations contain mostly true inliers? Compare with the iteration count N in the readout.</li>
        <li>In <code>match_h.py</code> change the ratio test from 0.75 to 0.95 and the RANSAC threshold from 3.0 to 0.3. How do the inlier counts change, and why?</li>
        <li>In <code>filters.py</code> change the bilateral <code>sigmaColor</code> from 50 to 200 and watch the PSNR fall toward the Gaussian's.</li>
      </TryIt>

      <FurtherReading
        items={[
          { title: 'Fischler and Bolles, Random Sample Consensus (Communications of the ACM, 1981)', href: 'https://www.sri.com/publication/artificial-intelligence-pubs/random-sample-consensus-a-paradigm-for-model-fitting-with-applications-to-image-analysis-and-automated-cartography/', why: 'the original RANSAC paper; short, and the first pages already contain the whole idea.' },
          { title: 'OpenCV tutorial: Feature Matching + Homography to find Objects', href: 'https://docs.opencv.org/4.x/d1/de0/tutorial_py_feature_homography.html', why: 'this page\'s pipeline in about thirty lines on real photos, with the inlier mask drawn.' },
        ]}
      />

      <Checks>
        <Check q="Why is a 3×3 Gaussian applied as two 1D passes cheaper, and for which kernels does the trick fail?">
          <p>The 3 × 3 Gaussian is an outer product, <M>{String.raw`\tfrac14[1,2,1]^\top\cdot\tfrac14[1,2,1]`}</M>, so filtering rows and then columns equals the 2D filter. That costs 3 + 3 = 6 multiplies per pixel instead of 9, and the gap widens with size: 22 instead of 121 for an 11 × 11. The trick fails for any kernel that is not rank 1, such as the Laplacian <M>{String.raw`\begin{bmatrix}0&1&0\\1&-4&1\\0&1&0\end{bmatrix}`}</M> (rank 2, so it needs two separable terms), a general learned kernel, and nonlinear filters like the median and bilateral, which have no kernel at all.</p>
        </Check>
        <Check q="You match ORB features across two shelf photos and 40 percent of matches are wrong. How many RANSAC iterations does a 99 percent confidence need for a homography, and what changes if you drop to an affine-only model?">
          <p>The inlier ratio is <M>{String.raw`w = 0.6`}</M> and <M>{String.raw`s = 4`}</M>, so <M>{String.raw`w^4 = 0.1296`}</M> and <M>{String.raw`N = \log 0.01 / \log(1 - 0.1296) = 33.3`}</M>, which rounds up to 34 iterations. An affine model has 6 degrees of freedom and needs only 3 pairs (not 4): <M>{String.raw`w^3 = 0.216`}</M>, <M>{String.raw`N = 18.5`}</M>, so 19 iterations, almost half. The catch is that an affine map cannot represent perspective, so on a shelf photo taken at an angle the inliers shrink and the fit is biased, which can cost more than the iterations it saves.</p>
        </Check>
        <Check q="A Harris response is large along an edge but not at a corner on your image. What is the likely cause in the structure tensor, and which parameter would you check?">
          <p>A large positive response needs both eigenvalues of <M>M</M> large. If an edge scores high, the window is probably too small or the gradient estimate too noisy: with a tiny window the products <M>{String.raw`I_u^2, I_uI_v, I_v^2`}</M> do not average out, so noise inflates the second eigenvalue. Another cause is a <M>k</M> that is too small (0.04 to 0.06 is normal; at <M>{String.raw`k = 0`}</M> the response is just <M>{String.raw`\det M`}</M>, which is large for any strongly textured patch). Check the window size or Gaussian window <M>{String.raw`\sigma`}</M> (increase it), the Sobel aperture, and <M>k</M>. Also check that the image is not saturated or blocky from heavy compression.</p>
        </Check>
        <Check q="Why does cv2.filter2D with a Sobel x kernel give the opposite sign to a textbook convolution?">
          <p>Because <code>filter2D</code> computes correlation, not convolution. Correlation uses the kernel as written. Convolution flips it by 180 degrees. For an antisymmetric kernel like Sobel x, flipping turns <M>{String.raw`[-1, 0, 1]`}</M> into <M>{String.raw`[1, 0, -1]`}</M>, so the result changes sign: +760 becomes −760 in the worked figure. For symmetric kernels there is no difference.</p>
        </Check>
      </Checks>
    </div>
  )
}
