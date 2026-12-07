import type { Intuition } from '../types'
import {
  AnyOtherFitPaysExtraPicture,
  LinearInTheCoefficientsPicture,
  MissesBalanceWithAnInterceptPicture,
  NormalEquationsAreDotProductsPicture,
  OffTheSheetTakeTheClosestPicture,
  ParallelColumnsSwingCoefficientsPicture,
  SquaresAreTheGaussianGuessPicture,
  SquaresLetOnePointShoutPicture,
} from './m07Pictures'

const LESSON = '/course/07-least-squares'

export const intuitions: Intuition[] = [
  {
    id: 'off-the-sheet-take-the-closest',
    name: 'b is off the sheet, so take the closest point on it',
    lesson: LESSON,
    summary: 'More equations than unknowns means the columns span only a small sheet, and noisy data lands off it. Least squares picks the reachable point closest to the data, and the miss that is left is the error no input can fix.',
    builds: ['solvable-means-on-the-sheet', 'few-arrows-cannot-fill', 'leftover-is-unfixable-error', 'projection-is-the-closest-point'],
    Picture: OffTheSheetTakeTheClosestPicture,
  },
  {
    id: 'normal-equations-are-dot-products',
    name: 'The normal equations are a table of dot products',
    lesson: LESSON,
    summary: 'A transpose A holds the dot products of the columns with each other, and A transpose b holds how the data reads along each column. Solving them makes the miss read zero on every column.',
    builds: ['rows-are-measurements', 'best-miss-is-perpendicular', 'projection-computes-the-split'],
    Picture: NormalEquationsAreDotProductsPicture,
  },
  {
    id: 'misses-balance-with-an-intercept',
    name: 'With an intercept, the misses balance to zero',
    lesson: LESSON,
    summary: 'The miss is perpendicular to every column, including the column of ones, so the misses add to zero. Without that column nothing forces the balance and the fit is biased.',
    builds: ['normal-equations-are-dot-products', 'best-miss-is-perpendicular'],
    Picture: MissesBalanceWithAnInterceptPicture,
  },
  {
    id: 'any-other-fit-pays-extra',
    name: 'Every other fit pays the minimum plus an extra bill',
    lesson: LESSON,
    summary: 'Any other coefficients miss by the best miss plus a step along the sheet, and the two are at a right angle. The squared lengths add, so the perpendicular point is the unique bottom of a bowl.',
    builds: ['off-the-sheet-take-the-closest', 'best-miss-is-perpendicular'],
    Picture: AnyOtherFitPaysExtraPicture,
  },
  {
    id: 'squares-are-the-gaussian-guess',
    name: 'Squared error is the best guess when the noise is Gaussian',
    lesson: LESSON,
    summary: 'If every measurement has independent bell-shaped noise of the same size, the most probable coefficients are the ones with the smallest sum of squared misses. The noise size drops out of the answer.',
    builds: ['off-the-sheet-take-the-closest'],
    Picture: SquaresAreTheGaussianGuessPicture,
  },
  {
    id: 'squares-let-one-point-shout',
    name: 'A squared loss lets one far point outshout many near ones',
    lesson: LESSON,
    summary: 'The pull of a point on a squared fit grows with its miss, so one wild value drags the fit while many good ones barely hold it. A robust loss caps the pull, which is why the median resists what the mean does not.',
    builds: ['squares-are-the-gaussian-guess', 'any-other-fit-pays-extra'],
    Picture: SquaresLetOnePointShoutPicture,
  },
  {
    id: 'linear-in-the-coefficients',
    name: 'Linear means linear in the coefficients',
    lesson: LESSON,
    summary: 'The columns of the design matrix can be any functions of the input, such as 1, t, t squared or a cosine. The fitted curve is still a projection of the data onto the span of those columns.',
    builds: ['column-space-is-the-reach', 'off-the-sheet-take-the-closest', 'ax-mixes-columns'],
    Picture: LinearInTheCoefficientsPicture,
  },
  {
    id: 'parallel-columns-swing-coefficients',
    name: 'Nearly parallel columns: steady predictions, wild coefficients',
    lesson: LESSON,
    summary: 'When two columns almost point the same way, a tiny change in the data moves the foot a little but the coefficients a lot, because the fit walks far forward along one column and back along the other. Predictions stay stable while the coefficients stop meaning anything.',
    builds: ['any-other-fit-pays-extra', 'solving-finds-the-recipe', 'zero-means-squashed'],
    Picture: ParallelColumnsSwingCoefficientsPicture,
  },
]
