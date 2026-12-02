import type { GlossaryTerm } from '../types'

/** Terms first defined in /course/16b-gauss-newton-and-lm. */
export const terms: GlossaryTerm[] = [
  {"id": "nonlinear-least-squares", "term": "Nonlinear least squares", "def": "Minimizing half the sum of squared residuals when the residuals depend nonlinearly on the parameters, such as a curve fit or a camera pose. It is solved by repeated linear least-squares steps.", "where": "/course/16b-gauss-newton-and-lm#nonlinear-least-squares"},
  {"id": "gauss-newton", "term": "Gauss-Newton", "def": "A method for nonlinear least squares that linearizes the residual with its Jacobian J and solves the normal equations J transposed J delta = minus J transposed r. It is Newton's method with the second-derivative term dropped.", "where": "/course/16b-gauss-newton-and-lm#gauss-newton"},
  {"id": "damping", "term": "Damping", "aka": ["damping parameter"], "def": "A multiple lambda of the identity added to J transposed J. Small damping gives the Gauss-Newton step, large damping gives a short gradient-descent step, and it keeps the system solvable when J has tiny singular values.", "where": "/course/16b-gauss-newton-and-lm#levenberg-marquardt"},
  {"id": "levenberg-marquardt", "term": "Levenberg-Marquardt", "aka": ["LM"], "def": "Damped Gauss-Newton with a damping value that adapts: shrink it after a step that lowers the cost, raise it after a rejected step. It is the default solver for calibration and bundle adjustment.", "where": "/course/16b-gauss-newton-and-lm#levenberg-marquardt"},
  {"id": "trust-region", "term": "Trust region", "def": "The neighbourhood around the current point in which a local model is believed. Damping controls its size: stronger damping means a smaller region and a shorter step.", "where": "/course/16b-gauss-newton-and-lm#levenberg-marquardt"},
  {"id": "bundle-adjustment", "term": "Bundle adjustment", "def": "Refining all camera poses and all 3D points of a reconstruction together by minimizing the total reprojection error, usually with Levenberg-Marquardt on a very sparse Jacobian.", "where": "/course/16b-gauss-newton-and-lm#levenberg-marquardt"},
]
