export const QUARTER = new Date(2026, 1.0);

export function daysIn(period: Period): number {
  switch (period) {
    case "week":
      return 7;
    default: {
      return 1;
    }
  }
}
