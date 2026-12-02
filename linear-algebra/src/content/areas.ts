import type { Group } from './types'

export type AreaMeta = {
  group: Group
  /** URL prefix, no trailing slash */
  base: string
  label: string
  /** short eyebrow text */
  kicker: string
  /** one-paragraph description for cards */
  blurb: string
}

export const AREAS: Record<Group, AreaMeta> = {
  course: {
    group: 'course',
    base: '/course',
    label: 'Course',
    kicker: 'A course in twenty-four short lessons',
    blurb:
      'Linear algebra for AI engineers, picture first: what a matrix does to space, why least squares and the SVD work, and how derivatives become matrices inside every optimizer and every backward pass.',
  },
  deep: {
    group: 'deep',
    base: '/deep',
    label: 'Deep dives',
    kicker: 'Bridges to computer vision and AI',
    blurb: 'Three bridges that take one object apart with the whole toolkit: the camera matrix, the Fourier basis and a neural network.',
  },
}

export const GROUP_ORDER: Group[] = ['course', 'deep']

export const PARTS: { part: 1 | 2 | 3 | 4; label: string }[] = [
  { part: 1, label: 'What a matrix is' },
  { part: 2, label: 'Length, angle and best fits' },
  { part: 3, label: 'The structure inside a matrix' },
  { part: 4, label: 'Calculus meets linear algebra' },
]
