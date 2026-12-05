// Reads the Claude review's execution file and reports tokens and cost: to the job summary, and as Markdown on stdout
// for the PR comment. See docs/ci.md → "What a review costs".
import { appendFileSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export function summarize(messages) {
  const result = [...messages].reverse().find((message) => message?.type === "result");
  if (!result) return null;
  const models = Object.entries(result.modelUsage ?? {}).map(([model, usage]) => ({
    model,
    input: usage.inputTokens ?? 0,
    output: usage.outputTokens ?? 0,
    cacheRead: usage.cacheReadInputTokens ?? 0,
    cacheWrite: usage.cacheCreationInputTokens ?? 0,
    costUsd: usage.costUSD ?? 0,
  }));
  return {
    outcome: result.subtype ?? "unknown",
    turns: result.num_turns ?? 0,
    minutes: (result.duration_ms ?? 0) / 60000,
    costUsd: result.total_cost_usd ?? models.reduce((sum, model) => sum + model.costUsd, 0),
    models,
  };
}

const count = (n) => n.toLocaleString("en-US");

export function format(summary, { subscription = false } = {}) {
  if (!summary) return "**Review usage:** the run left no result message, so there are no numbers for it.";
  const rows = summary.models.map(
    (m) => `| \`${m.model}\` | ${count(m.input)} | ${count(m.output)} | ${count(m.cacheRead)} | ${count(m.cacheWrite)} | $${m.costUsd.toFixed(2)} |`,
  );
  const cost = `$${summary.costUsd.toFixed(2)}${subscription ? " (list-price estimate; a subscription token isn't billed per token)" : ""}`;
  return [
    `**Review usage:** ${cost} · ${summary.turns} turns · ${summary.minutes.toFixed(1)} min · ${summary.outcome}`,
    "",
    "| Model | Input | Output | Cache read | Cache write | Cost |",
    "|---|---|---|---|---|---|",
    ...rows,
  ].join("\n");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = process.argv[2];
  const messages = file ? JSON.parse(readFileSync(file, "utf-8")) : [];
  const markdown = format(summarize(messages), { subscription: process.env.SUBSCRIPTION === "true" });
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${markdown}\n`);
  process.stdout.write(`${markdown}\n`);
}
