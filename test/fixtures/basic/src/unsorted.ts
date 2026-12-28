import { toRow } from "./rows.ts";
import { load } from "./load.ts";

export const rows = () => load().map(toRow);
