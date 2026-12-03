import type { Intuition } from '../types'
import { BatchMatmulPicture, BroadcastRightPicture, EinsumPicture, MemoryLinePicture, PermutePicture, ShapeAxesPicture, ShapeEvidencePicture, ViewPicture } from './m02tPictures'

const lesson = '/course/02t-arrays-and-tensors'

export const intuitions: Intuition[] = [
  {
    id: 'shape-is-named-axes',
    name: 'A shape is a list of named axes',
    lesson,
    summary:
      'Read (32, 3, 224, 224) as N, C, H, W before anything else: 32 images, 3 colours, 224 rows, 224 columns. Every operation then becomes a statement about axes, such as sum over C or keep N.',
    builds: ['data-is-a-point'],
    Picture: ShapeAxesPicture,
  },
  {
    id: 'memory-is-one-line',
    name: 'Memory is one flat line',
    lesson,
    summary:
      'An array is one flat line of numbers plus a rule for reading it. The strides say how far to jump along the line for one step on each axis, so an element sits at the sum of its indices times the strides.',
    builds: ['shape-is-named-axes'],
    Picture: MemoryLinePicture,
  },
  {
    id: 'view-is-a-new-reading',
    name: 'A view is a new reading of the same line',
    lesson,
    summary:
      'Transpose, slicing and broadcasting do not move numbers. They give the same buffer a new shape and new strides, so they cost nothing and a write through one name shows up in the other.',
    builds: ['memory-is-one-line'],
    Picture: ViewPicture,
  },
  {
    id: 'broadcast-aligns-right',
    name: 'Broadcasting lines shapes up from the right',
    lesson,
    summary:
      'Write the two shapes one above the other, aligned on the right. Each pair of axes must be equal or one of them must be 1, and an axis of size 1 stretches to match the other.',
    builds: ['shape-is-named-axes'],
    Picture: BroadcastRightPicture,
  },
  {
    id: 'shape-is-the-evidence',
    name: 'The result shape is the only evidence',
    lesson,
    summary:
      'Broadcasting never asks what you meant, so a wrong but legal shape runs without an error. The shape of the result, and an assert on it, is the only way to see the bug.',
    builds: ['broadcast-aligns-right'],
    Picture: ShapeEvidencePicture,
  },
  {
    id: 'einsum-names-axes',
    name: 'einsum names every axis with a letter',
    lesson,
    summary:
      'Give each axis of each input a letter and write the letters you want to keep after the arrow. Any letter missing from the output is summed over, so the string says what the product keeps and what it adds up.',
    builds: ['rows-are-measurements', 'ax-mixes-columns'],
    Picture: EinsumPicture,
  },
  {
    id: 'matmul-batches-leading-axes',
    name: 'Matmul multiplies the last two axes, the rest are a batch',
    lesson,
    summary:
      'The @ operator is the matrix product of lesson 02 on the last two axes. Every axis in front is a batch: one independent product for each leading index.',
    builds: ['product-is-composition', 'shape-is-named-axes'],
    Picture: BatchMatmulPicture,
  },
  {
    id: 'permute-not-reshape',
    name: 'Changing image layout is a permute, not a reshape',
    lesson,
    summary:
      'Going from height, width, channels to channels, height, width moves axes, so each pixel keeps its colours together. A reshape only re-cuts the same line and scrambles the image while keeping the shape you asked for.',
    builds: ['view-is-a-new-reading'],
    Picture: PermutePicture,
  },
]
