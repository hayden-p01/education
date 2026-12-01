// Route table for course-b. Content agents: keep one entry per page; fill in `headings` to match your <H3>s.
import { lazy } from 'react'
import { heads } from '../slug'
import type { RouteEntry } from '../types'

export const entries: RouteEntry[] = [
  {
    path: "/course/06-cuda",
    group: "course",
    order: 6,
    number: "06",
    title: "GPUs and CUDA",
    short: "GPUs & CUDA",
    chips: ["Flynn: SIMT (SIMD in disguise)", "grids, blocks, warps", "shared memory", "coalescing", "Tensor Cores"],
    goal: "A processor designed for throughput instead of latency. Learn the execution model, the memory hierarchy, and write the tiled matmul that every GPU kernel descends from.",
    headings: heads("The idea: spend transistors on throughput", "The execution model", "Code: the complete first program", "The memory rules that matter", "Matmul on the GPU: naive, then tiled", "The road to cuBLAS speed"),
    Component: lazy(() => import('./pages/Module06')),
  },
  {
    path: "/course/07-triton",
    group: "course",
    order: 7,
    number: "07",
    title: "Tiles, CUTLASS and Triton",
    short: "Tiles & Triton",
    chips: ["Block-level SPMD", "kernel fusion", "FlashAttention", "torch.compile"],
    goal: "Peak-speed CUDA takes hundreds of details. The ML world raised the abstraction from the thread to the tile, which keeps most of the speed at a fraction of the effort.",
    headings: heads("Why the abstraction moved", "Code: vector add in Triton", "Fusion: the main win", "Matmul in Triton", "How Triton compiles", "FlashAttention: fusion taken to its limit", "The rest of the tile family"),
    Component: lazy(() => import('./pages/Module07')),
  },
  {
    path: "/course/08-ai-silicon",
    group: "course",
    order: 8,
    number: "08",
    title: "AI silicon: TPUs, systolic arrays and ASICs",
    short: "AI silicon",
    chips: ["Domain-specific architectures", "systolic arrays", "XLA / JAX", "low precision", "inference chips"],
    goal: "When one workload dominates, build hardware for that workload. Understand the systolic array, the precision race, and why the newest chips are judged on memory bandwidth as much as FLOPs.",
    headings: heads("Why specialize?", "The systolic array", "The precision race", "Inference is a memory problem", "The landscape"),
    Component: lazy(() => import('./pages/Module08')),
  },
  {
    path: "/course/09-putting-it-together",
    group: "course",
    order: 9,
    number: "09",
    title: "Putting it together",
    chips: ["Every level at once", "capstone", "study plan"],
    goal: "One training step of a large language model touches every module in this course. Here is where each idea shows up, followed by a practical plan to make it stick.",
    headings: heads("One LLM training step, level by level", "A suggested 8-week plan", "Deep dives", "References"),
    Component: lazy(() => import('./pages/Module09')),
  },
]
