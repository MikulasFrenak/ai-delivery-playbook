# AIPB-37 — The MCP server's Worker under OpenTofu: import, remote state, plan on PR, rollback

**Ticket:** self-assigned (solo repo, no external tracker — see AGENTS.md "Ticket IDs for solo/no-tracker projects")
**Type:** Feature
**ADR:** [ADR-0003](../docs/adr/0003-opentofu-owns-the-worker-wrangler-deploys-code.md) (writes it)
**Status:** open
**Source:** written at the time
**Related:** [AIPB-26](./AIPB-26.md) (this repo's CI and the Wrangler deploy), `PLAN.md` → Next up "Release ≠ deploy", [`docs/deployment.md`](../docs/deployment.md)

---

## What & Why

The playbook has nothing on infrastructure as code: its deploys go through Wrangler and the host's settings are clicked in a dashboard, where nothing shows a drift. The maintainer chose to learn IaC on a real resource, the playbook's own MCP server Worker, with OpenTofu (2026-12-04). Per principle IV, the run comes first; a skill or doc on IaC is written only from what this run proves.

Hybrid on purpose: OpenTofu owns the `cloudflare_worker` resource, and Wrangler keeps building, uploading versions and deploying, so the working CI from AIPB-26 doesn't change. Cloudflare's own IaC page describes this split.

## Acceptance Criteria

- [ ] The existing Worker is imported, and `tofu plan` shows no changes against the real account
- [ ] Nothing account-specific is committed: account ID and tokens come from the environment, local state and generated config are git-ignored
- [ ] State lives in a remote backend with locking and OpenTofu state encryption; the migration from local state ran for real
- [ ] A drift made by hand in the dashboard shows in `plan`, and the run records how it was resolved
- [ ] CI runs `tofu plan` on PRs that touch `infra/` and `apply` after merge behind an environment approval, with least-privilege tokens the person stores
- [ ] Both rollbacks ran once: a code version through Wrangler, an infra change through revert, plan and apply. The run records what each did and didn't restore
- [ ] ADR-0003 is accepted by the person, or changed by what the run showed
- [ ] What the run proved becomes a doc (and a skill only if a repeatable procedure came out of it); unproven parts are marked not yet proven
- [ ] `check-docs.mjs` passes; added lines scanned for leaks

## Plan

1. Scaffold `infra/` with an import block and a README that splits person and agent steps (done)
2. Person: install, read-only token, `tofu init`, import with `-generate-config-out`
3. Agent: `worker.tf` from the generated config; person: zero-diff plan, apply the import
4. Remote state and encryption, then drift, then CI, then rollback, each written after the previous step ran
5. Doc (and maybe skill) from the run, PLAN.md update, close out

## Open Questions

- Does the import ID take the Worker's name or only its immutable ID? Provider docs say `<account_id>/<worker_id>`; step 3 finds out.
- Does R2 support the S3 backend's native lock file (`use_lockfile`, conditional writes)? Check in step 5 before relying on it.
- Where does CI's state-encryption passphrase live, and who can read it? Decide before the CI step.

## Architecture Notes

- OpenTofu over Terraform, chosen 2026-12-04: one tool for Azure and Cloudflare, open license, and state encryption built in since 1.7.
- Read-only token for import and plan; a separate, scoped Edit token only for apply.
