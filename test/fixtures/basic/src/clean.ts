import type { ParsedPath } from "node:path";
import path from "node:path";

import { announce } from "./announce.ts";

export function announceName(file: ParsedPath): void {
  announce(path.basename(file.base));
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the sender decides what is in it
export type Payload = any;
