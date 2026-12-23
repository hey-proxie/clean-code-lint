# The package is `@hey-proxie/clean-code-lint`, and each rule stands on its own reason, not on one book

The package was `eslint-plugin-clean-code-book`: named for one linter although every rule runs in ESLint and Oxlint, and framed as the rules of one book although the `ai`, `typescript`, `node` and `react` rules never came from it. Before the first publish, while no user has a rule ID to migrate, we rename it to `@hey-proxie/clean-code-lint` with the rule prefix `clean-code/` in both linters, and every report and rule page gives the reason in our own words, with sources only as short references. This replaces the premise in ADR 0001 and ADR 0003 that a `recommended` rule must quote *Clean Code*; their other decisions (our own plugin, a separate opt-in `ai` config) stand.

## Considered options

- **`@hey-proxie/eslint-plugin-clean-code`**: ESLint's naming convention would give the prefix without an alias, but it names one of the two linters.
- **The package name as the prefix (`@hey-proxie/clean-code-lint/<rule>`)**: needs no alias, but is too long for a disable comment.

## Consequences

- The prefix does not follow from the package name. The shipped configs register the plugin as `clean-code`; a project that registers it by hand must use the same name.
- `clean-code/*` rule IDs become public at the first publish, so changing them after that is a breaking change.
