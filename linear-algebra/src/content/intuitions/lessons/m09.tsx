import type { Intuition } from '../types'
import {
  AFrameIsABasisPlusAnOriginPicture,
  AGoodBasisMakesAMapSimplePicture,
  BTurnsBCoordinatesIntoStandardPicture,
  CameraCenterIsNotTPicture,
  ChangeMatricesChainPicture,
  CoordinatesDescribeOneArrowPicture,
  LabelsCancelPicture,
  OneMapManyMatricesPicture,
} from './m09Pictures'

const LESSON = '/course/09-change-of-basis'

export const intuitions: Intuition[] = [
  {
    id: 'coordinates-describe-one-arrow',
    name: 'Coordinates describe one arrow, they are not the arrow',
    lesson: LESSON,
    summary: 'An arrow is one thing, and each grid describes it with its own list of numbers. Change the grid and the numbers change, while the arrow never moves.',
    builds: ['coordinates-are-a-choice', 'basis-is-recipe'],
    Picture: CoordinatesDescribeOneArrowPicture,
  },
  {
    id: 'b-turns-b-coordinates-into-standard',
    name: 'B turns B-coordinates into standard ones',
    lesson: LESSON,
    summary: 'The columns of B are the new grid arrows written in the old grid, so B takes a list of steps along them and returns the arrow in the old grid. Going the other way, from the arrow to its steps, needs B inverse.',
    builds: ['coordinates-describe-one-arrow', 'columns-are-landing-spots', 'ax-mixes-columns', 'inverse-undoes-the-map'],
    Picture: BTurnsBCoordinatesIntoStandardPicture,
  },
  {
    id: 'change-matrices-chain-right-to-left',
    name: 'Change matrices chain through the standard grid, right to left',
    lesson: LESSON,
    summary: 'To go from B-coordinates to C-coordinates, first turn them into standard coordinates with B, then into C-coordinates with C inverse. The product C inverse times B reads right to left, like any composition.',
    builds: ['b-turns-b-coordinates-into-standard', 'product-is-composition', 'transpose-reads-the-coordinates'],
    Picture: ChangeMatricesChainPicture,
  },
  {
    id: 'one-map-many-matrices',
    name: 'One map has a different matrix in every grid',
    lesson: LESSON,
    summary: 'A matrix is a map written in one particular grid. In a new grid the same map has the matrix B inverse A B: translate in, act, translate back. Area scaling, trace and rank do not depend on the grid.',
    builds: ['matrix-is-a-function', 'columns-are-landing-spots', 'change-matrices-chain-right-to-left', 'scale-factors-multiply'],
    Picture: OneMapManyMatricesPicture,
  },
  {
    id: 'a-good-basis-makes-a-map-simple',
    name: 'A well-chosen grid makes a map simple',
    lesson: LESSON,
    summary: 'If the grid arrows are only stretched by the map, its matrix in that grid is diagonal and every coordinate evolves on its own. Then powers of the map are powers of the diagonal entries.',
    builds: ['one-map-many-matrices'],
    Picture: AGoodBasisMakesAMapSimplePicture,
  },
  {
    id: 'a-frame-is-a-basis-plus-an-origin',
    name: 'A frame is a basis plus an origin',
    lesson: LESSON,
    summary: 'A world, object or camera frame fixes both the directions and the place where the numbers start. Changing frame is a change of basis plus a shift of origin, x_new = R x_old + t when the grids are rigid.',
    builds: ['b-turns-b-coordinates-into-standard', 'inverse-undoes-the-map', 'transpose-reads-the-coordinates'],
    Picture: AFrameIsABasisPlusAnOriginPicture,
  },
  {
    id: 'labels-cancel',
    name: 'Name transforms T_a_from_b and the labels cancel',
    lesson: LESSON,
    summary: 'Write each transform so its name says which frame goes in and which comes out. In a product the touching labels must match and disappear, and the inverse swaps the two names.',
    builds: ['change-matrices-chain-right-to-left', 'a-frame-is-a-basis-plus-an-origin'],
    Picture: LabelsCancelPicture,
  },
  {
    id: 'camera-center-is-not-t',
    name: 'The camera center is not t',
    lesson: LESSON,
    summary: 'In x_cam = R x_world + t, the vector t is where the world origin appears in the camera frame. The camera sits at the world point that maps to the camera origin, which is minus R transpose times t.',
    builds: ['a-frame-is-a-basis-plus-an-origin', 'inverse-undoes-the-map'],
    Picture: CameraCenterIsNotTPicture,
  },
]
