// Snapshot of the machine learning track's lessons (ml-dl/src/content/snowman/index.ts), for cross-app links
// from the other courses. mlRoutes.test.ts compares it with that file whenever the ml-dl folder is present.

export type MlRoute = { path: string; number: string; title: string }

/** True once ml-dl is live in courses.json. While false, reminders show their text without links. */
export const ML_PUBLISHED = true

export const ML_ROUTES: MlRoute[] = [
  { path: '/snowman/01-learning-from-examples', number: '01', title: 'How can a computer learn something nobody wrote down?' },
  { path: '/snowman/02-things-as-numbers', number: '02', title: 'How do you describe a fruit in numbers?' },
  { path: '/snowman/03-drawing-the-line', number: '03', title: 'How does it tell an apple from a banana?' },
  { path: '/snowman/04-getting-better', number: '04', title: 'How does it get better?' },
  { path: '/snowman/05-learned-or-memorized', number: '05', title: 'Did it learn, or just memorize?' },
  { path: '/snowman/06-neural-networks', number: '06', title: 'What is a neural network?' },
  { path: '/snowman/07-good-enough', number: '07', title: 'When is “95% right” not good enough?' },
]

export const findMlRoute = (path: string): MlRoute | undefined => ML_ROUTES.find((r) => r.path === path)

/** Cross-app link under the same site base (production: /education/ml-dl/...). Use a plain <a>, not a router Link. */
export const mlHref = (path: string): string => `${import.meta.env.BASE_URL}../ml-dl${path}`
