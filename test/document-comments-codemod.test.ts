/** The codemod `document-comments`, run on small projects: what each file holds after it, and that TypeScript accepts the result. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { codemod } from "./codemods.support.ts";

/**
 * A file after the codemod.
 * @param text the file before it
 */
function converted(text: string): string {
  return codemod({ "a.ts": text }, ["document-comments"])["a.ts"];
}

describe("codemod document-comments", () => {
  it("makes comments above a declaration and at the top of a file doc comments", () => {
    const before = `#!/usr/bin/env node\n// Reads the prices.\n// They are in cents.\nimport path from "./b.ts";\n\n// The longest wait.\nexport const LIMIT = path;\n`;
    const files = codemod({ "a.ts": before, "b.ts": "export default 1;\n" }, ["document-comments"]);
    assert.equal(files["a.ts"], `#!/usr/bin/env node\n/**\n * Reads the prices.\n * They are in cents.\n */\nimport path from "./b.ts";\n\n/** The longest wait. */\nexport const LIMIT = path;\n`);
  });

  it("takes an empty line after a comment at the top of a file, and not below the first line of code", () => {
    const rest = `\n\nexport const first = 1;\n\n// About both of these.\n\nexport const second = 2;\n`;
    assert.equal(converted(`// About the file.${rest}`), `/** About the file. */${rest}`);
  });

  it("does so for members and properties, and keeps their indent", () => {
    assert.equal(
      converted(`export class Box {\n  // How wide.\n  // In mm.\n  readonly width = 1;\n}\n\nexport const SIZES = {\n  /* The smallest. */\n  small: 1,\n};\n`),
      `export class Box {\n  /**\n   * How wide.\n   * In mm.\n   */\n  readonly width = 1;\n}\n\nexport const SIZES = {\n  /** The smallest. */\n  small: 1,\n};\n`,
    );
  });

  it("joins a comment to the doc comment right above it, unless that has tags", () => {
    assert.equal(converted(`/** The limit. */\n// Measured in May.\nexport const LIMIT = 1;\n`), `/**\n * The limit.\n *\n * Measured in May.\n */\nexport const LIMIT = 1;\n`);
    const tagged = `/**\n * Doubles.\n * @param size what to double\n */\n// Used twice.\nexport const twice = (size: number): number => size * 2;\n`;
    assert.equal(converted(tagged), tagged);
  });

  it("leaves a comment right above a doc comment", () => {
    const text = `export const first = 1;\n// Set in May.\n/** The limit. */\nexport const LIMIT = 1;\n`;
    assert.equal(converted(text), text);
  });

  it("writes no text that ends the comment or reads as a tag", () => {
    assert.equal(converted(`export const a = 1;\n// Finds src/**/*.ts with\n// @scope/tool in it.\nexport const b = 1;\n`), `export const a = 1;\n/**\n * Finds src/**\\/*.ts with\n * \`@scope/tool\` in it.\n */\nexport const b = 1;\n`);
  });

  it("leaves a comment that goes on from the end of a line of code", () => {
    const text = `export const LIMITS = {\n  memory: 1, // How many computers the host\n  // has room for.\n  disk: 2,\n};\n`;
    assert.equal(converted(text), text);
  });

  it("leaves a comment that documents nothing, or that a tool reads", () => {
    const text = [
      "export const first = 1;", "// ---- Sizes ----", "export const second = 2;", "// export const old = 1;", "export const third = 3; // The last.",
      "// About the group below.", "", "export function run(): number {", "  // Twice, since the first can fail.", "  const tries = 2;", "  return tries;", "}",
      "// @ts-expect-error -- not a number", "export const fourth: number = '4';", "",
    ].join("\n");
    assert.equal(converted(text), text);
  });
});
