/**
 * The basic rules of ESLint and typescript-eslint that `recommended` turns on, listed one by one under their entry in
 * `docs/catalog-basics.md`: the mistakes both projects' own presets report, and how modules are imported. No preset is used, so a
 * new version of either cannot change what is reported without a decision here. The ESLint and the Oxlint config are built from
 * these lists.
 */

/** Rules of ESLint core, on every file. */
export const BASIC_RULES = {
  /** BAS-01: code that cannot do what it says */
  mistakes: [
    "for-direction", "no-async-promise-executor", "no-compare-neg-zero", "no-cond-assign", "no-constant-binary-expression", "no-constant-condition", "no-dupe-else-if",
    "no-duplicate-case", "no-ex-assign", "no-loss-of-precision", "no-self-assign", "no-sparse-arrays", "no-unassigned-vars", "no-unexpected-multiline", "no-unsafe-finally",
    "no-unsafe-optional-chaining", "require-yield", "use-isnan", "valid-typeof",
  ],
  /** BAS-02: the first error is kept */
  errors: ["no-useless-catch", "preserve-caught-error"],
  /** BAS-03: nothing is left over */
  leftovers: [
    "no-debugger", "no-empty-pattern", "no-empty-static-block", "no-extra-boolean-cast", "no-unused-labels", "no-unused-private-class-members", "no-useless-assignment", "no-useless-escape",
  ],
  /** BAS-04: a regular expression matches what it seems to */
  regularExpressions: [
    "no-control-regex", "no-empty-character-class", "no-invalid-regexp", "no-misleading-character-class", "no-regex-spaces", "no-useless-backreference",
  ],
  /** BAS-05: no name or character that misleads */
  misleading: [
    "no-case-declarations", "no-delete-var", "no-global-assign", "no-irregular-whitespace", "no-nonoctal-decimal-escape", "no-prototype-builtins", "no-shadow-restricted-names",
  ],
} as const;

/** BAS-05: ESLint core's rule that Oxlint does not have. A module, and so every TypeScript file, cannot hold what it reports. */
export const ESLINT_ONLY_BASIC_RULES = ["no-octal"] as const;

/** BAS-06: what TypeScript's compiler reports by itself, on every file but TypeScript's. */
export const COMPILER_RULES = [
  "constructor-super", "getter-return", "no-class-assign", "no-const-assign", "no-dupe-class-members", "no-dupe-keys", "no-func-assign", "no-import-assign",
  "no-new-native-nonconstructor", "no-obj-calls", "no-redeclare", "no-setter-return", "no-this-before-super", "no-unsafe-negation", "no-with",
] as const;

/** BAS-06: ESLint core's rule that Oxlint does not have, because its parser refuses the code. */
export const ESLINT_ONLY_COMPILER_RULES = ["no-dupe-args"] as const;

/** BAS-07: a module is imported once. A type import beside a value import is two statements of different kinds, and is left alone. */
export const IMPORT_RULES = { "no-duplicate-imports": ["error", { allowSeparateTypeImports: true }] } as const;

/** BAS-08: today's syntax for variables and arguments, on TypeScript files, whose compiler writes older syntax where it is needed. */
export const MODERN_SYNTAX_RULES = ["no-var", "prefer-const", "prefer-rest-params", "prefer-spread"] as const;

/** Rules of typescript-eslint, on TypeScript files, by their names without the `@typescript-eslint/` prefix. */
export const BASIC_TYPESCRIPT_RULES = {
  /** TS-01 */
  "no-explicit-any": "error",
  /** TS-03 */
  "no-non-null-assertion": "error",
  /** TS-13: owner sign-off on `lib` */
  "triple-slash-reference": ["error", { path: "never", types: "prefer-import", lib: "never" }],
  /** BAS-07 */
  "consistent-type-imports": "error",
  /** BAS-09: the compiler's checks stay on */
  "ban-ts-comment": ["error", { minimumDescriptionLength: 10 }],
  "no-extra-non-null-assertion": "error",
  "no-non-null-asserted-nullish-coalescing": "error",
  "no-non-null-asserted-optional-chain": "error",
  "no-unsafe-declaration-merging": "error",
  /** BAS-10: a type says what it means */
  "no-duplicate-enum-values": "error",
  "no-empty-object-type": "error",
  "no-invalid-void-type": "error",
  "no-misused-new": "error",
  "no-unnecessary-type-constraint": "error",
  "no-unsafe-function-type": "error",
  "no-wrapper-object-types": "error",
  "prefer-as-const": "error",
  "prefer-literal-enum-member": "error",
  "unified-signatures": "error",
  /** BAS-11: modules and plain functions, not older substitutes */
  "no-extraneous-class": "error",
  "no-namespace": "error",
  "no-require-imports": "error",
  "no-this-alias": "error",
  "prefer-namespace-keyword": "error",
  /** BAS-12: every statement does something */
  "no-array-constructor": "error",
  "no-dynamic-delete": "error",
  "no-unused-expressions": "error",
  "no-useless-constructor": "error",
} as const;

/** The rules of `BASIC_TYPESCRIPT_RULES` that Oxlint has under ESLint core's name, and reads TypeScript with. */
export const OXLINT_CORE_NAMES: ReadonlySet<string> = new Set(["no-array-constructor", "no-unused-expressions", "no-useless-constructor"]);

/** Each of the rules `names`, set to `level`. */
export function coreRules(names: readonly string[], level: "error" | "off" = "error"): Record<string, "error" | "off"> {
  return Object.fromEntries(names.map((name) => [name, level]));
}

/** Every rule of ESLint core that is on for every file and that both linters have. */
export const SHARED_BASIC_RULES = { ...coreRules([...Object.values(BASIC_RULES).flat(), ...COMPILER_RULES]), ...IMPORT_RULES };

/** What the entry for TypeScript files adds, but for typescript-eslint's rules, in both linters. */
export const SHARED_TYPESCRIPT_SETTINGS = { ...coreRules(COMPILER_RULES, "off"), ...coreRules(MODERN_SYNTAX_RULES) };
