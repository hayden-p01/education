import type { GlossaryTerm } from '../types'

/** Terms first defined in advanced lesson 10c. Owned by the writer of that lesson. */
export const terms: GlossaryTerm[] = [
  {
    id: 'seq-autoregressive',
    term: 'Autoregressive generation',
    aka: ['next-frame prediction'],
    def: 'Generating a sequence one element at a time, each conditioned on the elements already produced. It allows any length and streaming, but later steps depend on earlier outputs that may contain errors.',
    where: '/course/10c-sequence-generation#autoregressive-and-full-sequence-models',
  },
  {
    id: 'seq-teacher-forcing',
    term: 'Teacher forcing',
    def: 'Training a sequence model by feeding it the true past from the dataset at every step instead of its own earlier predictions. It trains efficiently in parallel but never shows the model its own mistakes.',
    where: '/course/10c-sequence-generation#autoregressive-and-full-sequence-models',
  },
  {
    id: 'seq-exposure-bias',
    term: 'Exposure bias',
    def: 'The mismatch between training, where the history is real data, and generation, where the history is the model\'s own output. It is the root of drift in long rollouts.',
    where: '/course/10c-sequence-generation#autoregressive-and-full-sequence-models',
  },
  {
    id: 'compounding-error',
    term: 'Compounding error',
    aka: ['error accumulation', 'drift'],
    def: 'The growth of a rollout\'s error because each step starts from the previous step\'s mistakes. Whether it saturates, grows linearly or grows geometrically depends on how much the model amplifies the error it receives.',
    where: '/course/10c-sequence-generation#compounding-errors-and-stability',
  },
  {
    id: 'rollout-spectral-radius',
    term: 'Spectral radius',
    def: 'The largest absolute value among the eigenvalues of a matrix. For a repeated linear map it sets the long-run growth rate: below 1 errors fade, above 1 they grow geometrically.',
    where: '/course/10c-sequence-generation#compounding-errors-and-stability',
  },
  {
    id: 'diffusion-forcing',
    term: 'Diffusion Forcing',
    def: 'A training scheme where every frame of a sequence gets its own independent noise level. One causal model then covers full-sequence diffusion, next-frame diffusion and everything between.',
    where: '/course/10c-sequence-generation#diffusion-forcing',
  },
  {
    id: 'seq-noise-level-matrix',
    term: 'Noise-level matrix',
    aka: ['sampling schedule matrix'],
    def: 'A table with one row per denoising call and one column per frame, holding the noise level of each frame at each call. Different tables give full-sequence, autoregressive or pyramid sampling from the same model.',
    where: '/course/10c-sequence-generation#diffusion-forcing',
  },
  {
    id: 'history-guidance',
    term: 'History guidance',
    def: 'Classifier-free guidance where the condition is the past frames of a video and the unconditional case drops or fully noises them. A larger weight keeps the next frames more consistent with the history.',
    where: '/course/10c-sequence-generation#history-guidance',
  },
  {
    id: 'framepack',
    term: 'FramePack',
    def: 'A way to give a video model a long history at fixed cost by compressing older frames to geometrically fewer tokens, plus sampling orders that limit drift.',
    where: '/course/10c-sequence-generation#long-rollouts-and-memory',
  },
  {
    id: 'fvd',
    term: 'Fréchet video distance (FVD)',
    aka: ['FVD'],
    def: 'A score comparing feature statistics of real and generated videos. It captures per-frame quality well but is weakly sensitive to temporal order, so it needs temporal checks beside it.',
    where: '/course/10c-sequence-generation#in-practice-evaluating-and-choosing-a-sequence-model',
  },
  {
    id: 'flow-warp-error',
    term: 'Flow warp error',
    def: 'A temporal consistency check: estimate optical flow between consecutive frames, warp one onto the other and measure the leftover difference. Flicker and jumps raise it.',
    where: '/course/10c-sequence-generation#in-practice-evaluating-and-choosing-a-sequence-model',
  },
]
