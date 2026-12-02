import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term, TryIt, Walk } from '../../../components'
import { AliasingExplorer } from '../widgets/a02a/AliasingExplorer'
import { FilterShapesFig, Gratings2DFig, KernelResponseFig, PyramidBandsFig, ReplicasFig, SinusoidAnatomyFig, TwoPlaneFig } from '../widgets/a02a/Figs'
import { FrequencyPlayground } from '../widgets/a02a/FrequencyPlayground'
import { PyramidExplorer } from '../widgets/a02a/PyramidExplorer'
import { ResizeLab } from '../widgets/a02a/ResizeLab'
import '../styles/a02a.css'

export default function A02aSignalsAndFrequency() {
  return (
    <div className="a02a">
      <Refresher>
        <p>
          You need the sliding-window picture of filtering from <Link to="/course/02-classical-vision#images-as-arrays-and-convolution">module 02</Link> (a kernel, a weighted sum at every pixel), the note that big kernels switch to the FFT in <Link to="/course/02-classical-vision#separable-kernels-borders-and-the-fft">separable kernels, borders and the FFT</Link>, and the sensor and pinhole picture from <Link to="/course/01-image-formation#the-pinhole-model">module 01</Link>. No signal processing is assumed: every term below gets a picture first.
        </p>
      </Refresher>
      <p>
        Take a phone photo of a shelf at 4096 pixels wide and shrink it to 1024 for the detector. The price tags and barcodes now shimmer: stripes you never saw at full size appear, and they move when the camera moves a little. Shrink a food photo to the model's input size and a checkered tablecloth turns into wide bands. Nothing is wrong with the resize call. A pixel grid can only hold stripes up to a certain fineness, and finer stripes do not disappear when you throw pixels away: they come back disguised as coarser ones. This lesson builds the vocabulary to say that precisely, and answers one question: <b>when I resize, filter or subsample an image, what happens to its frequencies, and how do I avoid aliasing?</b>
      </p>

      <H3>Images as signals and as light-field samples</H3>
      <p>
        A <em>signal</em> is a quantity that varies with position or time. A sound is a signal in time. A grayscale image is a signal in two positions: a function <M>{String.raw`f(u, v)`}</M> that gives the brightness at each point of the image plane. The camera does not hand you that function. It hands you <em>samples</em> of it, one number per pixel, on a regular grid. Each number is also an average: a pixel collects light over its own small area and over the exposure time, so every pixel value is already the true brightness passed through a tiny box filter and then read off at one point. Keep both steps in mind, the averaging and the picking, because the rest of the lesson is about what each does to detail.
      </p>
      <p>
        It helps to know what the image is a sample <em>of</em>. Light fills space. At every point in a scene, light travels in every direction, with a color and an intensity that can change over time. The function that records all of it is the <Term id="sig-light-field">plenoptic function, or light field</Term>:
      </p>
      <Math>{String.raw`L(x, y, z, \theta, \phi, \lambda, t)`}</Math>
      <p>
        Position <M>{String.raw`(x, y, z)`}</M>, direction <M>{String.raw`(\theta, \phi)`}</M>, wavelength <M>{String.raw`\lambda`}</M> and time <M>{String.raw`t`}</M>. A pinhole camera, the model of <Link to="/course/01-image-formation#the-pinhole-model">module 01</Link>, keeps a single position <M>{String.raw`(x, y, z)`}</M>, one instant (the exposure), and three wavelength bands (red, green, blue). What is left is a 2D slice indexed by direction, which is exactly the pixel grid. The pinhole model throws away <em>where the ray came from</em>, and that is the information a light field keeps.
      </p>
      <p>
        In free space, where light travels in straight lines and nothing blocks it, one 4D function is enough. Describe every ray by where it crosses two parallel planes: <M>{String.raw`(u, v)`}</M> on the first and <M>{String.raw`(s, t)`}</M> on the second. This two-plane parameterization <M>{String.raw`L(u, v, s, t)`}</M> is the light field rendering of Levoy and Hanrahan (1996), and the Lumigraph of Gortler et al. (1996) is the same idea. A pinhole camera placed at <M>{String.raw`(u, v)`}</M> collects the rays through that point, which is the 2D slice <M>{String.raw`I(s, t) = L(u, v, s, t)`}</M>. Move the camera and you read a different slice.
      </p>
      <TwoPlaneFig />
      <p>
        The practical meaning: parallax and refocusing are not special effects, they are resampling. Pick one ray from each camera position that passes through the same point on a chosen plane, add them up, and everything on that plane is sharp while the rest blurs (refocusing). Step from one slice to its neighbour and near objects shift more than far ones (parallax), which is the depth cue that module 03 turns into triangulation. You will not need the 4D array again in this lesson. What you need is the habit of seeing an image as <em>samples of something continuous</em>, so that the questions "how finely were we sampling?" and "what did we throw away?" make sense.
      </p>

      <H3>The Fourier basis</H3>
      <h4>Sinusoids, frequency, amplitude and phase</h4>
      <p>
        The simplest repeating pattern is a <Term id="sig-sinusoid">sinusoid</Term>: a smooth wave that rises and falls with a fixed period, like <M>{String.raw`A\cos(2\pi f x + \varphi)`}</M>. Three numbers describe it. The <em>amplitude</em> <M>A</M> is how high the peaks stand above the middle. The <Term id="sig-spatial-frequency">spatial frequency</Term> <M>f</M> is how many full cycles fit in one pixel: a period of 8 pixels means <M>{String.raw`f = 1/8 = 0.125`}</M> cycles per pixel. The <Term id="sig-phase">phase</Term> <M>{String.raw`\varphi`}</M> says where in its cycle the wave is at <M>{String.raw`x = 0`}</M>, or equivalently how far the whole wave is slid sideways.
      </p>
      <SinusoidAnatomyFig />
      <p>
        Texts often use the angular frequency <M>{String.raw`\omega = 2\pi f`}</M> (radians per pixel) because it makes formulas shorter. This lesson mostly quotes <M>f</M> in cycles per pixel, since that is the unit you can check against a photo: stripes with a 5 pixel period have <M>{String.raw`f = 0.2`}</M>.
      </p>
      <p>
        An image has two directions, so a 2D sinusoid has two frequencies, <M>{String.raw`(f_x, f_y)`}</M>. The stripes run perpendicular to the vector <M>{String.raw`(f_x, f_y)`}</M>, and the length of that vector sets how fine they are. On an <M>{String.raw`N \times N`}</M> image it is convenient to count whole cycles across the image instead, <M>{String.raw`(k_x, k_y)`}</M> with <M>{String.raw`f_x = k_x / N`}</M>. The figure shows three gratings and, below each, a map of where its frequency sits.
      </p>
      <Gratings2DFig />
      <h4>Any image is a sum of gratings</h4>
      <p>
        Here is the idea that makes the rest work. Take a 32 by 32 image, which is 1024 numbers. You can also describe it by 1024 other numbers: how much of each grating <M>{String.raw`(k_x, k_y)`}</M> to add, and with what phase, so that the sum reproduces the image exactly. That second description is the <Term id="sig-dft">discrete Fourier transform</Term> (DFT). In the language of module 02 and the linear algebra course it is a change of basis, from the pixel basis (one number per position) to the grating basis (one number per frequency). Nothing is lost in either direction.
      </p>
      <Note kind="key" label="Quick refresher: complex numbers as amplitude and phase">
        <p>
          A complex number <M>{String.raw`z = a + ib`}</M> is a point in a plane. Its length <M>{String.raw`|z| = \sqrt{a^2 + b^2}`}</M> is the <em>magnitude</em> and its angle is the <em>phase</em>. The number <M>{String.raw`e^{i\theta} = \cos\theta + i\sin\theta`}</M> has length 1 and angle <M>{String.raw`\theta`}</M>. So <M>{String.raw`z = |z|\,e^{i\varphi}`}</M> packs an amplitude and a phase into one number, which is why Fourier coefficients are complex. Example: <M>{String.raw`z = 3 + 4i`}</M> has magnitude 5 and phase <M>{String.raw`\arctan(4/3) \approx 53^\circ`}</M>. Multiplying by <M>{String.raw`e^{i\alpha}`}</M> turns the point by <M>{String.raw`\alpha`}</M> and leaves its length alone, a fact the derivation below uses.
        </p>
      </Note>
      <p>
        The complex exponential <M>{String.raw`e^{2\pi i (k_x u + k_y v)/N}`}</M> is the grating with its cosine and sine parts bundled together. The transform computes, for each frequency, how strongly the image correlates with that grating:
      </p>
      <Math label="(1)">{String.raw`\hat f(k_x, k_y) = \sum_{u=0}^{N-1} \sum_{v=0}^{N-1} f(u, v)\, e^{-2\pi i (k_x u + k_y v)/N}`}</Math>
      <p>
        <b>Result.</b> The magnitude <M>{String.raw`|\hat f(k_x, k_y)|`}</M> is how much of that grating the image contains, and the angle of <M>{String.raw`\hat f`}</M> is its phase. <b>Intuition.</b> Equation (1) multiplies the image by a grating and adds up. Where the image stripes line up with the grating the products are positive and the sum is large. Where they do not line up, positive and negative products cancel. A pure grating of amplitude 1 on a 32 by 32 image produces two spikes of height <M>{String.raw`N^2/2 = 512`}</M>, at <M>{String.raw`(k_x, k_y)`}</M> and <M>{String.raw`(-k_x, -k_y)`}</M>, and zero everywhere else. The mirrored pair always appears for a real image: a real cosine is half <M>{String.raw`e^{i\cdot}`}</M> and half <M>{String.raw`e^{-i\cdot}`}</M>.
      </p>
      <p>
        The picture of all <M>{String.raw`|\hat f|`}</M> values, with zero frequency in the middle, is the <Term id="sig-spectrum">spectrum</Term>. It is drawn on a log scale because the lowest frequencies are usually thousands of times stronger than the highest. Try it on a synthetic price tag: a bright label with a barcode and a price box on a darker shelf.
      </p>
      <FrequencyPlayground />
      <TryIt label="Things to try">
        <li>One sinusoid: set <M>{String.raw`(k_x, k_y) = (4, 0)`}</M>. Read the stripe period (8 px) and note that the spectrum dots sit left and right of the middle. Raise <M>k_x</M> to 8 and the stripes get finer and the dots move out.</li>
        <li>Build the image with the largest magnitudes first and watch the error. At 40 pairs of components (81 of 1024 coefficients) the RMSE is 0.14. Switch to lowest frequency first and the same count gives 0.20: the strongest components are not always the lowest ones.</li>
        <li>Filter: a low-pass at r = 3 leaves a blurred blob. A high-pass at r = 3 leaves only edges and the barcode.</li>
        <li>Phase versus magnitude: at 100 percent the plate appears even though every magnitude belongs to the price tag.</li>
      </TryIt>
      <p>
        Three things stand out. First, <b>low frequencies carry the layout</b>: smooth shading, the position and size of the label. The first handful of components already give a recognisable blob, and a low-pass filter keeps it. <b>High frequencies carry edges and texture</b>: a sharp boundary needs many fine gratings to cancel out its overshoot, and the barcode is nothing but fine gratings. A <Term id="sig-low-pass">low-pass filter</Term> keeps frequencies below a cutoff, a <Term id="sig-high-pass">high-pass filter</Term> keeps those above it, and a band-pass keeps a ring in between.
      </p>
      <FilterShapesFig />
      <p>
        Second, the spectrum has structure you can read. A long straight edge in the image becomes a streak in the spectrum, perpendicular to the edge. The barcode's bars put extra energy along the horizontal axis, because they change quickly from left to right and not at all from top to bottom. Third, and least obvious: <b>phase carries structure, magnitude carries how much of each scale</b>. The last mode of the widget swaps phases while keeping magnitudes, and the image that appears is the plate, not the price tag, with some of the price tag's texture. Where edges sit is decided by how the gratings line up, which is the phase. The magnitude spectrum alone says "there are fine vertical stripes somewhere" but not where.
      </p>

      <H3>The convolution theorem</H3>
      <p>
        Module 02 introduced filtering as a sliding weighted sum. The Fourier view gives a second way to compute the same thing, and a much better way to <em>think</em> about it: instead of asking what the kernel does to a neighbourhood, ask what it does to each grating. The answer is simple enough to draw. Each grating comes out as the same grating, scaled by a number that depends only on the kernel and the frequency. That number is the <Term id="sig-frequency-response">frequency response</Term> of the kernel.
      </p>
      <p>
        <b>Result (convolution theorem).</b> Convolving a signal <M>f</M> with a kernel <M>h</M> multiplies each frequency by the kernel's response there:
      </p>
      <Math label="(2)">{String.raw`\widehat{f * h}(\omega) = \hat f(\omega)\,\hat h(\omega)`}</Math>
      <p>
        <b>Intuition.</b> The <Term id="sig-convolution-theorem">convolution theorem</Term> turns a sum of many products into one product per frequency. The kernel's own DFT <M>{String.raw`\hat h`}</M> is the response, so you can design a filter by drawing the response you want and transforming back.
      </p>
      <h4>Derivation: Fourier modes diagonalize convolution</h4>
      <p>
        Work in one dimension with <M>N</M> samples and circular indexing, so index <M>N</M> wraps to 0. The 2D case is the same with two indices. Write the mode with frequency <M>k</M> as <M>{String.raw`e_k[n] = e^{2\pi i k n / N}`}</M>. Circular convolution is <M>{String.raw`(h * f)[n] = \sum_m h[m]\, f[n - m]`}</M>.
      </p>
      <Walk>
        <Walk.Step>
          Shift a mode by <M>m</M> samples. The exponent splits into two factors, and one of them does not depend on <M>n</M>:
          <Math>{String.raw`e_k[n - m] = e^{2\pi i k (n-m)/N} = e^{-2\pi i k m/N}\; e_k[n]`}</Math>
          A shift only multiplies the mode by a constant phase factor of length 1. It does not change its shape.
        </Walk.Step>
        <Walk.Step>
          Convolve the mode with <M>h</M>. Use step 1 inside the sum and pull the mode out:
          <Math>{String.raw`(h * e_k)[n] = \sum_m h[m]\, e^{-2\pi i k m/N}\; e_k[n] = \hat h[k]\; e_k[n]`}</Math>
          The sum in brackets is exactly the DFT of the kernel at frequency <M>k</M>. So <M>{String.raw`e_k`}</M> is an eigenvector of every circular convolution, with eigenvalue <M>{String.raw`\hat h[k]`}</M>.
        </Walk.Step>
        <Walk.Step>
          Expand any signal in modes, <M>{String.raw`f = \tfrac{1}{N}\sum_k \hat f[k]\, e_k`}</M>. Convolution is linear, so it acts on each term separately:
          <Math>{String.raw`h * f = \tfrac{1}{N}\sum_k \hat f[k]\,\hat h[k]\; e_k`}</Math>
          Reading off the coefficients of <M>{String.raw`e_k`}</M> gives <M>{String.raw`\widehat{h * f}[k] = \hat f[k]\,\hat h[k]`}</M>, which is equation (2).
        </Walk.Step>
      </Walk>
      <p>
        This is the linear-algebra statement "all circulant matrices share the same eigenvectors", and those eigenvectors are the Fourier modes. It also explains <em>why</em> sinusoids are the natural basis for filtering: they are the only patterns that a shift-invariant linear operation cannot change in shape. With zero or reflected borders (module 02) the theorem is only approximate near the edges, because circular indexing wraps the right edge around to the left. FFT-based filters pad the image first so the wrap-around falls on padding.
      </p>
      <Code lang="python" file="a02a_convolution_theorem.py">{String.raw`
import numpy as np

rng = np.random.default_rng(0)
N = 64
f = rng.normal(size=N)                       # a signal with 64 samples
h = np.zeros(N); h[:5] = [1, 4, 6, 4, 1]; h /= h.sum()   # binomial blur, zero-padded to length N

# Circular convolution straight from the definition: y[n] = sum_m h[m] f[(n - m) mod N]
direct = np.array([sum(h[m] * f[(n - m) % N] for m in range(N)) for n in range(N)])
# The theorem: transform, multiply pointwise, transform back.
via_fft = np.fft.ifft(np.fft.fft(f) * np.fft.fft(h)).real
print("shapes", f.shape, h.shape, "| max |direct - FFT| =", f"{np.abs(direct - via_fft).max():.1e}")

# A complex exponential is an eigenvector of the convolution; the eigenvalue is H[k].
k = 5
e = np.exp(2j * np.pi * k * np.arange(N) / N)
out = np.array([sum(h[m] * e[(n - m) % N] for m in range(N)) for n in range(N)])
H = np.fft.fft(h)
print("out / e is constant:", np.allclose(out / e, out[0] / e[0]), "| eigenvalue", np.round(out[0] / e[0], 4), "= H[5]", np.round(H[k], 4))

# Frequency responses |H| of three kernels at frequency 0.1 and 0.3 cycles/sample.
def gain(kern, freq):
    n = np.arange(len(kern))
    return abs(np.sum(kern * np.exp(-2j * np.pi * freq * n)))
box = np.ones(5) / 5
gauss = np.exp(-0.5 * (np.arange(-4, 5) / 1.5) ** 2); gauss /= gauss.sum()
deriv = np.array([1, 0, -1]) / 2
for name, kern in [("box 5", box), ("gaussian s=1.5", gauss), ("derivative", deriv)]:
    print(f"{name:15s} gain at 0.1: {gain(kern, 0.1):.3f}   at 0.3: {gain(kern, 0.3):.3f}")

# prints:
# shapes (64,) (64,) | max |direct - FFT| = 3.6e-16
# out / e is constant: True | eigenvalue (0.4919-0.7362j) = H[5] (0.4919-0.7362j)
# box 5           gain at 0.1: 0.647   at 0.3: 0.247
# gaussian s=1.5  gain at 0.1: 0.645   at 0.3: 0.020
# derivative      gain at 0.1: 0.588   at 0.3: 0.951
`}</Code>
      <Walk>
        <Walk.Step>The direct sum and the FFT route agree to machine precision (3.6e-16), so the theorem holds as written. The arrays have shape <code>(64,)</code>: the kernel is zero-padded to the signal length.</Walk.Step>
        <Walk.Step>Convolving a complex exponential with the kernel only multiplies it by a constant. That constant, <code>0.4919-0.7362j</code>, is <code>H[5]</code>: the kernel's DFT at the same frequency.</Walk.Step>
        <Walk.Step>Gains at 0.1 and 0.3 cycles per sample show the three personalities: box 0.647 and 0.247, Gaussian 0.645 and 0.020, derivative 0.588 and 0.951.</Walk.Step>
      </Walk>
      <h4>What the response tells you about a filter</h4>
      <KernelResponseFig />
      <p>
        A Gaussian blur is a Gaussian low-pass: the transform of a Gaussian of width <M>{String.raw`\sigma`}</M> is a Gaussian of width <M>{String.raw`1/(2\pi\sigma)`}</M>, so a bigger blur keeps a narrower band of low frequencies, and the response falls smoothly to zero with no bumps. The 5-tap box filter looks similar for the first half, but its response has sidelobes: it dips to exactly zero at 0.2 cycles per pixel, then rises again to 0.247 at 0.3. Some fine detail slips through a box blur, and a few frequencies even come back with flipped sign. That is the ringing you see on a box-blurred edge, and one reason to prefer the Gaussian. A derivative kernel is the opposite of a blur: gain zero at zero frequency (flat regions vanish) and growing with frequency, so it boosts fine detail, and with it noise. This is the frequency-domain reason behind the advice in module 02 to smooth before taking gradients.
      </p>
      <p>
        There is a cost reading as well. A direct convolution with a <M>{String.raw`k \times k`}</M> kernel costs about <M>{String.raw`N^2 k^2`}</M> multiplies on an <M>{String.raw`N \times N`}</M> image. Transforming, multiplying and transforming back costs about <M>{String.raw`N^2 \log N`}</M> whatever the kernel size, which is why OpenCV switches algorithms for large kernels and why <code>scipy.signal.fftconvolve</code> exists. For small kernels (3 by 3, 5 by 5) direct is faster.
      </p>

      <H3>Sampling and aliasing</H3>
      <p>
        A camera does not record the continuous image, only its values at pixel positions. What does picking values at a regular grid do to a frequency? Start with the simplest case, one sinusoid. Sample a stripe pattern once per pixel (<M>{String.raw`f_s = 1`}</M> sample per pixel). Stripes with <M>f = 0.1</M> cycles per pixel are drawn faithfully: 10 samples per cycle. Stripes with <M>f = 0.5</M> have a period of exactly 2 pixels: one sample on a bright stripe, the next on a dark one. That is the finest pattern the grid can show, the <Term id="sig-nyquist">Nyquist frequency</Term> <M>{String.raw`f_s/2`}</M>. Now try stripes at <M>f = 0.9</M>, finer than the grid allows. The samples they produce are exactly the samples of stripes at <M>f = 0.1</M>.
      </p>
      <h4>Derivation: a finer wave hides inside a coarser one</h4>
      <p>
        Sample at integer positions <M>{String.raw`n = 0, 1, 2, \dots`}</M>. Because <M>{String.raw`\cos`}</M> repeats every <M>{String.raw`2\pi`}</M> and <M>n</M> is an integer, we may add any whole number of turns <M>{String.raw`2\pi n`}</M> to the angle:
      </p>
      <Math>{String.raw`\cos(2\pi\, 0.9\, n) = \cos(2\pi n - 2\pi\, 0.1\, n) = \cos(2\pi\, 0.1\, n)`}</Math>
      <p>
        The last step uses that cosine is even. In general, at rate <M>{String.raw`f_s`}</M> a frequency <M>f</M> and the frequencies <M>{String.raw`f + k f_s`}</M> and <M>{String.raw`-f + k f_s`}</M> for any integer <M>k</M> produce identical samples. After sampling you cannot tell them apart, and the lowest of them, folded into <M>{String.raw`[0, f_s/2]`}</M>, is what you see. That folded frequency is the <Term id="sig-aliasing">alias</Term>. In the widget below, <M>f = 0.9</M> at <M>{String.raw`f_s = 1`}</M> gives an alias of 0.10, the number from the derivation.
      </p>
      <h4>The spectrum picture: replicas</h4>
      <p>
        The same fact for a whole image comes from the convolution theorem run backwards. Sampling means multiplying the continuous signal by a train of spikes, one per pixel. Multiplication in space is convolution in frequency, and the spectrum of a spike train is another spike train, at every multiple of the sampling rate. So the sampled signal's spectrum is the original spectrum <em>copied</em> to every multiple of <M>{String.raw`f_s`}</M>.
      </p>
      <ReplicasFig />
      <p>
        <b>Result.</b> If the signal has no frequencies above <M>{String.raw`f_{\max}`}</M> and you sample at <M>{String.raw`f_s > 2 f_{\max}`}</M>, the copies do not touch and the original can be recovered (the sampling theorem; the threshold <M>{String.raw`2 f_{\max}`}</M> is the Nyquist rate). If not, the copies overlap and the overlapping frequencies are added together. <b>Intuition.</b> High frequencies come back disguised as low ones, and nothing afterwards can undo it. In two dimensions this looks like <Term id="sig-moire">moire</Term>: when you sample a fine regular pattern such as a barcode, a fabric or a tablecloth with a grid that is slightly off its period, you see slow false bands, and straight edges turn to staircases.
      </p>
      <Math label="(3)">{String.raw`f_s > 2 f_{\max}`}</Math>
      <p>
        Two ways to obey equation (3): sample faster, or remove the frequencies above <M>f_s/2</M> <em>before</em> sampling. The second is an anti-alias filter, a low-pass, and it works only if applied before the samples are taken, because afterwards the copies have already been added. Try the explorer. Units here are pixels, so a sampling rate of 1 means one sample per pixel.
      </p>
      <AliasingExplorer />
      <TryIt label="Things to try">
        <li>Keep <M>f_s = 1</M> and sweep <M>f</M> from 0 to 2. Below 0.5 the dashed alias lies on the solid wave. Above it the alias frequency falls again: 0.9 becomes 0.1, 1.0 becomes 0.</li>
        <li>Turn on pre-blur at <M>f = 0.9</M>. The amplitude drops to nearly zero, so the false stripe vanishes. Blur does not fix the alias, it removes the thing that would alias.</li>
        <li>Raise <M>f_s</M> to 4 and note that the same <M>f = 0.9</M> is now far below Nyquist (2.0).</li>
      </TryIt>
      <GoesWrong
        title="Shrinking without a blur, so price tags shimmer"
        symptom={<>Stripes and small text on shelf photos flicker from frame to frame after resizing. A barcode shows a slow diagonal band that was not in the full resolution photo. Detection scores on tags go up and down with tiny camera shifts.</>}
        cause={<>The resize picks or blends only a few source pixels per output pixel, so frequencies above the new Nyquist limit fold into low ones. A small camera shift changes which samples are picked, so the false pattern moves.</>}
        fix={<>Low-pass before reducing: <code>cv2.INTER_AREA</code>, a Gaussian blur with <M>{String.raw`\sigma \approx n/2`}</M> before taking every <M>n</M>-th pixel, or a framework resize with its anti-alias option on. The table in the last section compares them.</>}
      />
      <Note kind="warn" label="A sensor already blurs a little, but not enough for you">
        <p>
          A real pixel integrates light over its own area, which is a small box filter, and the lens blurs a little too. That protects the original capture to some degree. It does nothing for a later 8x shrink, which asks the grid to hold stripes 8 times coarser than the sensor's own limit.
        </p>
      </Note>

      <H3>Gaussian and Laplacian pyramids</H3>
      <p>
        You now have a recipe for shrinking safely: blur, then drop every second pixel. Apply it repeatedly and you get a stack of images, each half the width of the one before. That stack is the <Term id="sig-gaussian-pyramid">Gaussian pyramid</Term>. Level 0 is the image. Level 1 is blurred and halved, level 2 does it again, and so on. A small blur kernel is enough, since a single step only needs to remove the top half of the remaining frequencies. The standard choice is the binomial kernel <M>{String.raw`[1, 4, 6, 4, 1]/16`}</M>, a close cousin of a Gaussian, which is also what <code>cv2.pyrDown</code> uses.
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
        <li>Set the gain on the finest band L0 to 0. The barcode blurs out, and the outer corners of the spectrum, the highest frequencies, fade. Set it to 3 and edges sharpen into a halo, which is unsharp masking from module 02 done on one band.</li>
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
      <InTheWild title="Pyramid blending stitches mosaics without seams">
        <p>
          Burt and Adelson's multiresolution spline (ACM Transactions on Graphics, 1983) splits two images into Laplacian bands, joins the bands separately along the seam, and adds the results. Low-frequency bands are blended over a wide strip and high-frequency bands over a short one, so the seam disappears in the smooth shading while the detail stays sharp. A single wide feather would ghost the fine detail instead. This multi-band blending is the standard way panorama and 360-degree video pipelines hide seams.
        </p>
      </InTheWild>
      <p>
        A pyramid also gives a continuous cousin. Blur an image with ever larger <M>{String.raw`\sigma`}</M> and you get a stack with a continuous scale parameter: <Term id="scale-space">scale space</Term>. Blob and keypoint detectors such as SIFT (module 02) look for features that stay strong across scales, so a feature's best scale tells you its size. The CNN feature pyramids of <Link to="/course/04-learning-to-see#receptive-fields-and-feature-pyramids">module 04</Link> follow the same idea with learned features: coarse levels see big structure cheaply, fine levels keep detail.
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
        So <b>shrink with <code>cv2.INTER_AREA</code> or an anti-aliased resize</b> and not the default <code>INTER_LINEAR</code>. OpenCV documents INTER_AREA as a preferred method for decimation because it gives moire-free results; the table shows it is not perfect, since the box filter leaks, which is the sidelobe effect from the convolution theorem section. For enlarging, the defaults are fine, since nothing needs to be removed.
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
      <h4>Strided layers alias too</h4>
      <p>
        A strided convolution or a max pool keeps every second position, which is sampling without a prior low-pass. So a CNN is not exactly shift-invariant: move the input by one pixel and the output can change, because a different set of positions is kept. Zhang's BlurPool adds the missing step: compute the dense output, blur it, <em>then</em> subsample. It costs a few lines in each downsampling layer and, in the paper's experiments, improved both shift consistency and accuracy.
      </p>
      <ReadingPaper
        paper="BlurPool: Making Convolutional Networks Shift-Invariant Again (Zhang, ICML 2019)"
        href="https://arxiv.org/abs/1904.11486"
        read={[
          <><b>Section 1</b> (Introduction) and <b>Figure 1</b>: the prediction of a trained network swings as the input shifts by a few pixels.</>,
          <><b>Section 3.2</b> (Anti-aliasing to improve shift-equivariance): the whole method, with Figures 2 and 3 as pictures of where the blur goes.</>,
          <><b>Section 4.4.1</b> (Shift-invariance and accuracy): the ImageNet table.</>,
        ]}
        skip={[
          <>Section 2 (Related Work) on a first pass: it is a list of references.</>,
          <>Section 4.5 (conditional image generation) and Appendices B and C: the same idea applied to a U-Net, with qualitative pictures.</>,
          <>Appendix A.2 (alternatives to MaxBlurPool): comparisons of other pooling variants.</>,
        ]}
        notation={[
          [<M key="s">{String.raw`\mathrm{MaxPool}_{k,s}`}</M>, 'max pool, then keep every s-th', 'dense max over k by k, then subsample by s'],
          [<M key="s">{String.raw`\mathrm{Blur}_m`}</M>, 'low-pass filter', 'blur with an m-tap kernel: Rect-2, Tri-3 or Bin-5'],
          [<M key="s">{String.raw`\mathrm{Subsample}_s`}</M>, 'sampling', 'keep every s-th pixel, which aliases without a blur first'],
          [<M key="s">{String.raw`\mathrm{BlurPool}_{m,s}`}</M>, 'anti-aliased downsampling', 'Subsample after Blur, in that order'],
          ['Bin-5 [1, 4, 6, 4, 1]', 'Gaussian pyramid kernel', 'the same binomial kernel as cv2.pyrDown'],
        ]}
        keyFigure={<>Equation (4) and Figure 3 of the paper. MaxPool becomes a dense max (stride 1), then a blur, then subsampling. Look at where the blur sits: between the nonlinearity and the stride, which is exactly the "filter before sampling" rule.</>}
        claims={[
          ['Anti-aliasing makes the network more shift-consistent.', 'ImageNet classification consistency for ResNet50 rises from 89.20 to 91.31 percent with the Bin-5 filter (Table 6).'],
          ['It does not cost accuracy; it gains some.', 'ResNet50 top-1 accuracy goes from 76.16 to 77.04 percent (Table 6).'],
          ['It also helps robustness to corruption.', 'ImageNet-C mean corruption error falls from 60.6 to 58.1 for ResNet50 (Table 2).'],
        ]}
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
          <tr><td>Strided CNN layer, shift sensitivity</td><td>BlurPool or a blurred stride</td><td>same low-pass-before-sampling rule</td></tr>
          <tr><td>Kernel larger than about 11 by 11</td><td>FFT convolution</td><td>cost does not grow with the kernel</td></tr>
        </tbody>
      </Table>
      <FurtherReading
        items={[
          { title: 'Burt and Adelson, "A Multiresolution Spline with Application to Image Mosaics" (1983)', href: 'https://persci.mit.edu/pub_pdfs/spline83.pdf', why: 'Short and readable: the pyramid, and why blending bands separately hides seams.' },
          { title: 'Parmar, Zhang and Zhu, "On Aliased Resizing and Surprising Subtleties in GAN Evaluation"', href: 'https://arxiv.org/abs/2104.11222', why: 'A concrete case of resize libraries disagreeing, with pictures.' },
          { title: 'Sander Dieleman, "Diffusion is spectral autoregression" (2024)', href: 'https://sander.ai/2024/09/02/spectral-autoregression.html', why: 'The same spectra from this lesson, used to explain how diffusion models generate images from low to high frequency.' },
        ]}
      />
      <Checks>
        <Check q="Show that a complex exponential is an eigenvector of any circular convolution and name the eigenvalue.">
          <p>Shifting the mode <M>{String.raw`e_k[n] = e^{2\pi i k n/N}`}</M> by <M>m</M> gives <M>{String.raw`e^{-2\pi i k m/N}\, e_k[n]`}</M>, a constant times the mode. So <M>{String.raw`(h * e_k)[n] = \sum_m h[m]\, e^{-2\pi i k m/N}\, e_k[n] = \hat h[k]\, e_k[n]`}</M>. The eigenvalue is the kernel's DFT at that frequency, <M>{String.raw`\hat h[k]`}</M>, the same number the code printed as <code>H[5]</code>.</p>
        </Check>
        <Check q="A sensor row has 200 pixels. What is the highest horizontal frequency it can record, in cycles per frame width, and what do you do before halving the resolution?">
          <p>One sample per pixel gives <M>f_s = 1</M>, so Nyquist is 0.5 cycles per pixel. Over 200 pixels that is <M>{String.raw`0.5 \times 200 = 100`}</M> cycles per frame width: alternating bright and dark pixels. Halving to 100 pixels lowers the limit to 50 cycles per frame width, so first remove everything between 50 and 100 with a low-pass, for example a Gaussian with <M>{String.raw`\sigma \approx 1`}</M> pixel, or use <code>INTER_AREA</code>.</p>
        </Check>
        <Check q="Your detector misses 12 pixel objects after you resize 4096 pixel images to 1024. Estimate their size after resizing and give two fixes.">
          <p>The factor is 4, so a 12 pixel object becomes 3 pixels. Anti-aliasing cannot help, because this is a loss of detail, not an aliasing artifact. Fix one: run the detector on native-resolution tiles with overlap and merge the boxes. Fix two: raise the input size (for example 2048, giving 6 pixels) or crop the shelf region before resizing so the objects keep their size. A third: retrain at the new scale with anchors and features suited to 3 pixel objects, which usually helps less than keeping resolution.</p>
        </Check>
      </Checks>
    </div>
  )
}
