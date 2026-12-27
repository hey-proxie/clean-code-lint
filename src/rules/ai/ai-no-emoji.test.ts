import { runRuleTests } from "../../testing/run-rule-tests.ts";
import rule from "./ai-no-emoji.ts";

const CHECK_MARK = "\u{2705}";
const ROCKET = "\u{1F680}";
const PARTY_POPPER = "\u{1F389}";
const WARNING_SIGN = "\u{26A0}\u{FE0F}";
const FIRE = "\u{1F525}";
const SPARKLES = "\u{2728}";
const TECHNOLOGIST = "\u{1F469}\u{200D}\u{1F4BB}";
const THUMBS_UP = "\u{1F44D}\u{1F3FD}";
const UK_FLAG = "\u{1F1EC}\u{1F1E7}";
const COMBINING_KEYCAP = "\u{FE0F}\u{20E3}";

runRuleTests("ai-no-emoji", rule, {
  valid: [
    { name: "arrows and check marks are not emoji", code: "logger.info(\"Step 1 → Step 2 ✓\");" },
    { name: "©, ™ and ↔ without U+FE0F show as text", code: "const notice = \"© 2024 Acme™ ↔ ✔\";" },
    { name: "JSX text is not checked by default", code: `export const Welcome = () => <h1>${PARTY_POPPER} Welcome</h1>;`, filename: "file.tsx" },
    { name: "an allowed emoji", code: `const done = "${CHECK_MARK}";`, options: [{ allow: [CHECK_MARK] }] },
    { name: "an allowed emoji written with U+FE0F in the option", code: `const warn = "${WARNING_SIGN}";`, options: [{ allow: ["⚠"] }] },
    { name: "an escaped emoji is not a literal emoji in the source", code: "const rocket = \"\\u{1F680}\";" },
    { name: "a regex is not a string", code: `const any = /${ROCKET}/u;` },
  ],
  invalid: [
    {
      name: "each emoji in a log message",
      code: `logger.info("${CHECK_MARK} Invoices exported ${ROCKET}");`,
      output: null,
      errors: [
        { messageId: "emoji", data: { emoji: CHECK_MARK }, line: 1, column: 14, endColumn: 15 },
        { messageId: "emoji", data: { emoji: ROCKET }, line: 1, column: 34, endColumn: 36 },
      ],
    },
    { name: "an emoji in a comment", code: `// ${FIRE} hot path\nrun();`, output: null, errors: [{ messageId: "emoji", data: { emoji: FIRE } }] },
    { name: "an emoji in a doc comment", code: `/** Sends the invoice ${SPARKLES} */\nexport function send() {}`, output: null, errors: 1 },
    { name: "an emoji in a template literal", code: `const m = \`done \${count} ${SPARKLES}\`;`, output: null, errors: 1 },
    { name: "a text symbol asked to show as emoji with U+FE0F", code: `const w = "${WARNING_SIGN} careful";`, output: null, errors: [{ messageId: "emoji", data: { emoji: WARNING_SIGN } }] },
    { name: "a ZWJ sequence and a skin tone count once each", code: `const a = "${TECHNOLOGIST} and ${THUMBS_UP}";`, output: null, errors: [{ messageId: "emoji", data: { emoji: TECHNOLOGIST } }, { messageId: "emoji", data: { emoji: THUMBS_UP } }] },
    { name: "a flag counts once", code: `const flag = "${UK_FLAG}";`, output: null, errors: [{ messageId: "emoji", data: { emoji: UK_FLAG } }] },
    { name: "a keycap", code: `const one = "1${COMBINING_KEYCAP}";`, output: null, errors: [{ messageId: "emoji", data: { emoji: `1${COMBINING_KEYCAP}` } }] },
    { name: "an emoji on a later line of a block comment", code: `/*\n * fast ${ROCKET}\n */\nrun();`, output: null, errors: [{ messageId: "emoji", line: 2, column: 9 }] },
    { name: "JSX text with checkJsxText", code: `export const Welcome = () => <h1>${PARTY_POPPER} Welcome</h1>;`, filename: "file.tsx", options: [{ checkJsxText: true }], output: null, errors: [{ messageId: "emoji", data: { emoji: PARTY_POPPER } }] },
    { name: "a JSX attribute string is a string", code: `export const Logo = () => <img alt="${ROCKET}" />;`, filename: "file.tsx", output: null, errors: 1 },
  ],
});
