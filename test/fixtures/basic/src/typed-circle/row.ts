import { rowCountOf } from "./order.ts";

export type Row = { id: number };
export const isLast = (row: Row): boolean => row.id === rowCountOf({ id: 1, rows: [row] });
