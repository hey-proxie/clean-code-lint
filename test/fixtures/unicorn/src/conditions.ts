export function label(isReady: boolean): string {
  return !isReady ? "waiting" : "ready";
}
