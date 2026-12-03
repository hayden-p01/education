import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InTheWild, M, Math, ReadingPaper, Refresher, Table, Term, TryIt } from '../../../components'
import { PyramidBandsFig } from '../widgets/a02a/Figs'
import { PyramidExplorer } from '../widgets/a02a/PyramidExplorer'
import { ResizeLab } from '../widgets/a02a/ResizeLab'
import '../styles/a02a.css'

export default function A02a_2PyramidsAndResizing() {
  return (
    <div className="a02a">
      <Refresher>
        <p>
          From <Link to="/course/02a-1-fourier-and-aliasing#sampling-and-aliasing">sampling and aliasing</Link>: keeping every <M>n</M>-th pixel folds frequencies above the new Nyquist limit down into low ones, and the cure is a low-pass filter <em>before</em> sampling. From <Link to="/course/02a-1-fourier-and-aliasing#the-convolution-theorem">the convolution theorem</Link>: a kernel multiplies each frequency by its response, so a Gaussian cuts cleanly and a box leaks sidelobes. The blur and subsample recipe of lesson <Link to="/course/02-1-filters-and-edges#filters-blur-sharpen-denoise">02.1</Link> is the building block used here.
        </p>
      </Refresher>
      <p>
        Once shrinking safely means blur then subsample, what happens if you do it again and again, and which resize call should a production pipeline actually use? This lesson builds image pyramids, a lossless split of an image into frequency bands, and then turns the frequency picture into rules for resizing.
      </p>
      <H3>Gaussian and Laplacian pyramids</H3>
      <p>
        <Link to="/course/02a-1-fourier-and-aliasing#sampling-and-aliasing">Sampling and aliasing</Link> gave a recipe for shrinking safely: blur, then drop every second pixel. Apply it repeatedly and you get a stack of images, each half the width of the one before. That stack is the <Term id="sig-gaussian-pyramid">Gaussian pyramid</Term>. Level 0 is the image. Level 1 is blurred and halved, level 2 does it again, and so on. A small <Term id="sig-low-pass">low-pass</Term> kernel is enough, since a single step only needs to remove the top half of the remaining frequencies, which is the <Term id="sig-nyquist">Nyquist</Term> rule from the last lesson. The standard choice is the binomial kernel <M>{String.raw`[1, 4, 6, 4, 1]/16`}</M>, a close cousin of a Gaussian, which is also what <code>cv2.pyrDown</code> uses.
      </p>
      <p>
        Each level holds a lower band of frequencies than the one before, but it also repeats everything in the lower bands. The <Term id="sig-laplacian-pyramid">Laplacian pyramid</Term> of Burt and Adelson (1983) removes the repetition. Define level <M>i</M> as what the blur removed:
      </p>
      <Math label="(4)">{String.raw`L_i = G_i - \operatorname{up}(G_{i+1})`}</Math>
      <p>
        Here <M>{String.raw`\operatorname{up}`}</M> is the reverse of the shrink step: insert zeros between pixels, blur, and multiply by 4 so flat areas keep their brightness. <M>{String.raw`L_i`}</M> is the difference of two blur levels, so it holds just the frequency band that step threw out, a band-pass picture. Its energy sits at edges and fine texture, and flat areas are near zero.
      </p>
      <PyramidBandsFig />
      <p>
        <b>Result.</b> The Laplacian levels plus the coarsest Gaussian level rebuild the image exactly: <M>{String.raw`G_i = L_i + \operatorname{up}(G_{i+1})`}</M> is equation (4) rearranged, so you start at the top and add one band at a time. <b>Intuition.</b> The pyramid is a lossless split into frequency bands, and since every step halves the size, it costs only about one third more storage than the image itself (<M>{String.raw`1 + 1/4 + 1/16 + \dots = 4/3`}</M> in 2D). Scale each band up or down separately and you have a filter that acts on detail at one scale at a time. The explorer uses a 32 pixel version of the price tag.
      </p>
      <PyramidExplorer />
      <TryIt label="Things to try">
        <li>Leave the gain at 1: the readout says the rebuilt image differs from the original by exactly 0.000. Nothing was lost in the split.</li>
        <li>Set the gain on the finest band L0 to 0. The barcode blurs out, and the outer corners of the spectrum, the highest frequencies, fade. Set it to 3 and edges sharpen into a halo, which is unsharp masking from lesson 02.1 done on one band.</li>
        <li>Zero the coarse band L2 and keep the fine ones. The overall shape is wrong but the edges of the label remain.</li>
      </TryIt>
      <Code lang="python" file="a02a_pyramid.py">{String.raw`
import cv2
import numpy as np

# A synthetic 128x128 "price tag": bright label, dark bars (a barcode), a soft shadow.
img = np.full((128, 128), 70, np.float32)
cv2.rectangle(img, (20, 30), (108, 98), 220, -1)
for i, x in enumerate(range(30, 100, 4)):
    cv2.rectangle(img, (x, 42), (x + (1 if i % 3 else 2), 80), 20, -1)
img = cv2.GaussianBlur(img, (0, 0), 1.0)

levels = 4
gauss = [img]
for _ in range(levels):
    gauss.append(cv2.pyrDown(gauss[-1]))                       # blur with a 5x5 binomial, keep every 2nd pixel
lap = [g - cv2.pyrUp(g_next, dstsize=g.shape[::-1]) for g, g_next in zip(gauss[:-1], gauss[1:])]
print("gaussian shapes", [g.shape for g in gauss])
print("laplacian band energy (std)", [round(float(l.std()), 2) for l in lap])

rec = gauss[-1]                                                 # start from the coarsest Gaussian level
for l in reversed(lap):
    rec = cv2.pyrUp(rec, dstsize=l.shape[::-1]) + l
print("reconstruction max error:", float(np.abs(rec - img).max()))

lap2 = [l.copy() for l in lap]; lap2[0] *= 0                   # drop the finest band (the barcode detail)
rec = gauss[-1]
for l in reversed(lap2):
    rec = cv2.pyrUp(rec, dstsize=l.shape[::-1]) + l
print("without the finest band, max change:", round(float(np.abs(rec - img).max()), 1))

# prints:
# gaussian shapes [(128, 128), (64, 64), (32, 32), (16, 16), (8, 8)]
# laplacian band energy (std) [12.32, 12.92, 18.75, 25.38]
# reconstruction max error: 0.0
# without the finest band, max change: 58.9
`}</Code>
      <p>
        Level shapes halve from 128 to 8, the band std values (12.3, 12.9, 18.8, 25.4 for L0 to L3) rise toward coarse levels because this tag is mostly large flat regions with sharp boundaries, and the reconstruction error is exactly 0.0 because each band is defined by the same <code>pyrUp</code> that reconstruction uses. Dropping the finest band changes pixels by up to 58.9 gray levels, around the barcode edges.
      </p>
      <ReadingPaper
        paper="The Laplacian Pyramid as a Compact Image Code (Burt and Adelson, IEEE Transactions on Communications, 1983)"
        href="https://persci.mit.edu/pub_abstracts/pyramid83_abs.html"
        read={[
          <><b>Introduction</b>: why neighbouring pixels are redundant, and the idea of predicting each pixel from a blurred copy and storing only the error.</>,
          <><b>The Gaussian Pyramid</b>, the subsections Gaussian Pyramid Generation and The Generating Kernel (Figure 1): REDUCE as a weighted sum, and the 5-tap kernel with its parameter <M>a</M>.</>,
          <><b>The Laplacian Pyramid</b>, subsections Laplacian Pyramid Generation and Decoding, with equations (3) and (4) and Figure 5.</>,
        ]}
        skip={[
          <>Equivalent Weighting Functions and Fast Filter: derivations of what one level equals as a single big filter.</>,
          <>Entropy and Quantization on a first pass: the compression bookkeeping (equation 5, bin sizes chosen by eye).</>,
          <>Progressive Transmission and the reference list: a nice application, not needed for the idea.</>,
        ]}
        notation={[
          [<M key="g">{String.raw`g_l`}</M>, <M key="G">{String.raw`G_i`}</M>, 'Gaussian pyramid level (blurred, reduced image)'],
          ['REDUCE, EXPAND', <><code>pyrDown</code>, <M key="u">{String.raw`\operatorname{up}`}</M></>, 'blur then drop every second pixel; interpolate back up (EXPAND includes the factor 4)'],
          [<M key="L">{String.raw`L_l = g_l - \mathrm{EXPAND}(g_{l+1})`}</M>, <M key="L2">{String.raw`L_i = G_i - \operatorname{up}(G_{i+1})`}</M>, 'band-pass level, equation (3) in the paper and (4) here'],
          [<M key="a">{String.raw`\hat w(0) = a,\ \hat w(\pm 1) = \tfrac14,\ \hat w(\pm 2) = \tfrac14 - \tfrac a2`}</M>, 'binomial [1, 4, 6, 4, 1]/16', 'the generating kernel; the binomial kernel is the case a = 3/8'],
        ]}
        keyFigure={<>Figure 5: the Gaussian levels (upper row) and Laplacian levels (lower row) of the same photo, each expanded back to full size. The lower row is the picture of a band-pass split: fine edges in <M>L_0</M>, coarser structure in later levels. Then equation (4), exact recovery by expanding and summing the levels.</>}
        claims={[
          ['The Laplacian levels rebuild the image exactly.', 'Equation (4): expand and sum all levels, or expand and add from the top down.'],
          ['The error image is cheaper to code than the image.', 'The "Lady" image has an entropy estimate of 7.57 bits per pixel; after the pyramid and quantization it is coded at 1.58 bits per pixel (Figure 8), and a second image at 0.73 bits per pixel.'],
          ['The code supports progressive transmission.', 'Reconstructing from the top levels alone needs only 0.03 bits per pixel for a coarse picture, and each lower level sharpens it (Figure 9).'],
          ['A Gaussian-like kernel is not the only choice.', 'The paper finds a = 0.4 closest to a Gaussian, while a = 0.6 gave the greatest entropy reduction (Figure 7).'],
        ]}
      />
      <InTheWild title="Pyramid blending stitches mosaics without seams">
        <p>
          Burt and Adelson's <Term id="sig-pyramid-blending">multiresolution spline</Term> (ACM Transactions on Graphics, 1983) splits two images into Laplacian bands, joins the bands separately along the seam, and adds the results. Low-frequency bands are blended over a wide strip and high-frequency bands over a short one, so the seam disappears in the smooth shading while the detail stays sharp. A single wide feather would ghost the fine detail instead. This multi-band blending is the standard way panorama and 360-degree video pipelines hide seams.
        </p>
      </InTheWild>
      <p>
        A pyramid also gives a continuous cousin. Blur an image with ever larger <M>{String.raw`\sigma`}</M> and you get a stack with a continuous scale parameter: <Term id="scale-space">scale space</Term>. Blob and keypoint detectors such as SIFT (<Link to="/course/02-2-features-and-homography#descriptors-sift-and-orb">lesson 02.2</Link>) look for features that stay strong across scales, so a feature's best scale tells you its size. The CNN feature pyramids of <Link to="/course/04-1-convolutional-networks#receptive-fields-and-feature-pyramids">lesson 04.1</Link> follow the same idea with learned features: coarse levels see big structure cheaply, fine levels keep detail.
      </p>

      <H3>In practice: resizing, aliasing and filtering</H3>
      <p>
        The rules follow from the frequency picture. Shrinking by a factor <M>n</M> moves the Nyquist limit down by <M>n</M>, so everything between the old and the new limit must be removed first. Look at it on a barcode.
      </p>
      <ResizeLab />
      <TryIt label="Things to try">
        <li>Method nearest, shrink 4x, period 5: the stripes survive as false stripes with a period of 5 output pixels. Switch to blur and they vanish.</li>
        <li>Slide the period up to 16 px. Now the stripes are below the new Nyquist and every method keeps them. Aliasing only hits detail that is too fine for the new grid.</li>
        <li>Switch on bars and use area average with a period equal to the shrink factor: the stripes cancel exactly, but a period of 5 at 4x leaves a partial residue. The box has sidelobes.</li>
      </TryIt>
      <p>
        Numbers from the same experiment in 2D (script below): stripes of period 6 pixels (0.167 cycles per pixel) shrunk 8x, where the new Nyquist limit is 0.0625. The correct result is a flat gray, so the residual contrast is the error.
      </p>
      <Table>
        <thead><tr><th>Method</th><th>Residual stripe contrast (gray levels)</th><th>Verdict</th></tr></thead>
        <tbody>
          <tr><td><code>INTER_NEAREST</code></td><td className="num">71.2</td><td>full-strength false stripes</td></tr>
          <tr><td><code>INTER_LINEAR</code> (cv2 default)</td><td className="num">62.2</td><td>does not prefilter when shrinking</td></tr>
          <tr><td><code>INTER_CUBIC</code></td><td className="num">73.9</td><td>same problem, with overshoot</td></tr>
          <tr><td><code>INTER_AREA</code></td><td className="num">15.6</td><td>box average: mostly fixed, sidelobes leak</td></tr>
          <tr><td>PyTorch bilinear, <code>antialias=True</code></td><td className="num">2.8</td><td>filter widened with the factor</td></tr>
          <tr><td>Gaussian blur, then subsample</td><td className="num">0.01</td><td>clean</td></tr>
        </tbody>
      </Table>
      <Code lang="python" file="a02a_resize_ablation.py">{String.raw`
import cv2
import numpy as np
import torch
import torch.nn.functional as F

# Vertical stripes with a period of 6 px (0.167 cycles/pixel), like a barcode seen up close.
H = W = 256
u = np.arange(W)
img = (127.5 + 100 * np.cos(2 * np.pi * u / 6.0))[None, :].repeat(H, 0).astype(np.float32)
print("source", img.shape, "stripe frequency", round(1 / 6, 3), "cycles/pixel")

n = 8                                        # shrink factor
out = (H // n, W // n)                       # 32 x 32; Nyquist after shrinking is 1/(2n) = 0.0625 c/px of the source
# Stripes at 0.167 c/px are far above the new Nyquist (0.0625), so a correct shrink leaves a flat 127.5.
ref = np.full(out, 127.5, np.float32)

def blur_then_subsample(x, n):
    blurred = cv2.GaussianBlur(x, (0, 0), 0.5 * n)          # sigma = n / 2
    return blurred[n // 2::n, n // 2::n]

results = {
    "nearest":            cv2.resize(img, out[::-1], interpolation=cv2.INTER_NEAREST),
    "bilinear (cv2)":     cv2.resize(img, out[::-1], interpolation=cv2.INTER_LINEAR),
    "cubic (cv2)":        cv2.resize(img, out[::-1], interpolation=cv2.INTER_CUBIC),
    "INTER_AREA":         cv2.resize(img, out[::-1], interpolation=cv2.INTER_AREA),
    "blur + subsample":   blur_then_subsample(img, n),
    "torch bilinear AA":  F.interpolate(torch.from_numpy(img)[None, None], size=out, mode="bilinear", antialias=True)[0, 0].numpy(),
}
print("output shape", ref.shape, " ideal output: flat gray 127.5")
for name, r in results.items():
    rmse = float(np.sqrt(((r - ref) ** 2).mean()))
    print(f"{name:18s} shape={r.shape}  RMSE vs flat 127.5 = {rmse:6.2f}   stripe contrast (std) = {r.std():6.2f}")

# prints:
# source (256, 256) stripe frequency 0.167 cycles/pixel
# output shape (32, 32)  ideal output: flat gray 127.5
# nearest            shape=(32, 32)  RMSE vs flat 127.5 =  71.26   stripe contrast (std) =  71.24
# bilinear (cv2)     shape=(32, 32)  RMSE vs flat 127.5 =  62.19   stripe contrast (std) =  62.19
# cubic (cv2)        shape=(32, 32)  RMSE vs flat 127.5 =  73.85   stripe contrast (std) =  73.85
# INTER_AREA         shape=(32, 32)  RMSE vs flat 127.5 =  15.55   stripe contrast (std) =  15.55
# blur + subsample   shape=(32, 32)  RMSE vs flat 127.5 =   0.01   stripe contrast (std) =   0.01
# torch bilinear AA  shape=(32, 32)  RMSE vs flat 127.5 =   2.81   stripe contrast (std) =   2.81
`}</Code>
      <p>
        So <b>shrink with <Term id="sig-area-interpolation"><code>cv2.INTER_AREA</code></Term> or an <Term id="sig-antialiased-resize">anti-aliased resize</Term></b> and not the default <code>INTER_LINEAR</code>. OpenCV documents INTER_AREA as a preferred method for decimation because it gives moire-free results; the table shows it is not perfect, since the box filter leaks, which is the sidelobe effect from <Link to="/course/02a-1-fourier-and-aliasing#the-convolution-theorem">the convolution theorem section</Link>. For enlarging, the defaults are fine, since nothing needs to be removed.
      </p>
      <InTheWild title="Resizing alone moves a published metric">
        <p>
          Parmar, Zhang and Zhu (arXiv 2104.11222, 2021) showed that low-level preprocessing, in particular resizing with a fixed-width filter that aliases, substantially changes GAN evaluation scores such as FID, and that different libraries resize differently. Two teams could report different numbers for the same generator because of the resize call. They released a reference implementation.
        </p>
      </InTheWild>
      <GoesWrong
        title="Trained with one resize, served with another"
        symptom={<>Offline validation looks fine. On the device, accuracy is a few points lower, mostly on small or textured items such as rice, tags and fabric.</>}
        cause={<>Training used one library's resize (an anti-aliased one) and deployment used another's cheap bilinear. The two feed the network different high-frequency content, so the model sees a mild distribution shift.</>}
        fix={<>Pin the resize in one shared function with its method and anti-alias setting, call it in training, evaluation and serving, and compare outputs once on a fixed image across the stack.</>}
      />
      <h4>Other practical points</h4>
      <p>
        <b>Choose resolution by the smallest object.</b> Resizing shrinks every object by the same factor. A 12 pixel price tag in a 4096 pixel photo is 3 pixels after a 4x shrink to 1024, and 3 pixels carry only the coarsest shape. Anti-aliasing does not fix this, because the information is below the grid's limit, not misplaced. The fixes are to run the detector on native-resolution tiles (see <Link to="/deep/shelf/02-dense-detection#resolution-and-tiling">resolution and tiling</Link> in the shelf case study), to raise the input size, or to crop the region of interest before resizing.
      </p>
      <p>
        <b>Food photos.</b> A phone photo of a plate, 4032 by 3024 pixels, shrunk to a 640 pixel model input is a factor of about 6. Fine regular textures such as rice, a checkered cloth or a printed menu are exactly what aliases. Use an anti-aliased resize once, in one place, and let the portion model see the same preprocessing at training and serving time.
      </p>
      <p>
        <b>Big kernels.</b> For a blur with a kernel more than about 11 by 11 use an FFT-based routine; for small kernels stay direct. <b>Subsampling labels.</b> Masks and class maps are not images: use nearest for them, since averaging class ids invents classes.
      </p>
      <Table>
        <thead><tr><th>Situation</th><th>Default</th><th>Why</th></tr></thead>
        <tbody>
          <tr><td>Shrink a photo for a model</td><td><code>INTER_AREA</code> or anti-aliased resize</td><td>removes frequencies above the new Nyquist limit</td></tr>
          <tr><td>Shrink by 8x or more</td><td>Gaussian blur, <M>{String.raw`\sigma \approx n/2`}</M>, then subsample</td><td>the box leaks sidelobes at large factors</td></tr>
          <tr><td>Enlarge</td><td>bilinear or bicubic</td><td>nothing to remove</td></tr>
          <tr><td>Shrink a mask or label map</td><td>nearest</td><td>averaging class ids makes up classes</td></tr>
          <tr><td>Small objects vanish</td><td>tile at native resolution, or raise the input size</td><td>information below the grid limit cannot be recovered</td></tr>
          <tr><td>Strided CNN layer, shift sensitivity</td><td>BlurPool or a blurred stride (<Link to="/course/02a-1-fourier-and-aliasing#sampling-and-aliasing">see 02A.1</Link>)</td><td>same low-pass-before-sampling rule</td></tr>
          <tr><td>Kernel larger than about 11 by 11</td><td>FFT convolution</td><td>cost does not grow with the kernel</td></tr>
        </tbody>
      </Table>
      <FurtherReading
        items={[
          { title: 'Burt and Adelson, "A Multiresolution Spline with Application to Image Mosaics" (1983)', href: 'https://persci.mit.edu/pub_pdfs/spline83.pdf', why: 'Short and readable: the pyramid, and why blending bands separately hides seams.' },
          { title: 'Parmar, Zhang and Zhu, "On Aliased Resizing and Surprising Subtleties in GAN Evaluation"', href: 'https://arxiv.org/abs/2104.11222', why: 'A concrete case of resize libraries disagreeing, with pictures.' },
        ]}
      />
      <Checks>
        <Check q="A 128 by 128 image gets a four-level Laplacian pyramid plus the coarsest Gaussian level, with shapes 128, 64, 32, 16 and 8 pixels wide. How many values are stored in total, how does that compare with the image, and is anything lost?">
          <p>The levels hold <M>{String.raw`128^2 + 64^2 + 32^2 + 16^2 + 8^2 = 16384 + 4096 + 1024 + 256 + 64 = 21824`}</M> values. The image has 16384, so the pyramid is 1.33 times larger, close to the limit <M>{String.raw`1 + 1/4 + 1/16 + \dots = 4/3`}</M>. Nothing is lost: each band is defined as <M>{String.raw`G_i - \operatorname{up}(G_{i+1})`}</M>, and rebuilding from the top adds exactly what was subtracted, so the reconstruction error is 0.</p>
        </Check>
        <Check q="You shrink a fabric photo 12x with INTER_AREA and still see faint stripes in the output. Why does a box average leave them, and what do you change?">
          <p>A box average has a frequency response with sidelobes, as in the convolution theorem. It cancels stripes whose period matches the box exactly, but at other periods it passes a fraction of frequencies that sit above the new Nyquist limit, and those fold down as faint false stripes. Switch to a filter that falls off cleanly: Gaussian blur with <M>{String.raw`\sigma \approx n/2 = 6`}</M> and then subsample, or a framework resize with its anti-alias option on, which widens the filter with the factor.</p>
        </Check>
        <Check q="Your detector misses 12 pixel objects after you resize 4096 pixel images to 1024. Estimate their size after resizing and give two fixes.">
          <p>The factor is 4, so a 12 pixel object becomes 3 pixels. Anti-aliasing cannot help, because this is a loss of detail, not an aliasing artifact. Fix one: run the detector on native-resolution tiles with overlap and merge the boxes. Fix two: raise the input size (for example 2048, giving 6 pixels) or crop the shelf region before resizing so the objects keep their size. A third: retrain at the new scale with anchors and features suited to 3 pixel objects, which usually helps less than keeping resolution.</p>
        </Check>
      </Checks>
    </div>
  )
}
