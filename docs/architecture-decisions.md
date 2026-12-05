# Architecture Decisions — When to Write an ADR, and the Rules for One

An **architecture decision record (ADR)** is a short text file that records one decision about how a system is built: the context, the options weighed, what was decided and what it costs. It's kept in the repository next to the code, and once accepted its body is never rewritten. A later change of mind is a new ADR that points back.

[`/adr`](../skills/adr.md) writes one. [`/create-task`](../skills/create-task.md), [`/implement-task`](../skills/implement-task.md) and [`/review-pr`](../skills/review-pr.md) read them. This repo's own log is [`docs/adr/`](./adr/README.md).

---

## ADR, task file, constitution: which one holds what

| | Task file (`tasks/TICKET-ID.md`) | ADR (`docs/adr/NNNN-….md`) | Constitution (`CONSTITUTION.md`) |
|---|---|---|---|
| About | One change | One decision about the system | The principles every change is checked against |
| Lives as long as | The ticket, then kept as a record | Until superseded, then kept as a record | Until amended |
| Answers | What must this change do, and how was it done? | Why is the system built this way and not another? | What do we never compromise on? |
| Changed by | Close-out; later tickets add `Updated by` | A new ADR that supersedes or amends it | An amendment ticket |

A decision that belongs to one ticket stays in that task file's Architecture Notes. It becomes an ADR when it reaches past the ticket. The two link each other: the task file has an `**ADR:**` line, the ADR has a `**Task:**` line.

## When to write one: four trigger questions

Write an ADR when **any** answer is yes:

1. **Hard to reverse?** Changing it later means a migration, a rewrite or breaking someone: the data model, hosting, a framework, a public API or contract, the auth model, a merge strategy.
2. **Outlives the ticket?** It sets a rule later tickets have to follow ("BFFs call the backend over REST", "every secret lives in the host's store").
3. **Crosses a boundary?** It binds more than one module, package, repo or team, such as the contract between a frontend, a BFF and a backend.
4. **Real alternatives were weighed?** Someone will ask "why not X?" in six months, and the answer is not in the code.

Otherwise, Architecture Notes in the task file are enough. Don't write ADRs for routine choices (a library's minor version, a variable name, a one-screen layout): a log full of trivia stops being read.

## The format

Nygard's original five parts ([Documenting Architecture Decisions, 2011](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions)), plus the "Considered options" section from [MADR](https://adr.github.io/madr/), because the options are where "why not X?" gets answered. The template is in [`/adr`](../skills/adr.md) Step 5, and the same text is [`docs/adr/template.md`](./adr/template.md) for writing one by hand; CI fails if the two drift. `/adr`'s Modes table maps each change below (revise, supersede, amend, deprecate, backfill) to what it does to the files.

- **Title:** a short noun phrase. "Merge pull requests with merge commits", not "Merge strategy".
- **Status:** see below.
- **Context:** the forces at play: technical, team, cost, deadlines. Neutral, no decision yet.
- **Considered options:** two or three, each with its main trade-off. Only options that were really considered.
- **Decision:** full sentences, active voice: "We will …".
- **Consequences:** all of them, not only the good ones. What gets easier, what gets harder, what is now a constraint.
- **Confirmation** *(optional)*: how a reviewer or a check can tell the decision is followed.

## Status lifecycle

| Status | Meaning | Body editable? |
|---|---|---|
| `proposed` | Drafted, open for review | Yes, freely |
| `accepted YYYY-MM-DD` | A person decided it. In force | No |
| `rejected YYYY-MM-DD` | A person decided against it, with the reason. Kept so the question isn't reopened without new facts | No |
| `deprecated YYYY-MM-DD` | No longer applies and nothing replaced it (the system part is gone) | No |
| `superseded by ADR-NNNN YYYY-MM-DD` | Replaced by a newer decision | No |

**A person accepts or rejects an ADR, never an agent** (Constitution I). An agent drafts `proposed`. It writes `accepted` only when the person has said so in the conversation, and the PR that carries it is the person's to merge.

## What may change after acceptance

Once an ADR is accepted or rejected, its body is frozen, the same as AWS's guidance ([ADR process](https://docs.aws.amazon.com/prescriptive-guidance/latest/architectural-decision-records/adr-process.html): "When the team accepts an ADR, it becomes immutable"). Nygard: "If a decision is reversed, we will keep the old one around, but mark it as superseded."

**Allowed in an accepted ADR:**
- the Status line, when it becomes `deprecated` or `superseded`;
- the `**Related:**` line, to add a `Superseded by` or `Amended by` link;
- a broken link or a typo that doesn't change the meaning.

**Everything else is a new ADR:**
- **Supersedes:** the decision is replaced. The old one gets `superseded by ADR-NNNN`.
- **Amends:** the old decision still holds and the new one adds a rule, an exception or a scope change on top. The old one stays `accepted` and gets `Amended by ADR-NNNN` on its `**Related:**` line. Read together, the two say what's true now.

A consequence noticed later ("this made local testing slow") is not an edit either: if it changes nothing, it goes in the task file of the ticket that hit it; if it changes the decision, it's a new ADR.

Never delete an ADR and never reuse its number.

## Numbering and location

- **One log per repository**, at `docs/adr/`, with an index at `docs/adr/README.md`. In a monorepo, say which packages a decision applies to in its Context, not with a second log.
- **A decision that spans repositories** (a BFF ↔ backend contract) lives in the repo that owns the contract. The others link to it from their own log's index.
- **File name:** `NNNN-kebab-title.md`, four digits, sequential from `0001`. Take the next number from every branch, not just yours, the same way ticket IDs are taken: a draft on another branch already owns its number.
- **Backfilled ADRs** for decisions made before the log existed say `**Source:** reconstructed from …` and contain only what those sources state, like a reconstructed task file. Their date is the day they were written down; the original date goes in Context if a source states it.

## Where ADRs are read

| Skill | Step | What it does with ADRs |
|---|---|---|
| [`/create-task`](../skills/create-task.md) | 4, 5, 6 | Reads accepted ADRs as constraints, flags an approach that contradicts one, runs the trigger questions on the chosen approach, and links related ADRs on the `**ADR:**` line |
| [`/implement-task`](../skills/implement-task.md) | 1b, 4 | Reads the ADRs the task file links before coding; stops and asks if the implementation would break one |
| [`/review-pr`](../skills/review-pr.md) | 4 | A change that breaks an accepted ADR, with no ADR superseding or amending it in the same PR, is a `Must` finding |

## Sources

- [Documenting Architecture Decisions — Michael Nygard (2011)](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions): the five parts, sequential numbers never reused, superseded records kept
- [MADR — Markdown Any Decision Records](https://adr.github.io/madr/) (4.0.0, 2024-09-17): "Considered Options", the `NNNN-title-with-dashes.md` naming, status values
- [AWS Prescriptive Guidance — ADR process](https://docs.aws.amazon.com/prescriptive-guidance/latest/architectural-decision-records/adr-process.html): immutable after acceptance or rejection, a change is a new ADR, the rejection reason is kept
- [Architecture Decision Record — Martin Fowler](https://www.martinfowler.com/bliki/ArchitectureDecisionRecord.html): background
