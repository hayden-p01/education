import type { GlossaryTerm } from '../types'

const P = '/course/08a-differentiable-rendering'

/** Terms first defined in advanced lesson 08a. Owned by the writer of that lesson. */
export const terms: GlossaryTerm[] = [
  { id: 'signed-distance-function', term: 'Signed distance function', aka: ['SDF'], def: 'A function that returns the distance from a point to the nearest surface, positive outside the object and negative inside. The surface is where it equals zero.', where: `${P}#surfaces-versus-fields` },
  { id: 'sphere-tracing', term: 'Sphere tracing', aka: ['ray marching an SDF'], def: 'A way to find where a ray meets an SDF surface by stepping along the ray by the SDF value, which is a safe distance because no surface lies inside that ball. For a function with Lipschitz constant L the step is divided by L.', where: `${P}#surfaces-versus-fields` },
  { id: 'spectral-bias', term: 'Spectral bias', def: 'The tendency of a plain neural network trained by gradient descent to fit smooth, low-frequency parts of a function first and fine detail very slowly.', where: `${P}#grids-neural-fields-and-hybrids` },
  { id: 'positional-encoding', term: 'Positional encoding', aka: ['Fourier features'], def: 'A fixed mapping that turns each input coordinate into sines and cosines at doubling frequencies before it enters a network, so that high-frequency detail is easy to fit.', where: `${P}#grids-neural-fields-and-hybrids` },
  { id: 'hash-grid', term: 'Multiresolution hash grid', aka: ['Instant-NGP encoding'], def: 'A stack of feature grids with growing resolution whose vertices are stored in fixed-size tables through a hash function. Memory is bounded, and collisions between vertices are resolved by training.', where: `${P}#grids-neural-fields-and-hybrids` },
  { id: 'volume-transmittance', term: 'Transmittance', aka: ['T(s)'], def: 'The fraction of light that survives from the far end of a ray to a point along it, equal to the exponential of minus the integrated density. It is the factor that makes front samples hide those behind.', where: `${P}#volume-rendering-from-first-principles` },
  { id: 'gaussian-splat', term: 'Gaussian splat', aka: ['3D Gaussian splatting', '3DGS'], def: 'A scene stored as many 3D Gaussians, each with a position, shape, opacity and colour. Rendering projects each to a screen ellipse and blends them front to back, and the whole pipeline is differentiable.', where: `${P}#gaussian-splatting-as-differentiable-rasterization` },
  { id: 'scene-coordinate-regression', term: 'Scene coordinate regression', aka: ['SCR'], def: 'Training a network to predict, for each image pixel or patch, the 3D position of that scene point in a fixed frame. The camera pose then comes from solving PnP with RANSAC on those predictions.', where: `${P}#learned-structure-from-motion-scene-coordinate-regression` },
]
