import { runRuleTests } from "../../testing/run-rule-tests.ts";
import rule from "./ts-types-in-types-file.ts";

const REPORT = [
  "export function acceptanceReport(body: string | null | undefined, run: (command: string) => number, deps: {",
  "  commandExists?: (token: string) => boolean;",
  "  capabilities?: JobCapabilities;",
  "} = {}): { ok: boolean; lines: string[] } {",
  "  return { ok: run(body ?? \"\") === 0 && deps !== null, lines: [] };",
  "}",
].join("\n");

const NAMED_REPORT = [
  "import type { AcceptanceDeps, AcceptanceReport, CommandRunner } from \"./acceptance-report.types.ts\";",
  "export function acceptanceReport(body: string | null | undefined, run: CommandRunner, deps: AcceptanceDeps = {}): AcceptanceReport {",
  "  return { ok: run(body ?? \"\") === 0 && deps !== null, lines: [] };",
  "}",
].join("\n");

const DEFINITIONS = "export interface Row {\n  id: number;\n  at: { line: number };\n}\nexport type Check = (row: Row) => boolean;";

runRuleTests("ts-types-in-types-file", rule, {
  valid: [
    { name: "the reported signature, with its types imported", code: NAMED_REPORT },
    { name: "definitions in a file's own types file", filename: "invoice.types.ts", code: DEFINITIONS },
    { name: "definitions in the types file of a directory", filename: "index.types.ts", code: DEFINITIONS },
    { name: "definitions in types.ts", filename: "types.ts", code: DEFINITIONS },
    { name: "definitions in a .types.tsx file", filename: "view.types.tsx", code: DEFINITIONS },
    { name: "definitions in a .types.mts file", filename: "invoice.types.mts", code: DEFINITIONS },
    { name: "definitions in a declaration file", filename: "legacy.d.ts", code: DEFINITIONS },
    { name: "definitions in the project's shared types directory", filename: "src/types/invoice.ts", code: DEFINITIONS },
    { name: "names, unions, arrays, tuples and generics, which put other types together", code: "let a: string | null;\nlet b: Row[];\nlet c: [number, number];\nlet d: Map<string, Row>;\nlet e: \"on\" | \"off\";" },
    { name: "a type made from a value of the file", code: "const SIZES = [\"small\", \"large\"] as const;\nexport type Size = (typeof SIZES)[number];" },
    { name: "a type made from a member of a value of the file", code: "const config = { sizes: { small: 1 } };\ntype Size = keyof typeof config.sizes;" },
    { name: "an inline type made from a value of the file", code: "const SIZES = { small: 1 };\nexport let chosen: { size: keyof typeof SIZES };" },
    { name: "declare global", code: "export {};\ndeclare global {\n  interface Window {\n    app: { name: string };\n  }\n}" },
    { name: "declare module, which ts-no-module-augmentation judges", code: "export {};\ndeclare module \"express\" {\n  interface Request {\n    user: string;\n  }\n}" },
    { name: "a class and an enum, which are values too", code: "export class Row {\n  id = 0;\n}\nexport enum Size {\n  Small,\n}" },
    { name: "plain JavaScript", filename: "file.js", code: "export function run(command, { retries } = {}) {\n  return [command, retries];\n}" },
  ],
  invalid: [
    {
      name: "the user's case: a signature that defines a function type, an options type and a result type",
      filename: "acceptance-report.ts",
      code: REPORT,
      output: null,
      errors: [{ messageId: "inline", line: 1 }, { messageId: "inline", line: 1 }, { messageId: "inline", line: 4 }],
    },
    {
      name: "the message names the types file that goes with the file",
      filename: "invoice.ts",
      code: "export interface Row {\n  id: number;\n}",
      output: null,
      errors: [{ message: /The type `Row` is defined among the code of `invoice\.ts`\..*`invoice\.types\.ts`/ }],
    },
    { name: "a test's types go in the types file of what it tests", filename: "invoice.test.ts", code: "type Row = string;", output: null, errors: [{ message: /`invoice\.types\.ts`/ }] },
    { name: "a type alias, exported or not", code: "type Id = string;\nexport type Name = string;", output: null, errors: [{ messageId: "declaration", line: 1 }, { messageId: "declaration", line: 2 }] },
    { name: "an interface with types inside it, once", code: "interface Row {\n  at: { line: number };\n  check: (id: number) => boolean;\n}", output: null, errors: [{ messageId: "declaration" }] },
    { name: "a nested literal, once", code: "let row: { at: { line: number } };", output: null, errors: [{ messageId: "inline" }] },
    { name: "a type argument", code: "const rows = new Map<string, { id: number }>();", output: null, errors: [{ messageId: "inline" }] },
    { name: "a type assertion", code: "const row = JSON.parse(text) as { id: number };", output: null, errors: [{ messageId: "inline" }] },
    { name: "a member of a union and an array's element", code: "let row: { id: number } | null;\nlet rows: Array<{ id: number }>;", output: null, errors: [{ messageId: "inline" }, { messageId: "inline" }] },
    { name: "a class field", code: "class Board {\n  row: { id: number } | null = null;\n}", output: null, errors: [{ messageId: "inline" }] },
    { name: "a mapped type and a constructor type", code: "let flags: { [K in Name]: boolean };\nlet make: new () => Row;", output: null, errors: [{ messageId: "inline" }, { messageId: "inline" }] },
    { name: "a component's props", filename: "row.tsx", code: "export function Row({ id }: { id: number }) {\n  return <p>{id}</p>;\n}", output: null, errors: [{ messageId: "inline" }] },
    { name: "a type made from an imported value, which a types file can import too", code: "import { SIZES } from \"./sizes.ts\";\nexport type Size = keyof typeof SIZES;", output: null, errors: [{ messageId: "declaration" }] },
    { name: "a type in a namespace", code: "export namespace Orders {\n  export type Id = string;\n}", output: null, errors: [{ messageId: "declaration" }] },
    { name: "a file whose name only ends in the word", filename: "wait-types.ts", code: "export type Id = string;", output: null, errors: [{ messageId: "declaration" }] },
  ],
});
