# Feature flags: release is not deploy

Tool-agnostic, like [`deployment.md`](./deployment.md): what follows is how to think about flags and the decisions to make
explicit, whichever tool holds them (a vendor service, a config file, an environment variable, a key-value store, the
host's gradual rollout). **A reference doc, not a skill**, and **not yet proven**: nothing here was run on a project of this
playbook. The claims come from the sources at the end; the first real adoption should correct this page, the way
[`mobile-agent-loop.md`](./mobile-agent-loop.md) was corrected by its run.

---

## Why: a deploy is not a release

With a deploy on every merge ([`/github-actions-setup`](../skills/github-actions-setup.md)), a merge is a release unless
something separates them. A flag does: the code ships dark, and a person turns it on later, for some users, and off again
without a deploy. Rollback ([`ci.md`](./ci.md) → "Rolling back") undoes a deploy; a flag undoes a release, faster and
without touching anything else in the build.

## Four kinds of flag

They differ in how long they live and how often they change, so each is owned and tested differently.

| Kind | Lives | Changes | Example |
|---|---|---|---|
| **Release** | days to weeks | rarely, per rollout step | A new screen, hidden until the backend is ready |
| **Experiment** | until the result is valid | per user, at runtime | Two versions of a form, split by cohort |
| **Ops** | usually short; a few stay as kill switches | fast, by an operator | Turn off an expensive feature under load |
| **Permission** | months to years | per request, by entitlement | Beta access, a paid tier |

Name the kind when you create a flag. A release flag that quietly becomes a permission flag is the usual way flags pile up.

## Decisions to make, whatever the tool

| Question | Why it matters |
|---|---|
| **Where does the value come from?** | Hard-coded, environment variable (needs a restart), a source-controlled config file (moves through the pipeline, reviewed in a PR), a store with an admin UI (changes at runtime, by non-developers), or a vendor service. Prefer static and in source control where the kind allows it; dynamic only where operations need it |
| **What does the code ask?** | One small function with a named question ("show the new checkout?"), not the flag key scattered through the code. Changing the tool or the rule then touches one place. A vendor-neutral standard for this layer exists: OpenFeature (evaluation API, providers, evaluation context) |
| **What happens when the lookup fails?** | The default is the old behavior, and the request never fails because the flag service did. Decide and test this before the first flag, not after the first outage |
| **Who can change it in production?** | A flag change is a production change with immediate effect. Give it the same care as a deploy: see the MCP rule for a feature-flag server in [`mcp-governance.md`](./mcp-governance.md) (confirm the flag and the environment every time) |
| **How is it tested?** | The expected production setting, plus every new flag off (the old path must still work). Every combination is impractical. Convention: off means legacy, on means new |
| **When is it removed?** | See below |

## Lifecycle: a flag is debt

Each flag costs code paths and test effort for as long as it exists. So:

- A release or experiment flag gets a **removal ticket when it is created**, linked from the task file, with an expected date.
- Flags are kept in an inventory (the config file is one): name, kind, owner, created, remove-by.
- Optionally cap the active flags, so a new one needs an old one removed, or fail a test after a flag's remove-by date.
- Removing a release flag means deleting the old path and the check, in its own small PR.

## What a flag does not protect

- **Data and schema.** A flag hides code, not a migration that already ran. Change a schema or an API with expand and contract: add the new shape, serve both, move readers, remove the old one. A flag only controls who reads the new shape.
- **Clients you can't update.** A shipped mobile app keeps calling your API for months, whatever the server's flags say. A flag for an API change protects new clients only.
- **Two flags together.** Each doubles the states. Keep release flags independent, and short.

## Where it fits in this playbook

- [`/create-task`](../skills/create-task.md): when a ticket needs a flag, say its kind, its default and its removal ticket in the plan.
- [`/implement-task`](../skills/implement-task.md) step 5b and its flag checklist: the mechanics of reading a flag; this page is the decisions behind it.
- [`/review-pr`](../skills/review-pr.md): a new flag without a removal ticket, or without a defined failure default, is a finding.
- [`lifecycle/release.md`](../lifecycle/release.md): staged rollout and rollback are the other half of a release.

## Not yet proven

- Everything above, on a real project: which kinds of flag come up, whether the removal-ticket rule holds, and what the failure default needs in practice.
- A flag-management server driven from an agent: see [`mcp-servers.md`](./mcp-servers.md); its governance row is the only guidance until one runs.
- A hosted flag service on a platform's free plan: one vendor's service was in beta and its plan limits were not found, so check yours before choosing it.

## Sources

- Pete Hodgson, [Feature Toggles](https://martinfowler.com/articles/feature-toggles.html) (martinfowler.com): the four kinds, inventory and removal, testing, decision points, configuration options (read 2026-12-05).
- [OpenFeature specification](https://openfeature.dev/specification/): evaluation API, providers, evaluation context, hooks; a CNCF incubating project (read 2026-12-05). The page read did not state default-value and error behavior, so that rule above is this page's own, to confirm.
