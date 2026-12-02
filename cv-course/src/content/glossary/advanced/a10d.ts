import type { GlossaryTerm } from '../types'

/** Terms first defined in advanced lesson 10d. Owned by the writer of that lesson. */
export const terms: GlossaryTerm[] = [
  {
    id: 'scene-prior',
    term: 'Scene prior',
    aka: ['3D prior'],
    def: 'What is believed about plausible scenes before looking at any image, such as typical shapes and smooth surfaces. In few-view 3D it supplies what the cameras did not see.',
    where: '/course/10d-3d-from-generative-priors#why-few-view-3d-needs-priors',
  },
  {
    id: 'map-estimate',
    term: 'MAP estimate',
    aka: ['maximum a posteriori'],
    def: 'The single most probable scene given the images and a prior: the minimizer of the data term plus the prior term. It returns one answer, not the set of plausible ones.',
    where: '/course/10d-3d-from-generative-priors#why-few-view-3d-needs-priors',
  },
  {
    id: 'posterior-sampling',
    term: 'Posterior sampling',
    def: 'Drawing scenes in proportion to how probable they are given the images. Each draw is one plausible completion, and the spread across draws shows what the images leave undetermined.',
    where: '/course/10d-3d-from-generative-priors#why-few-view-3d-needs-priors',
  },
  {
    id: 'pointmap-confidence',
    term: 'Pointmap',
    def: 'An image-sized grid that stores a 3D point in a shared frame for every pixel, usually with a per-pixel confidence. It carries the same information as depth plus camera pose.',
    where: '/course/10d-3d-from-generative-priors#global-inference-feed-forward-reconstruction',
  },
  {
    id: 'light-field-inference',
    term: 'Light field inference',
    def: 'Rendering a new view by mapping each ray directly to a colour with a network, without building or marching through explicit 3D geometry.',
    where: '/course/10d-3d-from-generative-priors#light-field-inference',
  },
  {
    id: 'plucker-ray',
    term: 'Plücker ray coordinates',
    aka: ['Plucker coordinates'],
    def: 'A 6-number description of a ray as its direction and the cross product of any point on it with the direction. It is unchanged when the point slides along the line, so it names the line itself.',
    where: '/course/10d-3d-from-generative-priors#light-field-inference',
  },
  {
    id: 'score-distillation',
    term: 'Score distillation sampling (SDS)',
    aka: ['SDS'],
    def: 'Optimizing 3D scene parameters so renders look likely to a frozen 2D diffusion model, using the difference between predicted and added noise as the gradient and skipping the denoiser Jacobian.',
    where: '/course/10d-3d-from-generative-priors#score-distillation',
  },
  {
    id: 'janus-problem',
    term: 'Janus problem',
    def: 'A failure of text-to-3D by distillation where the object shows its front, such as a face, on several sides, because the 2D prior has no notion of consistency across views.',
    where: '/course/10d-3d-from-generative-priors#score-distillation',
  },
]
