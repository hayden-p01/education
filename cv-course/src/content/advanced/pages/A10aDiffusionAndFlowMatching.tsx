import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { Check, Checks, Code, Fig, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term, useUid } from '../../../components'
import { MeanVsSamples } from '../widgets/a10a/MeanVsSamples'
import { TwoMoonsLab } from '../widgets/a10a/TwoMoonsLab'
import '../styles/a10a.css'

/** A 1D density (two bumps) with the score drawn as arrows along the axis. */
const Math_exp = globalThis.Math.exp
const Math_log = globalThis.Math.log
const Math_tanh = globalThis.Math.tanh

function ScoreFig() {
  const uid = useUid()
  const comp = (x: number, m: number, s: number) => Math_exp(-0.5 * ((x - m) / s) ** 2) / (s * 2.5066)
  const p = (x: number) => 0.5 * comp(x, -1, 0.5) + 0.5 * comp(x, 1.2, 0.4)
  const lp = (x: number) => Math_log(p(x))
  const X = (x: number) => 230 + x * 70
  const xs = Array.from({ length: 121 }, (_, i) => -3 + i * 0.05)
  const curve = xs.map((x) => `${X(x)},${130 - 140 * p(x)}`).join(' ')
  const arrows = Array.from({ length: 13 }, (_, i) => -2.7 + i * 0.45).map((x) => {
    const sc = (lp(x + 1e-4) - lp(x - 1e-4)) / 2e-4
    return { x, len: Math_tanh(sc / 3) * 26 }
  })
  return (
    <svg viewBox="0 0 460 190" role="img" aria-label="A density with two bumps. Below it, arrows along the axis point toward the nearest bump and shrink to zero at each bump's top.">
      <defs>
        <marker id={`${uid}a`} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={6} markerHeight={6} orient="auto">
          <path className="ah-heat" d="M0,0 L10,5 L0,10 z" />
        </marker>
      </defs>
      <rect className="s-panel" x={0} y={0} width={460} height={190} rx={6} />
      <polyline className="s-lineacc" fill="none" points={curve} strokeWidth={2.5} />
      <line className="s-grid" x1={10} y1={130} x2={450} y2={130} />
      {arrows.map((a) => (
        <line key={a.x} className="s-lineheat" x1={X(a.x) - a.len / 2} y1={158} x2={X(a.x) + a.len / 2} y2={158} markerEnd={`url(#${uid}a)`} />
      ))}
      <text className="t t-s t-acc" x={12} y={22}>density p(x)</text>
      <text className="t t-s t-heat" x={12} y={184}>score: arrows along the gradient of log p</text>
    </svg>
  )
}

export default function A10aDiffusionAndFlowMatching() {
  return (
    <div className="a10a">
      <Refresher>
        <p>
          From <Link to="/course/10-generative-world-models#diffusion-in-one-picture">module 10</Link> you know the picture: add Gaussian noise on a schedule, train a network to undo it, then sample by denoising step by step. You also met the straight-line path of <Link to="/course/10-generative-world-models#flow-matching-and-diffusion-transformers">flow matching</Link> and the guidance formula in <Link to="/course/10-generative-world-models#conditioning-and-control">conditioning and control</Link>. This lesson asks why those recipes work. Notation: a noisy sample is <M>{String.raw`x_t=\alpha_t x_0+\sigma_t\epsilon`}</M> with <M>{String.raw`\alpha_t=\sqrt{\bar\alpha_t}`}</M> and <M>{String.raw`\sigma_t=\sqrt{1-\bar\alpha_t}`}</M>, so module 10's equation (1) is the same thing. The flow path is <M>{String.raw`x_t=(1-t)x_0+t\epsilon`}</M>, with time <M>t</M> where module 10 wrote <M>{String.raw`\tau`}</M>. The related denoising task is in <Link to="/course/04b-representation-learning#surrogate-tasks-compression-denoising-imputation">04B</Link>.
        </p>
      </Refresher>

      <p>
        Your shelf counter keeps failing on one rare cereal box, and you have eleven photos of it. You want a model that produces new, varied, correctly labelled images of that box on a shelf (see <Link to="/deep/shelf/03-sku-recognition#synthetic-data-for-new-and-rare-skus">synthetic data for rare SKUs</Link>). What does it mean to learn "a distribution over images" so that you can draw from it? And why does the obvious approach, a regression network from a prompt to an image, give a gray smear? This lesson answers both, and ends with the two knobs you actually turn: the training target and the guidance weight.
      </p>

      <H3>The generative zoo</H3>
      <p>
        Every generative model tries to fit a model density <M>{String.raw`p_\theta`}</M> to the data density <M>{String.raw`p_{\text{data}}`}</M>, so that sampling from <M>{String.raw`p_\theta`}</M> gives new data. They differ in what they trade away. Before the table, the one idea that explains why regression fails.
      </p>
      <Note kind="key" label="Quick refresher: conditional expectation">
        <p>
          The expectation <M>{String.raw`\mathbb E[y]`}</M> is the probability-weighted average of <M>y</M>. The conditional expectation <M>{String.raw`\mathbb E[y\mid x]`}</M> is the same average, restricted to data that share the input <M>x</M>. Tiny example: for one input <M>x</M>, the next frame shows the person at <M>y=+1</M> (fell right) or <M>y=-1</M> (fell left), each with probability 0.5. Then <M>{String.raw`\mathbb E[y\mid x]=0.5(+1)+0.5(-1)=0`}</M>, a position where nobody fell.
        </p>
      </Note>
      <p>
        Train any network <M>f</M> with squared error and it converges to this average. The reason is a one-line identity: the error splits into the spread of <M>y</M> around its conditional mean plus the distance of your prediction from that mean,
      </p>
      <Math>{String.raw`\mathbb E\,\|y-f(x)\|^2=\mathbb E\,\|y-m(x)\|^2+\mathbb E\,\|m(x)-f(x)\|^2,\qquad m(x)=\mathbb E[y\mid x]`}</Math>
      <p>
        and only the second term depends on <M>f</M>. <b>Result.</b> The MSE-optimal predictor is the <Term id="conditional-mean">conditional mean</Term>, <M>{String.raw`f^{\ast}(x)=\mathbb E[y\mid x]`}</M>. <b>Intuition.</b> Take the two futures at <M>{String.raw`\pm1`}</M>. Predicting 0 costs <M>{String.raw`\tfrac12(1)+\tfrac12(1)=1`}</M>. Predicting a real future, say <M>+1</M>, costs <M>{String.raw`\tfrac12(0)+\tfrac12(4)=2`}</M>. The loss pays you to hedge, so a next-frame regressor draws a ghost between the two outcomes, and a prompt-to-image regressor draws the average of all the cereal boxes it has ever seen. The widget shows the hedge directly, and the block after it confirms it with a trained network.
      </p>

      <MeanVsSamples />
      <p>
        Slide the separation up: the regressor line stays between the modes, so its distance to the nearest real value grows, while the irreducible error <M>{String.raw`\text{sep}^2p(1-p)`}</M> grows with it. The sampler never has this problem, because it returns one real future per draw. Making that possible for images is what the rest of the lesson is about. Later lessons return to the point for <Link to="/course/10d-3d-from-generative-priors">few-view 3D</Link> and <Link to="/course/10e-2-generative-policies">robot actions</Link>.
      </p>
      <Code lang="python" file="mean_vs_samples.py">{String.raw`
import torch, torch.nn as nn
torch.manual_seed(0)

# Ambiguous "next frame": given x, y is +1 or -1 with equal probability.
n = 4000
x = torch.rand(n, 1)
y = torch.where(torch.rand(n, 1) < 0.5, 1.0, -1.0) + 0.05 * torch.randn(n, 1)

net = nn.Sequential(nn.Linear(1, 32), nn.Tanh(), nn.Linear(32, 1))
opt = torch.optim.Adam(net.parameters(), lr=1e-2)
for _ in range(300):
    loss = ((net(x) - y) ** 2).mean()        # plain MSE regression
    opt.zero_grad(); loss.backward(); opt.step()

pred = net(torch.tensor([[0.5]])).item()
print("MSE loss floor:", round(loss.item(), 3), "(about 1: the variance of y given x)")
print("regressor output at x=0.5:", round(pred, 3), "(a value no data point has)")
print("distance to nearest mode:", round(min(abs(pred - 1), abs(pred + 1)), 3))
print("a sampler would output +1 or -1; shapes:", x.shape, y.shape)
# prints:
# MSE loss floor: 1.003 (about 1: the variance of y given x)
# regressor output at x=0.5: -0.062 (a value no data point has)
# distance to nearest mode: 0.938
# a sampler would output +1 or -1; shapes: torch.Size([4000, 1]) torch.Size([4000, 1])
`}</Code>
      <p>
        The loss sits at 1.0, exactly the variance of <M>y</M>, and the output at <M>x=0.5</M> is nearly 0, a value no training point has. Note that the loss cannot go lower however long you train.
      </p>

      <h4>What each family gives up</h4>
      <p>
        Generative families answer "how do we draw a real future" in different ways. A VAE decodes a latent, but its likelihood-bound training blurs. A GAN trains a generator against a critic, which gives sharp images but unstable training and dropped modes. An autoregressive model factorizes the density into a chain of conditionals and gets exact likelihoods, but must sample one token at a time. A normalizing flow is an invertible network with exact likelihoods, but invertibility constrains the architecture. Diffusion and flow models, the subject of this lesson, regress a simple target and sample by solving an equation.
      </p>
      <Table label="Generative model families">
        <thead>
          <tr><th>Family</th><th>Training objective</th><th>Exact likelihood</th><th>Sampling cost</th><th>Mode coverage</th><th>Typical failure</th></tr>
        </thead>
        <tbody>
          <tr><td>VAE</td><td>evidence lower bound</td><td>bound only</td><td>1 pass</td><td>good</td><td>blurry samples</td></tr>
          <tr><td>GAN</td><td>adversarial game</td><td>no</td><td>1 pass</td><td>can drop modes</td><td>unstable training, mode collapse</td></tr>
          <tr><td>Autoregressive</td><td>next-token cross-entropy</td><td>yes</td><td>one pass per token</td><td>good</td><td>slow, errors compound along the chain</td></tr>
          <tr><td>Normalizing flow</td><td>exact log-likelihood</td><td>yes</td><td>1 pass (invertible net)</td><td>good</td><td>architecture constraints limit quality</td></tr>
          <tr><td>Diffusion</td><td>denoising regression</td><td>via the ODE, or a bound</td><td>tens to hundreds of passes</td><td>good</td><td>slow sampling, guidance trade-off</td></tr>
          <tr><td>Flow matching</td><td>velocity regression</td><td>via the ODE</td><td>tens of passes, fewer with straight paths</td><td>good</td><td>bent paths when pairs cross</td></tr>
        </tbody>
      </Table>
      <h4>The score, an arrow field instead of a density</h4>
      <p>
        Fitting a density directly has a snag: a density must integrate to 1, so a model <M>{String.raw`p_\theta(x)=e^{-E_\theta(x)}/Z_\theta`}</M> needs the normalizer <M>{String.raw`Z_\theta`}</M>, a sum over all possible images. Diffusion sidesteps it by learning the gradient of the log density, called the <Term id="score-function">score</Term>.
      </p>
      <Note kind="key" label="Quick refresher: what a gradient of log-density means">
        <p>
          <M>{String.raw`\nabla_x\log p(x)`}</M> is a vector at every point <M>x</M> that points in the direction where the density rises fastest. For a standard Gaussian, <M>{String.raw`\log p=-x^2/2+\text{const}`}</M>, so the score is <M>{String.raw`-x`}</M>. At <M>x=2</M> it equals <M>-2</M>: go left, toward the mean, and the farther away you are, the harder the pull. The constant disappears when you differentiate, and that constant is where the normalizer lives.
        </p>
      </Note>
      <Fig caption="A two-bump density and its score. The arrows always point toward the nearest bump and vanish at each top. A model that knows these arrows can move any point uphill without ever knowing the density's normalizer.">
        <ScoreFig />
      </Fig>
      <p>
        <b>Result.</b> The score <M>{String.raw`s(x)=\nabla_x\log p(x)`}</M> is unaffected by <M>{String.raw`Z_\theta`}</M>, since <M>{String.raw`\nabla_x\log(e^{-E}/Z)=-\nabla_xE`}</M>. <b>Intuition.</b> A diffusion model never evaluates "how likely is this image"; it learns which way is more likely and follows it. Follow the arrows from a random point and you arrive at a plausible sample.
      </p>

      <H3>Score matching and denoising</H3>
      <p>
        How do you train a network to output arrows toward a density you only know through samples? The trick is to add noise, so that the arrow can be computed for each sample separately.
      </p>
      <Note kind="key" label="Quick refresher: the Gaussian and how to sample one">
        <p>
          A Gaussian <M>{String.raw`\mathcal N(\mu,\sigma^2)`}</M> has a bell-shaped density centred at <M>\mu</M> with spread <M>\sigma</M>. To draw from it, draw <M>{String.raw`z\sim\mathcal N(0,1)`}</M> and return <M>{String.raw`\mu+\sigma z`}</M>. With <M>{String.raw`\mu=2,\ \sigma=0.5`}</M> and <M>z=1.2</M>, the draw is <M>2.6</M>. In 2D or in an image, <M>{String.raw`\epsilon\sim\mathcal N(0,I)`}</M> is one independent draw per coordinate. The noisy sample <M>{String.raw`x_t=\alpha_tx_0+\sigma_t\epsilon`}</M> is exactly this recipe with mean <M>{String.raw`\alpha_tx_0`}</M> and spread <M>{String.raw`\sigma_t`}</M>.
        </p>
      </Note>
      <p>
        The forward process is <M>{String.raw`x_t=\alpha_tx_0+\sigma_t\epsilon`}</M>, and a schedule is just a choice of the pair <M>{String.raw`(\alpha_t,\sigma_t)`}</M>. Its <Term id="diffusion-snr">signal-to-noise ratio</Term> is <M>{String.raw`\mathrm{SNR}_t=\alpha_t^2/\sigma_t^2`}</M>. Worked example: <M>{String.raw`\alpha_t=0.8,\ \sigma_t=0.6`}</M> keeps the variance at 1 (<M>{String.raw`0.64+0.36`}</M>) and gives SNR <M>{String.raw`0.64/0.36=1.78`}</M>, so the signal still has about twice the power of the noise. The forward noising has Gaussian marginals at each <M>t</M>, which is why you can jump to any <M>t</M> directly.
      </p>
      <h4>Why predicting the noise teaches the score</h4>
      <p>
        Given a single clean point <M>x_0</M>, the noisy point has the density <M>{String.raw`\mathcal N(\alpha_tx_0,\sigma_t^2I)`}</M>. The gradient of its log density is <M>{String.raw`-(x_t-\alpha_tx_0)/\sigma_t^2=-\epsilon/\sigma_t`}</M>. That is known exactly for every training pair. <b>Result.</b> Regressing a network on this per-pair target is <Term id="denoising-score-matching">denoising score matching</Term> (Vincent, 2011), and the network converges to the score of the <em>marginal</em> noised distribution <M>{String.raw`p_t`}</M>. <b>Intuition.</b> For the same reason that a regressor learns a conditional mean (previous section), the many per-pair arrows that pass through the same <M>x_t</M> are averaged into one arrow. Predicting <M>\epsilon</M> and predicting the score differ by the constant factor <M>{String.raw`-\sigma_t`}</M>.
      </p>
      <p>The next refresher is needed for the derivation below.</p>
      <Note kind="key" label="Quick refresher: Bayes' rule">
        <p>
          <M>{String.raw`P(A\mid B)=P(B\mid A)\,P(A)/P(B)`}</M>. Tiny example: the clean value is <M>{String.raw`x_0=\pm1`}</M> with prior 0.5 each, and you observe <M>{String.raw`x_t=0.3`}</M> after <M>{String.raw`\alpha=0.8,\ \sigma=0.6`}</M>. The likelihoods are <M>{String.raw`\exp(-\tfrac12(0.5/0.6)^2)=0.71`}</M> for <M>+1</M> and <M>{String.raw`\exp(-\tfrac12(1.1/0.6)^2)=0.19`}</M> for <M>-1</M>. So <M>{String.raw`P(x_0=+1\mid x_t)=0.71/(0.71+0.19)=0.79`}</M>, and the average guess is <M>{String.raw`0.79(+1)+0.21(-1)=0.58`}</M>.
        </p>
      </Note>
      <h4>Derivation: denoising equals score estimation (Tweedie)</h4>
      <p>We want the score of the marginal <M>{String.raw`p_t(x)=\int p(x\mid x_0)\,p(x_0)\,dx_0`}</M>, where <M>{String.raw`p(x\mid x_0)=\mathcal N(x;\alpha_tx_0,\sigma_t^2I)`}</M>.</p>
      <p>Step 1. Differentiate under the integral, using the Gaussian's gradient <M>{String.raw`\nabla_xp(x\mid x_0)=-\tfrac{x-\alpha_tx_0}{\sigma_t^2}\,p(x\mid x_0)`}</M>:</p>
      <Math>{String.raw`\nabla_xp_t(x)=\int -\frac{x-\alpha_tx_0}{\sigma_t^2}\,p(x\mid x_0)\,p(x_0)\,dx_0`}</Math>
      <p>Step 2. Divide by <M>{String.raw`p_t(x)`}</M>. Bayes' rule turns <M>{String.raw`p(x\mid x_0)p(x_0)/p_t(x)`}</M> into the posterior <M>{String.raw`p(x_0\mid x)`}</M>, so the integral becomes an average over the posterior:</p>
      <Math>{String.raw`\nabla_x\log p_t(x)=\mathbb E\!\left[-\frac{x-\alpha_tx_0}{\sigma_t^2}\ \Big|\ x\right]=-\frac{x-\alpha_t\,\mathbb E[x_0\mid x]}{\sigma_t^2}`}</Math>
      <p>Step 3. Solve for the posterior mean, which is the best possible denoiser under squared error:</p>
      <Math label="(Tweedie)">{String.raw`\mathbb E[x_0\mid x_t]=\frac{x_t+\sigma_t^2\,\nabla_x\log p_t(x_t)}{\alpha_t}`}</Math>
      <p>
        <b>Intuition.</b> <Term id="tweedie-formula">Tweedie's formula</Term> says the best denoised guess is the noisy point plus a step along the score. Because <M>{String.raw`\hat\epsilon=(x_t-\alpha_t\hat x_0)/\sigma_t=-\sigma_t\nabla\log p_t`}</M>, noise prediction, clean-sample prediction and score estimation are one object seen in three coordinate systems, and any one determines the other two. The block checks the identity numerically on the tiny two-value world above.
      </p>
      <Code lang="python" file="tweedie_check.py">{String.raw`
import numpy as np

# 1D data: two equally likely values, x0 = -1 or +1 (a tiny "two futures" world).
alpha, sigma = 0.8, 0.6                  # x_t = alpha * x0 + sigma * eps
xs = np.array([-1.0, 1.0])

def p_t(x):                              # marginal density of x_t: mixture of two Gaussians
    comp = np.exp(-0.5 * ((x[:, None] - alpha * xs) / sigma) ** 2) / (sigma * np.sqrt(2 * np.pi))
    return comp.mean(1)

x = np.array([0.3])                      # one noisy observation, shape (1,)
# (a) posterior mean by Bayes' rule
lik = np.exp(-0.5 * ((x - alpha * xs) / sigma) ** 2)
post = lik / lik.sum()
mean_bayes = (post * xs).sum()
# (b) Tweedie: (x + sigma^2 * score) / alpha, with the score from a finite difference of log p_t
h = 1e-4
score = (np.log(p_t(x + h)) - np.log(p_t(x - h))) / (2 * h)
mean_tweedie = ((x + sigma**2 * score) / alpha)[0]
print("posterior P(x0=+1 | x_t=0.3):", post[1].round(3))
print("E[x0 | x_t]  Bayes  :", mean_bayes.round(4))
print("E[x0 | x_t]  Tweedie:", mean_tweedie.round(4))
print("eps_hat = -sigma * score:", (-sigma * score[0]).round(3), " (pred. of the added noise)")
# prints:
# posterior P(x0=+1 | x_t=0.3): 0.791
# E[x0 | x_t]  Bayes  : 0.5828
# E[x0 | x_t]  Tweedie: 0.5828
# eps_hat = -sigma * score: -0.277  (pred. of the added noise)
`}</Code>
      <p>
        The two routes agree to four digits. The denoiser's answer 0.58 is not 1 and not <M>-1</M>: it is the posterior average, the same hedge as in the zoo. A one-step Tweedie estimate at high noise is therefore blurry by construction, which is why sampling takes many steps.
      </p>
      <h4>Try the lab</h4>
      <p>
        The Two-moons lab below is one toy with five modes, and the later sections send you back to it. Its data is a mixture of 60 small Gaussians along two moons, so the score of every noised version has an exact formula. A trained network would only approximate that formula. Start with modes 1 and 2: in mode 1 watch the moons dissolve and the SNR curve fall for three different schedules; in mode 2 move the probe point and see that the Tweedie estimate (the lime dot) lands on the nearest moon when the noise is low and near the centre when the noise is high.
      </p>
      <TwoMoonsLab />

      <H3>Sampling: reverse SDE and probability-flow ODE</H3>
      <p>
        If you know the score at every noise level, how do you turn pure noise into a sample? There are two answers, and the second is the useful one.
      </p>
      <p>
        The forward process can be written as a stochastic differential equation, <M>{String.raw`dx=f(x,t)\,dt+g(t)\,dw`}</M>: a drift plus a random kick of size <M>g</M> (<M>w</M> is Brownian motion). Running the same process backward in time needs one extra ingredient. <b>Result.</b> The <Term id="reverse-sde">reverse-time SDE</Term> is
      </p>
      <Math>{String.raw`dx=\big[f(x,t)-g(t)^2\,\nabla_x\log p_t(x)\big]\,dt+g(t)\,d\bar w`}</Math>
      <p>
        (Anderson, 1982; used for generation by Song et al., 2021). <b>Intuition.</b> The noise term keeps spreading the samples out, and the score term pulls them toward higher density. Without the pull you would just diffuse; with it you drift onto the data. In the variance-exploding form used by the lab (<M>{String.raw`\alpha_t=1`}</M>, so <M>{String.raw`f=0`}</M>), one Euler step from noise level <M>\sigma</M> to <M>\sigma'</M> is
      </p>
      <Math>{String.raw`x'=x+(\sigma^2-\sigma'^2)\,s(x,\sigma)+\sqrt{\sigma^2-\sigma'^2}\,z,\qquad z\sim\mathcal N(0,I)`}</Math>
      <p>
        <b>Result.</b> There is a deterministic twin. The <Term id="probability-flow-ode">probability-flow ODE</Term>
      </p>
      <Math>{String.raw`\frac{dx}{dt}=f(x,t)-\tfrac12 g(t)^2\,\nabla_x\log p_t(x)`}</Math>
      <p>
        has the same marginal density <M>{String.raw`p_t`}</M> at every <M>t</M> as the reverse SDE (the two share one Fokker-Planck equation, which describes how the density evolves). <b>Intuition.</b> Both move the same cloud of probability mass; the SDE does it with random kicks and a strong pull, the ODE with a smooth drift and half the pull. Each noise sample now follows one smooth, deterministic path, which makes the output a function of the starting noise and gives exact likelihoods. In the lab's variance-exploding form an Euler step is <M>{String.raw`x'=x+(\sigma-\sigma')\,\sigma\,s(x,\sigma)`}</M>.
      </p>
      <h4>Why fewer steps is easier for the ODE</h4>
      <p>
        A worked case where both can be solved by hand: suppose the data is a single point at 0, so <M>{String.raw`p_\sigma=\mathcal N(0,\sigma^2)`}</M> and the score is <M>{String.raw`-x/\sigma^2`}</M>. Take one big step from <M>\sigma=1</M> to <M>\sigma'=0.5</M>. The ODE step gives <M>{String.raw`x'=x(1-0.5)=0.5\,x`}</M>, which maps the noise distribution <M>{String.raw`\mathcal N(0,1)`}</M> onto <M>{String.raw`\mathcal N(0,0.25)`}</M>, exactly the right spread for <M>\sigma'=0.5</M>. The SDE step gives <M>{String.raw`x'=0.25\,x+0.87\,z`}</M>, whose variance is <M>{String.raw`0.0625+0.75=0.81`}</M>, far above the target 0.25. The Euler step of the SDE assumes the drift is constant over the step, and the injected noise is too large for a coarse step. So the ODE tolerates big steps much better.
      </p>
      <p>
        The <Term id="ddim-sampler">DDIM sampler</Term> of module 10 is exactly such an Euler-type step: estimate <M>{String.raw`\hat x_0`}</M> and <M>{String.raw`\hat\epsilon`}</M>, then set <M>{String.raw`x_{t'}=\alpha_{t'}\hat x_0+\sigma_{t'}\hat\epsilon`}</M>. Higher-order solvers, such as the second-order Heun steps in EDM (Karras et al., 2022), take fewer, better-placed steps for the same error. Open the lab's mode 3. The number of steps is the number of network evaluations. Compare the ODE and the SDE at 5 steps: in the lab's fixed run, the ODE already puts about 88% of the 400 points on the moons, the SDE only about 68%, and the SDE needs about 10 steps to catch up. At 3 steps the figures are about 75% and 47%. This is the practical reason most image samplers run the ODE or a close cousin.
      </p>

      <H3>Flow matching</H3>
      <p>
        Do you need the noise schedule at all? Flow matching drops it. Draw a data point <M>x_0</M> and a noise point <M>\epsilon</M>, join them with a straight line, and ask the network for the velocity of a point moving along that line.
      </p>
      <Math>{String.raw`x_t=(1-t)\,x_0+t\,\epsilon,\qquad \frac{dx_t}{dt}=\epsilon-x_0,\qquad \mathcal L_{\text{CFM}}=\mathbb E\,\big\|v_\theta(x_t,t)-(\epsilon-x_0)\big\|^2`}</Math>
      <p>
        The target <M>{String.raw`\epsilon-x_0`}</M> is the per-pair <Term id="flow-velocity-field">velocity</Term>, known exactly. But a point <M>x_t</M> can be reached by many different pairs, so the network sees conflicting targets for the same input and, like every regressor, learns their average. <b>Result.</b> The minimizer is the marginal velocity field <M>{String.raw`v^{\ast}(x,t)=\mathbb E[\epsilon-x_0\mid x_t=x]`}</M>, and following it carries the noise distribution onto the data distribution (Lipman et al., 2023). <b>Intuition.</b> It is the conditional mean again, now applied to arrows: the many crossing per-pair arrows are averaged into one smooth arrow field, and integrating that field is a sampler.
      </p>
      <p>
        With the straight path (the case called <Term id="rectified-flow">rectified flow</Term>, Liu et al., 2023), this is the same model as diffusion, in different clothes. For a Gaussian path <M>{String.raw`x_t=\alpha_tx_0+\sigma_t\epsilon`}</M>, the velocity is <M>{String.raw`\alpha_t'\hat x_0+\sigma_t'\hat\epsilon`}</M>, where primes mean derivative in <M>t</M>. Substitute the Tweedie relations <M>{String.raw`\hat x_0=(x-\sigma_t\hat\epsilon)/\alpha_t`}</M> and <M>{String.raw`\hat\epsilon=-\sigma_ts`}</M> and you get
      </p>
      <Math>{String.raw`v^{\ast}(x,t)=\frac{\alpha_t'}{\alpha_t}\,x\;-\;\sigma_t\Big(\sigma_t'-\frac{\alpha_t'}{\alpha_t}\sigma_t\Big)\,s(x,t)`}</Math>
      <p>
        which is affine in <M>x</M> and the score, and equals the probability-flow ODE's right-hand side. <b>Result.</b> Flow matching and diffusion share one object, the marginal field; they differ in the training target and the schedule. In practice the straight schedule has a nicer target (constant per pair) and tends to bend less, so fewer steps are needed.
      </p>
      <h4>Reflow, and why straighter helps</h4>
      <p>
        Paths bend when pairs cross: two segments that cross at a point want different velocities there, and the average points neither way. The independent pairing of data and noise produces many crossings. <Term id="reflow">Reflow</Term> repairs this: take a trained model, map each noise sample to the data point the model sends it to, and train a new model on those pairs. The new segments cross much less, so the new field is nearly straight and a few Euler steps suffice. Open mode 4 of the lab. With 400 pairs the independent pairing has about 3,900 crossing pairs per 100 segments (each segment crosses about 78 others), the reflowed pairing about 55 (about one each). The lower panel integrates fresh noise with N Euler steps, using a kernel average of the pair targets as a stand-in for a trained network. In the fixed run, a single step puts 27% of points on the moons with independent pairs and 84% with reflowed pairs. Independent pairs catch up at about 4 steps (85%). The 84% plateau is a limit of the smoothing in the stand-in, not of reflow.
      </p>
      <Code lang="python" file="flow_matching.py">{String.raw`
import torch, torch.nn as nn
torch.manual_seed(0)

def moons(n):                                  # two moons, roughly [-1.5, 1.5]
    th = torch.rand(n) * torch.pi
    top = torch.stack([torch.cos(th), torch.sin(th)], 1)
    bot = torch.stack([1 - torch.cos(th), 0.5 - torch.sin(th)], 1)
    pick = (torch.rand(n) < 0.5).unsqueeze(1)
    return (torch.where(pick, top, bot) - torch.tensor([0.5, 0.25])) * 1.5 + 0.05 * torch.randn(n, 2)

net = nn.Sequential(nn.Linear(3, 128), nn.SiLU(), nn.Linear(128, 128), nn.SiLU(), nn.Linear(128, 2))
opt = torch.optim.Adam(net.parameters(), lr=2e-3)
for step in range(1500):
    x0 = moons(256)                            # (256, 2) data
    eps = torch.randn_like(x0)                 # (256, 2) noise
    t = torch.rand(256, 1)                     # (256, 1) one time per sample
    xt = (1 - t) * x0 + t * eps                # straight path, t=0 data, t=1 noise
    target = eps - x0                          # velocity of that path
    loss = ((net(torch.cat([xt, t], 1)) - target) ** 2).mean()
    opt.zero_grad(); loss.backward(); opt.step()
print("final loss (floor is above 0):", round(loss.item(), 3))

@torch.no_grad()
def sample(n_steps, n=2000):
    x = torch.randn(n, 2)
    ts = torch.linspace(1, 0, n_steps + 1)
    for a, b in zip(ts[:-1], ts[1:]):          # Euler from noise (t=1) to data (t=0)
        v = net(torch.cat([x, a.expand(n, 1)], 1))
        x = x + (b - a) * v
    return x

ref = moons(2000)
def near(p):                                   # fraction of points within 0.2 of a data point
    d = torch.cdist(p, ref).min(1).values
    return (d < 0.2).float().mean().item()
for k in (1, 2, 4, 20):
    s = sample(k)
    print(f"{k:2d} Euler steps: {near(s):.2f} of samples near the data   (output shape {tuple(s.shape)})")
# prints:
# final loss (floor is above 0): 1.533
#  1 Euler steps: 0.04 of samples near the data   (output shape (2000, 2))
#  2 Euler steps: 0.33 of samples near the data   (output shape (2000, 2))
#  4 Euler steps: 0.64 of samples near the data   (output shape (2000, 2))
# 20 Euler steps: 0.72 of samples near the data   (output shape (2000, 2))
`}</Code>
      <p>
        The training loop is the entire method: three lines build <M>x_t</M> and the target. The loss stays far above zero for the same reason as before, since the targets conflict. With one Euler step the sampler lands almost nowhere near the data (4%), because one step follows the averaged arrow at <M>t=1</M>, which points at the data mean. Quality rises with steps and levels off, and the plateau reflects this small network and short training, not the method.
      </p>

      <ReadingPaper
        paper="Flow Matching for Generative Modeling (Lipman, Chen, Ben-Hamu, Nickel, Le; ICLR 2023)"
        href="https://arxiv.org/abs/2210.02747"
        read={[
          <>Section 1 (Introduction), for the framing: diffusion trains simulation-free but is tied to Gaussian noising paths.</>,
          <>Section 2 (Preliminaries: continuous normalizing flows), a short page that defines a flow, a vector field and a probability path.</>,
          <>Section 3 (Flow Matching), especially 3.1 (marginal field from conditional fields) and 3.2 (Conditional Flow Matching), where the per-pair target appears.</>,
          <>Section 4.1 (Gaussian paths), Example I (diffusion) and Example II (optimal transport), which is the straight-line path of this lesson.</>,
          <>Section 6.2 (Sampling efficiency), for the step-count argument in practice.</>,
        ]}
        skip={[
          <>Appendices A to C on first pass: the proofs of Theorems 1 and 2 and the continuity equation. Trust the statements.</>,
          <>Section 5 (Related work) and the likelihood computation in Appendix C.</>,
          <>Appendix D to F (diffusion vector fields, implementation details, extra figures), unless you port the code.</>,
        ]}
        notation={[
          [<M key="p">t</M>, <M key="l">{String.raw`1-t`}</M>, <Fragment key="m">The paper has t = 0 at noise and t = 1 at data. This lesson and module 10 have t = 0 at data. Check the direction before you port code.</Fragment>],
          [<M key="p">{String.raw`x_1`}</M>, <M key="l">{String.raw`x_0`}</M>, <Fragment key="m">A data sample.</Fragment>],
          [<M key="p">{String.raw`x_0\sim p_0=\mathcal N(0,I)`}</M>, <M key="l">\epsilon</M>, <Fragment key="m">The noise sample.</Fragment>],
          [<M key="p">{String.raw`u_t(x\mid x_1)`}</M>, <M key="l">{String.raw`\epsilon-x_0`}</M>, <Fragment key="m">The per-pair target velocity.</Fragment>],
          [<M key="p">{String.raw`v_t(x;\theta)`}</M>, <M key="l">{String.raw`v_\theta(x,t)`}</M>, <Fragment key="m">The network.</Fragment>],
          [<M key="p">{String.raw`\mu_t(x_1),\ \sigma_t(x_1)`}</M>, <M key="l">{String.raw`\alpha_tx_0,\ \sigma_t`}</M>, <Fragment key="m">Mean and spread of the Gaussian conditional path (the paper's Eq. 10 form).</Fragment>],
        ]}
        keyFigure={
          <>
            Figure 3 (diffusion and optimal-transport sampling trajectories) together with Figure 2. Look at how the OT trajectories are straight lines at constant speed, while the diffusion trajectories overshoot the final point and backtrack. Then read the CFM loss, Eq. 9, and the OT flow, Eq. 22.
          </>
        }
        claims={[
          [<>The simple per-pair regression gives the same gradient as the intractable marginal objective.</>, <>Theorem 2 (proof in the appendix): the CFM and FM losses differ by a constant independent of the parameters.</>],
          [<>Gaussian paths contain diffusion as a special case, and the optimal-transport path is simpler.</>, <>Section 4.1 (Examples I and II) and Figures 2 and 3.</>],
          [<>Better likelihood and sample quality than the diffusion baselines on ImageNet.</>, <>Table 1: for example NLL 2.90 and FID 20.9 on ImageNet 128 for the optimal-transport variant.</>],
          [<>Fewer function evaluations at the same accuracy.</>, <>Section 6.2: on ImageNet 32, roughly 60% of the evaluations for the same numerical error as diffusion paths.</>],
        ]}
      />

      <InTheWild title="Stable Diffusion 3 trains with rectified flow">
        <p>
          The paper behind Stable Diffusion 3, "Scaling Rectified Flow Transformers for High-Resolution Image Synthesis" (Esser et al., ICML 2024), trains a latent text-to-image model with the straight-line rectified-flow objective of this section and reports it beating established diffusion formulations in a large comparison. It also changes the noise samplers and uses a transformer with separate weights for text and image tokens. So flow matching is a production default, not a theory exercise.
        </p>
      </InTheWild>

      <H3>Classifier-free guidance</H3>
      <p>
        A prompt-conditioned model often follows the prompt loosely. How do you make it follow harder, without training a separate classifier? Start from what a classifier would do.
      </p>
      <h4>Derivation: classifier-free guidance from Bayes on scores</h4>
      <p>Step 1. Bayes' rule on densities, <M>{String.raw`p(x\mid c)=p(c\mid x)\,p(x)/p(c)`}</M>. Take the log and the gradient in <M>x</M>; <M>p(c)</M> does not depend on <M>x</M> and drops out:</p>
      <Math>{String.raw`\nabla_x\log p(x\mid c)=\nabla_x\log p(x)+\nabla_x\log p(c\mid x)`}</Math>
      <p>Step 2. The last term is the gradient of a classifier. Classifier guidance (Dhariwal and Nichol, 2021) multiplies it by a <Term id="guidance-weight">guidance weight</Term> <M>w</M>. That samples the density <M>{String.raw`p(x)\,p(c\mid x)^{w}`}</M>.</p>
      <p>Step 3. Avoid training a classifier on noisy images by reading it from the model itself. Rearranging Step 1 gives <M>{String.raw`\nabla\log p(c\mid x)=s_c-s_\varnothing`}</M> with <M>{String.raw`s_c=\nabla\log p(x\mid c)`}</M> and <M>{String.raw`s_\varnothing=\nabla\log p(x)`}</M>. Substitute:</p>
      <Math>{String.raw`s_w=s_\varnothing+w\,(s_c-s_\varnothing)\quad\Longleftrightarrow\quad \hat\epsilon=\epsilon_\varnothing+w\,(\epsilon_c-\epsilon_\varnothing)`}</Math>
      <p>
        The right form follows from <M>{String.raw`\epsilon=-\sigma_ts`}</M>, and it is module 10's formula with <M>w=1</M> giving plain conditional sampling. Training is easy: drop the condition (feed an empty prompt) in about 10% of examples, and the same network learns both <M>{String.raw`s_c`}</M> and <M>{String.raw`s_\varnothing`}</M> (Ho and Salimans, 2021). The velocity form is identical, <M>{String.raw`\hat v=v_\varnothing+w(v_c-v_\varnothing)`}</M>, because the velocity is affine in the score and the common term cancels in the difference.
      </p>
      <p>
        <b>Result.</b> The guided sampler targets the density <M>{String.raw`p(x)\big(p(x\mid c)/p(x)\big)^{w}\propto p(x)^{1-w}\,p(x\mid c)^{w}`}</M>. <b>Intuition.</b> The ratio <M>{String.raw`p(x\mid c)/p(x)`}</M> is large where the condition explains the data better than chance. Raising it to a power sharpens that preference. Worked example: two regions with equal <M>p(x)</M> where the ratio is 1.7 in one and 0.3 in the other. Their relative weight is <M>{String.raw`(1.7/0.3)^w`}</M>: 5.7 at <M>w=1</M>, 32 at <M>w=2</M>, over 1,000 at <M>w=4</M>. Fidelity to the condition rises quickly, and the samples crowd into the few places the ratio likes best.
      </p>
      <p>
        Try it in mode 5 of the lab. The two classes overlap on purpose: each moon carries its own label 85% of the time, as a noisy label would. With the sampler conditioned on the upper moon, the share of samples whose posterior class is "upper" goes from 50% at <M>w=0</M> (unconditional) to 83% at <M>w=1</M>, 96% at <M>w=2</M> and 100% at <M>w=4</M>. At the same time the spread of the samples shrinks, from 1.40 to 1.24, 1.14 and 0.98 (and 0.79 at <M>w=8</M>). Higher fidelity, lower diversity. The cost is two network evaluations per step, so a 24-step run is 48 evaluations.
      </p>
      <GoesWrong
        title="Guidance weight too high"
        symptom={<>Synthetic cereal-box images look right at <M>w=3</M>, but at <M>w=12</M> the colours are burnt, edges are over-sharp, and every box has the same layout. A detector trained on them does worse on real shelves.</>}
        cause={<>The sampler targets <M>{String.raw`p(x)^{1-w}p(x\mid c)^w`}</M>. A large <M>w</M> concentrates mass on extreme corners of the data and extrapolates the network past what it was trained on. In the lab the spread falls and samples crowd toward the tips of the moon.</>}
        fix={<>Tune <M>w</M> per model on a held-out set, not by eye on four images. Measure both fidelity (does the label match?) and diversity (spread, or feature variance over 1,000 samples). For training data, prefer the smallest <M>w</M> that keeps labels correct. Check for saturation and clip or rescale the guided output if the model needs large <M>w</M>.</>}
      />

      <H3>In practice: targets, samplers and guidance</H3>
      <p>
        What does all this change when you pick, port or tune a generator for the shelf counter?
      </p>
      <h4>The prediction target is a choice of clothes</h4>
      <p>
        <M>\epsilon</M>, <M>{String.raw`x_0`}</M>, the score and the velocity are four coordinates for one network. They differ in how the loss weights each noise level and in numerical behaviour. Predicting <M>\epsilon</M> works well at low noise but is ill-conditioned at high noise, where <M>{String.raw`\hat x_0=(x-\sigma\hat\epsilon)/\alpha`}</M> divides a small error by a small <M>\alpha</M>. Predicting <M>{String.raw`x_0`}</M> is the opposite: easy at high noise, noisy at low noise, because <M>{String.raw`\hat\epsilon`}</M> divides by a small <M>\sigma</M>. The <Term id="v-prediction">velocity</Term> target <M>{String.raw`v=\alpha_t\epsilon-\sigma_tx_0`}</M> (or flow matching's <M>{String.raw`\epsilon-x_0`}</M>) is stable at both ends. A cheap sanity check: the loss weight on the score implied by <M>\epsilon</M>-prediction is <M>{String.raw`\sigma_t^2`}</M>, so errors at small <M>\sigma</M> are barely penalized.
      </p>
      <Table label="Decision table for targets, samplers and guidance">
        <thead>
          <tr><th>Choice</th><th>Default</th><th>Too low, or the weaker option</th><th>Too high, or the other option</th></tr>
        </thead>
        <tbody>
          <tr><td>Target</td><td>velocity or flow velocity</td><td>x0 alone: noisy epsilon estimates at low noise</td><td>epsilon alone: ill-conditioned at high noise</td></tr>
          <tr><td>Steps</td><td>20 to 50 with a good solver</td><td>coarse details, smeared textures</td><td>wasted compute, little gain</td></tr>
          <tr><td>Solver</td><td>deterministic ODE, second order if available</td><td>first-order Euler: needs more steps for the same quality</td><td>stochastic SDE: needs many more steps for the same quality</td></tr>
          <tr><td>Guidance weight w</td><td>a few units, tuned per model</td><td>ignores the prompt or label</td><td>burnt colours, same layout every time</td></tr>
        </tbody>
      </Table>
      <p>
        Cost: network evaluations are steps times 2 when <M>w\neq1</M>, because each step needs a conditional and an unconditional pass. At 30 steps and <M>w=5</M> that is 60 evaluations per image, and the quickest way to halve it without retraining is a better solver with half the steps. Default: recent large image and video models are trained with flow matching, so start there; use a diffusion checkpoint only when you must reuse one, and then match its target and schedule.
      </p>
      <InTheWild title="Flow matching outside images: pi-zero">
        <p>
          The robot model pi-zero (Physical Intelligence, Black et al., 2024; RSS 2025) attaches an action expert trained with flow matching to a vision-language model, so the same velocity regression generates continuous robot actions. <Link to="/course/10e-2-generative-policies#vision-language-action-models">Lesson 10E.2</Link> returns to it.
        </p>
      </InTheWild>
      <GoesWrong
        title="Time direction mixed up when porting a flow checkpoint"
        symptom={<>You load a flow-matching model and the sampler returns coloured noise, or an image that looks like a noised version of itself.</>}
        cause={<>The paper that introduced flow matching puts <M>t=0</M> at noise and <M>t=1</M> at data. Module 10 and this lesson put <M>t=0</M> at data. Many codebases flip the sign of the velocity too. Integrating the right field in the wrong direction moves points away from the data.</>}
        fix={<>Before you sample, print the model's output on a known pair: at <M>t</M> near the noise end, is the velocity pointing from data to noise (<M>{String.raw`\epsilon-x_0`}</M>) or the other way? Then match the integration direction and the sign, and test with a handful of steps on a toy batch.</>}
      />
      <p>
        The shelf-counter use. To fill the gap for the rare cereal box, train or adapt a conditional generator, sample with moderate guidance and a deterministic solver at 20 to 30 steps, and keep labels exact by conditioning on structure (see <Link to="/course/10-generative-world-models#generative-models-as-data-engines">generative models as data engines</Link>). Judge the result only against real shelf photos. For ambiguous futures, such as the next frame at an intersection, do not use a regression head: sample several futures and report them as such.
      </p>

      <FurtherReading
        items={[
          { title: 'Flow Matching for Generative Modeling (Lipman et al., 2023)', href: 'https://arxiv.org/abs/2210.02747', why: 'The original paper, short in its method sections and the source of the straight-path formulation.' },
          { title: 'Perspectives on diffusion (Sander Dieleman, 2023)', href: 'https://sander.ai/2023/07/20/perspectives.html', why: 'One post that connects the autoencoder, score, SDE and flow views of the same model.' },
          { title: 'Scaling Rectified Flow Transformers for High-Resolution Image Synthesis (Esser et al., 2024)', href: 'https://arxiv.org/abs/2403.03206', why: 'What a production flow-matching model changes: noise samplers, architecture and resolution shifting.' },
        ]}
      />

      <Checks>
        <Check q={<>Starting from <M>{String.raw`x_t=\alpha_tx_0+\sigma_t\epsilon`}</M> and Tweedie's formula, write <M>\epsilon</M>-prediction as a function of the score, and say what that means for how you would initialize or weight the loss.</>}>
          <p>
            The conditional score is <M>{String.raw`-\epsilon/\sigma_t`}</M>, so the network that predicts the noise gives <M>{String.raw`\hat\epsilon=-\sigma_t\,s_\theta(x_t,t)`}</M>, or <M>{String.raw`s_\theta=-\hat\epsilon/\sigma_t`}</M>. The squared noise error is the squared score error times <M>{String.raw`\sigma_t^2`}</M>, so the plain <M>\epsilon</M> loss down-weights low-noise levels in score terms. At small <M>\sigma_t</M> a small error in <M>\hat\epsilon</M> becomes a huge error in the score, so sampling at low noise is sensitive. Practical consequences: normalize the output scale so that <M>\hat\epsilon</M> starts near unit variance (an output layer initialized to small values is fine), and if low-noise detail matters, reweight or use <M>v</M> or flow targets that stay well scaled.
          </p>
        </Check>
        <Check q={<>A sampler uses 30 steps with guidance weight 5. How many network evaluations per image, and which single change cuts the cost most without retraining?</>}>
          <p>
            Each step needs the conditional and the unconditional prediction, so 30 x 2 = 60 evaluations. Without retraining, the biggest single change is a deterministic, higher-order solver with about half the steps (15 steps, 30 evaluations), checked for quality loss. Lowering <M>w</M> to 1 also halves the cost, since the unconditional pass is not needed, but it changes the images and gives up the fidelity that guidance bought.
          </p>
        </Check>
        <Check q={<>You train a regressor to predict the next frame of a street scene and the output is blurry at intersections. Explain why in one sentence and name what you would change.</>}>
          <p>
            At an intersection several futures are plausible (turn left, go straight, stop), and a squared-error regressor outputs their conditional mean, a ghosted average that is none of them. Switch to a generative head, a diffusion or flow-matching model conditioned on the past frames, and draw several samples; if you need one number, predict a distribution or a set of modes instead of a mean.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
