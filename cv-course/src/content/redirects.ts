// Routes that were split into parts (2026-12 restructuring). Every old URL still works: it redirects to the
// part that holds the linked heading, or to part 1. Progress saved under an old route migrates to its parts
// (see app/progress.ts). scripts/postbuild.mjs reads the `from:` routes here to emit a static page for each.

export type SplitRoute = { from: string; parts: string[] }

export const SPLIT_ROUTES: SplitRoute[] = [
  { from: '/course/01-image-formation', parts: ['/course/01-1-the-camera-model', '/course/01-2-calibration-and-back-projection'] },
  { from: '/course/02-classical-vision', parts: ['/course/02-1-filters-and-edges', '/course/02-2-features-and-homography'] },
  { from: '/course/03-multi-view-geometry', parts: ['/course/03-1-two-view-geometry', '/course/03-2-stereo-sfm-and-slam'] },
  { from: '/course/04-learning-to-see', parts: ['/course/04-1-convolutional-networks', '/course/04-2-transformers-and-pretraining'] },
  { from: '/course/05-detection-counting', parts: ['/course/05-1-how-detectors-work', '/course/05-2-measuring-and-counting'] },
  { from: '/course/06-segmentation', parts: ['/course/06-1-segmentation-models', '/course/06-2-segment-anything'] },
  { from: '/course/07-video-motion-pose', parts: ['/course/07-1-motion-and-tracking', '/course/07-2-pose-and-action'] },
  { from: '/course/08-depth-and-3d', parts: ['/course/08-1-depth-and-point-clouds', '/course/08-2-neural-3d'] },
  { from: '/course/02a-signals-and-frequency', parts: ['/course/02a-1-fourier-and-aliasing', '/course/02a-2-pyramids-and-resizing'] },
  { from: '/course/10e-embodied-vision', parts: ['/course/10e-1-closed-loop-and-behavior-cloning', '/course/10e-2-generative-policies'] },
]

const byFrom = new Map(SPLIT_ROUTES.map((r) => [r.from, r.parts]))

/** The parts an old route was split into, or undefined when `path` was not split. */
export const splitParts = (path: string): string[] | undefined => byFrom.get(path.replace(/\/$/, ''))
