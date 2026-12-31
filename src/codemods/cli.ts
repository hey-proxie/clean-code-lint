#!/usr/bin/env node
import { codemodRequest, reportText, runCodemod, USAGE } from "./codemod-command.ts";

const words = process.argv.slice(2);
const request = codemodRequest(words);
if (request) console.log(reportText(runCodemod(request)));
else {
  console.log(USAGE);
  process.exitCode = words.includes("--help") ? 0 : 1;
}
