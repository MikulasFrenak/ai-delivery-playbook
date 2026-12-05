# AIPB-38 — Tokens and cost of each Claude review, readable on a phone

**Ticket:** self-assigned (solo repo, no external tracker — see AGENTS.md "Ticket IDs for solo/no-tracker projects")
**Type:** Feature
**ADR:** none — a reporting step in one workflow, easy to remove
**Status:** open
**Source:** written at the time
**Related:** [AIPB-26](./AIPB-26.md) (the CI review), [AIPB-30](./AIPB-30.md) (delta re-review, not yet run live), [`docs/ci.md`](../docs/ci.md)

---

## What & Why

Each `claude-review` run is a paid session, and nothing shows what one costs. The maintainer asked (2026-12-05) for token counting as a first step toward monitoring AI use, and for work he can run and check from the GitHub mobile app alone. It also gives AIPB-30's open question a number: a delta re-review should cost less than the first review.

The action writes an execution file with the run's messages; its last `result` message carries the cost, turns, duration and per-model token counts. A small script turns that into a PR comment and a job-summary table. No new secret, no external service.

## Acceptance Criteria

- [ ] After a review, the PR gets one comment with cost, turns, minutes and per-model input, output and cache tokens; the job summary has the same
- [ ] With a subscription token the cost is marked as a list-price estimate
- [ ] A run with no result message says so instead of failing the job silently
- [ ] The script has tests, run in CI; `check-docs.mjs` passes
- [ ] Ran live once on a PR from the mobile app (label added there), and the comment was read there

## Plan

1. `.github/scripts/review-usage.mjs` + test, wired into `claude-review.yml` after the action and into `ci.yml`'s test step
2. `docs/ci.md` → "What a review costs"
3. Live run: add the `claude-review` label to this PR from the phone

## Open Questions

- Is a comment per run too noisy once re-reviews pile up? Decide after a few real runs.
- Exporting the same numbers over OpenTelemetry (Claude Code's `CLAUDE_CODE_ENABLE_TELEMETRY`) to Grafana Cloud or Honeycomb gives history across PRs, but needs an OTLP key the person stores. Next ticket if this one proves useful.

## Architecture Notes

- Reads the execution file the action already writes (`steps.<id>.outputs.execution_file`), so nothing about the review run itself changes.
- The comment starts with `**Review usage:**`, not `### Claude review`, so the re-review step never mistakes it for a review summary.
