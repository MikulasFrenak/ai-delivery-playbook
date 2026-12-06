# AIPB-41 — Rollback: `previous`, and a readable list of versions

**Ticket:** self-assigned (solo repo, no external tracker — see AGENTS.md "Ticket IDs for solo/no-tracker projects")
**Type:** Chore
**ADR:** none
**Status:** done — [PR #71](https://github.com/MikulasFrenak/ai-delivery-playbook/pull/71), closed 2026-12-06
**Source:** written at the time
**Updated by:** [AIPB-43](./AIPB-43.md)
**Related:** [AIPB-39](./AIPB-39.md) (the rollback workflow this changes)

---

## What & Why

The first live run of the rollback workflow (empty version) worked, but a version ID is a 36-character UUID typed by hand into a form, and the list lived only in the run's summary, as wrangler's raw output (2026-12-06). A form can't offer a dynamic list, so the common case, going back one version, should need no ID, and the list should be a table that is easy to read and copy from.

## Acceptance Criteria

- [x] `previous` rolls back to the version before the current deployment; it refuses, with a clear error, a split current deployment or a history with nothing earlier
- [x] The empty run shows a table of the ten recent deployments, newest first, with version, time and message
- [x] The parsing has tests, run in CI, on the shape of wrangler's real output; the test data holds no real IDs or account details
- [x] `docs/ci.md` describes both ways to choose a version
- [x] Ran live once with `previous` (2026-12-06: twice in a row, back one version and forward again; the second returned to the version the first left)

## What was built

`.github/scripts/deployments.mjs` (tested in CI) parses wrangler's list; `rollback.yml` takes `previous` or an ID and shows a table when empty; `docs/ci.md` describes both. Not run live with a version yet.

## Open Questions

- wrangler prints the ten most recent deployments, so `previous` can't reach further back than that; a version ID can (up to Cloudflare's 100 versions).

## Architecture Notes

- The text output of `wrangler deployments list` is parsed, since its JSON shape was never seen; the parser is tested against output copied from the first run, with the IDs replaced.
- A GitHub form can't list options from a run, so there is no drop-down; `previous` and the table replace it.
