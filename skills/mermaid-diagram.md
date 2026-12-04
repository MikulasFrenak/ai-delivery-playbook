---
name: mermaid-diagram
disable-model-invocation: true
description: Writes a process or flow as a Mermaid diagram in a Markdown file that renders in the editor preview and on the repo host, with role colours, handovers as their own shape and a legend, and keeps it simple enough to import into a whiteboard without tangled arrows. The text is the source of truth; a whiteboard copy is generated from it. NEVER auto-invoke — only run when user explicitly types /mermaid-diagram.
---

# mermaid-diagram — A Process as Reviewable Text

## Overview

A diagram that lives in a whiteboard can't be diffed, reviewed in a PR or regenerated when the process changes. A Mermaid diagram in a Markdown file can: it is text in git, it renders in the editor preview and on most repo hosts, and a whiteboard copy (see [`/figjam-diagram`](./figjam-diagram.md)) is generated from it, not the other way round.

Use this skill for **a process or flow with several roles** (who does what, who hands over to whom). For a flow read out of code as a draw.io file, use [`/diagram`](./diagram.md). For software architecture (services, datastores, queues), say so; the layout rules differ and this skill isn't tuned for it.

**Never auto-invoke.** It writes a file the person will share.

---

## Inputs

- **The process:** the steps in order, who owns each, and what is handed over at each change of owner. Take it from the person's notes, a spec or a workflow doc; don't invent steps to round it out
- **What is optional and what repeats:** needed for the node text, not for extra arrows (see Step 3)
- **Where the file goes.** Default: a Markdown file next to the doc it explains. If the process isn't public, outside the repository

## Output

A Markdown file with a short note on what the diagram is based on and what is still to confirm, the process diagram, and a separate legend diagram. The result of the render check from Step 5, and what it could not check.

## Guardrails

- **Don't invent edges, owners or steps.** A step with no confirmed owner gets the "shared" colour and is listed under "to confirm" in the file's note.
- **Say what the diagram is based on** (a source doc, a meeting, a PR) and the date. A diagram with no source reads as fact.
- **Plain words in the labels.** No ticket IDs, no tool jargon the reader would have to look up, no emojis (the whiteboard import rejects them).
- **Colour is never the only signal.** Every node's text starts with the role ("PO: …"), so the diagram still reads in grey print and for colour-blind readers.
- **Check it renders before saying it does.** A syntax error shows as a red box in the preview, and a shape the renderer doesn't know falls back to a plain rectangle (Step 5).

---

## Workflow

### Step 1: Collect the process

List the steps as `role: action`. Mark each change of owner: that is a handover, and it has a name (what is passed on: "Requirements", "Open questions", "Tests and results"). Ask once for anything unclear (who owns a step, whether a step is optional); don't guess.

### Step 2: Choose the shape of the diagram

- `flowchart LR` for a process read left to right; `TD` only for a hierarchy
- **One diagram per process, about 20 nodes at most.** Past that, split by phase and link the parts; a bigger one will not import cleanly (Step 3)

### Step 3: Write it so it lays out cleanly

These rules came from a diagram that rendered fine in a preview and then came out with tangled arrows when imported into a whiteboard. They are what the simplified version changed.

| Do | Don't |
|---|---|
| A single chain, with at most **one parallel branch** that rejoins | Several branches that cross |
| Write optional steps, repeats and "until agreed" **in the node text** | Draw a dotted bypass or an arrow back to an earlier step |
| Put the phase in the node text ("3 Plan - DEV: …") | Group nodes in `subgraph` blocks that have arrows between groups |
| Keep the legend as a **separate diagram** | Put the legend in the same diagram as an unconnected group |
| Short node text: role, one action | A paragraph in a node |

### Step 4: Roles, handovers and the legend

- **Role colours** with `classDef` and `class`: one fill and stroke per role, black text. Use the same colours in every diagram of the repo, so readers learn them once
- **A handover is its own node** between the two steps, in a shape no other node uses. The triangle is `id@{ shape: tri, label: "Requirements" }`. Give it a dark fill and white text so it stands out from the role colours. Keep the label to one to three words: the shape has little room
- **The legend** is a second `flowchart` with one node per role and one handover node, using the same `classDef` lines. It lists colours and the handover shape; it has no arrows
- Don't use the word `end` as a node or class ID, and quote every label that holds punctuation

### Step 5: Check it renders

1. Open the Markdown preview and look at both diagrams. A red error box means a syntax error; fix it before anything else
2. **Check the handover shape.** `shape: tri` needs a recent Mermaid; an older renderer draws a rectangle, or an error. If the host you share on doesn't draw it, switch handovers to a shape it does (the hexagon `{{"label"}}`) and say so in the file's note
3. Count the crossings by eye. More than a few means Step 3 wasn't followed; remove a branch or split the diagram
4. Say what you could not check: another host's renderer, and the whiteboard import, which only the person can run

### Step 6: Hand it over

Give the file path and the three lists: what the diagram is based on, what is to confirm, and what was not checked. For a whiteboard copy, use [`/figjam-diagram`](./figjam-diagram.md) with this file as the source.

---

## What is not yet proven

- That `shape: tri` renders in the editor preview or on any particular repo host. The agent has not seen any rendering of it
- That the simplified diagram imports into a whiteboard without tangled arrows. The previous version didn't; the simplified one is the response to that and is unchecked
