export type Mark = {text: string; marked: boolean};

/** `*...*` marks a span (asterisks removed). */
export const parseMarked = (s: string): Mark[] =>
  s
    .split("*")
    .map((text, i) => ({text, marked: i % 2 === 1}))
    .filter((m) => m.text !== "");

/** Words of the unmarked text. */
export const wordCount = (s: string): number => s.replace(/\*/g, "").split(/\s+/).filter(Boolean).length;
