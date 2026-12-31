# A change that needs more than one file is a codemod

`ts-types-in-types-file` reports thousands of types in a project that turns it on late, and each one has to be moved by hand: ESLint gives a rule one file at a time, and a type that moves changes the file it leaves, the file it goes to and every file that imports it. The package now has a command, `npx @hey-proxie/clean-code-lint codemod <name>`, for changes like that. The first codemod is `move-types`.

A codemod keeps to three rules:

- **It moves what the lint rule reports.** It runs the rule itself to find its work, so the two cannot disagree.
- **It lets TypeScript do what TypeScript already does.** `move-types` uses the "Move to file" refactoring of TypeScript's language service, which editors use too, and mends only what that leaves wrong.
- **It never leaves a file worse.** It counts the type errors of the files it touches before and after. A file whose change adds one is put back as it was, and named at the end.

A name for a shape that has none is a guess, made from the function, parameter or variable it belongs to. So `move-types` names shapes only with `--inline`.

## Considered options

- **An autofix or a suggestion in the rule:** rejected, a fix can change only the file it is reported in.
- **A codemod toolkit such as `jscodeshift` or `ts-morph`:** rejected, neither moves a type and mends its imports by itself, and each is one more dependency for everyone who only wants the lint rules.
- **A package of its own:** rejected for now, the codemod has to be the same version as the rule it runs.

## Consequences

- `typescript` is an optional peer dependency. Only the command needs it, together with ESLint and `typescript-eslint`.
- A codemod holds the whole project in memory and checks its types again after each file, so a project of 450 files takes a few minutes.
- Later codemods are commands beside this one.
