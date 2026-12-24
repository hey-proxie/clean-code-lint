# `eslint-plugin-unicorn`'s rules are chosen by principle and split by language, not bundled as one config

`eslint-plugin-unicorn` has 386 rules, for JavaScript, Node, the browser, CSS, HTML, JSON and more. We take them in the shape ADR 0004 set: each rule goes in the `-extended` config of the language it is about, so nobody has to know which plugin it came from. The general JavaScript and TypeScript rules go in `recommended-extended`, since they extend what `recommended` checks. A rule is in when it protects a clean code principle, and the catalog gives the reason for every rule that is out. How many reports a rule makes is not a reason: a project can record its existing reports and fix them over time.

## Considered options

- **One `unicorn` config:** rejected, DOM rules leak into Node projects, and users think in languages, not plugins.
- **The plugin's `recommended` preset:** rejected, it includes rules that contradict ours (`no-null`, `no-process-exit`, `prefer-switch`), and a new version could change what we report without a decision here.
- **In `recommended` itself:** rejected, it would make the plugin a required peer dependency (ADR 0004).
- **Oxlint's native `unicorn` rules:** rejected for now, they cover only part of the list. Oxlint loads the same plugin as ESLint instead, under the name `unicorn-js`, because it reserves `unicorn`.

## Consequences

- The version of the plugin the tests run with must have every rule placed in the catalog, so an upgrade that adds a rule asks for a decision.
- The rule IDs differ between the linters: `unicorn/<name>` in ESLint, `unicorn-js/<name>` in Oxlint.
