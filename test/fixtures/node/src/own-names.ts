import { join } from "path";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

export const folder = dirname(fileURLToPath(import.meta.url));
export const greeting = new Buffer("hello");
export const file = join(folder, "greeting.txt");
