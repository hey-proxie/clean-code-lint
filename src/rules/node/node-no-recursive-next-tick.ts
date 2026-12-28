import type { SourceCode } from "eslint";

import { asTs, type TSESTree } from "../../lib/ast.ts";
import { defineNodeRule } from "../../lib/define-rule.ts";
import { enclosingFunctions, functionNamed, isMemberNamed, isMethodCall } from "./node-calls.ts";

const PROCESS = new Set(["process"]);
const NEXT_TICK = new Set(["nextTick"]);

/** The name of the function that `call`, a `process.nextTick(…)`, schedules from inside itself (looked up in `sourceCode`); else `null`. */
function recursiveName(sourceCode: SourceCode, call: TSESTree.CallExpression): string | null {
  const [argument] = call.arguments;
  if (!argument || !isMethodCall(call, PROCESS, NEXT_TICK)) return null;
  if (isMemberNamed(argument, "arguments", "callee")) return "arguments.callee";
  if (argument.type !== "Identifier") return null;
  const scheduled = functionNamed(sourceCode, argument);
  return scheduled && enclosingFunctions(call).includes(scheduled) ? argument.name : null;
}

export default defineNodeRule({
  name: "node-no-recursive-next-tick",
  type: "problem",
  description: "Don't break work up by having a function schedule itself again with `process.nextTick()`.",
  why: "Node empties this queue before it does anything else, so a function that keeps refilling it stops all timers, files and requests.",
  source: { entry: "NODE-03", title: "Distributed Systems with Node.js", section: "§ Event Loop Tips" },
  messages: {
    recursive: {
      problem: "`{{name}}` schedules itself again with `process.nextTick()`, so the queue it runs from never empties and the event loop never moves on.",
      refactor: "continue the next batch with `setImmediate({{name}})`, which lets the event loop handle I/O between batches.",
    },
  },
  create(context) {
    return {
      CallExpression(node) {
        const name = recursiveName(context.sourceCode, asTs<TSESTree.CallExpression>(node));
        if (name !== null) context.report({ node, messageId: "recursive", data: { name } });
      },
    };
  },
});
