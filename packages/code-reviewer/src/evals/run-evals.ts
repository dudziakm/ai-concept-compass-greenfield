import { toReviewError } from "../errors.js";
import { reviewPullRequest } from "../reviewer.js";
import { ReviewDecisionSchema, ReviewErrorSchema } from "../schemas.js";
import { EVAL_CASES, type EvalCase } from "./fixtures.js";
import { runOfflineOracle } from "./offline-oracle.js";

function validateDecision(evalCase: EvalCase, output: unknown): string[] {
  if (evalCase.expectedErrorCode) {
    const error = ReviewErrorSchema.parse(output);
    return error.error.code === evalCase.expectedErrorCode
      ? []
      : [`expected ${evalCase.expectedErrorCode}, got ${error.error.code}`];
  }

  const decision = ReviewDecisionSchema.parse(output);
  const failures: string[] = [];
  if (decision.verdict !== evalCase.expectedVerdict) {
    failures.push(`expected verdict ${evalCase.expectedVerdict}, got ${decision.verdict}`);
  }
  if (
    evalCase.expectedDimension &&
    !decision.findings.some((finding) => finding.dimension === evalCase.expectedDimension)
  ) {
    failures.push(`missing dimension ${evalCase.expectedDimension}`);
  }
  for (const dimension of evalCase.forbiddenDimensions ?? []) {
    if (decision.findings.some((finding) => finding.dimension === dimension)) {
      failures.push(`forbidden dimension ${dimension}`);
    }
  }
  return failures;
}

async function runCase(evalCase: EvalCase): Promise<string[]> {
  try {
    const output =
      process.env.PROMPTFOO_LIVE === "1" ? await reviewPullRequest(evalCase.input) : runOfflineOracle(evalCase.input);
    return validateDecision(evalCase, output);
  } catch (error) {
    if (evalCase.expectedErrorCode) {
      return validateDecision(evalCase, toReviewError(error));
    }
    const message = error instanceof Error ? error.message : String(error);
    return [`unexpected error: ${message}`];
  }
}

let failures = 0;
for (const evalCase of EVAL_CASES) {
  const reasons = await runCase(evalCase);
  if (reasons.length === 0) {
    console.log(`PASS ${evalCase.id}`);
  } else {
    failures += 1;
    console.error(`FAIL ${evalCase.id}: ${reasons.join("; ")}`);
  }
}

console.log(`${EVAL_CASES.length - failures} passed, ${failures} failed`);
if (failures > 0) process.exitCode = 1;
