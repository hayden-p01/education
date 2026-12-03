import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Term } from '../../../components'
import { CompoundingError } from '../widgets/a10e/CompoundingError'
import { DelayedServo } from '../widgets/a10e/DelayedServo'
import { ClosedLoopFig } from '../widgets/a10e/Figs'
import '../styles/a10e.css'

export default function A10e_1ClosedLoopAndBehaviorCloning() {
  return (
    <div className="a10e">
      <Refresher>
        <p>
          You need two things from earlier. A network trained with a squared error predicts the average of the answers it saw (<Link to="/course/10a-diffusion-and-flow-matching#the-generative-zoo">10A, the generative zoo</Link>), which this lesson turns into a problem for actions. And a vision model turns an image into features, in a pretrained form you can reuse (<Link to="/course/09-vision-language-models#wiring-an-encoder-to-an-llm">09, wiring an encoder to an LLM</Link>). The flow-matching and VLM details wait for <Link to="/course/10e-2-generative-policies">10E.2</Link>.
        </p>
      </Refresher>
      <p>
        So far in this course a model looked at pixels and answered. Now the answer is an action, and the action changes the next image. Picture a robot restocking a shelf: it sees a gap, reaches around a tall box of cereal, grasps a pack and slides it into place. Or a fall-detection camera, as in the <Link to="/deep/fall/01-problem-and-metrics">fall-detection case study</Link>, that sends an assistive robot across the room. This lesson asks what changes when vision drives actions, and why simply copying a demonstrator goes wrong. The <Link to="/course/10e-2-generative-policies">next lesson</Link> asks which policy head fixes it.
      </p>

      <H3>What changes when the camera acts</H3>
      <p>
        A detector is judged on a fixed set of images. Its mistakes do not change the next image. A <Term id="embodied-closed-loop">closed-loop policy</Term> breaks that assumption. If the gripper arrives a little late, the next frame shows the gripper in a place no training image showed. The policy then chooses an action for an input it has rarely seen, which makes the next mistake more likely. So accuracy or mAP of the perception module on a test set does not predict task success. The only honest test is to run the loop.
      </p>
      <ClosedLoopFig />
      <p>
        There is a second change. One image is not the state of the world. A single frame of the shelf does not show whether the arm is moving, whether the gripper holds the pack, or what is behind the box. A policy therefore reads more than the picture. It takes a short stack of recent frames or a memory, and it takes <Term id="embodied-proprioception">proprioception</Term>, the robot's own joint angles and gripper opening. Think of driving at night with a flickering windscreen: you cope by remembering the last few frames and by feeling the steering wheel.
      </p>
      <h4>Delay limits how hard you can push</h4>
      <p>
        The third change is time. A camera frame is old by the time an action is applied: exposure, transfer, model inference and the controller each add delay. Count the total as <M>{String.raw`d`}</M> frames. A delayed loop overshoots, and past a limit it oscillates and grows. The simplest case shows the limit exactly. Move a camera head toward a target with a proportional rule: at each frame, step by a fraction <M>{String.raw`\kappa`}</M> (the gain) of the error you see. If the image is <M>{String.raw`d`}</M> frames old, the error you see is the one from <M>{String.raw`d`}</M> frames ago. Writing <M>{String.raw`e_t`}</M> for the true error:
      </p>
      <Math label="(1)">{String.raw`e_{t+1} = e_t - \kappa\, e_{t-d}`}</Math>
      <p>
        <b>Result.</b> The loop is stable, meaning the error shrinks to zero, exactly when
      </p>
      <Math label="(2)">{String.raw`\kappa < 2\sin\!\Big(\frac{\pi}{2(2d+1)}\Big)`}</Math>
      <p>
        <b>Intuition.</b> With no delay (<M>{String.raw`d=0`}</M>) the bound is 2: a gain of 1 closes the error in one frame and a gain above 2 overshoots by more than it started. With <M>{String.raw`d=1`}</M> the bound halves to 1. For <M>{String.raw`d=3`}</M> it is <M>{String.raw`2\sin(\pi/14) = 0.445`}</M> per frame. At the limit the error oscillates forever with a period of <M>{String.raw`4d+2`}</M> frames, so a 3-frame delay gives a 14-frame wobble. Every frame of delay costs you gain, so a slow perception stack forces slow, gentle control. Frame rate does not rescue you. At 30 fps, 3 frames is 100 ms and the largest gain is <M>{String.raw`0.445 \times 30 = 13.4`}</M> per second. At twice the frame rate the same 100 ms is 6 frames, the bound is 0.241 per frame, and in per-second units it is <M>{String.raw`0.241 \times 60 = 14.5`}</M>. Only the delay in seconds matters; as it grows, the limit approaches <M>{String.raw`\pi/2`}</M> divided by the delay.
      </p>
      <DelayedServo />
      <p>
        Try it: at delay 3, push the gain from 0.30 to 0.50 and watch the curve switch from a settling overshoot to a growing wobble that matches the bound on the gauge. Then set the delay to 0 and see how much more gain you can afford.
      </p>
      <Code lang="python" file="a10e_delay.py">{String.raw`
# Delayed proportional control: x[t+1] = x[t] + kappa * (r - x[t-d]), step target r = 1.
import numpy as np

def run(kappa, d, T=400):
    x = np.zeros(T + 1)                      # x[t] = position, shape (T+1,)
    for t in range(T):
        seen = x[t - d] if t - d >= 0 else 0.0   # the camera shows the position d frames ago
        x[t + 1] = x[t] + kappa * (1.0 - seen)
    return x

def bound(d):
    return 2 * np.sin(np.pi / (2 * (2 * d + 1)))

for d in (0, 1, 3, 6):
    kb = bound(d)
    ends = [abs(run(f * kb, d)[-1] - 1.0) for f in (0.9, 1.1)]
    print(f"d={d}  kappa_max={kb:.3f}  error after 400 frames: 0.9x -> {ends[0]:.2e}, 1.1x -> {ends[1]:.2e}")

# prints:
# d=0  kappa_max=2.000  error after 400 frames: 0.9x -> 2.22e-16, 1.1x -> 4.70e+31
# d=1  kappa_max=1.000  error after 400 frames: 0.9x -> 8.30e-11, 1.1x -> 2.18e+08
# d=3  kappa_max=0.445  error after 400 frames: 0.9x -> 1.36e-05, 1.1x -> 2.58e+03
# d=6  kappa_max=0.241  error after 400 frames: 0.9x -> 1.03e-02, 1.1x -> 5.83e+01
`}</Code>
      <p>
        Ten percent below the bound the error dies away. Ten percent above it, the error is huge after 400 frames, and the larger the delay, the slower the blow-up grows. The same arithmetic is why a robot that works in a zero-latency simulator can shake on the real arm.
      </p>
      <GoesWrong
        title="The gains were tuned without the camera delay"
        symptom="In simulation the arm reaches the product smoothly. On the real robot it overshoots the grasp point and rocks back and forth, more when you raise the speed."
        cause="Simulation returns the image from the current step. The real stack has camera exposure, USB transfer and model inference, so the policy acts on a picture that is 100 ms or more old. The gain that was fine at d = 0 is above the bound at d = 3."
        fix={<>Measure the end-to-end latency from exposure to motor command, express it in control frames, and add it to the simulator. Lower the gain or the speed until it is under the bound, or let a fast low-level controller track the policy's targets, so the slow vision loop only sets goals.</>}
      />

      <H3>Behavior cloning from pixels</H3>
      <Note kind="key" label="Quick refresher: maximum likelihood and the Gaussian policy">
        <p>
          Likelihood is the probability a model gives to the data it was shown. Training by maximum likelihood means choosing parameters that make the expert's actions as probable as possible. If the policy is a Gaussian <M>{String.raw`\mathcal N(\mu_\theta(o), \sigma^2)`}</M> with a fixed <M>{String.raw`\sigma`}</M>, the log-likelihood of an action <M>{String.raw`a`}</M> is <M>{String.raw`-(a-\mu_\theta(o))^2 / (2\sigma^2)`}</M> plus a constant. Maximizing it is the same as minimizing the squared error. Tiny example: two demonstrations at the same state with actions 0.2 and 0.6. The best fixed-variance Gaussian has mean 0.4, the average. Remember this: a squared-error head always predicts the average of what it saw.
        </p>
      </Note>
      <p>
        <Term id="embodied-behavior-cloning">Behavior cloning</Term> (BC) is the simplest way to build a policy: record a human doing the task, then train a network to predict each action from the observation. For the restocking robot, a person teleoperates the arm to fill 50 gaps. Each timestep gives a pair of camera images plus joint angles, and the action taken. The network is a vision encoder followed by an MLP or a transformer, trained with the loss above. Nothing here uses rewards. Two practical details matter more than they look. Random-crop augmentation of the images (a few pixels of shift) is close to mandatory, because with 50 demonstrations the network would otherwise memorize exact pixel positions. And the demonstrations need consistent quality, since the model will copy hesitations too.
      </p>
      <p>
        BC looks like ordinary supervised learning, but the test distribution is not the training distribution. This is <Term id="embodied-covariate-shift">covariate shift</Term>. The training states come from the expert. At test time they come from the learner, who starts to drift after the first small error. The reasoning is an old one (Ross and Bagnell, 2010; Ross, Gordon and Bagnell, 2011), and you can reproduce its main result in a few lines.
      </p>
      <h4>Derivation: why the cost grows with the square of the horizon</h4>
      <p>
        Take a task of <M>{String.raw`T`}</M> steps. Count cost 1 for every step spent off the expert's track and 0 otherwise. Let <M>{String.raw`\epsilon`}</M> be the probability that the learner's action differs from the expert's at a state the expert would visit.
      </p>
      <Math>{String.raw`\begin{aligned}
P(\text{no mistake in steps } 1..t) &\ge 1 - t\,\epsilon && \text{(union bound over } t \text{ steps)}\\
\mathbb E[\text{cost at step } t] &\le P(\text{a mistake has happened by } t) \le t\,\epsilon && \text{(assume a mistake is never recovered)}\\
\mathbb E[\text{total cost}] &\le \sum_{t=1}^{T} t\,\epsilon = \frac{T(T+1)}{2}\,\epsilon \le T^2 \epsilon
\end{aligned}`}</Math>
      <p>
        The first line says the learner is still on the expert's path at step <M>{String.raw`t`}</M> with probability at least <M>{String.raw`1-t\epsilon`}</M>. The second line charges 1 for every step after the first mistake. The third line sums it. Each early mistake is paid for at every later step, so the cost grows with the horizon squared, not linearly.
      </p>
      <p>
        <b>Result.</b> <M>{String.raw`J(\pi_\theta) \le J(\pi^*) + T^2\epsilon`}</M> for BC. <Term id="embodied-dagger">DAgger</Term> removes the mismatch: it runs the learner, asks the expert to label the states the learner reached, adds them to the dataset and retrains. If the expert can recover from mistakes at a bounded cost <M>{String.raw`u`}</M> per step, the bound becomes <M>{String.raw`J(\pi_\theta) \le J(\pi^*) + u\,T\epsilon`}</M>, linear in <M>{String.raw`T`}</M>. <b>Intuition.</b> BC is trained where the expert goes and tested where the learner goes. DAgger trains where the learner goes, so the error rate <M>{String.raw`\epsilon`}</M> it measures is the one it will see. The conditions matter: the bounds are worst cases, and the DAgger one needs an expert who can be queried on any state, which is expensive for a human teleoperator.
      </p>
      <p>
        When is the BC bound vacuous? Cost cannot exceed <M>{String.raw`T`}</M>, and <M>{String.raw`T^2\epsilon \ge T`}</M> once <M>{String.raw`\epsilon \ge 1/T`}</M>. With a 1 percent error per step over 100 steps the bound is 100 out of a possible 100: it says nothing. The toy model below does not use the worst case. It follows a two-state chain, on track or off track, and gives the exact expected cost.
      </p>
      <CompoundingError />
      <p>
        With error 0.01 and horizon 100, plain BC loses about 37 steps in expectation, a long way under 100 but a long way over the 1 step that DAgger's bound promises. Each round of DAgger in this toy teaches the policy to recover from a larger share of off-track states. The toy is deliberately crude. In real DAgger the gain comes from labeling the learner's own states, and what a round buys depends on your task. Run the Monte Carlo check below to see that the exact formula matches simulation.
      </p>
      <Code lang="python" file="a10e_bc.py">{String.raw`
# Compounding error of behavior cloning: exact expected cost versus Monte Carlo and the T^2*eps bound.
import numpy as np

def expected_cost(T, eps, persist):
    # On -> off with prob eps. Off stays off with prob persist (1.0 = plain BC, never recovers).
    p_off, total = 0.0, 0.0
    for _ in range(T):
        p_off = p_off * persist + (1 - p_off) * eps
        total += p_off
    return total

def monte_carlo(T, eps, persist, n=20000, seed=0):
    rng = np.random.default_rng(seed)
    off = np.zeros(n, bool); cost = np.zeros(n)          # shapes (n,)
    for _ in range(T):
        u = rng.random(n)
        off = np.where(off, u < persist, u < eps)
        cost += off
    return cost.mean()

T, eps = 100, 0.01
print("bounds: T^2*eps =", T * T * eps, " T*eps =", T * eps)
for name, persist in (("BC (never recovers)", 1.0), ("DAgger n=1", 0.5), ("DAgger n=4", 0.2)):
    print(f"{name:20s} exact {expected_cost(T, eps, persist):6.2f}  MC {monte_carlo(T, eps, persist):6.2f}")

# prints:
# bounds: T^2*eps = 100.0  T*eps = 1.0
# BC (never recovers)  exact  37.24  MC  37.11
# DAgger n=1           exact   1.94  MC   1.94
# DAgger n=4           exact   1.23  MC   1.23
`}</Code>
      <ReadingPaper
        paper="A Reduction of Imitation Learning and Structured Prediction to No-Regret Online Learning (Ross, Gordon and Bagnell, AISTATS 2011)"
        href="https://arxiv.org/abs/1011.0686"
        read={[
          <>Section 1 (Introduction): why predictions that feed the next input break the usual i.i.d. assumption.</>,
          <>Section 2.1 (supervised approach to imitation) and Theorem 2.1: the <M>{String.raw`T^2\epsilon`}</M> bound you derived above, and the remark that it is tight.</>,
          <>Section 3 (Dataset Aggregation), Algorithm 3.1 and Theorem 3.2: the loop of rolling out, relabeling with the expert and retraining on everything, and the <M>{String.raw`uT\epsilon`}</M> bound. This is the core of the lesson.</>,
          <>Section 5.1 (Super Tux Kart) and its figure: the experiment that shows the difference in a few lines of plot.</>,
        ]}
        skip={[
          <>Sections 2.2 and 2.3 (forward training and SMILe): earlier ways to attack the same problem. Skim one paragraph to see why they were impractical.</>,
          <>Section 4 (theoretical analysis, online learning and no-regret guarantees) and Theorems 3.3 and 3.4 on finite samples: proofs and sample counts that you can take on trust at first.</>,
          <>Section 5.3 (handwriting recognition): the same idea applied to structured prediction rather than control.</>,
        ]}
        notation={[
          [<M key="a">{String.raw`\pi^*`}</M>, <M key="b">{String.raw`\pi^*`}</M>, 'The expert policy, the demonstrator.'],
          [<M key="c">{String.raw`\hat\pi_i`}</M>, <M key="d">{String.raw`\pi_\theta`}</M>, 'The learned policy at DAgger iteration i. The lesson drops the index.'],
          [<M key="e">{String.raw`\epsilon`}</M>, <M key="f">{String.raw`\epsilon`}</M>, 'Expected per-step loss. Under the expert states in Theorem 2.1, under the learner states in Theorem 3.2: that difference is the whole story.'],
          [<M key="g">{String.raw`u`}</M>, <M key="h">{String.raw`u`}</M>, 'Bound on the extra cost of a single mistake, when the expert can recover.'],
          [<M key="i">{String.raw`\beta_i`}</M>, 'mixing weight', 'In round i the rollout uses the expert with probability beta_i. The paper notes that a spike only in round 1 often works well, which is why the lesson describes DAgger without it.'],
          [<M key="j">{String.raw`\mathcal D`}</M>, 'the dataset', 'All expert-labeled states from all rounds so far. Aggregation, not replacement, gives the method its name.'],
        ]}
        keyFigure={<>The Super Tux Kart figure in Section 5.1: falls per lap against training iterations. The supervised baseline does not improve as data is added, while DAgger drives the falls to zero within about 15 rounds. Then reread Algorithm 3.1 and see that the only change from behavior cloning is where the states in the dataset come from.</>}
        claims={[
          ['Behavior cloning can cost up to T squared times epsilon, and this is tight.', 'Theorem 2.1 and its discussion in Section 2.1.'],
          ['With the expert queried on the learner\'s own states, the cost grows linearly in T.', 'Theorem 3.2 (infinite samples) and Theorem 3.4 (finite samples).'],
          ['The learner reaches a good policy within a modest number of rounds on a driving game.', 'Super Tux Kart in Section 5.1: nearly fall-free after 5 rounds and never falling off the track after 15.'],
          ['It also helps outside control.', 'Super Mario Bros. (Section 5.2) and handwriting recognition (Section 5.3), where DAgger scores 85.5 percent against 83.6 percent for the supervised baseline.'],
        ]}
      />
      <h4>Visual front ends</h4>
      <p>
        The encoder that turns pixels into features is a design choice. Common starts are encoders pretrained on human video for control, such as R3M (2022) and VC-1 (2023), and general features such as <Link to="/course/04b-representation-learning#self-distillation-and-the-dino-family">DINO</Link>. The evidence does not crown one. The VC-1 authors (Majumdar et al.) built CortexBench, 17 embodied tasks, and report that no pretrained representation was best across all of them. In Diffusion Policy (<Link to="/course/10e-2-generative-policies#multimodal-actions-diffusion-policy-and-action-chunking">10E.2</Link>), the encoder trained end-to-end from scratch reached 95 percent on a real Push-T task, against 80 percent with R3M and 15 percent with an ImageNet-pretrained encoder. The practical rule: try a trained-from-scratch ResNet-18 and one or two pretrained encoders on your own task before you trust a robotics-specific one.
      </p>
      <p>
        One layer is worth knowing by name. Global average pooling throws away where a feature fired, but a controller needs positions. <Term id="embodied-spatial-softmax">Spatial softmax</Term> keeps them: for each channel it takes a softmax over pixel positions, then returns the expected coordinates of that channel's activation. If a 1D row has coordinates 0, 1, 2, 3 and activations 0, 0, 2, 0, the weights are <M>{String.raw`e^{a_i}/\sum_j e^{a_j} = (1, 1, 7.39, 1)/10.39 = (0.10, 0.10, 0.71, 0.10)`}</M>, and the expected position is <M>{String.raw`0.10\cdot1 + 0.71\cdot2 + 0.10\cdot3 = 1.81`}</M>. With 32 channels you get 32 soft keypoints, a compact, spatial input for the action head. Diffusion Policy swaps average pooling for exactly this.
      </p>
      <InTheWild title="NVIDIA DAVE-2: steering from camera pixels, and the fix for drift">
        <p>
          Bojarski et al. (NVIDIA, 2016, arXiv 1604.07316) trained a small convolutional network to map one front-facing camera image to a steering command, using only the human driver's steering angle as the label. The network has 9 layers (a normalization layer, 5 convolutional and 3 fully connected), about 250 thousand parameters, and the paper reports roughly 72 hours of driving data collected by March 2016. This is pure behavior cloning, so the authors met the drift problem of this lesson directly: with only centered driving, the car slowly wandered off the road. Their fix was cheap. The left and right cameras give two off-center views, and a viewpoint transformation simulates other shifts and rotations, each paired with a corrected steering label that brings the car back to the lane within two seconds. They measure autonomy in simulation by charging 6 seconds per intervention. On the road, the car was autonomous about 98 percent of the time on a drive from Holmdel to Atlantic Highlands (excluding lane changes and turns between roads), and it drove 10 miles of the Garden State Parkway with no interventions. Read this as a 2016 research report on specific roads, not a safety case. It shows that adding synthetic recovery examples is a cheap partial substitute for DAgger when you cannot query an expert on every state.
        </p>
      </InTheWild>
      <Note kind="key" label="In practice">
        <ul>
          <li>Judge a vision-for-control system by running the loop and counting task successes, not by perception accuracy on a test set.</li>
          <li>Measure latency from exposure to motor command, convert it to control frames, and keep the gain under the delay bound. Put a slow model above a fast controller, not inside it.</li>
          <li>Feed the policy a few recent frames and proprioception, not one image, and use random-crop augmentation when demonstrations are few.</li>
          <li>Expect plain behavior cloning to drift. If you can query an expert on the states the policy reaches, add DAgger rounds. If not, collect recovery data on purpose or augment with shifted views and corrected labels, as DAVE-2 did.</li>
          <li>Compare a ResNet-18 trained from scratch against one or two pretrained encoders on your own task before trusting a robotics-specific one.</li>
          <li>A squared-error head predicts the average of the demonstrations. If your demonstrators disagree on how to do the task, go to <Link to="/course/10e-2-generative-policies">10E.2</Link>.</li>
        </ul>
      </Note>

      <FurtherReading
        items={[
          { title: 'Ross, Gordon and Bagnell, A Reduction of Imitation Learning and Structured Prediction to No-Regret Online Learning (arXiv 1011.0686)', href: 'https://arxiv.org/abs/1011.0686', why: 'The source of the compounding-error bound and of DAgger, with a clear driving-game experiment.' },
          { title: 'Bojarski et al., End to End Learning for Self-Driving Cars (arXiv 1604.07316)', href: 'https://arxiv.org/abs/1604.07316', why: 'A short, readable account of behavior cloning from pixels on a real car, including the drift fix.' },
        ]}
      />
      <Checks>
        <Check q={<>A controller sees images 3 frames old (<M>{String.raw`d = 3`}</M>). What is the largest stable gain <M>{String.raw`\kappa`}</M>, and how does it change at twice the frame rate with the same delay in seconds?</>}>
          <p>
            <M>{String.raw`\kappa < 2\sin(\pi/14) = 0.445`}</M> per frame. At 30 fps that is 13.4 per second. At 60 fps the same delay is <M>{String.raw`d = 6`}</M> frames, so <M>{String.raw`\kappa < 2\sin(\pi/26) = 0.241`}</M> per frame, which is 14.5 per second. The per-frame gain falls by almost half but the per-second gain barely moves. The delay in seconds sets the limit, so a faster camera alone does not allow a harder controller.
          </p>
        </Check>
        <Check q="A BC policy has 1 percent error per step on expert states over a horizon of 100. Bound its cost with and without DAgger, and say when the bound is vacuous.">
          <p>
            BC: <M>{String.raw`T^2\epsilon = 100^2 \times 0.01 = 100`}</M>. With DAgger, taking the recovery cost as 1: <M>{String.raw`T\epsilon = 1`}</M>. The BC bound is vacuous because the cost can never exceed <M>{String.raw`T = 100`}</M>, and a bound is vacuous when <M>{String.raw`T^2\epsilon \ge T`}</M>, that is <M>{String.raw`\epsilon \ge 1/T`}</M>. The toy chain gives a typical BC cost of about 37, but the worst-case bound cannot tell you that. The DAgger bound says something only if you can query the expert on the states the learner reaches.
          </p>
        </Check>
        <Check q="A behavior-cloning policy has 2 percent error on held-out demonstration frames, yet it fails most real rollouts of 30 steps. Explain the gap, and name two ways to close it with what each one costs.">
          <p>
            Held-out frames come from the expert's trajectories, so the 2 percent is measured where the expert goes. A rollout visits the learner's own states, and after the first small error those are states no demonstration showed (covariate shift). The worst-case bound is <M>{String.raw`T^2\epsilon = 900 \times 0.02 = 18`}</M> steps out of 30, which is not vacuous but is a weak promise. Fix one: DAgger rounds, where the expert labels the states the learner reached. It matches the test distribution, but it needs an expert you can query on any state, and a human teleoperator finds that tedious. Fix two: add recovery data, either by recording the demonstrator correcting deliberate mistakes or by shifted and rotated views with corrected labels, as in DAVE-2. It is cheap, but it covers only the perturbations you thought to simulate.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
