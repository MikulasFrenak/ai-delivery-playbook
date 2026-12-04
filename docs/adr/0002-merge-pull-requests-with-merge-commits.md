# ADR-0002 — Merge pull requests with merge commits

**Status:** accepted 2026-12-04
**Task:** [AIPB-36](../../tasks/AIPB-36.md)
**Related:** —
**Source:** reconstructed from `AGENTS.md` → Branching & Commits ("This repo's own answer") and [`/branch-cleanup`](../../skills/branch-cleanup.md). The original decision date isn't recorded; this ADR's date is when it was written down

## Context

Every change in this repo lands through a pull request from its own branch. Once merged, the branch is deleted locally by [`/branch-cleanup`](../../skills/branch-cleanup.md), which needs a reliable signal that a branch's work is on `main`. `AGENTS.md` records that a squash-merged branch's commits are never ancestors of the squash commit on the base, so git shows it as diverged even after its content landed, and `git branch --merged` misses it.

## Considered options

1. **Merge commits** — the branch's commits become ancestors of `main`, so `git branch --merged main` is a reliable signal; `main`'s history shows every branch commit.
2. **Squash merge** — one commit per PR on `main`; `git branch --merged` no longer works, so cleanup has to cross-check every branch with the host.

These are the two options `AGENTS.md` describes; no others are recorded.

## Decision

We will merge pull requests with real merge commits, not squash, so that `git branch --merged main` stays a reliable signal for `/branch-cleanup`.

## Consequences

- **Easier:** local branch cleanup; a branch's commits stay findable on `main`.
- **Harder:** `main`'s history is longer and includes every intermediate commit of a branch.
- **From now on:** a PR here is merged with a merge commit. A project that squash-merges instead says so in its own `AGENTS.md` and relies on `/branch-cleanup`'s host cross-check, as `AGENTS.md` already notes.
