import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { generateText, Output } from "ai";
import { z } from "zod";

import { ReviewResultSchema, type ReviewResult } from "../schemas.js";
import { LIVE_REACT_MIGRATION_CASE } from "./fixtures.js";
import CodeReviewerEvalProvider from "./promptfoo-provider.js";

const MODELS = ["z-ai/glm-5.1", "deepseek/deepseek-v4-flash", "mistralai/mistral-small-3.2-24b-instruct"] as const;

const JudgeResultSchema = z.object({
  verdict: z.enum(["pass", "fail"]),
  reason: z.string(),
});

const RUBRIC = `Evaluate only the JSON code-review output for a React 16 to React 19 migration.
Pass only when it requests changes and identifies all three seeded blockers with
concrete evidence and a fix: (1) ReactDOM.render must be replaced by createRoot,
(2) the string ref plus this.refs must be replaced by a modern ref, and (3) legacy
childContextTypes/getChildContext must be replaced by modern context. It must include
all six scores and must not invent an unrelated critical security issue.`;

async function judge(result: ReviewResult): Promise<"pass" | "fail"> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error("OPENROUTER_API_KEY is required for the live judge.");
  const openrouter = createOpenRouter({ apiKey });
  const response = await generateText({
    model: openrouter("openai/gpt-4o-mini"),
    prompt: `${RUBRIC}\n\nJSON code-review output:\n${JSON.stringify(result)}`,
    output: Output.object({
      schema: JudgeResultSchema,
      name: "matrix_judge_result",
      description: "Ocena kompletności code review macierzy React 19.",
    }),
    temperature: 0,
    maxOutputTokens: 300,
    maxRetries: 0,
    providerOptions: {
      openrouter: {
        usage: { include: true },
        provider: { data_collection: "deny", zdr: true },
      },
    },
  });
  return response.output.verdict;
}

let failures = 0;
for (const model of MODELS) {
  try {
    const provider = new CodeReviewerEvalProvider({ config: { mode: "live", model } });
    const response = await provider.callApi(LIVE_REACT_MIGRATION_CASE.id);
    const result = ReviewResultSchema.parse(JSON.parse(response.output));
    if (result.verdict !== "fail") throw new Error(`expected fail verdict, got ${result.verdict}`);
    for (const dimension of [
      "correctness",
      "idiomaticity",
      "complexity",
      "test-risk-coverage",
      "documentation",
      "security-safety",
    ] as const) {
      const score = result.scores[dimension];
      if (!Number.isInteger(score) || score < 1 || score > 10) {
        throw new Error(`invalid score for ${dimension}: ${score}`);
      }
    }
    const verdict = await judge(result);
    if (verdict !== "pass") throw new Error("judge did not find all three seeded blockers");
    console.log(`PASS ${model}`);
  } catch (error) {
    failures += 1;
    console.error(`FAIL ${model}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

console.log(`${MODELS.length - failures} passed, ${failures} failed`);
if (failures > 0) process.exitCode = 1;
