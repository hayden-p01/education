import type { Intuition } from '../types'
import {
  AddIsWalkingPicture,
  BasisIsRecipePicture,
  CoordinatesAreAChoicePicture,
  DataIsAPointPicture,
  DimensionCountsDirectionsPicture,
  NoWastedArrowPicture,
  SpanIsReachPicture,
  ThreeFacesPicture,
} from './m01Pictures'

const LESSON = '/course/01-vectors-and-spaces'

export const intuitions: Intuition[] = [
  {
    id: 'three-faces',
    name: 'A vector has three faces',
    lesson: LESSON,
    summary:
      'A vector is an arrow you can picture, a list of numbers you can type, and anything you can add and scale. Pick the face that fits the problem, and know that the third one is what the rest of the course relies on.',
    Picture: ThreeFacesPicture,
  },
  {
    id: 'add-is-walking',
    name: 'Adding is walking one arrow, then the other',
    lesson: LESSON,
    summary:
      'To add two vectors, walk along the first and then along the second, and the sum is where you land. The order does not matter. Scaling stretches an arrow, shrinks it, or turns it around when the factor is negative.',
    builds: ['three-faces'],
    Picture: AddIsWalkingPicture,
  },
  {
    id: 'span-is-reach',
    name: 'The span is everywhere you can reach',
    lesson: LESSON,
    summary:
      'Give yourself some arrows and a slider for each one. The span is every place you can end up by setting the sliders and walking. It always contains the origin and has no bends or edges.',
    builds: ['add-is-walking'],
    Picture: SpanIsReachPicture,
  },
  {
    id: 'no-wasted-arrow',
    name: 'Independent means no wasted arrow',
    lesson: LESSON,
    summary:
      'A set of arrows is independent when each one adds a direction the others cannot reach. If one arrow is already inside the span of the rest, it is wasted, and some nonzero recipe of the arrows adds up to zero.',
    builds: ['span-is-reach'],
    Picture: NoWastedArrowPicture,
  },
  {
    id: 'basis-is-recipe',
    name: 'A basis is a recipe, coordinates are the amounts',
    lesson: LESSON,
    summary:
      'A basis is a set of ingredient arrows that reaches everything with none wasted. The coordinates of a vector are the amounts of each ingredient. Independence is what makes the amounts unique.',
    builds: ['span-is-reach', 'no-wasted-arrow'],
    Picture: BasisIsRecipePicture,
  },
  {
    id: 'coordinates-are-a-choice',
    name: 'Coordinates are a choice',
    lesson: LESSON,
    summary:
      'The arrow is fixed, but the numbers you write for it depend on the grid you measure with. Change the basis and the same arrow gets a different list. A bare list of numbers only means something once you know the basis.',
    builds: ['basis-is-recipe'],
    Picture: CoordinatesAreAChoicePicture,
  },
  {
    id: 'dimension-counts-directions',
    name: 'Dimension counts directions, not numbers',
    lesson: LESSON,
    summary:
      'Dimension is the number of independent directions in a space, which is the size of any basis. A line inside a space of 100 numbers still has dimension 1.',
    builds: ['basis-is-recipe'],
    Picture: DimensionCountsDirectionsPicture,
  },
  {
    id: 'data-is-a-point',
    name: 'Data is a point in a big space',
    lesson: LESSON,
    summary:
      'A pose, an image or an embedding is one point in a space with as many axes as it has numbers. Adding and scaling such points is meaningful: blends, averages and midpoints are linear combinations.',
    builds: ['three-faces'],
    Picture: DataIsAPointPicture,
  },
]
