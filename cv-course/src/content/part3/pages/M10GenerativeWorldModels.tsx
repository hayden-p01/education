import { Link } from 'react-router-dom'
import { Check, Checks, Code, Fig, FurtherReading, GoDeeper, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term, TryIt, Walk } from '../../../components'
import M10Denoise from '../widgets/m10DenoiseWidget'

function PixelVsLatent() {
  const frame = (x: number, y: number, cls: string, key: string, label?: string) => (
    <g key={key}>
      <rect className={cls} x={x} y={y} width={44} height={32} rx={3} />
      {label && (
        <text className="t t-s mid" x={x + 22} y={y + 20} textAnchor="middle">
          {label}
        </text>
      )}
    </g>
  )
  const arrow = (x1: number, y: number, x2: number, cls = 's-line') => <line className={cls} x1={x1} y1={y} x2={x2} y2={y} />
  return (
    <svg viewBox="0 0 700 320" role="img" aria-label="Two ways to predict a future video frame from context frames. Top: an encoder and decoder that reconstruct future pixels, with the loss on every pixel. Bottom: a predictor that outputs the next latent, compared with the encoded future in latent space.">
      <text className="t t-b" x={10} y={20}>A. Pixel prediction (generative)</text>
      {[0, 1, 2].map((i) => frame(10 + i * 52, 40, 's-box', `a${i}`, `x${i + 1}`))}
      {arrow(168, 56, 200)}
      <rect className="s-acc" x={202} y={36} width={70} height={40} rx={4} />
      <text className="t mid" x={237} y={61} textAnchor="middle">encoder</text>
      {arrow(272, 56, 300)}
      <rect className="s-acc" x={302} y={36} width={80} height={40} rx={4} />
      <text className="t mid" x={342} y={61} textAnchor="middle">generator</text>
      {arrow(382, 56, 410)}
      {frame(412, 40, 's-heat', 'ap', 'x̂4')}
      <text className="t t-s" x={466} y={52}>vs</text>
      {frame(490, 40, 's-box', 'at', 'x4')}
      <text className="t t-s" x={10} y={100}>Loss on every pixel (or a diffusion loss on a latent that decodes to pixels).</text>
      <text className="t t-s t-heat" x={10} y={118}>Forced to represent: texture, lighting, every leaf.</text>
      <text className="t t-s t-heat" x={10} y={134}>Gains: you can look at it. Cost: large decoder, many sampling steps.</text>

      <line className="s-grid" x1={10} y1={150} x2={690} y2={150} />

      <text className="t t-b" x={10} y={180}>B. Latent prediction (JEPA style)</text>
      {[0, 1, 2].map((i) => frame(10 + i * 52, 200, 's-box', `b${i}`, `x${i + 1}`))}
      {arrow(168, 216, 200)}
      <rect className="s-acc" x={202} y={196} width={70} height={40} rx={4} />
      <text className="t mid" x={237} y={221} textAnchor="middle">encoder</text>
      {arrow(272, 216, 300)}
      <rect className="s-acc" x={302} y={196} width={80} height={40} rx={4} />
      <text className="t mid" x={342} y={221} textAnchor="middle">predictor</text>
      {arrow(382, 216, 410)}
      <rect className="s-heat" x={412} y={200} width={60} height={32} rx={3} />
      <text className="t mid" x={442} y={220} textAnchor="middle">ẑ4</text>
      <text className="t t-s" x={480} y={220}>vs</text>
      <rect className="s-box" x={504} y={200} width={104} height={32} rx={3} />
      <text className="t mid" x={556} y={220} textAnchor="middle">z4 = enc(x4)</text>
      <text className="t t-s" x={10} y={260}>Loss between two vectors (no pixel decoder in the objective).</text>
      <text className="t t-s t-heat" x={10} y={278}>Forced to represent: whatever the encoder keeps. Ignores unpredictable detail.</text>
      <text className="t t-s t-heat" x={10} y={294}>Risk: a collapsed encoder, so the target needs care. Nothing to look at</text>
      <text className="t t-s t-heat" x={10} y={310}>unless you train a separate decoder.</text>
    </svg>
  )
}

export default function M10GenerativeWorldModels() {
  return (
    <div className="m10">
      <Refresher>
        <p>
          The denoiser is a network whose tokens work as in <Link to="/course/04-2-transformers-and-pretraining#vision-transformers">vision transformers</Link>, and text conditioning uses the kind of text encoder introduced with <Link to="/course/04-2-transformers-and-pretraining#clip-and-image-text-embeddings">CLIP</Link>, both in lesson 04.2. The data-engine section assumes you have trained a detector, as in <Link to="/course/05-1-how-detectors-work#the-detection-problem">lesson 05.1</Link>.
        </p>
      </Refresher>
      <H3>Diffusion in one picture</H3>
      <p>
        A <Term id="diffusion-model">diffusion</Term> model is a denoiser trained at every noise level at once. You pick a clean sample <M>{String.raw`\mathbf{x}_0`}</M> (an image, a <Term id="latent-diffusion">latent</Term>, a 2D point), mix it with Gaussian noise on a fixed schedule, and ask a network to say what noise was added. If the network can do that at all noise levels, you can start from pure noise and subtract noise a little at a time until a sample from the data distribution is left.
      </p>
      <p>
        The forward process has a closed form, so you never simulate it step by step. Here <M>{String.raw`\mathcal N(0,I)`}</M> means every entry of the noise is an independent draw from a bell curve with mean 0 and variance 1. With <M>{String.raw`\bar\alpha_t`}</M> the cumulative product of <M>{String.raw`1-\beta_s`}</M>, a noisy sample at time <M>t</M> is drawn directly:
      </p>
      <Math label="(1)">{String.raw`\mathbf{x}_t = \sqrt{\bar\alpha_t}\,\mathbf{x}_0 + \sqrt{1-\bar\alpha_t}\,\boldsymbol\epsilon,\qquad \boldsymbol\epsilon\sim\mathcal N(0,I)`}</Math>
      <p>
        The two square roots keep the variance fixed when the data has unit variance: <M>{String.raw`(\sqrt{\bar\alpha_t})^2+(\sqrt{1-\bar\alpha_t})^2=1`}</M>. A useful summary is the signal-to-noise ratio <M>{String.raw`\mathrm{SNR}_t=\bar\alpha_t/(1-\bar\alpha_t)`}</M>. Worked example: at <M>{String.raw`\bar\alpha_t=0.36`}</M> the sample is <M>{String.raw`0.6\,\mathbf{x}_0+0.8\,\boldsymbol\epsilon`}</M> and the SNR is <M>{String.raw`0.36/0.64=0.56`}</M>, so the noise already has more power than the signal. At <M>{String.raw`\bar\alpha_t=10^{-4}`}</M> the SNR is about <M>{String.raw`10^{-4}`}</M> and <M>{String.raw`\mathbf{x}_t`}</M> is, for practical purposes, pure noise. The widget below sweeps this schedule on 300 points.
      </p>

      <M10Denoise />

      <p>
        Read the widget in both directions. Forward, the ring or the moons dissolve into one round Gaussian blob by <M>t=50</M>. Reverse, the same blob is pushed back onto the data, and points that start close together can end up on different modes, because the score field points to whichever mode is closer at that noise level. The reverse run uses the <em>exact</em> score of the noised data distribution, computed in closed form because the data is a Gaussian mixture. In a real model you do not have that formula; a trained network <M>{String.raw`\boldsymbol\epsilon_\theta(\mathbf{x}_t,t)`}</M> approximates it from examples.
      </p>

      <Note label="Epsilon and score are the same thing">
        <p>
          For the noised distribution <M>{String.raw`p_t`}</M> the score and the noise prediction differ only by a scale: <M>{String.raw`\nabla_{\mathbf{x}}\log p_t(\mathbf{x}_t)=-\boldsymbol\epsilon/\sqrt{1-\bar\alpha_t}`}</M>. That is why the code below can swap a network for the analytic score by multiplying by <M>{String.raw`-\sqrt{1-\bar\alpha_t}`}</M>.
        </p>
      </Note>

      <h4>Training: predict the noise</h4>
      <p>
        Training picks a random <M>t</M>, builds <M>{String.raw`\mathbf{x}_t`}</M> from equation (1), and regresses the noise that was used:
      </p>
      <Math label="(2)">{String.raw`\mathcal L = \mathbb E_{\mathbf{x}_0,\,t,\,\boldsymbol\epsilon}\,\big\|\boldsymbol\epsilon-\boldsymbol\epsilon_\theta(\mathbf{x}_t,t)\big\|^2`}</Math>
      <p>
        At small <M>t</M> the input is almost clean, so the network only has to spot a little fine-grained noise. At large <M>t</M> the input is almost pure noise, so the network has to decide global structure. One network handles both because <M>t</M> is an input. The answer is the same function family, evaluated at different noise levels.
      </p>

      <h4>Sampling: DDPM and DDIM</h4>
      <p>
        DDPM sampling runs the chain back with a fresh random draw at each step, typically hundreds to a thousand steps. <Term id="ddim">DDIM</Term> uses the same trained network but takes a deterministic path: estimate the clean sample, then re-noise it to the previous level using the <em>same</em> predicted noise.
      </p>
      <Math label="(3)">{String.raw`\hat{\mathbf{x}}_0=\frac{\mathbf{x}_t-\sqrt{1-\bar\alpha_t}\,\boldsymbol\epsilon_\theta}{\sqrt{\bar\alpha_t}},\qquad \mathbf{x}_{t-1}=\sqrt{\bar\alpha_{t-1}}\,\hat{\mathbf{x}}_0+\sqrt{1-\bar\alpha_{t-1}}\,\boldsymbol\epsilon_\theta`}</Math>
      <p>
        Because nothing random is added, you can skip steps (50 or even fewer instead of 1000) at some cost in detail. The widget above uses 50 steps.
      </p>

      <Code lang="python" file="ddim_numpy.py">{String.raw`
import numpy as np

rng = np.random.default_rng(0)

# Data: 8 Gaussians on a ring (radius 2, std 0.15). We know the mixture exactly.
K, R, S0 = 8, 2.0, 0.15
ang = 2 * np.pi * np.arange(K) / K
mu = R * np.stack([np.cos(ang), np.sin(ang)], axis=1)           # (K, 2)
x0 = mu[rng.integers(0, K, 300)] + S0 * rng.normal(size=(300, 2))

# Cosine schedule, T = 50 steps. abar[0] = 1 (clean), abar[T] ~ 0 (noise).
T = 50
u = np.arange(T + 1) / T
f = np.cos((u + 0.008) / 1.008 * np.pi / 2) ** 2
abar = np.clip(f / f[0], 1e-4, 1.0)

def forward(x0, t, eps):
    """x_t = sqrt(abar_t) x0 + sqrt(1 - abar_t) eps"""
    return np.sqrt(abar[t]) * x0 + np.sqrt(1 - abar[t]) * eps

def score(x, t):
    """Exact grad log p_t(x) when p_0 is the mixture above.
    p_t is a mixture of N(sqrt(abar) mu_k, (abar S0^2 + 1 - abar) I)."""
    a = abar[t]
    var = a * S0**2 + (1 - a)
    m = np.sqrt(a) * mu                                          # (K, 2)
    d = x[:, None, :] - m[None, :, :]                            # (N, K, 2)
    logw = -0.5 * (d**2).sum(-1) / var
    w = np.exp(logw - logw.max(1, keepdims=True))
    w /= w.sum(1, keepdims=True)                                 # responsibilities
    return -(w[..., None] * d).sum(1) / var

def eps_hat(x, t):
    """What a trained network would approximate: eps = -sqrt(1 - abar) * score."""
    return -np.sqrt(1 - abar[t]) * score(x, t)

def ddim(x, steps=T):
    for t in range(steps, 0, -1):
        e = eps_hat(x, t)
        x0_pred = (x - np.sqrt(1 - abar[t]) * e) / np.sqrt(abar[t])
        x = np.sqrt(abar[t - 1]) * x0_pred + np.sqrt(1 - abar[t - 1]) * e   # deterministic
    return x

eps = rng.normal(size=x0.shape)
xT = forward(x0, T, eps)
print("std of x_T:", xT.std().round(3), "(about 1: pure noise)")

z = rng.normal(size=(300, 2))                                    # fresh noise
out = ddim(z)
dist = np.linalg.norm(out[:, None] - mu[None], axis=-1).min(1)
print("mean distance of samples to nearest mode:", dist.mean().round(3), "(data std is 0.15)")
print("start radius:", np.linalg.norm(z, axis=1).mean().round(2), "-> end radius:", np.linalg.norm(out, axis=1).mean().round(2))
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>The data is 300 points from 8 Gaussians on a ring. Because we know the mixture, the score of every noised version has a formula: a mixture of Gaussians with means <M>{String.raw`\sqrt{\bar\alpha_t}\mu_k`}</M> and variance <M>{String.raw`\bar\alpha_t s_0^2+1-\bar\alpha_t`}</M>.</Walk.Step>
        <Walk.Step><code>abar</code> is the cosine schedule with 50 steps, clipped at 1e-4 so the last step is almost, but not exactly, pure noise.</Walk.Step>
        <Walk.Step><code>score</code> computes responsibilities with a softmax over components, then the weighted pull toward each noised mean. <code>eps_hat</code> converts it to a noise prediction. This function is the stand-in for the trained network.</Walk.Step>
        <Walk.Step><code>ddim</code> applies equation (3) 50 times. The final prints show the samples land about 0.18 from the nearest mode, close to the data spread of 0.15, and the mean radius moves from about 1.3 (noise) to about 2.0 (the ring).</Walk.Step>
      </Walk>

      <p>Now replace the formula with a network. The next snippet trains a tiny MLP to predict noise on a 2D two-moons set for 600 steps on CPU, then samples with the same DDIM loop.</p>
      <Code lang="python" file="eps_mlp.py">{String.raw`
import time
import numpy as np
import torch
import torch.nn as nn

torch.manual_seed(0)
np.random.seed(0)
T = 50
u = torch.arange(T + 1) / T
f = torch.cos((u + 0.008) / 1.008 * torch.pi / 2) ** 2
abar = (f / f[0]).clamp(min=1e-4)

def sample_data(n):                       # two moons, scaled to roughly [-1.5, 1.5]
    th = torch.rand(n) * torch.pi
    top = torch.stack([torch.cos(th), torch.sin(th)], 1)
    bot = torch.stack([1 - torch.cos(th), 0.5 - torch.sin(th)], 1)
    pick = (torch.rand(n) < 0.5).unsqueeze(1)
    return (torch.where(pick, top, bot) - torch.tensor([0.5, 0.25])) * 1.5 + 0.05 * torch.randn(n, 2)

net = nn.Sequential(nn.Linear(3, 128), nn.SiLU(), nn.Linear(128, 128), nn.SiLU(), nn.Linear(128, 2))
opt = torch.optim.Adam(net.parameters(), lr=2e-3)

t0 = time.time()
losses = []
for step in range(1, 601):
    x0 = sample_data(256)
    t = torch.randint(1, T + 1, (256,))
    eps = torch.randn_like(x0)
    a = abar[t].unsqueeze(1)
    xt = a.sqrt() * x0 + (1 - a).sqrt() * eps            # forward process
    pred = net(torch.cat([xt, (t / T).unsqueeze(1)], 1)) # eps_theta(x_t, t)
    loss = ((eps - pred) ** 2).mean()                    # simple regression loss
    opt.zero_grad(); loss.backward(); opt.step()
    losses.append(loss.item())
    if step % 100 == 0:
        print(f"step {step:3d}  mean loss of last 100: {np.mean(losses[-100:]):.3f}")

@torch.no_grad()
def sample(n):
    x = torch.randn(n, 2)
    for t in range(T, 0, -1):
        e = net(torch.cat([x, torch.full((n, 1), t / T)], 1))
        x0p = (x - (1 - abar[t]).sqrt() * e) / abar[t].sqrt()
        x = abar[t - 1].sqrt() * x0p + (1 - abar[t - 1]).sqrt() * e
    return x

s = sample(500)
ref = sample_data(500)
print("sample mean", s.mean(0).numpy().round(2), "data mean", ref.mean(0).numpy().round(2))
print(f"trained in {time.time() - t0:.1f}s")
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>The network takes <M>(x, y, t/T)</M> and outputs a 2D noise estimate. Two hidden layers of 128 units are enough for 2D data.</Walk.Step>
        <Walk.Step>Each step draws a batch of data, a random time per sample, builds <M>{String.raw`\mathbf{x}_t`}</M> with equation (1), and minimizes the squared error of equation (2).</Walk.Step>
        <Walk.Step>The loss does not go to zero. It floors well above zero (about 0.45 here) because at high noise the noise is nearly the whole input and the network cannot know which data point produced it. Do not expect a smooth drop to 0.</Walk.Step>
        <Walk.Step><code>sample</code> is the same DDIM loop as before with <code>net</code> in place of the analytic score. Matching the sample mean to the data mean is a weak check; plot the points to see the two moons.</Walk.Step>
      </Walk>

      <Note>
        <p>
          Other prediction targets exist. A network can predict <M>{String.raw`\mathbf{x}_0`}</M> directly, or the velocity <M>{String.raw`\mathbf{v}=\sqrt{\bar\alpha_t}\,\boldsymbol\epsilon-\sqrt{1-\bar\alpha_t}\,\mathbf{x}_0`}</M>. They are reparameterizations: given <M>{String.raw`\mathbf{x}_t`}</M>, any one of <M>{String.raw`\boldsymbol\epsilon`}</M>, <M>{String.raw`\mathbf{x}_0`}</M>, <M>{String.raw`\mathbf{v}`}</M> and the score determines the others. The choice changes the loss weighting across noise levels and the numerical behavior near <M>t=0</M> and <M>t=T</M>, not what the model can represent.
        </p>
      </Note>

      <h4>Latent diffusion</h4>
      <p>
        Running diffusion on pixels is expensive, because every denoising step is a full network pass over every pixel. Latent diffusion (the idea behind Stable Diffusion) first trains a VAE that compresses an image into a smaller latent, then runs diffusion in that latent space and decodes once at the end. A typical VAE downsamples 8x per side with 4 channels, so a 512 x 512 x 3 image (786,432 values) becomes a 64 x 64 x 4 latent (16,384 values), 48 times fewer. The denoiser runs on 16 thousand values per step instead of 786 thousand, which is what makes high resolution and many sampling steps affordable.
      </p>

      <ReadingPaper
        paper="Denoising Diffusion Probabilistic Models, DDPM (Ho, Jain and Abbeel, NeurIPS 2020)"
        href="https://arxiv.org/abs/2006.11239"
        read={[
          'Section 2 (Background), only the forward process: the line that adds noise on a schedule, and the closed form in terms of the cumulative product of alpha. It is equation (1) of this page.',
          'Algorithm 1 (Training) and Algorithm 2 (Sampling), on page 4. Five lines each, and they are the whole method.',
          'Section 3.4 (Simplified training objective) and Table 2, which shows why predicting the noise with the plain squared error works better than the full variational bound.',
        ]}
        skip={[
          'Sections 3.1 to 3.3 and Section 2\'s variational bound until you want to know where the loss weights come from. The derivation is for the "why", and Algorithms 1 and 2 already give the "how".',
          'Section 4.3 (progressive coding), Section 4.4 (interpolation) and the appendix tables of rate and distortion.',
        ]}
        notation={[
          [<M key="a">{String.raw`\mathbf{x}_0`}</M>, <M key="a2">{String.raw`\mathbf{x}_0`}</M>, 'a clean training sample'],
          [<M key="b">{String.raw`\bar\alpha_t`}</M>, <M key="b2">{String.raw`\bar\alpha_t`}</M>, 'cumulative product of (1 - beta_s), the fraction of signal left at step t'],
          [<M key="c">{String.raw`\boldsymbol\epsilon,\ \boldsymbol\epsilon_\theta`}</M>, <M key="c2">{String.raw`\boldsymbol\epsilon,\ \boldsymbol\epsilon_\theta`}</M>, 'the noise that was added, and the network that predicts it'],
          [<M key="d">{String.raw`L_{\text{simple}}`}</M>, 'equation (2)', 'squared error between the true and the predicted noise'],
          [<M key="e">{String.raw`t \sim \mathrm{Uniform}\{1,\dots,T\}`}</M>, 'a random t per sample', 'one network trained at every noise level, with t as input'],
          [<M key="f">{String.raw`\sigma_t \mathbf z`}</M>, 'fresh noise in DDPM sampling', 'the random draw DDIM leaves out'],
        ]}
        keyFigure={
          <p>
            Algorithm 1 beside Algorithm 2. In training, find the line that builds the noisy input and the line that takes the gradient step, and compare it with equation (2). In sampling, find the fresh random draw added at each step, then look at the page's DDIM equation (3), which removes it.
          </p>
        }
        claims={[
          ['Predicting the noise with a plain squared error beats the full variational bound.', 'Table 2: with the noise target, the simple loss gives FID 3.17 on CIFAR-10, against 13.51 for the full variational bound with the same noise target.'],
          ['Samples from one unconditional model are competitive with the best generators of 2020.', 'Table 1: FID 3.17 and Inception score 9.46 on unconditional CIFAR-10, a better FID than most models listed, including class-conditional ones.'],
          ['The price is slow sampling.', 'Section 4: T = 1000 steps with a linear schedule of beta from 1e-4 to 0.02, so one sample takes 1000 network evaluations. DDIM and later samplers cut this to tens.'],
        ]}
      />

      <GoDeeper to="/course/10a-diffusion-and-flow-matching#score-matching-and-denoising">The advanced page derives the denoising objective from score matching and links it to the reverse process.</GoDeeper>

      <H3>Flow matching and diffusion transformers</H3>
      <p>
        <Term id="flow-matching">Flow matching</Term> starts from the observation that you do not need the noise schedule at all. Choose a path between a data sample <M>{String.raw`\mathbf{x}_0`}</M> and a noise sample <M>{String.raw`\boldsymbol\epsilon`}</M>, then train a network to predict the velocity along it. Rectified flow uses the simplest path, a straight line:
      </p>
      <Math label="(4)">{String.raw`\mathbf{x}_\tau=(1-\tau)\,\mathbf{x}_0+\tau\,\boldsymbol\epsilon,\qquad \frac{d\mathbf{x}_\tau}{d\tau}=\boldsymbol\epsilon-\mathbf{x}_0,\qquad \mathcal L=\big\|\mathbf{v}_\theta(\mathbf{x}_\tau,\tau)-(\boldsymbol\epsilon-\mathbf{x}_0)\big\|^2`}</Math>
      <p>
        Sampling integrates the ODE from <M>{String.raw`\tau=1`}</M> (noise) down to <M>{String.raw`\tau=0`}</M> (data). With an Euler solver and <M>N</M> steps, each step is <M>{String.raw`\mathbf{x}\leftarrow\mathbf{x}-\Delta\tau\,\mathbf{v}_\theta`}</M> with <M>{String.raw`\Delta\tau=1/N`}</M>. If the learned flow were perfectly straight, a single step would land on the data. In practice paths bend because many data points could pair with one noise sample, so you still use tens of steps, but often fewer than a diffusion model of similar quality. Conventions differ between papers (which end is <M>\tau=0</M>, the sign of the velocity), so always check which direction a codebase integrates.
      </p>
      <p>
        The second change is the backbone. A <Term id="diffusion-transformer">diffusion transformer</Term> (DiT) drops the U-Net and processes the latent as a sequence of patch tokens, exactly like a ViT. With a 64 x 64 latent and 2 x 2 patches you get 32 x 32 = 1,024 tokens, each carrying the timestep and the conditioning through modulation or extra tokens. Transformers scale predictably with parameters and data, and they reuse everything you know from <Link to="/course/04-2-transformers-and-pretraining#vision-transformers">lesson 04.2</Link>: patch embedding, attention cost that grows with the square of the token count, and kernels tuned for matrix multiplies.
      </p>
      <p>
        Stable Diffusion 3 and FLUX.1 are recent image generators built from these pieces (a latent space, a transformer denoiser trained with a rectified-flow objective, text encoders for conditioning). For a vision engineer the takeaway is practical: the same token machinery and the same hardware tradeoffs apply. The snippet shows how you would call them with the diffusers library.
      </p>
      <Code lang="python" file="diffusers_sd3_flux.py">{String.raw`
# needs: pip install diffusers transformers accelerate sentencepiece, a GPU with ~16+ GB,
# and accepted licenses on Hugging Face for the gated checkpoints (downloads many GB).
import torch
from diffusers import StableDiffusion3Pipeline, FluxPipeline

sd3 = StableDiffusion3Pipeline.from_pretrained(
    "stabilityai/stable-diffusion-3-medium-diffusers", dtype=torch.float16
).to("cuda")
img = sd3("a shelf of cereal boxes, product photo", num_inference_steps=28, guidance_scale=7.0).images[0]
img.save("sd3.png")

flux = FluxPipeline.from_pretrained("black-forest-labs/FLUX.1-schnell", dtype=torch.bfloat16)
flux.enable_model_cpu_offload()                      # fits smaller GPUs, slower
img = flux("a shelf of cereal boxes, product photo", num_inference_steps=4, guidance_scale=0.0,
           max_sequence_length=256).images[0]        # schnell is distilled: no guidance, 4 steps
img.save("flux.png")
`}</Code>
      <Note kind="warn" label="Not run here">
        <p>
          This needs a GPU, gated model licenses and tens of gigabytes of downloads, so it was only compile-checked here, against the current diffusers documentation (<code>StableDiffusion3Pipeline</code> and <code>FluxPipeline</code>). The current docs use <code>dtype=</code>; older diffusers versions spell it <code>torch_dtype=</code>. FLUX.1 schnell is a timestep-distilled variant that uses no <Term id="classifier-free-guidance">guidance</Term> and 4 steps; the dev variant uses guidance and more steps. Check the model card for the current license terms before you use outputs commercially.
        </p>
      </Note>

      <GoDeeper to="/course/10a-diffusion-and-flow-matching#flow-matching">The advanced page explains flow matching as regression onto a velocity field and how it relates to diffusion.</GoDeeper>

      <H3>Conditioning and control</H3>
      <p>
        An unconditional generator draws any plausible image. You need it to draw the image you asked for. The standard way to inject text is a text encoder (CLIP, T5 or similar) that turns the prompt into a sequence of embeddings, which the denoiser reads through cross-attention (or joint attention with the image tokens, as in transformer designs). For images, you concatenate or attend to the encoded source: img2img starts the reverse process from a partly noised copy of your image, inpainting keeps the known region fixed at every step and only generates inside the mask, and outpainting is inpainting on an extended canvas.
      </p>
      <h4>Classifier-free guidance</h4>
      <p>
        Conditioning alone often under-follows the prompt. Classifier-free guidance fixes this by training the network with the condition randomly dropped (say 10% of the time) so that it learns both an unconditional and a conditional prediction. At sampling time you call it twice and extrapolate away from the unconditional one:
      </p>
      <Math label="(5)">{String.raw`\hat{\boldsymbol\epsilon}=\boldsymbol\epsilon_\varnothing+w\,(\boldsymbol\epsilon_c-\boldsymbol\epsilon_\varnothing)`}</Math>
      <p>
        With <M>w=1</M> you get the plain conditional prediction. With <M>w=7</M> you move seven times the distance from the unconditional answer toward the conditional one: the sample follows the prompt more closely and looks sharper, but diversity drops and large values produce over-saturated, artifact-prone images. The cost is two network evaluations per step (usually batched), so 28 steps at <M>w&gt;1</M> is 56 network calls.
      </p>
      <Code lang="python" file="cfg.py">{String.raw`
import torch

torch.manual_seed(0)
# Stand-ins for one network called twice: with the prompt (eps_c) and with an empty prompt (eps_u).
eps_u = torch.randn(1, 4, 8, 8)
eps_c = eps_u + 0.5                      # pretend the prompt shifts the prediction

w = 5.0
eps_hat = eps_u + w * (eps_c - eps_u)    # classifier-free guidance
print("mean shift at w=1:", (eps_u + 1.0 * (eps_c - eps_u) - eps_u).mean().item())
print("mean shift at w=5:", (eps_hat - eps_u).mean().item())
`}</Code>
      <Walk>
        <Walk.Step>Both predictions come from the same network: one with the prompt embedding, one with an empty prompt embedding.</Walk.Step>
        <Walk.Step>The guided prediction is the unconditional one plus <M>w</M> times the difference. At <M>w=5</M> the 0.5 shift becomes 2.5.</Walk.Step>
        <Walk.Step>The guided <M>{String.raw`\hat\epsilon`}</M> replaces the single prediction in the DDIM or flow update. Nothing else changes.</Walk.Step>
      </Walk>
      <GoesWrong
        title="Guidance scale set too high"
        symptom={<>Images look oversaturated and artifact-prone, and samples from different seeds look alike. A toy check shows the mechanism. The data is a ring of 8 Gaussians and the condition selects 3 neighbouring modes. At <M>w=1</M> the samples split 34, 32 and 34 percent across the 3 modes. At <M>w=7</M> the middle mode takes 93 percent, and at <M>w=15</M> all of them, while samples land beyond the data (mean radius 2.53 against 2.00, mean distance to the nearest mode 0.54 against 0.18).</>}
        cause={<>Equation (5) extrapolates past the conditional prediction. Large <M>w</M> pushes every sample toward the most prompt-typical region, so variety collapses, and it can push values outside the range the model was trained on, which shows up as saturation and artifacts.</>}
        fix={<>Start from the model card's value (the FLUX.1 schnell code above uses 0, the SD3 code uses 7.0) and sweep a few values on fixed seeds, judging diversity and saturation, not only prompt match. For synthetic training data prefer a lower <M>w</M> and more prompt variety, and pick <M>w</M> by the accuracy of the downstream model on real validation data.</>}
      />
      <h4>ControlNet and adapters</h4>
      <p>
        When a prompt cannot fix layout, <Term id="controlnet">ControlNet</Term> adds a trainable copy of the denoiser encoder that reads a control image (edges, depth, pose, a segmentation map) and feeds residuals into the frozen base model through zero-initialized layers. The generated image then respects the geometry of the control image, which is what makes it useful for data work (next section). LoRA personalizes a model cheaply: for a weight matrix <M>{String.raw`W\in\mathbb R^{d\times d}`}</M> you train <M>{String.raw`\Delta W=BA`}</M> with rank <M>r</M>. For <M>d=4096</M> and <M>r=16</M> that is 2 x 4096 x 16 = 131,072 parameters instead of 16.8 million, under 1% of the layer.
      </p>

      <GoDeeper to="/course/10a-diffusion-and-flow-matching#classifier-free-guidance">The advanced page derives classifier-free guidance from Bayes' rule on scores, in a few lines.</GoDeeper>

      <H3>Video generation</H3>
      <p>
        A <Term id="video-generation">video generator</Term> adds a time axis to everything above. A 3D VAE compresses frames in space and time (for example 8x per side and 4x in time), the denoiser is a transformer over space-time patches, and attention is spread across frames so objects can stay consistent. Token counts grow fast. An 832 x 480 clip with 96 frames, 8x8x4 compression and 2 x 2 patches gives 24 x 30 x 52 = 37,440 tokens, so full attention costs about 1.4 billion token pairs per head per layer. That is why video models lean on efficient attention, lower resolution plus upsampling, and shorter clips.
      </p>
      <p>
        Veo (Google) is a closed video generator you reach through an API, and Wan and HunyuanVideo are open models you can run and study. The field moves fast: OpenAI discontinued its Sora app on April 26, 2026 and the Sora API on September 24, 2026, so check what is still available before you plan around any named product. The hard parts are the same across them: temporal consistency (identity and appearance staying put), physical plausibility, long clips, camera control, and compute. Evaluation is weak. Metrics of visual quality miss physics errors, such as an object passing through another, so human review remains the common check.
      </p>
      <Note kind="warn">
        <p>
          A clip that looks right is not evidence the model has a correct model of the world. Treat claims about physics from generated video as hypotheses to test, not as findings.
        </p>
      </Note>

      <GoDeeper to="/course/10c-sequence-generation#diffusion-forcing">The advanced page shows how Diffusion Forcing trains per-frame noise levels so long videos stay stable.</GoDeeper>

      <H3>Generative models as data engines</H3>
      <p>
        If you ship a detector you will meet cases you cannot collect enough of: an unusual fall posture, a cluttered shelf, rare lighting. Generators can fill gaps, add background variety, and create variants of known cases. The rule is that labels must stay exact. That points to controlled methods:
      </p>
      <Table label="Ways to make labeled synthetic images">
        <thead>
          <tr><th>Method</th><th>Where the label comes from</th><th>Main risk</th></tr>
        </thead>
        <tbody>
          <tr><td>ControlNet from a depth or segmentation map</td><td>The map you conditioned on</td><td>Small layout drift, so boxes can be a few pixels off</td></tr>
          <tr><td>Inpainting with a known mask</td><td>The mask you drew</td><td>Content at the mask edge looks pasted in</td></tr>
          <tr><td>Compositing rendered or cut-out objects</td><td>The placement you chose</td><td>Lighting and scale mismatch</td></tr>
          <tr><td>Free-form text-to-image, then auto-label</td><td>A model's guess</td><td>Label errors you cannot see</td></tr>
        </tbody>
      </Table>
      <p>
        Risks to plan for. The domain gap: generated images are cleaner and more canonical than your camera, and a detector can learn generator artifacts instead of the object. Narrow diversity: prompts collapse to a few typical looks. Leakage: a generator trained on public images may reproduce test content. So the rule is simple. Train on whatever helps, but evaluate only on real data from your deployment, and measure the effect of <Term id="synthetic-data">synthetic data</Term> with an ablation (with and without it, same real validation set). Compare with classical augmentation and with simulators in <Link to="/course/11-shipping-vision">module 11</Link>.
      </p>
      <GoesWrong
        title="Trusting synthetic data because it looks real"
        symptom={<>The detector scores near-perfectly on held-out synthetic images and clearly worse on frames from your camera. The generated set scored a good <Term id="frechet-inception-distance">FID</Term>, and the team judged it by eye.</>}
        cause={<>FID compares feature statistics of two image sets. It says nothing about whether a box is in the right place or a label is correct, and a low score is compatible with a detector that learned the generator's artifacts (smooth backgrounds, canonical poses, a typical look) instead of the object.</>}
        fix={<>Judge generated data only by what a model trained on it does on real validation frames from your deployment: train with and without it, same real validation set, and report the difference per slice. Keep the generator's output out of the validation and test sets.</>}
      />
      <InTheWild title="Waymo World Model: generated sensor data for rare driving cases">
        <p>
          In February 2026 Waymo described the Waymo World Model, a generative simulator built on Google DeepMind's Genie 3 and adapted to driving. It produces camera and lidar data, with the lidar tailored to Waymo's own sensors, for cases a fleet seldom meets: a tornado, a flooded cul-de-sac, an elephant on the road. Engineers steer it with driving-action control (to test counterfactual routes), scene-layout control and language control (time of day, weather). Its output is used to test the Waymo Driver in simulation. It is this section's idea at scale: a generator fills the gaps in real data, and the safety evidence still comes from real driving.
        </p>
      </InTheWild>

      <H3>Predictive world models</H3>
      <p>
        The term is used broadly, so start with a working definition: a <Term id="world-model">world model</Term> predicts how a scene changes, possibly in response to an action. Under that definition many different systems qualify, and the evidence behind them is uneven. A lot of it is demos rather than held-out benchmarks. Read each claim for what was actually tested.
      </p>
      <Fig caption="The same video context, two training targets. A: a generator predicts future pixels. B: a predictor outputs a latent that is compared with the encoded future. What each forces the model to represent, and what it costs, is written under each row." wide>
        <PixelVsLatent />
      </Fig>
      <ul>
        <li><b><Term id="jepa">V-JEPA 2</Term></b> (Meta, 2025) pretrains a video encoder by predicting masked parts of a video in a learned latent space instead of in pixels, on over a million hours of video. An action-conditioned variant (V-JEPA 2-AC) was used for planning in robotics. It is a model for understanding and planning, not one you look at.</li>
        <li><b>Genie 2, Genie 3 and Genie 4</b> (Google DeepMind) generate interactive environments you can steer. Genie 3 runs in real time and keeps a scene consistent for minutes, with promptable world events. The public reaches these models only through Google's Project Genie prototype (launched in January 2026 for Google AI Ultra subscribers on Genie 3, and offering Genie 4 since November 2026), so you cannot run your own tests on the models.</li>
        <li><b>NVIDIA Cosmos</b> is a platform of world foundation models for physical AI: Cosmos Predict (future video), Cosmos Transfer (controlled generation from simulator or spatial inputs) and Cosmos Reason (a vision-language model for physical reasoning). Newer generations exist.</li>
        <li><b>DreamerV3</b> learns a latent dynamics model and trains a reinforcement-learning agent inside its imagined rollouts.</li>
      </ul>
      <p>
        Pixel versus latent prediction is the key design choice. Pixel prediction gives you something to inspect and can be reused as a data source, but it spends capacity on detail that is unpredictable (the exact motion of leaves), and it needs a heavy decoder and many sampling steps. Latent prediction ignores what the encoder discards, which makes planning cheaper, but you can only judge it indirectly, through a downstream task.
      </p>
      <Note label="Four questions to ask of any world-model claim">
        <ul>
          <li>Is it action-conditioned, or does it only continue a video?</li>
          <li>How long is the rollout, and does quality hold at the end?</li>
          <li>Is it tested against held-out physics (a measurable prediction) or judged by eye?</li>
          <li>Is the model available, or only a demo?</li>
        </ul>
      </Note>

      <GoDeeper to="/course/10e-2-generative-policies#video-generation-as-policy">The advanced page shows how a video generator can act as a policy by predicting the frames that lead to a goal.</GoDeeper>

      <H3>Open problems</H3>
      <ul>
        <li><b>Physical consistency.</b> Objects should keep their identity, shape and position when they leave the frame and return. Long rollouts still drift.</li>
        <li><b>Action control.</b> Does the model respond correctly to what an agent does, and does it respond for the right causal reason?</li>
        <li><b>Measurement.</b> We need metrics that test physics and controllability, not looks. Without them progress claims are hard to compare.</li>
        <li><b>Cost and provenance.</b> Compute and data cost remain large. Detecting and labeling generated media is an open engineering problem. Using generative priors inside perception tasks, such as depth or 3D from a video model, is an active direction (see lessons <Link to="/course/08-1-depth-and-point-clouds">08.1</Link> and <Link to="/course/08-2-neural-3d">08.2</Link>).</li>
      </ul>

      <Note kind="key" label="In practice">
        <ul>
          <li>Pick a generator by what you need from it: inspectable pixels for data, or a latent model for planning. Check that the product still exists and that you may use its output.</li>
          <li>Treat synthetic data as a hypothesis. Keep exact labels, add it in measured amounts, and decide by accuracy on real validation frames.</li>
          <li>Budget latency and cost in network calls: steps times guidance (two calls per step) times tokens, and set the guidance scale by sweeping, not by default.</li>
          <li>Ask the four questions about any world-model claim before building on it.</li>
        </ul>
      </Note>

      <TryIt>
        <li>In the widget, switch to <b>Two moons</b> and scrub the reverse run. At which t do the two moons first become visibly separate? Compare with the SNR in the readout at that t.</li>
        <li>In <code>ddim_numpy.py</code>, change <code>T</code> to 10 and rerun. How much does the mean distance to the nearest mode grow? Try 5 and 2.</li>
        <li>In <code>eps_mlp.py</code>, train for 100 steps instead of 600 and look at the sample mean. Then train for 2000 steps and compare the loss.</li>
        <li>In <code>cfg.py</code>, set <code>w = 0</code>, <code>1</code> and <code>10</code> and say which two give a predictable result without running them.</li>
      </TryIt>

      <FurtherReading
        items={[
          { title: 'Denoising Diffusion Probabilistic Models', href: 'https://arxiv.org/abs/2006.11239', why: 'the paper behind this page\'s equations (1) and (2); the algorithms are five lines each.' },
          { title: 'What are Diffusion Models? (Lilian Weng)', href: 'https://lilianweng.github.io/posts/2021-07-11-diffusion-models/', why: 'one long post that walks from DDPM to guidance and latent diffusion with all the algebra shown.' },
          { title: 'The Illustrated Stable Diffusion (Jay Alammar)', href: 'https://jalammar.github.io/illustrated-stable-diffusion/', why: 'pictures of how the text encoder, the latent denoiser and the decoder fit together.' },
        ]}
      />

      <Checks>
        <Check q={<>Given the forward formula, what does the network see at <M>t</M> near 0 compared with <M>t</M> near the end, and why can a single network handle both?</>}>
          <p>
            Near <M>t=0</M>, <M>{String.raw`\bar\alpha_t\approx1`}</M>, so the input is almost the clean sample plus faint noise, and the task is fine cleanup. Near the end, <M>{String.raw`\bar\alpha_t\approx0`}</M>, the input is nearly pure noise, and the task is to choose global structure. The two tasks are different, but they are the same function of <M>{String.raw`(\mathbf{x}_t,t)`}</M>. Feeding <M>t</M> in (and the SNR changes smoothly with it) lets one set of weights specialize by noise level.
          </p>
        </Check>
        <Check q="A teammate wants to train a fall detector on generated videos. What would you check before trusting the result, and what test set would you use?">
          <p>
            Check that the labels are exact (generated from a known pose or mask, not guessed), that the people, rooms, cameras and lighting resemble your deployment, that falls are not all the same few poses, and that the generator did not memorize test content. Run an ablation with and without synthetic data. The test set must be real video from your deployment cameras, split by site and time, with real non-fall activities such as sitting down and bending as hard negatives. Report the false-alarm rate at fixed recall, not only accuracy.
          </p>
        </Check>
        <Check q="What is the difference between a video generator and a world model? Name one test that would separate them.">
          <p>
            A video generator produces plausible clips from a prompt. A world model, in the working definition above, predicts how a scene changes and is useful for acting or planning, usually conditioned on actions. A test that separates them: give the model an action sequence it never saw, roll out, and compare against what really happens (a real robot, or a simulator with known physics), including after objects leave the frame and return. A generator can score well on visual quality and still fail this test.
          </p>
        </Check>
        <Check q="With cosine abar_t = 0.36 and a clean data value of 2.0 and noise value of -1.0, what is x_t, and what is the SNR?">
          <p>
            <M>{String.raw`\mathbf{x}_t=0.6\cdot2.0+0.8\cdot(-1.0)=1.2-0.8=0.4`}</M>. The SNR is <M>{String.raw`0.36/0.64=0.5625`}</M>. The signal is scaled by 0.6 and the noise by 0.8, so noise power (0.64) exceeds signal power (0.36).
          </p>
        </Check>
      </Checks>
    </div>
  )
}
