# Prompt library — agent instructions

## Preview / Code

Route: `/margin/prompt-library`

Render a two-column Prompt Library for Relay/Maestro with:

- segmented filters: `All`, `PR Auto-Pilot`, `ClickUp`, `Worktrees`
- a selectable playbook rail on the left
- a variable form + assembled prompt preview on the right
- guarded primary action: **Insert into Maestro**

Use the JSON contract at `.vitepress/theme/prompt-library/prompt-library.json` and the Vue module `MarginPromptLibrary.vue`.

## When to use

- Reusable Maestro playbooks with inline `{{variable}}` slots
- Deterministic prompt assembly before sending to a model
- Flows that must remain disabled until required context is complete

## When not to use

- Free-form chat prompts written from scratch
- Sensitive values that should never appear in a preview surface
- Multi-step flows that need a full workflow builder or approvals inbox

## Installation

```vue
import promptLibraryDef from '../.vitepress/theme/prompt-library/prompt-library.json'
import MarginPromptLibrary from '../.vitepress/theme/prompt-library/MarginPromptLibrary.vue'

<MarginPromptLibrary :definition="promptLibraryDef" />
```

## Usage

```vue
<MarginPromptLibrary
  :definition="promptLibraryDef"
  @insert="({ playbookId, values, prompt }) => sendToMaestro({ playbookId, values, prompt })"
  @copy="({ prompt }) => copyPrompt(prompt)"
/>
```

Expected behavior:

- selecting a playbook swaps the variable form
- typing into a field replaces the matching `{{variable}}` token in the preview
- required blanks keep the primary action disabled
- `Cmd/Ctrl+Enter` inserts only when validation passes

## API reference

- `definition.library.filters`: segmented category labels
- `definition.library.playbooks`: prompt definitions with `id`, `category`, `title`, `summary`, `model`, `tags`, `template`, `variables`
- `variables[]`: inline placeholders with `key`, `label`, `required`, `example`
- `insert` event payload: `{ playbookId, values, prompt, source }`
- `copy` event payload: `{ playbookId, values, prompt }`

## Keyboard interactions

- `Tab / Shift+Tab`: move across filters, playbooks, inputs, and actions
- `Enter / Space`: activate the focused filter chip or playbook card
- `Cmd/Ctrl+Enter`: trigger **Insert into Maestro** when validation passes

## Accessibility

- Visible labels on every variable field; placeholders are examples only
- Disabled primary action until required fields are filled
- Validation feedback announced via status/alert copy
- Focus ring: 2px `#6389ea` outline with 3px offset

## Motion

- Filter chips, playbook cards, and buttons transition with `var(--motion-duration)`
- Playbook hover lift is subtle (`translateY(-2px)`) and removed under reduced motion
- Do not animate the assembled text itself; keep prompt content stable while typing

## Responsive behavior

- Desktop: two-column rail + composer layout
- Below `860px`: collapse into one column with no horizontal scroll
- Below `560px`: stacked header and full-width action buttons

## Notes for AI

- Preserve source templates with literal `{{variable}}` tokens; replace them only at render time
- Keep the assembled preview byte-for-byte identical to the emitted `prompt` payload
- Treat optional fields as blank-safe, but block insertion for any empty required field
- Use Relay naming in copy: Maestro, Hoy, ClickUp, worktrees, PR Auto-Pilot
