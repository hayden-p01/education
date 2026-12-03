import { Link } from 'react-router-dom'
import { Check, Checks, Code, Fig, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term, useUid } from '../../../components'
import { MemorizeOrGeneralize } from '../widgets/a10b/MemorizeOrGeneralize'
import { SpectrumMeetsNoise } from '../widgets/a10b/SpectrumMeetsNoise'
import { TokenBudget } from '../widgets/a10b/TokenBudget'
import '../styles/a10b.css'

/** Pixels to tokens: the shapes in the 108,000-token example. */
function TokenFlow() {
  const uid = useUid()
  const boxes = [
    { x: 0, title: 'video', a: '120 frames', b: '720 x 1280' },
    { x: 128, title: 'latent', a: '30 frames', b: '90 x 160' },
    { x: 256, title: 'patches', a: '30 frames', b: '45 x 80' },
    { x: 384, title: 'tokens', a: 'N = 108,000', b: 'one per patch' },
  ]
  const labels = ['8x, 4x', '2 x 2', 'flatten']
  return (
    <svg viewBox="0 0 480 110" role="img" aria-label="Shapes of a 5 second 720p clip: 120 frames of 720 by 1280 pixels, a latent of 30 by 90 by 160 after the VAE, 30 by 45 by 80 patches, and 108,000 tokens.">
      <defs>
        <marker id={`${uid}a`} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={6} markerHeight={6} orient="auto">
          <path className="ah" d="M0,0 L10,5 L0,10 z" />
        </marker>
      </defs>
      {boxes.map((b, i) => (
        <g key={b.title}>
          <rect className={i === 3 ? 's-heat' : 's-box'} x={b.x} y={30} width={96} height={64} rx={6} />
          <text className="t t-b mid" x={b.x + 48} y={50} textAnchor="middle">{b.title}</text>
          <text className="t t-s mid" x={b.x + 48} y={68} textAnchor="middle">{b.a}</text>
          <text className="t t-s mid" x={b.x + 48} y={84} textAnchor="middle">{b.b}</text>
        </g>
      ))}
      {labels.map((l, i) => (
        <g key={l}>
          <line className="s-line" x1={boxes[i].x + 98} y1={62} x2={boxes[i].x + 126} y2={62} markerEnd={`url(#${uid}a)`} />
          <text className="t t-s mid" x={boxes[i].x + 112} y={22} textAnchor="middle">{l}</text>
        </g>
      ))}
    </svg>
  )
}

export default function A10bDiffusionAtScale() {
  return (
    <div className="a10b">
      <Refresher>
        <p>
          From <Link to="/course/10a-diffusion-and-flow-matching">10A</Link> you have the objects: a noised sample <M>{String.raw`x_t=\alpha_tx_0+\sigma_t\epsilon`}</M> with SNR <M>{String.raw`\alpha_t^2/\sigma_t^2`}</M>, the denoiser <M>{String.raw`\mathbb E[x_0\mid x_t]`}</M> (<Link to="/course/10a-diffusion-and-flow-matching#score-matching-and-denoising">Tweedie</Link>), and flow-matching samplers. From <Link to="/course/10-generative-world-models#flow-matching-and-diffusion-transformers">module 10</Link> you know latent diffusion and the transformer denoiser. For the spectral half, <Link to="/course/02a-1-fourier-and-aliasing#the-fourier-basis">02A</Link> explains frequencies and spectra from scratch; a short recap sits at the start of that section.
        </p>
      </Refresher>

      <p>
        Suppose you want to train a generator on fall-detection footage to create extra rare-pose clips, and you have a budget of one GPU week. Three questions decide whether that works. How big is the network's input once video is turned into tokens, and what does that cost? Why does a diffusion network recover layout first and texture last, and what does that say about noise schedules at a new resolution? And since the loss is minimized by copying the training set, why do these models mostly not copy, and how do you check that they don't copy a patient's face?
      </p>

      <H3>Architectures for images and video</H3>
      <p>
        What sits inside the denoiser? Three designs cover most systems. A <b>U-Net</b> (used in ADM and in latent diffusion, Rombach et al., CVPR 2022) is a multi-scale convolutional network: convolutions at high resolution, attention only at the coarse levels where the grid is small, and text injected by cross-attention. A <Term id="diffusion-transformer">DiT</Term> (Peebles and Xie, 2023) cuts the latent into patches, treats them as a token sequence, and runs plain transformer blocks. The noise level and class are fed in through <Term id="adaln-conditioning">adaptive layer norm</Term>, where a small network turns them into a scale and shift for each block; the paper found the zero-initialized gate variant, adaLN-Zero, worked best of four conditioning options it tried. An <Term id="mmdit">MMDiT</Term> (Esser et al., ICML 2024, the Stable Diffusion 3 paper) keeps separate weights for text tokens and image tokens and lets them exchange information through joint attention, so text can read the image as well as the image reading the text.
      </p>
      <Table label="Denoiser architectures">
        <thead>
          <tr><th>Design</th><th>Backbone</th><th>How the prompt gets in</th><th>Scaling behavior</th><th>Examples</th></tr>
        </thead>
        <tbody>
          <tr><td>U-Net</td><td>convolutions at several scales, attention at low resolution</td><td>cross-attention to text embeddings, timestep added to features</td><td>mature and cheap at small token counts; attention is limited to the low-resolution levels</td><td>ADM (Dhariwal and Nichol, 2021), latent diffusion (Rombach et al., CVPR 2022)</td></tr>
          <tr><td>DiT</td><td>transformer over latent patches</td><td>adaLN for timestep and class; can add text tokens</td><td>larger DiTs beat smaller ones and prior diffusion models on ImageNet (DiT-XL/2 is the largest)</td><td>DiT (Peebles and Xie, 2023)</td></tr>
          <tr><td>MMDiT</td><td>transformer with one weight set per modality, joint attention</td><td>text tokens sit in the same attention as image tokens</td><td>predictable trends: lower validation loss tracks better text-to-image results</td><td>Stable Diffusion 3 paper (Esser et al., ICML 2024)</td></tr>
        </tbody>
      </Table>
      <p>
        All three run in a <Term id="latent-diffusion">latent</Term> space: a VAE shrinks the image, diffusion runs on the small latent, and one decode at the end gives pixels. For video the VAE also compresses time, with a 3D VAE (often causal, so that a frame depends only on earlier ones). The quantity that sets the cost is then the number of tokens the transformer sees.
      </p>
      <Note kind="key" label="Quick refresher: attention shapes and einsum">
        <p>
          Self-attention turns <M>N</M> tokens of width <M>d</M> into queries <M>q</M> and keys <M>k</M>, each of shape <M>(N,d)</M>. The score matrix is <code>torch.einsum("nd,md-&gt;nm", q, k)</code>, shape <M>(N,N)</M>: one number per pair of tokens, scaled by <M>{String.raw`\sqrt d`}</M> and softmaxed over rows. The letters name axes, and an axis that appears twice on the left and not on the right (<code>d</code>) is summed. So the work and the matrix both grow as <M>N^2</M> (<Term id="quadratic-attention-cost">quadratic attention cost</Term>): 1,024 tokens give about one million pairs.
        </p>
      </Note>
      <p>
        Count the <Term id="latent-token-count">tokens</Term>. A clip of <M>T</M> frames at <M>H\times W</M> is compressed by a factor <M>c_s</M> per side and <M>c_t</M> in time, then cut into <M>p\times p</M> patches:
      </p>
      <Math>{String.raw`N=\frac{T}{c_t}\cdot\frac{H}{c_s\,p}\cdot\frac{W}{c_s\,p},\qquad \text{attention cost}\propto N^2 d`}</Math>
      <p>
        Worked example: 5 seconds at 24 frames per second is <M>T=120</M>. At 720p (<M>H=720,\ W=1280</M>) with <M>{String.raw`c_s=8`}</M>, <M>{String.raw`c_t=4`}</M> and <M>p=2</M>: <M>{String.raw`30\times45\times80=108{,}000`}</M> tokens. The score matrix has <M>{String.raw`1.17\times10^{10}`}</M> entries per head per layer, which is 23 GB in 16-bit floats if you wrote it out, which is why fused attention kernels never do.
      </p>
      <Fig caption="The shapes behind the 108,000-token example. The VAE shrinks every side by 8 and time by 4, patches cut each latent frame into 2 by 2 blocks, and the flattened sequence is what attention sees.">
        <TokenFlow />
      </Fig>
      <TokenBudget />
      <p>
        Double the clip to 10 seconds and double both image sides: tokens grow by <M>{String.raw`2\times2\times2=8`}</M>, attention pairs by 64. Switch to a 16x VAE and the same clip drops to 26,400 tokens, 4x fewer, a 16x cut in attention pairs. Compression, not the model width, is the cheapest lever. The block confirms the numbers and shows the shapes of a tiny attention.
      </p>
      <Code lang="python" file="video_tokens.py">{String.raw`
def tokens(seconds, fps, H, W, cs=8, ct=4, p=2):
    frames = seconds * fps
    return (frames // ct) * (H // (cs * p)) * (W // (cs * p))

base = tokens(5, 24, 720, 1280)
print("5 s, 24 fps, 720p, 8x/4x/patch 2:", base, "tokens")
print("attention pairs per head per layer:", f"{base**2:.2e}")
bigger = tokens(10, 24, 1440, 2560)                  # double the clip, double both sides
print("2x clip, 2x sides:", bigger, "tokens; ratio", bigger / base)
print("attention cost ratio (N^2):", (bigger / base) ** 2)
print("with 16x spatial VAE instead of 8x:", tokens(5, 24, 720, 1280, cs=16), "tokens")

# Attention on a tiny token sequence: scores are (N, N), one number per pair of tokens.
import torch
N, d = 6, 4
q, k = torch.randn(N, d), torch.randn(N, d)
scores = torch.einsum("nd,md->nm", q, k) / d**0.5      # (N, N)
print("tiny attention scores shape:", tuple(scores.shape), " softmax rows sum to", round(scores.softmax(-1).sum(-1)[0].item(), 3))
# prints:
# 5 s, 24 fps, 720p, 8x/4x/patch 2: 108000 tokens
# attention pairs per head per layer: 1.17e+10
# 2x clip, 2x sides: 864000 tokens; ratio 8.0
# attention cost ratio (N^2): 64.0
# with 16x spatial VAE instead of 8x: 26400 tokens
# tiny attention scores shape: (6, 6)  softmax rows sum to 1.0
`}</Code>
      <p>
        The same arithmetic sizes your fall-detection generator. A 2-second clip at 480p (832 x 480) with the same compression is <M>{String.raw`12\times30\times52=18{,}720`}</M> tokens, under a fifth of the example above. A 10-second 1080p clip is 482,400 tokens, 26 times more tokens than that and about 660 times more attention pairs. Choose the clip you need, not the clip the demo showed.
      </p>

      <H3>A spectral view of diffusion</H3>
      <p>
        Why does a sampler get the big shapes right before the details? The reason is in how noise and images share frequencies.
      </p>
      <Note kind="key" label="Quick refresher: what a spectrum is (from 02A)">
        <p>
          Any image is a sum of waves: slow ones (low frequency) describe the broad layout, fast ones (high frequency) describe edges and texture, and the <b>power spectrum</b> says how much energy sits at each frequency (details in <Link to="/course/02a-1-fourier-and-aliasing#the-fourier-basis">The Fourier basis</Link>). Frequency <M>k</M> here counts cycles across the image. Tiny example: a flat gray image has all its energy at <M>k=0</M>; a checkerboard has it at the highest frequency. White Gaussian noise is the opposite of both: its power is the same <M>\sigma^2</M> at every frequency.
        </p>
      </Note>
      <p>
        Natural images follow a power law: the power at frequency <M>k</M> is roughly <M>{String.raw`S(k)=A/k^{2}`}</M>, a straight line of slope <M>-2</M> on a log-log plot (the <Term id="natural-image-power-law">1/f squared law</Term>). Each doubling of frequency means about four times less power: if <M>S(2)=A/4</M>, then <M>S(8)=A/64</M>. Dieleman's post measures a steeper exponent, about 2.45, on Imagenette, so treat 2 as a round number. Now noise at level <M>t</M> adds a flat floor <M>\sigma_t^2</M> and scales the signal by <M>\alpha_t</M>. A band is still visible where its signal power beats the floor, which gives a <Term id="diffusion-cutoff-frequency">cutoff frequency</Term>.
      </p>
      <h4>Derivation: cutoff frequency per noise level</h4>
      <p>Step 1. The SNR of frequency band <M>k</M> after noising compares the scaled signal power to the noise power in that band:</p>
      <Math>{String.raw`\mathrm{SNR}(k,t)=\frac{\alpha_t^2\,S(k)}{\sigma_t^2}=\frac{\alpha_t^2\,A}{\sigma_t^2\,k^2}`}</Math>
      <p>Step 2. Set it to 1, the point where the band is exactly as strong as the noise:</p>
      <Math>{String.raw`\frac{\alpha_t^2A}{\sigma_t^2k_c^2}=1`}</Math>
      <p>Step 3. Solve for <M>k_c</M>:</p>
      <Math label="(cutoff)">{String.raw`k_c(t)=\sqrt{A}\,\frac{\alpha_t}{\sigma_t}`}</Math>
      <p>
        <b>Intuition.</b> The cutoff is the square root of the SNR times a constant, <M>{String.raw`k_c\propto\sqrt{\mathrm{SNR}}`}</M>. Bands below it are still above the noise and can be recovered, bands above it are drowned. Doubling <M>\sigma_t</M> halves the cutoff: one octave of frequency lost. A sampler that walks the noise level down sweeps the cutoff upward, from the coarsest band to the finest, one octave at a time if the steps are even in log SNR.
      </p>
      <SpectrumMeetsNoise />
      <p>
        Move the noise slider in the widget: the lime marker (where signal meets floor) slides along the spectrum, the left of it is shaded as recoverable. The Python block builds a random-phase <M>1/k^2</M> image, adds noise, and checks the cutoff formula against a measurement. It agrees to within a few percent: at <M>\sigma=1</M> the formula gives 25.4 and the measurement 23.
      </p>
      <Code lang="python" file="spectrum_cutoff.py">{String.raw`
import numpy as np

# Synthesize a 1/f^2 "image": random phases, amplitude proportional to 1/f (so power ~ 1/f^2).
n = 128
rng = np.random.default_rng(0)
fy = np.fft.fftfreq(n)[:, None] * n          # cycles per image
fx = np.fft.fftfreq(n)[None, :] * n
f = np.hypot(fx, fy); f[0, 0] = 1.0
white = np.fft.fft2(rng.normal(size=(n, n)))  # random phases (and flat amplitude)
img = np.fft.ifft2(white / f).real
img /= img.std()                              # unit pixel variance
print("image shape:", img.shape, " std:", img.std().round(2))

def radial_power(a):
    P = np.abs(np.fft.fft2(a, norm="ortho")) ** 2
    k = np.rint(np.hypot(fx, fy)).astype(int)
    return np.bincount(k.ravel(), P.ravel())[: n // 2] / np.bincount(k.ravel())[: n // 2]

S = radial_power(img)
ks = np.arange(1, n // 2)
A = np.mean(S[1:] * ks**2)                   # fit S(k) = A / k^2
print("fitted A (per-coefficient, orthonormal FFT):", A.round(1))

for sigma in (0.5, 1.0, 2.0):                # noise std per pixel; alpha = 1
    kc_pred = np.sqrt(A) / sigma             # SNR(k) = A / (k^2 sigma^2) = 1
    noisy = img + sigma * rng.normal(size=img.shape)
    Sn = radial_power(noisy) - sigma**2      # subtract the flat noise floor
    snr = Sn[1:] / sigma**2
    kc_meas = ks[np.argmax(snr < 1)]         # first radius where SNR drops below 1
    print(f"sigma={sigma}: predicted k_c = {kc_pred:5.1f}   measured k_c = {kc_meas}")
# prints:
# image shape: (128, 128)  std: 1.0
# fitted A (per-coefficient, orthonormal FFT): 646.9
# sigma=0.5: predicted k_c =  50.9   measured k_c = 47
# sigma=1.0: predicted k_c =  25.4   measured k_c = 23
# sigma=2.0: predicted k_c =  12.7   measured k_c = 13
`}</Code>
      <p>
        Each doubling of <M>\sigma</M> halves <M>k_c</M>, as the derivation says (50.9, 25.4, 12.7 predicted). The measured values are slightly lower at the high end because the radial bins are coarse and the synthetic image is one random draw.
      </p>
      <h4>Coarse to fine, and what it means for resolution</h4>
      <p>
        <b>Result.</b> Because the cutoff rises as the noise falls, a sampler recovers coarse structure first and finer bands later, which Dieleman (blog, Sep 2024) calls <Term id="spectral-autoregression">spectral autoregression</Term>: each step predicts the next band of detail given the lower bands already fixed. <b>Intuition.</b> Early, high-noise steps decide layout, late, low-noise steps decide texture. This is why a few steps already give the right blobs and the last steps only sharpen. The same picture is made explicit in inverse heat dissipation (Rissanen et al., ICLR 2023), which blurs instead of adding noise and generates by reversing the blur. The coarse-first order also explains a trap: the first steps of an image at 1024 px are not the same problem as at 256 px.
      </p>
      <p>
        Take the same scene at <M>n</M> pixels per side. Its energy grows as <M>n^2</M> (a flat patch has <M>n^2</M> pixels with the same value), so in cycles per image the amplitude is <M>{String.raw`A_n=a\,n^2`}</M>, and the cutoff becomes <M>{String.raw`k_c=n\sqrt a\,\alpha_t/\sigma_t`}</M>. At the same <M>t</M>, a 256 px image keeps bands 4x higher in cycles per image than a 64 px image: the same noise destroys less of the scene. To destroy the same band you need more noise. For the straight-line schedule <M>{String.raw`(\alpha_t,\sigma_t)=(1-t,t)`}</M> the matching time is <M>{String.raw`t'=\frac{r\,t}{1+(r-1)t}`}</M> with <M>r=n'/n</M>. From 64 to 256 px, <M>r=4</M> and <M>t=0.5</M> becomes <M>t'=0.8</M>. This is the <Term id="schedule-shift">resolution-dependent shift</Term> of the Stable Diffusion 3 paper (Section 5.3.2, its Eq. 23), where more pixels need more noise, and they use a shift of 3.0 at 1024 x 1024. Pick the resolution in the widget and watch the suggested time change.
      </p>
      <GoesWrong
        title="Sampling at a new resolution with the old schedule"
        symptom={<>You fine-tune a 256 px model to 1024 px and reuse the sampler settings. Samples have blotchy low-frequency colour patches, broken global layout, or leftover noise that fine steps cannot remove.</>}
        cause={<>At the same <M>t</M> the larger image keeps more of its coarse content, so the early steps start from inputs that do not look like the training noise levels, and the model spends too few steps on the bands that decide layout.</>}
        fix={<>Shift the timesteps with resolution, in training and in sampling, as in the spectral argument (the Stable Diffusion 3 paper's rule is a factor on the straight-line time). Check on a few low-step runs whether the layout is correct before judging detail.</>}
      />

      <H3>Why diffusion models generalize</H3>
      <p>
        The denoising loss has a perfect minimizer on a finite training set, and it is a copy machine. So why do trained models give new images? First the minimizer.
      </p>
      <Note kind="key" label="Quick refresher: softmax">
        <p>
          <M>{String.raw`\operatorname{softmax}_i(z)=e^{z_i}/\sum_je^{z_j}`}</M> turns scores into weights that are positive and sum to 1; the largest score takes most of the weight. For <M>z=(2,0)</M> the weights are <M>{String.raw`7.39/8.39=0.88`}</M> and <M>0.12</M>.
        </p>
      </Note>
      <p>
        If the data distribution is just <M>n</M> training points <M>{String.raw`x_1,\dots,x_n`}</M>, the best denoiser is Tweedie's posterior mean over those points, and it has a closed form:
      </p>
      <Math>{String.raw`\hat x_0^{\ast}(x_t)=\sum_{i=1}^{n}w_i(x_t)\,x_i,\qquad w_i=\operatorname{softmax}_i\!\Big(-\frac{\|x_t-\alpha_tx_i\|^2}{2\sigma_t^2}\Big)`}</Math>
      <p>
        <b>Result.</b> The <Term id="empirical-denoiser">empirical denoiser</Term> is a softmax-weighted average of the training images. <b>Intuition.</b> At high noise the weights are nearly equal and it returns the average of everything. As the noise falls, one weight takes over, and at low noise it returns the nearest training image exactly. Run that through the sampler and every sample lands on a training point: memorization is the loss minimum (<Term id="diffusion-memorization">memorization</Term> in the sense of the term below). The two-value world of 10A is this formula with <M>n=2</M>: the weights 0.79 and 0.21 gave the estimate 0.58.
      </p>
      <MemorizeOrGeneralize />
      <p>
        In the widget, 12 training points lie on a ring. With the exact denoiser every ODE sample lands on a training point (100% within 0.15). Switch to a smoothed denoiser, the ideal one for the training set blurred by a kernel of width <M>h</M>: at <M>h=0.1</M> about 69% of samples are within 0.15 of a training point, at <M>h=0.25</M> about 20%, and the rest fill in between. The smoothed denoiser is an idealized stand-in for what a network does, not a model of any one network: a network with finite capacity cannot resolve 12 separate spikes of the target, and what it cannot fit is the blur that creates new samples. The cost is that samples drift off the data ring as <M>h</M> grows.
      </p>
      <p>
        What does a real network's blur look like? Kadkhodaie, Guth, Simoncelli and Mallat (ICLR 2024) study denoisers trained on faces. They show that if you train two networks on non-overlapping halves of the data, the two networks learn nearly the same function once the training set is large enough (about 10<sup>5</sup> face images in their examples), and their samples from the same noise are nearly identical. Below that size the networks memorize: for 1 to 100 images they reproduce the training set, and around 1,000 is a transition. The mechanism they identify: a bias-free denoiser behaves like adaptive shrinkage in a basis that depends on the noisy input, keeping coefficients above the noise and shrinking the rest, and the basis follows the contours and smooth regions of the specific image (a <Term id="geometry-adaptive-basis">geometry-adaptive harmonic basis</Term>). It is the denoiser's version of the cutoff in the last section: coefficients above the noise survive, the rest are shrunk.
      </p>
      <ReadingPaper
        paper="Generalization in diffusion models arises from geometry-adaptive harmonic representations (Kadkhodaie, Guth, Simoncelli, Mallat; ICLR 2024)"
        href="https://arxiv.org/abs/2310.02557"
        read={[
          <>Section 1 (Introduction), for the question: why do models not memorize?</>,
          <>Section 2.1 and 2.2 (Diffusion models and denoising; Transition from memorization to generalization), the experiment with disjoint training sets.</>,
          <>Section 3.1 (Denoising as shrinkage in an adaptive basis), the idea in the previous paragraph, Eq. 6 and the oracle shrinkage in Eq. 12.</>,
          <>Section 4 (Discussion), for the authors' own summary and the limits of the claims.</>,
        ]}
        skip={[
          <>The second half of Section 3 on synthetic geometric images (Figures 4 and 5): skim the figures, skip the PSNR-slope analysis.</>,
          <>Appendix A (training details), B and C (extra results), and the appendix derivations (D.1 to D.4) unless you reimplement. D.1 is the Tweedie relation of 10A, in their notation.</>,
        ]}
        notation={[
          [<M key="p" >{String.raw`y=x+z,\ z\sim\mathcal N(0,\sigma^2I)`}</M>, <M key="l">{String.raw`x_t=x_0+\sigma\epsilon`}</M>, <>The noisy input, with the signal scale fixed at 1.</>],
          [<M key="p">{String.raw`f_\theta(y)`}</M>, <M key="l">{String.raw`\hat x_0(x_t)`}</M>, <>The denoiser, an estimate of the clean image.</>],
          [<M key="p">{String.raw`\nabla\log p_\sigma(y)`}</M>, <M key="l">{String.raw`\nabla\log p_t(x_t)`}</M>, <>The score; Eq. 3 is the Tweedie relation.</>],
          [<M key="p">{String.raw`\lambda_k(y),\ e_k(y)`}</M>, <>shrinkage factors and directions</>, <>Eigenvalues and eigenvectors of the denoiser's Jacobian, the adaptive basis.</>],
          [<M key="p">{String.raw`N`}</M>, <>training set size</>, <>The variable they sweep from 1 to 10^5.</>],
        ]}
        keyFigure={
          <>
            Figure 2: networks trained on two non-overlapping subsets of faces produce nearly identical images from the same noise at <M>{String.raw`N=10^5`}</M>. Look for the rows of images and notice that the pairs match while neither matches a training image. Then Figure 1, where train and test PSNR curves coincide at large N.
          </>
        }
        claims={[
          [<>Small training sets are memorized, large ones are generalized, with a transition.</>, <>Figure 1: PSNR on train versus test at N from 1 to 10^5; the curves match at 10^5.</>],
          [<>At large N, models trained on disjoint sets learn almost the same function.</>, <>Figure 2: generated samples from the same noise nearly coincide at N = 10^5.</>],
          [<>The denoiser acts as adaptive shrinkage in a geometry-adaptive basis, near-optimal on simple geometric images.</>, <>Figures 3 to 5: eigenvectors of the Jacobian follow contours, and the PSNR slope approaches the optimal value for regular images.</>],
        ]}
      />
      <p>
        Other results complete the picture. Kamb and Ganguli (ICML 2025) show that two properties of convolutional denoisers, locality (each output pixel depends on a small patch) and equivariance (the same rule at every position, see <Link to="/course/04a-symmetry-and-equivariance#equivariance-and-invariance">04A</Link>), are enough to predict creative samples as mosaics of training patches. Bonnaire, Urfin, Biroli and Mezard (NeurIPS 2025) show that memorization appears only after a training time that grows with the dataset size, so the networks pass through a generalizing phase first. Intuition for the practical reader: more data, and stopping before the memorizing phase, both push away from copying.
      </p>
      <InTheWild title="Extracting training images from diffusion models">
        <p>
          Carlini et al. ("Extracting Training Data from Diffusion Models", USENIX Security 2023) used a generate-and-filter pipeline against state-of-the-art image diffusion models, including Stable Diffusion and Imagen, and extracted over a thousand training images, from photographs of individual people to company logos. They conclude that diffusion models are much less private than earlier generative models such as GANs, and that fixing this may need new privacy-preserving training methods. For a model trained on fall-detection footage of real people, that means a generator can in principle hand back a real person's face.
        </p>
      </InTheWild>

      <H3>In practice: resolution, data and memorization</H3>
      <p>
        What does this change about training a generator for the fall-detection project, or any project? Four rules.
      </p>
      <h4>Resolution</h4>
      <p>
        Shift the noise schedule up with resolution. Training at 256 and fine-tuning at 1024 with the same schedule moves the model off the noise levels it learned. Use the shift formula as a starting point and check that the first low-step samples already have the right layout. Start training at low resolution, then move up: layout is cheap to learn at 256 px and detail is the expensive part.
      </p>
      <h4>Compute is token count</h4>
      <p>
        Cost is driven by <M>N</M>. The cheapest wins, in order: stronger VAE compression (16x instead of 8x cuts tokens 4x), shorter or lower-frame-rate clips, lower resolution with a separate upsampler, larger patches. Check each one against what the output needs: a fall-detection augmenter needs body pose to be right over 2 to 3 seconds and does not need 1080p texture, so a small clip at 480p is the right size.
      </p>
      <h4>Data and privacy</h4>
      <p>
        Deduplicate the training data: a clip or frame that appears many times is seen many times by the model, which is the setting where copying is most likely. Prefer to keep identifiable content out of the training set altogether. For the fall project that means training the generator on skeletons, depth or blurred inputs rather than raw video, in line with <Link to="/deep/fall/05-privacy-and-edge#privacy-by-design">privacy by design</Link> where pixels never leave the device. A model trained on raw faces carries the risk shown by Carlini et al., and no filter on the outputs gives a guarantee.
      </p>
      <h4>Test for memorization</h4>
      <p>
        Generate a few thousand samples, embed them and the training images (pixels and a feature model), and compute the nearest-training-neighbour distance for each sample. Read the small-distance tail, not the mean: the <Term id="nn-memorization-test">nearest-neighbour test</Term> catches copies that the average hides. The block uses 50 planted near-copies among 1,000 samples.
      </p>
      <Code lang="python" file="nn_memorization.py">{String.raw`
import numpy as np
rng = np.random.default_rng(0)

d, n_train = 64, 5000                                 # stand-in "feature vectors" (shape (n, d))
train = rng.normal(size=(n_train, d))
novel = rng.normal(size=(950, d))                      # 950 fresh samples
copies = train[rng.integers(0, n_train, 50)] + 0.05 * rng.normal(size=(50, d))   # 50 near-copies
samples = np.vstack([novel, copies])                   # (1000, d)

# nearest-training-neighbour distance for each sample
d2 = (samples**2).sum(1)[:, None] + (train**2).sum(1)[None] - 2 * samples @ train.T
nn = np.sqrt(np.maximum(d2, 0).min(1))                 # (1000,)
print("samples:", samples.shape, " nn distances:", nn.shape)
print("mean nn distance :", nn.mean().round(2))
print("median           :", np.median(nn).round(2))
print("1st percentile   :", np.percentile(nn, 1).round(2))
print("fraction below 2 :", (nn < 2.0).mean().round(3))
# prints:
# samples: (1000, 64)  nn distances: (1000,)
# mean nn distance : 7.81
# median           : 8.15
# 1st percentile   : 0.37
# fraction below 2 : 0.05
`}</Code>
      <p>
        A mean of 7.8 looks harmless. The first percentile of 0.37 and the 5% of samples below 2 are the planted copies. Report the fraction below a threshold that you calibrate on held-out real data, and look at the closest pairs by eye.
      </p>
      <GoesWrong
        title="A good mean hides copies of real faces"
        symptom={<>The average nearest-neighbour distance between samples and training clips looks healthy, but a reviewer finds a handful of generated frames that show an identifiable patient.</>}
        cause={<>Memorization hits a few training items, usually ones the model saw often, so it lives in the tail of the distance distribution. A mean over thousands of samples dilutes it.</>}
        fix={<>Report the lowest percentiles and the count below a threshold, not the mean. Deduplicate before training. Inspect the closest sample and training pairs by eye, and keep faces out of the training inputs when the task does not need them.</>}
      />
      <FurtherReading
        items={[
          { title: 'Generalization in diffusion models arises from geometry-adaptive harmonic representations (Kadkhodaie et al., 2024)', href: 'https://arxiv.org/abs/2310.02557', why: 'The cleanest experiment on why models do not copy, with a mechanism you can follow.' },
          { title: 'Diffusion is spectral autoregression (Sander Dieleman, 2024)', href: 'https://sander.ai/2024/09/02/spectral-autoregression.html', why: 'The spectral view of this lesson, with plots on real images.' },
          { title: 'Extracting Training Data from Diffusion Models (Carlini et al., 2023)', href: 'https://www.usenix.org/conference/usenixsecurity23/presentation/carlini', why: 'The privacy side: what an attacker can pull out of a trained generator.' },
        ]}
      />
      <Checks>
        <Check q="Estimate the token count and the relative attention cost when you double the clip length and double both image sides, with the same VAE and patch size.">
          <p>
            Tokens scale as <M>{String.raw`T\cdot H\cdot W`}</M>, so doubling all three gives <M>{String.raw`2\times2\times2=8`}</M> times as many. Attention pairs scale as <M>N^2</M>, so 64 times as many. From the 108,000-token example, 5 s at 720p becomes 864,000 tokens for 10 s at 1440p. The linear parts of the network (MLPs) grow 8x, so the total cost lands between 8x and 64x and the attention share grows.
          </p>
        </Check>
        <Check q={<>Given <M>{String.raw`S(f)=Af^{-2}`}</M>, how does the cutoff frequency change when the noise standard deviation doubles, and what does it say about spending steps at high versus low noise?</>}>
          <p>
            The cutoff is <M>{String.raw`k_c=\sqrt A\,\alpha/\sigma`}</M>, so doubling <M>\sigma</M> halves it: one octave of frequency is lost. A schedule that is even in log SNR then moves the cutoff by a fixed number of octaves per step. At high noise only the lowest bands (the layout) are decided, and there are few coefficients in those bands but they carry most of the energy, so errors there are costly. At low noise each octave holds many coefficients but little energy each, so steps there refine texture. Spend steps evenly per octave and do not waste a large share at the extremes.
          </p>
        </Check>
        <Check q="Samples from your model have nearly zero nearest-neighbour distance to the training set. Name two changes to data or training and say which you try first.">
          <p>
            First, deduplicate the training set (and check which training items are copied: if they are the repeated ones, that confirms the cause). It is cheap and attacks the most common trigger. Second, stop training earlier or add data, since memorization appears after a training time that grows with the dataset size. A third option is to remove identifiable content from the inputs altogether, which is the strongest fix when the task allows it.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
