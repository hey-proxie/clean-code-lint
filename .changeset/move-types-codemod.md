---
"@hey-proxie/clean-code-lint": minor
---

Adds the command `npx @hey-proxie/clean-code-lint codemod move-types`, which moves the types `ts-types-in-types-file` reports to types files and mends the imports of every file that uses them. `--inline` also names and moves shapes written where they are used. A file is left as it was where the move would cause a type error.
