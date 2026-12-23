/** Sentences in a reminder, counted by their closing punctuation. */
export const sentenceCount = (text: string): number => (text.match(/[.!?]+(?=["”’)]*(\s|$))/g) ?? []).length
