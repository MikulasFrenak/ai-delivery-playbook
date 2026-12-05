---
name: architecture
level: 3 - Software Delivery Lifecycle
status: documented
---

# Architecture

**Purpose:** Decide *how* a ticket will be solved before writing production code — pick an approach, understand which parts of the system it touches, and get explicit sign-off on direction. This is a decision, not a document — the point is the agreement, not the artifact.

**Entry criteria:** A ticket with testable acceptance criteria exists (output of Requirements).

**Exit criteria:** A chosen approach is recorded and the user has explicitly agreed to it — nobody starts writing code on an unconfirmed approach.

**Skills used:**
- [`create-task`](../skills/create-task.md) Step 4 and [`implement-task`](../skills/implement-task.md) Step 1b both bake in the same research-and-present-options step: search for current best practices, present 2–3 approaches with trade-offs, recommend one, wait for go-ahead.
- [`analyze-story`](../skills/analyze-story.md) — for Story-sized tickets, this is where the real architectural decisions get made: the Event Model diagram, the backend/FE split, and the splittability assessment are all decisions about *how* the system will be shaped, not just what it should do. Its output (`analysis.md` + `event-model.drawio`) is this stage's artifact for a Story, produced before any subtasks are created.
- [`adr`](../skills/adr.md) — for a decision that reaches past one ticket (hard to reverse, outlives the ticket, crosses a boundary, or weighed real alternatives): records it in `docs/adr/`, where later plans and reviews check against it. `create-task` Step 5 runs those trigger questions; the rules are in [`docs/architecture-decisions.md`](../docs/architecture-decisions.md).

**Closed gap (AIPB-36):** this stage used to leave no durable record beyond the task file, so a decision that outlived its ticket had nowhere to live. ADRs are that record now.

**Artifacts:** For a Story — `analysis.md` + `event-model.drawio` (from `analyze-story`). For a Task — the chosen approach recorded in the task file's Architecture Notes section; an ADR in `docs/adr/` when the decision meets a trigger question.

**Backend/reliability decisions belong here too.** Which dependencies get a circuit breaker, which failures degrade gracefully vs. fail loudly, what the technical SLO from Requirements implies for redundancy and retry strategy — these are architecture decisions in the sense this doc means ("a decision, not a document"), not details to discover ad hoc while writing a try/catch. See [`docs/error-handling.md`](../docs/error-handling.md) and [`docs/sla-framework.md`](../docs/sla-framework.md).
