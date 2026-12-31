const wordsOf = (text: string): string[] => text.split(" ");

export const firstWords = new Set(wordsOf("one two"));
export const secondWords = new Set(wordsOf("three four"));
