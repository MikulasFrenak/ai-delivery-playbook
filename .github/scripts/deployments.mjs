// Reads `wrangler deployments list` (oldest first) and answers two questions for rollback.yml: which version is the one
// before the current deployment, and what to show in the job summary. See docs/ci.md → "Rolling back".
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/;

export function parse(text) {
  return text
    .split(/\n\s*\n/)
    .map((block) => {
      const created = block.match(/^Created:\s+(\S+)/m)?.[1];
      const message = block.match(/^Message:\s+(.*)$/m)?.[1]?.trim() ?? "";
      const versions = [...block.matchAll(/^Version\(s\):\s+\((\d+)%\)\s+(\S+)|^\s+\((\d+)%\)\s+(\S+)$/gm)]
        .map((m) => ({ percent: Number(m[1] ?? m[3]), id: m[2] ?? m[4] }))
        .filter((v) => UUID.test(v.id));
      return created && versions.length ? { created, message, versions } : null;
    })
    .filter(Boolean);
}

export function previous(deployments) {
  const current = deployments.at(-1);
  if (!current) throw new Error("No deployments found.");
  if (current.versions.length !== 1) throw new Error("The current deployment is split between versions; give a version ID.");
  const currentId = current.versions[0].id;
  const earlier = deployments.slice(0, -1).reverse().find((d) => d.versions.length === 1 && d.versions[0].id !== currentId);
  if (!earlier) throw new Error("No earlier version in the ten most recent deployments; give a version ID.");
  return earlier.versions[0].id;
}

export function table(deployments) {
  const rows = [...deployments].reverse().map((d, i) => {
    const ids = d.versions.map((v) => `\`${v.id}\`${d.versions.length > 1 ? ` (${v.percent}%)` : ""}`).join(", ");
    return `| ${i === 0 ? "current" : ""} | ${ids} | ${d.created.slice(0, 16).replace("T", " ")} | ${d.message.replace(/\|/g, "\\|")} |`;
  });
  return ["| | Version | Deployed (UTC) | Message |", "|---|---|---|---|", ...rows].join("\n");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [command, file] = process.argv.slice(2);
  const deployments = parse(readFileSync(file, "utf-8"));
  try {
    process.stdout.write(command === "previous" ? `${previous(deployments)}\n` : `${table(deployments)}\n`);
  } catch (error) {
    console.error(`::error::${error.message}`);
    process.exit(1);
  }
}
