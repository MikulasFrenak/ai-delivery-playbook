# AIPB-38 — Tokens and cost of each Claude review, readable on a phone

**Ticket:** self-assigned (solo repo, no external tracker — see AGENTS.md "Ticket IDs for solo/no-tracker projects")
**Type:** Feature
**ADR:** none — a reporting step in one workflow, easy to remove
**Status:** done — [PR #66](https://github.com/MikulasFrenak/ai-delivery-playbook/pull/66), closed 2026-12-05
**Source:** written at the time
**Related:** [AIPB-26](./AIPB-26.md) (the CI review), [AIPB-30](./AIPB-30.md) (delta re-review, not yet run live), [`docs/ci.md`](../docs/ci.md)

---

## What & Why

Each `claude-review` run is a paid session, and nothing shows what one costs. The maintainer asked (2026-12-05) for token counting as a first step toward monitoring AI use, and for work he can run and check from the GitHub mobile app alone. It also gives AIPB-30's open question a number: a delta re-review should cost less than the first review.

The action writes an execution file with the run's messages; its last `result` message carries the cost, turns, duration and per-model token counts. A small script turns that into a PR comment and a job-summary table. No new secret, no external service.

## Acceptance Criteria

- [ ] After a review, the PR gets one comment with cost, turns, minutes and per-model input, output and cache tokens; the job summary has the same
- [x] With a subscription token the cost is marked as a list-price estimate
- [x] A run with no result message says so instead of failing the job silently
- [x] The script has tests, run in CI; `check-docs.mjs` passes
- [ ] Ran live once (not yet: needs the label added on the PR) on a PR from the mobile app (label added there), and the comment was read there

## What was built

`.github/scripts/review-usage.mjs` (tested in CI) turns the action's execution file into a PR comment and job-summary table, run by a new step in `claude-review.yml`; `docs/ci.md` → "What a review costs" describes it. The live run is the last unticked criterion.

## Open Questions

- Is a comment per run too noisy once re-reviews pile up? Decide after a few real runs.
- Exporting the same numbers over OpenTelemetry (Claude Code's `CLAUDE_CODE_ENABLE_TELEMETRY`) to Grafana Cloud or Honeycomb gives history across PRs, but needs an OTLP key the person stores. Next ticket if this one proves useful.

## Architecture Notes

- Reads the execution file the action already writes (`steps.<id>.outputs.execution_file`), so nothing about the review run itself changes.
- The comment starts with `**Review usage:**`, not `### Claude review`, so the re-review step never mistakes it for a review summary.
