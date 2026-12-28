/** What `stepdown-order` reports for the methods of a class, which it never moves. */
import { runRuleTests } from "../../testing/run-rule-tests.ts";
import rule from "./stepdown-order.ts";

const methodReport = [{ messageId: "methodAboveCaller" }];

runRuleTests("stepdown-order", rule, {
  valid: [
    { name: "methods in stepdown order", code: "class A {\n  a() { return this.b(); }\n  b() { return 1; }\n}" },
    {
      name: "`this` inside a nested `function` is not the instance",
      code: "class A {\n  b() { return 1; }\n  a() { return function () { return this.b(); }; }\n}",
    },
    { name: "a static and an instance method with the same name are different methods", code: "class A {\n  static b() { return 1; }\n  a() { return this.b(); }\n}" },
  ],
  invalid: [
    {
      name: "a class method is reported without a fix",
      code: "class A {\n  b() { return 1; }\n  a() { return this.b(); }\n}\n",
      output: null,
      errors: [{ messageId: "methodAboveCaller", data: { name: "b", caller: "a" }, line: 2 }],
    },
    {
      name: "a private method called from the constructor",
      code: "class A {\n  #b() { return 1; }\n  constructor() { this.#b(); }\n}\n",
      output: null,
      errors: [{ messageId: "methodAboveCaller", data: { name: "#b", caller: "constructor" } }],
    },
    {
      name: "a static method called through the class name",
      code: "class A {\n  static b() { return 1; }\n  static a() { return A.b(); }\n}\n",
      output: null,
      errors: methodReport,
    },
    {
      name: "a method called from an arrow function in a field",
      code: "class A {\n  b() { return 1; }\n  handle = () => this.b();\n}\n",
      output: null,
      errors: [{ messageId: "methodAboveCaller", data: { name: "b", caller: "handle" } }],
    },
  ],
});
