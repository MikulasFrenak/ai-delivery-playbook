# AI Delivery Playbook — Agent Guide

This file serves two purposes:

1. It's the agent guide for working **in this repo** (the playbook itself) — for any AI coding tool (Claude Code, Codex, Copilot, Cursor, Aider, Ollama-driven agents, etc).
2. It's a **template** of cross-cutting conventions to copy into your own project's `AGENTS.md`. Sections marked *Example* show a real pattern distilled from a production adoption — replace the specifics with your own stack, tooling, and package names.

This playbook is built with **frontend and mobile delivery** in mind, but designed to be technology- and tool-agnostic and extensible — that's why the examples throughout lean on components, views, screens, and design tokens rather than backend services, even though the underlying structure (skills → workflows → lifecycle) generalizes to any stack. Extending it to a backend or infra skill (e.g. `verify-mobile`, `verify-ios`, `deploy-kubernetes`) means following the same shape, not inventing a new one — `docs/deployment.md`, `docs/error-handling.md`, `docs/sla-framework.md`, and `docs/test-maintenance.md` are worked examples of that extension for infra, backend failure behavior, reliability requirements, and E2E test-suite maintenance respectively.

Every skill below assumes an `AGENTS.md` exists at the repo root and, for monorepos, at each package root — read these before exploring code or writing a plan. Keep this file (and per-package equivalents) accurate for that reason, not just as documentation.

If you're using Claude Code specifically, also read `CLAUDE.md` — it's a thin file that imports this one and adds Claude Code-only mechanics (skill invocation, `.claude/settings.json` handling) on top.

---

## Repo Layout

| Path | Level | Purpose |
|---|---|---|
| `skills/` | 1 — Skills | One `<name>.md` per skill. Written as Claude Code skills today (invoked as `/<name>`) — see "Skills" below for how other tools use the same content |
| `workflows/` | 2 — Workflows | Multi-skill sequences for a delivery scenario |
| `lifecycle/` | 3 — Software Delivery Lifecycle | Stage-level docs (Requirements → Release) |
| `examples/` | 4 — Worked Examples | Real traces of a workflow run end to end — how the run went and what it proved. The ticket's task file holds what was decided and why; the two link each other |
| `docs/` | Reference | Setup and tooling docs (e.g. `mcp-servers.md`, `mcp-governance.md`, `deployment.md`, `error-handling.md`, `sla-framework.md`, `test-maintenance.md`, `security.md`, `web-performance.md`, `feature-flags.md`, `rate-limiting.md`, `figma-plugin.md`, `architecture-decisions.md`, `eval-framework.md`, `mobile-agent-loop.md`, `vocabulary.md`, `future-considerations.md`), and `adr/`, this repo's own architecture decision log |
| `evals/` | Reference | Golden-set scorecards produced by [`/agent-eval`](./skills/agent-eval.md) — one `<skill-name>.md` per evaluated skill, kept durable so score history stays comparable over time |
| `.github/` | Reference | This repo's CI: `workflows/` and `scripts/` for the checks, a testing deploy of the MCP server per PR, the real deploy on merge, PR hygiene and an on-demand Claude review. What runs when, and the one-time setup, is in [`docs/ci.md`](./docs/ci.md) |
| `CONSTITUTION.md` | Reference | The principles every plan and PR is checked against — the first stage of spec-driven development. Above this file: where a convention here conflicts with a principle, the principle wins |
| `tasks/` | Reference | One `AIPB-NN.md` per ticket of this repo's own work — durable records, not deleted on merge (see "Task file lifecycle" below). [`tasks/README.md`](./tasks/README.md) indexes them. Post-mortems for bugs that were incidents go in `tasks/postmortems/` |

See [`architecture.md`](./architecture.md) for how these levels relate.

---

## Package Map *(template)*

For a monorepo, list every package that has its own `AGENTS.md` with package-specific overrides and gotchas — always read it before touching code there. Packages **without** an `AGENTS.md` follow the root conventions without exception.

| Package | AGENTS.md | Notes |
|---|---|---|
| `apps/web` | [AGENTS.md](../apps/web/AGENTS.md) | e.g. API client wiring, state pattern, legacy migration status |
| `apps/mobile` | [AGENTS.md](../apps/mobile/AGENTS.md) | e.g. React Native — native module usage, platform-specific (`.ios.tsx`/`.android.tsx`) file conventions |
| `packages/<name>` | [AGENTS.md](../packages/<name>/AGENTS.md) | e.g. shared component library, design tokens, framework constraints |

For active-development packages worth flagging separately (new routes, in-flight migrations), keep a second small table with the ticket/epic that introduced them.

---

## Branching & Commits *(template)*

```
feature/TICKET-ID/short-kebab-desc   # new functionality
bugfix/TICKET-ID/short-kebab-desc    # broken behaviour / failing tests
chore/TICKET-ID/short-kebab-desc     # ticketed, non-feature work: deps, refactor, config
trivial/short-kebab-desc             # tooling, docs, config (no ticket)
```

**One open branch/PR at a time.** Before starting new work, check whether a branch or PR is already open — fixes and follow-ups to work that hasn't merged yet land on that *same* branch as new commits, not a new one. Parallel branches over the same files just manufacture merge conflicts (and duplicate/competing PRs) once both try to land. A new branch starts only for genuinely independent work, after the previous one merges.

`chore/` vs `trivial/`: both cover non-feature, non-bugfix work — the difference is whether it's tracked by a ticket. If it has a ticket (matches the `create-task` skill's Chore template), it's `chore/`. If it's small enough that filing a ticket would be overhead, it's `trivial/`.

Commit format:

```
TICKET-ID - Summary (imperative, max 72 chars)   # feature/, bugfix/, or chore/ branches
TRIVIAL - Summary (imperative, max 72 chars)     # trivial/ branches

- What changed and why
- Non-obvious decisions
- Files affected if not obvious
```

Adapt to your own team's actual policy, but decide and document explicitly:
- Which branch(es) can never be committed to directly
- Whether commits carry a `Co-Authored-By` trailer or not
- Whether `AGENTS.md`/`CLAUDE.md`-only changes go on their own branch type (keeps doc updates decoupled from long-lived feature branches)
- PR merge strategy (squash vs merge commit) and whether the source branch auto-deletes

**This repo's own answer** *(example fill-in, not a template placeholder)*: `main` is never committed to directly — every change, including trivial doc fixes, lands via its own `feature/`/`bugfix/`/`chore/`/`trivial/` branch and a PR. This repo merges via real merge commits (not squash) specifically so `git branch --merged main` stays a reliable signal for the `branch-cleanup` skill — a project that squash-merges instead should say so here and lean on that skill's host-cross-check step rather than `--merged` alone.

**Branch cleanup after merge (recommended default):** a squash-merged branch's commits are never ancestors of the new squash commit on the base branch, so git always shows it as diverged ("N ahead, M behind") even though its content fully landed — this is expected, not a sign anything went wrong, and the branch is safe to delete once the PR shows merged.
- **Remote:** turn on the host's "automatically delete head branches" repo setting (GitHub: Settings → General → Pull Requests) once, rather than remembering to delete it by hand on every PR.
- **Local:** the host can't reach your local clone, so this step is always manual. After confirming the PR is merged (`gh pr view <n> --json state,mergedAt` / equivalent):
  ```bash
  git checkout <base-branch> && git pull
  git branch -d <branch>              # safe delete; -D if git complains it's "not fully merged" post-squash and you've confirmed it via the PR state above
  git fetch --prune                   # clean up stale remote-tracking refs for branches already deleted on the host
  ```

---

## Ticket IDs for solo/no-tracker projects

`TICKET-ID` above assumes an external tracker (Jira, Linear, GitHub Issues) — `create-task`'s Step 1a files into one. Personal/solo repos usually don't have one, and the alternative — no ticket ID at all, just `feature/short-kebab-desc` — throws away what IDs are actually for: a stable, grep-able handle tying a branch, its commits, its task file, and (when you're working across several personal repos in one sitting) its repo apart from every other repo's own `feature/add-caching` branch.

**This repo already does this for its own meta-work, it just was never written down.** Every `AIPB-NN` commit/branch/task-file in this repo's own history is a self-assigned ID, not a real Jira/Linear ticket (`git log --oneline --all | grep AIPB` — currently up to `AIPB-14`). That's the pattern to copy, not invent fresh per repo:

1. **Pick a short, stable, all-caps prefix once** — 3–5 letters, derived from the repo name, memorable enough to type from memory. Record it in the registry table below *and* in that repo's own `AGENTS.md`, so it's discoverable from either side.
2. **Number sequentially from 01.** Find the next number from git log across all branches, not just `tasks/` on your current branch — a ticket in flight on another branch already owns its number before its task file reaches yours:
   ```bash
   git log --oneline --all | grep -oE '<PREFIX>-[0-9]+' | sort -t- -k2 -n | tail -1
   ```
3. **Everything downstream is identical to the ticketed case** — branch names (`feature/PRCH-03/short-kebab-desc`), commit format (`PRCH-03 - Summary`), task files (`tasks/PRCH-03.md`, closed out when its PR opens, kept after merge). A self-assigned ID is a drop-in `TICKET-ID`, not a parallel mechanism `create-task` or `pr-update` need to special-case.
4. **`create-task`'s Step 1** needs a third path for these repos: if there's no tracker at all (not just "no ticket yet" for a tracker that does exist), self-assign the next number under the repo's registered prefix instead of branching to Step 1a's external-filing flow.

**Registry — personal/solo repo prefixes** *(the only place all of them are listed together; add a row here the first time a repo adopts one, and check no other repo already claimed it)*:

| Repo | Prefix | Notes |
|---|---|---|
| `ai-delivery-playbook` | `AIPB` | Established in this repo's own history before this convention was written down |
| `provenance-check` | `PRCH` | |
| `review-spa` | `RSPA` | |
| `family-trails-eu` | `FTEU` | |
| `abap-review-agent` | `ABRA` | |
| `sap-rap-case-study` | `SRAP` | |
| `money-save` | *(opted out)* | Not a delivery-tracked software project in the same sense as the others — no branch/PR/ticket discipline applies there by design |

---

## CONSTITUTION.md — principles *(template)*

The first stage of spec-driven development: a short, root-level list of the principles every plan and PR in the repo is checked against. [`/create-task`](./skills/create-task.md) checks a plan against it and [`/review-pr`](./skills/review-pr.md) checks a PR; a break is fixed in the plan or the change, not by weakening the principle.

**This repo's own:** [`CONSTITUTION.md`](./CONSTITUTION.md). Don't copy it wholesale. Write five to eight principles your repo already follows, each with:
- must-rules a reviewer can check;
- a one-line rationale;
- what enforces it today — a CI check, a skill step, or "review" when it's a person.

Add governance: it outranks the other conventions, an amendment is its own ticket and PR, and a version with ratified and last-amended dates. A principle nothing enforces yet is a wish, not a principle — park it until it's real.

---

## PLAN.md — living delivery/roadmap doc *(template)*

A ticket tracker (real or self-assigned, see above) answers "what is this one task." Neither it nor `AGENTS.md`'s own Phases/architecture sections answer "what's the actual state of the project right now, what's next, and why" — `AGENTS.md` is deliberately stable (it's the architecture, not the status), and a `tasks/PREFIX-NN.md` file records one ticket's spec and outcome, not the project as a whole, so neither is the right place for a running view of the backlog.

**`money-save/PLAN.md` is the real precedent this generalizes from** — a living, top-level file the model reads and updates as thinking evolves, rather than being reconstructed from git history every session. Same shape, one per repo, root-level:

```markdown
# <Repo> — Plan

*One-line context: current focus, constraints, anything a fresh session needs before reading further.*

## Status

What's actually done vs. in progress right now — a snapshot, not a changelog. Rewrite this section in place each time it goes stale; don't append to it forever.

## Next up

Roughly ordered backlog. Each item that's actually about to be worked on gets promoted to a real ticket (`create-task`, `PREFIX-NN`) — PLAN.md is where items live *before* that, not a duplicate of the tracker.

## Open questions / decisions needed

Things blocking a clean "next up" ordering — a decision, a missing piece of research, a choice between approaches. Move to "Next up" once resolved.

## Parked (noted, not active)

Ideas and follow-ups worth remembering but not being worked on. ✅/⬜ sub-items where a parked idea has partial progress — see `money-save/PLAN.md`'s "Parked ideas" section for the real pattern (checkbox-tracked sub-items, each with enough context that a cold read still makes sense).

## Decision points

Checkpoints to revisit specific choices — "after N weeks/months, check X, and if not true, do Y" — so a plan's assumptions get re-examined on purpose instead of silently going stale.

## Sources

Only if the plan leans on external research/claims — cite them, same rule as everywhere else in this playbook.
```

Rules:
- **Update it as thinking happens, not as a separate chore.** If a conversation changes the plan, the file changes in the same sitting — a stale PLAN.md is worse than none, because it gets trusted by default.
- **Rewrite "Status" and "Next up" in place; don't let them grow append-only.** "Parked" is the one section that's allowed to accumulate, since old parked ideas are still useful context.
- **PLAN.md is not a ticket file and doesn't replace one.** Once an item from "Next up" is actually being worked on, it gets a real `PREFIX-NN` ticket and task file — PLAN.md keeps the one-line backlog entry (optionally noting the ticket ID) rather than duplicating the task file's detail.

---

## Testing Infrastructure *(template)*

Document your actual test runner setup here (unit / component / e2e, and where each runs — locally vs CI). To put the CI half in place on GitHub, run [`/github-actions-setup`](./skills/github-actions-setup.md).

**Selector drift and flaky E2E tests are a maintenance-cost problem, not just a debugging annoyance.** If broken selectors after UI changes are a recurring source of red builds, see [`docs/test-maintenance.md`](./docs/test-maintenance.md) for the underlying architecture and vocabulary, and run [`/self-healing-selectors`](./skills/self-healing-selectors.md) to scaffold it — but note that doc's own point that selector healing addresses roughly a quarter to a third of flaky-test causes; async/timing issues and quarantine practices (also covered there) are separate, larger levers.

**Example — cross-process bridge quirk:** if your CT setup proxies through a separate process (e.g. a remote-browser grid), callback counters incremented in Node-side test code may never reflect what happened in the real browser, because the runner's dispatch bridge and the test framework's own `mount` populate different arrays. Symptom: `expect.poll(() => callCount)` always times out in CI but the interaction visibly works.

Fix pattern — track the interaction from the browser side instead of a Node-side closure variable:

```tsx
test('calls onAction when button is clicked', async ({ mount, page }) => {
  await mount(<Component onAction={() => {}} />)

  await page.evaluate((selector) => {
    const w = window as unknown as Record<string, unknown>
    w.__actionClickFired = false
    document.addEventListener(
      'click',
      (e) => {
        if ((e.target as Element).closest(`[data-testid="${selector}"]`)) {
          w.__actionClickFired = true
        }
      },
      { capture: true, once: true }
    )
  }, 'btn-action')

  await page.getByTestId('btn-action').click()
  await page.waitForFunction('window.__actionClickFired === true')
})
```

`page.waitForFunction` with a string polls entirely in-browser — no Node-side bridge involved. `capture: true` fires before framework event delegation.

**Example — state-store hydration quirk:** if your CT test code runs in Node and your store is a client-side singleton (e.g. Zustand), calling the store's `setState` from test code mutates a Node-side module instance the mounted component never sees. Update the store from inside `page.evaluate` after mounting instead, using the store's own actions rather than raw `setState`:

```tsx
await mount(<MyComponent prop={value} />)

await page.evaluate(() => {
  const w = window as unknown as { __appStore: { getState: () => { setFlag: (v: boolean) => void } } }
  w.__appStore.getState().setFlag(false)
})
```

Expose the store on `window` only from the CT harness entry point, not from production code.

**QA selectors:** pick one attribute convention (e.g. `data-testid`) and apply it consistently. Import selectors from a shared file rather than inlining strings, so a rename is a one-file change.

**Unit tests:** run pure-function/unit tests before component tests — they're faster and catch logic bugs without spinning up a browser.

**Test file placement:** a component-level spec lives next to its component; a view/integration spec lives next to the view and is reserved for concerns that span multiple components or need shared state. Don't consolidate everything into one giant spec file.

---

## Code Comments

No narrative comments in source files — rely on clear naming, small functions, and types to make the code self-explanatory. Don't write comments that walk through a debugging history ("tried X, it didn't work, then Y overcorrected, so we landed on Z") or restate what the next line already says.

If a piece of functionality is genuinely non-obvious — an external API's quirky encoding, a workaround for a library bug, a deliberate trade-off between two approaches — document it in a doc file instead of inline: the project's `PLAN.md`/design doc, a per-package `AGENTS.md`, or a `docs/*.md` (see [`/code-doc`](./skills/code-doc.md)). The "why we changed this" narrative belongs in commit messages and git history, not in the file itself.

This isn't a ban on every comment — a short note is still warranted for something a reader genuinely can't infer from the code alone (a regulatory requirement, a non-obvious ordering constraint, a lint-suppression directive). The rule is against narration and restating-the-obvious, not against all comments.

---

## Skills

A **Skill** is a single unit of engineering behavior — "analyze a story," "implement a ticket," "verify a change in the browser." This playbook documents each one in prose (in `workflows/*.md` and `lifecycle/*.md`), so any agent can follow it by reading the doc, regardless of tool. Agents running skills work **as part of the team**, not instead of it: humans and agents collaborate on the final result, and every workflow ends at a human checkpoint.

`skills/` is **Claude Code's implementation** of these skills — one `<name>.md` per skill, invoked with a slash command (`/analyze-story`, `/create-task`, etc). It's the concrete, tested implementation this repo ships today, not the only possible one. The same skill could equally be a Cursor rule, a Codex custom prompt, an Aider convention, or just followed directly from the workflow/lifecycle prose by any agent (including a bare local model) that reads this file. If you adopt this playbook with a non-Claude tool, treat `skills/*.md` as a detailed reference implementation to translate into your tool's own mechanism — the *sequence and judgment calls* they encode are the reusable part, not the slash-command wrapper.

### MCP Invocation Policy

**Never call any MCP tool automatically.** MCP servers (issue tracker, design tool, code-quality scanner, feature-flag service, browser automation, observability, etc. — see [`docs/mcp-servers.md`](./docs/mcp-servers.md)) consume tokens and may trigger external side effects. Only invoke one when the user explicitly asks for it in the current message, or by running a skill whose own instructions document that MCP usage. Don't infer intent and call MCPs speculatively. This applies regardless of which tool is driving the agent — MCP is a cross-tool protocol, not Claude-specific.

That's about invoking a tool call in the moment; a separate, earlier decision is what scope a server should even have once it's connected — see [`docs/mcp-governance.md`](./docs/mcp-governance.md) and run [`/mcp-check`](./skills/mcp-check.md) before adding a new server to `.mcp.json`.

### Skills in this playbook

| Skill | When to use |
|---|---|
| [`/analyze-story`](./skills/analyze-story.md) | Deep-analyze a Story ticket — Event Model diagram, FE/backend breakdown, splittability, create subtasks. Run this *before* `create-task` when starting from a Story |
| [`/create-task`](./skills/create-task.md) | Create `tasks/TICKET-ID.md` from a ticket (or from one of `analyze-story`'s subtasks) — planning only, no code |
| [`/define-slo`](./skills/define-slo.md) | Translate a vague, client-driven reliability ask into a measurable technical SLO (target, window, exclusions, error budget, instrumentation, owner) — run during Requirements when a ticket has a non-functional/reliability ask |
| [`/design-brief`](./skills/design-brief.md) | Turn a Figma node into a Design Brief mapped to this project's own color/spacing/typography tokens and component library — run before implementing a UI task with a design link |
| [`/implement-task`](./skills/implement-task.md) | Full implementation flow for a ticket — reads the task file, design, implements, tests, docs, commit |
| [`/verify-browser`](./skills/verify-browser.md) | Verify a change in the live browser via Chrome DevTools MCP (web only — see the skill for the native-mobile gap) |
| [`/commit`](./skills/commit.md) | Generate a commit message from the current diff, run the quality gate, commit, and offer to create/update the PR/MR |
| [`/pr-update`](./skills/pr-update.md) | Append the last commit's changes as new rows to the open PR/MR description (GitHub, GitLab, Azure DevOps, Bitbucket) |
| [`/branch-cleanup`](./skills/branch-cleanup.md) | Delete local branches confirmed merged via the host (not just `git branch --merged`, which misses squash merges), then prune stale remote-tracking refs |
| [`/code-doc`](./skills/code-doc.md) | Create or update a `doc.md` for a component, module, or feature section after implementing or changing it |
| [`/public-repo-check`](./skills/public-repo-check.md) | Scan working tree + git history for secrets, UUIDs, and org-specific naming before pushing to a public remote |
| [`/generate-agents-md`](./skills/generate-agents-md.md) | Split a repo's `CLAUDE.md` into a tool-agnostic `AGENTS.md` + a thin Claude-only `CLAUDE.md` import shim, following this repo's own split |
| [`/adr`](./skills/adr.md) | Record an architecture decision in `docs/adr/` (context, considered options, decision, all consequences) when it's hard to reverse, outlives its ticket, crosses a boundary or weighed real alternatives; supersede or amend an accepted one with a new ADR. Drafts `proposed`; a person accepts. Paired with [`docs/architecture-decisions.md`](./docs/architecture-decisions.md) |
| [`/diagram`](./skills/diagram.md) | Generate a draw.io flow/activity/swimlane diagram from a module's code — useful for documenting a non-obvious multi-step or multi-actor flow |
| [`/mermaid-diagram`](./skills/mermaid-diagram.md) | Write a multi-role process as a Mermaid diagram in a Markdown file: role colours, handovers as their own shape, a separate legend, and layout rules that keep a whiteboard import clean. The text is the source of truth, reviewable in a PR |
| [`/figjam-diagram`](./skills/figjam-diagram.md) | Put a Mermaid diagram on a FigJam board through the Figma MCP so product, QA and design can read and comment on it: loads the MCP's diagram guidance, reuses one board across iterations, and handles an expired sign-in and the call limit |
| [`/postmortem`](./skills/postmortem.md) | Turn local incident notes into a blameless post-mortem kept at `tasks/postmortems/TICKET-ID.md`, linked both ways with the ticket's task file — optionally published to the wiki, in Confluence wiki markup by default |
| [`/test-scaffold`](./skills/test-scaffold.md) | Scaffold a component/CT test driven by the issue tracker's own Test Case work items, written in user language rather than implementation detail |
| [`/agent-eval`](./skills/agent-eval.md) | Build a golden set + rubric for one specific judgment call a skill makes, score the current implementation against it, and gate a pending skill change on the score not regressing — run when a skill has real usage history, not on day one |
| [`/plan-update`](./skills/plan-update.md) | Create or reconcile this repo's root `PLAN.md` (Status/Next-up/Open-questions/Parked/Decision-points) against what actually changed — edits the file only, does not commit |
| [`/self-healing-selectors`](./skills/self-healing-selectors.md) | Scaffold self-healing selector infrastructure (DOM fingerprinting, LLM or deterministic candidate scoring, confidence threshold, human-review fallback) into an E2E suite and wire it into CI — run when selector drift after UI changes is a recurring source of broken tests |
| [`/mcp-check`](./skills/mcp-check.md) | Classify a new (or already-connected) MCP server as read-only, write (scoped), or write (destructive) per `docs/mcp-governance.md`, and record the decision — run before adding a server to `.mcp.json` for the first time on a project |
| [`/security-check`](./skills/security-check.md) | Run 5 trigger questions against a ticket (new input surface, access/role changes, sensitive data, new dependencies, secrets/tokens) during Requirements, and write a Security Considerations section when one applies — not a substitute for `/security-review`'s diff-time scan |
| [`/perf-check`](./skills/perf-check.md) | Measure every page of a site the same way (pinned Lighthouse, mobile and desktop, several runs, the median), compare it with a budget or a `/define-slo` target, and read the causes, not just the score. Web only: the CI gate, real-visitor data and native mobile apps are marked not yet proven. Paired with [`docs/web-performance.md`](./docs/web-performance.md) |
| [`/figma-plugin`](./skills/figma-plugin.md) | Turn a design brief into a small local Figma development plugin that draws the frames (component kits, light and dark, desktop and phone, bound to the file's variables) when the Figma MCP's write limit blocks drawing. The agent writes and statically checks it; the person runs it in the Figma desktop app and reports back. Paired with [`docs/figma-plugin.md`](./docs/figma-plugin.md) |
| [`/review-pr`](./skills/review-pr.md) | Read-only review of a PR/MR: gather it and its existing threads, verify claims in a throwaway worktree, return verified findings, a verdict and paste-ready comment drafts. Re-reviews check only the delta since the last reviewed commit. Has a Project-specific section per repo and a Private overlay rule for company details |
| [`/review-comment-style`](./skills/review-comment-style.md) | Format review drafts: one inline comment per finding with a severity tag, evidence and fix (optional suggestion block), plus a summary with Verified / Must fix / Non-blocking / Not verified |
| [`/github-actions-setup`](./skills/github-actions-setup.md) | Set up GitHub Actions for a repo: a check job (type-check, tests, build) on every PR, a PR hygiene check (ticket ID with matching branch and task file, a real description, tests alongside changed source), a deploy-on-merge job that ships only the checked build, an optional label-triggered read-only AI review, `docs/ci.md`, and the one-time secret setup the person does themselves |
| ... | Add your own following the same skill-doc pattern |

### Task file lifecycle

`<package-root>/tasks/TICKET-ID.md` is a **durable record** — the ticket's spec and plan while the work is open, and afterwards the record of *why* the change happened and what it had to satisfy. It is never deleted. This is what makes the playbook spec-anchored rather than spec-first: the spec outlives the change. It doesn't duplicate `doc.md` ([`/code-doc`](./skills/code-doc.md)) — `doc.md` describes how the code works *now*; task files describe the decisions that got it there.

| State | Task file action |
|---|---|
| PR/MR not open yet | Keep & update — `**Status:** open`, the plan and notes are active context |
| PR/MR open | Close out (below). Later commits on the same PR update it only if they change acceptance criteria or a decision |
| A later ticket changes the same behavior | That ticket adds its ID to this file's `**Updated by:**` line — or `**Superseded by:**` when it replaces the decision outright — in its own PR |

**Close-out:**
- **Keep as written:** Goal / What & Why, Acceptance Criteria, Architecture Notes; for bugfixes also Expected vs Actual and Reproduction Steps. Tick the acceptance criteria that were met; leave unmet ones unticked with a one-line reason.
- **Rewrite:** Open Questions → each answered, or moved to `PLAN.md` if still open; Root Cause Hypothesis → the confirmed root cause; Implementation Plan / Plan → **What was built**, 2–3 lines.
- **Drop:** Files to Touch (`git log -- <file>` is authoritative) and the Changes table (it lives in the PR/MR description).
- **Header:** `**Status:** done — [PR #N](url), closed YYYY-MM-DD`. Other statuses: `dropped` (never implemented — say why) and `superseded` (pair with `**Superseded by:**`).

`done` means delivered: the PR/MR exists and the spec is closed. Whether it merged is read live from that link, never stored — the merge happens on the host, where nothing writes back to the file. [`/branch-cleanup`](./skills/branch-cleanup.md) runs that check after merges and reports any `done` file whose PR/MR closed unmerged, and any `open` file whose ticket already has a merged PR/MR.

Claude Code's [`/commit`](./skills/commit.md) skill enforces this: right after it creates a new PR/MR it closes the task file out in a dedicated follow-up commit (the PR link can't exist in the commit that creates the PR), and on any later commit it closes out a task file still marked `open` while a PR exists — which catches PRs opened outside `/commit`. Any other tool implementing the `commit` skill should follow the same rule.

A task file written after the fact (from a PR and its commits rather than at the time) says so with `**Source:** reconstructed from PR #N and its commits` and records only what those sources state — never invented acceptance criteria.

**Post-mortems** for bugs that were incidents live next to the task files at `<package-root>/tasks/postmortems/TICKET-ID.md`, written by [`/postmortem`](./skills/postmortem.md) and kept the same way. Links run both ways: the post-mortem's `**Task:**` line points to the ticket's task file, which gets a `**Postmortem:**` line — and so does every corrective-action ticket, whose ID goes on its action line in the post-mortem. The post-mortem is committed like a task file; only the raw scratch notes it's written from (`tasks/postmortems/TICKET-ID.notes.md`) stay out of git.

**Worked examples** link the same way. A ticket whose run is written up in `examples/` gets a `**Worked example:**` line, and the example opens with `**Task file:**` pointing back. The example doesn't repeat the task file's What & Why — it covers how the run went, which skill caught what, and what that proved. Write one only when a run taught something about the workflow itself; most tickets don't need one.

### Architecture decisions (ADRs)

A decision about the system that reaches past one ticket gets an **ADR** in `docs/adr/NNNN-kebab-title.md`, indexed in `docs/adr/README.md`. The task file links it on its `**ADR:**` line and the ADR links back with `**Task:**`. An accepted ADR's body never changes: a later decision is a new ADR that supersedes it (replaces) or amends it (adds to it). An agent drafts `proposed`; a person accepts. When to write one and the full rules: [`docs/architecture-decisions.md`](./docs/architecture-decisions.md). This repo's own log: [`docs/adr/`](./docs/adr/README.md).

### Design-tool skills

If your design tool exposes two MCP servers — one local/read (desktop app) and one remote/write (cloud, diagram/file generation) — keep that split explicit in your skill instructions, since read and write operations often need different auth and different tools. See the Figma example in [`docs/mcp-servers.md`](./docs/mcp-servers.md).

---

## Research Before Implementing

For any non-trivial task, don't start writing code immediately:

1. **Search the web** for current best practices, recent guides, and known pitfalls relevant to the problem — don't rely solely on training knowledge.
2. Identify **2–3 concrete approaches**. For each, write 1–2 sentences: what it is, its main trade-off, and when it fits.
3. State which approach you recommend and why, then compare it against this repo's own conventions and flag any conflicts.
4. **Wait for explicit go-ahead** before touching any code.

**An agent's own "verified" claim is not verification.** When an agent reports it confirmed a factual claim (a coordinate, a version number, a pricing figure) via web research, treat that as a first pass, not ground truth — a real case: an agent corrected a wrong geographic coordinate with high stated confidence, and the correction was itself wrong by several kilometers. Spot-check at least one fact from any research pass against an independent source yourself before trusting it broadly, especially before it propagates into other agents' work or gets treated as settled.

This applies to new features, architecture decisions, reviewer feedback, or anything that would meaningfully change existing behaviour. (The `create-task` and `analyze-story` skills already bake this step into their own workflow — this rule is what they're following.)

---

## Cross-Cutting Rules *(examples — replace with your stack's conventions)*

### Styling

State which one of these this project actually uses — don't leave it to be inferred file-by-file, and don't let a second approach creep in alongside it "just for one component."

**Universal, regardless of stack:**
- Never hardcode colors/spacing that a token or variable already covers; don't approximate a token with a runtime color-manipulation helper when an exact one exists
- Prefer framework/library-provided class-name or selector constants over hardcoded strings when targeting internal DOM structure
- One styling approach per component — mixing two (e.g. a utility-class component with a stray inline `style=`) is a sign something should be refactored, not a shortcut

**Per-approach gotchas:**

| Approach | Watch out for |
|---|---|
| CSS-in-JS (Emotion, styled-components, MUI `styled()`) | Avoid the framework's inline-style prop (e.g. MUI's `sx`) as a substitute for a real styled component — it defeats theming and static analysis |
| Tailwind / utility classes | Long className strings hide intent — extract a component instead of repeating the same cluster of utilities everywhere |
| CSS Modules / Sass / Less | Global selectors leak across modules without `:local`/module scoping — verify your build actually scopes them |
| Bootstrap (legacy) / global CSS | Specificity wars and `!important` creep — treat any new addition here as tech debt, not precedent for more |
| Inline `style={{...}}` / `style="..."` | No hover/focus/media-query support, no theme tokens, no static analysis or reuse — acceptable only for a one-off computed value (e.g. a measured width); never a substitute for a real styling approach |
| React Native `StyleSheet.create` / `styled-components/native` / NativeWind | No cascade and no shared global stylesheet by default — shared values (color, spacing) must come from an explicit theme/token import, not CSS custom properties; `Platform.select`/`.ios.tsx`/`.android.tsx` splits are the normal way to diverge per platform, not a special case to avoid |

### Agent Orchestration

- **Never run two agents that write to the same file(s) concurrently.** If a second research/writing task touches a file another agent might still be writing to, wait for the first to finish before starting the second — don't rely on "read current state first" instructions to the second agent as a substitute, since that only narrows the race window, it doesn't close it. A real case: launching a second data-gathering agent while a first was still appending to the same JSON file risked one agent's writes silently clobbering the other's; the fix was strictly serializing them, not making the second one "smarter."
- Background/parallel agents are for genuinely independent work (different files, different research questions) — if you're unsure whether two tasks are independent, that's a signal to serialize them.

#### Independent Verification Fan-Out (the positive counterpart)

Once implementation is done, verification steps that only *read* the code and report back — lint, type-check, unit tests, component tests, build, browser verify — don't conflict with each other the way concurrent writes do. Running them one after another by default wastes wall-clock time for no safety benefit.

- **The dependency test, before fanning anything out:** does step B need step A's *output*, or just the same starting code state? Lint/type-check/tests/build all only need the code as it currently stands — none of them consumes another's result, so none of them has to wait. A step that genuinely consumes another's output ("fix the lint errors it found, then rerun") is a real dependency, not a false one to parallelize away — don't fan those out.
- **Shell-level fan-out (default, cheap):** batch independent checks as background jobs in one agent's turn (`cmd1 & cmd2 & cmd3 & wait`) instead of running them sequentially. This is what [`/commit`](./skills/commit.md) Step 4 and [`/implement-task`](./skills/implement-task.md) Step 7 do — no extra agent needed, just don't serialize checks that don't depend on each other.
- **Agent-level fan-out (when it's diagnosis, not just execution):** if a check's output needs interpretation — why this test actually failed, what this type error means in context — and that diagnosis doesn't need another check's findings as input, it can go to a separate agent instead of one agent working through each check in turn. Worth it specifically when the checks are slow enough that overlapping wall-clock time matters, or when a cheaper/faster model is genuinely sufficient for a mechanical check (e.g. type-check output triage) while a stronger model stays on the harder diagnosis.
- **A fan-out agent reports, it doesn't fix.** Findings come back to the orchestrating agent/human to act on — a verification agent that starts independently editing shared files to "fix what it found" reintroduces the exact concurrent-write problem the rule above exists to prevent. Fan-out is for read-and-report work; writing fixes back is sequential, one agent/decision at a time.

#### Worktree-Isolated Parallel Agents (real write work, not just read-only fan-out)

The "never write concurrently" rule above assumes every agent shares one working tree. A git worktree removes that assumption for genuinely independent *write* tasks: each agent gets its own isolated checkout and branch, so there's no shared file to collide over — the coordination cost moves from "don't touch the same file" to "merge each branch back once its agent is done."

- **The independence test is the same one Fan-Out uses, just for writes instead of reads:** would these two tasks touch different files even if run one after another? If yes, worktree isolation removes the wait; if a change in task A would change what task B should do, they're not independent — serialize them, a worktree doesn't fix a real dependency, it just hides the collision until merge time.
- **Brief each agent as if it knows nothing about the other's task** — state explicitly which files/directories are out of scope for it, and why (a parallel task is using them). An agent that isn't told this can wander into the other task's files "to be helpful" and reintroduce the exact conflict isolation was supposed to prevent.
- **Each agent commits on its own branch inside its worktree; it doesn't push or open a PR itself.** The orchestrating agent/human reviews each branch's actual diff before merging — worktree isolation prevents a file collision, it doesn't substitute for review of what got written.
- **A worktree agent that finds nothing to fix should say so and make no commit** — an empty branch/commit manufactured just to "have done something" is worse than an honest null result; see `examples/AIPB-19.md` for a real case of exactly this.
- **This is heavier than shell-level fan-out** (a new branch, a new checkout, a merge step) — reach for it when the *writes* themselves are independent and worth real wall-clock parallelism, not as a default way to run two agents. Most of this repo's own multi-step work is still sequential for a reason: most steps genuinely depend on the previous one's output.

### Responsive / Mobile UI

- Prefer a JS-level guard (e.g. a `useIsMobile()`-style hook backed by `matchMedia`) that actually branches what renders, over CSS-only responsive hiding (e.g. utility classes like `hidden sm:flex`). CSS-only hiding still mounts the hidden content — fine for pure layout, but wrong once "mobile vs. desktop" needs to be a first-class branch (different component entirely, avoided data fetch, etc.), and it's easy to reach for the CSS version by default and paint yourself into a corner.
- Keep the JS breakpoint and the CSS framework's breakpoint numerically identical (e.g. both at 640px) — a hook re-implementing "mobile" at a different pixel value than the CSS breakpoints in the same codebase will disagree with itself at the boundary.
- If you introduce this hook, also add a test-environment polyfill for `matchMedia` before you need it — jsdom does not implement it at all (throws, doesn't just report `false`), so any component test that renders something using the hook will fail until one exists.

### Watchdogs, observers & postponed rendering

- **A load watchdog must only count time the page is actually visible.** Browsers legitimately postpone work in background tabs and lazy iframes (`loading="lazy"` embeds), so a naive `setTimeout`-since-mount timer declares failure on content that was never given a chance to load. A real case: a map app's 6s `tilesloaded` watchdog fired routinely inside a portfolio's lazy iframe embed and on cold caches — "map randomly doesn't load, refresh fixes it." Arm the timer only while `document.visibilityState === "visible"` and re-arm on `visibilitychange`.
- **Split transient failures from hard failures, and give transient ones a retry path.** Auth/quota rejection (e.g. `gm_authFailure`) deserves a dead-end message; a timeout deserves a "try again" that remounts the loader. A fallback with no way back turns every false positive into a full-page failure until refresh.
- **Stabilize watchdog callbacks** (`useCallback`/refs) — an inline `onFail={() => ...}` recreated on every render silently resets the timer whenever unrelated state changes.
- **Mount-time observers must survive remounts.** A scroll-reveal `IntersectionObserver` set up once on app mount never sees elements React re-creates later — e.g. when switching locale re-keys localized lists. Symptom: freshly remounted sections stuck at `opacity: 0`. Re-run the scan whenever the re-keying dependency (locale, route, data version) changes, and scan only not-yet-revealed elements so visible content doesn't blink.

### Cross-repo CI / `repository_dispatch`

- A fine-grained PAT used for cross-repo automation must have the target repo explicitly selected under "Repository access" — scoping permissions correctly isn't enough if the repo itself isn't in the token's allowlist.
- If a CI step wraps the call in `curl -sf`, a bad token fails silently with just an opaque exit code and no response body in the log — a real case cost a manual reproduction to diagnose. Drop `-f` (or capture and print the body on failure) so the actual API error shows up in the Actions log.
- To isolate "bad token" from "bad endpoint," reproduce the exact same call with a known-good credential (e.g. your own `gh api`) — if that succeeds, the problem is specifically the stored secret.

### Secrets a person stores (tokens, API keys)

These apply to any "paste your secret" step: `gh secret set`, `wrangler secret put`, `vercel env add`, a dashboard form. A real setup hit each of these in one evening (`examples/AIPB-24.md`).

- **The agent names the secret and where it comes from; the person stores it.** It never goes through chat, a file the agent writes, or shell history. Tooling may block an agent from secret stores anyway.
- **Prefer clipboard, check, stdin over a paste prompt.** Pasting into a terminal prompt can store invisible characters, and a value that "saved" fails later with a *format* error. So:
  - start the command first, then copy the value (copying the command afterwards replaces the value on the clipboard);
  - check the value's shape (a known prefix, a length) or check it against the API it's for;
  - pipe it to the store, then clear the clipboard.

  [`/github-actions-setup`](./skills/github-actions-setup.md) Steps 5 and 7 have ready one-liners.
- **Know what you're copying.** A dashboard shows a new token once. An OAuth flow's browser page often shows a one-time *code* to paste back into the terminal, and the token comes after it. Never **roll** a token another project uses: rolling replaces its value everywhere.
- **Keep each secret where its reader is.** CI's deploy credentials live in CI; an app's runtime secrets live in its host. A copy in the wrong store is extra exposure, and editing that store is how the right secret gets deleted. After any edit on a host's secrets page, list what's left.
- **Name the target explicitly** (`--repo`, `--project-name`): the person's terminal is often in another folder.

### Cross-module navigation — example: micro-frontend architecture

- Route to other modules via a shared enum/constants file — never hardcode path strings
- If the host shell's router can rewrite history externally, read the *current* URL (e.g. `window.location.search`) rather than a possibly-stale prop passed down from routing state

### Overlays — example: micro-frontend architecture

- If the host shell wraps each module in its own stacking context, a `createPortal(..., document.body)` from inside a module can render **behind** the module's own content. Use a fixed-position element inside the module's own DOM tree instead.

### Icons

- Prefer your existing shared icon set over adding a new icon package
- Document where new icons should be added (naming convention, storage location)

### API clients

- Auto-generated API-client packages should never be hand-edited
- If both a generated client and an older local copy exist, prefer the published generated one and document the migration status

### Browser verification, issue trackers, code quality, feature flags

These are all MCP-backed in this playbook — see [`docs/mcp-servers.md`](./docs/mcp-servers.md) for setup, URLs, and troubleshooting rather than duplicating that detail here. Notable policy carried over from real usage: if your organization runs **both** a cloud and an on-premise instance of the same tool (e.g. Jira Cloud + Jira Data Center), document which ticket-prefix maps to which MCP server — the wrong one will confidently report "issue does not exist" instead of hinting you queried the wrong instance.

---

## Public Repo Hygiene

This playbook is meant to be public. If you're generalizing a skill or doc sourced from a real (private) project into this repo — or maintaining any other repo intended to go public — run [`/public-repo-check`](./skills/public-repo-check.md) before pushing.

Never commit to a public repo:
- Real secrets, tokens, API keys, or private-key material
- Cloud/tenant/resource UUIDs (e.g. an issue-tracker `cloudId`, a cloud-provider subscription ID)
- Internal hostnames or IPs other than `localhost`/`127.0.0.1`/`0.0.0.0`
- A company name, internal project codename, product/ticket-ID prefix, or any other identifier that ties this content back to a specific organization
- Personal file-system paths or personal emails

When generalizing a skill sourced from a real project — as every one in `skills/` was — the source material's specific names are the most common leak: package names, ticket-ID prefixes, internal URLs, tools tied to one org's licensing. Strip them to generic placeholders (`<your-org>`, `TICKET-ID`, `<component-library>`) the same way the existing skills do; use those files as the reference pattern for how much to anonymize, rather than deciding case-by-case.

---

## Setup

See [`docs/mcp-servers.md`](./docs/mcp-servers.md) for MCP server setup. Add your own machine-setup doc (runtime versions, package manager, auth proxy/VPN requirements, token-usage visibility) as `docs/setup.md` — that content is inherently org-specific, so it isn't templated here.

For deployment, see [`docs/deployment.md`](./docs/deployment.md) — the vendor-agnostic set of decisions any deploy setup has to answer, with this ecosystem's own Cloudflare setup as one worked example. Fill it in with your own host (Azure, AWS, Kubernetes, Vercel, self-hosted); the questions don't change. To deploy from GitHub Actions after the tests pass, rather than through a host's Git integration, run [`/github-actions-setup`](./skills/github-actions-setup.md).
