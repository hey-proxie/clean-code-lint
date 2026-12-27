/** Splits `identifier` into its camel-case or snake-case words, in lower case: `getHTTPResponse` gives `get`, `http`, `response`. */
export function words(identifier: string): string[] {
  return identifier
    .replaceAll(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replaceAll(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .split(/[\s_$-]+/)
    .filter(Boolean)
    .map((word) => word.toLowerCase());
}
