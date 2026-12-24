export function total(amount: number): number {
  [amount].map(double);
  return Number(1) + amount;
}
