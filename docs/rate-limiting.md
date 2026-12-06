# Rate limiting

Tool-agnostic, like [`deployment.md`](./deployment.md): the decisions a rate limit forces, whichever gateway, edge
service, library or store enforces it. **A reference doc, not a skill**, and **not yet proven**: nothing here was run on a
project of this playbook. The claims come from the sources at the end; where a rule is this page's own, it says so.

It is a security control and a reliability one. A limit caps what one client can consume, so a script, a bug or a retry
storm can't exhaust the service or run up a bill.

---

## What it protects against

OWASP's API Security Top 10 (2023) names it **API4: Unrestricted Resource Consumption**: with no cap on what a client can
consume, an API is open to denial of service and to rising cost, because every request spends bandwidth, CPU, memory and
storage, and some spend a third party's money. Its examples: a password-reset endpoint that sends a paid SMS, called tens of
thousands of times in minutes; and one batched request that packs thousands of operations to get around a per-request limit.
Its prevention list is wider than a request counter: execution timeouts, memory and CPU caps, maximum upload and page sizes,
a limit on batched operations, stricter throttling on sensitive operations (one-time codes, password recovery), and spending
limits or billing alerts with every third-party provider. So **a rate limit is one of several caps**; see
[`security.md`](./security.md) for where the question comes up in planning.

## Decisions to make, whatever the tool

| Question | Why it matters |
|---|---|
| **What is being limited?** | Requests per time (the common case), requests in flight at once (protects heavy endpoints from pile-ups), or a share of capacity reserved for critical calls, with the rest shed when the service is loaded. Start with the request rate and add the others when scale asks |
| **Who is the limit keyed on?** | A user or API key when the caller is known; an IP address only for anonymous traffic, and know its limits (many users behind one address, one user across many). Use a stricter, separate limit for anonymous traffic |
| **Which endpoints get a stricter limit?** | Login, one-time codes, password recovery, anything that sends a message or costs money. A single global number protects none of them |
| **Which algorithm?** | A token bucket allows short bursts and refills at a steady rate, and is what a large payments API reports using. A fixed window is simplest but lets double the limit through at a window boundary; sliding windows smooth that at more cost. This page's rule: pick the one your gateway already offers unless burst behavior matters |
| **Where is it enforced?** | At the edge or gateway, so rejected traffic never reaches your code; in the app for limits that need business context (per plan, per tenant). Both is normal |
| **Where is the counter kept?** | With several instances, the counter has to be shared (a fast store) or each instance enforces its own share and the real limit is looser. Decide how approximate it may be |
| **What happens when the limiter itself fails?** | Choose per endpoint. A bug or an outage of the counter store usually should not take the whole service down (fail open), but a limit that guards a costly or sensitive operation may need to fail closed. This page's rule: decide it in writing, per endpoint, like the failure default in [`feature-flags.md`](./feature-flags.md) |
| **What does the client see?** | See below |

## What the client sees

- Return **429 Too Many Requests**, with a body that says which limit and when to retry. A load shedder under overload may answer 503 instead; choose on purpose.
- Send **`Retry-After`**: a client that honors it recovers faster than one guessing a backoff. [`error-handling.md`](./error-handling.md) already says to honor it, and to retry with exponential backoff and jitter. A limit is a transient error, not a client error that can never succeed.
- Optionally expose the remaining quota in response headers. The IETF's `RateLimit-Policy` and `RateLimit` fields are still an Internet-Draft (not an RFC), and where both are sent, `Retry-After` takes precedence. Use them as a convention, not a guarantee.
- A mobile app can't be updated on demand, so a limit that older app versions trip needs a plan for them (slower, not blocked) before it ships.

## Rolling one out

- **Observe first.** Run the limiter in a mode that only logs what it would block, look at real traffic, then set the numbers. Don't guess them from a template.
- **Have a kill switch.** A flag that turns a limiter off in seconds ([`feature-flags.md`](./feature-flags.md): an ops flag), and alerts on how often each limiter fires.
- **Start with one limiter** (the request rate) and add the others as scale demands.
- **Test it.** Assert on the 429 response and its headers, not on "it returned non-200", and test that the limit resets ([`error-handling.md`](./error-handling.md) → verification).

## Where it fits in this playbook

- [`/security-check`](../skills/security-check.md): a new input surface or a route that sends messages or costs money is the trigger to ask what limits it.
- [`/define-slo`](../skills/define-slo.md): a limit shapes what "available" means for a heavy client, so the SLO's exclusions should say whether throttled requests count.
- [`/create-task`](../skills/create-task.md) and [`/review-pr`](../skills/review-pr.md): a new endpoint that sends a message, spends third-party money or accepts batches, with no limit or cap named, is a finding.

## Not yet proven

- Everything above, on a real project: which limits it needed, what the observe-only run showed, how clients reacted to 429.
- Where a managed edge service's own limiter is enough, and where the app has to enforce: this page doesn't compare tools on purpose, and a first adoption should record what its tool could and couldn't do.
- Algorithm trade-offs beyond the token bucket are stated from general practice, not from a cited source.

## Sources

- OWASP, [API4:2023 Unrestricted Resource Consumption](https://api-security.owasp.org/editions/2023/en/0xa4-unrestricted-resource-consumption/): the risk, the SMS and batching examples, the prevention list (read 2026-12-06).
- Stripe, [Scaling your API with rate limiters](https://stripe.com/blog/rate-limiters): the limiter kinds, token bucket, dark launch, fail open, kill switches, 429 or 503 (read 2026-12-06).
- IETF, [RateLimit header fields for HTTP](https://datatracker.ietf.org/doc/draft-ietf-httpapi-ratelimit-headers/): `RateLimit-Policy` and `RateLimit`, `Retry-After` takes precedence; still an Internet-Draft (read 2026-12-06).
