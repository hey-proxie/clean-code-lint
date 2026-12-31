---
"@hey-proxie/clean-code-lint": minor
---

New rule in `recommended`, for test files: `no-source-text-in-tests` reports a test that reads a program file of the repository as text. Such a test fails when the code is renamed or reformatted and still works, and passes when the line is there but never runs.
