export function stop(button: HTMLElement): void {
  button.removeEventListener("click", () => button.remove());
}
