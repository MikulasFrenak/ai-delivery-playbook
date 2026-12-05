// review-usage.mjs: totals from the last result message, per-model rows, and a run that left no result.
import { test } from "node:test";
import assert from "node:assert/strict";
import { format, summarize } from "./review-usage.mjs";

const result = {
  type: "result",
  subtype: "success",
  num_turns: 23,
  duration_ms: 270000,
  total_cost_usd: 0.8421,
  modelUsage: {
    "model-a": { inputTokens: 1200, outputTokens: 5400, cacheReadInputTokens: 310000, cacheCreationInputTokens: 42000, costUSD: 0.8 },
    "model-b": { inputTokens: 900, outputTokens: 300, costUSD: 0.0421 },
  },
};

test("takes totals from the result message and lists each model", () => {
  const summary = summarize([{ type: "system", subtype: "init" }, { type: "assistant" }, result]);
  assert.equal(summary.turns, 23);
  assert.equal(summary.costUsd, 0.8421);
  assert.equal(summary.minutes, 4.5);
  assert.deepEqual(summary.models[1], { model: "model-b", input: 900, output: 300, cacheRead: 0, cacheWrite: 0, costUsd: 0.0421 });
  const markdown = format(summary);
  assert.match(markdown, /^\*\*Review usage:\*\* \$0\.84 · 23 turns · 4\.5 min · success$/m);
  assert.match(markdown, /\| `model-a` \| 1,200 \| 5,400 \| 310,000 \| 42,000 \| \$0\.80 \|/);
});

test("marks the cost as an estimate on a subscription token", () => {
  assert.match(format(summarize([result]), { subscription: true }), /list-price estimate/);
});

test("says so when the run left no result message", () => {
  assert.equal(summarize([{ type: "assistant" }]), null);
  assert.match(format(null), /no result message/);
});
