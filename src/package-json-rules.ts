/**
 * The rules of the opt-in `package-json` config, by their entry in `docs/catalog-package-json.md`, which also says why every other
 * rule of `eslint-plugin-package-json` is left out. The config is for ESLint only: Oxlint does not lint JSON files.
 */

/** PKG-01 and PKG-02: this plugin's own rules. */
export const PACKAGE_JSON_SYNTAX_RULES = ["package-json-node-version", "package-json-strict-json"] as const;

/** `eslint-plugin-package-json`'s rules, by their names without its `package-json/` prefix. */
export const PACKAGE_JSON_RULES = {
  /** Every field that is there is valid */
  "PKG-03": [
    "valid-author",
    "valid-bin",
    "valid-browser",
    "valid-bugs",
    "valid-bundleDependencies",
    "valid-config",
    "valid-contributors",
    "valid-cpu",
    "valid-description",
    "valid-dependencies",
    "valid-devDependencies",
    "valid-devEngines",
    "valid-directories",
    "valid-engines",
    "valid-exports",
    "valid-files",
    "valid-funding",
    "valid-gypfile",
    "valid-homepage",
    "valid-keywords",
    "valid-libc",
    "valid-license",
    "valid-main",
    "valid-man",
    "valid-module",
    "valid-name",
    "valid-optionalDependencies",
    "valid-os",
    "valid-packageManager",
    "valid-peerDependencies",
    "valid-peerDependenciesMeta",
    "valid-private",
    "valid-publishConfig",
    "valid-repository",
    "valid-scripts",
    "valid-sideEffects",
    "valid-type",
    "valid-version",
    "valid-workspaces",
    "valid-peerDependenciesMeta-relationship",
    "valid-repository-directory",
  ],
  /** The package says what it is */
  "PKG-04": [
    "require-name",
    "require-version",
    "require-type",
    "require-license",
    "require-files",
  ],
  /** Nothing is declared twice or for nothing */
  "PKG-05": [
    "unique-dependencies",
    "no-redundant-files",
    "no-redundant-publishConfig",
  ],
  /** A peer dependency is tested with */
  "PKG-06": [
    "specify-peers-locally",
  ],
} as const;

export const PACKAGE_JSON_FILES = ["**/package.json"];
