# AIPB-36 — /adr: architecture decision records, and the skills that read them

**Ticket:** self-assigned (solo repo, no external tracker — see AGENTS.md "Ticket IDs for solo/no-tracker projects")
**Type:** Feature
**Status:** done — [PR #65](https://github.com/MikulasFrenak/ai-delivery-playbook/pull/65), closed 2026-12-04
**Source:** written at the time
**Related:** [`lifecycle/architecture.md`](../lifecycle/architecture.md) (its Gap: no durable record of an architecture decision beyond the task file). Constitution II (the spec outlives the change), III (evidence, not claims)

---

## What & Why

`lifecycle/architecture.md` names the gap: for a plain Task, the chosen approach lives only in the task file's Architecture Notes. That works for a decision that belongs to one ticket. It doesn't for a decision that outlives the ticket, sets a rule for later ones, or crosses a boundary (FE ↔ BFF ↔ BE, two repos, two teams). To find the decisions in force today you would have to read every task file.

The ask, 2026-12-04: adopt architecture decision records as a pattern, and make the skills look at them: `/create-task` should check whether a plan changes or contradicts an existing decision, and `/implement-task` and `/review-pr` should read them too. The rules must say where ADRs live and whether an ADR can be changed once accepted.

The live part (principle IV): the playbook's own first two ADRs are written in this ticket. ADR-0001 records adopting ADRs. ADR-0002 is reconstructed from a decision this repo already follows (merge commits, not squash), to prove the backfill rule on a real case.

## Acceptance Criteria

- [x] `docs/architecture-decisions.md`: what an ADR is and isn't (vs. task file and constitution), when to write one (trigger questions), the format, the status lifecycle, what may change after acceptance (and what needs a new ADR instead), numbering, where ADRs live, who accepts one, sources
- [x] `skills/adr.md`: frontmatter per `CONTRIBUTING.md`; Inputs, Output, Guardrails; workflow from "is this ADR-worthy" to the index update; an agent never sets `accepted` on its own
- [x] `docs/adr/README.md` index, `docs/adr/0001-…` and `docs/adr/0002-…` written with the skill's template
- [x] `/create-task` reads accepted ADRs in Step 4, runs the trigger questions in Step 5, and its templates carry an `**ADR:**` line
- [x] `/implement-task` reads the ADRs the task file links before coding, and stops if implementation needs to break one
- [x] `/review-pr` treats a change that breaks an accepted ADR without a superseding one as a `Must` finding
- [x] Registered: `AGENTS.md` skills table and a short ADR section, `architecture.md` Level 1, `lifecycle/architecture.md` (Gap closed), `workflows/feature-delivery.md`, `docs/vocabulary.md`
- [x] `tasks/README.md` row, `PLAN.md` status; `check-docs.mjs` passes; added lines scanned for leaks

## Architecture Notes

- **Format:** Nygard's five parts (title, status, context, decision, consequences) plus MADR's "Considered options", because `/create-task` Step 4 already produces two or three options and that is where the "why not X?" answer lives. Not full MADR 4.0: its optional sections add weight a solo repo doesn't need, and a team can add them.
- **Location:** `docs/adr/NNNN-kebab-title.md`, one log per repo. `docs/adr/` rather than MADR's default `docs/decisions/` because the name says what's inside and `docs/` already holds reference docs. A team that uses MADR's tooling can rename it.
- **After acceptance an ADR's body doesn't change.** A new fact is a new ADR that supersedes the old one (replaces it) or amends it (the old one still holds, the new one adds to it). Same idea as the task file's `Updated by` / `Superseded by`.
- **No constitution amendment.** ADRs sit below the constitution like other conventions; making "decisions are recorded" a principle would be its own ticket.

## What was built

`/adr` and its paired `docs/architecture-decisions.md`, a `docs/adr/` log with ADR-0001 and ADR-0002 written through the skill,
and ADR reads in `/create-task` (Steps 4–6), `/implement-task` (Steps 1b and 4) and `/review-pr` (Step 4). Registered everywhere
`CONTRIBUTING.md` asks, plus the feature-delivery workflow and vocabulary.

Follow-up on the same PR, asked 2026-12-05: `/adr` got explicit modes (new, revise, supersede, amend for an extension only,
deprecate, backfill); its template is also kept as `docs/adr/template.md`, and `check-docs.mjs` fails when the two drift;
the Bugfix and Chore task templates got the `**ADR:**` line; this repo got `.github/pull_request_template.md` (with a
Decisions section), and `/commit` and `/pr-update` fill a repo's PR/MR template when creating one.

## Open Questions

- Should the CI docs check validate ADR files (status line, index row)? **Answered: not now.** Add it the first time an index row is actually missed (principle IV).
