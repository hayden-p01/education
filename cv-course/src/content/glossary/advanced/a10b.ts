import type { GlossaryTerm } from '../types'

/** Terms first defined in advanced lesson 10b. Owned by the writer of that lesson. */
export const terms: GlossaryTerm[] = [
  {
    id: 'mmdit',
    term: 'MMDiT',
    aka: ['multimodal diffusion transformer'],
    def: 'A diffusion transformer that keeps separate weights for text tokens and image tokens and lets them exchange information through joint attention. It is the backbone of the Stable Diffusion 3 paper.',
    where: '/course/10b-diffusion-at-scale#architectures-for-images-and-video',
  },
  {
    id: 'adaln-conditioning',
    term: 'Adaptive layer norm (adaLN)',
    aka: ['adaLN-Zero', 'modulation'],
    def: 'A way to feed the noise level and the class or prompt summary into a transformer: a small network turns them into a per-channel scale and shift applied after each layer norm. The zero variant starts each block as an identity.',
    where: '/course/10b-diffusion-at-scale#architectures-for-images-and-video',
  },
  {
    id: 'latent-token-count',
    term: 'Token count of a latent video',
    aka: ['video tokens'],
    def: 'The number of transformer tokens after compression: frames over the temporal factor, times height over the spatial factor and patch size, times width likewise. It sets the cost of every attention layer.',
    where: '/course/10b-diffusion-at-scale#architectures-for-images-and-video',
  },
  {
    id: 'quadratic-attention-cost',
    term: 'Quadratic attention cost',
    aka: ['N squared attention'],
    def: 'Full self-attention scores every pair of tokens, so the work and the naive score matrix grow with the square of the token count. Doubling the tokens quadruples the pair count.',
    where: '/course/10b-diffusion-at-scale#architectures-for-images-and-video',
  },
  {
    id: 'natural-image-power-law',
    term: '1/f squared power law',
    aka: ['power-law spectrum', 'natural image statistics'],
    def: 'Natural images have power at spatial frequency f that falls roughly as one over f squared, a straight line on a log-log plot. Most energy sits at low frequencies, and each doubling of frequency carries about four times less power.',
    where: '/course/10b-diffusion-at-scale#a-spectral-view-of-diffusion',
  },
  {
    id: 'diffusion-cutoff-frequency',
    term: 'Cutoff frequency (diffusion)',
    def: 'The frequency at which an image band has the same power as the added noise, so its SNR equals one. Bands below the cutoff are still recoverable at that noise level and bands above it are drowned.',
    where: '/course/10b-diffusion-at-scale#a-spectral-view-of-diffusion',
  },
  {
    id: 'spectral-autoregression',
    term: 'Spectral autoregression',
    def: 'The view that a diffusion sampler generates coarse frequency bands first and finer bands later, each conditioned on the bands already fixed, like an autoregressive model over frequency instead of over pixels.',
    where: '/course/10b-diffusion-at-scale#a-spectral-view-of-diffusion',
  },
  {
    id: 'schedule-shift',
    term: 'Resolution-dependent schedule shift',
    aka: ['timestep shift', 'noise schedule shift'],
    def: 'Moving the noise schedule toward more noise as resolution grows, because the same per-pixel noise destroys less of a bigger image. The shift is chosen so the same band of content is destroyed at the matching time.',
    where: '/course/10b-diffusion-at-scale#a-spectral-view-of-diffusion',
  },
  {
    id: 'empirical-denoiser',
    term: 'Empirical denoiser',
    aka: ['optimal denoiser on a finite set'],
    def: 'The exact minimizer of the denoising loss when the data is a finite training set: a softmax-weighted average of the training points. It snaps every sample to a training image as the noise falls.',
    where: '/course/10b-diffusion-at-scale#why-diffusion-models-generalize',
  },
  {
    id: 'diffusion-memorization',
    term: 'Memorization (diffusion models)',
    aka: ['training data extraction'],
    def: 'A trained generator that reproduces near-copies of individual training images. It is the loss minimum for a finite set, so avoiding it depends on data size, training length and what the network cannot fit.',
    where: '/course/10b-diffusion-at-scale#why-diffusion-models-generalize',
  },
  {
    id: 'geometry-adaptive-basis',
    term: 'Geometry-adaptive harmonic basis',
    aka: ['GAHB'],
    def: 'The set of directions a trained denoiser shrinks along, which adapts to the contours and smooth regions of the particular noisy image. The denoiser keeps coefficients above the noise level and shrinks the rest.',
    where: '/course/10b-diffusion-at-scale#why-diffusion-models-generalize',
  },
  {
    id: 'nn-memorization-test',
    term: 'Nearest-neighbour memorization test',
    def: 'Measuring, for each generated sample, the distance to its closest training example in pixel or feature space and looking at the small-distance tail. A healthy mean can hide a few percent of exact copies.',
    where: '/course/10b-diffusion-at-scale#in-practice-resolution-data-and-memorization',
  },
]
