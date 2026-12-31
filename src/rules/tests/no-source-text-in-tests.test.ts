import { runRuleTests } from "../../testing/run-rule-tests.ts";
import rule from "./no-source-text-in-tests.ts";

const filename = "file.test.ts";
const reported = (file: string) => ({ filename, errors: [{ messageId: "sourceText", data: { file } }], output: null });

runRuleTests("no-source-text-in-tests", rule, {
  valid: [
    { name: "a file the test wrote in its own folder", code: "const dir = mkdtempSync('x'); readFileSync(join(dir, 'src', 'bin.ts'), 'utf8');", filename },
    { name: "a path from a function's parameter", code: "const read = (root: string) => readFileSync(join(root, 'server.ts'), 'utf8');", filename },
    { name: "a data file beside the test", code: "readFileSync(new URL('./answers.json', import.meta.url), 'utf8');", filename },
    { name: "a workflow of the repository", code: "readFileSync(join(import.meta.dirname, '../.github/workflows/ci.yml'), 'utf8');", filename },
    { name: "a built file", code: "readFileSync(join(import.meta.dirname, '../dist/index.mjs'), 'utf8');", filename },
    { name: "a built file, with the folder in a constant", code: "const dist = join(import.meta.dirname, '../dist'); readFileSync(join(dist, 'index.mjs'), 'utf8');", filename },
    { name: "a declaration file", code: "readFileSync(new URL('./index.d.ts', import.meta.url), 'utf8');", filename },
    { name: "code that is data for a test", code: "readFileSync(new URL('./fixtures/input.ts', import.meta.url), 'utf8');", filename },
    { name: "someone else's code", code: "readFileSync(new URL('./vendor/sdk.js', import.meta.url), 'utf8');", filename },
    { name: "code in a folder of test data", code: "readFileSync(new URL('./test-data/input.ts', import.meta.url), 'utf8');", filename },
    { name: "code in a `testdata` folder", code: "readFileSync(new URL('./testdata/input.ts', import.meta.url), 'utf8');", filename },
    { name: "`new.target`, which is no place", code: "function Page() { readFileSync(join(new.target, 'server.ts'), 'utf8'); }", filename },
    { name: "importing the code", code: "const server = await import(new URL('./server.ts', import.meta.url).href);", filename },
    { name: "a `let`, whose value may have changed", code: "let place = import.meta.url; readFileSync(new URL('./server.ts', place), 'utf8');", filename },
    {
      name: "a data file whose name a loaded module gives",
      code: "const { DATA } = await import(new URL('./gaps.ts', import.meta.url).href); readFileSync(join(import.meta.dirname, DATA), 'utf8');",
      filename,
    },
    {
      name: "a data file whose name is read from a loaded module",
      code: "const gaps = await import(new URL('./gaps.ts', import.meta.url).href); readFileSync(join(import.meta.dirname, gaps.DATA), 'utf8');",
      filename,
    },
    { name: "a part taken out of a value", code: "const { data } = placesBeside(new URL('./gaps.ts', import.meta.url)); readFileSync(data, 'utf8');", filename },
    { name: "constants that name each other", code: "const a = () => b; const b = () => a; readFileSync(a, 'utf8');", filename },
    { name: "no argument", code: "readFileSync();", filename },
  ],
  invalid: [
    { name: "a URL beside the test", code: "readFileSync(new URL('./server.ts', import.meta.url), 'utf8');", ...reported("./server.ts") },
    { name: "a URL made into a path", code: "const server = readFileSync(fileURLToPath(new URL('./server.ts', import.meta.url)), 'utf8');", ...reported("./server.ts") },
    { name: "`import.meta.dirname`", code: "readFileSync(resolve(import.meta.dirname, 'capture-probes.ts'), 'utf8');", ...reported("capture-probes.ts") },
    { name: "`__dirname`, through `fs`", code: "fs.readFileSync(path.join(__dirname, '../src/cart.js'), 'utf8');", ...reported("../src/cart.js") },
    { name: "the asynchronous read", code: "await readFile(new URL('./cart.tsx', import.meta.url), 'utf8');", ...reported("./cart.tsx") },
    { name: "a root in a constant", code: "const ROOT = fileURLToPath(new URL('../', import.meta.url)); readFileSync(join(ROOT, 'src/pins.ts'), 'utf8');", ...reported("src/pins.ts") },
    { name: "the whole path in a constant", code: "const FILE = new URL('./cart.ts', import.meta.url);\ntest('a', () => { readFileSync(FILE, 'utf8'); });", ...reported("./cart.ts") },
    { name: "a name in a template", code: "readFileSync(new URL(`${name}.ts`, import.meta.url), 'utf8');", ...reported(".ts") },
  ],
});
