export function follow(update: (at: number) => void): void {
  window.addEventListener("touchmove", (event) => update(event.timeStamp));
}
