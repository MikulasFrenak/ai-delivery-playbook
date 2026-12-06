# AIPB-43 — Rollback form: `previous` pre-filled, and where to find a version ID

**Ticket:** self-assigned (solo repo, no external tracker — see AGENTS.md "Ticket IDs for solo/no-tracker projects")
**Type:** Chore
**ADR:** none
**Status:** open
**Source:** written at the time
**Related:** [AIPB-41](./AIPB-41.md), [AIPB-39](./AIPB-39.md)

---

## What & Why

After AIPB-41 the usual rollback is `previous`, but the form opens with an empty field, so the common case needs typing and the empty run (a list) is the default by accident. The maintainer asked (2026-12-06) for `previous` as the default, and for the field's description to say what a version ID is and where to find one.

## Acceptance Criteria

- [ ] The version field defaults to `previous`; clearing it lists the recent deployments
- [ ] The field's description says what `previous` does, that an ID is a UUID, and how to get the list
- [ ] `docs/ci.md` matches
- [ ] Ran live once from the pre-filled form (not yet)

## Open Questions

- None.

## Architecture Notes

- Clearing the field is the only way to list, so the description says so. A separate "list" switch would be a second control for one rare case.
