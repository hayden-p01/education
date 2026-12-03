import type { Intuition } from '../types'
import {
  EliminationKeepsTheCrossingPicture,
  InverseUndoesTheMapPicture,
  LinesCrossColumnsCombinePicture,
  LuIsSavedEliminationPicture,
  OneNoneOrInfinitePicture,
  PivotsCountNewDirectionsPicture,
  SolutionsAreAShiftedNullSpacePicture,
  SolvingFindsTheRecipePicture,
} from './m04Pictures'

const LESSON = '/course/04-solving-ax-b'

export const intuitions: Intuition[] = [
  {
    id: 'solving-finds-the-recipe',
    name: 'Solving is finding the recipe for b',
    lesson: LESSON,
    summary: 'Ax = b asks which weights of the columns build b, which is the same as asking which input the map sent to b. Solving runs the map backwards.',
    builds: ['ax-mixes-columns', 'matrix-is-a-function'],
    Picture: SolvingFindsTheRecipePicture,
  },
  {
    id: 'lines-cross-columns-combine',
    name: 'Rows are lines that cross; columns are a recipe',
    lesson: LESSON,
    summary: 'One system has two pictures. Read by rows, each equation is a line and the answer is where they cross. Read by columns, the answer is the recipe of columns that builds b. Both give the same numbers.',
    builds: ['rows-are-measurements', 'solving-finds-the-recipe'],
    Picture: LinesCrossColumnsCombinePicture,
  },
  {
    id: 'one-none-or-infinite',
    name: 'One, none, or infinitely many',
    lesson: LESSON,
    summary: 'A linear system never has exactly two answers. It has one if the map squashes nothing, and otherwise none or infinitely many, depending on whether b lies in the set the columns can reach.',
    builds: ['zero-means-squashed', 'span-is-reach'],
    Picture: OneNoneOrInfinitePicture,
  },
  {
    id: 'inverse-undoes-the-map',
    name: 'The inverse plays the map backwards',
    lesson: LESSON,
    summary: 'The inverse undoes the map, and it exists exactly when nothing is squashed. The inverse of a product undoes the steps in reverse order, like taking off shoes before socks.',
    builds: ['zero-means-squashed', 'order-matters', 'scale-factors-multiply'],
    Picture: InverseUndoesTheMapPicture,
  },
  {
    id: 'elimination-keeps-the-crossing',
    name: 'Elimination moves the lines, never the crossing',
    lesson: LESSON,
    summary: 'Each row operation is a reversible shear of the equations, so the solution never moves. Repeat until the system is triangular, then solve from the bottom up.',
    builds: ['lines-cross-columns-combine', 'shears-keep-area'],
    Picture: EliminationKeepsTheCrossingPicture,
  },
  {
    id: 'pivots-count-new-directions',
    name: 'Pivots count the new directions',
    lesson: LESSON,
    summary: 'A pivot column brings a direction the earlier columns could not make, and a free column is a wasted arrow. The number of pivots is the rank, the dimension of everything the map can reach.',
    builds: ['no-wasted-arrow', 'dimension-counts-directions', 'elimination-keeps-the-crossing'],
    Picture: PivotsCountNewDirectionsPicture,
  },
  {
    id: 'solutions-are-a-shifted-null-space',
    name: 'All solutions = one solution + anything that vanishes',
    lesson: LESSON,
    summary: 'When a system has many answers, they are one particular answer plus any input the map crushes to zero. The family is a flat copy of the vanishing directions, shifted away from the origin.',
    builds: ['one-none-or-infinite', 'zero-means-squashed'],
    Picture: SolutionsAreAShiftedNullSpacePicture,
  },
  {
    id: 'lu-is-saved-elimination',
    name: 'LU is elimination written down once',
    lesson: LESSON,
    summary: 'U is where elimination ends and L records the multipliers that got there. With both saved, every new right-hand side costs only two cheap triangular sweeps.',
    builds: ['elimination-keeps-the-crossing', 'product-is-composition'],
    Picture: LuIsSavedEliminationPicture,
  },
]
