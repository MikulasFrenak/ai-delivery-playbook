# AIPB-35 — /mermaid-diagram and /figjam-diagram: a process as reviewable text, then on a whiteboard

**Ticket:** self-assigned (solo repo, no external tracker — see AGENTS.md "Ticket IDs for solo/no-tracker projects")
**Type:** Feature
**Status:** done — [PR #64](https://github.com/MikulasFrenak/ai-delivery-playbook/pull/64), closed 2026-12-04
**Source:** written at the time
**Related:** [`/diagram`](../skills/diagram.md) (draw.io from code), [`/figma-plugin`](../skills/figma-plugin.md) (Figma MCP write limit). Constitution I (a person decides), III (evidence, not claims), IV (build for a real need)

---

## What & Why

A multi-role delivery process (who does what, who hands over to whom) was drawn for a team workshop on 2026-11-20. It went through several rounds: first a Mermaid diagram turned into a FigJam board by the Figma MCP, then role colours, then handovers as a distinct shape, then a pasted import that came out with tangled arrows, then a simplified version. Nothing in the playbook said how to do that: `/diagram` writes draw.io from code, and `/figma-plugin` draws designs, not process diagrams.

Two skills, split by where the diagram lives:

- **`/mermaid-diagram`**: the process as Markdown, which can be diffed and reviewed, with role colours, a handover shape, a separate legend and the layout rules the tangled import taught.
- **`/figjam-diagram`**: the board copy, generated from that text through the Figma MCP, with the sign-in and call-limit handling.

---

## What was built

- `skills/mermaid-diagram.md` and `skills/figjam-diagram.md`
- registered in `AGENTS.md` and `architecture.md`; row in `tasks/README.md`
- `/figjam-diagram` has a section "Iterating on a reviewed board" from a run on 2026-11-23 (copy the page, screenshot to check, text and spacing edits through `use_figma`) and a corrected sign-in recovery (reload the window and sign in again)
- No paired `docs/` file: the skills are short and the rules fit in them. If a real second run produces more vocabulary, split it out then

---

## Not proven (stated in both skills)

- The handover triangle (`shape: tri`) on any repo host's renderer and on the board: the run that would have used it stopped at an expired sign-in
- The simplified diagram importing cleanly into FigJam; the earlier version did not
- More than about 20 nodes in one diagram

---

## Open Questions

- Should `/diagram` and `/mermaid-diagram` be merged once both have real runs? Left separate: one outputs draw.io from code, the other a process in Markdown.
- Does the playbook want a standard role-colour palette shared across diagrams? Not decided; the skill says to reuse one palette within a repo, without naming it.
