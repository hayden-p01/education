import type { GlossaryTerm } from '../types'

/** Terms first defined in advanced lesson 04a. Owned by the writer of that lesson. */
export const terms: GlossaryTerm[] = [
  {
    id: 'sym-equivariance',
    term: 'Equivariance',
    aka: ['equivariant'],
    def: 'A layer is equivariant to a transformation if transforming the input and then applying the layer gives the same result as applying the layer and then transforming the output. A convolution is equivariant to shifts.',
    where: '/course/04a-symmetry-and-equivariance#equivariance-and-invariance',
  },
  {
    id: 'sym-invariance',
    term: 'Invariance',
    aka: ['invariant'],
    def: 'A layer is invariant to a transformation if its output does not change at all when the input is transformed. A class label should be invariant to shifts, and pooling over positions makes a network output invariant.',
    where: '/course/04a-symmetry-and-equivariance#equivariance-and-invariance',
  },
  {
    id: 'sym-group',
    term: 'Group (of transformations)',
    aka: ['symmetry group'],
    def: 'A set of transformations that you can compose and undo, and that includes doing nothing. Shifts, quarter turns, all rotations and mirrors are examples.',
    where: '/course/04a-symmetry-and-equivariance#groups-and-representations-the-minimum-vocabulary',
  },
  {
    id: 'sym-c4',
    term: 'C4 and D4',
    aka: ['cyclic group', 'dihedral group'],
    def: 'C4 is the group of the four quarter turns (0, 90, 180, 270 degrees). D4 adds the mirror and has eight elements, the symmetries of a square.',
    where: '/course/04a-symmetry-and-equivariance#groups-and-representations-the-minimum-vocabulary',
  },
  {
    id: 'sym-group-action',
    term: 'Group action',
    def: 'The rule for how each group element moves an image: the transformed image looks up each pixel at the point that maps to it.',
    where: '/course/04a-symmetry-and-equivariance#groups-and-representations-the-minimum-vocabulary',
  },
  {
    id: 'sym-representation',
    term: 'Representation (feature type)',
    aka: ['feature type'],
    def: 'The rule for how a feature changes when the input is transformed. A scalar stays the same, a vector turns with the image, and a stack of orientation channels shifts its channels.',
    where: '/course/04a-symmetry-and-equivariance#groups-and-representations-the-minimum-vocabulary',
  },
  {
    id: 'sym-lifting-layer',
    term: 'Lifting layer',
    def: 'The first layer of a group-equivariant CNN. It correlates the image with every transformed copy of a kernel, so the output gains a group axis such as four rotation channels.',
    where: '/course/04a-symmetry-and-equivariance#group-convolutions',
  },
  {
    id: 'sym-steerable-filter',
    term: 'Steerable filter',
    def: 'A filter family in which the filter at any orientation is a fixed weighted mix of a few basis filters, so a few convolutions give the response at every angle.',
    where: '/course/04a-symmetry-and-equivariance#steerable-filters',
  },
  {
    id: 'sym-circular-harmonics',
    term: 'Circular harmonics',
    def: 'The angular patterns e^(ik theta) of order k. Turning a harmonic filter only multiplies it by a phase, which makes harmonics the building blocks of steerable CNN filters.',
    where: '/course/04a-symmetry-and-equivariance#steerable-filters',
  },
]
