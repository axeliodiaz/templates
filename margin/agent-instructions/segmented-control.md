# Segmented control — agent instructions

## Preview / Code

Route: `/margin/segmented-control`. Render `.vitepress/theme/segmented-control/MarginSegmentedControl.vue` with `segmented-control.json`. Documentation uses MarginExampleTabs with the SEGMENTED_CONTROL_SCHEMA export.

## When to use

Switch between a small number of mutually exclusive views. Use these context-preserving filters for Hoy, a Session transcript, or the PR inbox.

## When not to use

Use a menu for long lists. Keep destructive or confirmatory actions outside segmented groups; use navigation links for different pages.

## Installation

Import MarginSegmentedControl.vue, segmented-control.json, and margin-segmented-control.css. Mount within the Margin token surface (html[data-tpl="margin"] and a .lab preview shell).

## Usage

Each group owns its selection. Density changes spacing while keeping 44px targets; Show counts toggles optional status counts. Selection stays local and emits a change event for the host.

```vue
<MarginSegmentedControl :definition="definition" @change="({ groupId, optionId }) => setView(groupId, optionId)" />
```

## API reference

definition defaults to the bundled fixture. meta supplies eyebrow/title/subtitle; groups contain unique id, label, description, selected and options. Each option has a unique id, label, optional glyph/count/disabled, title, summary and items. footerNote labels synthetic data. The change event emits { groupId, optionId } only when an enabled selection changes. Definition replacement resets selections; an invalid or disabled default falls back to the first enabled option. Empty or fully disabled groups have no selected option.

## Keyboard interactions

Tab / Shift+Tab enters and leaves each group through its selected option. ArrowLeft / ArrowRight and ArrowUp / ArrowDown move and select, wrapping and skipping disabled options. Home / End selects the first / last enabled option. Enter / Space selects a focused native button. Focus remains in the group.

## Accessibility

Named radiogroups expose one aria-checked radio with tabindex 0. Other radios use tabindex -1; disabled options are native disabled buttons. aria-controls links each choice to a labeled region; polite live feedback announces the current panel. Counts remain text, icons are decorative, and labels stay visible. Focus uses a 2px #6389ea outline with a 3px offset. Instance-specific IDs allow multiple demos on one page.

## Motion

Selection uses var(--motion-duration) for fill, border and text color. Under prefers-reduced-motion: reduce, transitions are disabled. Panel content changes immediately without movement.

## Responsive behavior

Two columns collapse to one below 860px. Below 560px segments wrap and share the available width. Labels remain visible and targets stay at least 44px high, including Compact density.

## Notes for AI

Preserve independent groups and the JSON / API contract. Use deterministic Relay synthetic data, keep disabled options unselectable, retain zero counts and empty states, and never send requests to Maestro, ClickUp, or PR Auto-Pilot from the preview.
