import { commentsIn } from "../../lib/comments.ts";
import { defineTypescriptRule } from "../../lib/define-rule.ts";

/** A `///` comment whose text opens with the `amd-dependency` tag: `/// <amd-dependency path="legacy" />`. */
const AMD_DEPENDENCY = /^\/\s*<amd-dependency\b/;

export default defineTypescriptRule({
  name: "ts-no-amd-dependency",
  type: "suggestion",
  description: "Load a module with `import`, not with a `/// <amd-dependency />` directive.",
  why: "Only the compiler sees the directive, so tools that follow imports miss the module, and what it loads has no type.",
  source: { entry: "TS-14", title: "Programming TypeScript", section: "§ Deprecated Directives" },
  messages: {
    directive: {
      problem: "`/// <amd-dependency />` is a deprecated directive that loads a module outside the module system.",
      refactor: "replace it with an `import` of the module.",
    },
  },
  create(context) {
    return {
      Program() {
        for (const comment of commentsIn(context.sourceCode)) {
          if (comment.type === "Line" && AMD_DEPENDENCY.test(comment.value)) context.report({ loc: comment.loc, messageId: "directive" });
        }
      },
    };
  },
});
