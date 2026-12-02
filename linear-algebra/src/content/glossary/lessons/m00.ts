import type { GlossaryTerm } from '../types'

/** Terms first defined in /course/00-the-map. */
export const terms: GlossaryTerm[] = [
  {"id": "matrix", "term": "Matrix", "def": "A rectangular grid of numbers that, in this course, acts as a function: it turns a vector with n entries into a vector with m entries. Its columns are where the basis arrows land.", "where": "/course/00-the-map#why-linear-algebra-keeps-showing-up"},
  {"id": "linear-layer", "term": "Linear layer", "aka": ["fully connected layer", "dense layer", "nn.Linear"], "def": "A neural network layer that multiplies its input vector by a weight matrix and adds a bias vector. It is the most common place a matrix appears in a deep learning model.", "where": "/course/00-the-map#why-linear-algebra-keeps-showing-up"},
  {"id": "batch", "term": "Batch", "def": "A stack of inputs processed together, stored as an array whose first axis counts the examples. In PyTorch a batch of vectors has shape (batch, features), one example per row.", "where": "/course/00-the-map#conventions-and-setup-in-one-screen"},
]
