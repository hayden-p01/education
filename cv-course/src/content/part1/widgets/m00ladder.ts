/** Task ladder: one synthetic scene, six output types. */
export type Rung = 'label' | 'boxes' | 'masks' | 'keypoints' | 'depth' | 'tracks'
export const RUNGS: Rung[] = ['label', 'boxes', 'masks', 'keypoints', 'depth', 'tracks']
export const RUNG_LABEL: Record<Rung, string> = {
  label: '1. Image label',
  boxes: '2. Boxes',
  masks: '3. Masks',
  keypoints: '4. Keypoints',
  depth: '5. Depth',
  tracks: '6. Tracks',
}

export const SCENE_W = 640
export const SCENE_H = 360

export type Obj = { id: number; name: string; shape: 'rect' | 'circle' | 'round'; cx: number; cy: number; w: number; h: number; depth: number; score: number }

/** Three simple shapes standing in for objects, with a metric depth Z in meters. */
export const OBJECTS: Obj[] = [
  { id: 1, name: 'cup', shape: 'round', cx: 130, cy: 215, w: 80, h: 110, depth: 1.1, score: 0.93 },
  { id: 2, name: 'box', shape: 'rect', cx: 320, cy: 225, w: 140, h: 100, depth: 1.9, score: 0.88 },
  { id: 3, name: 'ball', shape: 'circle', cx: 500, cy: 245, w: 100, h: 100, depth: 0.8, score: 0.97 },
]
export const NUM_FRAMES = 4

/** Object center at video frame f (0..3): the ball rolls right to left, the cup nudges right, the box stays. */
export function posAt(o: Obj, f: number): { cx: number; cy: number } {
  if (o.id === 3) return { cx: o.cx - 55 * f, cy: o.cy }
  if (o.id === 1) return { cx: o.cx + 14 * f, cy: o.cy }
  return { cx: o.cx, cy: o.cy }
}

export const boxOf = (o: Obj, f = 0): [number, number, number, number] => {
  const { cx, cy } = posAt(o, f)
  return [cx - o.w / 2, cy - o.h / 2, cx + o.w / 2, cy + o.h / 2]
}

/** Keypoints (x, y, visibility) per object. */
export function keypointsOf(o: Obj): [number, number, number][] {
  const [x1, y1, x2, y2] = boxOf(o)
  if (o.shape === 'circle') return [[o.cx, o.cy, 2], [o.cx, y1, 2], [x2, o.cy, 2], [o.cx, y2, 2], [x1, o.cy, 2]]
  if (o.shape === 'round') return [[x1, y1, 2], [x2, y1, 2], [x1, y2, 2], [x2, y2, 1]]
  return [[x1, y1, 2], [x2, y1, 2], [x1, y2, 2], [x2, y2, 2]]
}

/** Output sizes and a text description of what each rung returns. */
export function describeRung(r: Rung) {
  const n = OBJECTS.length
  const px = SCENE_W * SCENE_H
  switch (r) {
    case 'label':
      return { shape: 'probs: float32 (C,)  e.g. C = 3 scene tags', example: 'tabletop 0.87, kitchen 0.09, outdoor 0.04', numbers: 3, cost: 'one tag per image' }
    case 'boxes':
      return { shape: `boxes: N×4 float, xyxy pixels, plus scores (N,) and class ids (N,)   here N = ${n}`, example: OBJECTS.map((o) => `${o.name} ${o.score.toFixed(2)}`).join(', '), numbers: n * 6, cost: 'drag 4 corners per object' }
    case 'masks':
      return { shape: `masks: N×H×W bool (instances) or H×W int (semantic)   here ${n}×${SCENE_H}×${SCENE_W}`, example: 'one binary mask per object, same grid as the photo', numbers: n * px, cost: 'trace a polygon per object' }
    case 'keypoints':
      return { shape: `keypoints: N×K×3 float (x, y, visibility)   here K = 4, 4, 5`, example: 'corners and extreme points, visibility 0, 1 or 2', numbers: OBJECTS.reduce((s, o) => s + keypointsOf(o).length * 3, 0), cost: 'click K named points per object' }
    case 'depth':
      return { shape: `depth: H×W float32, meters, Z along the optical axis   here ${SCENE_H}×${SCENE_W}`, example: 'ball 0.8 m, cup 1.1 m, box 1.9 m, table 0.8 to 3.0 m', numbers: px, cost: 'needs a depth sensor or stereo, rarely hand labeled' }
    case 'tracks':
      return { shape: `tracks: per frame (frame, track_id, x1, y1, x2, y2)   here ${n} ids over ${NUM_FRAMES} frames`, example: 'the same id on the same object in every frame', numbers: n * NUM_FRAMES * 6, cost: 'labels on every frame, plus identity links' }
  }
}
