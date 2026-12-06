# AIPB-42 — Rate limiting: a tool-agnostic doc

**Ticket:** self-assigned (solo repo, no external tracker — see AGENTS.md "Ticket IDs for solo/no-tracker projects")
**Type:** Feature (doc)
**ADR:** none
**Status:** done — [PR #72](https://github.com/MikulasFrenak/ai-delivery-playbook/pull/72), closed 2026-12-06
**Source:** written at the time
**Related:** [`docs/security.md`](../docs/security.md), [`docs/error-handling.md`](../docs/error-handling.md), [AIPB-40](./AIPB-40.md) (the same doc-first shape)

---

## What & Why

Rate limiting is a security control (resource consumption, abuse, cost) and a reliability one, and the playbook says nothing about it except to honor `Retry-After` in `error-handling.md`. The maintainer wants it written down for the other apps he builds, tool-agnostic, and not set up on this repo's own server (2026-12-06), as with AIPB-40.

This departs from principle IV (run it live first) the same way AIPB-40 did, on the maintainer's request. The doc has a "Not yet proven" section; the first real adoption corrects it.

## Acceptance Criteria

- [x] `docs/rate-limiting.md`: what it protects against, the decisions whatever the tool (what, keyed on whom, which endpoints, algorithm, where enforced, where counted, what happens when the limiter fails), what the client sees, rollout, where it fits in the skills, not yet proven, sources
- [x] No tool is recommended; where a rule is the doc's own, it says so
- [x] `docs/security.md`, `docs/error-handling.md`, `AGENTS.md` and `PLAN.md` point to it
- [x] `check-docs.mjs` passes; added lines scanned for leaks
- [ ] Run on a real project, and the doc corrected from it (not yet)

## What was built

`docs/rate-limiting.md` and the pointers above. No code, no live run.

## Open Questions

- Does `/security-check` need a question about caps on consumption once a real project has used the doc?

## Architecture Notes

- Written from OWASP API4:2023, Stripe's rate-limiter article and the IETF RateLimit draft. Algorithm trade-offs beyond the token bucket are general practice and marked so in the doc.
