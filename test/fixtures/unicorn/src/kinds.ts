export function show(kind: string): void {
  if (kind === "order") {
    showOrder();
  } else if (kind === "row") {
    showRow();
  } else if (kind === "page") {
    showPage();
  }
}
