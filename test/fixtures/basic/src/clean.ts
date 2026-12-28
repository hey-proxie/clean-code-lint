import { basename } from "node:path";
import type { ParsedPath } from "node:path";

export const nameOf = (path: ParsedPath) => basename(path.base);
