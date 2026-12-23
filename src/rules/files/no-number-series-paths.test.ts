import { runRuleTests } from "../../testing/run-rule-tests.ts";
import rule from "./no-number-series-paths.ts";

const code = "export const answer = 42;";

const file = (filename: string) => ({ name: `reports the file ${filename}`, code, filename, output: null, errors: [{ messageId: "file" }] });
const directory = (filename: string) => ({ name: `reports a directory of ${filename}`, code, filename, output: null, errors: [{ messageId: "directory" }] });
const allowed = (filename: string) => ({ name: `allows ${filename}`, code, filename });

runRuleTests("no-number-series-paths", rule, {
  valid: [
    ...["src/gh-ledger/retry-queue.ts", "src/index.ts", "src/retry-queue.test.ts"].map(allowed),
    ...["src/sha256.ts", "src/to-base64.ts", "src/utf-8.ts", "src/http2.ts", "src/ipv4.ts", "src/es2015.ts", "src/es6/parse.ts"].map(allowed),
    ...["src/channel-tables-4.1.2.test.ts", "src/pool-decline-2-1-348.test.ts", "src/report-2026-12-23.ts"].map(allowed),
    ...["src/api/v2/users.ts", "src/users-v2.ts", "src/h1.tsx"].map(allowed),
    ...["migrations/0002-add-users.ts", "src/2fa.ts", "src/issue-1420.test.ts", "src/pages/404.tsx"].map(allowed),
    { name: "a name that `ignore` matches", code, filename: "src/q1/report.ts", options: [{ ignore: ["^q[1-4]$"] }] },
    { name: "a file outside the directory the linter runs in: only its own name is read", code, filename: "../part3/parse.ts" },
  ],
  invalid: [
    ...["src/gh-ledger-m2.ts", "src/linear-part2.test.ts", "src/acceptance-commands-part19.test.ts"].map(file),
    ...["src/acceptance-commands.test.support-2.ts", "src/utils2.ts", "src/ledger_2.ts", "src/ledgerPart3.ts", "src/2.ts"].map(file),
    ...["src/ledger-part3/parse.ts", "src/ledger-2/parse.ts", "src/part1/wake/parse.ts"].map(directory),
    { name: "a term elsewhere in the name does not hide the number", code, filename: "src/sha256-m1.ts", output: null, errors: [{ messageId: "file" }] },
    { name: "a numbered file in a numbered directory", code, filename: "src/part1/wake-m2.ts", output: null, errors: [{ messageId: "directory" }, { messageId: "file" }] },
    { name: "a name that `ignore` does not match", code, filename: "src/wake-m2.ts", options: [{ ignore: ["^q[1-4]$"] }], output: null, errors: [{ messageId: "file" }] },
    { name: "a file with nothing in it", code: "", filename: "src/wake-m2.ts", output: null, errors: [{ messageId: "file" }] },
  ],
});
