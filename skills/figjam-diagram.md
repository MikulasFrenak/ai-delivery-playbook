---
name: figjam-diagram
disable-model-invocation: true
description: Puts a flow, process or sequence into a FigJam board through the Figma MCP, generated from Mermaid so the text stays the source, with role colours and a legend, and reuses one board across iterations instead of leaving a new file each time. Handles an expired sign-in and the MCP's call limit. NEVER auto-invoke — only run when user explicitly types /figjam-diagram.
---

# figjam-diagram — A Mermaid Diagram on a FigJam Board

## Overview

Whiteboards are where non-developers (product, QA, design) read and comment on a process. The Figma MCP's diagram tool takes Mermaid and creates an editable FigJam diagram, so the text written with [`/mermaid-diagram`](./mermaid-diagram.md) stays the source and the board is a copy of it.

It creates files in the person's Figma account, so it follows the same care as [`/figma-plugin`](./figma-plugin.md): the person decides where it goes and sees what it made.

**Never auto-invoke.** It writes into the person's Figma drafts.

---

## Inputs

- **The Mermaid source**, normally the file from `/mermaid-diagram`. If there is none, write it with that skill first; don't generate a diagram from a loose description
- **The Figma plan the file belongs to.** Read it with the MCP's `whoami`; with more than one plan, ask which
- **An existing board's file key, if the diagram should go next to earlier ones.** Taken from a `figma.com/board/<fileKey>/…` URL

## Output

The link to the board as a markdown link, which diagram types and shapes were used, what the agent could not see (below), and a note of which earlier versions on the board can be deleted.

## Guardrails

- **Load the Figma diagram guidance first.** The MCP's own skill for the diagram tool is mandatory before every call: read the skill index and that skill's reference for the diagram type, then call the tool. Skipping it causes rendering failures
- **Supported types only:** flowchart, sequence, state, gantt and ER. For a mindmap, pie, class diagram or timeline, say it isn't supported instead of calling the tool and failing
- **No emojis and no `\n` in labels, no HTML,** and node IDs without spaces or underscores. The tool rejects them
- **Say what a call costs.** On a Starter plan the MCP's write calls are capped (see [`/figma-plugin`](./figma-plugin.md)); every regeneration counts. Don't regenerate to tweak a label when the person can edit it on the board
- **Never delete or overwrite the person's nodes.** Add a new diagram to the board and let the person remove older ones
- **The agent cannot see the board unless it takes a screenshot.** Without the MCP's screenshot tool, don't say a diagram looks right; say it was generated and give the link. With it (see "Iterating on a reviewed board"), look at the result before reporting, and still let the person check the arrows and the shapes
- **No secrets or private details** in a diagram that goes to a shared board; the playbook's public-repo rules apply to labels too

---

## Workflow

### Step 1: Confirm the source and the destination

State the Mermaid file that is the source, whether the diagram goes on a **new board** (the tool makes one in the person's drafts) or an **existing one** (a file key), and, for an existing board, whether earlier versions stay beside it. Ask once, and use the answer for the rest of the session.

### Step 2: Load the Figma guidance and find the plan

1. Read the MCP's diagram skill and the reference for the type (a process is a flowchart)
2. Call `whoami` for the plan key. One plan: use it. More: ask

### Step 3: Prepare the Mermaid for the tool

The tool is stricter than a preview:
- Remove anything it strips or rejects (emojis, line-break escapes, notes in sequence diagrams, styling in gantt)
- Keep `classDef` colours and the `tri` handover shape, which are the point of the role view; if the tool rejects the shape, say so and fall back to a shape it accepts, then tell the person
- Keep the diagram as simple as the Mermaid skill's layout rules say (single chain, at most one parallel branch, no arrows back). The tool lays the diagram out itself and you can't move a node afterwards

### Step 4: Generate

Call the diagram tool with a short name, the Mermaid and the plan key (and the file key for an existing board). Show the returned link as a markdown link. Don't call it again unless something is wrong, not just different from what you imagined.

### Step 5: The legend

Generate the legend as a **second diagram on the same board** (pass the board's file key). It is a separate Mermaid from `/mermaid-diagram`. The person places it beside the process.

### Step 6: Hand over, and on iteration

Ask the person to check the arrows and the handover shapes on the board. On a change, regenerate onto the same board and name the version in the title; after two attempts at the same diagram, stop and ask what is wrong, or suggest editing on the board, since the tool can't move single shapes or change fonts.

### If the MCP says unauthorized

An expired sign-in shows as `401 Unauthorized` on every call, even a simple `whoami`. The agent can't sign in for the person: tell them to reload the editor window and sign in to Figma again (a server restart alone did not clear it on 2026-11-23), and retry once after they say it is done. Don't loop on retries. Meanwhile the Mermaid file is still the deliverable: the person can paste it into FigJam themselves.

### Iterating on a reviewed board

Once a person has reviewed and edited a board by hand, the Mermaid is no longer the source and regenerating would overwrite their work. Proven on 2026-11-23 with the MCP's `use_figma` (Plugin API) and `get_screenshot`:

- **Edit a copy, not the reviewed page.** Duplicate the page (`page.clone()` after loading it with `setCurrentPageAsync`), name it as the next version, and change only the copy. Both versions stay side by side as pages
- **Look before reporting.** Screenshot the page node, download the PNG with `curl` and crop regions to read them. The screenshot is cached per `maxDimension`, and one taken in the same step as an edit can show the old state: use a new `maxDimension` each time and take it in a separate call after the edit
- **Text edits.** Load every font in the node (`getRangeAllFontNames`) before changing it; replacing text this way keeps the first character's style, so restore a bold prefix afterwards. Labels on connectors that share a segment overlap, so put the words in the target boxes instead
- **Making room.** Move every node below a line by the same amount, extend the background and lane columns, and move free-standing divider connectors by setting their endpoint positions; connectors attached to nodes follow on their own
- **Shape text alignment is ignored when rendered;** use separate text nodes for labels that must be left-aligned

---

## What is not yet proven

- How the board renders the handover triangle and the `classDef` colours. A run on 2026-11-20 accepted role colours, but the agent never saw the output; the triangle version stopped at an expired sign-in before it ran
- That the layout stays clean for more than about 20 nodes
- Pasting the Mermaid into FigJam by hand: a person did it and reported tangled arrows for a complex version; the simplified one is unchecked
- The iteration steps above come from one run on one board with six role lanes; they were not checked against the call cap of a Starter plan
