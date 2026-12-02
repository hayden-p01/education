import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term } from '../../../components'
import { CameraRelative } from '../widgets/a10d/CameraRelative'
import { PluckerFig } from '../widgets/a10d/Figs'
import { MeanVersusSamples } from '../widgets/a10d/MeanVersusSamples'
import { ViewsVersusPrior } from '../widgets/a10d/ViewsVersusPrior'
import '../styles/a10d.css'

export default function A10d3dFromGenerativePriors() {
  return (
    <div className="a10d">
      <Refresher>
        Needs from 08A: a renderer <M>{String.raw`\mathcal R(S,P)`}</M> turns a scene <M>S</M> and a camera <M>P</M> into an image, and it is differentiable (<Link to="/course/08a-differentiable-rendering#volume-rendering-from-first-principles">volume rendering</Link>). Needs from 10A: a network trained with squared error returns the conditional mean, and a diffusion model samples instead (<Link to="/course/10a-diffusion-and-flow-matching#the-generative-zoo">the generative zoo</Link>). Core module 08 introduced DUSt3R, MASt3R and VGGT (<Link to="/course/08-depth-and-3d#feed-forward-3d-dust3r-mast3r-and-vggt">feed-forward 3D</Link>).
      </Refresher>

      <p>
        The food project has a customer who takes one, two or three phone photos of a bowl of rice and wants grams. The camera sees the top of the rice and the near side of the bowl. The far side, the underside and whatever sits under the chicken are not in any image. A volume needs all of it (see <Link to="/deep/food/04-volume#the-hidden-underside">the hidden underside</Link>), so something other than the pixels has to fill in the rest. The question of this lesson is where that something comes from, how far to trust it, and what it does to the number you report.
      </p>

      <H3>Why few-view 3D needs priors</H3>
      <p>
        Count first. A 1 megapixel photo gives about a million numbers per colour channel, but it constrains only the surfaces the camera ray hits first. Behind that surface, along the same ray, anything goes: the renderer's output does not change if you move, add or remove matter that is hidden. Add a second and third view and more surface is pinned down, but the back of the object, regions out of frame and textureless patches stay free. Many different scenes render to exactly the same photos. That is the sense in which few-view reconstruction is <i>ill-posed</i>: the data do not select one answer.
      </p>
      <p>
        There are two ways to pick an answer, and they are the two halves of the Bayesian view. The renderer says how well a candidate scene explains the photos: that is the likelihood. Everything else, such as that bowls are round, rice is a pile and tables are flat, is a <Term id="scene-prior">prior</Term> learned from data.
      </p>
      <Note kind="key" label="Quick refresher: Bayes' rule, likelihood and the Gaussian">
        <p>
          Bayes' rule: <M>{String.raw`p(S\mid I)\propto p(I\mid S)\,p(S)`}</M>. The posterior (what we believe about the scene after seeing images) is the likelihood (how probable these images are if the scene were <M>S</M>) times the prior (how plausible <M>S</M> is before seeing any image), rescaled to sum to 1. A Gaussian with variance <M>{String.raw`\sigma^2`}</M> gives the likelihood of a measurement <M>y</M> around a value <M>m</M> as <M>{String.raw`\propto e^{-(y-m)^2/(2\sigma^2)}`}</M>, so its negative log is <M>{String.raw`(y-m)^2/(2\sigma^2)`}</M>: a squared error. Example: a prior that says a pixel is 0.5 give or take 0.3, and a measurement of 0.9 give or take 0.1, combine to a posterior mean of about 0.86, from weights proportional to 1/0.09 and 1/0.01. The tighter source wins.
        </p>
      </Note>
      <h4>Derivation: the photometric loss is a negative log-likelihood, and the prior is the missing term</h4>
      <p>
        Step 1: model each observed image as the render plus Gaussian pixel noise, <M>{String.raw`I_i=\mathcal R(S,P_i)+\mathbf n_i`}</M> with <M>{String.raw`\mathbf n_i\sim\mathcal N(0,\sigma^2 I)`}</M>. Then the likelihood is a product over views and pixels of Gaussians, and its negative log is
      </p>
      <Math>{String.raw`-\log p(\{I_i\}\mid S)=\sum_i\frac{\|I_i-\mathcal R(S,P_i)\|^2}{2\sigma^2}+\text{const}`}</Math>
      <p>
        Step 2: this is the mean squared photometric loss you minimized in 08A, up to a scale. Fitting a NeRF or Gaussian splats to photos is maximum likelihood. Step 3: apply Bayes' rule and take the negative log of the posterior; the product becomes a sum:
      </p>
      <Math label="(1)">{String.raw`-\log p(S\mid\{I_i\})=\sum_i\frac{\|I_i-\mathcal R(S,P_i)\|^2}{2\sigma^2}-\log p(S)+\text{const}`}</Math>
      <p>
        The extra term <M>{String.raw`-\log p(S)`}</M> is the regularizer you were missing. Every smoothness, total-variation or depth-prior loss in a few-view pipeline is a hand-written guess at it. Minimizing (1) gives the <Term id="map-estimate">MAP estimate</Term>, the single most probable scene. The alternative is <Term id="posterior-sampling">posterior sampling</Term>: draw scenes in proportion to <M>{String.raw`p(S\mid\{I_i\})`}</M>, which returns the whole set of plausible scenes. The noise level sets the balance: a larger <M>{String.raw`\sigma^2`}</M> shrinks the data term, so the prior counts for more.
      </p>
      <p>
        The widget stands a one-dimensional curve in for the scene, observed at a few points, with a smooth prior whose length scale says how far one observation reaches. The band is the posterior uncertainty and the three thin curves are posterior samples. Add views with Step, and change the length scale.
      </p>
      <ViewsVersusPrior />
      <p>
        The band pinches to nothing at the observed points and balloons between them. The samples agree where the data constrain and disagree where they do not: each is a different, equally believable way to fill the gaps. A longer length scale spreads each observation's influence further, so the same number of views leaves less uncertainty, but only because the prior claims the scene is smooth. A wrong prior gives a confident wrong band, which is the main risk of everything below.
      </p>
      <h4>Where the rest of the lesson sits</h4>
      <p>
        Three families use priors in three different ways. Feed-forward regressors train a network to output one scene from the photos, which approximates the posterior mean. Generative models sample the posterior, one plausible scene at a time. Score distillation borrows a 2D diffusion model as the prior and optimizes a 3D scene against it. The first is the cheapest and the last is the slowest, and the choice among them is the topic of the final section.
      </p>

      <H3>Global inference: feed-forward reconstruction</H3>
      <p>
        <i>Amortizing</i> means paying once, during training, for what per-scene optimization pays on every scene. A network sees thousands of scenes and learns to map images to a scene directly, so at test time reconstruction is one forward pass: seconds instead of minutes, and no initialization to get wrong. The same pass is where learned priors enter, since whatever the network knows about typical scenes is baked into its weights.
      </p>
      <p>
        Two families. The first predicts a renderable scene. pixelSplat (Charatan, Li, Tagliasacchi and Sitzmann, CVPR 2024) predicts 3D Gaussians from a pair of posed images, and MVSplat (Chen et al., ECCV 2024) predicts them from sparse posed views with a cost volume built by plane sweeping, with about ten times fewer parameters than pixelSplat according to its authors. LRM (Hong et al., ICLR 2024) goes from a single image of an object to a radiance field in about five seconds, with a transformer of 500 million parameters trained on about a million objects. The second family predicts geometry directly. DUSt3R, MASt3R and VGGT, introduced in <Link to="/course/08-depth-and-3d#feed-forward-3d-dust3r-mast3r-and-vggt">module 08</Link>, output a <Term id="pointmap-confidence">pointmap</Term>: for every pixel, a 3D point in one shared frame, with no calibration or pose input. A pointmap is the same information as depth plus camera, written the other way: depth gives the point along each pixel's ray, and the camera says where that ray starts and points.
      </p>
      <Table label="Feed-forward models">
        <thead>
          <tr><th>Model</th><th>Input views</th><th>Needs poses</th><th>Output representation</th></tr>
        </thead>
        <tbody>
          <tr><td>pixelSplat</td><td>Image pair</td><td>Yes: epipolar geometry uses the known cameras</td><td>3D Gaussians</td></tr>
          <tr><td>MVSplat</td><td>Sparse views (few)</td><td>Yes: the cost volume is built from the known cameras</td><td>3D Gaussians</td></tr>
          <tr><td>LRM</td><td>One image of an object</td><td>No camera input for in-the-wild images</td><td>Radiance field</td></tr>
          <tr><td>DUSt3R</td><td>Two images; more by global alignment</td><td>No</td><td>Pointmap and confidence</td></tr>
          <tr><td>MASt3R</td><td>Two images</td><td>No</td><td>Pointmap plus local features for matching</td></tr>
          <tr><td>VGGT</td><td>One to many images in a single pass</td><td>No</td><td>Cameras, depth, pointmaps, tracks</td></tr>
        </tbody>
      </Table>
      <h4>Confidence: a learned error bar</h4>
      <p>
        DUSt3R does not trust every pixel equally. Its loss multiplies each pixel's regression error <M>{String.raw`\ell`}</M> by a predicted confidence <M>C</M> and subtracts a log term so that confidence cannot simply be switched to zero:
      </p>
      <Math label="(2)">{String.raw`\mathcal L=C\,\ell-\alpha\log C`}</Math>
      <p>
        <b>Result.</b> For a fixed error <M>{String.raw`\ell`}</M>, the minimum over <M>C</M> is at <M>{String.raw`C=\alpha/\ell`}</M>. Check it with one derivative: <M>{String.raw`\partial\mathcal L/\partial C=\ell-\alpha/C`}</M> is zero when <M>{String.raw`C=\alpha/\ell`}</M>. <b>Intuition.</b> Confidence goes down as the error goes up, so uncertain pixels get little weight in the loss, at a cost that grows only like the logarithm. Example with <M>{String.raw`\alpha=1`}</M>: a pixel with error 0.1 gets <M>C=10</M> and a pixel with error 2 gets <M>C=0.5</M>; the second contributes <M>{String.raw`0.5\times2-\log0.5=1.69`}</M> to the loss instead of the 2 it would cost at full weight. (The paper keeps <M>C</M> above 1 by writing it as <M>{String.raw`1+\exp(\tilde C)`}</M>, so the minimum is reached only where <M>{String.raw`\alpha/\ell\ge1`}</M>.) The paper's Figure 3 shows the confidence map next to the reconstruction, so you can see where the model flags that it is guessing.
      </p>
      <h4>What they learn, and where the prior fills in</h4>
      <p>
        A network trained with a regression loss on many scenes returns, for an ambiguous input, the average of the plausible answers: the conditional mean, the result stated in <Link to="/course/10a-diffusion-and-flow-matching#the-generative-zoo">10A</Link> and not rederived here. So the output is sharp where the views overlap and the geometry is determined, and soft, averaged and blurry where the data are ambiguous. If half the training scenes have a handle on the far side of a mug and half do not, the regressor draws half a handle, a surface at half density. For a food volume this matters: the learned prior fills in the far side of the rice with the typical rice-bowl shape, and the volume is the volume of an average bowl, not of yours. It is a good guess, tied to the training distribution, and it comes with no flag on which pixels were guessed unless the model, like DUSt3R, learns a confidence.
      </p>

      <H3>Light field inference</H3>
      <p>
        Another way to avoid building geometry: skip it. A <Term id="light-field-inference">light field</Term> is the set of colours along all rays, so a network that maps a ray straight to a colour renders a pixel with one evaluation instead of marching samples along the ray. Light Field Networks (2021) do exactly this for one scene. The Scene Representation Transformer (2022) infers a latent set of tokens from a few images and decodes any ray against it. LVSM (Jin et al., ICLR 2025) drops explicit 3D altogether: it tokenizes input images together with their rays and lets a transformer decode the patches of a target view.
      </p>
      <p>
        The ray needs a good coordinate. Writing a ray as an origin <M>{String.raw`\mathbf o`}</M> and direction <M>{String.raw`\mathbf d`}</M> is ambiguous, because any point on the line is a valid origin. The <Term id="plucker-ray">Plücker</Term> form removes the ambiguity: <M>{String.raw`(\mathbf d,\ \mathbf o\times\mathbf d)`}</M>, a 6-vector.
      </p>
      <PluckerFig />
      <p>
        <b>Result.</b> Moving the origin along the ray, <M>{String.raw`\mathbf o'=\mathbf o+s\mathbf d`}</M>, leaves <M>{String.raw`\mathbf o\times\mathbf d`}</M> unchanged. One line proves it: <M>{String.raw`\mathbf o'\times\mathbf d=\mathbf o\times\mathbf d+s\,\mathbf d\times\mathbf d=\mathbf o\times\mathbf d`}</M>, since a vector crossed with itself is zero. <b>Intuition.</b> The input names the line, not a point on it. Numeric check: with <M>{String.raw`\mathbf d=(0,0,1)`}</M>, both <M>{String.raw`\mathbf o=(1,0,0)`}</M> and <M>{String.raw`\mathbf o'=(1,0,3)`}</M> give <M>{String.raw`\mathbf o\times\mathbf d=(0,-1,0)`}</M>. The length of this moment, divided by <M>{String.raw`\|\mathbf d\|`}</M>, is the distance from the world origin to the line, as the figure shows.
      </p>
      <p>
        Against explicit 3D the trade is clear. Rendering is fast, and the model scales with data instead of with hand-built geometry. But there is no geometry guarantee: you cannot cut a slice through a light-field model and measure it, and consistency across views is learned rather than enforced. Token cost grows with the number of input views and with the resolution. For a volume in grams, where the number is a property of 3D shape, a model with no 3D is a hard sell. For photorealistic view synthesis, it is attractive.
      </p>

      <H3>Generative novel view synthesis</H3>
      <p>
        When the regressor's answer is a blur, replace it with a sampler. A camera-conditioned diffusion model takes one or a few images and a target camera and generates the image that camera would see. Zero-1-to-3 (Liu et al., 2023) fine-tunes a 2D image diffusion model on the relative viewpoint between the input and the target and uses it to hallucinate a new view of a single object.
      </p>
      <p>
        Generating views one at a time has a problem: each sample invents its own back side. Ask for the view from the left and the view from behind, and the left-side sample may decide the object has a handle while the sample from behind draws none. <b>Result.</b> Consistency comes from sampling the views <i>jointly</i>, in one denoising loop, so they can agree. <b>Intuition.</b> A clip is the same story as in <Link to="/course/10c-sequence-generation#autoregressive-and-full-sequence-models">10C</Link>: frames sampled independently disagree, frames denoised together can be made to agree. Pose enters as relative transforms or as ray maps, one Plücker ray per pixel, concatenated with the image latents.
      </p>
      <p>
        Two further papers use these views as a prior for ordinary reconstruction. ReconFusion (Wu et al., CVPR 2024) regularizes a NeRF fitted to a few photos with a diffusion model that proposes novel views. CAT3D (Gao et al., NeurIPS 2024) samples many views with a multi-view diffusion model and then runs a robust 3D reconstruction on the observed and generated views together. It is the clean version of the idea: generation fills in the views the cameras did not take, then the reconstruction pipeline you already trust fits a 3D scene to the lot.
      </p>
      <p>
        The widget shows the quantity that decides how much must be invented: how far the target camera is from the nearest input. Three input cameras sit on a ring around an object. Drag the target, or Step the sweep around the ring, and read the relative yaw and the rule-of-thumb share of the target that is unseen. The rule is mine, not from a paper: it is min(1, angle/90 degrees), a shorthand for "close views are interpolation, far views are invention".
      </p>
      <CameraRelative />
      <p>
        Between two input cameras the target is close to something seen, so a model has little to invent, and its samples agree. Behind the object, the nearest input is more than 90 degrees away, almost nothing in the target image is visible in an input, and every sample is a different guess. That is where independent sampling hurts most and joint sampling, plus a check that the views agree, matters most.
      </p>
      <ReadingPaper
        paper="CAT3D: Create Anything in 3D with Multi-View Diffusion Models (Gao et al., NeurIPS 2024)"
        href="https://arxiv.org/abs/2405.10314"
        read={[
          <span key="q1">Section 3 and Figure 3: the whole method is two stages, a multi-view diffusion model, then a robust 3D reconstruction.</span>,
          <span key="q2">Section 3.1, <i>Multi-view diffusion model</i>: how camera poses and several input views condition the model, and why attention spans all views.</span>,
          <span key="q3">Section 3.2, <i>Generating novel views</i>: camera trajectories and how many views are generated in groups.</span>,
          <span key="q4">Section 3.3, <i>Robust 3D reconstruction</i>: the part that makes generated views usable, with a perceptual loss and weights that trust generated views less.</span>,
          <span key="q5">Section 4.1 and Table 1 for few-view results; Section 4.3 for the ablations that show what each piece buys.</span>,
        ]}
        skip={[
          <span key="q6">Section 4.2 comparisons with single-image methods, unless you care about text-to-3D.</span>,
          <span key="q7">The appendices on architecture, camera trajectories and loss weights, until you want to reproduce it.</span>,
        ]}
        notation={[
          [<M key="a">{String.raw`I^{\text{cond}},\,\mathbf p^{\text{cond}}`}</M>, <M key="b">{String.raw`\{I_i\},\,\{P_i\}`}</M>, 'observed images and their cameras'],
          [<M key="c">{String.raw`I^{\text{tgt}},\,\mathbf p^{\text{tgt}}`}</M>, 'target views', 'images to generate, at requested cameras'],
          ['raymap', 'Plücker ray map', 'per-pixel ray coordinates concatenated with the image latent, relative to the first conditioning camera'],
          ['3D self-attention', 'joint denoising', 'attention over space and across views, so views agree'],
        ]}
        keyFigure={<span key="q8">Figure 3 shows the pipeline: a few input views, a bank of generated views, then a reconstruction fitted to both. Look for what is fed to the reconstruction (all views, observed and generated) and for the small box where the generated views are weighted by their distance to the nearest observed view, which is the paper&apos;s answer to the generated views being imperfect.</span>}
        claims={[
          ['Sampled views from a joint model are consistent enough to fit a 3D scene.', 'Section 3.3 and Figure 6: reconstructions from 720 versus 80 generated views, and without the perceptual loss.'],
          ['Better few-view reconstruction than the earlier ReconFusion.', 'Table 1: with 3 views on RealEstate10K, PSNR 26.78 against 25.84; it does not win every metric on every dataset (DTU SSIM is lower).'],
          ['Much faster than distillation for a single image.', 'Section 4.2: about one minute, against 40 to 120 minutes for the methods compared.'],
          ['Each design choice matters.', 'Section 4.3 ablations: joint multi-view output, raymap conditioning, 3D attention and a pretrained initialization each improved results.'],
        ]}
      />

      <H3>Score distillation</H3>
      <p>
        What if no multi-view generator exists, only a good 2D text-to-image model? DreamFusion (Poole et al., ICLR 2023) shows a way: treat the 2D model as a judge. Render the 3D scene from a random camera, ask the frozen diffusion model how to change that image so it looks more like a sample from <M>{String.raw`p(\text{image}\mid\text{text})`}</M>, and push that change back into the 3D parameters <M>\theta</M>. Repeat from many cameras. This is <Term id="score-distillation">score distillation sampling</Term>, SDS.
      </p>
      <p>
        ProlificDreamer (Wang et al., NeurIPS 2023) models the distribution of renders with a second, trained network instead of a single point estimate, which it calls variational score distillation. Its paper shows that SDS is a special case.
      </p>
      <h4>Derivation: SDS from the diffusion loss</h4>
      <p>
        Let <M>\mathbf x=g(\theta)</M> be the render, a vector with <M>d</M> pixels, so <M>{String.raw`\partial\mathbf x/\partial\theta`}</M> is <M>d\times p</M> for <M>p</M> scene parameters. Noise it to the level <M>t</M> with the notation of 10A, <M>{String.raw`\mathbf x_t=\alpha_t\mathbf x+\sigma_t\boldsymbol\epsilon`}</M>, and ask the frozen denoiser <M>{String.raw`\hat{\boldsymbol\epsilon}_\phi`}</M> for its noise prediction. The diffusion loss for the render is
      </p>
      <Math>{String.raw`\mathcal L=\tfrac12\,w(t)\,\big\|\hat{\boldsymbol\epsilon}_\phi(\mathbf x_t;y,t)-\boldsymbol\epsilon\big\|^2`}</Math>
      <p>
        Step 1: apply the chain rule. The gradient is the error vector times three Jacobians in a row: the denoiser's Jacobian <M>{String.raw`\partial\hat{\boldsymbol\epsilon}/\partial\mathbf x_t`}</M> (shape <M>d\times d</M>), then <M>{String.raw`\partial\mathbf x_t/\partial\mathbf x=\alpha_t I`}</M>, then <M>{String.raw`\partial\mathbf x/\partial\theta`}</M>:
      </p>
      <Math>{String.raw`\nabla_\theta\mathcal L=w(t)\,\big(\hat{\boldsymbol\epsilon}_\phi-\boldsymbol\epsilon\big)^{\!\top}\,\frac{\partial\hat{\boldsymbol\epsilon}_\phi}{\partial\mathbf x_t}\;\alpha_t\;\frac{\partial\mathbf x}{\partial\theta}`}</Math>
      <p>
        Step 2: drop the denoiser Jacobian. It is expensive, because it needs backpropagation through the whole big network, and DreamFusion leaves it out. Replace it by the identity and fold <M>{String.raw`\alpha_t`}</M> into the weight:
      </p>
      <Math label="(3)">{String.raw`\nabla_\theta\mathcal L_{\text{SDS}}=\mathbb E_{t,\boldsymbol\epsilon}\Big[w(t)\,\big(\hat{\boldsymbol\epsilon}_\phi(\mathbf x_t;y,t)-\boldsymbol\epsilon\big)\,\frac{\partial\mathbf x}{\partial\theta}\Big]`}</Math>
      <p>
        Step 3: read it. <M>{String.raw`\hat{\boldsymbol\epsilon}_\phi-\boldsymbol\epsilon`}</M> is the difference between the noise the model thinks was added and the noise that really was. Where the render already looks plausible the two agree and nothing happens. Where it does not, the difference points toward what the model would have wanted, and the last factor carries that push from pixels into <M>\theta</M>. The denoiser is a black box here: you need its output, not its derivatives.
      </p>
      <p>
        The code makes this concrete without a network. The frozen "diffusion model" is the exact score of a mixture of two modes, at -2 and +2, so <M>{String.raw`\hat{\boldsymbol\epsilon}=-\sigma_t\,\nabla\log p_t`}</M> (the relation from 10A). The "scene" is a single number <M>\theta</M> that is also the render. SDS starts from 13 values between -3 and 3.
      </p>
      <Code lang="python" file="sds_mixture.py">{String.raw`
import torch

# Frozen "diffusion model": exact score of a two-mode Gaussian mixture, modes at -2 and +2.
torch.manual_seed(0)
MU = torch.tensor([-2.0, 2.0]); S0 = 0.3

def eps_hat(x_t, alpha, sigma):                      # x_t: (N,)
    var = ((alpha * S0) ** 2 + sigma**2)[:, None]    # (N, 1) variance of each noised mode
    m = alpha[:, None] * MU                          # (N, 2)
    logw = -0.5 * (x_t[:, None] - m) ** 2 / var      # (N, 2)
    w = torch.softmax(logw, dim=1)                   # responsibilities
    score = (w * (m - x_t[:, None]) / var).sum(1)    # (N,)
    return -sigma * score

def sds(theta0, steps=400, lr=0.05):
    theta = theta0.clone().requires_grad_(True)      # the "scene": the render x equals theta
    for _ in range(steps):
        t = torch.rand(theta.shape[0]) * 0.8 + 0.1
        alpha, sigma = 1 - t, t                      # path x_t = (1-t) x + t eps
        eps = torch.randn_like(theta)
        x_t = alpha * theta.detach() + sigma * eps
        grad = eps_hat(x_t, alpha, sigma) - eps      # SDS: (eps_hat - eps) * dx/dtheta, dx/dtheta = 1
        theta.grad = None
        theta.backward(grad * alpha / (alpha**2 + sigma**2))   # a simple weight w(t)
        with torch.no_grad():
            theta -= lr * theta.grad
    return theta.detach()

start = torch.linspace(-3, 3, 13)
end = sds(start)
print("starts shape:", tuple(start.shape))
print("fraction ending near +2:", (end > 0).float().mean().item())
for a, b in zip(start.tolist(), end.tolist()):
    print(f"{a:5.2f} -> {b:5.2f}")

# prints (abridged):
# starts shape: (13,)
# fraction ending near +2: 0.46
# -3.00 -> -1.96     -1.00 -> -1.52     0.00 -> -1.94
#  0.50 ->  2.08      1.00 ->  1.77      3.00 ->  1.94
`}</Code>
      <p>
        Each start slides to the mode on its own side: -1 goes to -1.5 and +1 to +1.8, and nothing ends between the modes. Ancestral sampling from the same model would reach both modes in equal proportion, whatever the start. SDS instead climbs the nearest peak of the density, so it is <i>mode seeking</i>. Several things follow in practice. It needs a large classifier-free guidance weight to work, which sharpens the distribution further and saturates colours, as in <Link to="/course/10a-diffusion-and-flow-matching#classifier-free-guidance">10A</Link>. It produces one mode, not the variety a posterior has. And since a 2D model has no notion of a consistent object, a scene can learn a face on every side, the <Term id="janus-problem">Janus problem</Term>; multi-view priors such as the one in CAT3D reduce it.
      </p>
      <GoesWrong
        title="A distilled scene that is bright, flat and the same from every side"
        symptom={<>The optimized 3D food model has oversaturated colours, a waxy look, and the same front surface visible from several camera angles. Re-running with another seed gives nearly the same object.</>}
        cause={<>SDS needs a very large guidance weight, which pushes toward saturated, mode-seeking images, and a 2D prior with no cross-view consistency repeats what looks most typical from each side.</>}
        fix={<>Use a multi-view or camera-conditioned prior, lower the guidance weight and compare against a generate-then-reconstruct pipeline such as CAT3D. Do not read the volume off a distilled scene: it is a plausible object, not a measurement.</>}
      />

      <H3>In practice: uncertainty, evaluation and choosing a method</H3>
      <p>
        Return to the three phone photos of a bowl of rice and the question that matters: grams. The scene model gives you a hidden back side that is either a regression to the mean or one sample out of many. Which is better depends on what you score, and the widget below isolates the effect.
      </p>
      <h4>PSNR rewards the mean</h4>
      <p>
        Take one pixel whose hidden value is 0 on half of the plausible scenes and 1 on the other half, and ask a model to predict it. The mean prediction, 0.5, is wrong by 0.5 either way: squared error 0.25. A posterior sample picks 0 or 1 at random, independent of the truth, and is wrong by 1 half the time: expected squared error 0.5. <b>Result.</b> An independent posterior sample has twice the expected squared error of the posterior mean. <b>Intuition.</b> The sample adds its own spread to the spread that was already there: <M>{String.raw`\mathbb E\|x'-x\|^2=2\,\mathrm{Var}`}</M> against <M>{String.raw`\mathbb E\|\bar x-x\|^2=\mathrm{Var}`}</M>. Twice the error is 3 dB lower PSNR, and the blurry mean can win a score against a sharp, plausible sample. The code confirms it and adds best-of-<M>N</M>:
      </p>
      <Code lang="python" file="mean_vs_sample.py">{String.raw`
import numpy as np

# One pixel whose hidden value is 0 or 1 with equal probability (two plausible back sides).
rng = np.random.default_rng(0)
n = 200_000
truth = rng.integers(0, 2, n).astype(float)          # (n,)
sample = rng.integers(0, 2, n).astype(float)         # an independent posterior sample
mean_pred = np.full(n, 0.5)

def psnr(pred): return 10 * np.log10(1.0 / np.mean((pred - truth) ** 2))
print(f"MSE mean   = {np.mean((mean_pred - truth)**2):.3f}   PSNR = {psnr(mean_pred):.2f} dB")
print(f"MSE sample = {np.mean((sample - truth)**2):.3f}   PSNR = {psnr(sample):.2f} dB")
for N in (1, 2, 4, 8):
    cand = rng.integers(0, 2, (N, n)).astype(float)  # (N, n) samples per scene
    best = cand[np.argmin((cand - truth) ** 2, axis=0), np.arange(n)]
    print(f"best-of-{N}: mse={np.mean((best-truth)**2):.4f}  PSNR = {psnr(best):.2f} dB")

# prints:
# MSE mean   = 0.250   PSNR = 6.02 dB
# MSE sample = 0.501   PSNR = 3.00 dB
# best-of-1: mse=0.4977  PSNR = 3.03 dB
# best-of-2: mse=0.2512  PSNR = 6.00 dB
# best-of-4: mse=0.0631  PSNR = 12.00 dB
# best-of-8: mse=0.0037  PSNR = 24.30 dB
`}</Code>
      <MeanVersusSamples />
      <p>
        Best-of-<M>N</M> climbs quickly: with two samples you match the mean, with eight you are 18 dB above it. That is not free accuracy. The best-of score picks the sample with knowledge of the truth, so it measures coverage, "is the right answer among the candidates", and a product cannot choose by that rule because it never sees the truth. Report it, but label it as coverage and report diversity next to it.
      </p>
      <InTheWild title="CAT3D: generate the missing views, then reconstruct">
        <p>
          CAT3D (Gao et al., NeurIPS 2024) turns one or a few photos into a 3D scene that renders in real time, in as little as a minute by its authors' account. It samples many consistent views from a multi-view diffusion model, then fits a standard robust 3D reconstruction to the observed and generated views together. For a few-view capture this means the hidden side of a scene is a sampled one: plausible, seen from every angle, and unmeasured. Source: <a href="https://arxiv.org/abs/2405.10314" target="_blank" rel="noreferrer">the CAT3D paper</a>.
        </p>
      </InTheWild>
      <h4>Evaluating generated views</h4>
      <p>
        When pixels are sampled, measure the properties that survive sampling. Perceptual metrics (LPIPS, FID) score how natural the views look. Consistency checks score whether the views are one scene: reconstruct from the generated views and measure the reprojection or photometric residual, and compare depth estimated independently from two sampled views of the same place. Flag generated pixels as not measured, and when the output is a sample, report best-of-<M>N</M> and diversity beside the single-sample score.
      </p>
      <GoesWrong
        title="Reading grams off a hallucinated back side"
        symptom={<>The portion estimate looks good on demo photos but is off by 30 percent on foods with a cavity or a hidden item, and the error does not shrink with a better detector or a better depth model.</>}
        cause={<>The volume of the unseen part comes from the prior, not from a measurement. The model fills in the typical shape, and the typical bowl is not your bowl.</>}
        fix={<>Treat the hidden volume as uncertain. Sample several completions and report a gram interval, not one value. Prefer a second photo that sees the hidden side. And flag which part of the estimate is measured and which is imagined, as in the error budget of <Link to="/deep/food/05-grams-and-evaluation">food chapter 05</Link>.</>}
      />
      <h4>Choosing a method</h4>
      <p>
        Choose by the number of views, by whether you need metric accuracy or only plausibility, and by latency. Per-scene optimization (08A) is the right tool when you have many views and need accuracy: nothing is invented that the photos do not support. Feed-forward reconstruction gives seconds-scale results on a few views and is cheap to run, at the price of a mean-regressed back side. Generative view synthesis fits when views are missing and plausibility is enough. Score distillation is for when only a 2D prior exists.
      </p>
      <Table label="Choosing a method">
        <thead>
          <tr><th>Method</th><th>Views needed</th><th>Metric accuracy</th><th>Latency</th><th>Failure mode</th></tr>
        </thead>
        <tbody>
          <tr><td>Per-scene optimization</td><td>Many, with good coverage</td><td>High where seen</td><td>Minutes to hours</td><td>Floaters and holes in unseen regions</td></tr>
          <tr><td>Feed-forward reconstruction</td><td>One to a few; more is better</td><td>Medium; scale may be unmetric</td><td>Seconds</td><td>Blurry mean where the data are ambiguous</td></tr>
          <tr><td>Generative view synthesis</td><td>One to a few</td><td>Low in the unseen part, plausible only</td><td>About a minute to minutes</td><td>Inconsistent or invented views</td></tr>
          <tr><td>Score distillation</td><td>None to one, with text or image</td><td>Low</td><td>Many minutes to hours</td><td>Saturation, one mode, Janus faces</td></tr>
        </tbody>
      </Table>
      <p>
        For the food project the defaults follow. Use a second or third view whenever you can, since a view beats any prior. Use a feed-forward model or per-scene fit for the visible volume. If a prior must fill the hidden side, make it a class-level shape prior with a stated spread, and carry that spread into the gram interval. Keep generative completions for visualization, and test with real weighed meals.
      </p>

      <FurtherReading
        items={[
          { title: 'CAT3D: Create Anything in 3D with Multi-View Diffusion Models (Gao et al., 2024)', href: 'https://arxiv.org/abs/2405.10314', why: 'The cleanest example of generating the missing views and then running ordinary reconstruction.' },
          { title: 'DUSt3R: Geometric 3D Vision Made Easy (Wang et al., 2023)', href: 'https://arxiv.org/abs/2312.14132', why: 'The pointmap idea and the confidence loss in a short, readable paper.' },
        ]}
      />

      <Checks>
        <Check q="A scene has two equally likely back sides with pixel values 0 and 1 at one location. Give the MSE-optimal prediction and say how its error compares with sampling either mode.">
          <p>The MSE-optimal prediction is the mean, 0.5, with expected squared error 0.25 whichever back side is true. Predicting 0 or 1 (a sample from the posterior) has expected squared error 0.5: right half the time with error 0, wrong half the time with error 1. That is twice the error, or 3 dB lower PSNR (6.0 dB against 3.0 dB). The mean is not a plausible scene, though: no real back side has a value of 0.5, which is why mean predictions look blurry.</p>
        </Check>
        <Check q="You have 3 phone photos of an object and need a measured dimension within 2 percent. Which of per-scene optimization, feed-forward reconstruction and generative view synthesis do you pick, and why?">
          <p>Per-scene optimization, with calibrated cameras or a reference of known size, and only if the dimension is on a surface the three photos actually see. A measurement within 2 percent must come from the pixels, and per-scene fitting is the method that invents the least. A feed-forward model may give a scale that is not metric and a mean-regressed unseen side. Generative view synthesis samples plausible views, so the dimension of anything it invented is a guess, not a measurement. If the dimension runs through a hidden region, take a fourth photo instead of leaning on a prior.</p>
        </Check>
        <Check q="In the photometric posterior, what does a larger noise variance σ² do to the balance between data term and prior, and what would a very small one do with 2 views?">
          <p>The data term is divided by <M>{String.raw`2\sigma^2`}</M>, so a larger <M>{String.raw`\sigma^2`}</M> shrinks it and the prior term <M>{String.raw`-\log p(S)`}</M> weighs more: the fit is smoother and leans on the prior. A very small <M>{String.raw`\sigma^2`}</M> inflates the data term until the optimizer matches the 2 photos almost exactly, and where those photos say nothing there is only the weak prior left. The result overfits the 2 views: perfect renders from the training cameras and garbage from any other camera.</p>
        </Check>
      </Checks>
    </div>
  )
}
