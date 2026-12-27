export function total(values: number[], start: number): number {
  let sum = start;
  for (const value of values) sum = add(value);
  return sum;

  function add(value: number): number {
    return sum + value;
  }
}
