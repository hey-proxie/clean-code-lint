# Catalog: the `package-json` config, a `package.json` that is valid and says what it needs

This catalog is the specification for the opt-in `package-json` config. It applies to every `package.json` and to no other file. Like `jsdoc`, it is a config of its own for one kind of content ([ADR 0004](adr/0004-language-configs-with-extended-companions.md)), and it stacks on `recommended`: `[...recommended, ...package-json]`.

PKG-01 and PKG-02 are rules of this plugin. The others are rules of `eslint-plugin-package-json`, an optional peer dependency that only this config needs, listed one by one. Its preset is not used. Its rules and ours read the file through its own parser, `jsonc-eslint-parser`. The rules do not run with `@eslint/json`'s `json/json` language: checked with version 1.15.1, they report nothing there.

The config is for ESLint only. Oxlint does not lint JSON files.

## The rule set at a glance

| Rule | Entry | Config | Class | Fix |
| --- | --- | --- | --- | --- |
| `package-json-node-version` | PKG-01 | package-json | syntax | no fix |
| `package-json-strict-json` | PKG-02 | package-json | syntax | no fix |
| `package-json/valid-author` | PKG-03 | package-json | third-party | the plugin's |
| `package-json/valid-bin` | PKG-03 | package-json | third-party | none |
| `package-json/valid-browser` | PKG-03 | package-json | third-party | none |
| `package-json/valid-bugs` | PKG-03 | package-json | third-party | none |
| `package-json/valid-bundleDependencies` | PKG-03 | package-json | third-party | none |
| `package-json/valid-config` | PKG-03 | package-json | third-party | none |
| `package-json/valid-contributors` | PKG-03 | package-json | third-party | none |
| `package-json/valid-cpu` | PKG-03 | package-json | third-party | none |
| `package-json/valid-description` | PKG-03 | package-json | third-party | none |
| `package-json/valid-dependencies` | PKG-03 | package-json | third-party | none |
| `package-json/valid-devDependencies` | PKG-03 | package-json | third-party | none |
| `package-json/valid-devEngines` | PKG-03 | package-json | third-party | none |
| `package-json/valid-directories` | PKG-03 | package-json | third-party | none |
| `package-json/valid-engines` | PKG-03 | package-json | third-party | none |
| `package-json/valid-exports` | PKG-03 | package-json | third-party | none |
| `package-json/valid-files` | PKG-03 | package-json | third-party | none |
| `package-json/valid-funding` | PKG-03 | package-json | third-party | none |
| `package-json/valid-gypfile` | PKG-03 | package-json | third-party | none |
| `package-json/valid-homepage` | PKG-03 | package-json | third-party | none |
| `package-json/valid-keywords` | PKG-03 | package-json | third-party | none |
| `package-json/valid-libc` | PKG-03 | package-json | third-party | none |
| `package-json/valid-license` | PKG-03 | package-json | third-party | none |
| `package-json/valid-main` | PKG-03 | package-json | third-party | none |
| `package-json/valid-man` | PKG-03 | package-json | third-party | none |
| `package-json/valid-module` | PKG-03 | package-json | third-party | none |
| `package-json/valid-name` | PKG-03 | package-json | third-party | none |
| `package-json/valid-optionalDependencies` | PKG-03 | package-json | third-party | none |
| `package-json/valid-os` | PKG-03 | package-json | third-party | none |
| `package-json/valid-packageManager` | PKG-03 | package-json | third-party | none |
| `package-json/valid-peerDependencies` | PKG-03 | package-json | third-party | none |
| `package-json/valid-peerDependenciesMeta` | PKG-03 | package-json | third-party | none |
| `package-json/valid-private` | PKG-03 | package-json | third-party | none |
| `package-json/valid-publishConfig` | PKG-03 | package-json | third-party | none |
| `package-json/valid-repository` | PKG-03 | package-json | third-party | none |
| `package-json/valid-scripts` | PKG-03 | package-json | third-party | none |
| `package-json/valid-sideEffects` | PKG-03 | package-json | third-party | none |
| `package-json/valid-type` | PKG-03 | package-json | third-party | none |
| `package-json/valid-version` | PKG-03 | package-json | third-party | none |
| `package-json/valid-workspaces` | PKG-03 | package-json | third-party | none |
| `package-json/valid-peerDependenciesMeta-relationship` | PKG-03 | package-json | third-party | none |
| `package-json/valid-repository-directory` | PKG-03 | package-json | third-party | none |
| `package-json/require-name` | PKG-04 | package-json | third-party | none |
| `package-json/require-version` | PKG-04 | package-json | third-party | none |
| `package-json/require-type` | PKG-04 | package-json | third-party | the plugin's |
| `package-json/require-license` | PKG-04 | package-json | third-party | none |
| `package-json/require-files` | PKG-04 | package-json | third-party | none |
| `package-json/unique-dependencies` | PKG-05 | package-json | third-party | none |
| `package-json/no-redundant-files` | PKG-05 | package-json | third-party | none |
| `package-json/no-redundant-publishConfig` | PKG-05 | package-json | third-party | none |
| `package-json/specify-peers-locally` | PKG-06 | package-json | third-party | none |
| `package-json/order-properties` | PKG-07 | package-json | third-party | the plugin's |
| `package-json/sort-collections` | PKG-07 | package-json | third-party | the plugin's |
| `package-json/restrict-dependency-ranges` | PKG-08 | package-json | third-party | none |

## Entries

### PKG-01 · Say which Node versions the code runs on

- **Source:** npm Docs, package.json § engines.
- **Class:** syntax.
- **Why:** the version decides which language features the code may use. `recommended` reads it too, to choose which rules to turn on.
- **Rule:** `package-json-node-version`
- **Reports:** no `engines.node`; a value that is not a semver range, such as `"twenty"`; and a range with no oldest version, such as `"*"` or `"<26"`. A private package is not exempt: its code runs on some Node too.
- **Does not report:** a range that starts at an old version. Which versions to support is the project's decision.
- **Existing rules (checked 2026-12-24):** `eslint-plugin-package-json`'s `require-engines` asks for `engines` but not for `node` in it, and its `valid-engines` accepts `"twenty"`.

### PKG-02 · Write strict JSON, with each key once

- **Source:** RFC 8259, § 4 Objects.
- **Class:** syntax.
- **Why:** npm and Node refuse a file that is not strict JSON. A key written twice is worse, because nothing complains: the first value is dropped.
- **Rule:** `package-json-strict-json`
- **Reports:** a file `JSON.parse` refuses, and each repeated key, at any depth.
- **Existing rules (checked 2026-12-24):** `@eslint/json` has `no-duplicate-keys` and a strict parser, but `eslint-plugin-package-json`'s rules do not run with it, and a file has one parser.

### PKG-03 · Every field that is there is valid

- **Class:** third-party.
- **Why:** A field npm cannot read is ignored or refused, often only when the package is published or installed.
- **Rules:** `package-json/valid-author`, `package-json/valid-bin`, `package-json/valid-browser`, `package-json/valid-bugs`, `package-json/valid-bundleDependencies`, `package-json/valid-config`, `package-json/valid-contributors`, `package-json/valid-cpu`, `package-json/valid-description`, `package-json/valid-dependencies`, `package-json/valid-devDependencies`, `package-json/valid-devEngines`, `package-json/valid-directories`, `package-json/valid-engines`, `package-json/valid-exports`, `package-json/valid-files`, `package-json/valid-funding`, `package-json/valid-gypfile`, `package-json/valid-homepage`, `package-json/valid-keywords`, `package-json/valid-libc`, `package-json/valid-license`, `package-json/valid-main`, `package-json/valid-man`, `package-json/valid-module`, `package-json/valid-name`, `package-json/valid-optionalDependencies`, `package-json/valid-os`, `package-json/valid-packageManager`, `package-json/valid-peerDependencies`, `package-json/valid-peerDependenciesMeta`, `package-json/valid-private`, `package-json/valid-publishConfig`, `package-json/valid-repository`, `package-json/valid-scripts`, `package-json/valid-sideEffects`, `package-json/valid-type`, `package-json/valid-version`, `package-json/valid-workspaces`, `package-json/valid-peerDependenciesMeta-relationship`, `package-json/valid-repository-directory`

### PKG-04 · The package says what it is

- **Class:** third-party.
- **Why:** A reader, npm and Node should not have to guess the name, the module system, the licence, or which files are published. The plugin does not ask a private package for `name`, `version`, `license` or `files`.
- **Rules:** `package-json/require-name`, `package-json/require-version`, `package-json/require-type`, `package-json/require-license`, `package-json/require-files`

### PKG-05 · Nothing is declared twice or for nothing

- **Class:** third-party.
- **Why:** A dependency in two places, or a setting with no effect, makes the reader ask which one counts.
- **Rules:** `package-json/unique-dependencies`, `package-json/no-redundant-files`, `package-json/no-redundant-publishConfig`

### PKG-06 · A peer dependency is tested with

- **Class:** third-party.
- **Why:** A package that asks its users to install a peer must install that peer itself, or its tests run without it.
- **Rules:** `package-json/specify-peers-locally`

### PKG-07 · Everything has one place

- **Class:** third-party.
- **Why:** A reader finds a field or a dependency where it always is, and two branches that each add one rarely conflict. The fix sorts the file.
- **Rules:** `package-json/order-properties`, `package-json/sort-collections`
- **In the config:** `order-properties` is named `package-json-order/order-properties`. On its own it stops ESLint at a file that is not valid JSON, so it is wrapped to leave that file to PKG-02.
- **Setting:** `sort-collections` leaves `exports` alone, because its order has a meaning: the first condition that matches is used.

### PKG-08 · Everyone develops with the same versions

- **Class:** third-party.
- **Why:** A range in `devDependencies` lets a new release of a tool change what the build or the linter does, with no change in this repository to point at.
- **Rules:** `package-json/restrict-dependency-ranges`
- **Setting:** `devDependencies` are exact. `dependencies` are left alone, because a published package needs ranges there, or its users install two copies.

## Left out

| Rule | Why |
| --- | --- |
| `package-json/require-engines` | `package-json-node-version` (PKG-01) asks for `engines.node`, not only `engines`. |
| `package-json/no-empty-fields` | It reports `"mcpServers": {}`, which another tool reads. A field npm does not know can still mean something when it is empty. |
| `package-json/repository-shorthand` | A matter of style. |
| `package-json/require-description` | Useful for npm search, but not for reading the code. |
| `package-json/require-exports` | A package can use `main`, or only have a `bin`. |
| `package-json/require-repository` | Useful on npm, but not for reading the code. |
| `package-json/require-sideEffects` | Only a package made for bundlers needs it. |
| `package-json/require-attribution` | CMT-08 leaves who wrote what to version control. |
| `package-json/no-local-dependencies` | Correct inside a monorepo. |
| `package-json/bin-name-casing` | Needs a project's own choice of style or limits. |
| `package-json/consistent-package-manager-declaration` | Needs a project's own choice of style or limits. |
| `package-json/consistent-property-aliases` | Needs a project's own choice of style or limits. |
| `package-json/exports-subpaths-style` | Needs a project's own choice of style or limits. |
| `package-json/no-nonportable-scripts` | Needs a project's own choice of style or limits. |
| `package-json/prefer-scoped-name` | Needs a project's own choice of style or limits. |
| `package-json/prefer-rolling-workspace-spec` | Needs a project's own choice of style or limits. |
| `package-json/require-override-restrictions` | Most packages do not need this field. |
| `package-json/require-package-json-export` | Most packages do not need this field. |
| `package-json/require-author` | Most packages do not need this field. |
| `package-json/require-bin` | Most packages do not need this field. |
| `package-json/require-browser` | Most packages do not need this field. |
| `package-json/require-bugs` | Most packages do not need this field. |
| `package-json/require-bundleDependencies` | Most packages do not need this field. |
| `package-json/require-config` | Most packages do not need this field. |
| `package-json/require-contributors` | Most packages do not need this field. |
| `package-json/require-cpu` | Most packages do not need this field. |
| `package-json/require-dependencies` | Most packages do not need this field. |
| `package-json/require-devDependencies` | Most packages do not need this field. |
| `package-json/require-devEngines` | Most packages do not need this field. |
| `package-json/require-directories` | Most packages do not need this field. |
| `package-json/require-funding` | Most packages do not need this field. |
| `package-json/require-gypfile` | Most packages do not need this field. |
| `package-json/require-homepage` | Most packages do not need this field. |
| `package-json/require-keywords` | Most packages do not need this field. |
| `package-json/require-libc` | Most packages do not need this field. |
| `package-json/require-main` | Most packages do not need this field. |
| `package-json/require-man` | Most packages do not need this field. |
| `package-json/require-module` | Most packages do not need this field. |
| `package-json/require-optionalDependencies` | Most packages do not need this field. |
| `package-json/require-os` | Most packages do not need this field. |
| `package-json/require-packageManager` | Most packages do not need this field. |
| `package-json/require-peerDependencies` | Most packages do not need this field. |
| `package-json/require-peerDependenciesMeta` | Most packages do not need this field. |
| `package-json/require-private` | Most packages do not need this field. |
| `package-json/require-publishConfig` | Most packages do not need this field. |
| `package-json/require-scripts` | Most packages do not need this field. |
| `package-json/require-types` | Most packages do not need this field. |
| `package-json/restrict-dist-tags` | Needs a project's own choice of style or limits. |
| `package-json/restrict-private-properties` | Needs a project's own choice of style or limits. |
| `package-json/restrict-top-level-properties` | Needs a project's own choice of style or limits. |
| `package-json/scripts-name-casing` | Needs a project's own choice of style or limits. |
