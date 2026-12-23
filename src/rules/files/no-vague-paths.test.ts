import { runRuleTests } from "../../testing/run-rule-tests.ts";
import rule from "./no-vague-paths.ts";

const code = "export const answer = 42;";

const file = (filename: string) => ({ name: `reports the file ${filename}`, code, filename, output: null, errors: [{ messageId: "file" }] });
const directory = (filename: string) => ({ name: `reports a directory of ${filename}`, code, filename, output: null, errors: [{ messageId: "directory" }] });
const allowed = (filename: string) => ({ name: `allows ${filename}`, code, filename });

runRuleTests("no-vague-paths", rule, {
  valid: [
    ...["src/date-format.ts", "src/date-utils.ts", "src/helper-socket.ts", "src/common-words.ts", "src/lib/parse.ts", "src/shared/parse.ts", "src/core/parse.ts"].map(allowed),
    { name: "a word that is not in `words`", code, filename: "src/utils.ts", options: [{ words: ["shared"] }] },
    { name: "a file outside the directory the linter runs in: only its own name is read", code, filename: "../utils/parse.ts" },
  ],
  invalid: [
    ...["src/utils.ts", "src/Utils.ts", "src/helper.test.ts", "src/misc.js", "src/common.tsx"].map(file),
    ...["src/helpers/parse.ts", "utils/dates/parse.ts"].map(directory),
    { name: "a vague file in a vague directory", code, filename: "src/common/helpers.ts", output: null, errors: [{ messageId: "directory" }, { messageId: "file" }] },
    { name: "a word in `words`", code, filename: "src/shared/parse.ts", options: [{ words: ["shared"] }], output: null, errors: [{ messageId: "directory" }] },
    { name: "a file with nothing in it", code: "", filename: "src/utils.ts", output: null, errors: [{ messageId: "file" }] },
  ],
});
