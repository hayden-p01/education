import type { Intuition } from '../types'
import {
  ColumnsAreAPerpendicularRulerSetPicture,
  OrthogonalIsARigidMovePicture,
  QrIsTheBookkeepingPicture,
  QrMakesLeastSquaresABackSubstitutionPicture,
  StraightenByRemovingShadowsPicture,
  ThreeNumbersAreEnoughPicture,
  TransposeReadsTheCoordinatesPicture,
  TurnOrMirrorPicture,
  TurnOrderMattersPicture,
} from './m08Pictures'

const LESSON = '/course/08-orthogonal-matrices'

export const intuitions: Intuition[] = [
  {
    id: 'orthogonal-is-a-rigid-move',
    name: 'An orthogonal matrix is a rigid move',
    lesson: LESSON,
    summary: 'A map that keeps every length and every angle moves the plane like a solid object. It can turn or flip it, but it never stretches, squashes or shears it. Such a map is called orthogonal.',
    builds: ['columns-are-landing-spots', 'cosine-keeps-only-direction'],
    Picture: OrthogonalIsARigidMovePicture,
  },
  {
    id: 'columns-are-a-perpendicular-ruler-set',
    name: 'The columns are a set of perpendicular unit rulers',
    lesson: LESSON,
    summary: 'Because the grid arrows have length 1 and meet at a right angle, so do their landing points, the columns. Q transpose Q is the table of dot products of the columns, and for such rulers it is the identity table.',
    builds: ['orthogonal-is-a-rigid-move', 'unit-vector-is-a-ruler', 'normal-equations-are-dot-products'],
    Picture: ColumnsAreAPerpendicularRulerSetPicture,
  },
  {
    id: 'turn-or-mirror',
    name: 'The only rigid moves are turns and mirrors',
    lesson: LESSON,
    summary: 'Every orthogonal matrix has determinant plus one, a turn, or minus one, a mirror that flips handedness. A mirror across a unit vector v is the identity minus twice the shadow on v.',
    builds: ['orthogonal-is-a-rigid-move', 'sign-is-orientation', 'projection-is-the-closest-point'],
    Picture: TurnOrMirrorPicture,
  },
  {
    id: 'transpose-reads-the-coordinates',
    name: 'The transpose reads the coordinates, so it is the inverse',
    lesson: LESSON,
    summary: 'The rows of Q transpose are the rulers, so Q transpose b is the dot of b with each ruler: the coordinates of b along them. Q rebuilds b from those coordinates, so reading and rebuilding undo each other and the inverse is free.',
    builds: ['columns-are-a-perpendicular-ruler-set', 'unit-vector-is-a-ruler', 'inverse-undoes-the-map'],
    Picture: TransposeReadsTheCoordinatesPicture,
  },
  {
    id: 'straighten-by-removing-shadows',
    name: 'Straighten a basis by removing shadows',
    lesson: LESSON,
    summary: 'Keep the first arrow, then from each new arrow remove its shadows on the unit arrows already built. What is left stands at a right angle to all of them, and scaling it to length 1 gives the next ruler.',
    builds: ['columns-are-a-perpendicular-ruler-set', 'best-miss-is-perpendicular'],
    Picture: StraightenByRemovingShadowsPicture,
  },
  {
    id: 'qr-is-the-bookkeeping',
    name: 'QR is the bookkeeping of the straightening',
    lesson: LESSON,
    summary: 'Q holds the straightened unit arrows and R holds the shadows and lengths removed along the way. So A equals Q times R says the columns of A, written as coordinates along the new rulers, and R is triangular because each arrow only needed the ones before it.',
    builds: ['straighten-by-removing-shadows', 'ax-mixes-columns', 'lu-is-saved-elimination'],
    Picture: QrIsTheBookkeepingPicture,
  },
  {
    id: 'qr-makes-least-squares-a-back-substitution',
    name: 'QR turns least squares into a back-substitution',
    lesson: LESSON,
    summary: 'With A equal to Q times R the normal equations collapse to R x-hat equals Q transpose b. Read b along the rulers, then solve the triangular system from the bottom row up, without ever forming A transpose A or squaring the conditioning.',
    builds: ['qr-is-the-bookkeeping', 'transpose-reads-the-coordinates', 'normal-equations-are-dot-products', 'parallel-columns-swing-coefficients'],
    Picture: QrMakesLeastSquaresABackSubstitutionPicture,
  },
  {
    id: 'turn-order-matters',
    name: 'In 3D the order of two turns matters',
    lesson: LESSON,
    summary: 'A rotation moves the axes that the next turn is measured against, so turning about x and then z ends somewhere different from z and then x. In the plane every turn shares one axis, which is why order did not matter there.',
    builds: ['turn-or-mirror', 'order-matters', 'product-is-composition'],
    Picture: TurnOrderMattersPicture,
  },
  {
    id: 'three-numbers-are-enough',
    name: 'Three numbers are enough for a 3D rotation',
    lesson: LESSON,
    summary: 'A rotation of 3D space is fixed by an axis (two numbers) and an angle (one number), however many entries you store. No single flat triple of numbers covers every rotation smoothly, which is why matrices, axis and angle, Euler angles and quaternions each exist.',
    builds: ['turn-or-mirror', 'columns-are-a-perpendicular-ruler-set'],
    Picture: ThreeNumbersAreEnoughPicture,
  },
]
