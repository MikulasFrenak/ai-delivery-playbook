# AIPB-40 — Feature flags: a tool-agnostic doc for release without deploy

**Ticket:** self-assigned (solo repo, no external tracker — see AGENTS.md "Ticket IDs for solo/no-tracker projects")
**Type:** Feature (doc)
**ADR:** none
**Status:** done — [PR #69](https://github.com/MikulasFrenak/ai-delivery-playbook/pull/69), closed 2026-12-05
**Source:** written at the time
**Related:** `PLAN.md` → Next up "Release ≠ deploy", [`lifecycle/release.md`](../lifecycle/release.md), [AIPB-39](./AIPB-39.md) (rollback), [`skills/implement-task.md`](../skills/implement-task.md) (step 5b)

---

## What & Why

Deploys are automatic after a merge, so a merge is a release unless something separates them. The playbook treats a flag only as a code mechanic in `implement-task`. The maintainer wants the way of working written down for the other apps he builds, tool-agnostic, and not built into this repo's own server (2026-12-05).

This departs from principle IV (a pattern runs live before it is written up): the maintainer asked for the doc first. So the doc says in its own "Not yet proven" section that nothing was run, rests on cited sources, and the first real adoption is to correct it. A skill or a `/create-task` step waits for that run.

## Acceptance Criteria

- [x] `docs/feature-flags.md`: the four kinds, the decisions to make whatever the tool, the removal lifecycle, what a flag doesn't protect (data, clients that can't update, flag combinations), where it fits in the skills, not yet proven, sources
- [x] No tool is recommended over another; OpenFeature is named as the neutral interface and a vendor service is one option among config file, environment variable, key-value store and the host's gradual rollout
- [x] `lifecycle/release.md`'s Gap, `implement-task` step 5b, `AGENTS.md` and `PLAN.md` point to it and say it is not yet proven
- [x] `check-docs.mjs` passes; added lines scanned for leaks
- [ ] Run on a real project, and the doc corrected from it (not yet)

## What was built

`docs/feature-flags.md` and the pointers above. No code and no live run.

## Open Questions

- Does `/create-task` need a flag step (kind, default, removal ticket) once a real project has used the doc? Decide from that run.
- Which tool did the first real project pick, and what did its failure default need?

## Architecture Notes

- Written from Hodgson's *Feature Toggles* and the OpenFeature specification; the failure-default rule is this doc's own and says so.
