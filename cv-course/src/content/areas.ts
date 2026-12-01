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
    kicker: 'A course in twelve modules',
    blurb:
      'Computer vision for AI engineers: how cameras form images, the classical and learned tools that read them, the 3D and generative frontier, and what it takes to ship a vision system.',
  },
  shelf: {
    group: 'shelf',
    base: '/deep/shelf',
    label: 'Shelf product counting',
    kicker: 'Case study 1 · retail shelves',
    blurb: 'Count and identify packed products on retail shelves, then check them against the planogram.',
    lede:
      'Count every facing on a shelf photo, name each SKU, map the boxes onto the shelf plane, and compare the result with the planogram. Dense small objects, open-vocabulary and embedding-based recognition, and a homography do most of the work.',
  },
  fall: {
    group: 'fall',
    base: '/deep/fall',
    label: 'Fall detection',
    kicker: 'Case study 2 · video and pose',
    blurb: 'Detect falls from video with pose, tracking and a temporal classifier, and tune the alarm for real homes.',
    lede:
      'Turn a camera feed into a reliable fall alarm: find and track people, estimate their pose, classify short pose sequences, and pick an operating point that balances false alarms against missed falls. Privacy and on-device inference are design constraints, not afterthoughts.',
  },
  food: {
    group: 'food',
    base: '/deep/food',
    label: 'Food portion estimation',
    kicker: 'Case study 3 · geometry and depth',
    blurb: 'Estimate the grams on a plate from a phone photo: segmentation, metric scale, volume and density.',
    lede:
      'Go from one phone photo to grams per food item: segment and name each item, recover metric scale from depth and a reference object, integrate a height map into volume, and convert volume to mass. Every step leans on the camera model from module 01.',
  },
}

export const GROUP_ORDER: Group[] = ['course', 'shelf', 'fall', 'food']

export const PARTS: { part: 1 | 2 | 3; label: string }[] = [
  { part: 1, label: 'Foundations' },
  { part: 2, label: 'Learned perception' },
  { part: 3, label: 'Frontier' },
]
