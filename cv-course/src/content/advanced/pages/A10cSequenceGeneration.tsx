import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term } from '../../../components'
import { PackFig, SeqModesFig } from '../widgets/a10c/Figs'
import { HistoryGuidance1D } from '../widgets/a10c/HistoryGuidance1D'
import { NoiseLevelMatrix } from '../widgets/a10c/NoiseLevelMatrix'
import { RolloutDrift } from '../widgets/a10c/RolloutDrift'
import '../styles/a10c.css'

export default function A10cSequenceGeneration() {
  return (
    <div className="a10c">
      <Refresher>
        Needs from 10A: a diffusion model is a denoiser trained at every noise level, <M>{String.raw`\mathbf{x}_t=\alpha_t\mathbf{x}_0+\sigma_t\boldsymbol\epsilon`}</M> (<Link to="/course/10a-diffusion-and-flow-matching#the-generative-zoo">the generative zoo</Link>), and guidance is <M>{String.raw`\hat\epsilon=\epsilon_\varnothing+w(\epsilon_c-\epsilon_\varnothing)`}</M> (<Link to="/course/10a-diffusion-and-flow-matching#classifier-free-guidance">classifier-free guidance</Link>). Needs from module 10: video models add a time axis and token counts explode (<Link to="/course/10-generative-world-models#video-generation">video generation</Link>).
      </Refresher>

      <p>
        Suppose the fall-detection project has only a few dozen real falls and you want a generator to make thousands of synthetic fall clips for the rare-event training set (see the data problem in <Link to="/deep/fall/01-problem-and-metrics#datasets-and-the-staged-fall-problem">fall chapter 01</Link>). A fall lasts under two seconds, but a useful clip also holds the walk before it and the lying still after it, so say 4 seconds at 12 frames per second: 48 frames. The question of this lesson is how a model should produce 48 frames that agree with each other, and why the answer is harder than producing one good image 48 times. The same questions decide whether a world model can run for minutes instead of seconds.
      </p>

      <H3>Autoregressive and full-sequence models</H3>
      <p>
        There are two ways to write the probability of a clip <M>{String.raw`x_{1:T}`}</M>. The first splits it with the chain rule into one frame at a time given everything before it. The second keeps the clip whole and models all frames jointly.
      </p>
      <Note kind="key" label="Quick refresher: the chain rule of probability">
        <p>
          Any joint distribution factors as <M>{String.raw`p(a,b)=p(a)\,p(b\mid a)`}</M>. Example: if it rains on 30 percent of days and, given rain, the bus is late 50 percent of the time, then P(rain and late) = 0.3 x 0.5 = 0.15. Repeat the step and you get the product over frames below. It is an identity, not an assumption, so every sequence model is a way of approximating one of the conditionals or the whole product.
        </p>
      </Note>
      <Math>{String.raw`p(x_{1:T})=\prod_{t=1}^{T}p(x_t\mid x_{<t})`}</Math>
      <SeqModesFig />
      <p>
        An <Term id="seq-autoregressive">autoregressive</Term> model learns one factor, <M>{String.raw`p(x_t\mid x_{<t})`}</M>, and applies it again and again. Its strengths follow from that shape. The clip can be any length, because you just keep asking for the next frame. It streams: frame 1 is ready before frame 2 is started, which is what an interactive world needs. And each step is small. Its weakness is that frame 40 is built on frames the model itself produced, and nothing forces those to be right.
      </p>
      <p>
        A full-sequence model learns <M>{String.raw`p(x_{1:T})`}</M> directly. For diffusion this means one denoiser that takes all 48 noisy frames and refines them together, so every frame sees every other frame, past and future. That buys global coherence: the person's shirt colour can be decided once for the whole clip, and guidance (10A) can steer the entire clip. The costs are a fixed length baked into the architecture and no output until the last denoising step has finished.
      </p>
      <h4>Why training hides the problem</h4>
      <p>
        Autoregressive models are normally trained with <Term id="seq-teacher-forcing">teacher forcing</Term>: to learn <M>{String.raw`p(x_t\mid x_{<t})`}</M>, feed the true past <M>{String.raw`x_{<t}`}</M> from the dataset and score the prediction of <M>{String.raw`x_t`}</M>. It is efficient, because all positions train in parallel, and it gives a clean regression target. But at test time the past is the model's own output. The model has never been shown a history with its own mistakes in it, and the mismatch between training histories and test histories is called <Term id="seq-exposure-bias">exposure bias</Term>. The next section shows that this is not a small effect.
      </p>
      <Table label="Three ways to generate a clip">
        <thead>
          <tr><th>Approach</th><th>Training signal</th><th>Sampling cost</th><th>Length</th><th>Guidance</th><th>Drift</th></tr>
        </thead>
        <tbody>
          <tr><td>Autoregressive token model</td><td>Next-token cross-entropy, teacher forced</td><td>One pass per token; cheap per step, many steps</td><td>Flexible, streams</td><td>Hard: no global objective to steer</td><td>High: sampled tokens feed back</td></tr>
          <tr><td>Autoregressive frame diffusion</td><td>Denoise the next frame given clean past frames</td><td>A full denoising loop per frame</td><td>Flexible, streams</td><td>Per frame only</td><td>Medium to high: the past is generated</td></tr>
          <tr><td>Full-sequence diffusion</td><td>Denoise all frames at one shared noise level</td><td>One denoising loop for the whole clip, wide context</td><td>Fixed at training length</td><td>Strong: steers the whole clip</td><td>None within the clip, but no rollout past it</td></tr>
        </tbody>
      </Table>

      <H3>Compounding errors and stability</H3>
      <p>
        Take a rollout where each step makes a small error, the setting of <Term id="compounding-error">compounding error</Term>: say 2 percent of the scene's size. One step is invisible. After 100 steps, is the clip still the clip? The answer depends on a single number that has little to do with how accurate one step is: how much the model amplifies a mistake that is already in its input.
      </p>
      <p>
        Here is the picture first. The widget below tracks a state that should circle a ring. The prediction at each step is the true state plus an accumulated error, and every step the model rotates that error and scales it by a gain <M>g</M>, then adds a fresh error of fixed size. Move the gain across 1 and watch the lower plot.
      </p>
      <RolloutDrift />
      <p>
        With <M>g=0.9</M> the error levels off. With <M>g=1</M> it grows steadily. With <M>g=1.05</M> it grows by a constant factor per step, so on the log axis it climbs a straight line and ends far above the ring's radius of 1. The grey dashed line is the bound derived next. Turn on the worst-case toggle and the error lands exactly on it, because every new error then points the same way as the old one.
      </p>
      <Note kind="key" label="Quick refresher: eigenvalues and spectral radius">
        <p>
          An eigenvector of a matrix <M>A</M> is a direction it only stretches: <M>{String.raw`A\mathbf{v}=\lambda\mathbf{v}`}</M>, and <M>{String.raw`\lambda`}</M> is the eigenvalue. A pure rotation has no real stretched direction, but it has complex eigenvalues of modulus 1, meaning it turns vectors without changing their length. The <Term id="rollout-spectral-radius">spectral radius</Term> <M>{String.raw`\rho(A)`}</M> is the largest eigenvalue modulus: the biggest stretch the matrix applies, in the long run, to any input. Example: <M>{String.raw`A=1.05\,R(\theta)`}</M> has eigenvalues <M>{String.raw`1.05e^{\pm i\theta}`}</M>, so <M>{String.raw`\rho=1.05`}</M>.
        </p>
      </Note>
      <h4>Derivation: error growth over a rollout</h4>
      <p>
        Write the error between the model's state and the true state as <M>{String.raw`e_t`}</M>. Near the true trajectory, one step of the model maps the input error to an output error through a matrix <M>A</M> (the model's Jacobian relative to the truth), and adds a fresh error <M>{String.raw`\eta_t`}</M> with <M>{String.raw`\|\eta_t\|\le\epsilon`}</M>:
      </p>
      <Math>{String.raw`e_{t+1}=A\,e_t+\eta_t,\qquad e_0=0`}</Math>
      <p>
        Step 1: unroll the recursion. <M>{String.raw`e_1=\eta_0`}</M>, then <M>{String.raw`e_2=A\eta_0+\eta_1`}</M>, and in general the error is a sum of old errors, each pushed through <M>A</M> as many times as steps have passed since it appeared:
      </p>
      <Math>{String.raw`e_T=\sum_{k=0}^{T-1}A^{k}\,\eta_{T-1-k}`}</Math>
      <p>
        Step 2: bound each term. If <M>A</M> is a rotation times a gain, as in the widget, then <M>{String.raw`\|A^k\eta\|=\rho^{k}\|\eta\|`}</M> exactly, with <M>{String.raw`\rho=g`}</M>. For a general matrix <M>{String.raw`\|A^k\|\le C\rho^k`}</M> up to a constant, and the constant can matter for a while (a non-normal <M>A</M> can grow before it decays), but the rate is set by <M>{String.raw`\rho`}</M>. So
      </p>
      <Math>{String.raw`\|e_T\|\le\epsilon\sum_{k=0}^{T-1}\rho^{k}=\epsilon\,\frac{\rho^{T}-1}{\rho-1}`}</Math>
      <p>
        Step 3: read the three cases. If <M>{String.raw`\rho<1`}</M> the sum converges to <M>{String.raw`\epsilon/(1-\rho)`}</M>: the error saturates, and a small step error stays small forever. If <M>{String.raw`\rho=1`}</M> the sum is <M>{String.raw`\epsilon T`}</M>: linear growth. If <M>{String.raw`\rho>1`}</M> it is about <M>{String.raw`\epsilon\rho^{T}/(\rho-1)`}</M>: geometric growth, and the clip is lost at some step no matter how small <M>{String.raw`\epsilon`}</M> was.
      </p>
      <p>
        Worked example. With <M>{String.raw`\epsilon=0.02`}</M>, <M>{String.raw`\rho=1.05`}</M> and <M>{String.raw`T=100`}</M>, the bound is <M>{String.raw`0.02\,(1.05^{100}-1)/0.05=52.2`}</M>, fifty times the size of the scene. The bound assumes every error lines up; random directions partly cancel, so the simulated error is smaller, but still larger than the scene. The code below runs this for three gains.
      </p>
      <Code lang="python" file="drift_bound.py">{String.raw`
import numpy as np

# Error dynamics e_{t+1} = g R(theta) e_t + eta_t, with |eta_t| = eps
rng = np.random.default_rng(0)
theta = 0.3
R = np.array([[np.cos(theta), -np.sin(theta)], [np.sin(theta), np.cos(theta)]])
eps, T = 0.02, 100

def rollout(g):
    A = g * R                                        # (2, 2)
    e = np.zeros(2)
    errs = []
    for _ in range(T):
        phi = rng.uniform(0, 2 * np.pi)
        eta = eps * np.array([np.cos(phi), np.sin(phi)])   # (2,)
        e = A @ e + eta
        errs.append(np.linalg.norm(e))
    rho = max(abs(np.linalg.eigvals(A)))             # spectral radius
    return np.array(errs), rho

for g in (0.9, 1.0, 1.05):
    errs, rho = rollout(g)
    bound = eps * (T if g == 1 else (g**T - 1) / (g - 1))
    print(f"g={g:4.2f} rho={rho:.3f} shape={errs.shape} err@100={errs[-1]:.3f} bound={bound:.3f}")

# prints:
# g=0.90 rho=0.900 shape=(100,) err@100=0.062 bound=0.200
# g=1.00 rho=1.000 shape=(100,) err@100=0.225 bound=2.000
# g=1.05 rho=1.050 shape=(100,) err@100=4.503 bound=52.201
`}</Code>
      <p>
        The same arithmetic appears in imitation learning. A policy trained by behavior cloning errs a little at each step, which moves it to states the expert never visited, where it errs more. With per-step error <M>{String.raw`\epsilon`}</M> and horizon <M>{String.raw`T`}</M> the cost can grow like <M>{String.raw`O(T^{2}\epsilon)`}</M> (Ross and Bagnell, 2010), and DAgger (Ross, Gordon and Bagnell, 2011) fixes it by training on the learner's own states. Compare the linear case above: the error is <M>{String.raw`\epsilon t`}</M> at step <M>t</M>, and a cost accumulated over steps sums these to about <M>{String.raw`\epsilon T^{2}/2`}</M>. A video rollout is the same loop with frames in place of states.
      </p>
      <h4>What lowers the gain</h4>
      <p>
        The practical lesson is that you can reduce <M>{String.raw`\rho`}</M> without making each step more accurate. Three methods do it. Noising the history during training makes the model learn to ignore small perturbations of its input and pull the output back toward clean data; this is the contraction slider in the widget, with effective gain <M>{String.raw`g(1-c)`}</M>. Scheduled sampling mixes the model's own outputs into the training history. And training directly on rollouts removes the mismatch: Self Forcing (Huang et al., NeurIPS 2025) trains on the model's own autoregressive rollouts, and CausVid (Yin et al., CVPR 2025) distills a bidirectional model into a causal one that streams.
      </p>
      <GoesWrong
        title="Clips that are perfect for 2 seconds and melted by 4"
        symptom={<>Synthetic fall clips look right for the first 20 or 25 frames. Then the person's colours drift, limbs lengthen, and by frame 48 the figure is a smear. Short test clips from the same model look fine, so a quick check passes.</>}
        cause={<>The model was teacher forced on clean history and rolled out on its own, so its gain on its own errors is above 1 and errors grow geometrically. Evaluating only on clips as short as the training clips hides this.</>}
        fix={<>Evaluate at the longest horizon you will ship, not the training length. Noise the history at train time or train on rollouts. Cap the length you generate, or cut a long clip into overlapping short ones rather than trusting frame 48.</>}
      />

      <H3>Diffusion Forcing</H3>
      <p>
        The two ways of generating look like a forced choice: causal and streaming with teacher forcing, or joint and guidable but fixed. <Term id="diffusion-forcing">Diffusion Forcing</Term> (Chen, Marti Monso, Du, Simchowitz, Tedrake and Sitzmann, NeurIPS 2024) removes the choice with one change to training: give every frame its own independent noise level.
      </p>
      <p>
        Picture noise as partial masking. A frame at noise level 0 is fully observed. A frame at level 1 is pure noise, as good as missing. Levels in between are partly known. A normal full-sequence model always sees all frames at the same level, so it only learns the diagonal of this space. Teacher forcing sees one other corner: clean past, noisy next frame. Diffusion Forcing draws a fresh level <M>{String.raw`t_i`}</M> for each frame <M>i</M> and trains one network over the whole space.
      </p>
      <Math label="(1)">{String.raw`\mathcal L=\mathbb E_{t_{1:T},\,\boldsymbol\epsilon_{1:T}}\Big\|\boldsymbol\epsilon_\theta\big(\mathbf{x}^{\,t_{1:T}}_{1:T},\,t_{1:T}\big)-\boldsymbol\epsilon_{1:T}\Big\|^2,\qquad \mathbf{x}^{\,t_i}_i=\alpha_{t_i}\mathbf{x}_i+\sigma_{t_i}\boldsymbol\epsilon_i`}</Math>
      <p>
        Here frame <M>i</M> is noised to its own level <M>{String.raw`t_i`}</M> using the same <M>{String.raw`\alpha,\sigma`}</M> as 10A, and the model, which is causal (frame <M>i</M> sees only frames up to <M>i</M>), predicts every frame's noise given every frame's level.
      </p>
      <h4>Derivation: one objective, two limits</h4>
      <p>
        Step 1: set all levels equal, <M>{String.raw`t_1=\dots=t_T=t`}</M>. Then the input is one clip noised at one level, and (1) is the ordinary diffusion loss on the stacked clip <M>{String.raw`\mathbf{x}_{1:T}`}</M>. That is full-sequence diffusion. Drop the causal mask, if you like, and it is exactly the model of the previous section.
      </p>
      <p>
        Step 2: fix a frame <M>j</M> and set <M>{String.raw`t_i=0`}</M> for all <M>{String.raw`i<j`}</M>, with <M>{String.raw`t_j=t`}</M>. A frame at level 0 has no noise, so it is an input, not a target: treat the terms for <M>{String.raw`i<j`}</M> as conditioning and drop them from the loss. The causal mask makes frame <M>j</M>'s output independent of later frames, so the remaining term is
      </p>
      <Math>{String.raw`\mathbb E_{t,\boldsymbol\epsilon}\big\|\boldsymbol\epsilon_\theta(\mathbf{x}_j^{\,t};\mathbf{x}_{<j},t)-\boldsymbol\epsilon_j\big\|^2`}</Math>
      <p>
        This is next-frame diffusion with a clean history: teacher forcing for diffusion models. Step 3: levels drawn independently cover everything in between, and the one network is trained on all of it. At sampling time you choose the pattern, which is the schedule you can see next. The paper also proves that this objective is a reweighted bound on the likelihood of the noised sequences (its Theorem 3.1), so the extra generality does not come at the cost of a worse objective.
      </p>
      <h4>Sampling is a matrix of noise levels</h4>
      <p>
        Because the model accepts any per-frame levels, a sampling schedule is just a table, the <Term id="seq-noise-level-matrix">noise-level matrix</Term>: one row per network call, one column per frame, each cell a noise level. The widget draws it. Try the four schedules and read the counts under the picture.
      </p>
      <NoiseLevelMatrix />
      <p>
        Full-sequence uses every column at the same level on each call. Autoregressive finishes frame 1, then starts frame 2, so a frame is clean after each block of calls, which is streaming. The pyramid is the interesting new one: frame <M>i</M> starts one call after frame <M>{String.raw`i-1`}</M>, so every call advances all frames at once but the earlier frames are always cleaner than the later ones. With 6 frames and 3 steps per frame, autoregressive needs 18 calls and the pyramid needs 8. The total frame-denoisings are equal (18); the pyramid packs them into fewer, wider calls, and a new clean frame appears on every call after the first block. The last schedule keeps a small amount of noise on finished frames when they are used as context. The paper reports that conditioning on slightly noisy past tokens stabilizes long rollouts (its Section 3.3), which is the training-time trick of the previous section applied at sampling time.
      </p>
      <p>
        One more property follows from the construction. Because the model can denoise a frame while its future is still noise, the near future can be sampled more certainly than the far future, and future frames can feed guidance (such as a reward) back to earlier ones. That is why the paper uses the same model for planning and for video rollouts that continue past the training length.
      </p>
      <ReadingPaper
        paper="Diffusion Forcing: Next-token Prediction Meets Full-Sequence Diffusion (Chen et al., NeurIPS 2024)"
        href="https://arxiv.org/abs/2407.01392"
        read={[
          <span key="k1">Section 1 and Figure 1: what the combined model can do that neither parent can.</span>,
          <span key="k2">Section 3.1, <i>Noising as partial masking</i>: the idea behind this lesson in one page.</span>,
          <span key="k3">Section 3.2, <i>Diffusion Forcing: different noise levels for different tokens</i>: Algorithm 1 is the training loop, Algorithm 2 is sampling with a schedule matrix.</span>,
          <span key="k4">Section 3.3, <i>New capabilities in sequence generation</i>: stabilizing rollouts, keeping the future uncertain, long-horizon guidance.</span>,
          <span key="k5">Section 4.1, <i>Video prediction</i>: the rollout-past-the-training-horizon experiment.</span>,
        ]}
        skip={[
          <span key="k6">Section 3.4 and Section 4.2 to 4.5 on planning, compositional generation, imitation learning and time series: they show breadth, and a first pass can skip them.</span>,
          <span key="k7">Appendix A, the theory, until you want the proof of Theorem 3.1.</span>,
        ]}
        notation={[
          [<M key="k9">{String.raw`x_t`}</M>, <M key="k14">{String.raw`\mathbf{x}_i`}</M>, 'frame (token) at position in the sequence'],
          [<M key="k10">{String.raw`k_t\in\{0,\dots,K\}`}</M>, <M key="k15">{String.raw`t_i\in[0,1]`}</M>, 'per-frame noise level; 0 is clean in both'],
          [<M key="k11">{String.raw`x_t^{k_t}`}</M>, <M key="k16">{String.raw`\mathbf{x}^{\,t_i}_i`}</M>, 'the frame noised to its own level'],
          [<M key="k12">{String.raw`z_t`}</M>, 'hidden state', 'latent that summarizes the past in the paper\'s causal recurrent model'],
          [<M key="k13">{String.raw`\mathcal K\in[K]^{M\times T}`}</M>, 'noise-level matrix', 'sampling schedule: rows are denoising steps, columns are frames'],
        ]}
        keyFigure={<span key="k8">Figure 2 contrasts three ways of noising a sequence: one level per frame in a causal model, one level shared by all frames, and teacher-forced next-token prediction. Look at the pattern of noise across frames in each: the first is the general case, the other two are rows of the same picture. Then find the schedule matrix in Section 3.2 and compare it to the widget above.</span>}
        claims={[
          ['One objective trains both causal next-frame prediction and full-sequence generation.', 'Section 3.2 and Theorem 3.1: the loss is a reweighted likelihood bound over noised sequences.'],
          ['Rollouts continue stably past the training length, where baselines diverge.', 'Section 4.1 video experiments, compared with baselines that diverge.'],
          ['Guidance and planning gain from the future being uncertain but causal.', 'Section 4.2 diffusion planning with Monte Carlo Guidance.'],
        ]}
      />

      <H3>History guidance</H3>
      <p>
        If one model can condition on any set of past frames, the next question is how strongly to follow them. A video that obeys its past too loosely changes identity; one that obeys it too tightly stops moving. This is the same dial as classifier-free guidance in <Link to="/course/10a-diffusion-and-flow-matching#classifier-free-guidance">10A</Link>, with the history playing the role of the condition.
      </p>
      <p>
        History-Guided Video Diffusion (Song, Chen, Simchowitz, Du, Tedrake and Sitzmann, ICML 2025) builds the Diffusion Forcing Transformer (DFoT), which accepts any number of history frames, and defines <Term id="history-guidance">history guidance</Term>. The unconditional case is the one where the history is dropped (in a Diffusion Forcing model, fully noised), and the guided prediction extrapolates from it toward the history-conditioned one:
      </p>
      <Math label="(2)">{String.raw`\tilde\epsilon=\epsilon_\varnothing+w\,(\epsilon_h-\epsilon_\varnothing)`}</Math>
      <p>
        With <M>{String.raw`w=1`}</M> this is plain conditional sampling, as in the convention of module 10. The paper names several variants. <i>Vanilla</i> history guidance uses the full history. <i>Temporal</i> history guidance composes predictions from different subsets of the history (for example a long and a short one). <i>Fractional</i> history guidance conditions on a partially noised history, which keeps only its coarse, low-frequency content. The widget uses a toy where the next frame is a single number and the history says it should be near +1. The unconditional model thinks +1 and -1 are equally likely.
      </p>
      <HistoryGuidance1D />
      <p>
        At <M>w=0</M> you see the unconditional model: two bumps, half the mass near the history, a spread of about 1.1. At <M>w=1</M> the next frame hugs the history. At <M>w=3</M> it is narrower still and more than 90 percent of the mass sits within 0.5 of the history, but narrower also means less variety: the clip is more consistent and less free to move. Now raise the history noise. A noised history carries less, so the same <M>w</M> pulls less, and at noise level 1 the history says nothing and guidance does nothing. That is the fractional idea: a lightly noised history pins the coarse layout and leaves the detail and the motion free.
      </p>
      <p>
        The paper reports the effect on Kinetics-600 with a 64-frame sliding-window rollout: vanilla history guidance reaches a best FVD of 181.6 and fractional guidance 170.4, against 208.0 for the same model without guidance (lower is better). Treat those as the paper's numbers on its setting, not as expected gains on your data. Part of the value is practical: one trained model gives you a guidance knob at sampling time, with no retraining.
      </p>
      <Note kind="warn" label="Guidance has the same failure as in images">
        <p>A large <M>w</M> over-sharpens, as in 10A. For history guidance the symptom is a clip that is consistent and nearly frozen: the model repeats the history instead of continuing it. Sweep <M>w</M> and watch both consistency and motion, not only one.</p>
      </Note>

      <H3>Long rollouts and memory</H3>
      <p>
        Suppose the sampler works and you now want a clip a minute long. Context becomes the limit. Attention cost grows with the square of the number of tokens, and a frame at 480p is about 1,560 tokens in current video models (the FramePack paper uses this figure for Hunyuan, Wan and Flux). Keep 60 frames of history at full resolution and the context is 93,600 tokens: about 8.8 billion attention pairs per head per layer, for each frame you generate.
      </p>
      <p>
        <Term id="framepack">FramePack</Term> (Zhang, Cai, Li, Wetzstein and Agrawala, NeurIPS 2025, in its final title <i>Frame Context Packing and Drift Prevention in Next-Frame-Prediction Video Diffusion Models</i>) uses a simple observation: recent frames matter most, so older ones can be compressed. Frame <M>j</M> steps back gets <M>{String.raw`L_f/\lambda^{j}`}</M> tokens, where <M>{String.raw`L_f`}</M> is the full per-frame count and <M>{String.raw`\lambda>1`}</M> sets the compression. The compression comes from patchifying older frames with larger kernels.
      </p>
      <PackFig />
      <Math>{String.raw`\sum_{j=0}^{T-1}\frac{L_f}{\lambda^{j}}\le L_f\,\frac{\lambda}{\lambda-1}`}</Math>
      <p>
        The geometric series does the work. With <M>{String.raw`\lambda=2`}</M> the history costs at most <M>{String.raw`2L_f`}</M> tokens however many frames you keep, so with one new frame the whole context is about <M>{String.raw`3L_f=4{,}680`}</M> tokens. That is about 400 times fewer attention pairs than the 93,600-token version, and the cost no longer depends on clip length. What you lose is detail in old frames, which is the right thing to lose if you only need old frames to remember who is in the scene.
      </p>
      <p>
        Compression does not stop drift by itself, so the paper adds anti-drifting sampling orders (its Section 4.1). In <i>endpoint planning</i> the first pass generates the beginning and the end of a long section together, and later passes fill the gap between them, so errors cannot accumulate in one direction. In <i>inverted sampling</i> for image-to-video the generation runs backward from the user's image, so every generated section is anchored to the one frame that is known to be correct.
      </p>
      <h4>Which memory</h4>
      <p>
        Compression is one memory design. A sliding window keeps the last few frames and forgets the rest; it is simple and bounded, and the place you left will not be there when you come back. Retrieval stores past frames and, for a new camera pose, fetches the ones whose view overlaps; it supports revisits at the price of a store and a lookup rule. An explicit state, a 3D map or a learned latent, keeps the scene consistent by construction and costs a representation you have to build and keep right. Choose by what must stay consistent: the last second (window), a place you will return to (retrieval or map), or identity over a whole story (compression plus a summary).
      </p>
      <InTheWild title="Genie 3 and the memory problem">
        <p>
          Genie 3, announced by Google DeepMind on 5 August 2025, generates worlds you can navigate in real time at 720p and 24 frames per second. DeepMind reports that a world stays consistent for a few minutes, with visual memory reaching back about a minute. Both numbers are the story of this section: a model that runs in real time must stream, so it is autoregressive in effect, and how far back it can look is a budget it has to spend on every frame. The limit is not image quality, it is how long the world stays the same world. Source: <a href="https://deepmind.google/discover/blog/genie-3-a-new-frontier-for-world-models/" target="_blank" rel="noreferrer">DeepMind's Genie 3 announcement</a>.
        </p>
      </InTheWild>

      <H3>In practice: evaluating and choosing a sequence model</H3>
      <p>
        Back to the fall dataset. A generator hands you 5,000 synthetic fall clips. Before any of them enters training, you must know whether they are good clips, and the usual metric is not enough.
      </p>
      <p>
        <Term id="fvd">FVD</Term>, the Fréchet video distance (Unterthiner et al., 2018), compares feature statistics of real and generated clips, the way FID does for images. It is useful for ranking models on quality, but a study of it (Ge et al., CVPR 2024, <i>On the Content Bias in Fréchet Video Distance</i>) found that FVD leans toward per-frame quality over temporal realism: in one test, clips with severe temporal inconsistency scored better than clips with mild spatial distortion. A set of clips whose frames are individually sharp but stuck in the wrong order can look fine to FVD. Never rely on it alone.
      </p>
      <p>
        Add checks that look at time. The <Term id="flow-warp-error">flow warp error</Term> takes consecutive frames, estimates optical flow between them (see <Link to="/course/07a-optical-flow#brightness-constancy-and-the-motion-field">07A</Link>), warps frame <M>{String.raw`t+1`}</M> back onto frame <M>t</M> and measures the leftover difference. A temporally smooth clip warps back cleanly. Flicker and jumps do not. The second check is point-track stability: track points through the clip (<Link to="/course/07b-tracking-and-3d-from-motion#point-tracking">07B</Link>) and see whether they stay on the same surface and survive. The block below builds a toy clip, then a flickering copy and a frame-shuffled copy, and shows what each metric sees.
      </p>
      <Code lang="python" file="warp_error.py">{String.raw`
import numpy as np, cv2

# Synthetic clip: a bright blob moving smoothly. Compare clean, flickering and shuffled versions.
H, W, T = 96, 128, 24
yy, xx = np.mgrid[0:H, 0:W]

def frame(cx, cy, gain=1.0):
    img = 255 * gain * np.exp(-((xx - cx) ** 2 + (yy - cy) ** 2) / (2 * 8.0**2))
    return np.clip(img, 0, 255).astype(np.uint8)

rng = np.random.default_rng(0)
clean = np.stack([frame(20 + 3.5 * t, 30 + 1.5 * t) for t in range(T)])          # (T, H, W)
flick = np.stack([frame(20 + 3.5 * t + rng.normal(0, 4), 30 + 1.5 * t + rng.normal(0, 4),
                        rng.uniform(0.6, 1.0)) for t in range(T)])
shuf = clean[rng.permutation(T)]

def warp_error(clip):
    errs = []
    for a, b in zip(clip[:-1], clip[1:]):
        flow = cv2.calcOpticalFlowFarneback(a, b, None, 0.5, 3, 15, 3, 5, 1.2, 0)   # (H, W, 2)
        mapx = (xx + flow[..., 0]).astype(np.float32)
        mapy = (yy + flow[..., 1]).astype(np.float32)
        warped = cv2.remap(b, mapx, mapy, cv2.INTER_LINEAR)   # pull b back onto a
        errs.append(np.abs(warped.astype(float) - a).mean())
    return float(np.mean(errs))

for name, clip in (("clean", clean), ("flicker", flick), ("shuffled", shuf)):
    print(name, clip.shape, "frame mean/std:", round(float(clip.mean()), 2), round(float(clip.std()), 2), "warp error:", round(warp_error(clip), 2))

# prints:
# clean (24, 96, 128) frame mean/std: 8.22 31.44 warp error: 0.15
# flicker (24, 96, 128) frame mean/std: 6.45 25.06 warp error: 1.35
# shuffled (24, 96, 128) frame mean/std: 8.22 31.44 warp error: 7.55
`}</Code>
      <p>
        The shuffled clip has exactly the same frames as the clean one, so any measure built from per-frame statistics gives the same number for both (mean 8.22 and standard deviation 31.44 here). The warp error separates them by a factor of 50. The flicker clip is the realistic failure, with a warp error nine times the clean value. Absolute values depend on the flow method and the content, so calibrate them on real clips: a threshold is the warp error of your real footage, not a number from this toy.
      </p>
      <GoesWrong
        title="A good FVD and a bad training set"
        symptom={<>The generator posts a better FVD after a change, but a fall classifier trained with the new synthetic clips gets worse on real falls, with more false alarms on a person sitting down quickly.</>}
        cause={<>FVD barely sees time. The new clips are sharper frame by frame but have jittery motion and unnatural speed profiles, and the temporal classifier learns those artifacts instead of how a body falls.</>}
        fix={<>Add warp error and track-stability checks against real footage, compare the speed profile of generated and real falls, and evaluate with and without the synthetic clips on real held-out video from your cameras (see <Link to="/course/10-generative-world-models#generative-models-as-data-engines">generative models as data engines</Link>). Synthetic clips never enter the test set.</>}
      />
      <Table label="Choosing a sequence generator">
        <thead>
          <tr><th>Need</th><th>Recommended generator</th><th>Main failure to watch</th><th>Metric to add</th></tr>
        </thead>
        <tbody>
          <tr><td>Streaming or interactive, unbounded length</td><td>Autoregressive, trained on its own rollouts or with a noised history; a compressed context</td><td>Drift and forgetting after the memory horizon</td><td>Quality at the longest horizon you ship, revisit consistency</td></tr>
          <tr><td>Short, high-quality clip, such as a 4 s synthetic fall</td><td>Full-sequence diffusion with guidance</td><td>Fixed length, one bad joint sample</td><td>Warp error, track stability, per-clip human spot check</td></tr>
          <tr><td>Long rollout</td><td>Diffusion Forcing style, with history guidance and anti-drift sampling order</td><td>Slow identity and style drift</td><td>Identity or feature similarity between first and last frames</td></tr>
          <tr><td>Action-conditioned control</td><td>Causal frame generator conditioned on actions, trained on rollouts</td><td>Actions the data never showed</td><td>Does the world respond to the action, held-out action sequences</td></tr>
        </tbody>
      </Table>
      <p>
        Defaults that follow from the lesson: noise the history at train time, evaluate at the longest horizon you will use and test a revisit of the same place. Choose autoregressive when you must stream, full-sequence when the clip is short and needs strong guidance, and Diffusion Forcing style training when you need both. For the synthetic fall dataset, the combination that works is a short, guided clip generator, filtered by temporal checks calibrated on real footage, used as extra training data and judged on real test video.
      </p>

      <FurtherReading
        items={[
          { title: 'Diffusion Forcing: Next-token Prediction Meets Full-Sequence Diffusion (Chen et al., 2024)', href: 'https://arxiv.org/abs/2407.01392', why: 'The source of the per-frame noise idea; Figure 2 and Section 3.2 repay a careful read.' },
          { title: 'History-Guided Video Diffusion (Song et al., 2025)', href: 'https://arxiv.org/abs/2502.06764', why: 'Shows how to turn that idea into a guidance knob, with clean experiments on long rollouts.' },
          { title: 'On the Content Bias in Frechet Video Distance (Ge et al., CVPR 2024)', href: 'https://arxiv.org/abs/2404.12391', why: 'Explains why FVD is blind to time and what to use instead.' },
        ]}
      />

      <Checks>
        <Check q="A rollout has per-step error 0.02 and gain 1.05. Estimate the error after 100 steps, and the gain below which it stays under 0.5.">
          <p>The worst-case bound is <M>{String.raw`0.02\,(1.05^{100}-1)/0.05=0.4\times130.5\approx52`}</M>, about 50 times the scene size, so the clip is lost. For the gain, solve <M>{String.raw`0.02\,(g^{100}-1)/(g-1)=0.5`}</M>; the answer is <M>{String.raw`g\approx0.96`}</M>. A check without solving: for <M>g&lt;1</M> the error saturates near <M>{String.raw`\epsilon/(1-g)`}</M>, and <M>{String.raw`0.02/0.04=0.5`}</M> agrees. So the model must shrink the incoming error by at least 4 percent per step, and being accurate at each step is not enough.</p>
        </Check>
        <Check q="Which per-frame noise levels at sampling time give plain autoregressive generation with a clean past in Diffusion Forcing, and how does the evaluation count per new frame compare with a full-sequence schedule?">
          <p>Hold the past frames at level 0 and take the new frame from level 1 down to 0 in <M>n</M> steps, with later frames left at pure noise (or absent). Each new frame costs <M>n</M> network calls, so <M>T</M> frames cost <M>Tn</M> calls, but the first frame is ready after <M>n</M> calls and you can stream it. A full-sequence schedule takes <M>n</M> calls in total, each over all <M>T</M> frames, so the number of frame-denoisings is the same (<M>Tn</M>), but nothing is ready until the end and the length is fixed. The pyramid schedule sits between them at <M>n+T-1</M> calls.</p>
        </Check>
        <Check q="A video model scores better FVD after you shuffle the frames of its clips. What does this say about FVD, and which metric do you add?">
          <p>It says FVD barely measures time: it is dominated by how each frame looks, and shuffling keeps every frame the same. Shuffled clips are temporally broken yet can score as well or better. Add a metric that depends on the order of frames: flow warp error (warp frame <M>t+1</M> onto <M>t</M> with optical flow and measure the residual) or point-track stability. In the code above the shuffle left the per-frame statistics unchanged and raised the warp error from 0.15 to 7.55.</p>
        </Check>
      </Checks>
    </div>
  )
}
