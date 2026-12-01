import type { Group } from './types'

export type AreaMeta = {
  group: Group
  /** URL prefix, no trailing slash */
  base: string
  label: string
  /** short eyebrow text */
  kicker: string
  /** one-paragraph description for cards and the overview page */
  blurb: string
  /** longer lede for the deep-dive overview route */
  lede?: string
}

export const AREAS: Record<Group, AreaMeta> = {
  course: {
    group: 'course',
    base: '/course',
    label: 'Course',
    kicker: 'A mini course in ten modules',
    blurb:
      'High-performance computing for AI engineers, from one scalar core up to GPU clusters, Triton kernels and custom inference chips.',
  },
  mindset: {
    group: 'mindset',
    base: '/deep/mindset',
    label: 'Thinking in Threads and Tiles',
    kicker: 'Deep dive 1 · CUDA C++ and Triton',
    blurb:
      'The CUDA and Triton mental model: who owns which data, how it is staged, how threads cooperate. Threads, warps, blocks and tiles side by side.',
    lede:
      'Writing a GPU kernel is mostly a thinking problem. This page builds the mental model from hardware facts up to a checklist you can run before every kernel: three decisions (ownership, staging, cooperation), the same four patterns solved in CUDA and in Triton, and the tools to debug them. It assumes modules 06 and 07 of the course.',
  },
  matmul: {
    group: 'matmul',
    base: '/deep/matmul',
    label: 'Matmul, Kernel by Kernel',
    kicker: 'Deep dive 2 · matrix multiply',
    blurb:
      'An SGEMM optimization ladder from the naive kernel to warptiling and Tensor Cores, then the same problem in Triton.',
    lede:
      'Take one FP32 matrix multiply and make it fast in eight steps, from one thread per output element to a warp-tiled kernel. Then cross over to Tensor Cores and Triton. Every kernel has an animation of which threads load and compute which elements, plus the memory-traffic arithmetic that explains the speedup.',
  },
  flash: {
    group: 'flash',
    base: '/deep/flash',
    label: 'FlashAttention, Step by Step',
    kicker: 'Deep dive 3',
    blurb: 'Online softmax, the tiled algorithm, a Triton kernel, and what FlashAttention-2 and 3 change.',
    lede:
      'Derive the online softmax, tile attention so the N×N matrix never touches HBM, write the forward pass in Triton, then see what FlashAttention-2 and -3 changed and why. Every step has a stepper or an animation you can drive.',
  },
}

export const GROUP_ORDER: Group[] = ['course', 'mindset', 'matmul', 'flash']
