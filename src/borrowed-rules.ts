/** Rules of small plugins that `recommended` brings with it, by plugin: BAS-13 to BAS-16 of `docs/catalog-basics.md`. */
export const BORROWED_RULES = {
  /** BAS-13: imports and exports are in one order */
  "simple-import-sort": { imports: "error", exports: "error" },
  /** BAS-14: an import names the file, as Node and the browser need it; a package keeps its own name */
  "import-x": {
    extensions: ["error", "ignorePackages", { checkTypeImports: true }],
    /** BAS-16: files do not import each other in a circle */
    "no-cycle": ["error", { ignoreExternal: true }],
  },
  /** BAS-15: a comment that turns a rule off says why */
  "@eslint-community/eslint-comments": { "require-description": "error" },
} as const;

/** The files `import-x/no-cycle` follows an import into. The plugin's own default is JavaScript alone, so it would see no circle in TypeScript. */
export const IMPORT_PATH_SETTINGS = { "import-x/extensions": [".js", ".mjs", ".cjs", ".jsx", ".ts", ".mts", ".cts", ".tsx"] } as const;

/**
 * The settings of `BORROWED_RULES` in one object, each as `<plugin>/<rule>`. `names` gives another name for a plugin, or for one rule by its
 * full name, where a linter has one.
 */
export function borrowedSettings(names: Readonly<Record<string, string>> = {}): Record<string, unknown> {
  const nameOf = (plugin: string, rule: string) => names[`${plugin}/${rule}`] ?? `${names[plugin] ?? plugin}/${rule}`;
  const settings = Object.entries(BORROWED_RULES).flatMap(([plugin, rules]) => Object.entries(rules).map(([rule, setting]) => [nameOf(plugin, rule), setting]));
  return Object.fromEntries(settings);
}
