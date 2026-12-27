/** Orders `first` and `second` by code unit, as `sort` with no comparator does. */
export function compareCodeUnits(first: string, second: string): number {
  if (first === second) return 0;
  return first < second ? -1 : 1;
}
