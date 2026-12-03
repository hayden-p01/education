// A tiny notebook used only by the test harness, never rendered in a lesson.
import { notebook } from '../notebook'

export const demoNb = notebook({
  id: 'fixture-demo',
  title: 'Fixture notebook',
  lesson: '/course/01-vectors-and-spaces',
  steps: [
    { id: 'arrows', title: 'Two arrows', code: String.raw`
import numpy as np
a1 = np.array([2.0, 0.0])
a2 = np.array([0.0, 1.5])
print("sum", a1 + a2)`, expect: ['sum [2.  1.5]'] },
    { id: 'matrix', title: 'A matrix', code: String.raw`
A = np.column_stack([a1, a2])
print(A.shape)
A`, expect: ['(2, 2)'] },
    { id: 'bug', title: 'Find the bug', code: String.raw`
bad = np.array([1.0, 2.0, 3.0]) @ A`, expect: ['ok [4. 0.]'], bug: { error: 'ValueError', hint: 'Read the shapes in the message.', fix: String.raw`
good = A @ a1
print("ok", good)` } },
  ],
})
