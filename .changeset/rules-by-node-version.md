---
"@hey-proxie/clean-code-lint": minor
---

`recommended-extended` follows the Node versions a project supports. Ten rules of `eslint-plugin-unicorn` that ask for a newer feature turn on when `engines.node` in the project's `package.json` starts at a version that has it: `prefer-dispose`, `prefer-error-is-error`, `prefer-promise-try` and `prefer-regexp-escape` from Node 24, and `prefer-get-or-insert-computed`, `prefer-iterator-concat`, `prefer-temporal`, `prefer-temporal-conversion`, `prefer-uint8array-base64` and `prefer-uint8array-hex` from Node 26. Without `engines.node` none of them is on. `no-invalid-temporal-arithmetic` is now on for every project. `semver` is a new dependency, which reads the range.
