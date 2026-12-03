import type { Intuition } from '../types'
import {
  AxMixesColumnsPicture,
  ColumnsAreLandingSpotsPicture,
  LinearKeepsGridStraightPicture,
  MatrixIsFunctionPicture,
  OrderMattersPicture,
  ProductIsCompositionPicture,
  RowsAreMeasurementsPicture,
  TallLiftsWideFlattensPicture,
} from './m02Pictures'

const LESSON = '/course/02-matrix-as-function'

export const intuitions: Intuition[] = [
  {
    id: 'matrix-is-a-function',
    name: 'A matrix is a function on the whole plane',
    lesson: LESSON,
    summary: 'A matrix takes every point of the space and moves it, the whole grid at once. Before you compute anything, ask what picture it makes of the grid.',
    builds: ['three-faces'],
    Picture: MatrixIsFunctionPicture,
  },
  {
    id: 'linear-keeps-grid-straight',
    name: 'Linear means the grid stays straight',
    lesson: LESSON,
    summary: 'A linear map keeps grid lines straight, parallel and evenly spaced, and the origin stays put. That is exactly why a handful of numbers can describe it.',
    builds: ['matrix-is-a-function', 'add-is-walking'],
    Picture: LinearKeepsGridStraightPicture,
  },
  {
    id: 'columns-are-landing-spots',
    name: 'Columns are landing spots',
    lesson: LESSON,
    summary: 'The columns of a matrix are where the basis arrows land. Know the landing spots and you know where every point goes, so that is all a matrix is.',
    builds: ['linear-keeps-grid-straight', 'basis-is-recipe'],
    Picture: ColumnsAreLandingSpotsPicture,
  },
  {
    id: 'ax-mixes-columns',
    name: 'Ax is a mix of the columns',
    lesson: LESSON,
    summary: 'To compute Ax, walk x1 steps along the first column, then x2 steps along the second. The output is a combination of the columns, weighted by the entries of x.',
    builds: ['columns-are-landing-spots', 'span-is-reach'],
    Picture: AxMixesColumnsPicture,
  },
  {
    id: 'rows-are-measurements',
    name: 'Rows are measurements',
    lesson: LESSON,
    summary: 'Each row of A measures the input: output i is row i paired with x as a sum of products. The column view says where the grid goes; the row view says what each output number means.',
    builds: ['ax-mixes-columns'],
    Picture: RowsAreMeasurementsPicture,
  },
  {
    id: 'product-is-composition',
    name: 'A product is one function after another',
    lesson: LESSON,
    summary: 'Multiplying matrices means doing one map after another, right to left. Column j of AB is where e_j lands after B moves it and then A moves that.',
    builds: ['matrix-is-a-function', 'columns-are-landing-spots'],
    Picture: ProductIsCompositionPicture,
  },
  {
    id: 'order-matters',
    name: 'Order matters',
    lesson: LESSON,
    summary: 'Rotating then shearing is not shearing then rotating. A pipeline of transforms must be read from the right, and swapping two steps changes where everything lands.',
    builds: ['product-is-composition'],
    Picture: OrderMattersPicture,
  },
  {
    id: 'tall-lifts-wide-flattens',
    name: 'Tall lifts, wide flattens',
    lesson: LESSON,
    summary: 'A tall matrix lifts a plane into a bigger space but cannot fill it. A wide matrix flattens a space down and must crush some direction to zero.',
    builds: ['ax-mixes-columns', 'dimension-counts-directions'],
    Picture: TallLiftsWideFlattensPicture,
  },
]
