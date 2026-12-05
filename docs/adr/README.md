# Architecture Decision Records

This repo's decision log: one file per decision that reaches past a single ticket. The rules (when to write one, statuses, what may change after acceptance) are in [`docs/architecture-decisions.md`](../architecture-decisions.md); [`/adr`](../../skills/adr.md) writes them, from the same template as [`template.md`](./template.md) here, which you can copy to write one by hand.

An accepted ADR's body never changes. A later decision supersedes it (replaces it) or amends it (adds to it), and both are listed here.

| ADR | Title | Status | Task |
|---|---|---|---|
| [0001](./0001-record-architecture-decisions.md) | Record architecture decisions | accepted 2026-12-04 | [AIPB-36](../../tasks/AIPB-36.md) |
| [0002](./0002-merge-pull-requests-with-merge-commits.md) | Merge pull requests with merge commits | accepted 2026-12-04 | [AIPB-36](../../tasks/AIPB-36.md) |
| [0003](./0003-opentofu-owns-the-worker-wrangler-deploys-code.md) | OpenTofu owns the Worker, Wrangler deploys its code | proposed | [AIPB-37](../../tasks/AIPB-37.md) |
