# `recommended` turns on everything that is right for any JavaScript or TypeScript project

The rules of `eslint-plugin-unicorn` that protect a clean code principle were in an opt-in `recommended-extended` config (ADR 0006), and the rules for the TypeScript type system in an opt-in `typescript` config (ADR 0004). A project that turned on `recommended`, the name everyone looks for, got 51 rules and missed more than 260 others, among them full names instead of abbreviations and one empty value in a type. Those rules are now in `recommended`. `recommended-extended` and `recommended-extended-type-checked` are gone, and nothing was published under those names.

`eslint-plugin-unicorn` is a dependency of this package, so nobody has to install it. That answers ADR 0006's reason for keeping it out of `recommended`, which was that it would become a required peer dependency.

A config stays opt-in when it is for one runtime, framework or kind of file (`node`, `browser`, `react`, `css`, `json`, `html`, `package-json`), when it is about how the code was written (`ai`) or documented (`jsdoc`), or when it needs a plugin this package does not bring (the other `-extended` configs).

## Considered options

- **Keep `recommended-extended` and tell people to add it:** rejected, the rules this package is for should not depend on reading that far.
- **`eslint-plugin-unicorn` as a required peer dependency:** rejected, it is one more thing to install, and with it one more version to choose.

## Consequences

- `recommended` reports far more in an existing project. ESLint's bulk suppressions (`eslint --suppress-all`) record what is there, so only new code has to follow the rules at once.
- `--fix` also applies `eslint-plugin-unicorn`'s fixes, which this package has not reviewed.
- The package needs ESLint 10.4, as that plugin does. An Oxlint project gets ESLint installed with it, but does not run it.
- Oxlint loads the plugin through this package's `./unicorn` entry, because a package manager may keep a dependency where the project cannot name it.
- A project that loads `eslint-plugin-unicorn` itself must use the same version, because ESLint refuses two plugins under one name.
