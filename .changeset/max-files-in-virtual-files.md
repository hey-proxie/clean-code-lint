---
"@hey-proxie/clean-code-lint": patch
---

`max-files-per-directory` no longer stops the lint with `ENOTDIR` on a script inside an `.astro` file, or any file a processor splits. It reads the real file's directory.
