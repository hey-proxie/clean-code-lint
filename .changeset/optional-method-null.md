---
"@hey-proxie/clean-code-lint": patch
---

`ts-no-null-and-undefined` no longer reports an optional method that answers `null`, such as `read?(url: string): string | null`. The `?` says that the method may be missing, which is another question than what it answers.
