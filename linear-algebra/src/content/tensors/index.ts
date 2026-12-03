import { lazy } from 'react'
import { heads } from '../slug'
import type { RouteEntry } from '../types'

// Core lesson 02T sits between 02 and 03 (order 2.5) so that no existing route or number changes.
export const entries: RouteEntry[] = [
  {
    path: '/course/02t-arrays-and-tensors',
    upgraded: true,
    group: 'course',
    order: 2.5,
    number: '02T',
    title: 'Arrays and tensors in code',
    short: 'Arrays and tensors',
    chips: ['shapes and axes', 'broadcasting', 'strides', 'einsum', 'NCHW'],
    goal: 'Read any tensor shape as a list of axes with meanings, predict what broadcasting, reshape, permute and matmul do to it, and translate between course notation and NumPy or PyTorch code.',
    part: 1,
    prereqs: ['/course/02-matrix-as-function'],
    related: ['/course/01-vectors-and-spaces', '/course/15a-matrix-gradients', '/deep/neural-networks'],
    cv: ['/course/01-2-calibration-and-back-projection', '/course/04-1-convolutional-networks', '/course/11-shipping-vision'],
    headings: heads(
      'Shapes, axes and memory',
      'Broadcasting and the silent bug',
      'Reshape, view, permute and contiguity',
      'Matmul, batches and einsum',
      'Image layouts: NCHW and HWC',
    ),
    Component: lazy(() => import('./pages/M02tArraysAndTensors')),
  },
]
