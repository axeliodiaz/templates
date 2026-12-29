# Felix

Remittances are not transactions. They are acts of presence.

Warm, electric, and radically transparent. A financial compañero for the Latino community in the United States — not a bank.

Version 1.0.0 Alpha. This guide is the Markdown build reference for the live system.

## Start here

- [Principles](/felix/principles) — the four ideas
- [Colors](/felix/colors) — turquoise, slate, warm neutral base
- [Typography](/felix/typography) — Plain for impact, Saans for everything else
- [Illustrations](/felix/illustrations) — Felix illustrations, flags, Phosphor, payment marks
- [Components](/felix/components/) — 43 pieces
- [Design tokens](/felix/tokens)
- [Graphs](/felix/components/charts#graphs-and-flows) — dependent task cards, process objects, animated Mermaid
- [Decision tree](/felix/decision-tree) — queued agent choices, curved links, keyboard commit
- [Markdown](/felix/markdown) — DESIGN.md and components.md for LLMs

## Rules of thumb

1. Linen canvas in light mode; slate canvas in dark. Turquoise stays the primary in both.
2. Text on turquoise and lime is slate `#082422`, never white.
3. One electric accent per view. If the primary button is turquoise, nearby emphasis is lime or flat slate, not a second glow.
4. Status stays semantic: success, warning, error, and info never borrow turquoise or lime.
5. Selection and focus use turquoise at low opacity (`#2bf2f14d` selection, 6px focus ring), not a border color change alone.

## Motion

Felix motion is short and warm. Surfaces rise 6px over 280ms with a linen shadow and no bounce. Hover lifts 2px; press settles 1px. Disabled controls stay put. Loaders may loop; everything else runs once. Reduced motion cancels the movement and leaves the final state on screen. The tokens are `--m-rise`, `--m-ease`, `--m-hover` and `--m-glow` on `html.felix`.

## Payment ticket

[Open the Felix payment ticket demo](/felix/payment-ticket) for a synthetic payment confirmation as a perforated comprobante with ticket number, card preview, scan and tear-off stub in this template language.

## Agent toasts

[Open the Felix agent toasts demo](/felix/agent-toasts) for synthetic agent results as toasts with a data graphic, in-place retry and a collapsible stack in this template language.

## Agent Flame Graph

[Open the Felix Agent Flame Graph module](/felix/agent-flame-graph) for a single-run span trace with Time, Tokens, and Cost modes, zoom breadcrumbs, and a mobile hierarchy in linen, slate, and turquoise.

## KPI board

[Open the Felix KPI board](/felix/kpi-board) for three trend cards, a period-comparison overview, and a focus card in linen, slate, and turquoise.
