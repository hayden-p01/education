import type { Intuition } from '../types'
import {
  AmbiguityIsANullDirectionPicture,
  ColumnSpaceIsTheReachPicture,
  EliminationKeepsColumnRelationsPicture,
  FewArrowsCannotFillPicture,
  KeptPlusCrushedPicture,
  NullSpaceIsWhatTheMapForgetsPicture,
  NullVectorsAreColumnDependenciesPicture,
  SolvableMeansOnTheSheetPicture,
} from './m05aPictures'

const LESSON = '/course/05a-column-and-null-space'

export const intuitions: Intuition[] = [
  {
    id: 'column-space-is-the-reach',
    name: 'The column space is everything the map can reach',
    lesson: LESSON,
    summary: 'Every output Ax is a mix of the columns, so the outputs fill a flat sheet through the origin in the output space. That sheet is the column space, and its dimension is the rank.',
    builds: ['span-is-reach', 'ax-mixes-columns', 'pivots-count-new-directions'],
    Picture: ColumnSpaceIsTheReachPicture,
  },
  {
    id: 'solvable-means-on-the-sheet',
    name: 'Solvable means b is on the sheet',
    lesson: LESSON,
    summary: 'Ax = b has a solution exactly when b lies in the column space. A b that hangs off the sheet has no recipe, and adding it as an extra column would add a new direction.',
    builds: ['column-space-is-the-reach', 'one-none-or-infinite'],
    Picture: SolvableMeansOnTheSheetPicture,
  },
  {
    id: 'few-arrows-cannot-fill',
    name: 'A few arrows cannot fill a big space',
    lesson: LESSON,
    summary: 'A matrix with n columns reaches at most n dimensions of its output space. A tall matrix therefore never reaches everything, and a layer from 64 to 512 numbers only ever lands on a 64-dimensional slice.',
    builds: ['column-space-is-the-reach', 'tall-lifts-wide-flattens', 'dimension-counts-directions'],
    Picture: FewArrowsCannotFillPicture,
  },
  {
    id: 'elimination-keeps-column-relations',
    name: 'Elimination keeps how columns depend on each other, not the columns',
    lesson: LESSON,
    summary: 'Row operations change the column vectors but keep every dependency among them. So the pivot columns of the reduced matrix tell you which columns of the original are a basis, and you take the basis from the original.',
    builds: ['column-space-is-the-reach', 'elimination-keeps-the-crossing', 'basis-is-recipe'],
    Picture: EliminationKeepsColumnRelationsPicture,
  },
  {
    id: 'null-space-is-what-the-map-forgets',
    name: 'The null space is what the map cannot see',
    lesson: LESSON,
    summary: 'The inputs sent to zero form a flat sheet through the origin in the input space. Moving an input along it never changes the output, so it is exactly the information the map throws away.',
    builds: ['zero-means-squashed', 'solutions-are-a-shifted-null-space'],
    Picture: NullSpaceIsWhatTheMapForgetsPicture,
  },
  {
    id: 'null-vectors-are-column-dependencies',
    name: 'A null vector is a dependency among the columns',
    lesson: LESSON,
    summary: 'A null vector lists weights that make the columns cancel to zero, so each repeated column gives one. This is what ties the null space to the column space: wasted arrows make crushed directions.',
    builds: ['null-space-is-what-the-map-forgets', 'no-wasted-arrow', 'ax-mixes-columns'],
    Picture: NullVectorsAreColumnDependenciesPicture,
  },
  {
    id: 'ambiguity-is-a-null-direction',
    name: 'Ambiguity is a null direction',
    lesson: LESSON,
    summary: 'Two inputs give the same output exactly when they differ by a null vector. When data cannot tell two answers apart, add an equation that can see that direction, such as a reference card of known size.',
    builds: ['null-space-is-what-the-map-forgets', 'null-vectors-are-column-dependencies'],
    Picture: AmbiguityIsANullDirectionPicture,
  },
  {
    id: 'kept-plus-crushed',
    name: 'Every input direction is either kept or crushed',
    lesson: LESSON,
    summary: 'Of the n input directions, r land on the column space and n minus r are crushed to zero. Each column is new information or a repeat, and each repeat is exactly one crushed direction.',
    builds: ['column-space-is-the-reach', 'null-space-is-what-the-map-forgets', 'null-vectors-are-column-dependencies', 'dimension-counts-directions'],
    Picture: KeptPlusCrushedPicture,
  },
]
