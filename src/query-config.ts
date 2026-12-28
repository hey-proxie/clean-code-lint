/** The opt-in `tanstack-query` config: QRY-01 to QRY-03 on every file. */
import type { Linter } from "eslint";

import { ALL_FILES, PLUGIN_PREFIX, pluginRules } from "./configs.ts";
import { QUERY_RULES } from "./opt-in-rules.ts";
import { builtOnce, loadPeerPlugin } from "./peer-plugin.ts";

const names = Object.values(QUERY_RULES).flat();

export const tanstackQuery = builtOnce((): Linter.Config[] => [
  {
    name: `${PLUGIN_PREFIX}/tanstack-query`,
    files: ALL_FILES,
    plugins: { "@tanstack/query": loadPeerPlugin("@tanstack/eslint-plugin-query", "tanstack-query", names) },
    rules: pluginRules("@tanstack/query", names),
  },
]);
