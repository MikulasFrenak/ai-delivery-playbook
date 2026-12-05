# ADR-0001 — Record architecture decisions

**Status:** accepted 2026-12-04
**Task:** [AIPB-36](../../tasks/AIPB-36.md)
**Related:** —
**Source:** written at the time

## Context

Task files record why one change happened, and `CONSTITUTION.md` records the principles every change is checked against. Between the two, nothing records a decision that reaches past one ticket: one that is hard to reverse, sets a rule for later tickets or binds more than one module. Such a decision ended up in one task file's Architecture Notes, and finding the decisions in force meant reading every task file. `lifecycle/architecture.md` listed this as a known gap.

The maintainer asked on 2026-12-04 to adopt ADRs as a pattern and to have the delivery skills read them.

## Considered options

1. **Keep using task files only** — no new file type, but decisions stay scattered across tickets and can't be listed as "in force".
2. **ADRs in the repo, Nygard's format plus MADR's considered options** — one short file per decision in `docs/adr/`, frozen once accepted; a little more ceremony per decision.
3. **Full MADR 4.0 template** — more structure (decision drivers, per-option pros and cons, confirmation), more to fill in for a solo repo.

## Decision

We will record architecture decisions as ADRs in `docs/adr/NNNN-kebab-title.md`, in the format and under the rules of [`docs/architecture-decisions.md`](../architecture-decisions.md), written with [`/adr`](../../skills/adr.md), because it closes the gap with the least ceremony and matches the task files' keep-and-link-forward rule.

## Consequences

- **Easier:** listing the decisions in force (`docs/adr/README.md`); answering "why not X?" without digging through tickets; checking a plan or PR against decisions, which `/create-task`, `/implement-task` and `/review-pr` now do.
- **Harder:** one more file to write when a decision qualifies, and one more place a review has to look.
- **From now on:** a decision that meets a trigger question gets an ADR; an accepted ADR's body doesn't change, and a person, not an agent, accepts one.

## Confirmation

`/create-task` Step 5 runs the trigger questions; `/review-pr` Step 4 flags a change that breaks an accepted ADR.
