import { readFileSync } from "node:fs";

import { libraryPreset } from "@a11ign/toolchain/rslib-presets";
import { defineConfig } from "@rslib/core";

const packageJson = JSON.parse(readFileSync(new URL("package.json", import.meta.url), "utf8"));

const preset = libraryPreset(packageJson, { dir: import.meta.dirname });

export default defineConfig({
  ...preset,
  /** The preset builds what `exports` names. The command is in `bin`, so its entry is added here. */
  lib: preset.lib.map((library) => ({ ...library, source: { ...library.source, entry: { ...library.source.entry, cli: "./src/codemods/cli.ts" } } })),
  /** `tsconfig.build.json`, because the root `tsconfig.json` is the typecheck program and takes in the tests. */
  source: { tsconfigPath: "./tsconfig.build.json" },
});
