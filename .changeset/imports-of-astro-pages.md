---
"@hey-proxie/clean-code-lint": patch
---

`import-x/no-cycle` reads an imported TypeScript file with TypeScript's parser when a `.js` file or an `.astro` page imports it. It printed "Error while parsing" and missed the circle.
