export function copy(order: Order): Order {
  return JSON.parse(JSON.stringify(order));
}
