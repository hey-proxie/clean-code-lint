---
"@hey-proxie/clean-code-lint": minor
---

`ts-no-null-and-undefined` also reports a field that allows `null` in an object type written inside `Partial<…>`, as in `Partial<{ body: string | null }>`, and a mapped type marked `?` whose type allows `null`. Both add `undefined` as a `?` on the field does. A named type in `Partial<…>` is not reported.
