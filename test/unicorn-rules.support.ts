/** What the tests of `unicorn-rules.test.ts` and `unicorn-catalog.test.ts` share. */
import { unicornCatalog } from "./plugin-support.ts";

/** The rule names in the catalog row `where`. */
export const row = (where: string) => unicornNames(unicornCatalog.split("\n").find((line) => line.startsWith(`| ${where} |`)) ?? "");

/** The names of the plugin's rules in `text`, in order. */
export function unicornNames(text: string): string[] {
  return Array.from(text.matchAll(/`unicorn\/([a-z\d-]+)`/g), ([, name]) => name);
}
