import type { Row } from "./row.ts";

export type Order = { id: number; rows: Row[] };
export const rowCountOf = (order: Order): number => order.rows.length;
