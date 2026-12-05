# infra — the MCP server's Worker under OpenTofu

**Task:** [AIPB-37](../tasks/AIPB-37.md) · **Decision:** [ADR-0003](../docs/adr/0003-opentofu-owns-the-worker-wrangler-deploys-code.md) (proposed)

OpenTofu manages the Worker resource itself (`cloudflare_worker`: name, subdomain, observability settings). Wrangler keeps building, uploading versions and deploying, as in [`docs/ci.md`](../docs/ci.md). This is the hybrid Cloudflare describes in [Infrastructure as Code](https://developers.cloudflare.com/workers/platform/infrastructure-as-code).

This is a live run: each step below says what is proven and what isn't yet.

## What the person does, and what the agent does

The agent writes the `.tf` files, the CI workflow and the docs. The person does everything that needs a credential or their account: installing tools, creating tokens, running `tofu` against the real account and storing secrets. Nothing that identifies the account (account ID, Worker ID, tokens, state) is committed or pasted into chat. Paste `plan` output only after replacing the account ID with `<account_id>`.

## Steps

### 1. Install and authenticate *(person)*

- Install OpenTofu 1.13 or later (`brew install opentofu`, then `tofu version`).
- Create a Cloudflare API token with **Workers Scripts Read** only. Read is enough for import and plan; the apply step later needs Edit and gets its own token.
- Export it the way `AGENTS.md` → "Secrets a person stores" describes, never typed into a prompt:
  ```bash
  # macOS; elsewhere use your clipboard tool
  export CLOUDFLARE_API_TOKEN="$(pbpaste)"; pbcopy </dev/null
  export TF_VAR_account_id=<your account id>
  ```

### 2. Init *(person)*

```bash
cd infra
tofu init
```

This writes `.terraform.lock.hcl`; commit it, so CI uses the same provider build.

### 3. Import with generated config *(person, then agent)*

```bash
tofu plan -generate-config-out=generated.tf
```

The import ID is `<account_id>/<worker_id>`. `variables.tf` tries the Worker's **name** as `worker_id` first. The provider docs only say "worker_id", so if the import fails, find the ID in the dashboard or the Workers API and run with `-var worker_id=<id>`. Not yet proven which one works.

`generated.tf` is git-ignored because it contains the account ID. Send the agent its content with the account ID replaced by `<account_id>`. The agent turns it into `worker.tf` using `var.account_id`, keeping only the attributes that are set.

### 4. Zero diff *(person)*

With `worker.tf` in place and `generated.tf` deleted:

```bash
tofu plan
```

**The goal is `1 to import, 0 to add, 0 to change, 0 to destroy`.** Any change means the code doesn't describe reality yet. Fix the code, not the Worker. Then `tofu apply` records the import in the local state. It changes nothing in Cloudflare; the plan just said so.

### 5–7. Remote state, drift, CI, rollback

Written after step 4 has run, from what it shows (Constitution IV): state in R2 with OpenTofu's state encryption, a drift exercise in the dashboard, `plan` on PRs and `apply` after merge behind an environment approval, and the two kinds of rollback.
