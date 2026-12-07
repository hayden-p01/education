import type { Intuition } from '../types'
import {
  BestMissIsPerpendicularPicture,
  CosineKeepsOnlyDirectionPicture,
  DotIsShadowTimesLengthPicture,
  ProjectingTwiceChangesNothingPicture,
  ProjectionComputesTheSplitPicture,
  ProjectionIsTheClosestPointPicture,
  RowIsAStackOfLevelLinesPicture,
  UnitVectorIsARulerPicture,
  UnrelatedIsNearlyPerpendicularPicture,
} from './m06Pictures'

const LESSON = '/course/06-dot-products-and-projection'

export const intuitions: Intuition[] = [
  {
    id: 'dot-is-shadow-times-length',
    name: 'The dot product is a shadow times a length',
    lesson: LESSON,
    summary: 'The dot product of a and b is the length of a times the signed length of the shadow b casts on a. Same direction gives a positive number, a right angle gives zero, opposite directions give a negative one.',
    builds: ['rows-are-measurements'],
    Picture: DotIsShadowTimesLengthPicture,
  },
  {
    id: 'unit-vector-is-a-ruler',
    name: 'Dotting with a unit vector reads a coordinate',
    lesson: LESSON,
    summary: 'A unit vector is a ruler of length 1 laid along one direction. Dotting a vector with it reads off how far the vector goes in that direction, which is how every ordinary coordinate is read.',
    builds: ['dot-is-shadow-times-length', 'coordinates-are-a-choice'],
    Picture: UnitVectorIsARulerPicture,
  },
  {
    id: 'projection-is-the-closest-point',
    name: 'The shadow is the closest point',
    lesson: LESSON,
    summary: 'Dropping a perpendicular from b onto a line lands on the point of the line nearest to b. Every other point on the line is the far end of a longer slanted segment.',
    builds: ['dot-is-shadow-times-length', 'span-is-reach'],
    Picture: ProjectionIsTheClosestPointPicture,
  },
  {
    id: 'projecting-twice-changes-nothing',
    name: 'Once on the line, projecting again changes nothing',
    lesson: LESSON,
    summary: 'The projection matrix reads right to left: measure along a, then rebuild along a. It has rank 1, and applying it twice equals applying it once, because the result already sits on the line.',
    builds: ['projection-is-the-closest-point'],
    Picture: ProjectingTwiceChangesNothingPicture,
  },
  {
    id: 'best-miss-is-perpendicular',
    name: 'The best miss stands at a right angle to the whole sheet',
    lesson: LESSON,
    summary: 'If the error had any shadow on a column of the sheet, sliding along that column would shorten it. So at the best point the error has zero dot product with every column, which is one equation per column.',
    builds: ['projection-is-the-closest-point', 'column-space-is-the-reach'],
    Picture: BestMissIsPerpendicularPicture,
  },
  {
    id: 'projection-computes-the-split',
    name: 'Projection computes the split of b',
    lesson: LESSON,
    summary: 'The projection of b onto the column space is the reachable part of b, and what is left is the part no input can produce. Lesson 05B named the two parts; projection is the recipe that computes them.',
    builds: ['best-miss-is-perpendicular', 'every-input-splits', 'leftover-is-unfixable-error', 'solvable-means-on-the-sheet'],
    Picture: ProjectionComputesTheSplitPicture,
  },
  {
    id: 'row-is-a-stack-of-level-lines',
    name: 'A row vector is a ruler laid across the whole space',
    lesson: LESSON,
    summary: 'A row w turns every vector into one number, and that number is constant along lines (planes in space) perpendicular to w, evenly spaced. The reading counts the sheets crossed, and the sheet of zero is the row\'s null space.',
    builds: ['rows-are-measurements', 'zero-means-perpendicular-to-rows', 'dot-is-shadow-times-length'],
    Picture: RowIsAStackOfLevelLinesPicture,
  },
  {
    id: 'cosine-keeps-only-direction',
    name: 'Cosine similarity keeps the direction and drops the length',
    lesson: LESSON,
    summary: 'Dividing a dot product by both lengths leaves only the cosine of the angle. Stretching either vector no longer changes the score, so it measures how much two things point the same way.',
    builds: ['dot-is-shadow-times-length', 'unit-vector-is-a-ruler'],
    Picture: CosineKeepsOnlyDirectionPicture,
  },
  {
    id: 'unrelated-is-nearly-perpendicular',
    name: 'In high dimensions, unrelated vectors are nearly perpendicular',
    lesson: LESSON,
    summary: 'The cosine of two random vectors in d dimensions varies by about one over the square root of d, so it hugs zero. A similarity score only means something against that background of unrelated pairs.',
    builds: ['cosine-keeps-only-direction', 'data-is-a-point'],
    Picture: UnrelatedIsNearlyPerpendicularPicture,
  },
]
