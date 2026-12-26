---
"@hey-proxie/clean-code-lint": minor
---

`ai-no-inline-comments` accepts a comment in a block with no statement, such as an empty `catch`. ESLint's `no-empty`, which `recommended` turns on, asks for a reason there, so the two rules contradicted each other. A comment beside code, or in an empty function body, is still reported.
