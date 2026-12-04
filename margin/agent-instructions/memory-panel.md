# Memory panel — agent instructions

Route: `/margin/memory-panel`

## Preview / Code

Inspect durable facts and transient hints before Relay carries them into another session. The synthetic preview has no storage or network side effects.

Render `.vitepress/theme/memory-panel/MarginMemoryPanel.vue` with `.vitepress/theme/memory-panel/memory-panel.json` via `MarginMemoryPanelDoc.vue`, `MarginExampleTabs`, and `MarginMemoryPanelDemo.vue`.

## When to use

Expose remembered context with its source, capture time, and retention. Let operators review, pin, edit, or forget context before a Maestro follow-up.

## When not to use

Do not use this panel as a secret store, a complete activity log, or an authorization mechanism. Keep durable facts separate from transient hints; pinning changes visibility, not retention.

## Installation

Import MarginMemoryPanel.vue, memory-panel.json, and margin-memory-panel.css. Mount inside a Margin surface with html[data-tpl="margin"] and the Margin surface, ink, muted, line, and soft tokens.

## Usage

Select a memory to inspect its provenance. Search title, value, or source; filter by group or Pinned. Save context trims nonempty edits and marks them reviewed. Forget removes locally, and Undo forget restores only the most recent removal. Replacing or deeply changing definition resets local edits and undo state.

```vue
<MarginMemoryPanel
  :definition="definition"
  @change="saveMemory"
  @refresh="requestEvidence"
/>
```

## API reference

definition: Object, defaults to memory-panel.json. definition.type is memory-panel. definition.memory contains title, subtitle, workspace, and items. Each item has a unique id, group (Durable facts or Transient hints), title, value, source, capturedAt, retention, reason, pinned (Boolean), and reviewed (Boolean). All fields are required; items may be empty. change emits { action, id, items }, where action is edit, pin, forget, or undo and items is a detached snapshot. refresh emits { id, source }; the parent fetches evidence and supplies a new definition. Props are never mutated.

## Keyboard interactions

Tab / Shift+Tab moves through search, group buttons, memory cards, editor, and actions. Enter / Space activates native buttons. Escape inside the editor restores the selected value. Save context is disabled for empty or unchanged values. Changing selection discards an unsaved draft. Forget returns focus to search so removal cannot strand keyboard focus.

## Accessibility

Search and editor have visible labels. Native buttons expose selection with aria-pressed; filters use a labeled group. The polite, atomic role="status" announces changes. Selection, pinning, and review have text labels. Preserve the 2px #6389ea focus ring with a 3px offset.

## Motion

Transitions use var(--motion-duration) for fill and border changes. Under prefers-reduced-motion: reduce, transitions are disabled. Editing text, filtering, and memory removal are immediate, without animated layout shifts.

## Responsive behavior

The desktop list and detail use two columns. Below 860px they stack in reading order. Below 560px the summary and header stack, action buttons expand, and filters wrap. Long source and context strings wrap within the panel.

## Notes for AI

Keep the fixture and MEMORY_PANEL_SCHEMA aligned with the component API. Preserve explicit retention and source evidence. Never infer that pinned context is permanent or that a refresh event means evidence was fetched. The host owns persistence, loading, error handling, and source authorization. Use only synthetic Relay data in this example.
