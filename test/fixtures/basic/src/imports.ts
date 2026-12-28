import { readFileSync } from "node:fs";
import { writeFileSync } from "node:fs";

export const copyFile = (from: string, to: string) => writeFileSync(to, readFileSync(from));
