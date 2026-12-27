---
"@hey-proxie/clean-code-lint": minor
---

Two rules that read types stop reporting names that are right. `no-container-in-name` accepts a boolean named as a question, such as `isList`. `predicate-returns-boolean` accepts a member of an object whose type already declares that name, since the type chose it.
