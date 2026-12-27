export function format(value: number): string;
export function format(value: number, isVerbose: boolean): string;
export function format(value: number, isVerbose?: boolean): string {
  return isVerbose ? `value ${value}` : String(value);
}
