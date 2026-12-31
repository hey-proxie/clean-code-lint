---
"@hey-proxie/clean-code-lint": minor
---

Adds the codemod `array-sorting`: `npx @hey-proxie/clean-code-lint codemod array-sorting` turns `sort()` of a new array into `toSorted()`. With `--compare <file>` it also names the order texts are sorted in, with a function that gives the order they have now.
