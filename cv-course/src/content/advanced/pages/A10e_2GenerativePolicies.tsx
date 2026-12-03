import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term } from '../../../components'
import { ChunkingFig, VideoPolicyFig } from '../widgets/a10e/Figs'
import { PolicyHeadLab } from '../widgets/a10e/PolicyHeadLab'
import { TrialsVsConfidence } from '../widgets/a10e/TrialsVsConfidence'
import '../styles/a10e.css'

export default function A10e_2GenerativePolicies() {
  return (
    <div className="a10e">
      <Refresher>
        <p>
          You need four things from earlier. A policy that acts in a closed loop faces delay and compounding error (<Link to="/course/10e-1-closed-loop-and-behavior-cloning#what-changes-when-the-camera-acts">10E.1, what changes when the camera acts</Link>), and a squared-error head predicts the average of the demonstrations (<Link to="/course/10e-1-closed-loop-and-behavior-cloning#behavior-cloning-from-pixels">10E.1, behavior cloning from pixels</Link>). A vision-language model reads an image and text through a projector into an LLM (<Link to="/course/09-vision-language-models#wiring-an-encoder-to-an-llm">09, wiring an encoder to an LLM</Link>). Flow matching trains a network to predict a velocity along the path <M>{String.raw`x_t = (1-t)\,x_0 + t\,\epsilon`}</M> and samples by integrating it (<Link to="/course/10a-diffusion-and-flow-matching#flow-matching">10A, flow matching</Link>).
        </p>
      </Refresher>
      <p>
        <Link to="/course/10e-1-closed-loop-and-behavior-cloning">10E.1</Link> ended with a problem: when demonstrators do the same task in different ways, a regression head averages them into an action nobody took. This lesson asks which policy head fixes that, how far pretrained vision-language and video models can take you, and how to tell whether one policy really beats another.
      </p>

      <H3>Multimodal actions: diffusion policy and action chunking</H3>
      <p>
        Suppose the shelf has a tall box in front of the pack the robot must reach. Half of your demonstrators went around the left side and half around the right. Both are right. A squared-error head, as the refresher in <Link to="/course/10e-1-closed-loop-and-behavior-cloning#behavior-cloning-from-pixels">10E.1</Link> said, predicts the average, and the average of left and right is straight ahead, into the box. This is the regression-to-the-mean result of <Link to="/course/10a-diffusion-and-flow-matching#the-generative-zoo">10A, the generative zoo</Link>, now with a robot arm. A distribution with two modes needs a head that can pick one.
      </p>
      <PolicyHeadLab />
      <p>
        In the widget, the solid amber line is the MSE head's prediction. The flow policy uses the exact velocity field of a two-mode mixture, with the path and target of core 10. Set one denoising step and every sample lands exactly on the mean, because one Euler step along an exact field jumps to <M>{String.raw`\mathbb E[x_0]`}</M>. With 2 or 4 steps the samples split, and at 16 about half go to each side. Steps are what let the field bend toward a mode. Skewing the share of left demonstrations moves the MSE mean toward the more common side, but it still falls between the modes, where no demonstration went.
      </p>
      <Code lang="python" file="a10e_flow.py">{String.raw`
# Bimodal 1D action: regression mean vs the exact flow-matching velocity field of a 2-component Gaussian mixture.
# Convention of core 10: x_t = (1 - t) x0 + t eps, velocity target eps - x0, sample by integrating t = 1 -> 0.
import numpy as np

m, s = np.array([-1.0, 1.0]), 0.15          # demonstrations go around the obstacle, left (-1) or right (+1)
w = np.array([0.5, 0.5])

def velocity(x, t):
    # E[eps - x0 | x_t = x] for the mixture, computed per component and weighted by responsibilities
    var = (1 - t) ** 2 * s**2 + t**2                       # variance of x_t inside one component
    mu = (1 - t) * m                                        # mean of x_t inside each component, shape (2,)
    logp = np.log(w) - 0.5 * (x[:, None] - mu) ** 2 / var   # (N, 2)
    r = np.exp(logp - logp.max(1, keepdims=True)); r /= r.sum(1, keepdims=True)
    x0_hat = m + (1 - t) * s**2 / var * (x[:, None] - mu)   # E[x0 | x_t, k]
    eps_hat = t / var * (x[:, None] - mu)                    # E[eps | x_t, k]
    return (r * (eps_hat - x0_hat)).sum(1)

def sample(n_steps, N=2000, seed=0):
    x = np.random.default_rng(seed).standard_normal(N)       # (N,) start from noise at t = 1
    ts = np.linspace(1, 0, n_steps + 1)
    for t, t_next in zip(ts[:-1], ts[1:]):
        x = x + (t_next - t) * velocity(x, t)                 # Euler step toward t = 0
    return x

print("regression (MSE) prediction:", float((w * m).sum()))
for n in (1, 2, 4, 16):
    x = sample(n)
    print(f"steps={n:2d}  samples {x.shape}  fraction inside the obstacle |a|<0.3: {np.mean(np.abs(x) < 0.3):.3f}")

# prints:
# regression (MSE) prediction: 0.0
# steps= 1  samples (2000,)  fraction inside the obstacle |a|<0.3: 1.000
# steps= 2  samples (2000,)  fraction inside the obstacle |a|<0.3: 0.241
# steps= 4  samples (2000,)  fraction inside the obstacle |a|<0.3: 0.029
# steps=16  samples (2000,)  fraction inside the obstacle |a|<0.3: 0.001
`}</Code>
      <p>
        This is the exact field behind the widget, in about twenty lines: a regression head puts every action at 0, and with 16 steps a flow policy sends one in a thousand samples into the obstacle. A learned network only approximates this field, so treat the numbers as the best case.
      </p>
      <Table>
        <thead><tr><th>Policy head</th><th>Handles two modes?</th><th>Inference cost</th><th>Training</th></tr></thead>
        <tbody>
          <tr><td>MSE regression</td><td>No: predicts the average</td><td>One forward pass</td><td>Stable, trivial</td></tr>
          <tr><td>Gaussian mixture</td><td>Yes, with a fixed number of modes you choose</td><td>One pass plus a sample</td><td>Can collapse onto one mode; likelihood is touchy</td></tr>
          <tr><td>CVAE chunking (ACT)</td><td>Yes, through a latent variable that is set to zero at test time</td><td>One pass for a whole chunk</td><td>Stable; a KL weight to tune</td></tr>
          <tr><td>Diffusion or flow policy</td><td>Yes, any shape, learned from data</td><td>Several network passes per chunk (10 in Diffusion Policy, 10 in π0)</td><td>Stable, plain regression on a noise or velocity target</td></tr>
        </tbody>
      </Table>
      <h4>Diffusion Policy</h4>
      <p>
        <Term id="embodied-diffusion-policy">Diffusion Policy</Term> (Chi et al., RSS 2023, extended in IJRR 2024) applies denoising to actions. It does not generate an image. It generates a short sequence of future actions, conditioned on the image features and proprioception of the last few frames. The first sample comes from noise, and each denoising step moves it toward a sequence a demonstrator could have produced. Because the starting noise decides which basin the sample falls into, one rollout commits to the left detour and the next may take the right. The paper reports 15 tasks from 4 benchmarks, with an average improvement of 46.9 percent over earlier methods.
      </p>
      <p>
        Predicting a sequence rather than one action is the second ingredient, and the paper gives two reasons (its Section 4.3). First, if you sample each step independently from a two-mode distribution, consecutive steps may pick different modes and the arm jitters between them. Second, single-step policies overfit to the pauses that fill teleoperated demonstrations and then get stuck. The policy executes only the first part of the sequence and then replans from a fresh observation, which is <Term id="embodied-receding-horizon">receding-horizon control</Term>. In the paper, an execution horizon of 8 steps worked best for most tasks, and 10 DDIM inference steps give a latency of about 0.1 s on an NVIDIA 3080.
      </p>
      <h4>Action chunking</h4>
      <p>
        <Term id="embodied-action-chunking">Action chunking</Term> is the same idea in a different head. ALOHA with ACT (Zhao et al., 2023) predicts a chunk of <M>{String.raw`k`}</M> future actions from one observation, and a new chunk at every step. At any time several chunks overlap, so the robot executes a weighted average of their predictions for the current step, with weights <M>{String.raw`w_i = e^{-m i}`}</M>, where <M>{String.raw`i`}</M> indexes chunks from oldest and <M>{String.raw`m`}</M> sets how fast new observations take over. This is temporal ensembling. ACT's head is a CVAE: an encoder reads the demonstration chunk during training and produces a latent <M>{String.raw`z`}</M>, and at test time <M>{String.raw`z`}</M> is set to zero.
      </p>
      <ChunkingFig />
      <p>
        <b>Result.</b> Chunking cuts compounding error by about a factor <M>{String.raw`k`}</M> under a simple assumption. <b>Intuition.</b> A chunk of <M>{String.raw`k`}</M> actions is one decision, so the number of decisions drops from <M>{String.raw`T`}</M> to <M>{String.raw`T/k`}</M>, and by the BC bound the cost is about <M>{String.raw`(T/k)^2\,\epsilon_k`}</M>. If a decision about <M>{String.raw`k`}</M> steps is wrong about <M>{String.raw`k`}</M> times as often as a single-step decision (<M>{String.raw`\epsilon_k \approx k\epsilon`}</M>), that is <M>{String.raw`T^2\epsilon/k`}</M>. The ACT paper puts it as reducing the effective horizon of the task by a factor <M>{String.raw`k`}</M>. The assumption is that errors inside a chunk are not worse than a <M>{String.raw`k`}</M>-fold multiple of single-step errors. Long chunks also react slowly: during a chunk the robot is partly flying blind.
      </p>
      <InTheWild title="ALOHA with ACT: fine bimanual tasks from about 50 demonstrations">
        <p>
          ALOHA is a low-cost bimanual teleoperation system (under 20,000 dollars with off-the-shelf arms and 3D-printed parts). Zhao, Kumar, Levine and Finn (RSS 2023) trained ACT on 50 demonstrations per real task (100 for one task) recorded at 50 Hz. They report 80 to 90 percent success on difficult tasks such as slotting a battery and opening a translucent condiment cup, from about 10 minutes of demonstrations, and show with ablations that chunking and temporal ensembling are what make the difference. The hardest task, threading a Velcro tie, reached only 20 percent in the final stage, so read the per-task table, not only the abstract.
        </p>
      </InTheWild>
      <GoesWrong
        title="A chunk that is too long ignores what happens next"
        symptom="You move the pack while the arm is reaching, and the arm carries on to the old location for a second before it corrects."
        cause="The policy executes a long open-loop chunk. Inside the chunk no new image is read, so a change in the scene cannot affect the action until the next replan."
        fix="Shorten the execution horizon (predict 16, execute 8, as in Diffusion Policy), or run a chunk every step and blend with temporal ensembling. Choose the length by looking at how fast the scene can change during a chunk, not by the training loss."
      />
      <ReadingPaper
        paper="Diffusion Policy: Visuomotor Policy Learning via Action Diffusion (Chi et al., RSS 2023; IJRR 2024)"
        href="https://arxiv.org/abs/2303.04137"
        read={[
          <>Section 1 (Introduction) and Fig. 1: three ways to represent a policy (explicit, implicit, diffusion).</>,
          <>Section 2.3 and Fig. 2: how DDPM is adapted to actions: conditioning on observations, predicting a sequence, receding horizon.</>,
          <>Section 4.1 to 4.3 and Fig. 3: why it handles two modes, and why action sequences help. This is the core of the lesson.</>,
          <>Section 5.3 (key findings) and Section 9 (limitations): the claims in short form, and the honest costs.</>,
        ]}
        skip={[
          <>Section 2.1 and 2.2 on DDPM: you saw this in 10A. Only the notation differs.</>,
          <>Section 3.1 on CNN and transformer backbones, and Section 3.3 on noise schedules: tuning detail.</>,
          <>Sections 6 and 7, and the appendices on rotation representation and hyperparameters, until you reproduce a result.</>,
        ]}
        notation={[
          [<M key="a">{String.raw`O_t`}</M>, <M key="b">{String.raw`o_t`}</M>, 'Observation: images from the last T_o frames plus proprioception.'],
          [<M key="c">{String.raw`A_t`}</M>, <M key="d">{String.raw`a_{t:t+k}`}</M>, 'The action sequence predicted at time t, T_p steps long (the lesson calls its length k, as ACT does).'],
          [<M key="e">{String.raw`T_o, T_p, T_a`}</M>, 'observation, prediction, execution horizon', 'Frames read, steps predicted, steps executed before replanning. Typically T_a < T_p.'],
          [<M key="f">{String.raw`k, K`}</M>, 'denoising step n', 'In the paper, k counts denoising iterations. In ACT, k is the chunk size. Do not mix them.'],
          [<M key="g">{String.raw`A^K_t \to A^0_t`}</M>, <M key="h">{String.raw`t = 1 \to t = 0`}</M>, 'The paper also runs from noise at index K down to clean actions at 0, the same direction as our t = 1 to t = 0.'],
          [<M key="i">{String.raw`\epsilon_\theta`}</M>, <M key="j">{String.raw`\hat\epsilon`}</M>, 'The network predicts the noise, as in DDPM, rather than the velocity.'],
        ]}
        keyFigure={<>Fig. 3, Push-T multimodality: overlay several rollouts of each method. The baselines commit to one direction or vacillate, while Diffusion Policy picks one of the two pushing directions per rollout and then holds it. Then read Eq. 4, the denoising update, and notice it is one line: subtract a scaled noise prediction, add a little noise back.</>}
        claims={[
          ['Across 15 tasks from 4 benchmarks, it improves on prior methods by 46.9 percent on average.', 'Tables 1 and 2 (state and image policies on Robomimic, Push-T, multimodal block pushing and Franka Kitchen).'],
          ['It expresses multimodal action distributions and commits to one mode.', 'Fig. 3 and the multi-stage block-pushing and Kitchen results (Section 5.3 and Table 4).'],
          ['It works on a real robot: 95 percent on real Push-T, where LSTM-GMM scored 20 percent and IBC 0 percent.', 'Table 6, with 136 human demonstrations (Table 3).'],
          ['Training is stable where energy-based policies are not.', 'Fig. 6 compares IBC with diffusion-style training.'],
        ]}
      />
      <p>
        Both modes of the demonstrations are valid, and the policy can use that. A fall-detection example shows the same pattern: after an alert, an assistive robot approaching a person on the floor can pass a sofa on either side. A mean policy would drive into the sofa, and a sampled path would not.
      </p>

      <H3>Vision-language-action models</H3>
      <p>
        A policy trained on 50 demonstrations knows nothing about the world beyond them. A pretrained vision-language model (<Link to="/course/09-vision-language-models#wiring-an-encoder-to-an-llm">module 09</Link>) knows what a cereal box is, what "the one on the left" means, and how to read a label. A <Term id="embodied-vla">vision-language-action model</Term> (VLA) starts from such a backbone and teaches it to output actions. There are two ways to do the output.
      </p>
      <p>
        <b>Actions as tokens.</b> RT-2 (Google DeepMind, 2023) writes each action as a string of text tokens and co-fine-tunes the VLM on robot trajectories together with web data, so the model keeps its language skills while learning to act. It was built on PaLI-X (55B) and PaLM-E (12B). OpenVLA (2024) is an open 7B model: a Llama 2 backbone with a fused DINOv2 and SigLIP image encoder, fine-tuned from Prismatic-7B on about 970,000 robot episodes from the Open X-Embodiment dataset. It also predicts tokenized actions that are decoded to continuous commands. The cost is speed and resolution: every action dimension at every step is a token that the model must decode in sequence.
      </p>
      <p>
        <b>A continuous action head.</b> π0 (Physical Intelligence, arXiv October 2024, RSS 2025) keeps the PaliGemma VLM (3B) and adds a separate action expert of about 300M parameters that generates an action chunk of 50 steps with flow matching. It integrates 10 Euler steps, which the paper times at 27 ms of a 73 ms on-board inference on an RTX 4090. Compare tokens: a chunk of 50 steps for a 14-joint robot is 700 numbers, which as tokens would need 700 sequential decodes, against 10 network passes of the expert. That is why flow heads dominate when control rates must be high (π0 supports up to 50 Hz). Gemini Robotics-ER, a companion model, adds spatial skills such as pointing, detection and grasp prediction, the same pointing you met in <Link to="/course/09-vision-language-models#grounding-and-pointing">module 09</Link>, now used to say where to act. Later work follows both: π0.5 (April 2025) co-trains on heterogeneous data for open-world generalization, Gemini Robotics (March 2025) is built on Gemini 2.0, and GR00T N1 (NVIDIA, March 2025) pairs a vision-language module with a diffusion-transformer action module.
      </p>
      <Table>
        <thead><tr><th>Model</th><th>Who</th><th>Backbone</th><th>Action output</th><th>Open weights</th></tr></thead>
        <tbody>
          <tr><td>RT-2 (2023)</td><td>Google DeepMind</td><td>PaLI-X 55B or PaLM-E 12B</td><td>Text tokens</td><td>Closed (per the OpenVLA authors)</td></tr>
          <tr><td>OpenVLA (2024)</td><td>Kim et al.</td><td>Prismatic-7B: Llama 2 7B, DINOv2 and SigLIP</td><td>Text tokens, decoded to continuous</td><td>Yes (openvla-7b, Llama 2 licence)</td></tr>
          <tr><td>π0 (Oct 2024)</td><td>Physical Intelligence</td><td>PaliGemma 3B, plus a 300M action expert</td><td>Flow matching, chunk of 50</td><td>Yes (base checkpoint in openpi)</td></tr>
          <tr><td>π0.5 (Apr 2025)</td><td>Physical Intelligence</td><td>Based on π0</td><td>Low-level actions plus high-level semantic outputs</td><td>Yes (base checkpoint in openpi)</td></tr>
          <tr><td>Gemini Robotics (Mar 2025)</td><td>Google DeepMind</td><td>Gemini 2.0</td><td>Motor actions</td><td>Not stated in the paper</td></tr>
          <tr><td>GR00T N1 (Mar 2025)</td><td>NVIDIA</td><td>A vision-language module (System 2)</td><td>Diffusion transformer (System 1)</td><td>Described as an open model</td></tr>
        </tbody>
      </Table>
      <InTheWild title="π0 checkpoints you can fine-tune">
        <p>
          Physical Intelligence publishes base checkpoints of π0, π0-FAST and π0.5, pretrained on more than 10,000 hours of robot data, in its openpi repository, together with fine-tuned ones for specific platforms. The code is Apache 2.0. A small team can start from the base checkpoint and fine-tune it on a few hundred demonstrations of its own robot instead of training a VLA from scratch.
        </p>
      </InTheWild>
      <p>
        The action head uses the same path as core 10, with the actions <M>{String.raw`A`}</M> in place of the image: <M>{String.raw`A^\tau = (1-\tau)\,A + \tau\,\boldsymbol\epsilon`}</M>, target <M>{String.raw`\boldsymbol\epsilon - A`}</M>, noise at <M>{String.raw`\tau = 1`}</M>. The designers differ in direction, and the π0 paper writes <M>{String.raw`A^\tau = \tau A + (1-\tau)\boldsymbol\epsilon`}</M> with target <M>{String.raw`A - \boldsymbol\epsilon`}</M>: noise at <M>{String.raw`\tau = 0`}</M>, data at <M>{String.raw`\tau = 1`}</M>, and Euler steps that integrate upward.
      </p>
      <GoesWrong
        title="The flow direction was swapped when porting a head"
        symptom="You copy a flow-matching action head from a paper into your code. Training loss looks fine, but the sampled actions are noise or explode."
        cause="Your code samples from t = 1 down to 0 (noise at 1, as in core 10), but the head was trained with noise at tau = 0 and the target A minus epsilon. The sign of the velocity and the direction of integration both flip."
        fix="Write the path and target of the source on paper before you reuse any code. Unit-test the sampler: the velocity target must equal the difference of the two endpoints, and integrating it from the noise end must reach the data end."
      />
      <p>
        Two more design axes decide what you can build. The first is the chunk length against the control rate: a 50-step chunk at 50 Hz is one second of motion, and π0 replans every 0.5 to 0.8 s. The second is model size against latency: a billion-parameter model has an inference time, and that time sets how often it can replan. Recall the <Link to="/course/10e-1-closed-loop-and-behavior-cloning#what-changes-when-the-camera-acts">delay bound from 10E.1</Link>: a slow VLA does not need to be in the fast loop. It can set goals and chunks for a faster controller beneath it.
      </p>

      <H3>Video generation as policy</H3>
      <p>
        A different idea: instead of asking for an action, ask a video model what the scene should look like next. UniPi (Du et al., NeurIPS 2023) conditions a text-guided video generator on the current image and a goal in words, and generates the frames of a plan. Then it needs actions. An <Term id="embodied-inverse-dynamics">inverse dynamics model</Term> reads two consecutive frames and outputs the action that moves the scene from one to the other. This is an easier problem than the policy itself, since two nearby frames show the motion almost directly, and it is trained on the same demonstrations.
      </p>
      <VideoPolicyFig />
      <p>
        Why try this? The video model is pretrained on web-scale video, a far larger and denser signal than a few hundred demonstrations: every frame says something about how the world moves. Follow-ups reuse the idea in different ways. Video Prediction Policy (Hu et al., ICML 2025) feeds features of a video model into the policy. The unified video action model UVA (Li et al., RSS 2025) predicts video and actions together. DreamGen (NVIDIA, arXiv May 2025) uses video world models to make synthetic robot data. Cosmos Policy (NVIDIA and Stanford, arXiv January 2026) fine-tunes a pretrained video model, Cosmos-Predict2, so that the actions are latent frames inside its own diffusion process, and it also predicts future images and expected reward for planning.
      </p>
      <p>
        The trade-offs are the mirror of the VLA. You gain a strong prior about motion and appearance, and a plan you can look at. You pay in inference compute (a video model is far heavier than an action head), in physically implausible motion (the plan may show an object floating into the gripper), and in inverse-dynamics error: the action you recover can be a little off, and the <Link to="/course/10e-1-closed-loop-and-behavior-cloning#behavior-cloning-from-pixels">compounding argument from 10E.1</Link> applies again. See <Link to="/course/10c-sequence-generation#compounding-errors-and-stability">10C</Link> for the error growth of long rollouts, and <Link to="/course/10-generative-world-models#predictive-world-models">core 10, predictive world models</Link> for the broader idea.
      </p>

      <H3>In practice: evaluating and choosing a policy</H3>
      <p>
        You trained two policies for the restocking robot and ran 20 trials each. Policy A placed the pack 14 times and policy B 17 times. B looks better, 85 against 70 percent. Can you say so?
      </p>
      <Note kind="key" label="Quick refresher: a rate measured from n trials">
        <p>
          Each trial is a coin flip with an unknown success probability <M>{String.raw`p`}</M>. The observed rate <M>{String.raw`\hat p = k/n`}</M> wobbles from one batch to the next with standard deviation <M>{String.raw`\sqrt{p(1-p)/n}`}</M>. For <M>{String.raw`p = 0.7`}</M> and <M>{String.raw`n = 20`}</M> that is 0.10, ten percentage points, so two standard deviations is about 20 points either way. The plain plus-or-minus form fails near 0 or 100 percent, where it can leave the range. The <Term id="embodied-wilson-interval">Wilson interval</Term> fixes that and is the default to report.
        </p>
      </Note>
      <Math label="(3)">{String.raw`\frac{\hat p + \frac{z^2}{2n} \;\pm\; z\sqrt{\frac{\hat p(1-\hat p)}{n} + \frac{z^2}{4n^2}}}{1 + z^2/n}, \qquad z = 1.96 \text{ for } 95\%`}</Math>
      <p>
        <b>Result.</b> 14 of 20 gives a Wilson interval of 48 to 85 percent, and 17 of 20 gives 64 to 95 percent. <b>Intuition.</b> The intervals overlap by more than half their width, so these 20 trials do not separate the policies. In a simulation with true rates 70 and 85 percent, 20 trials each, the worse policy scores at least as high as the better one in 17 percent of batches. To make a call at 5 percent significance with 80 percent power you need about 121 trials per policy. If the real gap is 5 points (70 versus 75 percent), you need about 1,250.
      </p>
      <TrialsVsConfidence />
      <p>
        <b>Test setup.</b> Compare policies on matched initial conditions: the same shelf layouts and pack positions for A and B, in the same order, so that a hard layout does not fall on one policy. Sim is cheap and repeatable, but its ranking may not transfer to the real arm, because contact, lighting and camera noise differ. Real trials cost a reset each, which limits their number. Plan trials like you plan data: decide the number before you look. And log more than success: failure category (missed grasp, dropped pack, collision), human interventions, time to completion, and robustness to lighting changes, distractor objects and a shifted camera. A policy with 85 percent success that fails every time the light changes is a worse product than one with 80 that does not.
      </p>
      <Table>
        <thead><tr><th>Policy head</th><th>Data it needs</th><th>Language input</th><th>Latency</th><th>Start here when</th></tr></thead>
        <tbody>
          <tr><td>Regression (MSE)</td><td>Tens of demos, single-mode behavior</td><td>No</td><td>Lowest</td><td>The task has one way to be done, as a quick baseline.</td></tr>
          <tr><td>Diffusion or flow policy</td><td>50 to a few hundred demos</td><td>Optional, as an extra condition</td><td>Several passes per chunk</td><td>Demonstrations differ in how they do the task. Default start.</td></tr>
          <tr><td>ACT (CVAE chunks)</td><td>About 50 demos per task</td><td>No</td><td>One pass per chunk</td><td>Fine bimanual work, and a simple, stable pipeline.</td></tr>
          <tr><td>VLA</td><td>Fine-tune on hundreds of demos of your robot</td><td>Yes</td><td>Highest, a billion-parameter model</td><td>Instructions vary, scenes are new, or you want web knowledge.</td></tr>
          <tr><td>Video policy</td><td>Demos plus a pretrained video model</td><td>Yes, through the goal text</td><td>Highest, video generation</td><td>Few demos, and you have compute and a way to check plans.</td></tr>
        </tbody>
      </Table>
      <p>
        The defaults, in short. Start with a diffusion or flow action head with chunking, on an encoder you compare against a from-scratch ResNet-18. Add a VLA when the instruction changes between runs or the scene is open-world, and put it above a fast controller, not in it. Keep a delay budget: if the sum of camera, inference and actuation exceeds a few frames, lower the gain before anything else. Report success with an interval, and do not pick a winner from 20 trials.
      </p>

      <FurtherReading
        items={[
          { title: 'Chi et al., Diffusion Policy (arXiv 2303.04137)', href: 'https://arxiv.org/abs/2303.04137', why: 'The clearest case for sampling actions instead of regressing them, with the ablations that matter.' },
          { title: 'Zhao et al., Learning Fine-Grained Bimanual Manipulation with Low-Cost Hardware (arXiv 2304.13705)', href: 'https://arxiv.org/abs/2304.13705', why: 'Short and practical: action chunking, the hardware and the data needed.' },
          { title: 'Black et al., π0: A Vision-Language-Action Flow Model for General Robot Control (arXiv 2410.24164)', href: 'https://arxiv.org/abs/2410.24164', why: 'A VLA with a flow-matching action expert, read with this lesson in hand.' },
        ]}
      />
      <Checks>
        <Check q="Demonstrators walk the arm around a box on the left or on the right, half each. What does an MSE head output, and what do a flow policy with 1 and with 16 Euler steps do? Why does the step count matter?">
          <p>
            The MSE head outputs the mean of the two paths, which is straight ahead, into the box. A flow policy with one Euler step also lands on the mean: one step along an exact velocity field jumps to <M>{String.raw`\mathbb E[x_0]`}</M>, so all samples fall inside the obstacle. With 16 steps the field has room to bend toward one side or the other, so each sample commits to a detour, and in the exact toy only about one in a thousand lands in the obstacle. The steps are what turn the field from "toward the average" into "toward the nearest mode". The price is more network passes per chunk.
          </p>
        </Check>
        <Check q="A task has 100 steps and 1 percent error per step. A policy predicts chunks of k = 10 actions and executes all of them, at 50 Hz. Use the lesson's argument to estimate the worst-case cost against one-step prediction, and say what you give up.">
          <p>
            One-step prediction: <M>{String.raw`T^2\epsilon = 100^2 \times 0.01 = 100`}</M>. With chunks, the decisions drop to <M>{String.raw`T/k = 10`}</M> and, assuming a chunk is wrong about <M>{String.raw`k`}</M> times as often as a step, <M>{String.raw`\epsilon_k \approx 0.1`}</M>, so the bound is <M>{String.raw`(T/k)^2 \epsilon_k = 100 \times 0.1 = 10`}</M>, which is <M>{String.raw`T^2\epsilon/k`}</M>, ten times smaller. What you give up is reaction time: 10 steps at 50 Hz is 0.2 s with no new image, so a pack that moves during the chunk is ignored until the next replan. A shorter execution horizon, or a new chunk every step blended by temporal ensembling, trades some of the gain for responsiveness.
          </p>
        </Check>
        <Check q="Policy A succeeds 14 of 20 trials and policy B 17 of 20. Can you claim B is better? Estimate how many trials you would need and what you would change in the test setup.">
          <p>
            No. The Wilson 95 percent intervals are 48 to 85 percent and 64 to 95 percent, and they overlap by most of their width. A fair test at 70 versus 85 percent, with 80 percent power at the 5 percent level, needs about 121 trials per policy, and a 5-point gap needs about 1,250. Change the setup: run both policies on the same initial conditions (the same layouts, the same pack positions, in the same order), fix the number of trials before looking at results, and log failure categories and interventions so that you learn why one fails, not only how often.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
