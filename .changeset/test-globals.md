---
"@hey-proxie/clean-code-lint": minor
---

`recommended` turns `unicorn/no-global-object-property-assignment` off in test files, where a test swaps a global such as `fetch` for a stand-in and puts it back. The rule's own page advises this. It still reports everywhere else.
