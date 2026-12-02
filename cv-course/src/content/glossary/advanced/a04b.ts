import type { GlossaryTerm } from '../types'

/** Terms first defined in advanced lesson 04b. Owned by the writer of that lesson. */
export const terms: GlossaryTerm[] = [
  {
    id: 'repr-representation-collapse',
    term: 'Representation collapse',
    aka: ['collapse', 'dimensional collapse'],
    def: 'A failure of self-supervised training where the objective is met by a cheat: every input gets the same embedding, or the embeddings use only a few directions. The pretext loss can look perfect while the features are useless.',
    where: '/course/04b-representation-learning#what-makes-a-good-representation',
  },
  {
    id: 'repr-knn-probe',
    term: 'kNN probe',
    aka: ['nearest-neighbour probe'],
    def: 'A quality check for frozen features: classify each test image by the labels of its nearest training embeddings, usually by cosine similarity. It needs no training and shows whether classes already form neighbourhoods.',
    where: '/course/04b-representation-learning#what-makes-a-good-representation',
  },
  {
    id: 'repr-pretext-task',
    term: 'Pretext task',
    aka: ['surrogate task'],
    def: 'A task whose labels come from the data itself, such as reconstructing, denoising or filling in hidden patches. It is used to train features that are then reused for the real task.',
    where: '/course/04b-representation-learning#surrogate-tasks-compression-denoising-imputation',
  },
  {
    id: 'repr-mutual-information',
    term: 'Mutual information',
    def: 'How much knowing one variable reduces your uncertainty about another, measured in nats. It is zero for independent variables and equals ln 2 for an exact copy of a fair coin flip.',
    where: '/course/04b-representation-learning#contrastive-learning-and-infonce',
  },
  {
    id: 'repr-infonce',
    term: 'InfoNCE',
    aka: ['NT-Xent', 'contrastive loss'],
    def: 'A softmax cross-entropy over N candidates, one positive and N minus 1 negatives, scored by similarity. Its value gives a lower bound on mutual information, log N minus the loss, so it can never certify more than log N nats.',
    where: '/course/04b-representation-learning#contrastive-learning-and-infonce',
  },
  {
    id: 'repr-contrastive-temperature',
    term: 'Temperature (contrastive)',
    aka: ['tau'],
    def: 'The divisor applied to similarities before the softmax. A low value puts almost all probability and gradient on the hardest negatives, a high value spreads it evenly and gives a weaker signal.',
    where: '/course/04b-representation-learning#contrastive-learning-and-infonce',
  },
  {
    id: 'repr-self-distillation',
    term: 'Self-distillation',
    def: 'Training a student network to match the output distribution of a teacher that is a moving average of the student itself, on different views of the same image. It needs no negative pairs.',
    where: '/course/04b-representation-learning#self-distillation-and-the-dino-family',
  },
  {
    id: 'repr-ema-teacher',
    term: 'EMA teacher',
    aka: ['momentum encoder', 'exponential moving average'],
    def: 'A copy of the network whose weights are a slowly moving average of the student weights, updated after each step. It gives stable targets and receives no gradient.',
    where: '/course/04b-representation-learning#self-distillation-and-the-dino-family',
  },
  {
    id: 'repr-stop-gradient',
    term: 'Stop-gradient',
    def: 'An operation that treats a tensor as a constant in the backward pass, so no gradient flows through it. In self-distillation it is applied to the teacher output.',
    where: '/course/04b-representation-learning#self-distillation-and-the-dino-family',
  },
  {
    id: 'repr-centering',
    term: 'Centering',
    def: 'In DINO, subtracting a running mean of the teacher outputs before the softmax. It stops one output dimension from dominating for every image, at the price of pushing outputs toward uniform.',
    where: '/course/04b-representation-learning#self-distillation-and-the-dino-family',
  },
  {
    id: 'repr-sharpening',
    term: 'Sharpening',
    def: 'Using a low teacher temperature so that the teacher distribution is peaked. It opposes centering and keeps the targets from becoming uniform.',
    where: '/course/04b-representation-learning#self-distillation-and-the-dino-family',
  },
  {
    id: 'repr-latent-prediction',
    term: 'Latent prediction',
    aka: ['feature prediction'],
    def: 'Predicting the embedding of a hidden region instead of its pixels, as in I-JEPA and V-JEPA. The target encoder can drop unpredictable detail, so the features stay semantic.',
    where: '/course/04b-representation-learning#latent-prediction-for-images-and-video-jepa',
  },
  {
    id: 'repr-effective-rank',
    term: 'Effective rank',
    def: 'A count of how many directions a set of embeddings really uses: the exponential of the entropy of the normalised singular values. A low value signals dimensional collapse.',
    where: '/course/04b-representation-learning#in-practice-measuring-and-choosing-a-representation',
  },
]
