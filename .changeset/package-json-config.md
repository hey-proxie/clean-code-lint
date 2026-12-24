---
"@hey-proxie/clean-code-lint": minor
---

An opt-in `package-json` config, for ESLint only, on every `package.json` (`docs/catalog-package-json.md`). Two rules are new: `package-json-node-version` asks for `engines.node` as a range that names the oldest supported Node version, which `recommended-extended` reads to choose its rules, and `package-json-strict-json` reports a key written twice and JSON that npm refuses. The other 50 are rules of `eslint-plugin-package-json`, listed one by one: every field that is there is valid, the package says its name, module system, licence and published files, and nothing is declared twice. `eslint-plugin-package-json` 1.15 is a new optional peer dependency, needed only by this config. Every other config is unchanged.
