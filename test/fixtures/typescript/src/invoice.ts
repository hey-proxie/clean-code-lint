export function total(invoice: { lines: number[] }): number {
  return invoice.lines.reduce((sum, line) => sum + line, 0);
}
