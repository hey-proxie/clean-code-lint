export function ranked(scores: number[]): number[] {
  return scores.sort((first, second) => first - second);
}
