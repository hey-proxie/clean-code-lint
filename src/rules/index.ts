/** Every rule of the plugin, by name. `src/configs.ts` says which config each one is in. */
import type { CleanCodeRule } from "../lib/define-rule.types.ts";
import aiNoCeremonialCatch from "./ai/ai-no-ceremonial-catch.ts";
import aiNoEmoji from "./ai/ai-no-emoji.ts";
import aiNoInlineComments from "./ai/ai-no-inline-comments.ts";
import aiNoPlaceholderImplementation from "./ai/ai-no-placeholder-implementation.ts";
import aiNoPlaceholderValues from "./ai/ai-no-placeholder-values.ts";
import fieldsFirst from "./classes/fields-first.ts";
import lawOfDemeter from "./classes/law-of-demeter.ts";
import noConcreteInheritance from "./classes/no-concrete-inheritance.ts";
import noGetterChains from "./classes/no-getter-chains.ts";
import noHybridClass from "./classes/no-hybrid-class.ts";
import noMutableStaticState from "./classes/no-mutable-static-state.ts";
import noOverloadedConstructors from "./classes/no-overloaded-constructors.ts";
import noProtectedFields from "./classes/no-protected-fields.ts";
import noSubtypeCheck from "./classes/no-subtype-check.ts";
import noTrivialAccessors from "./classes/no-trivial-accessors.ts";
import oneSwitchPerType from "./classes/one-switch-per-type.ts";
import noAttributionComments from "./comments/no-attribution-comments.ts";
import noCommentedOutCode from "./comments/no-commented-out-code.ts";
import noHtmlInComments from "./comments/no-html-in-comments.ts";
import noJournalComments from "./comments/no-journal-comments.ts";
import noPositionMarkers from "./comments/no-position-markers.ts";
import noRedundantComments from "./comments/no-redundant-comments.ts";
import filenameMatchesModule from "./files/filename-matches-module.ts";
import maxFilesPerDirectory from "./files/max-files-per-directory.ts";
import noNumberSeriesPaths from "./files/no-number-series-paths.ts";
import noVaguePaths from "./files/no-vague-paths.ts";
import errorHandlingIsOneThing from "./functions/error-handling-is-one-thing.ts";
import loopVariableInLoop from "./functions/loop-variable-in-loop.ts";
import maxBlockStatements from "./functions/max-block-statements.ts";
import noCommandQueryMix from "./functions/no-command-query-mix.ts";
import noComplexCondition from "./functions/no-complex-condition.ts";
import noFlagArgument from "./functions/no-flag-argument.ts";
import noPureDelegator from "./functions/no-pure-delegator.ts";
import returnBooleanDirectly from "./functions/return-boolean-directly.ts";
import stepdownOrder from "./functions/stepdown-order.ts";
import jsdocNamesEveryParameter from "./jsdoc/jsdoc-names-every-parameter.ts";
import nameLengthMatchesScope from "./names/name-length-matches-scope.ts";
import noContainerInName from "./names/no-container-in-name.ts";
import noEncodings from "./names/no-encodings.ts";
import noNoiseWords from "./names/no-noise-words.ts";
import noNumberSeriesNames from "./names/no-number-series-names.ts";
import noSideEffectsInPredicates from "./names/no-side-effects-in-predicates.ts";
import predicateReturnsBoolean from "./names/predicate-returns-boolean.ts";
import nodeExitAfterFatalError from "./node/node-exit-after-fatal-error.ts";
import nodeNoErrorMessageMatching from "./node/node-no-error-message-matching.ts";
import nodeNoRecursiveNextTick from "./node/node-no-recursive-next-tick.ts";
import nodeNoSyncInHandler from "./node/node-no-sync-in-handler.ts";
import packageJsonNodeVersion from "./package-json/package-json-node-version.ts";
import packageJsonStrictJson from "./package-json/package-json-strict-json.ts";
import reactNoStateMutation from "./react/react-no-state-mutation.ts";
import reactNoUntypedEmptyState from "./react/react-no-untyped-empty-state.ts";
import noDisabledTests from "./tests/no-disabled-tests.ts";
import noSharedTestState from "./tests/no-shared-test-state.ts";
import noSourceTextInTests from "./tests/no-source-text-in-tests.ts";
import testAsserts from "./tests/test-asserts.ts";
import tsNoAmdDependency from "./typescript/ts-no-amd-dependency.ts";
import tsNoDefiniteAssignmentAssertion from "./typescript/ts-no-definite-assignment-assertion.ts";
import tsNoModuleAugmentation from "./typescript/ts-no-module-augmentation.ts";
import tsNoNullAndUndefined from "./typescript/ts-no-null-and-undefined.ts";
import tsNoNullableTypeAlias from "./typescript/ts-no-nullable-type-alias.ts";
import tsTypesInTypesFile from "./typescript/ts-types-in-types-file.ts";

export const rules: Record<string, CleanCodeRule> = {
  "ai-no-ceremonial-catch": aiNoCeremonialCatch,
  "ai-no-emoji": aiNoEmoji,
  "ai-no-inline-comments": aiNoInlineComments,
  "ai-no-placeholder-implementation": aiNoPlaceholderImplementation,
  "ai-no-placeholder-values": aiNoPlaceholderValues,
  "error-handling-is-one-thing": errorHandlingIsOneThing,
  "fields-first": fieldsFirst,
  "jsdoc-names-every-parameter": jsdocNamesEveryParameter,
  "law-of-demeter": lawOfDemeter,
  "loop-variable-in-loop": loopVariableInLoop,
  "max-block-statements": maxBlockStatements,
  "max-files-per-directory": maxFilesPerDirectory,
  "name-length-matches-scope": nameLengthMatchesScope,
  "no-attribution-comments": noAttributionComments,
  "no-command-query-mix": noCommandQueryMix,
  "no-commented-out-code": noCommentedOutCode,
  "no-complex-condition": noComplexCondition,
  "no-concrete-inheritance": noConcreteInheritance,
  "no-container-in-name": noContainerInName,
  "no-disabled-tests": noDisabledTests,
  "no-encodings": noEncodings,
  "no-flag-argument": noFlagArgument,
  "no-getter-chains": noGetterChains,
  "no-html-in-comments": noHtmlInComments,
  "no-hybrid-class": noHybridClass,
  "no-journal-comments": noJournalComments,
  "no-mutable-static-state": noMutableStaticState,
  "no-noise-words": noNoiseWords,
  "no-number-series-names": noNumberSeriesNames,
  "no-number-series-paths": noNumberSeriesPaths,
  "no-overloaded-constructors": noOverloadedConstructors,
  "no-position-markers": noPositionMarkers,
  "no-protected-fields": noProtectedFields,
  "no-pure-delegator": noPureDelegator,
  "no-redundant-comments": noRedundantComments,
  "no-shared-test-state": noSharedTestState,
  "no-source-text-in-tests": noSourceTextInTests,
  "no-side-effects-in-predicates": noSideEffectsInPredicates,
  "no-subtype-check": noSubtypeCheck,
  "no-trivial-accessors": noTrivialAccessors,
  "no-vague-paths": noVaguePaths,
  "filename-matches-module": filenameMatchesModule,
  "node-exit-after-fatal-error": nodeExitAfterFatalError,
  "node-no-error-message-matching": nodeNoErrorMessageMatching,
  "node-no-recursive-next-tick": nodeNoRecursiveNextTick,
  "node-no-sync-in-handler": nodeNoSyncInHandler,
  "one-switch-per-type": oneSwitchPerType,
  "package-json-node-version": packageJsonNodeVersion,
  "package-json-strict-json": packageJsonStrictJson,
  "predicate-returns-boolean": predicateReturnsBoolean,
  "react-no-state-mutation": reactNoStateMutation,
  "react-no-untyped-empty-state": reactNoUntypedEmptyState,
  "return-boolean-directly": returnBooleanDirectly,
  "stepdown-order": stepdownOrder,
  "test-asserts": testAsserts,
  "ts-no-amd-dependency": tsNoAmdDependency,
  "ts-no-definite-assignment-assertion": tsNoDefiniteAssignmentAssertion,
  "ts-no-module-augmentation": tsNoModuleAugmentation,
  "ts-no-null-and-undefined": tsNoNullAndUndefined,
  "ts-no-nullable-type-alias": tsNoNullableTypeAlias,
  "ts-types-in-types-file": tsTypesInTypesFile,
};
