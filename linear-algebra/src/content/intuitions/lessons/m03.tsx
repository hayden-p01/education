import type { Intuition } from '../types'
import {
  AreaHidesShapePicture,
  DetIsAreaScalePicture,
  ScaleFactorsMultiplyPicture,
  ShearsKeepAreaPicture,
  SignIsOrientationPicture,
  ZeroMeansSquashedPicture,
} from './m03Pictures'

const LESSON = '/course/03-determinant'

export const intuitions: Intuition[] = [
  {
    id: 'det-is-area-scale',
    name: 'The determinant is the area scale factor',
    lesson: LESSON,
    summary: 'A linear map turns every tiny grid square into the same parallelogram, so one number scales the area of every region, a circle, a cat or a food blob. That number is the determinant, the area of the unit square after the map.',
    builds: ['columns-are-landing-spots', 'linear-keeps-grid-straight'],
    Picture: DetIsAreaScalePicture,
  },
  {
    id: 'sign-is-orientation',
    name: 'The sign says whether the page flipped',
    lesson: LESSON,
    summary: 'Walk from the first landing arrow to the second. If the walk is still counter-clockwise the picture was kept, and if it is clockwise the picture was mirrored and the determinant is negative. To change sign you must pass through zero.',
    builds: ['det-is-area-scale'],
    Picture: SignIsOrientationPicture,
  },
  {
    id: 'zero-means-squashed',
    name: 'Zero means a direction was crushed',
    lesson: LESSON,
    summary: 'A zero determinant means the parallelogram collapsed to a segment. A whole line of inputs lands on one point, so the map cannot be undone and it misses most outputs.',
    builds: ['det-is-area-scale', 'no-wasted-arrow', 'tall-lifts-wide-flattens'],
    Picture: ZeroMeansSquashedPicture,
  },
  {
    id: 'scale-factors-multiply',
    name: 'Area factors multiply along a chain',
    lesson: LESSON,
    summary: 'If one map scales area by 2 and the next by 3, the chain scales it by 6, in either order, even though the two orders are different maps. Undoing a map divides the factor.',
    builds: ['det-is-area-scale', 'product-is-composition'],
    Picture: ScaleFactorsMultiplyPicture,
  },
  {
    id: 'shears-keep-area',
    name: 'Shears keep area, so the pivots hold the determinant',
    lesson: LESSON,
    summary: 'Sliding layers sideways keeps base and height, so a shear keeps area. Elimination is a chain of shears that ends at a triangular matrix, whose area is the product of its diagonal, the pivots.',
    builds: ['scale-factors-multiply'],
    Picture: ShearsKeepAreaPicture,
  },
  {
    id: 'area-hides-shape',
    name: 'Area hides the shape',
    lesson: LESSON,
    summary: 'The determinant multiplies all the stretches together, so a needle and a disc can have the same area. A huge stretch can hide next to a tiny squeeze, and a harmless uniform shrink can have a tiny determinant.',
    builds: ['det-is-area-scale'],
    Picture: AreaHidesShapePicture,
  },
]
