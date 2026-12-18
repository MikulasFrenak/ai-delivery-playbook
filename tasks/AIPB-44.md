# AIPB-44 — review-pr: lessons from a month of real reviews

**Ticket:** self-assigned (solo repo, no external tracker — see AGENTS.md "Ticket IDs for solo/no-tracker projects")
**Type:** Chore
**ADR:** none
**Status:** done — [PR #74](https://github.com/MikulasFrenak/ai-delivery-playbook/pull/74), closed 2026-12-17
**Source:** written at the time
**Related:** none

---

## What & Why

About a month of reviews run with `/review-pr` plus a private project overlay showed rules the generic skill did not have. They are not tied to any company or stack, so they belong here instead of in the overlay.

## Acceptance Criteria

- [x] Step 2: a bot's overall verdict is tied to the commit it reviewed
- [x] Re-review: the hand-over names the approvals that are now dismissed
- [x] Step 3: read the PR description and commit messages before raising a question or a nit
- [x] Step 4: reusable CI workflows (manual-only inputs, concurrency group, push token) and dependency updates (advisories vs lockfile, scoped overrides, replaying the risky consumer)
- [x] Step 5: mutation check for a fix with a test; a failing test is noise only after it also fails on the base
- [x] No company, product, person or host names in the new text (`/public-repo-check`)

## What was built

Six short additions to `skills/review-pr.md`, one per point above. No new skill, no change to the verdict table or the output shape.

## Open Questions

- None.

## Architecture Notes

- Each rule was added where the reviewer meets the situation (the step that reads comments, the re-review list, the checks) instead of in a new section, so the skill keeps its step order.
- A helper script for building the pending review (head SHA, diff anchors, existing pending review) was left out on purpose. It is host-specific and needs its own ticket.
