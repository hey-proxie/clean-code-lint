import tseslint from "typescript-eslint";

const TYPESCRIPT_EXTENSIONS = [".ts", ".mts", ".cts", ".tsx"];

/**
 * How `import-x/no-cycle` follows an import. The plugin's own default follows JavaScript alone, so it would see no circle in TypeScript. It reads an
 * imported file with the parser of the file that imports it, so a circle through a `.js` file or an `.astro` page would be missed, with an error for each.
 */
export const IMPORT_PATH_SETTINGS = {
  "import-x/extensions": [".js", ".mjs", ".cjs", ".jsx", ...TYPESCRIPT_EXTENSIONS],
  "import-x/parsers-next": [{ parser: tseslint.parser, extensions: TYPESCRIPT_EXTENSIONS }],
};
