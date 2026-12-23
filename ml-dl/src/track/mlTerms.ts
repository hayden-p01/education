// The shared word list of the Ms. Snowman tracks. Courses reuse these definitions word for word.
// Source: the table in ml-dl/docs/SNOWMAN_OUTLINE.md (mlRoutes.test.ts compares the two).

export type Word = { id: string; term: string; aka?: string; def: string; lesson: string }

export const ML_TERMS: Word[] = [
  { id: 'example', term: 'example', def: 'one case shown to the computer, such as one fruit', lesson: '01' },
  { id: 'label', term: 'label', def: 'the right answer attached to an example', lesson: '01' },
  { id: 'model', term: 'model', def: 'the thing learning produces: it takes in a new case and gives back an answer', lesson: '01' },
  { id: 'measurement', term: 'measurement', aka: 'feature', def: 'one number that describes a thing', lesson: '02' },
  { id: 'dividing-line', term: 'dividing line', def: 'the boundary a model uses to put things on one side or the other', lesson: '03' },
  { id: 'score', term: 'score', def: 'a number saying how strongly a model leans toward an answer; not a reliable percentage chance', lesson: '03' },
  { id: 'dial', term: 'dial', aka: 'parameter', def: 'a number inside a model that training adjusts', lesson: '04' },
  { id: 'wrongness-score', term: 'wrongness score', aka: 'loss', def: 'a number for how far off a model’s answers are; lower is better', lesson: '04' },
  { id: 'training', term: 'training', def: 'adjusting a model’s dials using examples', lesson: '04' },
  { id: 'practice-examples', term: 'practice examples', aka: 'training set', def: 'the examples a model learns from', lesson: '05' },
  { id: 'hidden-examples', term: 'hidden examples', aka: 'test set', def: 'examples kept back to check the model on cases it has not seen', lesson: '05' },
  { id: 'memorizing', term: 'memorizing', aka: 'overfitting', def: 'fitting the practice examples’ quirks, so that new cases go worse', lesson: '05' },
  { id: 'neural-network', term: 'neural network', def: 'a model made of many simple steps, each a small sum and a bend, arranged in layers', lesson: '06' },
  { id: 'layer', term: 'layer', def: 'a group of steps that work side by side and pass their results to the next group', lesson: '06' },
  { id: 'cut-off', term: 'cut-off', aka: 'threshold', def: 'the score at which the system acts, for example raises the alarm', lesson: '07' },
  { id: 'miss', term: 'miss', def: 'something that was there and the system did not flag', lesson: '07' },
  { id: 'false-alarm', term: 'false alarm', def: 'the system flagged something that was not there', lesson: '07' },
]

export const findWord = (id: string): Word | undefined => ML_TERMS.find((w) => w.id === id)
