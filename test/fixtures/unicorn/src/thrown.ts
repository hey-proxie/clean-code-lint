export function check(isOpen: boolean): void {
  if (isOpen) {
    throw new TypeError("The order is open.");
  } else {
    announce();
  }
}
