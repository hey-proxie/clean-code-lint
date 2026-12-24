export function connect(button: HTMLButtonElement, open: () => void): void {
  button.addEventListener("click", open);
  button.toggleAttribute("disabled", false);
  button.textContent = "Open";
  document.getElementById("menu")?.append(button);
}
