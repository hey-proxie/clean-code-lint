/** When `stepdown-order` reports a function but does not move it, because the move could change what the code does. */
import { runRuleTests } from "../../testing/run-rule-tests.ts";
import rule from "./stepdown-order.ts";

const report = [{ messageId: "functionAboveCaller" }];

runRuleTests("stepdown-order", rule, {
  valid: [],
  invalid: [
    {
      name: "a function that a `var` of the same name also declares is not moved, without parameters",
      code: "export function outer() {\n  function helper() { return 1; }\n  function main() { return helper(); }\n  var helper;\n  return main();\n}",
      output: null,
      errors: report,
    },
    {
      name: "a function that a `var` of the same name also declares is not moved, with parameters too",
      code: "export function outer() {\n  function helper(x) { return x; }\n  function main() { return helper(1); }\n  var helper;\n  return main();\n}",
      output: null,
      errors: report,
    },
    {
      name: "no fix when a region directive lies between the function and its new place",
      code: "export function b() { return 1 }\n/* eslint-disable no-console */\nexport function a() { return b() }\n",
      output: null,
      errors: report,
    },
    {
      name: "no fix when a coverage region comment lies between the function and its new place",
      code: "export function b() { return 1 }\n// c8 ignore start\nexport function a() { return b() }\n// c8 ignore stop\n",
      output: null,
      errors: report,
    },
    {
      name: "no fix when the function holds a region directive that would cover different code after the move",
      code: "export function b() {\n  /* eslint-disable */\n  return 1\n}\nexport function a() { return b() }\n",
      output: null,
      errors: report,
    },
    {
      name: "no fix in sloppy-mode code",
      code: "function b() { return 1; }\nfunction a() { return b(); }\n",
      output: null,
      filename: "file.js",
      sourceType: "script",
      errors: report,
    },
    {
      name: "no fix in a sloppy script with a block-level function: no import, no export, no \"use strict\"",
      code: "function f(x) {\n  if (x) {\n    function b() { return 1; }\n    function a() { return b(); }\n    return a();\n  }\n}\n",
      output: null,
      filename: "file.js",
      errors: report,
    },
    {
      name: "no fix in a file with no import or export, which may be a script",
      code: "function b() {\n  return 1;\n}\nfunction a() {\n  return b();\n}\n",
      output: null,
      filename: "file.js",
      errors: report,
    },
    {
      name: "no fix in a block",
      code: "export function f(x: boolean): number {\n  if (x) {\n    function b(): number { return 1; }\n    function a(): number { return b(); }\n    return a();\n  }\n  return 0;\n}\n",
      output: null,
      errors: report,
    },
    {
      name: "no fix in a `switch` case",
      code: "export function f(x: number): number {\n  switch (x) {\n    case 1:\n      function b(): number { return 1; }\n      function a(): number { return b(); }\n      return a();\n  }\n  return 0;\n}\n",
      output: null,
      errors: report,
    },
    {
      name: "no fix in a namespace",
      code: "namespace N {\n  function b() { return 1; }\n  export function a() { return b(); }\n}\n",
      output: null,
      errors: report,
    },
    {
      name: "no fix when a `var` has the same name",
      code: "export function outer() {\n  function b() { return 1; }\n  function a() { return b(); }\n  var b;\n  return a();\n}\n",
      output: null,
      errors: report,
    },
    {
      name: "no fix when a parameter has the same name",
      code: "export function outer(b) {\n  function b() { return 1; }\n  function a() { return b(); }\n  return a();\n}\n",
      output: null,
      filename: "file.js",
      errors: report,
    },
    {
      name: "no fix when the function shares its line with other code",
      code: "function b() { return 1; } function a() { return b(); }\n",
      output: null,
      errors: report,
    },
    {
      name: "no fix when other code follows the caller on its last line",
      code: "function b() { return 1; }\nfunction a() { return b(); } a();\n",
      output: null,
      errors: report,
    },
  ],
});
