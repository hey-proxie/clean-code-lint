import { runRuleTests } from "../../testing/run-rule-tests.ts";
import rule from "./filename-matches-module.ts";

const errors = [{ messageId: "unrelated" }];
const parseLedger = "export function parseLedger() {}";

const allowed = (filename: string, code: string) => ({ name: `allows ${filename} with ${code}`, code, filename });
const reported = (code: string) => ({ name: `reports src/table.ts with ${code}`, code, filename: "src/table.ts", output: null, errors });

runRuleTests("filename-matches-module", rule, {
  valid: [
    ...["src/ledger.ts", "src/parse-ledger.ts", "src/parseLedger.ts", "src/ParseLedger.ts", "src/ledger_store.ts", "src/ledgers.ts", "src/parser.ts"].map((filename) => allowed(filename, parseLedger)),
    allowed("src/ledger/read.ts", parseLedger),
    allowed("src/summary.ts", "export const summarize = () => 1;"),
    allowed("src/retry-queue.ts", "class RetryQueue {}\nexport default RetryQueue;"),
    allowed("src/retry-queue.ts", "export default class RetryQueue {}"),
    allowed("src/retry-queue.ts", "const drain = 1, queue = 2;\nexport { drain, queue };"),
    allowed("src/table.ts", "export const COLUMNS = 3, tableWidth = 80;"),
    ...["src/index.ts", "src/main.ts", "src/cli.ts", "src/table.test.ts", "rslib.config.ts", "src/table-fixture.ts", "src/table-harness.ts"].map((filename) => allowed(filename, parseLedger)),
    ...["const width = 80;", "", 'export { parseLedger } from "./ledger.ts";', 'export * from "./ledger.ts";', "export default () => 1;", "export const { tableWidth } = size;", "export const { width, height } = size;", "export const { width } = size;\nexport const height = 2;", "export const [width, height] = size;", "export const { a: { width }, ...rest } = size;"].map((code) => allowed("src/table.ts", code)),
    allowed("src/table.d.ts", "export declare function parseLedger(): void;"),
    ...["export function parse() {}\nexport function print() {}", "export const REPO = 1;", "export function main() {}", "export interface Ledger {}", 'export function parse() {}\nexport * from "./ledger.ts";'].map((code) => allowed("src/table.ts", code)),
    ...["test/fixtures/table.ts", "src/__fixtures__/table.ts", "scripts/isolation-fixtures/table.ts"].map((filename) => allowed(filename, parseLedger)),
    { name: "one of several exports shares a word", code: "export const width = 1, tableHeight = 2;", filename: "src/table.ts", options: [{ severalExports: true }] },
    { name: "one of several names of a pattern shares a word", code: "export const { width, tableHeight } = size;", filename: "src/table.ts", options: [{ severalExports: true }] },
    { name: "a name that `ignore` matches", code: parseLedger, filename: "src/table.ts", options: [{ ignore: ["^table\\."] }] },
  ],
  invalid: [
    ...[
      parseLedger, "export class Ledger {}", "export const ledger = 1;", "const ledger = 1;\nexport { ledger };", "const ledger = 1;\nexport default ledger;",
      "export default function parseLedger() {}", "export const { ledger } = books;", "export const { table: ledger = 1 } = books;", "const table = 1;\nexport { table as ledger };", 'const ledger = 1;\nexport { ledger as "big ledger" };',
    ].map((code) => reported(code)),
    { name: "names the file and its first three exports", code: "export const a = 1, b = 2, c = 3, d = 4;", filename: "src/table.ts", options: [{ severalExports: true }], output: null, errors: [{ messageId: "unrelated", data: { name: "table.ts", exports: "`a`, `b`, `c`" } }] },
    { name: "names every name of a pattern, those inside another pattern and the rest too", code: "export const { a, b: [c], ...d } = tools;", filename: "src/table.ts", options: [{ severalExports: true }], output: null, errors: [{ messageId: "unrelated", data: { name: "table.ts", exports: "`a`, `c`, `d`" } }] },
    ...["export { type Row, parseLedger };", "export { parseLedger };\nexport type { Row };"].map((list) => reported(`interface Row {}\nfunction parseLedger() {}\n${list}`)),
    { name: "a type beside the one main export", code: "export interface Row {}\nexport function parseLedger() {}", filename: "src/table.ts", output: null, errors: [{ messageId: "unrelated", data: { name: "table.ts", exports: "`Row`, `parseLedger`" } }] },
    { name: "a short word is not a form of a longer one", code: "export const forest = 1;", filename: "src/for.ts", output: null, errors },
    { name: "two words that share three letters", code: "export const parent = 1;", filename: "src/park.ts", output: null, errors },
    { name: "a name that `ignore` does not match", code: parseLedger, filename: "src/table.ts", options: [{ ignore: ["^routes\\."] }], output: null, errors },
  ],
});
