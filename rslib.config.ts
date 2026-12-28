import { readFileSync } from "node:fs";

import { libraryPreset } from "@a11ign/toolchain/rslib-presets";
import { defineConfig } from "@rslib/core";

const packageJson = JSON.parse(readFileSync(new URL("package.json", import.meta.url), "utf8"));

export default defineConfig({
  ...libraryPreset(packageJson, { dir: import.meta.dirname }),
  /** `tsconfig.build.json`, because the root `tsconfig.json` is the typecheck program and takes in the tests. */
  source: { tsconfigPath: "./tsconfig.build.json" },
});
