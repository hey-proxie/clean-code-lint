export function save(order: Order): void {
  if (order.isValid) {
    const row = toRow(order);
    store(row);
    announce(row);
  }
}
