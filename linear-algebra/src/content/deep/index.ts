import { lazy } from 'react'
import { heads } from '../slug'
import type { RouteEntry } from '../types'

export const entries: RouteEntry[] = [
  {
    path: '/deep/camera-matrix',
    group: 'deep',
    order: 1,
    number: 'D1',
    title: "The camera matrix",
    chips: ["P = K[R|t]", "null space", "RQ", "DLT"],
    goal: "Take the 3\u00d74 camera matrix apart with the course's tools: a chain of maps, a null space that is the camera center, an RQ factorization that returns K and R, and an SVD that estimates P from points.",
    prereqs: ["/course/05a-column-and-null-space", "/course/08-orthogonal-matrices", "/course/09-change-of-basis", "/course/12b-using-the-svd"],
    related: ["/course/14-derivative-is-linear", "/course/16b-gauss-newton-and-lm"],
    cv: ["/course/01-1-the-camera-model", "/course/03-1-two-view-geometry", "/course/03-2-stereo-sfm-and-slam", "/deep/food/03-metric-scale", "/course/07b-tracking-and-3d-from-motion", "/course/08a-differentiable-rendering", "/course/10d-3d-from-generative-priors"],
    headings: heads("P = K[R|t] as a chain of maps", "The camera center is the null space of P", "Pulling P apart with RQ", "Estimating P from points", "The Jacobian of projection"),
    Component: lazy(() => import('./pages/D1CameraMatrix')),
  },
  {
    path: '/deep/fourier',
    group: 'deep',
    order: 2,
    number: 'D2',
    title: "Fourier as a change of basis",
    chips: ["DFT matrix", "circulant", "convolution"],
    goal: "See the discrete Fourier transform as a change to an orthogonal basis of complex exponentials, and see why that basis diagonalizes every convolution.",
    prereqs: ["/course/08-orthogonal-matrices", "/course/09-change-of-basis", "/course/10b-eigenvalues-in-action"],
    related: ["/course/06-dot-products-and-projection"],
    cv: ["/course/02-1-filters-and-edges", "/course/02a-1-fourier-and-aliasing", "/course/10b-diffusion-at-scale"],
    headings: heads("Signals as vectors: the DFT matrix", "Shifts and their eigenvectors", "Convolution is a circulant matrix", "Why Fourier diagonalizes convolution", "The FFT: a fast change of basis"),
    Component: lazy(() => import('./pages/D2Fourier')),
  },
  {
    path: '/deep/neural-networks',
    group: 'deep',
    order: 3,
    number: 'D3',
    title: "A neural network as linear maps",
    chips: ["layers", "attention", "LoRA"],
    goal: "Read a network as a stack of linear maps with bends between them, see attention as three matrix products and a softmax, and see where low-rank structure lets you adapt a model cheaply.",
    prereqs: ["/course/02-matrix-as-function", "/course/13-pca-and-low-rank", "/course/15b-backprop"],
    related: ["/course/06-dot-products-and-projection", "/course/17-numerics"],
    cv: ["/course/04-1-convolutional-networks", "/course/09-vision-language-models", "/course/10-generative-world-models", "/course/10b-diffusion-at-scale"],
    headings: heads("A layer is a linear map plus a bend", "Attention as matrix products", "Directions in activation space", "Low-rank adapters in practice", "Keeping the maps well conditioned"),
    Component: lazy(() => import('./pages/D3NeuralNetworks')),
  },
]
