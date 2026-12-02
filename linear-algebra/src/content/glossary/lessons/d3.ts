import type { GlossaryTerm } from '../types'

/** Terms first defined in /deep/neural-networks. */
export const terms: GlossaryTerm[] = [
  {"id": "attention", "term": "Attention", "aka": ["self-attention"], "def": "A layer that replaces each token vector with a weighted average of value vectors, where the weights come from a softmax over dot products of queries and keys. It is three matrix products and a row-wise softmax.", "where": "/deep/neural-networks#attention-as-matrix-products"},
  {"id": "query-key-value", "term": "Query, key and value", "aka": ["queries", "keys", "values"], "def": "The three linear projections of the token matrix used in attention. A query is compared with every key by a dot product, and the resulting weights mix the values.", "where": "/deep/neural-networks#attention-as-matrix-products"},
  {"id": "activation-space", "term": "Activation space", "def": "The vector space R^d in which a layer's hidden vectors live. Concepts often correspond to directions in it, and the singular values of stacked activations show how much of it is used.", "where": "/deep/neural-networks#directions-in-activation-space"},
  {"id": "linear-probe", "term": "Linear probe", "def": "A single linear map fitted on frozen features to test whether a concept can be read from them. High accuracy means the concept is linearly readable, not that the model uses it.", "where": "/deep/neural-networks#directions-in-activation-space"},
  {"id": "low-rank-adapter", "term": "Low-rank adapter", "def": "A small trainable correction B A added to a frozen weight matrix, with B of shape (out, r) and A of shape (r, in). Its rank is at most r no matter how long it trains, and it can be merged into the weight afterwards.", "where": "/deep/neural-networks#low-rank-adapters-in-practice"},
  {"id": "relu", "term": "ReLU", "def": "The bend used between linear layers: it replaces every negative entry by zero and leaves positive entries alone. A network of linear maps and ReLUs is piecewise linear.", "where": "/deep/neural-networks#a-layer-is-a-linear-map-plus-a-bend"},
  {"id": "softmax", "term": "Softmax", "def": "A function that turns a row of scores into positive weights that sum to one, giving entry i the weight e to the s_i divided by the sum of e to the s_j. Larger scores get larger weights.", "where": "/deep/neural-networks#attention-as-matrix-products"},
]
