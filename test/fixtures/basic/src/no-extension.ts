import { load } from "./load";
import type { Row } from "./rows.ts";

export const firstRow = (): Row => load()[0];
