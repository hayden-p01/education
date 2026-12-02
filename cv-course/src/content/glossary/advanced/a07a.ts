import type { GlossaryTerm } from '../types'

/** Terms first defined in advanced lesson 07a. Owned by the writer of that lesson. */
export const terms: GlossaryTerm[] = [
  {
    id: 'flow-constraint-line',
    term: 'Optical flow constraint',
    aka: ['constraint line', 'brightness constancy equation'],
    def: 'The single linear equation Ix u + Iy v + It = 0 that brightness constancy gives at each pixel. In the (u, v) plane it is a line, so one pixel cannot fix both components of the flow.',
    where: '/course/07a-optical-flow#brightness-constancy-and-the-motion-field',
  },
  {
    id: 'flow-normal-flow',
    term: 'Normal flow',
    def: 'The component of the motion along the image gradient, equal to minus It divided by the gradient length. It is the only part of the flow that a single pixel or an edge can reveal.',
    where: '/course/07a-optical-flow#brightness-constancy-and-the-motion-field',
  },
  {
    id: 'flow-motion-field',
    term: 'Motion field',
    def: 'The projection of the true 3D velocities of scene points onto the image. It differs from optical flow, the motion of brightness patterns, under lighting changes and on featureless or specular surfaces.',
    where: '/course/07a-optical-flow#brightness-constancy-and-the-motion-field',
  },
  {
    id: 'flow-motion-vector',
    term: 'Motion vector (video codec)',
    aka: ['block motion vector'],
    def: 'The offset stored by a video codec to say which block of an already coded frame predicts the current block. The encoder finds it by searching a bounded window, and the decoder only applies it.',
    where: '/course/07a-optical-flow#brightness-constancy-and-the-motion-field',
  },
  {
    id: 'flow-coarse-to-fine',
    term: 'Coarse-to-fine flow',
    aka: ['pyramidal flow'],
    def: 'Estimating flow on an image pyramid from the smallest image to the full size, doubling and refining the estimate at each level, so that a large motion looks small at the top.',
    where: '/course/07a-optical-flow#coarse-to-fine-flow-and-cost-volumes',
  },
  {
    id: 'flow-warping',
    term: 'Warping by flow',
    aka: ['backward warping'],
    def: 'Resampling the second frame at each pixel position plus its flow so that it lines up with the first frame. What remains different between the two is the residual motion still to estimate.',
    where: '/course/07a-optical-flow#coarse-to-fine-flow-and-cost-volumes',
  },
  {
    id: 'flow-all-pairs-correlation',
    term: 'All-pairs correlation volume',
    def: 'The array of dot products between every feature vector of the first frame and every feature vector of the second, of size H x W x H x W. RAFT computes it once and reads small neighbourhoods of it at each iteration.',
    where: '/course/07a-optical-flow#raft-and-learned-flow',
  },
  {
    id: 'flow-recurrent-update',
    term: 'Recurrent flow update',
    aka: ['iterative refinement'],
    def: 'Refining flow by repeatedly looking up matches around the current estimate and adding a predicted correction. RAFT uses a gated recurrent unit for the correction and trades more iterations for more accuracy.',
    where: '/course/07a-optical-flow#raft-and-learned-flow',
  },
  {
    id: 'flow-endpoint-error',
    term: 'End-point error',
    aka: ['EPE'],
    def: 'The average length of the difference between the estimated flow vector and the true one, in pixels. It is the standard accuracy measure for optical flow.',
    where: '/course/07a-optical-flow#raft-and-learned-flow',
  },
  {
    id: 'flow-forward-backward-check',
    term: 'Forward-backward consistency check',
    def: 'A test that follows the forward flow and then the backward flow from where it lands. If the round trip misses the start by more than about a pixel, the flow there is unreliable, as at occlusions.',
    where: '/course/07a-optical-flow#in-practice-choosing-a-flow-method',
  },
]
