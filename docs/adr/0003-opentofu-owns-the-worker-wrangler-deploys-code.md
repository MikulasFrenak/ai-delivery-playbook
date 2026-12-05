# ADR-0003 — OpenTofu owns the Worker, Wrangler deploys its code

**Status:** proposed
**Task:** [AIPB-37](../../tasks/AIPB-37.md)
**Related:** —
**Source:** written at the time

## Context

The playbook's MCP server runs as a Cloudflare Worker. Since AIPB-26, GitHub Actions builds it, uploads a preview version per PR and deploys on merge, all through Wrangler. The Worker's settings (subdomain, previews, observability) were set by hand, and nothing shows when they drift. The maintainer wants the Worker under infrastructure as code with OpenTofu, without breaking the CI that works.

Cloudflare's provider splits a Worker into three resources: `cloudflare_worker` (the Worker and its settings), `cloudflare_worker_version` (code and bindings, immutable) and `cloudflare_workers_deployment` (which versions get traffic). Its IaC docs say you don't have to manage all three, and describe using Wrangler for build and versions alongside Terraform.

## Considered options

1. **OpenTofu for everything** — Worker, versions and deployments in code. One tool, but Tofu doesn't bundle code, so a build step and a copy of `wrangler.toml` settings move into Tofu, and the per-PR preview flow from AIPB-26 would have to be rebuilt.
2. **OpenTofu owns `cloudflare_worker`, Wrangler deploys code** — the settings come under plan, review and drift detection; versions, previews and deploys stay as they are. Two tools touch one Worker, so the line between them has to be written down.
3. **Wrangler only** — `wrangler.toml` already holds some settings. Nothing new to learn or run, but no plan, no drift detection, and nothing to learn IaC on.

## Decision

We will manage the Worker resource (`cloudflare_worker`) with OpenTofu in `infra/`, and keep building, uploading versions and deploying with Wrangler, because it brings the settings under IaC without rebuilding the deploy pipeline that works.

## Consequences

- **Easier:** settings changes go through a PR with a `plan`; a change made in the dashboard shows up as drift.
- **Harder:** two tools touch one Worker. A setting must have one owner, so a setting in `infra/` is not also set in `wrangler.toml`, and the other way round.
- **From now on:** Worker settings change in `infra/`, code and deploys through Wrangler. Moving versions or deployments into Tofu later is a new ADR that supersedes this one.

## Confirmation

`tofu plan` on `main` shows no changes; `infra/` and `wrangler.toml` don't set the same attribute.
