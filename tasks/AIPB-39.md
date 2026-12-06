# AIPB-39 — Roll the real MCP server back by hand

**Ticket:** self-assigned (solo repo, no external tracker — see AGENTS.md "Ticket IDs for solo/no-tracker projects")
**Type:** Feature
**ADR:** none — one manual workflow on top of the existing deploy, easy to remove
**Status:** done — [PR #68](https://github.com/MikulasFrenak/ai-delivery-playbook/pull/68), closed 2026-12-05
**Source:** written at the time
**Updated by:** [AIPB-41](./AIPB-41.md)
**Related:** [AIPB-26](./AIPB-26.md) (the CI deploy), `PLAN.md` → Next up "Release ≠ deploy", [`docs/ci.md`](../docs/ci.md)

---

## What & Why

A merge to `main` deploys the real server, and the only way back was a manual `wrangler` run on a computer. The maintainer asked for a rollback that needs no local setup (2026-12-05): a workflow started by hand from the Actions tab, using the deploy token already in CI.

## Acceptance Criteria

- [x] Run with no version ID, the workflow lists recent deployments in its job summary (ran 2026-12-05: ten deployments, oldest first, each with its version ID)
- [x] Run with a version ID, it rolls the real server back to that version and the same MCP call as after a deploy passes (ran 2026-12-06 through `previous`, which resolves to an ID before the same command)
- [x] It runs only from `main`, only with a UUID as the version, and never at the same time as a deploy
- [x] `docs/ci.md` says how to run it, what it doesn't restore, and that a revert is what makes it stick
- [x] Ran live once, rolling back and then forward again (2026-12-06: `previous` twice, both smoke tests passed)

## What was built

`.github/workflows/rollback.yml` (`workflow_dispatch`, `production` environment, shared concurrency group with the deploy) and a "Rolling back" section in `docs/ci.md`. The live run is the unticked criterion.

## Open Questions

- Should the `production` environment get a required reviewer, so a rollback or a deploy needs an approval from a person? A repo setting, not code.
- The deployments list is shown as text. Picking the previous version automatically would need its JSON output read from a real run.

## Architecture Notes

- Uses `wrangler rollback <version> --message --yes` (flags from `--help`, wrangler 4.156.0, the version CI pins).
- A rollback changes the deployment, not `main`: the next merge deploys `main` again.
