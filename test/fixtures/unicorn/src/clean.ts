export function findOpen(orders: Order[], id: string): Order | null {
  const order = orders.find((candidate) => candidate.id === id);
  if (!order || order.isClosed) return null;
  return order;
}

export function labels(orders: Order[], application: Application): string[] {
  const rows = orders.map(toRow);
  for (const row of rows) application.show(row);
  return rows.toSorted((left, right) => left.localeCompare(right));
}
