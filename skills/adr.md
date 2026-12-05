---
name: adr
disable-model-invocation: true
description: Writes an architecture decision record in docs/adr/ — context, considered options, the decision and all its consequences — for a decision that is hard to reverse, outlives its ticket, crosses a boundary or weighed real alternatives. Six modes: a new ADR, revising a proposed one, superseding or amending an accepted one with a new ADR (an accepted body never changes), deprecating one, or backfilling a decision already followed. Drafts as proposed; a person accepts. NEVER auto-invoke — only run when user explicitly types /adr.
---

# adr — Record an Architecture Decision

## Overview

A task file records one change. An ADR records a decision about the system that reaches past that change: why it's built this way and not another. The rules (when to write one, the status lifecycle, what may change after acceptance, where they live) are in [`docs/architecture-decisions.md`](../docs/architecture-decisions.md). This skill follows them.

Run it when [`/create-task`](./create-task.md) Step 5 flags a decision as ADR-worthy, when a person asks for one, or to backfill a decision the repo already follows.

**Never auto-invoke.** An ADR binds later work, so a person starts it and a person accepts it.

## Modes

Pick one in Step 3. The person can name it (`/adr supersede 0002`); otherwise Step 2 decides.

| Mode | When | Result |
|---|---|---|
| **new** | A decision no ADR covers yet | A new ADR, `proposed` |
| **revise** | The ADR is still `proposed` and the draft needs changes | The same file, edited in place. Nothing else changes |
| **supersede** | An accepted ADR's decision is **replaced** | A new ADR; the old one's Status becomes `superseded by ADR-NNNN` |
| **amend** | An accepted ADR still holds and needs only an **extension**: a rule, an exception, a wider or narrower scope | A new ADR that amends it; the old one stays `accepted` and gets `Amended by ADR-NNNN` on its `**Related:**` line |
| **deprecate** | An accepted ADR no longer applies and nothing replaces it (the part of the system is gone) | No new ADR; the old one's Status becomes `deprecated YYYY-MM-DD` with a one-line reason |
| **backfill** | A decision the repo already follows was never written down | A new ADR with `**Source:** reconstructed from …`, containing only what those sources state |

An accepted or rejected ADR is never edited to "just add a line". If the addition changes what the decision means, it's **amend**; if it changes the decision, it's **supersede**.

---

## Inputs

- **The decision:** what was decided, or the question still open. Normally from the task file's Architecture Notes or the conversation where options were weighed
- **The options considered** and their trade-offs. If `/create-task` Step 4 or `/implement-task` Step 1b already produced them, reuse them; don't research again
- **The task file** it comes from, if any (`tasks/TICKET-ID.md`)
- **For a change to an accepted ADR:** which ADR, and whether the new one replaces it (supersedes) or adds to it (amends)

## Output

- `docs/adr/NNNN-kebab-title.md` with status `proposed` (or `accepted` only per the Guardrails)
- A row in `docs/adr/README.md`
- Links both ways: the task file's `**ADR:**` line, the ADR's `**Task:**` line; for a superseded or amended ADR, its Status or `**Related:**` line
- A short report: the file, the status, what the person has to decide

## Guardrails

- **Never set `accepted` or `rejected` on your own.** Draft `proposed`. Write `accepted YYYY-MM-DD` only when the person has said in this conversation that the decision is made, and say so in the report
- **Never edit an accepted or rejected ADR's body.** Only its Status line, its `**Related:**` line and broken links or meaning-neutral typos may change. Anything else is a new ADR (Step 3)
- **Never delete an ADR or reuse its number**
- **Only options that were really considered.** Don't add a straw-man option to make the decision look better. If only one option was looked at, say so in Context
- **All consequences, not only the good ones.** An ADR with no downside wasn't thought through
- **A backfilled ADR records only what its sources state** and says `**Source:** reconstructed from …`. No invented context or options
- **Public repos:** no company, product or private-project names in an ADR, per `AGENTS.md` → Public Repo Hygiene. Decisions about a private system go in that system's repo

---

## Workflow

### Step 1: Is it ADR-worthy?

Ask the four trigger questions from [`docs/architecture-decisions.md`](../docs/architecture-decisions.md) → When to write one: hard to reverse, outlives the ticket, crosses a boundary, real alternatives weighed. Say which ones are yes. If none, say so and suggest the task file's Architecture Notes instead; stop unless the person still wants an ADR.

### Step 2: Read the log

Read `docs/adr/README.md` and every accepted ADR that touches the same area (grep the module, the technology, key terms). Report:
- an ADR this decision **contradicts**: it has to be superseded, not ignored;
- an ADR it **adds to**: it amends that one;
- none: a new, independent ADR.

If `docs/adr/` doesn't exist yet, the first ADR is the one adopting ADRs; create the folder and the index (Step 6) with it.

### Step 3: Pick the mode and the number

- The mode, from the Modes table and Step 2. For **revise**, edit the proposed file and skip to Step 6. For **deprecate**, confirm the reason with the person, then go straight to Step 6
- For a mode that creates a file, the next number, across every branch, since a draft on another branch already owns its number:
  ```bash
  git fetch --quiet origin
  { ls docs/adr; git log --all --format= --name-only -- docs/adr; } 2>/dev/null \
    | grep -oE '(^|/)[0-9]{4}-' | grep -oE '[0-9]{4}' | sort -n | tail -1
  ```
  Use the next one, or `0001` if nothing comes back. File name: `NNNN-kebab-title.md`, the title a short noun phrase

### Step 4: Collect context and options

From the inputs, write down the forces (technical, team, cost, time), two or three options with their main trade-off, and the decision. Ask once for anything missing (who decided, which option was chosen). For a backfill, list the sources you're reading from.

### Step 5: Write the ADR

```markdown
# ADR-NNNN — <Short noun phrase>

**Status:** proposed
**Task:** [TICKET-ID](../../tasks/<TICKET-ID>.md) (or —)
**Related:** Supersedes [ADR-NNNN](./<NNNN-title>.md) / Amends [ADR-NNNN](./<NNNN-title>.md) (or —)
**Source:** written at the time (or: reconstructed from <file / PR / commit>)

## Context

<The forces at play and the question to decide. Neutral: no decision yet. For a monorepo, which packages this applies to.>

## Considered options

1. **<Option>** — <what it is, its main trade-off>
2. **<Option>** — <…>

## Decision

We will <decision, full sentences, active voice>, because <the deciding reason>.

## Consequences

- **Easier:** <…>
- **Harder:** <…>
- **From now on:** <the constraint later work has to follow>

## Confirmation

<Optional. How a reviewer or a check can tell the decision is followed.>
```

Keep it to about one page. Link sources rather than copying them. The same template is kept as `docs/adr/template.md` for people writing an ADR by hand; this repo's CI checks that the two match.

### Step 6: Index and links

1. Add a row to `docs/adr/README.md`: number, title, status, task. If the log is new, create the index with a one-line pointer to `docs/architecture-decisions.md`, and `docs/adr/template.md` with the template from Step 5
2. In the task file, add or extend the `**ADR:**` line under the header
3. **Supersedes:** change the old ADR's Status line to `superseded by [ADR-NNNN](./NNNN-….md) YYYY-MM-DD` and its index row. Nothing else in it
4. **Amends:** add `Amended by [ADR-NNNN](./NNNN-….md)` to the old ADR's `**Related:**` line. Its status stays `accepted`
5. **Deprecate:** change the ADR's Status line to `deprecated YYYY-MM-DD — <one-line reason>` and its index row. Nothing else in it
6. **Revise:** if the title changed, update the index row

The superseded or amended ADR changes in the same PR as the new one, so the log never points one way only.

### Step 7: Report and hand over

Give the file path, the status, and what the person has to decide: accept, reject (with a reason that goes into the ADR) or change it. When they decide, set the Status line to `accepted YYYY-MM-DD` or `rejected YYYY-MM-DD` and update the index row. The PR carrying it is theirs to merge.
