# AIPB-40 — Feature flags: release is not deploy, with one live run on the MCP server

**Ticket:** self-assigned (solo repo, no external tracker — see AGENTS.md "Ticket IDs for solo/no-tracker projects")
**Type:** Feature
**ADR:** none yet — written if the run changes how the Worker reads its configuration
**Status:** open
**Source:** written at the time
**Related:** `PLAN.md` → Next up "Release ≠ deploy", [`lifecycle/release.md`](../lifecycle/release.md), [AIPB-39](./AIPB-39.md) (rollback), [`skills/implement-task.md`](../skills/implement-task.md) (step 5b, flag checklist), [`docs/deployment.md`](../docs/deployment.md)

---

## What & Why

Deploys to the real server are automatic after a merge, so a merge is already a release. That is fine for a docs-only change and wrong for anything users could notice. `lifecycle/release.md` has no rollout, flag lifecycle or rollback content beyond [AIPB-39](./AIPB-39.md)'s manual rollback, and `implement-task` treats a flag only as a code mechanic. The maintainer wants deploys to stay automatic and releases to happen through feature flags (2026-12-05), and asked that the playbook not be tied to one flag tool.

Per principle IV the run comes first: one flag on this repo's own MCP server Worker, on one tool's provider, then a doc written from what happened. The doc itself stays provider-neutral; the run is its worked example, the way Cloudflare is for `docs/deployment.md`.

## Acceptance Criteria

- [ ] One flag gates a visible behavior of the MCP server (a tool or a response), off by default; a merge deploys it and a flag change releases it, with no deploy in between
- [ ] The run records what turning it on and off did, how long a change took to show, and what the Worker does when the flag service is unreachable
- [ ] A provider-neutral doc covers: the kinds of flag (release, ops, experiment, permission), who owns each, evaluation behind a vendor-neutral interface (OpenFeature is the standard to name), the options (a vendor service, a config file or environment variable, a key-value store, the host's gradual rollout of versions) with what each costs and can't do, and the lifecycle (every flag has an owner and a removal ticket, or it is debt)
- [ ] The doc says why a flag doesn't protect data: schema and API changes need expand-contract, not only a toggle
- [ ] `lifecycle/release.md`'s Gap and `PLAN.md` are updated from what the run proved; what wasn't run is marked not yet proven
- [ ] `check-docs.mjs` passes; added lines scanned for leaks

## Plan

1. Person: check in the Cloudflare dashboard whether Flagship is available on this account's plan (Workers → Flagship), and say so. Fallback if not: a flag in key-value storage or an environment variable, which the doc covers as the provider-less option.
2. Agent: add the flag read to `mcp-server/remote/worker.js` with a safe default when the lookup fails, with tests. The Worker has no dependencies on purpose, so the vendor-neutral interface is a few lines here, not the OpenFeature SDK.
3. Person: create the flag in the provider. Agent: run it on the testing deploy first.
4. Live run on the real server: off, on, off; the provider unreachable.
5. Doc and `lifecycle/release.md` from the run; close out.

## Open Questions

- Is Flagship available on this account's plan, and does it bill per evaluation?
- Does a Worker binding or the OpenFeature SDK fit a no-dependency Worker, or is a hand-written adapter enough?
- Which visible behavior is worth a flag on a server that only lists skills? A real one, not an invented one (principle IV): candidates are a new tool or a new field in a response.

## Architecture Notes

- The flag default must be the safe state: a lookup failure serves the old behavior and never fails the request.
- Provider-neutral first: the worker asks "is X on" through one small function, so changing provider changes one file.
