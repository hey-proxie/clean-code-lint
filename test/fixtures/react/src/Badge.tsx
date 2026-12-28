export const BADGE_LIMIT = 9;

export function badgeText(count: number): string {
  return count > BADGE_LIMIT ? "9+" : String(count);
}

export function Badge({ count }: BadgeProps) {
  return <span>{badgeText(count)}</span>;
}
