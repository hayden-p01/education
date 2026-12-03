import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term } from '../../../components'
import { CollapseSandbox } from '../widgets/a04b/CollapseSandbox'
import { GalleryFig, WhereLossLivesFig } from '../widgets/a04b/figures'
import { InfoNceExplorer } from '../widgets/a04b/InfoNceExplorer'
import '../styles/a04b.css'

export default function A04bRepresentationLearning() {
  return (
    <div className="a04b">
      <Refresher>
        <p>
          From <Link to="/course/04-2-transformers-and-pretraining#self-supervised-pretraining">lesson 04.2</Link> you know that a backbone turns an image into an embedding, and that MAE and DINO train one without labels. CLIP's{' '}
          <Link to="/course/04-2-transformers-and-pretraining#clip-and-image-text-embeddings">contrastive loss</Link> is the same family of ideas. This lesson asks why those objectives work, and how each one avoids learning nothing.
        </p>
      </Refresher>
      <p>
        Every week the shelf counter from the <Link to="/deep/shelf/03-sku-recognition#embedding-retrieval-against-a-product-gallery">SKU recognition chapter</Link> meets a product it has never seen. Retraining a classifier for each new pack is not an option, so the system embeds three to ten photos of the pack, stores them in a gallery, and finds the nearest neighbours of every later crop. That works only if the embedding space already puts photos of one pack close together and lookalike packs apart, and nobody gave the backbone a label for either. So the question of this lesson is: what makes a vector a good summary of an image, and how can objectives that need no labels produce one without sliding into the trivial answer of giving every image the same vector?
      </p>

      <H3>What makes a good representation</H3>
      <p>
        A <b>representation</b> is whatever the backbone hands to the next stage: a function <M>{String.raw`f`}</M> from an image <M>{String.raw`x`}</M> to a vector <M>{String.raw`z = f(x) \in \mathbb{R}^d`}</M>, or to one vector per patch for dense tasks. It is good when three things hold. It keeps the information the task needs, such as which flavour is printed on the can. It drops the nuisance, such as store lighting, a slightly tilted camera, or the shelf lip behind the pack. And a simple head can read the answer from it: a linear classifier, or just nearest neighbours.
      </p>
      <GalleryFig />
      <p>
        The figure shows the retrieval view. Four known SKUs form clusters, and a new SKU becomes recognisable the moment three of its photos are embedded, because the space was already organised by visual identity, not by the catalog the model was trained on. Notice what this asks of the embedding: crops of the same pack in different light must be close (invariance to nuisance), but cola and cola zero, which differ only in a few pixels of print, must still be separated (information kept). Augmentations that make a model invariant to colour, for example, erase exactly the cue that separates those two packs. What you throw away is a design decision, not a free choice.
      </p>
      <p>
        There are two ways to fail. The first is <b>forgetting</b>: the representation drops something the task needs. The second is <Term id="repr-representation-collapse">representation collapse</Term>: the training objective is satisfied by a cheat, so all inputs get the same vector, or the vectors use only a few of the available directions. A collapsed model can reach a perfect pretext loss, which is why the loss value alone tells you nothing about quality.
      </p>
      <Note kind="key" label="Result and intuition">
        <p>
          <b>Result.</b> The quality of a representation is measured by what a cheap model can do with frozen features: a <Term id="repr-knn-probe">kNN probe</Term> (classify by the labels of the nearest gallery vectors) and a linear probe (a logistic regression on top). <b>Intuition.</b> If a linear or nearest-neighbour rule works, the classes are already laid out in the space and the hard work was done by the backbone. If only a big fine-tuned head works, the backbone may be doing little.
        </p>
      </Note>

      <H3>Surrogate tasks: compression, denoising, imputation</H3>
      <p>
        Without labels you invent a task whose answer you already have. A <Term id="repr-pretext-task">pretext task</Term> (also called a surrogate task) takes the data, damages it or squeezes it, and asks the network to recover the original. Compression asks for a reconstruction through a narrow bottleneck. Denoising adds noise and asks for the clean image. Imputation hides patches and asks for them back. The network never sees a label, yet to succeed it has to learn what images look like.
      </p>
      <p>
        <b>Result.</b> A linear autoencoder, one that squeezes <M>{String.raw`x`}</M> through <M>k</M> numbers and expands it back with the squared error as loss, learns the same subspace as PCA: the span of the top <M>k</M> principal directions. <b>Intuition.</b> Reconstruction keeps whatever has the most variance. That is often background brightness or large smooth regions, which may be irrelevant to the task. This is the central weakness of all reconstruction objectives: they spend capacity on what is easy to predict and large, not on what is useful.
      </p>
      <p>
        <b>Result.</b> The best possible denoiser has a closed form. If <M>{String.raw`x_t = \alpha_t x_0 + \sigma_t \varepsilon`}</M> is a noisy version of a clean image, the minimum-mean-squared-error estimate is
      </p>
      <Math>{String.raw`E[x_0 \mid x_t] = \frac{x_t + \sigma_t^2 \nabla_{x_t} \log p(x_t)}{\alpha_t}`}</Math>
      <p>
        This is Tweedie's formula. <b>Intuition.</b> The gradient <M>{String.raw`\nabla \log p`}</M> is the score: it points toward more likely images. A denoiser takes the noisy input and moves it a step along the score, scaled by the noise variance. So training a network to denoise secretly teaches it the shape of the data density, which is the link to the diffusion models of <Link to="/course/10-generative-world-models#diffusion-in-one-picture">module 10</Link>.
      </p>
      <p>
        <b>Masked autoencoders</b> (MAE, He et al., 2022) are the imputation case in its modern form. As module 04 describes, MAE hides about 75 percent of the patches, encodes only the visible ones and reconstructs the missing pixels. The features fine-tune very well, but a linear probe on frozen MAE features is weaker than on contrastive or self-distillation features. The reason follows from the objective: it rewards getting pixel detail right, such as the exact texture of cardboard, and that detail is not what separates one pack from another.
      </p>
      <Table label="Objectives at a glance">
        <thead>
          <tr><th>Objective</th><th>Prediction target</th><th>Needs negatives</th><th>Collapse risk</th><th>Best use</th></tr>
        </thead>
        <tbody>
          <tr><td>Autoencoder</td><td>the input pixels</td><td>no</td><td>low, but it may learn a near-identity map</td><td>compression, PCA-like features</td></tr>
          <tr><td>Denoising</td><td>the clean image, or the score</td><td>no</td><td>low</td><td>generative models, density learning</td></tr>
          <tr><td>MAE</td><td>pixels of hidden patches</td><td>no</td><td>low</td><td>fine-tuning with enough labels</td></tr>
          <tr><td>Contrastive</td><td>the embedding of another view among candidates</td><td>yes</td><td>low, if there are enough negatives</td><td>retrieval, image-text alignment</td></tr>
          <tr><td>DINO</td><td>the teacher's output distribution</td><td>no</td><td>high without centering and sharpening</td><td>frozen features, kNN, dense tasks</td></tr>
          <tr><td>JEPA</td><td>the embedding of a hidden region</td><td>no</td><td>moderate, handled by the EMA teacher and stop-gradient</td><td>semantic features cheaply, video</td></tr>
        </tbody>
      </Table>

      <H3>Contrastive learning and InfoNCE</H3>
      <p>
        Contrastive learning drops reconstruction and asks a different question: given an image, which other view is of the same image? Take one photo, make two random augmentations (crop, flip, colour jitter, blur), and call them the anchor and the positive. Every other image in the batch gives a negative. The network is trained so that the anchor's embedding is close to the positive's and far from all the negatives. SimCLR does this with large batches, so that the negatives come from the same batch, and MoCo keeps a queue of recent embeddings so the number of negatives does not depend on the batch size.
      </p>
      <Note kind="key" label="Quick refresher: softmax and cross-entropy">
        <p>
          Softmax turns <M>N</M> scores into probabilities: <M>{String.raw`p_j = e^{s_j} / \sum_k e^{s_k}`}</M>. Scores 2, 1, 0 give <M>{String.raw`e^2, e^1, e^0 = 7.39, 2.72, 1.00`}</M>, which sum to 11.11, so the probabilities are 0.665, 0.245, 0.090. Cross-entropy for a known right answer is <M>{String.raw`-\log p_{\text{right}}`}</M>. If candidate 0 is right, the loss is <M>{String.raw`-\ln 0.665 = 0.41`}</M>. If the scores were all equal the loss would be <M>{String.raw`\ln 3 = 1.10`}</M>: guessing among <M>N</M> options costs <M>{String.raw`\ln N`}</M> nats. This number, <M>{String.raw`\ln N`}</M>, will matter in a moment.
        </p>
      </Note>
      <p>
        The loss that does this is <Term id="repr-infonce">InfoNCE</Term>. Write <M>{String.raw`s(z, z')`}</M> for the similarity of two embeddings, usually the cosine, and <M>{String.raw`\tau`}</M> for a <Term id="repr-contrastive-temperature">temperature</Term>. For one anchor <M>z</M>, its positive <M>{String.raw`z^+`}</M> and <M>{String.raw`N-1`}</M> negatives, the candidate set has <M>N</M> entries and
      </p>
      <Math>{String.raw`L = -\log \frac{\exp(s(z, z^+)/\tau)}{\sum_{j=1}^{N} \exp(s(z, z_j)/\tau)}`}</Math>
      <p>
        where the sum runs over all <M>N</M> candidates, the positive included. Read it as a classification problem. There are <M>N</M> classes, one per candidate; the correct class is "the positive"; the logits are the similarities divided by <M>{String.raw`\tau`}</M>; and the loss is the ordinary softmax cross-entropy. CLIP uses this loss with an image as anchor and its caption as positive.
      </p>
      <Note kind="key" label="Quick refresher: mutual information">
        <p>
          The <Term id="repr-mutual-information">mutual information</Term> <M>{String.raw`I(X; Y)`}</M> measures how much knowing <M>Y</M> reduces your uncertainty about <M>X</M>, counted in nats (natural-log units). It is 0 when <M>X</M> and <M>Y</M> are independent. If <M>Y</M> is an exact copy of a fair coin flip <M>X</M>, then <M>{String.raw`I = \ln 2 = 0.69`}</M> nats: one bit. In representation learning, <M>X</M> is one view and <M>Y</M> another view of the same image. High <M>I</M> means the shared content between views is large, and the encoder is rewarded for capturing it.
        </p>
      </Note>
      <h4>Derivation: InfoNCE bounds mutual information</h4>
      <p>
        We want to know what a small InfoNCE loss certifies. Let <M>x</M> be the anchor view, draw the positive <M>{String.raw`y^+ \sim p(y \mid x)`}</M> and the <M>{String.raw`N-1`}</M> negatives from the marginal <M>{String.raw`p(y)`}</M>. Define the density ratio <M>{String.raw`r(y) = p(y \mid x)/p(y)`}</M>.
      </p>
      <Math>{String.raw`\begin{aligned}
P(\text{candidate } i \text{ is the positive}) &= \frac{r(y_i)}{\sum_{j=1}^{N} r(y_j)} \\
L^{*} &= \mathbb{E}\,\log\!\Big(1 + \frac{\sum_{j \ne +} r(y_j)}{r(y^+)}\Big) \\
&\approx \mathbb{E}\,\log\!\Big(1 + \frac{(N-1)}{r(y^+)}\Big) \;\ge\; \log N - \mathbb{E}\log r(y^+) \\
&= \log N - I(x; y^+)
\end{aligned}`}</Math>
      <p>
        Step 1: by Bayes' rule, the probability that candidate <M>i</M> is the positive and not one of the negatives is proportional to <M>r(y_i)</M>. The best possible classifier outputs exactly this, so the best scores satisfy <M>{String.raw`s/\tau = \log r + \text{const}`}</M>: the network is secretly estimating a density ratio. Step 2: plug the optimal probability into the cross-entropy; the loss at the optimum is <M>{String.raw`L^*`}</M>. Step 3: the sum over negatives has mean <M>{String.raw`(N-1)`}</M>, because <M>{String.raw`\mathbb{E}_{y \sim p(y)}[r(y)] = 1`}</M>; replacing the sum by its mean is the one approximation here, and it becomes accurate as <M>N</M> grows (this is the argument of the CPC paper, van den Oord et al., 2018). Step 4: <M>{String.raw`\mathbb{E}\log r(y^+)`}</M> is exactly the mutual information, and rearranging gives <M>{String.raw`I(x; y^+) \ge \log N - L`}</M>.
      </p>
      <p>
        There is a ceiling that needs no approximation. <M>L</M> is the negative log of a probability, so <M>{String.raw`L \ge 0`}</M>, and therefore <M>{String.raw`\log N - L \le \log N`}</M>. A batch with <M>N</M> candidates can never certify more than <M>\ln N</M> nats of shared information, however good the model. With <M>N = 128</M> that is 4.85 nats; to certify more you need more candidates. This is why SimCLR wants batches of thousands and why MoCo builds a queue. It also means that the loss is not a clean measure of information past the point where <M>{String.raw`I > \ln N`}</M>.
      </p>
      <InfoNceExplorer />
      <p>
        Try it. The anchor is the arrow on the right, the green dot is its positive, and the magenta dots are negatives, sized by the probability the softmax gives them. Raise <i>N</i>: the ceiling <M>{String.raw`\ln N`}</M> rises and so does the certified bound, but the loss also rises because the positive now competes with more candidates. Lower <i>tau</i>: the softmax sharpens, nearly all the probability, and so nearly all of the gradient, moves to the hardest negative, the one that looks most like the anchor. That is the role of the temperature. A low value makes the model fix the confusing near-duplicates, such as two flavours of one brand; a high value spreads the signal over all negatives, which is gentler but weaker on exactly those cases. Raise <i>view noise</i> until the positive sits as far from the anchor as some negatives, and the loss cannot go down: no embedding can rank a positive above negatives that look more similar.
      </p>
      <p>
        The anchor's gradient makes the temperature role exact. It is <M>{String.raw`\frac{1}{\tau}\big(\sum_j p_j z_j - z^+\big)`}</M>: each candidate pulls the anchor away from itself with weight <M>{String.raw`p_j`}</M>, and the positive pulls it closer. Hard negatives matter because they are the ones with large <M>{String.raw`p_j`}</M>.
      </p>
      <Code lang="python" file="infonce_ceiling.py">{String.raw`
import numpy as np

rng = np.random.default_rng(0)
d, B = 32, 256                                   # embedding dim, number of anchors we average over

def unit(x):
    return x / np.linalg.norm(x, axis=-1, keepdims=True)

anchor = unit(rng.normal(size=(B, d)))                       # (B, d)
pos = unit(anchor + 0.8 * rng.normal(size=(B, d)) / np.sqrt(d))  # a noisy second view, (B, d)
pool = unit(rng.normal(size=(B, 1024, d)))                  # candidate negatives per anchor

def infonce(n, tau):
    """Mean InfoNCE loss with 1 positive and n-1 negatives per anchor."""
    s_pos = (anchor * pos).sum(-1, keepdims=True)                      # (B, 1)
    s_neg = np.einsum("bd,bjd->bj", anchor, pool[:, : n - 1])          # (B, n-1)
    logits = np.concatenate([s_pos, s_neg], axis=1) / tau              # (B, n)
    logits -= logits.max(1, keepdims=True)
    logp = logits[:, 0] - np.log(np.exp(logits).sum(1))               # log softmax of the positive
    return -logp.mean()

print("shapes:", anchor.shape, pos.shape, pool.shape)
print(f"cosine(anchor, positive) = {(anchor * pos).sum(-1).mean():.2f}")
for n in (2, 16, 128, 1024):
    L = infonce(n, tau=0.1)
    print(f"N={n:5d}  loss={L:6.3f}  log N={np.log(n):6.3f}  bound log N - L={np.log(n) - L:6.3f}")
for tau in (0.05, 0.1, 0.5, 2.0):
    L = infonce(128, tau)
    print(f"tau={tau:4.2f}  N=128  loss={L:6.3f}  bound={np.log(128) - L:6.3f}")

# prints: shapes: (256, 32) (256, 32) (256, 1024, 32)
#         cosine(anchor, positive) = 0.79
#         N=    2  loss= 0.001  log N= 0.693  bound log N - L= 0.692
#         N=   16  loss= 0.027  log N= 2.773  bound log N - L= 2.745
#         N=  128  loss= 0.213  log N= 4.852  bound log N - L= 4.639
#         N= 1024  loss= 1.018  log N= 6.931  bound log N - L= 5.913
#         tau=0.05  N=128  loss= 0.008  bound= 4.844
#         tau=0.10  N=128  loss= 0.213  bound= 4.639
#         tau=0.50  N=128  loss= 3.361  bound= 1.491
#         tau=2.00  N=128  loss= 4.465  bound= 0.388
`}</Code>
      <p>
        The numbers confirm the picture. At <M>{String.raw`\tau = 0.1`}</M> the certified bound tracks <M>{String.raw`\ln N`}</M> closely for small <M>N</M> (0.69 against 0.69 for <M>N=2</M>) and then falls behind it (5.91 against 6.93 at <M>N=1024</M>), because the second view is only so informative: past that point more negatives cannot buy information the positive does not contain. A temperature of 2.0 is the other failure: the bound collapses to 0.39 because the softmax is almost flat and the loss has little signal. Pick <M>\tau</M> by validation, not by copying a paper, and expect values like 0.05 to 0.2 for normalised embeddings.
      </p>

      <H3>Self-distillation and the DINO family</H3>
      <p>
        Contrastive learning needs negatives, and negatives cost memory and invite false negatives: two crops of the same cola in a batch are pushed apart as if they were different. <Term id="repr-self-distillation">Self-distillation</Term> removes the negatives. Two networks with the same architecture see two different crops of one image. The <i>teacher</i> is an <Term id="repr-ema-teacher">exponential moving average</Term> (EMA) of the <i>student</i>: after each step, <M>{String.raw`\theta_t \leftarrow \lambda \theta_t + (1-\lambda)\theta_s`}</M>, with <M>\lambda</M> close to 1. Each network outputs a vector of <M>K</M> numbers, which a softmax turns into a probability distribution over <M>K</M> learned pseudo-classes, and the student is trained to match the teacher's distribution. That is the DINO method (Caron et al., 2021). The student gets small local crops and large global crops; the teacher sees only the global ones, so the student must predict what the whole image shows from a part of it.
      </p>
      <p>
        With <M>{String.raw`p_t`}</M> and <M>{String.raw`p_s`}</M> the two output distributions, the loss is the cross-entropy <M>{String.raw`H(p_t, p_s) = -\sum_k p_t(k)\log p_s(k)`}</M>, with gradients flowing only into the student (a <Term id="repr-stop-gradient">stop-gradient</Term> on the teacher). Here is the catch. This loss is minimised at once by a network that outputs the same distribution for every image, because then the student can match the teacher perfectly. Nothing in the loss prefers a meaningful answer. DINO adds two operations on the teacher's side to prevent this.
      </p>
      <h4>Derivation: why centering and sharpening stop collapse</h4>
      <p>
        Write the teacher's raw output as <M>{String.raw`g(x) \in \mathbb{R}^K`}</M>. The teacher distribution is <M>{String.raw`p_t = \mathrm{softmax}\big((g - c)/\tau_t\big)`}</M> where <M>c</M> is the <Term id="repr-centering">centering</Term> vector, a running mean of the teacher's outputs over past batches, updated as <M>{String.raw`c \leftarrow m c + (1-m)\,\bar g`}</M> with <M>{String.raw`\bar g`}</M> the batch mean of <M>g</M> (Eq. 4 of the paper). The low temperature <M>{String.raw`\tau_t`}</M> does the <Term id="repr-sharpening">sharpening</Term>.
      </p>
      <Math>{String.raw`H(p_t, p_s) = H(p_t) + \mathrm{KL}(p_t \,\|\, p_s)`}</Math>
      <Math>{String.raw`g(x) \equiv g_0 \;\Rightarrow\; c \to g_0 \;\Rightarrow\; g - c \to 0 \;\Rightarrow\; p_t \to \tfrac{1}{K}\mathbf{1}`}</Math>
      <Math>{String.raw`p_t \approx \tfrac{1}{K}\Big(1 + \frac{\delta - \bar\delta}{\tau_t}\Big) \quad \text{for } g - c = \delta \text{ small}`}</Math>
      <p>
        Step 1 splits the loss into the entropy of the target plus a KL term. The teacher receives no gradient, so the student can only reduce the KL, by copying the teacher. That leaves two cheats where the KL is zero and the gradient vanishes, so training stalls in a useless place: a teacher that always picks the same output dimension (constant collapse, <M>{String.raw`H(p_t) = 0`}</M>), and a teacher so flat that any student matches it (uniform collapse, <M>{String.raw`H(p_t) = \ln K`}</M>).
      </p>
      <p>
        Step 2 is centering. Suppose the constant cheat starts: the teacher's output is almost the same vector <M>g_0</M> for every image, and one dimension is biggest. The running mean <M>c</M> follows it, so <M>{String.raw`g - c`}</M> goes to zero for every input and the softmax output becomes uniform. Centering turns "one dimension dominates" into "nothing dominates", so the constant cheat cannot persist. But it pushes toward the other cheat, uniform.
      </p>
      <p>
        Step 3 is sharpening. Near uniform, expand the softmax to first order. Writing <M>{String.raw`g - c = \delta`}</M> with mean <M>{String.raw`\bar\delta`}</M> over dimensions, the output is <M>{String.raw`\tfrac{1}{K}(1 + (\delta - \bar\delta)/\tau_t)`}</M>. The deviation from uniform is amplified by <M>{String.raw`1/\tau_t`}</M>. With <M>{String.raw`\tau_t = 0.04`}</M> a tiny difference in the teacher's raw outputs becomes a gap of 25 times that size in the target, so any input-dependent signal is turned into a confident preference for a few dimensions. Uniform is therefore an unstable point: any structure the network has is magnified. Centering keeps pulling the marginal flat, sharpening keeps making each individual output peaked, and training sits between the two.
      </p>
      <p>
        <b>Intuition.</b> One way to read the pair is as two statistics of the teacher's outputs. The entropy of the batch-average distribution should be high (centering): all <M>K</M> pseudo-classes are in use, so different images get different answers. The entropy of each single distribution should be low (sharpening): each image gets a decisive answer. The gap between the two, <M>{String.raw`H(\bar p) - \mathbb{E}\,H(p)`}</M>, is the mutual information between the image and the output. A collapsed teacher makes the gap zero, while a good one makes it large. The paper itself reports the two collapse modes (Section 5.3 and Figure 7): without centering, the target entropy goes to 0; without sharpening it goes to <M>{String.raw`\ln K`}</M>.
      </p>
      <CollapseSandbox />
      <p>
        The sandbox runs this recipe on a toy: a linear student on 3 well-separated clusters, 8 output dimensions, with exactly the update rules above. All four toggles start in the DINO setting, where the per-sample entropy falls to zero (confident targets) and the entropy of the mean settles at <M>{String.raw`\ln 3 = 1.10`}</M> (three groups, each with its own dimension). Switch off centering: the entropy of the mean drops to 0, so every cluster gets the same answer, constant collapse. Switch off sharpening instead: the per-sample entropy goes to 2.07, almost <M>{String.raw`\ln 8 = 2.08`}</M>, uniform collapse. Notice that the bar chart of singular values looks similar in all three runs, so a spectrum alone would not have flagged these two collapses in this toy; the two entropies do. The momentum slider changes how fast the teacher follows the student, and at 0.999 the early steps lag slightly. Turning the stop-gradient off changes little in this tiny linear model, which is a reminder that a toy shows the mechanism of centering and sharpening, not every stability trick of the real system.
      </p>
      <Code lang="python" file="dino_collapse.py">{String.raw`
import numpy as np

def softmax(z, t=1.0):
    z = (z - z.max(-1, keepdims=True)) / t
    e = np.exp(z)
    return e / e.sum(-1, keepdims=True)

def entropy(p):
    return -(p * np.log(p + 1e-12)).sum(-1)

def run(center=True, sharpen=True, steps=600, seed=0, lr=0.3, ts=0.1, mom=0.99, m=0.9):
    rng = np.random.default_rng(seed)
    C, D, K, n = 3, 4, 8, 16
    X = np.concatenate([3 * np.eye(D)[c] + 0.3 * rng.normal(size=(n, D)) for c in range(C)])  # (48, 4)
    feat = lambda x: np.hstack([x, np.ones((len(x), 1))])                                      # (48, 5)
    W = 0.05 * rng.normal(size=(D + 1, K)); W[D, 0] += 0.5       # student: linear head, a small head start for output 0
    Wt, c = W.copy(), np.zeros(K)                                # teacher = EMA of the student; running center
    tt = 0.04 if sharpen else 1.0                                # teacher temperature
    for _ in range(steps):
        F1 = feat(X + 0.4 * rng.normal(size=X.shape))           # student view
        F2 = feat(X + 0.4 * rng.normal(size=X.shape))           # teacher view
        zt = F2 @ Wt                                            # teacher logits, no gradient (stop-gradient)
        pt = softmax(zt - (c if center else 0), tt)             # center, then sharpen
        ps = softmax(F1 @ W, ts)
        W -= lr * (F1.T @ (ps - pt) / ts / len(X) + 0.003 * W)  # d CE / d student logits = (ps - pt) / ts
        if center:
            c = m * c + (1 - m) * zt.mean(0)
        Wt = mom * Wt + (1 - mom) * W                           # EMA teacher
    P = softmax(feat(X) @ Wt - (c if center else 0), tt)
    return entropy(P).mean(), entropy(P.mean(0))

print(f"max entropy ln 8 = {np.log(8):.2f}, healthy mean entropy ln 3 = {np.log(3):.2f}")
for name, kw in [("center + sharpen", {}), ("no centering", dict(center=False)), ("no sharpening", dict(sharpen=False))]:
    per, mean = run(**kw)
    print(f"{name:17s} per-sample entropy {max(per, 0):5.2f}   entropy of the mean {max(mean, 0):5.2f}")

# prints: max entropy ln 8 = 2.08, healthy mean entropy ln 3 = 1.10
#         center + sharpen  per-sample entropy  0.00   entropy of the mean  1.10
#         no centering      per-sample entropy  0.00   entropy of the mean  0.00
#         no sharpening     per-sample entropy  2.07   entropy of the mean  2.08
`}</Code>
      <p>
        That script is the core of the algorithm in about twenty lines. In the real method the student and teacher are vision transformers (ViTs), the output has many more dimensions, there are two global and several local crops, the teacher temperature warms up from 0.04 to 0.07 and the EMA momentum follows a cosine schedule from 0.996 to 1. The results justify the effort: ViT-S/16 reaches 77.0 percent ImageNet top-1 with a linear probe and 74.5 percent with kNN, and ViT-B/8 reaches 80.1 and 77.4. A kNN score that close to the linear score means the classes are already neighbourhoods in the feature space.
      </p>
      <ReadingPaper
        paper="DINO: Emerging Properties in Self-Supervised Vision Transformers (Caron et al., 2021)"
        href="https://arxiv.org/abs/2104.14294"
        read={[
          <Fragment key="f1">Section 3.1 (SSL with knowledge distillation) with Figure 2: the whole method on one page, including the paragraph headed "Avoiding collapse".</Fragment>,
          <Fragment key="f2">Algorithm 1: PyTorch-style pseudocode of the whole method. Every line maps to something in this lesson.</Fragment>,
          <Fragment key="f3">Section 5.3 (Avoiding collapse) with Figure 7: the entropy and KL curves with and without each operation.</Fragment>,
          <Fragment key="f4">Figure 1 and Section 4.2 (properties of ViTs trained with SSL): why people use the features for segmentation and retrieval.</Fragment>,
        ]}
        skip={[
          <Fragment key="f5">Section 2 (related work): useful later as a map, noise on a first read.</Fragment>,
          <Fragment key="f6">Section 4.1 (comparing with other methods): a dense table, read the ViT-S/16 and ViT-B/8 rows only.</Fragment>,
          <Fragment key="f7">The appendices (A to H): implementation details, for when you need to reproduce a number.</Fragment>,
        ]}
        notation={[
          [<M key="m1">{String.raw`g_{\theta_s}, g_{\theta_t}`}</M>, <M key="m2">{String.raw`g_s, g_t`}</M>, 'student and teacher networks (backbone plus projection head)'],
          [<M key="m3">{String.raw`P_s, P_t`}</M>, <M key="m4">{String.raw`p_s, p_t`}</M>, 'softmax output distributions over K dimensions'],
          [<M key="m5">{String.raw`\tau_s, \tau_t`}</M>, <M key="m6">{String.raw`\tau_s = 0.1,\ \tau_t`}</M>, 'student and teacher temperatures; the teacher one is the sharpening'],
          [<M key="m7">{String.raw`c, m`}</M>, <M key="m8">{String.raw`c, m`}</M>, 'centering vector and its update momentum'],
          [<M key="m9">{String.raw`H(a, b)`}</M>, <M key="m10">{String.raw`-\sum a \log b`}</M>, 'cross-entropy, with the teacher first'],
        ]}
        keyFigure={
          <p>
            Algorithm 1, three lines. The teacher update is <code>gt.params = l*gt.params + (1-l)*gs.params</code>. The centering update is <code>C = m*C + (1-m)*cat([t1, t2]).mean(dim=0)</code>. The target is <code>softmax((t - C) / tpt, dim=1)</code>, marked in the paper as "center + sharpen". Check that the second and third lines are exactly the updates in the derivation above.
          </p>
        }
        claims={[
          ['A ViT trained without labels learns features that a kNN classifier uses well.', 'ImageNet top-1 of 74.5 percent (ViT-S/16) and 77.4 percent (ViT-B/8) with kNN, against 77.0 and 80.1 with a linear probe.'],
          ['Centering and sharpening are complementary, and both are needed.', 'Figure 7 and Section 5.3: without centering the target entropy converges to 0, without sharpening to the uniform value, with both neither happens.'],
          ['The features carry object structure.', 'Figure 1 shows the self-attention maps of a ViT trained with no labels; Figure 4 compares the segmentations obtained from a supervised ViT and from DINO.'],
        ]}
      />
      <p>
        DINO has several descendants worth knowing by name. iBOT (2022) adds a patch-level loss: part of the patches are masked in the student and it must reproduce the teacher's output for them, which strengthens local features. DINOv2 (Oquab et al., 2023) keeps the recipe and puts the effort into scaling with a curated and deduplicated image set. DINOv3 (Siméoni et al., arXiv August 2025) scales data and model much further and addresses a specific problem: dense feature maps degrade over long training, which the authors counter with a new method called Gram anchoring. Web-SSL (Fan et al., ICCV 2025) shows that scaling visual representation learning without any language supervision works.
      </p>
      <InTheWild title="One frozen backbone for many tasks">
        <p>
          The DINOv3 paper reports that a single self-supervised model, without fine-tuning, outperforms specialised state-of-the-art models across a broad range of settings and produces high-quality dense features; it comes as a family of sizes for different compute budgets. That is the practical payoff of self-distillation: you freeze the backbone, add a light head, and reuse the same features for retrieval (the shelf gallery), segmentation and depth.
        </p>
      </InTheWild>

      <H3>Latent prediction for images and video: JEPA</H3>
      <p>
        MAE predicts pixels, and that is both its strength and its weakness. To be correct it must guess the exact leaf pattern or label print that is hidden, which is impossible, so the loss is dominated by detail that cannot be known. A <Term id="repr-latent-prediction">latent prediction</Term> method, the joint-embedding predictive architecture (JEPA), changes the target: predict the <i>embedding</i> of the hidden region, not its pixels. The embedding comes from a target encoder, which can throw away unpredictable detail and keep what is semantic.
      </p>
      <WhereLossLivesFig />
      <p>
        I-JEPA (Assran et al., CVPR 2023) shows the recipe on images. From a single context block it predicts the representations of several target blocks of the same image with a narrow predictor network. The target encoder is an EMA of the context encoder, the targets receive no gradient, and the loss is an L2 distance in representation space. The paper uses four target blocks of 15 to 20 percent of the image and a context block covering 85 to 100 percent, minus the targets, and reports that blocks must be large enough to carry semantic content. There are no hand-crafted augmentations and no negatives, and a ViT-Huge/14 trains on ImageNet on 16 A100 GPUs in under 72 hours. Look at the figure again: compared with contrastive learning there is no pool of other images, and compared with MAE the target is not in pixel space. What keeps the network from outputting a constant? The same kind of asymmetry as in DINO: an EMA target, a stop-gradient and a predictor between the two branches.
      </p>
      <p>
        The same idea extends to video. V-JEPA (Bardes et al., ICLR 2025) predicts masked spatio-temporal regions of a video in latent space, trained on about two million public videos with a feature-prediction objective only: no negatives, no reconstruction, no text. V-JEPA 2 (Assran et al., arXiv June 2025) scales this to over a million hours of video and images, and adds V-JEPA 2-AC, an action-conditioned model used for planning. VideoMAE (2022) is the pixel-space counterpart, the MAE of video. Predicting in latent space is cheaper and less wasteful, and it is a first step toward the <Link to="/course/10-generative-world-models#predictive-world-models">predictive world models</Link> of module 10: a model that rolls the state forward in embedding space does not need to render every pixel of the future.
      </p>
      <InTheWild title="Planning on a robot from video">
        <p>
          The V-JEPA 2 paper post-trains V-JEPA 2-AC on under 62 hours of unlabeled robot video from the DROID dataset and deploys it zero-shot on Franka arms in two different labs, picking and placing objects with planning from image goals, without collecting robot data in those labs or using task-specific rewards. The point for this lesson: the representation learned by predicting embeddings of masked video carried enough about physical scenes to plan with.
        </p>
      </InTheWild>

      <H3>In practice: measuring and choosing a representation</H3>
      <p>
        Return to the shelf counter. A new encoder is a candidate; how do you decide? Run probes before any fine-tuning, in this order. First a kNN probe on your own gallery: embed crops with the same preprocessing you will use in production, L2-normalise, and measure top-1 on held-out crops. Second, a linear probe on the same features. Third, if you need dense output, a per-patch linear head on a small labelled set. Compare against a baseline you trust, such as the current encoder or an ImageNet-supervised backbone; absolute numbers mean little. Only then consider fine-tuning.
      </p>
      <Code lang="python" file="gallery_probe.py">{String.raw`
import numpy as np

rng = np.random.default_rng(1)
d, n_sku = 64, 20

def unit(x):
    return x / np.linalg.norm(x, axis=-1, keepdims=True)

proto = unit(rng.normal(size=(n_sku + 1, d)))        # 20 known SKUs + 1 new SKU (index 20); (21, 64)
def crops(sku, k):
    """k noisy crops of one SKU: lighting, angle and blur show up as noise on its direction."""
    return unit(proto[sku] + 0.08 * rng.normal(size=(k, d)))

# gallery: 5 reference crops for each of the 20 known SKUs. No training anywhere.
G = np.concatenate([crops(s, 5) for s in range(n_sku)])      # (100, 64)
gy = np.repeat(np.arange(n_sku), 5)                          # (100,)

def knn(Q, G, gy, k=3):
    sims = Q @ G.T                                           # cosine, because rows are unit length; (nq, ng)
    idx = np.argsort(-sims, axis=1)[:, :k]                   # top-k gallery rows per query
    votes = np.zeros((len(Q), gy.max() + 1))
    np.put_along_axis(votes, gy[idx], np.take_along_axis(sims, idx, 1), axis=1)  # a similarity-weighted vote
    return votes.argmax(1)

Qold = np.concatenate([crops(s, 4) for s in range(n_sku)]); yold = np.repeat(np.arange(n_sku), 4)
Qnew = crops(20, 40)
print("gallery", G.shape, "queries", Qold.shape, Qnew.shape)
print("known SKUs accuracy:", (knn(Qold, G, gy) == yold).mean())
print("new SKU before it is in the gallery:", (knn(Qnew, G, gy) == 20).mean(), "(it cannot be predicted)")

G2 = np.concatenate([G, crops(20, 3)]); gy2 = np.concatenate([gy, np.full(3, 20)])   # add 3 photos
print("gallery after adding 3 photos:", G2.shape)
print("new SKU after:", (knn(Qnew, G2, gy2) == 20).mean(), " known SKUs still:", (knn(Qold, G2, gy2) == yold).mean())

def eff_rank(E):
    """exp(entropy of the normalised singular values): about how many directions the embeddings really use."""
    s = np.linalg.svd(E - E.mean(0), compute_uv=False)
    p = s / s.sum()
    return float(np.exp(-(p * np.log(p + 1e-12)).sum()))

# a dimensionally collapsed encoder: everything squeezed into the top 3 principal directions
mu = G2.mean(0)
_, _, Vt = np.linalg.svd(G2 - mu, full_matrices=False)
squeeze = lambda E: unit((E - mu) @ Vt[:3].T @ Vt[:3] + mu)           # (n, 64), rank 3 plus the mean
print(f"effective rank: healthy {eff_rank(G2):.1f}, squeezed {eff_rank(squeeze(G2)):.1f}")
print("kNN on the squeezed space:", (knn(squeeze(Qold), squeeze(G2), gy2) == yold).mean())

# prints: gallery (100, 64) queries (80, 64) (40, 64)
#         known SKUs accuracy: 1.0
#         new SKU before it is in the gallery: 0.0 (it cannot be predicted)
#         gallery after adding 3 photos: (103, 64)
#         new SKU after: 1.0  known SKUs still: 1.0
#         effective rank: healthy 50.1, squeezed 3.7
#         kNN on the squeezed space: 0.6875
`}</Code>
      <p>
        The script is the SKU workflow in miniature. The gallery of 20 known SKUs with 5 crops each has shape <code>(100, 64)</code>. The new SKU, SKU 20, cannot be predicted at first (0.0), because nothing in the gallery belongs to it; adding three photos makes it recognised (1.0) without touching the model or hurting the known SKUs. The same recipe handles few-shot food classes in a nutrition app: a new dish needs five labelled photos in the gallery, not a training run (see <Link to="/deep/food/02-finding-the-food">finding the food</Link>). The last lines show a red flag in numbers. The <Term id="repr-effective-rank">effective rank</Term> counts roughly how many directions the embeddings really use. Squeezing the same embeddings into three directions leaves an effective rank of 3.7 instead of 50 and costs about a third of the kNN accuracy.
      </p>
      <GoesWrong
        title="Judging a run by the pretext loss"
        symptom="A self-supervised run reaches a very low loss quickly and looks great, but a kNN probe is at chance, and every crop's embedding is almost the same vector."
        cause={<>The objective was satisfied by collapse. The loss is minimised by a constant output, so a lower loss can mean a worse representation. This is the first failure mode of the lesson, in the wild.</>}
        fix="Log two cheap statistics next to the loss: the entropy of the batch-mean output (or the effective rank of the embeddings) and a kNN probe on a small labelled set every few epochs. Stop the run when either flatlines."
      />
      <GoesWrong
        title="Un-normalised features in the kNN probe"
        symptom="Linear probe reaches 80 percent and kNN only 40 percent on the same frozen features."
        cause={<>kNN with raw Euclidean distance lets a few high-variance dimensions or large feature norms dominate. Another common cause is a different preprocessing between gallery and queries, such as BGR instead of RGB, a different resize or missing ImageNet normalisation.</>}
        fix="L2-normalise the features and use cosine similarity, embed gallery and queries with one function, and check k and the gallery size per class. If kNN is still far below linear, the classes are not locally compact: look at the effective rank and at the confusion between lookalike SKUs."
      />
      <h4>Which encoder to start from</h4>
      <Table label="Choosing an encoder">
        <thead>
          <tr><th>Need</th><th>First choice</th><th>Probe to run first</th><th>Freeze or fine-tune</th></tr>
        </thead>
        <tbody>
          <tr><td>Dense task: segmentation, depth, correspondence</td><td>DINOv2 or DINOv3</td><td>per-patch linear head</td><td>freeze first; fine-tune with a low learning rate and layer-wise decay if data is plentiful</td></tr>
          <tr><td>Retrieval, such as the SKU gallery</td><td>DINOv2 or DINOv3, or a CLIP-style model</td><td>kNN on your gallery</td><td>freeze; fine-tune with a metric loss on hard negatives if lookalikes fail</td></tr>
          <tr><td>Zero-shot classification or text queries</td><td>CLIP-style (language-aligned)</td><td>zero-shot accuracy with your prompts</td><td>freeze</td></tr>
          <tr><td>Video features or motion</td><td>V-JEPA 2 or VideoMAE-style</td><td>linear probe on clip features</td><td>freeze unless you have a lot of in-domain video</td></tr>
          <tr><td>Small labelled set, fixed classes</td><td>any strong frozen backbone</td><td>linear probe, then kNN</td><td>freeze; add augmentation, not parameters</td></tr>
        </tbody>
      </Table>
      <p>
        On freezing: with a few hundred labelled images, freeze the backbone, because fine-tuning overfits and can erase the generality you chose it for. With thousands of in-domain images and a domain gap (shelf photos are not web photos), fine-tune with a small learning rate, lower rates for earlier layers, and re-evaluate the kNN probe afterwards. The red flags to watch for are a low effective rank, a kNN score far below the linear one, and features whose quality changes with input resolution or crop, which usually means a preprocessing mismatch.
      </p>

      <FurtherReading
        items={[
          { title: 'Emerging Properties in Self-Supervised Vision Transformers (DINO)', href: 'https://arxiv.org/abs/2104.14294', why: 'the shortest path to understanding collapse avoidance, with the pseudocode on one page.' },
          { title: 'Representation Learning with Contrastive Predictive Coding (CPC)', href: 'https://arxiv.org/abs/1807.03748', why: 'where InfoNCE and the log N bound come from; Section 2.3 and Appendix A.1 are the derivation of this lesson.' },
          { title: 'Self-Supervised Learning from Images with a Joint-Embedding Predictive Architecture (I-JEPA)', href: 'https://arxiv.org/abs/2301.08243', why: 'the clearest account of latent prediction and why masking choices matter.' },
        ]}
      />

      <Checks>
        <Check q="Show that the mutual information InfoNCE can certify with N candidates never exceeds log N, and say what that means for batch size.">
          <p>
            <M>{String.raw`L = -\log p_{\text{positive}}`}</M> and a probability is at most 1, so <M>{String.raw`L \ge 0`}</M>. The bound is <M>{String.raw`I \ge \log N - L`}</M>, so the certified value is at most <M>{String.raw`\log N`}</M>. With <M>N = 256</M> you can certify at most <M>{String.raw`\ln 256 = 5.5`}</M> nats. If the two views share more than that, a larger batch (or a MoCo-style queue) is needed before the loss can reflect it; if they share less, extra negatives only make the task harder without raising the bound, as the 1024-candidate row of the script showed.
          </p>
        </Check>
        <Check q="Your DINOv2 features give a linear probe of 80 percent but kNN of 40 percent. What do you check, and what does it suggest?">
          <p>
            Check that kNN uses L2-normalised features with cosine similarity, that gallery and queries use identical preprocessing (RGB order, resize, mean and standard deviation), and that k and the gallery size per class are sensible. A gap this large usually means a measurement bug, because the features themselves are the same. If those pass, compute the effective rank and look at class confusions: a linear probe can use a few discriminative directions, while kNN needs the classes to form compact neighbourhoods, so a large gap that survives the bug hunt says the classes are separable but not clustered in this space. Fine-tuning with a metric loss, or a different layer, is the next step.
          </p>
        </Check>
        <Check q="You need depth-aware features for a robot with a small labeled set. Which encoder and which probe do you run first, and why?">
          <p>
            Start with a frozen DINOv2 or DINOv3 backbone, since the model is built to give strong dense features, and run a per-patch linear head on your labelled depth, then a small convolutional or transformer head if that is too weak. Compare against the same probe on a supervised or CLIP-style backbone as the baseline. Freezing is right with little data, because it keeps the general features and cannot overfit the backbone; fine-tune with layer-wise learning-rate decay only if the probe is far below what the task needs. If the robot reasons about motion in video, add a V-JEPA 2 style video encoder to the comparison.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
