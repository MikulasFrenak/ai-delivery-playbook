// deployments.mjs: parsing `wrangler deployments list` output (oldest first), the version before the current one, the table.
import { test } from "node:test";
import assert from "node:assert/strict";
import { parse, previous, table } from "./deployments.mjs";

const block = (created, message, ids) =>
  [
    `Created:     ${created}`,
    "Author:      someone@example.com",
    "Source:      Unknown (deployment)",
    `Message:     ${message}`,
    ...ids.map(([percent, id], i) => (i === 0 ? `Version(s):  (${percent}%) ${id}` : `             (${percent}%) ${id}`)),
    `                 Created:  ${created}`,
    "                     Tag:  -",
    `                 Message:  ${message}`,
    "",
  ].join("\n");

const A = "11111111-1111-4111-8111-111111111111";
const B = "22222222-2222-4222-8222-222222222222";
const C = "33333333-3333-4333-8333-333333333333";

const banner = " ⛅️ wrangler 4.0.0\n────────────────────\n";
const plain = banner + [block("2026-01-01T10:00:00.000Z", "first | pipe", [[100, A]]), block("2026-01-02T10:00:00.000Z", "second", [[100, B]]), block("2026-01-03T10:00:00.000Z", "third", [[100, C]])].join("\n");

test("parses each deployment with its time, message and versions, skipping the banner", () => {
  const deployments = parse(plain);
  assert.equal(deployments.length, 3);
  assert.deepEqual(deployments[1], { created: "2026-01-02T10:00:00.000Z", message: "second", versions: [{ percent: 100, id: B }] });
});

test("previous is the version before the current deployment", () => {
  assert.equal(previous(parse(plain)), B);
});

test("previous skips an earlier deployment of the same version", () => {
  const again = banner + [block("2026-01-01T10:00:00.000Z", "a", [[100, A]]), block("2026-01-02T10:00:00.000Z", "b", [[100, B]]), block("2026-01-03T10:00:00.000Z", "b again", [[100, B]])].join("\n");
  assert.equal(previous(parse(again)), A);
});

test("previous refuses a split current deployment and a history with nothing earlier", () => {
  const split = banner + [block("2026-01-01T10:00:00.000Z", "a", [[100, A]]), block("2026-01-02T10:00:00.000Z", "gradual", [[70, B], [30, C]])].join("\n");
  assert.equal(parse(split)[1].versions.length, 2);
  assert.throws(() => previous(parse(split)), /split/);
  assert.throws(() => previous(parse(banner + block("2026-01-01T10:00:00.000Z", "only", [[100, A]]))), /No earlier version/);
  assert.throws(() => previous([]), /No deployments/);
});

test("the table lists the newest first, marks the current one and escapes pipes", () => {
  const lines = table(parse(plain)).split("\n");
  assert.equal(lines.length, 5);
  assert.match(lines[2], /^\| current \| `3333/);
  assert.match(lines[4], /first \\\| pipe/);
});
