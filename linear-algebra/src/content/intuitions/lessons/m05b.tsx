import type { Intuition } from '../types'
import {
  EveryInputSplitsPicture,
  LeftNullIsAConsistencyCheckPicture,
  LeftoverIsUnfixableErrorPicture,
  RankCountsFromBothSidesPicture,
  RowSpaceIsWhatTheMapSeesPicture,
  RowSpaceToColumnSpacePicture,
  ShortestSolutionHasNoNullPartPicture,
  ZeroMeansPerpendicularToRowsPicture,
} from './m05bPictures'

const LESSON = '/course/05b-four-subspaces'

export const intuitions: Intuition[] = [
  {
    id: 'row-space-is-what-the-map-sees',
    name: 'The row space is what the map can see',
    lesson: LESSON,
    summary: 'Each row of the matrix is a measurement direction in the input space, and Ax only reports how x lines up with the rows. Whatever sits outside the span of the rows is invisible to the map.',
    builds: ['rows-are-measurements', 'null-space-is-what-the-map-forgets'],
    Picture: RowSpaceIsWhatTheMapSeesPicture,
  },
  {
    id: 'rank-counts-from-both-sides',
    name: 'Rows and columns agree on the rank',
    lesson: LESSON,
    summary: 'The number of independent rows always equals the number of independent columns. Each pivot sits in exactly one row and one column, so counting from either side finds the same number.',
    builds: ['pivots-count-new-directions', 'dimension-counts-directions'],
    Picture: RankCountsFromBothSidesPicture,
  },
  {
    id: 'left-null-is-a-consistency-check',
    name: 'A left null vector is a consistency check on b',
    lesson: LESSON,
    summary: 'A recipe of equations whose combination cancels every unknown must also cancel the right-hand side. If it does not, the system is contradictory, which is how redundant sensors expose an impossible report.',
    builds: ['solvable-means-on-the-sheet', 'rank-counts-from-both-sides'],
    Picture: LeftNullIsAConsistencyCheckPicture,
  },
  {
    id: 'zero-means-perpendicular-to-rows',
    name: 'Sent to zero means perpendicular to every row',
    lesson: LESSON,
    summary: 'Row i of Ax is the sum of products of row i with x. If that is zero for every row, x is perpendicular to every row, so the null space is exactly the set of vectors at a right angle to the row space.',
    builds: ['null-space-is-what-the-map-forgets', 'row-space-is-what-the-map-sees'],
    Picture: ZeroMeansPerpendicularToRowsPicture,
  },
  {
    id: 'every-input-splits',
    name: 'Every input splits into a seen part and an unseen part',
    lesson: LESSON,
    summary: 'Any input is a row-space part plus a null part, and the map keeps the first and erases the second. The same split on the output side divides b into a reachable part and a part no input can produce.',
    builds: ['zero-means-perpendicular-to-rows', 'kept-plus-crushed', 'basis-is-recipe'],
    Picture: EveryInputSplitsPicture,
  },
  {
    id: 'row-space-to-column-space',
    name: 'The big picture: row space onto column space, one to one',
    lesson: LESSON,
    summary: 'The matrix is a perfect, invertible correspondence between two spaces of the same dimension r, the row space and the column space. Everything else is crushed to zero on the input side or never reached on the output side.',
    builds: ['every-input-splits', 'column-space-is-the-reach'],
    Picture: RowSpaceToColumnSpacePicture,
  },
  {
    id: 'leftover-is-unfixable-error',
    name: 'The unreachable part of b is error no input can fix',
    lesson: LESSON,
    summary: 'When b is not in the column space, its left-null part is the error that survives the best possible input. Better solvers cannot remove it; only different features, more parameters or different equations can.',
    builds: ['every-input-splits', 'left-null-is-a-consistency-check'],
    Picture: LeftoverIsUnfixableErrorPicture,
  },
  {
    id: 'shortest-solution-has-no-null-part',
    name: 'The shortest solution has no null part',
    lesson: LESSON,
    summary: 'All solutions of Ax = b are one solution plus null vectors, and the null part only adds length. So the one solution inside the row space is the shortest, which is what the minimum-norm solvers return.',
    builds: ['solutions-are-a-shifted-null-space', 'every-input-splits'],
    Picture: ShortestSolutionHasNoNullPartPicture,
  },
]
