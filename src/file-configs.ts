/** The opt-in `css`, `json`, `html` and `markdown` configs, for ESLint only. Their rules are in `src/file-rules.ts`. */
import type { ESLint, Linter } from "eslint";
import unicorn from "eslint-plugin-unicorn";

import { PLUGIN_PREFIX } from "./configs.ts";
import type { FileKind } from "./file-configs.types.ts";
import { CSS_RULES, FILE_RULE_SETTINGS, HTML_RULES, JSON_FILES_LEFT_ALONE, JSON_RULES, JSON_WITH_COMMENTS_FILES, MARKDOWN_RULES } from "./file-rules.ts";
import { builtOnce, installMessage, loadPeerPlugin } from "./peer-plugin.ts";

const CSS: FileKind = { name: "css", packageName: "@eslint/css", rules: Object.values(CSS_RULES).flat() };
const JSON_KIND: FileKind = { name: "json", packageName: "@eslint/json", rules: Object.values(JSON_RULES).flat() };
const HTML: FileKind = { name: "html", packageName: "@html-eslint/eslint-plugin", rules: Object.values(HTML_RULES).flat() };
const MARKDOWN: FileKind = { name: "markdown", packageName: "@eslint/markdown", rules: Object.values(MARKDOWN_RULES).flat() };

/** CSS-01 to CSS-04 on `.css` files. */
export const css = builtOnce((): Linter.Config[] => [{ ...fileConfig(CSS, "css"), files: ["**/*.css"] }]);

/** JSN-01 on `.json`, `.jsonc` and `.json5` files, each read by its own grammar. */
export const json = builtOnce((): Linter.Config[] => [
  { ...fileConfig(JSON_KIND, "json"), files: ["**/*.json"], ignores: [...JSON_FILES_LEFT_ALONE, ...JSON_WITH_COMMENTS_FILES] },
  { ...fileConfig(JSON_KIND, "jsonc"), files: JSON_WITH_COMMENTS_FILES, languageOptions: { allowTrailingCommas: true } },
  { ...fileConfig(JSON_KIND, "json5"), files: ["**/*.json5"] },
]);

/** HTM-01 to HTM-04 on `.html` files. */
export const html = builtOnce((): Linter.Config[] => [{ ...fileConfig(HTML, "html"), files: ["**/*.html"] }]);

/** MDN-01 to MDN-03 on `.md` files, read as GitHub reads them. */
export const markdown = builtOnce((): Linter.Config[] => [{ ...fileConfig(MARKDOWN, "gfm"), name: `${PLUGIN_PREFIX}/markdown`, files: ["**/*.md"] }]);

/** The plugins, the language and the rules for files of `kind`, read as `language`, one of the languages of the plugin for that kind. */
function fileConfig(kind: FileKind, language: string): Linter.Config {
  const settings = kind.rules.map((name) => [name, FILE_RULE_SETTINGS[name] ?? "error"]);
  return {
    name: `${PLUGIN_PREFIX}/${language}`,
    plugins: pluginsOf(kind),
    language: `${kind.name}/${language}`,
    rules: Object.fromEntries(settings) as Linter.RulesRecord,
  };
}

/** The plugin for files of `kind`, and `eslint-plugin-unicorn` where a rule needs it. */
function pluginsOf(kind: FileKind): Record<string, ESLint.Plugin> {
  const own = withLanguages(loadPeerPlugin(kind.packageName, kind.name, ruleNames(kind, kind.name)), kind);
  return ruleNames(kind, "unicorn").length === 0 ? { [kind.name]: own } : { [kind.name]: own, unicorn };
}

/** The rules of `kind` that come from the plugin with the prefix `prefix`, without it. */
function ruleNames(kind: FileKind, prefix: string): string[] {
  return kind.rules.filter((name) => name.startsWith(`${prefix}/`)).map((name) => name.slice(prefix.length + 1));
}

/**
 * `peer`, the plugin for files of `kind`. Where it is not installed nothing here can read such a file, so its stand-in gets languages
 * that report what to install.
 */
function withLanguages(peer: ESLint.Plugin, kind: FileKind): ESLint.Plugin {
  const missing = ["css", "json", "jsonc", "json5", "html", "gfm"].map((name) => [name, missingLanguage(kind)]);
  return peer.languages ? peer : { ...peer, languages: Object.fromEntries(missing) };
}

/** A language that reads no file of `kind`, and reports what to install instead. */
function missingLanguage(kind: FileKind): NonNullable<ESLint.Plugin["languages"]>[string] {
  const error = { message: installMessage(kind.packageName, kind.name), line: 1, column: 1 };
  return {
    fileType: "text",
    lineStart: 1,
    columnStart: 1,
    nodeTypeKey: "type",
    validateLanguageOptions: () => undefined,
    parse: () => ({ ok: false, errors: [error] }),
    createSourceCode: () => { throw new Error(error.message); },
  };
}
