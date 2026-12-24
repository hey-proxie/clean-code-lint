import type { Order, Status } from "./orders.types";

export async function saveOrder(order: Order): Promise<void> {
  await Promise.resolve(order);
}

export function submit(order: Order): void {
  saveOrder(order);
}

export function label(status: Status): string {
  switch (status) {
    case "open":
      return "Open";
    case "paid":
      return "Paid";
  }
  return "";
}
